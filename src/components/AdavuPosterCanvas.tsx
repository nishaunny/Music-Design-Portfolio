import React from 'react';
import {
  ADAVU_PALETTES,
  ADAVU_PLATE_LIST,
  ADAVU_PLATES,
  SOLLUKATTU_BEATS,
  TRI_KALA_SPEEDS,
} from '../data/adavuData';
import {
  AdavuPosterConfig,
  NattuvangamTelemetry,
  TriKalaSpeed,
} from '../types/adavu';

interface AdavuPosterCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  config: AdavuPosterConfig;
  speed: TriKalaSpeed;
  isPlaying: boolean;
  telemetry: NattuvangamTelemetry;
}

export const AdavuPosterCanvas: React.FC<AdavuPosterCanvasProps> = ({
  svgRef,
  config,
  speed,
  isPlaying,
  telemetry,
}) => {
  const palette = ADAVU_PALETTES[config.palette];
  const plate = ADAVU_PLATES[config.selectedPlate];
  const speedMeta = TRI_KALA_SPEEDS[speed];

  const cymbalPulse = isPlaying ? telemetry.cymbalEnergy : 0.12;
  const stompPulse = isPlaying ? telemetry.stompEnergy : 0.14;

  // Layout 1: Aramandi Angle Mandala
  const renderMandalaStance = () => {
    const cx = 450;
    const cy = 606;
    const frameX = 212;
    const frameY = 304;
    const frameW = 476;
    const frameH = 594;

    return (
      <g>
        <defs>
          <clipPath id="adavu-arch-clip">
            <path
              d={`M ${frameX} ${frameY + frameH} L ${frameX} ${frameY + 238} A 238 238 0 0 1 ${frameX + frameW} ${frameY + 238} L ${frameX + frameW} ${frameY + frameH} Z`}
            />
          </clipPath>
        </defs>

        {/* Aramandi 180-degree geometric protractor & Nattuvangam cymbal rings */}
        {config.showAngleGeometry && (
          <g>
            {[298, 344, 386].map((r, idx) => (
              <circle
                key={`ring-${r}`}
                cx={cx}
                cy={cy - 34}
                r={r + (idx === 0 ? stompPulse * 10 : cymbalPulse * 7)}
                fill="none"
                stroke={idx === 1 ? palette.accentPrimary : palette.hairline}
                strokeWidth={idx === 1 ? 1.5 : 0.9}
                strokeDasharray={idx === 2 ? '4 7' : undefined}
                opacity={idx === 1 ? 0.55 + cymbalPulse * 0.35 : 0.72}
              />
            ))}

            {/* 45° & 180° Geometric Alignment Axis Lines */}
            <line
              x1="78"
              y1={cy - 34}
              x2="822"
              y2={cy - 34}
              stroke={palette.hairline}
              strokeWidth="1"
            />
            <line
              x1={cx}
              y1="286"
              x2={cx}
              y2="928"
              stroke={palette.hairline}
              strokeWidth="1"
            />
            <line
              x1="150"
              y1="300"
              x2="750"
              y2="900"
              stroke={palette.accentSecondary}
              strokeWidth="0.9"
              opacity="0.35"
            />
            <line
              x1="750"
              y1="300"
              x2="150"
              y2="900"
              stroke={palette.accentSecondary}
              strokeWidth="0.9"
              opacity="0.35"
            />

            {/* 8 Sollukattu radial beat nodes */}
            {SOLLUKATTU_BEATS.map((b, i) => {
              const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
              const rx = cx + Math.cos(angle) * 344;
              const ry = cy - 34 + Math.sin(angle) * 344;
              const active = isPlaying && telemetry.beatIndex === i;
              return (
                <g key={`mandala-beat-${b.beat}`}>
                  <circle
                    cx={rx}
                    cy={ry}
                    r={active ? 9.5 : i === 0 ? 6.5 : 4}
                    fill={active || i === 0 ? palette.accentPrimary : palette.surface}
                    stroke={palette.accentSecondary}
                    strokeWidth="1.2"
                  />
                  <text
                    x={cx + Math.cos(angle) * 376}
                    y={cy - 34 + Math.sin(angle) * 376 + 3}
                    textAnchor="middle"
                    fill={active ? palette.accentPrimary : palette.muted}
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={active ? '600' : '400'}
                  >
                    {b.syllable}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Portrait Outer Arch */}
        <path
          d={`M ${frameX - 8} ${frameY + frameH + 8} L ${frameX - 8} ${frameY + 238} A 246 246 0 0 1 ${frameX + frameW + 8} ${frameY + 238} L ${frameX + frameW + 8} ${frameY + frameH + 8} Z`}
          fill={palette.surface}
          stroke={palette.accentPrimary}
          strokeWidth="1.5"
        />

        <image
          href={plate.src}
          x={frameX}
          y={frameY}
          width={frameW}
          height={frameH}
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#adavu-arch-clip)"
        />

        {/* Caption Plate overlapping arch base */}
        <rect
          x="238"
          y="872"
          width="424"
          height="58"
          fill={palette.bg}
          stroke={palette.accentPrimary}
          strokeWidth="1.2"
        />
        <text
          x="450"
          y="896"
          textAnchor="middle"
          fill={palette.accentPrimary}
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.18em"
        >
          {plate.actLabel.toUpperCase()} · {plate.adavuName.toUpperCase()}
        </text>
        <text
          x="450"
          y="917"
          textAnchor="middle"
          fill={palette.ink}
          fontSize="13.5"
          fontFamily="Bodoni Moda, Georgia, serif"
          fontStyle="italic"
        >
          {plate.struggleTheme}
        </text>
      </g>
    );
  };

  // Layout 2: Four-Act Struggle Quadtych
  const renderStruggleQuadtych = () => {
    const boxes = [
      { item: ADAVU_PLATE_LIST[0], x: 74, y: 294, w: 364, h: 306 },
      { item: ADAVU_PLATE_LIST[1], x: 462, y: 294, w: 364, h: 306 },
      { item: ADAVU_PLATE_LIST[2], x: 74, y: 622, w: 364, h: 306 },
      { item: ADAVU_PLATE_LIST[3], x: 462, y: 622, w: 364, h: 306 },
    ];

    return (
      <g>
        <defs>
          {boxes.map((b, i) => (
            <clipPath key={`adavu-q-${i}`} id={`adavu-q-${i}`}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} />
            </clipPath>
          ))}
        </defs>

        {boxes.map((b, i) => {
          const active = b.item.id === config.selectedPlate;
          return (
            <g key={b.item.id}>
              <rect
                x={b.x - 4}
                y={b.y - 4}
                width={b.w + 8}
                height={b.h + 8}
                fill={palette.surface}
                stroke={active ? palette.accentPrimary : palette.hairline}
                strokeWidth={active ? 2 : 1}
              />
              <image
                href={b.item.src}
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#adavu-q-${i})`}
              />
              <rect
                x={b.x}
                y={b.y + b.h - 44}
                width={b.w}
                height={44}
                fill={palette.bg}
                opacity="0.88"
              />
              <text
                x={b.x + 14}
                y={b.y + b.h - 18}
                fill={palette.ink}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.14em"
              >
                {b.item.actLabel.toUpperCase()}
              </text>
              <text
                x={b.x + b.w - 14}
                y={b.y + b.h - 18}
                textAnchor="end"
                fill={palette.accentSecondary}
                fontSize="11"
                fontFamily="Bodoni Moda, Georgia, serif"
                fontStyle="italic"
              >
                {b.item.sollukattu}
              </text>
            </g>
          );
        })}

        {/* Central Nattuvangam Cymbal Medallion */}
        <g transform="translate(450, 611)">
          <circle
            cx="0"
            cy="0"
            r={48 + cymbalPulse * 8}
            fill={palette.bg}
            stroke={palette.accentPrimary}
            strokeWidth="2"
          />
          <circle cx="0" cy="0" r="35" fill="none" stroke={palette.accentSecondary} strokeWidth="1" />
          <text
            x="0"
            y="-2"
            textAnchor="middle"
            fill={palette.accentPrimary}
            fontSize="12"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
          >
            {isPlaying ? telemetry.activeSyllable : 'THAI'}
          </text>
          <text
            x="0"
            y="14"
            textAnchor="middle"
            fill={palette.ink}
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.12em"
          >
            {speedMeta.bpm} BPM
          </text>
        </g>
      </g>
    );
  };

  // Layout 3: Sollukattu & Stance Ledger
  const renderSollukattuLedger = () => {
    const px = 388;
    const py = 294;
    const pw = 444;
    const ph = 640;

    return (
      <g>
        <defs>
          <clipPath id="adavu-split-clip">
            <rect x={px} y={py} width={pw} height={ph} />
          </clipPath>
        </defs>

        {/* Left Architectural Discipline Column */}
        <rect
          x="68"
          y={py}
          width="294"
          height={ph}
          fill={palette.surface}
          stroke={palette.hairline}
          strokeWidth="1"
        />

        <text
          x="92"
          y={py + 42}
          fill={palette.accentPrimary}
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.2em"
        >
          {plate.actLabel.toUpperCase()}
        </text>

        <text
          x="92"
          y={py + 78}
          fill={palette.ink}
          fontSize="26"
          fontFamily="Bodoni Moda, Georgia, serif"
          fontWeight="700"
        >
          {plate.adavuName}
        </text>

        <text
          x="92"
          y={py + 108}
          fill={palette.muted}
          fontSize="12.5"
          fontFamily="Bodoni Moda, Georgia, serif"
          fontStyle="italic"
        >
          {plate.stanceAngle}
        </text>

        <line x1="92" y1={py + 132} x2="338" y2={py + 132} stroke={palette.hairline} strokeWidth="1" />

        {/* Tri-Kala Speed Ladder */}
        <text
          x="92"
          y={py + 168}
          fill={palette.muted}
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.16em"
        >
          TRI-KALA PRACTICE DRILL
        </text>

        {(['vilamba', 'madhyama', 'druta'] as TriKalaSpeed[]).map((sp, idx) => {
          const meta = TRI_KALA_SPEEDS[sp];
          const isCurrent = speed === sp;
          const y = py + 194 + idx * 54;
          const widthBar = idx === 0 ? 112 : idx === 1 ? 176 : 240;
          return (
            <g key={sp}>
              <text
                x="92"
                y={y + 12}
                fill={isCurrent ? palette.accentPrimary : palette.ink}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fontWeight={isCurrent ? '600' : '400'}
              >
                {meta.label.toUpperCase()} · {meta.bpm} BPM
              </text>
              <rect
                x="92"
                y={y + 22}
                width={widthBar + (isCurrent && isPlaying ? stompPulse * 14 : 0)}
                height="10"
                fill={isCurrent ? palette.accentPrimary : palette.hairline}
              />
            </g>
          );
        })}

        {/* Struggle Inscription */}
        <g transform={`translate(92, ${py + 408})`}>
          <line x1="0" y1="0" x2="246" y2="0" stroke={palette.hairline} strokeWidth="1" />
          <text
            x="0"
            y="40"
            fill={palette.ink}
            fontSize="20"
            fontFamily="Bodoni Moda, Georgia, serif"
            fontStyle="italic"
          >
            “Pain is the silent guru
          </text>
          <text
            x="0"
            y="68"
            fill={palette.ink}
            fontSize="20"
            fontFamily="Bodoni Moda, Georgia, serif"
            fontStyle="italic"
          >
            before the stage lights rise.”
          </text>
          <text
            x="0"
            y="108"
            fill={palette.accentSecondary}
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.16em"
          >
            {plate.sollukattu}
          </text>
          {config.showTamilScript && (
            <text
              x="0"
              y="150"
              fill={palette.accentPrimary}
              fontSize="20"
              fontFamily="Noto Serif Tamil, serif"
              fontWeight="600"
            >
              பரதநாட்டியம் · அடவுகள்
            </text>
          )}
        </g>

        {/* Right Portrait Frame */}
        <rect
          x={px - 6}
          y={py - 6}
          width={pw + 12}
          height={ph + 12}
          fill={palette.surface}
          stroke={palette.accentPrimary}
          strokeWidth="1.5"
        />
        <image
          href={plate.src}
          x={px}
          y={py}
          width={pw}
          height={ph}
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#adavu-split-clip)"
        />
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 900 1200"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Bharatanatyam Adavus poster in ${palette.name} palette`}
      className="w-full h-auto block select-none"
    >
      <rect width="900" height="1200" fill={palette.bg} />

      {/* Outer Archival Rules */}
      <rect x="40" y="40" width="820" height="1120" fill="none" stroke={palette.hairline} strokeWidth="1" />
      <line x1="40" y1="264" x2="860" y2="264" stroke={palette.hairline} strokeWidth="1" />
      <line x1="40" y1="964" x2="860" y2="964" stroke={palette.hairline} strokeWidth="1" />

      {/* Top Museum Metadata */}
      <text
        x="68"
        y="78"
        fill={palette.muted}
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.2em"
      >
        BHARATANATYAM ADAVU SERIES · {speedMeta.label.toUpperCase()}
      </text>
      <text
        x="832"
        y="78"
        textAnchor="end"
        fill={palette.accentPrimary}
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.18em"
      >
        {speedMeta.bpm} BPM · ARAMANDI STUDY
      </text>

      {/* Tamil Script Header */}
      {config.showTamilScript && (
        <text
          x="68"
          y="126"
          fill={palette.accentPrimary}
          fontSize="23"
          fontFamily="Noto Serif Tamil, serif"
          fontWeight="600"
        >
          பரதநாட்டியம் · அடவுகளின் போராட்டம்
        </text>
      )}

      {/* Main Display Headline */}
      <text
        x="66"
        y={config.showTamilScript ? '194' : '172'}
        fill={palette.ink}
        fontSize="62"
        fontFamily="Bodoni Moda, Georgia, serif"
        fontWeight="700"
        letterSpacing="-0.025em"
      >
        {config.headline.toUpperCase()}
      </text>

      {/* Subtitle */}
      <text
        x="68"
        y={config.showTamilScript ? '234' : '214'}
        fill={palette.muted}
        fontSize="13.5"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="500"
        letterSpacing="0.15em"
      >
        {config.subtitle.toUpperCase()}
      </text>

      {/* Graphic Composition */}
      {config.layout === 'mandala-stance' && renderMandalaStance()}
      {config.layout === 'struggle-quadtych' && renderStruggleQuadtych()}
      {config.layout === 'sollukattu-ledger' && renderSollukattuLedger()}

      {/* Bottom 8-Beat Sollukattu Ledger */}
      {config.showSollukattuStrip && (
        <g transform="translate(68, 992)">
          {SOLLUKATTU_BEATS.map((item, idx) => {
            const colW = 764 / 8;
            const x = idx * colW;
            const active = isPlaying && telemetry.beatIndex === idx;
            return (
              <g key={`sollu-${item.beat}`} transform={`translate(${x}, 0)`}>
                <rect
                  x="2"
                  y="0"
                  width={colW - 4}
                  height="96"
                  fill={active ? palette.surface : 'transparent'}
                  stroke={active ? palette.accentPrimary : palette.hairline}
                  strokeWidth={active ? 1.5 : 0.8}
                />
                <text
                  x="12"
                  y="24"
                  fill={idx === 0 || active ? palette.accentPrimary : palette.muted}
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {item.marker}
                </text>
                <text
                  x="12"
                  y="56"
                  fill={active ? palette.accentPrimary : palette.ink}
                  fontSize="19"
                  fontFamily="Bodoni Moda, Georgia, serif"
                  fontWeight="700"
                >
                  {item.syllable}
                </text>
                {config.showTamilScript && (
                  <text
                    x={colW - 12}
                    y="56"
                    textAnchor="end"
                    fill={palette.muted}
                    fontSize="14"
                    fontFamily="Noto Serif Tamil, serif"
                  >
                    {item.tamil}
                  </text>
                )}
                <text
                  x="12"
                  y="80"
                  fill={palette.muted}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="0.1em"
                >
                  {item.role.toUpperCase()}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* Colophon */}
      <text
        x="68"
        y="1128"
        fill={palette.muted}
        fontSize="10"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.16em"
      >
        NATTUVANGAM · TATTA ADAVU · NATTA ADAVU · THE DANCER’S STRUGGLE
      </text>
      <text
        x="832"
        y="1128"
        textAnchor="end"
        fill={palette.muted}
        fontSize="10"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.16em"
      >
        PRINT 3:4 · TRI-KALA EDITION
      </text>
    </svg>
  );
};
