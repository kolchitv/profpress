import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Monitor,
  Play,
  Users,
  Plus,
  Trash2,
  Trophy,
  Crown,
  Dices,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  Timer,
  Pause,
  Upload,
  Download,
  Link2,
  BookOpen,
  FileUp,
  Presentation,
  CheckCircle2,
  X,
  ChevronRight,
  ChevronLeft,
  Sliders,
  Sparkles,
  ExternalLink,
  RefreshCw,
  PanelRightClose,
  PanelRightOpen,
  Hand,
  ArrowRight,
  Check,
  AlertCircle,
  ClipboardPaste,
  Layers,
  ZoomIn,
  ZoomOut,
  Edit3,
} from "lucide-react";
import { TabKey, TeacherProfile } from "../types";
import {
  REMEDIATION_LEVELS,
  REMEDIATION_SUBJECTS,
  generateRemediationSessions,
  RemediationSessionItem,
} from "../data/remediationMindMapsData";

interface ClassroomInteractiveScreenProps {
  teacherProfile?: TeacherProfile;
  onNavigateToTab?: (tab: TabKey) => void;
}

interface StudentItem {
  id: string;
  name: string;
  score: number;
}

interface ClassroomGroup {
  id: string;
  name: string;
  level: string;
  students: StudentItem[];
}

type LessonSourceType = "library" | "url" | "local" | "board";

interface SavedUrlLesson {
  id: string;
  title: string;
  rawUrl: string;
  createdAt: string;
}

interface SoundSettings {
  muted: boolean;
  volume: number; // 0.1 to 1
  pointUp: boolean;
  pointDown: boolean;
  lotteryTick: boolean;
  fanfare: boolean;
  applause: boolean;
  timerBell: boolean;
}

interface BoardConfig {
  title: string;
  subject: string;
  objectives: string[];
  completedObjectives: number[];
  notes: string;
  theme: "chalkboard" | "whiteboard" | "midnight";
}

interface PersistedState {
  classes: ClassroomGroup[];
  activeClassId: string;
  savedLessons: SavedUrlLesson[];
  soundSettings: SoundSettings;
  boardConfig: BoardConfig;
  leaderboardFontSize: number;
}

const STORAGE_KEY = "profpress_classroom_screen_v1";

const DEFAULT_CLASSES: ClassroomGroup[] = [
  {
    id: "cls_6a",
    name: "المستوى السادس - الفوج أ",
    level: "6AEP",
    students: [
      { id: "st_1", name: "آدم بنعلي", score: 4 },
      { id: "st_2", name: "سلمى الإدريسي", score: 5 },
      { id: "st_3", name: "يوسف المرابط", score: 3 },
      { id: "st_4", name: "مريم التازي", score: 4 },
      { id: "st_5", name: "أمين العلمي", score: 2 },
      { id: "st_6", name: "هبة المنصوري", score: 3 },
      { id: "st_7", name: "إلياس بوزيان", score: 2 },
      { id: "st_8", name: "دعاء الشرايبي", score: 4 },
      { id: "st_9", name: "ريان الحسني", score: 1 },
      { id: "st_10", name: "نور الهدى الزياني", score: 3 },
    ],
  },
  {
    id: "cls_5b",
    name: "المستوى الخامس - الفوج ب",
    level: "5AEP",
    students: [
      { id: "st_11", name: "عمر البقالي", score: 3 },
      { id: "st_12", name: "إيناس الفاسي", score: 4 },
      { id: "st_13", name: "زياد الراجي", score: 2 },
      { id: "st_14", name: "ملاك السقاط", score: 5 },
      { id: "st_15", name: "طه الوهابي", score: 2 },
      { id: "st_16", name: "آية الناصري", score: 3 },
    ],
  },
];

const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  muted: false,
  volume: 0.75,
  pointUp: true,
  pointDown: true,
  lotteryTick: true,
  fanfare: true,
  applause: true,
  timerBell: true,
};

const DEFAULT_BOARD_CONFIG: BoardConfig = {
  title: "درس التعليم الصريح — أنشطة التثبيت والتطبيق",
  subject: "الرياضيات / اللغة العربية",
  objectives: [
    "استحضار المكتسبات القبلية عبر نشاط افتتاحي سريع على الألواح",
    "فهم القاعدة وتطبيقها خطوة بخطوة (النمذجة والممارسة الموجهة)",
    "إنجاز التمارين التطبيقية فردياً وتقويم الفهم الجماعي",
  ],
  completedObjectives: [],
  notes: "ارفعوا الألواح عند سماع الإشارة: 3... 2... 1!",
  theme: "chalkboard",
};

// --- Web Audio API Synthesizer (No external MP3 files needed) ---
class ClassroomSoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playPointUp(volume = 0.75) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.001, now + idx * 0.065);
      gain.gain.linearRampToValueAtTime(volume * 0.28, now + idx * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.26);
    });
  }

  public playPointDown(volume = 0.75) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.22);
    gain.gain.setValueAtTime(volume * 0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playTick(volume = 0.75, pitchMultiplier = 1) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(680 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
    gain.gain.setValueAtTime(volume * 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playFanfare(volume = 0.75) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sequence = [
      { freq: 523.25, time: 0, dur: 0.14 },
      { freq: 659.25, time: 0.12, dur: 0.14 },
      { freq: 783.99, time: 0.24, dur: 0.16 },
      { freq: 1046.5, time: 0.38, dur: 0.55 },
    ];
    sequence.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + time);
      gain.gain.setValueAtTime(0.001, now + time);
      gain.gain.linearRampToValueAtTime(volume * 0.3, now + time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + time);
      osc.stop(now + time + dur + 0.03);
    });
  }

  public playApplause(volume = 0.75) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clapCount = 14;
    for (let i = 0; i < clapCount; i++) {
      const start = now + i * 0.085 + (Math.random() * 0.035);
      const bufferSize = Math.floor(ctx.sampleRate * 0.07);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1100 + Math.random() * 700, start);
      filter.Q.setValueAtTime(1.4, start);

      const gain = ctx.createGain();
      const envFade = i > clapCount - 4 ? (clapCount - i) / 4 : 1;
      gain.gain.setValueAtTime(volume * 0.34 * envFade, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.07);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(start);
    }
  }

  public playTimerBell(volume = 0.75) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.32, 0.64].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now + offset);
      gain.gain.setValueAtTime(volume * 0.32, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.3);
    });
  }
}

const soundEngine = new ClassroomSoundEngine();

// --- Smart URL Converter for Classroom Presentations ---
interface ConvertedEmbed {
  embedUrl: string;
  providerLabel: string;
  externalUrl: string;
  isValid: boolean;
}

function convertPresentationUrl(rawInput: string): ConvertedEmbed {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { embedUrl: "", providerLabel: "", externalUrl: "", isValid: false };
  }

  let normalized = trimmed;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  try {
    const url = new URL(normalized);
    const href = url.href;

    // 1. Google Slides
    if (href.includes("docs.google.com/presentation/d/")) {
      const match = href.match(/\/presentation\/d\/([a-zA-Z0-9_-]+)/);
      if (match?.[1]) {
        return {
          embedUrl: `https://docs.google.com/presentation/d/${match[1]}/embed?start=false&loop=false&delayms=5000`,
          providerLabel: "Google Slides · عرض شرائح تفاعلي",
          externalUrl: href,
          isValid: true,
        };
      }
    }

    // 2. Google Drive File
    if (href.includes("drive.google.com/file/d/")) {
      const match = href.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (match?.[1]) {
        return {
          embedUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
          providerLabel: "Google Drive · معاينة ملف مباشرة",
          externalUrl: href,
          isValid: true,
        };
      }
    }

    // 3. Google Drive Folder
    if (href.includes("drive.google.com/drive/folders/")) {
      const match = href.match(/\/folders\/([a-zA-Z0-9_-]+)/);
      if (match?.[1]) {
        return {
          embedUrl: `https://drive.google.com/embeddedfolderview?id=${match[1]}#grid`,
          providerLabel: "Google Drive · مجلد دروس",
          externalUrl: href,
          isValid: true,
        };
      }
    }

    // 4. Google Docs / Sheets
    if (href.includes("docs.google.com/document/d/")) {
      const match = href.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
      if (match?.[1]) {
        return {
          embedUrl: `https://docs.google.com/document/d/${match[1]}/preview`,
          providerLabel: "Google Docs · وثيقة درس",
          externalUrl: href,
          isValid: true,
        };
      }
    }

    // 5. YouTube
    if (href.includes("youtube.com/watch") || href.includes("youtu.be/")) {
      let videoId = "";
      if (href.includes("youtu.be/")) {
        videoId = url.pathname.replace("/", "").split("/")[0];
      } else {
        videoId = url.searchParams.get("v") || "";
      }
      if (videoId) {
        return {
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0`,
          providerLabel: "YouTube · فيديو تعليمي",
          externalUrl: href,
          isValid: true,
        };
      }
    }

    // 6. Direct Office files (.pptx, .ppt, .docx, .xlsx)
    if (/\.(pptx?|docx?|xlsx?)(\?|$)/i.test(url.pathname)) {
      return {
        embedUrl: `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(href)}`,
        providerLabel: "PowerPoint / Office · عرض الشرائح",
        externalUrl: href,
        isValid: true,
      };
    }

    // 7. Already an Office Viewer link
    if (href.includes("view.officeapps.live.com")) {
      return {
        embedUrl: href,
        providerLabel: "PowerPoint Viewer · عرض جاهز",
        externalUrl: href,
        isValid: true,
      };
    }

    // 8. Direct PDF
    if (/\.pdf(\?|$)/i.test(url.pathname)) {
      return {
        embedUrl: href,
        providerLabel: "ملف PDF مباشر",
        externalUrl: href,
        isValid: true,
      };
    }

    // 9. Generic web page / interactive app (Canva, Genially, Wordwall, etc.)
    return {
      embedUrl: href,
      providerLabel: "صفحة عرض تفاعلية",
      externalUrl: href,
      isValid: true,
    };
  } catch {
    return { embedUrl: "", providerLabel: "", externalUrl: "", isValid: false };
  }
}

function loadInitialState(): PersistedState {
  try {
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (Array.isArray(parsed.classes) && parsed.classes.length > 0) {
          return {
            classes: parsed.classes,
            activeClassId:
              parsed.activeClassId && parsed.classes.some((c) => c.id === parsed.activeClassId)
                ? parsed.activeClassId
                : parsed.classes[0].id,
            savedLessons: Array.isArray(parsed.savedLessons) ? parsed.savedLessons : [],
            soundSettings: { ...DEFAULT_SOUND_SETTINGS, ...(parsed.soundSettings || {}) },
            boardConfig: { ...DEFAULT_BOARD_CONFIG, ...(parsed.boardConfig || {}) },
            leaderboardFontSize:
              typeof parsed.leaderboardFontSize === "number" ? parsed.leaderboardFontSize : 16,
          };
        }
      }
    }
  } catch {
    // Fallback to defaults
  }
  return {
    classes: DEFAULT_CLASSES,
    activeClassId: DEFAULT_CLASSES[0].id,
    savedLessons: [],
    soundSettings: DEFAULT_SOUND_SETTINGS,
    boardConfig: DEFAULT_BOARD_CONFIG,
    leaderboardFontSize: 16,
  };
}

export const ClassroomInteractiveScreen: React.FC<ClassroomInteractiveScreenProps> = ({
  teacherProfile,
  onNavigateToTab,
}) => {
  const initialState = useMemo(() => loadInitialState(), []);

  // Core persisted data
  const [classes, setClasses] = useState<ClassroomGroup[]>(initialState.classes);
  const [activeClassId, setActiveClassId] = useState<string>(initialState.activeClassId);
  const [savedLessons, setSavedLessons] = useState<SavedUrlLesson[]>(initialState.savedLessons);
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(initialState.soundSettings);
  const [boardConfig, setBoardConfig] = useState<BoardConfig>(initialState.boardConfig);
  const [leaderboardFontSize, setLeaderboardFontSize] = useState<number>(
    initialState.leaderboardFontSize
  );

  // Mode: Setup Studio vs Full-Screen Enthusiastic Display
  const [isDisplayMode, setIsDisplayMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const displayRootRef = useRef<HTMLDivElement>(null);

  // Lesson source selection
  const [lessonSourceType, setLessonSourceType] = useState<LessonSourceType>("library");
  const [libraryLevel, setLibraryLevel] = useState<number>(6);
  const [librarySubject, setLibrarySubject] = useState<"MATH" | "AR" | "FR">("MATH");
  const [librarySessionNum, setLibrarySessionNum] = useState<number>(1);
  const [libraryViewMode, setLibraryViewMode] = useState<"pptx" | "stages">("pptx");
  const [iframeReloadKey, setIframeReloadKey] = useState(0);

  // Custom URL source
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [customLessonTitle, setCustomLessonTitle] = useState("");
  const [activeUrlLesson, setActiveUrlLesson] = useState<{ title: string; rawUrl: string } | null>(
    null
  );

  // Local file source (PDF / Image)
  const [localFile, setLocalFile] = useState<{
    name: string;
    url: string;
    kind: "pdf" | "image";
  } | null>(null);

  // Class & student setup UI states
  const [showNewClassForm, setShowNewClassForm] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newClassLevel, setNewClassLevel] = useState("6AEP");
  const [confirmDeleteClassId, setConfirmDeleteClassId] = useState<string | null>(null);
  const [bulkStudentsText, setBulkStudentsText] = useState("");
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [singleStudentName, setSingleStudentName] = useState("");
  const [quickAddStudentName, setQuickAddStudentName] = useState("");
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Display mode interactive features
  const [scoreFlash, setScoreFlash] = useState<{ id: string; dir: "up" | "down" } | null>(null);
  const [confirmResetScores, setConfirmResetScores] = useState(false);
  const [showLessonSwitcher, setShowLessonSwitcher] = useState(false);
  const [showSoundModal, setShowSoundModal] = useState(false);

  // Random Student Picker (القرعة العشوائية)
  const [showLotteryModal, setShowLotteryModal] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lotteryCurrentStudent, setLotteryCurrentStudent] = useState<StudentItem | null>(null);
  const [lotteryWinner, setLotteryWinner] = useState<StudentItem | null>(null);
  const [excludePicked, setExcludePicked] = useState(true);
  const [pickedStudentIds, setPickedStudentIds] = useState<string[]>([]);
  const spinTimeoutRef = useRef<number | null>(null);

  // Crown Best Student (تتويج أحسن تلميذ)
  const [showPodiumModal, setShowPodiumModal] = useState(false);

  // Countdown Timer (مؤقت الحصة)
  const [timerSeconds, setTimerSeconds] = useState(180); // 3 min default
  const [timerInitialSeconds, setTimerInitialSeconds] = useState(180);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showTimerMenu, setShowTimerMenu] = useState(false);

  // Backup file input ref
  const backupFileInputRef = useRef<HTMLInputElement>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        classes,
        activeClassId,
        savedLessons,
        soundSettings,
        boardConfig,
        leaderboardFontSize,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [classes, activeClassId, savedLessons, soundSettings, boardConfig, leaderboardFontSize]);

  // Cleanup local object URL on change/unmount
  useEffect(() => {
    return () => {
      if (localFile?.url) {
        URL.revokeObjectURL(localFile.url);
      }
    };
  }, [localFile]);

  // Cleanup lottery spin timeout
  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current !== null) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  // Fullscreen event sync
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Auto-hide status banner
  useEffect(() => {
    if (!statusBanner) return;
    const t = window.setTimeout(() => setStatusBanner(null), 4000);
    return () => window.clearTimeout(t);
  }, [statusBanner]);

  // Countdown timer tick
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          if (!soundSettings.muted && soundSettings.timerBell) {
            soundEngine.playTimerBell(soundSettings.volume);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning, soundSettings.muted, soundSettings.timerBell, soundSettings.volume]);

  // Active class & sorted students
  const activeClass = useMemo(
    () => classes.find((c) => c.id === activeClassId) || classes[0],
    [classes, activeClassId]
  );

  const sortedStudents = useMemo(() => {
    if (!activeClass) return [];
    return [...activeClass.students].sort((a, b) => b.score - a.score);
  }, [activeClass]);

  // Library sessions for current level & subject
  const librarySessions = useMemo<RemediationSessionItem[]>(
    () => generateRemediationSessions(libraryLevel, librarySubject, 1),
    [libraryLevel, librarySubject]
  );

  const selectedLibrarySession = useMemo(
    () =>
      librarySessions.find((s) => s.sessionNumber === librarySessionNum) || librarySessions[0],
    [librarySessions, librarySessionNum]
  );

  const convertedCustomUrl = useMemo(
    () => convertPresentationUrl(activeUrlLesson?.rawUrl || customUrlInput),
    [activeUrlLesson, customUrlInput]
  );

  // Sound helper wrappers
  const triggerSound = useCallback(
    (kind: "pointUp" | "pointDown" | "lotteryTick" | "fanfare" | "applause" | "timerBell", pitch = 1) => {
      if (soundSettings.muted || !soundSettings[kind]) return;
      switch (kind) {
        case "pointUp":
          soundEngine.playPointUp(soundSettings.volume);
          break;
        case "pointDown":
          soundEngine.playPointDown(soundSettings.volume);
          break;
        case "lotteryTick":
          soundEngine.playTick(soundSettings.volume, pitch);
          break;
        case "fanfare":
          soundEngine.playFanfare(soundSettings.volume);
          break;
        case "applause":
          soundEngine.playApplause(soundSettings.volume);
          break;
        case "timerBell":
          soundEngine.playTimerBell(soundSettings.volume);
          break;
      }
    },
    [soundSettings]
  );

  // --- Class & Student Mutations ---
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newClassName.trim();
    if (!trimmed) return;
    const newId = `cls_${Date.now()}`;
    const newGroup: ClassroomGroup = {
      id: newId,
      name: trimmed,
      level: newClassLevel,
      students: [],
    };
    setClasses((prev) => [...prev, newGroup]);
    setActiveClassId(newId);
    setNewClassName("");
    setShowNewClassForm(false);
    setStatusBanner({ type: "success", text: `تمت إضافة القسم «${trimmed}» بنجاح.` });
  };

  const handleDeleteClass = (classId: string) => {
    if (classes.length <= 1) {
      setStatusBanner({ type: "error", text: "يجب الاحتفاظ بقسم واحد على الأقل." });
      return;
    }
    const remaining = classes.filter((c) => c.id !== classId);
    setClasses(remaining);
    if (activeClassId === classId) {
      setActiveClassId(remaining[0].id);
    }
    setConfirmDeleteClassId(null);
    setStatusBanner({ type: "success", text: "تم حذف القسم بنجاح." });
  };

  const handleAddSingleStudent = (nameValue: string, resetFn: () => void) => {
    const trimmed = nameValue.trim();
    if (!trimmed || !activeClass) return;
    const newStudent: StudentItem = {
      id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      score: 0,
    };
    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === activeClass.id ? { ...cls, students: [...cls.students, newStudent] } : cls
      )
    );
    resetFn();
  };

  const handleBulkAddStudents = (replaceExisting: boolean) => {
    if (!activeClass) return;
    const lines = bulkStudentsText
      .split(/\r?\n/)
      .map((line) => line.replace(/^\d+[\s.\-–)]+/, "").trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) {
      setStatusBanner({ type: "error", text: "المرجو لصق اسم تلميذ واحد على الأقل في كل سطر." });
      return;
    }

    const added: StudentItem[] = lines.map((name, idx) => ({
      id: `st_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      name,
      score: 0,
    }));

    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === activeClass.id
          ? { ...cls, students: replaceExisting ? added : [...cls.students, ...added] }
          : cls
      )
    );
    setBulkStudentsText("");
    setShowBulkPaste(false);
    setPickedStudentIds([]);
    setStatusBanner({
      type: "success",
      text: replaceExisting
        ? `تم تحديث اللائحة بـ ${added.length} تلميذاً.`
        : `تمت إضافة ${added.length} تلميذاً إلى ${activeClass.name}.`,
    });
  };

  const handleRemoveStudent = (studentId: string) => {
    if (!activeClass) return;
    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === activeClass.id
          ? { ...cls, students: cls.students.filter((s) => s.id !== studentId) }
          : cls
      )
    );
  };

  const handleUpdateScore = (studentId: string, delta: number) => {
    if (!activeClass) return;
    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === activeClass.id
          ? {
              ...cls,
              students: cls.students.map((s) =>
                s.id === studentId ? { ...s, score: Math.max(0, s.score + delta) } : s
              ),
            }
          : cls
      )
    );
    setScoreFlash({ id: studentId, dir: delta > 0 ? "up" : "down" });
    window.setTimeout(() => setScoreFlash(null), 550);
    if (delta > 0) {
      triggerSound("pointUp");
    } else {
      triggerSound("pointDown");
    }
  };

  const handleResetClassScores = () => {
    if (!activeClass) return;
    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === activeClass.id
          ? { ...cls, students: cls.students.map((s) => ({ ...s, score: 0 })) }
          : cls
      )
    );
    setConfirmResetScores(false);
  };

  // --- Backup Export / Import ---
  const handleExportBackup = () => {
    const payload: PersistedState = {
      classes,
      activeClassId,
      savedLessons,
      soundSettings,
      boardConfig,
      leaderboardFontSize,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `profpress-classroom-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusBanner({ type: "success", text: "تم تصدير النسخة الاحتياطية للأقسام والدروس بنجاح." });
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<PersistedState>;
        if (!Array.isArray(parsed.classes) || parsed.classes.length === 0) {
          throw new Error("Invalid format");
        }
        setClasses(parsed.classes);
        setActiveClassId(
          parsed.activeClassId && parsed.classes.some((c) => c.id === parsed.activeClassId)
            ? parsed.activeClassId
            : parsed.classes[0].id
        );
        if (Array.isArray(parsed.savedLessons)) setSavedLessons(parsed.savedLessons);
        if (parsed.soundSettings) {
          setSoundSettings({ ...DEFAULT_SOUND_SETTINGS, ...parsed.soundSettings });
        }
        if (parsed.boardConfig) {
          setBoardConfig({ ...DEFAULT_BOARD_CONFIG, ...parsed.boardConfig });
        }
        setStatusBanner({
          type: "success",
          text: `تمت استعادة ${parsed.classes.length} أقسام وبياناتها بنجاح.`,
        });
      } catch {
        setStatusBanner({
          type: "error",
          text: "تعذرت قراءة ملف النسخة الاحتياطية. تأكد من اختيار ملف JSON صحيح.",
        });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // --- Custom URL Lesson Save ---
  const handleSaveCustomLesson = () => {
    const converted = convertPresentationUrl(customUrlInput);
    if (!converted.isValid) {
      setStatusBanner({ type: "error", text: "المرجو إدخال رابط صحيح لملف العرض أو الدرس." });
      return;
    }
    const title = customLessonTitle.trim() || converted.providerLabel || "درس مخصص";
    const newItem: SavedUrlLesson = {
      id: `lsn_${Date.now()}`,
      title,
      rawUrl: customUrlInput.trim(),
      createdAt: new Date().toLocaleDateString("ar-MA"),
    };
    setSavedLessons((prev) => [newItem, ...prev]);
    setActiveUrlLesson({ title, rawUrl: customUrlInput.trim() });
    setCustomLessonTitle("");
    setStatusBanner({ type: "success", text: `تم حفظ الدرس «${title}» في مكتبتك الخاصة.` });
  };

  // --- Local File Handler ---
  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localFile?.url) {
      URL.revokeObjectURL(localFile.url);
    }
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isImage = file.type.startsWith("image/");
    if (!isPdf && !isImage) {
      setStatusBanner({
        type: "error",
        text: "يدعم العرض المحلي ملفات PDF والصور (PNG/JPG/WEBP). لعروض PowerPoint استخدم رابطاً أو مكتبة بروف بريس.",
      });
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setLocalFile({ name: file.name, url: objectUrl, kind: isPdf ? "pdf" : "image" });
    setLessonSourceType("local");
    setStatusBanner({ type: "success", text: `تم تجهيز الملف المحلي «${file.name}» للعرض.` });
  };

  // --- Fullscreen Toggle ---
  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        const target = displayRootRef.current || document.documentElement;
        await target.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in some iframes — fixed inset-0 still covers full viewport
    }
  };

  const handleExitDisplayMode = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore
      }
    }
    setIsDisplayMode(false);
    setShowLotteryModal(false);
    setShowPodiumModal(false);
    setShowSoundModal(false);
  };

  // --- Random Student Picker Logic (القرعة العشوائية) ---
  const eligibleLotteryStudents = useMemo(() => {
    if (!activeClass) return [];
    if (!excludePicked) return activeClass.students;
    return activeClass.students.filter((s) => !pickedStudentIds.includes(s.id));
  }, [activeClass, excludePicked, pickedStudentIds]);

  const startLotterySpin = () => {
    if (!activeClass || activeClass.students.length === 0 || isSpinning) return;
    let pool = eligibleLotteryStudents;
    if (pool.length === 0) {
      setPickedStudentIds([]);
      pool = activeClass.students;
    }

    setIsSpinning(true);
    setLotteryWinner(null);

    const totalSteps = 22;
    let step = 0;

    const runStep = () => {
      const randomCandidate = pool[Math.floor(Math.random() * pool.length)];
      setLotteryCurrentStudent(randomCandidate);
      const progress = step / totalSteps;
      triggerSound("lotteryTick", 0.9 + progress * 0.45);
      step += 1;

      if (step < totalSteps) {
        const delay = 55 + Math.floor(Math.pow(progress, 2.2) * 240);
        spinTimeoutRef.current = window.setTimeout(runStep, delay);
      } else {
        const finalWinner = pool[Math.floor(Math.random() * pool.length)];
        setLotteryCurrentStudent(finalWinner);
        setLotteryWinner(finalWinner);
        setIsSpinning(false);
        if (excludePicked) {
          setPickedStudentIds((prev) =>
            prev.includes(finalWinner.id) ? prev : [...prev, finalWinner.id]
          );
        }
        triggerSound("fanfare");
      }
    };

    runStep();
  };

  // --- Open Crown Best Student Modal ---
  const openPodiumCelebration = () => {
    setShowPodiumModal(true);
    triggerSound("fanfare");
    window.setTimeout(() => triggerSound("applause"), 420);
  };

  // --- Current Active Lesson Label ---
  const activeLessonLabel = useMemo(() => {
    if (lessonSourceType === "library" && selectedLibrarySession) {
      return `${selectedLibrarySession.subjectLabelAr} · ${selectedLibrarySession.levelLabelAr} · الحصة ${selectedLibrarySession.sessionNumber}`;
    }
    if (lessonSourceType === "url") {
      return activeUrlLesson?.title || customLessonTitle || convertedCustomUrl.providerLabel || "عرض عبر رابط";
    }
    if (lessonSourceType === "local" && localFile) {
      return localFile.name;
    }
    return boardConfig.title || "السبورة التفاعلية للحصة";
  }, [
    lessonSourceType,
    selectedLibrarySession,
    activeUrlLesson,
    customLessonTitle,
    convertedCustomUrl.providerLabel,
    localFile,
    boardConfig.title,
  ]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const setTimerPreset = (minutes: number) => {
    const secs = minutes * 60;
    setTimerInitialSeconds(secs);
    setTimerSeconds(secs);
    setIsTimerRunning(false);
    setShowTimerMenu(false);
  };

  // Keep winner synced with latest score from activeClass
  const syncedLotteryWinner = useMemo(() => {
    if (!lotteryWinner || !activeClass) return null;
    return activeClass.students.find((s) => s.id === lotteryWinner.id) || lotteryWinner;
  }, [lotteryWinner, activeClass]);

  // --- RENDER PRESENTATION STAGE CONTENT ---
  const renderPresentationStage = () => {
    // 1. Ready ProfPress Library (432 PPTX sessions + Interactive Stages fallback)
    if (lessonSourceType === "library" && selectedLibrarySession) {
      return (
        <div className="relative w-full h-full flex flex-col bg-slate-900">
          {/* Sub-bar to switch between PPTX slides & Explicit Stages Board */}
          <div className="flex items-center justify-between gap-3 px-4 py-2 bg-slate-900/95 border-b border-slate-800 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-amber-300 whitespace-nowrap shrink-0">
                الحصة {selectedLibrarySession.sessionNumber}
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-200 font-semibold truncate">
                {selectedLibrarySession.topicAr}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setLibraryViewMode("pptx")}
                className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap cursor-pointer ${
                  libraryViewMode === "pptx"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                عرض الشرائح PPTX
              </button>
              <button
                type="button"
                onClick={() => setLibraryViewMode("stages")}
                className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap cursor-pointer ${
                  libraryViewMode === "stages"
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                بطاقة مراحل الحصة
              </button>
              {libraryViewMode === "pptx" && (
                <>
                  <button
                    type="button"
                    onClick={() => setIframeReloadKey((k) => k + 1)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
                    title="إعادة تحميل الشرائح"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={selectedLibrarySession.r2PptxUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-amber-300 hover:bg-slate-700 font-bold whitespace-nowrap"
                    title="تحميل ملف PowerPoint"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PPTX</span>
                  </a>
                </>
              )}
            </div>
          </div>

          {libraryViewMode === "pptx" ? (
            <div className="relative flex-1 bg-white">
              <iframe
                key={`lib_${selectedLibrarySession.id}_${iframeReloadKey}`}
                src={selectedLibrarySession.officeViewerUrl}
                title={selectedLibrarySession.topicAr}
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-right">
              <div className="max-w-4xl mx-auto space-y-6">
                <div className="border-b border-slate-700/80 pb-5">
                  <div className="text-sm font-bold text-amber-300 mb-1">
                    {selectedLibrarySession.levelLabelAr} · {selectedLibrarySession.subjectLabelAr} ·{" "}
                    {selectedLibrarySession.parcoursLabelAr}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-white leading-snug">
                    {selectedLibrarySession.topicAr}
                  </h2>
                  <p className="text-slate-300 mt-2 text-base">
                    {selectedLibrarySession.objectivesAr}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    selectedLibrarySession.stages.warmup,
                    selectedLibrarySession.stages.modeling,
                    selectedLibrarySession.stages.guided,
                    selectedLibrarySession.stages.autonomous,
                    selectedLibrarySession.stages.assessment,
                  ].map((stage, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl p-5 bg-slate-800/80 border border-slate-700/80 space-y-2 ${
                        idx === 4 ? "md:col-span-2" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-black text-white text-base">{stage.name}</h3>
                        <span className="text-xs font-bold text-emerald-300 tabular-nums whitespace-nowrap">
                          {stage.duration}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed">{stage.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // 2. Custom URL (Google Slides, Drive, Office PPTX, PDF, YouTube)
    if (lessonSourceType === "url") {
      if (!convertedCustomUrl.isValid) {
        return (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-900 space-y-4">
            <Link2 className="w-12 h-12 text-slate-500" />
            <h3 className="text-xl font-black text-white">لم يتم تحديد رابط عرض بعد</h3>
            <p className="text-sm text-slate-400 max-w-md">
              يمكنك لصق رابط Google Slides أو Google Drive أو PowerPoint أو YouTube من مبدّل الدرس أعلاه أو من لوحة الإعدادات.
            </p>
            <button
              type="button"
              onClick={() => setShowLessonSwitcher(true)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer"
            >
              تغيير مصدر الدرس الآن
            </button>
          </div>
        );
      }

      return (
        <div className="relative w-full h-full flex flex-col bg-slate-900">
          <div className="flex items-center justify-between gap-3 px-4 py-2 bg-slate-900/95 border-b border-slate-800 text-xs">
            <span className="text-slate-300 font-semibold truncate">
              {convertedCustomUrl.providerLabel}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIframeReloadKey((k) => k + 1)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
                title="تحديث العرض"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <a
                href={convertedCustomUrl.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح الرابط</span>
              </a>
            </div>
          </div>
          <div className="flex-1 bg-white">
            <iframe
              key={`url_${convertedCustomUrl.embedUrl}_${iframeReloadKey}`}
              src={convertedCustomUrl.embedUrl}
              title={activeLessonLabel}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
      );
    }

    // 3. Local File (PDF or Image)
    if (lessonSourceType === "local") {
      if (!localFile) {
        return (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-900 space-y-4">
            <FileUp className="w-12 h-12 text-slate-500" />
            <h3 className="text-xl font-black text-white">اختر ملف PDF أو صورة من جهازك</h3>
            <label className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
              اختيار ملف الآن
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={handleLocalFileChange}
                className="hidden"
              />
            </label>
          </div>
        );
      }

      return (
        <div className="w-full h-full flex flex-col bg-slate-900">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs">
            <span className="text-slate-300 font-bold truncate">{localFile.name}</span>
            <label className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer whitespace-nowrap">
              تغيير الملف
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={handleLocalFileChange}
                className="hidden"
              />
            </label>
          </div>
          {localFile.kind === "pdf" ? (
            <iframe
              src={localFile.url}
              title={localFile.name}
              className="w-full flex-1 border-0 bg-white"
            />
          ) : (
            <div className="flex-1 flex items-center justify-center p-4 bg-slate-950 overflow-auto">
              <img
                src={localFile.url}
                alt={localFile.name}
                className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
              />
            </div>
          )}
        </div>
      );
    }

    // 4. Built-in Interactive Classroom Board (السبورة التفاعلية للحصة)
    const themeClasses =
      boardConfig.theme === "whiteboard"
        ? {
            bg: "bg-slate-50 text-slate-900",
            card: "bg-white border-slate-200 text-slate-800",
            muted: "text-slate-500",
            accent: "text-indigo-700",
            noteBg: "bg-amber-50 border-amber-200 text-amber-950",
          }
        : boardConfig.theme === "midnight"
        ? {
            bg: "bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white",
            card: "bg-slate-900/75 border-indigo-500/30 text-slate-100",
            muted: "text-indigo-200/80",
            accent: "text-amber-300",
            noteBg: "bg-indigo-900/50 border-indigo-400/30 text-amber-200",
          }
        : {
            bg: "bg-gradient-to-br from-[#0f3828] via-[#134230] to-[#0b2a1e] text-white",
            card: "bg-black/25 border-emerald-200/20 text-white",
            muted: "text-emerald-200/85",
            accent: "text-amber-300",
            noteBg: "bg-amber-400/15 border-amber-300/35 text-amber-100",
          };

    const toggleObjectiveDone = (idx: number) => {
      setBoardConfig((prev) => {
        const exists = prev.completedObjectives.includes(idx);
        if (!exists) triggerSound("pointUp");
        return {
          ...prev,
          completedObjectives: exists
            ? prev.completedObjectives.filter((i) => i !== idx)
            : [...prev.completedObjectives, idx],
        };
      });
    };

    return (
      <div className={`w-full h-full overflow-y-auto p-6 md:p-10 flex flex-col justify-between ${themeClasses.bg}`}>
        <div className="max-w-4xl mx-auto w-full space-y-6">
          {/* Board Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/15 pb-5">
            <div className="space-y-1">
              <div className={`text-sm font-bold ${themeClasses.accent}`}>
                {boardConfig.subject} · {activeClass?.name}
                {teacherProfile?.fullName ? ` · ذ. ${teacherProfile.fullName}` : ""}
              </div>
              <h1 className="text-3xl md:text-4xl font-black leading-tight">
                {boardConfig.title}
              </h1>
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "chalkboard", label: "خضراء" },
                  { id: "whiteboard", label: "بيضاء" },
                  { id: "midnight", label: "ليلية" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setBoardConfig((prev) => ({ ...prev, theme: t.id }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    boardConfig.theme === t.id
                      ? "bg-amber-400 text-slate-950 border-amber-400"
                      : "bg-black/15 border-current/20 hover:bg-black/25"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Lesson Objectives */}
          <div className="space-y-3">
            <div className={`text-sm font-bold ${themeClasses.muted}`}>
              أهداف ومراحل الحصة (اضغط للتأشير عند الإنجاز):
            </div>
            <div className="space-y-2.5">
              {boardConfig.objectives.map((obj, idx) => {
                const isDone = boardConfig.completedObjectives.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleObjectiveDone(idx)}
                    className={`w-full text-right p-4 rounded-2xl border flex items-center gap-4 transition cursor-pointer ${
                      themeClasses.card
                    } ${isDone ? "opacity-65" : "hover:scale-[1.005]"}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-black tabular-nums ${
                        isDone
                          ? "bg-emerald-500 text-white"
                          : "bg-amber-400/20 text-amber-400 border border-amber-400/40"
                      }`}
                    >
                      {isDone ? <Check className="w-5 h-5" /> : idx + 1}
                    </div>
                    <span
                      className={`text-lg md:text-xl font-bold leading-relaxed ${
                        isDone ? "line-through" : ""
                      }`}
                    >
                      {obj}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Classroom Prompt / Notes */}
          <div className={`rounded-2xl border p-5 space-y-2 ${themeClasses.noteBg}`}>
            <div className="text-xs font-black opacity-85 flex items-center gap-1.5">
              <Edit3 className="w-4 h-4" />
              <span>تعليمة النشاط / ملاحظات السبورة المباشرة:</span>
            </div>
            <textarea
              value={boardConfig.notes}
              onChange={(e) => setBoardConfig((prev) => ({ ...prev, notes: e.target.value }))}
              rows={3}
              className="w-full bg-transparent text-xl md:text-2xl font-black focus:outline-none resize-none leading-relaxed"
              placeholder="اكتب سؤالاً سريعاً أو تعليمة للتلاميذ هنا..."
            />
          </div>
        </div>
      </div>
    );
  };

  // =========================================================================
  // FULL-SCREEN ENTHUSIASTIC DISPLAY MODE (شاشة العرض التفاعلية الحماسية)
  // =========================================================================
  if (isDisplayMode) {
    const topThree = sortedStudents.slice(0, 3);
    const hasAnyScore = sortedStudents.some((s) => s.score > 0);
    const remainingLotteryCount = eligibleLotteryStudents.length;

    return (
      <div
        ref={displayRootRef}
        dir="rtl"
        className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col font-cairo select-none overflow-hidden"
      >
        {/* Top Interactive Control Bar */}
        <header className="h-14 bg-slate-900 border-b border-slate-800 px-3 flex items-center justify-between gap-2 shrink-0">
          {/* Right cluster: Exit + Class Switcher + Lesson Switcher */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleExitDisplayMode}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer"
              title="العودة إلى لوحة الإعداد والتجهيز"
            >
              <ArrowRight className="w-4 h-4" />
              <span className="hidden sm:inline">الإعدادات</span>
            </button>

            <select
              value={activeClass?.id || ""}
              onChange={(e) => {
                setActiveClassId(e.target.value);
                setPickedStudentIds([]);
              }}
              aria-label="اختيار القسم"
              className="bg-slate-800 border border-slate-700 text-white text-xs font-bold rounded-xl px-2.5 py-2 focus:outline-none focus:border-indigo-500 max-w-[165px] sm:max-w-[210px] truncate cursor-pointer"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.students.length})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowLessonSwitcher(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 text-xs font-bold text-slate-200 max-w-[230px] cursor-pointer"
              title="تبديل الدرس أو مصدر العرض"
            >
              <Presentation className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{activeLessonLabel}</span>
            </button>
          </div>

          {/* Center & Left cluster: Enthusiastic Classroom Tools */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Classroom Countdown Timer */}
            <div className="relative">
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowTimerMenu((v) => !v)}
                  className={`px-2.5 py-2 text-xs font-black tabular-nums flex items-center gap-1.5 cursor-pointer transition ${
                    timerSeconds === 0
                      ? "text-rose-400"
                      : isTimerRunning
                      ? "text-emerald-300"
                      : "text-slate-200"
                  }`}
                  title="ضبط مدة مؤقت الحصة"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>{formatTimer(timerSeconds)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (timerSeconds === 0) setTimerSeconds(timerInitialSeconds);
                    setIsTimerRunning((r) => !r);
                  }}
                  className="px-2 py-2 bg-slate-700/70 hover:bg-slate-600 text-white cursor-pointer"
                  title={isTimerRunning ? "إيقاف مؤقت" : "تشغيل المؤقت"}
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTimerRunning(false);
                    setTimerSeconds(timerInitialSeconds);
                  }}
                  className="px-2 py-2 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  title="إعادة المؤقت"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {showTimerMenu && (
                <div className="absolute left-0 top-full mt-2 w-48 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 space-y-1">
                  <div className="text-[11px] font-bold text-slate-400 px-2 py-1">
                    اختر مدة النشاط:
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[1, 2, 3, 5, 10, 15].map((min) => (
                      <button
                        key={min}
                        type="button"
                        onClick={() => setTimerPreset(min)}
                        className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs font-bold text-white tabular-nums cursor-pointer"
                      >
                        {min} دقيقة
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Random Student Picker CTA */}
            <button
              type="button"
              onClick={() => {
                setShowLotteryModal(true);
                setLotteryWinner(null);
                setLotteryCurrentStudent(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black whitespace-nowrap shadow-sm transition cursor-pointer"
            >
              <Dices className="w-4 h-4" />
              <span>قرعة عشوائية</span>
            </button>

            {/* Crown Best Student CTA */}
            <button
              type="button"
              onClick={openPodiumCelebration}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black whitespace-nowrap shadow-sm transition cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">تتويج المتفوق</span>
            </button>

            {/* Quick Applause */}
            <button
              type="button"
              onClick={() => triggerSound("applause")}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-bold whitespace-nowrap transition cursor-pointer"
              title="تشغيل صوت تصفيق تشجيعي للقسم"
            >
              <Hand className="w-4 h-4" />
              <span className="hidden lg:inline">تصفيق</span>
            </button>

            {/* Sound Mute & Settings */}
            <button
              type="button"
              onClick={() => setSoundSettings((prev) => ({ ...prev, muted: !prev.muted }))}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                soundSettings.muted
                  ? "bg-rose-950/70 border-rose-700 text-rose-300"
                  : "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
              }`}
              title={soundSettings.muted ? "تفعيل المؤثرات الصوتية" : "كتم المؤثرات الصوتية"}
            >
              {soundSettings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSoundModal(true)}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition cursor-pointer"
              title="إعدادات وتجربة المؤثرات الصوتية"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* Toggle Leaderboard Sidebar */}
            <button
              type="button"
              onClick={() => setIsSidebarOpen((o) => !o)}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition cursor-pointer"
              title={isSidebarOpen ? "إخفاء لوحة النقط وتوسيع الدرس" : "إظهار لوحة المتسابقين"}
            >
              {isSidebarOpen ? (
                <PanelRightClose className="w-4 h-4" />
              ) : (
                <PanelRightOpen className="w-4 h-4" />
              )}
            </button>

            {/* Browser Fullscreen */}
            <button
              type="button"
              onClick={toggleBrowserFullscreen}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition cursor-pointer"
              title={isFullscreen ? "الخروج من ملء الشاشة" : "ملء الشاشة الكامل"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main 2-Zone Sandbox Stage: Presentation (72%) + Live Leaderboard (28%) */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Live Leaderboard Sidebar (Right side in RTL) */}
          {isSidebarOpen && (
            <aside className="w-[310px] xl:w-[350px] shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col min-h-0">
              {/* Leaderboard Header */}
              <div className="p-3 border-b border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span className="truncate">لوحة المتسابقين</span>
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                    {activeClass?.students.length || 0} تلميذ · مرتبون حسب النقط
                  </div>
                </div>

                {/* Font size A- / A+ & Reset */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setLeaderboardFontSize((s) => Math.max(13, s - 2))}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                    title="تصغير خط الأسماء"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardFontSize((s) => Math.min(24, s + 2))}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                    title="تكبير خط الأسماء"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetScores((v) => !v)}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-900/70 text-slate-300 hover:text-rose-200 flex items-center justify-center cursor-pointer"
                    title="تصفير نقط القسم"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Inline Reset Confirmation */}
              {confirmResetScores && (
                <div className="px-3 py-2.5 bg-rose-950/90 border-b border-rose-800 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-rose-100">تصفير نقط جميع التلاميذ؟</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleResetClassScores}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                    >
                      نعم، صفّر
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetScores(false)}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}

              {/* Scrollable Ranked Student Rows */}
              <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
                {sortedStudents.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs space-y-2">
                    <Users className="w-8 h-8 mx-auto text-slate-600" />
                    <p>لا يوجد تلاميذ في هذا القسم بعد. أضف أسماءهم من الأسفل.</p>
                  </div>
                ) : (
                  sortedStudents.map((student, index) => {
                    const isLeader = index === 0 && student.score > 0;
                    const isFlashingUp = scoreFlash?.id === student.id && scoreFlash.dir === "up";
                    const isFlashingDown = scoreFlash?.id === student.id && scoreFlash.dir === "down";

                    return (
                      <div
                        key={student.id}
                        className={`rounded-xl px-2.5 py-2 border flex items-center justify-between gap-2 transition-all duration-200 ${
                          isFlashingUp
                            ? "bg-emerald-900/70 border-emerald-400 scale-[1.01]"
                            : isFlashingDown
                            ? "bg-rose-900/60 border-rose-400"
                            : isLeader
                            ? "bg-amber-500/15 border-amber-400/50"
                            : "bg-slate-800/70 border-slate-700/70 hover:border-slate-600"
                        }`}
                      >
                        {/* Rank + Name */}
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black tabular-nums shrink-0 ${
                              index === 0 && student.score > 0
                                ? "bg-amber-400 text-slate-950"
                                : index === 1 && student.score > 0
                                ? "bg-slate-300 text-slate-950"
                                : index === 2 && student.score > 0
                                ? "bg-amber-700 text-white"
                                : "bg-slate-700/90 text-slate-300"
                            }`}
                          >
                            {isLeader ? <Crown className="w-4 h-4" /> : index + 1}
                          </div>
                          <span
                            style={{ fontSize: `${leaderboardFontSize}px` }}
                            className="font-bold text-white truncate leading-tight"
                            title={student.name}
                          >
                            {student.name}
                          </span>
                        </div>

                        {/* Score & +1 / -1 Touch Buttons */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="min-w-[30px] text-center font-black text-amber-300 text-base tabular-nums">
                            {student.score}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateScore(student.id, 1)}
                            className="w-9 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-sm flex items-center justify-center transition cursor-pointer"
                            title="إضافة نقطة (+1)"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateScore(student.id, -1)}
                            className="w-8 h-9 rounded-lg bg-slate-700 hover:bg-rose-600 active:scale-95 text-slate-200 hover:text-white font-black text-sm flex items-center justify-center transition cursor-pointer"
                            title="خصم نقطة (-1)"
                          >
                            -1
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Quick Add Student Inline Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddSingleStudent(quickAddStudentName, () => setQuickAddStudentName(""));
                }}
                className="p-2.5 border-t border-slate-800 flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={quickAddStudentName}
                  onChange={(e) => setQuickAddStudentName(e.target.value)}
                  placeholder="إضافة تلميذ سريع..."
                  className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer shrink-0"
                  title="إضافة"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </aside>
          )}

          {/* Main Lesson Presentation Stage */}
          <main className="flex-1 min-w-0 h-full relative bg-slate-900">
            {renderPresentationStage()}
          </main>
        </div>

        {/* ============================================================ */}
        {/* MODAL 1: RANDOM STUDENT LOTTERY (القرعة العشوائية الحماسية) */}
        {/* ============================================================ */}
        {showLotteryModal && (
          <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden text-center">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 font-black text-amber-300 text-base">
                  <Dices className="w-5 h-5" />
                  <span>القرعة العشوائية الحماسية</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLotteryModal(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* No-repeat toggle */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-800/80 border border-slate-700/80 rounded-xl px-3.5 py-2.5">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-200">
                    <input
                      type="checkbox"
                      checked={excludePicked}
                      onChange={(e) => setExcludePicked(e.target.checked)}
                      className="w-4 h-4 accent-amber-400 rounded"
                    />
                    <span>عدم تكرار التلاميذ المختارين</span>
                  </label>
                  <div className="flex items-center gap-2 text-slate-400 tabular-nums">
                    <span>
                      المتبقي: {remainingLotteryCount} / {activeClass?.students.length || 0}
                    </span>
                    {pickedStudentIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPickedStudentIds([])}
                        className="text-amber-300 hover:underline font-bold cursor-pointer"
                      >
                        تصفير الدور
                      </button>
                    )}
                  </div>
                </div>

                {/* Spinning Roulette Display Box */}
                <div
                  className={`rounded-2xl p-8 border-2 transition-all duration-200 ${
                    syncedLotteryWinner
                      ? "bg-gradient-to-br from-amber-500/25 via-emerald-500/15 to-indigo-600/20 border-amber-400 shadow-lg"
                      : "bg-slate-950/90 border-slate-700"
                  }`}
                >
                  {isSpinning ? (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-amber-300">جاري اختيار المتسابق...</div>
                      <div className="text-3xl md:text-4xl font-black text-white min-h-[48px] flex items-center justify-center">
                        {lotteryCurrentStudent?.name || "..."}
                      </div>
                    </div>
                  ) : syncedLotteryWinner ? (
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300">
                        <Sparkles className="w-4 h-4" />
                        <span>وقع الاختيار على التلميذ(ة):</span>
                      </div>
                      <div className="text-3xl md:text-4xl font-black text-white">
                        {syncedLotteryWinner.name}
                      </div>
                      <div className="text-sm font-bold text-emerald-300 tabular-nums">
                        الرصيد الحالي: {syncedLotteryWinner.score} نقطة
                      </div>

                      {/* Immediate Score Actions */}
                      <div className="pt-3 flex items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(syncedLotteryWinner.id, 1)}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm cursor-pointer"
                        >
                          +1 نقطة
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(syncedLotteryWinner.id, 2)}
                          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm cursor-pointer"
                        >
                          +2 ممتاز!
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(syncedLotteryWinner.id, -1)}
                          className="px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-black text-sm cursor-pointer"
                        >
                          -1
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 py-2">
                      <Dices className="w-12 h-12 text-amber-400 mx-auto" />
                      <div className="text-lg font-black text-slate-200">
                        جاهز لسحب اسم تلميذ عشوائياً من {activeClass?.name}
                      </div>
                    </div>
                  )}
                </div>

                {/* Spin CTA */}
                <button
                  type="button"
                  disabled={isSpinning || !activeClass || activeClass.students.length === 0}
                  onClick={startLotterySpin}
                  className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-base shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Dices className="w-5 h-5" />
                  <span>{syncedLotteryWinner ? "سحب قرعة جديدة" : "ابدأ القرعة العشوائية الآن!"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* MODAL 2: CROWN BEST STUDENT PODIUM (تتويج أحسن تلميذ)     */}
        {/* ============================================================ */}
        {showPodiumModal && (
          <div className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-2xl bg-slate-900 border border-amber-400/50 rounded-3xl shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-l from-amber-500/20 via-slate-900 to-indigo-900/40 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 font-black text-amber-300 text-lg">
                  <Crown className="w-6 h-6" />
                  <span>منصة التتويج · أحسن تلميذ في الحصة</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPodiumModal(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {!hasAnyScore ? (
                  <div className="text-center py-8 space-y-2 text-slate-300">
                    <Trophy className="w-12 h-12 text-slate-600 mx-auto" />
                    <p className="font-bold">لم تُسجّل نقط بعد في هذا القسم.</p>
                    <p className="text-xs text-slate-400">
                      امنح النقط للمشاركين من لوحة المتسابقين ثم اضغط على تتويج المتفوق.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Top 3 Podium */}
                    <div className="grid grid-cols-3 gap-3 items-end pt-4">
                      {/* 2nd Place */}
                      <div className="bg-slate-800/90 border border-slate-600 rounded-2xl p-4 text-center space-y-2">
                        <div className="w-9 h-9 rounded-full bg-slate-300 text-slate-950 font-black mx-auto flex items-center justify-center tabular-nums">
                          2
                        </div>
                        <div className="font-black text-white text-sm md:text-base truncate">
                          {topThree[1]?.name || "—"}
                        </div>
                        <div className="text-xs font-bold text-slate-300 tabular-nums">
                          {topThree[1] ? `${topThree[1].score} نقطة` : ""}
                        </div>
                      </div>

                      {/* 1st Place Champion */}
                      <div className="bg-gradient-to-b from-amber-500/30 to-amber-600/10 border-2 border-amber-400 rounded-2xl p-5 text-center space-y-2.5 shadow-lg -mt-4">
                        <Crown className="w-9 h-9 text-amber-300 mx-auto" />
                        <div className="text-xs font-black text-amber-300">نجم الحصة</div>
                        <div className="font-black text-white text-lg md:text-xl leading-snug">
                          {topThree[0]?.name}
                        </div>
                        <div className="text-sm font-black text-amber-300 tabular-nums">
                          {topThree[0]?.score} نقطة
                        </div>
                      </div>

                      {/* 3rd Place */}
                      <div className="bg-slate-800/90 border border-amber-800/70 rounded-2xl p-4 text-center space-y-2">
                        <div className="w-9 h-9 rounded-full bg-amber-700 text-white font-black mx-auto flex items-center justify-center tabular-nums">
                          3
                        </div>
                        <div className="font-black text-white text-sm md:text-base truncate">
                          {topThree[2]?.name || "—"}
                        </div>
                        <div className="text-xs font-bold text-slate-300 tabular-nums">
                          {topThree[2] ? `${topThree[2].score} نقطة` : ""}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Hall of Fame across ALL classes */}
                <div className="border-t border-slate-800 pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-black text-slate-200">
                      أحسن تلميذ في الحصة لكل قسم
                    </h4>
                    <button
                      type="button"
                      onClick={() => triggerSound("applause")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      <Hand className="w-3.5 h-3.5" />
                      <span>تصفيق للأبطال!</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {classes.map((cls) => {
                      const top = [...cls.students].sort((a, b) => b.score - a.score)[0];
                      return (
                        <div
                          key={cls.id}
                          className="rounded-xl bg-slate-800/80 border border-slate-700/80 p-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-slate-400 truncate">
                              {cls.name}
                            </div>
                            <div className="text-sm font-black text-white truncate">
                              {top && top.score > 0 ? top.name : "لا يوجد متصدر بعد"}
                            </div>
                          </div>
                          {top && top.score > 0 && (
                            <span className="text-xs font-black text-amber-300 tabular-nums whitespace-nowrap">
                              {top.score} ن
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* MODAL 3: SOUND STUDIO SETTINGS (المؤثرات الصوتية)           */}
        {/* ============================================================ */}
        {showSoundModal && (
          <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 font-black text-white text-base">
                  <Volume2 className="w-5 h-5 text-indigo-400" />
                  <span>استوديو المؤثرات الصوتية</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSoundModal(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>مستوى الصوت العام</span>
                    <span className="tabular-nums">{Math.round(soundSettings.volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={soundSettings.volume}
                    onChange={(e) =>
                      setSoundSettings((prev) => ({
                        ...prev,
                        volume: parseFloat(e.target.value),
                        muted: false,
                      }))
                    }
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  {(
                    [
                      { key: "pointUp", label: "إضافة نقطة (+1)" },
                      { key: "pointDown", label: "خصم نقطة (-1)" },
                      { key: "lotteryTick", label: "صوت دوران القرعة" },
                      { key: "fanfare", label: "موسيقى الفوز والتتويج" },
                      { key: "applause", label: "التصفيق الجماعي" },
                      { key: "timerBell", label: "جرس انتهاء المؤقت" },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 bg-slate-800/80 border border-slate-700/80 rounded-xl px-3.5 py-2.5"
                    >
                      <label className="flex items-center gap-2.5 text-xs font-bold text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={soundSettings[item.key]}
                          onChange={(e) =>
                            setSoundSettings((prev) => ({ ...prev, [item.key]: e.target.checked }))
                          }
                          className="w-4 h-4 accent-indigo-500 rounded"
                        />
                        <span>{item.label}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (soundSettings.muted) {
                            setSoundSettings((prev) => ({ ...prev, muted: false }));
                          }
                          switch (item.key) {
                            case "pointUp":
                              soundEngine.playPointUp(soundSettings.volume);
                              break;
                            case "pointDown":
                              soundEngine.playPointDown(soundSettings.volume);
                              break;
                            case "lotteryTick":
                              soundEngine.playTick(soundSettings.volume, 1.1);
                              break;
                            case "fanfare":
                              soundEngine.playFanfare(soundSettings.volume);
                              break;
                            case "applause":
                              soundEngine.playApplause(soundSettings.volume);
                              break;
                            case "timerBell":
                              soundEngine.playTimerBell(soundSettings.volume);
                              break;
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-indigo-600 text-xs font-bold text-white cursor-pointer"
                      >
                        تجربة
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* MODAL 4: QUICK LESSON SWITCHER INSIDE DISPLAY MODE          */}
        {/* ============================================================ */}
        {showLessonSwitcher && (
          <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="font-black text-white text-base flex items-center gap-2">
                  <Presentation className="w-5 h-5 text-indigo-400" />
                  <span>تبديل مصدر الدرس والعرض</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLessonSwitcher(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: "library", label: "مكتبة بروف بريس" },
                      { id: "url", label: "رابط عرض" },
                      { id: "local", label: "ملف محلي" },
                      { id: "board", label: "السبورة التفاعلية" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setLessonSourceType(tab.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        lessonSourceType === tab.id
                          ? "bg-indigo-600 border-indigo-500 text-white"
                          : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {lessonSourceType === "library" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={libraryLevel}
                      onChange={(e) => setLibraryLevel(Number(e.target.value))}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                    >
                      {REMEDIATION_LEVELS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.labelAr}
                        </option>
                      ))}
                    </select>
                    <select
                      value={librarySubject}
                      onChange={(e) => setLibrarySubject(e.target.value as "MATH" | "AR" | "FR")}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                    >
                      {REMEDIATION_SUBJECTS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.labelAr}
                        </option>
                      ))}
                    </select>
                    <select
                      value={librarySessionNum}
                      onChange={(e) => setLibrarySessionNum(Number(e.target.value))}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                    >
                      {librarySessions.map((s) => (
                        <option key={s.id} value={s.sessionNumber}>
                          الحصة {s.sessionNumber}: {s.topicAr.slice(0, 36)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {lessonSourceType === "url" && (
                  <div className="space-y-2.5">
                    <input
                      type="url"
                      dir="ltr"
                      value={customUrlInput}
                      onChange={(e) => {
                        setCustomUrlInput(e.target.value);
                        setActiveUrlLesson({ title: "عرض مباشر", rawUrl: e.target.value });
                      }}
                      placeholder="https://docs.google.com/presentation/d/..."
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-400"
                    />
                    {savedLessons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {savedLessons.slice(0, 5).map((lsn) => (
                          <button
                            key={lsn.id}
                            type="button"
                            onClick={() => {
                              setCustomUrlInput(lsn.rawUrl);
                              setActiveUrlLesson({ title: lsn.title, rawUrl: lsn.rawUrl });
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs text-slate-200 cursor-pointer"
                          >
                            {lsn.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowLessonSwitcher(false)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
                  >
                    تطبيق والعودة للعرض
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // SETUP STUDIO VIEW (لوحة إعداد وتجهيز الشاشة التفاعلية)
  // =========================================================================
  return (
    <div dir="rtl" className="max-w-7xl mx-auto space-y-6 font-cairo">
      {/* Top Studio Header with Primary Launch CTA */}
      <section className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Monitor className="w-4 h-4" />
              <span>أدوات الأستاذ التفاعلية · العرض الصفي المباشر</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black leading-tight text-white">
              شاشة العرض التفاعلية الحماسية للدروس
            </h1>
            <p className="text-sm md:text-base text-slate-300 leading-relaxed">
              اعرض دروسك وعروض PowerPoint وGoogle Slides مباشرة في الفصل بجانب لوحة متسابقين حية،
              قرعة عشوائية حماسية، مؤقت للأنشطة، مؤثرات صوتية، ومنصة تتويج لأحسن تلميذ في الحصة.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
              <span>{classes.length} أقسام محفوظة</span>
              <span>·</span>
              <span>{activeClass?.students.length || 0} تلميذ في القسم النشط</span>
              <span>·</span>
              <span>حفظ تلقائي محلي ونسخ احتياطي JSON</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsDisplayMode(true)}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base shadow-lg transition cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>تشغيل الشاشة التفاعلية الآن</span>
            </button>
            <div className="text-xs text-slate-400 text-center lg:text-left">
              القسم النشط: <strong className="text-white">{activeClass?.name}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Inline Feedback Banner */}
      {statusBanner && (
        <div
          className={`rounded-2xl px-4 py-3 border flex items-center justify-between gap-3 text-sm font-bold ${
            statusBanner.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="p-1 hover:opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Two-Column Setup Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1 (Right, 5 cols): Classes & Students Management */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900">1. الأقسام ولوائح التلاميذ</h2>
                <p className="text-xs text-slate-500">أضف أقسامك وألصق أسماء التلاميذ من مسار</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowNewClassForm((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>قسم جديد</span>
            </button>
          </div>

          {/* Add New Class Form */}
          {showNewClassForm && (
            <form
              onSubmit={handleAddClass}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
            >
              <div className="text-xs font-black text-slate-800">إنشاء قسم جديد</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="مثال: الرابع - الفوج أ"
                  className="sm:col-span-2 bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                  required
                />
                <select
                  value={newClassLevel}
                  onChange={(e) => setNewClassLevel(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-sm text-slate-900 font-bold"
                >
                  <option value="1AEP">1AEP</option>
                  <option value="2AEP">2AEP</option>
                  <option value="3AEP">3AEP</option>
                  <option value="4AEP">4AEP</option>
                  <option value="5AEP">5AEP</option>
                  <option value="6AEP">6AEP</option>
                  <option value="إعدادي">إعدادي</option>
                  <option value="تأهيلي">تأهيلي</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewClassForm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  حفظ القسم
                </button>
              </div>
            </form>
          )}

          {/* Classes List Selector */}
          <div className="space-y-2">
            {classes.map((cls) => {
              const isSelected = cls.id === activeClass?.id;
              return (
                <div
                  key={cls.id}
                  className={`rounded-2xl border p-3 flex items-center justify-between gap-2 transition ${
                    isSelected
                      ? "bg-indigo-50/80 border-indigo-400"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveClassId(cls.id);
                      setPickedStudentIds([]);
                    }}
                    className="flex-1 text-right min-w-0 cursor-pointer"
                  >
                    <div className="font-black text-sm text-slate-900 truncate">{cls.name}</div>
                    <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {cls.level} · {cls.students.length} تلميذ
                    </div>
                  </button>

                  {classes.length > 1 && (
                    confirmDeleteClassId === cls.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteClass(cls.id)}
                          className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteClassId(null)}
                          className="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteClassId(cls.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="حذف القسم"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Class Students Controls */}
          {activeClass && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  تلاميذ {activeClass.name}{" "}
                  <span className="text-slate-400 font-bold tabular-nums">
                    ({activeClass.students.length})
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBulkPaste((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>{showBulkPaste ? "إغلاق اللصق الجماعي" : "لصق لائحة من مسار/Excel"}</span>
                </button>
              </div>

              {/* Bulk Paste Box */}
              {showBulkPaste && (
                <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2.5">
                  <label className="block text-xs font-bold text-indigo-950">
                    ألصق أسماء التلاميذ (اسم واحد في كل سطر):
                  </label>
                  <textarea
                    rows={5}
                    value={bulkStudentsText}
                    onChange={(e) => setBulkStudentsText(e.target.value)}
                    placeholder={"أحمد العلوي\nفاطمة الزهراء بناني\nكريم المرابط..."}
                    className="w-full bg-white border border-indigo-200 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBulkAddStudents(false)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                    >
                      إضافة إلى اللائحة الحالية
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkAddStudents(true)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-indigo-300 text-indigo-900 hover:bg-indigo-100 text-xs font-bold cursor-pointer"
                    >
                      استبدال اللائحة بالكامل
                    </button>
                  </div>
                </div>
              )}

              {/* Single Student Add */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddSingleStudent(singleStudentName, () => setSingleStudentName(""));
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={singleStudentName}
                  onChange={(e) => setSingleStudentName(e.target.value)}
                  placeholder="أضف اسم تلميذ جديد..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  إضافة
                </button>
              </form>

              {/* Student List */}
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-2xl">
                {activeClass.students.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    لم تتم إضافة تلاميذ بعد في هذا القسم.
                  </div>
                ) : (
                  activeClass.students.map((st, idx) => (
                    <div
                      key={st.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xs font-bold text-slate-400 tabular-nums w-5">
                          {idx + 1}.
                        </span>
                        <span className="text-sm font-bold text-slate-800 truncate">{st.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-bold text-emerald-700 tabular-nums">
                          {st.score} ن
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveStudent(st.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="إزالة التلميذ"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* JSON Backup & Restore */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500">نسخة احتياطية للبيانات:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير</span>
              </button>
              <button
                type="button"
                onClick={() => backupFileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>استعادة</span>
              </button>
              <input
                ref={backupFileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </div>
          </div>
        </section>

        {/* Column 2 (Left, 7 cols): Lesson Presentation Source Studio */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Presentation className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">2. اختيار الدرس وملف العرض</h2>
              <p className="text-xs text-slate-500">
                اختر من مكتبة بروف بريس (432 عرض PPTX جاهز)، أو رابط Google Slides/Drive، أو ملف محلي، أو السبورة التفاعلية
              </p>
            </div>
          </div>

          {/* 4-Source Tab Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-100 p-1.5 rounded-2xl">
            {(
              [
                { id: "library", label: "مكتبة الدروس الجاهزة", icon: Layers },
                { id: "url", label: "رابط عرض خاص", icon: Link2 },
                { id: "local", label: "ملف من جهازك", icon: FileUp },
                { id: "board", label: "السبورة التفاعلية", icon: BookOpen },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = lessonSourceType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLessonSourceType(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-black transition cursor-pointer ${
                    active
                      ? "bg-white text-slate-950 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-indigo-600" : ""}`} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* SOURCE TAB 1: ProfPress Ready Lessons Library */}
          {lessonSourceType === "library" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">المستوى الدراسي:</label>
                  <select
                    value={libraryLevel}
                    onChange={(e) => setLibraryLevel(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    {REMEDIATION_LEVELS.map((lvl) => (
                      <option key={lvl.id} value={lvl.id}>
                        {lvl.labelAr} ({lvl.labelFr})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">المادة الدراسية:</label>
                  <select
                    value={librarySubject}
                    onChange={(e) => setLibrarySubject(e.target.value as "MATH" | "AR" | "FR")}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                  >
                    {REMEDIATION_SUBJECTS.map((subj) => (
                      <option key={subj.id} value={subj.id}>
                        {subj.labelAr} · {subj.labelFr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  اختر الحصة ({librarySessions.length} حصة متوفرة بصيغة PPTX):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-1">
                  {librarySessions.map((session) => {
                    const selected = session.sessionNumber === librarySessionNum;
                    return (
                      <button
                        key={session.id}
                        type="button"
                        onClick={() => setLibrarySessionNum(session.sessionNumber)}
                        className={`text-right p-3 rounded-2xl border transition cursor-pointer ${
                          selected
                            ? "bg-indigo-50 border-indigo-500 shadow-2xs"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-black text-indigo-700 mb-1">
                          <span>الحصة {session.sessionNumber}</span>
                          <span className="text-[11px] text-slate-400 font-semibold">PPTX</span>
                        </div>
                        <div className="text-xs font-bold text-slate-800 line-clamp-2 leading-relaxed">
                          {session.topicAr}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedLibrarySession && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-bold text-emerald-700">
                      الدرس المحدد للعرض · {selectedLibrarySession.levelLabelAr} ·{" "}
                      {selectedLibrarySession.subjectLabelAr}
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      {selectedLibrarySession.topicAr}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDisplayMode(true)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>عرض هذه الحصة الآن</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SOURCE TAB 2: Custom URL */}
          {lessonSourceType === "url" && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    رابط الدرس أو العرض (Google Slides · Google Drive · ملف PPTX/PDF · YouTube):
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={customUrlInput}
                    onChange={(e) => {
                      setCustomUrlInput(e.target.value);
                      setActiveUrlLesson({
                        title: customLessonTitle || "درس مخصص",
                        rawUrl: e.target.value,
                      });
                    }}
                    placeholder="https://docs.google.com/presentation/d/... أو رابط ملف Google Drive"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                  />
                </div>

                {customUrlInput.trim() && (
                  <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {convertPresentationUrl(customUrlInput).isValid
                        ? `تم التعرف تلقائياً: ${convertPresentationUrl(customUrlInput).providerLabel}`
                        : "المرجو التحقق من صحة الرابط المدخل"}
                    </span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={customLessonTitle}
                    onChange={(e) => setCustomLessonTitle(e.target.value)}
                    placeholder="عنوان الدرس لحفظه في قائمتك (اختياري)..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCustomLesson}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    حفظ في دروسي
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDisplayMode(true)}
                    disabled={!convertPresentationUrl(customUrlInput).isValid}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-black whitespace-nowrap cursor-pointer"
                  >
                    عرض مباشر
                  </button>
                </div>
              </div>

              {/* Saved Lessons List */}
              {savedLessons.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <div className="text-xs font-black text-slate-700">
                    دروسك المحفوظة ({savedLessons.length}):
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {savedLessons.map((lsn) => (
                      <div
                        key={lsn.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCustomUrlInput(lsn.rawUrl);
                            setActiveUrlLesson({ title: lsn.title, rawUrl: lsn.rawUrl });
                            setIsDisplayMode(true);
                          }}
                          className="text-right flex-1 min-w-0 cursor-pointer"
                        >
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {lsn.title}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate" dir="ltr">
                            {lsn.rawUrl}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSavedLessons((prev) => prev.filter((item) => item.id !== lsn.id))
                          }
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="حذف الدرس"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SOURCE TAB 3: Local PDF / Image */}
          {lessonSourceType === "local" && (
            <div className="space-y-4">
              <label className="block border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-8 text-center bg-slate-50/70 hover:bg-indigo-50/40 transition cursor-pointer space-y-2">
                <FileUp className="w-10 h-10 text-indigo-600 mx-auto" />
                <div className="text-sm font-black text-slate-900">
                  اضغط لاختيار ملف PDF أو صورة (PNG / JPG) من حاسوبك
                </div>
                <p className="text-xs text-slate-500">
                  يُعرض الملف محلياً داخل المتصفح فوراً دون رفعه إلى الإنترنت (يعمل بسرعة فائقة في الفصل).
                </p>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleLocalFileChange}
                  className="hidden"
                />
              </label>

              {localFile && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-emerald-700">ملف جاهز للعرض:</div>
                    <div className="text-sm font-black text-emerald-950 truncate">
                      {localFile.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDisplayMode(true)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black whitespace-nowrap cursor-pointer"
                  >
                    عرض الملف الآن
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SOURCE TAB 4: Built-in Interactive Classroom Board */}
          {lessonSourceType === "board" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">عنوان الدرس على السبورة:</label>
                  <input
                    type="text"
                    value={boardConfig.title}
                    onChange={(e) =>
                      setBoardConfig((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">المادة / المكون:</label>
                  <input
                    type="text"
                    value={boardConfig.subject}
                    onChange={(e) =>
                      setBoardConfig((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  أهداف ومراحل الحصة (كل هدف في سطر — قابلة للتأشير التفاعلي أثناء الدرس):
                </label>
                <textarea
                  rows={4}
                  value={boardConfig.objectives.join("\n")}
                  onChange={(e) =>
                    setBoardConfig((prev) => ({
                      ...prev,
                      objectives: e.target.value.split("\n"),
                      completedObjectives: [],
                    }))
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <span>نمط السبورة:</span>
                  {(
                    [
                      { id: "chalkboard", label: "خضراء كلاسيكية" },
                      { id: "whiteboard", label: "بيضاء حديثة" },
                      { id: "midnight", label: "ليلية للمسلاط" },
                    ] as const
                  ).map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => setBoardConfig((prev) => ({ ...prev, theme: th.id }))}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                        boardConfig.theme === th.id
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-700 border-slate-300"
                      }`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsDisplayMode(true)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black whitespace-nowrap cursor-pointer"
                >
                  فتح السبورة الآن
                </button>
              </div>
            </div>
          )}

          {/* Compact Feature Capabilities Strip (Clean, no static pill clutter) */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <Dices className="w-4 h-4 text-amber-600" />
                <span>قرعة عشوائية</span>
              </div>
              <p className="text-slate-500 leading-relaxed">سحب حماسي بالصوت مع خيار عدم التكرار</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-emerald-600" />
                <span>ترتيب وتتويج</span>
              </div>
              <p className="text-slate-500 leading-relaxed">منصة شرف لأحسن تلميذ في كل قسم</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-indigo-600" />
                <span>مؤثرات صوتية</span>
              </div>
              <p className="text-slate-500 leading-relaxed">تصفيق، فوز، تحفيز وجرس بدون إنترنت</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-black text-slate-900 flex items-center gap-1.5">
                <Timer className="w-4 h-4 text-rose-600" />
                <span>مؤقت الحصة</span>
              </div>
              <p className="text-slate-500 leading-relaxed">ضبط زمن الأنشطة بجرس تنبيه فوري</p>
            </div>
          </div>
        </section>
      </div>

      {/* Quick return link to related tools */}
      {onNavigateToTab && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-3.5 text-xs">
          <span className="font-bold text-slate-600">
            هل تبحث عن ملفات العروض الرسمية للتعليم الصريح أو خطاطات الدعم؟
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateToTab("explicit_teaching")}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold cursor-pointer"
            >
              <span>دروس التعليم الصريح</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateToTab("pedagogical_docs")}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
            >
              <span>جميع أدوات الأستاذ</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
