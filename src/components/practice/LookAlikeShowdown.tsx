'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Shuffle, Volume2 } from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { KANA_BY_ID } from '@/data';
import { CONFUSABLE_GROUPS } from '@/data/confusables';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';

export function LookAlikeShowdown() {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(CONFUSABLE_GROUPS[0].id);
  const [round, setRound] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastResult, setLastResult] = useState<'correct' | 'wrong' | null>(null);
  const { recordReview } = useProgress();

  const group = useMemo(
    () => CONFUSABLE_GROUPS.find((g) => g.id === selectedGroupId) ?? CONFUSABLE_GROUPS[0],
    [selectedGroupId]
  );

  const candidates = useMemo(
    () => group.kanaIds.map((id) => KANA_BY_ID[id]).filter(Boolean),
    [group]
  );

  // Pick a target deterministically from round + group so it feels responsive
  const target = useMemo(() => {
    const idx = (round * 7 + group.id.length) % candidates.length;
    return candidates[idx];
  }, [candidates, round, group.id]);

  const handlePick = async (pickedId: string) => {
    if (!target) return;
    const isCorrect = pickedId === target.id;
    if (isCorrect) {
      audioEngine.playWoodblock(streak);
      audioEngine.speak(target.kana);
      setStreak((s) => s + 1);
      setLastResult('correct');
      await recordReview(target.id, Rating.Good, 1800);
      setTimeout(() => {
        setRound((r) => r + 1);
        setLastResult(null);
      }, 450);
    } else {
      audioEngine.playMiss();
      setStreak(0);
      setLastResult('wrong');
      await recordReview(target.id, Rating.Again, 2500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Group Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {CONFUSABLE_GROUPS.map((g) => {
          const active = g.id === group.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setSelectedGroupId(g.id);
                setRound(0);
                setLastResult(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                active
                  ? 'bg-indigo-ink text-white border-indigo-ink shadow-xs'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {g.title}
            </button>
          );
        })}
      </div>

      {/* Showdown Arena */}
      {target && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-ink dark:text-blue-300">
                <Shuffle className="w-3.5 h-3.5" />
                Look-Alike Showdown · Streak {streak}
              </span>
              <h3 className="text-lg font-bold mt-1">{group.title}</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{group.description}</p>
            </div>
          </div>

          {/* Prompt */}
          <div className="text-center py-4 space-y-3">
            <span className="text-xs uppercase tracking-widest text-[var(--text-secondary)] block">
              Select the character for
            </span>
            <button
              type="button"
              onClick={() => audioEngine.speak(target.kana)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--bg-subtle)] hover:bg-vermilion/10 transition-colors"
            >
              <span className="text-3xl font-bold uppercase tracking-wider">
                {target.romaji[0]}
              </span>
              <Volume2 className="w-5 h-5 text-vermilion" />
            </button>
          </div>

          {/* Choices */}
          <div
            className={`grid gap-4 max-w-lg mx-auto ${
              candidates.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {candidates.map((c) => (
              <motion.button
                key={c.id}
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => void handlePick(c.id)}
                className="h-28 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <span className="font-kana text-5xl font-bold">{c.kana}</span>
              </motion.button>
            ))}
          </div>

          {/* Tip & Result */}
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 text-xs sm:text-sm flex items-start gap-2.5">
            {lastResult === 'correct' ? (
              <CheckCircle2 className="w-4 h-4 text-moss shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-wash shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-semibold block mb-0.5">Discrimination Tip</span>
              <span className="text-[var(--text-secondary)]">{group.tip}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
