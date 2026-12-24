'use client';

import React, { useState } from 'react';
import { BookOpen, Shuffle } from 'lucide-react';
import { LookAlikeShowdown } from '@/components/practice/LookAlikeShowdown';
import { MicroSession } from '@/components/practice/MicroSession';
import type { ScriptType } from '@/types/kana';

export default function PracticePage() {
  const [tab, setTab] = useState<'sprint' | 'lookalike'>('sprint');
  const [scriptFilter, setScriptFilter] = useState<ScriptType | 'both'>('both');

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
        </div>
      </div>

      {tab === 'sprint' ? (
        <div className="space-y-2.5 sm:space-y-4">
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

          <MicroSession key={scriptFilter} scriptFilter={scriptFilter} sessionSize={10} />
        </div>
      ) : (
        <LookAlikeShowdown />
      )}
    </div>
  );
}
