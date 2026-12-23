import type { Locale } from "@/i18n/config";

/**
 * Localized messages for the `validation.*` keys emitted by Zod schemas in
 * `src/lib/validation/document.ts` and the form components built on top of them.
 */
const messages = {
  ar: {
    "validation.title.tooShort": "العنوان قصير جداً (3 أحرف على الأقل).",
    "validation.title.tooLong": "العنوان طويل جداً (160 حرفاً كحد أقصى).",
    "validation.description.tooShort": "الوصف قصير جداً (10 أحرف على الأقل).",
    "validation.description.tooLong": "الوصف طويل جداً (2000 حرف كحد أقصى).",
    "validation.artitle.tooShort": "العنوان بالعربية قصير جداً (3 أحرف على الأقل).",
    "validation.artitle.tooLong": "العنوان بالعربية طويل جداً (160 حرفاً كحد أقصى).",
    "validation.ardescription.tooShort": "الوصف بالعربية قصير جداً (10 أحرف على الأقل).",
    "validation.ardescription.tooLong": "الوصف بالعربية طويل جداً (2000 حرف كحد أقصى).",
    "validation.frtitle.tooShort": "العنوان بالفرنسية قصير جداً (3 أحرف على الأقل).",
    "validation.frtitle.tooLong": "العنوان بالفرنسية طويل جداً (160 حرفاً كحد أقصى).",
    "validation.frdescription.tooShort": "الوصف بالفرنسية قصير جداً (10 أحرف على الأقل).",
    "validation.frdescription.tooLong": "الوصف بالفرنسية طويل جداً (2000 حرف كحد أقصى).",
    "validation.category.invalid": "التصنيف المحدد غير صالح.",
    "validation.category.nameTooShort": "اسم التصنيف قصير جداً (حرفان على الأقل).",
    "validation.topic.titleTooShort": "عنوان الدرس قصير جداً (حرفان على الأقل).",
    "validation.accessType.publishedMustBeFree": "لا يمكن نشر وثيقة غير مجانية في الوقت الحالي.",
    "validation.academicYear.invalid": "السنة الدراسية غير صالحة (مثال: 2025-2026).",
    "validation.price.invalid": "الثمن غير صالح.",
    "validation.price.negative": "الثمن لا يمكن أن يكون سالباً.",
    "validation.price.tooHigh": "الثمن مرتفع جداً.",
    "validation.price.precision": "الثمن يجب ألا يتجاوز رقمين بعد الفاصلة.",
    "validation.price.requiredWhenPaid": "حدد ثمناً للوثيقة غير المجانية.",
    "validation.slug.invalid": "المعرف يجب أن يحتوي على أحرف لاتينية صغيرة وأرقام وشرطات فقط.",
    "validation.topic.invalid": "الدرس المحدد غير صالح.",
    "validation.file.required": "الرجاء اختيار ملف PDF.",
    "validation.file.extension": "يجب أن يكون امتداد الملف .pdf.",
    "validation.file.type": "نوع الملف غير مدعوم. ملفات PDF فقط.",
    "validation.file.empty": "الملف فارغ.",
    "validation.file.tooLarge": "حجم الملف يتجاوز الحد الأقصى (20 ميغابايت).",
    "validation.thumbnail.type": "صورة الغلاف يجب أن تكون JPG أو PNG أو WebP.",
    "validation.thumbnail.tooLarge": "حجم صورة الغلاف يتجاوز 2 ميغابايت.",
    "validation.email.invalid": "البريد الإلكتروني غير صالح.",
    "validation.password.tooShort": "كلمة المرور قصيرة جداً (8 أحرف على الأقل).",
    "validation.password.tooLong": "كلمة المرور طويلة جداً (72 حرفاً كحد أقصى).",
  },
  fr: {
    "validation.title.tooShort": "Le titre est trop court (3 caractères minimum).",
    "validation.title.tooLong": "Le titre est trop long (160 caractères maximum).",
    "validation.description.tooShort": "La description est trop courte (10 caractères minimum).",
    "validation.description.tooLong": "La description est trop longue (2000 caractères maximum).",
    "validation.artitle.tooShort": "Le titre arabe est trop court (3 caractères minimum).",
    "validation.artitle.tooLong": "Le titre arabe est trop long (160 caractères maximum).",
    "validation.ardescription.tooShort": "La description arabe est trop courte (10 caractères minimum).",
    "validation.ardescription.tooLong": "La description arabe est trop longue (2000 caractères maximum).",
    "validation.frtitle.tooShort": "Le titre français est trop court (3 caractères minimum).",
    "validation.frtitle.tooLong": "Le titre français est trop long (160 caractères maximum).",
    "validation.frdescription.tooShort": "La description française est trop courte (10 caractères minimum).",
    "validation.frdescription.tooLong": "La description française est trop longue (2000 caractères maximum).",
    "validation.category.invalid": "Catégorie invalide.",
    "validation.category.nameTooShort": "Le nom de la catégorie est trop court (2 caractères minimum).",
    "validation.topic.titleTooShort": "Le titre de la leçon est trop court (2 caractères minimum).",
    "validation.accessType.publishedMustBeFree": "Un document payant ne peut pas être publié pour le moment.",
    "validation.academicYear.invalid": "Année scolaire invalide (exemple : 2025-2026).",
    "validation.price.invalid": "Prix invalide.",
    "validation.price.negative": "Le prix ne peut pas être négatif.",
    "validation.price.tooHigh": "Le prix est trop élevé.",
    "validation.price.precision": "Le prix ne doit pas dépasser deux décimales.",
    "validation.price.requiredWhenPaid": "Indiquez un prix pour un document payant.",
    "validation.slug.invalid": "Le slug ne doit contenir que des minuscules latines, chiffres et tirets.",
    "validation.topic.invalid": "La leçon sélectionnée est invalide.",
    "validation.file.required": "Veuillez choisir un fichier PDF.",
    "validation.file.extension": "L'extension du fichier doit être .pdf.",
    "validation.file.type": "Type de fichier non pris en charge. PDF uniquement.",
    "validation.file.empty": "Le fichier est vide.",
    "validation.file.tooLarge": "Le fichier dépasse la taille maximale (20 Mo).",
    "validation.thumbnail.type": "La miniature doit être au format JPG, PNG ou WebP.",
    "validation.thumbnail.tooLarge": "La miniature dépasse 2 Mo.",
    "validation.email.invalid": "Adresse e-mail invalide.",
    "validation.password.tooShort": "Le mot de passe est trop court (8 caractères minimum).",
    "validation.password.tooLong": "Le mot de passe est trop long (72 caractères maximum).",
  },
} as const;

export type ValidationMessageKey = keyof (typeof messages)["ar"];

export function getValidationMessage(locale: Locale, key: string): string {
  const table: Record<string, string> = messages[locale];
  return table[key] ?? key;
}
