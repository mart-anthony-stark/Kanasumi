import { ALL_KANA } from '@/data';
import { COMMON_PHRASES } from '@/data/phrases';
import { getMasteryLevel } from '@/lib/fsrs';
import type { KanaCategory, KanaCharacter, ScriptType, UserCardProgress } from '@/types/kana';

export type TypingPoolCategory = 'gojuon' | 'dakuten' | 'yoon' | 'all' | 'weakest';
export type TypingScriptFilter = ScriptType | 'both';
export type TypingSourceMode = 'kana' | 'words';

export interface TypingToken {
  uid: string;
  kana: string;
  kanaId?: string;
  acceptedRomaji: string[];
  displayHint: string;
  /** Group index for words mode so we can highlight/space words cleanly */
  wordIndex: number;
  wordMeaning?: string;
  wordJapanese?: string;
  isWordStart?: boolean;
  isWordEnd?: boolean;
}

const KANA_MAP = new Map<string, KanaCharacter>();
for (const k of ALL_KANA) {
  KANA_MAP.set(k.kana, k);
}

const EXTRA_DIGRAPHS: Record<string, string[]> = {
  // Katakana loanword combinations
  ファ: ['fa'],
  フィ: ['fi'],
  フェ: ['fe'],
  フォ: ['fo'],
  ティ: ['ti', 'thi'],
  ディ: ['di', 'dhi'],
  トゥ: ['tu', 'twu'],
  ドゥ: ['du', 'dwu'],
  ウィ: ['wi'],
  ウェ: ['we'],
  ウォ: ['wo'],
  ヴァ: ['va'],
  ヴィ: ['vi'],
  ヴ: ['vu'],
  ヴェ: ['ve'],
  ヴォ: ['vo'],
  シェ: ['she', 'sye'],
  ジェ: ['je', 'jye', 'zie'],
  チェ: ['che', 'tye'],
  ツァ: ['tsa'],
  ツィ: ['tsi'],
  ツェ: ['tse'],
  ツォ: ['tso'],
  // Extra yoon not in the 15-row subset
  ひゃ: ['hya'],
  ひゅ: ['hyu'],
  ひょ: ['hyo'],
  みゃ: ['mya'],
  みゅ: ['myu'],
  みょ: ['myo'],
  ぎゃ: ['gya'],
  ぎゅ: ['gyu'],
  ぎょ: ['gyo'],
  じゃ: ['ja', 'jya', 'zya'],
  じゅ: ['ju', 'jyu', 'zyu'],
  じょ: ['jo', 'jyo', 'zyo'],
  びゃ: ['bya'],
  びゅ: ['byu'],
  びょ: ['byo'],
  ぴゃ: ['pya'],
  ぴゅ: ['pyu'],
  ぴょ: ['pyo'],
  ヒャ: ['hya'],
  ヒュ: ['hyu'],
  ヒョ: ['hyo'],
  ミャ: ['mya'],
  ミュ: ['myu'],
  ミョ: ['myo'],
  ギャ: ['gya'],
  ギュ: ['gyu'],
  ギョ: ['gyo'],
  ジャ: ['ja', 'jya', 'zya'],
  ジュ: ['ju', 'jyu', 'zyu'],
  ジョ: ['jo', 'jyo', 'zyo'],
  ビャ: ['bya'],
  ビュ: ['byu'],
  ビョ: ['byo'],
  ピャ: ['pya'],
  ピュ: ['pyu'],
  ピョ: ['pyo'],
};

function matchesCategory(cat: KanaCategory, selected: TypingPoolCategory): boolean {
  if (selected === 'all' || selected === 'weakest') return true;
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

export function getKanaPool(
  script: TypingScriptFilter,
  category: TypingPoolCategory,
  progressMap: Record<string, UserCardProgress>,
  customKanaIds?: string[]
): KanaCharacter[] {
  if (customKanaIds && customKanaIds.length > 0) {
    const customSet = new Set(customKanaIds);
    const filtered = ALL_KANA.filter((k) => customSet.has(k.id));
    if (filtered.length > 0) return filtered;
  }

  const base = ALL_KANA.filter(
    (k) =>
      (script === 'both' || k.script === script) &&
      matchesCategory(k.category, category)
  );

  if (category !== 'weakest') return base;

  const weighted: KanaCharacter[] = [];
  for (const k of base) {
    const card = progressMap[k.id];
    const mastery = getMasteryLevel(card);
    const weight =
      mastery === 'unlearned' || (card && card.lapses > 0)
        ? 4
        : mastery === 'learning'
          ? 2
          : 1;
    for (let i = 0; i < weight; i++) weighted.push(k);
  }
  return weighted.length > 0 ? weighted : base;
}

export function generateKanaTokens(
  count: number,
  script: TypingScriptFilter,
  category: TypingPoolCategory,
  progressMap: Record<string, UserCardProgress>,
  seedOffset = 0,
  customKanaIds?: string[]
): TypingToken[] {
  const pool = getKanaPool(script, category, progressMap, customKanaIds);
  if (pool.length === 0) return [];

  const tokens: TypingToken[] = [];
  let lastId = '';

  for (let i = 0; i < count; i++) {
    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && pick.id === lastId) {
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    lastId = pick.id;

    tokens.push({
      uid: `k-${seedOffset + i}-${pick.id}`,
      kana: pick.kana,
      kanaId: pick.id,
      acceptedRomaji: pick.id.endsWith('_n') ? ['n'] : pick.romaji,
      displayHint: pick.romaji[0],
      wordIndex: seedOffset + i,
      isWordStart: true,
      isWordEnd: true,
    });
  }

  return tokens;
}

/**
 * Tokenizes a Japanese word (hiragana or katakana) into typeable syllable tokens.
 * Handles digraphs (しゃ, ファ), sokuon (っ/ッ), and katakana long vowel (ー).
 */
export function tokenizeJapaneseWord(
  japanese: string,
  meaning: string,
  wordIndex: number
): TypingToken[] | null {
  const clean = japanese.replace(/[\s・、。！？「」()（）]/g, '');
  if (!clean) return null;

  const rawUnits: { kana: string; kanaId?: string; romaji: string[] }[] = [];
  let idx = 0;

  while (idx < clean.length) {
    const two = clean.slice(idx, idx + 2);
    if (two.length === 2) {
      const k2 = KANA_MAP.get(two);
      if (k2) {
        rawUnits.push({ kana: two, kanaId: k2.id, romaji: k2.romaji });
        idx += 2;
        continue;
      }
      if (EXTRA_DIGRAPHS[two]) {
        rawUnits.push({ kana: two, romaji: EXTRA_DIGRAPHS[two] });
        idx += 2;
        continue;
      }
    }

    const one = clean[idx];
    if (one === 'っ' || one === 'ッ') {
      rawUnits.push({ kana: one, romaji: ['xtu', 'ltu'] });
      idx += 1;
      continue;
    }
    if (one === 'ー') {
      rawUnits.push({ kana: one, romaji: ['-'] });
      idx += 1;
      continue;
    }

    const k1 = KANA_MAP.get(one);
    if (k1) {
      rawUnits.push({ kana: one, kanaId: k1.id, romaji: k1.romaji });
      idx += 1;
      continue;
    }

    if (EXTRA_DIGRAPHS[one]) {
      rawUnits.push({ kana: one, romaji: EXTRA_DIGRAPHS[one] });
      idx += 1;
      continue;
    }

    // Unsupported character (e.g. kanji), skip this word
    return null;
  }

  // Second pass: resolve sokuon (っ/ッ), long vowel (ー), and ん before vowels
  const tokens: TypingToken[] = rawUnits.map((u, i) => {
    let accepted = [...u.romaji];
    let displayHint = u.romaji[0];

    if (u.kana === 'っ' || u.kana === 'ッ') {
      const next = rawUnits[i + 1];
      const consonants = new Set<string>();
      if (next) {
        for (const r of next.romaji) {
          const ch = r[0];
          if (ch && !'aiueon'.includes(ch)) {
            consonants.add(ch);
          }
        }
      }
      const list = [...consonants];
      if (list.length > 0) {
        accepted = [...list, 'xtu', 'ltu'];
        displayHint = list[0];
      }
    } else if (u.kana === 'ー') {
      const prev = rawUnits[i - 1];
      const vowels = new Set<string>();
      if (prev) {
        for (const r of prev.romaji) {
          const lastChar = r[r.length - 1];
          if (lastChar && 'aiueo'.includes(lastChar)) {
            vowels.add(lastChar);
          }
        }
      }
      const vList = [...vowels];
      if (vList.length > 0) {
        accepted = [...vList, '-'];
        displayHint = vList[0];
      }
    } else if (u.kana === 'ん' || u.kana === 'ン') {
      const next = rawUnits[i + 1];
      const nextStartsWithVowelOrY =
        next && next.romaji.some((r) => 'aiueoy'.includes(r[0]));
      accepted = nextStartsWithVowelOrY ? ['nn'] : ['n'];
      displayHint = accepted[0];
    }

    return {
      uid: `w-${wordIndex}-${i}-${u.kana}`,
      kana: u.kana,
      kanaId: u.kanaId,
      acceptedRomaji: accepted,
      displayHint,
      wordIndex,
      wordMeaning: meaning,
      wordJapanese: clean,
      isWordStart: i === 0,
      isWordEnd: i === rawUnits.length - 1,
    };
  });

  return tokens;
}

interface WordEntry {
  japanese: string;
  meaning: string;
  script: ScriptType;
}

function buildWordBank(): WordEntry[] {
  const seen = new Set<string>();
  const entries: WordEntry[] = [];

  for (const k of ALL_KANA) {
    for (const sw of k.sampleWords) {
      const clean = sw.word.replace(/[\s・、。！？]/g, '');
      if (clean.length >= 2 && clean.length <= 7 && !seen.has(clean)) {
        seen.add(clean);
        entries.push({ japanese: clean, meaning: sw.meaning, script: k.script });
      }
    }
  }

  for (const p of COMMON_PHRASES) {
    const clean = p.japanese.replace(/[\s・、。！？「」()（）]/g, '');
    if (clean.length >= 2 && clean.length <= 9 && !seen.has(clean)) {
      seen.add(clean);
      entries.push({ japanese: clean, meaning: p.meaning, script: p.script });
    }
  }

  return entries;
}

const WORD_BANK = buildWordBank();

export function generateWordTokens(
  wordCount: number,
  script: TypingScriptFilter,
  wordIndexOffset = 0
): TypingToken[] {
  const candidates = WORD_BANK.filter(
    (w) => script === 'both' || w.script === script
  );
  const shuffled = shuffle(candidates);
  const tokens: TypingToken[] = [];
  let producedWords = 0;
  let cursor = 0;

  while (producedWords < wordCount && shuffled.length > 0) {
    const entry = shuffled[cursor % shuffled.length];
    cursor++;
    if (cursor % shuffled.length === 0) {
      // reshuffle on wrap
      shuffled.sort(() => Math.random() - 0.5);
    }
    const wordTokens = tokenizeJapaneseWord(
      entry.japanese,
      entry.meaning,
      wordIndexOffset + producedWords
    );
    if (wordTokens && wordTokens.length > 0) {
      tokens.push(...wordTokens);
      producedWords++;
    }
  }

  return tokens;
}
