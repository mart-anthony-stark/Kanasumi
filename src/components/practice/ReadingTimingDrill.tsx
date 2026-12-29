'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RotateCcw, Sparkles, Volume2, XCircle } from 'lucide-react';
import { audioEngine } from '@/lib/audio';

type TimingCategory = 'all' | 'yoon' | 'sokuon' | 'long';

interface TimingItem {
  id: string;
  category: Exclude<TimingCategory, 'all'>;
  target: string;
  targetRomaji: string;
  meaning: string;
  distractor: string;
  distractorRomaji: string;
  distractorMeaning: string;
  tip: string;
}

const TIMING_ITEMS: TimingItem[] = [
  // Yōon (Glides vs Full-size)
  {
    id: 'yoon_kyo',
    category: 'yoon',
    target: 'きょ',
    targetRomaji: 'kyo',
    meaning: '1-beat glide (e.g. きょう = today)',
    distractor: 'きよ',
    distractorRomaji: 'kiyo',
    distractorMeaning: '2 separate beats (ki-yo)',
    tip: 'Small ょ blends into き in a single beat (kyo), whereas full-size よ takes two beats (ki-yo).',
  },
  {
    id: 'yoon_ryuu',
    category: 'yoon',
    target: 'りゅう',
    targetRomaji: 'ryū',
    meaning: 'dragon',
    distractor: 'りゆう',
    distractorRomaji: 'riyū',
    distractorMeaning: 'reason',
    tip: 'りゅう (ryū, dragon) starts with a 1-beat glide; りゆう (riyū, reason) pronounces り and ゆ separately.',
  },
  {
    id: 'yoon_sha',
    category: 'yoon',
    target: 'しゃしん',
    targetRomaji: 'shashin',
    meaning: 'photograph',
    distractor: 'しやしん',
    distractorRomaji: 'shiyashin',
    distractorMeaning: '(2-beat shi-ya)',
    tip: 'Small ゃ turns し into "sha" (1 mora) instead of "shi-ya" (2 morae).',
  },
  {
    id: 'yoon_jiyuu',
    category: 'yoon',
    target: 'じゆう',
    targetRomaji: 'jiyū',
    meaning: 'freedom',
    distractor: 'じゅう',
    distractorRomaji: 'jū',
    distractorMeaning: 'ten / gun',
    tip: 'Full-size ゆ keeps two distinct beats (ji-yū, freedom), unlike small ゅ in じゅう (jū, ten).',
  },
  {
    id: 'yoon_ocha',
    category: 'yoon',
    target: 'おちゃ',
    targetRomaji: 'ocha',
    meaning: 'green tea',
    distractor: 'おちや',
    distractorRomaji: 'ochiya',
    distractorMeaning: '(2-beat chi-ya)',
    tip: 'Small ゃ fuses with ち to form "cha" in おちゃ (ocha).',
  },

  // Sokuon (Small っ / ッ double consonants)
  {
    id: 'sok_katta',
    category: 'sokuon',
    target: 'かった',
    targetRomaji: 'katta',
    meaning: 'won / bought',
    distractor: 'かた',
    distractorRomaji: 'kata',
    distractorMeaning: 'shoulder / person',
    tip: 'Small っ holds a crisp 1-beat pause before "ta", doubling the t: kat-ta vs ka-ta.',
  },
  {
    id: 'sok_kitte',
    category: 'sokuon',
    target: 'きって',
    targetRomaji: 'kitte',
    meaning: 'postage stamp',
    distractor: 'きて',
    distractorRomaji: 'kite',
    distractorMeaning: 'come! / wearing',
    tip: 'きって (kitte, stamp) pauses on the "t" with っ; きて (kite) flows straight through.',
  },
  {
    id: 'sok_zasshi',
    category: 'sokuon',
    target: 'ざっし',
    targetRomaji: 'zasshi',
    meaning: 'magazine',
    distractor: 'ざし',
    distractorRomaji: 'zashi',
    distractorMeaning: '(no double s)',
    tip: 'っ before し holds the "s" sound for an extra beat: zas-shi.',
  },
  {
    id: 'sok_cup',
    category: 'sokuon',
    target: 'カップ',
    targetRomaji: 'kappu',
    meaning: 'cup',
    distractor: 'カプ',
    distractorRomaji: 'kapu',
    distractorMeaning: '(missing ッ)',
    tip: 'Katakana small ッ doubles the following "p" sound: kap-pu.',
  },
  {
    id: 'sok_bed',
    category: 'sokuon',
    target: 'ベッド',
    targetRomaji: 'beddo',
    meaning: 'bed',
    distractor: 'ベド',
    distractorRomaji: 'bedo',
    distractorMeaning: '(missing ッ)',
    tip: 'ベッド uses ッ to hold the "d" beat before ド.',
  },

  // Long Vowels (ー, ああ, おう)
  {
    id: 'long_obasan',
    category: 'long',
    target: 'おばあさん',
    targetRomaji: 'obāsan',
    meaning: 'grandmother',
    distractor: 'おばさん',
    distractorRomaji: 'obasan',
    distractorMeaning: 'aunt',
    tip: 'One extra あ beat changes aunt (obasan) into grandmother (obāsan)!',
  },
  {
    id: 'long_ojiisan',
    category: 'long',
    target: 'おじいさん',
    targetRomaji: 'ojīsan',
    meaning: 'grandfather',
    distractor: 'おじさん',
    distractorRomaji: 'ojisan',
    distractorMeaning: 'uncle',
    tip: 'Hold the い vowel for two full beats: o-ji-i-san (grandfather) vs o-ji-san (uncle).',
  },
  {
    id: 'long_coffee',
    category: 'long',
    target: 'コーヒー',
    targetRomaji: 'kōhī',
    meaning: 'coffee',
    distractor: 'コヒ',
    distractorRomaji: 'kohi',
    distractorMeaning: '(missing ー)',
    tip: 'In Katakana, ー stretches the preceding vowel for an extra beat: kō-hī.',
  },
  {
    id: 'long_super',
    category: 'long',
    target: 'スーパー',
    targetRomaji: 'sūpā',
    meaning: 'supermarket',
    distractor: 'スパ',
    distractorRomaji: 'supa',
    distractorMeaning: 'spa',
    tip: 'スーパー (sūpā, supermarket) stretches both vowels; スパ (supa) means spa.',
  },
  {
    id: 'long_tokyo',
    category: 'long',
    target: 'とうきょう',
    targetRomaji: 'tōkyō',
    meaning: 'Tokyo',
    distractor: 'ときょ',
    distractorRomaji: 'tokyo',
    distractorMeaning: '(shortened)',
    tip: 'In Hiragana, う after an "o" sound (と+う, きょ+う) lengthens the vowel to ō.',
  },
];

const CATEGORY_LABELS: { id: TimingCategory; label: string }[] = [
  { id: 'all', label: 'All Timing' },
  { id: 'yoon', label: 'Glides (ゃゅょ)' },
  { id: 'sokuon', label: 'Double (っ / ッ)' },
  { id: 'long', label: 'Long Vowels (ー)' },
];

export function ReadingTimingDrill() {
  const [category, setCategory] = useState<TimingCategory>('all');
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [streak, setStreak] = useState(0);

  const pool = useMemo(() => {
    const filtered =
      category === 'all'
        ? TIMING_ITEMS
        : TIMING_ITEMS.filter((item) => item.category === category);
    return filtered;
  }, [category]);

  const item = pool[index % pool.length];

  const options = useMemo(() => {
    if (!item) return [];
    const swap = (index + item.id.length) % 2 === 1;
    const first = { text: item.target, romaji: item.targetRomaji, meaning: item.meaning, isTarget: true };
    const second = {
      text: item.distractor,
      romaji: item.distractorRomaji,
      meaning: item.distractorMeaning,
      isTarget: false,
    };
    return swap ? [second, first] : [first, second];
  }, [item, index]);

  useEffect(() => {
    if (item) {
      audioEngine.speak(item.target);
    }
  }, [item]);

  const handleSelect = (text: string, isTarget: boolean) => {
    if (picked !== null) return;
    setPicked(text);
    setScore((s) => ({ correct: s.correct + (isTarget ? 1 : 0), total: s.total + 1 }));
    if (isTarget) {
      setStreak((st) => st + 1);
      audioEngine.playWoodblock(streak);
    } else {
      setStreak(0);
      audioEngine.playMiss();
    }
  };

  const handleNext = () => {
    setPicked(null);
    setIndex((i) => i + 1);
  };

  if (!item) return null;

  return (
    <div className="space-y-4">
      {/* Category & Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_LABELS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.id);
                setIndex(0);
                setPicked(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                category === c.id
                  ? 'bg-vermilion text-white border-vermilion'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-xl bg-[var(--bg-subtle)]">
            {score.correct}/{score.total} correct
          </span>
          {streak > 1 && (
            <span className="px-2.5 py-1 rounded-xl bg-amber-wash/15 text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {streak} streak
            </span>
          )}
        </div>
      </div>

      {/* Main Card */}
      <motion.div
        key={item.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-vermilion">
            Listen &amp; Match the Exact Timing
          </span>

          <button
            type="button"
            onClick={() => audioEngine.speak(item.target)}
            className="w-20 h-20 rounded-full bg-vermilion/10 border-2 border-vermilion text-vermilion flex flex-col items-center justify-center gap-1 hover:scale-105 transition-transform"
          >
            <Volume2 className="w-7 h-7" />
            <span className="text-[10px] font-bold uppercase">Play</span>
          </button>

          <div className="text-sm text-[var(--text-secondary)]">
            Meaning: <strong className="text-[var(--text-primary)]">{item.meaning}</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
          {options.map((opt) => {
            const isSelected = picked === opt.text;
            let cardClass =
              'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/60';
            if (picked !== null) {
              if (opt.isTarget) {
                cardClass = 'border-moss bg-moss/10 text-moss dark:text-emerald-300';
              } else if (isSelected) {
                cardClass = 'border-vermilion bg-vermilion/10 text-vermilion';
              } else {
                cardClass = 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-55';
              }
            }

            return (
              <button
                key={opt.text}
                type="button"
                disabled={picked !== null}
                onClick={() => handleSelect(opt.text, opt.isTarget)}
                className={`p-5 rounded-2xl border-2 text-center transition-all space-y-1.5 ${cardClass}`}
              >
                <div className="font-kana text-3xl sm:text-4xl font-bold">{opt.text}</div>
                {picked !== null && (
                  <div className="text-xs font-medium text-[var(--text-secondary)]">
                    {opt.romaji} · {opt.meaning}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto rounded-2xl bg-[var(--bg-subtle)] p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {picked === item.target ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-moss" />
                  <span className="text-moss dark:text-emerald-300">
                    Spot on! {item.target} ({item.targetRomaji})
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-vermilion" />
                  <span className="text-vermilion">
                    Answer: {item.target} ({item.targetRomaji})
                  </span>
                </>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {item.tip}
            </p>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => audioEngine.speak(item.target)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-vermilion hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Hear again
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-semibold hover:opacity-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Next Contrast
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
