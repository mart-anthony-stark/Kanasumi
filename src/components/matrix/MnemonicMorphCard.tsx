'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Eye, Sparkles, Volume2 } from 'lucide-react';
import { audioEngine } from '@/lib/audio';
import type { KanaCharacter } from '@/types/kana';

interface MnemonicMorphCardProps {
  character: KanaCharacter;
  compact?: boolean;
}

export function MnemonicMorphCard({ character, compact = false }: MnemonicMorphCardProps) {
  const [morphValue, setMorphValue] = useState(50); // 0 = illustration, 100 = kana
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 220,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const artOpacity = Math.max(0, 1 - morphValue / 85);
  const kanaOpacity = Math.min(1, morphValue / 75);
  const accent = character.mnemonic.accentColor ?? '#E04F33';

  return (
    <div className="flex flex-col gap-3">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        onClick={() => {
          audioEngine.speak(character.kana);
          setMorphValue((v) => (v > 50 ? 0 : 100));
        }}
        className={`relative cursor-pointer select-none rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-md overflow-hidden ${
          compact ? 'p-4' : 'p-6'
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] mb-2">
          <span className="inline-flex items-center gap-1 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-vermilion" />
            {character.mnemonic.keyword}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              audioEngine.speak(character.kana);
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] hover:bg-vermilion hover:text-white transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{character.romaji[0]}</span>
          </button>
        </div>

        {/* Layered Morph Stage */}
        <div
          className={`relative mx-auto flex items-center justify-center ${
            compact ? 'w-36 h-36' : 'w-48 h-48'
          }`}
        >
          {/* Layer 1: Mnemonic Vector Illustration */}
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full transition-transform duration-200"
            style={{
              opacity: artOpacity,
              transform: `scale(${1 + (1 - artOpacity) * 0.06}) translateZ(18px)`,
            }}
          >
            {character.mnemonic.illustrationPaths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke={accent}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1 0"
              />
            ))}
          </svg>

          {/* Layer 2: Brush Stroke Paths */}
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full"
            style={{
              opacity: kanaOpacity * 0.85,
              transform: 'translateZ(28px)',
            }}
          >
            {character.strokePaths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>

          {/* Layer 3: Crisp Typographic Kana Overlay */}
          <span
            className={`font-kana font-bold select-none pointer-events-none ${
              compact ? 'text-7xl' : 'text-8xl'
            }`}
            style={{
              opacity: Math.max(0, (morphValue - 55) / 45) * 0.9,
              transform: 'translateZ(36px)',
            }}
          >
            {character.kana}
          </span>
        </div>

        {/* Story */}
        <p className="mt-2 text-xs sm:text-sm text-center text-[var(--text-secondary)] leading-relaxed">
          {character.mnemonic.story}
        </p>
      </motion.div>

      {/* Scrubbable Morph Slider */}
      <div className="flex items-center gap-3 px-1">
        <span className="text-[11px] font-medium text-[var(--text-secondary)] flex items-center gap-1">
          <Eye className="w-3 h-3" /> Art
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={morphValue}
          onChange={(e) => setMorphValue(Number(e.target.value))}
          aria-label="Morph between mnemonic illustration and kana glyph"
          className="flex-1 accent-vermilion cursor-pointer"
        />
        <span className="text-[11px] font-medium text-[var(--text-secondary)] font-kana">
          {character.kana}
        </span>
      </div>
    </div>
  );
}
