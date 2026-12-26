import React, { useRef, useState } from 'react';
import {
  Palette,
  ChevronDown,
  ChevronUp,
  Upload,
  RotateCcw,
  Sun,
  Sparkles,
  Image as ImageIcon,
  SlidersHorizontal,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_THEME_CONFIG,
  PALETTE_PRESETS,
  type BackgroundMode,
  type LabBgMode,
  type SlideVisualStyle,
  type StudioThemeConfig,
} from '../types/theme';

interface ThemeStudioPanelProps {
  config: StudioThemeConfig;
  isDark: boolean;
  onChange: (next: StudioThemeConfig) => void;
  onNotify: (msg: string) => void;
}

type StudioSubTab = 'palette' | 'slides' | 'lab3d';

const BG_MODES: { id: BackgroundMode; label: string }[] = [
  { id: 'classroom', label: 'Nền sáng phòng học' },
  { id: 'darklab', label: 'Nền tối Lab 3D' },
  { id: 'glass', label: 'Gradient kính mờ' },
  { id: 'grid', label: 'Lưới tọa độ khoa học' },
  { id: 'molecular', label: 'Họa tiết phân tử mờ' },
  { id: 'image', label: 'Ảnh nền tùy chỉnh' },
];

const SLIDE_STYLES: { id: SlideVisualStyle; label: string; desc: string }[] = [
  { id: 'glossy3d', label: 'Minh họa 3D bóng bẩy', desc: 'Đổ bóng & chuyển sắc nổi khối' },
  { id: 'textbook', label: 'Sơ đồ SGK phẳng sắc nét', desc: 'Đường nét rõ ràng chuẩn in ấn' },
  { id: 'chalkboard', label: 'Phác thảo bảng phấn', desc: 'Nền xanh bảng, nét phấn trắng' },
];

const LAB_BG_MODES: { id: LabBgMode; label: string }[] = [
  { id: 'sky', label: 'Bầu trời sáng (Sky)' },
  { id: 'gradient', label: 'Gradient Studio' },
  { id: 'dark', label: 'Dark Studio' },
];

export const ThemeStudioPanel: React.FC<ThemeStudioPanelProps> = ({
  config,
  isDark,
  onChange,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [subTab, setSubTab] = useState<StudioSubTab>('palette');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const update = (patch: Partial<StudioThemeConfig>) => {
    onChange({ ...config, ...patch });
  };

  const applyPreset = (presetId: string) => {
    const preset = PALETTE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChange({
      ...config,
      paletteId: preset.id,
      primary: preset.primary,
      secondary: preset.secondary,
      accent: preset.accent,
      textColor: preset.text,
      presentationPrintMode: false,
      bgMode: preset.prefersDarkSurface ? 'darklab' : config.bgMode === 'darklab' ? 'classroom' : config.bgMode,
      labBgMode: preset.prefersDarkSurface ? 'dark' : config.labBgMode,
    });
    onNotify(`Đã áp dụng bảng màu "${preset.name}"`);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Vui lòng chọn đúng định dạng tệp hình ảnh (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        update({
          bgMode: 'image',
          bgImageDataUrl: result,
          presentationPrintMode: false,
        });
        onNotify('Đã tải ảnh nền tùy chỉnh thành công.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleReset = () => {
    onChange(DEFAULT_THEME_CONFIG);
    onNotify('Đã khôi phục giao diện mặc định Trường Vinh 1.');
  };

  const cardSurface = isDark
    ? 'border-slate-700/80 bg-slate-900/90 text-slate-100'
    : 'border-slate-200 bg-white/95 text-slate-900';

  const mutedText = isDark ? 'text-slate-300' : 'text-slate-600';
  const controlBg = isDark
    ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';

  const activePresetName =
    PALETTE_PRESETS.find((p) => p.id === config.paletteId)?.name ?? 'Tùy chỉnh tự do';

  return (
    <section
      className={`no-print overflow-hidden rounded-xl border transition-colors ${cardSurface}`}
      aria-label="Tùy chỉnh Giao diện và Nền"
    >
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <Palette className="h-4 w-4 shrink-0" style={{ color: config.primary }} />
          <span className="truncate text-sm font-semibold">
            Tùy chỉnh Giao diện &amp; Nền (Theme &amp; Visual Studio)
          </span>
          <span aria-hidden="true" className={`hidden sm:inline ${mutedText}`}>·</span>
          <span className={`hidden truncate text-xs sm:inline ${mutedText}`}>
            {config.presentationPrintMode ? 'Chế độ trình chiếu / In ấn' : activePresetName}
          </span>
          {open ? (
            <ChevronUp className={`h-4 w-4 shrink-0 ${mutedText}`} />
          ) : (
            <ChevronDown className={`h-4 w-4 shrink-0 ${mutedText}`} />
          )}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick color swatches preview */}
          <div className="hidden items-center gap-1 pr-1 sm:flex" aria-hidden="true">
            <span
              className="h-3.5 w-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: config.primary }}
            />
            <span
              className="h-3.5 w-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: config.secondary }}
            />
            <span
              className="h-3.5 w-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: config.accent }}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              const nextMode = !config.presentationPrintMode;
              update({ presentationPrintMode: nextMode });
              onNotify(
                nextMode
                  ? 'Đã bật chế độ trình chiếu / In ấn (nền trắng sạch, giữ màu nhấn).'
                  : 'Đã quay lại giao diện tùy chỉnh Studio.'
              );
            }}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              config.presentationPrintMode
                ? 'border-sky-700 bg-sky-700 text-white'
                : controlBg
            }`}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>
              {config.presentationPrintMode ? 'Đang ở chế độ In ấn' : 'Chế độ trình chiếu / In ấn'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${controlBg}`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{open ? 'Thu gọn' : 'Mở tùy chỉnh'}</span>
          </button>
        </div>
      </div>

      {/* Expandable Studio Drawer */}
      {open && (
        <div className={`border-t px-4 py-4 ${isDark ? 'border-slate-700/80' : 'border-slate-200'}`}>
          {/* Sub-navigation Tabs */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className={`flex flex-wrap items-center gap-1 rounded-lg p-1 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
              {(
                [
                  ['palette', 'Bảng màu & Nền', Palette],
                  ['slides', 'Phong cách Slide & Ảnh', ImageIcon],
                  ['lab3d', 'Ánh sáng & Màu Lab 3D', Sparkles],
                ] as [StudioSubTab, string, typeof Palette][]
              ).map(([id, label, Icon]) => {
                const active = subTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSubTab(id)}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? isDark
                          ? 'bg-slate-950 text-white shadow-sm'
                          : 'bg-white text-slate-900 shadow-sm'
                        : mutedText
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${controlBg}`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại mặc định</span>
            </button>
          </div>

          {/* ===== TAB 1: PALETTES & BACKGROUND ===== */}
          {subTab === 'palette' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Presets */}
              <div className="space-y-3 lg:col-span-5">
                <p className={`text-xs font-semibold ${mutedText}`}>Bảng màu chủ đạo (Presets)</p>
                <div className="grid grid-cols-1 gap-2">
                  {PALETTE_PRESETS.map((preset) => {
                    const selected = config.paletteId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.id)}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? isDark
                              ? 'border-sky-400 bg-slate-800'
                              : 'border-sky-700 bg-sky-50/70'
                            : isDark
                              ? 'border-slate-700 hover:bg-slate-800/70'
                              : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate text-xs font-semibold">{preset.name}</p>
                          <p className={`truncate text-[11px] ${mutedText}`}>{preset.description}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: preset.primary }} />
                          <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: preset.secondary }} />
                          <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: preset.accent }} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Color Pickers */}
                <div className="pt-1">
                  <p className={`mb-2 text-xs font-semibold ${mutedText}`}>Tùy chỉnh tự do (Color Pickers)</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(
                      [
                        ['primary', 'Màu chính'],
                        ['secondary', 'Màu phụ'],
                        ['accent', 'Màu nhấn'],
                        ['textColor', 'Màu chữ'],
                      ] as ['primary' | 'secondary' | 'accent' | 'textColor', string][]
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                          isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <input
                          type="color"
                          value={config[key]}
                          onChange={(e) =>
                            update({
                              paletteId: 'custom',
                              [key]: e.target.value,
                              presentationPrintMode: false,
                            })
                          }
                          className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <span className="truncate">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Background Studio */}
              <div className="space-y-3 lg:col-span-7">
                <p className={`text-xs font-semibold ${mutedText}`}>Nền ứng dụng (Background Studio)</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {BG_MODES.map((m) => {
                    const active = config.bgMode === m.id && !config.presentationPrintMode;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          if (m.id === 'image' && !config.bgImageDataUrl) {
                            fileInputRef.current?.click();
                            return;
                          }
                          update({ bgMode: m.id, presentationPrintMode: false });
                        }}
                        className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          active
                            ? isDark
                              ? 'border-sky-400 bg-sky-950/60 text-sky-200'
                              : 'border-sky-700 bg-sky-50 text-sky-900'
                            : controlBg
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                {/* Image Upload Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${controlBg}`}
                  >
                    <Upload className="h-3.5 w-3.5" style={{ color: config.primary }} />
                    <span>{config.bgImageDataUrl ? 'Đổi ảnh nền từ máy' : 'Tải ảnh nền từ máy'}</span>
                  </button>
                  {config.bgImageDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        update({
                          bgImageDataUrl: null,
                          bgMode: 'classroom',
                        })
                      }
                      className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Gỡ ảnh nền</span>
                    </button>
                  )}
                </div>

                {/* Opacity & Blur Sliders */}
                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                  <label className="block">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium">Độ mờ nền (Opacity)</span>
                      <span className="font-mono font-semibold tabular-nums">{config.bgOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={config.bgOpacity}
                      onChange={(e) => update({ bgOpacity: Number(e.target.value) })}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                      style={{ accentColor: config.primary }}
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium">Độ làm mờ nền (Blur)</span>
                      <span className="font-mono font-semibold tabular-nums">{config.bgBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={config.bgBlur}
                      onChange={(e) => update({ bgBlur: Number(e.target.value) })}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                      style={{ accentColor: config.secondary }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ===== TAB 2: SLIDE VISUAL STYLES ===== */}
          {subTab === 'slides' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-6">
                <p className={`text-xs font-semibold ${mutedText}`}>Phong cách hình minh họa động trên Slides</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {SLIDE_STYLES.map((st) => {
                    const active = config.slideVisualStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => update({ slideVisualStyle: st.id })}
                        className={`rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? isDark
                              ? 'border-sky-400 bg-sky-950/60'
                              : 'border-sky-700 bg-sky-50'
                            : isDark
                              ? 'border-slate-700 hover:bg-slate-800'
                              : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-xs font-semibold">{st.label}</p>
                        <p className={`mt-1 text-[11px] leading-snug ${mutedText}`}>{st.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-6 lg:items-end">
                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">Độ bão hòa màu</span>
                    <span className="font-mono font-semibold tabular-nums">{config.slideSaturation}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={180}
                    value={config.slideSaturation}
                    onChange={(e) => update({ slideSaturation: Number(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                    style={{ accentColor: config.primary }}
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">Độ tương phản</span>
                    <span className="font-mono font-semibold tabular-nums">{config.slideContrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={75}
                    max={150}
                    value={config.slideContrast}
                    onChange={(e) => update({ slideContrast: Number(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                    style={{ accentColor: config.secondary }}
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">Bo góc ảnh</span>
                    <span className="font-mono font-semibold tabular-nums">{config.slideRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    value={config.slideRadius}
                    onChange={(e) => update({ slideRadius: Number(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                    style={{ accentColor: config.accent }}
                  />
                </label>
              </div>
            </div>
          )}

          {/* ===== TAB 3: 3D LAB LIGHTING & COLORS ===== */}
          {subTab === 'lab3d' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-4">
                <p className={`text-xs font-semibold ${mutedText}`}>Màu nền không gian 3D</p>
                <div className="flex flex-wrap gap-2">
                  {LAB_BG_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => update({ labBgMode: m.id })}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        config.labBgMode === m.id
                          ? isDark
                            ? 'border-sky-400 bg-sky-950/60 text-sky-200'
                            : 'border-sky-700 bg-sky-50 text-sky-900'
                          : controlBg
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] font-medium ${
                      isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <input
                      type="color"
                      value={config.labSolutionColor ?? '#0ea5e9'}
                      onChange={(e) => update({ labSolutionColor: e.target.value })}
                      className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="truncate">Màu chỉ thị / dd</span>
                  </label>
                  <label
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] font-medium ${
                      isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <input
                      type="color"
                      value={config.labPrecipitateColor ?? '#1d4ed8'}
                      onChange={(e) => update({ labPrecipitateColor: e.target.value })}
                      className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="truncate">Màu kết tủa</span>
                  </label>
                </div>
                {(config.labSolutionColor || config.labPrecipitateColor) && (
                  <button
                    type="button"
                    onClick={() => update({ labSolutionColor: null, labPrecipitateColor: null })}
                    className="text-xs font-medium text-sky-700 hover:underline"
                  >
                    Khôi phục màu hóa chất chuẩn theo bài học
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8 lg:items-center">
                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-medium">
                      <Sun className="h-3.5 w-3.5 text-amber-500" />
                      Cường độ ánh sáng
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {Math.round(config.labLightIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.4}
                    step={0.05}
                    value={config.labLightIntensity}
                    onChange={(e) => update({ labLightIntensity: Number(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                    style={{ accentColor: config.primary }}
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-medium">
                      <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                      Phát sáng (Glow)
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {Math.round(config.labGlow * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={config.labGlow}
                    onChange={(e) => update({ labGlow: Number(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                    style={{ accentColor: config.secondary }}
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">Độ đục thủy tinh</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {Math.round(config.labGlassOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.12}
                    max={0.75}
                    step={0.02}
                    value={config.labGlassOpacity}
                    onChange={(e) => update({ labGlassOpacity: Number(e.target.value) })}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-300"
                    style={{ accentColor: config.accent }}
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
