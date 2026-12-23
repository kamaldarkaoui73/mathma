"use server";

import { revalidatePath } from "next/cache";

import { requireAdminAction } from "@/lib/admin/guard";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  categoryUpdateSchema,
  topicSchema,
  type CategoryUpdateValues,
  type TopicValues,
} from "@/lib/validation/document";

export type TaxonomyActionResult =
  | { ok: true }
  | { ok: false; error: "unavailable" | "unauthenticated" | "forbidden" | "invalid_input" | "conflict" | "not_found" | "action_failed" };

function revalidateTaxonomy(): void {
  revalidatePath("/ar/admin", "layout");
  revalidatePath("/fr/admin", "layout");
  revalidatePath("/ar/student");
  revalidatePath("/fr/student");
  revalidatePath("/ar/teacher");
  revalidatePath("/fr/teacher");
}

/* ────────────────────────────────  Categories  ────────────────────────────── */

export async function updateCategory(slug: string, values: CategoryUpdateValues): Promise<TaxonomyActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };
  const guard = await requireAdminAction();
  if (!guard.ok) return guard;

  const parsed = categoryUpdateSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalid_input" };

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "unavailable" };
  }

  const { error } = await supabase
    .from("categories")
    .update({
      name_ar: parsed.data.nameAr,
      name_fr: parsed.data.nameFr,
      description_ar: parsed.data.descriptionAr ?? null,
      description_fr: parsed.data.descriptionFr ?? null,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
    })
    .eq("slug", slug);

  if (error) {
    console.error("[admin] updateCategory failed:", error.message);
    return { ok: false, error: "action_failed" };
  }
  revalidateTaxonomy();
  return { ok: true };
}

/* ──────────────────────────────────  Topics  ──────────────────────────────── */

export async function createTopic(values: TopicValues): Promise<TaxonomyActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };
  const guard = await requireAdminAction();
  if (!guard.ok) return guard;

  const parsed = topicSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalid_input" };

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "unavailable" };
  }

  const { error } = await supabase.from("topics").insert({
    slug: parsed.data.slug,
    level: parsed.data.level,
    title_ar: parsed.data.titleAr,
    title_fr: parsed.data.titleFr,
    description_ar: parsed.data.descriptionAr ?? null,
    description_fr: parsed.data.descriptionFr ?? null,
    sort_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive,
  });

  if (error) {
    console.error("[admin] createTopic failed:", error.message);
    if (error.code === "23505") return { ok: false, error: "conflict" };
    return { ok: false, error: "action_failed" };
  }
  revalidateTaxonomy();
  return { ok: true };
}

export async function updateTopic(id: string, values: TopicValues): Promise<TaxonomyActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };
  const guard = await requireAdminAction();
  if (!guard.ok) return guard;

  const parsed = topicSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalid_input" };

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "unavailable" };
  }

  const { error } = await supabase
    .from("topics")
    .update({
      slug: parsed.data.slug,
      level: parsed.data.level,
      title_ar: parsed.data.titleAr,
      title_fr: parsed.data.titleFr,
      description_ar: parsed.data.descriptionAr ?? null,
      description_fr: parsed.data.descriptionFr ?? null,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
    })
    .eq("id", id);

  if (error) {
    console.error("[admin] updateTopic failed:", error.message);
    if (error.code === "23505") return { ok: false, error: "conflict" };
    return { ok: false, error: "action_failed" };
  }
  revalidateTaxonomy();
  return { ok: true };
}

export async function deleteTopic(id: string): Promise<TaxonomyActionResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };
  const guard = await requireAdminAction();
  if (!guard.ok) return guard;

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { ok: false, error: "unavailable" };
  }

  // documents.topic_id has ON DELETE SET NULL, so documents stay intact.
  const { error } = await supabase.from("topics").delete().eq("id", id);
  if (error) {
    console.error("[admin] deleteTopic failed:", error.message);
    return { ok: false, error: "action_failed" };
  }
  revalidateTaxonomy();
  return { ok: true };
}
