export type TrackId = 'bayan' | 'dayan' | 'ghungroo' | 'rain';

export type BeatPattern = Record<TrackId, number[]>; // 16 steps: 0 = rest, 1 = soft/ghost, 2 = accent/primary

export type PosterComposition = 'avartan' | 'swiss-matrix' | 'pendulum-wave';

export type PosterColorwayId = 'monsoon-indigo' | 'archival-sandstone' | 'midnight-ink';

export interface PosterColorway {
  id: PosterColorwayId;
  name: string;
  subtitle: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accentPrimary: string;
  accentSecondary: string;
  hairline: string;
}

export interface TaalPreset {
  id: string;
  name: string;
  subtitle: string;
  bpm: number;
  pattern: BeatPattern;
}

export interface PosterConfig {
  composition: PosterComposition;
  colorway: PosterColorwayId;
  editionTitle: string;
  showDevanagari: boolean;
  showBols: boolean;
  showRainVectors: boolean;
  showGridGuides: boolean;
}

export interface SavedPosterSnapshot {
  id: string;
  label: string;
  createdAt: string;
  bpm: number;
  presetName: string;
  pattern: BeatPattern;
  config: PosterConfig;
}

export interface BeatEnergy {
  bayan: number;
  dayan: number;
  ghungroo: number;
  rain: number;
}
