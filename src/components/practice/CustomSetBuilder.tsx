'use client';

import React, { useMemo, useState } from 'react';
import { Check, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ALL_KANA, DAKUTEN_ROWS, GOJUON_ROWS, YOON_ROWS } from '@/data';
import { MicroSession, type MicroDrillStyle } from '@/components/practice/MicroSession';
import type { ScriptType } from '@/types/kana';

interface LookAlikeCluster {
  id: string;
  label: string;
  kanaIds: string[];
}

const CURATED_CLUSTERS: LookAlikeCluster[] = [
  {
    id: 'kata_shi_tsu_so_n',
    label: 'シ / ツ / ソ / ン',
    kanaIds: ['kata_shi', 'kata_tsu', 'kata_so', 'kata_n'],
  },
  {
    id: 'hira_nu_me_ne_wa_re',
    label: 'ぬ / め / ね / わ / れ',
    kanaIds: ['hira_nu', 'hira_me', 'hira_ne', 'hira_wa', 'hira_re'],
  },
  {
    id: 'hira_sa_ki_chi_ra',
    label: 'さ / き / ち / ら',
    kanaIds: ['hira_sa', 'hira_ki', 'hira_chi', 'hira_ra'],
  },
  {
    id: 'kata_a_ma_ya_ka',
    label: 'ア / マ / ヤ / カ',
    kanaIds: ['kata_a', 'kata_ma', 'kata_ya', 'kata_ka'],
  },
  {
    id: 'kata_ku_ke_ta_nu_fu_wa_u',
    label: 'ク / ケ / タ / ヌ / フ / ワ / ウ',
    kanaIds: ['kata_ku', 'kata_ke', 'kata_ta', 'kata_nu', 'kata_fu', 'kata_wa', 'kata_u'],
  },
];

export function CustomSetBuilder() {
  const [script, setScript] = useState<ScriptType | 'both'>('hiragana');
  const [selectedRows, setSelectedRows] = useState<string[]>(['a', 'ka']);
  const [selectedClusters, setSelectedClusters] = useState<string[]>([]);
  const [drillStyle, setDrillStyle] = useState<MicroDrillStyle>('mixed');
  const [activeIds, setActiveIds] = useState<string[] | null>(null);

  const toggleRow = (row: string) => {
    setSelectedRows((prev) =>
      prev.includes(row) ? prev.filter((r) => r !== row) : [...prev, row]
    );
  };

  const toggleCluster = (clusterId: string) => {
    setSelectedClusters((prev) =>
      prev.includes(clusterId) ? prev.filter((c) => c !== clusterId) : [...prev, clusterId]
    );
  };

  const customIds = useMemo(() => {
    const idSet = new Set<string>();
    for (const k of ALL_KANA) {
      if (script !== 'both' && k.script !== script) continue;
      if (selectedRows.includes(k.row)) {
        idSet.add(k.id);
      }
    }
    for (const cid of selectedClusters) {
      const cluster = CURATED_CLUSTERS.find((c) => c.id === cid);
      if (cluster) {
        cluster.kanaIds.forEach((id) => idSet.add(id));
      }
    }
    return Array.from(idSet);
  }, [script, selectedRows, selectedClusters]);

  const handleLaunch = () => {
    if (customIds.length === 0) return;
    const shuffled = [...customIds].sort(() => Math.random() - 0.5);
    setActiveIds(shuffled.slice(0, Math.min(15, shuffled.length)));
  };

  if (activeIds) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            Custom Set ({activeIds.length} characters · {drillStyle})
          </span>
          <button
            type="button"
            onClick={() => setActiveIds(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold hover:border-vermilion/60"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Edit Custom Set
          </button>
        </div>

        <MicroSession
          key={activeIds.join(',') + drillStyle}
          customIds={activeIds}
          drillStyle={drillStyle}
          title="Custom Focused Sprint"
        />
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-7 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-vermilion" />
            Build a Focused Practice Set
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Pin specific rows or look-alike clusters for a targeted micro-sprint.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] self-start">
          {(['hiragana', 'katakana', 'both'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScript(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                script === s
                  ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {s === 'both' ? 'Both' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Gojūon Rows */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Gojūon Rows
          </span>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSelectedRows([...GOJUON_ROWS])}
              className="text-vermilion font-semibold hover:underline"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRows([]);
                setSelectedClusters([]);
              }}
              className="text-[var(--text-secondary)] hover:underline"
            >
              Clear
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {GOJUON_ROWS.map((row) => {
            const active = selectedRows.includes(row);
            return (
              <button
                key={row}
                type="button"
                onClick={() => toggleRow(row)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1 ${
                  active
                    ? 'bg-vermilion text-white border-vermilion'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {active && <Check className="w-3 h-3" />}
                {row}-row
              </button>
            );
          })}
        </div>
      </div>

      {/* Dakuten & Yōon Rows */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">
          Dakuten &amp; Yōon Rows
        </span>
        <div className="flex flex-wrap gap-1.5">
          {[...DAKUTEN_ROWS, ...YOON_ROWS].map((row) => {
            const active = selectedRows.includes(row);
            return (
              <button
                key={row}
                type="button"
                onClick={() => toggleRow(row)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1 ${
                  active
                    ? 'bg-indigo-ink text-white border-indigo-ink'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {active && <Check className="w-3 h-3" />}
                {row}
              </button>
            );
          })}
        </div>
      </div>

      {/* Curated Look-Alike Clusters */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">
          Look-Alike Clusters
        </span>
        <div className="flex flex-wrap gap-2">
          {CURATED_CLUSTERS.map((cluster) => {
            const active = selectedClusters.includes(cluster.id);
            return (
              <button
                key={cluster.id}
                type="button"
                onClick={() => toggleCluster(cluster.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-kana font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-moss text-white border-moss'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {active && <Check className="w-3 h-3" />}
                {cluster.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Drill Style & Launch */}
      <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">Mode:</span>
          {(
            [
              { id: 'mixed', label: 'Mixed' },
              { id: 'audio', label: 'Audio-First' },
              { id: 'type', label: 'Type Only' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setDrillStyle(m.id)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                drillStyle === m.id
                  ? 'bg-[var(--bg-subtle)] border-vermilion text-vermilion'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={customIds.length === 0}
          onClick={handleLaunch}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-vermilion text-white text-sm font-semibold hover:opacity-95 disabled:opacity-40 transition-opacity"
        >
          <Play className="w-4 h-4 fill-current" />
          Start Set ({customIds.length} kana)
        </button>
      </div>
    </div>
  );
}
