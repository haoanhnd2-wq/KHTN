import { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  Presentation,
  FolderOpen,
  Copy,
  CheckCircle2,
} from 'lucide-react';
import type { GradeLevel, StudioTab } from './types/curriculum';
import {
  DEFAULT_THEME_CONFIG,
  getReadableOnColor,
  isStudioDarkSurface,
  type StudioThemeConfig,
} from './types/theme';
import { GRADES, getLessonById, getLessonsByGrade } from './data/lessons';
import { generateSlidesForLesson } from './data/slideGenerator';
import { generateExamForLesson } from './data/examGenerator';
import { ChemistryLab3D } from './components/ChemistryLab3D';
import { SlideDeckView } from './components/SlideDeckView';
import { ExamDocumentView } from './components/ExamDocumentView';
import { ThemeStudioPanel } from './components/ThemeStudioPanel';
import {
  DRIVE_FOLDER_NAME,
  DRIVE_FOLDER_URL,
  copyRichHtmlForGoogleWorkspace,
  downloadGoogleFormsCsv,
  stripHtml,
} from './utils/exportUtils';

const NAV_TABS: { id: StudioTab; label: string; shortLabel: string; icon: typeof FlaskConical }[] = [
  { id: 'lab3d', label: 'Phòng thí nghiệm ảo 3D', shortLabel: 'Lab 3D', icon: FlaskConical },
  { id: 'slides', label: 'Bài giảng Slide (26)', shortLabel: 'Bài giảng Slide', icon: Presentation },
  { id: 'exam15', label: 'Đề kiểm tra 15 phút', shortLabel: 'Đề 15 phút', icon: ClipboardCheck },
  { id: 'exam45', label: 'Đề kiểm tra 45 phút', shortLabel: 'Đề 45 phút', icon: FileText },
];

const THEME_STORAGE_KEY = 'khtn_tv1_studio_theme_v1';

export default function App() {
  // Start immediately on Grade 8 Acid-Base Titration 3D Lab for an instant visual showcase!
  const [grade, setGrade] = useState<GradeLevel>(8);
  const [lessonId, setLessonId] = useState<string>('khtn8-ph-acid-base');
  const [activeTab, setActiveTab] = useState<StudioTab>('lab3d');
  const [toast, setToast] = useState<string | null>(null);
  const [themeConfig, setThemeConfig] = useState<StudioThemeConfig>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_THEME_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_THEME_CONFIG;
  });

  useEffect(() => {
    try {
      const toStore = { ...themeConfig, bgImageDataUrl: null }; // keep localStorage small
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // ignore quota errors
    }
    const root = document.documentElement;
    root.style.setProperty('--studio-primary', themeConfig.primary);
    root.style.setProperty('--studio-secondary', themeConfig.secondary);
    root.style.setProperty('--studio-accent', themeConfig.accent);
    root.style.setProperty('--studio-text', themeConfig.presentationPrintMode ? '#0F172A' : themeConfig.textColor);
    root.style.setProperty('--studio-on-primary', getReadableOnColor(themeConfig.primary));
    document.body.classList.toggle('presentation-print-mode', themeConfig.presentationPrintMode);
  }, [themeConfig]);

  const isDark = isStudioDarkSurface(themeConfig);

  const lessonsInGrade = useMemo(() => getLessonsByGrade(grade), [grade]);
  const currentLesson = useMemo(() => getLessonById(lessonId), [lessonId]);
  const slides = useMemo(() => generateSlidesForLesson(currentLesson), [currentLesson]);
  const exam15 = useMemo(() => generateExamForLesson(currentLesson, '15'), [currentLesson]);
  const exam45 = useMemo(() => generateExamForLesson(currentLesson, '45'), [currentLesson]);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const handleSelectGrade = (newGrade: GradeLevel) => {
    setGrade(newGrade);
    const list = getLessonsByGrade(newGrade);
    if (list.length > 0) {
      setLessonId(list[0].id);
    }
  };

  const handleQuickCopyWorkspace = async () => {
    const html = `<h2>${currentLesson.title} (KHTN ${currentLesson.grade} – KNTT)</h2><p><b>Trường THCS Trường Vinh 1, Nghệ An</b></p><p><b>Phương trình:</b> ${currentLesson.lab.equationHtml}</p><p><b>Hiện tượng:</b> ${currentLesson.lab.observation}</p><p><b>Giải thích:</b> ${currentLesson.lab.explanation}</p><h3>Mục tiêu YCCĐ</h3><ul>${currentLesson.objectives.map((o) => `<li>${o}</li>`).join('')}</ul>`;
    const plain = `${currentLesson.title} (KHTN ${currentLesson.grade})\nPT: ${stripHtml(currentLesson.lab.equationHtml)}\nHiện tượng: ${currentLesson.lab.observation}\nGiải thích: ${currentLesson.lab.explanation}`;
    const ok = await copyRichHtmlForGoogleWorkspace(html, plain);
    showNotice(
      ok
        ? 'Đã sao chép tóm tắt bài học & thí nghiệm — dán vào Google Docs / Slides!'
        : 'Không thể sao chép tự động.'
    );
  };

  const bgClassName = themeConfig.presentationPrintMode
    ? 'bg-white text-slate-900'
    : themeConfig.bgMode === 'darklab'
      ? 'bg-dark-studio text-slate-100'
      : themeConfig.bgMode === 'glass'
        ? 'bg-glass-gradient text-slate-900'
        : themeConfig.bgMode === 'grid'
          ? 'bg-science-grid text-slate-900'
          : themeConfig.bgMode === 'molecular'
            ? 'bg-molecular-pattern text-slate-900'
            : isDark
              ? 'bg-dark-studio text-slate-100'
              : 'bg-slate-50 text-slate-900';

  const headerClass = isDark
    ? 'border-slate-800 bg-slate-950/95 text-slate-100'
    : 'border-slate-200 bg-white/95 text-slate-900';

  return (
    <div className={`relative min-h-screen transition-colors ${bgClassName}`}>
      {/* Custom Uploaded Background Layer with live Opacity & Blur */}
      {!themeConfig.presentationPrintMode && themeConfig.bgMode === 'image' && themeConfig.bgImageDataUrl && (
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${themeConfig.bgImageDataUrl})`,
            opacity: themeConfig.bgOpacity / 100,
            filter: `blur(${themeConfig.bgBlur}px)`,
          }}
        />
      )}

      {/* Clean Single-Row Top Bar (3 balanced zones) */}
      <header className={`no-print sticky top-0 z-30 border-b ${headerClass}`}>
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-6 px-4 md:px-6">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('lab3d')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 text-left text-base font-bold tracking-tight md:text-lg"
          >
            <Atom className="h-5 w-5" style={{ color: themeConfig.primary }} />
            <span>KHTN-Hóa Học 3D Studio</span>
          </button>

          {/* Zone 2: 4 Clean Navigation Tabs */}
          <nav className="hidden items-center gap-6 md:flex" aria-label="Điều hướng chính">
            {NAV_TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative whitespace-nowrap shrink-0 py-5 text-sm font-medium transition-colors ${
                    active ? 'font-semibold' : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  style={active ? { color: isDark ? themeConfig.accent : themeConfig.primary } : undefined}
                >
                  {t.shortLabel}
                  {active && (
                    <span
                      className="absolute right-0 bottom-0 left-0 h-0.5"
                      style={{ backgroundColor: isDark ? themeConfig.accent : themeConfig.primary }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Drive Folder Link) */}
          <a
            href={DRIVE_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: themeConfig.primary,
              color: getReadableOnColor(themeConfig.primary),
            }}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Kho {DRIVE_FOLDER_NAME}</span>
            <ExternalLink className="h-3 w-3 opacity-80" />
          </a>
        </div>
      </header>

      {/* Mobile Tab Strip */}
      <div className="no-print border-b border-slate-200 bg-white px-3 py-2 md:hidden">
        <div className="thin-scroll flex gap-1.5 overflow-x-auto">
          {NAV_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  active ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto max-w-[1380px] space-y-5 px-4 py-5 md:px-6 md:py-6">
        {/* Compact Curriculum Selector & Google Workspace Bar */}
        <section className="no-print rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Grade Selector + Lesson Dropdown */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0" role="tablist" aria-label="Chọn khối lớp">
                {GRADES.map((g) => (
                  <button
                    key={g.grade}
                    type="button"
                    role="tab"
                    aria-selected={grade === g.grade}
                    onClick={() => handleSelectGrade(g.grade)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      grade === g.grade
                        ? 'bg-white text-sky-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <label className="flex min-w-0 flex-1 items-center gap-2 sm:min-w-[320px]">
                <BookOpen className="h-4 w-4 shrink-0 text-sky-700" />
                <select
                  value={currentLesson.id}
                  onChange={(e) => setLessonId(e.target.value)}
                  className="w-full cursor-pointer truncate rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 hover:border-sky-600 focus:border-sky-700 focus:outline-none"
                  aria-label="Chọn bài học"
                >
                  {lessonsInGrade.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.lessonNumber}: {l.shortTitle} ({l.chapter})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Google Workspace Quick Toolbar */}
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
              <button
                type="button"
                onClick={handleQuickCopyWorkspace}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <Copy className="h-3.5 w-3.5 text-sky-700" />
                <span>Chuẩn bị Docs / Slides</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadGoogleFormsCsv(exam45);
                  showNotice('Đã xuất CSV câu hỏi Google Forms cho bài học hiện tại!');
                }}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                <span>CSV Google Forms</span>
              </button>
            </div>
          </div>

          {/* Quiet Editorial Lesson Metadata Line (Zero Pills) */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Trường THCS Trường Vinh 1 (Nghệ An)</span>
            <span aria-hidden="true">·</span>
            <span>Bộ sách Kết nối tri thức với cuộc sống</span>
            <span aria-hidden="true">·</span>
            <span>{currentLesson.chapter}</span>
            <span aria-hidden="true">·</span>
            <span>{currentLesson.periods} tiết học</span>
            <span aria-hidden="true">·</span>
            <span>{slides.length} slides giảng dạy</span>
          </div>
        </section>

        {/* Collapsible Theme & Visual Studio Panel */}
        <ThemeStudioPanel
          config={themeConfig}
          isDark={isDark}
          onChange={setThemeConfig}
          onNotify={showNotice}
        />

        {/* Active Studio Module */}
        {activeTab === 'lab3d' && (
          <div className="space-y-6">
            <ChemistryLab3D
              lab={currentLesson.lab}
              lessonTitle={currentLesson.title}
              grade={currentLesson.grade}
              visualSettings={{
                bgMode: themeConfig.presentationPrintMode ? 'sky' : themeConfig.labBgMode,
                lightIntensity: themeConfig.labLightIntensity,
                glow: themeConfig.labGlow,
                glassOpacity: themeConfig.labGlassOpacity,
                solutionColor: themeConfig.labSolutionColor,
                precipitateColor: themeConfig.labPrecipitateColor,
                primaryColor: themeConfig.primary,
              }}
            />

            {/* Companion Quick-Jump Banner to Slides & Exams */}
            <section className="no-print grid grid-cols-1 gap-4 md:grid-cols-3">
              <button
                type="button"
                onClick={() => setActiveTab('slides')}
                className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-sky-400 hover:bg-sky-50/40"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-sky-700">
                  <span>Bài giảng điện tử</span>
                  <Presentation className="h-4 w-4" />
                </div>
                <p className="mt-1.5 text-base font-bold text-slate-900">
                  Mở {slides.length} slides tương tác
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Sơ đồ SVG trực quan, ghi chú giáo viên, trình chiếu toàn màn hình & in PDF ngang.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('exam15')}
                className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-sky-400 hover:bg-sky-50/40"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-sky-700">
                  <span>Kiểm tra thường xuyên</span>
                  <ClipboardCheck className="h-4 w-4" />
                </div>
                <p className="mt-1.5 text-base font-bold text-slate-900">
                  Đề kiểm tra 15 phút
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Ma trận, đặc tả, đề chuẩn NĐ 30/2020 & đáp án chi tiết. Xuất Word và CSV Forms.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('exam45')}
                className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-sky-400 hover:bg-sky-50/40"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-sky-700">
                  <span>Kiểm tra định kì</span>
                  <FileText className="h-4 w-4" />
                </div>
                <p className="mt-1.5 text-base font-bold text-slate-900">
                  Đề kiểm tra 45 phút
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Đầy đủ TNKQ, Đúng/Sai, Trả lời ngắn & Tự luận theo Thông tư 22/2021/TT-BGDĐT.
                </p>
              </button>
            </section>
          </div>
        )}

        {activeTab === 'slides' && (
          <SlideDeckView
            lesson={currentLesson}
            slides={slides}
            themeConfig={themeConfig}
            isDark={isDark}
            onChangeVisualStyle={(style) =>
              setThemeConfig((prev) => ({ ...prev, slideVisualStyle: style }))
            }
            onNotify={showNotice}
          />
        )}

        {activeTab === 'exam15' && (
          <ExamDocumentView exam={exam15} onNotify={showNotice} />
        )}

        {activeTab === 'exam45' && (
          <ExamDocumentView exam={exam45} onNotify={showNotice} />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className={`no-print relative z-10 mt-10 border-t py-5 ${isDark ? 'border-slate-800 bg-slate-950/90 text-slate-400' : 'border-slate-200 bg-white/95 text-slate-500'}`}>
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-2 px-4 text-xs sm:flex-row md:px-6">
          <span>
            KHTN-Hóa Học 3D Studio · Tổ Khoa học Tự nhiên – Trường THCS Trường Vinh 1, Nghệ An
          </span>
          <a
            href={DRIVE_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:underline"
            style={{ color: isDark ? themeConfig.accent : themeConfig.primary }}
          >
            Nguồn học liệu Google Drive: {DRIVE_FOLDER_NAME}
          </a>
        </div>
      </footer>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg border border-sky-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
