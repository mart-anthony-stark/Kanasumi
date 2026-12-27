'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  MapPin,
  MessageCircle,
  Play,
  Search,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { SAMPLE_CONVERSATIONS } from '@/data/conversations';
import { getTurnBreakdown } from '@/data/breakdowns';
import { audioEngine } from '@/lib/audio';
import { updateQueryParams } from '@/lib/navigation';
import { WordBreakdownModal, type BreakdownModalItem } from './WordBreakdownModal';
import type { ConversationCategory, SampleConversation } from '@/types/kana';

const CONVERSATION_CATEGORIES: ('All' | ConversationCategory)[] = [
  'All',
  'Greetings',
  'Everyday',
  'Food & Cafe',
  'Travel',
  'Shopping',
];

export function ConversationsDirectory() {
  const searchParams = useSearchParams();
  const selectedId = searchParams.get('conv');
  const openedViaPushRef = useRef(false);

  const [category, setCategory] = useState<'All' | ConversationCategory>('All');
  const [search, setSearch] = useState('');
  const [recallMode, setRecallMode] = useState(false);
  const [revealedTurns, setRevealedTurns] = useState<Record<string, boolean>>({});
  const [playingTurnIndex, setPlayingTurnIndex] = useState<number | null>(null);
  const [selectedTurnIndex, setSelectedTurnIndex] = useState<number | null>(null);
  const isPlayingAllRef = useRef(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SAMPLE_CONVERSATIONS.filter((conv) => {
      if (category !== 'All' && conv.category !== category) return false;
      if (!q) return true;
      return (
        conv.title.toLowerCase().includes(q) ||
        conv.japaneseTitle.toLowerCase().includes(q) ||
        conv.summary.toLowerCase().includes(q) ||
        conv.turns.some(
          (t) =>
            t.japanese.toLowerCase().includes(q) ||
            t.romaji.toLowerCase().includes(q) ||
            t.english.toLowerCase().includes(q)
        )
      );
    });
  }, [category, search]);

  const selectedConversation: SampleConversation | null = useMemo(
    () => SAMPLE_CONVERSATIONS.find((c) => c.id === selectedId) ?? null,
    [selectedId]
  );

  const stopPlayback = () => {
    isPlayingAllRef.current = false;
    setPlayingTurnIndex(null);
    audioEngine.stopSpeaking();
  };

  useEffect(() => {
    isPlayingAllRef.current = false;
    setPlayingTurnIndex(null);
    audioEngine.stopSpeaking();
    setRevealedTurns({});
    setSelectedTurnIndex(null);
    if (!selectedId) {
      openedViaPushRef.current = false;
    }
  }, [selectedId]);

  useEffect(() => {
    return () => {
      isPlayingAllRef.current = false;
      audioEngine.stopSpeaking();
    };
  }, []);

  const handleOpenConversation = (id: string) => {
    stopPlayback();
    setRevealedTurns({});
    if (updateQueryParams({ tab: 'conversations', conv: id }, 'push')) {
      openedViaPushRef.current = true;
    }
  };

  const handleBackToDirectory = () => {
    stopPlayback();
    if (openedViaPushRef.current) {
      openedViaPushRef.current = false;
      window.history.back();
    } else {
      updateQueryParams({ tab: 'conversations', conv: null }, 'push');
    }
  };

  const handlePlayAll = () => {
    if (!selectedConversation) return;
    if (isPlayingAllRef.current) {
      stopPlayback();
      return;
    }

    const turns = selectedConversation.turns;
    if (turns.length === 0) return;

    isPlayingAllRef.current = true;

    const playStep = (index: number) => {
      if (!isPlayingAllRef.current || index >= turns.length) {
        isPlayingAllRef.current = false;
        setPlayingTurnIndex(null);
        return;
      }
      setPlayingTurnIndex(index);
      audioEngine.speak(turns[index].japanese, undefined, () => {
        if (!isPlayingAllRef.current) return;
        setTimeout(() => {
          playStep(index + 1);
        }, 350);
      });
    };

    playStep(0);
  };

  const toggleRevealTurn = (turnId: string) => {
    setRevealedTurns((prev) => ({ ...prev, [turnId]: !prev[turnId] }));
  };

  const selectedTurnModalItem: BreakdownModalItem | null = useMemo(() => {
    if (!selectedConversation || selectedTurnIndex === null) return null;
    const turn = selectedConversation.turns[selectedTurnIndex];
    if (!turn) return null;
    return {
      id: turn.id,
      japanese: turn.japanese,
      romaji: turn.romaji,
      english: turn.english,
      speaker: turn.speaker,
      category: selectedConversation.title,
      note: turn.note,
      breakdown: getTurnBreakdown(turn),
    };
  }, [selectedConversation, selectedTurnIndex]);

  if (selectedConversation) {
    const isPlayingAll = playingTurnIndex !== null;

    return (
      <div className="space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBackToDirectory}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs sm:text-sm font-semibold hover:border-vermilion/60 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Conversations
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setRecallMode((r) => !r);
                setRevealedTurns({});
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                recallMode
                  ? 'bg-indigo-ink text-white border-indigo-ink'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
              title="Hide Romaji and English translation to practice reading Kana"
            >
              {recallMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              Active Recall
            </button>

            <button
              type="button"
              onClick={handlePlayAll}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                isPlayingAll
                  ? 'bg-indigo-ink text-white'
                  : 'bg-vermilion text-white hover:opacity-95'
              }`}
            >
              {isPlayingAll ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Play Dialogue
                </>
              )}
            </button>
          </div>
        </div>

        {/* Conversation Header Card */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-vermilion/10 text-vermilion">
              {selectedConversation.category}
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              {selectedConversation.level}
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              {selectedConversation.scriptFocus}
            </span>
          </div>

          <div className="pt-1">
            <div className="font-kana text-sm font-semibold text-vermilion">
              {selectedConversation.japaneseTitle}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {selectedConversation.title}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[var(--text-secondary)] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-vermilion" />
            <span>{selectedConversation.setting}</span>
          </p>
        </div>

        {/* Dialogue Turns */}
        <div className="space-y-3">
          {selectedConversation.turns.map((turn, idx) => {
            const isRight = turn.side === 'right';
            const isHidden = recallMode && !revealedTurns[turn.id];
            const isActiveTurn = playingTurnIndex === idx;

            return (
              <motion.div
                key={turn.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`flex ${isRight ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  onClick={() => {
                    stopPlayback();
                    audioEngine.speak(turn.japanese);
                    if (recallMode) toggleRevealTurn(turn.id);
                  }}
                  className={`w-full max-w-xl min-w-0 cursor-pointer rounded-3xl border p-4 sm:p-5 space-y-2 transition-all ${
                    isActiveTurn
                      ? 'border-vermilion ring-2 ring-vermilion/25 bg-[var(--bg-card)]'
                      : isRight
                      ? 'border-vermilion/25 bg-vermilion/[0.04] hover:border-vermilion/60'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-vermilion/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isRight ? 'text-vermilion' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {turn.speaker}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stopPlayback();
                          setSelectedTurnIndex(idx);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-vermilion hover:bg-vermilion/10 text-[11px] font-semibold transition-colors"
                        aria-label={`Word breakdown for ${turn.speaker}`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Breakdown
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stopPlayback();
                          audioEngine.speak(turn.japanese);
                        }}
                        className="p-1.5 rounded-lg bg-vermilion/10 text-vermilion hover:bg-vermilion hover:text-white transition-colors"
                        aria-label={`Listen to ${turn.speaker}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="font-kana text-lg sm:text-xl font-bold leading-relaxed break-words">
                    {turn.japanese}
                  </div>

                  {isHidden ? (
                    <div className="py-1.5 px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      Tap bubble to reveal romaji &amp; meaning
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-semibold text-vermilion">
                        {turn.romaji}
                      </div>
                      <div className="text-xs sm:text-sm text-[var(--text-primary)]">
                        {turn.english}
                      </div>
                    </div>
                  )}

                  {turn.note && !isHidden && (
                    <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-wash shrink-0 mt-0.5" />
                      <span>{turn.note}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <WordBreakdownModal
          item={selectedTurnModalItem}
          onClose={() => setSelectedTurnIndex(null)}
          hasPrev={selectedTurnIndex !== null && selectedTurnIndex > 0}
          hasNext={
            selectedTurnIndex !== null &&
            selectedTurnIndex < selectedConversation.turns.length - 1
          }
          onPrev={() => {
            if (selectedTurnIndex !== null && selectedTurnIndex > 0) {
              setSelectedTurnIndex(selectedTurnIndex - 1);
            }
          }}
          onNext={() => {
            if (
              selectedTurnIndex !== null &&
              selectedTurnIndex < selectedConversation.turns.length - 1
            ) {
              setSelectedTurnIndex(selectedTurnIndex + 1);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Directory Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CONVERSATION_CATEGORIES.map((cat) => {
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

        <div className="relative md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs sm:text-sm focus:outline-none focus:border-vermilion"
          />
        </div>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No sample conversations match this filter.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((conv) => (
            <motion.button
              key={conv.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => handleOpenConversation(conv.id)}
              className="text-left group min-w-0 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between gap-4 hover:border-vermilion/60 transition-all shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-vermilion/10 text-vermilion">
                    {conv.category}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {conv.turns.length} turns
                  </span>
                </div>

                <div>
                  <div className="font-kana text-sm font-semibold text-vermilion">
                    {conv.japaneseTitle}
                  </div>
                  <h3 className="text-lg font-bold tracking-tight group-hover:text-vermilion transition-colors">
                    {conv.title}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {conv.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{conv.scriptFocus}</span>
                </div>
                <span className="inline-flex items-center gap-0.5 text-vermilion group-hover:translate-x-0.5 transition-transform">
                  Open
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
