'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Brain,
  Clock,
  Flame,
  Hash,
  Infinity as InfinityIcon,
  Keyboard,
  RefreshCw,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { KANA_BY_ID } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import { ShareStatsModal } from '@/components/share/ShareStatsModal';
import type { ShareCardPayload } from '@/lib/share-card';
import {
  generateKanaTokens,
  generateWordTokens,
  type TypingPoolCategory,
  type TypingScriptFilter,
  type TypingSourceMode,
  type TypingToken,
} from '@/lib/kana-typing';

type TestMode = 'time' | 'count' | 'zen';
type HintMode = 'on-error' | 'always' | 'off';

const TIME_OPTIONS = [15, 30, 60] as const;
const COUNT_OPTIONS = [15, 30, 50] as const;

interface TokenOutcome {
  hadError: boolean;
  romajiTyped: string;
}

interface RunStats {
  kpm: number;
  wpm: number;
  accuracy: number;
  correctTokens: number;
  mistakeKeystrokes: number;
  totalKeystrokes: number;
  bestCombo: number;
  elapsedSec: number;
  isNewPb: boolean;
  troubleKanaIds: { kanaId: string; mistakes: number }[];
}

export function KanaTypeStudio() {
  const { prefs, progressMap, recordReview, updatePrefs } = useProgress();

  // Monkeytype config state
  const [testMode, setTestMode] = useState<TestMode>('time');
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [countLimit, setCountLimit] = useState<number>(30);
  const [script, setScript] = useState<TypingScriptFilter>('hiragana');
  const [sourceMode, setSourceMode] = useState<TypingSourceMode>('kana');
  const [poolCategory, setPoolCategory] = useState<TypingPoolCategory>('gojuon');
  const [hintMode, setHintMode] = useState<HintMode>('on-error');
  const [speakOnComplete, setSpeakOnComplete] = useState<boolean>(true);
  const [syncFsrs, setSyncFsrs] = useState<boolean>(true);
  const [customKanaIds, setCustomKanaIds] = useState<string[] | undefined>(undefined);

  // Run state
  const [tokens, setTokens] = useState<TypingToken[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [buffer, setBuffer] = useState('');
  const [outcomes, setOutcomes] = useState<Record<number, TokenOutcome>>({});
  const [currentHasError, setCurrentHasError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [finished, setFinished] = useState(false);
  const [runStats, setRunStats] = useState<RunStats | null>(null);

  // Keystroke telemetry
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctKeys, setCorrectKeys] = useState(0);
  const [mistakeKeys, setMistakeKeys] = useState(0);
  const [mistakeMap, setMistakeMap] = useState<Record<string, number>>({});
  const [focused, setFocused] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeTokenRef = useRef<HTMLSpanElement | null>(null);
  const tokenStartTimeRef = useRef<number>(Date.now());
  const fsrsSyncedRef = useRef<boolean>(false);

  const buildInitialTokens = useCallback(
    (overrideCustomIds?: string[]) => {
      const targetCustom = overrideCustomIds ?? customKanaIds;
      if (sourceMode === 'words' && !targetCustom) {
        const wordTarget = testMode === 'count' ? countLimit : 35;
        return generateWordTokens(wordTarget, script, 0);
      }
      const kanaTarget = testMode === 'count' ? countLimit : 60;
      return generateKanaTokens(
        kanaTarget,
        script,
        poolCategory,
        progressMap,
        0,
        targetCustom
      );
    },
    [sourceMode, testMode, countLimit, script, poolCategory, progressMap, customKanaIds]
  );

  const resetRun = useCallback(
    (opts?: { keepSameTokens?: boolean; customIds?: string[] }) => {
      if (opts?.customIds !== undefined) {
        setCustomKanaIds(opts.customIds.length > 0 ? opts.customIds : undefined);
      }
      if (!opts?.keepSameTokens) {
        setTokens(buildInitialTokens(opts?.customIds));
      }
      setActiveIndex(0);
      setBuffer('');
      setOutcomes({});
      setCurrentHasError(false);
      setStartedAt(null);
      setNowMs(Date.now());
      setFinished(false);
      setRunStats(null);
      setCombo(0);
      setBestCombo(0);
      setCorrectKeys(0);
      setMistakeKeys(0);
      setMistakeMap({});
      setShareOpen(false);
      fsrsSyncedRef.current = false;
      tokenStartTimeRef.current = Date.now();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    },
    [buildInitialTokens]
  );

  // Regenerate tokens whenever config changes
  useEffect(() => {
    resetRun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testMode, timeLimit, countLimit, script, sourceMode, poolCategory]);

  // Append more tokens in time / zen mode as user approaches end
  useEffect(() => {
    if (finished || testMode === 'count') return;
    if (tokens.length > 0 && tokens.length - activeIndex < 22) {
      if (sourceMode === 'words' && !customKanaIds) {
        const lastWordIdx = tokens[tokens.length - 1]?.wordIndex ?? 0;
        const more = generateWordTokens(20, script, lastWordIdx + 1);
        setTokens((prev) => [...prev, ...more]);
      } else {
        const more = generateKanaTokens(
          40,
          script,
          poolCategory,
          progressMap,
          tokens.length,
          customKanaIds
        );
        setTokens((prev) => [...prev, ...more]);
      }
    }
  }, [
    activeIndex,
    tokens,
    finished,
    testMode,
    sourceMode,
    script,
    poolCategory,
    progressMap,
    customKanaIds,
  ]);

  // Keep active token scrolled into view inside the 3-line tape
  useEffect(() => {
    const el = activeTokenRef.current;
    const box = containerRef.current;
    if (!el || !box) return;
    const elTop = el.offsetTop;
    const targetScroll = Math.max(0, elTop - 56);
    box.scrollTo({ top: targetScroll, behavior: 'smooth' });
  }, [activeIndex, tokens]);

  const finishRun = useCallback(
    (finalCorrectTokens: number, finalCorrectKeys: number, finalMistakeKeys: number, finalBestCombo: number, finalMistakeMap: Record<string, number>) => {
      if (finished) return;
      const endMs = Date.now();
      const elapsedSec = startedAt ? Math.max(1, (endMs - startedAt) / 1000) : 1;
      const minutes = elapsedSec / 60;
      const kpm = Math.round(finalCorrectTokens / minutes);
      const wpm = Math.round(finalCorrectKeys / 5 / minutes);
      const totalKeys = finalCorrectKeys + finalMistakeKeys;
      const accuracy = totalKeys > 0 ? Math.round((finalCorrectKeys / totalKeys) * 100) : 100;

      const prevPb = prefs.highScoreTypingKpm ?? 0;
      const isNewPb = testMode !== 'zen' && finalCorrectTokens >= 5 && kpm > prevPb;
      if (isNewPb) {
        updatePrefs({ highScoreTypingKpm: kpm });
      }

      const troubleKanaIds = Object.entries(finalMistakeMap)
        .map(([kanaId, mistakes]) => ({ kanaId, mistakes }))
        .sort((a, b) => b.mistakes - a.mistakes);

      setFinished(true);
      setRunStats({
        kpm,
        wpm,
        accuracy,
        correctTokens: finalCorrectTokens,
        mistakeKeystrokes: finalMistakeKeys,
        totalKeystrokes: totalKeys,
        bestCombo: finalBestCombo,
        elapsedSec: Math.round(elapsedSec * 10) / 10,
        isNewPb,
        troubleKanaIds,
      });

      audioEngine.playSuccessChime();

      // Sync practiced kana to FSRS if enabled
      if (syncFsrs && !fsrsSyncedRef.current && finalCorrectTokens > 0) {
        fsrsSyncedRef.current = true;
        const practiced = new Map<string, boolean>();
        tokens.slice(0, finalCorrectTokens).forEach((t, idx) => {
          if (!t.kanaId) return;
          const prevErr = practiced.get(t.kanaId) ?? false;
          practiced.set(t.kanaId, prevErr || Boolean(outcomes[idx]?.hadError));
        });
        // Limit batch FSRS updates to unique kana seen in this run
        for (const [kanaId, hadErr] of practiced.entries()) {
          void recordReview(kanaId, hadErr ? Rating.Hard : Rating.Good, 1200);
        }
      }
    },
    [finished, startedAt, prefs.highScoreTypingKpm, testMode, updatePrefs, syncFsrs, tokens, outcomes, recordReview]
  );

  // High-frequency timer tick while running
  useEffect(() => {
    if (!startedAt || finished) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (testMode === 'time') {
        const elapsed = (now - startedAt) / 1000;
        if (elapsed >= timeLimit) {
          finishRun(activeIndex, correctKeys, mistakeKeys, bestCombo, mistakeMap);
        }
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [
    startedAt,
    finished,
    testMode,
    timeLimit,
    activeIndex,
    correctKeys,
    mistakeKeys,
    bestCombo,
    mistakeMap,
    finishRun,
  ]);

  // Global Tab shortcut to restart (Monkeytype signature)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        resetRun();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetRun]);

  const activeToken = tokens[activeIndex];

  const handleKeyInput = useCallback(
    (char: string) => {
      if (finished || !activeToken) return;
      const lower = char.toLowerCase();
      if (!/^[a-z-]$/.test(lower)) return;

      if (!startedAt) {
        const now = Date.now();
        setStartedAt(now);
        setNowMs(now);
        tokenStartTimeRef.current = now;
      }

      const candidate = buffer + lower;
      const isPrefix = activeToken.acceptedRomaji.some((r) => r.startsWith(candidate));

      if (!isPrefix) {
        // Typo!
        setCurrentHasError(true);
        setShakeKey((k) => k + 1);
        setCombo(0);
        setMistakeKeys((m) => m + 1);
        if (activeToken.kanaId) {
          const kid = activeToken.kanaId;
          setMistakeMap((prev) => ({ ...prev, [kid]: (prev[kid] ?? 0) + 1 }));
        }
        audioEngine.playMiss();
        return;
      }

      // Valid prefix keystroke
      const nextCorrectKeys = correctKeys + 1;
      setCorrectKeys(nextCorrectKeys);

      const exactMatch = activeToken.acceptedRomaji.includes(candidate);
      if (!exactMatch) {
        setBuffer(candidate);
        return;
      }

      // Completed this kana token!
      const nextCombo = combo + 1;
      const nextBestCombo = Math.max(bestCombo, nextCombo);
      setCombo(nextCombo);
      setBestCombo(nextBestCombo);
      audioEngine.playWoodblock(nextCombo);

      if (speakOnComplete) {
        if (sourceMode === 'words' && activeToken.isWordEnd && activeToken.wordJapanese) {
          audioEngine.speak(activeToken.wordJapanese);
        } else if (sourceMode === 'kana') {
          audioEngine.speak(activeToken.kana);
        }
      }

      const completedIdx = activeIndex;
      const nextIdx = activeIndex + 1;
      setOutcomes((prev) => ({
        ...prev,
        [completedIdx]: { hadError: currentHasError, romajiTyped: candidate },
      }));
      setBuffer('');
      setCurrentHasError(false);
      setActiveIndex(nextIdx);
      tokenStartTimeRef.current = Date.now();

      // Check completion in Count mode
      if (testMode === 'count' && nextIdx >= tokens.length) {
        finishRun(nextIdx, nextCorrectKeys, mistakeKeys, nextBestCombo, mistakeMap);
      }
    },
    [
      finished,
      activeToken,
      startedAt,
      buffer,
      correctKeys,
      combo,
      bestCombo,
      speakOnComplete,
      sourceMode,
      activeIndex,
      currentHasError,
      testMode,
      tokens.length,
      mistakeKeys,
      mistakeMap,
      finishRun,
    ]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (buffer.length > 0) {
        setBuffer((b) => b.slice(0, -1));
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      resetRun();
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      handleKeyInput(e.key);
    }
  };

  // Fallback for mobile virtual keyboards using onChange
  const handleMobileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val) {
      const lastChar = val[val.length - 1];
      handleKeyInput(lastChar);
    }
    e.target.value = '';
  };

  // Live metrics
  const elapsedSec = startedAt ? Math.max(0.5, (nowMs - startedAt) / 1000) : 0;
  const liveKpm = startedAt ? Math.round(activeIndex / (elapsedSec / 60)) : 0;
  const liveWpm = startedAt ? Math.round(correctKeys / 5 / (elapsedSec / 60)) : 0;
  const totalTypedKeys = correctKeys + mistakeKeys;
  const liveAccuracy =
    totalTypedKeys > 0 ? Math.round((correctKeys / totalTypedKeys) * 100) : 100;
  const remainingTime = Math.max(0, Math.ceil(timeLimit - elapsedSec));

  // Group tokens by wordIndex for clean word spacing in Words mode
  const groupedWords = useMemo(() => {
    const groups: { wordIndex: number; tokens: { token: TypingToken; flatIndex: number }[] }[] = [];
    tokens.forEach((token, flatIndex) => {
      const last = groups[groups.length - 1];
      if (!last || last.wordIndex !== token.wordIndex) {
        groups.push({ wordIndex: token.wordIndex, tokens: [{ token, flatIndex }] });
      } else {
        last.tokens.push({ token, flatIndex });
      }
    });
    return groups;
  }, [tokens]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Keyboard className="w-6 h-6 text-vermilion" />
            KanaType Sprint
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Monkeytype-style flow state typing. Type Romaji directly—press{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-xs font-mono">
              Tab
            </kbd>{' '}
            anytime to restart.
          </p>
        </div>

        {(prefs.highScoreTypingKpm ?? 0) > 0 && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs font-semibold self-start">
            <Award className="w-4 h-4 text-amber-wash" />
            Personal Best: <span className="text-vermilion font-bold">{prefs.highScoreTypingKpm} KPM</span>
          </div>
        )}
      </div>

      {/* Monkeytype Config Bar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Test Mode */}
          <div className="inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-xl gap-0.5">
            {(
              [
                { id: 'time', label: 'Time', icon: Clock },
                { id: 'count', label: 'Count', icon: Hash },
                { id: 'zen', label: 'Zen', icon: InfinityIcon },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setCustomKanaIds(undefined);
                  setTestMode(id);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                  testMode === id
                    ? 'bg-[var(--bg-card)] text-vermilion font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Sub-options for Time or Count */}
          {testMode === 'time' && (
            <div className="inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-xl gap-0.5">
              {TIME_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setTimeLimit(sec)}
                  className={`px-2 py-1 rounded-lg transition-colors ${
                    timeLimit === sec
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          )}

          {testMode === 'count' && (
            <div className="inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-xl gap-0.5">
              {COUNT_OPTIONS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setCountLimit(cnt)}
                  className={`px-2 py-1 rounded-lg transition-colors ${
                    countLimit === cnt
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          )}

          {/* Script */}
          <div className="inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-xl gap-0.5">
            {(['hiragana', 'katakana', 'both'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setCustomKanaIds(undefined);
                  setScript(s);
                }}
                className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
                  script === s
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Source: Kana vs Words */}
          <div className="inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-xl gap-0.5">
            {(['kana', 'words'] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  setCustomKanaIds(undefined);
                  setSourceMode(src);
                }}
                className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
                  sourceMode === src
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {src}
              </button>
            ))}
          </div>

          {/* Pool Category (in Kana mode) */}
          {sourceMode === 'kana' && (
            <div className="inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-xl gap-0.5">
              {(
                [
                  { id: 'gojuon', label: 'Gojūon' },
                  { id: 'dakuten', label: 'Dakuten' },
                  { id: 'yoon', label: 'Yōon' },
                  { id: 'all', label: 'All' },
                  { id: 'weakest', label: 'Weakest' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCustomKanaIds(undefined);
                    setPoolCategory(cat.id);
                  }}
                  className={`px-2 py-1 rounded-lg transition-colors ${
                    poolCategory === cat.id && !customKanaIds
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Hints & Audio & FSRS toggles */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-xl gap-0.5">
            <span className="px-1.5 text-[11px] text-[var(--text-secondary)]">Hints:</span>
            {(
              [
                { id: 'on-error', label: 'On Error' },
                { id: 'always', label: 'Always' },
                { id: 'off', label: 'Off' },
              ] as const
            ).map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setHintMode(h.id)}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  hintMode === h.id
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSpeakOnComplete((s) => !s)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-colors ${
              speakOnComplete
                ? 'bg-indigo-ink/10 border-indigo-ink/30 text-indigo-ink dark:text-blue-300'
                : 'bg-[var(--bg-subtle)] border-transparent text-[var(--text-secondary)]'
            }`}
            title="Speak kana/word aloud on completion"
          >
            {speakOnComplete ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Voice
          </button>

          <button
            type="button"
            onClick={() => setSyncFsrs((s) => !s)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-colors ${
              syncFsrs
                ? 'bg-moss/15 border-moss/30 text-moss'
                : 'bg-[var(--bg-subtle)] border-transparent text-[var(--text-secondary)]'
            }`}
            title="Record practiced kana into FSRS spaced repetition"
          >
            <Brain className="w-3.5 h-3.5" />
            FSRS
          </button>
        </div>
      </div>

      {/* Custom Trouble Kana Banner */}
      {customKanaIds && customKanaIds.length > 0 && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-vermilion/10 border border-vermilion/30 text-xs">
          <span className="font-semibold text-vermilion flex items-center gap-1.5">
            <Target className="w-4 h-4" />
            Drilling {customKanaIds.length} trouble kana from your last run
          </span>
          <button
            type="button"
            onClick={() => resetRun({ customIds: [] })}
            className="underline font-semibold text-[var(--text-primary)] hover:text-vermilion"
          >
            Exit Drill
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div
            key="typing-arena"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            {/* Live HUD */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-2">
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] block">
                    {testMode === 'time' ? 'Time Left' : testMode === 'count' ? 'Progress' : 'Typed'}
                  </span>
                  <span className="text-3xl font-extrabold tabular-nums text-vermilion">
                    {testMode === 'time'
                      ? `${remainingTime}s`
                      : testMode === 'count'
                        ? `${activeIndex}/${tokens.length}`
                        : `${activeIndex}`}
                  </span>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] block">
                    KPM
                  </span>
                  <span className="text-2xl font-bold tabular-nums">{liveKpm}</span>
                </div>

                <div className="hidden sm:block">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] block">
                    Romaji WPM
                  </span>
                  <span className="text-2xl font-bold tabular-nums">{liveWpm}</span>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] block">
                    Accuracy
                  </span>
                  <span className="text-2xl font-bold tabular-nums">{liveAccuracy}%</span>
                </div>

                {combo >= 3 && (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-wash/15 text-amber-wash text-xs font-bold"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    {combo}x
                  </motion.div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {testMode === 'zen' && activeIndex > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      finishRun(activeIndex, correctKeys, mistakeKeys, bestCombo, mistakeMap)
                    }
                    className="px-3.5 py-2 rounded-xl bg-vermilion text-white text-xs font-semibold hover:opacity-95 transition-opacity"
                  >
                    Finish Zen Run
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => resetRun()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold hover:border-vermilion/60 transition-colors"
                  title="Restart test (Tab)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restart
                </button>
              </div>
            </div>

            {/* Active Word Meaning Banner (Words mode) */}
            {sourceMode === 'words' && activeToken?.wordMeaning && (
              <div className="flex items-center justify-center">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)]">
                  Meaning: <strong className="text-[var(--text-primary)]">{activeToken.wordMeaning}</strong>
                </span>
              </div>
            )}

            {/* Main Monkeytype Typing Surface */}
            <div
              onClick={() => inputRef.current?.focus()}
              className={`relative rounded-3xl border bg-[var(--bg-card)] p-6 sm:p-10 shadow-sm cursor-text transition-colors ${
                focused ? 'border-[var(--border-subtle)]' : 'border-vermilion/40'
              }`}
            >
              {/* Invisible input for desktop & mobile keyboard capture */}
              <input
                ref={inputRef}
                type="text"
                autoFocus
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="Type romaji for the highlighted kana"
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={handleInputKeyDown}
                onChange={handleMobileInputChange}
                className="opacity-0 absolute inset-0 w-full h-full cursor-text"
              />

              {/* Blur Overlay */}
              {!focused && (
                <div className="absolute inset-0 z-20 rounded-3xl bg-[var(--bg-canvas)]/70 backdrop-blur-[3px] flex items-center justify-center pointer-events-none">
                  <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-lg text-sm font-semibold flex items-center gap-2">
                    <Keyboard className="w-4 h-4 text-vermilion" />
                    Click or press any key to focus
                  </div>
                </div>
              )}

              {/* Scrolling 3-Line Token Tape */}
              <div
                ref={containerRef}
                className="relative z-10 max-h-[210px] sm:max-h-[235px] overflow-hidden select-none pointer-events-none"
              >
                <div
                  className={`flex flex-wrap items-baseline ${
                    sourceMode === 'words' && !customKanaIds
                      ? 'gap-x-6 gap-y-5'
                      : 'gap-x-3.5 gap-y-5'
                  }`}
                >
                  {groupedWords.map((group) => {
                    const isCurrentWord = group.tokens.some((t) => t.flatIndex === activeIndex);
                    return (
                      <div
                        key={group.wordIndex}
                        className={`inline-flex items-baseline flex-wrap ${
                          sourceMode === 'words' && !customKanaIds
                            ? `gap-x-0.5 px-1.5 py-0.5 rounded-xl transition-colors ${
                                isCurrentWord ? 'bg-[var(--bg-subtle)]/70' : ''
                              }`
                            : ''
                        }`}
                      >
                        {group.tokens.map(({ token, flatIndex }) => {
                          const isDone = flatIndex < activeIndex;
                          const isActive = flatIndex === activeIndex;
                          const outcome = outcomes[flatIndex];
                          const showHint =
                            hintMode === 'always' ||
                            (hintMode === 'on-error' && isActive && currentHasError);

                          return (
                            <span
                              key={token.uid}
                              ref={isActive ? activeTokenRef : undefined}
                              className="relative inline-flex flex-col items-center px-1 py-0.5"
                            >
                              {/* Smooth Caret */}
                              {isActive && (
                                <motion.span
                                  layoutId="kana-typing-caret"
                                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                                  className={`absolute -left-0.5 top-1 bottom-2 w-[2.5px] rounded-full ${
                                    currentHasError ? 'bg-vermilion' : 'bg-vermilion animate-pulse'
                                  }`}
                                />
                              )}

                              {/* Kana Glyph */}
                              <motion.span
                                key={isActive ? `shake-${shakeKey}` : token.uid}
                                animate={
                                  isActive && shakeKey > 0
                                    ? { x: [0, -4, 4, -3, 3, 0] }
                                    : { x: 0 }
                                }
                                transition={{ duration: 0.22 }}
                                className={`font-kana text-3xl sm:text-4xl leading-snug transition-colors ${
                                  isDone
                                    ? outcome?.hadError
                                      ? 'text-amber-wash'
                                      : 'text-[var(--text-primary)]'
                                    : isActive
                                      ? currentHasError
                                        ? 'text-vermilion font-semibold'
                                        : 'text-[var(--text-primary)] font-semibold'
                                      : 'text-[var(--text-secondary)]/45'
                                }`}
                              >
                                {token.kana}
                              </motion.span>

                              {/* Live Romaji Buffer / Hint */}
                              <span className="h-4 text-[11px] font-mono leading-none mt-0.5 flex items-center justify-center">
                                {isActive && buffer ? (
                                  <span className="px-1.5 py-0.5 rounded bg-vermilion/15 text-vermilion font-bold">
                                    {buffer}
                                  </span>
                                ) : showHint ? (
                                  <span
                                    className={
                                      isActive
                                        ? 'text-vermilion font-semibold'
                                        : 'text-[var(--text-secondary)]/60'
                                    }
                                  >
                                    {token.displayHint}
                                  </span>
                                ) : null}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-[var(--text-secondary)]">
              Type the Romaji for the highlighted kana.{' '}
              <span className="hidden sm:inline">
                Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono">Tab</kbd> to
                restart or{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono">Backspace</kbd>{' '}
                to clear partial input.
              </span>
            </p>
          </motion.div>
        ) : (
          /* Monkeytype Results Screen */
          <motion.div
            key="typing-results"
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-10 shadow-sm space-y-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  <Sparkles className="w-4 h-4 text-vermilion" />
                  Run Complete • {testMode === 'time' ? `${timeLimit}s` : testMode === 'count' ? `${countLimit} ${sourceMode}` : 'Zen'}
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight">Typing Breakdown</h2>
              </div>

              {runStats?.isNewPb && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-wash/15 text-amber-wash text-xs font-bold">
                  <Award className="w-4 h-4" />
                  New Personal Best!
                </div>
              )}
            </div>

            {/* Primary Stats Grid */}
            {runStats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-[var(--bg-subtle)] p-4">
                  <span className="text-xs text-[var(--text-secondary)] block">Speed (KPM)</span>
                  <span className="text-4xl font-extrabold text-vermilion tabular-nums">
                    {runStats.kpm}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)] block mt-0.5">
                    {runStats.wpm} Romaji WPM
                  </span>
                </div>

                <div className="rounded-2xl bg-[var(--bg-subtle)] p-4">
                  <span className="text-xs text-[var(--text-secondary)] block">Accuracy</span>
                  <span className="text-4xl font-extrabold tabular-nums">
                    {runStats.accuracy}%
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)] block mt-0.5">
                    {runStats.mistakeKeystrokes} mistake{runStats.mistakeKeystrokes === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="rounded-2xl bg-[var(--bg-subtle)] p-4">
                  <span className="text-xs text-[var(--text-secondary)] block">Kana Cleared</span>
                  <span className="text-4xl font-extrabold tabular-nums">
                    {runStats.correctTokens}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)] block mt-0.5">
                    in {runStats.elapsedSec}s
                  </span>
                </div>

                <div className="rounded-2xl bg-[var(--bg-subtle)] p-4">
                  <span className="text-xs text-[var(--text-secondary)] block">Best Combo</span>
                  <span className="text-4xl font-extrabold text-indigo-ink dark:text-blue-300 tabular-nums">
                    {runStats.bestCombo}x
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)] block mt-0.5">
                    {syncFsrs ? 'Synced to FSRS' : 'FSRS sync off'}
                  </span>
                </div>
              </div>
            )}

            {/* Trouble Kana Breakdown */}
            {runStats && runStats.troubleKanaIds.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold tracking-tight">
                  Trouble Kana (click to hear)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {runStats.troubleKanaIds.map(({ kanaId, mistakes }) => {
                    const k = KANA_BY_ID[kanaId];
                    if (!k) return null;
                    return (
                      <button
                        key={kanaId}
                        type="button"
                        onClick={() => audioEngine.speak(k.kana)}
                        className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/60 transition-colors"
                      >
                        <span className="font-kana text-2xl font-bold">{k.kana}</span>
                        <div className="text-left leading-tight">
                          <span className="text-xs font-bold block">{k.romaji[0]}</span>
                          <span className="text-[10px] text-vermilion font-semibold">
                            {mistakes} miss{mistakes > 1 ? 'es' : ''}
                          </span>
                        </div>
                        <Volume2 className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Result Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => resetRun()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-vermilion text-white font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
              >
                <RefreshCw className="w-4 h-4" />
                Next Test (Tab)
              </button>

              {runStats && runStats.troubleKanaIds.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    resetRun({
                      customIds: runStats.troubleKanaIds.map((t) => t.kanaId),
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-vermilion/50 bg-vermilion/10 text-vermilion font-semibold text-sm hover:bg-vermilion/15 transition-colors"
                >
                  <Target className="w-4 h-4" />
                  Drill Trouble Kana ({runStats.troubleKanaIds.length})
                </button>
              )}

              <button
                type="button"
                onClick={() => resetRun({ keepSameTokens: true })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-semibold text-sm hover:border-vermilion/60 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Repeat Same Set
              </button>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-indigo-ink/30 bg-indigo-ink/10 text-indigo-ink dark:text-blue-300 dark:border-blue-400/30 dark:bg-blue-400/10 font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <Share2 className="w-4 h-4" />
                Share Stats
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ShareStatsModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={
          runStats
            ? ({
                game: 'kana-type',
                title: 'Kana Typing Run',
                subtitle: `${
                  script === 'both'
                    ? 'Hiragana + Katakana'
                    : script === 'hiragana'
                      ? 'Hiragana'
                      : 'Katakana'
                } • ${
                  testMode === 'time'
                    ? `${timeLimit}s Sprint`
                    : testMode === 'count'
                      ? `${countLimit} ${sourceMode === 'words' ? 'Words' : 'Kana'}`
                      : 'Zen Mode'
                }`,
                dateLabel: new Date().toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }),
                heroLabel: 'Speed (KPM)',
                heroValue: `${runStats.kpm}`,
                heroSubtext: `${runStats.wpm} Romaji WPM`,
                isNewPb: runStats.isNewPb,
                stats: [
                  {
                    label: 'Accuracy',
                    value: `${runStats.accuracy}%`,
                    accent: runStats.accuracy >= 95 ? 'moss' : undefined,
                  },
                  {
                    label: 'Kana Cleared',
                    value: `${runStats.correctTokens}`,
                  },
                  {
                    label: 'Best Combo',
                    value: `${runStats.bestCombo}x`,
                    accent: 'indigo',
                  },
                  {
                    label: 'Elapsed',
                    value: `${runStats.elapsedSec}s`,
                  },
                ],
                highlightBadge:
                  runStats.mistakeKeystrokes === 0
                    ? '★ Zero Mistakes — Clean Run'
                    : runStats.troubleKanaIds.length > 0
                      ? 'TROUBLE KANA TO DRILL'
                      : undefined,
                kanaSamples:
                  runStats.troubleKanaIds.length > 0
                    ? runStats.troubleKanaIds
                        .map((t) => KANA_BY_ID[t.kanaId]?.kana)
                        .filter((v): v is string => Boolean(v))
                    : undefined,
              } satisfies ShareCardPayload)
            : null
        }
      />
    </div>
  );
}
