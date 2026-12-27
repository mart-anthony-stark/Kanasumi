'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Layers, Sparkles, Volume2, X } from 'lucide-react';
import { audioEngine } from '@/lib/audio';
import type { WordToken } from '@/types/kana';

export interface BreakdownModalItem {
  id: string;
  japanese: string;
  romaji: string;
  english: string;
  category?: string;
  speaker?: string;
  badge?: string;
  note?: string;
  breakdown: WordToken[];
}

interface WordBreakdownModalProps {
  item: BreakdownModalItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

const ROLE_STYLES: Record<string, string> = {
  particle: 'bg-indigo-ink/10 text-indigo-ink dark:bg-indigo-400/15 dark:text-indigo-300',
  verb: 'bg-vermilion/10 text-vermilion',
  noun: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  adjective: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  adverb: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  pronoun: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
  expression: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  politeness: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
  question: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  counter: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
};

export function WordBreakdownModal({
  item,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: WordBreakdownModalProps) {
  const [activeTokenIndex, setActiveTokenIndex] = useState<number | null>(null);

  useEffect(() => {
    setActiveTokenIndex(null);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && hasPrev && onPrev) onPrev();
      else if (e.key === 'ArrowRight' && hasNext && onNext) onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, hasPrev, hasNext, onPrev, onNext, onClose]);

  if (!item) return null;

  const handlePlayToken = (token: WordToken, idx: number) => {
    setActiveTokenIndex(idx);
    audioEngine.speak(token.kana, undefined, () => {
      setActiveTokenIndex((current) => (current === idx ? null : current));
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overscroll-contain"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {item.speaker && (
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-vermilion/10 text-vermilion">
                  {item.speaker}
                </span>
              )}
              {item.category && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  {item.category}
                </span>
              )}
              {item.badge && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-ink/10 text-indigo-ink dark:bg-indigo-400/15 dark:text-indigo-300">
                  {item.badge}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {onPrev && (
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] disabled:opacity-30 transition-colors"
                  aria-label="Previous item"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              {onNext && (
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] disabled:opacity-30 transition-colors"
                  aria-label="Next item"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Full Phrase / Sentence Card */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-2 mb-5">
            <div className="flex items-start justify-between gap-3">
              <div className="font-kana text-2xl sm:text-3xl font-bold leading-snug break-words">
                {item.japanese}
              </div>
              <button
                type="button"
                onClick={() => audioEngine.speak(item.japanese)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-vermilion text-white text-xs font-semibold hover:opacity-95 transition-opacity shrink-0"
                aria-label="Listen to full phrase"
              >
                <Volume2 className="w-4 h-4" />
                Listen
              </button>
            </div>
            <div className="text-sm sm:text-base font-semibold text-vermilion">
              {item.romaji}
            </div>
            <div className="text-sm sm:text-base text-[var(--text-primary)]">
              {item.english}
            </div>
          </div>

          {/* Word-by-Word Breakdown */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-vermilion" />
                Word-by-Word Breakdown
              </h3>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Tap any word to hear it
              </span>
            </div>

            <div className="space-y-2">
              {item.breakdown.map((token, idx) => {
                const isActive = activeTokenIndex === idx;
                const roleClass = token.role
                  ? ROLE_STYLES[token.role.toLowerCase()] ?? ROLE_STYLES.expression
                  : '';

                return (
                  <button
                    key={`${item.id}_tok_${idx}`}
                    type="button"
                    onClick={() => handlePlayToken(token, idx)}
                    className={`w-full text-left rounded-2xl border p-3.5 transition-all flex items-center justify-between gap-3 ${
                      isActive
                        ? 'border-vermilion bg-vermilion/[0.06] ring-1 ring-vermilion/30'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-vermilion/50'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-kana text-lg font-bold text-[var(--text-primary)]">
                          {token.kana}
                        </span>
                        <span className="text-xs font-semibold text-vermilion">
                          {token.romaji}
                        </span>
                        {token.role && (
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${roleClass}`}
                          >
                            {token.role}
                          </span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
                        {token.meaning}
                      </div>
                    </div>

                    <span className="p-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] shrink-0">
                      <Volume2 className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cultural / Grammar Note */}
          {item.note && (
            <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 text-xs text-[var(--text-secondary)] flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-wash shrink-0 mt-0.5" />
              <span className="leading-relaxed">{item.note}</span>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
