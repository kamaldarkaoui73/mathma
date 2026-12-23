import { type Locale, locales } from "./config";
import { adminAr, adminFr } from "./admin-dict";

/**
 * Shape helper: widens every string literal in the Arabic source dictionary so
 * the French dictionary is checked against exactly the same keys.
 */
type DeepString<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? DeepString<U>[]
    : { [K in keyof T]: DeepString<T[K]> };

const ar = {
  meta: {
    title: "Mathma — فضاؤك للنجاح في الرياضيات",
    description:
      "منصة مغربية تعليمية للرياضيات لتلاميذ وأساتذة التعليم الإعدادي: دروس، تمارين، فروض، امتحانات محلية وجهوية وتصحيحات.",
  },
  brand: {
    name: "Mathma",
    tagline: "فضاؤك للنجاح في الرياضيات",
  },
  nav: {
    home: "الرئيسية",
    student: "فضاء التلميذ",
    teacher: "فضاء الأستاذ",
    admin: "الإدارة",
    menu: "القائمة",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    skipToContent: "تخطَّ إلى المحتوى",
  },
  localeSwitcher: {
    label: "تغيير اللغة",
    ar: "العربية",
    fr: "Français",
  },
  home: {
    hero: {
      badge: "منصة الرياضيات للتعليم الإعدادي",
      titleLead: "فضاؤك للنجاح",
      titleAccent: "في الرياضيات",
      subtitle:
        "دروس ملخّصة، تمارين متنوعة، فروض وامتحانات محلية وجهوية مع التصحيحات — لكل مستويات التعليم الإعدادي، بالعربية والفرنسية.",
      ctaStudent: "استكشف فضاء التلميذ",
      ctaTeacher: "استكشف فضاء الأستاذ",
      note: "مجاني بالكامل في نسخته الأولى",
    },
    levels: {
      eyebrow: "المستويات",
      title: "من الأول إلى الثالثة إعدادي",
      subtitle: "محتوى منظّم حسب المستوى واللغة والدرس، لتجد ما تحتاجه في ثوانٍ.",
      items: {
        "1AC": {
          name: "الأولى إعدادي",
          description: "أساسيات الرياضيات: الأعداد، الهندسة المستوية، التناسب والأنشطة الأولية.",
        },
        "2AC": {
          name: "الثانية إعدادي",
          description: "تعميق المكتسبات: الحساب الحرفي، المعادلات، المثلث القائم ومبرهنة طاليس.",
        },
        "3AC": {
          name: "الثالثة إعدادي",
          description: "الاستعداد للامتحانات: الجذور، الحسابيات، الدوال الخطية ومبرهنة فيتاغورس.",
        },
      },
    },
    student: {
      eyebrow: "فضاء التلميذ",
      title: "كل ما تحتاجه للتفوق في الرياضيات",
      subtitle: "راجع، تدرّب، ثم قيّم نفسك بامتحانات حقيقية مع التصحيحات.",
      cta: "ادخل إلى فضاء التلميذ",
      items: {
        lessons: {
          title: "الدروس والملخصات",
          description: "دروس واضحة وملخصات مركزة لكل درس في المقرر.",
        },
        exercises: {
          title: "التمارين",
          description: "تمارين متدرجة الصعوبة لتثبيت المكتسبات.",
        },
        homework: {
          title: "الفرض المنزلي والفروض المحروسة",
          description: "فروض متنوعة لقياس مدى استيعابك.",
        },
        localExams: {
          title: "الامتحانات المحلية",
          description: "نماذج امتحانات محلية لمختلف الجهات.",
        },
        regionalExams: {
          title: "الامتحانات الجهوية",
          description: "امتحانات جهوية سابقة للاستعداد الجيد.",
        },
        corrections: {
          title: "التصحيحات وأجوبة التمارين",
          description: "تصحيحات مفصلة وأجوبة نموذجية لكل ما سبق.",
        },
      },
    },
    teacher: {
      eyebrow: "فضاء الأستاذ",
      title: "أدوات جاهزة تُيسّر تحضير دروسك",
      subtitle: "جذاذات، سلاسل تمارين، فروض ونماذج امتحانات مع سلالم التنقيط.",
      cta: "ادخل إلى فضاء الأستاذ",
      items: {
        lessonPlans: {
          title: "جذاذات الدروس",
          description: "جذاذات منظمة وفق المنهاج الرسمي قابلة للتكييف.",
        },
        exercises: {
          title: "سلاسل التمارين",
          description: "سلاسل تمارين جاهزة للطبع والتوزيع على التلاميذ.",
        },
        supervisedTests: {
          title: "الفروض المحروسة",
          description: "فروض محروسة مقترحة مع مدة الإنجاز.",
        },
        localExams: {
          title: "نماذج الامتحانات المحلية",
          description: "نماذج جاهزة للامتحانات المحلية.",
        },
        regionalExams: {
          title: "نماذج الامتحانات الجهوية",
          description: "نماذج للامتحانات الجهوية الموحدة.",
        },
        corrections: {
          title: "التصحيحات وسلالم التنقيط",
          description: "تصحيحات مفصلة وسلالم تنقيط للمرحلة الثانية.",
        },
      },
    },
    organization: {
      eyebrow: "تنظيم المحتوى",
      title: "محتوى منظّم بعناية",
      subtitle: "كل وثيقة مصنفة حسب المستوى، اللغة، التصنيف، والدرس أو الموضوع.",
      items: {
        levels: { title: "ثلاثة مستويات", description: "1AC، 2AC و3AC" },
        languages: { title: "لغتان", description: "العربية والفرنسية" },
        categories: { title: "تصنيفات واضحة", description: "دروس، تمارين، فروض، امتحانات وتصحيحات" },
        topics: { title: "دروس ومواضيع", description: "مرتبطة ببرنامج كل مستوى" },
      },
    },
    cta: {
      title: "جاهز للنجاح في الرياضيات؟",
      subtitle: "ابدأ باستكشاف المستويات وفضاء التلاميذ أو الأساتذة.",
      primary: "تصفّح فضاء التلميذ",
      secondary: "تصفّح فضاء الأستاذ",
    },
  },
  documents: {
    all: "الكل",
    filterByLevel: "المستوى",
    filterByLanguage: "اللغة",
    filterByCategory: "التصنيف",
    apply: "تطبيق",
    reset: "إعادة ضبط",
    empty: "لا توجد وثائق منشورة بعد",
    emptyHint: "ستظهر هنا الوثائق بمجرد نشرها من طرف الإدارة.",
    notConfigured: "المحتوى غير متاح حالياً",
    notConfiguredHint: "لم يتم ربط قاعدة البيانات بعد. ستظهر الوثائق بمجرد إعدادها.",
    resultsCount: "وثيقة",
    noResults: "لا توجد نتائج مطابقة",
    noResultsHint: "جرّب تغيير عوامل التصفية.",
  },
  student: {
    title: "فضاء التلميذ",
    intro: "ستجد هنا كل الوثائق الموجهة إليك، مصنفة حسب المستوى واللغة.",
    emptyTitle: "المحتوى قادم قريباً",
    emptyDescription:
      "نعمل على إضافة الدروس والتمارين والامتحانات. ستكون جميع الوثائق متاحة قريباً في هذا الفضاء.",
    backHome: "العودة إلى الرئيسية",
  },
  teacher: {
    title: "فضاء الأستاذ",
    intro: "أدوات بيداغوجية جاهزة للتحضير والطبع، مصنفة حسب المستوى واللغة.",
    emptyTitle: "المحتوى قادم قريباً",
    emptyDescription:
      "نعمل على إضافة الجذاذات وسلاسل التمارين ونماذج الامتحانات مع التصحيحات. ستكون متاحة قريباً.",
    backHome: "العودة إلى الرئيسية",
  },
  admin: adminAr,
  common: {
    soon: "قريباً",
    comingSoon: "قادم قريباً",
    placeholderBadge: "صفحة تجريبية — المرحلة الأولى",
    home: "الرئيسية",
    breadcrumb: "مسار التنقل",
    documents: "وثيقة",
    plannedDocuments: "الوثائق المبرمجة في هذا الفضاء",
    open: "فتح",
    unavailable: "غير متوفر حالياً",
    errorTitle: "حدث خطأ غير متوقع",
    errorDescription: "نعتذر عن الإزعاج. حاول إعادة تحميل الصفحة.",
    retry: "إعادة المحاولة",
    loading: "جارٍ التحميل…",
    notFoundTitle: "الصفحة غير موجودة",
    notFoundDescription: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
    backHome: "العودة إلى الرئيسية",
    pdfOnly: "ملفات PDF فقط",
  },
  footer: {
    tagline: "فضاؤك للنجاح في الرياضيات",
    description:
      "منصة تعليمية مغربية متخصصة في الرياضيات لمستويات التعليم الإعدادي: 1AC، 2AC و3AC.",
    studentLinks: "فضاء التلميذ",
    teacherLinks: "فضاء الأستاذ",
    legal: "الموقع",
    about: "عن Mathma",
    rights: "جميع الحقوق محفوظة.",
    madeFor: "صُمّمت لتلاميذ وأساتذة التعليم الإعدادي بالمغرب.",
  },
  levels: {
    "1AC": "الأولى إعدادي",
    "2AC": "الثانية إعدادي",
    "3AC": "الثالثة إعدادي",
  },
  languages: {
    ar: "العربية",
    fr: "الفرنسية",
  },
  sections: {
    "lessons": "الدروس والملخصات",
    "exercises": "التمارين",
    "homework": "الفرض المنزلي والفروض المحروسة",
    "local-exams": "الامتحانات المحلية",
    "regional-exams": "الامتحانات الجهوية",
    "corrections": "التصحيحات وأجوبة التمارين",
    "lesson-plans": "جذاذات الدروس",
    "exercise-collections": "سلاسل التمارين",
    "supervised-tests": "الفروض المحروسة",
    "local-exam-models": "نماذج الامتحانات المحلية",
    "regional-exam-models": "نماذج الامتحانات الجهوية",
    "marking-schemes": "التصحيحات وسلالم التنقيط",
  },
  documentCard: {
    level: "المستوى",
    language: "اللغة",
    year: "السنة الدراسية",
    topic: "الدرس",
    free: "مجاني",
    price: "السعر",
    download: "تحميل الملف",
    preview: "معاينة",
    published: "منشور",
    draft: "مسودة",
  },
} as const;

export type Dictionary = DeepString<typeof ar>;

const fr: Dictionary = {
  meta: {
    title: "Mathma — Votre espace de réussite en mathématiques",
    description:
      "Plateforme éducative marocaine de mathématiques pour les élèves et enseignants du collège : cours, exercices, devoirs, examens locaux et régionaux et corrigés.",
  },
  brand: {
    name: "Mathma",
    tagline: "Votre espace de réussite en mathématiques",
  },
  nav: {
    home: "Accueil",
    student: "Espace élève",
    teacher: "Espace enseignant",
    admin: "Administration",
    menu: "Menu",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    skipToContent: "Aller au contenu",
  },
  localeSwitcher: {
    label: "Changer de langue",
    ar: "العربية",
    fr: "Français",
  },
  home: {
    hero: {
      badge: "La plateforme de maths du collège",
      titleLead: "Votre espace de réussite",
      titleAccent: "en mathématiques",
      subtitle:
        "Cours résumés, exercices variés, devoirs et examens locaux et régionaux avec corrigés — pour tous les niveaux du collège, en arabe et en français.",
      ctaStudent: "Explorer l'espace élève",
      ctaTeacher: "Explorer l'espace enseignant",
      note: "Entièrement gratuit dans sa première version",
    },
    levels: {
      eyebrow: "Niveaux",
      title: "De la 1AC à la 3AC",
      subtitle: "Un contenu organisé par niveau, langue et leçon, pour trouver ce qu'il vous faut en quelques secondes.",
      items: {
        "1AC": {
          name: "1re année collège",
          description: "Les bases : nombres, géométrie plane, proportionnalité et activités d'introduction.",
        },
        "2AC": {
          name: "2e année collège",
          description: "Approfondissement : calcul littéral, équations, triangle rectangle et théorème de Thalès.",
        },
        "3AC": {
          name: "3e année collège",
          description: "Préparation aux examens : racines carrées, arithmétique, fonctions linéaires et théorème de Pythagore.",
        },
      },
    },
    student: {
      eyebrow: "Espace élève",
      title: "Tout pour réussir en mathématiques",
      subtitle: "Révisez, entraînez-vous, puis évaluez-vous avec de vrais examens et leurs corrigés.",
      cta: "Accéder à l'espace élève",
      items: {
        lessons: {
          title: "Cours et résumés",
          description: "Des cours clairs et des résumés ciblés pour chaque leçon.",
        },
        exercises: {
          title: "Exercices",
          description: "Des exercices de difficulté progressive pour consolider vos acquis.",
        },
        homework: {
          title: "Devoirs et devoirs surveillés",
          description: "Des devoirs variés pour mesurer votre compréhension.",
        },
        localExams: {
          title: "Examens locaux",
          description: "Des sujets d'examens locaux issus de différentes régions.",
        },
        regionalExams: {
          title: "Examens régionaux",
          description: "Les examens régionaux des années précédentes pour bien se préparer.",
        },
        corrections: {
          title: "Corrigés et réponses",
          description: "Des corrigés détaillés et des réponses types pour tous les documents.",
        },
      },
    },
    teacher: {
      eyebrow: "Espace enseignant",
      title: "Des outils prêts à faciliter votre préparation",
      subtitle: "Fiches pédagogiques, séries d'exercices, devoirs et sujets d'examens avec barèmes.",
      cta: "Accéder à l'espace enseignant",
      items: {
        lessonPlans: {
          title: "Fiches pédagogiques",
          description: "Des fiches structurées conformes au programme officiel et adaptables.",
        },
        exercises: {
          title: "Séries d'exercices",
          description: "Des séries prêtes à imprimer et à distribuer aux élèves.",
        },
        supervisedTests: {
          title: "Devoirs surveillés",
          description: "Des devoirs surveillés proposés avec leur durée.",
        },
        localExams: {
          title: "Modèles d'examens locaux",
          description: "Des modèles prêts pour les examens locaux.",
        },
        regionalExams: {
          title: "Modèles d'examens régionaux",
          description: "Des modèles pour les examens régionaux unifiés.",
        },
        corrections: {
          title: "Corrigés et barèmes",
          description: "Des corrigés détaillés et des barèmes de notation.",
        },
      },
    },
    organization: {
      eyebrow: "Organisation du contenu",
      title: "Un contenu soigneusement organisé",
      subtitle: "Chaque document est classé par niveau, langue, catégorie et leçon ou thème.",
      items: {
        levels: { title: "Trois niveaux", description: "1AC, 2AC et 3AC" },
        languages: { title: "Deux langues", description: "Arabe et français" },
        categories: { title: "Catégories claires", description: "Cours, exercices, devoirs, examens et corrigés" },
        topics: { title: "Leçons et thèmes", description: "Liés au programme de chaque niveau" },
      },
    },
    cta: {
      title: "Prêt à réussir en mathématiques ?",
      subtitle: "Commencez par explorer les niveaux et les espaces élèves ou enseignants.",
      primary: "Explorer l'espace élève",
      secondary: "Explorer l'espace enseignant",
    },
  },
  documents: {
    all: "Tous",
    filterByLevel: "Niveau",
    filterByLanguage: "Langue",
    filterByCategory: "Catégorie",
    apply: "Appliquer",
    reset: "Réinitialiser",
    empty: "Aucun document publié pour le moment",
    emptyHint: "Les documents apparaîtront ici dès leur publication par l'administration.",
    notConfigured: "Contenu indisponible pour le moment",
    notConfiguredHint: "La base de données n'est pas encore connectée. Les documents apparaîtront dès sa configuration.",
    resultsCount: "document(s)",
    noResults: "Aucun résultat correspondant",
    noResultsHint: "Essayez de modifier les filtres.",
  },
  student: {
    title: "Espace élève",
    intro: "Retrouvez ici tous les documents qui vous sont destinés, classés par niveau et par langue.",
    emptyTitle: "Le contenu arrive bientôt",
    emptyDescription:
      "Nous travaillons à l'ajout des cours, exercices et examens. Tous les documents seront bientôt disponibles dans cet espace.",
    backHome: "Retour à l'accueil",
  },
  teacher: {
    title: "Espace enseignant",
    intro: "Des outils pédagogiques prêts à être préparés et imprimés, classés par niveau et par langue.",
    emptyTitle: "Le contenu arrive bientôt",
    emptyDescription:
      "Nous travaillons à l'ajout des fiches pédagogiques, séries d'exercices et modèles d'examens avec corrigés. Ils seront bientôt disponibles.",
    backHome: "Retour à l'accueil",
  },
  admin: adminFr,
  common: {
    soon: "Bientôt",
    comingSoon: "Bientôt disponible",
    placeholderBadge: "Page provisoire — Phase 1",
    home: "Accueil",
    breadcrumb: "Fil d'Ariane",
    documents: "document(s)",
    plannedDocuments: "Documents prévus dans cet espace",
    open: "Ouvrir",
    unavailable: "Indisponible pour le moment",
    errorTitle: "Une erreur inattendue est survenue",
    errorDescription: "Désolé pour la gêne occasionnée. Essayez de recharger la page.",
    retry: "Réessayer",
    loading: "Chargement…",
    notFoundTitle: "Page introuvable",
    notFoundDescription: "La page que vous recherchez est introuvable ou a été déplacée.",
    backHome: "Retour à l'accueil",
    pdfOnly: "Fichiers PDF uniquement",
  },
  footer: {
    tagline: "Votre espace de réussite en mathématiques",
    description:
      "Plateforme éducative marocaine dédiée aux mathématiques au collège : 1AC, 2AC et 3AC.",
    studentLinks: "Espace élève",
    teacherLinks: "Espace enseignant",
    legal: "Site",
    about: "À propos de Mathma",
    rights: "Tous droits réservés.",
    madeFor: "Conçue pour les élèves et enseignants du collège au Maroc.",
  },
  levels: {
    "1AC": "1re année collège",
    "2AC": "2e année collège",
    "3AC": "3e année collège",
  },
  languages: {
    ar: "Arabe",
    fr: "Français",
  },
  sections: {
    "lessons": "Cours et résumés",
    "exercises": "Exercices",
    "homework": "Devoirs et devoirs surveillés",
    "local-exams": "Examens locaux",
    "regional-exams": "Examens régionaux",
    "corrections": "Corrigés et réponses",
    "lesson-plans": "Fiches pédagogiques",
    "exercise-collections": "Séries d'exercices",
    "supervised-tests": "Devoirs surveillés",
    "local-exam-models": "Modèles d'examens locaux",
    "regional-exam-models": "Modèles d'examens régionaux",
    "marking-schemes": "Corrigés et barèmes",
  },
  documentCard: {
    level: "Niveau",
    language: "Langue",
    year: "Année scolaire",
    topic: "Leçon",
    free: "Gratuit",
    price: "Prix",
    download: "Télécharger",
    preview: "Aperçu",
    published: "Publié",
    draft: "Brouillon",
  },
};

const dictionaries: Record<Locale, Dictionary> = { ar, fr };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export const dictionaryLocales = locales;
