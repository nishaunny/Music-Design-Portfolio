import React, { useState } from 'react';
import { Download, Maximize2, X } from 'lucide-react';
import { ARTIFACT_CATALOG, ArtifactItem, PortfolioProjectId } from '../data/portfolioCatalog';

type FilterTab = 'all' | PortfolioProjectId;

export const ArtifactArchiveGrid: React.FC = () => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [activeArtifact, setActiveArtifact] = useState<ArtifactItem | null>(null);

  const visibleItems =
    filter === 'all'
      ? ARTIFACT_CATALOG
      : ARTIFACT_CATALOG.filter((item) => item.project === filter);

  const tabs: Array<{ id: FilterTab; label: string }> = [
    { id: 'all', label: 'All Artifacts (11)' },
    { id: 'taal', label: 'Taal Se Taal Mila (3)' },
    { id: 'shades', label: 'Shades of a Lady (4)' },
    { id: 'adavu', label: 'Bharatanatyam Adavus (4)' },
  ];

  return (
    <section
      id="artifacts"
      className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#D6CBB8] print-break-before"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#786D62] mb-2">
            03. Visual Plate Archive
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#181411] text-balance">
            Eleven Bespoke Art & Film Plates
          </h2>
          <p className="text-sm text-[#534A41] mt-2 max-w-2xl leading-relaxed">
            Every custom print illustration, documentary reference frame, and film still produced across the three poster and musical video commissions.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter visual artifacts"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#ECE4D4] border border-[#D6CBB8] print:hidden"
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#181411] text-[#F7F2E8]'
                    : 'text-[#534A41] hover:text-[#181411]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
        {visibleItems.map((item) => (
          <article
            key={item.id}
            className="flex flex-col border border-[#D6CBB8] bg-white p-3.5 print-avoid-break"
          >
            <button
              type="button"
              onClick={() => setActiveArtifact(item)}
              className="group relative aspect-[3/4] w-full overflow-hidden bg-[#ECE4D4] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24]"
            >
              <img
                src={item.src}
                alt={item.alt}
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${item.cropZoom ?? 1})`,
                }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-2.5 right-2.5 p-2 bg-[#181411]/85 text-[#F7F2E8] opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>

            <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-[#786D62]">
              <span className="font-mono-tabular uppercase tracking-wider text-[#9E1B24] font-medium">
                {item.plateNumber}
              </span>
              <span className="truncate">{item.projectLabel}</span>
            </div>

            <h3 className="font-display text-lg font-semibold text-[#181411] mt-1">
              {item.title}
            </h3>
            <p className="text-xs text-[#534A41] leading-relaxed mt-1 flex-1">{item.notes}</p>

            <div className="mt-3 pt-2.5 border-t border-[#ECE4D4] flex items-center justify-between text-[11px] font-mono-tabular text-[#786D62]">
              <span>{item.medium}</span>
              <a
                href={item.src}
                download={`${item.id}-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`}
                className="inline-flex items-center gap-1 text-[#181411] hover:text-[#9E1B24] font-medium print:hidden"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                JPG
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Artifact Lightbox */}
      {activeArtifact && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArtifact.title}
          className="fixed inset-0 z-50 bg-[#14110F]/95 flex flex-col items-center justify-center p-4 sm:p-8 print:hidden"
        >
          <div className="w-full max-w-[920px] flex items-center justify-between gap-4 text-[#F7F2E8] mb-4">
            <div className="text-xs font-mono-tabular">
              <span className="text-[#D4A359]">{activeArtifact.plateNumber}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{activeArtifact.projectLabel}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <a
                href={activeArtifact.src}
                download={`${activeArtifact.id}.jpg`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#F7F2E8] text-[#181411] hover:bg-[#ECE4D4]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Download JPG
              </a>
              <button
                type="button"
                onClick={() => setActiveArtifact(null)}
                aria-label="Close artifact preview"
                className="p-2 min-h-[40px] min-w-[40px] border border-white/20 text-[#F7F2E8] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-w-[540px] max-h-[75vh] overflow-hidden border border-white/15 bg-[#1C1815]">
            <img
              src={activeArtifact.src}
              alt={activeArtifact.alt}
              referrerPolicy="no-referrer"
              style={{
                transform: `scale(${activeArtifact.cropZoom ?? 1})`,
              }}
              className="w-full h-full object-contain max-h-[75vh]"
            />
          </div>

          <div className="mt-4 text-center max-w-xl">
            <h3 className="font-display text-xl text-[#F7F2E8]">{activeArtifact.title}</h3>
            <p className="text-xs text-[#C2B5A0] mt-1">{activeArtifact.notes}</p>
          </div>
        </div>
      )}
    </section>
  );
};
