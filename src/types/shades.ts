export type ShadeId = 'kanjeevaram' | 'sindoor' | 'indigo' | 'terracotta';

export type PosterLayoutMode = 'triptych-arch' | 'quadtych-grid' | 'editorial-split';

export type ShadesPaletteId =
  | 'kanjeevaram-obsidian'
  | 'sindoor-ivory'
  | 'indigo-twilight'
  | 'sandalwood-terracotta';

export interface ShadeArtwork {
  id: ShadeId;
  title: string;
  aspect: string;
  mood: string;
  src: string;
  alt: string;
  cropZoom?: number; // For cropping clean inside art plates
  description: string;
}

export interface ShadesPalette {
  id: ShadesPaletteId;
  name: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accentPrimary: string;
  accentSecondary: string;
  hairline: string;
}

export interface ShadesPosterConfig {
  selectedShade: ShadeId;
  layout: PosterLayoutMode;
  palette: ShadesPaletteId;
  editionHeadline: string;
  editionSubtitle: string;
  showTeluguScript: boolean;
  showRagaSpectrum: boolean;
  showAdiTaalHalo: boolean;
}

export interface VideoChapter {
  index: number;
  title: string;
  teluguLine: string;
  transliteration: string;
  translation: string;
  startSec: number;
  endSec: number;
  shadeId: ShadeId;
}

export interface EndaroAudioTelemetry {
  beatIndex: number; // 0..7 in Adi Taal
  mridangamEnergy: number;
  melodyEnergy: number;
  swaraLabel: string;
}
