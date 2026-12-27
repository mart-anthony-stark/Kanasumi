'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, Volume2, XCircle } from 'lucide-react';
import { MINIMAL_PAIRS, type MinimalPairRule } from '@/data/minimalPairs';
import { audioEngine } from '@/lib/audio';

export function MinimalPairDrill() {
  const [ruleFilter, setRuleFilter] = useState<'all' | MinimalPairRule>('all');
  const [index, setIndex] = useState(0);
  const [targetSide, setTargetSide] = useState<0 | 1>(1);
  const [selectedSide, setSelectedSide] = useState<0 | 1 | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [done, setDone] = useState(false);

  const deck = useMemo(() => {
    const filtered =
      ruleFilter === 'all'
        ? MINIMAL_PAIRS
        : MINIMAL_PAIRS.filter((p) => p.rule === ruleFilter);
    return filtered;
  }, [ruleFilter]);

  const current = deck[index];
  const target = current?.pair[targetSide];

  useEffect(() => {
    setIndex(0);
    setScore({ correct: 0, total: 0 });
    setSelectedSide(null);
    setDone(false);
    setTargetSide(Math.random() < 0.5 ? 0 : 1);
  }, [ruleFilter]);

  useEffect(() => {
    if (target && !done) {
      audioEngine.speak(target.japanese);
    }
  }, [target, done]);

  if (!current || !target) return null;

  const handlePick = (side: 0 | 1) => {
    if (selectedSide !== null) return;
    setSelectedSide(side);
    const isCorrect = side === targetSide;
    if (isCorrect) {
      audioEngine.playWoodblock(score.correct);
    } else {
      audioEngine.playMiss();
    }
    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      setDone(true);
      audioEngine.playSuccessChime();
      return;
    }
    setIndex((i) => i + 1);
    setSelectedSide(null);
    setTargetSide(Math.random() < 0.5 ? 0 : 1);
  };

  const handleRestart = () => {
    setIndex(0);
    setScore({ correct: 0, total: 0 });
    setSelectedSide(null);
    setDone(false);
    setTargetSide(Math.random() < 0.5 ? 0 : 1);
  };

  if (done) {
    const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
    return (
      <div className="max-w-xl mx-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center space-y-5 shadow-sm">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-vermilion/10 text-vermilion flex items-center justify-center">
          <Sparkles className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Minimal-Pair Drill Complete!</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            You scored {score.correct} / {score.total} ({accuracy}%) on mora timing &amp; length.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-vermilion text-white text-sm font-semibold hover:opacity-95"
        >
          <RotateCcw className="w-4 h-4" />
          Practice Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Rule Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Rules' },
              { id: 'sokuon', label: 'Small っ / ッ (Stop)' },
              { id: 'choonpu', label: 'Long Vowels (ー / あいう)' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRuleFilter(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                ruleFilter === opt.id
                  ? 'bg-indigo-ink text-white border-indigo-ink'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          {index + 1} / {deck.length} · Score {score.correct}/{score.total}
        </span>
      </div>

      {/* Prompt Card */}
      <motion.div
        key={`${current.id}-${targetSide}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="text-center space-y-3">
          <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            {current.rule === 'sokuon' ? 'Geminate Stop (っ / ッ)' : 'Long Vowel (Chōonpu)'}
          </span>
          <h3 className="text-base sm:text-lg font-bold">
            Which word matches the audio &amp; meaning?
          </h3>

          <div className="flex flex-col items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => audioEngine.speak(target.japanese)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-vermilion text-white text-sm font-semibold shadow-sm hover:opacity-95"
            >
              <Volume2 className="w-4 h-4" />
              Play Word
            </button>
            <p className="text-xs text-[var(--text-secondary)]">
              Meaning: <strong className="text-[var(--text-primary)]">{target.meaning}</strong>
              {' · '}
              {target.mora.length} mora beats
            </p>
          </div>
        </div>

        {/* A / B Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.pair.map((option, sideIdx) => {
            const side = sideIdx as 0 | 1;
            const isPicked = selectedSide === side;
            const isTarget = side === targetSide;
            let cardClass =
              'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-indigo-ink/40';
            if (selectedSide !== null) {
              if (isTarget) {
                cardClass = 'border-moss bg-moss/10';
              } else if (isPicked) {
                cardClass = 'border-vermilion bg-vermilion/10';
              }
            }

            return (
              <button
                key={option.japanese}
                type="button"
                disabled={selectedSide !== null}
                onClick={() => handlePick(side)}
                className={`p-5 rounded-2xl border-2 text-left transition-all space-y-2 ${cardClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-kana text-3xl sm:text-4xl font-bold">
                    {option.japanese}
                  </span>
                  {selectedSide !== null && isTarget && (
                    <CheckCircle2 className="w-5 h-5 text-moss shrink-0" />
                  )}
                  {selectedSide !== null && isPicked && !isTarget && (
                    <XCircle className="w-5 h-5 text-vermilion shrink-0" />
                  )}
                </div>

                {/* Mora beat pills */}
                <div className="flex flex-wrap gap-1">
                  {option.mora.map((m, i) => (
                    <span
                      key={`${m}-${i}`}
                      className={`px-1.5 py-0.5 rounded-md text-xs font-kana font-semibold ${
                        m === 'っ' || m === 'ッ' || m === 'ー'
                          ? 'bg-vermilion/15 text-vermilion'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {m}
                    </span>
                  ))}
                </div>

                {selectedSide !== null && (
                  <p className="text-xs text-[var(--text-secondary)] pt-1">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {option.romaji}
                    </span>{' '}
                    — {option.meaning}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {selectedSide !== null && (
          <div className="p-4 rounded-2xl bg-[var(--bg-subtle)]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{current.tip}</p>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-ink text-white text-xs font-semibold shrink-0 hover:opacity-95"
            >
              {index + 1 >= deck.length ? 'Finish' : 'Next Pair'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
