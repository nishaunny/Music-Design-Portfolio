import React, { useEffect, useRef, useState } from 'react';
import { EndaroAudioEngine } from '../audio/endaroAudioEngine';
import { NattuvangamAudioEngine } from '../audio/nattuvangamAudioEngine';
import { ADAVU_PLATES, ADAVU_VIDEO_CHAPTERS } from '../data/adavuData';
import { SHADE_ARTWORKS, VIDEO_CHAPTERS } from '../data/shadesData';
import { TriKalaSpeed } from '../types/adavu';
import { AdavuVideoStage } from './AdavuVideoStage';
import { MusicalVideoStage } from './MusicalVideoStage';

export const VideoShowreelSection: React.FC = () => {
  const [selectedFilm, setSelectedFilm] = useState<'shades' | 'adavu'>('adavu');
  const [isPlaying, setIsPlaying] = useState(false);
  const [adavuSpeed, setAdavuSpeed] = useState<TriKalaSpeed>('madhyama');

  const shadesEngineRef = useRef<EndaroAudioEngine | null>(null);
  const adavuEngineRef = useRef<NattuvangamAudioEngine | null>(null);

  if (!shadesEngineRef.current) {
    shadesEngineRef.current = new EndaroAudioEngine();
  }
  if (!adavuEngineRef.current) {
    adavuEngineRef.current = new NattuvangamAudioEngine();
  }

  useEffect(() => {
    adavuEngineRef.current?.setSpeed(adavuSpeed);
  }, [adavuSpeed]);

  useEffect(() => {
    return () => {
      shadesEngineRef.current?.stop();
      adavuEngineRef.current?.stop();
    };
  }, []);

  const handleSelectFilm = (film: 'shades' | 'adavu') => {
    shadesEngineRef.current?.stop();
    adavuEngineRef.current?.stop();
    setIsPlaying(false);
    setSelectedFilm(film);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      shadesEngineRef.current?.stop();
      adavuEngineRef.current?.stop();
      setIsPlaying(false);
    } else {
      if (selectedFilm === 'shades') {
        adavuEngineRef.current?.stop();
        shadesEngineRef.current?.start(0);
      } else {
        shadesEngineRef.current?.stop();
        adavuEngineRef.current?.start(0);
      }
      setIsPlaying(true);
    }
  };

  const handlePause = () => {
    shadesEngineRef.current?.stop();
    adavuEngineRef.current?.stop();
    setIsPlaying(false);
  };

  return (
    <section
      id="showreel"
      className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#D6CBB8] print-break-before"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#786D62] mb-2">
            02. Freelance Video Editing Showreel
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#181411] text-balance">
            Synchronized Musical Films (HD · WebM Export)
          </h2>
          <p className="text-sm text-[#534A41] mt-2 max-w-2xl leading-relaxed">
            Two original rhythm-edited short films rendered in real time—complete with live Carnatic audio synthesis, kinetic chapter typography, and downloadable 1280×720 WebM deliverables.
          </p>
        </div>

        {/* Film Switcher */}
        <div
          role="tablist"
          aria-label="Select musical film"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#ECE4D4] border border-[#D6CBB8] print:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedFilm === 'adavu'}
            onClick={() => handleSelectFilm('adavu')}
            className={`px-4 py-2 min-h-[40px] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedFilm === 'adavu'
                ? 'bg-[#181411] text-[#F7F2E8]'
                : 'text-[#534A41] hover:text-[#181411]'
            }`}
          >
            Film 01 · Bharatanatyam Adavus (0:36)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedFilm === 'shades'}
            onClick={() => handleSelectFilm('shades')}
            className={`px-4 py-2 min-h-[40px] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedFilm === 'shades'
                ? 'bg-[#181411] text-[#F7F2E8]'
                : 'text-[#534A41] hover:text-[#181411]'
            }`}
          >
            Film 02 · Endaro Mahanubhavulu (0:36)
          </button>
        </div>
      </div>

      {/* Live Interactive Video Player (Hidden in PDF Print where Storyboards render instead) */}
      <div className="print:hidden">
        {selectedFilm === 'adavu' ? (
          <AdavuVideoStage
            audioEngine={adavuEngineRef.current}
            speed={adavuSpeed}
            onChangeSpeed={setAdavuSpeed}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onPause={handlePause}
            embedded
          />
        ) : (
          <MusicalVideoStage
            audioEngine={shadesEngineRef.current}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onPause={handlePause}
            embedded
          />
        )}
      </div>

      {/* Print-Ready Storyboard Matrix (Visible in PDF Export AND as clean director reference below video) */}
      <div className="mt-10 pt-8 border-t border-[#D6CBB8]">
        <h3 className="text-xs font-mono-tabular uppercase tracking-widest text-[#786D62] mb-5">
          Director’s Storyboard & Timecode Sheet (Included in PDF Portfolio)
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Film 1 Storyboard */}
          <div className="border border-[#D6CBB8] bg-white p-5 print-avoid-break">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h4 className="font-display text-xl font-semibold text-[#181411]">
                Film 01 · Anatomy of Endurance (Adavus)
              </h4>
              <span className="text-xs font-mono-tabular text-[#9E1B24]">0:36 · Tri-Kala</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {ADAVU_VIDEO_CHAPTERS.map((chap) => (
                <div key={chap.index} className="flex flex-col">
                  <div className="aspect-[3/4] overflow-hidden border border-[#D6CBB8] bg-[#ECE4D4]">
                    <img
                      src={ADAVU_PLATES[chap.plateId].src}
                      alt={chap.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[10px] font-mono-tabular text-[#786D62] mt-1.5">
                    0:0{chap.startSec}–0:{String(chap.endSec).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-semibold text-[#181411] truncate">
                    {chap.sollukattuLine.split('·')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Film 2 Storyboard */}
          <div className="border border-[#D6CBB8] bg-white p-5 print-avoid-break">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h4 className="font-display text-xl font-semibold text-[#181411]">
                Film 02 · Endaro Mahanubhavulu (Shades)
              </h4>
              <span className="text-xs font-mono-tabular text-[#9E1B24]">0:36 · Raag Sri</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {VIDEO_CHAPTERS.map((chap) => {
                const art = SHADE_ARTWORKS[chap.shadeId];
                return (
                  <div key={chap.index} className="flex flex-col">
                    <div className="aspect-[3/4] overflow-hidden border border-[#D6CBB8] bg-[#ECE4D4]">
                      <img
                        src={art.src}
                        alt={chap.title}
                        style={{ transform: `scale(${art.cropZoom ?? 1})` }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[10px] font-mono-tabular text-[#786D62] mt-1.5">
                      0:0{chap.startSec}–0:{String(chap.endSec).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-semibold text-[#181411] truncate">
                      {chap.transliteration}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
