'use client';

import React from 'react';

interface PitchAccentBadgeProps {
  /** Sequence of 'L' (low) and 'H' (high) morae, e.g. 'LH', 'HL', 'LHH' */
  pitch: string;
  compact?: boolean;
}

/**
 * Renders a compact Japanese pitch-accent step contour (L = low, H = high).
 */
export function PitchAccentBadge({ pitch, compact = false }: PitchAccentBadgeProps) {
  const steps = pitch
    .toUpperCase()
    .split('')
    .filter((c): c is 'L' | 'H' => c === 'L' || c === 'H');

  if (steps.length === 0) return null;

  const stepW = compact ? 10 : 12;
  const width = steps.length * stepW;
  const highY = 3;
  const lowY = 12;

  const points: string[] = [];
  steps.forEach((level, idx) => {
    const y = level === 'H' ? highY : lowY;
    const x1 = idx * stepW;
    const x2 = (idx + 1) * stepW;
    points.push(`${x1},${y}`, `${x2},${y}`);
  });

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[var(--bg-subtle)] text-[10px] font-mono font-semibold text-[var(--text-secondary)]"
      title={`Pitch contour: ${steps.join('-')}`}
    >
      <svg
        width={width}
        height={15}
        viewBox={`0 0 ${width} 15`}
        className="overflow-visible shrink-0"
        aria-hidden="true"
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points.join(' ')}
          className="text-vermilion"
        />
        {steps.map((level, idx) => (
          <circle
            key={idx}
            cx={idx * stepW + stepW / 2}
            cy={level === 'H' ? highY : lowY}
            r="1.8"
            className="fill-vermilion"
          />
        ))}
      </svg>
      <span>{steps.join('')}</span>
    </span>
  );
}
