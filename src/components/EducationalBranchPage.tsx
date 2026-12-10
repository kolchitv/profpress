import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Filter,
  GraduationCap,
  Layers,
  Printer,
  Search,
  Share2,
  Sparkles,
  User,
  School,
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Calculator,
  Compass,
  AlertCircle,
  Copy,
  Check,
  Globe,
  FileCheck,
  BookmarkCheck,
  HelpCircle,
  Plus,
  Edit3,
} from "lucide-react";
import { TabKey, GradeLevelId, EducationalResourceItem, AdminSession } from "../types";
import { EDUCATIONAL_LEVELS_DATA } from "../data/educationalLevelsData";
import { EducationalResourceReaderModal } from "./EducationalResourceReaderModal";
import { EducationalResourceEditorModal } from "./EducationalResourceEditorModal";
import { DownloadGatewayModal } from "./DownloadGatewayModal";
import { LevelExamsBankSection } from "./LevelExamsBankSection";
import { getLevelExamsStats } from "../data/levelExamsBankData";
import { getDownloadGatewaySettings } from "../utils/downloadGatewaySettings";

const MiddleArabicLessonsSection = lazy(() =>
  import("./MiddleArabicLessonsSection").then((m) => ({
    default: m.MiddleArabicLessonsSection,
  }))
);

interface EducationalBranchPageProps {
  levelId: GradeLevelId;
  onNavigateToTab: (tab: TabKey) => void;
  onOpenPrintPreview?: () => void;
  adminSession?: AdminSession | null;
}

const MOROCCAN_REGIONS = [
  "الدار البيضاء - سطات",
  "الرباط - سلا - القنيطرة",
  "مراكش - آسفي",
  "فاس - مكناس",
  "طنجة - تطوان - الحسيمة",
  "سوس - ماسة",
  "الشرق",
  "بني ملال - خنيفرة",
  "درعة - تافيلالت",
  "كلميم - واد نون",
  "العيون - الساقية الحمراء",
  "الداخلة - وادي الذهب",
];

export const EducationalBranchPage: React.FC<EducationalBranchPageProps> = ({
  levelId,
  onNavigateToTab,
  onOpenPrintPreview,
  adminSession,
}) => {
  const levelData = EDUCATIONAL_LEVELS_DATA[levelId] || EDUCATIONAL_LEVELS_DATA["primary_1"];
  const internalExamsStats = getLevelExamsStats(levelId);

  const mergeResourcesWithDefaults = (
    savedList: EducationalResourceItem[],
    defaultsList: EducationalResourceItem[]
  ): EducationalResourceItem[] => {
    const defaultMap = new Map(defaultsList.map((r) => [r.id, r]));
    const hydrated = savedList.map((savedItem) => {
      const def = defaultMap.get(savedItem.id);
      if (!def) return savedItem;
      const hasPlaceholderLink = !savedItem.downloadUrl || savedItem.downloadUrl === "#";
      const missingDownloads = !savedItem.downloads || savedItem.downloads.length === 0;
      const missingContent = !savedItem.content || savedItem.content.trim().length < 20;

      const defaultDownloads = def.downloads || [];
      const savedDownloads = savedItem.downloads || [];
      const defaultUrls = new Set(defaultDownloads.map((d) => d.url));
      const defaultIds = new Set(defaultDownloads.map((d) => d.id));
      const extraUserDownloads = savedDownloads.filter(
        (d) => !defaultIds.has(d.id) && !defaultUrls.has(d.url)
      );
      const mergedDownloads =
        defaultDownloads.length > 0
          ? [...defaultDownloads, ...extraUserDownloads]
          : savedDownloads;

      const isDefaultNewer =
        def.updatedDate !== savedItem.updatedDate ||
        defaultDownloads.length > savedDownloads.length;

      return {
        ...def,
        ...savedItem,
        title: isDefaultNewer ? def.title : savedItem.title,
        description: isDefaultNewer ? def.description : savedItem.description,
        downloadLabel: isDefaultNewer
          ? def.downloadLabel
          : savedItem.downloadLabel || def.downloadLabel,
        updatedDate: isDefaultNewer ? def.updatedDate : savedItem.updatedDate,
        tags: isDefaultNewer ? def.tags : savedItem.tags,
        downloadUrl:
          hasPlaceholderLink || isDefaultNewer ? def.downloadUrl : savedItem.downloadUrl,
        downloads: missingDownloads
          ? def.downloads
          : isDefaultNewer
          ? mergedDownloads
          : savedItem.downloads,
        content: missingContent || isDefaultNewer ? def.content : savedItem.content,
      };
    });
    const existingIds = new Set(hydrated.map((r) => r.id));
    const newFromInitial = defaultsList.filter((r) => !existingIds.has(r.id));
    return [...hydrated, ...newFromInitial];
  };

  // Local state for dynamic resources to allow editing and saving
  const [resourcesList, setResourcesList] = useState<EducationalResourceItem[]>(() => {
    try {
      const storageKey = `profpress_resources_${levelId}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeResourcesWithDefaults(parsed, levelData.resources);
        }
      }
    } catch (e) {
      console.error(e);
    }
    return levelData.resources;
  });

  // Keep in sync if level changes
  useEffect(() => {
    try {
      const storageKey = `profpress_resources_${levelId}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setResourcesList(mergeResourcesWithDefaults(parsed, levelData.resources));
          return;
        }
      }
    } catch (e) {
      console.error(e);
    }
    setResourcesList(levelData.resources);
  }, [levelId, levelData.resources]);

  const handleSaveResource = (updatedResource: EducationalResourceItem) => {
    const exists = resourcesList.some((r) => r.id === updatedResource.id);
    let updatedList: EducationalResourceItem[];
    if (exists) {
      updatedList = resourcesList.map((r) =>
        r.id === updatedResource.id ? updatedResource : r
      );
    } else {
      updatedList = [updatedResource, ...resourcesList];
    }
    setResourcesList(updatedList);
    try {
      localStorage.setItem(
        `profpress_resources_${levelId}`,
        JSON.stringify(updatedList)
      );
    } catch (e) {
      console.error(e);
    }

    // Also update active preview if open
    if (activeReaderResource && activeReaderResource.id === updatedResource.id) {
      setActiveReaderResource(updatedResource);
    }
  };

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  // Reader Modal State (Opens resource in a dedicated window/modal)
  const [activeReaderResource, setActiveReaderResource] =
    useState<EducationalResourceItem | null>(null);

  // Editor Modal State
  const [editingResource, setEditingResource] = useState<{
    isOpen: boolean;
    resource: EducationalResourceItem | null;
  }>({
    isOpen: false,
    resource: null,
  });

  // Download Gateway State for direct card download button
  const [gatewayDownload, setGatewayDownload] = useState<{
    isOpen: boolean;
    title: string;
    url: string;
    format: string;
  }>({
    isOpen: false,
    title: "",
    url: "",
    format: "pdf",
  });

  // Quick calculator scores (Primary 6, Middle 3AC, and High 2BAC)
  const [c1Score, setC1Score] = useState<number | string>(levelId === "primary_6" ? 7.5 : 14);
  const [c2Score, setC2Score] = useState<number | string>(levelId === "primary_6" ? 7.0 : 15);
  const [examScore, setExamScore] = useState<number | string>(levelId === "primary_6" ? 6.5 : 13.5);
  const [calculatedAverage, setCalculatedAverage] = useState<number | null>(null);

  // Sister levels in the same cycle for quick navigation
  const cycleLevels = Object.values(EDUCATIONAL_LEVELS_DATA).filter(
    (lvl) => lvl.cycle === levelData.cycle
  );

  // Filter resources from local dynamic list
  const filteredResources = resourcesList.filter((res) => {
    const matchesCategory =
      activeCategory === "all" || res.category === activeCategory;
    const matchesSubject =
      selectedSubject === "all" ||
      res.subject === selectedSubject ||
      res.subject === "عام";
    const matchesRegion =
      selectedRegion === "all" ||
      res.title.includes(selectedRegion) ||
      res.description.includes(selectedRegion) ||
      res.tags.some((t) => t.includes(selectedRegion));
    const matchesSearch =
      searchQuery.trim() === "" ||
      res.title.includes(searchQuery) ||
      res.description.includes(searchQuery) ||
      res.tags.some((t) => t.includes(searchQuery));
    return matchesCategory && matchesSubject && matchesRegion && matchesSearch;
  });

  // Calculate average for primary 4, primary 5, primary 6, middle 3AC or 2BAC
  const handleCalculateGpa = () => {
    const c1 = Number(c1Score) || 0;
    const c2 = Number(c2Score) || 0;
    const ex = Number(examScore) || 0;

    if (levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5") {
      const total = (c1 + c2) / 2;
      setCalculatedAverage(Math.round(total * 100) / 100);
    } else if (levelId === "primary_6") {
      const total = c1 * 0.25 + c2 * 0.25 + ex * 0.5;
      setCalculatedAverage(Math.round(total * 100) / 100);
    } else if (levelId === "middle_3") {
      const continuousAvg = (c1 + c2) / 2;
      const total = continuousAvg * 0.3 + c1 * 0.3 + ex * 0.4;
      setCalculatedAverage(Math.round(total * 100) / 100);
    } else if (levelId === "high_2bac") {
      const total = c1 * 0.25 + c2 * 0.25 + ex * 0.5;
      setCalculatedAverage(Math.round(total * 100) / 100);
    }
  };

  const handleCopyBlogUrl = () => {
    const url = levelData.blogSourceUrl || (levelId === "primary_6" ? "https://profpressma.blogspot.com/p/6primaire.html" : levelId === "primary_5" ? "https://profpressma.blogspot.com/p/5primaire.html" : levelId === "primary_4" ? "https://profpressma.blogspot.com/p/4primaire.html" : levelId === "primary_3" ? "https://profpressma.blogspot.com/p/3primaire.html" : levelId === "primary_2" ? "https://profpressma.blogspot.com/p/2primaire.html" : levelId === "primary_1" ? "https://profpressma.blogspot.com/p/1primaire.html" : "https://profpressma.blogspot.com");
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCardDownloadClick = (item: EducationalResourceItem) => {
    const rawUrl = (item.downloadUrl || "").trim();
    const resolvedUrl =
      rawUrl && rawUrl !== "#"
        ? rawUrl
        : item.downloads?.find((d) => d.url && d.url !== "#")?.url?.trim() || "#";

    if (resolvedUrl.startsWith("?tab=")) {
      const targetTab = resolvedUrl.replace("?tab=", "").trim() as TabKey;
      if (targetTab) {
        onNavigateToTab(targetTab);
        return;
      }
    }

    const fmtLower = (item.format || "").toLowerCase();
    const resolvedFormat = fmtLower.includes("doc")
      ? "word"
      : fmtLower.includes("ppt")
      ? "pptx"
      : resolvedUrl.includes("drive.google.com")
      ? "drive"
      : "pdf";

    const gwSettings = getDownloadGatewaySettings();
    if (gwSettings.isEnabled) {
      setGatewayDownload({
        isOpen: true,
        title: item.downloadLabel || item.title,
        url: resolvedUrl,
        format: resolvedFormat,
      });
    } else {
      if (!resolvedUrl || resolvedUrl === "#") {
        if (onOpenPrintPreview) {
          onOpenPrintPreview();
        } else {
          window.print();
        }
      } else {
        const a = document.createElement("a");
        a.href = resolvedUrl;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          if (document.body.contains(a)) {
            document.body.removeChild(a);
          }
        }, 500);
      }
    }
  };

  const CycleIcon =
    levelData.cycle === "primary"
      ? User
      : levelData.cycle === "middle"
      ? School
      : GraduationCap;

  return (
    <div className="space-y-6 animate-fadeIn pb-16 font-cairo">
      {/* 1. Breadcrumb Bar & Quick Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-2 text-xs md:text-sm text-slate-600 font-bold">
          <button
            type="button"
            id="breadcrumb-home-btn"
            onClick={() => onNavigateToTab("home")}
            className="hover:text-blue-600 transition cursor-pointer flex items-center gap-1"
          >
            <span>الرئيسية</span>
          </button>
          <span className="text-slate-300">/</span>
          <button
            type="button"
            onClick={() => onNavigateToTab(levelData.cycle === "primary" ? "primaire_hub" : "home")}
            className="hover:text-blue-600 transition cursor-pointer"
          >
            {levelData.cycleTitle}
          </button>
          <span className="text-slate-300">/</span>
          <span className={`${levelId === "primary_1" ? "text-rose-900" : levelId === "primary_2" ? "text-amber-900" : levelId === "primary_3" ? "text-emerald-900" : levelId === "primary_4" ? "text-blue-900" : levelId === "primary_5" ? "text-teal-900" : levelId === "primary_6" ? "text-purple-900" : "text-blue-900"} font-black`}>{levelData.title}</span>
        </div>

        <div className="flex items-center gap-2">
          {levelData.blogSourceUrl && (
            <button
              type="button"
              id={`btn-copy-${levelId}-url`}
              onClick={handleCopyBlogUrl}
              className={`flex items-center gap-1.5 text-xs font-bold ${levelId === "primary_1" ? "text-rose-700 bg-rose-50 hover:bg-rose-100 border-rose-200" : levelId === "primary_2" ? "text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200" : levelId === "primary_3" ? "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200" : levelId === "primary_4" ? "text-blue-700 bg-blue-50 hover:bg-blue-100 border-blue-200" : levelId === "primary_5" ? "text-teal-700 bg-teal-50 hover:bg-teal-100 border-teal-200" : "text-purple-700 bg-purple-50 hover:bg-purple-100 border-purple-200"} px-3 py-1.5 rounded-xl border transition cursor-pointer`}
              title={`نسخ رابط صفحة ${levelData.title} على بروف بريس`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">تم نسخ الرابط</span>
                </>
              ) : (
                <>
                  <Copy className={`w-3.5 h-3.5 ${levelId === "primary_1" ? "text-rose-600" : levelId === "primary_2" ? "text-amber-600" : levelId === "primary_3" ? "text-emerald-600" : levelId === "primary_4" ? "text-blue-600" : levelId === "primary_5" ? "text-teal-600" : "text-purple-600"}`} />
                  <span>رابط بروف بريس {levelId === "primary_1" ? "1primaire" : levelId === "primary_2" ? "2primaire" : levelId === "primary_3" ? "3primaire" : levelId === "primary_4" ? "4primaire" : levelId === "primary_5" ? "5primaire" : levelId === "primary_6" ? "6primaire" : levelData.shortTitle}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            id="back-to-hub-btn"
            onClick={() => onNavigateToTab(levelData.cycle === "primary" ? "primaire_hub" : "home")}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-700 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 transition cursor-pointer"
          >
            <span>العودة للمستويات</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Profpress Official Direct Blog Banner */}
      {levelData.blogSourceUrl && (
        <div className={`bg-gradient-to-r ${levelId === "primary_1" ? "from-rose-700 via-pink-800 to-rose-800 border-rose-400/30" : levelId === "primary_2" ? "from-amber-700 via-orange-800 to-amber-800 border-amber-400/30" : levelId === "primary_3" || levelData.cycle === "middle" ? "from-emerald-700 via-teal-800 to-emerald-800 border-emerald-400/30" : levelId === "primary_4" ? "from-blue-700 via-indigo-800 to-blue-800 border-blue-400/30" : levelId === "primary_5" ? "from-teal-700 via-cyan-800 to-teal-800 border-teal-400/30" : "from-purple-700 via-indigo-700 to-purple-800 border-purple-400/30"} text-white rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 border`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 shadow-xs">
              <Globe className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-md">
                  الصفحة الرسمية
                </span>
                <span className="text-xs text-white/90 font-mono font-bold truncate max-w-md" dir="ltr">
                  {decodeURIComponent(levelData.blogSourceUrl.replace("https://", ""))}
                </span>
              </div>
              <h3 className="text-sm md:text-base font-black text-white mt-0.5">
                فضاء {levelData.title} - موقع بروف بريس التربوي المغربي
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={levelData.blogSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`bg-white hover:bg-slate-50 ${levelId === "primary_1" ? "text-rose-900" : levelId === "primary_2" ? "text-amber-900" : levelId === "primary_3" || levelData.cycle === "middle" ? "text-emerald-900" : levelId === "primary_4" ? "text-blue-900" : levelId === "primary_5" ? "text-teal-900" : "text-purple-900"} font-black px-4 py-2 rounded-xl text-xs transition cursor-pointer shadow-xs flex items-center gap-1.5 whitespace-nowrap shrink-0`}
            >
              <span>فتح الصفحة الأصلية</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleCopyBlogUrl}
              className="bg-black/20 hover:bg-black/30 text-white font-bold px-3 py-2 rounded-xl text-xs transition cursor-pointer border border-white/20 flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>مشاركة</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Hero Level Header */}
      <div className={`bg-gradient-to-l ${levelId === "primary_6" ? "from-slate-900 via-purple-950 to-slate-900" : levelId === "primary_5" ? "from-slate-900 via-teal-950 to-slate-900" : "from-slate-900 via-blue-950 to-slate-900"} text-white rounded-3xl p-6 md:p-8 shadow-md relative overflow-hidden`}>
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/15 backdrop-blur-md text-white text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1.5 border border-white/20">
                <CycleIcon className="w-3.5 h-3.5 text-amber-300" />
                <span>{levelData.cycleTitle}</span>
              </span>
              <span className="bg-amber-400 text-slate-950 text-xs px-3 py-1 rounded-full font-black">
                الموسم الدراسي {levelData.academicYear}
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs px-3 py-1 rounded-full font-bold tabular-nums">
                {levelData.totalResources} وثيقة ومرجع
                {internalExamsStats.modelsCount > 0
                  ? ` + ${internalExamsStats.modelsCount} فرض مصحح`
                  : ""}
              </span>
            </div>

            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight">
              {levelData.title}
            </h1>

            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              {levelData.description}
            </p>

            {/* Pioneer highlights if available */}
            {levelData.pioneerFeatures && levelData.pioneerFeatures.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2">
                {levelData.pioneerFeatures.map((feat, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-800/80 border border-slate-700 text-slate-200 px-3 py-1 rounded-xl flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                    <span>{feat}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions in Hero */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              id="hero-open-portfolio-btn"
              onClick={() => onNavigateToTab("portfolio")}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs md:text-sm transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>الملف التراكمي للمستوى</span>
            </button>
            <button
              type="button"
              id="hero-open-timetable-btn"
              onClick={() => onNavigateToTab("timetable")}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-4 py-2.5 rounded-xl text-xs md:text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Clock className="w-4 h-4 text-purple-300" />
              <span>استعمال زمن هذا القسم</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Certifying Exam Alert Box (for 6th Primary, 3AC, 1BAC, 2BAC) */}
      {levelData.featuredExam && (
        <div className="bg-amber-50 border-2 border-amber-300/80 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-2xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md font-bold">
                  {levelData.featuredExam.type}
                </span>
                <span className="text-xs text-amber-800 font-bold">
                  {levelData.featuredExam.dateDescription}
                </span>
              </div>
              <h3 className="text-base md:text-lg font-black text-amber-950 mt-1">
                {levelData.featuredExam.name}
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                تتوفر المنصة على الأطر المرجعية المحينة، بنك الامتحانات المصححة مع عناصر الإجابة الرسمية وسلم التنقيط لجميع جهات المغرب الـ 12.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="exam-filter-btn"
              onClick={() => {
                setActiveCategory("exams");
                const resSection = document.getElementById("level-resources-section");
                if (resSection) resSection.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <span>تصفح نماذج الامتحان</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 5. 12 Moroccan Regional Academies Exam Bank Selector (for Primary 6) */}
      {levelId === "primary_6" && (
        <div className="bg-white border border-purple-200 rounded-2xl p-5 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm md:text-base font-black text-slate-900">
                  بنك الامتحانات الإقليمية الموحدة لجهات المملكة الـ 12 (شهادة الدروس الابتدائية)
                </h3>
                <p className="text-xs text-slate-500">
                  اختر جهتك لتصفية الامتحانات الإقليمية والنماذج الرسمية المصححة
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg self-start sm:self-auto">
              12 جهة بالمملكة
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setSelectedRegion("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedRegion === "all"
                  ? "bg-purple-700 text-white shadow-xs"
                  : "bg-slate-50 text-slate-700 hover:bg-purple-50 hover:text-purple-700 border border-slate-200"
              }`}
            >
              كافة الجهات
            </button>
            {MOROCCAN_REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedRegion === region
                    ? "bg-purple-700 text-white shadow-xs"
                    : "bg-slate-50 text-slate-700 hover:bg-purple-50 hover:text-purple-700 border border-slate-200"
                }`}
              >
                جهة {region}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 6. Sister Levels Switcher (Quickly navigate between other grades in this cycle) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-purple-600" />
            <span>الانتقال السريع بين مستويات {levelData.cycleTitle}:</span>
          </span>
          <span className="text-[11px] text-slate-500">
            اختر أي مستوى لفتح صفحته المخصصة
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {cycleLevels.map((sister) => {
            const isCurrent = sister.id === levelId;
            return (
              <button
                key={sister.id}
                type="button"
                id={`sister-level-btn-${sister.id}`}
                onClick={() => onNavigateToTab(sister.id as TabKey)}
                className={`p-2.5 rounded-xl border text-xs font-bold text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  isCurrent
                    ? "bg-purple-700 text-white border-purple-700 shadow-xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200"
                }`}
              >
                <span>{sister.shortTitle}</span>
                {isCurrent && (
                  <span className="text-[9px] bg-white/20 px-1.5 py-0.2 rounded-md font-mono">
                    الصفحة الحالية
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7. Integrated Calculator Tool (for Primary 1, Primary 2, Primary 3, Primary 4, Primary 5, Primary 6, Middle 3AC and 2BAC) */}
      {(levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" || levelId === "primary_6" || levelId === "middle_3" || levelId === "high_2bac") && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-xl ${levelId === "primary_1" ? "bg-rose-100 text-rose-700" : levelId === "primary_2" ? "bg-amber-100 text-amber-700" : levelId === "primary_3" ? "bg-emerald-100 text-emerald-700" : levelId === "primary_4" ? "bg-blue-100 text-blue-700" : levelId === "primary_5" ? "bg-teal-100 text-teal-700" : "bg-purple-100 text-purple-700"} flex items-center justify-center`}>
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm md:text-base font-black text-slate-900">
                  {levelId === "primary_1"
                    ? "حاسبة المعدل السنوي للمراقبة المستمرة (الأول ابتدائي)"
                    : levelId === "primary_2"
                    ? "حاسبة المعدل السنوي للمراقبة المستمرة (الثاني ابتدائي)"
                    : levelId === "primary_3"
                    ? "حاسبة المعدل السنوي للمراقبة المستمرة (الثالث ابتدائي)"
                    : levelId === "primary_4"
                    ? "حاسبة المعدل السنوي للمراقبة المستمرة (الرابع ابتدائي)"
                    : levelId === "primary_5"
                    ? "حاسبة المعدل السنوي للمراقبة المستمرة (الخامس ابتدائي)"
                    : levelId === "primary_6"
                    ? "حاسبة معدل النجاح بالسادس ابتدائي والامتحان الإقليمي الموحد"
                    : levelId === "middle_3"
                    ? "حاسبة معدل شهادة السلك الإعدادي (الثالثة إعدادي)"
                    : "حاسبة المعدل العام للباكالوريا (المراقبة + الجهوي + الوطني)"}
                </h3>
                <p className="text-xs text-slate-500">
                  {levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5"
                    ? "معادلة الانتقال: (معدل الدورة الأولى + معدل الدورة الثانية) ÷ 2 - عتبة الانتقال: 5.00 / 10"
                    : levelId === "primary_6"
                    ? "معادلة وزارة التربية الوطنية: 25% مراقبة مستمرة + 25% امتحان محلي (يناير) + 50% امتحان إقليمي (يونيو) - عتبة النجاح: 5/10 أو 10/20"
                    : "احسب النقطة الإجمالية المتوقعة وفق النسب والمعاملات الرسمية للوزارة"}
                </p>
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" ? "sm:grid-cols-2" : "sm:grid-cols-3"} gap-3.5`}>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5"
                  ? "معدل المراقبة المستمرة - الدورة الأولى"
                  : levelId === "primary_6"
                  ? "معدل المراقبة المستمرة السنوية (25%)"
                  : levelId === "middle_3"
                  ? "معدل المراقبة المستمرة (30%)"
                  : "معدل المراقبة المستمرة 2BAC (25%)"}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max={levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" || levelId === "primary_6" ? 10 : 20}
                value={c1Score}
                onChange={(e) => setC1Score(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 text-center focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
              />
              <span className="text-[10px] text-slate-400 block mt-1 text-center">
                {levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" || levelId === "primary_6" ? "سلم التنقيط: من 0 إلى 10" : "سلم التنقيط: من 0 إلى 20"}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5"
                  ? "معدل المراقبة المستمرة - الدورة الثانية"
                  : levelId === "primary_6"
                  ? "معدل الامتحان الموحد المحلي - يناير (25%)"
                  : levelId === "middle_3"
                  ? "معدل الامتحان المحلي يناير (30%)"
                  : "معدل الامتحان الجهوي 1BAC (25%)"}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max={levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" || levelId === "primary_6" ? 10 : 20}
                value={c2Score}
                onChange={(e) => setC2Score(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 text-center focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
              />
              <span className="text-[10px] text-slate-400 block mt-1 text-center">
                {levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" || levelId === "primary_6" ? "سلم التنقيط: من 0 إلى 10" : "سلم التنقيط: من 0 إلى 20"}
              </span>
            </div>

            {levelId !== "primary_1" && levelId !== "primary_2" && levelId !== "primary_3" && levelId !== "primary_4" && levelId !== "primary_5" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {levelId === "primary_6"
                    ? "معدل الامتحان الموحد الإقليمي - يونيو (50%)"
                    : levelId === "middle_3"
                    ? "معدل الامتحان الجهوي يونيو (40%)"
                    : "معدل الامتحان الوطني الموحد (50%)"}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={levelId === "primary_6" ? 10 : 20}
                  value={examScore}
                  onChange={(e) => setExamScore(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 text-center focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
                />
                <span className="text-[10px] text-slate-400 block mt-1 text-center">
                  {levelId === "primary_6" ? "سلم التنقيط: من 0 إلى 10" : "سلم التنقيط: من 0 إلى 20"}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              id="calc-gpa-btn"
              onClick={handleCalculateGpa}
              className={`${levelId === "primary_1" ? "bg-rose-700 hover:bg-rose-800" : levelId === "primary_2" ? "bg-amber-700 hover:bg-amber-800" : levelId === "primary_3" ? "bg-emerald-700 hover:bg-emerald-800" : levelId === "primary_4" ? "bg-blue-700 hover:bg-blue-800" : levelId === "primary_5" ? "bg-teal-700 hover:bg-teal-800" : "bg-purple-700 hover:bg-purple-800"} text-white text-xs font-black px-4 py-2 rounded-xl transition cursor-pointer shadow-xs`}
            >
              احتساب المعدل النهائي والنتيجة
            </button>

            {calculatedAverage !== null && (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-1.5">
                <span className="text-xs font-bold text-emerald-900">
                  المعدل العام النهائي:
                </span>
                <span className="text-lg font-black text-emerald-700 font-mono">
                  {calculatedAverage} / {levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" || levelId === "primary_6" ? 10 : 20}
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-md font-black ${
                    (levelId === "primary_1" || levelId === "primary_2" || levelId === "primary_3" || levelId === "primary_4" || levelId === "primary_5" || levelId === "primary_6" ? calculatedAverage >= 5 : calculatedAverage >= 10)
                      ? "bg-emerald-600 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {levelId === "primary_1"
                    ? calculatedAverage >= 5
                      ? "ناجح ومؤهل للمستوى الثاني ابتدائي ✓"
                      : "دون عتبة الانتقال"
                    : levelId === "primary_2"
                    ? calculatedAverage >= 5
                      ? "ناجح ومؤهل للمستوى الثالث ابتدائي ✓"
                      : "دون عتبة الانتقال"
                    : levelId === "primary_3"
                    ? calculatedAverage >= 5
                      ? "ناجح ومؤهل للمستوى الرابع ابتدائي ✓"
                      : "دون عتبة الانتقال"
                    : levelId === "primary_4"
                    ? calculatedAverage >= 5
                      ? "ناجح ومؤهل للمستوى الخامس ابتدائي ✓"
                      : "دون عتبة الانتقال"
                    : levelId === "primary_5"
                    ? calculatedAverage >= 5
                      ? "ناجح ومؤهل للمستوى السادس ابتدائي ✓"
                      : "دون عتبة الانتقال"
                    : (levelId === "primary_6" ? calculatedAverage >= 5 : calculatedAverage >= 10)
                    ? "ناجح ومؤهل للأولى إعدادي ✓"
                    : "دون عتبة النجاح"}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8. Filter & Search Controls */}
      <div id="level-resources-section" className="space-y-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                id="search-level-resources-input"
                placeholder={`ابحث في وثائق وجذاذات وفروض وامتحانات ${levelData.title}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-10 pl-4 py-2 text-xs md:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-500 font-cairo"
              />
            </div>

            {/* Subject Selector & Add Topic Button */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold whitespace-nowrap">
                المادة:
              </span>
              <select
                id="select-subject-filter"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500 font-cairo"
              >
                <option value="all">جميع المواد الدراسية</option>
                {levelData.subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() =>
                  setEditingResource({
                    isOpen: true,
                    resource: null,
                  })
                }
                className="bg-purple-700 hover:bg-purple-800 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs whitespace-nowrap"
                title="إضافة موضوع أو وثيقة جديدة لهذا المستوى"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">إضافة وثيقة / رابط</span>
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
            {[
              { id: "all", label: "كافة الوثائق والمراجع" },
              { id: "exams", label: "الامتحانات والفروض" },
              { id: "lessons", label: "الجذاذات والدروس" },
              { id: "guidelines", label: "الأطر المرجعية والخرائط الذهنية" },
              { id: "planning", label: "التوازيع السنوية والمجالية" },
              { id: "textbooks", label: "دلائل الأستاذ والكراسات" },
            ].map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  id={`cat-filter-btn-${cat.id}`}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? "bg-purple-900 text-white shadow-xs"
                      : "bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8.4. Middle School Arabic Lessons Bank (دروس وجذاذات الإعدادي — التعليم العام ومدارس الريادة) */}
        {(activeCategory === "all" || activeCategory === "lessons") &&
          (levelId === "middle_1" || levelId === "middle_2" || levelId === "middle_3") && (
            <Suspense
              fallback={
                <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs font-bold text-slate-500">
                  جارٍ تحميل بنك دروس وجذاذات السلك الإعدادي…
                </div>
              }
            >
              <MiddleArabicLessonsSection
                levelId={levelId}
                levelTitle={levelData.title}
                selectedSubjectFilter={selectedSubject}
              />
            </Suspense>
          )}

        {/* 8.5. Internal Continuous Assessment Exams Bank (فروض المراقبة المستمرة — تحميل داخلي) */}
        {(activeCategory === "all" || activeCategory === "exams") &&
          internalExamsStats.modelsCount > 0 && (
            <LevelExamsBankSection
              levelId={levelId}
              levelTitle={levelData.title}
              selectedSubjectFilter={selectedSubject}
            />
          )}

        {/* 9. Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between group hover:border-purple-300"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-purple-50 text-purple-800 border border-purple-100">
                    {item.subject}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {item.format}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingResource({
                          isOpen: true,
                          resource: item,
                        })
                      }
                      className="p-1 rounded-md text-slate-400 hover:text-purple-700 hover:bg-purple-50 transition cursor-pointer"
                      title="تعديل هذا الموضوع وروابط التحميل"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Clickable title opening in dedicated reader window */}
                <h3
                  onClick={() => setActiveReaderResource(item)}
                  className="text-sm md:text-base font-black text-slate-900 group-hover:text-purple-700 transition leading-snug cursor-pointer hover:underline"
                  title="انقر لفتح الموضوع في نافذة مخصصة"
                >
                  {item.title}
                </h3>

                <p
                  onClick={() => setActiveReaderResource(item)}
                  className="text-xs text-slate-600 leading-relaxed line-clamp-3 cursor-pointer"
                >
                  {item.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="text-[10px] bg-slate-50 text-slate-500 border border-slate-100 px-2 py-0.5 rounded-md"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    تحديث: {item.updatedDate}
                  </span>
                  {item.downloads && item.downloads.length > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                      {item.downloads.length} روابط مرفقة
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveReaderResource(item)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-900 transition cursor-pointer"
                    title="فتح الموضوع في نافذة مخصصة مع خيارات التعديل"
                  >
                    <BookOpen className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCardDownloadClick(item)}
                    className="bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تحميل / طباعة A4</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredResources.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">
              لم يتم العثور على وثائق مطابقة لمعايير البحث
            </h4>
            <p className="text-xs text-slate-500">
              جرّب تغيير عبارة البحث أو اختيار مادة دراسية أخرى
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedSubject("all");
                setSelectedRegion("all");
                setActiveCategory("all");
              }}
              className="bg-purple-50 text-purple-700 font-bold text-xs px-4 py-2 rounded-xl hover:bg-purple-100 transition cursor-pointer"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        )}
      </div>

      {/* 10. Semantic Curriculum Index & FAQ Section for Search Engines (SEO) */}
      {levelData.seoFaqs && levelData.seoFaqs.length > 0 && (
        <section
          aria-labelledby="seo-faq-heading"
          className="bg-white border border-slate-200/90 rounded-2xl p-5 md:p-6 shadow-2xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 id="seo-faq-heading" className="text-base md:text-lg font-black text-slate-900">
                  الدليل المرجعي والأسئلة الشائعة حول {levelData.title} ({levelData.academicYear})
                </h2>
                <p className="text-xs text-slate-500">
                  معلومات مفصلة للأساتذة وأولياء الأمور حول المواد المقررة، الحروف، الفرنسية، الرياضيات وفروض المراقبة المستمرة
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg">
              {levelData.subjects.length} مواد دراسية
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {levelData.seoFaqs.map((faq, fIdx) => (
              <article
                key={fIdx}
                className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 space-y-1.5"
              >
                <h3 className="text-xs md:text-sm font-black text-slate-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed pr-6">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Reader Modal (Opens topic in a dedicated clean window/modal) */}
      {activeReaderResource && (
        <EducationalResourceReaderModal
          resource={activeReaderResource}
          levelId={levelId}
          isOpen={Boolean(activeReaderResource)}
          onClose={() => setActiveReaderResource(null)}
          onEdit={(res) => {
            setEditingResource({
              isOpen: true,
              resource: res,
            });
          }}
          onOpenPrintPreview={onOpenPrintPreview}
          canEdit={true}
        />
      )}

      {/* Editor Modal for Resources and Download Links */}
      {editingResource.isOpen && (
        <EducationalResourceEditorModal
          isOpen={editingResource.isOpen}
          onClose={() =>
            setEditingResource({
              isOpen: false,
              resource: null,
            })
          }
          onSave={handleSaveResource}
          initialResource={editingResource.resource}
          levelTitle={levelData.title}
          subjectsList={["عام", ...levelData.subjects]}
        />
      )}

      {/* Download Gateway Modal for direct card downloads */}
      {gatewayDownload.isOpen && (
        <DownloadGatewayModal
          isOpen={gatewayDownload.isOpen}
          onClose={() =>
            setGatewayDownload({
              isOpen: false,
              title: "",
              url: "",
              format: "pdf",
            })
          }
          fileTitle={gatewayDownload.title}
          downloadUrl={gatewayDownload.url}
          fileType={gatewayDownload.format}
          onDirectDownload={onOpenPrintPreview}
        />
      )}
    </div>
  );
};

