'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AudioLines, BookOpen, Ear, Shuffle, SlidersHorizontal, Sparkles, Target } from 'lucide-react';
import { ALL_KANA } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { getTroubleKanaIds } from '@/lib/fsrs';
import { CustomSetBuilder } from '@/components/practice/CustomSetBuilder';
import { LookAlikeShowdown } from '@/components/practice/LookAlikeShowdown';
import { MicroSession, type MicroDrillStyle } from '@/components/practice/MicroSession';
import { MinimalPairDrill } from '@/components/practice/MinimalPairDrill';
import { ReadingTimingDrill } from '@/components/practice/ReadingTimingDrill';
import { updateQueryParams } from '@/lib/navigation';
import type { KanaCategory, ScriptType } from '@/types/kana';

type PracticeTab = 'sprint' | 'lookalike' | 'pairs' | 'timing' | 'custom';

function PracticeContent() {
  const searchParams = useSearchParams();
  const { progressMap } = useProgress();
  const tabParam = searchParams.get('tab');
  const tab: PracticeTab =
    tabParam === 'lookalike'
      ? 'lookalike'
      : tabParam === 'pairs'
        ? 'pairs'
        : tabParam === 'timing'
          ? 'timing'
          : tabParam === 'custom'
            ? 'custom'
            : 'sprint';
  const scriptParam = searchParams.get('script');
  const scriptFilter: ScriptType | 'both' =
    scriptParam === 'hiragana' || scriptParam === 'katakana' ? scriptParam : 'both';
  const catParam = searchParams.get('cat');
  const categoryFilter: KanaCategory | 'all' =
    catParam === 'dakuten' || catParam === 'yoon' || catParam === 'all' ? catParam : 'gojuon';

  const [drillStyle, setDrillStyle] = useState<MicroDrillStyle>('mixed');
  const [troubleOnly, setTroubleOnly] = useState(false);

  const allowedTroubleSet = useMemo(() => {
    const ids = ALL_KANA.filter((k) => {
      const scriptOk = scriptFilter === 'both' || k.script === scriptFilter;
      if (!scriptOk) return false;
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'dakuten') {
        return k.category === 'dakuten' || k.category === 'handakuten';
      }
      return k.category === categoryFilter;
    }).map((k) => k.id);
    return new Set(ids);
  }, [scriptFilter, categoryFilter]);

  const troubleIds = useMemo(
    () => getTroubleKanaIds(progressMap, 10, allowedTroubleSet),
    [progressMap, allowedTroubleSet]
  );

  const setTab = (next: PracticeTab) => {
    updateQueryParams({ tab: next === 'sprint' ? null : next }, 'push');
  };

  const setScriptFilter = (s: ScriptType | 'both') => {
    updateQueryParams({ script: s === 'both' ? null : s }, 'replace');
  };

  const setCategoryFilter = (c: KanaCategory | 'all') => {
    updateQueryParams({ cat: c === 'gojuon' ? null : c }, 'replace');
  };

  return (
    <div className="space-y-3 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold tracking-tight">Active Recall &amp; Interleaving</h1>
          <p className="hidden sm:block text-sm text-[var(--text-secondary)]">
            10-card FSRS micro-sprints and targeted Look-Alike Showdowns.
          </p>
        </div>

        <div className="flex flex-wrap p-1 rounded-2xl bg-[var(--bg-subtle)] self-start gap-0.5">
          <button
            type="button"
            onClick={() => setTab('sprint')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'sprint'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            FSRS Sprint
          </button>
          <button
            type="button"
            onClick={() => setTab('lookalike')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'lookalike'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            Look-Alikes
          </button>
          <button
            type="button"
            onClick={() => setTab('pairs')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'pairs'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <AudioLines className="w-3.5 h-3.5" />
            Minimal Pairs
          </button>
          <button
            type="button"
            onClick={() => setTab('timing')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'timing'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Glides, っ &amp; ー
          </button>
          <button
            type="button"
            onClick={() => setTab('custom')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'custom'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Custom Set
          </button>
        </div>
      </div>

      {tab === 'sprint' ? (
        <div className="space-y-2.5 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {(['both', 'hiragana', 'katakana'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScriptFilter(s)}
                  className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold capitalize border transition-colors ${
                    scriptFilter === s
                      ? 'bg-vermilion text-white border-vermilion'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {s === 'both' ? 'All Scripts' : s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'gojuon', label: 'Gojūon' },
                  { id: 'dakuten', label: 'Dakuten / ゜' },
                  { id: 'yoon', label: 'Yōon' },
                  { id: 'all', label: 'All Categories' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryFilter(c.id)}
                  className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors ${
                    categoryFilter === c.id
                      ? 'bg-indigo-ink text-white border-indigo-ink'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] mr-0.5">
                Drill:
              </span>
              {(
                [
                  { id: 'mixed', label: 'Mixed' },
                  { id: 'audio', label: 'Audio-First', icon: Ear },
                  { id: 'type', label: 'Type Only' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDrillStyle(d.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors ${
                    drillStyle === d.id
                      ? 'bg-[var(--bg-subtle)] border-vermilion text-vermilion'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {'icon' in d && <d.icon className="w-3 h-3" />}
                  {d.label}
                </button>
              ))}
            </div>

            {troubleIds.length > 0 && (
              <button
                type="button"
                onClick={() => setTroubleOnly((t) => !t)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors ${
                  troubleOnly
                    ? 'bg-vermilion text-white border-vermilion'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-vermilion/60'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                Trouble Kana ({troubleIds.length})
              </button>
            )}
          </div>

          <MicroSession
            key={`${scriptFilter}-${categoryFilter}-${drillStyle}-${troubleOnly ? troubleIds.join(',') : 'std'}`}
            customIds={troubleOnly && troubleIds.length > 0 ? troubleIds : undefined}
            scriptFilter={scriptFilter}
            categoryFilter={categoryFilter}
            drillStyle={drillStyle}
            title={troubleOnly && troubleIds.length > 0 ? 'Trouble Kana Sprint' : 'FSRS Micro-Sprint'}
            sessionSize={10}
          />
        </div>
      ) : tab === 'lookalike' ? (
        <LookAlikeShowdown />
      ) : tab === 'pairs' ? (
        <MinimalPairDrill />
      ) : tab === 'timing' ? (
        <ReadingTimingDrill />
      ) : (
        <CustomSetBuilder />
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
      }
    >
      <PracticeContent />
    </Suspense>
  );
}
