import React, { useEffect, useRef, useState } from 'react';
import { Download, FileCode2, Maximize2, Pause, Play, X } from 'lucide-react';
import { EndaroAudioEngine } from '../audio/endaroAudioEngine';
import { NattuvangamAudioEngine } from '../audio/nattuvangamAudioEngine';
import { TaalAudioEngine } from '../audio/taalEngine';
import { ADAVU_PALETTES, ADAVU_PLATE_LIST, TRI_KALA_SPEEDS } from '../data/adavuData';
import { POSTER_CATALOG, PortfolioProjectId } from '../data/portfolioCatalog';
import { SHADE_LIST, SHADES_PALETTES } from '../data/shadesData';
import { COMPOSITIONS, POSTER_COLORWAYS, TAAL_PRESETS } from '../data/taalPresets';
import { AdavuPosterConfig, TriKalaSpeed } from '../types/adavu';
import { PosterColorwayId, PosterComposition, PosterConfig } from '../types/poster';
import { PosterLayoutMode, ShadeId, ShadesPaletteId, ShadesPosterConfig } from '../types/shades';
import { exportPosterAsPng, exportPosterAsSvg } from '../utils/posterExport';
import { AdavuPosterCanvas } from './AdavuPosterCanvas';
import { ShadesPosterCanvas } from './ShadesPosterCanvas';
import { TaalPosterCanvas } from './TaalPosterCanvas';

export const PosterTriptychSection: React.FC = () => {
  const [activeAudioId, setActiveAudioId] = useState<PortfolioProjectId | null>(null);
  const [inspectProject, setInspectProject] = useState<PortfolioProjectId | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // Poster 1 state (Taal Se Taal Mila)
  const [taalConfig, setTaalConfig] = useState<PosterConfig>({
    composition: 'avartan',
    colorway: 'monsoon-indigo',
    editionTitle: 'Monsoon Acoustic Print · Keherwa Rhythm Study',
    showDevanagari: true,
    showBols: true,
    showRainVectors: true,
    showGridGuides: true,
  });
  const [taalStep, setTaalStep] = useState(0);
  const [taalEnergy, setTaalEnergy] = useState({ bayan: 0, dayan: 0, ghungroo: 0, rain: 0 });
  const taalSvgRef = useRef<SVGSVGElement | null>(null);
  const taalEngineRef = useRef<TaalAudioEngine | null>(null);

  // Poster 2 state (Shades of a Lady)
  const [shadesConfig, setShadesConfig] = useState<ShadesPosterConfig>({
    selectedShade: 'kanjeevaram',
    layout: 'triptych-arch',
    palette: 'kanjeevaram-obsidian',
    editionHeadline: 'Shades of a Lady',
    editionSubtitle: 'Endaro Mahanubhavulu · Raag Sri & Adi Taal Study',
    showTeluguScript: true,
    showRagaSpectrum: true,
    showAdiTaalHalo: true,
  });
  const [shadesTel, setShadesTel] = useState({
    beatIndex: 0,
    mridangamEnergy: 0,
    melodyEnergy: 0,
    swaraLabel: 'Sa',
  });
  const shadesSvgRef = useRef<SVGSVGElement | null>(null);
  const shadesEngineRef = useRef<EndaroAudioEngine | null>(null);

  // Poster 3 state (Bharatanatyam Adavus)
  const [adavuConfig, setAdavuConfig] = useState<AdavuPosterConfig>({
    selectedPlate: 'aramandi',
    layout: 'mandala-stance',
    palette: 'teak-alta',
    headline: 'Anatomy of Endurance',
    subtitle: 'Bharatanatyam Adavus · The Struggle of an Indian Classical Dancer',
    showTamilScript: true,
    showAngleGeometry: true,
    showSollukattuStrip: true,
  });
  const [adavuSpeed, setAdavuSpeed] = useState<TriKalaSpeed>('madhyama');
  const [adavuTel, setAdavuTel] = useState({
    beatIndex: 0,
    cymbalEnergy: 0,
    stompEnergy: 0,
    violinEnergy: 0,
    activeSyllable: 'THAI',
  });
  const adavuSvgRef = useRef<SVGSVGElement | null>(null);
  const adavuEngineRef = useRef<NattuvangamAudioEngine | null>(null);

  const inspectSvgRef = useRef<SVGSVGElement | null>(null);

  if (!taalEngineRef.current) {
    taalEngineRef.current = new TaalAudioEngine(TAAL_PRESETS[0].pattern, TAAL_PRESETS[0].bpm);
  }
  if (!shadesEngineRef.current) {
    shadesEngineRef.current = new EndaroAudioEngine();
  }
  if (!adavuEngineRef.current) {
    adavuEngineRef.current = new NattuvangamAudioEngine();
  }

  useEffect(() => {
    taalEngineRef.current?.setOnStepChange((step) => setTaalStep(step));
    return () => {
      taalEngineRef.current?.stop();
      shadesEngineRef.current?.stop();
      adavuEngineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    adavuEngineRef.current?.setSpeed(adavuSpeed);
  }, [adavuSpeed]);

  // 60fps animation sync for whichever poster audio is playing
  useEffect(() => {
    if (!activeAudioId) {
      setTaalEnergy({ bayan: 0, dayan: 0, ghungroo: 0, rain: 0 });
      setShadesTel({ beatIndex: 0, mridangamEnergy: 0, melodyEnergy: 0, swaraLabel: 'Sa' });
      setAdavuTel({
        beatIndex: 0,
        cymbalEnergy: 0,
        stompEnergy: 0,
        violinEnergy: 0,
        activeSyllable: 'THAI',
      });
      return;
    }

    let rafId = 0;
    const tick = () => {
      if (activeAudioId === 'taal' && taalEngineRef.current) {
        taalEngineRef.current.decayEnergy(0.89);
        setTaalEnergy({ ...taalEngineRef.current.getEnergy() });
      } else if (activeAudioId === 'shades' && shadesEngineRef.current) {
        shadesEngineRef.current.decayEnergy(0.9);
        setShadesTel({ ...shadesEngineRef.current.getTelemetry() });
      } else if (activeAudioId === 'adavu' && adavuEngineRef.current) {
        adavuEngineRef.current.decayEnergy(0.89);
        setAdavuTel({ ...adavuEngineRef.current.getTelemetry() });
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeAudioId]);

  const togglePosterAudio = (id: PortfolioProjectId) => {
    taalEngineRef.current?.stop();
    shadesEngineRef.current?.stop();
    adavuEngineRef.current?.stop();

    if (activeAudioId === id) {
      setActiveAudioId(null);
      return;
    }

    if (id === 'taal') {
      taalEngineRef.current?.start();
    } else if (id === 'shades') {
      shadesEngineRef.current?.start(0);
    } else {
      adavuEngineRef.current?.start(0);
    }
    setActiveAudioId(id);
  };

  const notify = (msg: string) => {
    setExportStatus(msg);
    window.setTimeout(() => {
      setExportStatus((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleDownloadPng = async (id: PortfolioProjectId, ref: SVGSVGElement | null) => {
    if (!ref) return;
    notify(`Rendering ${id} PNG (2400×3200px)...`);
    try {
      await exportPosterAsPng(ref, `portfolio-${id}-poster-2400x3200.png`);
      notify(`Exported ${id} 2400×3200px PNG`);
    } catch {
      notify('PNG export failed — try SVG export');
    }
  };

  const handleDownloadSvg = async (id: PortfolioProjectId, ref: SVGSVGElement | null) => {
    if (!ref) return;
    await exportPosterAsSvg(ref, `portfolio-${id}-poster.svg`);
    notify(`Exported ${id} Vector SVG`);
  };

  return (
    <section
      id="posters"
      className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#D6CBB8]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#786D62] mb-2">
            01. Selected Graphic Design Works
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#181411] text-balance">
            Three Rhythm-Driven Exhibition Posters
          </h2>
          <p className="text-sm text-[#534A41] mt-2 max-w-2xl leading-relaxed">
            Each poster translates an Indian classical or film musical rhythm into vector print architecture. Preview live audio, switch compositions or palettes, or download print-ready 2400×3200px files.
          </p>
        </div>

        {exportStatus && (
          <p role="status" className="text-xs font-mono-tabular text-[#9E1B24] print:hidden">
            {exportStatus}
          </p>
        )}
      </div>

      {/* 3-Poster Exhibition Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {POSTER_CATALOG.map((item) => {
          const isAudioPlaying = activeAudioId === item.id;
          const svgRefForItem =
            item.id === 'taal'
              ? taalSvgRef
              : item.id === 'shades'
                ? shadesSvgRef
                : adavuSvgRef;

          return (
            <article
              key={item.id}
              className="flex flex-col border border-[#D6CBB8] bg-white p-5 print-avoid-break"
            >
              {/* Header Kicker */}
              <div className="flex items-center justify-between gap-2 text-xs text-[#786D62] mb-3">
                <span className="font-mono-tabular uppercase tracking-widest text-[#9E1B24] font-semibold">
                  {item.indexLabel}
                </span>
                <span className={`${item.nativeScriptClass} text-sm text-[#181411]`}>
                  {item.nativeTitle}
                </span>
              </div>

              {/* Poster Frame */}
              <div className="bg-[#ECE4D4] p-3 border border-[#D6CBB8]">
                {item.id === 'taal' && (
                  <TaalPosterCanvas
                    svgRef={taalSvgRef}
                    pattern={TAAL_PRESETS[0].pattern}
                    config={taalConfig}
                    bpm={TAAL_PRESETS[0].bpm}
                    isPlaying={isAudioPlaying}
                    currentStep={taalStep}
                    energy={taalEnergy}
                  />
                )}
                {item.id === 'shades' && (
                  <ShadesPosterCanvas
                    svgRef={shadesSvgRef}
                    config={shadesConfig}
                    isPlaying={isAudioPlaying}
                    telemetry={shadesTel}
                  />
                )}
                {item.id === 'adavu' && (
                  <AdavuPosterCanvas
                    svgRef={adavuSvgRef}
                    config={adavuConfig}
                    speed={adavuSpeed}
                    isPlaying={isAudioPlaying}
                    telemetry={adavuTel}
                  />
                )}
              </div>

              {/* Poster Metadata & Brief */}
              <div className="mt-4 flex-1 flex flex-col">
                <h3 className="font-display text-2xl font-semibold text-[#181411]">
                  {item.title}
                </h3>
                <p className="text-xs font-mono-tabular text-[#786D62] mt-1">
                  {item.musicRef}
                </p>
                <p className="text-sm text-[#534A41] leading-relaxed mt-3">{item.summary}</p>

                {/* Unboxed Deliverables Text Line */}
                <p className="text-xs text-[#786D62] mt-3 pt-3 border-t border-[#ECE4D4]">
                  {item.deliverables.join(' · ')}
                </p>

                {/* Quick Variation Controls (Hidden in Print) */}
                <div className="mt-4 pt-4 border-t border-[#ECE4D4] flex flex-col gap-2.5 print:hidden">
                  {item.id === 'taal' && (
                    <div className="grid grid-cols-3 gap-1.5">
                      {COMPOSITIONS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setTaalConfig((prev) => ({
                              ...prev,
                              composition: c.id as PosterComposition,
                            }))
                          }
                          className={`px-2 py-1.5 text-[11px] font-medium border truncate cursor-pointer ${
                            taalConfig.composition === c.id
                              ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                              : 'bg-[#F7F2E8] text-[#534A41] border-[#D6CBB8] hover:text-[#181411]'
                          }`}
                        >
                          {c.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  )}

                  {item.id === 'shades' && (
                    <div className="grid grid-cols-4 gap-1.5">
                      {SHADE_LIST.map((sh, i) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() =>
                            setShadesConfig((prev) => ({
                              ...prev,
                              selectedShade: sh.id as ShadeId,
                            }))
                          }
                          className={`px-2 py-1.5 text-[11px] font-mono-tabular border truncate cursor-pointer ${
                            shadesConfig.selectedShade === sh.id
                              ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                              : 'bg-[#F7F2E8] text-[#534A41] border-[#D6CBB8] hover:text-[#181411]'
                          }`}
                        >
                          Sh. {i + 1}
                        </button>
                      ))}
                    </div>
                  )}

                  {item.id === 'adavu' && (
                    <div className="grid grid-cols-4 gap-1.5">
                      {ADAVU_PLATE_LIST.map((pl, i) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() =>
                            setAdavuConfig((prev) => ({
                              ...prev,
                              selectedPlate: pl.id,
                            }))
                          }
                          className={`px-2 py-1.5 text-[11px] font-mono-tabular border truncate cursor-pointer ${
                            adavuConfig.selectedPlate === pl.id
                              ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                              : 'bg-[#F7F2E8] text-[#534A41] border-[#D6CBB8] hover:text-[#181411]'
                          }`}
                        >
                          Act {i + 1}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Action Row */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => togglePosterAudio(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isAudioPlaying
                          ? 'bg-[#9E1B24] text-white'
                          : 'bg-[#ECE4D4] text-[#181411] hover:bg-[#DFD4BF]'
                      }`}
                    >
                      {isAudioPlaying ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {isAudioPlaying ? 'Pause' : 'Play Beat'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setInspectProject(item.id)}
                        aria-label={`Inspect ${item.title} full poster`}
                        className="p-2 min-h-[38px] min-w-[38px] border border-[#D6CBB8] text-[#181411] hover:bg-[#ECE4D4] cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadSvg(item.id, svgRefForItem.current)}
                        aria-label={`Download ${item.title} SVG`}
                        className="p-2 min-h-[38px] min-w-[38px] border border-[#D6CBB8] text-[#181411] hover:bg-[#ECE4D4] cursor-pointer"
                      >
                        <FileCode2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPng(item.id, svgRefForItem.current)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium bg-[#181411] text-[#F7F2E8] hover:bg-[#322B25] cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        PNG
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Poster Inspector Modal */}
      {inspectProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Poster studio inspector"
          className="fixed inset-0 z-50 bg-[#14110F]/95 flex items-center justify-center p-4 sm:p-8 overflow-y-auto print:hidden"
        >
          <div className="w-full max-w-[1100px] bg-[#F7F2E8] text-[#181411] border border-[#D6CBB8] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[#ECE4D4] p-4 sm:p-6 border border-[#D6CBB8]">
              {inspectProject === 'taal' && (
                <TaalPosterCanvas
                  svgRef={inspectSvgRef}
                  pattern={TAAL_PRESETS[0].pattern}
                  config={taalConfig}
                  bpm={TAAL_PRESETS[0].bpm}
                  isPlaying={activeAudioId === 'taal'}
                  currentStep={taalStep}
                  energy={taalEnergy}
                />
              )}
              {inspectProject === 'shades' && (
                <ShadesPosterCanvas
                  svgRef={inspectSvgRef}
                  config={shadesConfig}
                  isPlaying={activeAudioId === 'shades'}
                  telemetry={shadesTel}
                />
              )}
              {inspectProject === 'adavu' && (
                <AdavuPosterCanvas
                  svgRef={inspectSvgRef}
                  config={adavuConfig}
                  speed={adavuSpeed}
                  isPlaying={activeAudioId === 'adavu'}
                  telemetry={adavuTel}
                />
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#D6CBB8] pb-4">
                <div>
                  <span className="text-xs font-mono-tabular uppercase tracking-widest text-[#9E1B24]">
                    {POSTER_CATALOG.find((p) => p.id === inspectProject)?.indexLabel}
                  </span>
                  <h3 className="font-display text-2xl font-semibold mt-1">
                    {POSTER_CATALOG.find((p) => p.id === inspectProject)?.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectProject(null)}
                  aria-label="Close inspector"
                  className="p-2 min-h-[40px] min-w-[40px] border border-[#D6CBB8] hover:bg-[#ECE4D4] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Project-specific Inspector Controls */}
              {inspectProject === 'taal' && (
                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#786D62] mb-2">
                      Composition
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {COMPOSITIONS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setTaalConfig((prev) => ({
                              ...prev,
                              composition: c.id as PosterComposition,
                            }))
                          }
                          className={`px-3 py-2 text-left text-xs font-medium border cursor-pointer ${
                            taalConfig.composition === c.id
                              ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                              : 'bg-white border-[#D6CBB8]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#786D62] mb-2">
                      Colorway
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(Object.keys(POSTER_COLORWAYS) as PosterColorwayId[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setTaalConfig((prev) => ({ ...prev, colorway: key }))}
                          className={`px-2.5 py-2 text-xs border cursor-pointer ${
                            taalConfig.colorway === key
                              ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                              : 'bg-white border-[#D6CBB8]'
                          }`}
                        >
                          {POSTER_COLORWAYS[key].name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {inspectProject === 'shades' && (
                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#786D62] mb-2">
                      Layout Mode
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(['triptych-arch', 'quadtych-grid', 'editorial-split'] as PosterLayoutMode[]).map(
                        (lay) => (
                          <button
                            key={lay}
                            type="button"
                            onClick={() => setShadesConfig((prev) => ({ ...prev, layout: lay }))}
                            className={`px-3 py-2 text-left text-xs font-medium border cursor-pointer ${
                              shadesConfig.layout === lay
                                ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                                : 'bg-white border-[#D6CBB8]'
                            }`}
                          >
                            {lay === 'triptych-arch'
                              ? 'Archival Lotus Arch'
                              : lay === 'quadtych-grid'
                                ? 'Four Shades Quadtych'
                                : 'Editorial Raga Split'}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#786D62] mb-2">
                      Palette
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(Object.keys(SHADES_PALETTES) as ShadesPaletteId[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setShadesConfig((prev) => ({ ...prev, palette: key }))}
                          className={`px-2.5 py-2 text-xs border cursor-pointer ${
                            shadesConfig.palette === key
                              ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                              : 'bg-white border-[#D6CBB8]'
                          }`}
                        >
                          {SHADES_PALETTES[key].name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {inspectProject === 'adavu' && (
                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#786D62] mb-2">
                      Tri-Kala Practice Speed
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['vilamba', 'madhyama', 'druta'] as TriKalaSpeed[]).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setAdavuSpeed(sp)}
                          className={`px-2.5 py-2 text-xs font-mono-tabular border cursor-pointer ${
                            adavuSpeed === sp
                              ? 'bg-[#9E1B24] text-white border-[#9E1B24]'
                              : 'bg-white border-[#D6CBB8]'
                          }`}
                        >
                          {TRI_KALA_SPEEDS[sp].bpm} BPM
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#786D62] mb-2">
                      Print Colorway
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.keys(ADAVU_PALETTES).map((key) => {
                        const k = key as keyof typeof ADAVU_PALETTES;
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setAdavuConfig((prev) => ({ ...prev, palette: k }))}
                            className={`px-2.5 py-2 text-xs border cursor-pointer ${
                              adavuConfig.palette === k
                                ? 'bg-[#181411] text-[#F7F2E8] border-[#181411]'
                                : 'bg-white border-[#D6CBB8]'
                            }`}
                          >
                            {ADAVU_PALETTES[k].name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-4 border-t border-[#D6CBB8]">
                <button
                  type="button"
                  onClick={() => togglePosterAudio(inspectProject)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold bg-[#9E1B24] text-white hover:bg-[#7F151D] cursor-pointer"
                >
                  {activeAudioId === inspectProject ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {activeAudioId === inspectProject ? 'Pause Live Rhythm' : 'Play Live Rhythm'}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadPng(inspectProject, inspectSvgRef.current)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] text-xs font-semibold bg-[#181411] text-[#F7F2E8] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSvg(inspectProject, inspectSvgRef.current)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] text-xs font-semibold bg-white border border-[#181411] cursor-pointer"
                  >
                    <FileCode2 className="w-4 h-4" />
                    Export SVG
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
