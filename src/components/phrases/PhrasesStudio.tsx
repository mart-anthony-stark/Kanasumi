'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, Eye, EyeOff, Layers, MessageSquareText, Search, Sparkles, Volume2 } from 'lucide-react';
import { COMMON_PHRASES } from '@/data/phrases';
import { SAMPLE_CONVERSATIONS } from '@/data/conversations';
import { getPhraseBreakdown } from '@/data/breakdowns';
import { audioEngine } from '@/lib/audio';
import { updateQueryParams } from '@/lib/navigation';
import { ConversationsDirectory } from './ConversationsDirectory';
import { WordBreakdownModal, type BreakdownModalItem } from './WordBreakdownModal';
import { PitchAccentBadge } from '@/components/ui/PitchAccentBadge';
import type { PhraseCategory, ScriptType } from '@/types/kana';

const CATEGORIES: ('All' | PhraseCategory)[] = [
  'All',
  'Greetings',
  'Pronouns',
  'Family & People',
  'Everyday',
  'Food & Cafe',
  'Travel',
  'Tech & Culture',
];

type StudioTab = 'phrases' | 'conversations';
type KindFilter = 'all' | 'phrases' | 'sentences';

export function PhrasesStudio() {
  const searchParams = useSearchParams();
  const convParam = searchParams.get('conv');
  const tabParam = searchParams.get('tab');
  const tab: StudioTab =
    tabParam === 'conversations' || Boolean(convParam) ? 'conversations' : 'phrases';

  const setTab = (nextTab: StudioTab) => {
    if (nextTab === 'conversations') {
      updateQueryParams({ tab: 'conversations', conv: null }, 'push');
    } else {
      updateQueryParams({ tab: null, conv: null }, 'push');
    }
  };

  const [script, setScript] = useState<ScriptType>('hiragana');
  const [category, setCategory] = useState<'All' | PhraseCategory>('All');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [search, setSearch] = useState('');
  const [recallMode, setRecallMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedPhraseId, setSelectedPhraseId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMMON_PHRASES.filter((p) => {
      if (p.script !== script) return false;
      if (category !== 'All' && p.category !== category) return false;
      if (kindFilter === 'sentences' && p.kind !== 'sentence') return false;
      if (kindFilter === 'phrases' && p.kind === 'sentence') return false;
      if (!q) return true;
      return (
        p.japanese.toLowerCase().includes(q) ||
        p.romaji.toLowerCase().includes(q) ||
        p.meaning.toLowerCase().includes(q)
      );
    });
  }, [script, category, kindFilter, search]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedIndex = useMemo(
    () => (selectedPhraseId ? filtered.findIndex((p) => p.id === selectedPhraseId) : -1),
    [filtered, selectedPhraseId]
  );

  const selectedModalItem: BreakdownModalItem | null = useMemo(() => {
    if (selectedIndex < 0 || selectedIndex >= filtered.length) return null;
    const p = filtered[selectedIndex];
    return {
      id: p.id,
      japanese: p.japanese,
      romaji: p.romaji,
      english: p.meaning,
      category: p.category,
      badge: p.kind === 'sentence' ? 'Sentence' : p.script === 'hiragana' ? 'Hiragana' : 'Katakana',
      note: p.note,
      breakdown: getPhraseBreakdown(p),
    };
  }, [filtered, selectedIndex]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Words, Phrases &amp; Conversations
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Practice real Japanese words, full sentences, and everyday dialogues in pure Kana.
          </p>
        </div>

        {/* Top-Level Mode Switcher */}
        <div className="inline-flex flex-wrap max-w-full p-1 rounded-2xl bg-[var(--bg-subtle)] self-start">
          <button
            type="button"
            onClick={() => setTab('phrases')}
            className={`relative px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              tab === 'phrases'
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {tab === 'phrases' && (
              <motion.span
                layoutId="phrases-studio-tab"
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="absolute inset-0 rounded-xl bg-[var(--bg-card)] shadow-sm"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
              <BookOpen className="w-4 h-4 shrink-0" />
              Words &amp; Sentences
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('conversations')}
            className={`relative px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              tab === 'conversations'
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {tab === 'conversations' && (
              <motion.span
                layoutId="phrases-studio-tab"
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="absolute inset-0 rounded-xl bg-[var(--bg-card)] shadow-sm"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
              <MessageSquareText className="w-4 h-4 shrink-0" />
              Conversations
              <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-vermilion/15 text-vermilion font-bold">
                {SAMPLE_CONVERSATIONS.length}
              </span>
            </span>
          </button>
        </div>
      </div>

      {tab === 'conversations' ? (
        <ConversationsDirectory />
      ) : (
        <>
          {/* Script & Type Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-2xl bg-[var(--bg-subtle)]">
              {(['hiragana', 'katakana'] as const).map((s) => {
                const active = script === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setScript(s);
                      setRevealedIds({});
                      if (s === 'katakana' && kindFilter === 'sentences') {
                        setKindFilter('all');
                      }
                    }}
                    className={`relative px-4 py-1.5 rounded-xl text-sm font-semibold capitalize transition-colors ${
                      active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="phrases-script-pill"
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

            {script === 'hiragana' && (
              <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] text-xs font-semibold">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'phrases', label: 'Words & Phrases' },
                    { id: 'sentences', label: 'Full Sentences' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setKindFilter(item.id)}
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      kindFilter === item.id
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter & Recall Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-vermilion text-white border-vermilion'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <div className="relative flex-1 min-w-0 md:w-56">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search word or meaning..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs sm:text-sm focus:outline-none focus:border-vermilion"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setRecallMode((r) => !r);
                  setRevealedIds({});
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors shrink-0 ${
                  recallMode
                    ? 'bg-indigo-ink text-white border-indigo-ink'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
                title="Hide Romaji and English meaning to test reading recall"
              >
                {recallMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                Active Recall
              </button>
            </div>
          </div>

          {/* Phrase Cards Grid */}
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-secondary)]">
              No entries match this filter. Try switching categories or clearing your search.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((phrase) => {
                const isHidden = recallMode && !revealedIds[phrase.id];
                return (
                  <motion.div
                    key={phrase.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => {
                      audioEngine.speak(phrase.japanese);
                      if (recallMode) toggleReveal(phrase.id);
                    }}
                    className="group cursor-pointer min-w-0 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between gap-3 hover:border-vermilion/60 transition-all shadow-xs"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                            {phrase.category}
                          </span>
                          {phrase.kind === 'sentence' && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-vermilion/10 text-vermilion">
                              Sentence
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPhraseId(phrase.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-vermilion hover:bg-vermilion/10 text-[11px] font-semibold transition-colors"
                            aria-label={`Word breakdown for ${phrase.japanese}`}
                          >
                            <Layers className="w-3.5 h-3.5" />
                            Breakdown
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              audioEngine.speak(phrase.japanese);
                            }}
                            className="p-1.5 rounded-lg bg-vermilion/10 text-vermilion hover:bg-vermilion hover:text-white transition-colors shrink-0"
                            aria-label={`Listen to ${phrase.japanese}`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="font-kana text-xl sm:text-2xl font-bold tracking-wide leading-snug pt-1 break-words">
                        {phrase.japanese}
                      </div>

                      {isHidden ? (
                        <div className="py-2 px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          Tap card to reveal reading &amp; meaning
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="text-sm font-semibold text-vermilion">
                              {phrase.romaji}
                            </div>
                            {phrase.pitch && <PitchAccentBadge pitch={phrase.pitch} compact />}
                          </div>
                          <div className="text-sm text-[var(--text-primary)] mt-0.5">
                            {phrase.meaning}
                          </div>
                        </div>
                      )}
                    </div>

                    {phrase.note && !isHidden && (
                      <div className="pt-2.5 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex items-start gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-wash shrink-0 mt-0.5" />
                        <span>{phrase.note}</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          <WordBreakdownModal
            item={selectedModalItem}
            onClose={() => setSelectedPhraseId(null)}
            hasPrev={selectedIndex > 0}
            hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
            onPrev={() => {
              if (selectedIndex > 0) {
                setSelectedPhraseId(filtered[selectedIndex - 1].id);
              }
            }}
            onNext={() => {
              if (selectedIndex >= 0 && selectedIndex < filtered.length - 1) {
                setSelectedPhraseId(filtered[selectedIndex + 1].id);
              }
            }}
          />
        </>
      )}
    </div>
  );
}
