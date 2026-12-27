'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, EyeOff, Volume2 } from 'lucide-react';
import { Rating } from 'ts-fsrs';
import { ALL_KANA, KANA_BY_ID } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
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
  const { recordReview, progressMap } = useProgress();

  useEffect(() => {
    if (initialId && KANA_BY_ID[initialId]) {
      setSelectedId(initialId);
      setScript(KANA_BY_ID[initialId].script);
    }
  }, [initialId]);

  const scriptList = useMemo(
    () => gojuonList.filter((k) => k.script === script),
    [gojuonList, script]
  );

  const currentIdx = Math.max(
    0,
    scriptList.findIndex((k) => k.id === selectedId)
  );
  const character = scriptList[currentIdx] ?? scriptList[0];

  const handleValidated = async (res: StrokeValidationResult) => {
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

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)]">
            {(['hiragana', 'katakana'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setScript(s);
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
              {!blindRecall && (
                <span className="font-kana text-4xl font-bold">{character.kana}</span>
              )}
              <div className="text-left">
                <button
                  type="button"
                  onClick={() => audioEngine.speak(character.kana)}
                  className="inline-flex items-center gap-1.5 text-lg font-bold uppercase hover:text-vermilion transition-colors"
                >
                  {character.romaji[0]}
                  <Volume2 className="w-4 h-4 text-vermilion" />
                </button>
                <p className="text-xs text-[var(--text-secondary)]">
                  {character.mnemonic.keyword} · Best Brush: {cardProg?.strokeAccuracy ?? 0}%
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
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    audioEngine.speak(item.kana);
                  }}
                  className={`h-12 rounded-xl font-kana text-lg font-bold border transition-all ${
                    active
                      ? 'bg-vermilion text-white border-vermilion shadow-xs'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-vermilion/50'
                  }`}
                >
                  {item.kana}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
