import { PosterColorway, PosterColorwayId, TaalPreset, TrackId } from '../types/poster';

export const TRACK_META: Array<{
  id: TrackId;
  label: string;
  devanagari: string;
  role: string;
}> = [
  { id: 'bayan', label: 'Bayan · Dholak', devanagari: 'बायाँ', role: 'Deep membrane pulse' },
  { id: 'dayan', label: 'Dayan · Tabla', devanagari: 'दायाँ', role: 'Crisp wood-skin stroke' },
  { id: 'ghungroo', label: 'Ghungroo Bells', devanagari: 'घुँघरू', role: 'Brass ankle-bell shimmer' },
  { id: 'rain', label: 'Monsoon Pluck', devanagari: 'वर्षा', role: 'Bhairavi raindrop chime' },
];

export const MATRA_BOLS: Array<{
  matra: number;
  bolLatin: string;
  bolDevanagari: string;
  marker: 'X' | '2' | '0' | '3' | '·';
  markerLabel: string;
}> = [
  { matra: 1, bolLatin: 'DHA', bolDevanagari: 'धा', marker: 'X', markerLabel: 'Sam' },
  { matra: 2, bolLatin: 'GE', bolDevanagari: 'गे', marker: '·', markerLabel: 'Matra 2' },
  { matra: 3, bolLatin: 'NA', bolDevanagari: 'ना', marker: '2', markerLabel: 'Tali 2' },
  { matra: 4, bolLatin: 'TI', bolDevanagari: 'ति', marker: '·', markerLabel: 'Matra 4' },
  { matra: 5, bolLatin: 'NA', bolDevanagari: 'न', marker: '0', markerLabel: 'Khali' },
  { matra: 6, bolLatin: 'KA', bolDevanagari: 'क', marker: '·', markerLabel: 'Matra 6' },
  { matra: 7, bolLatin: 'DHI', bolDevanagari: 'धी', marker: '3', markerLabel: 'Tali 3' },
  { matra: 8, bolLatin: 'NA', bolDevanagari: 'ना', marker: '·', markerLabel: 'Matra 8' },
];

export const TAAL_PRESETS: TaalPreset[] = [
  {
    id: 'original-sway',
    name: 'Original Sway',
    subtitle: '8-Matra Keherwa monsoon groove',
    bpm: 92,
    pattern: {
      // 16 sixteenth-note subdivisions across 8 matras
      bayan:    [2, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 1, 2, 0, 1, 0],
      dayan:    [1, 0, 2, 0, 2, 0, 1, 2, 1, 0, 2, 0, 1, 2, 0, 2],
      ghungroo: [2, 0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 1, 2, 0, 1, 2],
      rain:     [2, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0, 2, 0, 0, 1, 0],
    },
  },
  {
    id: 'monsoon-downpour',
    name: 'Monsoon Downpour',
    subtitle: 'Syncopated ghungroo & raindrop cascade',
    bpm: 98,
    pattern: {
      bayan:    [2, 0, 1, 0, 0, 2, 0, 1, 0, 0, 2, 0, 2, 0, 1, 0],
      dayan:    [2, 1, 2, 0, 2, 1, 2, 1, 2, 0, 2, 1, 1, 2, 2, 1],
      ghungroo: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 2],
      rain:     [2, 0, 1, 2, 0, 2, 1, 0, 2, 0, 1, 2, 0, 1, 2, 0],
    },
  },
  {
    id: 'sam-meditation',
    name: 'Sam Meditation',
    subtitle: 'Spacious acoustic pulse & flute drops',
    bpm: 80,
    pattern: {
      bayan:    [2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0],
      dayan:    [0, 0, 2, 0, 0, 0, 2, 0, 1, 0, 2, 0, 0, 0, 2, 0],
      ghungroo: [2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 1],
      rain:     [2, 0, 0, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 1],
    },
  },
];

export const POSTER_COLORWAYS: Record<PosterColorwayId, PosterColorway> = {
  'monsoon-indigo': {
    id: 'monsoon-indigo',
    name: 'Monsoon Indigo',
    subtitle: 'Deep rain indigo, silver paper & sindoor',
    bg: '#0E1C2F',
    surface: '#162840',
    ink: '#F2EFE9',
    muted: '#94A3B8',
    accentPrimary: '#D9482B',
    accentSecondary: '#E0B45C',
    hairline: 'rgba(242, 239, 233, 0.18)',
  },
  'archival-sandstone': {
    id: 'archival-sandstone',
    name: 'Archival Sandstone',
    subtitle: 'Warm cotton paper, charcoal ink & terracotta',
    bg: '#F4EFE4',
    surface: '#EAE2D3',
    ink: '#1C1917',
    muted: '#6B655D',
    accentPrimary: '#A33319',
    accentSecondary: '#1E4E5F',
    hairline: 'rgba(28, 25, 23, 0.16)',
  },
  'midnight-ink': {
    id: 'midnight-ink',
    name: 'Midnight Obsidian',
    subtitle: 'Gallery stark black, chalk & monsoon cobalt',
    bg: '#0B0B0D',
    surface: '#151519',
    ink: '#F5F5F4',
    muted: '#A1A1AA',
    accentPrimary: '#3B82F6',
    accentSecondary: '#EAB308',
    hairline: 'rgba(245, 245, 244, 0.17)',
  },
};

export const COMPOSITIONS: Array<{
  id: 'avartan' | 'swiss-matrix' | 'pendulum-wave';
  label: string;
  description: string;
}> = [
  {
    id: 'avartan',
    label: 'Concentric Avartan',
    description: 'Radial 16-beat chakra & monsoon ripple rings',
  },
  {
    id: 'swiss-matrix',
    label: 'Swiss Beat Matrix',
    description: 'Architectural 16-column rhythmic grid & vertical spine',
  },
  {
    id: 'pendulum-wave',
    label: 'Wave & Ghungroo',
    description: 'Harmonic percussion staves & brass pendulum arcs',
  },
];
