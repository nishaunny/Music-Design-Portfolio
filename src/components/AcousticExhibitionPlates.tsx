import React, { useState } from 'react';

interface PlateItem {
  id: string;
  fig: string;
  title: string;
  instrument: string;
  src: string;
  alt: string;
  caption: string;
}

const PLATES: PlateItem[] = [
  {
    id: 'tabla-ghungroo',
    fig: 'Fig. 1',
    title: 'Membrane & Brass Shimmer',
    instrument: 'Bayan, Dayan & Ghungroo',
    src: '/src/assets/images/monsoon_tabla_study_1797525447246.jpg',
    alt: 'Classical Indian wooden tabla pair and antique brass ghungroo ankle bells on wet dark slate beside a rain-streaked window.',
    caption:
      'Low-frequency bayan resonance translates into the poster’s bold foundational discs, while brass ghungroo triplets drive the outer orbital markers.',
  },
  {
    id: 'rain-ripples',
    fig: 'Fig. 2',
    title: 'Concentric Avartan Ripples',
    instrument: '8-Matra Keherwa Cycle',
    src: '/src/assets/images/rain_ripple_geometry_1797525446139.jpg',
    alt: 'Concentric circular ripples expanding across dark rainwater illuminated by warm amber light.',
    caption:
      'Each eight-beat cycle opens at Sam (Beat 1) like a raindrop striking still water, radiating outward across sixteen rhythmic subdivisions.',
  },
  {
    id: 'bansuri-notation',
    fig: 'Fig. 3',
    title: 'Raag Bhairavi Rain Notation',
    instrument: 'Bamboo Bansuri & Rain Pluck',
    src: '/src/assets/images/bansuri_monsoon_plate_1797525445052.jpg',
    alt: 'Handcrafted bamboo bansuri flute resting diagonally over archival cream paper marked with hand-drawn rhythm lines.',
    caption:
      'Diagonal raindrop vector streaks and ascending modal plucks trace the airy bamboo flute breath that bridges each eight-beat phrase.',
  },
];

const ExhibitionPlateCard: React.FC<{ plate: PlateItem }> = ({ plate }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="flex flex-col">
      <div className="aspect-[4/3] w-full overflow-hidden border border-[#DED8CC] bg-[#EFECE5] relative">
        {!imgError ? (
          <img
            src={plate.src}
            alt={plate.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFECE5] to-[#DED8CC]">
            <span className="font-mono-tabular text-xs uppercase tracking-widest text-[#78716C] mb-2">
              {plate.fig}
            </span>
            <span className="font-display text-lg text-[#1C1917]">{plate.title}</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-[#78716C]">
        <span className="font-mono-tabular uppercase tracking-wider text-[#9A3412] font-medium">
          {plate.fig}
        </span>
        <span aria-hidden="true">·</span>
        <span>{plate.instrument}</span>
      </div>

      <h3 className="font-display text-xl font-semibold text-[#1C1917] mt-1.5">{plate.title}</h3>
      <p className="text-sm text-[#57534E] leading-relaxed mt-2">{plate.caption}</p>
    </article>
  );
};

export const AcousticExhibitionPlates: React.FC = () => {
  return (
    <section
      id="acoustic-notes"
      className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#DED8CC]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#78716C] mb-2">
            03. Curatorial Monograph
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917] text-balance">
            Anatomy of a Monsoon Rhythm
          </h2>
        </div>
        <div className="lg:col-span-7 flex items-end">
          <p className="text-[15px] text-[#57534E] leading-relaxed max-w-2xl">
            Composed in a swaying eight-beat Keherwa cadence, <em className="italic">Taal Se Taal Mila</em> layers earthy folk percussion against rain-washed classical geometry. Each poster composition maps those acoustic envelopes—membrane drop, wood-skin snap, brass bell shimmer, and modal water chimes—into crisp typographic print architecture.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PLATES.map((plate) => (
          <ExhibitionPlateCard key={plate.id} plate={plate} />
        ))}
      </div>
    </section>
  );
};
