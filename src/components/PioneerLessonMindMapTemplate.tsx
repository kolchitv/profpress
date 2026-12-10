import React, { useState, useEffect, useMemo } from "react";
import {
  Printer,
  Edit3,
  Settings2,
  RotateCcw,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Clock,
  Check,
  FileEdit,
  GitBranch,
  ArrowLeftRight,
  BookOpen,
  Sparkles,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { TeacherProfile } from "../types";
import {
  REMEDIATION_LEVELS,
  REMEDIATION_PARCOURS,
  generateRemediationSessions,
} from "../data/remediationMindMapsData";

type PedagogicalMode = "explicit" | "intensive";
type ExplicitSubject = "AR" | "FR" | "MATH" | "ES";
type IntensiveSubject = "AR" | "FR" | "MATH";
type MapShape = "radial" | "flow";
type MapSkin = "pro" | "classic";
type MapTheme = "subject" | "blue" | "emerald" | "violet" | "amber" | "bw";
type DetailLevel = "full" | "compact";

export interface LessonStageItem {
  id: string;
  label: string;
  minutes: number;
  heading: string;
  objective: string;
  steps: string[];
}

export interface LessonMindMapContent {
  title: string;
  subtitle: string;
  openingMinutes: number;
  openingPoints: string[];
  stages: LessonStageItem[];
  learnedPoints: string[];
  homeworkPoints: string[];
}

interface SheetSettings {
  shape: MapShape;
  skin: MapSkin;
  theme: MapTheme;
  detail: DetailLevel;
  showHeader: boolean;
  showFooterBoxes: boolean;
  showVisa: boolean;
  academy: string;
  directorate: string;
  institution: string;
  teacherName: string;
  schoolYear: string;
  lessonDate: string;
  customCode: string;
}

interface PaletteTokens {
  primaryHex: string;
  darkHex: string;
  softBgHex: string;
  tintBgHex: string;
  borderHex: string;
  badgeTextHex: string;
  connectorHex: string;
  labelAr: string;
}

const PALETTES: Record<Exclude<MapTheme, "subject">, PaletteTokens> = {
  emerald: {
    primaryHex: "#047857",
    darkHex: "#064e3b",
    softBgHex: "#ecfdf5",
    tintBgHex: "#d1fae5",
    borderHex: "#10b981",
    badgeTextHex: "#065f46",
    connectorHex: "#059669",
    labelAr: "أخضر زمردي",
  },
  blue: {
    primaryHex: "#1d4ed8",
    darkHex: "#1e3a8a",
    softBgHex: "#eff6ff",
    tintBgHex: "#dbeafe",
    borderHex: "#3b82f6",
    badgeTextHex: "#1e40af",
    connectorHex: "#2563eb",
    labelAr: "أزرق أكاديمي",
  },
  violet: {
    primaryHex: "#6d28d9",
    darkHex: "#4c1d95",
    softBgHex: "#f5f3ff",
    tintBgHex: "#ede9fe",
    borderHex: "#8b5cf6",
    badgeTextHex: "#5b21b6",
    connectorHex: "#7c3aed",
    labelAr: "بنفسجي هادئ",
  },
  amber: {
    primaryHex: "#b45309",
    darkHex: "#78350f",
    softBgHex: "#fffbeb",
    tintBgHex: "#fef3c7",
    borderHex: "#d97706",
    badgeTextHex: "#92400e",
    connectorHex: "#d97706",
    labelAr: "عنبر دافئ",
  },
  bw: {
    primaryHex: "#1e293b",
    darkHex: "#0f172a",
    softBgHex: "#f8fafc",
    tintBgHex: "#e2e8f0",
    borderHex: "#334155",
    badgeTextHex: "#0f172a",
    connectorHex: "#475569",
    labelAr: "أبيض وأسود (طباعة اقتصادية)",
  },
};

const EXPLICIT_SUBJECTS: {
  id: ExplicitSubject;
  labelAr: string;
  labelFr: string;
  defaultPalette: Exclude<MapTheme, "subject">;
}[] = [
  { id: "AR", labelAr: "اللغة العربية", labelFr: "Langue Arabe", defaultPalette: "emerald" },
  { id: "MATH", labelAr: "الرياضيات", labelFr: "Mathématiques", defaultPalette: "blue" },
  { id: "FR", labelAr: "اللغة الفرنسية", labelFr: "Français", defaultPalette: "violet" },
  { id: "ES", labelAr: "النشاط العلمي", labelFr: "Éveil Scientifique", defaultPalette: "amber" },
];

const LEVEL_NAMES_AR: Record<number, string> = {
  1: "المستوى الأول",
  2: "المستوى الثاني",
  3: "المستوى الثالث",
  4: "المستوى الرابع",
  5: "المستوى الخامس",
  6: "المستوى السادس",
};

const LEVEL_NAMES_FR: Record<number, string> = {
  1: "1ère AEP",
  2: "2ème AEP",
  3: "3ème AEP",
  4: "4ème AEP",
  5: "5ème AEP",
  6: "6ème AEP",
};

const STORAGE_KEY_CONTENT = "profpress_pioneer_lesson_mindmap_v1";
const STORAGE_KEY_SETTINGS = "profpress_pioneer_lesson_settings_v1";

// Curated Pioneer School Explicit Teaching lesson catalog per subject, level, and session slot
const EXPLICIT_THEMES: Record<ExplicitSubject, Record<number, string[]>> = {
  AR: {
    1: [
      "الاستماع والتحدث: الحكاية والبنية السردية",
      "القراءة: الوعي الصوتي وتقديم الصوت والحرف",
      "القراءة: التهجي والمقاطع والدمج الصوتي",
      "الكتابة والخط: التخطيط ونقل المقاطع والكلمات",
      "القراءة المشتركة والطلاقة القرائية",
      "التقويم والتثبيت الأسبوعي للمكتسبات القرائية",
    ],
    2: [
      "القراءة: الفهم الصريح والضمني للنص الوظيفي",
      "الاستماع والتحدث: الوضعية التواصلية وإغناء المعجم",
      "الظواهر اللغوية الضمنية: الجملة الاسمية والفعلية",
      "الإملاء: التاء المربوطة والمبسوطة وتطبيقات الألواح",
      "الكتابة التفاعلية: التخطيط والمسودة",
      "الطلاقة القرائية والتقويم المرحلي",
    ],
    3: [
      "القراءة الوظيفية: استراتيجيات الفهم وشبكة المفردات",
      "التطبيقات اللغوية: الفعل والفاعل والمفعول به",
      "الإملاء: الهمزة المتوسطة وتطبيقات موجهة",
      "التعبير الكتابي: كتابة فقرة وصفية منظمة",
      "النص الشعري: الإنشاد والتذوق وبناء المعنى",
      "تثبيت وتقويم أسبوعي شامل للظواهر اللغوية",
    ],
    4: [
      "القراءة: استراتيجيات ما قبل القراءة وبناء التوقعات",
      "الصرف والتحويل: أقسام الكلمة وتصريف الفعل الصحيح",
      "التراكيب: الجملة الفعلية وعناصرها الأساسية",
      "الإملاء: علامات الترقيم والهمزة في آخر الكلمة",
      "الشكل والتطبيقات الكتابية على النص القصير",
      "التعبير الكتابي: التلخيص والتوسيع الموجه",
    ],
    5: [
      "النص الوظيفي: التحليل وبناء المعنى العام والأفكار",
      "الصرف والتحويل: الفعل المعتل والمجرد والمزيد",
      "التراكيب: النواسخ الفعلية والحرفية والمفعول المطلق",
      "الإملاء: همزتا الوصل والقطع والألف اللينة",
      "التعبير الكتابي: كتابة تقرير أو رسالة منهجية",
      "تقويم ودعم التعثرات اللغوية القرائية",
    ],
    6: [
      "النص الوظيفي: الفهم العميق واستثمار القيم",
      "الصرف والتحويل: اسما الفاعل والمفعول والمشتقات",
      "التراكيب: نصب وجزم الفعل المضارع والأسماء الخمسة",
      "الإملاء: الألف اللينة والهمزة المتطرفة والتاء",
      "التعبير الكتابي: بناء نص حجاجي أو إخباري متماسك",
      "التقويم الإشهادي والدعم التفريدي الموجّه",
    ],
  },
  MATH: {
    1: [
      "الأعداد من 0 إلى 9: التمثيل والكتابة والمقارنة",
      "الجمع البسيط بدون احتفاظ باستعمال الأقراص",
      "الأعداد إلى 30: العشرات والوحدات وجدول العد",
      "الطرح البسيط وحل وضعيات مسألة يومية",
      "الأشكال الهندسية المستوية والتموضع في الفضاء",
      "تقويم أسبوعي للحساب الذهني والعمليات الأساسية",
    ],
    2: [
      "الأعداد من 0 إلى 999: قراءة وتفكيك ومقارنة",
      "تقنية الجمع بالاحتفاظ ضمن الأعداد المكونة من 3 أرقام",
      "تقنية الطرح بالمبادلة والتحقق بالجمع",
      "مفهوم الضرب كجمع متكرر وبناء جداول الضرب",
      "قياس الأطوال (cm / m) والكتل (g / kg)",
      "حل المسائل الحسابية وتقويم الكفايات الأسبوعية",
    ],
    3: [
      "الأعداد من 0 إلى 9999: الترتيب والتأطير والتفكيك",
      "الضرب في عدد من رقمين: التقنية الاعتيادية",
      "مفهوم القسمة والتوزيع بالتساوي والباقي",
      "الأعداد الكسرية: التمثيل والمقارنة والجمع البسيط",
      "الزوايا والمثلثات والإنشاءات الهندسية بالأدوات",
      "حل المسائل ذات الخطوتين والتقويم المرحلي",
    ],
    4: [
      "الأعداد الكبيرة: الملايين وقراءتها وتفكيكها",
      "القسمة الإقليدية على عدد من رقم واحد ورقمين",
      "الأعداد العشرية: القراءة والمقارنة والجمع والطرح",
      "المساحات والمحيطات: المربع والمستطيل والمثلث",
      "التناسبية وجدول الأعداد المتناسبة والنسبة المئوية",
      "تنظيم ومعالجة البيانات وتقويم حل المسائل",
    ],
    5: [
      "الأعداد الصحيحة الطبيعية والعمليات الأربع بالمعقولية",
      "جمع وطرح وضرب الأعداد العشرية وحل المسائل",
      "الأعداد الكسرية: توحيد المقامات والاختزال والضرب",
      "إنشاء المضلعات الاعتيادية وحساب مساحاتها",
      "التناسبية: السلم، السرعة المتوسطة، والكتلة الحجمية",
      "التقويم التجميعي ودعم استراتيجيات حل المسائل",
    ],
    6: [
      "العمليات الأربع على الأعداد الصحيحة والعشرية",
      "الأعداد الكسرية: العمليات الأربع وحل مسائل مركبة",
      "الموشور القائم والأسطوانة: المساحة الجانبية والحجم",
      "التناسبية: الرأسمال، سعر الفائدة، وسلم التصاميم",
      "الإحصاء وقراءة المخططات بالأعمدة والقطاعات الدائرية",
      "تقويم شامل وإعداد للامتحان الموحد الإقليمي",
    ],
  },
  FR: {
    1: [
      "Activités orales : Saluer, se présenter et nommer son école",
      "Lecture / Phonologie : Discrimination auditive et syllabation",
      "Graphisme et écriture : Tracé guidé et copie de syllabes",
      "Comptine et vocabulaire thématique en contexte",
      "Lecture autonome : Décodage de mots-clés illustrés",
      "Évaluation hebdomadaire et remédiation phonologique",
    ],
    2: [
      "Communication orale : Décrire une scène et formuler une demande",
      "Lecture : Étude du graphème et combinaison syllabique",
      "Écriture / Copie : Lettres cursives et mots usuels",
      "Vocabulaire en action et lecture fluence sur tableau",
      "Production courte : Compléter une phrase simple guidée",
      "Bilan de la semaine et consolidation du décodage",
    ],
    3: [
      "Oral : Raconter un événement et exprimer son avis",
      "Lecture compréhension : Repérage des informations explicites",
      "Langue implicite : Genre, nombre et verbes usuels au présent",
      "Orthographe et dictée préparée sur ardoise",
      "Production de l'écrit : Construire 3 phrases cohérentes",
      "Fluidité de lecture et évaluation formative",
    ],
    4: [
      "Lecture : Stratégies de compréhension d'un texte informatif",
      "Grammaire : La phrase simple, groupe nominal sujet et verbe",
      "Conjugaison : Les verbes usuels au présent et au futur simple",
      "Orthographe : L'accord sujet-verbe et les homophones grammaticaux",
      "Production de l'écrit : Rédiger un court paragraphe narratif",
      "Consolidation, dictée bilan et remédiation ciblée",
    ],
    5: [
      "Lecture : Analyse d'un texte narratif et inférences",
      "Grammaire : Les compléments d'objet (COD / COI) et circonstanciels",
      "Conjugaison : L'imparfait et le passé composé des verbes usuels",
      "Orthographe : L'accord de l'adjectif qualificatif et participe passé",
      "Production écrite : Planifier, rédiger et réviser un récit",
      "Évaluation de la semaine et consolidation linguistique",
    ],
    6: [
      "Lecture : Compréhension fine et résumé d'un texte documentaire",
      "Grammaire : La phrase complexe, la cause et la comparaison",
      "Conjugaison : Impératif présent, conditionnel et concordance",
      "Orthographe : Accords complexes et lexique thématique",
      "Production de l'écrit : Rédiger un texte argumentatif ou lettre",
      "Évaluation type examen normalisé et soutien différencié",
    ],
  },
  ES: {
    1: [
      "الحواس الخمس: اكتشاف المحيط والتمييز الحسي",
      "التغذية والصحة: الوجبات المتوازنة ونظافة الجسم",
      "الحركة والتنقل عند الإنسان والحيوان",
      "الماء في الطبيعة واستعمالاته اليومية وترشيده",
      "النباتات في محيطي: أجزاء النبتة وحاجياتها",
      "تقويم ودعم منهجية التقصي العلمي الأسبوعي",
    ],
    2: [
      "أعضاء الجسم والمفاصل والحفاظ على صحة الأسنان",
      "حالات المادة: الصلبة والسائلة والتحولات البسيطة",
      "الصوت وانتشاره والضوء والظل في المحيط",
      "النمو عند النباتات والحيوانات ودورات الحياة",
      "الكهرباء البسيطة والدارة الكهربائية المغلقة",
      "تطبيق عملي وتقويم مهارات الملاحظة والتجريب",
    ],
    3: [
      "التغذية والتنفس عند الإنسان والوقاية الصحية",
      "خصائص المادة: الخلائط والذوبان وفصل مكونات خليط",
      "الحرارة وقياس درجة الحرارة والموصلات الحرارية",
      "الضوء والألوان والعدسات والظلال",
      "النظام الشمسي وحركة الأرض وتعاقب الليل والنهار",
      "مشروع تكنولوجي وتقويم نهج التقصي العلمي",
    ],
    4: [
      "تصنيف الكائنات الحية والتوالد عند الحيوانات والنباتات",
      "الوقاية من الأمراض ونقل العدوى واللقاحات",
      "التغيرات الفيزيائية والكيميائية للمادة والاحتراق",
      "أشكال الطاقة وتحولاتها والدارات الكهربائية البسيطة",
      "موارد الأرض والتغيرات السطحية والزلازل والبراكين",
      "تقويم تجميعي لخطوات نهج التقصي والاستنتاج",
    ],
    5: [
      "الأجهزة الحيوية عند الإنسان: الهضم والتنفس والدوران",
      "التوازن البيئي والسلاسل الغذائية وحماية التنوع البيولوجي",
      "الطاقة المتجددة وغير المتجددة وترشيد الاستهلاك",
      "الحركة والسرعة والقوى والجاذبية والروافع",
      "المغناطيس والكهرومغناطيسية وتطبيقاتها اليومية",
      "تقويم وتركيب وتعميم المفاهيم العلمية المرحلية",
    ],
    6: [
      "الهواء والاحتراقات والتغيرات الكيميائية والفيزيائية",
      "الجهاز العصبي والحساسية الشعورية والتحركية الإرادية",
      "التربة وخصائصها وحمايتها من التعرية والتلوث",
      "الطاقة الكهربائية: الإنتاج والتركيب المنزلي والسلامة",
      "الفلك والنجوم وحركة القمر وظاهرة الكسوف والخسوف",
      "تقويم إشهادي ودعم منهجية الاستدلال العلمي",
    ],
  },
};

function buildDefaultExplicitLesson(
  subject: ExplicitSubject,
  level: number,
  stageNum: number,
  weekNum: number,
  sessionNum: number
): LessonMindMapContent {
  const topics = EXPLICIT_THEMES[subject][level] || EXPLICIT_THEMES[subject][1];
  const topicIndex = (sessionNum - 1 + (weekNum - 1) + (stageNum - 1)) % topics.length;
  const baseTitle = topics[topicIndex];

  if (subject === "FR") {
    return {
      title: baseTitle,
      subtitle: `Enseignement Explicite · ${LEVEL_NAMES_FR[level]} · Palier ${stageNum} · Semaine ${weekNum} · Séance ${sessionNum}`,
      openingMinutes: 5,
      openingPoints: [
        "Rituel d'accueil, date du jour et mise en condition attentive",
        "Réactivation rapide des prérequis de la séance précédente sur ardoises",
        "Annonce claire de l'objectif de la séance et des critères de réussite",
      ],
      stages: [
        {
          id: "st-1",
          label: "Modelage « Je fais »",
          minutes: 12,
          heading: "Démonstration explicite par l'enseignant(e)",
          objective: "Observer la démarche pas à pas et verbaliser la règle clé",
          steps: [
            "Présenter un exemple modèle au tableau en réfléchissant à haute voix",
            "Mettre en évidence les indices visuels et la procédure exacte à suivre",
            "Vérifier l'attention et reformuler la règle en une phrase courte",
          ],
        },
        {
          id: "st-2",
          label: "Pratique guidée « Nous faisons »",
          minutes: 15,
          heading: "Entraînement collectif accompagné sur ardoises",
          objective: "Appliquer la procédure avec étayage et rétroaction immédiate",
          steps: [
            "Traiter 3 items gradués ensemble (signal 3-2-1, levez les ardoises)",
            "Corriger immédiatement les erreurs fréquentes en explicitant le pourquoi",
            "Diminuer progressivement l'étayage selon le taux de réussite (> 80%)",
          ],
        },
        {
          id: "st-3",
          label: "Vérification de la compréhension",
          minutes: 5,
          heading: "Contrôle éclair avant le passage autonome",
          objective: "S'assurer de la maîtrise collective avant l'activité individuelle",
          steps: [
            "Proposer une mini-tâche flash individuelle de vérification",
            "Identifier les 3 à 4 élèves nécessitant un mini-regroupement d'appui",
          ],
        },
        {
          id: "st-4",
          label: "Pratique autonome « Tu fais »",
          minutes: 13,
          heading: "Exercices individuels sur le livret de l'élève",
          objective: "Consolider et automatiser la compétence en autonomie",
          steps: [
            "Réaliser les exercices ciblés du cahier dans le calme et le temps imparti",
            "Accompagner individuellement les élèves en difficulté pendant la circulation",
            "Auto-correction guidée et mise en valeur des réussites",
          ],
        },
        {
          id: "st-5",
          label: "Clôture & Objectivation",
          minutes: 5,
          heading: "Synthèse collective et transfert",
          objective: "Ancrer durablement ce qui a été appris aujourd'hui",
          steps: [
            "Faire reformuler par les élèves l'essentiel de la séance",
            "Expliquer brièvement la tâche de prolongement à la maison",
          ],
        },
      ],
      learnedPoints: [
        `Objectif maîtrisé : ${baseTitle}`,
        "Supports : Tableau, ardoises, livret de l'élève, cartes flash",
      ],
      homeworkPoints: [
        "Relire la règle encadrée et réaliser l'exercice d'application n° 2 sur le livret",
        "Préparer deux exemples personnels pour la séance suivante",
      ],
    };
  }

  const subjectAr = EXPLICIT_SUBJECTS.find((s) => s.id === subject)?.labelAr || "اللغة العربية";
  const isMath = subject === "MATH";
  const isScience = subject === "ES";

  return {
    title: baseTitle,
    subtitle: `التعليم الصريح · ${subjectAr} · ${LEVEL_NAMES_AR[level]} · المرحلة ${stageNum} · الأسبوع ${weekNum} · الحصة ${sessionNum}`,
    openingMinutes: 5,
    openingPoints: isMath
      ? [
          "نشاط الحساب الذهني السريع (بطاقات الأعداد أو الألواح — دقيقتان)",
          "التذكير السريع بمكتسبات الحصة السابقة وتصحيح النشاط المنزلي",
          "التصريح الواضح بهدف الحصة وما سيصبح المتعلم قادراً على إنجازه",
        ]
      : isScience
      ? [
          "استحضار تمثلات المتعلمين عبر وضعية انطلاق ملموسة من المحيط اليومي",
          "صياغة سؤال التقصي العلمي وجمع الفرضيات الأولية على السبورة",
          "تحديد هدف الحصة ووسائل الملاحظة أو التجريب المعتمدة",
        ]
      : [
          "الطقوس الاعتيادية وتهيئة الجو الصفي الآمن والمحفز للانتباه",
          "مراجعة سريعة لتعلمات الحصة السابقة على الألواح للتحقق من المستلزمات",
          "التصريح الصريح بهدف الحصة ومعايير النجاح المنتظرة",
        ],
    stages: [
      {
        id: "st-1",
        label: isScience ? "التقصي والملاحظة" : "النمذجة «أنا أفعل»",
        minutes: 12,
        heading: isScience
          ? "اختبار الفرضيات والمناولة التجريبية الموجهة"
          : "تقديم المفهوم وشرح الخطوات بالتفكير الجهري",
        objective: isScience
          ? "ملاحظة الظاهرة وتسجيل المعطيات بدقة علمية"
          : "ملاحظة الإجراء الصحيح خطوة بخطوة واستيعاب القاعدة المفتاح",
        steps: isMath
          ? [
              "حل مثال نموذجي على السبورة مع التفكير بصوت مرتفع وتبيان كل مرحلة",
              "إبراز الأخطاء الشائعة التي يجب تفاديها وتثبيت القاعدة الإجرائية",
              "التحقق من انتباه المتعلمين بإعادة صياغة خطوات الحل باختصار",
            ]
          : isScience
          ? [
              "تنفيذ المناولة أو تحليل الوثيقة المصورة وتوجيه الملاحظة الجماعية",
              "مقارنة النتائج المحصل عليها مع الفرضيات المقترحة في بداية الحصة",
              "توجيه المتعلمين لاستخلاص العلاقات السببية بلغة علمية سليمة",
            ]
          : [
              "تقديم النموذج على السبورة مع القراءة أو التحليل بالتفكير الجهري",
              "تحديد المؤشرات البصرية والخطوات المنهجية الموصلة للإجابة السليمة",
              "استخلاص القاعدة العملية بعبارات بسيطة ومباشرة قابلة للتذكر",
            ],
      },
      {
        id: "st-2",
        label: "الممارسة الموجهة «نحن نفعل»",
        minutes: 15,
        heading: "تدريب جماعي متدرج على الألواح بمواكبة الأستاذ(ة)",
        objective: "تطبيق الإجراء المكتسب مع التوجيه الفوري وتصحيح التعثرات",
        steps: [
          "إنجاز 3 أمثلة متدرجة الصعوبة جماعياً (إشارة 3-2-1 ارفعوا الألواح)",
          "تقديم تغذية راجعة فورية وتوضيح سبب الخطأ عند رصده",
          "التخفيف التدريجي من التوجيه كلما تجاوزت نسبة التحكم 80%",
        ],
      },
      {
        id: "st-3",
        label: "التحقق من الفهم",
        minutes: 5,
        heading: "اختبار سريع قبل الانتقال للعمل الفردي",
        objective: "التأكد من جاهزية القسم ورصد الفئة المحتاجة لدعم موازٍ",
        steps: [
          "طرح سؤال أو تمرين خاطف فردي على الألواح للتحقق الشامل",
          "تحديد المتعلمين المحتاجين لمرافقة مقربة أثناء الممارسة المستقلة",
        ],
      },
      {
        id: "st-4",
        label: "الممارسة المستقلة «أنت تفعل»",
        minutes: 13,
        heading: "إنجاز التطبيقات الفردية في كراسة المتعلم(ة)",
        objective: "تثبيت المهارة والوصول إلى الطلاقة والاستقلالية في الإنجاز",
        steps: [
          "إنجاز التمارين المستهدفة بكراسة المدرسة الرائدة في هدوء تام",
          "التنقل بين الصفوف لتقديم دعم تفريدي مركز للمتعثرين",
          "تصحيح جماعي موجه مع تثمين المجهودات والإنجازات الدقيقة",
        ],
      },
      {
        id: "st-5",
        label: "الاختتام والتركيب",
        minutes: 5,
        heading: "ماذا تعلمنا اليوم؟ وتوجيه العمل المنزلي",
        objective: "ترسيخ الخلاصة المفتاح في الذاكرة طويلة المدى",
        steps: [
          "إشراك متعلمين في تلخيص خطوات الدرس بأسلوبهم الخاص",
          "شرح النشاط المنزلي التثبيتي وتحديد موعد مراجعته في الحصة المقبلة",
        ],
      },
    ],
    learnedPoints: [
      `الهدف المتحقق: ${baseTitle}`,
      "الوسائل الديداكتيكية: السبورة، الألواح، كراسة المتعلم، بطاقات أو عرض تفاعلي",
    ],
    homeworkPoints: [
      "مراجعة خلاصة الحصة وإنجاز التمرين التطبيقي المحدد في كراسة الدعم",
      "إحضار سؤال أو مثال تطبيقي من المحيط اليومي للحصة المقبلة",
    ],
  };
}

function parseMinutes(durationStr: string, fallback: number): number {
  const match = durationStr.match(/\d+/);
  return match ? Number(match[0]) : fallback;
}

function buildIntensiveLessonFromData(
  subject: IntensiveSubject,
  level: number,
  parcours: number,
  sessionNum: number
): LessonMindMapContent {
  const sessions = generateRemediationSessions(level, subject, parcours);
  const sess = sessions[Math.max(0, Math.min(sessions.length - 1, sessionNum - 1))];
  const isFr = subject === "FR";

  if (!sess) {
    return buildDefaultExplicitLesson(subject, level, 1, 1, 1);
  }

  return {
    title: sess.topicAr,
    subtitle: isFr
      ? `Soutien Intensif TaRL · ${sess.subjectLabelFr} · ${sess.levelLabelFr} · Parcours ${parcours} · Séance ${sess.sessionNumber}`
      : `الدعم المكثف TaRL · ${sess.subjectLabelAr} · ${sess.levelLabelAr} · المسار ${parcours} · الحصة ${sess.sessionNumber}`,
    openingMinutes: parseMinutes(sess.stages.warmup.duration, 5),
    openingPoints: [
      sess.stages.warmup.description,
      ...(sess.stages.warmup.actionItems || []),
    ],
    stages: [
      {
        id: "rem-1",
        label: isFr ? "1. Mise en train & Rituels" : "1. الافتتاح والتهيئة",
        minutes: parseMinutes(sess.stages.warmup.duration, 5),
        heading: sess.stages.warmup.name,
        objective: isFr
          ? "Mobiliser l'attention et activer les acquis de base"
          : "تنشيط الانتباه واستحضار المستلزمات الأساسية للحصة",
        steps: sess.stages.warmup.actionItems || [sess.stages.warmup.description],
      },
      {
        id: "rem-2",
        label: isFr ? "2. Modelage « Je fais »" : "2. النمذجة «أنا أفعل»",
        minutes: parseMinutes(sess.stages.modeling.duration, 10),
        heading: sess.stages.modeling.name,
        objective: sess.objectivesAr,
        steps: [
          sess.stages.modeling.description,
          ...(sess.stages.modeling.actionItems || []),
        ],
      },
      {
        id: "rem-3",
        label: isFr ? "3. Pratique guidée « Nous faisons »" : "3. الممارسة الموجهة «نحن نفعل»",
        minutes: parseMinutes(sess.stages.guided.duration, 15),
        heading: sess.stages.guided.name,
        objective: isFr
          ? "S'entraîner ensemble avec étayage immédiat"
          : "التدرب الجماعي على الألواح مع التغذية الراجعة الفورية",
        steps: [
          sess.stages.guided.description,
          ...(sess.stages.guided.actionItems || []),
        ],
      },
      {
        id: "rem-4",
        label: isFr ? "4. Pratique autonome « Tu fais »" : "4. الممارسة المستقلة «أنت تفعل»",
        minutes: parseMinutes(sess.stages.autonomous.duration, 15),
        heading: sess.stages.autonomous.name,
        objective: isFr
          ? "Consolider en autonomie sur le livret TaRL"
          : "إنجاز التطبيقات الفردية بكراسة الدعم المكثف مع مواكبة المتعثرين",
        steps: [
          sess.stages.autonomous.description,
          ...(sess.stages.autonomous.actionItems || []),
        ],
      },
      {
        id: "rem-5",
        label: isFr ? "5. Évaluation & Synthèse" : "5. التقويم والدعم التفريدي",
        minutes: parseMinutes(sess.stages.assessment.duration, 5),
        heading: sess.stages.assessment.name,
        objective: isFr
          ? "Vérifier l'atteinte de l'objectif et mettre à jour le suivi"
          : "التحقق من التحكم وتحيين شبكة التتبع الفردية",
        steps: [
          sess.stages.assessment.description,
          ...(sess.stages.assessment.actionItems || []),
        ],
      },
    ],
    learnedPoints: [
      isFr ? `Code séance : ${sess.id}` : `الرمز البيداغوجي: ${sess.id}`,
      isFr ? `Compétence visée : ${sess.topicAr}` : `الهدف الرئيس: ${sess.topicAr}`,
    ],
    homeworkPoints: isFr
      ? [
          "Réviser les mots / opérations travaillés aujourd'hui",
          "Compléter la fiche d'entraînement du livret de soutien",
        ]
      : [
          "إعادة التدرب المنزلي على الأنشطة الأساسية المنجزة في الحصة",
          "إنجاز تمرين التثبيت المقترح في كراسة الدعم المكثف",
        ],
  };
}

function buildBlankHandwritingLesson(isFr: boolean): LessonMindMapContent {
  if (isFr) {
    return {
      title: "",
      subtitle: "Modèle vierge prêt à l'écriture manuscrite",
      openingMinutes: 5,
      openingPoints: [],
      stages: [
        { id: "b-1", label: "1. Ouverture & Rappel", minutes: 5, heading: "", objective: "", steps: [] },
        { id: "b-2", label: "2. Modelage « Je fais »", minutes: 12, heading: "", objective: "", steps: [] },
        { id: "b-3", label: "3. Pratique guidée « Nous faisons »", minutes: 15, heading: "", objective: "", steps: [] },
        { id: "b-4", label: "4. Pratique autonome « Tu fais »", minutes: 15, heading: "", objective: "", steps: [] },
        { id: "b-5", label: "5. Clôture & Évaluation", minutes: 8, heading: "", objective: "", steps: [] },
      ],
      learnedPoints: [],
      homeworkPoints: [],
    };
  }
  return {
    title: "",
    subtitle: "نموذج فارغ جاهز للطباعة والكتابة اليدوية بالقلم",
    openingMinutes: 5,
    openingPoints: [],
    stages: [
      { id: "b-1", label: "1. افتتاح الحصة والتمهيد", minutes: 5, heading: "", objective: "", steps: [] },
      { id: "b-2", label: "2. النمذجة «أنا أفعل»", minutes: 12, heading: "", objective: "", steps: [] },
      { id: "b-3", label: "3. الممارسة الموجهة «نحن نفعل»", minutes: 15, heading: "", objective: "", steps: [] },
      { id: "b-4", label: "4. الممارسة المستقلة «أنت تفعل»", minutes: 15, heading: "", objective: "", steps: [] },
      { id: "b-5", label: "5. الاختتام والتقويم", minutes: 8, heading: "", objective: "", steps: [] },
    ],
    learnedPoints: [],
    homeworkPoints: [],
  };
}

interface PioneerLessonMindMapTemplateProps {
  teacherProfile?: TeacherProfile;
}

export const PioneerLessonMindMapTemplate: React.FC<PioneerLessonMindMapTemplateProps> = ({
  teacherProfile,
}) => {
  // Mode & lesson selectors
  const [mode, setMode] = useState<PedagogicalMode>("explicit");
  const [explicitSubject, setExplicitSubject] = useState<ExplicitSubject>("AR");
  const [intensiveSubject, setIntensiveSubject] = useState<IntensiveSubject>("AR");
  const [level, setLevel] = useState<number>(4);
  const [stageNum, setStageNum] = useState<number>(1);
  const [weekNum, setWeekNum] = useState<number>(1);
  const [sessionNum, setSessionNum] = useState<number>(1);
  const [parcours, setParcours] = useState<number>(1);
  const [intensiveSessionNum, setIntensiveSessionNum] = useState<number>(1);

  // Panels toggles
  const [showSettingsPanel, setShowSettingsPanel] = useState<boolean>(false);
  const [showEditorPanel, setShowEditorPanel] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  // Sheet visual settings (persisted)
  const [settings, setSettings] = useState<SheetSettings>(() => {
    const defaults: SheetSettings = {
      shape: "radial",
      skin: "pro",
      theme: "subject",
      detail: "full",
      showHeader: true,
      showFooterBoxes: true,
      showVisa: false,
      academy: teacherProfile?.academy || "الأكاديمية الجهوية للتربية والتكوين",
      directorate: teacherProfile?.directorate || "المديرية الإقليمية",
      institution: teacherProfile?.institution || "مدرسة الريادة الابتدائية",
      teacherName: teacherProfile?.fullNameAr || "الأستاذ(ة) ......................",
      schoolYear: teacherProfile?.schoolYear || "2026 / 2027",
      lessonDate: "",
      customCode: "",
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (raw) {
        return { ...defaults, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return defaults;
  });

  // Sync teacher profile fields if user hasn't customized them
  useEffect(() => {
    if (!teacherProfile) return;
    setSettings((prev) => ({
      ...prev,
      academy: prev.academy === "الأكاديمية الجهوية للتربية والتكوين" && teacherProfile.academy ? teacherProfile.academy : prev.academy,
      directorate: prev.directorate === "المديرية الإقليمية" && teacherProfile.directorate ? teacherProfile.directorate : prev.directorate,
      institution: prev.institution === "مدرسة الريادة الابتدائية" && teacherProfile.institution ? teacherProfile.institution : prev.institution,
      teacherName: prev.teacherName.includes("....") && teacherProfile.fullNameAr ? teacherProfile.fullNameAr : prev.teacherName,
      schoolYear: teacherProfile.schoolYear || prev.schoolYear,
    }));
  }, [teacherProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Unique lesson key for custom overrides
  const activeSubject = mode === "explicit" ? explicitSubject : intensiveSubject;
  const isFrenchSheet = activeSubject === "FR";

  const lessonKey = useMemo(() => {
    if (mode === "explicit") {
      return `exp_${explicitSubject}_L${level}_S${stageNum}_W${weekNum}_H${sessionNum}`;
    }
    return `int_${intensiveSubject}_L${level}_P${parcours}_S${intensiveSessionNum}`;
  }, [mode, explicitSubject, intensiveSubject, level, stageNum, weekNum, sessionNum, parcours, intensiveSessionNum]);

  const autoRefCode = useMemo(() => {
    if (mode === "explicit") {
      return `${explicitSubject} · ${level}-${stageNum}-${weekNum}-${sessionNum}`;
    }
    return `TaRL-${intensiveSubject} · N${level}-P${parcours}-S${intensiveSessionNum}`;
  }, [mode, explicitSubject, intensiveSubject, level, stageNum, weekNum, sessionNum, parcours, intensiveSessionNum]);

  // Custom edits map stored in localStorage
  const [savedEditsMap, setSavedEditsMap] = useState<Record<string, LessonMindMapContent>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CONTENT);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {};
  });

  const defaultLesson = useMemo(() => {
    if (mode === "explicit") {
      return buildDefaultExplicitLesson(explicitSubject, level, stageNum, weekNum, sessionNum);
    }
    return buildIntensiveLessonFromData(intensiveSubject, level, parcours, intensiveSessionNum);
  }, [mode, explicitSubject, intensiveSubject, level, stageNum, weekNum, sessionNum, parcours, intensiveSessionNum]);

  const lesson: LessonMindMapContent = savedEditsMap[lessonKey] || defaultLesson;

  const updateLesson = (updater: (prev: LessonMindMapContent) => LessonMindMapContent) => {
    setSavedEditsMap((prevMap) => {
      const current = prevMap[lessonKey] || defaultLesson;
      const nextLesson = updater(current);
      const updated = { ...prevMap, [lessonKey]: nextLesson };
      try {
        localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleResetCurrentLesson = () => {
    setSavedEditsMap((prevMap) => {
      const next = { ...prevMap };
      delete next[lessonKey];
      try {
        localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleApplyBlankTemplate = () => {
    updateLesson(() => buildBlankHandwritingLesson(isFrenchSheet));
    setSettings((prev) => ({ ...prev, detail: "compact" }));
  };

  // Previous / Next session stepper
  const handlePrevSession = () => {
    if (mode === "explicit") {
      if (sessionNum > 1) {
        setSessionNum(sessionNum - 1);
      } else if (weekNum > 1) {
        setWeekNum(weekNum - 1);
        setSessionNum(6);
      } else if (stageNum > 1) {
        setStageNum(stageNum - 1);
        setWeekNum(5);
        setSessionNum(6);
      }
    } else {
      if (intensiveSessionNum > 1) {
        setIntensiveSessionNum(intensiveSessionNum - 1);
      }
    }
  };

  const handleNextSession = () => {
    if (mode === "explicit") {
      if (sessionNum < 6) {
        setSessionNum(sessionNum + 1);
      } else if (weekNum < 5) {
        setWeekNum(weekNum + 1);
        setSessionNum(1);
      } else if (stageNum < 6) {
        setStageNum(stageNum + 1);
        setWeekNum(1);
        setSessionNum(1);
      }
    } else {
      if (intensiveSessionNum < 24) {
        setIntensiveSessionNum(intensiveSessionNum + 1);
      }
    }
  };

  // Palette resolution
  const activePalette: PaletteTokens = useMemo(() => {
    if (settings.theme !== "subject") {
      return PALETTES[settings.theme];
    }
    const subjMeta = EXPLICIT_SUBJECTS.find((s) => s.id === activeSubject);
    return PALETTES[subjMeta?.defaultPalette || "blue"];
  }, [settings.theme, activeSubject]);

  const totalMinutes = useMemo(() => {
    const stagesSum = lesson.stages.reduce((acc, s) => acc + (Number(s.minutes) || 0), 0);
    return stagesSum;
  }, [lesson.stages]);

  // Split stages symmetrically for radial hub layout
  const splitIndex = Math.ceil(lesson.stages.length / 2);
  const firstHalfStages = lesson.stages.slice(0, splitIndex);
  const secondHalfStages = lesson.stages.slice(splitIndex);

  const subjectDisplayLabel = useMemo(() => {
    const found = EXPLICIT_SUBJECTS.find((s) => s.id === activeSubject);
    if (!found) return "";
    return isFrenchSheet ? found.labelFr : found.labelAr;
  }, [activeSubject, isFrenchSheet]);

  const levelDisplayLabel = isFrenchSheet ? LEVEL_NAMES_FR[level] : LEVEL_NAMES_AR[level];

  const handleAddStage = () => {
    updateLesson((prev) => ({
      ...prev,
      stages: [
        ...prev.stages,
        {
          id: `st-${Date.now()}`,
          label: isFrenchSheet ? `Étape ${prev.stages.length + 1}` : `المرحلة ${prev.stages.length + 1}`,
          minutes: 10,
          heading: isFrenchSheet ? "Nouvelle étape pédagogique" : "عنوان المرحلة الجديدة",
          objective: "",
          steps: [isFrenchSheet ? "Consigne ou activité clé" : "النشاط أو الخطوة الإجرائية"],
        },
      ],
    }));
  };

  const handleRemoveStage = (id: string) => {
    updateLesson((prev) => ({
      ...prev,
      stages: prev.stages.filter((s) => s.id !== id),
    }));
  };

  const handleMoveStage = (index: number, direction: -1 | 1) => {
    updateLesson((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.stages.length) return prev;
      const copy = [...prev.stages];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return { ...prev, stages: copy };
    });
  };

  const handlePrintLandscape = () => {
    window.print();
  };

  // Render a single Mind Map Stage Card (used in both Radial & Flow layouts)
  const renderStageCard = (
    stage: LessonStageItem,
    globalIndex: number,
    connectorSide?: "inner-left" | "inner-right"
  ) => {
    const isClassic = settings.skin === "classic";
    const isCompact = settings.detail === "compact";
    const hasSteps = stage.steps.filter((s) => s.trim().length > 0).length > 0;

    return (
      <div
        key={stage.id}
        className="relative flex items-center"
      >
        {/* Horizontal radial connector line pointing toward center hub */}
        {connectorSide === "inner-left" && (
          <div
            className="hidden lg:block print:block absolute -left-5 top-1/2 -translate-y-1/2 w-5 h-[2px]"
            style={{ backgroundColor: activePalette.connectorHex }}
          >
            <span
              className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
              style={{ backgroundColor: activePalette.primaryHex }}
            />
          </div>
        )}
        {connectorSide === "inner-right" && (
          <div
            className="hidden lg:block print:block absolute -right-5 top-1/2 -translate-y-1/2 w-5 h-[2px]"
            style={{ backgroundColor: activePalette.connectorHex }}
          >
            <span
              className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
              style={{ backgroundColor: activePalette.primaryHex }}
            />
          </div>
        )}

        <div
          className="w-full rounded-xl overflow-hidden bg-white transition-colors"
          style={{
            border: `1.5px solid ${activePalette.borderHex}`,
          }}
        >
          {/* Card Header */}
          <div
            className="px-3 py-1.5 flex items-center justify-between gap-2"
            style={{
              backgroundColor: isClassic ? activePalette.tintBgHex : activePalette.softBgHex,
              borderBottom: `1px solid ${activePalette.borderHex}`,
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-5 h-5 rounded-md text-[11px] font-black text-white flex items-center justify-center shrink-0 tabular-nums"
                style={{ backgroundColor: activePalette.primaryHex }}
              >
                {globalIndex + 1}
              </span>
              <span
                className="text-xs font-black truncate"
                style={{ color: activePalette.darkHex }}
              >
                {stage.label}
              </span>
            </div>

            <span
              className="text-[11px] font-bold flex items-center gap-1 shrink-0 tabular-nums whitespace-nowrap"
              style={{ color: activePalette.badgeTextHex }}
            >
              <Clock className="w-3 h-3" />
              <span>
                {stage.minutes} {isFrenchSheet ? "min" : "د"}
              </span>
            </span>
          </div>

          {/* Card Body */}
          <div className="px-3 py-2 space-y-1.5 text-[11.5px] leading-snug text-slate-800">
            {stage.heading.trim() ? (
              <div className="font-bold text-slate-900">{stage.heading}</div>
            ) : (
              <div className="h-4 border-b border-dotted border-slate-400" />
            )}

            {!isCompact && stage.objective.trim() && (
              <div
                className="text-[11px] font-semibold px-2 py-0.5 rounded"
                style={{
                  backgroundColor: activePalette.softBgHex,
                  color: activePalette.darkHex,
                }}
              >
                {isFrenchSheet ? "Objectif : " : "الهدف: "}
                {stage.objective}
              </div>
            )}

            {!isCompact && hasSteps ? (
              <ul className="space-y-1 pt-0.5">
                {stage.steps
                  .filter((st) => st.trim().length > 0)
                  .map((step, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span
                        className="font-black text-xs leading-tight shrink-0"
                        style={{ color: activePalette.primaryHex }}
                      >
                        +
                      </span>
                      <span className="text-slate-700">{step}</span>
                    </li>
                  ))}
              </ul>
            ) : (
              /* Dotted writing lines for compact / blank handwriting mode */
              <div className="space-y-2.5 pt-1 pb-0.5">
                <div className="h-3.5 border-b border-dotted border-slate-400" />
                <div className="h-3.5 border-b border-dotted border-slate-400" />
                {!hasSteps && <div className="h-3.5 border-b border-dotted border-slate-400" />}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. Primary Control Studio Bar (Hidden on Print) */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        {/* Top Row: Title + Mode Switcher + Print CTA */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <span>نموذج تخطيط الحصة</span>
              <span>·</span>
              <span>مؤسسات الريادة (A4 أفقي)</span>
              <span>·</span>
              <span className="tabular-nums text-slate-700">
                المدة الإجمالية: {totalMinutes} دقيقة
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              الخريطة الذهنية للدرس — بمراحل الحصة ومددها الزمنية
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Segmented Toggle */}
            <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setMode("explicit")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === "explicit"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                التعليم الصريح
              </button>
              <button
                type="button"
                onClick={() => setMode("intensive")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === "intensive"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                الدعم المكثف (TaRL)
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrintLandscape}
              className="bg-blue-700 hover:bg-blue-800 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة A4 أفقي / PDF</span>
            </button>
          </div>
        </div>

        {/* Second Row: Lesson Selectors + Prev/Next + Studio Toggles */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-3">
          {/* Dynamic Curriculum Selectors */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 flex-1">
            {/* Subject */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">المادة الدراسية</label>
              {mode === "explicit" ? (
                <select
                  value={explicitSubject}
                  onChange={(e) => setExplicitSubject(e.target.value as ExplicitSubject)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                >
                  {EXPLICIT_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.labelAr}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={intensiveSubject}
                  onChange={(e) => setIntensiveSubject(e.target.value as IntensiveSubject)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                >
                  <option value="AR">اللغة العربية</option>
                  <option value="MATH">الرياضيات</option>
                  <option value="FR">اللغة الفرنسية</option>
                </select>
              )}
            </div>

            {/* Level */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">المستوى</label>
              <select
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
              >
                {REMEDIATION_LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.labelAr} ({l.labelFr})
                  </option>
                ))}
              </select>
            </div>

            {mode === "explicit" ? (
              <>
                {/* Stage */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">المرحلة</label>
                  <select
                    value={stageNum}
                    onChange={(e) => setStageNum(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((st) => (
                      <option key={st} value={st}>
                        المرحلة {st}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Week */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">الأسبوع</label>
                  <select
                    value={weekNum}
                    onChange={(e) => setWeekNum(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5].map((w) => (
                      <option key={w} value={w}>
                        الأسبوع {w}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Session */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">الحصة</label>
                  <select
                    value={sessionNum}
                    onChange={(e) => setSessionNum(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((h) => (
                      <option key={h} value={h}>
                        الحصة {h}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                {/* Parcours */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">المسار (TaRL)</label>
                  <select
                    value={parcours}
                    onChange={(e) => setParcours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                  >
                    {REMEDIATION_PARCOURS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.labelAr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Intensive Session 1..24 */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">الحصة (1 إلى 24)</label>
                  <select
                    value={intensiveSessionNum}
                    onChange={(e) => setIntensiveSessionNum(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                  >
                    {Array.from({ length: 24 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        الحصة {n}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          {/* Stepper + Quick Action Tools */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <button
                type="button"
                onClick={handlePrevSession}
                className="px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition cursor-pointer flex items-center gap-1 whitespace-nowrap"
                title="الحصة السابقة"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                <span>السابقة</span>
              </button>
              <div className="w-px h-5 bg-slate-200" />
              <button
                type="button"
                onClick={handleNextSession}
                className="px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition cursor-pointer flex items-center gap-1 whitespace-nowrap"
                title="الحصة التالية"
              >
                <span>التالية</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSettingsPanel((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer whitespace-nowrap shrink-0 ${
                showSettingsPanel
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>الشكل والترويسة</span>
              {showSettingsPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setShowEditorPanel((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer whitespace-nowrap shrink-0 ${
                showEditorPanel
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white hover:bg-emerald-50 text-emerald-900 border-emerald-200"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>تعديل المحتوى</span>
              {showEditorPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleApplyBlankTemplate}
              className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition cursor-pointer whitespace-nowrap shrink-0"
              title="تحويل الورقة إلى نموذج فارغ بأسطر منقطة للكتابة اليدوية"
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>نموذج فارغ للقلم</span>
            </button>
          </div>
        </div>

        {/* Quick Shape / Detail Strip (Always 1-click accessible) */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Shape quick toggle */}
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">الشكل:</span>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, shape: "radial" }))}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                  settings.shape === "radial"
                    ? "bg-blue-50 text-blue-800 border border-blue-300"
                    : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>فروع حول المركز</span>
              </button>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, shape: "flow" }))}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                  settings.shape === "flow"
                    ? "bg-blue-50 text-blue-800 border border-blue-300"
                    : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>تسلسل بالأسهم</span>
              </button>
            </div>

            {/* Detail quick toggle */}
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">التفصيل:</span>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, detail: "full" }))}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer whitespace-nowrap ${
                  settings.detail === "full"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                مفصّلة
              </button>
              <button
                type="button"
                onClick={() => setSettings((s) => ({ ...s, detail: "compact" }))}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer whitespace-nowrap ${
                  settings.detail === "compact"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                موجزة للقلم
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
            {savedEditsMap[lessonKey] && (
              <button
                type="button"
                onClick={handleResetCurrentLesson}
                className="text-rose-700 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة للنص الافتراضي</span>
              </button>
            )}
            {savedNotice && (
              <span className="text-emerald-700 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>تمت الاستعادة</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. Collapsible Appearance & Official Header Panel (No-Print) */}
      {showSettingsPanel && (
        <div className="no-print bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-blue-700" />
              <span>إعدادات الورقة، الألوان، والترويسة الرسمية</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowSettingsPanel(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              إغلاق
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Skin */}
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-700">النمط البصري للبطاقات</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, skin: "pro" }))}
                  className={`py-2 px-3 rounded-xl font-bold border transition cursor-pointer ${
                    settings.skin === "pro"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  مؤطّر حديث
                </button>
                <button
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, skin: "classic" }))}
                  className={`py-2 px-3 rounded-xl font-bold border transition cursor-pointer ${
                    settings.skin === "classic"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  كلاسيكي رسمي
                </button>
              </div>
            </div>

            {/* Color Theme */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-bold text-slate-700">لوحة الألوان</label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, theme: "subject" }))}
                  className={`px-3 py-2 rounded-xl font-bold border transition cursor-pointer ${
                    settings.theme === "subject"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  تلقائي حسب المادة
                </button>
                {(Object.keys(PALETTES) as Exclude<MapTheme, "subject">[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, theme: key }))}
                    className={`px-3 py-2 rounded-xl font-bold border flex items-center gap-1.5 transition cursor-pointer ${
                      settings.theme === key
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: PALETTES[key].primaryHex }}
                    />
                    <span>{PALETTES[key].labelAr}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-slate-200 text-xs">
            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showHeader}
                onChange={(e) => setSettings((s) => ({ ...s, showHeader: e.target.checked }))}
                className="w-4 h-4 accent-blue-700"
              />
              <span>إظهار الترويسة الرسمية للوزارة</span>
            </label>

            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showFooterBoxes}
                onChange={(e) => setSettings((s) => ({ ...s, showFooterBoxes: e.target.checked }))}
                className="w-4 h-4 accent-blue-700"
              />
              <span>إظهار صندوقي الخلاصة والواجبات المدرسية</span>
            </label>

            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showVisa}
                onChange={(e) => setSettings((s) => ({ ...s, showVisa: e.target.checked }))}
                className="w-4 h-4 accent-blue-700"
              />
              <span>إظهار خانات التوقيعات والمصادقة (الأستاذ / المدير / المفتش)</span>
            </label>
          </div>

          {/* Header fields */}
          {settings.showHeader && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-200 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">الأكاديمية الجهوية</label>
                <input
                  type="text"
                  value={settings.academy}
                  onChange={(e) => setSettings((s) => ({ ...s, academy: e.target.value }))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">المديرية الإقليمية</label>
                <input
                  type="text"
                  value={settings.directorate}
                  onChange={(e) => setSettings((s) => ({ ...s, directorate: e.target.value }))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">المؤسسة التعليمية</label>
                <input
                  type="text"
                  value={settings.institution}
                  onChange={(e) => setSettings((s) => ({ ...s, institution: e.target.value }))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">اسم الأستاذ(ة)</label>
                <input
                  type="text"
                  value={settings.teacherName}
                  onChange={(e) => setSettings((s) => ({ ...s, teacherName: e.target.value }))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">الموسم الدراسي</label>
                <input
                  type="text"
                  value={settings.schoolYear}
                  onChange={(e) => setSettings((s) => ({ ...s, schoolYear: e.target.value }))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">تاريخ الحصة (اختياري)</label>
                <input
                  type="date"
                  value={settings.lessonDate}
                  onChange={(e) => setSettings((s) => ({ ...s, lessonDate: e.target.value }))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-600 mb-1">
                  رقم أو رمز الخريطة (اتركه فارغاً للتوليد التلقائي: {autoRefCode})
                </label>
                <input
                  type="text"
                  value={settings.customCode}
                  onChange={(e) => setSettings((s) => ({ ...s, customCode: e.target.value }))}
                  placeholder={autoRefCode}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Collapsible Live Content Editor (No-Print) */}
      {showEditorPanel && (
        <div className="no-print bg-emerald-50/40 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80 pb-2.5">
            <h3 className="text-sm font-black text-emerald-950 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-emerald-700" />
              <span>تعديل محتوى الخريطة الذهنية (يُحفظ تلقائياً في متصفحك)</span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetCurrentLesson}
                className="text-xs font-bold text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة للنص الافتراضي</span>
              </button>
              <button
                type="button"
                onClick={() => setShowEditorPanel(false)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2.5 py-1 cursor-pointer"
              >
                إغلاق المحرر
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">عنوان الدرس / الحصة</label>
              <input
                type="text"
                value={lesson.title}
                onChange={(e) => updateLesson((prev) => ({ ...prev, title: e.target.value }))}
                dir={isFrenchSheet ? "ltr" : "rtl"}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                افتتاح الحصة / الطقوس الاعتيادية (سطر لكل نقطة)
              </label>
              <textarea
                rows={2}
                value={lesson.openingPoints.join("\n")}
                onChange={(e) =>
                  updateLesson((prev) => ({
                    ...prev,
                    openingPoints: e.target.value.split("\n"),
                  }))
                }
                dir={isFrenchSheet ? "ltr" : "rtl"}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          {/* Stages Editor */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-800">
                مراحل الحصة ({lesson.stages.length} مراحل · المجموع {totalMinutes} دقيقة)
              </span>
              <button
                type="button"
                onClick={handleAddStage}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة مرحلة</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {lesson.stages.map((st, idx) => (
                <div
                  key={st.id}
                  className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-slate-900 tabular-nums">مرحلة #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveStage(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                        title="تحريك للأعلى"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStage(idx, 1)}
                        disabled={idx === lesson.stages.length - 1}
                        className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                        title="تحريك للأسفل"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveStage(st.id)}
                        disabled={lesson.stages.length <= 2}
                        className="p-1 rounded hover:bg-rose-50 text-rose-600 disabled:opacity-30 cursor-pointer"
                        title="حذف المرحلة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-9">
                      <input
                        type="text"
                        value={st.label}
                        onChange={(e) =>
                          updateLesson((prev) => ({
                            ...prev,
                            stages: prev.stages.map((item) =>
                              item.id === st.id ? { ...item, label: e.target.value } : item
                            ),
                          }))
                        }
                        dir={isFrenchSheet ? "ltr" : "rtl"}
                        placeholder="اسم المرحلة (مثال: النمذجة)"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-slate-900"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={st.minutes}
                        onChange={(e) =>
                          updateLesson((prev) => ({
                            ...prev,
                            stages: prev.stages.map((item) =>
                              item.id === st.id ? { ...item, minutes: Number(e.target.value) || 0 } : item
                            ),
                          }))
                        }
                        placeholder="د"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 font-bold text-center tabular-nums text-slate-900"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    value={st.heading}
                    onChange={(e) =>
                      updateLesson((prev) => ({
                        ...prev,
                        stages: prev.stages.map((item) =>
                          item.id === st.id ? { ...item, heading: e.target.value } : item
                        ),
                      }))
                    }
                    dir={isFrenchSheet ? "ltr" : "rtl"}
                    placeholder="العنوان الفرعي للنشاط"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900"
                  />

                  <input
                    type="text"
                    value={st.objective}
                    onChange={(e) =>
                      updateLesson((prev) => ({
                        ...prev,
                        stages: prev.stages.map((item) =>
                          item.id === st.id ? { ...item, objective: e.target.value } : item
                        ),
                      }))
                    }
                    dir={isFrenchSheet ? "ltr" : "rtl"}
                    placeholder="الهدف الإجرائي للمرحلة (اختياري)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700"
                  />

                  <textarea
                    rows={3}
                    value={st.steps.join("\n")}
                    onChange={(e) =>
                      updateLesson((prev) => ({
                        ...prev,
                        stages: prev.stages.map((item) =>
                          item.id === st.id ? { ...item, steps: e.target.value.split("\n") } : item
                        ),
                      }))
                    }
                    dir={isFrenchSheet ? "ltr" : "rtl"}
                    placeholder="خطوات التدبير (سطر لكل خطوة)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Learned & Homework Editors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-emerald-200/80">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                ماذا تعلمتم اليوم؟ / الوسائل الديداكتيكية (سطر لكل بند)
              </label>
              <textarea
                rows={2}
                value={lesson.learnedPoints.join("\n")}
                onChange={(e) =>
                  updateLesson((prev) => ({
                    ...prev,
                    learnedPoints: e.target.value.split("\n"),
                  }))
                }
                dir={isFrenchSheet ? "ltr" : "rtl"}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                الواجبات المدرسية / الامتداد (سطر لكل بند)
              </label>
              <textarea
                rows={2}
                value={lesson.homeworkPoints.join("\n")}
                onChange={(e) =>
                  updateLesson((prev) => ({
                    ...prev,
                    homeworkPoints: e.target.value.split("\n"),
                  }))
                }
                dir={isFrenchSheet ? "ltr" : "rtl"}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. Printable A4 Landscape Lesson Mind Map Sheet */}
      <div className="overflow-x-auto pb-2">
        <div
          dir={isFrenchSheet ? "ltr" : "rtl"}
          className="print-sheet-landscape mx-auto bg-white rounded-2xl border border-slate-300 shadow-lg p-5 sm:p-6 space-y-3.5 text-slate-900"
          style={{
            minWidth: "920px",
            maxWidth: "1122px",
          }}
        >
          {/* Official 3-Column Moroccan Ministry Header */}
          {settings.showHeader && (
            <div
              className="grid grid-cols-3 items-center gap-3 pb-2.5"
              style={{ borderBottom: `2px solid ${activePalette.primaryHex}` }}
            >
              {/* Kingdom / Ministry Column */}
              <div className="text-[11px] leading-relaxed font-bold text-slate-800">
                <div>{isFrenchSheet ? "Royaume du Maroc" : "المملكة المغربية"}</div>
                <div className="text-slate-600 font-semibold">
                  {isFrenchSheet
                    ? "Ministère de l'Éducation Nationale, du Préscolaire et des Sports"
                    : "وزارة التربية الوطنية والتعليم الأولي والرياضة"}
                </div>
                <div className="text-[10.5px] text-slate-600">{settings.academy}</div>
                <div className="text-[10.5px] text-slate-600">{settings.directorate}</div>
              </div>

              {/* Center Logo & Sheet Title */}
              <div className="text-center flex flex-col items-center justify-center gap-1">
                <img
                  src="/morocco-ministry-logo.png"
                  alt="شعار وزارة التربية الوطنية"
                  className="h-10 w-auto object-contain"
                />
                <div
                  className="text-sm font-black tracking-tight"
                  style={{ color: activePalette.darkHex }}
                >
                  {isFrenchSheet ? "Carte Mentale de la Séance" : "الخريطة الذهنية للدرس"}
                </div>
                <div className="text-[11px] font-bold text-slate-600">
                  {mode === "explicit"
                    ? isFrenchSheet
                      ? `Enseignement Explicite · ${subjectDisplayLabel} · ${levelDisplayLabel}`
                      : `التعليم الصريح · ${subjectDisplayLabel} · ${levelDisplayLabel}`
                    : isFrenchSheet
                    ? `Soutien Intensif TaRL · ${subjectDisplayLabel} · ${levelDisplayLabel}`
                    : `الدعم المكثف TaRL · ${subjectDisplayLabel} · ${levelDisplayLabel}`}
                </div>
              </div>

              {/* Institution / Teacher / Ref Code Column */}
              <div
                className={`text-[11px] leading-relaxed font-bold text-slate-800 ${
                  isFrenchSheet ? "text-right" : "text-left"
                }`}
              >
                <div>
                  <span className="text-slate-500">{isFrenchSheet ? "Établissement : " : "المؤسسة: "}</span>
                  <span>{settings.institution}</span>
                </div>
                <div>
                  <span className="text-slate-500">{isFrenchSheet ? "Enseignant(e) : " : "الأستاذ(ة): "}</span>
                  <span>{settings.teacherName}</span>
                </div>
                <div className="tabular-nums">
                  <span className="text-slate-500">{isFrenchSheet ? "Année : " : "الموسم: "}</span>
                  <span>{settings.schoolYear}</span>
                  {settings.lessonDate && (
                    <span> · {settings.lessonDate}</span>
                  )}
                </div>
                <div
                  className="font-black tabular-nums text-[11px]"
                  style={{ color: activePalette.primaryHex }}
                >
                  {settings.customCode.trim() || autoRefCode}
                </div>
              </div>
            </div>
          )}

          {/* Compact Title Banner (when header is hidden OR in Flow shape) */}
          {(!settings.showHeader || settings.shape === "flow") && (
            <div
              className="rounded-xl px-4 py-2.5 flex items-center justify-between gap-4"
              style={{
                backgroundColor: activePalette.softBgHex,
                border: `1.5px solid ${activePalette.borderHex}`,
              }}
            >
              <div className="min-w-0">
                <div
                  className="text-[11px] font-bold"
                  style={{ color: activePalette.badgeTextHex }}
                >
                  {subjectDisplayLabel} · {levelDisplayLabel} · {settings.customCode.trim() || autoRefCode}
                </div>
                <div className="text-base font-black text-slate-900 truncate">
                  {lesson.title.trim() || (isFrenchSheet ? "Titre de la séance : ..............................................." : "عنوان الدرس / الحصة: ...........................................................")}
                </div>
              </div>
              <div
                className="px-3 py-1.5 rounded-lg text-xs font-black text-white flex items-center gap-1.5 shrink-0 tabular-nums"
                style={{ backgroundColor: activePalette.primaryHex }}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {totalMinutes} {isFrenchSheet ? "min" : "دقيقة"}
                </span>
              </div>
            </div>
          )}

          {/* Opening / Rituals Strip */}
          <div
            className="rounded-xl px-3.5 py-2 flex flex-col sm:flex-row sm:items-center gap-2 text-[11.5px]"
            style={{
              backgroundColor: activePalette.softBgHex,
              border: `1px dashed ${activePalette.borderHex}`,
            }}
          >
            <div
              className="font-black flex items-center gap-1.5 shrink-0 whitespace-nowrap"
              style={{ color: activePalette.darkHex }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: activePalette.primaryHex }} />
              <span>
                {isFrenchSheet ? "Ouverture de la séance :" : "افتتاح الحصة والتمهيد:"}
              </span>
            </div>

            {lesson.openingPoints.filter((p) => p.trim()).length > 0 && settings.detail === "full" ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-700 font-semibold">
                {lesson.openingPoints
                  .filter((p) => p.trim())
                  .map((pt, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1">
                      <span style={{ color: activePalette.primaryHex }}>•</span>
                      <span>{pt}</span>
                    </span>
                  ))}
              </div>
            ) : (
              <div className="flex-1 h-4 border-b border-dotted border-slate-400" />
            )}
          </div>

          {/* MAIN MIND MAP CANVAS */}
          {settings.shape === "radial" ? (
            /* RADIAL LAYOUT: 3 Columns [First Half | Central Medallion Hub | Second Half] */
            <div className="grid grid-cols-[1fr_196px_1fr] items-center gap-x-5 gap-y-3 py-1">
              {/* First Branch Column */}
              <div className="space-y-3">
                {firstHalfStages.map((stage, idx) =>
                  renderStageCard(
                    stage,
                    idx,
                    isFrenchSheet ? "inner-right" : "inner-left"
                  )
                )}
              </div>

              {/* Central Medallion Hub */}
              <div className="flex flex-col items-center justify-center relative">
                {/* Vertical Spine connecting radial branches cleanly */}
                <div
                  className="w-48 h-48 rounded-full flex flex-col items-center justify-center text-center p-4 shadow-sm relative z-10"
                  style={{
                    backgroundColor: activePalette.softBgHex,
                    border: `3px solid ${activePalette.primaryHex}`,
                    boxShadow: `0 0 0 4px #ffffff, 0 0 0 5.5px ${activePalette.borderHex}`,
                  }}
                >
                  <span
                    className="text-[10.5px] font-black uppercase tracking-wide"
                    style={{ color: activePalette.badgeTextHex }}
                  >
                    {subjectDisplayLabel} · {levelDisplayLabel}
                  </span>

                  <div className="mt-1.5 text-[13px] font-black text-slate-900 leading-snug line-clamp-3">
                    {lesson.title.trim() || (
                      <span className="block space-y-2 w-32 mx-auto pt-1">
                        <span className="block h-3 border-b border-dotted border-slate-500" />
                        <span className="block h-3 border-b border-dotted border-slate-500" />
                      </span>
                    )}
                  </div>

                  <div
                    className="mt-2 pt-1.5 w-32 text-[10.5px] font-bold text-slate-600 tabular-nums"
                    style={{ borderTop: `1px solid ${activePalette.borderHex}` }}
                  >
                    {mode === "explicit"
                      ? isFrenchSheet
                        ? `P${stageNum} · S${weekNum} · Séance ${sessionNum}`
                        : `م ${stageNum} · أ ${weekNum} · ح ${sessionNum}`
                      : isFrenchSheet
                      ? `Parcours ${parcours} · Séance ${intensiveSessionNum}`
                      : `المسار ${parcours} · الحصة ${intensiveSessionNum}`}
                  </div>

                  <div
                    className="mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white flex items-center gap-1 tabular-nums"
                    style={{ backgroundColor: activePalette.primaryHex }}
                  >
                    <Clock className="w-3 h-3" />
                    <span>
                      {totalMinutes} {isFrenchSheet ? "min" : "د"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Second Branch Column */}
              <div className="space-y-3">
                {secondHalfStages.map((stage, idx) =>
                  renderStageCard(
                    stage,
                    splitIndex + idx,
                    isFrenchSheet ? "inner-left" : "inner-right"
                  )
                )}
              </div>
            </div>
          ) : (
            /* FLOW LAYOUT: 3-Column Sequential Grid with Directional Arrows */
            <div className="grid grid-cols-3 gap-4 py-1 items-stretch">
              {lesson.stages.map((stage, idx) => {
                const isLastInRow = (idx + 1) % 3 === 0;
                const isLastOverall = idx === lesson.stages.length - 1;
                return (
                  <div key={stage.id} className="relative flex flex-col">
                    <div className="flex-1">{renderStageCard(stage, idx)}</div>
                    {!isLastInRow && !isLastOverall && (
                      <div
                        className={`absolute top-1/2 -translate-y-1/2 z-10 w-4 h-4 flex items-center justify-center font-black text-sm ${
                          isFrenchSheet ? "-right-4" : "-left-4"
                        }`}
                        style={{ color: activePalette.primaryHex }}
                      >
                        {isFrenchSheet ? "→" : "←"}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom 2-Column Synthesis & Homework Boxes */}
          {settings.showFooterBoxes && (
            <div className="grid grid-cols-2 gap-3.5 pt-1">
              {/* Box 1: What we learned / Supports */}
              <div
                className="rounded-xl p-2.5 bg-white space-y-1"
                style={{ border: `1.5px solid ${activePalette.borderHex}` }}
              >
                <div
                  className="text-[11.5px] font-black flex items-center gap-1.5 pb-1"
                  style={{
                    color: activePalette.darkHex,
                    borderBottom: `1px solid ${activePalette.tintBgHex}`,
                  }}
                >
                  <BookOpen className="w-3.5 h-3.5" style={{ color: activePalette.primaryHex }} />
                  <span>
                    {isFrenchSheet
                      ? "Ce que nous avons appris / Supports didactiques"
                      : "ماذا تعلمتم اليوم؟ / الوسائل الديداكتيكية"}
                  </span>
                </div>

                {lesson.learnedPoints.filter((l) => l.trim()).length > 0 && settings.detail === "full" ? (
                  <ul className="space-y-0.5 text-[11px] text-slate-700">
                    {lesson.learnedPoints
                      .filter((l) => l.trim())
                      .map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span style={{ color: activePalette.primaryHex }} className="font-black">
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    <div className="h-3.5 border-b border-dotted border-slate-400" />
                    <div className="h-3.5 border-b border-dotted border-slate-400" />
                  </div>
                )}
              </div>

              {/* Box 2: Homework / Extension */}
              <div
                className="rounded-xl p-2.5 bg-white space-y-1"
                style={{ border: `1.5px solid ${activePalette.borderHex}` }}
              >
                <div
                  className="text-[11.5px] font-black flex items-center gap-1.5 pb-1"
                  style={{
                    color: activePalette.darkHex,
                    borderBottom: `1px solid ${activePalette.tintBgHex}`,
                  }}
                >
                  <FileEdit className="w-3.5 h-3.5" style={{ color: activePalette.primaryHex }} />
                  <span>
                    {isFrenchSheet
                      ? "Devoirs à la maison / Prolongement"
                      : "الواجبات المدرسية / الامتداد"}
                  </span>
                </div>

                {lesson.homeworkPoints.filter((h) => h.trim()).length > 0 && settings.detail === "full" ? (
                  <ul className="space-y-0.5 text-[11px] text-slate-700">
                    {lesson.homeworkPoints
                      .filter((h) => h.trim())
                      .map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span style={{ color: activePalette.primaryHex }} className="font-black">
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    <div className="h-3.5 border-b border-dotted border-slate-400" />
                    <div className="h-3.5 border-b border-dotted border-slate-400" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Optional Signatures / Visa Row */}
          {settings.showVisa && (
            <div
              className="grid grid-cols-3 gap-3 pt-2 text-[11px] font-bold text-slate-700"
              style={{ borderTop: `1px solid ${activePalette.tintBgHex}` }}
            >
              <div className="border border-slate-200 rounded-lg p-2 h-14 flex flex-col justify-between">
                <span>{isFrenchSheet ? "Signature de l'enseignant(e)" : "توقيع الأستاذ(ة)"}</span>
              </div>
              <div className="border border-slate-200 rounded-lg p-2 h-14 flex flex-col justify-between">
                <span>{isFrenchSheet ? "Visa du Directeur / Directrice" : "توقيع وخاتم المدير(ة)"}</span>
              </div>
              <div className="border border-slate-200 rounded-lg p-2 h-14 flex flex-col justify-between">
                <span>{isFrenchSheet ? "Visa de l'Inspecteur / Inspectrice" : "توقيع المفتش(ة) التربوي(ة)"}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
