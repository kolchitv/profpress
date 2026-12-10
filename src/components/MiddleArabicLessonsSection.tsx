import React, { useState, useMemo } from "react";
import {
  BookOpen,
  Download,
  Eye,
  FileText,
  Printer,
  Search,
  Sparkles,
  X,
  Presentation,
  FileCheck2,
  Check,
  Copy,
} from "lucide-react";
import {
  getMiddleLessonsByLevel,
  getMiddleLessonsStats,
  MiddleArabicLessonItem,
  MiddleLessonFile,
} from "../data/middleArabicLessonsData";

interface MiddleArabicLessonsSectionProps {
  levelId: string;
  levelTitle: string;
  selectedSubjectFilter?: string;
}

export const MiddleArabicLessonsSection: React.FC<MiddleArabicLessonsSectionProps> = ({
  levelId,
  levelTitle,
  selectedSubjectFilter = "الكل",
}) => {
  const allLessons = useMemo(() => getMiddleLessonsByLevel(levelId), [levelId]);
  const stats = useMemo(() => getMiddleLessonsStats(levelId), [levelId]);

  const [trackFilter, setTrackFilter] = useState<"all" | "general" | "pioneer">("all");
  const [componentFilter, setComponentFilter] = useState<string>("الكل");
  const [textbookFilter, setTextbookFilter] = useState<string>("الكل");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(12);

  const [readingLesson, setReadingLesson] = useState<MiddleArabicLessonItem | null>(null);
  const [previewPdf, setPreviewPdf] = useState<{ title: string; url: string; downloadUrl: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // If parent page explicitly filters to a non-Arabic subject, hide cleanly
  const isHiddenBySubject =
    selectedSubjectFilter !== "الكل" &&
    !selectedSubjectFilter.includes("العربية") &&
    !selectedSubjectFilter.toLowerCase().includes("arab");

  const availableComponents = useMemo(() => {
    const set = new Set<string>();
    allLessons.forEach((l) => {
      if (l.component) set.add(l.component);
    });
    return ["الكل", ...Array.from(set)];
  }, [allLessons]);

  const availableTextbooks = useMemo(() => {
    const set = new Set<string>();
    allLessons.forEach((l) => {
      if (l.textbook) set.add(l.textbook);
    });
    return ["الكل", ...Array.from(set)];
  }, [allLessons]);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLessons.filter((item) => {
      if (trackFilter !== "all" && item.track !== trackFilter) return false;
      if (componentFilter !== "الكل" && item.component !== componentFilter) return false;
      if (textbookFilter !== "الكل" && item.textbook !== textbookFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.component} ${item.textbook} ${item.pioneerTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allLessons, trackFilter, componentFilter, textbookFilter, searchQuery]);

  if (allLessons.length === 0 || isHiddenBySubject) {
    return null;
  }

  const buildDownloadUrl = (file: MiddleLessonFile, lessonTitle: string, preview = false) => {
    const params = new URLSearchParams();
    params.set("name", `${lessonTitle} - بروف بريس`);
    if (preview) params.set("preview", "1");
    return `/api/middle-lesson-file/${encodeURIComponent(file.fileName)}?${params.toString()}`;
  };

  const handleCopyLessonText = async (lesson: MiddleArabicLessonItem) => {
    try {
      const text = `${lesson.title}\n${lesson.textbook} · ${lesson.component}\n\n${lesson.content || lesson.description}`;
      await navigator.clipboard.writeText(text);
      setCopiedId(lesson.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      aria-label={`دروس وجذاذات اللغة العربية — ${levelTitle}`}
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs space-y-5"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700">
            <span>بنك دروس السلك الإعدادي</span>
            <span>·</span>
            <span className="tabular-nums">{stats.totalLessons} درس وجذاذة</span>
            <span>·</span>
            <span className="tabular-nums">{stats.filesCount} ملف PDF وWord وPPTX</span>
            <span>·</span>
            <span>تحميل ومعاينة داخل بروف بريس</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            دروس وجذاذات اللغة العربية — {levelTitle} (التعليم العام ومدارس الريادة)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            ملخصات منظمة للنصوص القرائية، الدرس اللغوي، التعبير والإنشاء، التطبيقات الكتابية، ودروس التدريس الصريح لمؤسسات الريادة جاهزة للقراءة والطباعة والتحميل المباشر.
          </p>
        </div>

        {/* Track Segmented Control */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start lg:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setTrackFilter("all");
              setVisibleCount(12);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer whitespace-nowrap tabular-nums ${
              trackFilter === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            الكل ({stats.totalLessons})
          </button>
          <button
            type="button"
            onClick={() => {
              setTrackFilter("general");
              setVisibleCount(12);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer whitespace-nowrap tabular-nums ${
              trackFilter === "general"
                ? "bg-emerald-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            التعليم العام ({stats.generalCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setTrackFilter("pioneer");
              setVisibleCount(12);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer whitespace-nowrap tabular-nums ${
              trackFilter === "pioneer"
                ? "bg-blue-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            مدارس الريادة ({stats.pioneerCount})
          </button>
        </div>
      </div>

      {/* Filters & Instant Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(12);
            }}
            placeholder="ابحث بعنوان الدرس (مثال: اسم الفاعل، الإضافة، النص القرائي، الحجاج)..."
            className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-600 rounded-xl pr-9 pl-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute left-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="مسح البحث"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-4">
          <select
            value={componentFilter}
            onChange={(e) => {
              setComponentFilter(e.target.value);
              setVisibleCount(12);
            }}
            className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3 py-2 font-bold text-slate-800 focus:outline-none"
          >
            {availableComponents.map((comp) => (
              <option key={comp} value={comp}>
                المكون: {comp}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={textbookFilter}
            onChange={(e) => {
              setTextbookFilter(e.target.value);
              setVisibleCount(12);
            }}
            className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-600 rounded-xl px-3 py-2 font-bold text-slate-800 focus:outline-none"
          >
            {availableTextbooks.map((book) => (
              <option key={book} value={book}>
                المرجع: {book}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
        <span className="tabular-nums">
          عرض {Math.min(visibleCount, filteredLessons.length)} من أصل {filteredLessons.length} درس
        </span>
        {(searchQuery || componentFilter !== "الكل" || textbookFilter !== "الكل" || trackFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setComponentFilter("الكل");
              setTextbookFilter("الكل");
              setTrackFilter("all");
              setVisibleCount(12);
            }}
            className="text-rose-700 hover:text-rose-800 cursor-pointer"
          >
            إعادة تعيين التصفية
          </button>
        )}
      </div>

      {/* Lessons Cards Grid */}
      {filteredLessons.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-2">
          <p className="text-sm font-black text-slate-800">لا توجد دروس مطابقة لخيارات البحث الحالية</p>
          <p className="text-xs text-slate-500">جرّب تغيير الكلمة المفتاحية أو إعادة تعيين الفلاتر.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLessons.slice(0, visibleCount).map((lesson) => {
            const pdfFile = lesson.files.find((f) => f.format === "PDF");
            return (
              <article
                key={lesson.id}
                className="bg-white border border-slate-200 hover:border-emerald-400 rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition shadow-2xs hover:shadow-sm"
              >
                <div className="space-y-2">
                  {/* Metadata Line (Zero static pill clutter) */}
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span
                      className={
                        lesson.track === "pioneer" ? "text-blue-700" : "text-emerald-700"
                      }
                    >
                      {lesson.component}
                    </span>
                    <span className="text-slate-500 truncate max-w-[55%]">{lesson.textbook}</span>
                  </div>

                  <h3 className="text-sm font-black text-slate-900 leading-snug line-clamp-2">
                    {lesson.title}
                  </h3>

                  {lesson.pioneerTag && (
                    <div className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{lesson.pioneerTag}</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {lesson.description}
                  </p>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  {/* Direct Internal File Downloads (PDF / WORD / PPTX) */}
                  {lesson.files.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {lesson.files.map((file) => {
                        const isPdf = file.format === "PDF";
                        const isPpt = file.format === "PPTX";
                        return (
                          <a
                            key={file.fileName}
                            href={buildDownloadUrl(file, lesson.title, false)}
                            download
                            className={`flex-1 min-w-[78px] px-2.5 py-1.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition whitespace-nowrap ${
                              isPdf
                                ? "bg-rose-50 hover:bg-rose-600 text-rose-800 hover:text-white border border-rose-200"
                                : isPpt
                                ? "bg-amber-50 hover:bg-amber-600 text-amber-900 hover:text-white border border-amber-200"
                                : "bg-blue-50 hover:bg-blue-700 text-blue-800 hover:text-white border border-blue-200"
                            }`}
                          >
                            {isPpt ? (
                              <Presentation className="w-3.5 h-3.5 shrink-0" />
                            ) : isPdf ? (
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>{file.format}</span>
                            <Download className="w-3 h-3 shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  )}

                  {/* Read & Print + Inline PDF Preview */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setReadingLesson(lesson)}
                      className="flex-1 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>قراءة وطباعة الدرس</span>
                    </button>

                    {pdfFile && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewPdf({
                            title: lesson.title,
                            url: buildDownloadUrl(pdfFile, lesson.title, true),
                            downloadUrl: buildDownloadUrl(pdfFile, lesson.title, false),
                          })
                        }
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2 px-2.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
                        title="معاينة ملف PDF داخل الموقع"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {filteredLessons.length > visibleCount && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 18)}
            className="bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-300 hover:border-emerald-300 font-black px-6 py-2.5 rounded-xl text-xs transition cursor-pointer tabular-nums"
          >
            عرض المزيد من الدروس (+18) · المتبقي {filteredLessons.length - visibleCount} درس
          </button>
        </div>
      )}

      {/* Internal Lesson Reader & A4 Print Modal */}
      {readingLesson && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={() => setReadingLesson(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50">
              <div className="space-y-1 min-w-0">
                <div className="text-xs font-bold text-emerald-700 flex flex-wrap items-center gap-1.5">
                  <span>{levelTitle}</span>
                  <span>·</span>
                  <span>{readingLesson.component}</span>
                  <span>·</span>
                  <span>{readingLesson.textbook}</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  {readingLesson.title}
                </h3>
                {readingLesson.pioneerTag && (
                  <p className="text-xs font-bold text-blue-700">{readingLesson.pioneerTag}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setReadingLesson(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer shrink-0"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm leading-relaxed text-slate-800">
              {readingLesson.content ? (
                <div className="whitespace-pre-line font-medium">{readingLesson.content}</div>
              ) : (
                <p>{readingLesson.description}</p>
              )}

              {readingLesson.files.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-black text-slate-900">
                    الملفات الجاهزة للتحميل المباشر (داخل بروف بريس):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {readingLesson.files.map((file) => (
                      <a
                        key={file.fileName}
                        href={buildDownloadUrl(file, readingLesson.title, false)}
                        download
                        className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black px-4 py-2 rounded-xl inline-flex items-center gap-1.5 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>تحميل {file.label} ({file.format})</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyLessonText(readingLesson)}
                  className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copiedId === readingLesson.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>تم نسخ الملخص</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ النص</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-black px-4 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setReadingLesson(null)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-2 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Internal PDF Inline Preview Modal */}
      {previewPdf && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={() => setPreviewPdf(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3.5 sm:p-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <h3 className="text-sm font-black text-slate-900 truncate">{previewPdf.title}</h3>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewPdf.downloadUrl}
                  download
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewPdf(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
                  aria-label="إغلاق المعاينة"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={previewPdf.url}
              title={previewPdf.title}
              className="w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </section>
  );
};
