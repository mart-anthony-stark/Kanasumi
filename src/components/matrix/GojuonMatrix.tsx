'use client';

import React, { useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import {
  DAKUTEN_ROWS,
  getKanaByScriptAndCategory,
  GOJUON_ROWS,
  KANA_BY_ID,
  VOWEL_COLUMNS,
  YOON_ROWS,
} from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import { updateQueryParams } from '@/lib/navigation';
import type { KanaCategory, KanaCharacter, ScriptType } from '@/types/kana';
import { KanaDetailModal } from './KanaDetailModal';

const CATEGORY_TABS: { id: KanaCategory; label: string }[] = [
  { id: 'gojuon', label: 'Basic Gojūon' },
  { id: 'dakuten', label: 'Dakuten & Handakuten' },
  { id: 'yoon', label: 'Yōon Digraphs' },
];

export function GojuonMatrix() {
  const searchParams = useSearchParams();
  const scriptParam = searchParams.get('script');
  const categoryParam = searchParams.get('category');
  const kanaParam = searchParams.get('kana');

  const script: ScriptType = scriptParam === 'katakana' ? 'katakana' : 'hiragana';
  const category: KanaCategory =
    categoryParam === 'dakuten' || categoryParam === 'yoon' ? categoryParam : 'gojuon';
  const selected = kanaParam ? KANA_BY_ID[kanaParam] ?? null : null;
  const openedViaPushRef = useRef(false);

  const { getMastery } = useProgress();

  const setScript = (s: ScriptType) => {
    updateQueryParams({ script: s === 'hiragana' ? null : s }, 'replace');
  };

  const setCategory = (c: KanaCategory) => {
    updateQueryParams({ category: c === 'gojuon' ? null : c }, 'replace');
  };

  const openModal = (char: KanaCharacter) => {
    audioEngine.speak(char.kana);
    if (updateQueryParams({ kana: char.id }, 'push')) {
      openedViaPushRef.current = true;
    }
  };

  const closeModal = () => {
    if (openedViaPushRef.current) {
      openedViaPushRef.current = false;
      window.history.back();
    } else {
      updateQueryParams({ kana: null }, 'replace');
    }
  };

  const items = useMemo(
    () => getKanaByScriptAndCategory(script, category),
    [script, category]
  );

  const rows = useMemo(() => {
    if (category === 'gojuon') return [...GOJUON_ROWS];
    if (category === 'dakuten') return [...DAKUTEN_ROWS];
    return [...YOON_ROWS];
  }, [category]);

  const columns = useMemo(
    () => (category === 'yoon' ? (['a', 'u', 'o'] as const) : VOWEL_COLUMNS),
    [category]
  );

  const cellMap = useMemo(() => {
    const map = new Map<string, KanaCharacter>();
    for (const item of items) {
      map.set(`${item.row}:${item.column}`, item);
    }
    return map;
  }, [items]);

  const orderedItems = useMemo(() => {
    const list: KanaCharacter[] = [];
    for (const row of rows) {
      for (const col of columns) {
        const char = cellMap.get(`${row}:${col}`);
        if (char) list.push(char);
      }
    }
    return list;
  }, [rows, columns, cellMap]);

  const selectedIndex = selected
    ? orderedItems.findIndex((item) => item.id === selected.id)
    : -1;
  const hasPrev = selectedIndex > 0;
  const hasNext = selectedIndex >= 0 && selectedIndex < orderedItems.length - 1;

  const navigateTo = (index: number) => {
    const target = orderedItems[index];
    if (!target) return;
    audioEngine.speak(target.kana);
    updateQueryParams({ kana: target.id }, 'replace');
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Script Switcher with shared-element pill */}
        <div className="inline-flex p-1 rounded-2xl bg-[var(--bg-subtle)] self-start">
          {(['hiragana', 'katakana'] as const).map((s) => {
            const active = script === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setScript(s)}
                className={`relative px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-colors ${
                  active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="matrix-script-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-[var(--bg-card)] shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="font-kana">{s === 'hiragana' ? 'あ' : 'ア'}</span>
                  {s}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
                  active
                    ? 'bg-vermilion text-white border-vermilion shadow-sm'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mastery Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)]" />
          Unlearned
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-wash/30 border border-amber-wash" />
          Learning
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-indigo-ink/25 border border-indigo-ink" />
          Mastered
        </span>
        <span className="ml-auto hidden sm:inline">
          Tap any cell for audio + Mnemonic Morphing Card
        </span>
      </div>

      {/* Living Matrix Grid */}
      <div className="space-y-2.5">
        {rows.map((row) => (
          <div
            key={row}
            className={`grid gap-2.5 ${
              columns.length === 3 ? 'grid-cols-3 max-w-xl' : 'grid-cols-5'
            }`}
          >
            {columns.map((col) => {
              const char = cellMap.get(`${row}:${col}`);
              if (!char) {
                return (
                  <div
                    key={`${row}:${col}`}
                    className="h-20 sm:h-24 rounded-2xl border border-dashed border-[var(--border-subtle)] opacity-35"
                  />
                );
              }

              const mastery = getMastery(char.id);
              const auraClass =
                mastery === 'mastered'
                  ? 'bg-indigo-ink/10 border-indigo-ink/40 dark:bg-indigo-ink/25'
                  : mastery === 'learning'
                  ? 'bg-amber-wash/12 border-amber-wash/45'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)]';

              return (
                <motion.button
                  key={`${char.row}-${char.column}`}
                  layout
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => openModal(char)}
                  className={`group relative h-20 sm:h-24 rounded-2xl border p-2 flex flex-col items-center justify-center transition-colors shadow-xs hover:border-vermilion/60 ${auraClass}`}
                >
                  <motion.span
                    key={char.id}
                    initial={{ opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="font-kana text-2xl sm:text-3xl font-bold leading-none"
                  >
                    {char.kana}
                  </motion.span>
                  <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[var(--text-secondary)]">
                    {char.romaji[0]}
                  </span>

                  <Volume2 className="w-3 h-3 absolute top-2 right-2 opacity-0 group-hover:opacity-70 text-vermilion transition-opacity" />
                </motion.button>
              );
            })}
          </div>
        ))}
      </div>

      <KanaDetailModal
        character={selected}
        onClose={closeModal}
        onSelectCharacter={(c) => {
          updateQueryParams(
            {
              script: c.script === 'hiragana' ? null : c.script,
              kana: c.id,
            },
            'replace'
          );
        }}
        hasPrev={hasPrev}
        hasNext={hasNext}
        onPrev={() => navigateTo(selectedIndex - 1)}
        onNext={() => navigateTo(selectedIndex + 1)}
      />
    </div>
  );
}
