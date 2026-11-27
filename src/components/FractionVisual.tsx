import React from 'react';
import { FractionShape } from '../types/game';

interface FractionVisualProps {
  numerator: number;
  denominator: number;
  shape: FractionShape;
  color?: string;
  size?: number;
  interactive?: boolean;
  onToggleSlice?: (sliceIndex: number) => void;
  activeSlices?: boolean[];
}

export const FractionVisual: React.FC<FractionVisualProps> = ({
  numerator,
  denominator,
  shape,
  color = '#059669',
  size = 160,
  interactive = false,
  onToggleSlice,
  activeSlices,
}) => {
  const safeDen = Math.max(1, Math.min(10, denominator));
  const isSliceActive = (idx: number) =>
    activeSlices ? Boolean(activeSlices[idx]) : idx < numerator;

  if (shape === 'circle') {
    const cx = 100;
    const cy = 100;
    const r = 82;

    if (safeDen === 1) {
      const filled = isSliceActive(0);
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 200 200"
          className="select-none"
          role="img"
          aria-label={`Pecahan ${numerator} per ${safeDen}`}
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={filled ? color : '#F1F5F9'}
            stroke="#0F172A"
            strokeWidth={2.5}
            className={interactive ? 'cursor-pointer transition-opacity hover:opacity-85' : ''}
            onClick={() => interactive && onToggleSlice?.(0)}
          />
        </svg>
      );
    }

    const slices = Array.from({ length: safeDen }, (_, idx) => {
      const startAngle = (idx * 2 * Math.PI) / safeDen - Math.PI / 2;
      const endAngle = ((idx + 1) * 2 * Math.PI) / safeDen - Math.PI / 2;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      const filled = isSliceActive(idx);
      return (
        <path
          key={idx}
          d={d}
          fill={filled ? color : '#F1F5F9'}
          stroke="#0F172A"
          strokeWidth={2.5}
          strokeLinejoin="round"
          className={
            interactive
              ? 'cursor-pointer transition-colors duration-150 hover:opacity-85'
              : 'transition-colors duration-150'
          }
          onClick={() => interactive && onToggleSlice?.(idx)}
        />
      );
    });

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        className="select-none"
        role="img"
        aria-label={`Lingkaran pecahan ${numerator} per ${safeDen}`}
      >
        {slices}
      </svg>
    );
  }

  if (shape === 'bottle') {
    const height = size;
    const width = Math.round(size * 0.7);
    const segmentHeight = 140 / safeDen;
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 140 200"
        className="select-none"
        role="img"
        aria-label={`Takaran botol pecahan ${numerator} per ${safeDen}`}
      >
        <rect
          x="48"
          y="12"
          width="44"
          height="16"
          rx="4"
          fill="#E2E8F0"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <clipPath id={`jar-clip-${safeDen}-${color.replace('#', '')}`}>
          <rect x="24" y="32" width="92" height="148" rx="14" />
        </clipPath>
        <g clipPath={`url(#jar-clip-${safeDen}-${color.replace('#', '')})`}>
          {Array.from({ length: safeDen }, (_, idx) => {
            // Fill from bottom up
            const segIdxFromBottom = idx;
            const y = 176 - (segIdxFromBottom + 1) * segmentHeight;
            const filled = isSliceActive(idx);
            return (
              <rect
                key={idx}
                x="24"
                y={y}
                width="92"
                height={segmentHeight + 0.5}
                fill={filled ? color : '#F1F5F9'}
                stroke="#0F172A"
                strokeWidth="2"
                className={
                  interactive
                    ? 'cursor-pointer transition-colors duration-150 hover:opacity-85'
                    : 'transition-colors duration-150'
                }
                onClick={() => interactive && onToggleSlice?.(idx)}
              />
            );
          })}
        </g>
        <rect
          x="24"
          y="32"
          width="92"
          height="148"
          rx="14"
          fill="none"
          stroke="#0F172A"
          strokeWidth="3"
        />
      </svg>
    );
  }

  // Bar / Chocolate / Tempe shape
  const barWidth = Math.max(size * 1.35, 190);
  const barHeight = Math.max(Math.round(size * 0.45), 64);
  return (
    <div
      className="inline-flex rounded-xl border-2 border-slate-900 overflow-hidden bg-slate-100 select-none"
      style={{ width: barWidth, height: barHeight }}
      role="img"
      aria-label={`Batang pecahan ${numerator} per ${safeDen}`}
    >
      {Array.from({ length: safeDen }, (_, idx) => {
        const filled = isSliceActive(idx);
        return (
          <button
            key={idx}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onToggleSlice?.(idx)}
            aria-label={`Bagian ${idx + 1} dari ${safeDen}`}
            className={`flex-1 h-full border-r-2 last:border-r-0 border-slate-900 transition-colors duration-150 ${
              interactive ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
            }`}
            style={{ backgroundColor: filled ? color : '#F8FAFC' }}
          />
        );
      })}
    </div>
  );
};
