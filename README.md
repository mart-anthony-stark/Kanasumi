# KanaSumi (仮名墨)

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![FSRS](https://img.shields.io/badge/SRS-ts--fsrs-E04F33?style=flat-square)](https://github.com/open-spaced-repetition/ts-fsrs)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-5A0FC8?style=flat-square&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

An interactive, local-first web app for learning Japanese **Hiragana** and **Katakana** through motion, touch, and spaced repetition—with zero sign-up walls.

Built around a tactile *Washi* paper and *Sumi* ink aesthetic (with full dark mode support), KanaSumi stores all of your progress locally in your browser's IndexedDB and runs offline as an installable PWA.

---

## What's Inside

- **5-Kana Quick Start (`/`)** — Jump straight into your first lesson (`あいうえお`) from the home screen without creating an account.
- **Living Gojūon Matrix (`/matrix`)** — Interactive Hiragana ↔ Katakana character grid with layout morphing, mastery watercolor indicators, and **Mnemonic Morphing Cards** that connect character shapes to visual memory hooks.
- **FSRS Sprint & Look-Alikes (`/practice`)** — Spaced repetition reviews powered by `ts-fsrs`, paired with targeted interleaving drills for commonly confused kana (`シ/ツ`, `ソ/ン`, `さ/ち`, and friends).
- **Calligraphy Dojo (`/dojo`)** — Velocity-sensitive brush canvas powered by `perfect-freehand`, complete with animated ghost stroke guides and geometric stroke-order/shape grading.
- **KanaType Sprint (`/typing`)** — Flow-typing practice with live KPM (kana per minute), accuracy tracking, optional hints, and drills focused on your trouble characters.
- **Kana Rush Arcade (`/arcade`)** — Arcade mode where you shatter falling wooden *ema* plaques by typing their Romaji before they cross the line.
- **Real-World Sign Decoder (`/decoder`)** — Practice reading Katakana menus, metro signs, and arcade marquees syllable by syllable.
- **Common Words & Phrases (`/phrases`)** — Everyday greetings, cafe orders, and loanwords practiced in pure Hiragana or Katakana.

---

## Tech & Architecture

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion + Lucide Icons
- **Spaced Repetition:** [`ts-fsrs`](https://github.com/open-spaced-repetition/ts-fsrs) scheduling with response-time and stroke-accuracy tracking
- **Brush & Stroke Grading:** [`perfect-freehand`](https://github.com/steveruizok/perfect-freehand) + custom geometric stroke validator
- **Audio:** Zero-latency Web Audio API tactile sound synthesis + browser Web Speech API (`ja-JP`) pronunciation
- **Storage & Offline:** Local-first persistence via `IndexedDB` (with `localStorage` fallback) and a Service Worker (`public/sw.js`) for PWA installation

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint via Next.js |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

---

## Project Structure

```text
src/
├── app/            # App Router pages (/, /matrix, /practice, /dojo, /typing, /arcade, /decoder, /phrases)
├── components/     # Feature UI, layout shell, settings modal, and PWA installer
├── context/        # ProgressContext for client-side FSRS & preference state
├── data/           # Hiragana/Katakana tables, stroke paths, mnemonics, confusables, phrases, and scenes
├── lib/            # FSRS scheduler, IndexedDB storage, Web Audio/TTS engine, typing & stroke helpers
└── types/          # Shared TypeScript definitions
public/
└── sw.js           # Service worker for offline PWA support
```

---

## Notes

- **Pronunciation Audio:** Speech synthesis uses your browser's built-in `ja-JP` Web Speech API voice. If a Japanese voice isn't installed on your OS, TTS may fall back silently while tactile Web Audio sound effects continue to work.
- **Data Privacy:** Everything stays on your device (`kanasumi_db` in IndexedDB and `kanasumi_prefs_v1` in `localStorage`). No backend or analytics required.
