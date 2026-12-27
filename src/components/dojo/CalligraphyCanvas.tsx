'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getStroke } from 'perfect-freehand';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Award, Check, Eye, EyeOff, Play, RotateCcw, Sparkles, Undo2, X } from 'lucide-react';
import { audioEngine } from '@/lib/audio';
import { validateCalligraphy } from '@/lib/stroke-validator';
import type { KanaCharacter, StrokePoint, StrokeValidationResult } from '@/types/kana';

interface CalligraphyCanvasProps {
  character: KanaCharacter;
  blindMode?: boolean;
  compact?: boolean;
  inlineFeedback?: boolean;
  disabled?: boolean;
  checkLabel?: string;
  onValidated?: (result: StrokeValidationResult) => void;
  onNext?: () => void;
}

function getSvgPathFromStroke(stroke: number[][]): string {
  if (!stroke.length) return '';
  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...stroke[0], 'Q'] as (string | number)[]
  );
  d.push('Z');
  return d.join(' ');
}

export function CalligraphyCanvas({
  character,
  blindMode = false,
  compact = false,
  inlineFeedback = false,
  disabled = false,
  checkLabel = 'Grade Brushwork',
  onValidated,
  onNext,
}: CalligraphyCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [strokes, setStrokes] = useState<StrokePoint[][]>([]);
  const [activeStroke, setActiveStroke] = useState<StrokePoint[] | null>(null);
  const [showGuide, setShowGuide] = useState(!blindMode);
  const [animatingGuide, setAnimatingGuide] = useState(false);
  const [result, setResult] = useState<StrokeValidationResult | null>(null);
  const [showRipple, setShowRipple] = useState(false);

  // Reset when character changes
  useEffect(() => {
    setStrokes([]);
    setActiveStroke(null);
    setResult(null);
    setShowRipple(false);
    setShowGuide(!blindMode);
  }, [character.id, blindMode]);

  // Close result modal on Escape
  useEffect(() => {
    if (!result) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setResult(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [result]);

  const toNormalizedPoint = useCallback((clientX: number, clientY: number, pressure = 0.5): StrokePoint => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { x: 50, y: 50, pressure };
    }
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y, t: performance.now(), pressure };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setResult(null);
    const pt = toNormalizedPoint(e.clientX, e.clientY, e.pressure || 0.5);
    setActiveStroke([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled || !activeStroke) return;
    const pt = toNormalizedPoint(e.clientX, e.clientY, e.pressure || 0.5);
    setActiveStroke((prev) => (prev ? [...prev, pt] : [pt]));
  };

  const handlePointerUp = () => {
    if (!activeStroke) return;
    if (activeStroke.length >= 2) {
      setStrokes((prev) => [...prev, activeStroke]);
    }
    setActiveStroke(null);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
    setResult(null);
  };

  const handleClear = () => {
    setStrokes([]);
    setActiveStroke(null);
    setResult(null);
    setShowRipple(false);
  };

  const handleCheck = () => {
    const validation = validateCalligraphy(strokes, character.strokePaths);
    setResult(validation);
    if (validation.passed) {
      audioEngine.playSuccessChime();
      setShowRipple(true);
      setTimeout(() => setShowRipple(false), 900);
    } else {
      audioEngine.playMiss();
    }
    onValidated?.(validation);
  };

  const playGhostAnimation = () => {
    setShowGuide(true);
    setAnimatingGuide(false);
    requestAnimationFrame(() => {
      setAnimatingGuide(true);
    });
  };

  const renderedStrokes = useMemo(() => {
    const all = activeStroke ? [...strokes, activeStroke] : strokes;
    return all.map((pts) => {
      const outline = getStroke(
        pts.map((p) => [p.x, p.y, p.pressure ?? 0.5]),
        {
          size: 7.2,
          thinning: 0.55,
          smoothing: 0.55,
          streamline: 0.45,
          easing: (t) => t,
          simulatePressure: true,
        }
      );
      return getSvgPathFromStroke(outline);
    });
  }, [strokes, activeStroke]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Washi Paper Canvas */}
      <div
        className={`relative w-full ${
          compact ? 'max-w-[240px]' : 'max-w-[340px]'
        } aspect-square rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-inner overflow-hidden touch-none`}
      >
        {/* Traditional 4-quadrant calligraphy grid */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
        >
          <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
          <rect x="6" y="6" width="88" height="88" fill="none" stroke="currentColor" strokeWidth="0.4" />
        </svg>

        {/* Ghost Stroke-Order Guide */}
        {showGuide && (
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {character.strokePaths.map((d, idx) => (
              <g key={`${character.id}-guide-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity={0.14}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {animatingGuide && (
                  <motion.path
                    d={d}
                    fill="none"
                    stroke="#E04F33"
                    strokeOpacity={0.75}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.45,
                      ease: 'easeInOut',
                    }}
                  />
                )}
              </g>
            ))}
          </svg>
        )}

        {/* Celebration Sumi-e Ripple */}
        <AnimatePresence>
          {showRipple && (
            <motion.div
              initial={{ scale: 0.3, opacity: 0.7 }}
              animate={{ scale: 1.6, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="absolute inset-6 rounded-full border-4 border-vermilion pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Interactive Brush SVG */}
        <svg
          ref={svgRef}
          viewBox="0 0 100 100"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 w-full h-full cursor-crosshair touch-none select-none"
        >
          {renderedStrokes.map((d, idx) => {
            let strokeFill = 'currentColor';
            if (result && !activeStroke) {
              const sScore = result.perStrokeScores[idx];
              if (sScore === undefined || sScore < 60) {
                strokeFill = '#E04F33';
              } else if (sScore >= 75) {
                strokeFill = '#4A7C59';
              }
            }
            return <path key={idx} d={d} fill={strokeFill} />;
          })}
        </svg>

        {/* Stroke Counter Badge */}
        <div className="absolute bottom-2.5 left-3 z-20 px-2 py-0.5 rounded-full bg-[var(--bg-subtle)]/90 text-[11px] font-medium text-[var(--text-secondary)]">
          Strokes: {strokes.length} / {character.strokePaths.length}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={playGhostAnimation}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold hover:border-vermilion/60 transition-colors"
        >
          <Play className="w-3.5 h-3.5 text-vermilion" />
          Animate Order
        </button>

        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold hover:border-vermilion/60 transition-colors"
        >
          {showGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showGuide ? 'Hide Guide' : 'Show Guide'}
        </button>

        <button
          type="button"
          onClick={handleUndo}
          disabled={disabled || strokes.length === 0}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold disabled:opacity-40"
        >
          <Undo2 className="w-3.5 h-3.5" />
          Undo
        </button>

        <button
          type="button"
          onClick={handleClear}
          disabled={disabled || strokes.length === 0}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold disabled:opacity-40"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear
        </button>

        <button
          type="button"
          onClick={handleCheck}
          disabled={disabled || strokes.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-40 transition-opacity"
        >
          <Check className="w-3.5 h-3.5" />
          {checkLabel}
        </button>
      </div>

      {/* Inline Feedback (when embedded in modals/quizzes) */}
      {inlineFeedback && result && (
        <div
          className={`w-full max-w-sm rounded-2xl border px-3.5 py-2.5 text-xs text-center space-y-1 ${
            result.passed
              ? 'border-moss/40 bg-moss/10 text-moss dark:text-emerald-300'
              : 'border-amber-wash/40 bg-amber-wash/10 text-[var(--text-primary)]'
          }`}
        >
          <div className="font-bold">
            {result.passed ? 'Great brushwork!' : 'Keep refining'} · Score: {result.score}%
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">{result.feedback}</p>
        </div>
      )}

      {/* Validation Result Modal */}
      <AnimatePresence>
        {!inlineFeedback && result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResult(null)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Brushwork validation result"
              className="relative w-full max-w-sm rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 shadow-2xl space-y-5 text-center"
            >
              <button
                type="button"
                onClick={() => setResult(null)}
                className="absolute top-4 right-4 p-1.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
                aria-label="Close result"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Animated Status Icon */}
              <motion.div
                initial={{ scale: 0, rotate: -18 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center ${
                  result.passed
                    ? 'bg-moss/15 text-moss dark:text-emerald-300'
                    : 'bg-amber-wash/15 text-amber-wash'
                }`}
              >
                {result.passed ? (
                  <Award className="w-8 h-8" />
                ) : (
                  <Sparkles className="w-8 h-8" />
                )}
              </motion.div>

              {/* Title & Character */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14 }}
                className="space-y-1"
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="font-kana text-3xl font-bold">{character.kana}</span>
                  <h3 className="text-xl font-bold">
                    {result.passed ? 'Passed!' : 'Keep Refining'}
                  </h3>
                </div>
                <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider font-semibold">
                  Accuracy Score: {result.score}%
                </p>
              </motion.div>

              {/* Animated Accuracy Bar */}
              <div className="w-full h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(0, Math.min(100, result.score))}%` }}
                  transition={{ duration: 0.65, ease: 'easeOut', delay: 0.18 }}
                  className={`h-full rounded-full ${
                    result.passed ? 'bg-moss' : 'bg-amber-wash'
                  }`}
                />
              </div>

              {/* Feedback */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.24 }}
                className="text-sm text-[var(--text-secondary)] leading-relaxed"
              >
                {result.feedback}
              </motion.p>

              {/* Per-Stroke Score Breakdown */}
              {result.perStrokeScores.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {result.perStrokeScores.map((s, idx) => (
                    <span
                      key={idx}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                        s >= 75
                          ? 'bg-moss/15 text-moss dark:text-emerald-300'
                          : s >= 60
                          ? 'bg-amber-wash/15 text-amber-wash'
                          : 'bg-vermilion/15 text-vermilion'
                      }`}
                    >
                      #{idx + 1}: {s}%
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28 }}
                className="flex items-center gap-2.5 pt-1"
              >
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Try Again
                </button>

                {onNext ? (
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      onNext();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-vermilion text-white text-xs font-semibold shadow-sm hover:opacity-95 transition-opacity"
                  >
                    Next Kana
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-vermilion text-white text-xs font-semibold shadow-sm hover:opacity-95 transition-opacity"
                  >
                    Done
                  </button>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
