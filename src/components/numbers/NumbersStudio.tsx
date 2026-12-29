'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Dices,
  GraduationCap,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CORE_NUMBERS,
  NUMBER_RULES,
  convertToJapaneseNumber,
} from '@/lib/japanese-numbers';
import { audioEngine } from '@/lib/audio';
import { updateQueryParams } from '@/lib/navigation';
import { PitchAccentBadge } from '@/components/ui/PitchAccentBadge';

type NumbersTab = 'builder' | 'rules' | 'quiz';

const QUICK_PRESETS = [
  14, 25, 79, 100, 300, 600, 800, 1999, 3000, 8000, 10000, 24650,
];

interface QuizQuestion {
  targetNum: number;
  promptMode: 'num-to-kana' | 'kana-to-num';
  options: number[];
}

function generateQuizQuestion(difficulty: 'basic' | 'intermediate' | 'full'): QuizQuestion {
  const max =
    difficulty === 'basic' ? 99 : difficulty === 'intermediate' ? 9999 : 99999;
  const min = difficulty === 'basic' ? 1 : 10;

  const pickRandom = () => Math.floor(Math.random() * (max - min + 1)) + min;
  const targetNum = pickRandom();

  const optionSet = new Set<number>([targetNum]);
  while (optionSet.size < 4) {
    // Generate plausible distractors near target or with same digits
    const offset = Math.floor(Math.random() * 20) - 10;
    const candidate =
      Math.random() < 0.5 && targetNum + offset >= 1
        ? targetNum + offset
        : pickRandom();
    if (candidate >= 0 && candidate <= 99_999_999) {
      optionSet.add(candidate);
    }
  }

  const options = Array.from(optionSet).sort(() => Math.random() - 0.5);
  const promptMode = Math.random() < 0.5 ? 'num-to-kana' : 'kana-to-num';

  return { targetNum, promptMode, options };
}

export function NumbersStudio() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const tab: NumbersTab =
    tabParam === 'rules' || tabParam === 'quiz' ? tabParam : 'builder';

  const setTab = (next: NumbersTab) => {
    updateQueryParams({ tab: next === 'builder' ? null : next }, 'push');
  };

  const [inputValue, setInputValue] = useState<string>('2465');
  const [showKanji, setShowKanji] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);

  // Quiz state
  const [difficulty, setDifficulty] = useState<'basic' | 'intermediate' | 'full'>('intermediate');
  const [quiz, setQuiz] = useState<QuizQuestion>(() => generateQuizQuestion('intermediate'));
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const parsedNum = useMemo(() => {
    const cleaned = inputValue.replace(/[^0-9]/g, '');
    if (!cleaned) return 0;
    return Math.min(99_999_999, parseInt(cleaned, 10) || 0);
  }, [inputValue]);

  const converted = useMemo(() => convertToJapaneseNumber(parsedNum), [parsedNum]);

  const handleRandomNumber = () => {
    const buckets = [
      Math.floor(Math.random() * 99) + 1,
      Math.floor(Math.random() * 900) + 100,
      Math.floor(Math.random() * 9000) + 1000,
      Math.floor(Math.random() * 90000) + 10000,
    ];
    const picked = buckets[Math.floor(Math.random() * buckets.length)];
    setInputValue(String(picked));
  };

  const handleSelectQuizAnswer = (num: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(num);
    const isCorrect = num === quiz.targetNum;
    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
    if (isCorrect) {
      setStreak((s) => s + 1);
      audioEngine.playWoodblock(streak);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = (nextDiff?: 'basic' | 'intermediate' | 'full') => {
    const d = nextDiff ?? difficulty;
    setQuiz(generateQuizQuestion(d));
    setSelectedAnswer(null);
  };

  const quizTarget = useMemo(() => convertToJapaneseNumber(quiz.targetNum), [quiz.targetNum]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Japanese Numbers &amp; Hiragana
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Learn 0–10,000+, explore how numbers combine in Hiragana &amp; Kanji, and master irregular sound changes.
          </p>
        </div>

        {/* Top-Level Mode Switcher */}
        <div className="inline-flex flex-wrap max-w-full p-1 rounded-2xl bg-[var(--bg-subtle)] self-start">
          {(
            [
              { id: 'builder', label: 'Reference & Builder', icon: Calculator },
              { id: 'rules', label: 'How to Combine', icon: Layers },
              { id: 'quiz', label: 'Number Quiz', icon: GraduationCap },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`relative px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="numbers-studio-tab"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-[var(--bg-card)] shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'builder' && (
        <div className="space-y-8">
          {/* Interactive Number Combiner */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-7 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-vermilion/10 text-vermilion text-xs font-bold mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Interactive Combiner
                </div>
                <h2 className="text-lg font-bold">
                  Type any number (0 – 99,999,999) to see how it is built &amp; read
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowKanji((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    showKanji
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] border-transparent'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  Kanji {showKanji ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowRomaji((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    showRomaji
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] border-transparent'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  Romaji {showRomaji ? 'On' : 'Off'}
                </button>
              </div>
            </div>

            {/* Input Row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  inputMode="numeric"
                  value={inputValue}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 8);
                    setInputValue(digits);
                  }}
                  placeholder="Enter a number (e.g. 2465)"
                  aria-label="Number to convert to Japanese"
                  className="w-full px-4 py-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 text-2xl font-bold tracking-tight focus:outline-none focus:ring-2 focus:ring-vermilion/40"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[var(--text-secondary)]">
                  {parsedNum.toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={handleRandomNumber}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[var(--bg-subtle)] hover:bg-vermilion/10 hover:text-vermilion font-semibold text-sm transition-colors"
              >
                <Dices className="w-4 h-4" />
                Random
              </button>

              <button
                type="button"
                onClick={() => audioEngine.speak(converted.hiragana)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-vermilion text-white font-semibold text-sm shadow-sm hover:opacity-95 transition-opacity"
              >
                <Volume2 className="w-4 h-4" />
                Listen
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">
                Try:
              </span>
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setInputValue(String(preset))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    parsedNum === preset
                      ? 'bg-vermilion text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {preset.toLocaleString()}
                </button>
              ))}
            </div>

            {/* Output Display */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Hiragana Reading
                  </div>
                  <div className="font-kana text-2xl sm:text-4xl font-bold tracking-wide text-vermilion break-all">
                    {converted.hiragana}
                  </div>
                </div>

                {showKanji && (
                  <div className="space-y-1 sm:text-right">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Kanji
                    </div>
                    <div className="font-kana text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                      {converted.kanji}
                    </div>
                  </div>
                )}
              </div>

              {showRomaji && (
                <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-[var(--text-secondary)]">
                    Romaji: <strong className="text-[var(--text-primary)]">{converted.romaji}</strong>
                  </span>
                  <span className="text-xs text-[var(--text-secondary)] font-kana">
                    Chunks: {converted.hiraganaSpaced}
                  </span>
                </div>
              )}
            </div>

            {/* Step-by-Step Breakdown */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                How it combines ({converted.parts.length}{' '}
                {converted.parts.length === 1 ? 'part' : 'parts'})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {converted.parts.map((part, idx) => (
                  <div
                    key={`${part.placeLabel}-${idx}`}
                    className={`rounded-2xl border p-3.5 space-y-1.5 ${
                      part.isIrregular
                        ? 'border-amber-wash/40 bg-amber-wash/5'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        {part.placeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => audioEngine.speak(part.hiragana)}
                        className="p-1 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-vermilion transition-colors"
                        aria-label={`Pronounce ${part.hiragana}`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="font-kana text-xl font-bold text-[var(--text-primary)]">
                        {part.hiragana}
                      </span>
                      {showKanji && (
                        <span className="font-kana text-sm text-[var(--text-secondary)]">
                          ({part.kanji})
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-[var(--text-secondary)]">
                      {part.formula}
                    </div>

                    {part.isIrregular && part.irregularNote && (
                      <div className="flex items-start gap-1.5 text-[11px] font-semibold text-amber-wash pt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{part.irregularNote}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Core Numbers Reference Grid */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">Core Numbers (0–10 &amp; Place Values)</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Click any card to hear its pronunciation. These building blocks form every Japanese number.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {CORE_NUMBERS.map((item) => (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => audioEngine.speak(item.hiragana)}
                  className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 hover:border-vermilion/40 hover:shadow-sm transition-all group flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between w-full gap-1.5">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                      {item.num.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {item.pitch && <PitchAccentBadge pitch={item.pitch} compact />}
                      <Volume2 className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-vermilion transition-colors" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-kana text-2xl font-bold text-vermilion">
                        {item.hiragana}
                      </span>
                      {showKanji && (
                        <span className="font-kana text-base font-semibold text-[var(--text-secondary)]">
                          {item.kanji}
                        </span>
                      )}
                    </div>
                    {showRomaji && (
                      <div className="text-xs font-medium text-[var(--text-secondary)] mt-0.5">
                        {item.romaji}
                        {item.altHiragana && (
                          <span className="ml-1.5 text-[11px] opacity-80">
                            (alt: <span className="font-kana">{item.altHiragana}</span> / {item.altRomaji})
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {item.note && (
                    <p className="text-[11px] leading-snug text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
                      {item.note}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'rules' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-indigo-ink/20 bg-indigo-ink/5 dark:bg-indigo-ink/15 p-4 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-indigo-ink dark:text-blue-300 shrink-0 mt-0.5" />
            <div className="text-sm space-y-1">
              <p className="font-semibold text-[var(--text-primary)]">
                Japanese numbers are remarkably logical once you know 0–10, 100 (ひゃく), 1,000 (せん), and 10,000 (まん).
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Tap any example below to hear it spoken aloud, or switch to the Reference &amp; Builder tab to test any number.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {NUMBER_RULES.map((rule) => (
              <section
                key={rule.id}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold">{rule.title}</h2>
                    <p className="text-xs font-kana text-vermilion font-semibold">
                      {rule.subtitle}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-secondary)]">
                    {rule.formula}
                  </span>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {rule.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {rule.examples.map((ex) => (
                    <button
                      key={ex.num}
                      type="button"
                      onClick={() => audioEngine.speak(ex.hiragana)}
                      className={`text-left rounded-2xl border p-3 transition-all hover:border-vermilion/40 flex items-center justify-between gap-2 ${
                        ex.highlight
                          ? 'border-amber-wash/40 bg-amber-wash/5'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--text-primary)]">
                            {ex.num}
                          </span>
                          <span className="font-kana text-xs text-[var(--text-secondary)]">
                            {ex.kanji}
                          </span>
                          {ex.note && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-wash/15 text-amber-wash">
                              {ex.note}
                            </span>
                          )}
                        </div>
                        <div className="font-kana text-base font-bold text-vermilion mt-0.5">
                          {ex.hiragana}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {ex.romaji}
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <section className="max-w-2xl mx-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-sm space-y-6">
          {/* Quiz Header & Difficulty */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'basic', label: '1–99' },
                  { id: 'intermediate', label: '10–9,999' },
                  { id: 'full', label: 'Up to 99,999' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDifficulty(d.id);
                    handleNextQuestion(d.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    difficulty === d.id
                      ? 'bg-vermilion text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)]">
                Score: {score.correct}/{score.total}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-vermilion/10 text-vermilion">
                Streak: {streak}
              </span>
              {score.total > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setScore({ correct: 0, total: 0 });
                    setStreak(0);
                    handleNextQuestion();
                  }}
                  className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                  title="Reset score"
                  aria-label="Reset quiz score"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Prompt */}
          <div className="rounded-2xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] p-6 text-center space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {quiz.promptMode === 'num-to-kana'
                ? 'Choose the correct Hiragana reading'
                : 'Which number matches this Hiragana?'}
            </div>

            {quiz.promptMode === 'num-to-kana' ? (
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                {quiz.targetNum.toLocaleString()}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="font-kana text-2xl sm:text-3xl font-bold text-vermilion">
                  {quizTarget.hiragana}
                </div>
                <button
                  type="button"
                  onClick={() => audioEngine.speak(quizTarget.hiragana)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs font-semibold hover:text-vermilion transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Hear pronunciation
                </button>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quiz.options.map((opt) => {
              const optConv = convertToJapaneseNumber(opt);
              const isSelected = selectedAnswer === opt;
              const isCorrect = opt === quiz.targetNum;
              const showResult = selectedAnswer !== null;

              let btnStyle =
                'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/40';
              if (showResult) {
                if (isCorrect) {
                  btnStyle = 'border-moss bg-moss/10 text-moss';
                } else if (isSelected) {
                  btnStyle = 'border-vermilion bg-vermilion/10 text-vermilion';
                } else {
                  btnStyle = 'border-[var(--border-subtle)] opacity-55';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleSelectQuizAnswer(opt)}
                  className={`rounded-2xl border p-4 text-left transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                >
                  <div>
                    {quiz.promptMode === 'num-to-kana' ? (
                      <>
                        <div className="font-kana text-lg font-bold">
                          {optConv.hiragana}
                        </div>
                        {showResult && (
                          <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                            {optConv.romaji} ({opt.toLocaleString()})
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="text-xl font-bold">{opt.toLocaleString()}</div>
                        {showResult && (
                          <div className="text-xs font-kana text-[var(--text-secondary)] mt-0.5">
                            {optConv.hiragana}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {showResult && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-moss shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Post-answer breakdown & next */}
          {selectedAnswer !== null && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-bold">
                  {quiz.targetNum.toLocaleString()} ={' '}
                  <span className="font-kana text-vermilion">{quizTarget.hiragana}</span>{' '}
                  <span className="font-kana text-[var(--text-secondary)]">
                    ({quizTarget.kanji})
                  </span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {quizTarget.romaji} — {quizTarget.parts.map((p) => p.hiragana).join(' + ')}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => audioEngine.speak(quizTarget.hiragana)}
                  className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:text-vermilion transition-colors"
                  aria-label="Listen to answer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNextQuestion()}
                  className="px-4 py-2.5 rounded-xl bg-vermilion text-white text-sm font-semibold hover:opacity-95 transition-opacity"
                >
                  Next Number
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
