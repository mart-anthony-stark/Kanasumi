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
  Eye,
  EyeOff,
  MapPin,
  MessageCircle,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { ALL_KANA, KANA_BY_ID } from '@/data';
import { SAMPLE_CONVERSATIONS } from '@/data/conversations';
import type { RoadmapStage } from '@/data/roadmap';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import { CalligraphyCanvas } from '@/components/dojo/CalligraphyCanvas';
import {
  CORE_NUMBERS,
  NUMBER_RULES,
  convertToJapaneseNumber,
} from '@/lib/japanese-numbers';
import type { ConversationTurn, KanaCharacter, SampleConversation } from '@/types/kana';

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
  const [showWritePractice, setShowWritePractice] = useState(false);

  // Quiz state
  const [quizQueue, setQuizQueue] = useState<KanaCharacter[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [results, setResults] = useState<{ id: string; correct: boolean; ms: number }[]>([]);
  const startTimeRef = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  // Conversation stage state
  const [convIndex, setConvIndex] = useState(0);
  const [recallMode, setRecallMode] = useState(false);
  const [revealedTurns, setRevealedTurns] = useState<Record<string, boolean>>({});
  const [playingTurnIndex, setPlayingTurnIndex] = useState<number | null>(null);
  const isPlayingAllRef = useRef(false);
  const [convQuizQueue, setConvQuizQueue] = useState<ConversationTurn[]>([]);
  const [numberQuizQueue, setNumberQuizQueue] = useState<number[]>([]);

  const isConversationStage = Boolean(stage?.conversationIds && stage.conversationIds.length > 0);
  const isNumberStage = Boolean(stage?.numberStage);

  const stageCoreNumbers = useMemo(() => {
    if (!stage?.numberStage) return [];
    return stage.numberStage === 'basic'
      ? CORE_NUMBERS.filter((n) => n.num <= 10)
      : CORE_NUMBERS.filter((n) => n.num >= 100);
  }, [stage]);

  const stageNumberRules = useMemo(() => {
    if (!stage?.numberStage) return [];
    return stage.numberStage === 'basic'
      ? NUMBER_RULES.filter((r) => r.id === 'teens' || r.id === 'tens')
      : NUMBER_RULES.filter((r) => r.id !== 'teens' && r.id !== 'tens');
  }, [stage]);

  const stageConversations = useMemo(() => {
    if (!stage?.conversationIds?.length) return [];
    const byId = new Map(SAMPLE_CONVERSATIONS.map((c) => [c.id, c]));
    return stage.conversationIds
      .map((id) => byId.get(id))
      .filter((c): c is SampleConversation => Boolean(c));
  }, [stage]);

  const allStageTurns = useMemo(
    () => stageConversations.flatMap((c) => c.turns),
    [stageConversations]
  );

  const stageKana = useMemo(() => {
    if (!stage) return [];
    return stage.kanaIds
      .map((id) => KANA_BY_ID[id])
      .filter((k): k is KanaCharacter => Boolean(k));
  }, [stage]);

  const stopConvPlayback = () => {
    isPlayingAllRef.current = false;
    setPlayingTurnIndex(null);
    audioEngine.stopSpeaking();
  };

  useEffect(() => {
    return () => {
      isPlayingAllRef.current = false;
      audioEngine.stopSpeaking();
    };
  }, []);

  // Reset modal state when stage changes
  useEffect(() => {
    if (!stage) return;
    stopConvPlayback();
    setPhase('study');
    setStudyIndex(0);
    setShowWritePractice(false);
    setConvIndex(0);
    setRecallMode(false);
    setRevealedTurns({});
    setQuizQueue([]);
    setConvQuizQueue([]);
    setNumberQuizQueue([]);
    setQuizIndex(0);
    setInput('');
    setFeedback('idle');
    setResults([]);
  }, [stage]);

  const currentStudyKana = stageKana[studyIndex];
  const currentConv = stageConversations[convIndex];
  const currentQuizKana = quizQueue[quizIndex];
  const currentConvQuizTurn = convQuizQueue[quizIndex];
  const currentNumberQuizTarget = numberQuizQueue[quizIndex];
  const canWriteQuiz = Boolean(currentQuizKana && currentQuizKana.category !== 'yoon');
  const quizMode: 'type' | 'audio' | 'write' =
    stage?.id === 'dojo-checkpoint' && canWriteQuiz
      ? 'write'
      : canWriteQuiz
      ? quizIndex % 4 === 1
        ? 'write'
        : quizIndex % 4 === 3
        ? 'audio'
        : 'type'
      : quizIndex % 3 === 2
      ? 'audio'
      : 'type';

  // Auto-play audio on audio quiz cards or focus input on type cards
  useEffect(() => {
    if (phase !== 'quiz') return;
    startTimeRef.current = Date.now();
    if (isConversationStage && currentConvQuizTurn) {
      audioEngine.speak(currentConvQuizTurn.japanese);
      return;
    }
    if (isNumberStage && currentNumberQuizTarget !== undefined) {
      audioEngine.speak(convertToJapaneseNumber(currentNumberQuizTarget).hiragana);
      return;
    }
    if (!currentQuizKana) return;
    if (quizMode === 'audio' || quizMode === 'write') {
      audioEngine.speak(currentQuizKana.kana);
    } else {
      setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 40);
    }
  }, [
    phase,
    quizIndex,
    quizMode,
    currentQuizKana,
    isConversationStage,
    currentConvQuizTurn,
    isNumberStage,
    currentNumberQuizTarget,
  ]);

  const numberQuizConverted = useMemo(() => {
    if (currentNumberQuizTarget === undefined) return null;
    return convertToJapaneseNumber(currentNumberQuizTarget);
  }, [currentNumberQuizTarget]);

  const numberQuizOptions = useMemo(() => {
    if (currentNumberQuizTarget === undefined || !stage?.numberStage) return [];
    const pool =
      stage.numberStage === 'basic'
        ? [4, 7, 9, 11, 14, 17, 25, 35, 42, 68, 79, 89, 94]
        : [100, 300, 600, 800, 1000, 2000, 3000, 8000, 10000, 24650, 1999];
    const distractors = pool
      .filter((n) => n !== currentNumberQuizTarget)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [currentNumberQuizTarget, ...distractors].sort(() => Math.random() - 0.5);
  }, [currentNumberQuizTarget, stage]);

  const convQuizOptions = useMemo(() => {
    if (!currentConvQuizTurn) return [];
    const others = allStageTurns
      .filter((t) => t.id !== currentConvQuizTurn.id && t.english !== currentConvQuizTurn.english)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [currentConvQuizTurn, ...others].sort(() => Math.random() - 0.5);
  }, [currentConvQuizTurn, allStageTurns]);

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
    stopConvPlayback();
    if (isConversationStage) {
      const shuffledTurns = [...allStageTurns].sort(() => Math.random() - 0.5);
      setConvQuizQueue(shuffledTurns.slice(0, Math.min(8, shuffledTurns.length)));
      setQuizQueue([]);
      setNumberQuizQueue([]);
    } else if (isNumberStage) {
      const pool =
        stage.numberStage === 'basic'
          ? [4, 7, 9, 14, 25, 42, 79, 89]
          : [100, 300, 600, 800, 1000, 3000, 8000, 10000];
      setNumberQuizQueue([...pool].sort(() => Math.random() - 0.5));
      setQuizQueue([]);
      setConvQuizQueue([]);
    } else {
      const shuffled = [...stageKana].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, Math.min(10, shuffled.length));
      setQuizQueue(selected);
      setConvQuizQueue([]);
      setNumberQuizQueue([]);
    }
    setQuizIndex(0);
    setInput('');
    setFeedback('idle');
    setResults([]);
    setPhase('quiz');
    startTimeRef.current = Date.now();
  };

  const handlePlayAllConv = () => {
    if (!currentConv) return;
    if (isPlayingAllRef.current) {
      stopConvPlayback();
      return;
    }
    const turns = currentConv.turns;
    if (turns.length === 0) return;

    isPlayingAllRef.current = true;
    const playStep = (index: number) => {
      if (!isPlayingAllRef.current || index >= turns.length) {
        isPlayingAllRef.current = false;
        setPlayingTurnIndex(null);
        return;
      }
      setPlayingTurnIndex(index);
      audioEngine.speak(turns[index].japanese, undefined, () => {
        if (!isPlayingAllRef.current) return;
        setTimeout(() => {
          playStep(index + 1);
        }, 350);
      });
    };
    playStep(0);
  };

  const submitNumberAnswer = (isCorrect: boolean) => {
    if (currentNumberQuizTarget === undefined || feedback !== 'idle') return;
    const elapsed = Date.now() - startTimeRef.current;

    if (isCorrect) {
      setFeedback('correct');
      audioEngine.playWoodblock(results.filter((r) => r.correct).length);
    } else {
      setFeedback('wrong');
      audioEngine.playMiss();
    }

    const nextResults = [
      ...results,
      { id: String(currentNumberQuizTarget), correct: isCorrect, ms: elapsed },
    ];
    setResults(nextResults);

    setTimeout(() => {
      if (quizIndex + 1 >= numberQuizQueue.length) {
        const correctCount = nextResults.filter((r) => r.correct).length;
        const accuracy = Math.round((correctCount / Math.max(1, nextResults.length)) * 100);
        completeRoadmapStage(stage.id, accuracy);
        audioEngine.playSuccessChime();
        setPhase('complete');
      } else {
        setQuizIndex((i) => i + 1);
      }
      setFeedback('idle');
    }, isCorrect ? 650 : 1200);
  };

  const submitConvAnswer = (isCorrect: boolean) => {
    if (!currentConvQuizTurn || feedback !== 'idle') return;
    const elapsed = Date.now() - startTimeRef.current;

    if (isCorrect) {
      setFeedback('correct');
      audioEngine.playWoodblock(results.filter((r) => r.correct).length);
    } else {
      setFeedback('wrong');
      audioEngine.playMiss();
    }

    const nextResults = [...results, { id: currentConvQuizTurn.id, correct: isCorrect, ms: elapsed }];
    setResults(nextResults);

    setTimeout(() => {
      if (quizIndex + 1 >= convQuizQueue.length) {
        const correctCount = nextResults.filter((r) => r.correct).length;
        const accuracy = Math.round((correctCount / Math.max(1, nextResults.length)) * 100);
        completeRoadmapStage(stage.id, accuracy);
        audioEngine.playSuccessChime();
        setPhase('complete');
      } else {
        setQuizIndex((i) => i + 1);
      }
      setFeedback('idle');
    }, isCorrect ? 650 : 1200);
  };

  const submitAnswer = async (isCorrect: boolean, strokeAccuracy?: number) => {
    if (!currentQuizKana || feedback !== 'idle') return;
    const elapsed = Date.now() - startTimeRef.current;

    if (isCorrect) {
      setFeedback('correct');
      audioEngine.playWoodblock(results.filter((r) => r.correct).length);
      audioEngine.speak(currentQuizKana.kana);
      const rating = elapsed < 2500 ? Rating.Easy : Rating.Good;
      await recordReview(currentQuizKana.id, rating, elapsed, strokeAccuracy);
    } else {
      setFeedback('wrong');
      audioEngine.playMiss();
      await recordReview(currentQuizKana.id, Rating.Again, elapsed, strokeAccuracy);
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
                {isConversationStage
                  ? `1. Dialogues (${stageConversations.length})`
                  : isNumberStage
                    ? '1. Numbers & Rules'
                    : `1. Learn (${stageKana.length})`}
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

        {/* PHASE 1: STUDY (NUMBER STAGE) */}
        {phase === 'study' && isNumberStage && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {stage.numberStage === 'basic' ? 'Core Numbers (0 – 10)' : 'Place-Value Anchors'}
              </h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {stageCoreNumbers.map((entry) => (
                  <button
                    key={entry.num}
                    type="button"
                    onClick={() => audioEngine.speak(entry.hiragana)}
                    className="p-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/60 text-left transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-extrabold text-vermilion">
                        {entry.num.toLocaleString()}
                      </span>
                      <Volume2 className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    </div>
                    <div className="font-kana text-sm font-bold mt-0.5">{entry.hiragana}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{entry.romaji}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 max-h-[28vh] overflow-y-auto pr-1">
              {stageNumberRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2"
                >
                  <div>
                    <h4 className="text-sm font-bold">{rule.title}</h4>
                    <p className="text-[11px] text-[var(--text-secondary)]">{rule.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {rule.examples.map((ex) => (
                      <button
                        key={ex.num}
                        type="button"
                        onClick={() => audioEngine.speak(ex.hiragana)}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-left text-xs transition-colors ${
                          ex.highlight
                            ? 'border-vermilion/40 bg-vermilion/5'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-vermilion/50'
                        }`}
                      >
                        <div>
                          <span className="font-bold mr-1.5">{ex.num}</span>
                          <span className="font-kana font-semibold">{ex.hiragana}</span>
                          <span className="block text-[10px] text-[var(--text-secondary)]">
                            {ex.romaji}
                            {ex.note ? ` · ${ex.note}` : ''}
                          </span>
                        </div>
                        <Volume2 className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-amber-wash/10 border border-amber-wash/25 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              <strong className="text-amber-wash">Guide Tip:</strong> {stage.tip}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-vermilion text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95"
              >
                <Play className="w-4 h-4" />
                Start Number Quiz
              </button>
            </div>
          </div>
        )}

        {/* PHASE 1: STUDY (CONVERSATION STAGE) */}
        {phase === 'study' && isConversationStage && currentConv && (
          <div className="space-y-4">
            {/* Dialogue selector pills */}
            <div className="flex flex-wrap gap-1.5">
              {stageConversations.map((conv, idx) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    stopConvPlayback();
                    setConvIndex(idx);
                    setRevealedTurns({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    idx === convIndex
                      ? 'bg-vermilion text-white border-vermilion shadow-xs'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-vermilion/50'
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {conv.title}
                </button>
              ))}
            </div>

            {/* Dialogue Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    <span className="px-2 py-0.5 rounded-full bg-vermilion/10 text-vermilion font-bold">
                      {currentConv.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {currentConv.setting}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold mt-1">{currentConv.title}</h3>
                  <p className="font-kana text-xs text-vermilion">{currentConv.japaneseTitle}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRecallMode((r) => !r);
                      setRevealedTurns({});
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                      recallMode
                        ? 'bg-indigo-ink text-white border-indigo-ink'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {recallMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {recallMode ? 'Recall On' : 'Hide Help'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePlayAllConv}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${
                      playingTurnIndex !== null
                        ? 'bg-indigo-ink text-white'
                        : 'bg-vermilion text-white hover:opacity-95'
                    }`}
                  >
                    {playingTurnIndex !== null ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        Play All
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Chat Turns */}
              <div className="space-y-2.5 max-h-[34vh] overflow-y-auto pr-1">
                {currentConv.turns.map((turn, idx) => {
                  const isRight = turn.side === 'right';
                  const isActive = playingTurnIndex === idx;
                  const showHelper = !recallMode || Boolean(revealedTurns[turn.id]);

                  return (
                    <div
                      key={turn.id}
                      className={`flex flex-col ${isRight ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] font-semibold text-[var(--text-secondary)] mb-0.5 px-1">
                        {turn.speaker}
                      </span>
                      <div
                        className={`max-w-[92%] sm:max-w-[85%] rounded-2xl border px-3.5 py-2.5 space-y-1 transition-all ${
                          isRight
                            ? 'bg-vermilion/5 border-vermilion/25 rounded-tr-sm'
                            : 'bg-[var(--bg-card)] border-[var(--border-subtle)] rounded-tl-sm'
                        } ${isActive ? 'ring-2 ring-vermilion shadow-sm' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <p className="font-kana text-sm sm:text-base font-bold leading-relaxed">
                            {turn.japanese}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              stopConvPlayback();
                              audioEngine.speak(turn.japanese);
                            }}
                            aria-label={`Play ${turn.speaker} line`}
                            className="p-1 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-vermilion shrink-0"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {showHelper ? (
                          <>
                            <p className="text-[11px] font-medium text-vermilion">{turn.romaji}</p>
                            <p className="text-xs text-[var(--text-secondary)]">{turn.english}</p>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedTurns((prev) => ({ ...prev, [turn.id]: true }))
                            }
                            className="text-[11px] font-semibold text-indigo-ink dark:text-blue-300 hover:underline"
                          >
                            Tap to reveal reading &amp; meaning
                          </button>
                        )}

                        {turn.note && (
                          <p className="text-[11px] text-amber-wash bg-amber-wash/10 rounded-lg px-2 py-1 mt-1">
                            {turn.note}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tip Banner */}
            <div className="rounded-xl bg-amber-wash/10 border border-amber-wash/25 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              <strong className="text-amber-wash">Guide Tip:</strong> {stage.tip}
            </div>

            {/* Study Footer Controls */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={convIndex === 0}
                onClick={() => {
                  stopConvPlayback();
                  setConvIndex((i) => Math.max(0, i - 1));
                  setRevealedTurns({});
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>

              {convIndex < stageConversations.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    stopConvPlayback();
                    setConvIndex((i) => i + 1);
                    setRevealedTurns({});
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-ink text-white text-xs font-semibold hover:opacity-95"
                >
                  Next Dialogue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-vermilion text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95"
                >
                  <Play className="w-4 h-4" />
                  Start Dialogue Quiz
                </button>
              )}
            </div>
          </div>
        )}

        {/* PHASE 1: STUDY (KANA STAGE) */}
        {phase === 'study' && !isConversationStage && currentStudyKana && (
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
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <button
                          type="button"
                          onClick={() => audioEngine.speak(currentStudyKana.kana)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold hover:bg-vermilion/10 hover:text-vermilion transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Listen
                        </button>
                        {currentStudyKana.category !== 'yoon' && (
                          <button
                            type="button"
                            onClick={() => setShowWritePractice((w) => !w)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              showWritePractice
                                ? 'bg-vermilion text-white'
                                : 'bg-[var(--bg-subtle)] hover:bg-vermilion/10 hover:text-vermilion'
                            }`}
                          >
                            <PenTool className="w-3.5 h-3.5" />
                            {showWritePractice ? 'Hide Writing' : 'Practice Writing'}
                          </button>
                        )}
                      </div>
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

                {showWritePractice && currentStudyKana.category !== 'yoon' && (
                  <div className="pt-2 border-t border-[var(--border-subtle)]">
                    <CalligraphyCanvas
                      key={`study-write-${currentStudyKana.id}`}
                      character={currentStudyKana}
                      compact
                      inlineFeedback
                    />
                  </div>
                )}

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

        {/* PHASE 2: QUIZ (NUMBER STAGE) */}
        {phase === 'quiz' && isNumberStage && numberQuizConverted && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Question {quizIndex + 1} of {numberQuizQueue.length} · Read the Number
              </span>
              <div className="w-28 h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full bg-vermilion transition-all duration-300"
                  style={{ width: `${Math.round((quizIndex / numberQuizQueue.length) * 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-center space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Which number is this?
              </span>
              <p className="font-kana text-2xl sm:text-3xl font-bold">
                {numberQuizConverted.hiragana}
              </p>
              <button
                type="button"
                onClick={() => audioEngine.speak(numberQuizConverted.hiragana)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-vermilion/10 text-vermilion text-xs font-semibold hover:bg-vermilion/15"
              >
                <Volume2 className="w-4 h-4" />
                Listen Again
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
              {numberQuizOptions.map((opt) => {
                const isTarget = opt === numberQuizConverted.num;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={feedback !== 'idle'}
                    onClick={() => submitNumberAnswer(isTarget)}
                    className={`py-4 rounded-2xl border text-lg font-extrabold transition-all ${
                      feedback !== 'idle' && isTarget
                        ? 'border-moss bg-moss/15 text-moss'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/60'
                    }`}
                  >
                    {opt.toLocaleString()}
                  </button>
                );
              })}
            </div>

            {feedback !== 'idle' && (
              <div className="flex items-center justify-center gap-2 text-sm font-semibold">
                {feedback === 'correct' ? (
                  <span className="inline-flex items-center gap-1.5 text-moss">
                    <CheckCircle2 className="w-4 h-4" />
                    Correct! ({numberQuizConverted.num.toLocaleString()} = {numberQuizConverted.romaji})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-vermilion">
                    <XCircle className="w-4 h-4" />
                    Answer: {numberQuizConverted.num.toLocaleString()} ({numberQuizConverted.romaji})
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: QUIZ (CONVERSATION STAGE) */}
        {phase === 'quiz' && isConversationStage && currentConvQuizTurn && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Question {quizIndex + 1} of {convQuizQueue.length} · Match the Meaning
              </span>
              <div className="w-28 h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full bg-vermilion transition-all duration-300"
                  style={{ width: `${Math.round((quizIndex / convQuizQueue.length) * 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 text-center space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {currentConvQuizTurn.speaker} says:
              </span>
              <p className="font-kana text-xl sm:text-2xl font-bold leading-relaxed">
                {currentConvQuizTurn.japanese}
              </p>
              <button
                type="button"
                onClick={() => audioEngine.speak(currentConvQuizTurn.japanese)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-vermilion/10 text-vermilion text-xs font-semibold hover:bg-vermilion/15"
              >
                <Volume2 className="w-4 h-4" />
                Listen Again
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {convQuizOptions.map((opt) => {
                const isTarget = opt.id === currentConvQuizTurn.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={feedback !== 'idle'}
                    onClick={() => submitConvAnswer(isTarget)}
                    className={`w-full text-left px-4 py-3 rounded-2xl border text-xs sm:text-sm font-medium transition-all ${
                      feedback !== 'idle' && isTarget
                        ? 'border-moss bg-moss/15 text-moss font-semibold'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/60'
                    }`}
                  >
                    {opt.english}
                  </button>
                );
              })}
            </div>

            {feedback !== 'idle' && (
              <div className="flex items-center justify-center gap-2 text-sm font-semibold">
                {feedback === 'correct' ? (
                  <span className="inline-flex items-center gap-1.5 text-moss">
                    <CheckCircle2 className="w-4 h-4" />
                    Correct! ({currentConvQuizTurn.romaji})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-vermilion">
                    <XCircle className="w-4 h-4" />
                    Meaning: {currentConvQuizTurn.english}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: QUIZ (KANA STAGE) */}
        {phase === 'quiz' && !isConversationStage && currentQuizKana && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Question {quizIndex + 1} of {quizQueue.length} ·{' '}
                {quizMode === 'type'
                  ? 'Type Romaji'
                  : quizMode === 'write'
                  ? 'Write Kana'
                  : 'Listen & Pick'}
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
            ) : quizMode === 'write' ? (
              <div className="text-center space-y-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Write the {currentQuizKana.script} for
                  </span>
                  <div className="flex items-center justify-center gap-2.5">
                    <span className="text-3xl font-extrabold text-vermilion">
                      {currentQuizKana.romaji[0]}
                    </span>
                    <button
                      type="button"
                      onClick={() => audioEngine.speak(currentQuizKana.kana)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:text-vermilion"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Hear
                    </button>
                  </div>
                </div>

                <CalligraphyCanvas
                  key={`quiz-write-${quizIndex}-${currentQuizKana.id}`}
                  character={currentQuizKana}
                  blindMode
                  compact
                  inlineFeedback
                  disabled={feedback !== 'idle'}
                  checkLabel="Check Writing"
                  onValidated={(res) => {
                    void submitAnswer(res.passed, res.score);
                  }}
                />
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
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {isConversationStage
                    ? 'Lines Understood'
                    : isNumberStage
                      ? 'Numbers Nailed'
                      : 'Characters Nailed'}
                </div>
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
