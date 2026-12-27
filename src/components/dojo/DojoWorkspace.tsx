'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Ear, EyeOff, Target, Volume2 } from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { ALL_KANA, KANA_BY_ID } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import { isCardDue } from '@/lib/fsrs';
import { updateQueryParams } from '@/lib/navigation';
import type { ScriptType, StrokeValidationResult } from '@/types/kana';
import { CalligraphyCanvas } from './CalligraphyCanvas';

export function DojoWorkspace() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('kana');

  const gojuonList = useMemo(
    () => ALL_KANA.filter((k) => k.category === 'gojuon'),
    []
  );

  const [script, setScript] = useState<ScriptType>('hiragana');
  const [selectedId, setSelectedId] = useState<string>('hira_a');
  const [blindRecall, setBlindRecall] = useState(false);
  const [listenAndDraw, setListenAndDraw] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [queueMode, setQueueMode] = useState<'all' | 'weakest'>('all');
  const { recordReview, progressMap } = useProgress();

  useEffect(() => {
    if (initialId && KANA_BY_ID[initialId]) {
      setSelectedId(initialId);
      setScript(KANA_BY_ID[initialId].script);
    }
  }, [initialId]);

  const scriptList = useMemo(() => {
    const base = gojuonList.filter((k) => k.script === script);
    if (
      selectedId &&
      KANA_BY_ID[selectedId] &&
      KANA_BY_ID[selectedId].script === script &&
      !base.some((k) => k.id === selectedId)
    ) {
      base.unshift(KANA_BY_ID[selectedId]);
    }
    if (queueMode === 'all') return base;
    const now = new Date();
    return [...base].sort((a, b) => {
      const pa = progressMap[a.id];
      const pb = progressMap[b.id];
      const dueA = pa && pa.reps > 0 && isCardDue(pa, now) ? 1 : 0;
      const dueB = pb && pb.reps > 0 && isCardDue(pb, now) ? 1 : 0;
      if (dueA !== dueB) return dueB - dueA;
      const accA = pa?.strokeAccuracy ?? 0;
      const accB = pb?.strokeAccuracy ?? 0;
      return accA - accB;
    });
  }, [gojuonList, script, selectedId, queueMode, progressMap]);

  const currentIdx = Math.max(
    0,
    scriptList.findIndex((k) => k.id === selectedId)
  );
  const character = scriptList[currentIdx] ?? scriptList[0];

  const handleValidated = async (res: StrokeValidationResult) => {
    setRevealed(true);
    const rating =
      res.score >= 85
        ? Rating.Easy
        : res.score >= 65
        ? Rating.Good
        : res.score >= 45
        ? Rating.Hard
        : Rating.Again;
    await recordReview(character.id, rating, 3000, res.score);
  };

  const stepCharacter = (delta: number) => {
    const nextIdx = (currentIdx + delta + scriptList.length) % scriptList.length;
    const next = scriptList[nextIdx];
    setSelectedId(next.id);
    setRevealed(false);
    updateQueryParams({ kana: next.id }, 'replace');
    audioEngine.speak(next.kana);
  };

  const cardProg = progressMap[character.id];

  return (
    <div className="space-y-6">
      {/* Header & Script Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calligraphy Dojo</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Draw with velocity-sensitive brush physics and validate stroke order.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)]">
            {(['hiragana', 'katakana'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setScript(s);
                  setRevealed(false);
                  const first = gojuonList.find((k) => k.script === s);
                  if (first) {
                    setSelectedId(first.id);
                    updateQueryParams({ kana: first.id }, 'replace');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  script === s
                    ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setQueueMode((m) => (m === 'all' ? 'weakest' : 'all'))}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              queueMode === 'weakest'
                ? 'bg-vermilion text-white border-vermilion'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
            title="Sort by FSRS due status and lowest brush accuracy"
          >
            <Target className="w-3.5 h-3.5" />
            {queueMode === 'weakest' ? 'Due / Weakest' : 'All Order'}
          </button>

          <button
            type="button"
            onClick={() => {
              setListenAndDraw((v) => {
                const next = !v;
                if (next) {
                  setBlindRecall(true);
                  setRevealed(false);
                  audioEngine.speak(character.kana);
                }
                return next;
              });
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              listenAndDraw
                ? 'bg-indigo-ink text-white border-indigo-ink'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
            title="Audio-only prompt: listen and draw from memory"
          >
            <Ear className="w-3.5 h-3.5" />
            Listen &amp; Draw
          </button>

          <button
            type="button"
            onClick={() => setBlindRecall((b) => !b)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              blindRecall
                ? 'bg-indigo-ink text-white border-indigo-ink'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
            title="Hide guide lines to test pure memory recall"
          >
            <EyeOff className="w-3.5 h-3.5" />
            Blind Recall
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 flex flex-col items-center gap-5 shadow-xs">
          {/* Current Character Banner */}
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={() => stepCharacter(-1)}
              className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
              aria-label="Previous character"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              {(!blindRecall || revealed) && (
                <span className="font-kana text-4xl font-bold">{character.kana}</span>
              )}
              <div className="text-left">
                <button
                  type="button"
                  onClick={() => audioEngine.speak(character.kana)}
                  className="inline-flex items-center gap-1.5 text-lg font-bold uppercase hover:text-vermilion transition-colors"
                >
                  {listenAndDraw && !revealed ? 'Listen & Draw' : character.romaji[0]}
                  <Volume2 className="w-4 h-4 text-vermilion" />
                </button>
                <p className="text-xs text-[var(--text-secondary)]">
                  {listenAndDraw && !revealed
                    ? 'Tap audio, then draw from memory'
                    : `${character.mnemonic.keyword} · Best Brush: ${cardProg?.strokeAccuracy ?? 0}%`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => stepCharacter(1)}
              className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
              aria-label="Next character"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <CalligraphyCanvas
            character={character}
            blindMode={blindRecall}
            onValidated={handleValidated}
            onNext={() => stepCharacter(1)}
          />
        </div>

        {/* Character Selector Rail */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
            Select Character ({scriptList.length})
          </h2>
          <div className="grid grid-cols-5 gap-1.5 max-h-[420px] overflow-y-auto pr-1">
            {scriptList.map((item) => {
              const active = item.id === character.id;
              const acc = progressMap[item.id]?.strokeAccuracy ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setRevealed(false);
                    updateQueryParams({ kana: item.id }, 'replace');
                    audioEngine.speak(item.kana);
                  }}
                  className={`relative h-12 rounded-xl font-kana text-lg font-bold border transition-all ${
                    active
                      ? 'bg-vermilion text-white border-vermilion shadow-xs'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-vermilion/50'
                  }`}
                >
                  {item.kana}
                  {acc > 0 && (
                    <span
                      className={`absolute bottom-0.5 right-1 text-[9px] font-sans font-semibold ${
                        active ? 'text-white/85' : acc >= 75 ? 'text-moss' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {acc}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
