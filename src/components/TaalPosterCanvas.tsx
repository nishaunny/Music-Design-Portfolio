import React from 'react';
import { MATRA_BOLS, POSTER_COLORWAYS } from '../data/taalPresets';
import { BeatEnergy, BeatPattern, PosterConfig } from '../types/poster';

interface TaalPosterCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  pattern: BeatPattern;
  config: PosterConfig;
  bpm: number;
  isPlaying: boolean;
  currentStep: number;
  energy: BeatEnergy;
}

const CX = 450;
const CY = 638;

export const TaalPosterCanvas: React.FC<TaalPosterCanvasProps> = ({
  svgRef,
  pattern,
  config,
  bpm,
  isPlaying,
  currentStep,
  energy,
}) => {
  const palette = POSTER_COLORWAYS[config.colorway];
  const activeMatraIdx = Math.floor(currentStep / 2);
  const activeBol = MATRA_BOLS[activeMatraIdx] ?? MATRA_BOLS[0];

  const bayanPulse = isPlaying ? energy.bayan : 0.12;
  const dayanPulse = isPlaying ? energy.dayan : 0.1;
  const ghungrooPulse = isPlaying ? energy.ghungroo : 0.08;
  const rainPulse = isPlaying ? energy.rain : 0.1;

  // Deterministic geometric rain streaks driven by pattern.rain & pattern.ghungroo
  const rainStreaks = Array.from({ length: 24 }, (_, i) => {
    const stepVal = pattern.rain[i % 16] || 0;
    const ghungrooVal = pattern.ghungroo[i % 16] || 0;
    const x = 76 + ((i * 33) % 748);
    const yStart = 278 + ((i * 71) % 520);
    const length = 34 + stepVal * 28 + ghungrooVal * 14;
    const opacity = stepVal > 0 ? 0.34 : 0.12;
    return { x, yStart, length, opacity, accent: stepVal === 2 };
  });

  // Render Composition I: Concentric Avartan (Radial Tala Chakra)
  const renderAvartanComposition = () => {
    const baseRings = [78, 118, 158, 198, 238, 278, 318];
    const sweepAngle = (currentStep / 16) * Math.PI * 2 - Math.PI / 2;

    return (
      <g>
        {/* Outer atmospheric monsoon ripple circles */}
        {baseRings.map((r, idx) => {
          const expand = idx % 2 === 0 ? bayanPulse * 7 : rainPulse * 5;
          return (
            <circle
              key={`ripple-${r}`}
              cx={CX}
              cy={CY}
              r={r + expand}
              fill="none"
              stroke={idx === 2 || idx === 5 ? palette.hairline : palette.hairline}
              strokeWidth={idx === 5 ? 1.4 : 0.9}
              strokeDasharray={idx === 3 ? '4 6' : idx === 6 ? '2 8' : undefined}
              opacity={idx === 6 ? 0.45 : 0.75}
            />
          );
        })}

        {/* Active Bayan acoustic shockwave ring */}
        <circle
          cx={CX}
          cy={CY}
          r={118 + bayanPulse * 36}
          fill="none"
          stroke={palette.accentPrimary}
          strokeWidth={1.5 + bayanPulse * 2.5}
          opacity={0.22 + bayanPulse * 0.55}
        />

        {/* 16 radial beat spokes & multi-instrument glyphs */}
        {Array.from({ length: 16 }, (_, step) => {
          const angle = (step / 16) * Math.PI * 2 - Math.PI / 2;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const isActive = isPlaying && currentStep === step;
          const isDownbeat = step % 2 === 0;

          const bayanVal = pattern.bayan[step] || 0;
          const dayanVal = pattern.dayan[step] || 0;
          const ghungrooVal = pattern.ghungroo[step] || 0;
          const rainVal = pattern.rain[step] || 0;

          const rInner = 84;
          const rOuter = 304 + (dayanVal === 2 ? 22 : dayanVal === 1 ? 10 : 0);

          const x1 = CX + cos * rInner;
          const y1 = CY + sin * rInner;
          const x2 = CX + cos * rOuter;
          const y2 = CY + sin * rOuter;

          // Bayan disc along r=158
          const rBayan = 158;
          const bx = CX + cos * rBayan;
          const by = CY + sin * rBayan;

          // Dayan bar along r=200..236
          const rDayanStart = 198;
          const rDayanEnd = 198 + (dayanVal === 2 ? 42 : dayanVal === 1 ? 22 : 0);
          const dx1 = CX + cos * rDayanStart;
          const dy1 = CY + sin * rDayanStart;
          const dx2 = CX + cos * rDayanEnd;
          const dy2 = CY + sin * rDayanEnd;

          // Ghungroo outer bell ticks at r=278
          const rGhungroo = 278;
          const gx = CX + cos * rGhungroo;
          const gy = CY + sin * rGhungroo;

          // Rain chime beads at r=318
          const rRain = 318 + rainVal * 8;
          const rx = CX + cos * rRain;
          const ry = CY + sin * rRain;

          return (
            <g key={`step-spoke-${step}`}>
              {/* Subtle radial spoke */}
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isActive ? palette.accentSecondary : palette.hairline}
                strokeWidth={isActive ? 2.2 : isDownbeat ? 1.1 : 0.65}
                opacity={isActive ? 0.95 : isDownbeat ? 0.8 : 0.45}
              />

              {/* Bayan membrane node */}
              {bayanVal > 0 && (
                <circle
                  cx={bx}
                  cy={by}
                  r={(bayanVal === 2 ? 11.5 : 6.5) + (isActive ? bayanPulse * 4 : 0)}
                  fill={step === 0 ? palette.accentPrimary : palette.ink}
                  stroke={palette.bg}
                  strokeWidth={1.8}
                />
              )}

              {/* Dayan crisp radial stroke */}
              {dayanVal > 0 && (
                <line
                  x1={dx1}
                  y1={dy1}
                  x2={dx2}
                  y2={dy2}
                  stroke={isActive ? palette.accentSecondary : palette.ink}
                  strokeWidth={dayanVal === 2 ? 5.5 : 3}
                  strokeLinecap="round"
                />
              )}

              {/* Ghungroo brass twin ring */}
              {ghungrooVal > 0 && (
                <g>
                  <circle
                    cx={gx}
                    cy={gy}
                    r={ghungrooVal === 2 ? 6.5 : 4}
                    fill={palette.accentSecondary}
                    opacity={isActive ? 1 : 0.88}
                  />
                  {ghungrooVal === 2 && (
                    <circle
                      cx={gx}
                      cy={gy}
                      r={10.5}
                      fill="none"
                      stroke={palette.accentSecondary}
                      strokeWidth={1.1}
                      opacity={0.75}
                    />
                  )}
                </g>
              )}

              {/* Monsoon raindrop node */}
              {rainVal > 0 && (
                <circle
                  cx={rx}
                  cy={ry}
                  r={rainVal === 2 ? 4.5 : 2.8}
                  fill={palette.accentPrimary}
                  opacity={0.9}
                />
              )}

              {/* Outer matra index numerals (01..08) */}
              {isDownbeat && (
                <text
                  x={CX + cos * 342}
                  y={CY + sin * 342 + 4}
                  textAnchor="middle"
                  fill={isActive || activeMatraIdx === step / 2 ? palette.accentSecondary : palette.muted}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={step === 0 ? '600' : '400'}
                  letterSpacing="0.08em"
                >
                  {String(step / 2 + 1).padStart(2, '0')}
                </text>
              )}
            </g>
          );
        })}

        {/* Sam / Tali / Khali inner geometric markers */}
        {[0, 4, 8, 12].map((step) => {
          const angle = (step / 16) * Math.PI * 2 - Math.PI / 2;
          const mx = CX + Math.cos(angle) * 118;
          const my = CY + Math.sin(angle) * 118;
          const isSam = step === 0;
          const isKhali = step === 8;

          if (isSam) {
            return (
              <rect
                key={`marker-${step}`}
                x={mx - 7}
                y={my - 7}
                width={14}
                height={14}
                transform={`rotate(45 ${mx} ${my})`}
                fill={palette.accentPrimary}
              />
            );
          }

          return (
            <circle
              key={`marker-${step}`}
              cx={mx}
              cy={my}
              r={isKhali ? 6.5 : 5}
              fill={isKhali ? palette.bg : palette.accentSecondary}
              stroke={isKhali ? palette.ink : palette.bg}
              strokeWidth={1.8}
            />
          );
        })}

        {/* Live sweep needle when playing */}
        {isPlaying && (
          <line
            x1={CX}
            y1={CY}
            x2={CX + Math.cos(sweepAngle) * 326}
            y2={CY + Math.sin(sweepAngle) * 326}
            stroke={palette.accentSecondary}
            strokeWidth={1.8}
            opacity={0.85}
          />
        )}

        {/* Central Resonance Core */}
        <circle
          cx={CX}
          cy={CY}
          r={64 + bayanPulse * 8}
          fill={palette.surface}
          stroke={palette.accentPrimary}
          strokeWidth={1.8}
        />
        <circle
          cx={CX}
          cy={CY}
          r={48 + dayanPulse * 5}
          fill="none"
          stroke={palette.hairline}
          strokeWidth={1}
        />
        <text
          x={CX}
          y={CY + (config.showDevanagari ? 2 : 8)}
          textAnchor="middle"
          fill={palette.ink}
          fontSize={config.showDevanagari ? '28' : '22'}
          fontFamily={config.showDevanagari ? 'Noto Serif Devanagari, Bodoni Moda, serif' : 'Bodoni Moda, serif'}
          fontWeight="600"
        >
          {config.showDevanagari
            ? isPlaying
              ? activeBol.bolDevanagari
              : 'ताल'
            : isPlaying
              ? activeBol.bolLatin
              : 'SAM'}
        </text>
        <text
          x={CX}
          y={CY + 24}
          textAnchor="middle"
          fill={palette.muted}
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.18em"
        >
          {isPlaying ? `MATRA 0${activeMatraIdx + 1}` : 'KEHERWA · 8/8'}
        </text>
      </g>
    );
  };

  // Render Composition II: Swiss Beat Matrix (Architectural Grid)
  const renderSwissMatrixComposition = () => {
    const startX = 96;
    const endX = 804;
    const colW = (endX - startX) / 16;
    const topY = 342;

    return (
      <g>
        {/* Architectural outer matrix frame */}
        <rect
          x={startX - 18}
          y={topY - 22}
          width={endX - startX + 36}
          height={586}
          fill={palette.surface}
          stroke={palette.hairline}
          strokeWidth={1}
          opacity={0.75}
        />

        {/* Horizontal track dividers */}
        {[topY + 128, topY + 278, topY + 412].map((yLine) => (
          <line
            key={`h-div-${yLine}`}
            x1={startX - 18}
            y1={yLine}
            x2={endX + 18}
            y2={yLine}
            stroke={palette.hairline}
            strokeWidth={1}
          />
        ))}

        {/* Track index labels on left spine */}
        {[
          { label: '01 · BAYAN', y: topY + 24 },
          { label: '02 · DAYAN', y: topY + 150 },
          { label: '03 · GHUNGROO', y: topY + 300 },
          { label: '04 · RAIN PLUCK', y: topY + 434 },
        ].map((item) => (
          <text
            key={item.label}
            x={startX - 8}
            y={item.y}
            fill={palette.muted}
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.16em"
          >
            {item.label}
          </text>
        ))}

        {/* 16 vertical rhythm columns */}
        {Array.from({ length: 16 }, (_, step) => {
          const cx = startX + step * colW + colW / 2;
          const isActive = isPlaying && currentStep === step;
          const isMatraStart = step % 2 === 0;

          const bayanVal = pattern.bayan[step] || 0;
          const dayanVal = pattern.dayan[step] || 0;
          const ghungrooVal = pattern.ghungroo[step] || 0;
          const rainVal = pattern.rain[step] || 0;

          return (
            <g key={`swiss-col-${step}`}>
              {/* Active step column highlight */}
              {isActive && (
                <rect
                  x={startX + step * colW + 2}
                  y={topY - 14}
                  width={colW - 4}
                  height={570}
                  fill={palette.accentSecondary}
                  opacity={0.14}
                />
              )}

              {/* Vertical hairline */}
              <line
                x1={cx}
                y1={topY + 34}
                x2={cx}
                y2={topY + 544}
                stroke={palette.hairline}
                strokeWidth={isMatraStart ? 1 : 0.5}
                strokeDasharray={isMatraStart ? undefined : '2 4'}
              />

              {/* Row 1: Bayan monumental discs */}
              {bayanVal > 0 && (
                <circle
                  cx={cx}
                  cy={topY + 78}
                  r={(bayanVal === 2 ? 17 : 10) + (isActive ? bayanPulse * 4 : 0)}
                  fill={step === 0 || step === 12 ? palette.accentPrimary : palette.ink}
                />
              )}

              {/* Row 2: Dayan stepped architectural bars */}
              {dayanVal > 0 && (
                <rect
                  x={cx - (dayanVal === 2 ? 9 : 5)}
                  y={topY + (dayanVal === 2 ? 168 : 196) - (isActive ? dayanPulse * 10 : 0)}
                  width={dayanVal === 2 ? 18 : 10}
                  height={(dayanVal === 2 ? 92 : 64) + (isActive ? dayanPulse * 10 : 0)}
                  fill={isActive ? palette.accentSecondary : palette.ink}
                />
              )}

              {/* Row 3: Ghungroo diagonal brass cross-strokes */}
              {ghungrooVal > 0 && (
                <g>
                  <line
                    x1={cx - 11}
                    y1={topY + 362}
                    x2={cx + 11}
                    y2={topY + 332}
                    stroke={palette.accentSecondary}
                    strokeWidth={ghungrooVal === 2 ? 3.5 : 1.8}
                    strokeLinecap="round"
                  />
                  {ghungrooVal === 2 && (
                    <circle
                      cx={cx}
                      cy={topY + 382}
                      r={4.2 + (isActive ? ghungrooPulse * 2.5 : 0)}
                      fill={palette.accentPrimary}
                    />
                  )}
                </g>
              )}

              {/* Row 4: Rain Pluck pendulum drops */}
              {rainVal > 0 && (
                <g>
                  <line
                    x1={cx}
                    y1={topY + 448}
                    x2={cx}
                    y2={topY + 448 + 38 + ((step * 17) % 44)}
                    stroke={palette.ink}
                    strokeWidth={1.3}
                  />
                  <circle
                    cx={cx}
                    cy={topY + 448 + 38 + ((step * 17) % 44)}
                    r={rainVal === 2 ? 6.5 : 4}
                    fill={rainVal === 2 ? palette.accentPrimary : palette.accentSecondary}
                  />
                </g>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  // Render Composition III: Wave & Ghungroo (Acoustic Pendulum Staves)
  const renderPendulumWaveComposition = () => {
    const startX = 94;
    const endX = 806;
    const width = endX - startX;
    const staves = [
      { id: 'bayan' as const, label: 'BAYAN RESONANCE', y: 405, color: palette.accentPrimary, amp: 46 + bayanPulse * 14 },
      { id: 'dayan' as const, label: 'DAYAN STROKE', y: 545, color: palette.ink, amp: 38 + dayanPulse * 12 },
      { id: 'ghungroo' as const, label: 'GHUNGROO SHIMMER', y: 685, color: palette.accentSecondary, amp: 30 + ghungrooPulse * 10 },
      { id: 'rain' as const, label: 'RAAG BHAIRAVI RAIN', y: 825, color: palette.ink, amp: 34 + rainPulse * 12 },
    ];

    const buildWavePath = (arr: number[], baseY: number, amp: number) => {
      const pts = arr.map((val, i) => {
        const x = startX + (i / 15) * width;
        const dir = i % 2 === 0 ? -1 : 1;
        const offset = val === 0 ? 0 : dir * (val === 2 ? amp : amp * 0.52);
        return { x, y: baseY + offset, val };
      });
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const mx = (p0.x + p1.x) / 2;
        d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
      }
      return { d, pts };
    };

    const cursorX = startX + (currentStep / 15) * width;

    return (
      <g>
        {/* Grand harmonic pendulum arcs linking Sam (step 0) and Khali (step 8) */}
        <path
          d={`M ${startX} 615 Q 450 ${280 - bayanPulse * 24} ${endX} 615`}
          fill="none"
          stroke={palette.hairline}
          strokeWidth={1.3}
        />
        <path
          d={`M ${startX} 615 Q 450 ${950 + rainPulse * 24} ${endX} 615`}
          fill="none"
          stroke={palette.hairline}
          strokeWidth={1.3}
        />
        <circle cx={450} cy={615} r={195 + bayanPulse * 14} fill="none" stroke={palette.hairline} strokeDasharray="3 6" />

        {/* 4 harmonic staves */}
        {staves.map((stave) => {
          const { d, pts } = buildWavePath(pattern[stave.id], stave.y, stave.amp);
          return (
            <g key={stave.id}>
              <line x1={startX} y1={stave.y} x2={endX} y2={stave.y} stroke={palette.hairline} strokeWidth={0.9} />
              <text
                x={startX}
                y={stave.y - 44}
                fill={palette.muted}
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.16em"
              >
                {stave.label}
              </text>
              <path d={d} fill="none" stroke={stave.color} strokeWidth={2.5} strokeLinecap="round" />
              {pts.map((pt, i) =>
                pt.val > 0 ? (
                  <circle
                    key={`node-${stave.id}-${i}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.val === 2 ? 5.5 : 3.2}
                    fill={i === currentStep && isPlaying ? palette.accentSecondary : stave.color}
                  />
                ) : null,
              )}
            </g>
          );
        })}

        {/* Active vertical playback cursor */}
        {isPlaying && (
          <line
            x1={cursorX}
            y1={340}
            x2={cursorX}
            y2={890}
            stroke={palette.accentPrimary}
            strokeWidth={1.6}
            opacity={0.85}
          />
        )}
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 900 1200"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Graphic design poster for Taal Se Taal Mila in ${palette.name} palette`}
      className="w-full h-auto block select-none"
    >
      {/* Paper / Ink Canvas Ground */}
      <rect width="900" height="1200" fill={palette.bg} />

      {/* Optional Architectural Grid Guides */}
      {config.showGridGuides && (
        <g opacity={0.45}>
          <rect x="44" y="44" width="812" height="1112" fill="none" stroke={palette.hairline} strokeWidth="1" />
          <line x1="44" y1="274" x2="856" y2="274" stroke={palette.hairline} strokeWidth="1" />
          <line x1="44" y1="976" x2="856" y2="976" stroke={palette.hairline} strokeWidth="1" />
          <line x1="450" y1="44" x2="450" y2="274" stroke={palette.hairline} strokeWidth="0.7" strokeDasharray="3 5" />
        </g>
      )}

      {/* Monsoon Rain Vector Overlay */}
      {config.showRainVectors && (
        <g>
          {rainStreaks.map((drop, i) => (
            <line
              key={`rain-drop-${i}`}
              x1={drop.x}
              y1={drop.yStart}
              x2={drop.x - drop.length * 0.28}
              y2={drop.yStart + drop.length}
              stroke={drop.accent ? palette.accentSecondary : palette.ink}
              strokeWidth={drop.accent ? 1.2 : 0.7}
              opacity={drop.opacity + rainPulse * 0.16}
            />
          ))}
        </g>
      )}

      {/* Top Museum Catalog Header */}
      <text
        x="68"
        y="84"
        fill={palette.muted}
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.2em"
      >
        ARCHIVE EDITION · MONSOON ACOUSTIC POSTER
      </text>
      <text
        x="832"
        y="84"
        textAnchor="end"
        fill={palette.muted}
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.16em"
      >
        {bpm} BPM · KEHERWA 8/8
      </text>

      {/* Devanagari Header Accent */}
      {config.showDevanagari && (
        <text
          x="68"
          y="134"
          fill={palette.accentPrimary}
          fontSize="26"
          fontFamily="Noto Serif Devanagari, serif"
          fontWeight="600"
          letterSpacing="0.04em"
        >
          ताल से ताल मिला
        </text>
      )}

      {/* Primary Poster Display Headline */}
      <text
        x="66"
        y={config.showDevanagari ? '198' : '176'}
        fill={palette.ink}
        fontSize="68"
        fontFamily="Bodoni Moda, Georgia, serif"
        fontWeight="700"
        letterSpacing="-0.025em"
      >
        TAAL SE TAAL MILA
      </text>

      {/* Curatorial Subtitle / Custom Edition Line */}
      <text
        x="68"
        y={config.showDevanagari ? '238' : '218'}
        fill={palette.muted}
        fontSize="13.5"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="500"
        letterSpacing="0.14em"
      >
        {config.editionTitle.toUpperCase()}
      </text>

      {/* Right-aligned geometric edition emblem */}
      <g transform="translate(790, 178)">
        <circle cx="0" cy="0" r="24" fill="none" stroke={palette.accentSecondary} strokeWidth="1.4" />
        <circle cx="0" cy="0" r="8" fill={palette.accentPrimary} />
      </g>

      {/* Main Dynamic Acoustic Geometry */}
      {config.composition === 'avartan' && renderAvartanComposition()}
      {config.composition === 'swiss-matrix' && renderSwissMatrixComposition()}
      {config.composition === 'pendulum-wave' && renderPendulumWaveComposition()}

      {/* Bottom 8-Matra Bol Notation Ledger */}
      {config.showBols && (
        <g transform="translate(68, 1002)">
          {MATRA_BOLS.map((item, idx) => {
            const colWidth = 764 / 8;
            const x = idx * colWidth;
            const isCurrent = isPlaying && activeMatraIdx === idx;
            return (
              <g key={`bol-${item.matra}`} transform={`translate(${x}, 0)`}>
                <rect
                  x="2"
                  y="0"
                  width={colWidth - 4}
                  height="92"
                  fill={isCurrent ? palette.surface : 'transparent'}
                  stroke={isCurrent ? palette.accentSecondary : palette.hairline}
                  strokeWidth={isCurrent ? 1.4 : 0.8}
                />
                <text
                  x="12"
                  y="22"
                  fill={item.marker === 'X' ? palette.accentPrimary : palette.muted}
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  0{item.matra} · {item.marker}
                </text>
                <text
                  x="12"
                  y="54"
                  fill={isCurrent ? palette.accentSecondary : palette.ink}
                  fontSize="20"
                  fontFamily="Bodoni Moda, Georgia, serif"
                  fontWeight="700"
                >
                  {item.bolLatin}
                </text>
                {config.showDevanagari && (
                  <text
                    x={colWidth - 14}
                    y="54"
                    textAnchor="end"
                    fill={palette.muted}
                    fontSize="16"
                    fontFamily="Noto Serif Devanagari, serif"
                  >
                    {item.bolDevanagari}
                  </text>
                )}
                <text
                  x="12"
                  y="78"
                  fill={palette.muted}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="0.12em"
                >
                  {item.markerLabel.toUpperCase()}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* Footer Print Colophon */}
      <text
        x="68"
        y="1132"
        fill={palette.muted}
        fontSize="10"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.16em"
      >
        DHOLAK · TABLA · GHUNGROO · RAAG BHAIRAVI MONSOON STUDY
      </text>
      <text
        x="832"
        y="1132"
        textAnchor="end"
        fill={palette.muted}
        fontSize="10"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.16em"
      >
        PRINT FORMAT 3:4 · SERIES 1999
      </text>
    </svg>
  );
};
