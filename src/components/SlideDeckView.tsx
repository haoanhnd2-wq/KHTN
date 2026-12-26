import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Printer,
  FileDown,
  Copy,
  StickyNote,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import type { LessonData, SlideItem } from '../types/curriculum';
import type { SlideVisualStyle, StudioThemeConfig } from '../types/theme';
import { getReadableOnColor } from '../types/theme';
import { SlideVisualSvg } from './SlideVisualSvg';
import {
  copyRichHtmlForGoogleWorkspace,
  downloadSlidesAsWord,
  stripHtml,
  triggerPrint,
} from '../utils/exportUtils';

interface SlideDeckViewProps {
  lesson: LessonData;
  slides: SlideItem[];
  themeConfig: StudioThemeConfig;
  isDark: boolean;
  onChangeVisualStyle: (style: SlideVisualStyle) => void;
  onNotify: (msg: string) => void;
}

export const SlideDeckView: React.FC<SlideDeckViewProps> = ({
  lesson,
  slides,
  themeConfig,
  isDark,
  onChangeVisualStyle,
  onNotify,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [revealedQuizSlides, setRevealedQuizSlides] = useState<Record<number, boolean>>({});
  const deckRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCurrentIdx(0);
    setRevealedQuizSlides({});
  }, [lesson.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setCurrentIdx((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slides.length]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && deckRef.current) {
        await deckRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      onNotify('Trình duyệt không cho phép toàn màn hình trong khung nhúng.');
    }
  };

  const slide = slides[currentIdx] ?? slides[0];
  const progressPct = Math.round(((currentIdx + 1) / slides.length) * 100);
  const isRevealed = Boolean(revealedQuizSlides[slide.index]);

  const handleCopyForSlides = async () => {
    const html = slides
      .map(
        (s) =>
          `<h3>Slide ${s.index}/${slides.length} [${s.stage}]: ${s.title}</h3>${
            s.subtitle ? `<p><i>${s.subtitle}</i></p>` : ''
          }${s.formulaHtml ? `<p><b>${s.formulaHtml}</b></p>` : ''}<ul>${s.bullets
            .map((b) => `<li>${b}</li>`)
            .join('')}</ul><p><small>Ghi chú GV: ${s.speakerNotes}</small></p><hr/>`
      )
      .join('');
    const plain = slides
      .map(
        (s) =>
          `SLIDE ${s.index}/${slides.length} (${s.stage}) - ${s.title}\n${s.bullets
            .map((b) => `- ${stripHtml(b)}`)
            .join('\n')}\nGhi chú GV: ${s.speakerNotes}`
      )
      .join('\n\n---\n\n');

    const ok = await copyRichHtmlForGoogleWorkspace(html, plain);
    onNotify(ok ? 'Đã sao chép toàn bộ 26 slides — sẵn sàng dán vào Google Slides / Docs!' : 'Không thể sao chép tự động.');
  };

  return (
    <div className="space-y-5">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3 text-sm text-slate-700">
          <span className="font-semibold text-slate-900">
            Slide <span className="font-mono tabular-nums">{slide.index}</span> /{' '}
            <span className="font-mono tabular-nums">{slides.length}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-sky-700 font-medium">{slide.stage}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-xs text-slate-500">Tiến trình {progressPct}%</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Inline Visual Style Switcher ("Đổi phong cách ảnh") */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Đổi phong cách ảnh">
            {(
              [
                ['glossy3d', '3D bóng'],
                ['textbook', 'SGK phẳng'],
                ['chalkboard', 'Bảng phấn'],
              ] as [SlideVisualStyle, string][]
            ).map(([styleId, label]) => (
              <button
                key={styleId}
                type="button"
                onClick={() => onChangeVisualStyle(styleId)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  themeConfig.slideVisualStyle === styleId
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <StickyNote className="h-3.5 w-3.5 text-amber-600" />
            <span>{showNotes ? 'Ẩn ghi chú GV' : 'Hiện ghi chú GV'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyForSlides}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5 text-sky-700" />
            <span>Sao chép Google Slides</span>
          </button>
          <button
            type="button"
            onClick={() => {
              downloadSlidesAsWord(lesson.shortTitle, lesson.grade, slides);
              onNotify('Đang tải file giáo án trình chiếu (.doc khổ ngang)...');
            }}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileDown className="h-3.5 w-3.5 text-blue-700" />
            <span>Xuất Slide (.doc)</span>
          </button>
          <button
            type="button"
            onClick={() => triggerPrint('landscape')}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>In / PDF ngang</span>
          </button>
        </div>
      </div>

      {/* Main Presentation Stage */}
      <div
        ref={deckRef}
        className={`no-print flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${
          isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none p-8' : 'min-h-[480px]'
        }`}
      >
        {/* Top Progress Strip */}
        <div className="h-1.5 w-full bg-slate-100">
          <div
            className="h-full bg-sky-700 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Slide Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 p-6 md:p-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-700">
              <span>{slide.stage}</span>
              <span aria-hidden="true">·</span>
              <span>KHTN {lesson.grade} (KNTT)</span>
              <span aria-hidden="true">·</span>
              <span>Slide {slide.index}/{slides.length}</span>
            </div>

            <div>
              <h2 className="text-balance text-2xl font-bold leading-snug text-slate-900 md:text-3xl">
                {slide.title}
              </h2>
              {slide.subtitle && (
                <p className="mt-1.5 text-sm text-slate-600">{slide.subtitle}</p>
              )}
            </div>

            {slide.formulaHtml && (
              <div
                className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-center text-base font-semibold text-sky-950 md:text-lg"
                dangerouslySetInnerHTML={{ __html: slide.formulaHtml }}
              />
            )}

            {slide.comparison ? (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sky-50 text-sky-950">
                    <tr>
                      <th className="border-b border-slate-200 px-3 py-2 font-semibold">Tiêu chí</th>
                      <th className="border-b border-slate-200 px-3 py-2 font-semibold">{slide.comparison.colAHeader}</th>
                      <th className="border-b border-slate-200 px-3 py-2 font-semibold">{slide.comparison.colBHeader}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slide.comparison.rows.map((r, i) => (
                      <tr key={i} className="border-b border-slate-100 last:border-b-0">
                        <td className="px-3 py-2 font-semibold text-slate-900">{r.criterion}</td>
                        <td className="px-3 py-2 text-slate-700">{r.colA}</td>
                        <td className="px-3 py-2 text-slate-700">{r.colB}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <ul className="space-y-2.5 text-sm leading-relaxed text-slate-800 md:text-[15px]">
                {slide.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-700" />
                    <span dangerouslySetInnerHTML={{ __html: b }} />
                  </li>
                ))}
              </ul>
            )}

            {/* Interactive Quiz Options on Practice Slides */}
            {slide.quizPreview && (
              <div className="space-y-2 pt-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {slide.quizPreview.options.map((opt, idx) => {
                    const correct = idx === slide.quizPreview!.correctIndex;
                    return (
                      <div
                        key={idx}
                        className={`rounded-lg border px-3 py-2 text-sm ${
                          isRevealed && correct
                            ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-900'
                            : 'border-slate-200 bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span className="mr-1.5 font-mono font-bold">
                          {['A', 'B', 'C', 'D'][idx]}.
                        </span>
                        {opt}
                        {isRevealed && correct && (
                          <CheckCircle2 className="ml-1.5 inline h-4 w-4 text-emerald-600" />
                        )}
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedQuizSlides((prev) => ({ ...prev, [slide.index]: !prev[slide.index] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{isRevealed ? 'Ẩn đáp án' : 'Hiện đáp án & Giải thích'}</span>
                </button>
                {isRevealed && (
                  <p className="text-xs leading-relaxed text-emerald-800">
                    <b>Giải thích:</b> {slide.quizPreview.explanation}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right Animated Scientific Vector Diagram */}
          <div className="flex flex-col items-center justify-center space-y-2 lg:col-span-5">
            <div
              className="aspect-[3/2] w-full overflow-hidden border border-slate-200 bg-sky-50/40 p-2 transition-all"
              style={{
                borderRadius: `${themeConfig.slideRadius}px`,
                filter: `saturate(${themeConfig.slideSaturation}%) contrast(${themeConfig.slideContrast}%)`,
                backgroundColor:
                  themeConfig.slideVisualStyle === 'chalkboard' ? '#1c2b22' : undefined,
              }}
            >
              <SlideVisualSvg
                type={slide.visualType}
                label={slide.visualCaption}
                visualStyle={themeConfig.slideVisualStyle}
                primaryColor={themeConfig.primary}
                secondaryColor={themeConfig.secondary}
                accentColor={themeConfig.accent}
              />
            </div>
            <p className={`text-center text-xs italic ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {slide.visualCaption}
            </p>
          </div>
        </div>

        {/* Controls Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trước</span>
            </button>
            <button
              type="button"
              disabled={currentIdx === slides.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(slides.length - 1, i + 1))}
              className="flex items-center gap-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-40"
              style={{
                backgroundColor: themeConfig.primary,
                color: getReadableOnColor(themeConfig.primary),
              }}
            >
              <span>Sau</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="hidden text-xs text-slate-500 sm:block">
            Dùng phím mũi tên ← / → để chuyển nhanh · Trường THCS Trường Vinh 1
          </p>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{isFullscreen ? 'Thoát' : 'Toàn màn hình'}</span>
          </button>
        </div>
      </div>

      {/* Teacher Speaker Notes */}
      {showNotes && (
        <div className="no-print rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
            <StickyNote className="h-3.5 w-3.5" />
            <span>Ghi chú cho giáo viên (Speaker Notes) · Slide {slide.index}</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-amber-950">{slide.speakerNotes}</p>
        </div>
      )}

      {/* Slide Navigation Strip (Quick Jump across all 26 slides) */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-3">
        <p className="mb-2 text-xs font-medium text-slate-600">
          Danh sách nhanh toàn bộ {slides.length} slides (nhấn để chuyển trang)
        </p>
        <div className="thin-scroll flex gap-2 overflow-x-auto pb-1">
          {slides.map((s, idx) => (
            <button
              key={s.index}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`min-w-[140px] shrink-0 rounded-lg border px-3 py-2 text-left transition-colors ${
                idx === currentIdx
                  ? 'border-sky-700 bg-sky-50 text-sky-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span className="font-mono tabular-nums">#{s.index}</span>
                <span className="truncate pl-1">{s.stage}</span>
              </div>
              <p className="mt-0.5 truncate text-xs font-semibold">{s.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Hidden Print-All-Slides Container for Landscape PDF */}
      <div className="print-only">
        {slides.map((s) => (
          <div key={s.index} className="print-slide-sheet">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#0369a1', borderBottom: '1px solid #cbd5e1', paddingBottom: '6px' }}>
              <span>KHTN {lesson.grade} (KNTT) · {lesson.lessonNumber}: {lesson.shortTitle}</span>
              <span>Slide {s.index}/{slides.length} · {s.stage}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 0.9fr', gap: '18px', margin: '18px 0', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '6px', color: '#0f172a' }}>{s.title}</h2>
                {s.subtitle && <p style={{ fontSize: '13px', color: '#475569', marginBottom: '10px' }}>{s.subtitle}</p>}
                {s.formulaHtml && (
                  <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '8px', textAlign: 'center', fontWeight: 'bold', marginBottom: '10px' }} dangerouslySetInnerHTML={{ __html: s.formulaHtml }} />
                )}
                <ul style={{ paddingLeft: '18px', fontSize: '13px', lineHeight: 1.5 }}>
                  {s.bullets.map((b, i) => (
                    <li key={i} style={{ marginBottom: '5px' }} dangerouslySetInnerHTML={{ __html: b }} />
                  ))}
                </ul>
              </div>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: `${themeConfig.slideRadius}px`, padding: '8px', filter: `saturate(${themeConfig.slideSaturation}%) contrast(${themeConfig.slideContrast}%)` }}>
                <SlideVisualSvg
                  type={s.visualType}
                  label={s.visualCaption}
                  visualStyle={themeConfig.slideVisualStyle}
                  primaryColor={themeConfig.primary}
                  secondaryColor={themeConfig.secondary}
                  accentColor={themeConfig.accent}
                />
                <p style={{ textAlign: 'center', fontSize: '10px', color: '#64748b', marginTop: '4px' }}>{s.visualCaption}</p>
              </div>
            </div>
            <div style={{ fontSize: '11px', color: '#334155', borderTop: '1px solid #cbd5e1', paddingTop: '6px' }}>
              <b>Ghi chú GV:</b> {s.speakerNotes} — <i>Trường THCS Trường Vinh 1, Nghệ An</i>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
