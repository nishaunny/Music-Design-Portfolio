import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Film,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NattuvangamAudioEngine } from '../audio/nattuvangamAudioEngine';
import {
  ADAVU_PLATE_LIST,
  ADAVU_PLATES,
  ADAVU_VIDEO_CHAPTERS,
  ADAVU_VIDEO_DURATION_SEC,
  SOLLUKATTU_BEATS,
  TRI_KALA_SPEEDS,
} from '../data/adavuData';
import { AdavuPlateId, TriKalaSpeed } from '../types/adavu';

interface AdavuVideoStageProps {
  audioEngine: NattuvangamAudioEngine;
  speed: TriKalaSpeed;
  onChangeSpeed: (speed: TriKalaSpeed) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPause: () => void;
  embedded?: boolean;
}

function formatClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export const AdavuVideoStage: React.FC<AdavuVideoStageProps> = ({
  audioEngine,
  speed,
  onChangeSpeed,
  isPlaying,
  onTogglePlay,
  onPause,
  embedded = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Partial<Record<AdavuPlateId, HTMLImageElement>>>({});
  const elapsedRef = useRef<number>(0);

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [videoNotice, setVideoNotice] = useState<string | null>(null);
  const [cinemaOpen, setCinemaOpen] = useState<boolean>(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    ADAVU_PLATE_LIST.forEach((plate) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = plate.src;
      img.onload = () => {
        imagesRef.current[plate.id] = img;
      };
    });
  }, []);

  const drawFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const tel = audioEngine.getTelemetry();
      const cymbalPulse = isPlaying ? tel.cymbalEnergy : 0.1;
      const stompPulse = isPlaying ? tel.stompEnergy : 0.12;

      const chapter =
        ADAVU_VIDEO_CHAPTERS.find((c) => timeSec >= c.startSec && timeSec < c.endSec) ??
        ADAVU_VIDEO_CHAPTERS[ADAVU_VIDEO_CHAPTERS.length - 1];
      const progress = Math.min(
        1,
        Math.max(0, (timeSec - chapter.startSec) / (chapter.endSec - chapter.startSec)),
      );

      // Deep dark teak-and-charcoal theater canvas
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#0D0B0A');
      bgGrad.addColorStop(0.55, '#191411');
      bgGrad.addColorStop(1, '#080707');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Nattuvangam bronze cymbal & Aramandi geometric rings
      ctx.save();
      const cx = chapter.index === 3 ? W * 0.5 : W * 0.28;
      const cy = H * 0.5;
      for (let i = 0; i < 5; i++) {
        const radius = 120 + i * 64 + stompPulse * (20 - i * 3);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle =
          i === 1
            ? `rgba(184, 41, 47, ${0.36 + stompPulse * 0.4})`
            : `rgba(212, 163, 89, ${0.09 + cymbalPulse * 0.16})`;
        ctx.lineWidth = i === 1 ? 1.8 : 1;
        ctx.stroke();
      }
      ctx.restore();

      const drawPlate = (
        plateId: AdavuPlateId,
        dx: number,
        dy: number,
        dw: number,
        dh: number,
        zoom = 1,
      ) => {
        const img = imagesRef.current[plateId];
        if (!img) {
          ctx.fillStyle = '#201B18';
          ctx.fillRect(dx, dy, dw, dh);
          return;
        }
        const imgAspect = img.width / img.height;
        const boxAspect = dw / dh;
        let sw = img.width;
        let sh = img.height;
        if (imgAspect > boxAspect) {
          sw = img.height * boxAspect;
        } else {
          sh = img.width / boxAspect;
        }
        sw /= zoom;
        sh /= zoom;
        const sx = (img.width - sw) / 2;
        const sy = (img.height - sh) / 2;

        ctx.save();
        ctx.beginPath();
        ctx.rect(dx, dy, dw, dh);
        ctx.clip();
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
        ctx.restore();
      };

      const fadeIn = Math.min(1, progress * 5);
      const fadeOut = Math.min(1, (1 - progress) * 5);
      const alpha = Math.max(0.18, Math.min(fadeIn, fadeOut, 1));

      ctx.save();
      ctx.globalAlpha = alpha;

      if (chapter.index < 3) {
        // Chapters 1-3: Dramatic portrait plate + geometric posture guides + Sollukattu pulse
        const fw = 372;
        const fh = 496;
        const fx = 96;
        const fy = (H - fh) / 2 - 14;
        const kenBurns = 1 + progress * 0.065;

        ctx.strokeStyle = 'rgba(212, 163, 89, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(fx - 8, fy - 8, fw + 16, fh + 16);
        drawPlate(chapter.plateId, fx, fy, fw, fh, kenBurns);

        // Subtle alignment crosshair over portrait
        ctx.strokeStyle = `rgba(184, 41, 47, ${0.25 + stompPulse * 0.3})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(fx + fw / 2, fy - 18);
        ctx.lineTo(fx + fw / 2, fy + fh + 18);
        ctx.stroke();

        // Editorial right column
        const tx = 532;
        ctx.fillStyle = '#D4A359';
        ctx.font = '500 13px "JetBrains Mono", monospace';
        ctx.fillText(chapter.title.toUpperCase(), tx, 162);

        ctx.fillStyle = '#F3ECE1';
        ctx.font = '600 34px "Noto Serif Tamil", serif';
        ctx.fillText(chapter.tamilTitle, tx, 224);

        ctx.fillStyle = '#B8292F';
        ctx.font = '700 28px "JetBrains Mono", monospace';
        ctx.fillText(chapter.sollukattuLine, tx, 286);

        // Wrap poetic line cleanly across 2 lines if long
        ctx.fillStyle = 'rgba(243, 236, 225, 0.86)';
        ctx.font = 'italic 22px "Bodoni Moda", Georgia, serif';
        const words = chapter.poeticLine.split(' ');
        let line1 = '';
        let line2 = '';
        for (const w of words) {
          if ((line1 + ' ' + w).trim().length <= 42) {
            line1 = (line1 + ' ' + w).trim();
          } else {
            line2 = (line2 + ' ' + w).trim();
          }
        }
        ctx.fillText(line1, tx, 342);
        if (line2) ctx.fillText(line2, tx, 374);

        const plateMeta = ADAVU_PLATES[chapter.plateId];
        ctx.fillStyle = 'rgba(212, 163, 89, 0.88)';
        ctx.font = '500 12px "JetBrains Mono", monospace';
        ctx.fillText(
          `${plateMeta.adavuName.toUpperCase()}  ·  ${plateMeta.stanceAngle.toUpperCase()}`,
          tx,
          428,
        );

        // 8-beat Sollukattu kinetic footwork bars
        const baseY = 534;
        SOLLUKATTU_BEATS.forEach((b, idx) => {
          const bx = tx + idx * 80;
          const active = isPlaying && tel.beatIndex === idx;
          const barH = active ? 48 + stompPulse * 38 : idx === 0 ? 32 : 16;
          ctx.fillStyle = active ? '#B8292F' : 'rgba(243, 236, 225, 0.24)';
          ctx.fillRect(bx, baseY - barH, 46, barH);

          ctx.fillStyle = active ? '#F3ECE1' : 'rgba(243, 236, 225, 0.56)';
          ctx.font = '500 11px "JetBrains Mono", monospace';
          ctx.fillText(b.syllable, bx + 6, baseY + 20);
        });
      } else {
        // Chapter 4 Finale: 4-Act Evolution Showcase culminating in the Amber Stage Beam
        const cw = 236;
        const ch = 316;
        const gap = 30;
        const startX = (W - (cw * 4 + gap * 3)) / 2;
        const cyTop = 140;

        ADAVU_PLATE_LIST.forEach((p, idx) => {
          const x = startX + idx * (cw + gap);
          const lift = idx === 3 ? 12 : 0;
          ctx.strokeStyle =
            idx === 3 ? 'rgba(212, 163, 89, 0.9)' : 'rgba(243, 236, 225, 0.35)';
          ctx.lineWidth = idx === 3 ? 2 : 1;
          ctx.strokeRect(x - 5, cyTop - 5 - lift, cw + 10, ch + 10);

          drawPlate(p.id, x, cyTop - lift, cw, ch, 1 + progress * 0.04);

          ctx.fillStyle = idx === 3 ? '#D4A359' : '#F3ECE1';
          ctx.font = '500 12px "JetBrains Mono", monospace';
          ctx.fillText(p.actLabel.toUpperCase(), x, cyTop + ch + 26 - lift);
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = '#D4A359';
        ctx.font = '600 28px "Noto Serif Tamil", serif';
        ctx.fillText(chapter.tamilTitle, W / 2, 548);

        ctx.fillStyle = '#F3ECE1';
        ctx.font = 'italic 26px "Bodoni Moda", Georgia, serif';
        ctx.fillText(chapter.poeticLine, W / 2, 596);
        ctx.textAlign = 'left';
      }

      ctx.restore();

      // Bottom cinema timeline & Tri-kala telemetry bar
      ctx.fillStyle = 'rgba(243, 236, 225, 0.14)';
      ctx.fillRect(48, H - 34, W - 96, 3);
      ctx.fillStyle = '#B8292F';
      ctx.fillRect(48, H - 34, ((W - 96) * timeSec) / ADAVU_VIDEO_DURATION_SEC, 3);

      const speedMeta = TRI_KALA_SPEEDS[speed];
      ctx.fillStyle = 'rgba(243, 236, 225, 0.68)';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(
        `${speedMeta.label.toUpperCase()} (${speedMeta.bpm} BPM)  ·  SOLLUKATTU: ${
          isPlaying ? tel.activeSyllable : 'THAI'
        }`,
        48,
        H - 48,
      );
    },
    [audioEngine, isPlaying, speed],
  );

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      if (isPlaying) {
        audioEngine.decayEnergy(0.89);
        elapsedRef.current = (elapsedRef.current + dt) % ADAVU_VIDEO_DURATION_SEC;
        setCurrentTime(elapsedRef.current);

        if (
          recorderRef.current &&
          recorderRef.current.state === 'recording' &&
          elapsedRef.current >= ADAVU_VIDEO_DURATION_SEC - 0.12
        ) {
          recorderRef.current.stop();
        }
      }

      drawFrame(elapsedRef.current);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [audioEngine, drawFrame, isPlaying]);

  const handleSeek = (sec: number) => {
    elapsedRef.current = sec;
    setCurrentTime(sec);
    audioEngine.seekToSecond(sec);
    drawFrame(sec);
  };

  const handleRestart = () => {
    handleSeek(0);
    if (!isPlaying) onTogglePlay();
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioEngine.setMuted(next);
  };

  const handleRecordVideo = () => {
    if (isRecording && recorderRef.current) {
      recorderRef.current.stop();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      setVideoNotice('Video recording requires a modern desktop browser.');
      return;
    }

    try {
      const cStream = canvas.captureStream(30);
      const aStream = audioEngine.getAudioStream();
      const tracks = [
        ...cStream.getVideoTracks(),
        ...(aStream ? aStream.getAudioTracks() : []),
      ];
      const stream = new MediaStream(tracks);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';

      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'bharatanatyam-adavus-struggle-film.webm';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setIsRecording(false);
        setVideoNotice('Downloaded musical film (.webm)');
        onPause();
      };

      recorderRef.current = rec;
      handleSeek(0);
      if (!isPlaying) onTogglePlay();
      rec.start(250);
      setIsRecording(true);
      setVideoNotice('Recording 36s musical film — click Stop anytime to save early');
    } catch {
      setVideoNotice('Unable to start video recorder in this browser.');
      setIsRecording(false);
    }
  };

  const activeChapter =
    ADAVU_VIDEO_CHAPTERS.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ??
    ADAVU_VIDEO_CHAPTERS[0];

  return (
    <section
      id={embedded ? undefined : 'musical-video'}
      className={
        embedded
          ? ''
          : 'max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#D8CFC0]'
      }
    >
      <div
        className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${
          embedded ? 'mb-4' : 'mb-8'
        }`}
      >
        {!embedded ? (
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#786E65] mb-2">
              02. Synchronized Musical Short Film
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#181512] text-balance">
              Anatomy of Endurance — Adavu Film
            </h2>
            <p className="text-sm text-[#554D45] mt-2 max-w-2xl leading-relaxed">
              Four choreographed chapters tracing a Bharatanatyam dancer’s struggle—scored live with Nattuvangam bronze cymbals, tattukazhi wood block, ghungroo floor strikes, and Carnatic violin.
            </p>
          </div>
        ) : (
          <div className="text-xs font-mono-tabular text-[#534A41]">
            <span className="text-[#181411] font-semibold">Anatomy of Endurance</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Nattuvangam, Tattukazhi & Carnatic Violin (1280×720 HD)</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRecordVideo}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isRecording
                ? 'bg-[#9E1B24] text-white hover:bg-[#7D141B]'
                : 'bg-[#181512] text-[#F6F2EA] hover:bg-[#322B25]'
            }`}
          >
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            {isRecording ? 'Stop & Save Video (.webm)' : 'Record & Download Video'}
          </button>

          <button
            type="button"
            onClick={() => setCinemaOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#C4B9A6] text-[#181512] hover:bg-[#ECE6DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            Cinema Mode
          </button>
        </div>
      </div>

      <div
        className={
          cinemaOpen
            ? 'fixed inset-0 z-50 bg-[#0A0908] p-4 sm:p-8 flex flex-col items-center justify-center'
            : 'border border-[#D8CFC0] bg-[#14110F]'
        }
      >
        {cinemaOpen && (
          <div className="w-full max-w-[1160px] flex items-center justify-between mb-4 text-[#F3ECE1]">
            <span className="text-xs font-mono-tabular uppercase tracking-widest text-[#D4A359]">
              {activeChapter.title}
            </span>
            <button
              type="button"
              onClick={() => setCinemaOpen(false)}
              aria-label="Exit cinema mode"
              className="p-2 min-h-[40px] min-w-[40px] border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className={cinemaOpen ? 'w-full max-w-[1160px]' : 'w-full'}>
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="w-full h-auto block aspect-video bg-[#0D0B0A]"
          />
        </div>

        <div
          className={`w-full ${
            cinemaOpen
              ? 'max-w-[1160px] bg-[#1B1714] border border-white/10 mt-3'
              : 'bg-[#ECE6DA] border-t border-[#D8CFC0]'
          } px-4 sm:px-6 py-4 flex flex-col gap-4`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#9E1B24] text-white hover:bg-[#7F151D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause Film' : 'Play Adavu Film'}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart musical film"
                className="p-2 min-h-[40px] min-w-[40px] bg-white border border-[#C4B9A6] text-[#181512] hover:bg-[#F6F2EA] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="p-2 min-h-[40px] min-w-[40px] bg-white border border-[#C4B9A6] text-[#181512] hover:bg-[#F6F2EA] transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Tri-kala quick speed toggle */}
            <div className="flex items-center gap-1 p-1 bg-white/80 border border-[#D8CFC0]">
              {(['vilamba', 'madhyama', 'druta'] as TriKalaSpeed[]).map((sp) => {
                const active = speed === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => onChangeSpeed(sp)}
                    className={`px-2.5 py-1 text-[11px] font-mono-tabular transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#181512] text-[#F6F2EA]'
                        : 'text-[#554D45] hover:text-[#181512]'
                    }`}
                  >
                    {sp === 'vilamba' ? '1st · 66' : sp === 'madhyama' ? '2nd · 96' : '3rd · 132'}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 min-w-[200px] flex items-center gap-3">
              <span
                className={`text-xs font-mono-tabular ${
                  cinemaOpen ? 'text-[#D6CEBE]' : 'text-[#554D45]'
                }`}
              >
                {formatClock(currentTime)}
              </span>
              <input
                type="range"
                aria-label="Musical film timeline"
                min={0}
                max={ADAVU_VIDEO_DURATION_SEC - 0.1}
                step={0.1}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                className="flex-1 accent-[#9E1B24] cursor-pointer"
              />
              <span
                className={`text-xs font-mono-tabular ${
                  cinemaOpen ? 'text-[#D6CEBE]' : 'text-[#554D45]'
                }`}
              >
                {formatClock(ADAVU_VIDEO_DURATION_SEC)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {ADAVU_VIDEO_CHAPTERS.map((chap) => {
              const active = activeChapter.index === chap.index;
              return (
                <button
                  key={chap.index}
                  type="button"
                  onClick={() => handleSeek(chap.startSec)}
                  className={`px-3 py-2 min-h-[44px] text-left border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#181512] text-[#F6F2EA] border-[#181512]'
                      : 'bg-white text-[#181512] border-[#D8CFC0] hover:bg-[#F6F2EA]'
                  }`}
                >
                  <span className="block text-[11px] font-mono-tabular truncate opacity-80">
                    {chap.title}
                  </span>
                  <span className="block text-xs font-semibold truncate mt-0.5">
                    {chap.sollukattuLine}
                  </span>
                </button>
              );
            })}
          </div>

          {videoNotice && (
            <p
              role="status"
              className={`text-xs font-mono-tabular ${
                cinemaOpen ? 'text-[#D4A359]' : 'text-[#9E1B24]'
              }`}
            >
              {videoNotice}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
