'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { ALL_KANA, KANA_BY_ID } from '@/data';
import type { RoadmapStage } from '@/data/roadmap';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import type { KanaCharacter } from '@/types/kana';

interface GuidedStageModalProps {
  stage: RoadmapStage | null;
  hasNextStage: boolean;
  onClose: () => void;
  onGoNextStage: () => void;
}

type LessonPhase = 'study' | 'quiz' | 'complete';

export function GuidedStageModal({
  stage,
  hasNextStage,
  onClose,
  onGoNextStage,
}: GuidedStageModalProps) {
  const { prefs, recordReview, completeRoadmapStage } = useProgress();
  const [phase, setPhase] = useState<LessonPhase>('study');
  const [studyIndex, setStudyIndex] = useState(0);

  // Quiz state
  const [quizQueue, setQuizQueue] = useState<KanaCharacter[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [results, setResults] = useState<{ id: string; correct: boolean; ms: number }[]>([]);
  const startTimeRef = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  const stageKana = useMemo(() => {
    if (!stage) return [];
    return stage.kanaIds
      .map((id) => KANA_BY_ID[id])
      .filter((k): k is KanaCharacter => Boolean(k));
  }, [stage]);

  // Reset modal state when stage changes
  useEffect(() => {
    if (!stage) return;
    setPhase('study');
    setStudyIndex(0);
    setQuizQueue([]);
    setQuizIndex(0);
    setInput('');
    setFeedback('idle');
    setResults([]);
  }, [stage]);

  const currentStudyKana = stageKana[studyIndex];
  const currentQuizKana = quizQueue[quizIndex];
  const quizMode: 'type' | 'audio' = quizIndex % 3 === 2 ? 'audio' : 'type';

  // Auto-play audio on audio quiz cards or focus input on type cards
  useEffect(() => {
    if (phase !== 'quiz' || !currentQuizKana) return;
    startTimeRef.current = Date.now();
    if (quizMode === 'audio') {
      audioEngine.speak(currentQuizKana.kana);
    } else {
      setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 40);
    }
  }, [phase, quizIndex, quizMode, currentQuizKana]);

  const audioOptions = useMemo(() => {
    if (!currentQuizKana) return [];
    const pool = ALL_KANA.filter(
      (k) => k.script === currentQuizKana.script && k.id !== currentQuizKana.id
    );
    const distractors: KanaCharacter[] = [];
    for (const cid of currentQuizKana.confusableIds) {
      if (KANA_BY_ID[cid]) distractors.push(KANA_BY_ID[cid]);
    }
    const stageOthers = stageKana.filter((k) => k.id !== currentQuizKana.id);
    for (const k of stageOthers) {
      if (distractors.length >= 3) break;
      if (!distractors.some((d) => d.id === k.id)) distractors.push(k);
    }
    while (distractors.length < 3 && pool.length > 0) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (!distractors.some((d) => d.id === pick.id)) distractors.push(pick);
    }
    return [currentQuizKana, ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5);
  }, [currentQuizKana, stageKana]);

  if (!stage) return null;

  const startQuiz = () => {
    const shuffled = [...stageKana].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(10, shuffled.length));
    setQuizQueue(selected);
    setQuizIndex(0);
    setInput('');
    setFeedback('idle');
    setResults([]);
    setPhase('quiz');
    startTimeRef.current = Date.now();
  };

  const submitAnswer = async (isCorrect: boolean) => {
    if (!currentQuizKana || feedback !== 'idle') return;
    const elapsed = Date.now() - startTimeRef.current;

    if (isCorrect) {
      setFeedback('correct');
      audioEngine.playWoodblock(results.filter((r) => r.correct).length);
      audioEngine.speak(currentQuizKana.kana);
      const rating = elapsed < 2500 ? Rating.Easy : Rating.Good;
      await recordReview(currentQuizKana.id, rating, elapsed);
    } else {
      setFeedback('wrong');
      audioEngine.playMiss();
      await recordReview(currentQuizKana.id, Rating.Again, elapsed);
    }

    const nextResults = [...results, { id: currentQuizKana.id, correct: isCorrect, ms: elapsed }];
    setResults(nextResults);

    setTimeout(() => {
      if (quizIndex + 1 >= quizQueue.length) {
        const correctCount = nextResults.filter((r) => r.correct).length;
        const accuracy = Math.round((correctCount / Math.max(1, nextResults.length)) * 100);
        completeRoadmapStage(stage.id, accuracy);
        audioEngine.playSuccessChime();
        setPhase('complete');
      } else {
        setQuizIndex((i) => i + 1);
      }
      setInput('');
      setFeedback('idle');
    }, isCorrect ? 650 : 1200);
  };

  const handleTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuizKana || !input.trim()) return;
    const normalized = input.trim().toLowerCase();
    const accepted = prefs.strictRomaji ? [currentQuizKana.romaji[0]] : currentQuizKana.romaji;
    const isCorrect = accepted.includes(normalized);
    void submitAnswer(isCorrect);
  };

  const correctCount = results.filter((r) => r.correct).length;
  const accuracy =
    results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl p-5 sm:p-7 space-y-5"
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-vermilion">
              Stage {stage.order} · {stage.chapterTitle}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
              {stage.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{stage.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lesson"
            className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Phase Tabs */}
        {phase !== 'complete' && (
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPhase('study')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                  phase === 'study'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                1. Learn ({stageKana.length})
              </button>
              <button
                type="button"
                onClick={startQuiz}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                  phase === 'quiz'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                2. Quick Quiz
              </button>
            </div>

            {stage.companionLink && (
              <Link
                href={stage.companionLink.href}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-ink dark:text-blue-300 hover:underline"
              >
                {stage.companionLink.label}
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
        )}

        {/* PHASE 1: STUDY */}
        {phase === 'study' && currentStudyKana && (
          <div className="space-y-4">
            {/* Character selector pills */}
            <div className="flex flex-wrap gap-1.5">
              {stageKana.map((k, idx) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    setStudyIndex(idx);
                    audioEngine.speak(k.kana);
                  }}
                  className={`px-2.5 py-1 rounded-xl font-kana text-sm font-bold border transition-all ${
                    idx === studyIndex
                      ? 'bg-vermilion text-white border-vermilion shadow-xs'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-vermilion/50'
                  }`}
                >
                  {k.kana}
                </button>
              ))}
            </div>

            {/* Study Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStudyKana.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.16 }}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-center font-kana text-5xl font-bold shadow-xs">
                      {currentStudyKana.kana}
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
                        Pronunciation
                      </div>
                      <div className="text-2xl font-extrabold text-vermilion">
                        {currentStudyKana.romaji[0]}
                      </div>
                      <button
                        type="button"
                        onClick={() => audioEngine.speak(currentStudyKana.kana)}
                        className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold hover:bg-vermilion/10 hover:text-vermilion transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </button>
                    </div>
                  </div>

                  {/* Mnemonic Vector Illustration */}
                  {currentStudyKana.mnemonic.illustrationPaths.length > 0 && (
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                      <svg viewBox="0 0 100 100" className="w-12 h-12 shrink-0">
                        {currentStudyKana.mnemonic.illustrationPaths.map((d, i) => (
                          <path
                            key={i}
                            d={d}
                            fill="none"
                            stroke={currentStudyKana.mnemonic.accentColor ?? '#E04F33'}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}
                      </svg>
                      <div className="text-xs">
                        <div className="font-bold text-[var(--text-primary)]">
                          Mnemonic: {currentStudyKana.mnemonic.keyword}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {currentStudyKana.mnemonic.story}
                </p>

                {currentStudyKana.sampleWords[0] && (
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs">
                    <div>
                      <span className="text-[var(--text-secondary)] mr-2">Example:</span>
                      <span className="font-kana font-bold text-sm mr-2">
                        {currentStudyKana.sampleWords[0].word}
                      </span>
                      <span className="text-vermilion font-semibold">
                        ({currentStudyKana.sampleWords[0].romaji})
                      </span>
                    </div>
                    <span className="text-[var(--text-secondary)]">
                      {currentStudyKana.sampleWords[0].meaning}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Tip Banner */}
            <div className="rounded-xl bg-amber-wash/10 border border-amber-wash/25 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              <strong className="text-amber-wash">Guide Tip:</strong> {stage.tip}
            </div>

            {/* Study Footer Controls */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={studyIndex === 0}
                onClick={() => {
                  const prev = Math.max(0, studyIndex - 1);
                  setStudyIndex(prev);
                  if (stageKana[prev]) audioEngine.speak(stageKana[prev].kana);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>

              {studyIndex < stageKana.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    const next = studyIndex + 1;
                    setStudyIndex(next);
                    if (stageKana[next]) audioEngine.speak(stageKana[next].kana);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-ink text-white text-xs font-semibold hover:opacity-95"
                >
                  Next Character
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-vermilion text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95"
                >
                  <Play className="w-4 h-4" />
                  Start Stage Quiz
                </button>
              )}
            </div>
          </div>
        )}

        {/* PHASE 2: QUIZ */}
        {phase === 'quiz' && currentQuizKana && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Question {quizIndex + 1} of {quizQueue.length} ·{' '}
                {quizMode === 'type' ? 'Type Romaji' : 'Listen & Pick'}
              </span>
              <div className="w-28 h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full bg-vermilion transition-all duration-300"
                  style={{ width: `${Math.round((quizIndex / quizQueue.length) * 100)}%` }}
                />
              </div>
            </div>

            {quizMode === 'type' ? (
              <div className="text-center space-y-4">
                <div className="inline-flex flex-col items-center">
                  <div className="w-28 h-28 rounded-3xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-center font-kana text-6xl font-bold shadow-xs">
                    {currentQuizKana.kana}
                  </div>
                  <button
                    type="button"
                    onClick={() => audioEngine.speak(currentQuizKana.kana)}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-vermilion"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Hear sound
                  </button>
                </div>

                <form onSubmit={handleTypeSubmit} className="max-w-xs mx-auto space-y-2.5">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={feedback !== 'idle'}
                    placeholder="Type romaji (e.g. a, ka, shi)"
                    autoComplete="off"
                    autoCapitalize="none"
                    className={`w-full text-center text-base font-semibold px-4 py-3 rounded-2xl border bg-[var(--bg-canvas)] outline-none transition-colors ${
                      feedback === 'correct'
                        ? 'border-moss text-moss'
                        : feedback === 'wrong'
                        ? 'border-vermilion text-vermilion'
                        : 'border-[var(--border-subtle)] focus:border-vermilion'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={feedback !== 'idle' || !input.trim()}
                    className="w-full py-2.5 rounded-2xl bg-vermilion text-white font-semibold text-sm disabled:opacity-50 hover:opacity-95"
                  >
                    Check Answer
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <button
                  type="button"
                  onClick={() => audioEngine.speak(currentQuizKana.kana)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-vermilion/10 text-vermilion font-semibold text-sm hover:bg-vermilion/15"
                >
                  <Volume2 className="w-5 h-5" />
                  Play Sound ({currentQuizKana.romaji[0]})
                </button>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-md mx-auto">
                  {audioOptions.map((opt) => {
                    const isTarget = opt.id === currentQuizKana.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={feedback !== 'idle'}
                        onClick={() => void submitAnswer(isTarget)}
                        className={`py-4 rounded-2xl border font-kana text-4xl font-bold transition-all ${
                          feedback !== 'idle' && isTarget
                            ? 'border-moss bg-moss/15 text-moss'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/60'
                        }`}
                      >
                        {opt.kana}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {feedback !== 'idle' && (
              <div className="flex items-center justify-center gap-2 text-sm font-semibold">
                {feedback === 'correct' ? (
                  <span className="inline-flex items-center gap-1.5 text-moss">
                    <CheckCircle2 className="w-4 h-4" />
                    Correct! ({currentQuizKana.kana} = {currentQuizKana.romaji[0]})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-vermilion">
                    <XCircle className="w-4 h-4" />
                    Answer: {currentQuizKana.kana} = {currentQuizKana.romaji[0]}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASE 3: COMPLETE */}
        {phase === 'complete' && (
          <div className="text-center space-y-5 py-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-moss/15 text-moss flex items-center justify-center">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">Stage {stage.order} Complete!</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                Your progress is saved automatically on this device.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
              <div className="p-3 rounded-2xl bg-[var(--bg-subtle)]">
                <div className="text-xl font-bold text-moss">{accuracy}%</div>
                <div className="text-[11px] text-[var(--text-secondary)]">Quiz Accuracy</div>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--bg-subtle)]">
                <div className="text-xl font-bold">
                  {correctCount}/{results.length}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">Characters Nailed</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold hover:border-vermilion/60"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Quiz
              </button>

              {stage.companionLink && (
                <Link
                  href={stage.companionLink.href}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold hover:border-indigo-ink/60"
                >
                  {stage.companionLink.label}
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}

              {hasNextStage ? (
                <button
                  type="button"
                  onClick={onGoNextStage}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-vermilion text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95"
                >
                  Next Stage on Road
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-vermilion text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95"
                >
                  View Summit
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
