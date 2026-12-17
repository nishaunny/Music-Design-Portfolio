export type PortfolioProjectId = 'taal' | 'shades' | 'adavu';

export interface FreelancerProfile {
  brandName: string;
  designerName: string;
  roleTitle: string;
  location: string;
  availability: string;
  email: string;
  githubHandle: string;
  bio: string;
}

export const DEFAULT_FREELANCER_PROFILE: FreelancerProfile = {
  brandName: 'Kala & Cut',
  designerName: 'Aarav & Studio Craft',
  roleTitle: 'Freelance Video Editor & Graphic Designer',
  location: 'Bengaluru · Remote Worldwide',
  availability: 'Open for Commissions & Retainers',
  email: 'studio@kalacut.design',
  githubHandle: 'github.com/kala-and-cut-portfolio',
  bio: 'Multidisciplinary visual storyteller crafting rhythm-driven graphic design posters, classical Indian editorial print systems, and synchronized musical short films.',
};

export interface PosterCatalogItem {
  id: PortfolioProjectId;
  indexLabel: string;
  title: string;
  nativeTitle: string;
  nativeScriptClass: 'font-devanagari' | 'font-telugu' | 'font-tamil';
  musicRef: string;
  discipline: string;
  specs: string;
  summary: string;
  deliverables: string[];
}

export const POSTER_CATALOG: PosterCatalogItem[] = [
  {
    id: 'taal',
    indexLabel: 'Poster 01',
    title: 'Taal Se Taal Mila',
    nativeTitle: 'ताल से ताल मिला',
    nativeScriptClass: 'font-devanagari',
    musicRef: '8-Matra Keherwa · 92 BPM Monsoon Groove',
    discipline: 'Generative Acoustic Poster & Beat Matrix',
    specs: '3:4 Print · Vector SVG & 2400×3200 PNG',
    summary:
      'Translates dholak membrane resonance, tabla wood-skin transients, brass ghungroo shimmer, and Raag Bhairavi rain chimes into concentric monsoon geometry and a live 16-step beat matrix.',
    deliverables: ['3 Print Compositions', '3 Museum Colorways', '16-Step Audio Sequencer', '2400px PNG & SVG'],
  },
  {
    id: 'shades',
    indexLabel: 'Poster 02',
    title: 'Shades of a Lady — Endaro',
    nativeTitle: 'ఎందరో మహానుభావులు',
    nativeScriptClass: 'font-telugu',
    musicRef: 'Raag Sri · Adi Taal 8-Beat Cycle',
    discipline: 'Editorial Portrait Series & Musical Video',
    specs: '3:4 Print + 1280×720 HD Musical Film',
    summary:
      'Honors Saint Tyagaraja’s Pancharatna Kriti through four chromatic feminine archetypes—Regality, Radiance, Contemplation, and Rhythm—paired with a 4-chapter synchronized Raag Sri audiovisual film.',
    deliverables: ['4 Portrait Art Plates', '3 Archival Layouts', '36s HD WebM Film', '2400px PNG & SVG'],
  },
  {
    id: 'adavu',
    indexLabel: 'Poster 03',
    title: 'Anatomy of Endurance',
    nativeTitle: 'பரதநாட்டியம் · அடவுகள்',
    nativeScriptClass: 'font-tamil',
    musicRef: 'Tri-Kala Nattuvangam · 66 / 96 / 132 BPM',
    discipline: 'Narrative Struggle Poster & Short Film',
    specs: '3:4 Print + 1280×720 Tri-Kala Film',
    summary:
      'Chronicles the physical pain, geometric discipline, and quiet rehearsal solitude of a Bharatanatyam dancer across four acts—scored to Nattuvangam bronze cymbals, tattukazhi strikes, and Carnatic violin.',
    deliverables: ['4 Documentary & Print Plates', 'Tri-Kala Tempo Engine', '36s HD WebM Film', '2400px PNG & SVG'],
  },
];

export interface ArtifactItem {
  id: string;
  plateNumber: string;
  project: PortfolioProjectId;
  projectLabel: string;
  title: string;
  medium: string;
  aspect: '4:3' | '3:4';
  src: string;
  alt: string;
  notes: string;
  cropZoom?: number;
}

export const ARTIFACT_CATALOG: ArtifactItem[] = [
  {
    id: 'art-01',
    plateNumber: 'Plate 01',
    project: 'taal',
    projectLabel: 'Taal Se Taal Mila',
    title: 'Membrane & Brass Shimmer',
    medium: 'Documentary Still Life',
    aspect: '4:3',
    src: '/src/assets/images/monsoon_tabla_study_1797525447246.jpg',
    alt: 'Tabla drum pair and brass ghungroo bells on wet dark slate beside a rain-streaked window.',
    notes: 'Acoustic reference study linking tabla membrane resonance to concentric poster rings.',
  },
  {
    id: 'art-02',
    plateNumber: 'Plate 02',
    project: 'taal',
    projectLabel: 'Taal Se Taal Mila',
    title: 'Concentric Avartan Ripples',
    medium: 'Fine Art Acoustic Study',
    aspect: '4:3',
    src: '/src/assets/images/rain_ripple_geometry_1797525446139.jpg',
    alt: 'Concentric circular ripples expanding across dark rainwater illuminated by warm amber light.',
    notes: 'Wave propagation geometry inspiring the 8-matra radial chakra composition.',
  },
  {
    id: 'art-03',
    plateNumber: 'Plate 03',
    project: 'taal',
    projectLabel: 'Taal Se Taal Mila',
    title: 'Raag Bhairavi Rain Notation',
    medium: 'Archival Still Life',
    aspect: '4:3',
    src: '/src/assets/images/bansuri_monsoon_plate_1797525445052.jpg',
    alt: 'Bamboo bansuri flute resting diagonally on archival cream paper with ink rhythm notation.',
    notes: 'Tactile paper grain and diagonal vector motif study for monsoon graphic overlays.',
  },
  {
    id: 'art-04',
    plateNumber: 'Plate 04',
    project: 'shades',
    projectLabel: 'Shades of a Lady',
    title: 'Shade I · Kanjeevaram Regality',
    medium: 'Editorial Portrait Plate',
    aspect: '3:4',
    src: '/src/assets/images/shade_kanjeevaram_gold_1797526010607.jpg',
    alt: 'South Indian woman draped in black and antique gold Kanjeevaram silk in dramatic window light.',
    notes: 'Opening Pallavi portrait representing poised stillness in Raag Sri.',
  },
  {
    id: 'art-05',
    plateNumber: 'Plate 05',
    project: 'shades',
    projectLabel: 'Shades of a Lady',
    title: 'Shade II · Sindoor Silhouette',
    medium: 'Silkscreen Print Study',
    aspect: '3:4',
    src: '/src/assets/images/shade_sindoor_silhouette_1797526009343.jpg',
    alt: 'Silkscreen crimson silhouette of a woman with jasmine braid and lotus halo.',
    notes: 'Flat crimson and ivory screenprint aesthetic celebrating vitality and grace.',
    cropZoom: 1.44,
  },
  {
    id: 'art-06',
    plateNumber: 'Plate 06',
    project: 'shades',
    projectLabel: 'Shades of a Lady',
    title: 'Shade III · Indigo Twilight Veena',
    medium: 'Gouache & Ink Print',
    aspect: '3:4',
    src: '/src/assets/images/shade_indigo_twilight_1797526009883.jpg',
    alt: 'Contemplative woman playing Carnatic veena in indigo twilight encircled by sound waves.',
    notes: 'Calligraphic ink waves echoing sustained gamaka glides in Endaro Mahanubhavulu.',
  },
  {
    id: 'art-07',
    plateNumber: 'Plate 07',
    project: 'shades',
    projectLabel: 'Shades of a Lady',
    title: 'Shade IV · Terracotta Mudra',
    medium: 'Architectural Woodblock',
    aspect: '3:4',
    src: '/src/assets/images/shade_terracotta_dance_1797526010214.jpg',
    alt: 'Woodblock illustration of a classical Indian dancer forming a crisp mudra in terracotta and ink.',
    notes: 'High-contrast block-print study bridging the four shades with Adi Taal rhythm.',
  },
  {
    id: 'art-08',
    plateNumber: 'Plate 08',
    project: 'adavu',
    projectLabel: 'Bharatanatyam Adavus',
    title: 'Act I · Tatta Adavu Endurance',
    medium: 'Chiaroscuro Documentary',
    aspect: '3:4',
    src: '/src/assets/images/adavu_aramandi_endurance_1797526358407.jpg',
    alt: 'Bare crimson-alta stained feet and heavy brass ghungroo bells in aramandi stance on teak wood.',
    notes: 'Grounds the dancer’s struggle in physical weight, scarred flooring, and ankle endurance.',
  },
  {
    id: 'art-09',
    plateNumber: 'Plate 09',
    project: 'adavu',
    projectLabel: 'Bharatanatyam Adavus',
    title: 'Act II · Natta Adavu Geometry',
    medium: 'Bauhaus-Indian Silkscreen',
    aspect: '3:4',
    src: '/src/assets/images/adavu_natta_geometry_1797526355346.jpg',
    alt: 'Silkscreen silhouette of a Bharatanatyam dancer executing a sharp diagonal natta adavu extension.',
    notes: 'Maps 45° and 180° anatomical precision against architectural construction lines.',
  },
  {
    id: 'art-10',
    plateNumber: 'Plate 10',
    project: 'adavu',
    projectLabel: 'Bharatanatyam Adavus',
    title: 'Act III · Silent Rehearsal Solitude',
    medium: 'Editorial Film Still',
    aspect: '3:4',
    src: '/src/assets/images/adavu_solitude_rehearsal_1797526359888.jpg',
    alt: 'Exhausted classical dancer resting against a dark teak studio pillar beside coiled ghungroo bells.',
    notes: 'Emotional centerpiece exploring doubt, fatigue, and solitary riyaz.',
  },
  {
    id: 'art-11',
    plateNumber: 'Plate 11',
    project: 'adavu',
    projectLabel: 'Bharatanatyam Adavus',
    title: 'Act IV · Stage Transcendence',
    medium: 'Theatre Chiaroscuro Plate',
    aspect: '3:4',
    src: '/src/assets/images/adavu_stage_transcendence_1797526357411.jpg',
    alt: 'Bharatanatyam dancer holding a tripataka mudra inside a warm amber spotlight cone.',
    notes: 'Final resolution where disciplined geometry transforms struggle into radiance.',
  },
];

export const FREELANCE_CAPABILITIES = [
  {
    index: '01',
    title: 'Musical Video & Film Editing',
    tools: 'Frame-accurate Rhythm Cuts · Color Grading · Sound-Synced Motion',
    description:
      'Narrative music videos, classical dance films, kinetic lyric typography, and beat-locked montage editing calibrated to Indian and contemporary percussion structures.',
  },
  {
    index: '02',
    title: 'Graphic Design & Print Systems',
    tools: 'Poster Architecture · Multilingual Typography · Exhibition Catalogs',
    description:
      'High-resolution 3:4 print posters, album/concert key art, Devanagari/Telugu/Tamil editorial lockups, and museum-grade digital monographs.',
  },
  {
    index: '03',
    title: 'Audio-Reactive Visual Systems',
    tools: 'Canvas Motion · Generative SVG · Web Export Pipelines',
    description:
      'Bespoke interactive visualizers and customizable web-based design tools outputting print-ready PNGs, vector SVGs, and HD WebM video deliverables.',
  },
];
