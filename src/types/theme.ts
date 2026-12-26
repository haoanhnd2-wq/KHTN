export type PalettePresetId = 'truongvinh' | 'neon' | 'paper' | 'custom';

export type BackgroundMode =
  | 'classroom'
  | 'darklab'
  | 'glass'
  | 'grid'
  | 'molecular'
  | 'image';

export type SlideVisualStyle = 'glossy3d' | 'textbook' | 'chalkboard';

export type LabBgMode = 'sky' | 'gradient' | 'dark';

export interface ThemePalette {
  id: PalettePresetId;
  name: string;
  description: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  prefersDarkSurface: boolean;
}

export interface StudioThemeConfig {
  paletteId: PalettePresetId;
  primary: string;
  secondary: string;
  accent: string;
  textColor: string;
  bgMode: BackgroundMode;
  bgImageDataUrl: string | null;
  bgOpacity: number; // 0..100
  bgBlur: number; // 0..20 px
  slideVisualStyle: SlideVisualStyle;
  slideSaturation: number; // 50..180 %
  slideContrast: number; // 75..150 %
  slideRadius: number; // 0..28 px
  labBgMode: LabBgMode;
  labLightIntensity: number; // 0.4..2.4
  labGlow: number; // 0..1.5
  labGlassOpacity: number; // 0.12..0.75
  labSolutionColor: string | null;
  labPrecipitateColor: string | null;
  presentationPrintMode: boolean;
}

export const PALETTE_PRESETS: ThemePalette[] = [
  {
    id: 'truongvinh',
    name: 'Khoa học Trường Vinh 1',
    description: 'Xanh coban, ngọc lam, nhấn cam san hô',
    primary: '#0F4C81',
    secondary: '#00A896',
    accent: '#FF6B4A',
    text: '#0F172A',
    prefersDarkSurface: false,
  },
  {
    id: 'neon',
    name: 'Phòng lab Neon hiện đại',
    description: 'Xanh điện, tím lượng tử, nhấn vàng chanh',
    primary: '#00E5FF',
    secondary: '#7C4DFF',
    accent: '#C6FF00',
    text: '#F1F5F9',
    prefersDarkSurface: true,
  },
  {
    id: 'paper',
    name: 'Giấy vở sư phạm dịu mắt',
    description: 'Xanh rêu, nâu gỗ, nhấn đỏ gạch',
    primary: '#2E6F40',
    secondary: '#6B4423',
    accent: '#C84B31',
    text: '#1F2937',
    prefersDarkSurface: false,
  },
];

export const DEFAULT_THEME_CONFIG: StudioThemeConfig = {
  paletteId: 'truongvinh',
  primary: '#0F4C81',
  secondary: '#00A896',
  accent: '#FF6B4A',
  textColor: '#0F172A',
  bgMode: 'classroom',
  bgImageDataUrl: null,
  bgOpacity: 28,
  bgBlur: 4,
  slideVisualStyle: 'glossy3d',
  slideSaturation: 105,
  slideContrast: 102,
  slideRadius: 12,
  labBgMode: 'sky',
  labLightIntensity: 1.1,
  labGlow: 0.45,
  labGlassOpacity: 0.26,
  labSolutionColor: null,
  labPrecipitateColor: null,
  presentationPrintMode: false,
};

export function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return luma < 140;
}

export function getReadableOnColor(hex: string): string {
  return isDarkHex(hex) ? '#FFFFFF' : '#0F172A';
}

export function isStudioDarkSurface(cfg: StudioThemeConfig): boolean {
  if (cfg.presentationPrintMode) return false;
  return cfg.bgMode === 'darklab' || (cfg.paletteId === 'neon' && cfg.bgMode !== 'classroom' && cfg.bgMode !== 'grid');
}
