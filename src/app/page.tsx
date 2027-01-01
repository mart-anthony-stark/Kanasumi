'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Grid3X3,
  Hash,
  Keyboard,
  Languages,
  MessageSquareText,
  PenTool,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { getQuickStartStarterIds } from '@/data';
import { ROADMAP_STAGES } from '@/data/roadmap';
import { useProgress } from '@/context/ProgressContext';
import { MicroSession } from '@/components/practice/MicroSession';

const MODES = [
  {
    href: '/roadmap',
    title: 'Zero-to-Master Roadmap',
    desc: 'Guided 16-stage illustrated road from your first 5 vowels to full Hiragana & Katakana mastery.',
    icon: Compass,
    accent: 'text-vermilion bg-vermilion/10',
  },
  {
    href: '/matrix',
    title: 'Living Gojūon Matrix',
    desc: 'Hiragana ↔ Katakana layout morphing, mastery watercolor aura, & Mnemonic Morphing Cards.',
    icon: Grid3X3,
    accent: 'text-indigo-ink dark:text-blue-300 bg-indigo-ink/10',
  },
  {
    href: '/practice',
    title: 'FSRS Sprint & Look-Alikes',
    desc: 'Science-backed spaced repetition sprints + interleaving drills for シ/ツ, ソ/ン, さ/ち.',
    icon: BookOpen,
    accent: 'text-vermilion bg-vermilion/10',
  },
  {
    href: '/dojo',
    title: 'Calligraphy Dojo',
    desc: 'Velocity-sensitive brush physics, animated ghost stroke guides, and geometric grading.',
    icon: PenTool,
    accent: 'text-moss bg-moss/10',
  },
  {
    href: '/typing',
    title: 'KanaType Sprint',
    desc: 'Monkeytype-style flow typing with live KPM, accuracy tracking, hints, and trouble-kana drills.',
    icon: Keyboard,
    accent: 'text-vermilion bg-vermilion/10',
  },
  {
    href: '/arcade',
    title: 'Kana Rush Arcade',
    desc: 'Shatter falling wooden emas by typing Romaji before they cross the line.',
    icon: Zap,
    accent: 'text-amber-wash bg-amber-wash/15',
  },
  {
    href: '/decoder',
    title: 'Real-World Sign Decoder',
    desc: 'Decode Katakana menus, metro signs, and arcade marquees syllable by syllable.',
    icon: Languages,
    accent: 'text-purple-600 dark:text-purple-300 bg-purple-500/10',
  },
  {
    href: '/phrases',
    title: 'Words, Phrases & Dialogues',
    desc: 'Practice everyday words, pronouns, family terms, phrases, full sentences, and sample conversations in pure Kana.',
    icon: MessageSquareText,
    accent: 'text-vermilion bg-vermilion/10',
  },
  {
    href: '/numbers',
    title: 'Japanese Numbers & Hiragana',
    desc: 'Learn 0–10,000+, see how numbers combine step-by-step, and master irregular sound changes.',
    icon: Hash,
    accent: 'text-indigo-ink dark:text-blue-300 bg-indigo-ink/10',
  },
];

export default function HomePage() {
  const { stats, roadmapProgress, hydrated } = useProgress();
  const [quickStartOpen, setQuickStartOpen] = useState(false);
  const starterIds = getQuickStartStarterIds();
  const roadmapDone = roadmapProgress.completedStageIds.length;
  const roadmapTotal = ROADMAP_STAGES.length;

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-10 shadow-sm relative overflow-hidden">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vermilion/10 text-vermilion text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            Zero-Friction Cognitive Kana Mastery
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Master Hiragana & Katakana through{' '}
            <span className="text-vermilion">motion &amp; touch</span>.
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            KanaSumi pairs FSRS spaced repetition with calligraphic brush physics, dual-coding
            visual morphing mnemonics, and reflex typing drills—no sign-up wall required.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-vermilion text-white font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
            >
              <Compass className="w-4 h-4" />
              {hydrated && roadmapDone > 0
                ? `Continue Roadmap (${roadmapDone}/${roadmapTotal})`
                : 'Start Guided Roadmap (Zero → Master)'}
            </Link>

            <button
              type="button"
              onClick={() => setQuickStartOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-semibold text-sm hover:border-vermilion/60 transition-colors"
            >
              <Play className="w-4 h-4" />
              {quickStartOpen ? 'Hide 5-Kana Quick Start' : '5-Kana Quick Start (あいうえお)'}
            </button>

            <Link
              href="/matrix"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-semibold text-sm hover:border-vermilion/60 transition-colors"
            >
              Explore Living Matrix
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Live Mastery Progress Strip */}
        <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <span className="text-xs text-[var(--text-secondary)] block">Characters Seen</span>
            <span className="text-2xl font-bold">
              {hydrated ? stats.learnedCount : '—'}{' '}
              <span className="text-xs font-normal text-[var(--text-secondary)]">
                / {stats.totalCount}
              </span>
            </span>
          </div>
          <div>
            <span className="text-xs text-[var(--text-secondary)] block">Mastered (FSRS)</span>
            <span className="text-2xl font-bold text-indigo-ink dark:text-blue-300">
              {hydrated ? stats.masteredCount : '—'}
            </span>
          </div>
          <div>
            <span className="text-xs text-[var(--text-secondary)] block">Due for Review</span>
            <span className="text-2xl font-bold text-vermilion">
              {hydrated ? stats.dueCount : '—'}
            </span>
          </div>
          <div>
            <span className="text-xs text-[var(--text-secondary)] block">Learning Method</span>
            <span className="text-sm font-semibold block mt-1">FSRS + Dual-Coding</span>
          </div>
        </div>
      </section>

      {/* Immediate 5-Character Interactive Lesson */}
      {quickStartOpen && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <MicroSession
            customIds={starterIds}
            title="Quick-Start: First 5 Vowels (あいうえお)"
            nextHref="/practice"
            nextLabel="Continue to Practice"
          />
        </motion.section>
      )}

      {/* Interactive Modes Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold tracking-tight">Interactive Learning Modes</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODES.map(({ href, title, desc, icon: Icon, accent }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 flex flex-col justify-between gap-4 hover:border-vermilion/60 hover:-translate-y-0.5 transition-all shadow-xs"
            >
              <div className="space-y-3">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base group-hover:text-vermilion transition-colors">
                  {title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {desc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-vermilion">
                Open Mode <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Credits Section */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xs">
        <h2 className="text-base font-bold tracking-tight mb-2">Credits</h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          Designed and developed by <strong className="text-[var(--text-primary)]">Mart Salazar</strong>.
          Spaced repetition scheduling powered by <span className="font-medium">ts-fsrs</span>, calligraphic
          brush rendering by <span className="font-medium">perfect-freehand</span>, and motion physics by{' '}
          <span className="font-medium">Framer Motion</span>.
        </p>
      </section>
    </div>
  );
}
