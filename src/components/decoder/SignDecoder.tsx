'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Volume2 } from 'lucide-react';
import { DECODER_SCENES } from '@/data/scenes';
import { audioEngine } from '@/lib/audio';
import type { DecoderItem } from '@/types/kana';

export function SignDecoder() {
  const [sceneId, setSceneId] = useState(DECODER_SCENES[0].id);
  const [selectedItem, setSelectedItem] = useState<DecoderItem>(DECODER_SCENES[0].items[0]);
  const [revealedSyllables, setRevealedSyllables] = useState<Record<number, boolean>>({});

  const scene = useMemo(
    () => DECODER_SCENES.find((s) => s.id === sceneId) ?? DECODER_SCENES[0],
    [sceneId]
  );

  const selectScene = (id: string) => {
    setSceneId(id);
    const next = DECODER_SCENES.find((s) => s.id === id) ?? DECODER_SCENES[0];
    setSelectedItem(next.items[0]);
    setRevealedSyllables({});
  };

  const selectSign = (item: DecoderItem) => {
    setSelectedItem(item);
    setRevealedSyllables({});
    audioEngine.speak(item.japanese);
  };

  const toggleSyllable = (idx: number, kana: string) => {
    setRevealedSyllables((prev) => ({ ...prev, [idx]: !prev[idx] }));
    if (kana !== 'ー') {
      audioEngine.speak(kana);
    }
  };

  const revealAll = () => {
    const all: Record<number, boolean> = {};
    selectedItem.syllables.forEach((_, idx) => {
      all[idx] = true;
    });
    setRevealedSyllables(all);
    audioEngine.speak(selectedItem.japanese);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Real-World Sign & Menu Decoder</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Decode Japanese loanwords (gairaigo) syllable by syllable inside illustrated Tokyo scenes.
          </p>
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
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {s.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        {/* Interactive Illustrated Scene */}
        <div
          className="relative h-[360px] rounded-3xl border border-[var(--border-subtle)] overflow-hidden p-6 flex flex-col justify-between shadow-sm"
          style={{
            background: `radial-gradient(circle at 20% 20%, ${scene.themeColor}22, transparent 60%), var(--bg-card)`,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: scene.themeColor }}
            >
              {scene.badge}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">{scene.subtitle}</span>
          </div>

          {/* Neon / Wooden Sign Hotspots */}
          <div className="relative flex-1 my-3">
            {scene.items.map((item) => {
              const active = item.id === selectedItem.id;
              return (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => selectSign(item)}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-4 py-2.5 rounded-2xl border-2 font-kana text-lg sm:text-xl font-bold shadow-md transition-all ${
                    active
                      ? 'bg-vermilion text-white border-white shadow-lg ring-4 ring-vermilion/25'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-vermilion'
                  }`}
                >
                  {item.japanese}
                </motion.button>
              );
            })}
          </div>

          <div className="text-[11px] text-[var(--text-secondary)] text-center">
            Tap any sign in the scene to inspect its Katakana syllables
          </div>
        </div>

        {/* Syllable Breakdown Panel */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-5 shadow-sm">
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
              Mora Pronunciation & Root
            </div>
            <p className="text-sm font-bold">
              {selectedItem.romaji} — <span className="font-normal">{selectedItem.meaning}</span>
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Origin: {selectedItem.englishRoot}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
