import React, { lazy, Suspense, useState, useEffect } from "react";
import { Header } from "./components/Header";
import { HomePage } from "./components/HomePage";
import { ContactModal, PROFPRESS_CONTACT_INFO } from "./components/ContactModal";
import {
  AboutModal,
  PrivacyModal,
  SubmitTopicModal,
} from "./components/FooterModals";
import { Footer } from "./components/Footer";
import { AdSenseZone } from "./components/AdSenseZone";
import { AdminLoginModal } from "./components/AdminLoginModal";
import { AdminControlPanel } from "./components/AdminControlPanel";
import {
  getStoredAdminSession,
  clearAdminSession,
  ADMIN_SESSION_EVENT,
} from "./utils/adminAuth";
import { INITIAL_TOPICS } from "./data/announcementsData";
import { TabKey, TeacherProfile, GradeLevelId, AdminSession, TopicItem, AdSenseSettings } from "./types";
import { DEFAULT_TEACHER_PROFILE } from "./data/defaultTemplates";
import { applyCustomScripts, getCustomCodeSettings, CUSTOM_CODE_EVENT } from "./utils/customScripts";
import {
  getDownloadGatewaySettings,
  DOWNLOAD_GATEWAY_EVENT,
} from "./utils/downloadGatewaySettings";
import { updateSeoForTab } from "./utils/seoManager";
import {
  Sparkles,
  School,
  CheckCircle2,
  Printer,
  Edit3,
  X,
  Save,
  HelpCircle,
  Eye,
  Download,
  PhoneCall,
  Mail,
  ExternalLink,
  Info,
  ShieldCheck,
  Send,
} from "lucide-react";

const CumulativePortfolio = lazy(() =>
  import("./components/CumulativePortfolio").then((module) => ({ default: module.CumulativePortfolio })),
);
const TimetableEditor = lazy(() =>
  import("./components/TimetableEditor").then((module) => ({ default: module.TimetableEditor })),
);
const TeacherCard = lazy(() =>
  import("./components/TeacherCard").then((module) => ({ default: module.TeacherCard })),
);
const ClassCharter = lazy(() =>
  import("./components/ClassCharter").then((module) => ({ default: module.ClassCharter })),
);
const CoverGenerator = lazy(() =>
  import("./components/CoverGenerator").then((module) => ({ default: module.CoverGenerator })),
);
const EvaluationGrid = lazy(() =>
  import("./components/EvaluationGrid").then((module) => ({ default: module.EvaluationGrid })),
);
const PositioningGridsEditor = lazy(() =>
  import("./components/PositioningGridsEditor").then((module) => ({ default: module.PositioningGridsEditor })),
);
const Level1TrackingGrid = lazy(() =>
  import("./components/Level1TrackingGrid").then((module) => ({ default: module.Level1TrackingGrid })),
);
const MathTrackingGridsHub = lazy(() =>
  import("./components/MathTrackingGridsHub").then((module) => ({ default: module.MathTrackingGridsHub })),
);
const HolidaysCalendar = lazy(() =>
  import("./components/HolidaysCalendar").then((module) => ({ default: module.HolidaysCalendar })),
);
const CertificatesGenerator = lazy(() =>
  import("./components/CertificatesGenerator").then((module) => ({ default: module.CertificatesGenerator })),
);
const AiPedagogyAssistant = lazy(() =>
  import("./components/AiPedagogyAssistant").then((module) => ({ default: module.AiPedagogyAssistant })),
);
const PrintPreviewModal = lazy(() =>
  import("./components/PrintPreviewModal").then((module) => ({ default: module.PrintPreviewModal })),
);
const WorkshopReport = lazy(() =>
  import("./components/WorkshopReport").then((module) => ({ default: module.WorkshopReport })),
);
const AnnouncementsPage = lazy(() =>
  import("./components/AnnouncementsPage").then((module) => ({ default: module.AnnouncementsPage })),
);
const TeachingCompetitionPage = lazy(() =>
  import("./components/TeachingCompetitionPage").then((module) => ({ default: module.TeachingCompetitionPage })),
);
const InspectionCompetitionPage = lazy(() =>
  import("./components/InspectionCompetitionPage").then((module) => ({ default: module.InspectionCompetitionPage })),
);
const OrientationPlanningPage = lazy(() =>
  import("./components/OrientationPlanningPage").then((module) => ({ default: module.OrientationPlanningPage })),
);
const ExplicitTeachingPage = lazy(() =>
  import("./components/ExplicitTeachingPage").then((module) => ({ default: module.ExplicitTeachingPage })),
);
const MovementsSchoolsPage = lazy(() =>
  import("./components/MovementsSchoolsPage").then((module) => ({ default: module.MovementsSchoolsPage })),
);
const PedagogicalDocsHub = lazy(() =>
  import("./components/PedagogicalDocsHub").then((module) => ({ default: module.PedagogicalDocsHub })),
);
const DailyDiaryLog = lazy(() =>
  import("./components/DailyDiaryLog").then((module) => ({ default: module.DailyDiaryLog })),
);
const MindMapsHub = lazy(() =>
  import("./components/MindMapsHub").then((module) => ({ default: module.MindMapsHub })),
);
const EduRaedaGeneratorPage = lazy(() =>
  import("./components/EduRaedaGeneratorPage").then((module) => ({ default: module.EduRaedaGeneratorPage })),
);
const ClassroomInteractiveScreen = lazy(() =>
  import("./components/ClassroomInteractiveScreen").then((module) => ({ default: module.ClassroomInteractiveScreen })),
);
const NumberLineTool = lazy(() =>
  import("./components/NumberLineTool").then((module) => ({ default: module.NumberLineTool })),
);
const AttendanceRegisterHub = lazy(() =>
  import("./components/AttendanceRegisterHub").then((module) => ({ default: module.AttendanceRegisterHub })),
);
const IntensiveSupportHub = lazy(() =>
  import("./components/IntensiveSupportHub").then((module) => ({ default: module.IntensiveSupportHub })),
);
const ContactPage = lazy(() =>
  import("./components/ContactPage").then((module) => ({ default: module.ContactPage })),
);
const EducationalBranchPage = lazy(() =>
  import("./components/EducationalBranchPage").then((module) => ({ default: module.EducationalBranchPage })),
);
const OrientationPage = lazy(() =>
  import("./components/OrientationPage").then((module) => ({ default: module.OrientationPage })),
);
const ProfessionalExamsPage = lazy(() =>
  import("./components/ProfessionalExamsPage").then((module) => ({ default: module.ProfessionalExamsPage })),
);
const PrimaireHubPage = lazy(() =>
  import("./components/PrimaireHubPage").then((module) => ({ default: module.PrimaireHubPage })),
);

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    try {
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        const tabParam = urlParams.get("tab") as TabKey;
        const validTabs: TabKey[] = [
          "home",
          "news",
          "articles",
          "competitions",
          "inspection_competition",
          "orientation_planning",
          "explicit_teaching",
          "movements_schools",
          "pedagogical_docs",
          "intensive_support",
          "daily_log",
          "workshop_report",
          "portfolio",
          "timetable",
          "card",
          "charter",
          "covers",
          "grids",
          "positioning_grids",
          "level1_tracking_grid",
          "math_tracking_grids",
          "number_line",
          "attendance_register",
          "intensive_support",
          "holidays",
          "certificates",
          "remarks",
          "mindmaps",
          "eduraeda_generator",
          "classroom_screen",
          "tarl_french_mindmap",
          "print_preview",
          "contact",
          "primaire",
          "primary_1",
          "primary_2",
          "primary_3",
          "primary_4",
          "primary_5",
          "primary_6",
          "middle_1",
          "middle_2",
          "middle_3",
          "high_common",
          "high_1bac",
          "high_2bac",
          "orientation",
          "professional_exams",
        ];
        if (tabParam && validTabs.includes(tabParam)) {
          return tabParam;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return "home";
  });
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const [hasOpenedPrintPreview, setHasOpenedPrintPreview] = useState(false);

  const openPrintPreview = () => {
    setHasOpenedPrintPreview(true);
    setIsPrintPreviewOpen(true);
  };
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isSubmitTopicModalOpen, setIsSubmitTopicModalOpen] = useState(false);
  const [profile, setProfile] = useState<TeacherProfile>(() => {
    try {
      const saved = localStorage.getItem("yalla_teacher_profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.academy === "الأكاديمية الجهوية للتربية والتكوين لجهة الرباط - سلا - القنيطرة") {
          parsed.academy = "لجهة الرباط - سلا - القنيطرة";
        }
        if (parsed.directorate === "المديرية الإقليمية بالصخيرات - تمارة") {
          parsed.directorate = "بالصخيرات - تمارة";
        }
        return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_TEACHER_PROFILE;
  });

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [tempProfile, setTempProfile] = useState<TeacherProfile>(profile);

  // Admin Session State (kolchitv@gmail.com)
  const [adminSession, setAdminSession] = useState<AdminSession | null>(getStoredAdminSession);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminControlPanelOpen, setIsAdminControlPanelOpen] = useState(false);
  const [gatewayAdSettings, setGatewayAdSettings] = useState<AdSenseSettings>(
    () => getDownloadGatewaySettings().adSettings
  );

  // Synchronize topics for AdminControlPanel with auto-merge for official circulars
  const [topics, setTopics] = useState<TopicItem[]>(() => {
    try {
      const saved = localStorage.getItem("yallataalim_announcements_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((t: TopicItem) => t.id));
          const newFromInitial = INITIAL_TOPICS.filter((t) => !existingIds.has(t.id));
          const updatedSaved = parsed.map((item: TopicItem) => {
            const fresh = INITIAL_TOPICS.find((t) => t.id === item.id);
            if (fresh && (!item.downloadUrl || item.downloadUrl === "#" || (fresh.downloads && fresh.downloads.length > 0 && (!item.downloads || item.downloads.length === 0)))) {
              return {
                ...item,
                downloadUrl: fresh.downloadUrl || item.downloadUrl,
                downloadLabel: fresh.downloadLabel || item.downloadLabel,
                downloads: fresh.downloads || item.downloads,
              };
            }
            return item;
          });
          return [...newFromInitial, ...updatedSaved];
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TOPICS;
  });

  const handleSaveTopics = (updated: TopicItem[]) => {
    setTopics(updated);
    try {
      localStorage.setItem("yallataalim_announcements_v1", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Sync profile changes to localStorage
  const handleUpdateProfile = (newProfile: TeacherProfile) => {
    setProfile(newProfile);
    try {
      localStorage.setItem("yalla_teacher_profile", JSON.stringify(newProfile));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveModalProfile = (e: React.FormEvent) => {
    e.preventDefault();
    handleUpdateProfile(tempProfile);
    setIsProfileModalOpen(false);
  };

  // Sync activeTab with URL query parameter (?tab=...) and dynamic SEO metadata
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (activeTab === "home") {
          url.searchParams.delete("tab");
        } else {
          url.searchParams.set("tab", activeTab);
        }
        window.history.replaceState({}, "", url.toString());
        updateSeoForTab(activeTab);
      }
    } catch (e) {
      console.error(e);
    }
  }, [activeTab]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const tabParam = (urlParams.get("tab") as TabKey) || "home";
        setActiveTab(tabParam);
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  useEffect(() => {
    const handleSessionChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      setAdminSession(customEvent.detail !== undefined ? customEvent.detail : getStoredAdminSession());
    };
    window.addEventListener(ADMIN_SESSION_EVENT, handleSessionChange);
    return () => window.removeEventListener(ADMIN_SESSION_EVENT, handleSessionChange);
  }, []);

  useEffect(() => {
    const handleGatewayUpdate = () => {
      setGatewayAdSettings(getDownloadGatewaySettings().adSettings);
    };
    window.addEventListener(DOWNLOAD_GATEWAY_EVENT, handleGatewayUpdate);
    return () => window.removeEventListener(DOWNLOAD_GATEWAY_EVENT, handleGatewayUpdate);
  }, []);

  // Initialize and listen to custom script injections (Header, Body, Footer)
  useEffect(() => {
    applyCustomScripts(getCustomCodeSettings());

    const handleCustomCodeUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail) {
        applyCustomScripts(customEvent.detail);
      } else {
        applyCustomScripts(getCustomCodeSettings());
      }
    };

    window.addEventListener(CUSTOM_CODE_EVENT, handleCustomCodeUpdate);
    return () => {
      window.removeEventListener(CUSTOM_CODE_EVENT, handleCustomCodeUpdate);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-cairo selection:bg-blue-200 selection:text-blue-900" dir="rtl">
      {/* Top Main Navigation */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPrintCurrent={() => window.print()}
        onOpenPrintPreview={openPrintPreview}
        onOpenContactModal={() => setIsContactModalOpen(true)}
        adminSession={adminSession}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onOpenAdminControlPanel={() => setIsAdminControlPanelOpen(true)}
        onLogoutAdmin={() => clearAdminSession()}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 md:p-6 space-y-6">
        {/* Banner with Pioneer School Badge and Quick Teacher Status (Hidden in Print) */}
        <div className="no-print bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-950 text-white rounded-2xl p-4 md:p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 border border-blue-900/60">
          <div className="flex items-center gap-3.5 text-right w-full md:w-auto">
            <div className="w-14 h-14 rounded-xl bg-white p-1 border border-blue-400/40 flex items-center justify-center shrink-0 shadow-sm">
              <img
                src="/morocco-ministry-logo.png"
                alt="شعار وزارة التربية الوطنية"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-base md:text-xl font-black font-cairo">
                بروف بريس Profpress
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
            <button
              onClick={() => {
                setTempProfile(profile);
                setIsProfileModalOpen(true);
              }}
              className="bg-blue-900 hover:bg-blue-800 text-white border border-blue-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
              <span>تعديل بياناتي</span>
            </button>
            <button
              id="banner-preview-pdf-btn"
              onClick={openPrintPreview}
              className="bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/50 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Eye className="w-3.5 h-3.5 text-amber-300" />
              <span>معاينة وتوليد PDF</span>
            </button>
            <button
              onClick={() => window.print()}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-4 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة ورقية A4</span>
            </button>
          </div>
        </div>

        {/* View Switcher based on activeTab */}
        <Suspense
          fallback={
            <div
              role="status"
              className="min-h-64 grid place-items-center text-slate-700"
            >
              جارٍ تحميل الصفحة…
            </div>
          }
        >
          {activeTab === "home" && (
            <HomePage
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
              onOpenPrintPreview={openPrintPreview}
              onOpenContactModal={() => setIsContactModalOpen(true)}
            />
          )}

          {activeTab === "news" && (
            <AnnouncementsPage onNavigateToTab={setActiveTab} defaultFilter="الكل" />
          )}

          {activeTab === "articles" && (
            <AnnouncementsPage onNavigateToTab={setActiveTab} defaultFilter="article" />
          )}

          {activeTab === "competitions" && (
            <TeachingCompetitionPage onNavigateToTab={setActiveTab} />
          )}

          {activeTab === "inspection_competition" && (
            <InspectionCompetitionPage onNavigateToTab={setActiveTab} />
          )}

          {activeTab === "orientation_planning" && (
            <OrientationPlanningPage onNavigateToTab={setActiveTab} />
          )}

          {activeTab === "explicit_teaching" && (
            <ExplicitTeachingPage onNavigateToTab={setActiveTab} />
          )}

          {activeTab === "movements_schools" && (
            <MovementsSchoolsPage
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "pedagogical_docs" && (
            <PedagogicalDocsHub
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
              onOpenPrintPreview={(docKey) => {
                if (docKey) setActiveTab(docKey);
                openPrintPreview();
              }}
            />
          )}

          {activeTab === "daily_log" && (
            <DailyDiaryLog teacherProfile={profile} />
          )}

          {activeTab === "workshop_report" && (
            <WorkshopReport teacherProfile={profile} />
          )}

          {activeTab === "portfolio" && (
            <CumulativePortfolio
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "timetable" && (
            <TimetableEditor teacherProfile={profile} />
          )}

          {activeTab === "card" && (
            <TeacherCard
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
            />
          )}

          {activeTab === "charter" && (
            <ClassCharter teacherProfile={profile} />
          )}

          {activeTab === "covers" && (
            <CoverGenerator teacherProfile={profile} />
          )}

          {activeTab === "grids" && (
            <EvaluationGrid
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "positioning_grids" && (
            <PositioningGridsEditor teacherProfile={profile} />
          )}

          {activeTab === "level1_tracking_grid" && (
            <Level1TrackingGrid
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "math_tracking_grids" && (
            <MathTrackingGridsHub
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "holidays" && (
            <HolidaysCalendar teacherProfile={profile} />
          )}

          {activeTab === "certificates" && (
            <CertificatesGenerator teacherProfile={profile} />
          )}

          {activeTab === "remarks" && (
            <AiPedagogyAssistant teacherProfile={profile} />
          )}

          {activeTab === "mindmaps" && (
            <MindMapsHub
              teacherProfile={profile}
              initialCategory="remediation_intensive"
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "eduraeda_generator" && (
            <EduRaedaGeneratorPage onNavigateToTab={setActiveTab} />
          )}

          {activeTab === "classroom_screen" && (
            <ClassroomInteractiveScreen
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "tarl_french_mindmap" && (
            <MindMapsHub
              teacherProfile={profile}
              initialCategory="tarl_french"
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "number_line" && (
            <NumberLineTool />
          )}

          {activeTab === "attendance_register" && (
            <AttendanceRegisterHub teacherProfile={profile} />
          )}

          {activeTab === "intensive_support" && (
            <IntensiveSupportHub
              teacherProfile={profile}
              onNavigateToTab={setActiveTab}
              onOpenPrintPreview={openPrintPreview}
            />
          )}

          {activeTab === "print_preview" && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center shadow-xs space-y-4">
              <div className="w-16 h-16 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                <Eye className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                أداة معاينة الطباعة وتوليد وثائق PDF عالية الدقة
              </h2>
              <p className="text-sm text-slate-600 max-w-xl mx-auto">
                يمكنك معاينة أي وثيقة تربوية بمقاس A4 الحقيقي، ضبط درجات الدقة (300 DPI)، واختيار وضع الألوان أو حفظ الحبر ثم تنزيل ملف PDF جاهز فوراً.
              </p>
              <button
                onClick={openPrintPreview}
                className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 shadow-md cursor-pointer transition"
              >
                <Eye className="w-4 h-4 text-amber-300" />
                <span>فتح شاشة المعاينة التفاعلية والتوليد الآن</span>
              </button>
            </div>
          )}

          {activeTab === "contact" && (
            <ContactPage onNavigateToTab={setActiveTab} />
          )}

          {/* Primary Hub dedicated page (فضاء التعليم الابتدائي الشامل) */}
          {activeTab === "primaire" && (
            <PrimaireHubPage
              onNavigateToTab={setActiveTab}
              onOpenPrintPreview={openPrintPreview}
            />
          )}

          {/* Educational Levels dedicated pages (التعليم الابتدائي، الإعدادي، الثانوي) */}
          {(activeTab === "primary_1" ||
            activeTab === "primary_2" ||
            activeTab === "primary_3" ||
            activeTab === "primary_4" ||
            activeTab === "primary_5" ||
            activeTab === "primary_6" ||
            activeTab === "middle_1" ||
            activeTab === "middle_2" ||
            activeTab === "middle_3" ||
            activeTab === "high_common" ||
            activeTab === "high_1bac" ||
            activeTab === "high_2bac") && (
            <EducationalBranchPage
              levelId={activeTab as GradeLevelId}
              onNavigateToTab={setActiveTab}
              onOpenPrintPreview={openPrintPreview}
              adminSession={adminSession}
            />
          )}

          {/* Orientation & Guidance dedicated page (توجيه) */}
          {activeTab === "orientation" && (
            <OrientationPage onNavigateToTab={setActiveTab} />
          )}

          {/* Professional Exams dedicated page (امتحانات مهنية) */}
          {activeTab === "professional_exams" && (
            <ProfessionalExamsPage
              onNavigateToTab={setActiveTab}
              adminSession={adminSession}
            />
          )}
        </Suspense>
      </main>

      {/* Profile Edit Modal (no-print) */}
      {isProfileModalOpen && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <School className="w-5 h-5 text-blue-700" />
                <h3 className="text-base font-bold text-slate-900">
                  تعديل بيانات الأستاذ(ة) المعتمدة في كافة الوثائق
                </h3>
              </div>
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModalProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">الاسم الكامل بالعربية:</label>
                  <input
                    type="text"
                    value={tempProfile.fullNameAr}
                    onChange={(e) => setTempProfile({ ...tempProfile, fullNameAr: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nom Complet (en français):</label>
                  <input
                    type="text"
                    value={tempProfile.fullNameFr}
                    onChange={(e) => setTempProfile({ ...tempProfile, fullNameFr: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">المؤسسة التعليمية:</label>
                  <input
                    type="text"
                    value={tempProfile.institution}
                    onChange={(e) => setTempProfile({ ...tempProfile, institution: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">المستوى والصف المسند:</label>
                  <input
                    type="text"
                    value={tempProfile.assignedLevel}
                    onChange={(e) => setTempProfile({ ...tempProfile, assignedLevel: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">الأكاديمية الجهوية (AREF):</label>
                  <input
                    type="text"
                    value={tempProfile.academy}
                    onChange={(e) => setTempProfile({ ...tempProfile, academy: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">المديرية الإقليمية:</label>
                  <input
                    type="text"
                    value={tempProfile.directorate}
                    onChange={(e) => setTempProfile({ ...tempProfile, directorate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">رقم التأجير (SOM):</label>
                  <input
                    type="text"
                    value={tempProfile.somNumber}
                    onChange={(e) => setTempProfile({ ...tempProfile, somNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">الموسم الدراسي:</label>
                  <input
                    type="text"
                    value={tempProfile.schoolYear}
                    onChange={(e) => setTempProfile({ ...tempProfile, schoolYear: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>تحديث كافة الوثائق</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* High-Resolution A4 Print Preview & PDF Generator Modal */}
      {hasOpenedPrintPreview && (
        <Suspense
          fallback={
            <p role="status" className="fixed bottom-20 left-5 z-50 rounded-lg bg-white px-4 py-2 text-sm text-slate-800 shadow-lg">
              جارٍ تحميل معاينة الطباعة…
            </p>
          }
        >
          <PrintPreviewModal
            isOpen={isPrintPreviewOpen}
            onClose={() => setIsPrintPreviewOpen(false)}
            teacherProfile={profile}
            initialDocument={activeTab === "print_preview" ? "timetable" : activeTab}
          />
        </Suspense>
      )}

      {/* Official Contact Modal (Profpress.net) */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        onNavigateToContactPage={() => setActiveTab("contact")}
      />

      {/* About Us Modal (Profpress.net) */}
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
        onOpenContact={() => setIsContactModalOpen(true)}
      />

      {/* Privacy Policy Modal (Profpress.net) */}
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />

      {/* Submit Topic Modal (Profpress.net) */}
      <SubmitTopicModal
        isOpen={isSubmitTopicModalOpen}
        onClose={() => setIsSubmitTopicModalOpen(false)}
      />

      {/* Admin Login Modal (Accessible from top bar) */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={(session) => {
          setAdminSession(session);
          setIsAdminLoginOpen(false);
        }}
      />

      {/* Admin Control Panel (Site monitoring, analytics, SEO, and topics) */}
      {adminSession && (
        <AdminControlPanel
          isOpen={isAdminControlPanelOpen}
          onClose={() => setIsAdminControlPanelOpen(false)}
          topics={topics}
          adminSession={adminSession}
          onEditTopic={() => {
            setIsAdminControlPanelOpen(false);
            setActiveTab("news");
          }}
          onAddNewTopic={() => {
            setIsAdminControlPanelOpen(false);
            setActiveTab("news");
          }}
          onDeleteTopic={(id) => {
            handleSaveTopics(topics.filter((t) => t.id !== id));
          }}
          onToggleUrgent={(id) => {
            handleSaveTopics(
              topics.map((t) => (t.id === id ? { ...t, isUrgent: !t.isUrgent } : t))
            );
          }}
          onSaveTopics={handleSaveTopics}
          onLogout={() => {
            clearAdminSession();
            setIsAdminControlPanelOpen(false);
          }}
        />
      )}

      {/* Floating Quick Contact Widget (Hidden in Print) */}
      <div className="no-print fixed bottom-5 left-5 z-40 flex items-center gap-2">
        <button
          id="floating-contact-btn"
          onClick={() => setIsContactModalOpen(true)}
          className="group bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xl hover:shadow-2xl rounded-full px-4 py-3 flex items-center gap-2.5 transition-all duration-200 cursor-pointer border-2 border-white/90 hover:scale-105"
          title="اتصل بنا من أجل ملاحظات أو أسئلة"
        >
          <div className="relative">
            <PhoneCall className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border border-emerald-900" />
          </div>
          <div className="text-right leading-tight hidden sm:block">
            <span className="text-xs font-black block">اتصل بنا</span>
            <span className="text-[10px] text-emerald-100 font-medium block">ملاحظات وأسئلة</span>
          </div>
        </button>
      </div>

      {/* Global Bottom Google AdSense Unit (respon bottom education - Hidden in Print) */}
      <div className="no-print max-w-7xl w-full mx-auto px-3 md:px-6 pb-4">
        <AdSenseZone
          zone="bottom"
          adSettings={gatewayAdSettings}
          slot="2562689217"
          adFormat="auto"
          client="ca-pub-2606934361036411"
        />
      </div>

      {/* Footer (Hidden in Print) */}
      <Footer
        onNavigateToTab={setActiveTab}
        onOpenAboutModal={() => setIsAboutModalOpen(true)}
        onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
        onOpenContactModal={() => setIsContactModalOpen(true)}
        onOpenSubmitTopicModal={() => setIsSubmitTopicModalOpen(true)}
        onOpenPrintPreview={openPrintPreview}
      />
    </div>
  );
}
