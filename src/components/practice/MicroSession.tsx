'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, RotateCcw, Sparkles, Volume2, XCircle } from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { ALL_KANA, KANA_BY_ID } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import { buildMicroSessionQueue } from '@/lib/fsrs';
import type { KanaCategory, KanaCharacter, ScriptType } from '@/types/kana';

export type MicroDrillStyle = 'mixed' | 'audio' | 'type';

interface MicroSessionProps {
  customIds?: string[];
  scriptFilter?: ScriptType | 'both';
  categoryFilter?: KanaCategory | 'all';
  drillStyle?: MicroDrillStyle;
  sessionSize?: number;
  title?: string;
  onComplete?: () => void;
  nextHref?: string;
  nextLabel?: string;
}

type DrillMode = 'type' | 'audio';

export function MicroSession({
  customIds,
  scriptFilter = 'both',
  categoryFilter = 'gojuon',
  drillStyle = 'mixed',
  sessionSize = 10,
  title = 'FSRS Micro-Sprint',
  onComplete,
  nextHref,
  nextLabel = 'Continue to Practice',
}: MicroSessionProps) {
  const { progressMap, prefs, recordReview, hydrated } = useProgress();
  const [queue, setQueue] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<DrillMode>(drillStyle === 'audio' ? 'audio' : 'type');
  const [showAudioHint, setShowAudioHint] = useState(false);
  const [hasJaVoice, setHasJaVoice] = useState(true);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [results, setResults] = useState<{ id: string; correct: boolean; ms: number }[]>([]);
  const startTimeRef = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setHasJaVoice(false);
      return;
    }
    const checkVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setHasJaVoice(audioEngine.hasJapaneseVoice());
      }
    };
    checkVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', checkVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', checkVoices);
    };
  }, []);

  const startSession = () => {
    let ids: string[];
    if (customIds && customIds.length > 0) {
      ids = customIds;
    } else {
      const pool = ALL_KANA.filter((k) => {
        const scriptOk = scriptFilter === 'both' || k.script === scriptFilter;
        if (!scriptOk) return false;
        if (categoryFilter === 'all') return true;
        if (categoryFilter === 'dakuten') {
          return k.category === 'dakuten' || k.category === 'handakuten';
        }
        return k.category === categoryFilter;
      }).map((k) => k.id);
      ids = buildMicroSessionQueue(pool, progressMap, sessionSize);
    }
    setQueue(ids);
    setIndex(0);
    setInput('');
    setFeedback('idle');
    setResults([]);
    startTimeRef.current = Date.now();
  };

  useEffect(() => {
    if (hydrated && queue.length === 0) {
      startSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const currentKana: KanaCharacter | undefined = KANA_BY_ID[queue[index]];

  // Select Type-to-Recall or Audio-to-Kana based on drillStyle
  useEffect(() => {
    if (!currentKana) return;
    const nextMode: DrillMode =
      drillStyle === 'audio'
        ? 'audio'
        : drillStyle === 'type'
          ? 'type'
          : index % 3 === 2
            ? 'audio'
            : 'type';
    setMode(nextMode);
    setShowAudioHint(false);
    startTimeRef.current = Date.now();
    if (nextMode === 'audio') {
      audioEngine.speak(currentKana.kana);
    } else {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [index, currentKana, drillStyle]);

  const audioOptions = useMemo(() => {
    if (!currentKana) return [];
    const sameCategoryOthers = ALL_KANA.filter(
      (k) => k.script === currentKana.script && k.id !== currentKana.id && k.category === currentKana.category
    );
    const sameScriptOthers = ALL_KANA.filter(
      (k) => k.script === currentKana.script && k.id !== currentKana.id
    );
    const others = sameCategoryOthers.length >= 3 ? sameCategoryOthers : sameScriptOthers;
    const distractors: KanaCharacter[] = [];
    // Prioritize confusables as distractors
    for (const cid of currentKana.confusableIds) {
      if (KANA_BY_ID[cid]) distractors.push(KANA_BY_ID[cid]);
    }
    while (distractors.length < 3 && others.length > 0) {
      const pick = others[Math.floor(Math.random() * others.length)];
      if (!distractors.some((d) => d.id === pick.id)) {
        distractors.push(pick);
      }
    }
    return [currentKana, ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5);
  }, [currentKana]);

  const submitAnswer = async (isCorrect: boolean) => {
    if (!currentKana || feedback !== 'idle') return;
    const elapsed = Date.now() - startTimeRef.current;

    if (isCorrect) {
      setFeedback('correct');
      audioEngine.playWoodblock(results.filter((r) => r.correct).length);
      audioEngine.speak(currentKana.kana);
      const rating = elapsed < 2200 ? Rating.Easy : Rating.Good;
      await recordReview(currentKana.id, rating, elapsed);
    } else {
      setFeedback('wrong');
      audioEngine.playMiss();
      await recordReview(currentKana.id, Rating.Again, elapsed);
    }

    setResults((prev) => [...prev, { id: currentKana.id, correct: isCorrect, ms: elapsed }]);

    setTimeout(() => {
      if (index + 1 >= queue.length) {
        audioEngine.playSuccessChime();
        onComplete?.();
      }
      setIndex((i) => i + 1);
      setInput('');
      setFeedback('idle');
    }, isCorrect ? 650 : 1200);
  };

  const handleTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentKana || !input.trim()) return;
    const normalized = input.trim().toLowerCase();
    const accepted = prefs.strictRomaji ? [currentKana.romaji[0]] : currentKana.romaji;
    const isCorrect = accepted.includes(normalized);
    if (index + 1 < queue.length && (index + 1) % 3 !== 2) {
      inputRef.current?.focus({ preventScroll: true });
    }
    void submitAnswer(isCorrect);
  };

  if (!hydrated) {
    return (
      <div className="h-72 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
    );
  }

  // Completed Screen
  if (index >= queue.length && queue.length > 0) {
    const correctCount = results.filter((r) => r.correct).length;
    const accuracy = Math.round((correctCount / results.length) * 100);
    const avgMs = Math.round(
      results.reduce((acc, r) => acc + r.ms, 0) / Math.max(1, results.length)
    );

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center space-y-5 shadow-sm"
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-moss/15 text-moss flex items-center justify-center">
          <Sparkles className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-2xl font-bold">Sprint Complete!</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            FSRS intervals updated for {results.length} characters.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-3 rounded-2xl bg-[var(--bg-subtle)]">
            <div className="text-xl font-bold">{accuracy}%</div>
            <div className="text-[11px] text-[var(--text-secondary)]">Accuracy</div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-subtle)]">
            <div className="text-xl font-bold">
              {correctCount}/{results.length}
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">Recalled</div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-subtle)]">
            <div className="text-xl font-bold">{(avgMs / 1000).toFixed(1)}s</div>
            <div className="text-[11px] text-[var(--text-secondary)]">Avg Speed</div>
          </div>
        </div>

        {nextHref ? (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={startSession}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-semibold text-sm hover:border-vermilion/60 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Repeat
            </button>
            <Link
              href={nextHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-vermilion text-white font-semibold text-sm hover:opacity-95 transition-opacity shadow-sm"
            >
              {nextLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={startSession}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-vermilion text-white font-semibold text-sm hover:opacity-95 transition-opacity"
          >
            <RotateCcw className="w-4 h-4" />
            Start Next Sprint
          </button>
        )}
      </motion.div>
    );
  }

  if (!currentKana) return null;

  const pct = Math.round((index / queue.length) * 100);

  return (
    <div className="rounded-2xl sm:rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-8 shadow-sm space-y-3 sm:space-y-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-vermilion">
            {title}
          </span>
          <h3 className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
            Card {index + 1} of {queue.length} ·{' '}
            {mode === 'type' ? 'Type-to-Recall' : 'Audio-to-Kana'}
          </h3>
        </div>
        <div className="w-24 sm:w-32 h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full bg-vermilion transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Card Stage */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentKana.id + mode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.18 }}
          onClick={() => {
            if (mode === 'type') inputRef.current?.focus({ preventScroll: true });
          }}
          className="flex flex-col items-center py-1 sm:py-4 space-y-3 sm:space-y-5"
        >
          {mode === 'type' ? (
            <>
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl sm:rounded-3xl bg-[var(--bg-subtle)] flex items-center justify-center font-kana text-5xl sm:text-7xl font-bold select-none shadow-inner">
                {currentKana.kana}
              </div>

              <form onSubmit={handleTypeSubmit} className="w-full max-w-xs space-y-2 sm:space-y-3">
                <input
                  ref={inputRef}
                  type="text"
                  autoFocus
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type romaji (e.g. ka)..."
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  className="w-full px-4 py-2.5 sm:py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-center text-base sm:text-lg font-semibold focus:outline-none focus:border-vermilion"
                />
                <button
                  type="submit"
                  onMouseDown={(e) => e.preventDefault()}
                  className="w-full py-2.5 rounded-xl bg-vermilion text-white font-semibold text-sm hover:opacity-95 transition-opacity"
                >
                  Check Recall
                </button>
              </form>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => audioEngine.speak(currentKana.kana)}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-vermilion/10 border-2 border-vermilion text-vermilion flex flex-col items-center justify-center gap-1 hover:scale-105 transition-transform"
              >
                <Volume2 className="w-7 h-7 sm:w-8 sm:h-8" />
                <span className="text-xs font-bold uppercase">Listen</span>
              </button>

              {(!hasJaVoice || showAudioHint) ? (
                <div className="px-3 py-1.5 rounded-xl bg-amber-wash/15 text-amber-800 dark:text-amber-200 text-xs font-semibold text-center">
                  {!hasJaVoice && !showAudioHint
                    ? `No Japanese OS voice detected — Romaji: "${currentKana.romaji[0]}"`
                    : `Romaji Hint: "${currentKana.romaji[0]}"`}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAudioHint(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-vermilion transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Show Romaji Hint
                </button>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 w-full max-w-sm">
                {audioOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => void submitAnswer(opt.id === currentKana.id)}
                    className="h-16 sm:h-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-kana text-3xl sm:text-4xl font-bold hover:border-vermilion transition-colors"
                  >
                    {opt.kana}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Feedback Banner */}
          {feedback !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
                feedback === 'correct'
                  ? 'bg-moss/15 text-moss dark:text-emerald-300'
                  : 'bg-vermilion/15 text-vermilion'
              }`}
            >
              {feedback === 'correct' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Correct! {currentKana.kana} = {currentKana.romaji[0]}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>
                    {currentKana.kana} is &ldquo;{currentKana.romaji[0]}&rdquo; (
                    {currentKana.mnemonic.keyword})
                  </span>
                </>
              )}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
