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
import { EndaroAudioEngine } from '../audio/endaroAudioEngine';
import {
  SHADE_ARTWORKS,
  SHADE_LIST,
  VIDEO_CHAPTERS,
  VIDEO_DURATION_SEC,
} from '../data/shadesData';
import { ShadeId } from '../types/shades';

interface MusicalVideoStageProps {
  audioEngine: EndaroAudioEngine;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPause: () => void;
  embedded?: boolean;
}

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const MusicalVideoStage: React.FC<MusicalVideoStageProps> = ({
  audioEngine,
  isPlaying,
  onTogglePlay,
  onPause,
  embedded = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Partial<Record<ShadeId, HTMLImageElement>>>({});
  const elapsedRef = useRef<number>(0);

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [videoNotice, setVideoNotice] = useState<string | null>(null);
  const [cinemaOpen, setCinemaOpen] = useState<boolean>(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Preload all 4 Shades artworks into HTMLImageElements
  useEffect(() => {
    SHADE_LIST.forEach((shade) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = shade.src;
      img.onload = () => {
        imagesRef.current[shade.id] = img;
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
      const telemetry = audioEngine.getTelemetry();
      const beatPulse = isPlaying ? telemetry.mridangamEnergy : 0.1;
      const melodyPulse = isPlaying ? telemetry.melodyEnergy : 0.12;

      const chapter =
        VIDEO_CHAPTERS.find((c) => timeSec >= c.startSec && timeSec < c.endSec) ??
        VIDEO_CHAPTERS[VIDEO_CHAPTERS.length - 1];
      const chapterProgress = Math.min(
        1,
        Math.max(0, (timeSec - chapter.startSec) / (chapter.endSec - chapter.startSec)),
      );

      // Background dark obsidian-indigo atmospheric wash
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#0C0D11');
      grad.addColorStop(0.55, '#171316');
      grad.addColorStop(1, '#0A0B0E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle golden Adi Taal concentric ripples in background
      ctx.save();
      const cx = chapter.index === 3 ? W * 0.5 : W * 0.34;
      const cy = H * 0.5;
      for (let i = 0; i < 6; i++) {
        const radius = 110 + i * 58 + beatPulse * (16 - i * 2);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle =
          i === 2
            ? `rgba(212, 163, 89, ${0.28 + beatPulse * 0.35})`
            : `rgba(245, 239, 230, ${0.07 + melodyPulse * 0.06})`;
        ctx.lineWidth = i === 2 ? 1.8 : 1;
        ctx.stroke();
      }
      ctx.restore();

      // Helper to draw image cleanly with aspect-fill & optional zoom for cropped plates
      const drawCroppedPortrait = (
        shadeId: ShadeId,
        dx: number,
        dy: number,
        dw: number,
        dh: number,
        extraZoom = 1,
      ) => {
        const img = imagesRef.current[shadeId];
        const meta = SHADE_ARTWORKS[shadeId];
        if (!img) {
          ctx.fillStyle = '#1F1B18';
          ctx.fillRect(dx, dy, dw, dh);
          return;
        }
        const zoom = (meta.cropZoom ?? 1) * extraZoom;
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

      // Fade envelope at chapter edges
      const fadeIn = Math.min(1, chapterProgress * 5);
      const fadeOut = Math.min(1, (1 - chapterProgress) * 5);
      const alpha = Math.min(fadeIn, fadeOut, 1);

      ctx.save();
      ctx.globalAlpha = Math.max(0.15, alpha);

      if (chapter.index < 3) {
        // Chapters 1-3: Single monumental Shade portrait on left + editorial lyrics & spectrum on right
        const frameW = 360;
        const frameH = 480;
        const frameX = 110;
        const frameY = (H - frameH) / 2 - 12;
        const kenBurns = 1 + chapterProgress * 0.06;

        // Gold hairline outer border
        ctx.strokeStyle = 'rgba(212, 163, 89, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(frameX - 8, frameY - 8, frameW + 16, frameH + 16);

        drawCroppedPortrait(chapter.shadeId, frameX, frameY, frameW, frameH, kenBurns);

        // Right editorial lyric stage
        const textX = 540;
        ctx.fillStyle = '#D4A359';
        ctx.font = '500 13px "JetBrains Mono", monospace';
        ctx.fillText(chapter.title.toUpperCase(), textX, 178);

        ctx.fillStyle = '#F5EFE6';
        ctx.font = '600 44px "Noto Serif Telugu", serif';
        ctx.fillText(chapter.teluguLine, textX, 248);

        ctx.fillStyle = '#F5EFE6';
        ctx.font = '700 40px "Bodoni Moda", Georgia, serif';
        ctx.fillText(chapter.transliteration, textX, 312);

        ctx.fillStyle = 'rgba(245, 239, 230, 0.74)';
        ctx.font = 'italic 20px "Bodoni Moda", Georgia, serif';
        ctx.fillText(chapter.translation, textX, 356);

        // Shade identity subtitle
        const shadeMeta = SHADE_ARTWORKS[chapter.shadeId];
        ctx.fillStyle = 'rgba(212, 163, 89, 0.9)';
        ctx.font = '500 13px "JetBrains Mono", monospace';
        ctx.fillText(
          `${shadeMeta.title.toUpperCase()}  ·  ${shadeMeta.mood.toUpperCase()}`,
          textX,
          422,
        );

        // Live 8-beat Adi Taal visualizer strip
        const barBaseY = 516;
        for (let b = 0; b < 8; b++) {
          const bx = textX + b * 74;
          const active = isPlaying && telemetry.beatIndex === b;
          const barH = active ? 44 + beatPulse * 34 : b === 0 ? 32 : 16;
          ctx.fillStyle = active ? '#D4A359' : 'rgba(245, 239, 230, 0.25)';
          ctx.fillRect(bx, barBaseY - barH, 42, barH);

          ctx.fillStyle = active ? '#F5EFE6' : 'rgba(245, 239, 230, 0.5)';
          ctx.font = '500 11px "JetBrains Mono", monospace';
          ctx.fillText(b === 0 ? 'SAM' : `0${b + 1}`, bx + 8, barBaseY + 20);
        }
      } else {
        // Chapter 4 Finale: All 4 Shades united side-by-side
        const cardW = 240;
        const cardH = 320;
        const gap = 28;
        const startX = (W - (cardW * 4 + gap * 3)) / 2;
        const cardY = 148;

        SHADE_LIST.forEach((shade, idx) => {
          const x = startX + idx * (cardW + gap);
          const staggerOffset = Math.sin(chapterProgress * Math.PI + idx * 0.6) * 6;
          ctx.strokeStyle = 'rgba(212, 163, 89, 0.65)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(x - 5, cardY - 5 - staggerOffset, cardW + 10, cardH + 10);

          drawCroppedPortrait(
            shade.id,
            x,
            cardY - staggerOffset,
            cardW,
            cardH,
            1 + chapterProgress * 0.04,
          );

          ctx.fillStyle = '#F5EFE6';
          ctx.font = '500 12px "JetBrains Mono", monospace';
          ctx.fillText(shade.title.toUpperCase(), x, cardY + cardH + 26 - staggerOffset);
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = '#D4A359';
        ctx.font = '600 32px "Noto Serif Telugu", serif';
        ctx.fillText(chapter.teluguLine, W / 2, 558);

        ctx.fillStyle = '#F5EFE6';
        ctx.font = '700 30px "Bodoni Moda", Georgia, serif';
        ctx.fillText('SHADES OF A LADY · ENDARO MAHANUBHAVULU', W / 2, 604);
        ctx.textAlign = 'left';
      }

      ctx.restore();

      // Top & bottom cinema framing bars + progress line
      ctx.fillStyle = 'rgba(245, 239, 230, 0.14)';
      ctx.fillRect(48, H - 36, W - 96, 3);
      ctx.fillStyle = '#D4A359';
      ctx.fillRect(48, H - 36, ((W - 96) * timeSec) / VIDEO_DURATION_SEC, 3);

      ctx.fillStyle = 'rgba(245, 239, 230, 0.65)';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(
        `RAAG SRI · ADI TAAL · SWARA: ${isPlaying ? telemetry.swaraLabel : 'Sa'}`,
        48,
        H - 50,
      );
    },
    [audioEngine, isPlaying],
  );

  // Main 60fps playback animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      if (isPlaying) {
        audioEngine.decayEnergy(0.9);
        elapsedRef.current = (elapsedRef.current + dt) % VIDEO_DURATION_SEC;
        setCurrentTime(elapsedRef.current);

        // If recording and reached end of 36s cycle, stop recording automatically
        if (
          recorderRef.current &&
          recorderRef.current.state === 'recording' &&
          elapsedRef.current >= VIDEO_DURATION_SEC - 0.12
        ) {
          recorderRef.current.stop();
        }
      }

      drawFrame(elapsedRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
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
    if (!isPlaying) {
      onTogglePlay();
    }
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
      const canvasStream = canvas.captureStream(30);
      const audioStream = audioEngine.getAudioStream();
      const tracks = [
        ...canvasStream.getVideoTracks(),
        ...(audioStream ? audioStream.getAudioTracks() : []),
      ];
      const combined = new MediaStream(tracks);

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';

      const recorder = new MediaRecorder(combined, { mimeType });
      recordedChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'shades-of-a-lady-endaro-mahanubhavulu.webm';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setIsRecording(false);
        setVideoNotice('Downloaded musical video (.webm)');
        onPause();
      };

      recorderRef.current = recorder;
      handleSeek(0);
      if (!isPlaying) {
        onTogglePlay();
      }
      recorder.start(250);
      setIsRecording(true);
      setVideoNotice('Recording 36s musical video — click Stop anytime to save early');
    } catch {
      setVideoNotice('Unable to start MediaRecorder in this browser.');
      setIsRecording(false);
    }
  };

  const activeChapter =
    VIDEO_CHAPTERS.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ??
    VIDEO_CHAPTERS[0];

  return (
    <section
      id={embedded ? undefined : 'musical-video'}
      className={
        embedded
          ? ''
          : 'max-w-[1320px] mx-auto px-6 lg:px-10 py-14 border-t border-[#DED8CC]'
      }
    >
      <div
        className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${
          embedded ? 'mb-4' : 'mb-8'
        }`}
      >
        {!embedded ? (
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#78716C] mb-2">
              02. Synchronized Audiovisual Film
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917] text-balance">
              Endaro Mahanubhavulu — Musical Video
            </h2>
            <p className="text-sm text-[#57534E] mt-2 max-w-2xl leading-relaxed">
              A four-chapter visual music sequence choreographed to synthesized Raag Sri veena phrases, tambura drone, and 8-beat Adi Taal mridangam percussion.
            </p>
          </div>
        ) : (
          <div className="text-xs font-mono-tabular text-[#534A41]">
            <span className="text-[#181411] font-semibold">Shades of a Lady — Endaro Mahanubhavulu</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Raag Sri Veena, Tambura & Adi Taal (1280×720 HD)</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRecordVideo}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
              isRecording
                ? 'bg-[#9E1B24] text-white hover:bg-[#7D141B]'
                : 'bg-[#1C1917] text-[#F7F4EE] hover:bg-[#332E2A]'
            }`}
          >
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            {isRecording ? 'Stop & Save Video (.webm)' : 'Record & Download Video'}
          </button>

          <button
            type="button"
            onClick={() => setCinemaOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#C7C0B3] text-[#1C1917] hover:bg-[#EFECE5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            Cinema Mode
          </button>
        </div>
      </div>

      {/* HD 16:9 Canvas Stage */}
      <div
        className={
          cinemaOpen
            ? 'fixed inset-0 z-50 bg-[#0A0A0B] p-4 sm:p-8 flex flex-col items-center justify-center'
            : 'border border-[#DED8CC] bg-[#11100F]'
        }
      >
        {cinemaOpen && (
          <div className="w-full max-w-[1160px] flex items-center justify-between mb-4 text-[#F5EFE6]">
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
            className="w-full h-auto block aspect-video bg-[#0C0D11]"
          />
        </div>

        {/* Transport & Chapter Scrub Controls */}
        <div
          className={`w-full ${
            cinemaOpen ? 'max-w-[1160px] bg-[#181614] border border-white/10 mt-3' : 'bg-[#EFECE5] border-t border-[#DED8CC]'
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
                {isPlaying ? 'Pause Film' : 'Play Musical Video'}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart musical video"
                className="p-2 min-h-[40px] min-w-[40px] bg-white border border-[#C7C0B3] text-[#1C1917] hover:bg-[#F7F4EE] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="p-2 min-h-[40px] min-w-[40px] bg-white border border-[#C7C0B3] text-[#1C1917] hover:bg-[#F7F4EE] transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex-1 min-w-[200px] flex items-center gap-3">
              <span
                className={`text-xs font-mono-tabular ${
                  cinemaOpen ? 'text-[#D6CEBE]' : 'text-[#57534E]'
                }`}
              >
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                aria-label="Musical video timeline"
                min={0}
                max={VIDEO_DURATION_SEC - 0.1}
                step={0.1}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                className="flex-1 accent-[#9E1B24] cursor-pointer"
              />
              <span
                className={`text-xs font-mono-tabular ${
                  cinemaOpen ? 'text-[#D6CEBE]' : 'text-[#57534E]'
                }`}
              >
                {formatTime(VIDEO_DURATION_SEC)}
              </span>
            </div>
          </div>

          {/* 4 Chapter Jump Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {VIDEO_CHAPTERS.map((chap) => {
              const active = activeChapter.index === chap.index;
              return (
                <button
                  key={chap.index}
                  type="button"
                  onClick={() => handleSeek(chap.startSec)}
                  className={`px-3 py-2 min-h-[44px] text-left border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1C1917] text-[#F7F4EE] border-[#1C1917]'
                      : 'bg-white text-[#1C1917] border-[#DED8CC] hover:bg-[#F7F4EE]'
                  }`}
                >
                  <span className="block text-[11px] font-mono-tabular truncate opacity-80">
                    {chap.title}
                  </span>
                  <span className="block text-xs font-semibold truncate mt-0.5">
                    {chap.transliteration}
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
