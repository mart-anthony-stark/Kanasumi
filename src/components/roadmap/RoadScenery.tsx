'use client';

import React from 'react';
import type { RoadmapStage } from '@/data/roadmap';

/**
 * Scenic Trailhead SVG at the start of the Zero-to-Master road
 */
export function TrailheadIllustration() {
  return (
    <div className="relative w-full max-w-2xl mx-auto rounded-3xl border border-[var(--border-subtle)] bg-gradient-to-b from-vermilion/10 via-[var(--bg-card)] to-[var(--bg-card)] overflow-hidden p-5 sm:p-6">
      <svg
        viewBox="0 0 640 160"
        className="w-full h-28 sm:h-36 select-none"
        aria-hidden="true"
      >
        {/* Rising Sun */}
        <circle cx="510" cy="54" r="32" fill="#E04F33" opacity="0.18" />
        <circle cx="510" cy="54" r="20" fill="#E04F33" opacity="0.32" />

        {/* Distant Mt. Fuji */}
        <path
          d="M 360 142 L 455 58 Q 470 46 485 58 L 580 142 Z"
          fill="currentColor"
          className="text-indigo-ink/15 dark:text-blue-300/15"
        />
        {/* Snow cap */}
        <path
          d="M 442 70 L 455 58 Q 470 46 485 58 L 498 70 L 484 66 L 472 74 L 460 66 Z"
          fill="white"
          opacity="0.75"
        />

        {/* Rolling hills */}
        <path
          d="M 0 142 Q 140 105 280 135 T 640 130 L 640 160 L 0 160 Z"
          fill="#4A7C59"
          opacity="0.18"
        />

        {/* Winding road starting from the Torii */}
        <path
          d="M 150 112 Q 210 130 320 145 L 320 160 L 250 160 Q 175 140 120 118 Z"
          fill="currentColor"
          className="text-[var(--text-secondary)]/25"
        />
        <path
          d="M 135 115 Q 200 136 285 158"
          stroke="#FAF8F5"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
          opacity="0.75"
        />

        {/* Torii Gate (Trailhead) */}
        <g transform="translate(88, 44)">
          {/* Pillars */}
          <rect x="18" y="22" width="8" height="58" rx="2" fill="#E04F33" />
          <rect x="74" y="22" width="8" height="58" rx="2" fill="#E04F33" />
          {/* Pillar bases */}
          <rect x="15" y="74" width="14" height="6" rx="1.5" fill="#1C1B18" opacity="0.65" />
          <rect x="71" y="74" width="14" height="6" rx="1.5" fill="#1C1B18" opacity="0.65" />
          {/* Lower lintel (Nuki) */}
          <rect x="10" y="34" width="80" height="6" rx="2" fill="#E04F33" />
          {/* Center tablet */}
          <rect x="44" y="20" width="12" height="16" rx="1.5" fill="#1C1B18" opacity="0.8" />
          {/* Top curved beam (Kasagi) */}
          <path
            d="M 2 16 Q 50 24 98 16 L 94 24 Q 50 30 6 24 Z"
            fill="#E04F33"
          />
        </g>

        {/* Sakura branch accents */}
        <circle cx="48" cy="54" r="7" fill="#E04F33" opacity="0.25" />
        <circle cx="62" cy="46" r="5" fill="#E04F33" opacity="0.35" />
        <circle cx="38" cy="66" r="4" fill="#E04F33" opacity="0.2" />
      </svg>

      <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-vermilion">
            Trailhead · Zero Knowledge
          </span>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Begin at the Torii gate and follow the winding path to full Kana mastery.
          </p>
        </div>
        <span className="shrink-0 font-kana text-xl sm:text-2xl font-bold text-vermilion/80">
          出発
        </span>
      </div>
    </div>
  );
}

/**
 * Scenic Summit Shrine SVG at the end of the Zero-to-Master road
 */
export function SummitIllustration({ unlocked }: { unlocked: boolean }) {
  return (
    <div
      className={`relative w-full max-w-2xl mx-auto rounded-3xl border p-5 sm:p-6 overflow-hidden transition-colors ${
        unlocked
          ? 'border-vermilion/50 bg-gradient-to-t from-vermilion/15 via-[var(--bg-card)] to-[var(--bg-card)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
      }`}
    >
      <svg
        viewBox="0 0 640 150"
        className="w-full h-28 sm:h-32 select-none"
        aria-hidden="true"
      >
        {/* Summit Glow */}
        <circle
          cx="320"
          cy="68"
          r="54"
          fill="#E04F33"
          opacity={unlocked ? 0.22 : 0.08}
        />

        {/* Road arriving at the summit */}
        <path
          d="M 290 0 L 350 0 L 370 110 L 270 110 Z"
          fill="currentColor"
          className={unlocked ? 'text-vermilion/25' : 'text-[var(--text-secondary)]/15'}
        />
        <line
          x1="320"
          y1="0"
          x2="320"
          y2="105"
          stroke={unlocked ? '#E04F33' : '#FAF8F5'}
          strokeWidth="2.5"
          strokeDasharray="6 6"
          opacity="0.7"
        />

        {/* Pagoda / Summit Shrine */}
        <g transform="translate(260, 24)">
          {/* Spire */}
          <line x1="60" y1="0" x2="60" y2="18" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          {/* Tier 3 roof */}
          <path d="M 36 22 Q 60 12 84 22 L 78 28 L 42 28 Z" fill="#E04F33" />
          <rect x="46" y="28" width="28" height="14" fill="currentColor" className="text-[var(--text-primary)]/80" />
          {/* Tier 2 roof */}
          <path d="M 28 44 Q 60 32 92 44 L 84 50 L 36 50 Z" fill="#E04F33" />
          <rect x="42" y="50" width="36" height="16" fill="currentColor" className="text-[var(--text-primary)]/80" />
          {/* Tier 1 roof */}
          <path d="M 18 68 Q 60 54 102 68 L 94 75 L 26 75 Z" fill="#E04F33" />
          <rect x="36" y="75" width="48" height="22" fill="currentColor" className="text-[var(--text-primary)]/85" />
          {/* Doorway */}
          <rect x="52" y="81" width="16" height="16" rx="2" fill="#D97706" opacity="0.85" />
          {/* Base */}
          <rect x="24" y="97" width="72" height="8" rx="2" fill="currentColor" className="text-[var(--text-secondary)]/40" />
        </g>

        {/* Pine silhouettes */}
        <path d="M 140 135 L 160 88 L 180 135 Z" fill="#4A7C59" opacity="0.25" />
        <path d="M 460 135 L 480 88 L 500 135 Z" fill="#4A7C59" opacity="0.25" />
      </svg>

      <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-vermilion">
            Summit · 免許皆伝 (Kana Master)
          </span>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {unlocked
              ? 'Summit reached! You have conquered both Hiragana & Katakana.'
              : 'Complete all 16 stages along the road to light up the Summit Shrine.'}
          </p>
        </div>
        <span className="shrink-0 font-kana text-xl sm:text-2xl font-bold text-vermilion">
          極
        </span>
      </div>
    </div>
  );
}

/**
 * Small scenic landmark badge rendered beside each milestone on the road
 */
export function LandmarkIllustration({ landmark }: { landmark: RoadmapStage['landmark'] }) {
  switch (landmark) {
    case 'torii':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="16" y="20" width="5" height="36" rx="1.5" fill="#E04F33" />
          <rect x="43" y="20" width="5" height="36" rx="1.5" fill="#E04F33" />
          <rect x="11" y="27" width="42" height="4" rx="1.5" fill="#E04F33" />
          <path d="M 6 15 Q 32 21 58 15 L 55 21 Q 32 26 9 21 Z" fill="#E04F33" />
        </svg>
      );
    case 'sakura':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <path d="M 30 56 Q 32 40 28 28" stroke="#6B675E" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="24" cy="24" r="10" fill="#E04F33" opacity="0.28" />
          <circle cx="38" cy="22" r="11" fill="#E04F33" opacity="0.22" />
          <circle cx="32" cy="15" r="9" fill="#E04F33" opacity="0.35" />
          <circle cx="18" cy="40" r="2.5" fill="#E04F33" opacity="0.5" />
          <circle cx="46" cy="36" r="2" fill="#E04F33" opacity="0.45" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="28" y="36" width="8" height="18" rx="1" fill="#6B675E" opacity="0.55" />
          <rect x="22" y="54" width="20" height="4" rx="1.5" fill="#6B675E" opacity="0.65" />
          <rect x="23" y="22" width="18" height="14" rx="2" fill="#D97706" opacity="0.28" />
          <circle cx="32" cy="29" r="3.5" fill="#D97706" opacity="0.85" />
          <path d="M 16 22 Q 32 10 48 22 Z" fill="#6B675E" opacity="0.7" />
        </svg>
      );
    case 'bridge':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <path d="M 8 44 Q 32 40 56 44" stroke="#2B4C7E" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.35" />
          <path d="M 10 38 Q 32 22 54 38" stroke="#E04F33" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M 14 31 Q 32 17 50 31" stroke="#E04F33" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
        </svg>
      );
    case 'bamboo':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <line x1="24" y1="12" x2="24" y2="56" stroke="#4A7C59" strokeWidth="4" strokeLinecap="round" />
          <line x1="38" y1="16" x2="38" y2="56" stroke="#4A7C59" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          <path d="M 24 24 Q 14 20 12 26 Q 18 28 24 24 Z" fill="#4A7C59" />
          <path d="M 38 30 Q 48 26 50 32 Q 44 34 38 30 Z" fill="#4A7C59" />
        </svg>
      );
    case 'dojo':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <path d="M 10 30 Q 32 14 54 30 L 48 34 L 16 34 Z" fill="#2B4C7E" opacity="0.8" />
          <rect x="18" y="34" width="28" height="20" rx="2" fill="currentColor" className="text-[var(--text-secondary)]/25" />
          <rect x="27" y="40" width="10" height="14" rx="1" fill="#E04F33" opacity="0.75" />
        </svg>
      );
    case 'mountain':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <path d="M 8 52 L 32 16 L 56 52 Z" fill="#2B4C7E" opacity="0.25" />
          <path d="M 24 28 L 32 16 L 40 28 L 35 26 L 32 30 L 29 26 Z" fill="white" opacity="0.85" />
        </svg>
      );
    case 'shrine':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#E04F33" opacity="0.14" />
          <path d="M 14 28 Q 32 14 50 28 Z" fill="#E04F33" />
          <rect x="20" y="28" width="24" height="22" rx="2" fill="currentColor" className="text-[var(--text-primary)]/75" />
          <rect x="28" y="36" width="8" height="14" rx="1" fill="#D97706" />
        </svg>
      );
  }
}

/**
 * Winding SVG Road Segment connecting Stage i to Stage i+1
 */
export function RoadConnector({
  direction,
  completed,
}: {
  direction: 'left-to-right' | 'right-to-left';
  completed: boolean;
}) {
  // Desktop S-curve connecting x=140 to x=460 (or reverse) in a 600x84 viewBox
  const pathD =
    direction === 'left-to-right'
      ? 'M 150 0 C 150 44, 450 40, 450 84'
      : 'M 450 0 C 450 44, 150 40, 150 84';

  return (
    <div className="relative h-14 sm:h-20 w-full flex items-center justify-center pointer-events-none select-none">
      {/* Desktop winding S-curve */}
      <svg
        viewBox="0 0 600 84"
        preserveAspectRatio="none"
        className="hidden md:block w-full max-w-3xl h-full overflow-visible"
        aria-hidden="true"
      >
        {/* Road curb / border */}
        <path
          d={pathD}
          fill="none"
          stroke="currentColor"
          strokeWidth="26"
          strokeLinecap="round"
          className="text-[var(--border-subtle)]"
        />
        {/* Road asphalt/stone surface */}
        <path
          d={pathD}
          fill="none"
          stroke="currentColor"
          strokeWidth="20"
          strokeLinecap="round"
          className={
            completed
              ? 'text-vermilion/20'
              : 'text-[var(--bg-subtle)]'
          }
        />
        {/* Center dashed road markings */}
        <path
          d={pathD}
          fill="none"
          stroke={completed ? '#E04F33' : 'currentColor'}
          strokeWidth="3"
          strokeDasharray="8 8"
          strokeLinecap="round"
          className={completed ? '' : 'text-[var(--text-secondary)]/35'}
        />
      </svg>

      {/* Mobile clean vertical road */}
      <svg
        viewBox="0 0 60 64"
        className="md:hidden w-12 h-full"
        aria-hidden="true"
      >
        <line
          x1="30"
          y1="0"
          x2="30"
          y2="64"
          stroke="currentColor"
          strokeWidth="18"
          className="text-[var(--border-subtle)]"
        />
        <line
          x1="30"
          y1="0"
          x2="30"
          y2="64"
          stroke="currentColor"
          strokeWidth="14"
          className={completed ? 'text-vermilion/20' : 'text-[var(--bg-subtle)]'}
        />
        <line
          x1="30"
          y1="0"
          x2="30"
          y2="64"
          stroke={completed ? '#E04F33' : 'currentColor'}
          strokeWidth="2.5"
          strokeDasharray="6 6"
          className={completed ? '' : 'text-[var(--text-secondary)]/40'}
        />
      </svg>
    </div>
  );
}
