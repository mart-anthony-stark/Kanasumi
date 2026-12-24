'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Flame,
  Heart,
  Keyboard,
  MousePointerClick,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import { ALL_KANA, KANA_BY_ID } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import { getMasteryLevel } from '@/lib/fsrs';
import { ShareStatsModal } from '@/components/share/ShareStatsModal';
import type { ShareCardPayload } from '@/lib/share-card';
import type { KanaCategory, KanaCharacter, ScriptType } from '@/types/kana';

type PoolCategory = 'gojuon' | 'dakuten' | 'yoon' | 'all';
type InputMode = 'type' | 'tap';
type PlaqueKind = 'normal' | 'omikuji' | 'mystery' | 'word';
type PowerUpType = 'slow' | 'clear' | 'heal';

interface FallingEma {
  uid: number;
  kind: PlaqueKind;
  kana: KanaCharacter;
  /** For word plaques, overrides displayed text & accepted romaji */
  displayText: string;
  wordMeaning?: string;
  acceptedRomaji: string[];
  powerUp?: PowerUpType;
  isTwin?: boolean;
  x: number; // 12..88 %
  y: number; // -8..100 %
  speed: number;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  label: string;
  accent?: 'gold' | 'vermilion';
}

const MAX_LIVES = 5;
const FEVER_DURATION_MS = 8000;
const SLOW_DURATION_MS = 5000;

function matchesCategory(cat: KanaCategory, selected: PoolCategory): boolean {
  if (selected === 'all') return true;
  if (selected === 'dakuten') return cat === 'dakuten' || cat === 'handakuten';
  return cat === selected;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function KanaRushGame() {
  const { prefs, progressMap, updatePrefs } = useProgress();

  // Settings
  const [script, setScript] = useState<ScriptType | 'both'>('hiragana');
  const [category, setCategory] = useState<PoolCategory>('gojuon');
  const [weakestFocus, setWeakestFocus] = useState(false);
  const [inputMode, setInputMode] = useState<InputMode>('type');

  // Run state
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [clearedCount, setClearedCount] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [typed, setTyped] = useState('');
  const [inputShake, setInputShake] = useState(false);
  const [tiles, setTiles] = useState<FallingEma[]>([]);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);
  const [missedKana, setMissedKana] = useState<KanaCharacter[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const [feverActive, setFeverActive] = useState(false);
  const [slowActive, setSlowActive] = useState(false);
  const [isNewPb, setIsNewPb] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const pool = useMemo(
    () =>
      ALL_KANA.filter(
        (k) =>
          matchesCategory(k.category, category) &&
          (script === 'both' || k.script === script)
      ),
    [script, category]
  );

  // Precompute weighted pool when "Weakest Focus" is enabled
  const weightedPool = useMemo(() => {
    if (!weakestFocus) return pool;
    const expanded: KanaCharacter[] = [];
    for (const k of pool) {
      const card = progressMap[k.id];
      const mastery = getMasteryLevel(card);
      const weight =
        mastery === 'unlearned' || (card && card.lapses > 0)
          ? 3
          : mastery === 'learning'
            ? 2
            : 1;
      for (let i = 0; i < weight; i++) expanded.push(k);
    }
    return expanded.length > 0 ? expanded : pool;
  }, [pool, weakestFocus, progressMap]);

  const uidRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stateRef = useRef({
    tiles: [] as FallingEma[],
    combo: 0,
    maxCombo: 0,
    clearedCount: 0,
    score: 0,
    lives: MAX_LIVES,
    lastSpawn: 0,
    lastFrame: 0,
    feverUntil: 0,
    slowUntil: 0,
    missedMap: new Map<string, KanaCharacter>(),
  });

  const showBanner = useCallback((text: string) => {
    setBanner(text);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => setBanner(null), 1800);
  }, []);

  const pickKana = useCallback((): KanaCharacter | undefined => {
    if (weightedPool.length === 0) return undefined;
    return weightedPool[Math.floor(Math.random() * weightedPool.length)];
  }, [weightedPool]);

  const getAcceptedRomaji = useCallback(
    (k: KanaCharacter) => (prefs.strictRomaji ? [k.romaji[0]] : k.romaji),
    [prefs.strictRomaji]
  );

  const spawnTile = useCallback(() => {
    const pick = pickKana();
    if (!pick) return;

    const currentCombo = stateRef.current.combo;
    const baseSpeed = 9 + Math.min(14, currentCombo * 0.45);
    const roll = Math.random();

    // 1. Word Plaque (Typing mode only, combo >= 8, ~10% chance)
    if (inputMode === 'type' && currentCombo >= 8 && roll < 0.1) {
      const validWords = pick.sampleWords.filter(
        (w) => w.word.length >= 2 && w.word.length <= 4 && !w.romaji.includes(' ')
      );
      if (validWords.length > 0) {
        const w = validWords[Math.floor(Math.random() * validWords.length)];
        const wordTile: FallingEma = {
          uid: uidRef.current++,
          kind: 'word',
          kana: pick,
          displayText: w.word,
          wordMeaning: w.meaning,
          acceptedRomaji: [w.romaji.toLowerCase()],
          x: 20 + Math.random() * 60,
          y: -8,
          speed: baseSpeed * 0.72,
        };
        stateRef.current.tiles = [...stateRef.current.tiles, wordTile];
        return;
      }
    }

    // 2. Look-Alike Twin Wave (~12% chance when confusable exists in pool)
    if (roll >= 0.1 && roll < 0.22 && pick.confusableIds.length > 0) {
      const partnerId = pick.confusableIds.find((id) =>
        pool.some((p) => p.id === id)
      );
      const partner = partnerId ? KANA_BY_ID[partnerId] : undefined;
      if (partner) {
        const leftX = 24 + Math.random() * 32;
        const speed = baseSpeed * 0.92;
        const t1: FallingEma = {
          uid: uidRef.current++,
          kind: 'normal',
          kana: pick,
          displayText: pick.kana,
          acceptedRomaji: getAcceptedRomaji(pick),
          isTwin: true,
          x: leftX,
          y: -8,
          speed,
        };
        const t2: FallingEma = {
          uid: uidRef.current++,
          kind: 'normal',
          kana: partner,
          displayText: partner.kana,
          acceptedRomaji: getAcceptedRomaji(partner),
          isTwin: true,
          x: Math.min(86, leftX + 20),
          y: -8,
          speed,
        };
        stateRef.current.tiles = [...stateRef.current.tiles, t1, t2];
        return;
      }
    }

    // 3. Golden Omikuji Power-up (~9% chance)
    if (roll >= 0.22 && roll < 0.31) {
      const powerUps: PowerUpType[] =
        stateRef.current.lives < MAX_LIVES
          ? ['slow', 'clear', 'heal']
          : ['slow', 'clear'];
      const powerUp = powerUps[Math.floor(Math.random() * powerUps.length)];
      const tile: FallingEma = {
        uid: uidRef.current++,
        kind: 'omikuji',
        kana: pick,
        displayText: pick.kana,
        acceptedRomaji: getAcceptedRomaji(pick),
        powerUp,
        x: 14 + Math.random() * 72,
        y: -8,
        speed: baseSpeed + 1.5,
      };
      stateRef.current.tiles = [...stateRef.current.tiles, tile];
      return;
    }

    // 4. Mystery Audio Plaque (~10% chance after combo >= 3)
    if (currentCombo >= 3 && roll >= 0.31 && roll < 0.41) {
      const tile: FallingEma = {
        uid: uidRef.current++,
        kind: 'mystery',
        kana: pick,
        displayText: '?',
        acceptedRomaji: getAcceptedRomaji(pick),
        x: 14 + Math.random() * 72,
        y: -8,
        speed: baseSpeed * 0.88,
      };
      audioEngine.speak(pick.kana);
      stateRef.current.tiles = [...stateRef.current.tiles, tile];
      return;
    }

    // 5. Standard Ema Plaque
    const tile: FallingEma = {
      uid: uidRef.current++,
      kind: 'normal',
      kana: pick,
      displayText: pick.kana,
      acceptedRomaji: getAcceptedRomaji(pick),
      x: 12 + Math.random() * 72,
      y: -8,
      speed: baseSpeed + Math.random() * 3,
    };
    stateRef.current.tiles = [...stateRef.current.tiles, tile];
  }, [pickKana, inputMode, pool, getAcceptedRomaji]);

  const startGame = () => {
    const now = performance.now();
    stateRef.current = {
      tiles: [],
      combo: 0,
      maxCombo: 0,
      clearedCount: 0,
      score: 0,
      lives: MAX_LIVES,
      lastSpawn: now,
      lastFrame: now,
      feverUntil: 0,
      slowUntil: 0,
      missedMap: new Map(),
    };
    setTiles([]);
    setBursts([]);
    setMissedKana([]);
    setBanner(null);
    setFeverActive(false);
    setSlowActive(false);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setClearedCount(0);
    setLives(MAX_LIVES);
    setTyped('');
    setIsNewPb(false);
    setShareOpen(false);
    setGameOver(false);
    setPlaying(true);
    spawnTile();
    if (inputMode === 'type' && inputRef.current) {
      inputRef.current.readOnly = false;
      inputRef.current.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - stateRef.current.lastFrame) / 1000);
      stateRef.current.lastFrame = now;

      const isFever = now < stateRef.current.feverUntil;
      const isSlow = now < stateRef.current.slowUntil;
      setFeverActive(isFever);
      setSlowActive(isSlow);

      // Adaptive spawn interval (slower during Slow Breeze)
      const baseInterval = Math.max(950, 2100 - stateRef.current.combo * 45);
      const spawnInterval = isSlow ? baseInterval * 1.45 : baseInterval;
      if (now - stateRef.current.lastSpawn > spawnInterval) {
        spawnTile();
        stateRef.current.lastSpawn = now;
      }

      const speedMult = isSlow ? 0.48 : 1;
      let missed = 0;
      const nextTiles: FallingEma[] = [];
      for (const t of stateRef.current.tiles) {
        const nextY = t.y + t.speed * speedMult * dt;
        if (nextY >= 92) {
          missed++;
          stateRef.current.missedMap.set(t.kana.id, t.kana);
        } else {
          nextTiles.push({ ...t, y: nextY });
        }
      }

      if (missed > 0) {
        audioEngine.playMiss();
        stateRef.current.combo = 0;
        stateRef.current.feverUntil = 0;
        stateRef.current.lives = Math.max(0, stateRef.current.lives - missed);
        setCombo(0);
        setFeverActive(false);
        setLives(stateRef.current.lives);
        if (stateRef.current.lives <= 0) {
          stateRef.current.tiles = [];
          setTiles([]);
          setPlaying(false);
          setGameOver(true);
          setMissedKana(Array.from(stateRef.current.missedMap.values()));
          const beatHighScore = stateRef.current.score > prefs.highScoreArcade;
          setIsNewPb(beatHighScore);
          if (beatHighScore) {
            updatePrefs({ highScoreArcade: stateRef.current.score });
          }
          return;
        }
      }

      stateRef.current.tiles = nextTiles;
      setTiles(nextTiles);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, spawnTile, prefs.highScoreArcade, updatePrefs]);

  const spawnBurst = useCallback(
    (x: number, y: number, label: string, accent: 'gold' | 'vermilion' = 'vermilion') => {
      const burstId = Date.now() + Math.random();
      setBursts((prev) => [...prev, { id: burstId, x, y, label, accent }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, 650);
    },
    []
  );

  const clearTile = useCallback(
    (hit: FallingEma) => {
      const now = performance.now();
      const nextCombo = stateRef.current.combo + 1;
      const nextMaxCombo = Math.max(stateRef.current.maxCombo, nextCombo);
      const nextCleared = stateRef.current.clearedCount + 1;

      const isFever = now < stateRef.current.feverUntil;
      const basePoints =
        hit.kind === 'word' ? 40 : hit.kind === 'mystery' ? 20 : 10;
      const rawPoints = basePoints + Math.min(40, nextCombo * 2);
      const points = isFever ? rawPoints * 2 : rawPoints;

      stateRef.current.combo = nextCombo;
      stateRef.current.maxCombo = nextMaxCombo;
      stateRef.current.clearedCount = nextCleared;
      stateRef.current.score += points;

      // Trigger Matsuri Fever every 15x combo
      if (nextCombo > 0 && nextCombo % 15 === 0) {
        stateRef.current.feverUntil = now + FEVER_DURATION_MS;
        setFeverActive(true);
        audioEngine.playSuccessChime();
        showBanner('MATSURI FEVER! 2x Score');
      }

      // Remove hit tile (and handle Shrine Bell clear-all if applicable)
      let remaining = stateRef.current.tiles.filter((t) => t.uid !== hit.uid);

      if (hit.kind === 'omikuji' && hit.powerUp) {
        audioEngine.playSuccessChime();
        if (hit.powerUp === 'slow') {
          stateRef.current.slowUntil = now + SLOW_DURATION_MS;
          setSlowActive(true);
          showBanner('Slow Breeze! 5s');
        } else if (hit.powerUp === 'heal') {
          stateRef.current.lives = Math.min(MAX_LIVES, stateRef.current.lives + 1);
          setLives(stateRef.current.lives);
          showBanner('+1 Life Restored!');
        } else if (hit.powerUp === 'clear') {
          const bonus = remaining.length * 15;
          stateRef.current.score += bonus;
          for (const extra of remaining) {
            spawnBurst(extra.x, extra.y, '+15', 'gold');
          }
          remaining = [];
          showBanner('Shrine Bell! Board Cleared');
        }
      }

      stateRef.current.tiles = remaining;
      setTiles(remaining);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setClearedCount(nextCleared);
      setScore(stateRef.current.score);

      audioEngine.playWoodblock(nextCombo);
      audioEngine.speak(hit.kind === 'word' ? hit.displayText : hit.kana.kana);
      spawnBurst(
        hit.x,
        hit.y,
        `+${points}`,
        hit.kind === 'omikuji' || isFever ? 'gold' : 'vermilion'
      );
    },
    [showBanner, spawnBurst]
  );

  const handleInputChange = (val: string) => {
    const clean = val.trim().toLowerCase();
    setTyped(val);
    if (!clean || !playing) return;

    // 1. Exact match -> clear lowest matching plaque
    const matching = stateRef.current.tiles
      .filter((t) => t.acceptedRomaji.includes(clean))
      .sort((a, b) => b.y - a.y);

    if (matching.length > 0) {
      clearTile(matching[0]);
      setTyped('');
      return;
    }

    // 2. Prefix check -> if nothing on screen starts with `clean`, flash & auto-clear
    const hasPrefix = stateRef.current.tiles.some((t) =>
      t.acceptedRomaji.some((r) => r.startsWith(clean))
    );
    if (!hasPrefix) {
      setInputShake(true);
      setTimeout(() => setInputShake(false), 260);
      setTyped('');
    }
  };

  // Prefix-highlighted plaque UIDs
  const cleanTyped = typed.trim().toLowerCase();
  const prefixMatchedUids = useMemo(() => {
    if (!cleanTyped || !playing) return new Set<number>();
    const ids = new Set<number>();
    for (const t of tiles) {
      if (t.acceptedRomaji.some((r) => r.startsWith(cleanTyped))) {
        ids.add(t.uid);
      }
    }
    return ids;
  }, [cleanTyped, playing, tiles]);

  // Lowest tile for Tap Mode
  const targetTile = useMemo(() => {
    if (tiles.length === 0) return null;
    return [...tiles].sort((a, b) => b.y - a.y)[0];
  }, [tiles]);

  const targetUid = targetTile?.uid ?? null;
  const targetKanaId = targetTile?.kana.id ?? null;
  const targetRomaji = targetTile?.acceptedRomaji[0] ?? null;

  const tapChoices = useMemo(() => {
    if (inputMode !== 'tap' || targetUid === null || !targetKanaId || !targetRomaji) {
      return [];
    }
    const seen = new Set<string>([targetRomaji]);
    const distractors: string[] = [];
    for (const k of shuffle(pool)) {
      const r = k.romaji[0];
      if (k.id !== targetKanaId && !seen.has(r)) {
        seen.add(r);
        distractors.push(r);
        if (distractors.length === 3) break;
      }
    }
    return shuffle([targetRomaji, ...distractors]);
  }, [inputMode, targetUid, targetKanaId, targetRomaji, pool]);

  const handleTapChoice = (choice: string) => {
    if (!playing || !targetTile) return;
    if (targetTile.acceptedRomaji.includes(choice)) {
      clearTile(targetTile);
    } else {
      audioEngine.playMiss();
      stateRef.current.combo = 0;
      setCombo(0);
      setInputShake(true);
      setTimeout(() => setInputShake(false), 260);
    }
  };

  return (
    <div className="space-y-2.5 sm:space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold tracking-tight">Kana Rush Arcade</h1>
          <p className="hidden sm:block text-sm text-[var(--text-secondary)]">
            Clear falling wooden emas before they cross the vermilion line.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Script */}
          {(['hiragana', 'katakana', 'both'] as const).map((s) => (
            <button
              key={s}
              type="button"
              disabled={playing}
              onClick={() => setScript(s)}
              className={`px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold capitalize border transition-colors ${
                script === s
                  ? 'bg-vermilion text-white border-vermilion'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              } disabled:opacity-50`}
            >
              {s}
            </button>
          ))}

          {/* Category */}
          {(['gojuon', 'dakuten', 'yoon', 'all'] as const).map((c) => (
            <button
              key={c}
              type="button"
              disabled={playing}
              onClick={() => setCategory(c)}
              className={`px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold capitalize border transition-colors ${
                category === c
                  ? 'bg-sumi text-white dark:bg-[#F4F0E8] dark:text-sumi border-transparent'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              } disabled:opacity-50`}
            >
              {c}
            </button>
          ))}

          {/* Weakest Kana Focus */}
          <button
            type="button"
            disabled={playing}
            onClick={() => setWeakestFocus((v) => !v)}
            title="Weight spawns toward unlearned or missed kana"
            className={`inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors ${
              weakestFocus
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            } disabled:opacity-50`}
          >
            <Zap className="w-3 h-3" />
            Smart
          </button>

          {/* Input Mode Toggle */}
          <button
            type="button"
            disabled={playing}
            onClick={() => setInputMode((m) => (m === 'type' ? 'tap' : 'type'))}
            className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold border bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] disabled:opacity-50"
          >
            {inputMode === 'type' ? (
              <>
                <Keyboard className="w-3 h-3" /> Type
              </>
            ) : (
              <>
                <MousePointerClick className="w-3 h-3" /> Tap
              </>
            )}
          </button>
        </div>
      </div>

      {/* HUD */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
        <div className="px-2.5 py-1.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <span className="text-[10px] sm:text-[11px] text-[var(--text-secondary)] block">Score</span>
          <span className="text-base sm:text-xl font-bold">{score}</span>
        </div>
        <div className="px-2.5 py-1.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <span className="text-[10px] sm:text-[11px] text-[var(--text-secondary)] flex items-center gap-1">
            <Flame className="w-3 h-3 text-vermilion" /> Combo
          </span>
          <motion.span
            key={combo}
            initial={{ scale: 1.25 }}
            animate={{ scale: 1 }}
            className="text-base sm:text-xl font-bold inline-block text-vermilion"
          >
            {combo}x
          </motion.span>
        </div>
        <div className="px-2.5 py-1.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <span className="text-[10px] sm:text-[11px] text-[var(--text-secondary)] flex items-center gap-1">
            <Heart className="w-3 h-3 text-vermilion" /> Lives
          </span>
          <span className="text-base sm:text-xl font-bold">{lives}</span>
        </div>
        <div className="px-2.5 py-1.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <span className="text-[10px] sm:text-[11px] text-[var(--text-secondary)] flex items-center gap-1">
            <Trophy className="w-3 h-3 text-amber-wash" /> Best
          </span>
          <span className="text-base sm:text-xl font-bold">{Math.max(score, prefs.highScoreArcade)}</span>
        </div>
      </div>

      {/* Arena */}
      <div
        onClick={() => {
          if (playing && inputMode === 'type') {
            inputRef.current?.focus({ preventScroll: true });
          }
        }}
        className={`relative h-[calc(100dvh-350px)] min-h-[210px] max-h-[420px] sm:h-[420px] rounded-2xl sm:rounded-3xl border bg-[var(--bg-card)] overflow-hidden shadow-inner transition-colors ${
          feverActive
            ? 'border-amber-500 ring-2 ring-amber-400/40'
            : slowActive
              ? 'border-sky-400 ring-2 ring-sky-400/30'
              : 'border-[var(--border-subtle)]'
        }`}
      >
        {/* Active Buff Pills */}
        <div className="absolute top-2.5 left-3 z-10 flex items-center gap-1.5 pointer-events-none">
          {feverActive && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-white shadow">
              <Flame className="w-3 h-3" /> FEVER 2x
            </span>
          )}
          {slowActive && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500 text-white shadow">
              <Wind className="w-3 h-3" /> SLOW BREEZE
            </span>
          )}
        </div>

        {/* Event Banner */}
        <AnimatePresence>
          {banner && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full bg-sumi text-white dark:bg-[#F4F0E8] dark:text-sumi text-xs font-bold shadow-md pointer-events-none"
            >
              {banner}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Danger Line */}
        <div className="absolute bottom-6 sm:bottom-8 inset-x-0 border-t-2 border-dashed border-vermilion/60 pointer-events-none" />

        {/* Falling Ema Plaques */}
        {tiles.map((t) => {
          const isPrefixMatch = prefixMatchedUids.has(t.uid);
          const isTapTarget = inputMode === 'tap' && targetTile?.uid === t.uid;
          const isDanger = t.y > 72;
          const isWord = t.kind === 'word';
          const isOmikuji = t.kind === 'omikuji';
          const isMystery = t.kind === 'mystery';

          return (
            <div
              key={t.uid}
              style={{ left: `${t.x}%`, top: `${t.y}%` }}
              onClick={
                isMystery && playing
                  ? (e) => {
                      e.stopPropagation();
                      audioEngine.speak(t.kana.kana);
                    }
                  : undefined
              }
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-t-xl rounded-b-lg border-2 shadow-md flex flex-col items-center justify-center select-none transition-shadow ${
                isWord
                  ? 'px-3 h-16 sm:h-20 min-w-[5.5rem]'
                  : 'w-13 h-16 sm:w-16 sm:h-20'
              } ${
                isOmikuji
                  ? 'bg-gradient-to-b from-amber-200 to-amber-400 dark:from-amber-700 dark:to-amber-900 border-amber-500'
                  : isMystery
                    ? 'bg-slate-200 dark:bg-slate-700 border-slate-400 dark:border-slate-500 cursor-pointer'
                    : 'bg-[#E9D8B8] dark:bg-[#3A3224] border-[#B89B6A]'
              } ${
                isPrefixMatch || isTapTarget
                  ? 'ring-2 ring-vermilion scale-105'
                  : ''
              } ${isDanger ? 'animate-pulse ring-2 ring-red-500/80' : ''} ${
                isMystery ? '' : 'pointer-events-none'
              }`}
            >
              {/* Top Ema Cord / Icon */}
              <div className="flex items-center gap-1 mb-0.5">
                {isOmikuji ? (
                  t.powerUp === 'slow' ? (
                    <Wind className="w-3 h-3 text-amber-900 dark:text-amber-100" />
                  ) : t.powerUp === 'clear' ? (
                    <Bell className="w-3 h-3 text-amber-900 dark:text-amber-100" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-amber-900 dark:text-amber-100" />
                  )
                ) : isMystery ? (
                  <Volume2 className="w-3 h-3 text-vermilion" />
                ) : (
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-vermilion/80" />
                )}
              </div>

              <span
                className={`font-kana font-bold text-sumi dark:text-[#F4F0E8] ${
                  isWord ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
                }`}
              >
                {t.displayText}
              </span>

              {isWord && t.wordMeaning && (
                <span className="text-[9px] text-sumi/70 dark:text-[#F4F0E8]/70 truncate max-w-[90px]">
                  {t.wordMeaning}
                </span>
              )}
              {t.isTwin && (
                <span className="text-[8px] font-bold uppercase tracking-wider text-vermilion">
                  Twin
                </span>
              )}
            </div>
          );
        })}

        {/* Shatter Bursts */}
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 1, scale: 0.8, y: 0 }}
              animate={{ opacity: 0, scale: 1.5, y: -28 }}
              exit={{ opacity: 0 }}
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 font-extrabold text-lg pointer-events-none ${
                b.accent === 'gold' ? 'text-amber-500' : 'text-vermilion'
              }`}
            >
              {b.label}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Start / Game Over Overlay */}
        {!playing && (
          <div className="absolute inset-0 bg-[var(--bg-canvas)]/85 backdrop-blur-xs flex flex-col items-center justify-center gap-2 sm:gap-3 p-4 sm:p-6 text-center overflow-y-auto">
            {gameOver ? (
              <>
                <h2 className="text-xl sm:text-2xl font-bold">Game Over!</h2>
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <span>
                    Score: <strong className="text-[var(--text-primary)]">{score}</strong>
                  </span>
                  <span>
                    Max Combo: <strong className="text-vermilion">{maxCombo}x</strong>
                  </span>
                  <span>
                    Cleared: <strong className="text-[var(--text-primary)]">{clearedCount}</strong>
                  </span>
                </div>

                {missedKana.length > 0 && (
                  <div className="max-w-md">
                    <p className="text-[11px] text-[var(--text-secondary)] mb-1.5">
                      Missed Kana (tap to hear):
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {missedKana.slice(0, 8).map((k) => (
                        <button
                          key={k.id}
                          type="button"
                          onClick={() => audioEngine.speak(k.kana)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold hover:border-vermilion"
                        >
                          <span className="font-kana text-sm">{k.kana}</span>
                          <span className="text-[var(--text-secondary)]">{k.romaji[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={startGame}
                    className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-vermilion text-white font-semibold shadow-md hover:opacity-95"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Play Again
                  </button>

                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl border border-indigo-ink/30 bg-indigo-ink/10 text-indigo-ink dark:text-blue-300 dark:border-blue-400/30 dark:bg-blue-400/10 font-semibold shadow-xs hover:opacity-90 transition-opacity"
                  >
                    <Share2 className="w-4 h-4" />
                    Share Stats
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-vermilion/15 text-vermilion flex items-center justify-center font-kana text-2xl sm:text-3xl font-bold">
                  祭
                </div>
                <h2 className="text-lg sm:text-xl font-bold">Ready for Kana Rush?</h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm">
                  {inputMode === 'type'
                    ? 'Type the Romaji for each falling plaque — watch for golden Omikuji buffs, audio ? plaques, and 15x Matsuri Fever!'
                    : 'Tap the matching Romaji button below to clear the lowest highlighted plaque!'}
                </p>
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-vermilion text-white font-semibold shadow-md hover:opacity-95"
                >
                  <Play className="w-4 h-4" />
                  Start Rush
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Input Area: Typing Bar OR 4-Choice Tap Mode */}
      {inputMode === 'type' ? (
        <div className="flex justify-center">
          <motion.input
            ref={inputRef}
            animate={inputShake ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.22 }}
            type="text"
            inputMode="text"
            value={typed}
            readOnly={!playing}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={playing ? 'Type romaji here...' : 'Press Start Rush to play'}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={`w-full max-w-md px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-2xl border-2 bg-[var(--bg-card)] text-center text-base sm:text-lg font-semibold focus:outline-none read-only:opacity-50 transition-colors ${
              inputShake
                ? 'border-red-500'
                : 'border-[var(--border-subtle)] focus:border-vermilion'
            }`}
          />
        </div>
      ) : (
        <motion.div
          animate={inputShake ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.22 }}
          className="grid grid-cols-4 gap-2 max-w-md mx-auto"
        >
          {playing && tapChoices.length > 0 ? (
            tapChoices.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => handleTapChoice(choice)}
                className="py-3 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-card)] text-base sm:text-lg font-bold hover:border-vermilion active:scale-95 transition-all"
              >
                {choice}
              </button>
            ))
          ) : (
            <div className="col-span-4 py-3 text-center text-xs sm:text-sm text-[var(--text-secondary)]">
              {playing ? 'Waiting for plaque...' : 'Press Start Rush to play in Tap Mode'}
            </div>
          )}
        </motion.div>
      )}

      <ShareStatsModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={
          gameOver
            ? ({
                game: 'kana-rush',
                title: 'Kana Rush Run',
                subtitle: `${
                  script === 'both'
                    ? 'Hiragana + Katakana'
                    : script === 'hiragana'
                      ? 'Hiragana'
                      : 'Katakana'
                } • ${
                  category === 'all'
                    ? 'All Kana'
                    : category === 'gojuon'
                      ? 'Gojūon'
                      : category === 'dakuten'
                        ? 'Dakuten'
                        : 'Yōon'
                } • ${inputMode === 'type' ? 'Type Mode' : 'Tap Mode'}`,
                dateLabel: new Date().toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }),
                heroLabel: 'Final Score',
                heroValue: score.toLocaleString(),
                heroSubtext: `Best: ${Math.max(score, prefs.highScoreArcade).toLocaleString()}`,
                isNewPb,
                stats: [
                  {
                    label: 'Max Combo',
                    value: `${maxCombo}x`,
                    accent: 'vermilion',
                  },
                  {
                    label: 'Plaques Cleared',
                    value: `${clearedCount}`,
                  },
                  {
                    label: 'Input Mode',
                    value: inputMode === 'type' ? 'Keyboard' : 'Tap',
                    accent: 'indigo',
                  },
                  {
                    label: 'Missed Kana',
                    value: `${missedKana.length}`,
                    accent: missedKana.length === 0 ? 'moss' : undefined,
                  },
                ],
                highlightBadge:
                  missedKana.length > 0 ? 'MISSED KANA TO REVIEW' : undefined,
                kanaSamples:
                  missedKana.length > 0
                    ? missedKana.slice(0, 8).map((k) => k.kana)
                    : undefined,
              } satisfies ShareCardPayload)
            : null
        }
      />
    </div>
  );
}
