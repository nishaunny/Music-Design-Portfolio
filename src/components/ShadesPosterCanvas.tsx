import React from 'react';
import {
  ADI_TAAL_BEATS,
  RAAG_SRI_SWARAS,
  SHADE_ARTWORKS,
  SHADE_LIST,
  SHADES_PALETTES,
} from '../data/shadesData';
import {
  EndaroAudioTelemetry,
  ShadeArtwork,
  ShadesPosterConfig,
} from '../types/shades';

interface ShadesPosterCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  config: ShadesPosterConfig;
  isPlaying: boolean;
  telemetry: EndaroAudioTelemetry;
}

const renderCroppedArtwork = (
  shade: ShadeArtwork,
  x: number,
  y: number,
  w: number,
  h: number,
  clipId: string,
) => {
  const zoom = shade.cropZoom ?? 1;
  const scaledW = w * zoom;
  const scaledH = h * zoom;
  const offsetX = x - (scaledW - w) / 2;
  const offsetY = y - (scaledH - h) / 2;

  return (
    <image
      href={shade.src}
      x={offsetX}
      y={offsetY}
      width={scaledW}
      height={scaledH}
      preserveAspectRatio="xMidYMid slice"
      clipPath={`url(#${clipId})`}
    />
  );
};

export const ShadesPosterCanvas: React.FC<ShadesPosterCanvasProps> = ({
  svgRef,
  config,
  isPlaying,
  telemetry,
}) => {
  const palette = SHADES_PALETTES[config.palette];
  const activeShade = SHADE_ARTWORKS[config.selectedShade];
  const beatPulse = isPlaying ? telemetry.mridangamEnergy : 0.12;
  const melodyPulse = isPlaying ? telemetry.melodyEnergy : 0.14;

  // Layout 1: Archival Lotus Arch
  const renderTriptychArch = () => {
    const cx = 450;
    const cy = 592;
    const archX = 215;
    const archY = 304;
    const archW = 470;
    const archH = 588;

    return (
      <g>
        <defs>
          <clipPath id="arch-portrait-clip">
            <path
              d={`M ${archX} ${archY + archH} L ${archX} ${archY + 235} A 235 235 0 0 1 ${archX + archW} ${archY + 235} L ${archX + archW} ${archY + archH} Z`}
            />
          </clipPath>
        </defs>

        {/* Adi Taal Concentric Halo behind arch */}
        {config.showAdiTaalHalo && (
          <g>
            {[295, 336, 376].map((r, idx) => (
              <circle
                key={`halo-${r}`}
                cx={cx}
                cy={cy - 40}
                r={r + (idx === 0 ? beatPulse * 10 : melodyPulse * 6)}
                fill="none"
                stroke={idx === 1 ? palette.accentPrimary : palette.hairline}
                strokeWidth={idx === 1 ? 1.4 : 0.9}
                strokeDasharray={idx === 2 ? '3 7' : undefined}
                opacity={idx === 1 ? 0.55 + beatPulse * 0.35 : 0.7}
              />
            ))}

            {/* 8 Adi Taal radial markers */}
            {ADI_TAAL_BEATS.map((item, idx) => {
              const angle = (idx / 8) * Math.PI * 2 - Math.PI / 2;
              const rx = cx + Math.cos(angle) * 356;
              const ry = cy - 40 + Math.sin(angle) * 356;
              const active = isPlaying && telemetry.beatIndex === idx;
              return (
                <g key={`adi-node-${item.beat}`}>
                  <circle
                    cx={rx}
                    cy={ry}
                    r={active ? 9 : idx === 0 ? 6.5 : 4}
                    fill={active || idx === 0 ? palette.accentPrimary : palette.surface}
                    stroke={palette.accentSecondary}
                    strokeWidth={1.2}
                  />
                  <text
                    x={cx + Math.cos(angle) * 384}
                    y={cy - 40 + Math.sin(angle) * 384 + 3}
                    textAnchor="middle"
                    fill={active ? palette.accentPrimary : palette.muted}
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={active ? '600' : '400'}
                  >
                    {item.label}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Arch Portrait Frame */}
        <path
          d={`M ${archX - 10} ${archY + archH + 10} L ${archX - 10} ${archY + 235} A 245 245 0 0 1 ${archX + archW + 10} ${archY + 235} L ${archX + archW + 10} ${archY + archH + 10} Z`}
          fill={palette.surface}
          stroke={palette.accentPrimary}
          strokeWidth="1.5"
        />

        {renderCroppedArtwork(activeShade, archX, archY, archW, archH, 'arch-portrait-clip')}

        {/* Subtle arch inner hairline */}
        <path
          d={`M ${archX} ${archY + archH} L ${archX} ${archY + 235} A 235 235 0 0 1 ${archX + archW} ${archY + 235} L ${archX + archW} ${archY + archH} Z`}
          fill="none"
          stroke={palette.ink}
          strokeWidth="1"
          opacity="0.28"
        />

        {/* Shade Title Plate */}
        <rect
          x="265"
          y="870"
          width="370"
          height="54"
          fill={palette.bg}
          stroke={palette.accentPrimary}
          strokeWidth="1.2"
        />
        <text
          x="450"
          y="894"
          textAnchor="middle"
          fill={palette.accentPrimary}
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.2em"
        >
          {activeShade.title.toUpperCase()}
        </text>
        <text
          x="450"
          y="913"
          textAnchor="middle"
          fill={palette.ink}
          fontSize="13"
          fontFamily="Bodoni Moda, Georgia, serif"
          fontStyle="italic"
        >
          {activeShade.aspect} · {activeShade.mood}
        </text>
      </g>
    );
  };

  // Layout 2: Four Shades Quadtych
  const renderQuadtychGrid = () => {
    const panels = [
      { shade: SHADE_LIST[0], x: 76, y: 294, w: 362, h: 306 },
      { shade: SHADE_LIST[1], x: 462, y: 294, w: 362, h: 306 },
      { shade: SHADE_LIST[2], x: 76, y: 622, w: 362, h: 306 },
      { shade: SHADE_LIST[3], x: 462, y: 622, w: 362, h: 306 },
    ];

    return (
      <g>
        <defs>
          {panels.map((p, i) => (
            <clipPath key={`quad-clip-${i}`} id={`quad-clip-${i}`}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} />
            </clipPath>
          ))}
        </defs>

        {panels.map((p, i) => {
          const isSelected = p.shade.id === config.selectedShade;
          return (
            <g key={p.shade.id}>
              <rect
                x={p.x - 4}
                y={p.y - 4}
                width={p.w + 8}
                height={p.h + 8}
                fill={palette.surface}
                stroke={isSelected ? palette.accentPrimary : palette.hairline}
                strokeWidth={isSelected ? 2 : 1}
              />
              {renderCroppedArtwork(p.shade, p.x, p.y, p.w, p.h, `quad-clip-${i}`)}
              <rect
                x={p.x}
                y={p.y + p.h - 42}
                width={p.w}
                height={42}
                fill={palette.bg}
                opacity="0.86"
              />
              <text
                x={p.x + 14}
                y={p.y + p.h - 17}
                fill={palette.ink}
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.14em"
              >
                {p.shade.title.toUpperCase()}
              </text>
              <text
                x={p.x + p.w - 14}
                y={p.y + p.h - 17}
                textAnchor="end"
                fill={palette.accentPrimary}
                fontSize="11"
                fontFamily="Bodoni Moda, Georgia, serif"
                fontStyle="italic"
              >
                {p.shade.mood}
              </text>
            </g>
          );
        })}

        {/* Central Adi Taal Medallion uniting the 4 shades */}
        {config.showAdiTaalHalo && (
          <g transform="translate(450, 611)">
            <circle
              cx="0"
              cy="0"
              r={46 + beatPulse * 7}
              fill={palette.bg}
              stroke={palette.accentPrimary}
              strokeWidth="1.8"
            />
            <circle cx="0" cy="0" r="34" fill="none" stroke={palette.hairline} strokeWidth="1" />
            <text
              x="0"
              y="-3"
              textAnchor="middle"
              fill={palette.accentPrimary}
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
            >
              {isPlaying ? telemetry.swaraLabel : 'SRI'}
            </text>
            <text
              x="0"
              y="14"
              textAnchor="middle"
              fill={palette.ink}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="0.14em"
            >
              ADI TAAL
            </text>
          </g>
        )}
      </g>
    );
  };

  // Layout 3: Editorial Raga Split
  const renderEditorialSplit = () => {
    const px = 398;
    const py = 294;
    const pw = 434;
    const ph = 640;

    return (
      <g>
        <defs>
          <clipPath id="split-portrait-clip">
            <rect x={px} y={py} width={pw} height={ph} />
          </clipPath>
        </defs>

        {/* Left Typographic & Raag Sri Swara Column */}
        <rect
          x="68"
          y={py}
          width="304"
          height={ph}
          fill={palette.surface}
          stroke={palette.hairline}
          strokeWidth="1"
        />

        <text
          x="92"
          y={py + 44}
          fill={palette.accentPrimary}
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.2em"
        >
          {activeShade.title.toUpperCase()}
        </text>

        <text
          x="92"
          y={py + 82}
          fill={palette.ink}
          fontSize="28"
          fontFamily="Bodoni Moda, Georgia, serif"
          fontWeight="700"
        >
          {activeShade.aspect}
        </text>

        <text
          x="92"
          y={py + 114}
          fill={palette.muted}
          fontSize="13"
          fontFamily="Bodoni Moda, Georgia, serif"
          fontStyle="italic"
        >
          {activeShade.mood} · Raag Sri
        </text>

        <line x1="92" y1={py + 142} x2="348" y2={py + 142} stroke={palette.hairline} strokeWidth="1" />

        {/* Raag Sri Swara Architectural Bars */}
        {config.showRagaSpectrum && (
          <g transform={`translate(92, ${py + 180})`}>
            <text
              x="0"
              y="0"
              fill={palette.muted}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="0.16em"
            >
              RAAG SRI SWARA PROFILE
            </text>
            {RAAG_SRI_SWARAS.map((sw, idx) => {
              const barY = 24 + idx * 42;
              const isCurrent = isPlaying && telemetry.swaraLabel.startsWith(sw.swara[0]);
              const barLen = 220 * sw.height + (isCurrent ? melodyPulse * 24 : 0);
              return (
                <g key={sw.swara}>
                  <text
                    x="0"
                    y={barY + 14}
                    fill={isCurrent ? palette.accentPrimary : palette.ink}
                    fontSize="12"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={isCurrent ? '600' : '400'}
                  >
                    {sw.swara}
                  </text>
                  <rect
                    x="40"
                    y={barY + 4}
                    width={Math.min(216, barLen)}
                    height="12"
                    fill={isCurrent ? palette.accentPrimary : palette.accentSecondary}
                    opacity={isCurrent ? 1 : 0.72}
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* Bottom Lyric Couple inside left column */}
        <g transform={`translate(92, ${py + 492})`}>
          <line x1="0" y1="0" x2="256" y2="0" stroke={palette.hairline} strokeWidth="1" />
          <text
            x="0"
            y="36"
            fill={palette.ink}
            fontSize="18"
            fontFamily="Bodoni Moda, Georgia, serif"
            fontStyle="italic"
          >
            “Andariki Vandanamulu”
          </text>
          <text
            x="0"
            y="64"
            fill={palette.muted}
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="0.14em"
          >
            SALUTATIONS TO THE LUMINOUS
          </text>
          {config.showTeluguScript && (
            <text
              x="0"
              y="104"
              fill={palette.accentPrimary}
              fontSize="20"
              fontFamily="Noto Serif Telugu, serif"
              fontWeight="600"
            >
              అందరికి వందనములు
            </text>
          )}
        </g>

        {/* Right Full-Height Portrait Frame */}
        <rect
          x={px - 6}
          y={py - 6}
          width={pw + 12}
          height={ph + 12}
          fill={palette.surface}
          stroke={palette.accentPrimary}
          strokeWidth="1.4"
        />
        {renderCroppedArtwork(activeShade, px, py, pw, ph, 'split-portrait-clip')}
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 900 1200"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Shades of a Lady graphic design poster in ${palette.name} colorway`}
      className="w-full h-auto block select-none"
    >
      {/* Archival Ground */}
      <rect width="900" height="1200" fill={palette.bg} />

      {/* Outer Museum Framing Hairline */}
      <rect x="40" y="40" width="820" height="1120" fill="none" stroke={palette.hairline} strokeWidth="1" />
      <line x1="40" y1="264" x2="860" y2="264" stroke={palette.hairline} strokeWidth="1" />
      <line x1="40" y1="964" x2="860" y2="964" stroke={palette.hairline} strokeWidth="1" />

      {/* Top Catalog Metadata */}
      <text
        x="68"
        y="78"
        fill={palette.muted}
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.2em"
      >
        EXHIBITION PRINT · RAAG SRI · ADI TAAL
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
        ENDARO MAHANUBHAVULU
      </text>

      {/* Telugu Script Header */}
      {config.showTeluguScript && (
        <text
          x="68"
          y="126"
          fill={palette.accentPrimary}
          fontSize="24"
          fontFamily="Noto Serif Telugu, serif"
          fontWeight="600"
        >
          ఎందరో మహానుభావులు
        </text>
      )}

      {/* Primary Display Headline */}
      <text
        x="66"
        y={config.showTeluguScript ? '194' : '172'}
        fill={palette.ink}
        fontSize="68"
        fontFamily="Bodoni Moda, Georgia, serif"
        fontWeight="700"
        letterSpacing="-0.025em"
      >
        {config.editionHeadline.toUpperCase()}
      </text>

      {/* Subtitle */}
      <text
        x="68"
        y={config.showTeluguScript ? '234' : '214'}
        fill={palette.muted}
        fontSize="13.5"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="500"
        letterSpacing="0.16em"
      >
        {config.editionSubtitle.toUpperCase()}
      </text>

      {/* Selected Graphic Poster Composition */}
      {config.layout === 'triptych-arch' && renderTriptychArch()}
      {config.layout === 'quadtych-grid' && renderQuadtychGrid()}
      {config.layout === 'editorial-split' && renderEditorialSplit()}

      {/* Bottom 8-Beat Adi Taal Ledger */}
      <g transform="translate(68, 992)">
        {ADI_TAAL_BEATS.map((item, idx) => {
          const colW = 764 / 8;
          const x = idx * colW;
          const active = isPlaying && telemetry.beatIndex === idx;
          return (
            <g key={`adi-col-${item.beat}`} transform={`translate(${x}, 0)`}>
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
                {item.label}
              </text>
              <text
                x="12"
                y="56"
                fill={active ? palette.accentPrimary : palette.ink}
                fontSize="20"
                fontFamily="Bodoni Moda, Georgia, serif"
                fontWeight="700"
              >
                {item.bol}
              </text>
              <text
                x="12"
                y="80"
                fill={palette.muted}
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="0.1em"
              >
                {item.anga.toUpperCase()}
              </text>
            </g>
          );
        })}
      </g>

      {/* Poster Colophon */}
      <text
        x="68"
        y="1128"
        fill={palette.muted}
        fontSize="10"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.16em"
      >
        SHADES OF A LADY · SAINT TYAGARAJA PANCHARATNA TRIBUTE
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
        3:4 PRINT EDITION
      </text>
    </svg>
  );
};
