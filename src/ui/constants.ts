export interface Preset {
  width: number;
  height: number;
  label: string;
}

export interface Paper {
  width: number;
  height: number;
  label: string;
}

export interface SheetDefaults {
  preset: string;
  paper: string;
  qtyType: 'max' | 'limit';
  qtyVal: number;
  customWidthMm?: number;
  customHeightMm?: number;
  photoWidthMm?: number;
  photoHeightMm?: number;
}

export const PRESETS: Record<string, Preset> = {
  germany:   { width: 35,   height: 45,   label: 'Germany / EU (35×45mm)' },
  france:    { width: 35,   height: 45,   label: 'France (35×45mm)' },
  uk:        { width: 35,   height: 45,   label: 'United Kingdom (35×45mm)' },
  australia: { width: 35,   height: 45,   label: 'Australia / NZ (35×45mm)' },
  russia:    { width: 35,   height: 45,   label: 'Russia (35×45mm)' },
  spain_26:  { width: 26,   height: 32,   label: 'Spain DNI (26×32mm)' },
  spain_30:  { width: 30,   height: 40,   label: 'Spain Alt. (30×40mm)' },
  brazil:    { width: 30,   height: 40,   label: 'Brazil (30×40mm)' },
  china:     { width: 33,   height: 48,   label: 'China (33×48mm)' },
  turkey:    { width: 50,   height: 60,   label: 'Turkey (50×60mm)' },
  canada:    { width: 50,   height: 70,   label: 'Canada (50×70mm)' },
  us_india:  { width: 50.8, height: 50.8, label: 'US / India (2×2" / 50.8×50.8mm)' },
};

export const PAPERS: Record<string, Paper> = {
  a5:    { width: 148,   height: 210,   label: 'A5' },
  a4:    { width: 210,   height: 297,   label: 'A4' },
  '4x6': { width: 101.6, height: 152.4, label: '4x6"' },
};

export const DEFAULT_SHEET: SheetDefaults = {
  preset:  'germany',
  paper:   'a4',
  qtyType: 'max',
  qtyVal:  6,
};

/** Default message shown in the banner when no valid photo source is detected. */
export const INVALID_BANNER_TEXT = 'Place photo inside the Biometric Photo Template on canvas.';
