'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Sparkles, Volume2 } from 'lucide-react';
import { DECODER_SCENES } from '@/data/scenes';
import { audioEngine } from '@/lib/audio';
import { updateQueryParams } from '@/lib/navigation';
import type { DecoderItem } from '@/types/kana';

export function SignDecoder() {
  const searchParams = useSearchParams();
  const sceneParam = searchParams.get('scene');
  const signParam = searchParams.get('sign');

  const scene = useMemo(
    () => DECODER_SCENES.find((s) => s.id === sceneParam) ?? DECODER_SCENES[0],
    [sceneParam]
  );

  const selectedItem = useMemo(
    () => scene.items.find((i) => i.id === signParam) ?? scene.items[0],
    [scene, signParam]
  );

  const [revealedSyllables, setRevealedSyllables] = useState<Record<number, boolean>>({});
  const [decodedIds, setDecodedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRevealedSyllables({});
  }, [scene.id, selectedItem.id]);

  const decodedInScene = useMemo(
    () => scene.items.filter((item) => decodedIds[item.id]).length,
    [scene, decodedIds]
  );

  const selectScene = (id: string) => {
    updateQueryParams(
      { scene: id === DECODER_SCENES[0].id ? null : id, sign: null },
      'push'
    );
    setRevealedSyllables({});
  };

  const selectSign = (item: DecoderItem) => {
    updateQueryParams({ sign: item.id }, 'replace');
    setRevealedSyllables({});
    audioEngine.speak(item.japanese);
  };

  const markDecodedIfComplete = (
    item: DecoderItem,
    nextRevealed: Record<number, boolean>
  ) => {
    const allDone = item.syllables.every((_, idx) => nextRevealed[idx]);
    if (allDone) {
      setDecodedIds((prev) => ({ ...prev, [item.id]: true }));
    }
  };

  const toggleSyllable = (idx: number, kana: string) => {
    setRevealedSyllables((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      markDecodedIfComplete(selectedItem, next);
      return next;
    });
    if (kana !== 'ー' && kana !== 'ッ') {
      audioEngine.speak(kana);
    }
  };

  const revealAll = () => {
    const all: Record<number, boolean> = {};
    selectedItem.syllables.forEach((_, idx) => {
      all[idx] = true;
    });
    setRevealedSyllables(all);
    setDecodedIds((prev) => ({ ...prev, [selectedItem.id]: true }));
    audioEngine.speak(selectedItem.japanese);
  };

  const selectNextSign = () => {
    const currentIdx = scene.items.findIndex((i) => i.id === selectedItem.id);
    const nextItem = scene.items[(currentIdx + 1) % scene.items.length];
    selectSign(nextItem);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Real-World Sign &amp; Menu Decoder</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Decode Japanese loanwords (gairaigo) syllable by syllable across {DECODER_SCENES.length} Tokyo scenes.
            </p>
          </div>
          <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] self-start sm:self-auto">
            {decodedInScene} / {scene.items.length} decoded in scene
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {DECODER_SCENES.map((s) => {
            const active = s.id === scene.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => selectScene(s.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-vermilion text-white border-vermilion'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {s.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        {/* Interactive Scene Board */}
        <div
          className="min-w-0 rounded-3xl border border-[var(--border-subtle)] overflow-hidden p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-sm"
          style={{
            background: `radial-gradient(circle at 20% 20%, ${scene.themeColor}22, transparent 60%), var(--bg-card)`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: scene.themeColor }}
            >
              {scene.badge}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">{scene.subtitle}</span>
          </div>

          {/* Responsive Sign Grid (never overlaps) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scene.items.map((item) => {
              const active = item.id === selectedItem.id;
              const isDecoded = !!decodedIds[item.id];
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selectSign(item)}
                  className={`relative min-w-0 px-4 py-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-vermilion text-white border-white shadow-lg ring-4 ring-vermilion/25'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-vermilion'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-kana text-lg sm:text-xl font-bold leading-snug break-words">
                      {item.japanese}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        active ? 'text-white/85' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {isDecoded ? `${item.romaji} · ${item.meaning}` : `${item.syllables.length} syllables`}
                    </div>
                  </div>

                  {isDecoded && (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          <div className="text-[11px] text-[var(--text-secondary)] text-center">
            Tap any sign in the scene to inspect its Katakana syllables
          </div>
        </div>

        {/* Syllable Breakdown Panel */}
        <div className="min-w-0 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-vermilion">
                Selected Sign
              </span>
              <h2 className="font-kana text-3xl font-bold mt-1">{selectedItem.japanese}</h2>
            </div>

            <button
              type="button"
              onClick={() => audioEngine.speak(selectedItem.japanese)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-vermilion/10 text-vermilion text-xs font-bold hover:bg-vermilion hover:text-white transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              Play Audio
            </button>
          </div>

          {/* Flip-Tile Syllable Breakdown */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Tap each tile to decode syllable-by-syllable
              </span>
              <button
                type="button"
                onClick={revealAll}
                className="text-xs font-semibold text-vermilion hover:underline"
              >
                Reveal All
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedItem.syllables.map((syl, idx) => {
                const flipped = !!revealedSyllables[idx];
                return (
                  <motion.button
                    key={`${selectedItem.id}-${idx}`}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => toggleSyllable(idx, syl.kana)}
                    className={`min-w-[54px] h-16 px-3 rounded-2xl border flex flex-col items-center justify-center transition-colors ${
                      flipped
                        ? 'bg-indigo-ink/10 border-indigo-ink/40'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-vermilion/50'
                    }`}
                  >
                    <span className="font-kana text-xl font-bold">{syl.kana}</span>
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {flipped ? syl.romaji : '?'}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Root & Meaning Card */}
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <Sparkles className="w-3.5 h-3.5 text-vermilion" />
              Mora Pronunciation &amp; Root
            </div>
            <p className="text-sm font-bold">
              {selectedItem.romaji} — <span className="font-normal">{selectedItem.meaning}</span>
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Origin: {selectedItem.englishRoot}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={selectNextSign}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:border-vermilion/60 transition-colors"
            >
              Next Sign
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
