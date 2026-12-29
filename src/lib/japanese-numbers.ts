export interface NumberBreakdownPart {
  /** Numeric value of this chunk (e.g. 20000, 300, 40, 5) */
  value: number;
  /** Place label (e.g. "10,000s (万)", "1,000s (千)", "100s (百)", "10s (十)", "1s") */
  placeLabel: string;
  /** Kanji for this chunk */
  kanji: string;
  /** Hiragana for this chunk */
  hiragana: string;
  /** Romaji for this chunk */
  romaji: string;
  /** Explanation of how this chunk is formed */
  formula: string;
  /** Whether this chunk has an irregular sound change (rendaku / sokuon) */
  isIrregular: boolean;
  /** Note about the sound change if irregular */
  irregularNote?: string;
}

export interface ConvertedJapaneseNumber {
  num: number;
  kanji: string;
  hiragana: string;
  hiraganaSpaced: string;
  romaji: string;
  parts: NumberBreakdownPart[];
}

export interface CoreNumberEntry {
  num: number;
  kanji: string;
  hiragana: string;
  romaji: string;
  pitch?: string;
  altHiragana?: string;
  altRomaji?: string;
  note?: string;
}

export interface NumberRuleCard {
  id: string;
  title: string;
  subtitle: string;
  formula: string;
  description: string;
  examples: {
    num: string;
    kanji: string;
    hiragana: string;
    romaji: string;
    highlight?: boolean;
    note?: string;
  }[];
}

export const CORE_NUMBERS: CoreNumberEntry[] = [
  {
    num: 0,
    kanji: '〇 / 零',
    hiragana: 'れい',
    romaji: 'rei',
    pitch: 'HL',
    altHiragana: 'ぜろ',
    altRomaji: 'zero',
    note: 'ぜろ (zero) is common in everyday speech; れい (rei) is used in math & formal contexts.',
  },
  { num: 1, kanji: '一', hiragana: 'いち', romaji: 'ichi', pitch: 'LH' },
  { num: 2, kanji: '二', hiragana: 'に', romaji: 'ni', pitch: 'HL' },
  { num: 3, kanji: '三', hiragana: 'さん', romaji: 'san', pitch: 'HLL' },
  {
    num: 4,
    kanji: '四',
    hiragana: 'よん',
    romaji: 'yon',
    pitch: 'HL',
    altHiragana: 'し',
    altRomaji: 'shi',
    note: 'よん is preferred for counting & combining (40 = よんじゅう). し sounds like "death" (死).',
  },
  { num: 5, kanji: '五', hiragana: 'ご', romaji: 'go', pitch: 'HL' },
  { num: 6, kanji: '六', hiragana: 'ろく', romaji: 'roku', pitch: 'LH' },
  {
    num: 7,
    kanji: '七',
    hiragana: 'なな',
    romaji: 'nana',
    pitch: 'HL',
    altHiragana: 'しち',
    altRomaji: 'shichi',
    note: 'なな is preferred in combinations (70 = ななじゅう) to avoid confusion with いち (1) or し (4).',
  },
  { num: 8, kanji: '八', hiragana: 'はち', romaji: 'hachi', pitch: 'LH' },
  {
    num: 9,
    kanji: '九',
    hiragana: 'きゅう',
    romaji: 'kyū',
    pitch: 'HL',
    altHiragana: 'く',
    altRomaji: 'ku',
    note: 'きゅう is standard for combining (90 = きゅうじゅう); く is used in 9 o\'clock (くじ) or September.',
  },
  { num: 10, kanji: '十', hiragana: 'じゅう', romaji: 'jū', pitch: 'HL' },
  {
    num: 100,
    kanji: '百',
    hiragana: 'ひゃく',
    romaji: 'hyaku',
    pitch: 'LH',
    note: 'Do not add いち before 百 for 100.',
  },
  {
    num: 1000,
    kanji: '千',
    hiragana: 'せん',
    romaji: 'sen',
    pitch: 'HL',
    note: 'Do not add いち before 千 for standalone 1,000.',
  },
  {
    num: 10000,
    kanji: '万',
    hiragana: 'いちまん',
    romaji: 'ichiman',
    pitch: 'LHHL',
    note: 'Unlike 100 and 1,000, 10,000 always includes いち (いちまん).',
  },
];

export const NUMBER_RULES: NumberRuleCard[] = [
  {
    id: 'teens',
    title: '11 – 19: Ten + Digit',
    subtitle: 'じゅう + 1〜9',
    formula: '10 (じゅう) + ones digit',
    description:
      'Numbers from 11 to 19 are formed by placing じゅう (10) first, followed directly by the ones digit.',
    examples: [
      { num: '11', kanji: '十一', hiragana: 'じゅういち', romaji: 'jūichi' },
      { num: '14', kanji: '十四', hiragana: 'じゅうよん', romaji: 'jūyon' },
      { num: '17', kanji: '十七', hiragana: 'じゅうなな', romaji: 'jūnana' },
      { num: '19', kanji: '十九', hiragana: 'じゅうきゅう', romaji: 'jūkyū' },
    ],
  },
  {
    id: 'tens',
    title: '20 – 99: Digit × Ten + Digit',
    subtitle: '2〜9 + じゅう (+ 1〜9)',
    formula: 'tens digit + じゅう + ones digit',
    description:
      'Multiply じゅう by placing the tens digit in front of it, then add the ones digit if it is not 0.',
    examples: [
      { num: '20', kanji: '二十', hiragana: 'にじゅう', romaji: 'nijū' },
      { num: '35', kanji: '三十五', hiragana: 'さんじゅうご', romaji: 'sanjūgo' },
      { num: '42', kanji: '四十二', hiragana: 'よんじゅうに', romaji: 'yonjūni' },
      { num: '89', kanji: '八十九', hiragana: 'はちじゅうきゅう', romaji: 'hachijūkyū' },
    ],
  },
  {
    id: 'hundreds',
    title: '100s (百 ひゃく) & Sound Changes',
    subtitle: '300, 600, 800 change sound',
    formula: 'digit + ひゃく (100 = ひゃく)',
    description:
      'Most hundreds follow "digit + ひゃく", but 300, 600, and 800 undergo sound softening or double-consonant (っ) shifts for smoother pronunciation.',
    examples: [
      { num: '100', kanji: '百', hiragana: 'ひゃく', romaji: 'hyaku', note: 'No いち' },
      {
        num: '300',
        kanji: '三百',
        hiragana: 'さんびゃく',
        romaji: 'sanbyaku',
        highlight: true,
        note: 'ひゃく → びゃく',
      },
      {
        num: '600',
        kanji: '六百',
        hiragana: 'ろっぴゃく',
        romaji: 'roppyaku',
        highlight: true,
        note: 'ろく + ひゃく → ろっぴゃく',
      },
      {
        num: '800',
        kanji: '八百',
        hiragana: 'はっぴゃく',
        romaji: 'happyaku',
        highlight: true,
        note: 'はち + ひゃく → はっぴゃく',
      },
    ],
  },
  {
    id: 'thousands',
    title: '1,000s (千 せん) & Sound Changes',
    subtitle: '3,000 & 8,000 change sound',
    formula: 'digit + せん (1,000 = せん)',
    description:
      'Thousands use せん. Watch out for 3,000 (さんぜん) and 8,000 (はっせん), which shift for easier pronunciation.',
    examples: [
      { num: '1,000', kanji: '千', hiragana: 'せん', romaji: 'sen', note: 'No いち' },
      { num: '2,000', kanji: '二千', hiragana: 'にせん', romaji: 'nisen' },
      {
        num: '3,000',
        kanji: '三千',
        hiragana: 'さんぜん',
        romaji: 'sanzen',
        highlight: true,
        note: 'せん → ぜん',
      },
      {
        num: '8,000',
        kanji: '八千',
        hiragana: 'はっせん',
        romaji: 'hassen',
        highlight: true,
        note: 'はち + せん → はっせん',
      },
    ],
  },
  {
    id: 'man',
    title: '10,000s (万 まん): Four-Digit Grouping',
    subtitle: 'Japanese groups by 10,000s, not 1,000s',
    formula: '(1〜9999) + まん + remainder',
    description:
      'Instead of grouping by 3 zeros (thousand, million), Japanese groups by 4 zeros (万 man = 10,000). Think of 50,000 as "5 × 10,000" (ごまん).',
    examples: [
      {
        num: '10,000',
        kanji: '一万',
        hiragana: 'いちまん',
        romaji: 'ichiman',
        highlight: true,
        note: 'Includes いち',
      },
      { num: '25,000', kanji: '二万五千', hiragana: 'にまんごせん', romaji: 'nimangosen' },
      { num: '100,000', kanji: '十万', hiragana: 'じゅうまん', romaji: 'jūman', note: '10 × 10,000' },
      { num: '1,000,000', kanji: '百万', hiragana: 'ひゃくまん', romaji: 'hyakuman', note: '100 × 10,000' },
    ],
  },
];

const ONES: Record<number, { kanji: string; hiragana: string; romaji: string }> = {
  1: { kanji: '一', hiragana: 'いち', romaji: 'ichi' },
  2: { kanji: '二', hiragana: 'に', romaji: 'ni' },
  3: { kanji: '三', hiragana: 'さん', romaji: 'san' },
  4: { kanji: '四', hiragana: 'よん', romaji: 'yon' },
  5: { kanji: '五', hiragana: 'ご', romaji: 'go' },
  6: { kanji: '六', hiragana: 'ろく', romaji: 'roku' },
  7: { kanji: '七', hiragana: 'なな', romaji: 'nana' },
  8: { kanji: '八', hiragana: 'はち', romaji: 'hachi' },
  9: { kanji: '九', hiragana: 'きゅう', romaji: 'kyū' },
};

function convertUnder10000(
  n: number,
  options?: { isBeforeMan?: boolean; multiplier?: number }
): NumberBreakdownPart[] {
  const parts: NumberBreakdownPart[] = [];
  const mult = options?.multiplier ?? 1;
  const suffixLabel = options?.isBeforeMan ? ' (in 万)' : '';

  const thousands = Math.floor(n / 1000);
  const hundreds = Math.floor((n % 1000) / 100);
  const tens = Math.floor((n % 100) / 10);
  const ones = n % 10;

  if (thousands > 0) {
    let hiragana = `${ONES[thousands].hiragana}せん`;
    let romaji = `${ONES[thousands].romaji}sen`;
    let kanji = `${ONES[thousands].kanji}千`;
    let isIrregular = false;
    let irregularNote: string | undefined;
    let formula = `${ONES[thousands].hiragana} (${thousands}) + せん (1,000)`;

    if (thousands === 1) {
      if (options?.isBeforeMan) {
        hiragana = 'いっせん';
        romaji = 'issen';
        kanji = '一千';
        isIrregular = true;
        irregularNote = 'いち + せん becomes いっせん before 万';
        formula = 'いち (1) + せん (1,000) → いっせん';
      } else {
        hiragana = 'せん';
        romaji = 'sen';
        kanji = '千';
        formula = '1,000 = せん (no いち)';
      }
    } else if (thousands === 3) {
      hiragana = 'さんぜん';
      romaji = 'sanzen';
      isIrregular = true;
      irregularNote = 'せん voices to ぜん after さん';
      formula = 'さん (3) + せん → さんぜん';
    } else if (thousands === 8) {
      hiragana = 'はっせん';
      romaji = 'hassen';
      isIrregular = true;
      irregularNote = 'はち + せん contracts to はっせん';
      formula = 'はち (8) + せん → はっせん';
    }

    parts.push({
      value: thousands * 1000 * mult,
      placeLabel: `1,000s (千)${suffixLabel}`,
      kanji,
      hiragana,
      romaji,
      formula,
      isIrregular,
      irregularNote,
    });
  }

  if (hundreds > 0) {
    let hiragana = `${ONES[hundreds].hiragana}ひゃく`;
    let romaji = `${ONES[hundreds].romaji}hyaku`;
    let kanji = `${ONES[hundreds].kanji}百`;
    let isIrregular = false;
    let irregularNote: string | undefined;
    let formula = `${ONES[hundreds].hiragana} (${hundreds}) + ひゃく (100)`;

    if (hundreds === 1) {
      hiragana = 'ひゃく';
      romaji = 'hyaku';
      kanji = '百';
      formula = '100 = ひゃく (no いち)';
    } else if (hundreds === 3) {
      hiragana = 'さんびゃく';
      romaji = 'sanbyaku';
      isIrregular = true;
      irregularNote = 'ひゃく voices to びゃく after さん';
      formula = 'さん (3) + ひゃく → さんびゃく';
    } else if (hundreds === 6) {
      hiragana = 'ろっぴゃく';
      romaji = 'roppyaku';
      isIrregular = true;
      irregularNote = 'ろく + ひゃく contracts to ろっぴゃく';
      formula = 'ろく (6) + ひゃく → ろっぴゃく';
    } else if (hundreds === 8) {
      hiragana = 'はっぴゃく';
      romaji = 'happyaku';
      isIrregular = true;
      irregularNote = 'はち + ひゃく contracts to はっぴゃく';
      formula = 'はち (8) + ひゃく → はっぴゃく';
    }

    parts.push({
      value: hundreds * 100 * mult,
      placeLabel: `100s (百)${suffixLabel}`,
      kanji,
      hiragana,
      romaji,
      formula,
      isIrregular,
      irregularNote,
    });
  }

  if (tens > 0) {
    const isOne = tens === 1;
    parts.push({
      value: tens * 10 * mult,
      placeLabel: `10s (十)${suffixLabel}`,
      kanji: isOne ? '十' : `${ONES[tens].kanji}十`,
      hiragana: isOne ? 'じゅう' : `${ONES[tens].hiragana}じゅう`,
      romaji: isOne ? 'jū' : `${ONES[tens].romaji}jū`,
      formula: isOne
        ? '10 = じゅう (no いち)'
        : `${ONES[tens].hiragana} (${tens}) + じゅう (10)`,
      isIrregular: false,
    });
  }

  if (ones > 0) {
    parts.push({
      value: ones * mult,
      placeLabel: `1s${suffixLabel}`,
      kanji: ONES[ones].kanji,
      hiragana: ONES[ones].hiragana,
      romaji: ONES[ones].romaji,
      formula: `${ones} = ${ONES[ones].hiragana}`,
      isIrregular: false,
    });
  }

  return parts;
}

/**
 * Converts an integer from 0 to 99,999,999 into Japanese Kanji, Hiragana,
 * Romaji, and a step-by-step place-value breakdown.
 */
export function convertToJapaneseNumber(rawNum: number): ConvertedJapaneseNumber {
  const clamped = Math.max(0, Math.min(99_999_999, Math.floor(rawNum || 0)));

  if (clamped === 0) {
    return {
      num: 0,
      kanji: '零',
      hiragana: 'れい',
      hiraganaSpaced: 'れい',
      romaji: 'rei',
      parts: [
        {
          value: 0,
          placeLabel: 'Zero',
          kanji: '零',
          hiragana: 'れい',
          romaji: 'rei',
          formula: '0 = れい (or ぜろ in everyday speech)',
          isIrregular: false,
        },
      ],
    };
  }

  const manBlock = Math.floor(clamped / 10_000);
  const lowBlock = clamped % 10_000;
  const parts: NumberBreakdownPart[] = [];

  if (manBlock > 0) {
    const manSubParts = convertUnder10000(manBlock, {
      isBeforeMan: true,
      multiplier: 10_000,
    });
    // Attach 万 (まん) to the last sub-part of the man block
    const lastIdx = manSubParts.length - 1;
    manSubParts.forEach((p, idx) => {
      if (idx === lastIdx) {
        parts.push({
          ...p,
          kanji: `${p.kanji}万`,
          hiragana: `${p.hiragana}まん`,
          romaji: `${p.romaji}man`,
          formula: `${p.formula} + まん (10,000)`,
        });
      } else {
        parts.push(p);
      }
    });
  }

  if (lowBlock > 0) {
    parts.push(...convertUnder10000(lowBlock));
  }

  return {
    num: clamped,
    kanji: parts.map((p) => p.kanji).join(''),
    hiragana: parts.map((p) => p.hiragana).join(''),
    hiraganaSpaced: parts.map((p) => p.hiragana).join(' '),
    romaji: parts.map((p) => p.romaji).join(' '),
    parts,
  };
}
