export type AdavuPlateId = 'aramandi' | 'natta' | 'solitude' | 'transcendence';

export type AdavuPosterLayout = 'mandala-stance' | 'struggle-quadtych' | 'sollukattu-ledger';

export type AdavuPaletteId =
  | 'teak-alta'
  | 'chalk-charcoal'
  | 'stage-obsidian'
  | 'kanjeevaram-maroon';

export type TriKalaSpeed = 'vilamba' | 'madhyama' | 'druta';

export interface AdavuPlate {
  id: AdavuPlateId;
  actLabel: string;
  adavuName: string;
  struggleTheme: string;
  sollukattu: string;
  src: string;
  alt: string;
  caption: string;
  stanceAngle: string;
}

export interface AdavuPalette {
  id: AdavuPaletteId;
  name: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accentPrimary: string;
  accentSecondary: string;
  hairline: string;
}

export interface AdavuPosterConfig {
  selectedPlate: AdavuPlateId;
  layout: AdavuPosterLayout;
  palette: AdavuPaletteId;
  headline: string;
  subtitle: string;
  showTamilScript: boolean;
  showAngleGeometry: boolean;
  showSollukattuStrip: boolean;
}

export interface AdavuVideoChapter {
  index: number;
  title: string;
  tamilTitle: string;
  sollukattuLine: string;
  poeticLine: string;
  startSec: number;
  endSec: number;
  plateId: AdavuPlateId;
}

export interface NattuvangamTelemetry {
  beatIndex: number; // 0..7
  cymbalEnergy: number;
  stompEnergy: number;
  violinEnergy: number;
  activeSyllable: string;
}
