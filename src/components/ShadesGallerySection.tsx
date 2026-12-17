import React, { useState } from 'react';
import { SHADE_LIST } from '../data/shadesData';
import { ShadeArtwork, ShadeId } from '../types/shades';

interface ShadesGallerySectionProps {
  selectedShade: ShadeId;
  onSelectShade: (id: ShadeId) => void;
}

const ShadePlateCard: React.FC<{
  shade: ShadeArtwork;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ shade, isSelected, onSelect }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="flex flex-col">
      <button
        type="button"
        onClick={onSelect}
        className={`group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24]`}
      >
        <div
          className={`aspect-[3/4] w-full overflow-hidden border transition-colors bg-[#EFECE5] relative ${
            isSelected ? 'border-[#9E1B24] ring-1 ring-[#9E1B24]' : 'border-[#DED8CC] group-hover:border-[#1C1917]'
          }`}
        >
          {!imgError ? (
            <img
              src={shade.src}
              alt={shade.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={{
                transform: `scale(${shade.cropZoom ?? 1})`,
              }}
              className="w-full h-full object-cover transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFECE5] to-[#DED8CC]">
              <span className="font-mono-tabular text-xs uppercase tracking-widest text-[#78716C] mb-2">
                {shade.title}
              </span>
              <span className="font-display text-lg text-[#1C1917]">{shade.aspect}</span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#78716C]">
          <span className="font-mono-tabular uppercase tracking-wider text-[#9E1B24] font-medium">
            {shade.title}
          </span>
          <span>{shade.mood}</span>
        </div>

        <h3 className="font-display text-xl font-semibold text-[#1C1917] mt-1 group-hover:underline underline-offset-4">
          {shade.aspect}
        </h3>
        <p className="text-sm text-[#57534E] leading-relaxed mt-1.5">{shade.description}</p>
      </button>
    </article>
  );
};

export const ShadesGallerySection: React.FC<ShadesGallerySectionProps> = ({
  selectedShade,
  onSelectShade,
}) => {
  return (
    <section
      id="four-shades"
      className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#DED8CC]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#78716C] mb-2">
            03. Chromatic Character Studies
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917] text-balance">
            Four Shades of a Lady
          </h2>
        </div>
        <div className="lg:col-span-7 flex items-end">
          <p className="text-[15px] text-[#57534E] leading-relaxed max-w-2xl">
            Inspired by Saint Tyagaraja’s Pancharatna Kriti <em className="italic">Endaro Mahanubhavulu</em> in Raag Sri, these four editorial plates explore feminine regality, devotion, musical contemplation, and classical mudra rhythm. Click any plate to load it into the graphic poster studio above.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
        {SHADE_LIST.map((shade) => (
          <ShadePlateCard
            key={shade.id}
            shade={shade}
            isSelected={selectedShade === shade.id}
            onSelect={() => {
              onSelectShade(shade.id);
              document.getElementById('poster-studio')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        ))}
      </div>
    </section>
  );
};
