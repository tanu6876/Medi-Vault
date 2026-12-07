import React, { useState } from 'react';

export interface TrendPoint {
  date: string;
  label: string;
  value: number;
  status: 'normal' | 'high' | 'low' | 'borderline';
  source: string;
}

interface BiomarkerTrendChartProps {
  title: string;
  unit: string;
  referenceText: string;
  minNormal?: number;
  maxNormal?: number;
  points: TrendPoint[];
  height?: number;
}

export const BiomarkerTrendChart: React.FC<BiomarkerTrendChartProps> = ({
  title,
  unit,
  referenceText,
  minNormal,
  maxNormal,
  points,
  height = 220,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-[#8293A5]">
        No longitudinal data available for {title}.
      </div>
    );
  }

  const width = 560;
  const padLeft = 46;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const allVals = [
    ...points.map((p) => p.value),
    ...(minNormal !== undefined ? [minNormal] : []),
    ...(maxNormal !== undefined ? [maxNormal] : []),
  ];
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const span = Math.max(rawMax - rawMin, 1);
  const yMin = Math.max(0, rawMin - span * 0.22);
  const yMax = rawMax + span * 0.22;

  const getX = (idx: number) =>
    points.length === 1
      ? padLeft + innerW / 2
      : padLeft + (idx / (points.length - 1)) * innerW;

  const getY = (val: number) =>
    padTop + innerH - ((val - yMin) / (yMax - yMin)) * innerH;

  const pathD = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.value).toFixed(1)}`)
    .join(' ');

  const areaD =
    points.length > 1
      ? `${pathD} L ${getX(points.length - 1).toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const latest = points[points.length - 1];
  const previous = points.length > 1 ? points[points.length - 2] : null;
  const delta = previous ? latest.value - previous.value : 0;

  const bandTop = maxNormal !== undefined ? getY(maxNormal) : padTop;
  const bandBottom = minNormal !== undefined ? getY(minNormal) : padTop + innerH;

  const yTicks = [yMin, yMin + (yMax - yMin) * 0.5, yMax];

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : latest;

  return (
    <div className="spatial-glass spatial-hover-lift rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-[#102A43]">{title}</h4>
          <p className="text-xs text-[#8293A5] mt-0.5 tabular-nums">
            Reference: {referenceText} {unit}
          </p>
        </div>
        <div className="text-right">
          <div className="flex items-baseline justify-end gap-1.5">
            <span className="font-mono text-xl font-semibold text-[#102A43] tabular-nums">
              {activePoint.value}
            </span>
            <span className="text-xs text-[#8293A5]">{unit}</span>
          </div>
          <p className="text-xs text-[#8293A5] tabular-nums">
            {hoveredIdx !== null
              ? `${activePoint.label} · ${activePoint.source}`
              : previous
                ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)} ${unit} vs prior`
                : activePoint.label}
          </p>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`${title} trend chart`}
        >
          <defs>
            <linearGradient id={`grad-${title.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#19B6A4" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#19B6A4" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Reference Normal Band */}
          {minNormal !== undefined && maxNormal !== undefined && (
            <rect
              x={padLeft}
              y={Math.max(padTop, bandTop)}
              width={innerW}
              height={Math.max(0, Math.min(padTop + innerH, bandBottom) - Math.max(padTop, bandTop))}
              fill="#DFF7F4"
              opacity="0.55"
              rx="4"
            />
          )}

          {/* Horizontal Gridlines & Y Labels */}
          {yTicks.map((tick, idx) => {
            const yPos = getY(tick);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={yPos}
                  x2={width - padRight}
                  y2={yPos}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={yPos + 3}
                  textAnchor="end"
                  className="fill-[#8293A5] text-[10px] font-mono tabular-nums"
                >
                  {tick >= 10 ? Math.round(tick) : tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {areaD && <path d={areaD} fill={`url(#grad-${title.replace(/\s+/g, '')})`} />}

          {points.length > 1 && (
            <path
              d={pathD}
              fill="none"
              stroke="#102A43"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data Points & X-axis Labels */}
          {points.map((pt, i) => {
            const cx = getX(i);
            const cy = getY(pt.value);
            const isHovered = hoveredIdx === i;
            const dotColor =
              pt.status === 'normal'
                ? '#19B6A4'
                : pt.status === 'borderline'
                  ? '#D97706'
                  : '#DC2626';

            return (
              <g
                key={pt.date + i}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {isHovered && (
                  <line
                    x1={cx}
                    y1={padTop}
                    x2={cx}
                    y2={padTop + innerH}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : 4.5}
                  fill="#FFFFFF"
                  stroke={dotColor}
                  strokeWidth="2.5"
                />
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-[#8293A5] text-[10px] font-mono tabular-nums"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
