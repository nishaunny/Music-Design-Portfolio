import {
  PosterLayoutMode,
  ShadeArtwork,
  ShadeId,
  ShadesPalette,
  ShadesPaletteId,
  VideoChapter,
} from '../types/shades';

export const SHADE_ARTWORKS: Record<ShadeId, ShadeArtwork> = {
  kanjeevaram: {
    id: 'kanjeevaram',
    title: 'Shade I · Regality',
    aspect: 'Kanjeevaram & Gold',
    mood: 'Poised Strength',
    src: '/src/assets/images/shade_kanjeevaram_gold_1797526010607.jpg',
    alt: 'Poised South Indian woman draped in black and burnished gold Kanjeevaram silk beside stone window light.',
    cropZoom: 1,
    description:
      'Charcoal silk and antique gold zari reflect dignified stillness—the opening reverence of Raag Sri.',
  },
  sindoor: {
    id: 'sindoor',
    title: 'Shade II · Radiance',
    aspect: 'Sindoor & Ivory',
    mood: 'Luminous Devotion',
    src: '/src/assets/images/shade_sindoor_silhouette_1797526009343.jpg',
    alt: 'Silkscreen crimson silhouette of an Indian woman with jasmine braid and lotus halo.',
    cropZoom: 1.44,
    description:
      'Flat crimson silkscreen planes and a geometric lotus halo honoring grace, warmth, and sacred vitality.',
  },
  indigo: {
    id: 'indigo',
    title: 'Shade III · Contemplation',
    aspect: 'Indigo Veena',
    mood: 'Acoustic Solitude',
    src: '/src/assets/images/shade_indigo_twilight_1797526009883.jpg',
    alt: 'Woman playing a Carnatic veena in deep indigo twilight surrounded by concentric sound waves.',
    cropZoom: 1.06,
    description:
      'Sapphire twilight and calligraphic veena sound waves channeling the meditative melodic glide of Endaro Mahanubhavulu.',
  },
  terracotta: {
    id: 'terracotta',
    title: 'Shade IV · Rhythm',
    aspect: 'Terracotta Mudra',
    mood: 'Kinetic Gesture',
    src: '/src/assets/images/shade_terracotta_dance_1797526010214.jpg',
    alt: 'Woodblock print illustration of a classical Indian dancer performing an expressive mudra in terracotta and ink.',
    cropZoom: 1.05,
    description:
      'Sienna woodblock contrast capturing the crisp 8-beat Adi Taal cadence through classical hand mudra geometry.',
  },
};

export const SHADE_LIST: ShadeArtwork[] = [
  SHADE_ARTWORKS.kanjeevaram,
  SHADE_ARTWORKS.sindoor,
  SHADE_ARTWORKS.indigo,
  SHADE_ARTWORKS.terracotta,
];

export const SHADES_PALETTES: Record<ShadesPaletteId, ShadesPalette> = {
  'kanjeevaram-obsidian': {
    id: 'kanjeevaram-obsidian',
    name: 'Kanjeevaram Gold',
    bg: '#11100F',
    surface: '#1D1A17',
    ink: '#F5EFE6',
    muted: '#A8A095',
    accentPrimary: '#D4A359',
    accentSecondary: '#B93829',
    hairline: 'rgba(245, 239, 230, 0.18)',
  },
  'sindoor-ivory': {
    id: 'sindoor-ivory',
    name: 'Sindoor & Ivory',
    bg: '#F6F1E7',
    surface: '#ECE3D3',
    ink: '#1E1614',
    muted: '#6E5E58',
    accentPrimary: '#9E1B24',
    accentSecondary: '#C59241',
    hairline: 'rgba(30, 22, 20, 0.16)',
  },
  'indigo-twilight': {
    id: 'indigo-twilight',
    name: 'Indigo Twilight',
    bg: '#0C1729',
    surface: '#14233C',
    ink: '#EDF2F7',
    muted: '#90A4BE',
    accentPrimary: '#E2B466',
    accentSecondary: '#4B83C9',
    hairline: 'rgba(237, 242, 247, 0.18)',
  },
  'sandalwood-terracotta': {
    id: 'sandalwood-terracotta',
    name: 'Sandalwood Sienna',
    bg: '#F2E7D8',
    surface: '#E6D6C0',
    ink: '#1C1410',
    muted: '#6D5749',
    accentPrimary: '#9F4222',
    accentSecondary: '#2C4A43',
    hairline: 'rgba(28, 20, 16, 0.17)',
  },
};

export const POSTER_LAYOUTS: Array<{
  id: PosterLayoutMode;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'triptych-arch',
    label: 'Archival Lotus Arch',
    subtitle: 'Centered portrait window with Adi Taal halo',
  },
  {
    id: 'quadtych-grid',
    label: 'Four Shades Quadtych',
    subtitle: '2×2 exhibition grid uniting all four portraits',
  },
  {
    id: 'editorial-split',
    label: 'Editorial Raga Split',
    subtitle: 'Asymmetric typography & Raag Sri swara bars',
  },
];

export const ADI_TAAL_BEATS = [
  { beat: 1, label: 'SAM', anga: 'Laghu 1', bol: 'THA' },
  { beat: 2, label: '02', anga: 'Laghu 2', bol: 'DHI' },
  { beat: 3, label: '03', anga: 'Laghu 3', bol: 'THOM' },
  { beat: 4, label: '04', anga: 'Laghu 4', bol: 'NAM' },
  { beat: 5, label: 'DRU', anga: 'Drutam 1', bol: 'THA' },
  { beat: 6, label: '06', anga: 'Drutam 2', bol: 'KA' },
  { beat: 7, label: 'DRU', anga: 'Drutam 1', bol: 'DHI' },
  { beat: 8, label: '08', anga: 'Drutam 2', bol: 'MI' },
];

export const RAAG_SRI_SWARAS = [
  { swara: 'Sa', ratio: 1.0, height: 0.42 },
  { swara: 'Ri₁', ratio: 16 / 15, height: 0.56 },
  { swara: 'Ma₁', ratio: 4 / 3, height: 0.72 },
  { swara: 'Pa', ratio: 3 / 2, height: 0.86 },
  { swara: 'Ni₂', ratio: 16 / 9, height: 0.94 },
  { swara: "Sa'", ratio: 2.0, height: 1.0 },
];

export const VIDEO_DURATION_SEC = 36;

export const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    index: 0,
    title: '01 · Pallavi — Dawn Tambura',
    teluguLine: 'ఎందరో మహానుభావులు',
    transliteration: 'Endaro Mahanubhavulu',
    translation: 'So many are the radiant, noble souls upon this earth',
    startSec: 0,
    endSec: 9,
    shadeId: 'kanjeevaram',
  },
  {
    index: 1,
    title: '02 · Anupallavi — Shades of Grace',
    teluguLine: 'అందరికి వందనములు',
    transliteration: 'Andariki Vandanamulu',
    translation: 'Unto every one of them, humble salutations in Raag Sri',
    startSec: 9,
    endSec: 18,
    shadeId: 'sindoor',
  },
  {
    index: 2,
    title: '03 · Swara — Indigo Resonance',
    teluguLine: 'చందురు వర్ణుని అందచందమును',
    transliteration: 'Chanduru Varnuni Andachandamunu',
    translation: 'Meditating on moonlit grace and sacred melody',
    startSec: 18,
    endSec: 27,
    shadeId: 'indigo',
  },
  {
    index: 3,
    title: '04 · Finale — Four Shades in Adi Taal',
    teluguLine: 'ఎందరో మహానుభావులు · అందరికి వందనములు',
    transliteration: 'Four Shades · Eternal Rhythm',
    translation: 'Regality, radiance, contemplation, and rhythm united',
    startSec: 27,
    endSec: 36,
    shadeId: 'terracotta',
  },
];
