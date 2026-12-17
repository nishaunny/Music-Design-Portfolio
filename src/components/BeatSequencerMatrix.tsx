import React from 'react';
import { RotateCcw } from 'lucide-react';
import { MATRA_BOLS, TRACK_META } from '../data/taalPresets';
import { BeatPattern, TrackId } from '../types/poster';

interface BeatSequencerMatrixProps {
  pattern: BeatPattern;
  currentStep: number;
  isPlaying: boolean;
  onToggleStep: (track: TrackId, step: number) => void;
  onResetPattern: () => void;
}

export const BeatSequencerMatrix: React.FC<BeatSequencerMatrixProps> = ({
  pattern,
  currentStep,
  isPlaying,
  onToggleStep,
  onResetPattern,
}) => {
  return (
    <section
      id="beat-matrix"
      className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#DED8CC]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#78716C] mb-2">
            02. Interactive Percussion Architecture
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917] text-balance">
            16-Step Keherwa Beat Matrix
          </h2>
          <p className="text-sm text-[#57534E] mt-2 max-w-2xl leading-relaxed">
            Click any beat cell to cycle between rest, soft stroke, and primary accent. Every change
            updates both the live percussion synthesizer and the poster geometry above.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-4 text-xs text-[#57534E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 inline-block border border-[#C7C0B3] bg-[#F7F4EE]" />
              Rest
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 inline-block bg-[#9A3412]/40 border border-[#9A3412]" />
              Soft Stroke
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 inline-block bg-[#1C1917]" />
              Primary Accent
            </span>
          </div>
          <button
            type="button"
            onClick={onResetPattern}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium text-[#1C1917] border border-[#C7C0B3] bg-white hover:bg-[#EFECE5] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Preset
          </button>
        </div>
      </div>

      {/* Scrollable matrix wrapper on smaller viewports */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[820px] border border-[#DED8CC] bg-white">
          {/* Header Row: 8 Matras spanning 2 subdivisions each */}
          <div className="grid grid-cols-[200px_repeat(16,minmax(0,1fr))] border-b border-[#DED8CC] bg-[#EFECE5]/60">
            <div className="px-4 py-3 text-xs font-mono-tabular uppercase tracking-widest text-[#78716C] flex items-center">
              Matra · Bol
            </div>
            {MATRA_BOLS.map((item, idx) => (
              <div
                key={item.matra}
                className={`col-span-2 px-2 py-2.5 border-l border-[#DED8CC] flex items-center justify-between text-xs ${
                  isPlaying && Math.floor(currentStep / 2) === idx
                    ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] font-semibold'
                    : 'text-[#57534E]'
                }`}
              >
                <span className="font-mono-tabular">
                  0{item.matra} · {item.bolLatin}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#9A3412] font-semibold">
                  {item.marker}
                </span>
              </div>
            ))}
          </div>

          {/* 4 Instrument Rows */}
          {TRACK_META.map((track, rowIdx) => (
            <div
              key={track.id}
              className={`grid grid-cols-[200px_repeat(16,minmax(0,1fr))] ${
                rowIdx < TRACK_META.length - 1 ? 'border-b border-[#DED8CC]' : ''
              }`}
            >
              <div className="px-4 py-3.5 flex flex-col justify-center bg-[#F7F4EE]/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1C1917] whitespace-nowrap">
                    {track.label}
                  </span>
                  <span className="font-devanagari text-xs text-[#78716C]">{track.devanagari}</span>
                </div>
                <span className="text-xs text-[#78716C] mt-0.5">{track.role}</span>
              </div>

              {pattern[track.id].map((val, step) => {
                const isCurrent = isPlaying && currentStep === step;
                const isDownbeat = step % 2 === 0;
                return (
                  <button
                    key={`${track.id}-${step}`}
                    type="button"
                    onClick={() => onToggleStep(track.id, step)}
                    aria-label={`${track.label} step ${step + 1}: ${
                      val === 2 ? 'Primary accent' : val === 1 ? 'Soft stroke' : 'Rest'
                    }`}
                    className={`min-h-[56px] border-l border-[#DED8CC] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E3A8A] ${
                      isCurrent ? 'bg-[#1E3A8A]/10' : isDownbeat ? 'bg-white' : 'bg-[#FAF8F4]'
                    } hover:bg-[#EFECE5]`}
                  >
                    <span
                      className={`block transition-transform duration-150 ${
                        val === 2
                          ? 'w-5 h-5 bg-[#1C1917]'
                          : val === 1
                            ? 'w-3.5 h-3.5 bg-[#9A3412]/70 border border-[#9A3412]'
                            : 'w-2 h-2 border border-[#D6CEBE]'
                      } ${isCurrent ? 'scale-110 ring-2 ring-[#1E3A8A] ring-offset-2' : ''}`}
                    />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
