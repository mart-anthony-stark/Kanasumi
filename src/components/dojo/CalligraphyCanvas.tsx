'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getStroke } from 'perfect-freehand';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Eye, EyeOff, Play, RotateCcw, Undo2 } from 'lucide-react';
import { audioEngine } from '@/lib/audio';
import { validateCalligraphy } from '@/lib/stroke-validator';
import type { KanaCharacter, StrokePoint, StrokeValidationResult } from '@/types/kana';

interface CalligraphyCanvasProps {
  character: KanaCharacter;
  blindMode?: boolean;
  onValidated?: (result: StrokeValidationResult) => void;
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
  onValidated,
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
    e.currentTarget.setPointerCapture(e.pointerId);
    setResult(null);
    const pt = toNormalizedPoint(e.clientX, e.clientY, e.pressure || 0.5);
    setActiveStroke([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!activeStroke) return;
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
      <div className="relative w-full max-w-[340px] aspect-square rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-inner overflow-hidden touch-none">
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
          {renderedStrokes.map((d, idx) => (
            <path key={idx} d={d} fill="currentColor" />
          ))}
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
          disabled={strokes.length === 0}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold disabled:opacity-40"
        >
          <Undo2 className="w-3.5 h-3.5" />
          Undo
        </button>

        <button
          type="button"
          onClick={handleClear}
          disabled={strokes.length === 0}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold disabled:opacity-40"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear
        </button>

        <button
          type="button"
          onClick={handleCheck}
          disabled={strokes.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-40 transition-opacity"
        >
          <Check className="w-3.5 h-3.5" />
          Grade Brushwork
        </button>
      </div>

      {/* Validation Feedback */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`w-full max-w-[340px] p-3.5 rounded-2xl border text-xs sm:text-sm ${
            result.passed
              ? 'bg-moss/10 border-moss/40 text-moss dark:text-emerald-300'
              : 'bg-amber-wash/10 border-amber-wash/40 text-amber-wash'
          }`}
        >
          <div className="flex items-center justify-between font-bold mb-1">
            <span>{result.passed ? 'Passed!' : 'Keep Refining'}</span>
            <span>{result.score}% Accuracy</span>
          </div>
          <p className="opacity-90">{result.feedback}</p>
        </motion.div>
      )}
    </div>
  );
}
