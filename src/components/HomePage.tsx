import React, { useState } from "react";
import {
  Sparkles,
  Search,
  Filter,
  ArrowRight,
  ChevronLeft,
  Calendar,
  Clock,
  FileText,
  ClipboardList,
  FolderKanban,
  UserCheck,
  Scroll,
  Table,
  CalendarRange,
  Award,
  MessageSquareQuote,
  Eye,
  Printer,
  Compass,
  GraduationCap,
  School,
  ShieldCheck,
  Zap,
  BookOpen,
  Presentation,
  Edit3,
  CheckCircle2,
  Gamepad2,
  TrendingUp,
  Calculator,
  Mic,
  Languages,
  PenTool,
  CheckSquare,
  Wand2,
  QrCode,
  Palette,
  Hash,
  Share2,
  Download,
  X,
  ExternalLink,
  BookMarked,
  Layers,
  Baby,
  PhoneCall,
  Mail,
  MessageCircle,
  Files,
  Ruler,
  MapPin,
  Monitor,
} from "lucide-react";
import { TabKey, TeacherProfile } from "../types";
import { SmartToolsModal } from "./SmartToolsModal";
import { HolidayReminderBanner } from "./HolidayReminderBanner";
import { EducationalCyclesAccordion } from "./EducationalCyclesAccordion";

interface HomePageProps {
  teacherProfile: TeacherProfile;
  onNavigateToTab: (tab: TabKey) => void;
  onOpenPrintPreview: () => void;
  onOpenContactModal?: () => void;
}

// Official Profpress Direct Links Catalog for Full Integration
export const PROFPRESS_LINKS = {
  main: "https://profpressma.blogspot.com/",
  contact: "https://profpressma.blogspot.com/p/contact-us.html",
  news: "https://profpressma.blogspot.com/search/label/%D9%85%D8%B3%D8%AA%D8%AC%D8%AF%D8%A7%D8%AA",
  articles: "https://profpressma.blogspot.com/search/label/%D9%85%D9%82%D8%A7%D9%84%D8%A7%D8%AA%20%D8%AA%D8%B1%D8%A8%D9%88%D9%8A%D8%A9",
  recruitment: "https://profpressma.blogspot.com/search/label/%D9%85%D8%A8%D8%A7%D8%B1%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AA%D8%B9%D9%84%D9%8A%D9%85",
  inspection: "https://profpressma.blogspot.com/search/label/%D9%85%D8%A8%D8%A7%D8%B1%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AA%D9%81%D8%AA%D9%8A%D8%B4",
  orientation: "https://profpressma.blogspot.com/search/label/%D9%85%D8%A8%D8%A7%D8%B1%D8%A7%D8%A9%20%D8%A7%D9%84%D8%AA%D9%88%D8%AC%D9%8A%D9%87",
  license: "https://profpressma.blogspot.com/p/blog-page_77.html",
  professionalExams: "https://profpressma.blogspot.com/p/blog-page_77.html",
  primary: "https://profpressma.blogspot.com/search/label/%D8%A7%D9%84%D8%AA%D8%B9%D9%84%D9%8A%D9%85%20%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A",
  middle: "https://profpressma.blogspot.com/search/label/%D8%A7%D9%84%D8%AA%D8%B9%D9%84%D9%8A%D9%85%20%D8%A7%D9%84%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A",
  high: "https://profpressma.blogspot.com/search/label/%D8%A7%D9%84%D8%AA%D8%B9%D9%84%D9%8A%D9%85%20%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%88%D9%8A",
  pioneers: "https://profpressma.blogspot.com/search/label/%D9%85%D8%AF%D8%A7%D8%B1%D8%B3%20%D8%B1%D8%A7%D8%A6%D8%AF%D8%A9",
  periodic: "https://profpressma.blogspot.com/search/label/%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D8%B2%D9%8A%D8%B9%20%D8%A7%D9%84%D9%85%D8%B1%D8%AD%D9%84%D9%8A%D8%A9",
  annual: "https://profpressma.blogspot.com/search/label/%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D8%B2%D9%8A%D8%B9%20%D8%A7%D9%84%D8%B3%D9%86%D9%88%D9%8A%D8%A9",
  explicitTeaching: "https://profpressma.blogspot.com/search/label/%D8%A7%D9%84%D8%AA%D8%B9%D9%84%D9%8A%D9%85%20%D8%A7%D9%84%D8%B5%D8%B1%D9%8A%D8%AD",
  gpa: "https://profpressma.blogspot.com/search?q=%D8%AD%D8%B3%D8%A7%D8%A8+%D8%A7%D9%84%D9%85%D8%B9%D8%AF%D9%84+%D8%A7%D9%84%D8%B9%D8%A7%D9%85",
  lessonPlans: "https://profpressma.blogspot.com/search/label/%D8%AC%D8%B0%D8%A7%D8%B0%D8%A7%D8%AA",
  exams: "https://profpressma.blogspot.com/search/label/%D9%81%D8%B1%D9%88%D8%B6",
  smartToolsAll: "https://profpressma.blogspot.com/search?q=%D8%A3%D8%AF%D9%88%D8%A7%D8%AA+%D8%A7%D9%84%D9%85%D9%88%D9%82%D8%B9+%D8%A7%D9%84%D8%B0%D9%83%D9%8A%D8%A9",
  game: "https://profpressma.blogspot.com/search?q=%D9%84%D8%B9%D8%A8%D8%A9+%D8%A7%D9%84%D9%81%D8%B1%D9%86%D8%B3%D9%8A%D8%A9",
  promotion: "https://profpressma.blogspot.com/search?q=%D9%86%D9%82%D8%A7%D8%B7+%D8%A7%D9%84%D8%AA%D8%B1%D9%82%D9%8A%D8%A9",
  middleExam: "https://profpressma.blogspot.com/search?q=%D9%86%D9%82%D8%A7%D8%B7+%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%D8%A9+%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A",
  dictation: "https://profpressma.blogspot.com/search?q=%D8%A7%D9%84%D8%A5%D9%85%D9%84%D8%A7%D8%A1+%D8%A7%D9%84%D8%B0%D9%83%D9%8A",
  arabicConjugate: "https://profpressma.blogspot.com/search?q=%D8%AA%D8%B5%D8%B1%D9%8A%D9%81+%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9",
  frenchConjugate: "https://profpressma.blogspot.com/search?q=%D8%AA%D8%B5%D8%B1%D9%8A%D9%81+%D8%A7%D9%84%D9%81%D8%B1%D9%86%D8%B3%D9%8A%D8%A9",
  vocalization: "https://profpressma.blogspot.com/search?q=%D8%A7%D9%84%D8%AA%D8%B4%D9%83%D9%8A%D9%84+%D9%88%D8%A7%D9%84%D8%A5%D8%B9%D8%B1%D8%A7%D8%A8",
  remarksGen: "https://profpressma.blogspot.com/search?q=%D9%85%D9%88%D9%84%D8%AF+%D9%85%D9%84%D8%A7%D8%AD%D8%B8%D8%A7%D8%AA",
  textToImage: "https://profpressma.blogspot.com/search?q=%D8%A7%D9%84%D9%86%D8%B5+%D8%A5%D9%84%D9%89+%D8%B5%D9%88%D8%B1%D8%A9",
  dateConverter: "https://profpressma.blogspot.com/search?q=%D9%85%D8%AD%D9%88%D9%84+%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE",
  colorPicker: "https://profpressma.blogspot.com/search?q=%D9%85%D8%AD%D8%AF%D8%AF+%D8%A7%D9%84%D8%A3%D9%84%D9%88%D8%A7%D9%86",
  qrGen: "https://profpressma.blogspot.com/search?q=%D9%85%D9%88%D9%84%D8%AF+QR",
  smartTranslator: "https://profpressma.blogspot.com/search?q=%D8%A7%D9%84%D8%AA%D8%B1%D8%AC%D9%85%D8%A9+%D8%A7%D9%84%D8%B0%D9%83%D9%8A%D8%A9",
  numberConverter: "https://profpressma.blogspot.com/search?q=%D9%85%D8%AD%D9%88%D9%84+%D8%A7%D9%84%D8%A3%D8%B1%D9%82%D8%A7%D9%85",
  pdfToImages: "https://profpressma.blogspot.com/search?q=%D9%85%D8%AD%D9%88%D9%84+PDF+%D8%A5%D9%84%D9%89+%D8%B5%D9%88%D8%B1",
};

// Top Category Item Interface
interface PortalCategory {
  id: string;
  title: string;
  targetTab?: TabKey;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  borderHover: string;
  borderBottomColor: string;
  description: string;
  badge?: string;
  externalUrl?: string;
  content: {
    subtitle: string;
    highlights: string[];
    tips: string;
    actionLabel?: string;
    targetTab?: TabKey;
  };
}

// Smart Tool Item Interface
interface SmartToolItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  shortDesc: string;
  actionType: "modal" | "tab";
  targetTab?: TabKey;
  externalUrl: string;
}

export const HomePage: React.FC<HomePageProps> = ({
  teacherProfile,
  onNavigateToTab,
  onOpenPrintPreview,
  onOpenContactModal,
}) => {
  // Educational Cycle Filter: all, primary, middle, high
  const [selectedCycle, setSelectedCycle] = useState<"all" | "primary" | "middle" | "high">("primary");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [activeCategoryModal, setActiveCategoryModal] = useState<PortalCategory | null>(null);
  const [activeSmartTool, setActiveSmartTool] = useState<string | null>(null);

  // Smart Tool interactive state:
  // 1. Date Converter
  const [gregorianDate, setGregorianDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [convertedHijri, setConvertedHijri] = useState("");

  // 2. Tafqit (Number to words)
  const [numberToConvert, setNumberToConvert] = useState<number | string>(18.5);

  // 3. QR Generator
  const [qrText, setQrText] = useState("https://massarservice.men.gov.ma");

  // 4. Color Palette copied
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  // 5. Promotion points calculator
  const [seniorityYears, setSeniorityYears] = useState(6);
  const [scaleYears, setScaleYears] = useState(4);
  const [performanceScore, setPerformanceScore] = useState(19);

  // 6. French vocabulary mini quiz
  const [quizScore, setQuizScore] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswerFeedback, setQuizAnswerFeedback] = useState<string | null>(null);

  // 7. Remarks generator preview
  const [selectedRemarkScore, setSelectedRemarkScore] = useState<"excellent" | "good" | "average" | "weak">("excellent");

  // Top Portal Categories (Matching Screenshot 1)
  const portalCategories: PortalCategory[] = [
    {
      id: "news",
      title: "مستجدات",
      targetTab: "news",
      icon: Zap,
      iconColor: "text-red-500",
      iconBg: "bg-red-50",
      borderHover: "hover:border-red-400",
      borderBottomColor: "border-b-red-500",
      description: "المذكرات الوزارية والدخول المدرسي 2026/2027 ومؤسسات الريادة",
      badge: "عاجل",
      externalUrl: PROFPRESS_LINKS.news,
      content: {
        subtitle: "آخر مستجدات وزارة التربية الوطنية والتعليم الأولي والرياضة",
        highlights: [
          "توسيع شبكة «مؤسسات الريادة» لتشمل 2000 مؤسسة ابتدائية إضافية ومحطات الإعدادي الرائد.",
          "المقرر الوزاري لتنظيم السنة الدراسية 2026/2027 وبرمجة فترات الدعم المكثف TaRL.",
          "إطلاق منظومة مسار المحدثة مع شبكات التتبع الآلي للمسارات ومسطرة التصديق على اللبنات.",
        ],
        tips: "يُنصح الأساتذة بمراجعة تقرير ورشات الريادة ومطابقة المسارات المحددة في مسار لتفادي تعثرات البرمجة الزمنية.",
        actionLabel: "عرض تقرير ورشات الريادة",
        targetTab: "workshop_report",
      },
    },
    {
      id: "articles",
      title: "مقالات تربوية",
      targetTab: "articles",
      icon: PenTool,
      iconColor: "text-orange-500",
      iconBg: "bg-orange-50",
      borderHover: "hover:border-orange-400",
      borderBottomColor: "border-b-orange-500",
      description: "ديداكتيك المواد، التعليم الصريح، والمقاربات البيداغوجية الحديثة",
      externalUrl: PROFPRESS_LINKS.articles,
      content: {
        subtitle: "مقالات ودراسات بيداغوجية تطبيقية للأستاذ",
        highlights: [
          "خطوات تطبيق «التعليم الصريح» (Enseignement explicite) في بناء التعلمات الرياضية والقرائية.",
          "استراتيجية معالجة التعثرات وفق مقاربة TaRL وتدبير فوارق التعلم داخل الفصل الواحد.",
          "هندسة الملف التراكمي للأستاذ وأثره في الترقية وتقويم الأداء المهني.",
        ],
        tips: "ركز على وثائق التدبير والتخطيط التراكمي لإبراز تطور الممارسات المهنية أثناء زيارات التفتيش.",
        actionLabel: "تصفح بنك الوثائق التربوية",
        targetTab: "pedagogical_docs",
      },
    },
    {
      id: "pedagogical_docs",
      title: "الوثائق التربوية",
      targetTab: "pedagogical_docs",
      icon: Files,
      iconColor: "text-teal-600",
      iconBg: "bg-teal-50",
      borderHover: "hover:border-teal-400",
      borderBottomColor: "border-b-teal-500",
      description: "حزمة الوثائق التربوية، حصص الدعم المكثف، استعمالات الزمن TaRL، ميثاق القسم، والملف التراكمي",
      badge: "وثائق ومطبوعات",
      content: {
        subtitle: "مكتبة الوثائق والسجلات التربوية المعتمدة للتحرير والطباعة الفورية A4",
        highlights: [
          "حصص الدعم المكثف لجميع المستويات (1 إلى 6) لغتي العربية والفرنسية والرياضيات.",
          "نماذج استعمال الزمن لفترة الدعم (TaRL والدعم المكثف) - 7 نماذج قابلة للتعديل والطباعة والتصدير.",
          "روائز الموضعة TaRL، تقارير الورشات 3P، المذكرة اليومية، والملف التراكمي الشامل للريادة.",
        ],
        tips: "تصفح وحرر كافة وثائق وسجلات المنصة الداخلية المعدة للطباعة الفورية.",
        actionLabel: "فتح بنك الوثائق التربوية",
        targetTab: "pedagogical_docs",
      },
    },
    {
      id: "intensive_support",
      title: "الدعم المكثف",
      targetTab: "intensive_support",
      icon: Layers,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
      borderHover: "hover:border-emerald-400",
      borderBottomColor: "border-b-emerald-600",
      description: "جميع حصص الدعم المكثف (1-6) - عروض PPTX، جذاذات Word، وروابط Google Drive الرسمية",
      badge: "حصص 1-6",
      externalUrl: "https://www.escuila.info/p/soutien-intensif.html#google_vignette",
      content: {
        subtitle: "جميع حصص الدعم المكثف - دعم التعلمات الأساس 2026/2027 (منصة إسكويلا)",
        highlights: [
          "روابط تحميل مجلدات Google Drive الرسمية لجميع المستويات (1 إلى 6) في المواد الثلاث: العربية، الفرنسية، والرياضيات.",
          "عروض PPTX للمسلاط الضوئي لـ 24 حصة كاملة مع جذاذات وسيناريوهات التدريس بصيغة Word و PDF.",
          "خطاطات الدعم المكثف التفاعلية وتوزيع لبنات التقويم التكويني وروائز الموضعة والتصديق.",
        ],
        tips: "اضغط لعرض مجلدات التحميل السحابية المباشرة واستعراض تفاصيل الـ 24 حصة لكل مادة.",
        actionLabel: "فتح حقيبة الدعم المكثف",
        targetTab: "intensive_support",
      },
    },
    {
      id: "explicit_teaching",
      title: "التعليم الصريح",
      targetTab: "explicit_teaching",
      icon: Presentation,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
      borderHover: "hover:border-amber-400",
      borderBottomColor: "border-b-amber-500",
      description: "عروض PPTX/PPSX للمسلاط (عربية، فرنسية، رياضيات، نشاط علمي) 1AEP إلى 6AEP + الأقسام المشتركة 2026/2027",
      badge: "2026/2027",
      externalUrl: PROFPRESS_LINKS.explicitTeaching,
      content: {
        subtitle: "الحقيبة البيداغوجية المحينة لدروس التعليم الصريح 2026 / 2027",
        highlights: [
          "عروض تفاعلية محينة (PPTX / PPSX) تغطي مستويات 1AEP إلى 6AEP والأقسام المشتركة في المواد الأربع (العربية، الفرنسية، الرياضيات، النشاط العلمي).",
          "معاينة وتحميل مباشر لمجلدات Google Drive لكل مادة ومستوى، بالإضافة إلى رابط تطبيق TelmidTice الرسمي (v1.0.9).",
          "مصفوفة المراحل الخمس (I Do · We Do · You Do) والمرتكزات الديداكتيكية وبنك جذاذات وسيناريوهات الدروس.",
        ],
        tips: "يمكنك معاينة مجلدات الدروس مباشرة داخل المنصة أو دمجها مع قسم الخرائط الذهنية والدعم المكثف.",
        actionLabel: "فتح فضاء التعليم الصريح",
        targetTab: "explicit_teaching",
      },
    },
    {
      id: "movements_schools",
      title: "الحركات ودليل المؤسسات",
      targetTab: "movements_schools",
      icon: MapPin,
      iconColor: "text-teal-600",
      iconBg: "bg-teal-50",
      borderHover: "hover:border-teal-400",
      borderBottomColor: "border-b-teal-600",
      description: "تصفح وإضافة معطيات المؤسسات التعليمية بـ 12 أكاديمية و 82 مديرية، مع حاسبة نقط الحركة الانتقالية وبطاقة الرغبات",
      badge: "دليل + نقط",
      content: {
        subtitle: "دليل المؤسسات التعليمية المغربية وحاسبة نقط الحركة الانتقالية",
        highlights: [
          "بحث متدرج حسب الأكاديميات الجهوية (12) والمديريات الإقليمية (82) مع استيراد اللوائح الرسمية للمؤسسات.",
          "نموذج إضافة معلومات ميدانية شاملة عن أي مؤسسة (الكراء، المواصلات، الأمان، السكن، رمز GRESA، المرافق والإنترنت).",
          "حاسبة نقط الحركة الانتقالية وبناء لائحة الرغبات المرتبة (10 اختيارات) القابلة للطباعة.",
        ],
        tips: "ساهم في إثراء الدليل بمعلومات مؤسستك لمساعدة الأساتذة المقبلين على الحركة الانتقالية أو التعيين الأول.",
        actionLabel: "فتح دليل المؤسسات والحركات",
        targetTab: "movements_schools",
      },
    },
    {
      id: "recruitment",
      title: "مباراة التعليم",
      targetTab: "competitions",
      icon: GraduationCap,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50",
      borderHover: "hover:border-blue-400",
      borderBottomColor: "border-b-blue-600",
      description: "أطر مرجعية، ديداكتيك التخصص، ومواضيع الاختبارات الكتابية والشفوية",
      badge: "دورة 2026",
      externalUrl: PROFPRESS_LINKS.recruitment,
      content: {
        subtitle: "دليل ومراجع مباريات ولوج المراكز الجهوية لمهن التربية والتكوين (CRMEF)",
        highlights: [
          "الأطر المرجعية المحينة للاختبارات الكتابية (التخصص + الديداكتيك وعلوم التربية).",
          "شبكات تنقيط الاختبارات الشفوية ومهارات التقديم الصفي والمحاكاة الديداكتيكية.",
          "بنك أسئلة ونماذج امتحانات سابقة مصححة للابتدائي والتخصصات الثانوية.",
        ],
        tips: "خصص 60% من وقت المراجعة لديداكتيك المواد الثلاث الأساسية وتدبير وضعيات التقويم والدعم.",
        actionLabel: "فتح صفحة مباراة التعليم",
        targetTab: "competitions",
      },
    },
    {
      id: "inspection",
      title: "مباراة التفتيش",
      targetTab: "inspection_competition",
      icon: ShieldCheck,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-50",
      borderHover: "hover:border-emerald-400",
      borderBottomColor: "border-b-emerald-600",
      description: "مركز تكوين مفتشي التعليم (CFIE)، علوم التربية، والتشريع المدرسي",
      badge: "دورة 2026",
      externalUrl: PROFPRESS_LINKS.inspection,
      content: {
        subtitle: "المسار المهني لولوج سلك التفتيش والتأطير والمراقبة التربوية والتخطيط والمصالح المالية",
        highlights: [
          "توصيفات ومذكرات مباراة ولوج مركز تكوين مفتشي التعليم (CFIE) ومسلك التخطيط (COPE).",
          "المحاور الأربعة: المعارف الأكاديمية، الديداكتيك، علوم التربية، ونماذج الامتحانات المصححة.",
          "نماذج امتحانات سابقة مع عناصر الإجابة الرسمية وبنك أسئلة تفاعلي QCM قابل للتعديل.",
        ],
        tips: "استفد من الاختبارات التجريبية وبنك نماذج الامتحانات المصححة المتاحة في الصفحة المخصصة.",
        actionLabel: "فتح صفحة مباراة التفتيش",
        targetTab: "inspection_competition",
      },
    },
    {
      id: "orientation",
      title: "مباراة التوجيه والتخطيط",
      targetTab: "orientation_planning",
      icon: Compass,
      iconColor: "text-indigo-600",
      iconBg: "bg-indigo-50",
      borderHover: "hover:border-indigo-400",
      borderBottomColor: "border-b-indigo-600",
      description: "مركز التوجيه والتخطيط التربوي (COPE)، الحقيبة الشاملة والمحاور الأساسية",
      badge: "COPE",
      externalUrl: PROFPRESS_LINKS.orientation,
      content: {
        subtitle: "الفضاء الشامل لمباراة التوجيه والتخطيط التربوي (مركز COPE)",
        highlights: [
          "الحقيبة الشاملة (Google Drive) ونماذج الامتحانات السابقة مع التصحيح (2017 - 2024).",
          "المحاور الأساسية: التوجيه المدرسي والمهني، التخطيط التربوي، النظام التربوي، وسيكولوجيا التربية.",
          "روائز السيكوتقني، السياسات العمومية، وبنك أسئلة تفاعلي QCM لاجتياز المباراة بنجاح.",
        ],
        tips: "استفد من الحقيبة الشاملة ونماذج الاختبارات المصححة المتوفرة للتحميل المباشر.",
        actionLabel: "فتح صفحة التوجيه والتخطيط",
        targetTab: "orientation_planning",
      },
    },
    {
      id: "professional_exams",
      title: "امتحانات مهنية",
      targetTab: "professional_exams",
      icon: Award,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
      borderHover: "hover:border-amber-400",
      borderBottomColor: "border-b-amber-400",
      description: "قسم خاص بالإمتحانات المهنية جميع الأسلاك : مواضيع للاستعداد، وثائق، نصائح، نماذج وتصحيح",
      badge: "جميع الأسلاك",
      externalUrl: PROFPRESS_LINKS.professionalExams,
      content: {
        subtitle: "حقائب التحضير للامتحانات المهنية، نماذج 2015-2024 مع التصحيح، ومنصة مهني",
        highlights: [
          "قسم خاص بالإمتحانات المهنية لجميع الأسلاك التعليمية (ابتدائي، إعدادي، تأهيلي).",
          "مواضيع الامتحانات السابقة من 2015 إلى 2024 مع عناصر الإجابة والتصحيح الرسمي.",
          "ديداكتيك مواد التخصص، علوم التربية، مستجدات المنهاج، وتنمية المهارات الحياتية.",
          "دليل الترشيح الإلكتروني عبر منصة مهني mihani.men.gov.ma وشروط الترقية.",
        ],
        tips: "تصفح الفضاء الشامل للامتحانات المهنية لتحميل حقائب الاستعداد ونماذج الدورات السابقة مع التصحيح.",
        actionLabel: "فتح فضاء الامتحانات المهنية",
        targetTab: "professional_exams",
      },
    },
  ];

  // Educational Cycles (Matching Screenshot 4)
  const educationalCycles = [
    {
      id: "primary" as const,
      title: "التعليم الابتدائي",
      subtitle: "المستويات 1 إلى 6 • مدارس الريادة و TaRL",
      icon: Baby,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
      badge: "نشط • الريادة",
      docCount: "9 وثائق معتمدة",
      externalUrl: PROFPRESS_LINKS.primary,
    },
    {
      id: "middle" as const,
      title: "التعليم الإعدادي",
      subtitle: "المستويات 1AC إلى 3AC • الإعداديات الرائدة والموحد",
      icon: School,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
      badge: "متوفر",
      docCount: "7 وثائق مسار",
      externalUrl: PROFPRESS_LINKS.middle,
    },
    {
      id: "high" as const,
      title: "التعليم الثانوي",
      subtitle: "الجذوع المشتركة، الأولى والثانية باكالوريا",
      icon: GraduationCap,
      iconColor: "text-purple-600",
      iconBg: "bg-purple-50",
      badge: "تأهيلي",
      docCount: "6 نماذج جاهزة",
      externalUrl: PROFPRESS_LINKS.high,
    },
  ];

  // Documents & Generators List (Core platform offerings)
  const teacherDocuments = [
    {
      id: "classroom_screen_doc",
      tab: "classroom_screen" as TabKey,
      title: "شاشة العرض التفاعلية الحماسية للدروس (عرض + قرعة + نقط + تتويج)",
      category: "أدوات الأستاذ التفاعلية",
      cycle: ["primary", "middle", "high"],
      badge: "جديد • شاشة تفاعلية",
      badgeColor: "bg-amber-100 text-amber-950 border-amber-300 font-bold",
      description:
        "شاشة عرض صفية تفاعلية لعرض دروس PowerPoint وGoogle Slides وملفات PDF بجانب لوحة متسابقين بالنقط، قرعة عشوائية بالصوت، مؤقت للحصة، ومؤثرات تصفيق ومنصة تتويج أحسن تلميذ.",
      icon: Monitor,
      iconColor: "text-slate-900",
      iconBg: "bg-amber-100",
    },
    {
      id: "eduraeda_generator_doc",
      tab: "eduraeda_generator" as TabKey,
      title: "مولد الجذاذات والخطاطات الذكي (EduRaeda — يفتح داخل بروف بريس)",
      category: "مولدات ذكية والخطاطات",
      cycle: ["primary", "middle", "high"],
      badge: "جديد • مدمج داخل الموقع",
      badgeColor: "bg-indigo-100 text-indigo-950 border-indigo-300 font-bold",
      description:
        "من درسك إلى خطاطة وجذاذة احترافية في دقائق: مولد تفاعلي مدمج داخل بروف بريس لإعداد الجذاذات التربوية والخطاطات البصرية الجاهزة للتعديل والطباعة لجميع المستويات.",
      icon: Sparkles,
      iconColor: "text-indigo-700",
      iconBg: "bg-indigo-50",
    },
    {
      id: "remediation_mindmaps_doc",
      tab: "mindmaps" as TabKey,
      title: "خطاطات الدعم المكثف لجميع المواد والمستويات (Cartes Mentales PPTX)",
      category: "الخطاطات الذهنية والريادة",
      cycle: ["primary"],
      badge: "432 عرضاً تفاعلياً وخطاطة",
      badgeColor: "bg-indigo-100 text-indigo-900 border-indigo-300 font-bold",
      description:
        "الحقيبة الرسمية لخطاطات وعروض الدعم المكثف طارل لجميع المستويات (1 إلى 6) في الرياضيات واللغة العربية والفرنسية: عروض PPTX جاهزة للمسلاط الضوئي من منصة يلا تعليم والسحابة R2 مع مراحل النمذجة والممارسة الموجهة والمستقلة.",
      icon: Presentation,
      iconColor: "text-indigo-700",
      iconBg: "bg-indigo-50",
    },
    {
      id: "intensive_support_doc",
      tab: "intensive_support" as TabKey,
      title: "حصص الدعم المكثف لجميع المستويات (1 إلى 6)",
      category: "الدعم المكثف ومؤسسات الريادة",
      cycle: ["primary"],
      badge: "حصص مفصلة 1AEP-6AEP",
      badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-300 font-bold",
      description:
        "دليل وبرمجة حصص الدعم المكثف الشاملة لمستويات التعليم الابتدائي الستة في اللغتين العربية والفرنسية والرياضيات، مع سيناريوهات الحصص ودلائل الأنشطة التفريدية وروابط التحميل المباشرة.",
      icon: Layers,
      iconColor: "text-emerald-700",
      iconBg: "bg-emerald-50",
    },
    {
      id: "attendance_register_doc",
      tab: "attendance_register" as TabKey,
      title: "سجل حضور وغياب التلاميذ (نظام 4 أيام/الأسبوع)",
      category: "التدبير الإداري والتربوي",
      cycle: ["primary", "middle"],
      badge: "تطبيق تفاعلي وإحصائي",
      badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-300 font-bold",
      description:
        "أداة رقمية وتطبيق تفاعلي لحفظ وتتبع حضور وغياب المتعلمين أسبوعياً وشهرياً وفق نظام 4 أيام/الأسبوع، مع مبيان إحصائي لتوزيع التلاميذ (ذكور وإناث)، وحفظ محلي وطباعة مباشرة A4.",
      icon: UserCheck,
      iconColor: "text-emerald-700",
      iconBg: "bg-emerald-50",
    },
    {
      id: "explicit_teaching_doc",
      tab: "explicit_teaching" as TabKey,
      title: "الحقيبة البيداغوجية لدروس التعليم الصريح (PPT)",
      category: "التعليم الصريح والريادة",
      cycle: ["primary", "middle"],
      badge: "عروض للمسلاط الضوئي",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-300 font-bold",
      description:
        "دروس وعروض تفاعلية بصيغة بوربوينت PPTX جاهزة للمسلاط الضوئي وكراسات المتعلم لمستويات 1 إلى 6 وفق استراتيجيات النمذجة (أنا أعمل)، الممارسة الموجهة (نحن نعمل)، والممارسة المستقلة.",
      icon: Presentation,
      iconColor: "text-amber-700",
      iconBg: "bg-amber-50",
    },
    {
      id: "movements_schools_doc",
      tab: "movements_schools" as TabKey,
      title: "دليل المؤسسات والحركات الانتقالية (82 مديرية)",
      category: "التدبير الإداري والحركة",
      cycle: ["primary", "middle", "high"],
      badge: "دليل ميداني + حاسبة نقط",
      badgeColor: "bg-teal-100 text-teal-900 border-teal-300 font-bold",
      description:
        "تصفح المعطيات الميدانية للمؤسسات التعليمية (الكراء، المواصلات، الخدمات، GRESA)، إضافة مؤسسة عبر نموذج من 6 خطوات، وحساب نقط الحركة الانتقالية مع ترتيب بطاقة الرغبات.",
      icon: MapPin,
      iconColor: "text-teal-700",
      iconBg: "bg-teal-50",
    },
    {
      id: "daily_log",
      tab: "daily_log" as TabKey,
      title: "المذكرة اليومية لأنشطة الدعم التربوي المكثف (10 صفحات)",
      category: "التخطيط والتدبير اليومي",
      cycle: ["primary", "middle"],
      badge: "نموذج 2026/2027 الحصري",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-300 font-bold",
      description:
        "دفتر متكامل من 10 صفحات يضم الغلاف الخارجي، صفحة البسملة والزخرفة الملكية، البطاقة الشخصية للأستاذ، وجذاذات التخطيط اليومي ثنائية الأفواج (أهداف، مسارات، لبنات، وأنشطة تفريدية).",
      icon: BookOpen,
      iconColor: "text-emerald-700",
      iconBg: "bg-emerald-50",
    },
    {
      id: "timetable",
      tab: "timetable" as TabKey,
      title: "نماذج استعمال الزمن لفترة الدعم (TaRL والدعم المكثف)",
      category: "التنظيم التربوي",
      cycle: ["primary", "middle", "high"],
      badge: "21 نموذجاً + حزمة Drive (14 Word)",
      badgeColor: "bg-blue-100 text-blue-900 border-blue-300 font-bold",
      description:
        "21 نموذجاً رسمياً معتمداً لاستعمال الزمن لفترة الدعم المكثف طارل، تشمل حزمة مدونة تعليم كم (14 نموذج Word .docx على Google Drive) ونماذج يانبوع التربية السبعة مع إمكانية التعديل الشامل وتصدير Word و PDF و Excel.",
      icon: Calendar,
      iconColor: "text-blue-700",
      iconBg: "bg-blue-50",
    },
    {
      id: "workshop_report",
      tab: "workshop_report" as TabKey,
      title: "تقرير ورشات الريادة (3 صفحات A4)",
      category: "مؤسسات الريادة",
      cycle: ["primary", "middle"],
      badge: "جديد 3 صفحات",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
      description:
        "تقرير أشغال اليوم الثاني من الورشات التذكيرية (الرياضيات، العربية، والفرنسية) مع جداول المسارات ومربعات المصادقة والتوقيعات الرسمية بدقة A4 عالية.",
      icon: ClipboardList,
      iconColor: "text-emerald-700",
      iconBg: "bg-emerald-50",
    },
    {
      id: "portfolio",
      tab: "portfolio" as TabKey,
      title: "الملف التراكمي للأستاذ (Portfolio)",
      category: "ملف الأستاذ",
      cycle: ["primary", "middle", "high"],
      badge: "الريادة المعتمد",
      badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
      description:
        "هيكل منظم لجميع محطات التدريس: التخطيط السنوي والمرحلي، تقارير التقويم التشخيصي والدعم، شبكات التتبع، وسجلات الأنشطة والزيارات.",
      icon: FolderKanban,
      iconColor: "text-blue-700",
      iconBg: "bg-blue-50",
    },
    {
      id: "card",
      tab: "card" as TabKey,
      title: "البطاقة الشخصية للأستاذ (Fiche de renseignement)",
      category: "الوثائق الإدارية",
      cycle: ["primary", "middle", "high"],
      badge: "رسمي",
      badgeColor: "bg-slate-100 text-slate-800 border-slate-300",
      description:
        "بطاقة المعلومات الشخصية والإدارية والمسار التكويني للأستاذ بتنسيق وزاري أنيق يتصدر ملف الوثائق التربوية بحجرتك الدراسية.",
      icon: UserCheck,
      iconColor: "text-indigo-700",
      iconBg: "bg-indigo-50",
    },
    {
      id: "charter",
      tab: "charter" as TabKey,
      title: "ميثاق جماعة الفصل (Charte de la classe)",
      category: "الحياة المدرسية",
      cycle: ["primary", "middle", "high"],
      badge: "ملصق فصلي",
      badgeColor: "bg-sky-100 text-sky-800 border-sky-300",
      description:
        "وثيقة ميثاق وقواعد السلوك المشترك لحجرة الدرس لترسيخ الاحترام وتكافؤ الفرص مع أماكن لتوقيعات التلاميذ وتأشيرة الإدارة.",
      icon: Scroll,
      iconColor: "text-sky-700",
      iconBg: "bg-sky-50",
    },
    {
      id: "covers",
      tab: "covers" as TabKey,
      title: "واجهات الملفات والسجلات الرسمية (Gardes)",
      category: "التوثيق والأرشفة",
      cycle: ["primary", "middle", "high"],
      badge: "12+ واجهة جاهزة",
      badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
      description:
        "واجهات جذابة لسجلات الغياب، المراقبة المستمرة، جذاذات الدروس، المذكرات اليومية، وملفات الأنشطة الموازية بألوان الوزارة والريادة.",
      icon: FileText,
      iconColor: "text-purple-700",
      iconBg: "bg-purple-50",
    },
    {
      id: "grids",
      tab: "grids" as TabKey,
      title: "شبكات تفريغ نقط المراقبة ومسار",
      category: "التقويم والدعم",
      cycle: ["primary", "middle", "high"],
      badge: "متوافق مع Massar",
      badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
      description:
        "تفريغ سريع لنقط فروض المراقبة المستمرة، حساب تلقائي للمعدلات الدورية، رصد نسب التحصيل، وتوليد إحصائيات بيداغوجية فورية.",
      icon: Table,
      iconColor: "text-rose-700",
      iconBg: "bg-rose-50",
    },
    {
      id: "certificates",
      tab: "certificates" as TabKey,
      title: "شواهد التقدير والتشجيع المدرسية",
      category: "التحفيز والتميز",
      cycle: ["primary", "middle"],
      badge: "توليد جماعي",
      badgeColor: "bg-teal-100 text-teal-800 border-teal-300",
      description:
        "توليد وطباعة شواهد التفوق والتشجيع لتلاميذ الفصل بأسماء التلاميذ ومستوياتهم وعبارات التشجيع بنقرة واحدة.",
      icon: Award,
      iconColor: "text-teal-700",
      iconBg: "bg-teal-50",
    },
    {
      id: "pedagogical_docs_hub",
      tab: "pedagogical_docs" as TabKey,
      title: "بنك الوثائق التربوية وسجلات الريادة",
      category: "الوثائق البيداغوجية",
      cycle: ["primary", "middle", "high"],
      badge: "نماذج جاهزة A4",
      badgeColor: "bg-teal-100 text-teal-800 border-teal-300",
      description:
        "بوابة الوثائق الرسمية وسجلات الأستاذ: روائز الموضعة TaRL، تقارير الورشات 3P، استعمالات الزمن، شبكات التفريغ، وميثاق القسم.",
      icon: Files,
      iconColor: "text-teal-700",
      iconBg: "bg-teal-50",
    },
    {
      id: "holidays",
      tab: "holidays" as TabKey,
      title: "لائحة العطل المدرسية الرسمية 2026/2027",
      category: "التنظيم التربوي",
      cycle: ["primary", "middle", "high"],
      badge: "الموسم 2026/2027",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
      description:
        "الجدول الرسمي الكامل للعطل البينية والوطنية والدينية مع عدد الأيام وتاريخ استئناف الدراسة الصادر عن الوزارة.",
      icon: CalendarRange,
      iconColor: "text-amber-700",
      iconBg: "bg-amber-50",
    },
    {
      id: "remarks",
      tab: "remarks" as TabKey,
      title: "المساعد البيداغوجي ومولد الملاحظات (AI)",
      category: "الذكاء الاصطناعي",
      cycle: ["primary", "middle", "high"],
      badge: "مدعوم بالذكاء الاصطناعي",
      badgeColor: "bg-violet-100 text-violet-800 border-violet-300",
      description:
        "توليد ملاحظات مسار دقيقة وموجهة لكل تلميذ حسب مستواه، وصياغة وضعيات تقويمية ودعم بيداغوجي حسب لبنات TaRL.",
      icon: MessageSquareQuote,
      iconColor: "text-violet-700",
      iconBg: "bg-violet-50",
    },
  ];

  // Smart Tools (Matching Screenshot 2 + Profpress.net)
  const smartTools: SmartToolItem[] = [
    {
      id: "classroom_screen",
      title: "الشاشة التفاعلية للدروس",
      icon: Monitor,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50",
      shortDesc: "شاشة عرض صفية حماسية للدروس مع لوحة المتسابقين، القرعة العشوائية، المؤقت وتتويج المتفوق",
      actionType: "tab",
      targetTab: "classroom_screen",
      externalUrl: "",
    },
    {
      id: "attendance_register",
      title: "سجل الحضور (4 أيام)",
      icon: UserCheck,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
      shortDesc: "سجل حضور وغياب تفاعلي بنظام 4 أيام في الأسبوع مع مبيان النسب والطباعة",
      actionType: "modal",
      targetTab: "attendance_register",
      externalUrl: "/registreile.html",
    },
    {
      id: "number_line",
      title: "خط الأعداد والكسور",
      icon: Ruler,
      iconColor: "text-purple-600",
      iconBg: "bg-purple-50",
      shortDesc: "وسيلة تفاعلية لتمثيل الأعداد الصحيحة، الكسور، المعكوس الجمعي والقيمة المطلقة",
      actionType: "modal",
      externalUrl: "https://profpressma.blogspot.com/search?q=%D8%AE%D8%B7+%D8%A7%D9%84%D8%A3%D8%B9%D8%AF%D8%A7%D8%AF",
    },
    {
      id: "game",
      title: "لعبة الفرنسية",
      icon: Gamepad2,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
      shortDesc: "تطبيق مسابقات تفاعلي للكلمات والتهجئة الفرنسية بالفصل",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.game,
    },
    {
      id: "promotion",
      title: "نقاط الترقية",
      icon: TrendingUp,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50",
      shortDesc: "حاسبة احتساب نقط الترقية بالاختيار والامتحان المهني للأستاذ",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.promotion,
    },
    {
      id: "middle_exam",
      title: "نقاط الثالثة إعدادي",
      icon: Calculator,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-50",
      shortDesc: "حساب معدل الموحد المحلي والجهوي والمراقبة المستمرة لمسار",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.middleExam,
    },
    {
      id: "dictation",
      title: "الإملاء الذكي",
      icon: Mic,
      iconColor: "text-pink-500",
      iconBg: "bg-pink-50",
      shortDesc: "نصوص إملائية معيارية متدرجة حسب مستويات ومسارات الريادة",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.dictation,
    },
    {
      id: "arabic_conjugate",
      title: "تصريف العربية",
      icon: BookOpen,
      iconColor: "text-purple-500",
      iconBg: "bg-purple-50",
      shortDesc: "جداول تصريف الأفعال الثلاثية والمعتلة في جميع الأزمنة والضمائر",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.arabicConjugate,
    },
    {
      id: "french_conjugate",
      title: "تصريف الفرنسية",
      icon: Languages,
      iconColor: "text-teal-500",
      iconBg: "bg-teal-50",
      shortDesc: "Conjugaison des verbes usuels (présent, imparfait, futur, passé composé)",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.frenchConjugate,
    },
    {
      id: "vocalization",
      title: "التشكيل والإعراب",
      icon: PenTool,
      iconColor: "text-fuchsia-500",
      iconBg: "bg-fuchsia-50",
      shortDesc: "ضبط أواخر الكلمات بالشكل التام وتفكيك الجمل لمساعد الأستاذ",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.vocalization,
    },
    {
      id: "remarks_gen",
      title: "مولد ملاحظات",
      icon: CheckSquare,
      iconColor: "text-cyan-500",
      iconBg: "bg-cyan-50",
      shortDesc: "توليد فوري لملاحظات بيانات النقط ومسار بنقرة واحدة",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.remarksGen,
    },
    {
      id: "text_to_image",
      title: "النص إلى صورة",
      icon: Wand2,
      iconColor: "text-rose-500",
      iconBg: "bg-rose-50",
      shortDesc: "توليد بطاقات الوسائل التعليمية والصور التوضيحية للدروس",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.textToImage,
    },
    {
      id: "date_converter",
      title: "محول التاريخ",
      icon: Calendar,
      iconColor: "text-slate-600",
      iconBg: "bg-slate-100",
      shortDesc: "تحويل فوري بين التاريخ الهجري والميلادي مع التقويم المدرسي",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.dateConverter,
    },
    {
      id: "color_picker",
      title: "محدد الألوان",
      icon: Palette,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
      shortDesc: "درجات ألوان الهوية البصرية الرسمية للوزارة والريادة ونسخها",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.colorPicker,
    },
    {
      id: "qr_generator",
      title: "مولد QR",
      icon: QrCode,
      iconColor: "text-indigo-600",
      iconBg: "bg-indigo-50",
      shortDesc: "إنشاء رمز استجابة سريعة للدروس والملفات والمذكرات الرقمية",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.qrGen,
    },
    {
      id: "smart_translator",
      title: "الترجمة الذكية",
      icon: Languages,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
      shortDesc: "معجم ديداكتيكي فوري للمصطلحات التربوية (عربية / فرنسية / إنجليزية)",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.smartTranslator,
    },
    {
      id: "number_converter",
      title: "محول الأرقام",
      icon: Hash,
      iconColor: "text-violet-600",
      iconBg: "bg-violet-50",
      shortDesc: "تفقيط الأعداد وتحويل النقط والمبالغ إلى حروف عربية وفرنسية",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.numberConverter,
    },
    {
      id: "pdf_to_images",
      title: "محول PDF إلى صور",
      icon: FileText,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
      shortDesc: "تحويل وثائق ومذكرات PDF إلى صور عالية الجودة للاستعمال الصفي",
      actionType: "modal",
      externalUrl: PROFPRESS_LINKS.pdfToImages,
    },
  ];

  // Most Read / Trending (Matching Screenshot 3)
  const trendingItems = [
    {
      id: "intensive_support_trending",
      title: "حصص الدعم المكثف (جميع المستويات)",
      icon: Layers,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50",
      subtext: "24 يوماً • عروض PPTX وجذاذات وكراسات الريادة",
      action: () => onNavigateToTab("intensive_support"),
    },
    {
      id: "pedagogical_docs_trending",
      title: "الوثائق التربوية",
      icon: Files,
      iconColor: "text-teal-600",
      iconBg: "bg-teal-50",
      subtext: "سجلات الريادة، روائز TaRL والوثائق الرسمية",
      action: () => onNavigateToTab("pedagogical_docs"),
    },
    {
      id: "recruitment_prep",
      title: "مباراة التعليم",
      icon: Download,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
      subtext: "أطر مرجعية ودليل الاختبارات",
      externalUrl: PROFPRESS_LINKS.recruitment,
      action: () => onNavigateToTab("competitions"),
    },
    {
      id: "periodic_dist",
      title: "توليد التوازيع المرحلية",
      icon: CheckSquare,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
      subtext: "المراحل 1، 2، 3 و 4",
      externalUrl: PROFPRESS_LINKS.periodic,
      action: () => onNavigateToTab("portfolio"),
    },
    {
      id: "annual_dist",
      title: "توليد التوازيع السنوية",
      icon: Calendar,
      iconColor: "text-purple-600",
      iconBg: "bg-purple-50",
      subtext: "التخطيط السنوي 2026/2027",
      externalUrl: PROFPRESS_LINKS.annual,
      action: () => onNavigateToTab("portfolio"),
    },
    {
      id: "explicit_teaching",
      title: "دروس التعليم الصريح 2026/2027",
      icon: GraduationCap,
      iconColor: "text-rose-600",
      iconBg: "bg-rose-50",
      subtext: "العربية · الفرنسية · الرياضيات · النشاط العلمي",
      externalUrl: PROFPRESS_LINKS.explicitTeaching,
      action: () => onNavigateToTab("explicit_teaching"),
    },
    {
      id: "movements_schools_trending",
      title: "دليل المؤسسات والحركات الانتقالية",
      icon: MapPin,
      iconColor: "text-teal-600",
      iconBg: "bg-teal-50",
      subtext: "82 مديرية · الكراء والنقل · حاسبة النقط",
      action: () => onNavigateToTab("movements_schools"),
    },
    {
      id: "gpa_calc",
      title: "حساب المعدل العام",
      icon: Calculator,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50",
      subtext: "معدلات المراقبة المستمرة ومسار",
      externalUrl: PROFPRESS_LINKS.gpa,
      action: () => setActiveSmartTool("middle_exam"),
    },
  ];

  // Filter documents by cycle and search query
  const filteredDocuments = teacherDocuments.filter((doc) => {
    const matchesCycle =
      selectedCycle === "all" || doc.cycle.includes(selectedCycle);
    const matchesSearch =
      searchQuery.trim() === "" ||
      doc.title.includes(searchQuery) ||
      doc.description.includes(searchQuery) ||
      doc.category.includes(searchQuery);
    return matchesCycle && matchesSearch;
  });

  // Tafqit Helper (Number to Arabic words)
  const getTafqitArabic = (num: number): string => {
    const rounded = Math.round(num * 100) / 100;
    const whole = Math.floor(rounded);
    const fraction = Math.round((rounded - whole) * 100);

    const arabicOnes = [
      "صفر",
      "واحد",
      "اثنان",
      "ثلاثة",
      "أربعة",
      "خمسة",
      "ستة",
      "سبعة",
      "ثمانية",
      "تسعة",
      "عشرة",
      "أحد عشر",
      "اثنا عشر",
      "ثلاثة عشر",
      "أربعة عشر",
      "خمسة عشر",
      "ستة عشر",
      "سبعة عشر",
      "ثمانية عشر",
      "تسعة عشر",
      "عشرون",
    ];

    let result = "";
    if (whole <= 20) {
      result = arabicOnes[whole] || whole.toString();
    } else {
      result = `${whole} من عشرين`;
    }

    if (fraction > 0) {
      result += ` وفاصلة ${arabicOnes[Math.min(fraction, 20)] || fraction}`;
    }
    return result;
  };

  // Convert Gregorian to approximate Moroccan Hijri
  const calculateHijriDate = (gDateStr: string) => {
    try {
      const d = new Date(gDateStr);
      if (isNaN(d.getTime())) return "تاريخ غير صالح";
      // Using standard Intl.DateTimeFormat for Islamic Um Al-Qura calendar
      const hijriFormatter = new Intl.DateTimeFormat("ar-MA-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      return hijriFormatter.format(d);
    } catch {
      return "1448 هـ";
    }
  };

  // Official color codes for palette
  const officialColors = [
    { name: "أخضر الريادة الأصلي", hex: "#145350", role: "الهوية البصرية لمؤسسات الريادة" },
    { name: "أزرق الوزارة الرسمي", hex: "#1e3a8a", role: "ترويسة وزارة التربية الوطنية" },
    { name: "أصفر ذهبي للتتويج", hex: "#f59e0b", role: "شواهد التقدير والتميز" },
    { name: "أحمر مغربي وطني", hex: "#dc2626", role: "العطل والأعياد الوطنية" },
    { name: "زمردي فاتح للدروس", hex: "#10b981", role: "أنشطة الرياضيات والحساب الذهني" },
    { name: "سماوي تربوي", hex: "#0284c7", role: "أنشطة اللغة الفرنسية" },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* ========================================================================= */}
      {/* 0. INTEGRATION BANNER: الربط المباشر والدمج الكامل مع مدونة بروف بريس */}
      {/* ========================================================================= */}
      <section className="no-print bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 rounded-2xl p-4 sm:p-5 text-white shadow-xs border border-blue-800/80">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                <ExternalLink className="w-3 h-3" />
                <span>الدمج الرسمي • Profpress</span>
              </span>
              <span className="text-blue-300 text-xs font-semibold">بوابة الدمج الموحدة للأستاذ المغربي</span>
            </div>
            <h1 className="text-base sm:text-lg font-black font-cairo text-white">
              منظومة إعداد وطباعة الوثائق مع موارد ومقالات موقع بروف بريس
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              تم ربط كافة أقسام وتصنيفات موقع <strong className="text-amber-300">Profpress</strong> لتتيح لك تصفح المستجدات الوزارية، بنك الجذاذات، وفروض المراقبة، بالتزامن مع إمكانية تحرير وتوليد وطباعة الوثائق الرسمية وسجلات الريادة بصيغة A4.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateToTab("contact")}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              <span>صفحة الاتصال والملاحظات</span>
            </button>
            <a
              href={PROFPRESS_LINKS.lessonPlans}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold px-3 py-2 rounded-xl text-xs transition flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-300" />
              <span>بنك الجذاذات</span>
            </a>
            <a
              href={PROFPRESS_LINKS.exams}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold px-3 py-2 rounded-xl text-xs transition flex items-center gap-1"
            >
              <Table className="w-3.5 h-3.5 text-emerald-300" />
              <span>فروض وامتحانات</span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 1. TOP PORTAL CATEGORIES (المستويات الدراسية، مستجدات، مقالات، الوثائق التربوية...) */}
      {/* ========================================================================= */}
      <section className="no-print space-y-3">
        {/* Prominent Clear Card: المستويات الدراسية (ابتدائي • إعدادي • ثانوي تأهيلي) */}
        <div
          id="home-featured-levels-card"
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs border-b-4 border-b-blue-700 space-y-3.5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 font-cairo">
                  المستويات الدراسية — دروس وجذاذات وفروض مصححة PDF وWord
                </h2>
                <p className="text-xs text-slate-600">
                  اختر السلك والمستوى للوصول الفوري إلى الدروس، الجذاذات، وفروض المراقبة المستمرة المصححة
                </p>
              </div>
            </div>

            <a
              href="/?tab=primaire"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigateToTab("primaire");
                }
              }}
              className="bg-blue-50 hover:bg-blue-700 text-blue-800 hover:text-white border border-blue-200 hover:border-blue-700 font-black text-xs px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 transition shrink-0 whitespace-nowrap"
            >
              <span>فضاء الابتدائي الشامل</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* التعليم الابتدائي */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-black text-blue-900">
                <span className="flex items-center gap-1.5">
                  <Baby className="w-4 h-4 text-blue-700" />
                  <span>التعليم الابتدائي</span>
                </span>
                <span className="text-[11px] font-bold text-slate-500">1AEP – 6AEP</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "primary_1", label: "الأول" },
                    { id: "primary_2", label: "الثاني" },
                    { id: "primary_3", label: "الثالث" },
                    { id: "primary_4", label: "الرابع" },
                    { id: "primary_5", label: "الخامس" },
                    { id: "primary_6", label: "السادس" },
                  ] as { id: TabKey; label: string }[]
                ).map((lvl) => (
                  <a
                    key={lvl.id}
                    href={`/?tab=${lvl.id}`}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        onNavigateToTab(lvl.id);
                      }
                    }}
                    className="bg-white hover:bg-blue-700 text-slate-800 hover:text-white border border-slate-200 hover:border-blue-700 rounded-lg py-1.5 px-2 text-xs font-bold text-center transition whitespace-nowrap"
                  >
                    {lvl.label}
                  </a>
                ))}
              </div>
            </div>

            {/* التعليم الإعدادي */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-black text-emerald-900">
                <span className="flex items-center gap-1.5">
                  <School className="w-4 h-4 text-emerald-700" />
                  <span>التعليم الإعدادي</span>
                </span>
                <span className="text-[11px] font-bold text-emerald-700">دروس الريادة + فروض</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: "middle_1", label: "الأولى ثانوي إعدادي (1AC)" },
                    { id: "middle_2", label: "الثانية ثانوي إعدادي (2AC)" },
                    { id: "middle_3", label: "الثالثة ثانوي إعدادي (3AC)" },
                  ] as { id: TabKey; label: string }[]
                ).map((lvl) => (
                  <a
                    key={lvl.id}
                    href={`/?tab=${lvl.id}`}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        onNavigateToTab(lvl.id);
                      }
                    }}
                    className="bg-white hover:bg-emerald-700 text-slate-800 hover:text-white border border-slate-200 hover:border-emerald-700 rounded-lg py-1.5 px-3 text-xs font-bold flex items-center justify-between transition"
                  >
                    <span>{lvl.label}</span>
                    <ChevronLeft className="w-3.5 h-3.5 opacity-60" />
                  </a>
                ))}
              </div>
            </div>

            {/* التعليم الثانوي التأهيلي */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-black text-purple-900">
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-purple-700" />
                  <span>التعليم الثانوي التأهيلي</span>
                </span>
                <span className="text-[11px] font-bold text-slate-500">TC · 1BAC · 2BAC</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: "high_common", label: "الجذع المشترك (علمي وأدبي)" },
                    { id: "high_1bac", label: "الأولى باكالوريا (1BAC)" },
                    { id: "high_2bac", label: "الثانية باكالوريا (2BAC)" },
                  ] as { id: TabKey; label: string }[]
                ).map((lvl) => (
                  <a
                    key={lvl.id}
                    href={`/?tab=${lvl.id}`}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        onNavigateToTab(lvl.id);
                      }
                    }}
                    className="bg-white hover:bg-purple-700 text-slate-800 hover:text-white border border-slate-200 hover:border-purple-700 rounded-lg py-1.5 px-3 text-xs font-bold flex items-center justify-between transition"
                  >
                    <span>{lvl.label}</span>
                    <ChevronLeft className="w-3.5 h-3.5 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 10 Responsive Rounded Cards Bar (5x2 on desktop) + Featured Generator Card */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {portalCategories.map((item) => {
            const Icon = item.icon;
            const handleClick = () => {
              if (item.targetTab) {
                onNavigateToTab(item.targetTab);
              } else if (item.id === "news") {
                onNavigateToTab("news");
              } else if (item.id === "articles") {
                onNavigateToTab("articles");
              } else if (item.id === "pedagogical_docs") {
                onNavigateToTab("pedagogical_docs");
              } else if (item.id === "explicit_teaching") {
                onNavigateToTab("explicit_teaching");
              } else if (item.id === "recruitment" || item.id === "inspection") {
                onNavigateToTab("competitions");
              } else if (item.id === "orientation") {
                onNavigateToTab("orientation");
              } else if (item.id === "lesson_plans_exams") {
                window.open(item.externalUrl, "_blank");
              } else {
                onNavigateToTab("portfolio");
              }
            };

            return (
              <button
                key={item.id}
                type="button"
                onClick={handleClick}
                className={`bg-white border border-slate-200/90 rounded-2xl p-3 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-center flex flex-col items-center justify-center gap-2.5 group cursor-pointer relative overflow-hidden border-b-4 ${item.borderBottomColor}`}
                title={`تصفح صفحة ${item.title}`}
              >
                <div
                  className={`w-12 h-12 sm:w-13 sm:h-13 rounded-full ${item.iconBg} ${item.iconColor} flex items-center justify-center transition-transform group-hover:scale-110 shadow-2xs`}
                >
                  <Icon className="w-5.5 h-5.5 sm:w-6 sm:h-6" />
                </div>
                <span className="text-xs md:text-sm font-bold text-slate-800 group-hover:text-blue-900 transition-colors font-cairo flex items-center justify-center gap-1 flex-wrap">
                  <span>{item.title}</span>
                  {item.badge ? (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-blue-100 text-blue-800 font-bold">
                      {item.badge}
                    </span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" title="صفحة داخلية" />
                  )}
                </span>
              </button>
            );
          })}

          {/* Featured Prominent Card: مولد الجذاذات والخطاطات الذكي (EduRaeda) */}
          <button
            type="button"
            id="home-featured-eduraeda-card"
            onClick={() => onNavigateToTab("eduraeda_generator")}
            className="col-span-2 sm:col-span-3 md:col-span-5 bg-gradient-to-l from-indigo-50 via-white to-violet-50 border border-indigo-200 hover:border-indigo-400 rounded-2xl p-4 sm:px-6 sm:py-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col sm:flex-row items-center justify-between gap-4 group cursor-pointer relative overflow-hidden border-b-4 border-b-indigo-600 text-right"
            title="فتح مولد الجذاذات والخطاطات الذكي داخل بروف بريس"
          >
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center transition-transform group-hover:scale-105 shadow-md shadow-indigo-600/20 shrink-0">
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-900 font-cairo">
                    مولد الجذاذات والخطاطات الذكي (EduRaeda)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-600 text-white font-black">
                    جديد • يفتح داخل بروف بريس
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  حوّل دروسك ووثائقك التعليمية إلى جذاذات تربوية وخطاطات ذهنية احترافية جاهزة للتعديل والطباعة في دقائق
                </p>
              </div>
            </div>

            <div className="bg-indigo-600 group-hover:bg-indigo-700 text-white font-black text-xs sm:text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm shrink-0 transition">
              <span>فتح المولد الآن</span>
              <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            </div>
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CORE TEACHER DOCUMENTS & GENERATORS (وثائق وسجلات الأستاذ المعتمدة والدعم المكثف) */}
      {/* ========================================================================= */}
      <section className="no-print space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-900 text-white flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h2 className="text-base md:text-lg font-black text-slate-900 font-cairo">
                وثائق وسجلات الأستاذ المعتمدة (توليد، تعديل، وطباعة A4)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              اختر أي وثيقة لبدء تحرير بياناتك وتصديرها بصيغة A4 مطابقة للدفتر الوزاري ولمؤسسات الريادة وفترة الدعم المكثف
            </p>
          </div>

          {/* Quick Search & Cycle reset */}
          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن وثيقة، استعمال زمن، ميثاق..."
                className="w-full bg-white border border-slate-300 rounded-xl pr-9 pl-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            </div>

            {selectedCycle !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCycle("all")}
                className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer shrink-0"
              >
                عرض الكل
              </button>
            )}
          </div>
        </div>

        {/* Documents Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocuments.map((doc) => {
            const Icon = doc.icon;
            return (
              <div
                key={doc.id}
                onClick={() => onNavigateToTab(doc.tab)}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group hover:border-blue-400 relative cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      className={`w-11 h-11 rounded-xl ${doc.iconBg} ${doc.iconColor} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border shadow-2xs ${doc.badgeColor}`}
                    >
                      {doc.badge}
                    </span>
                  </div>

                  <h3 className="text-sm font-black text-slate-900 group-hover:text-blue-900 transition-colors font-cairo mb-1.5">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed text-justify mb-4">
                    {doc.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 font-medium">
                    {doc.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab(doc.tab)}
                    className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs group-hover:bg-blue-700"
                  >
                    <span>فتح وتعديل</span>
                    <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. EDUCATIONAL CYCLES & BRANCHES (شجرة الأسلاك والأقسام التعليمية - التصميم الأفقي الشامل) */}
      {/* ========================================================================= */}
      <section className="no-print space-y-4">
        {/* Full-Width Horizontal Tree */}
        <EducationalCyclesAccordion
          onNavigateToTab={onNavigateToTab}
          initialMode="tree"
          defaultExpandedAll={true}
        />

        {/* Quick Highlights & Overview Strip below the horizontal tree */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Main Showcase Banner */}
          <div className="lg:col-span-8 bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 shadow-md relative overflow-hidden flex flex-col justify-between">
            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="bg-amber-400 text-slate-950 text-xs px-2.5 py-0.5 rounded-full font-black">
                  دليل المستويات الدراسية 2026/2027
                </span>
                <span className="bg-white/15 text-slate-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  12 صفحة مستقلة مع بنك الوثائق والامتحانات
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-black text-white">
                صفحات مخصصة وشاملة لكل سلك ومستوى دراسي
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                تضم كل صفحة مستقلاً: الجذاذات اليومية، فروض المراقبة المستمرة لجميع المراحل، نماذج الامتحانات الإقليمية والجهوية والوطنية المصححة، التوازيع السنوية والمرحلية، والأطر المرجعية المعتمدة.
              </p>
            </div>

            <div className="pt-3 flex flex-wrap gap-2 relative z-10">
              <button
                type="button"
                onClick={() => onNavigateToTab("primaire")}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <School className="w-3.5 h-3.5 text-slate-950" />
                <span>فضاء التعليم الابتدائي الشامل (دروس • فروض)</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateToTab("primary_6")}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <span>السادس ابتدائي (الموحد الإقليمي)</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateToTab("middle_3")}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <span>الثالثة إعدادي (الجهوي والمحلي)</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateToTab("high_2bac")}
                className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <span>الثانية باكالوريا (الامتحان الوطني)</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateToTab("orientation")}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <Compass className="w-3 h-3" />
                <span>فضاء التوجيه المدرسي والمهني</span>
              </button>
            </div>
          </div>

          {/* Quick cycle stats */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-2.5">
            <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-blue-900">التعليم الابتدائي (6 مستويات)</span>
                <span className="text-[10px] bg-blue-200 text-blue-900 font-bold px-1.5 py-0.2 rounded-md">مدارس الريادة</span>
              </div>
              <p className="text-[11px] text-blue-800 leading-tight">
                من 1AEP إلى 6AEP • مقاربة TaRL، التعليم الصريح وكراسات الأستاذ
              </p>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-900">التعليم الإعدادي (3 سنوات)</span>
                <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-1.5 py-0.2 rounded-md">1AC - 3AC</span>
              </div>
              <p className="text-[11px] text-emerald-800 leading-tight">
                الإعداديات الرائدة، فروض مسار، والامتحانات الموحدة
              </p>
            </div>

            <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-purple-900">التعليم الثانوي (3 مسالك)</span>
                <span className="text-[10px] bg-purple-200 text-purple-900 font-bold px-1.5 py-0.2 rounded-md">TC - 2BAC</span>
              </div>
              <p className="text-[11px] text-purple-800 leading-tight">
                الجذع المشترك، الأولى باك (الجهوي)، والثانية باك (الوطني)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. TWO COLUMNS: SMART TOOLS (الصورة 2) & MOST READ / TRENDING (الصورة 3) */}
      {/* ========================================================================= */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Right 2-Columns: أدوات الموقع الذكية (Matching Screenshot 2) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          {/* Red Header Bar matching Screenshot 2 */}
          <div className="bg-[#fef2f2] border-b border-red-100 py-3.5 px-4 text-center flex items-center justify-center gap-2">
            <span className="text-rose-600 text-lg">✏️</span>
            <h3 className="text-base md:text-lg font-black text-red-800 font-cairo">
              أدوات تربوية ووسائل تعليمية ذكية
            </h3>
          </div>

          {/* 15 Smart Tools Grid in 2 Columns matching Screenshot 2 */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-white">
            {smartTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    if (tool.actionType === "tab" && tool.targetTab) {
                      onNavigateToTab(tool.targetTab);
                    } else {
                      setActiveSmartTool(tool.id);
                    }
                  }}
                  className="bg-[#f8fafc] hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-400 rounded-2xl py-4 px-2 text-center flex flex-col items-center justify-center gap-2.5 transition shadow-2xs hover:shadow-xs group cursor-pointer"
                  title={`تشغيل ${tool.title} داخلياً`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${tool.iconBg} ${tool.iconColor} flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-900 font-cairo text-center">
                    {tool.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Left 1-Column: الأكثر قراءة (Matching Screenshot 3) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="text-red-500 text-lg">🔥</span>
              <h3 className="text-base md:text-lg font-black text-slate-900 font-cairo">
                الأكثر قراءة
              </h3>
            </div>

            {/* List of cards matching Screenshot 3 */}
            <div className="space-y-2.5">
              {trendingItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.action) {
                        item.action();
                      } else if (item.externalUrl) {
                        window.open(item.externalUrl, "_blank");
                      }
                    }}
                    className="w-full text-right bg-[#f8fafc] hover:bg-blue-50/80 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between transition cursor-pointer shadow-2xs hover:shadow-xs group"
                    title={`فتح صفحة ${item.title}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 shadow-2xs`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-900 font-cairo block truncate">
                          {item.title}
                        </span>
                        <span className="text-[10px] text-slate-500 block truncate">
                          {item.subtext}
                        </span>
                      </div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:-translate-x-1 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Print Preview Promo Card */}
          <div className="bg-gradient-to-br from-blue-950 to-indigo-950 text-white rounded-xl p-4 space-y-2 shadow-xs border border-blue-900 mt-4">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
              <Printer className="w-4 h-4" />
              <span>معاينة وطباعة الوثائق A4</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              تحكم في درجات جودة الطباعة ومطابقة الألوان المغربية الرسمية وحفظ الحبر قبل إرسال الوثائق للطابعة.
            </p>
            <button
              type="button"
              onClick={onOpenPrintPreview}
              className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2 rounded-lg text-xs transition cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>فتح مركز المعاينة والطباعة</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. CONTACT & FEEDBACK SECTION (اتصل بنا من أجل ملاحظات أو أسئلة - Profpress.net) */}
      {/* ========================================================================= */}
      <section className="no-print bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-2xl p-5 text-white shadow-sm border border-slate-800">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex items-center gap-3.5 max-w-2xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                  تواصل مباشر مع إدارة بروف بريس
                </span>
                <span className="text-blue-300 text-xs font-mono">0707983967 • عبر نموذج الاتصال والواتساب</span>
              </div>
              <h3 className="text-base sm:text-lg font-black font-cairo text-white">
                هل لديك ملاحظات أو أسئلة أو اقتراحات لتطوير وثائق المنصة؟
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                يسعد فريق موقع <strong className="text-amber-300">Profpress.net</strong> بتلقي كافة استفساراتكم وملاحظاتكم التربوية والتقنية والتواصل معكم فورياً عبر الواتساب أو البريد.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto justify-start lg:justify-end">
            <button
              type="button"
              onClick={onOpenContactModal}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-black px-4 py-2.5 rounded-xl text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer border border-emerald-400/50"
            >
              <PhoneCall className="w-4 h-4 text-amber-300" />
              <span>اتصل بنا الآن</span>
            </button>
            <a
              href="https://wa.me/212707983967"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/50 font-bold px-3.5 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4 text-emerald-300" />
              <span>واتساب (0707983967)</span>
            </a>
            <a
              href={PROFPRESS_LINKS.contact}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-3.5 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-300" />
              <span>صفحة الاتصال بالموقع ↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* AUTOMATIC HOLIDAY REMINDER (COMPACT): التذكير التلقائي المصغر بالعطل في الأسفل */}
      {/* ========================================================================= */}
      <HolidayReminderBanner onNavigateToTab={onNavigateToTab} />

      {/* ========================================================================= */}
      {/* CATEGORY DETAILS MODAL (مستجدات، مباريات، رخصة مهنية...) */}
      {/* ========================================================================= */}
      {activeCategoryModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl ${activeCategoryModal.iconBg} ${activeCategoryModal.iconColor} flex items-center justify-center`}
                >
                  <activeCategoryModal.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 font-cairo">
                    {activeCategoryModal.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeCategoryModal.description}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveCategoryModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 text-sm">
                {activeCategoryModal.content.subtitle}
              </h4>
              <div className="bg-slate-50 rounded-xl p-3 space-y-2 border border-slate-200">
                <span className="font-bold text-slate-700 block">أهم النقاط والإجراءات:</span>
                <ul className="space-y-1.5 text-slate-600">
                  {activeCategoryModal.content.highlights.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold">✓</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-amber-50 border-r-4 border-amber-500 rounded-lg p-3 text-amber-950">
                <span className="font-bold block mb-0.5">توجيه بيداغوجي ومهني:</span>
                <p className="leading-relaxed text-slate-700">
                  {activeCategoryModal.content.tips}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <a
                href={activeCategoryModal.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black cursor-pointer transition shadow-xs flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>تصفح مقالات هذا القسم على Profpress.net ↗</span>
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategoryModal(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  إغلاق
                </button>
                {activeCategoryModal.content.targetTab && (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeCategoryModal.content.targetTab) {
                        onNavigateToTab(activeCategoryModal.content.targetTab);
                      }
                      setActiveCategoryModal(null);
                    }}
                    className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-xs flex items-center gap-1.5"
                  >
                    <span>{activeCategoryModal.content.actionLabel || "الانتقال للوثيقة"}</span>
                    <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 15 INTERACTIVE SMART TOOLS MODAL (فتح الأدوات داخلياً بكامل الوظائف التفاعلية) */}
      {/* ========================================================================= */}
      <SmartToolsModal
        toolId={activeSmartTool}
        onClose={() => setActiveSmartTool(null)}
        onNavigateToTab={onNavigateToTab}
        smartTools={smartTools}
        onSelectTool={(id) => setActiveSmartTool(id)}
      />
    </div>
  );
};
