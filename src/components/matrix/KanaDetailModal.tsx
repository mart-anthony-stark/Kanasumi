'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, PenTool, Sparkles, Volume2, X } from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { KANA_BY_ID } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import type { KanaCharacter, StrokeValidationResult } from '@/types/kana';
import { CalligraphyCanvas } from '@/components/dojo/CalligraphyCanvas';
import { MnemonicMorphCard } from './MnemonicMorphCard';

interface KanaDetailModalProps {
  character: KanaCharacter | null;
  onClose: () => void;
  onSelectCharacter: (char: KanaCharacter) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function KanaDetailModal({
  character,
  onClose,
  onSelectCharacter,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: KanaDetailModalProps) {
  const { getMastery, progressMap, recordReview } = useProgress();
  const [practiceWriting, setPracticeWriting] = useState(false);

  useEffect(() => {
    setPracticeWriting(false);
  }, [character?.id]);

  useEffect(() => {
    if (!character) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && hasPrev && onPrev) onPrev();
      else if (e.key === 'ArrowRight' && hasNext && onNext) onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [character, hasPrev, hasNext, onPrev, onNext, onClose]);

  if (!character) return null;

  const counterpart = KANA_BY_ID[character.counterpartId];
  const mastery = getMastery(character.id);
  const prog = progressMap[character.id];

  const handleWritingValidated = async (res: StrokeValidationResult) => {
    const rating =
      res.score >= 85
        ? Rating.Easy
        : res.score >= 65
        ? Rating.Good
        : res.score >= 45
        ? Rating.Hard
        : Rating.Again;
    await recordReview(character.id, rating, 3000, res.score);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[var(--bg-subtle)] flex items-center justify-center font-kana text-3xl font-bold">
                {character.kana}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold uppercase tracking-wide">
                    {character.romaji.join(' / ')}
                  </h2>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-semibold capitalize ${
                      mastery === 'mastered'
                        ? 'bg-indigo-ink/15 text-indigo-ink dark:text-blue-300'
                        : mastery === 'learning'
                        ? 'bg-amber-wash/15 text-amber-wash'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {mastery}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] capitalize">
                  {character.script} · {character.category} · {character.strokePaths.length}{' '}
                  stroke{character.strokePaths.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPracticeWriting((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  practiceWriting
                    ? 'bg-indigo-ink text-white border-indigo-ink'
                    : 'bg-vermilion text-white border-vermilion hover:opacity-95'
                }`}
              >
                {practiceWriting ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Overview
                  </>
                ) : (
                  <>
                    <PenTool className="w-3.5 h-3.5" />
                    Practice Writing
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                aria-label="Close detail modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {practiceWriting ? (
            <div className="py-2 space-y-3">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] px-1">
                <span>
                  Trace <strong className="font-kana text-[var(--text-primary)]">{character.kana}</strong> ({character.romaji[0]}) · {character.strokePaths.length} stroke{character.strokePaths.length > 1 ? 's' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => audioEngine.speak(character.kana)}
                  className="inline-flex items-center gap-1 font-semibold text-vermilion hover:underline"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Listen
                </button>
              </div>
              <CalligraphyCanvas
                character={character}
                compact
                inlineFeedback
                onValidated={handleWritingValidated}
              />
            </div>
          ) : (
            <>
              {/* Mnemonic Morph Stage */}
              <MnemonicMorphCard character={character} />

          {/* Counterpart & Stats */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            {counterpart && (
              <button
                type="button"
                onClick={() => onSelectCharacter(counterpart)}
                className="flex items-center justify-between p-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-vermilion/50 transition-colors text-left"
              >
                <div>
                  <span className="text-[11px] text-[var(--text-secondary)] block capitalize">
                    {counterpart.script} Twin
                  </span>
                  <span className="font-kana text-xl font-bold">{counterpart.kana}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-secondary)]" />
              </button>
            )}

            <div className="p-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <span className="text-[11px] text-[var(--text-secondary)] block">
                FSRS Stats
              </span>
              <span className="text-sm font-semibold">
                {prog ? `${prog.reps} reps · ${prog.strokeAccuracy}% brush` : 'Not reviewed yet'}
              </span>
            </div>
          </div>

          {/* Sample Words */}
          {character.sampleWords.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                Contextual Vocabulary
              </h3>
              <div className="grid gap-2">
                {character.sampleWords.map((w) => (
                  <button
                    key={w.word}
                    type="button"
                    onClick={() => audioEngine.speak(w.word)}
                    className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-vermilion/50 transition-colors text-left"
                  >
                    <div>
                      <span className="font-kana font-bold text-base mr-2">{w.word}</span>
                      <span className="text-xs text-[var(--text-secondary)]">({w.romaji})</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                      <span>{w.meaning}</span>
                      <Volume2 className="w-3.5 h-3.5 text-vermilion" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
            </>
          )}

          {/* Action CTA */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            {(onPrev || onNext) && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm font-medium text-[var(--text-primary)] hover:border-vermilion/50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Previous kana"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm font-medium text-[var(--text-primary)] hover:border-vermilion/50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Next kana"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <Link
              href={`/dojo?kana=${character.id}`}
              onClick={onClose}
              className="ml-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vermilion text-white text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              <PenTool className="w-4 h-4" />
              Practice in Calligraphy Dojo
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
