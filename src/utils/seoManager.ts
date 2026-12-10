import { TabKey, GradeLevelId } from "../types";
import { EDUCATIONAL_LEVELS_DATA } from "../data/educationalLevelsData";
import { getLevelExamsStats } from "../data/levelExamsBankData";

const SITE_URL = "https://www.profpress.net/";

interface TabSeoConfig {
  title: string;
  description: string;
  keywords: string;
}

const DEFAULT_SEO: TabSeoConfig = {
  title: "بروف بريس Profpress – فروض ودروس ووثائق الأستاذ 2026/2027",
  description:
    "حمّل مجاناً فروض المراقبة المستمرة المصححة، دروس التعليم الصريح وطارل، وثائق الأستاذ، الشاشة التفاعلية ومباريات التعليم لجميع المستويات على بروف بريس.",
  keywords:
    "بروف بريس, Profpress, فروض المراقبة المستمرة, فروض الابتدائي, فروض الإعدادي, فروض الباكالوريا, التعليم الصريح, مدارس الريادة, طارل TaRL, وثائق الأستاذ, مسار, مباريات التعليم",
};

const TAB_SEO_OVERRIDES: Partial<Record<TabKey, TabSeoConfig>> = {
  home: DEFAULT_SEO,
  primaire: {
    title: "التعليم الابتدائي 1AEP–6AEP – فروض ودروس الريادة | بروف بريس",
    description:
      "تصفح وحمّل مجاناً أزيد من 1350 نموذج فرض مصحح PDF وWord، دروس التعليم الصريح، وخطاطات الدعم لجميع مستويات الابتدائي من الأول إلى السادس.",
    keywords:
      "التعليم الابتدائي المغرب, فروض المرحلة 1 2 3 4, دروس الابتدائي, مدارس الريادة, التعليم الصريح, 1AEP, 2AEP, 3AEP, 4AEP, 5AEP, 6AEP, بروف بريس",
  },
  explicit_teaching: {
    title: "دروس التعليم الصريح لمؤسسات الريادة (1–6) | بروف بريس",
    description:
      "حمّل جميع عروض وبطاقات ومجزوءات التعليم الصريح لمؤسسات الريادة في العربية والفرنسية والرياضيات والنشاط العلمي للمستويات 1 إلى 6.",
    keywords:
      "التعليم الصريح, مؤسسات الريادة, دروس الريادة, طارل, التعليم الابتدائي المغرب, بروف بريس",
  },
  intensive_support: {
    title: "حصص الدعم المكثف TaRL (المستويات 1 إلى 6) | بروف بريس",
    description:
      "حقيبة حصص الدعم المكثف طارل لمؤسسات الريادة (24 حصة لكل مادة): عروض PPTX، جذاذات، كراسات المتعلم، ومصفوفات المحتويات للتحميل المباشر.",
    keywords:
      "الدعم المكثف, طارل TaRL, حصص الدعم, مدارس الريادة, عروض PPTX, بروف بريس",
  },
  pedagogical_docs: {
    title: "مركز الوثائق التربوية وأدوات الأستاذ 2026/2027 | بروف بريس",
    description:
      "جميع وثائق الأستاذ الجاهزة للتعديل والطباعة A4: الملف التراكمي، استعمال الزمن، المذكرة اليومية، سجل الحضور، شبكات مسار، والشاشة التفاعلية.",
    keywords:
      "وثائق الأستاذ, الملف التراكمي, المذكرة اليومية, استعمال الزمن, سجل الحضور والغياب, شبكات مسار, بروف بريس",
  },
  competitions: {
    title: "مباريات التعليم 2026/2027 – التوصيفات والنماذج | بروف بريس",
    description:
      "حضّر لمباريات ولوج المراكز الجهوية CRMEF وأطر التدريس بالمغرب: التوصيفات الرسمية، مواضيع الامتحانات المصححة، والدروس البيداغوجية.",
    keywords:
      "مباراة التعليم, CRMEF, توصيفات مباراة التعليم 2026, نماذج امتحانات التعليم, علوم التربية, الديداكتيك",
  },
  professional_exams: {
    title: "الامتحانات المهنية لوزارة التربية الوطنية | بروف بريس",
    description:
      "مواضيع الامتحانات المهنية السابقة مع عناصر الإجابة، ملخصات علوم التربية والديداكتيك، والمستجدات التربوية للتحضير للدرجة الأولى.",
    keywords:
      "الامتحان المهني, الامتحانات المهنية للتعليم, ديداكتيك المواد, علوم التربية, الدرجة الأولى, بروف بريس",
  },
  movements_schools: {
    title: "الحركات الانتقالية ودليل المؤسسات بالمغرب | بروف بريس",
    description:
      "تصفح دليل المؤسسات التعليمية، رموز GRESA، خريطة المعطيات، ومستجدات الحركات الانتقالية لنساء ورجال التعليم بالمغرب.",
    keywords:
      "الحركة الانتقالية, دليل المؤسسات التعليمية المغرب, GRESA, الأكاديميات الجهوية, بروف بريس",
  },
  mindmaps: {
    title: "الخطاطات الذهنية التربوية وخطاطات التعليم الصريح | بروف بريس",
    description:
      "تصفح وحمّل خطاطات الأسابيع 1 و2 و3 للتعليم الصريح، خطاطات الدعم المكثف (432 حصة PPTX)، وخطاطات علوم التربية وطارل الفرنسية.",
    keywords:
      "الخطاطات الذهنية, خطاطات التعليم الصريح, علوم التربية, المقاربة بالكفايات, طارل الفرنسية, بروف بريس",
  },
  eduraeda_generator: {
    title: "مولد الجذاذات والخطاطات الذكي (EduRaeda) | بروف بريس",
    description:
      "أداة مدمجة داخل بروف بريس لتحويل الدروس والوثائق التعليمية إلى جذاذات تربوية وخطاطات ذهنية احترافية جاهزة للتعديل والطباعة.",
    keywords:
      "مولد الجذاذات, مولد الخطاطات الذهنية, EduRaeda, جذاذات تربوية, خطاطات بصرية, التعليم الصريح, بروف بريس",
  },
  classroom_screen: {
    title: "شاشة العرض التفاعلية الحماسية للدروس | أدوات الأستاذ",
    description:
      "اعرض دروس PowerPoint وGoogle Slides في الفصل بجانب لوحة المتسابقين، القرعة العشوائية بالصوت، مؤقت الأنشطة ومنصة تتويج أحسن تلميذ.",
    keywords:
      "شاشة تفاعلية للدروس, أدوات الأستاذ, قرعة عشوائية للتلاميذ, لوحة المتسابقين, عرض الدروس في الفصل, مدارس الريادة, بروف بريس",
  },
  covers: {
    title: "منشئ واجهات الملفات التربوية بالعربية والفرنسية | بروف بريس",
    description:
      "صمّم وحمّل مجاناً واجهات احترافية للملف التراكمي، دفتر النصوص، الجذاذات، والمراقبة المستمرة بالعربية والفرنسية بصيغة PDF وPNG جاهزة للطباعة A4.",
    keywords:
      "منشئ واجهات الملفات, غلاف الملف التراكمي, page de garde dossier cumulatif, واجهات ملفات الأستاذ, مدارس الريادة, طباعة A4",
  },
  attendance_register: {
    title: "سجل الحضور والغياب التفاعلي (نظام 4 أيام) | بروف بريس",
    description:
      "أداة رقمية لتتبع حضور وغياب التلاميذ وفق نظام 4 أيام في الأسبوع مع إحصائيات تلقائية ومبيان التوزيع وطباعة مباشرة A4.",
    keywords:
      "سجل الحضور والغياب, نظام 4 أيام, وثائق الأستاذ, مدارس الريادة, طباعة A4, بروف بريس",
  },
  daily_log: {
    title: "المذكرة اليومية للدعم المكثف والريادة | بروف بريس",
    description:
      "نموذج رسمي قابل للتعديل والطباعة للمذكرة اليومية لأنشطة الدعم المكثف ومؤسسات الريادة بصيغة A4.",
    keywords:
      "المذكرة اليومية, الدعم المكثف, طارل, مدارس الريادة, وثائق الأستاذ, بروف بريس",
  },
  timetable: {
    title: "نماذج استعمال الزمن TaRL ومؤسسات الريادة | بروف بريس",
    description:
      "7 نماذج رسمية لاستعمال الزمن لفترة الدعم المكثف والتعليم الصريح قابلة للتعديل والتصدير بصيغة Word وPDF.",
    keywords:
      "استعمال الزمن, جدول الحصص, طارل, الدعم المكثف, مدارس الريادة, بروف بريس",
  },
  holidays: {
    title: "لائحة العطل المدرسية الرسمية 2026/2027 بالمغرب | بروف بريس",
    description:
      "اللائحة الرسمية الكاملة للعطل المدرسية والأعياد الدينية والوطنية بالموسم الدراسي 2026/2027 جاهزة للطباعة A4.",
    keywords:
      "لائحة العطل المدرسية 2026 2027, العطل المدرسية المغرب, وزارة التربية الوطنية, بروف بريس",
  },
  news: {
    title: "مستجدات وأخبار التعليم بالمغرب 2026/2027 | بروف بريس",
    description:
      "تابع آخر المذكرات الوزارية، مستجدات مؤسسات الريادة، الحركة الانتقالية، والامتحانات الإشهادية بالمغرب.",
    keywords:
      "أخبار التعليم المغرب, المذكرات الوزارية, وزارة التربية الوطنية, مستجدات التعليم, بروف بريس",
  },
  articles: {
    title: "مقالات بيداغوجية وعلوم التربية والديداكتيك | بروف بريس",
    description:
      "مقالات تحليلية ودراسات بيداغوجية حول التعليم الصريح، مقاربة طارل، التدبير الصفي، والتقويم التربوي.",
    keywords:
      "مقالات تربوية, علوم التربية, الديداكتيك, التعليم الصريح, بيداغوجيا, بروف بريس",
  },
  orientation: {
    title: "بوابة التوجيه المدرسي والجامعي بالمغرب | بروف بريس",
    description:
      "دليل المدارس العليا والمعاهد، شروط الولوج، عتبات الانتقاء، ومباريات ما بعد الباكالوريا بالمغرب.",
    keywords:
      "التوجيه المدرسي, مباريات ما بعد الباكالوريا, المدارس العليا المغرب, التوجيه الجامعي, بروف بريس",
  },
};

function upsertMetaTag(
  selector: string,
  attrName: "name" | "property",
  attrValue: string,
  content: string
) {
  if (typeof document === "undefined") return;
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(url: string) {
  if (typeof document === "undefined") return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

function injectDynamicJsonLd(tab: TabKey, canonicalUrl: string, seo: TabSeoConfig) {
  if (typeof document === "undefined") return;
  const scriptId = "dynamic-seo-jsonld";
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = scriptId;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: seo.title,
      description: seo.description,
      inLanguage: "ar-MA",
      isPartOf: { "@id": "https://www.profpress.net/#website" },
    },
  ];

  const isGradeLevel = tab in EDUCATIONAL_LEVELS_DATA;
  if (isGradeLevel) {
    const gradeId = tab as GradeLevelId;
    const levelInfo = EDUCATIONAL_LEVELS_DATA[gradeId];
    const examsStats = getLevelExamsStats(gradeId);
    const middleLessonsCount =
      gradeId === "middle_1" ? 81 : gradeId === "middle_2" ? 81 : gradeId === "middle_3" ? 69 : 0;
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "الرئيسية",
          item: SITE_URL,
        },
        ...(levelInfo.cycle === "primary"
          ? [{
              "@type": "ListItem",
              position: 2,
              name: levelInfo.cycleTitle,
              item: `${SITE_URL}?tab=primaire`,
            }]
          : []),
        {
          "@type": "ListItem",
          position: levelInfo.cycle === "primary" ? 3 : 2,
          name: levelInfo.title,
          item: canonicalUrl,
        },
      ],
    });

    graph.push({
      "@type": "Course",
      name:
        middleLessonsCount > 0
          ? `${levelInfo.title} – ${middleLessonsCount} درس وجذاذة و${examsStats.modelsCount} فرض مصحح ${levelInfo.academicYear}`
          : `${levelInfo.title} – دروس وجذاذات و${examsStats.modelsCount} فرض مصحح ${levelInfo.academicYear}`,
      description: seo.description,
      inLanguage: "ar-MA",
      educationalLevel: levelInfo.title,
      provider: {
        "@type": "EducationalOrganization",
        name: "بروف بريس Profpress",
        url: "https://www.profpress.net/",
      },
      about: levelInfo.subjects,
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "online",
        courseWorkload: levelInfo.academicYear,
      },
    });

    if (levelInfo.seoFaqs && levelInfo.seoFaqs.length > 0) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: levelInfo.seoFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      });
    }
  }

  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  });
}

export function updateSeoForTab(tab: TabKey): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  let seo = TAB_SEO_OVERRIDES[tab];
  if (!seo && tab in EDUCATIONAL_LEVELS_DATA) {
    const gradeId = tab as GradeLevelId;
    const lvl = EDUCATIONAL_LEVELS_DATA[gradeId];
    const examsStats = getLevelExamsStats(gradeId);
    const middleLessonsCount =
      gradeId === "middle_1" ? 81 : gradeId === "middle_2" ? 81 : gradeId === "middle_3" ? 69 : 0;
    const examsSnippet =
      examsStats.modelsCount > 0
        ? `و${examsStats.modelsCount} فرض مصحح PDF وWord`
        : "وفروض المراقبة المستمرة";

    seo = {
      title:
        middleLessonsCount > 0
          ? `دروس وفروض ${lvl.title} ${lvl.academicYear} PDF وWord | بروف بريس`
          : `فروض ودروس ${lvl.title} ${lvl.academicYear} PDF | بروف بريس`,
      description:
        middleLessonsCount > 0
          ? `حمّل مجاناً ${middleLessonsCount} درساً وجذاذة في اللغة العربية (التعليم العام ومدارس الريادة) ${examsSnippet} لـ ${lvl.title} PDF وWord وPPTX.`
          : `حمّل مجاناً دروس وجذاذات ${examsSnippet} لـ ${lvl.title} في ${lvl.subjects.slice(0, 4).join("، ")} للموسم ${lvl.academicYear} على بروف بريس.`,
      keywords: [
        lvl.title,
        lvl.shortTitle,
        `دروس ${lvl.title}`,
        `فروض ${lvl.title}`,
        `فروض ${lvl.shortTitle} مع التصحيح`,
        ...(middleLessonsCount > 0
          ? ["مدارس الريادة الإعدادي", "التدريس الصريح", "مرشدي في اللغة العربية", "المفيد في اللغة العربية", "المختار في اللغة العربية", "الرائد في اللغة العربية"]
          : []),
        ...lvl.subjects,
        "دروس",
        "جذاذات",
        "فروض المراقبة المستمرة PDF Word",
        "بروف بريس",
      ].join(", "),
    };
  }
  if (!seo) {
    seo = DEFAULT_SEO;
  }

  const canonicalUrl = tab === "home" ? SITE_URL : `${SITE_URL}?tab=${tab}`;

  document.title = seo.title;
  upsertMetaTag('meta[name="description"]', "name", "description", seo.description);
  upsertMetaTag('meta[name="keywords"]', "name", "keywords", seo.keywords);
  upsertMetaTag('meta[property="og:type"]', "property", "og:type", "website");
  upsertMetaTag('meta[property="og:site_name"]', "property", "og:site_name", "بروف بريس Profpress");
  upsertMetaTag('meta[property="og:title"]', "property", "og:title", seo.title);
  upsertMetaTag('meta[property="og:description"]', "property", "og:description", seo.description);
  upsertMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
  upsertMetaTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
  upsertMetaTag('meta[name="twitter:title"]', "name", "twitter:title", seo.title);
  upsertMetaTag('meta[name="twitter:description"]', "name", "twitter:description", seo.description);
  upsertCanonical(canonicalUrl);
  for (const alternate of document.querySelectorAll<HTMLLinkElement>(
    'link[rel="alternate"][hreflang="ar-MA"], link[rel="alternate"][hreflang="x-default"]',
  )) {
    alternate.href = canonicalUrl;
  }
  injectDynamicJsonLd(tab, canonicalUrl, seo);
}
