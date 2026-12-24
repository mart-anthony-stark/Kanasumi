'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Heart, Play, RotateCcw, Trophy } from 'lucide-react';
import { ALL_KANA } from '@/data';
import { useProgress } from '@/context/ProgressContext';
import { audioEngine } from '@/lib/audio';
import type { KanaCharacter, ScriptType } from '@/types/kana';

interface FallingEma {
  uid: number;
  kana: KanaCharacter;
  x: number; // 10..85 %
  y: number; // 0..100 %
  speed: number;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  label: string;
}

export function KanaRushGame() {
  const { prefs, updatePrefs } = useProgress();
  const [script, setScript] = useState<ScriptType | 'both'>('hiragana');
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(5);
  const [typed, setTyped] = useState('');
  const [tiles, setTiles] = useState<FallingEma[]>([]);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  const pool = useMemo(
    () =>
      ALL_KANA.filter(
        (k) => k.category === 'gojuon' && (script === 'both' || k.script === script)
      ),
    [script]
  );

  const uidRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef({
    tiles: [] as FallingEma[],
    combo: 0,
    score: 0,
    lives: 5,
    lastSpawn: 0,
    lastFrame: 0,
  });

  const spawnTile = useCallback(() => {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;
    const baseSpeed = 9 + Math.min(14, stateRef.current.combo * 0.45);
    const tile: FallingEma = {
      uid: uidRef.current++,
      kana: pick,
      x: 12 + Math.random() * 72,
      y: -8,
      speed: baseSpeed + Math.random() * 3,
    };
    stateRef.current.tiles = [...stateRef.current.tiles, tile];
  }, [pool]);

  const startGame = () => {
    stateRef.current = {
      tiles: [],
      combo: 0,
      score: 0,
      lives: 5,
      lastSpawn: performance.now(),
      lastFrame: performance.now(),
    };
    setTiles([]);
    setBursts([]);
    setScore(0);
    setCombo(0);
    setLives(5);
    setTyped('');
    setGameOver(false);
    setPlaying(true);
    spawnTile();
    if (inputRef.current) {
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

      // Adaptive spawn interval
      const spawnInterval = Math.max(950, 2100 - stateRef.current.combo * 45);
      if (now - stateRef.current.lastSpawn > spawnInterval) {
        spawnTile();
        stateRef.current.lastSpawn = now;
      }

      let missed = 0;
      const nextTiles: FallingEma[] = [];
      for (const t of stateRef.current.tiles) {
        const nextY = t.y + t.speed * dt;
        if (nextY >= 92) {
          missed++;
        } else {
          nextTiles.push({ ...t, y: nextY });
        }
      }

      if (missed > 0) {
        audioEngine.playMiss();
        stateRef.current.combo = 0;
        stateRef.current.lives = Math.max(0, stateRef.current.lives - missed);
        setCombo(0);
        setLives(stateRef.current.lives);
        if (stateRef.current.lives <= 0) {
          stateRef.current.tiles = [];
          setTiles([]);
          setPlaying(false);
          setGameOver(true);
          if (stateRef.current.score > prefs.highScoreArcade) {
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

  const handleInputChange = (val: string) => {
    const clean = val.trim().toLowerCase();
    setTyped(val);
    if (!clean || !playing) return;

    // Find lowest (most urgent) matching tile
    const matching = stateRef.current.tiles
      .filter((t) => {
        const accepted = prefs.strictRomaji ? [t.kana.romaji[0]] : t.kana.romaji;
        return accepted.includes(clean);
      })
      .sort((a, b) => b.y - a.y);

    if (matching.length > 0) {
      const hit = matching[0];
      stateRef.current.tiles = stateRef.current.tiles.filter((t) => t.uid !== hit.uid);
      const nextCombo = stateRef.current.combo + 1;
      const points = 10 + Math.min(40, nextCombo * 2);
      stateRef.current.combo = nextCombo;
      stateRef.current.score += points;

      setTiles(stateRef.current.tiles);
      setCombo(nextCombo);
      setScore(stateRef.current.score);
      setTyped('');

      audioEngine.playWoodblock(nextCombo);
      audioEngine.speak(hit.kana.kana);

      const burstId = Date.now() + Math.random();
      setBursts((prev) => [
        ...prev,
        { id: burstId, x: hit.x, y: hit.y, label: `+${points}` },
      ]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, 600);
    }
  };

  return (
    <div className="space-y-2.5 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold tracking-tight">Kana Rush Arcade</h1>
          <p className="hidden sm:block text-sm text-[var(--text-secondary)]">
            Type the Romaji before the falling wooden emas cross the vermilion line.
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {(['hiragana', 'katakana', 'both'] as const).map((s) => (
            <button
              key={s}
              type="button"
              disabled={playing}
              onClick={() => setScript(s)}
              className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold capitalize border transition-colors ${
                script === s
                  ? 'bg-vermilion text-white border-vermilion'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              } disabled:opacity-50`}
            >
              {s}
            </button>
          ))}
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
          if (playing) inputRef.current?.focus({ preventScroll: true });
        }}
        className="relative h-[calc(100dvh-330px)] min-h-[210px] max-h-[420px] sm:h-[420px] rounded-2xl sm:rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-inner"
      >
        {/* Danger Line */}
        <div className="absolute bottom-6 sm:bottom-8 inset-x-0 border-t-2 border-dashed border-vermilion/60 pointer-events-none" />

        {/* Falling Ema Plaques */}
        {tiles.map((t) => (
          <div
            key={t.uid}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-13 h-16 sm:w-16 sm:h-20 rounded-t-xl rounded-b-lg bg-[#E9D8B8] dark:bg-[#3A3224] border-2 border-[#B89B6A] shadow-md flex flex-col items-center justify-center select-none pointer-events-none"
          >
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-vermilion/80 mb-0.5" />
            <span className="font-kana text-2xl sm:text-3xl font-bold text-sumi dark:text-[#F4F0E8]">
              {t.kana.kana}
            </span>
          </div>
        ))}

        {/* Shatter Bursts */}
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 1, scale: 0.8, y: 0 }}
              animate={{ opacity: 0, scale: 1.5, y: -28 }}
              exit={{ opacity: 0 }}
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-vermilion font-extrabold text-lg pointer-events-none"
            >
              {b.label}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Start / Game Over Overlay */}
        {!playing && (
          <div className="absolute inset-0 bg-[var(--bg-canvas)]/80 backdrop-blur-xs flex flex-col items-center justify-center gap-2.5 sm:gap-4 p-4 sm:p-6 text-center">
            {gameOver ? (
              <>
                <h2 className="text-xl sm:text-2xl font-bold">Game Over!</h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                  Final Score: <strong className="text-[var(--text-primary)]">{score}</strong>
                </p>
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-vermilion text-white font-semibold shadow-md hover:opacity-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-vermilion/15 text-vermilion flex items-center justify-center font-kana text-2xl sm:text-3xl font-bold">
                  祭
                </div>
                <h2 className="text-lg sm:text-xl font-bold">Ready for Kana Rush?</h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm">
                  Type the matching Romaji for each falling plaque — no Enter key needed.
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

      {/* Typing Bar */}
      <div className="flex justify-center">
        <input
          ref={inputRef}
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
          className="w-full max-w-md px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-card)] text-center text-base sm:text-lg font-semibold focus:outline-none focus:border-vermilion read-only:opacity-50"
        />
      </div>
    </div>
  );
}
