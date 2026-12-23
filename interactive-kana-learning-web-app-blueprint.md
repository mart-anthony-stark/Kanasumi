# Project Blueprint: KanaFlow (Interactive Hiragana & Katakana Mastery)

## 1. Vision & Core Concept

**KanaFlow** is a tactile, motion-driven web application designed to help learners achieve effortless reading and writing fluency in Japanese **Hiragana** and **Katakana**. Instead of passive flashcard flipping or static tables, the platform pairs **cognitive science learning protocols** with **high-craft micro-interactions, stroke physics, and responsive audio-visual feedback** so every character feels memorable and rewarding to practice.

---

## 2. Science-Backed Learning Architecture

Every interaction on the platform maps directly to an evidence-based memory and motor-learning technique:

### A. FSRS Spaced Repetition (Algorithmic Retention)

* **Why it works:** Reviewing characters right before the memory trace decays maximizes long-term retention while cutting total study time.
* **Implementation:** Use **FSRS (Free Spaced Repetition Scheduler)** (`ts-fsrs`) to track individual recall stability and difficulty per character, automatically scheduling reviews at optimal intervals.

### B. Active Recall & Production Over Recognition

* **Why it works:** Actively retrieving a pronunciation or drawing a character from memory builds far stronger neural pathways than multiple-choice guessing.
* **Implementation:**
  * **Type-to-Recall Sprint:** Users type the Romaji reading directly under mild time pacing.
  * **Blind Stroke Recall:** After initial onboarding, guide lines fade away, requiring the learner to draw the kana from memory before revealing the reference overlay.

### C. Dual-Coding & Visual Morphing Mnemonics

* **Why it works:** Combining verbal associations with concrete visual imagery creates two independent retrieval cues (Paivio’s Dual-Coding Theory).
* **Implementation:** Each character includes a bespoke SVG illustration that **morphs smoothly into the kana strokes** (e.g., *あ (a)* morphing from an **a**pple with a leaf; *キ (ki)* morphing from a **ke**y).

### D. Interleaving & Visual-Confusable Drills

* **Why it works:** Mixing similar-looking items forces the brain to discriminate subtle structural differences rather than relying on short-term pattern guessing.
* **Implementation:** Dedicated "Look-Alike Showdowns" that interleave notorious look-alikes:
  * **Hiragana:** さ / ち, ね / れ / わ, る / ろ, め / ぬ, は / ほ
  * **Katakana:** シ / ツ, ソ / ン, ク / ケ / タ, ウ / ワ / フ

### E. Contextual Reading & Orthographic Mapping

* **Why it works:** Learning characters inside real words cements pronunciation rules (Dakuten, Handakuten, Yoon digraphs, Sokuon small *tsu*, and Chouonpu long vowels) faster than isolated drills.
* **Implementation:** Progressive word-building mini-cards unlocked immediately after mastering just 5–10 characters (e.g., unlocking *あおい (blue)* and *いえ (house)* right after the vowel row).

### F. Chunked Micro-Sessions & Session Pacing

* **Why it works:** Short, focused 3-to-5-minute bursts prevent cognitive overload and maintain high attention.
* **Implementation:** Lessons are structured into 10-card micro-sprints with clear completion milestones and an anti-burnout daily review cap.

---

## 3. Signature Interactive Modes & Fancy Animations

### 1. Live Calligraphy & Stroke-Order Dojo

* **Interactive Mechanic:** Users trace or freehand-draw characters using mouse, trackpad, or touch/stylus.
* **Animation & Feel:**
  * **Calligraphic Brush Physics:** Variable stroke width based on pointer velocity and simulated brush pressure, ending with authentic *tome* (stop), *hane* (hook), and *harai* (sweep) tails.
  * **Animated Ghost Guide:** Glowing ink ribbon animates along the exact stroke order and direction vector before the user draws.
  * **Smart Stroke Validator:** Checks stroke count, direction angles, and relative bounding-box proportions using normalized point-cloud matching (`KanjiVG` SVG path data).
  * **Celebration Burst:** Completing a character cleanly triggers a subtle *sumi-e* ink ripple and tactile spring snap.

### 2. Mnemonic Morphing Stage

* **Interactive Mechanic:** A scrubbable slider or hover/tap toggle lets learners transition between the illustrated mnemonic object and the final kana glyph.
* **Animation & Feel:**
  * **SVG Path Morphing:** Smoothly interpolates vector paths between the illustration and brush strokes while playing native pronunciation audio.
  * **3D Tilt Card:** Subtle pointer-tracked perspective tilt with layered parallax between the mnemonic art, furigana hint, and brush stroke layer.

### 3. Rhythm & Reflex Typing Arcade ("Kana Rush")

* **Interactive Mechanic:** Flowing tiles or falling *emas* (wooden plaques) display kana; typing the matching Romaji shatters the tile in mid-air before it crosses the line.
* **Animation & Feel:**
  * **Combo Kinetic Typography:** Consecutive fast answers build a combo meter with dynamic spring scaling, particle sparks, and pitch-escalating woodblock/koto sound effects.
  * **Adaptive Speed:** Automatically adjusts pace based on user reaction latency (targeting the optimal \~85% challenge sweet spot).

### 4. Interactive Gojūon Matrix (Living Kana Chart)

* **Interactive Mechanic:** A unified, filterable Hiragana ↔ Katakana grid where every cell is a live mastery heatmap.
* **Animation & Feel:**
  * **Shared-Element Layout Transitions:** Toggling between Hiragana and Katakana smoothly morphs each cell in place, visually highlighting structural parallels (e.g., *か* → *カ*, *せ* → *セ*).
  * **Mastery Aura:** Each cell fills like a watercolor wash from unlearned (paper white) → learning (amber) → mastered (indigo/vermilion), with instant audio + stroke preview on hover.

### 5. Real-World Loanword & Sign Decoder (Katakana Focus)

* **Interactive Mechanic:** Interactive illustrated scenes (Tokyo ramen shop menu, train station sign, retro game arcade) where learners tap Katakana signs and decode loanwords (*gairaigo*) syllable by syllable.
* **Animation & Feel:** Neon sign flicker reveals, flip-tile syllable breakdown, and native audio playback comparing Japanese mora timing with the English root word.

---

## 4. Recommended Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router) + TypeScript** | Fast routing, static asset optimization, and strong typing for kana/stroke data. |
| **Styling** | **Tailwind CSS** | Rapid layout styling with custom Japanese-inspired design tokens (*washi* paper, *sumi* ink, *vermilion* accent). |
| **Motion & Physics** | **Motion (Framer Motion)** | Spring physics, shared-element layout transitions, gesture dragging, and orchestrated page choreography. |
| **SVG & Brush Strokes** | **HTML5 Canvas / SVG + `perfect-freehand`** | Pressure-sensitive calligraphic brush rendering and smooth SVG stroke-order animations. |
| **Spaced Repetition** | **`ts-fsrs`** | Modern, scientifically validated FSRS scheduling algorithm running client-side or synced to DB. |
| **Kana Stroke Data** | **KanjiVG (Hiragana/Katakana subset)** | Open-source vector stroke paths, stroke order, and directional coordinates. |
| **Audio Engine** | **Web Audio API / Howler.js** | Zero-latency native Japanese voice recordings + subtle tactile UI sound effects (brush swish, woodblock tap). |
| **Persistence / Auth** | **LocalStorage / IndexedDB + Supabase (Optional)** | Instant offline-first progress saving with optional cloud sync and streak backup. |

---

## 5. Data Model Overview

```ts
export type ScriptType = 'hiragana' | 'katakana';
export type KanaCategory = 'gojuon' | 'dakuten' | 'handakuten' | 'yoon';

export interface KanaCharacter {
  id: string;                 // e.g., "hira_ka", "kata_shi"
  kana: string;               // e.g., "か", "シ"
  romaji: string[];           // e.g., ["ka"], ["shi", "si"]
  script: ScriptType;
  category: KanaCategory;
  row: string;                // e.g., "a", "ka", "sa"
  column: string;             // e.g., "a", "i", "u", "e", "o"
  counterpartId: string;      // Links Hiragana <-> Katakana equivalent
  confusableIds: string[];    // Visually similar characters for interleaving
  strokePaths: string[];      // SVG path data for animated guide & grading
  mnemonic: {
    keyword: string;          // e.g., "Key"
    story: string;            // Short vivid dual-coding hook
    illustrationSvg: string;  // Vector paths for morph animation
  };
  audioUrl: string;           // Native speaker pronunciation clip
  sampleWords: {
    word: string;
    romaji: string;
    meaning: string;
    audioUrl: string;
  }[];
}

export interface UserCardProgress {
  kanaId: string;
  stability: number;          // FSRS memory stability
  difficulty: number;         // FSRS item difficulty
  dueDate: string;            // ISO timestamp for next scheduled review
  reps: number;
  lapses: number;
  avgResponseMs: number;      // Tracks recall fluency speed
  strokeAccuracy: number;     // 0-100 score from Calligraphy Dojo
}
```

---

## 6. Phased Development Roadmap

### Phase 1: Core Engine & Interactive Matrix (Weeks 1–2)

* Set up Next.js, Tailwind CSS, Motion, and complete Hiragana + Katakana JSON dataset (including Dakuten and Yoon).
* Build the **Living Gojūon Matrix** with smooth Hiragana ↔ Katakana layout morphing and native audio playback.
* Implement **Mnemonic Morphing Cards** with 3D spring physics.

### Phase 2: FSRS Spaced Repetition & Active Recall Drills (Weeks 3–4)

* Integrate `ts-fsrs` with local IndexedDB persistence.
* Build the **3-Minute Micro-Session Engine** mixing new character introductions, Romaji typing recall, and audio-to-kana recognition.
* Add the **Look-Alike Interleaving Mode** specifically targeting high-confusion pairs (*シ/ツ*, *ソ/ン*, *ぬ/め*, *れ/わ/ね*).

### Phase 3: Calligraphy Dojo & Stroke Grading (Weeks 5–6)

* Integrate `KanjiVG` stroke path data and `perfect-freehand` brush rendering.
* Build stroke-order animation previews and geometric stroke validation (stroke count, direction, and proximity scoring).
* Add **Blind Stroke Recall** mode once a character reaches intermediate FSRS stability.

### Phase 4: Gamified Fluency & Contextual Immersion (Weeks 7–8)

* Build **Kana Rush** (kinetic typing arcade with combo physics and sound design).
* Launch **Real-World Sign & Menu Decoder** for contextual Katakana/Hiragana reading practice.
* Optimize mobile touch drawing, keyboard shortcuts, and offline PWA support.

---

## 7. Key UX & Aesthetic Guardrails

* \*\* Tactile Modern Washi Palette:\*\* Warm off-white paper canvas (`#FAF8F5`), deep *sumi* ink (`#1C1B18`), *vermilion* stamp accents (`#E04F33`), and *indigo* mastery states (`#2B4C7E`) with full dark-mode support.
* **Motion with Purpose:** Every animation must reinforce spatial memory, stroke direction, or immediate feedback—never block fast keyboard learners with unskippable transitions.
* **Zero-Friction Start:** Allow learners to start their first 5-character interactive lesson immediately on the landing page with zero sign-up wall.

```

I have created `project.md` outlining the learning science methodology, signature animated modes, tech stack, data schema, and phased roadmap for **KanaFlow**. Let me know if you would like to generate the initial project scaffold, create the structured JSON dataset for Hiragana/Katakana, or prototype the interactive Calligraphy Dojo component next!
```