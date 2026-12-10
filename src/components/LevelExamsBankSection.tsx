import React, { useState, useMemo, useEffect } from "react";
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Search,
  ChevronDown,
  ChevronUp,
  X,
  FileCheck2,
  BookOpen,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { GradeLevelId } from "../types";
import {
  LEVEL_EXAMS_BANK_DATA,
  buildInternalExamFileUrl,
  getLevelExamsStats,
} from "../data/levelExamsBankData";

interface LevelExamsBankSectionProps {
  levelId: GradeLevelId;
  levelTitle: string;
  selectedSubjectFilter?: string;
}

interface ActivePreviewState {
  title: string;
  previewUrl: string;
  downloadUrl: string;
  isCorrection?: boolean;
}

export const LevelExamsBankSection: React.FC<LevelExamsBankSectionProps> = ({
  levelId,
  levelTitle,
  selectedSubjectFilter = "all",
}) => {
  const subjectBanks = useMemo(
    () => LEVEL_EXAMS_BANK_DATA[levelId] || [],
    [levelId]
  );

  const stats = useMemo(() => getLevelExamsStats(levelId), [levelId]);

  const [activeSubject, setActiveSubject] = useState<string>(
    subjectBanks[0]?.sub || ""
  );
  const [semesterFilter, setSemesterFilter] = useState<"all" | "s1" | "s2">("all");
  const [onlyWithCorrection, setOnlyWithCorrection] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [activePreview, setActivePreview] = useState<ActivePreviewState | null>(null);

  // Sync active subject when level changes or parent subject filter matches
  useEffect(() => {
    if (subjectBanks.length === 0) {
      setActiveSubject("");
      return;
    }
    if (selectedSubjectFilter && selectedSubjectFilter !== "all") {
      const matched = subjectBanks.find(
        (b) =>
          b.sub === selectedSubjectFilter ||
          b.sub.includes(selectedSubjectFilter) ||
          selectedSubjectFilter.includes(b.sub)
      );
      if (matched) {
        setActiveSubject(matched.sub);
        return;
      }
    }
    setActiveSubject(subjectBanks[0].sub);
    setSemesterFilter("all");
    setOnlyWithCorrection(false);
    setSearchQuery("");
  }, [levelId, selectedSubjectFilter, subjectBanks]);

  const currentBank = useMemo(
    () =>
      subjectBanks.find((b) => b.sub === activeSubject) || subjectBanks[0] || null,
    [subjectBanks, activeSubject]
  );

  // Default first 2 sections expanded when switching subject
  useEffect(() => {
    if (!currentBank) return;
    const next: Record<string, boolean> = {};
    currentBank.secs.forEach((sec, idx) => {
      next[`${currentBank.sub}_${sec.id}_${idx}`] = idx < 2;
    });
    setExpandedSections(next);
  }, [currentBank]);

  const filteredSections = useMemo(() => {
    if (!currentBank) return [];
    const q = searchQuery.trim().toLowerCase();

    return currentBank.secs
      .map((sec, idx) => {
        if (semesterFilter !== "all" && sec.s !== semesterFilter) return null;

        const filteredModels = sec.m.filter(([label, pdfId, wordId, corrId]) => {
          if (onlyWithCorrection && !corrId) return null;
          if (!pdfId && !wordId) return false;
          if (!q) return true;
          return (
            sec.t.toLowerCase().includes(q) ||
            label.toLowerCase().includes(q) ||
            currentBank.sub.toLowerCase().includes(q)
          );
        });

        if (filteredModels.length === 0) return null;
        return {
          key: `${currentBank.sub}_${sec.id}_${idx}`,
          ...sec,
          models: filteredModels,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [currentBank, semesterFilter, onlyWithCorrection, searchQuery]);

  if (subjectBanks.length === 0) {
    return null;
  }

  const isPrimary = levelId.startsWith("primary_");

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    filteredSections.forEach((s) => {
      next[s.key] = true;
    });
    setExpandedSections(next);
  };

  const collapseAll = () => {
    const next: Record<string, boolean> = {};
    filteredSections.forEach((s) => {
      next[s.key] = false;
    });
    setExpandedSections(next);
  };

  return (
    <section
      id="level-internal-exams-bank"
      aria-labelledby="internal-exams-bank-heading"
      className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs"
    >
      {/* Clean Header Bar */}
      <div className="bg-slate-900 text-white px-5 py-5 md:px-6 md:py-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>تحميل داخلي مباشر من بروف بريس · بصيغ PDF و Word مع التصحيح</span>
            </div>
            <h2
              id="internal-exams-bank-heading"
              className="text-lg md:text-2xl font-black text-white leading-snug"
            >
              بنك فروض المراقبة المستمرة — {levelTitle}
            </h2>
            <p className="text-xs md:text-sm text-slate-300">
              جميع نماذج الفروض مصنفة حسب المادة، الدورة والمرحلة، جاهزة للمعاينة الداخلية والتحميل الفوري دون مغادرة الموقع.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs border-t lg:border-t-0 border-slate-800 pt-3 lg:pt-0 shrink-0">
            <div>
              <div className="text-slate-400">عدد النماذج</div>
              <div className="text-xl font-black text-amber-300 tabular-nums">
                {stats.modelsCount}
              </div>
            </div>
            <div className="w-px h-8 bg-slate-700" />
            <div>
              <div className="text-slate-400">ملفات جاهزة</div>
              <div className="text-xl font-black text-emerald-300 tabular-nums">
                {stats.filesCount}
              </div>
            </div>
            <div className="w-px h-8 bg-slate-700" />
            <div>
              <div className="text-slate-400">مرفقة بالتصحيح</div>
              <div className="text-xl font-black text-sky-300 tabular-nums">
                {stats.withCorrectionCount}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Tabs + Filters */}
      <div className="p-4 md:p-5 bg-slate-50/80 border-b border-slate-200 space-y-4">
        {/* Subject Selector */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-600">اختر المادة الدراسية:</div>
          <div className="flex flex-wrap gap-2">
            {subjectBanks.map((bank) => {
              const isSelected = currentBank?.sub === bank.sub;
              const subjectModelCount = bank.secs.reduce((sum, s) => sum + s.m.length, 0);
              return (
                <button
                  key={bank.sub}
                  type="button"
                  onClick={() => setActiveSubject(bank.sub)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                    isSelected
                      ? "bg-indigo-700 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-indigo-300 hover:text-indigo-800"
                  }`}
                >
                  <span>{bank.sub}</span>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      isSelected ? "text-amber-300" : "text-slate-400"
                    }`}
                  >
                    ({subjectModelCount})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Semester + Correction + Search Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "الدورتان معاً" },
                {
                  id: "s1",
                  label: isPrimary ? "الدورة 1 (المرحلتان 1 و2)" : "الدورة الأولى",
                },
                {
                  id: "s2",
                  label: isPrimary ? "الدورة 2 (المرحلتان 3 و4)" : "الدورة الثانية",
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSemesterFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  semesterFilter === tab.id
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}

            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyWithCorrection}
                onChange={(e) => setOnlyWithCorrection(e.target.checked)}
                className="w-3.5 h-3.5 accent-emerald-600 rounded"
              />
              <span>مع التصحيح فقط</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث في المراحل أو النماذج..."
                className="w-full bg-white border border-slate-200 rounded-xl pr-8 pl-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="button"
              onClick={expandAll}
              className="text-xs font-bold text-indigo-700 hover:underline whitespace-nowrap cursor-pointer"
            >
              فتح الكل
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={collapseAll}
              className="text-xs font-bold text-slate-500 hover:underline whitespace-nowrap cursor-pointer"
            >
              طي الكل
            </button>
          </div>
        </div>
      </div>

      {/* Sections & Exam Models List */}
      <div className="p-4 md:p-5 space-y-3">
        {filteredSections.length === 0 ? (
          <div className="py-10 text-center space-y-2 text-slate-500 text-sm">
            <BookOpen className="w-8 h-8 mx-auto text-slate-300" />
            <p className="font-bold text-slate-700">
              لا توجد نماذج مطابقة للخيارات المحددة في مادة {currentBank?.sub}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSemesterFilter("all");
                setOnlyWithCorrection(false);
                setSearchQuery("");
              }}
              className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
            >
              عرض جميع النماذج المتوفرة
            </button>
          </div>
        ) : (
          filteredSections.map((sec) => {
            const isOpen = Boolean(expandedSections[sec.key]);
            const correctedCount = sec.models.filter((m) => Boolean(m[3])).length;

            return (
              <div
                key={sec.key}
                className="border border-slate-200 rounded-2xl overflow-hidden bg-white"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(sec.key)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 bg-slate-50/70 hover:bg-slate-100/70 transition text-right cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-black text-xs ${
                        sec.s === "s1"
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {sec.s === "s1" ? "د1" : "د2"}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-slate-900 leading-snug">
                        {sec.t}
                      </h3>
                      <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {sec.models.length} نموذج
                        {correctedCount > 0 ? ` · ${correctedCount} مرفقة بالتصحيح` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="text-slate-500 shrink-0">
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="divide-y divide-slate-100">
                    {sec.models.map(([label, pdfId, wordId, corrId], mIdx) => {
                      const baseName = `${sec.t} - ${label}`;
                      const pdfDownloadUrl = pdfId
                        ? buildInternalExamFileUrl(pdfId, `${baseName} PDF`, false)
                        : "";
                      const pdfPreviewUrl = pdfId
                        ? buildInternalExamFileUrl(pdfId, `${baseName} PDF`, true)
                        : "";
                      const wordDownloadUrl = wordId
                        ? buildInternalExamFileUrl(wordId, `${baseName} Word`, false)
                        : "";
                      const corrDownloadUrl = corrId
                        ? buildInternalExamFileUrl(corrId, `${baseName} التصحيح`, false)
                        : "";
                      const corrPreviewUrl = corrId
                        ? buildInternalExamFileUrl(corrId, `${baseName} التصحيح`, true)
                        : "";

                      return (
                        <div
                          key={`${sec.key}_${mIdx}`}
                          className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 text-xs font-black flex items-center justify-center tabular-nums shrink-0">
                              {mIdx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-black text-slate-900 truncate">
                                {label}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {currentBank?.sub} ·{" "}
                                {sec.s === "s1" ? "الدورة الأولى" : "الدورة الثانية"}
                                {corrId ? " · متوفر مع التصحيح" : ""}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {/* Internal Preview PDF */}
                            {pdfId && (
                              <button
                                type="button"
                                onClick={() =>
                                  setActivePreview({
                                    title: baseName,
                                    previewUrl: pdfPreviewUrl,
                                    downloadUrl: pdfDownloadUrl,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer whitespace-nowrap"
                                title="معاينة الفرض مباشرة داخل بروف بريس"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>معاينة</span>
                              </button>
                            )}

                            {/* Direct Internal PDF Download */}
                            {pdfId && (
                              <a
                                href={pdfDownloadUrl}
                                download
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition whitespace-nowrap no-underline shadow-2xs"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>تحميل PDF</span>
                              </a>
                            )}

                            {/* Direct Internal Word Download */}
                            {wordId && (
                              <a
                                href={wordDownloadUrl}
                                download
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition whitespace-nowrap no-underline shadow-2xs"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>تحميل Word</span>
                              </a>
                            )}

                            {/* Direct Internal Correction Download & Preview */}
                            {corrId && (
                              <div className="inline-flex items-center rounded-xl overflow-hidden border border-emerald-300 bg-emerald-50">
                                <a
                                  href={corrDownloadUrl}
                                  download
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-emerald-900 hover:bg-emerald-600 hover:text-white text-xs font-black transition whitespace-nowrap no-underline"
                                >
                                  <FileCheck2 className="w-3.5 h-3.5" />
                                  <span>التصحيح</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActivePreview({
                                      title: `${baseName} — عناصر التصحيح`,
                                      previewUrl: corrPreviewUrl,
                                      downloadUrl: corrDownloadUrl,
                                      isCorrection: true,
                                    })
                                  }
                                  className="px-2 py-1.5 border-r border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                                  title="معاينة التصحيح داخلياً"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Internal In-App PDF Preview Modal (Zero external navigation) */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl w-full max-w-5xl h-[90vh] shadow-2xl overflow-hidden flex flex-col border border-slate-200">
            <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {activePreview.isCorrection ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <FileText className="w-5 h-5 text-amber-300 shrink-0" />
                )}
                <h4 className="text-sm font-black truncate">{activePreview.title}</h4>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activePreview.downloadUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black no-underline whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل مباشر</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title="إغلاق المعاينة"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 relative">
              <iframe
                src={activePreview.previewUrl}
                title={activePreview.title}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
