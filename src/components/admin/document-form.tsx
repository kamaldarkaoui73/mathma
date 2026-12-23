"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, FileText, UploadCloud, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-field";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { getValidationMessage } from "@/i18n/validation-messages";
import {
  ACCESS_TYPES,
  DEFAULT_ACADEMIC_YEAR,
  DOCUMENT_STATUSES,
  LANGUAGES,
  LEVELS,
  PDF_UPLOAD,
  isCategorySlug,
  type Level,
} from "@/lib/constants";
import { formatFileSize } from "@/lib/documents/format";
import { documentMetadataFields, validatePdfFile } from "@/lib/validation/document";
import { cn } from "@/lib/utils";

/** Client-side form schema: metadata + optional PDF (required when creating). */
function buildFormSchema(requireFile: boolean) {
  return documentMetadataFields
    .extend({
      // Keep the raw stored slug so an unknown legacy category is shown as-is
      // (never silently remapped); validation still requires a known category.
      categorySlug: z.string().refine(isCategorySlug, { message: "validation.category.invalid" }),
      file: z.custom<File | null | undefined>().nullable().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.accessType === "paid" && data.priceMad <= 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["priceMad"], message: "validation.price.requiredWhenPaid" });
      }
      if (data.status === "published" && data.accessType === "paid") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["accessType"],
          message: "validation.accessType.publishedMustBeFree",
        });
      }
      const file = data.file;
      if (requireFile && !(file instanceof File)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["file"], message: "validation.file.required" });
      } else if (file instanceof File) {
        const result = validatePdfFile(file);
        if (!result.ok) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["file"], message: result.reason });
      }
    });
}

type FormValues = z.input<ReturnType<typeof buildFormSchema>>;

export interface DocumentFormProps {
  locale: Locale;
  dict: Dictionary;
  categories: { slug: string; name: string }[];
  topics: { id: string; level: Level; title: string }[];
  mode: "create" | "edit";
  documentId?: string;
  defaultValues?: Partial<FormValues>;
  /** Raw category slug stored on the row when it is not one of the known categories. */
  unknownCategorySlug?: string | null;
  currentFileName?: string | null;
  currentFileSize?: number | null;
}

interface UploadState {
  phase: "idle" | "uploading" | "saving" | "done";
  progress: number;
}

/** Sends multipart FormData with real upload progress via XMLHttpRequest. */
function sendFormData(
  url: string,
  method: "POST" | "PATCH",
  formData: FormData,
  onProgress: (percent: number) => void,
): Promise<{ status: number; body: { ok?: boolean; error?: string; message?: string; id?: string } }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.responseType = "text";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      let body: { ok?: boolean; error?: string; message?: string; id?: string } = {};
      try {
        body = JSON.parse(xhr.responseText) as typeof body;
      } catch {
        body = {};
      }
      resolve({ status: xhr.status, body });
    };
    xhr.onerror = () => reject(new Error("network"));
    xhr.send(formData);
  });
}

export function DocumentForm({
  locale,
  dict,
  categories,
  topics,
  mode,
  documentId,
  defaultValues,
  unknownCategorySlug,
  currentFileName,
  currentFileSize,
}: DocumentFormProps) {
  const router = useRouter();
  const t = dict.admin.form;
  const isEdit = mode === "edit";
  const schema = useMemo(() => buildFormSchema(!isEdit), [isEdit]);

  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [upload, setUpload] = useState<UploadState>({ phase: "idle", progress: 0 });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      titleAr: "",
      titleFr: "",
      descriptionAr: "",
      descriptionFr: "",
      level: "1AC",
      language: "ar",
      categorySlug: "lessons",
      topicId: null,
      academicYear: DEFAULT_ACADEMIC_YEAR,
      accessType: "free",
      priceMad: 0,
      status: "draft",
      file: null,
      ...defaultValues,
    },
  });

  const level = watch("level");
  const accessType = watch("accessType");
  const status = watch("status");

  const filteredTopics = useMemo(() => topics.filter((topic) => topic.level === level), [topics, level]);
  const categoriesByAudience = useMemo(() => {
    const students = categories.filter((c) => (["lessons", "exercises", "homework", "local-exams", "regional-exams", "corrections"] as string[]).includes(c.slug));
    const teachers = categories.filter((c) => !students.includes(c));
    return { students, teachers };
  }, [categories]);

  const err = (key: string | undefined) => (key ? getValidationMessage(locale, key) : undefined);
  const busy = upload.phase === "uploading" || upload.phase === "saving";

  function onLevelChange(nextLevel: Level) {
    setValue("level", nextLevel, { shouldValidate: true });
    // Reset a topic that does not belong to the newly selected level.
    const currentTopic = watch("topicId");
    if (currentTopic && !topics.some((topic) => topic.id === currentTopic && topic.level === nextLevel)) {
      setValue("topicId", null);
    }
  }

  function onFileChange(file: File | null) {
    setSelectedFile(file);
    setValue("file", file, { shouldValidate: true });
  }

  async function onSubmit(values: FormValues) {
    setServerError(null);
    setSuccess(false);

    // Force price to 0 for free documents and free published documents (v1 rule).
    const normalized = {
      ...values,
      priceMad: values.accessType === "free" ? 0 : Number(values.priceMad),
      topicId: values.topicId || null,
      status: values.accessType === "paid" ? ("draft" as const) : values.status,
    };

    const metadata = {
      titleAr: normalized.titleAr,
      titleFr: normalized.titleFr,
      descriptionAr: normalized.descriptionAr,
      descriptionFr: normalized.descriptionFr,
      level: normalized.level,
      language: normalized.language,
      categorySlug: normalized.categorySlug,
      topicId: normalized.topicId,
      academicYear: normalized.academicYear,
      accessType: normalized.accessType,
      priceMad: normalized.priceMad,
      status: normalized.status,
    };

    const formData = new FormData();
    formData.set("metadata", JSON.stringify(metadata));
    const file = selectedFile ?? (values.file instanceof File ? values.file : null);
    if (file) formData.set("file", file);

    const url = isEdit ? `/api/admin/documents/${documentId}` : "/api/admin/documents";
    const method = isEdit ? "PATCH" : "POST";

    setUpload({ phase: "uploading", progress: 0 });
    try {
      const response = await sendFormData(url, method, formData, (percent) => {
        setUpload({ phase: "uploading", progress: percent });
      });
      if (response.status >= 200 && response.status < 300 && response.body.ok) {
        setUpload({ phase: "done", progress: 100 });
        setSuccess(true);
        router.push(`/${locale}/admin/documents?${mode === "create" ? "created=1" : "updated=1"}`);
        router.refresh();
        return;
      }
      setUpload({ phase: "idle", progress: 0 });
      if (response.body.error === "unavailable") setServerError(t.notConfigured);
      else if (response.body.message && response.body.message.startsWith("validation.")) {
        setServerError(getValidationMessage(locale, response.body.message));
      } else setServerError(t.saveFailed);
    } catch {
      setUpload({ phase: "idle", progress: 0 });
      setServerError(t.uploadFailed);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6" encType="multipart/form-data">
      {success ? (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
          {isEdit ? t.updatedOk : t.createdOk}
        </div>
      ) : null}
      {serverError ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {serverError}
        </div>
      ) : null}

      {/* Informations */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6">
        <h3 className="text-base font-extrabold text-navy-900">{t.sectionInfo}</h3>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <FormField id="titleAr" label={t.titleAr} required error={err(errors.titleAr?.message)}>
            <Input id="titleAr" dir="rtl" aria-invalid={Boolean(errors.titleAr)} {...register("titleAr")} />
          </FormField>
          <FormField id="titleFr" label={t.titleFr} required error={err(errors.titleFr?.message)}>
            <Input id="titleFr" dir="ltr" aria-invalid={Boolean(errors.titleFr)} {...register("titleFr")} />
          </FormField>
          <FormField id="descriptionAr" label={t.descriptionAr} required error={err(errors.descriptionAr?.message)}>
            <Textarea id="descriptionAr" dir="rtl" rows={4} aria-invalid={Boolean(errors.descriptionAr)} {...register("descriptionAr")} />
          </FormField>
          <FormField id="descriptionFr" label={t.descriptionFr} required error={err(errors.descriptionFr?.message)}>
            <Textarea id="descriptionFr" dir="ltr" rows={4} aria-invalid={Boolean(errors.descriptionFr)} {...register("descriptionFr")} />
          </FormField>
        </div>
      </section>

      {/* Classification */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6">
        <h3 className="text-base font-extrabold text-navy-900">{t.sectionClassification}</h3>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <FormField id="level" label={t.level} required error={err(errors.level?.message)}>
            <Select
              id="level"
              aria-invalid={Boolean(errors.level)}
              value={level}
              onChange={(e) => onLevelChange(e.target.value as Level)}
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {dict.levels[l]}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="language" label={t.language} required error={err(errors.language?.message)}>
            <Select id="language" aria-invalid={Boolean(errors.language)} {...register("language")}>
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {dict.languages[l]}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            id="categorySlug"
            label={t.category}
            required
            hint={unknownCategorySlug ? t.unknownCategoryHint : undefined}
            error={err(errors.categorySlug?.message)}
          >
            <Select id="categorySlug" aria-invalid={Boolean(errors.categorySlug)} {...register("categorySlug")}>
              {unknownCategorySlug ? (
                <option value={unknownCategorySlug} disabled>
                  {t.unknownCategory}: {unknownCategorySlug}
                </option>
              ) : null}
              <optgroup label={dict.admin.categories.audienceStudent}>
                {categoriesByAudience.students.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label={dict.admin.categories.audienceTeacher}>
                {categoriesByAudience.teachers.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
            </Select>
          </FormField>

          <FormField
            id="topicId"
            label={t.topic}
            hint={filteredTopics.length === 0 ? t.topicEmpty : undefined}
            error={err(errors.topicId?.message)}
          >
            <Select id="topicId" aria-invalid={Boolean(errors.topicId)} {...register("topicId", { setValueAs: (v) => (v === "" ? null : v) })}>
              <option value="">{filteredTopics.length === 0 ? t.topicEmpty : t.topicNone}</option>
              {filteredTopics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="academicYear" label={t.academicYear} required hint={t.academicYearHint} error={err(errors.academicYear?.message)}>
            <Input id="academicYear" dir="ltr" aria-invalid={Boolean(errors.academicYear)} placeholder="2025-2026" {...register("academicYear")} />
          </FormField>
        </div>
      </section>

      {/* Access + status */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6">
        <h3 className="text-base font-extrabold text-navy-900">{t.sectionAccess}</h3>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <FormField id="status" label={t.status} required error={err(errors.status?.message)}>
            <Select id="status" aria-invalid={Boolean(errors.status)} {...register("status")}>
              {DOCUMENT_STATUSES.map((s) => (
                <option key={s} value={s} disabled={s === "published" && accessType === "paid"}>
                  {s === "published" ? t.statusPublished : t.statusDraft}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="accessType" label={t.accessType} required hint={status === "published" ? t.accessPublishedHint : undefined} error={err(errors.accessType?.message)}>
            <Select
              id="accessType"
              aria-invalid={Boolean(errors.accessType)}
              {...register("accessType", {
                onChange: (e) => {
                  if (e.target.value === "paid" && status === "published") setValue("status", "draft");
                },
              })}
            >
              {ACCESS_TYPES.map((a) => (
                <option key={a} value={a}>
                  {a === "free" ? t.accessFree : t.accessPaid}
                </option>
              ))}
            </Select>
          </FormField>

          {accessType === "paid" ? (
            <FormField id="priceMad" label={t.price} required hint={t.priceHint} error={err(errors.priceMad?.message)}>
              <Input
                id="priceMad"
                type="number"
                dir="ltr"
                min={0}
                step="0.01"
                aria-invalid={Boolean(errors.priceMad)}
                {...register("priceMad", { valueAsNumber: true })}
              />
            </FormField>
          ) : (
            <input type="hidden" value={0} {...register("priceMad", { valueAsNumber: true })} />
          )}
        </div>
        {status === "published" && accessType === "paid" ? (
          <p className="mt-3 text-sm font-medium text-amber-700">{getValidationMessage(locale, "validation.accessType.publishedMustBeFree")}</p>
        ) : null}
      </section>

      {/* PDF */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-card sm:p-6">
        <h3 className="text-base font-extrabold text-navy-900">{t.sectionFile}</h3>
        <div className="mt-5 space-y-3">
          {isEdit && currentFileName ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm">
              <FileText aria-hidden="true" className="h-5 w-5 shrink-0 text-turquoise-600" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-ink-soft">{t.currentFile}</p>
                <p className="truncate font-medium text-navy-900" dir="ltr">
                  {currentFileName}
                  {currentFileSize ? ` · ${formatFileSize(currentFileSize, locale)}` : ""}
                </p>
              </div>
            </div>
          ) : null}

          <FormField
            id="file"
            label={t.file}
            required={!isEdit}
            hint={isEdit ? t.fileReplaceHint : t.fileHint}
            error={err(errors.file?.message as string | undefined)}
          >
            <Input
              id="file"
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              aria-invalid={Boolean(errors.file)}
              onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
              className="h-auto py-2 file:me-3 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-navy-800"
            />
          </FormField>

          {selectedFile ? (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-turquoise-50 px-4 py-2.5 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-turquoise-800">
                <UploadCloud aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="truncate font-semibold" dir="ltr">
                  {selectedFile.name} · {formatFileSize(selectedFile.size, locale)}
                </span>
              </span>
              <button
                type="button"
                aria-label="Remove selected file"
                className="rounded-lg p-1 text-turquoise-700 hover:bg-turquoise-100"
                onClick={() => {
                  onFileChange(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          {upload.phase !== "idle" ? (
            <div className="space-y-2" role="status" aria-live="polite">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>{upload.phase === "saving" || upload.phase === "done" ? t.saving : t.uploading}</span>
                <span className="tabular-nums">{upload.progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-navy-100">
                <div
                  className={cn("h-full rounded-full bg-turquoise-500 transition-all", upload.phase === "uploading" && upload.progress >= 100 && "bg-turquoise-600")}
                  style={{ width: `${upload.phase === "uploading" ? upload.progress : 100}%` }}
                />
              </div>
            </div>
          ) : null}

          <p className="text-xs text-ink-soft">{t.fileHint}</p>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={`/${locale}/admin/documents`}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-navy-200 bg-white px-5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50"
        >
          {t.backToList}
        </Link>
        <Button type="submit" variant="primary" size="md" isLoading={isSubmitting || busy} disabled={busy}>
          {isEdit ? t.saveEdit : t.save}
        </Button>
      </div>
      {/* Keep PDF_UPLOAD referenced for the client-side hint & size limit documentation. */}
      <span className="sr-only">{(PDF_UPLOAD.maxSizeBytes / (1024 * 1024)).toFixed(0)} MB</span>
    </form>
  );
}
