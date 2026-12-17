import React, { useState } from 'react';
import { ADAVU_PLATE_LIST } from '../data/adavuData';
import { AdavuPlate, AdavuPlateId } from '../types/adavu';

interface AdavuGallerySectionProps {
  selectedPlate: AdavuPlateId;
  onSelectPlate: (id: AdavuPlateId) => void;
}

const PlateCard: React.FC<{
  plate: AdavuPlate;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ plate, isSelected, onSelect }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="flex flex-col">
      <button
        type="button"
        onClick={onSelect}
        className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24]"
      >
        <div
          className={`aspect-[3/4] w-full overflow-hidden border transition-colors bg-[#ECE6DA] ${
            isSelected
              ? 'border-[#9E1B24] ring-1 ring-[#9E1B24]'
              : 'border-[#D8CFC0] group-hover:border-[#181512]'
          }`}
        >
          {!imgError ? (
            <img
              src={plate.src}
              alt={plate.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#ECE6DA] to-[#D8CFC0]">
              <span className="font-mono-tabular text-xs uppercase tracking-widest text-[#786E65] mb-2">
                {plate.actLabel}
              </span>
              <span className="font-display text-lg text-[#181512]">{plate.adavuName}</span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#786E65]">
          <span className="font-mono-tabular uppercase tracking-wider text-[#9E1B24] font-medium">
            {plate.actLabel}
          </span>
          <span className="font-mono-tabular">{plate.sollukattu}</span>
        </div>

        <h3 className="font-display text-xl font-semibold text-[#181512] mt-1 group-hover:underline underline-offset-4">
          {plate.adavuName}
        </h3>
        <p className="text-sm text-[#554D45] leading-relaxed mt-1.5">{plate.caption}</p>
      </button>
    </article>
  );
};

export const AdavuGallerySection: React.FC<AdavuGallerySectionProps> = ({
  selectedPlate,
  onSelectPlate,
}) => {
  return (
    <section
      id="four-acts"
      className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#D8CFC0]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#786E65] mb-2">
            03. Visual Chronicle
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#181512] text-balance">
            Four Acts of the Dancer’s Struggle
          </h2>
        </div>
        <div className="lg:col-span-7 flex items-end">
          <p className="text-[15px] text-[#554D45] leading-relaxed max-w-2xl">
            Behind every effortless Bharatanatyam recital lie years of grueling <em className="italic">Adavu</em> repetition—bruised knees in Aramandi, uncompromising geometric lines, and quiet rehearsal exhaustion. Select any act below to feature it in the graphic poster studio.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
        {ADAVU_PLATE_LIST.map((plate) => (
          <PlateCard
            key={plate.id}
            plate={plate}
            isSelected={selectedPlate === plate.id}
            onSelect={() => {
              onSelectPlate(plate.id);
              document.getElementById('poster-studio')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        ))}
      </div>
    </section>
  );
};
