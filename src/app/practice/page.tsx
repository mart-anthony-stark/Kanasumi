'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AudioLines, BookOpen, Shuffle } from 'lucide-react';
import { LookAlikeShowdown } from '@/components/practice/LookAlikeShowdown';
import { MicroSession } from '@/components/practice/MicroSession';
import { MinimalPairDrill } from '@/components/practice/MinimalPairDrill';
import { updateQueryParams } from '@/lib/navigation';
import type { KanaCategory, ScriptType } from '@/types/kana';

type PracticeTab = 'sprint' | 'lookalike' | 'pairs';

function PracticeContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const tab: PracticeTab =
    tabParam === 'lookalike' ? 'lookalike' : tabParam === 'pairs' ? 'pairs' : 'sprint';
  const scriptParam = searchParams.get('script');
  const scriptFilter: ScriptType | 'both' =
    scriptParam === 'hiragana' || scriptParam === 'katakana' ? scriptParam : 'both';
  const catParam = searchParams.get('cat');
  const categoryFilter: KanaCategory | 'all' =
    catParam === 'dakuten' || catParam === 'yoon' || catParam === 'all' ? catParam : 'gojuon';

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

        <div className="inline-flex p-1 rounded-2xl bg-[var(--bg-subtle)] self-start">
          <button
            type="button"
            onClick={() => setTab('sprint')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'sprint'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            FSRS Micro-Sprint
          </button>
          <button
            type="button"
            onClick={() => setTab('lookalike')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'lookalike'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            Look-Alike Showdown
          </button>
          <button
            type="button"
            onClick={() => setTab('pairs')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === 'pairs'
                ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <AudioLines className="w-3.5 h-3.5" />
            Minimal Pairs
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

          <MicroSession
            key={`${scriptFilter}-${categoryFilter}`}
            scriptFilter={scriptFilter}
            categoryFilter={categoryFilter}
            sessionSize={10}
          />
        </div>
      ) : tab === 'lookalike' ? (
        <LookAlikeShowdown />
      ) : (
        <MinimalPairDrill />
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
