import {
  AdavuPalette,
  AdavuPaletteId,
  AdavuPlate,
  AdavuPlateId,
  AdavuPosterLayout,
  AdavuVideoChapter,
  TriKalaSpeed,
} from '../types/adavu';

export const ADAVU_PLATES: Record<AdavuPlateId, AdavuPlate> = {
  aramandi: {
    id: 'aramandi',
    actLabel: 'Act I · Endurance',
    adavuName: 'Tatta Adavu · Aramandi',
    struggleTheme: 'Bruised knees & bare-floor strikes',
    sollukattu: 'THAI YA THAI',
    src: '/src/assets/images/adavu_aramandi_endurance_1797526358407.jpg',
    alt: 'Bare crimson-alta stained feet and heavy leather-strapped brass ghungroo ankle bells locked in deep aramandi stance on a scarred teak floor.',
    caption:
      'Before grace arrives, there is the unforgiving teak floor—holding the half-seated Aramandi turnout while heavy brass ghungroos cut into the ankles.',
    stanceAngle: '180° Foot Turnout · 90° Knee Bend',
  },
  natta: {
    id: 'natta',
    actLabel: 'Act II · Geometry',
    adavuName: 'Natta Adavu · Extension',
    struggleTheme: 'Surgical precision against fatigue',
    sollukattu: 'THAI YUM TAT THA',
    src: '/src/assets/images/adavu_natta_geometry_1797526355346.jpg',
    alt: 'Modernist charcoal and terracotta silkscreen illustration of a Bharatanatyam dancer holding a sharp diagonal natta adavu extension with construction lines.',
    caption:
      'Every arm and heel stretch must lock into an exact geometric line—even when muscles tremble from repeating the sequence in three accelerating speeds.',
    stanceAngle: '45° Heel Strike · Straight Spine',
  },
  solitude: {
    id: 'solitude',
    actLabel: 'Act III · Solitude',
    adavuName: 'Mandi & Riyaz · Exhaustion',
    struggleTheme: 'Doubt, silence & aching stillness',
    sollukattu: 'DHIT THAI YUM THA',
    src: '/src/assets/images/adavu_solitude_rehearsal_1797526359888.jpg',
    alt: 'Exhausted Bharatanatyam dancer resting her head against a dark wooden rehearsal studio pillar beside unstrapped ghungroo bells.',
    caption:
      'Between the guru’s tattukazhi strikes lie quiet hours of self-doubt—unstrapped bells coiled on the floor, swollen joints, and the weight of unseen sacrifice.',
    stanceAngle: 'Rest · Breath Recovery',
  },
  transcendence: {
    id: 'transcendence',
    actLabel: 'Act IV · Transcendence',
    adavuName: 'Korvai Finale · Rangapravesha',
    struggleTheme: 'Where discipline becomes illumination',
    sollukattu: 'THA DHI KI TA THOM',
    src: '/src/assets/images/adavu_stage_transcendence_1797526357411.jpg',
    alt: 'Bharatanatyam dancer holding a poised tripataka mudra inside a warm amber stage spotlight cone against deep obsidian darkness.',
    caption:
      'Under a solitary stage beam, the years of scarred soles and Tri-kala drills vanish—leaving only unshakeable stillness, rhythm, and presence.',
    stanceAngle: 'Sam Posture · Tripataka Hasta',
  },
};

export const ADAVU_PLATE_LIST: AdavuPlate[] = [
  ADAVU_PLATES.aramandi,
  ADAVU_PLATES.natta,
  ADAVU_PLATES.solitude,
  ADAVU_PLATES.transcendence,
];

export const ADAVU_PALETTES: Record<AdavuPaletteId, AdavuPalette> = {
  'teak-alta': {
    id: 'teak-alta',
    name: 'Teak & Alta',
    bg: '#14110F',
    surface: '#211B17',
    ink: '#F3ECE1',
    muted: '#ABA093',
    accentPrimary: '#B8292F',
    accentSecondary: '#D4A359',
    hairline: 'rgba(243, 236, 225, 0.18)',
  },
  'chalk-charcoal': {
    id: 'chalk-charcoal',
    name: 'Chalk & Charcoal',
    bg: '#F4EFE6',
    surface: '#E8E0D2',
    ink: '#181512',
    muted: '#6D6257',
    accentPrimary: '#A3311E',
    accentSecondary: '#8B6834',
    hairline: 'rgba(24, 21, 18, 0.17)',
  },
  'stage-obsidian': {
    id: 'stage-obsidian',
    name: 'Stage Spotlight',
    bg: '#0B0B0D',
    surface: '#16161A',
    ink: '#F6F2E9',
    muted: '#9D9A93',
    accentPrimary: '#E2A84B',
    accentSecondary: '#C83E2B',
    hairline: 'rgba(246, 242, 233, 0.18)',
  },
  'kanjeevaram-maroon': {
    id: 'kanjeevaram-maroon',
    name: 'Kanjeevaram Maroon',
    bg: '#230F13',
    surface: '#32161B',
    ink: '#F4ECE6',
    muted: '#B59B9D',
    accentPrimary: '#D9A74A',
    accentSecondary: '#E46652',
    hairline: 'rgba(244, 236, 230, 0.18)',
  },
};

export const ADAVU_LAYOUTS: Array<{
  id: AdavuPosterLayout;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'mandala-stance',
    label: 'Aramandi Angle Mandala',
    subtitle: 'Centered plate inside geometric 180° turnout protractor',
  },
  {
    id: 'struggle-quadtych',
    label: 'Four-Act Struggle Quadtych',
    subtitle: '2×2 chronicle from floor endurance to stage transcendence',
  },
  {
    id: 'sollukattu-ledger',
    label: 'Sollukattu & Stance Ledger',
    subtitle: 'Asymmetric Swiss grid with Tri-kala jati bars',
  },
];

export const TRI_KALA_SPEEDS: Record<
  TriKalaSpeed,
  { id: TriKalaSpeed; label: string; bpm: number; description: string }
> = {
  vilamba: {
    id: 'vilamba',
    label: '1st Speed · Vilamba',
    bpm: 66,
    description: 'Slow isometric endurance hold',
  },
  madhyama: {
    id: 'madhyama',
    label: '2nd Speed · Madhyama',
    bpm: 96,
    description: 'Disciplined Nattuvangam cadence',
  },
  druta: {
    id: 'druta',
    label: '3rd Speed · Druta',
    bpm: 132,
    description: 'Relentless double-time footwork',
  },
};

export const SOLLUKATTU_BEATS = [
  { beat: 1, syllable: 'THAI', tamil: 'தை', marker: 'SAM', role: 'Strike' },
  { beat: 2, syllable: 'YA', tamil: 'யா', marker: '02', role: 'Hold' },
  { beat: 3, syllable: 'THAI', tamil: 'தை', marker: '03', role: 'Strike' },
  { beat: 4, syllable: 'HI', tamil: 'ஹி', marker: '04', role: 'Lift' },
  { beat: 5, syllable: 'THAI', tamil: 'தை', marker: 'DRU', role: 'Heel' },
  { beat: 6, syllable: 'YUM', tamil: 'யம்', marker: '06', role: 'Turn' },
  { beat: 7, syllable: 'TAT', tamil: 'தத்', marker: 'DRU', role: 'Drop' },
  { beat: 8, syllable: 'THA', tamil: 'தா', marker: '08', role: 'Sam' },
];

export const ADAVU_VIDEO_DURATION_SEC = 36;

export const ADAVU_VIDEO_CHAPTERS: AdavuVideoChapter[] = [
  {
    index: 0,
    title: '01 · Tatta Adavu — The First Strike',
    tamilTitle: 'தட்டடவு · அரைமண்டி',
    sollukattuLine: 'THAI YA THAI · THAI YA THAI HI',
    poeticLine: 'Bare soles meet worn teak; crimson alta stains the rhythm of endurance.',
    startSec: 0,
    endSec: 9,
    plateId: 'aramandi',
  },
  {
    index: 1,
    title: '02 · Natta Adavu — Geometry Under Pain',
    tamilTitle: 'நாட்டடவு · வடிவியல்',
    sollukattuLine: 'THAI YUM TAT THA · THAI YUM THA HA',
    poeticLine: 'When muscles burn in Aramandi, the line of the arm refuses to bend.',
    startSec: 9,
    endSec: 18,
    plateId: 'natta',
  },
  {
    index: 2,
    title: '03 · The Silent Pillar — Doubt & Solitude',
    tamilTitle: 'தனிமை · சாதகம்',
    sollukattuLine: 'DHIT THAI YUM THA · TA KA DHI MI',
    poeticLine: 'After the tattukazhi falls silent, only blisters, breath, and resolve remain.',
    startSec: 18,
    endSec: 27,
    plateId: 'solitude',
  },
  {
    index: 3,
    title: '04 · Korvai Finale — Into the Amber Beam',
    tamilTitle: 'கோர்வை · அரங்கேற்றம்',
    sollukattuLine: 'THA DHI KI TA THOM · THA DHI KI TA THOM',
    poeticLine: 'Every bruised rehearsal transforms into poised stillness under stage light.',
    startSec: 27,
    endSec: 36,
    plateId: 'transcendence',
  },
];
