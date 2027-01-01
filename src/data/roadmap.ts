export type RoadmapChapterId =
  | 'hiragana-core'
  | 'hiragana-plus'
  | 'katakana-core'
  | 'precision'
  | 'mastery';

export interface RoadmapStage {
  id: string;
  order: number;
  chapter: RoadmapChapterId;
  chapterTitle: string;
  title: string;
  subtitle: string;
  description: string;
  tip: string;
  badgeKana: string;
  kanaIds: string[];
  /** Optional conversation IDs from SAMPLE_CONVERSATIONS for dialogue-focused stages */
  conversationIds?: string[];
  /** Optional numbers-learning focus for number stages */
  numberStage?: 'basic' | 'large';
  /** Optional bonus link to a specialized mode after or alongside the guided lesson */
  companionLink?: {
    href: string;
    label: string;
  };
  /** Landmark icon type along the illustrated road */
  landmark:
    | 'torii'
    | 'sakura'
    | 'lantern'
    | 'bridge'
    | 'bamboo'
    | 'dojo'
    | 'mountain'
    | 'shrine';
}

export const ROADMAP_CHAPTERS: Record<
  RoadmapChapterId,
  { title: string; subtitle: string; colorClass: string; badgeBg: string }
> = {
  'hiragana-core': {
    title: 'Chapter 1 · Hiragana Foundations',
    subtitle: 'Start from zero knowledge with the 46 core curved syllables.',
    colorClass: 'text-vermilion',
    badgeBg: 'bg-vermilion/10 text-vermilion',
  },
  'hiragana-plus': {
    title: 'Chapter 2 · Voiced & Blended Hiragana',
    subtitle: 'Unlock 40 more sounds using tenten (゛), maru (゜), and small ゃゅょ.',
    colorClass: 'text-amber-wash',
    badgeBg: 'bg-amber-wash/15 text-amber-wash',
  },
  'katakana-core': {
    title: 'Chapter 3 · Katakana Expedition',
    subtitle: 'Master the sharp angular script used for loanwords, menus, and signs.',
    colorClass: 'text-indigo-ink dark:text-blue-300',
    badgeBg: 'bg-indigo-ink/10 text-indigo-ink dark:text-blue-300',
  },
  precision: {
    title: 'Chapter 4 · Sharp Eyes & Brush',
    subtitle: 'Conquer look-alike traps (シ/ツ, ソ/ン) and muscle-memory strokes.',
    colorClass: 'text-moss',
    badgeBg: 'bg-moss/15 text-moss',
  },
  mastery: {
    title: 'Chapter 5 · Real-World Mastery',
    subtitle: 'Read real words & phrases, decode street signs, and pass the Grand Master Trial.',
    colorClass: 'text-vermilion',
    badgeBg: 'bg-vermilion/15 text-vermilion',
  },
};

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: 'hira-vowels',
    order: 1,
    chapter: 'hiragana-core',
    chapterTitle: 'Hiragana Foundations',
    title: 'The 5 Vowels',
    subtitle: 'あ · い · う · え · お',
    description: 'Your very first step from zero. Every Japanese syllable ends in one of these 5 pure vowel sounds.',
    tip: 'Listen to each vowel and picture its visual mnemonic story before quizzing.',
    badgeKana: 'あ',
    kanaIds: ['hira_a', 'hira_i', 'hira_u', 'hira_e', 'hira_o'],
    landmark: 'torii',
  },
  {
    id: 'hira-k-s',
    order: 2,
    chapter: 'hiragana-core',
    chapterTitle: 'Hiragana Foundations',
    title: 'K & S Rows',
    subtitle: 'か行 · さ行 (10 kana)',
    description: 'Combine consonants K and S with the 5 vowels. Watch out for し (shi), not "si".',
    tip: 'さ (sa) and き (ki) look similar — notice き has two horizontal bars!',
    badgeKana: 'か',
    kanaIds: [
      'hira_ka', 'hira_ki', 'hira_ku', 'hira_ke', 'hira_ko',
      'hira_sa', 'hira_shi', 'hira_su', 'hira_se', 'hira_so',
    ],
    landmark: 'sakura',
  },
  {
    id: 'hira-t-n',
    order: 3,
    chapter: 'hiragana-core',
    chapterTitle: 'Hiragana Foundations',
    title: 'T & N Rows',
    subtitle: 'た行 · な行 (10 kana)',
    description: 'Essential syllables for everyday words and particles. Note ち (chi) and つ (tsu).',
    tip: 'ち (chi) faces right like a cheerleader; さ (sa) faces left!',
    badgeKana: 'た',
    kanaIds: [
      'hira_ta', 'hira_chi', 'hira_tsu', 'hira_te', 'hira_to',
      'hira_na', 'hira_ni', 'hira_nu', 'hira_ne', 'hira_no',
    ],
    landmark: 'lantern',
  },
  {
    id: 'hira-h-m',
    order: 4,
    chapter: 'hiragana-core',
    chapterTitle: 'Hiragana Foundations',
    title: 'H & M Rows',
    subtitle: 'は行 · ま行 (10 kana)',
    description: 'Learn H-sounds (including ふ fu) and M-sounds used in common verbs and expressions.',
    tip: 'は (ha), ほ (ho), and ま (ma) all share horizontal crossbars — compare their loops carefully.',
    badgeKana: 'は',
    kanaIds: [
      'hira_ha', 'hira_hi', 'hira_fu', 'hira_he', 'hira_ho',
      'hira_ma', 'hira_mi', 'hira_mu', 'hira_me', 'hira_mo',
    ],
    landmark: 'bridge',
  },
  {
    id: 'hira-y-r-w',
    order: 5,
    chapter: 'hiragana-core',
    chapterTitle: 'Hiragana Foundations',
    title: 'Y, R, W & N',
    subtitle: 'や · ら · わ · ん (11 kana)',
    description: 'Complete all 46 basic Hiragana! Master the soft Japanese R-flap and standalone ん (n).',
    tip: 'わ (wa), ね (ne), and れ (re) share the same left vertical stem — look at the tail!',
    badgeKana: 'ん',
    kanaIds: [
      'hira_ya', 'hira_yu', 'hira_yo',
      'hira_ra', 'hira_ri', 'hira_ru', 'hira_re', 'hira_ro',
      'hira_wa', 'hira_wo', 'hira_n',
    ],
    companionLink: { href: '/matrix', label: 'View full Hiragana Matrix' },
    landmark: 'bamboo',
  },
  {
    id: 'hira-conversations',
    order: 6,
    chapter: 'hiragana-core',
    chapterTitle: 'Hiragana Foundations',
    title: 'First Hiragana Conversations',
    subtitle: '4 Pure-Hiragana Dialogues',
    description: 'Put your 46 Hiragana into action! Read and listen to real introductions, morning greetings, directions, and weather small talk.',
    tip: 'Use Recall Mode to hide Romaji and English, then listen and read each bubble in pure Hiragana.',
    badgeKana: 'は',
    kanaIds: [],
    conversationIds: ['conv_intro', 'conv_morning', 'conv_directions', 'conv_weather'],
    companionLink: { href: '/phrases', label: 'Open Conversations Directory' },
    landmark: 'lantern',
  },
  {
    id: 'hira-dakuten',
    order: 7,
    chapter: 'hiragana-plus',
    chapterTitle: 'Voiced & Blended Hiragana',
    title: 'Dakuten & Handakuten',
    subtitle: 'が〜ぼ · ぱ〜ぽ (25 kana)',
    description: 'Add two dots (゛) to voice K→G, S→Z, T→D, H→B, or a small circle (゜) for H→P.',
    tip: 'You already know the base shapes — just remember the sound shift rule!',
    badgeKana: 'が',
    kanaIds: [
      'hira_ga', 'hira_gi', 'hira_gu', 'hira_ge', 'hira_go',
      'hira_za', 'hira_ji', 'hira_zu', 'hira_ze', 'hira_zo',
      'hira_da', 'hira_di', 'hira_du', 'hira_de', 'hira_do',
      'hira_ba', 'hira_bi', 'hira_bu', 'hira_be', 'hira_bo',
      'hira_pa', 'hira_pi', 'hira_pu', 'hira_pe', 'hira_po',
    ],
    landmark: 'lantern',
  },
  {
    id: 'hira-yoon',
    order: 8,
    chapter: 'hiragana-plus',
    chapterTitle: 'Voiced & Blended Hiragana',
    title: 'Hiragana Yōon Blends',
    subtitle: 'きゃ · しゃ · ちゃ · にゃ · りゃ',
    description: 'Blend an i-column kana with small ゃ, ゅ, or ょ into a single smooth syllable.',
    tip: 'Say both sounds in one beat: き + ゃ = kya (not ki-ya).',
    badgeKana: 'き',
    kanaIds: [
      'hira_kya', 'hira_kyu', 'hira_kyo',
      'hira_sha', 'hira_shu', 'hira_sho',
      'hira_cha', 'hira_chu', 'hira_cho',
      'hira_nya', 'hira_nyu', 'hira_nyo',
      'hira_rya', 'hira_ryu', 'hira_ryo',
    ],
    landmark: 'sakura',
  },
  {
    id: 'numbers-core',
    order: 9,
    chapter: 'hiragana-plus',
    chapterTitle: 'Voiced & Blended Hiragana',
    title: 'Core Numbers (0 – 99)',
    subtitle: 'ぜろ・いち〜きゅうじゅうきゅう',
    description: 'Learn numbers 0–10 and combine them up to 99 for prices, ages, and telling time.',
    tip: 'Use よん (4), なな (7), and きゅう (9) when building tens like よんじゅう (40) or ななじゅう (70).',
    badgeKana: '十',
    kanaIds: [],
    numberStage: 'basic',
    companionLink: { href: '/numbers', label: 'Open Numbers Studio' },
    landmark: 'bamboo',
  },
  {
    id: 'kata-vowels-k-s',
    order: 10,
    chapter: 'katakana-core',
    chapterTitle: 'Katakana Expedition',
    title: 'Katakana Vowels, K & S',
    subtitle: 'ア〜オ · カ〜ソ (15 kana)',
    description: 'Enter the angular world of Katakana! Same sounds as Hiragana, sharper geometric strokes.',
    tip: 'シ (shi) writes strokes horizontally like a smiling face; ツ (tsu) drops vertically!',
    badgeKana: 'ア',
    kanaIds: [
      'kata_a', 'kata_i', 'kata_u', 'kata_e', 'kata_o',
      'kata_ka', 'kata_ki', 'kata_ku', 'kata_ke', 'kata_ko',
      'kata_sa', 'kata_shi', 'kata_su', 'kata_se', 'kata_so',
    ],
    landmark: 'torii',
  },
  {
    id: 'kata-t-n-h',
    order: 11,
    chapter: 'katakana-core',
    chapterTitle: 'Katakana Expedition',
    title: 'Katakana T, N & H',
    subtitle: 'タ行 · ナ行 · ハ行 (15 kana)',
    description: 'Essential Katakana for cafe menus, tech terms, and foreign loanwords.',
    tip: 'Compare ク (ku), ケ (ke), and タ (ta) — count the strokes carefully.',
    badgeKana: 'タ',
    kanaIds: [
      'kata_ta', 'kata_chi', 'kata_tsu', 'kata_te', 'kata_to',
      'kata_na', 'kata_ni', 'kata_nu', 'kata_ne', 'kata_no',
      'kata_ha', 'kata_hi', 'kata_fu', 'kata_he', 'kata_ho',
    ],
    landmark: 'bridge',
  },
  {
    id: 'kata-m-y-r-w',
    order: 12,
    chapter: 'katakana-core',
    chapterTitle: 'Katakana Expedition',
    title: 'Katakana M, Y, R, W & N',
    subtitle: 'マ〜ン (16 kana)',
    description: 'Finish the 46 basic Katakana! Conquer the infamous ソ (so) vs ン (n) distinction.',
    tip: 'ン (n) sweeps upward from the bottom-left; ソ (so) drops down from the top!',
    badgeKana: 'ン',
    kanaIds: [
      'kata_ma', 'kata_mi', 'kata_mu', 'kata_me', 'kata_mo',
      'kata_ya', 'kata_yu', 'kata_yo',
      'kata_ra', 'kata_ri', 'kata_ru', 'kata_re', 'kata_ro',
      'kata_wa', 'kata_wo', 'kata_n',
    ],
    landmark: 'bamboo',
  },
  {
    id: 'kata-dakuten-yoon',
    order: 13,
    chapter: 'katakana-core',
    chapterTitle: 'Katakana Expedition',
    title: 'Katakana Dakuten & Yōon',
    subtitle: 'ガ〜ポ · キャ〜リョ',
    description: 'Master voiced and blended Katakana for words like コーヒー (coffee) and ジュース (juice).',
    tip: 'The exact same tenten (゛) and maru (゜) rules apply to Katakana!',
    badgeKana: 'ガ',
    kanaIds: [
      'kata_ga', 'kata_gi', 'kata_gu', 'kata_ge', 'kata_go',
      'kata_za', 'kata_ji', 'kata_zu', 'kata_ze', 'kata_zo',
      'kata_ba', 'kata_bi', 'kata_bu', 'kata_be', 'kata_bo',
      'kata_pa', 'kata_pi', 'kata_pu', 'kata_pe', 'kata_po',
      'kata_kya', 'kata_kyu', 'kata_kyo',
      'kata_sha', 'kata_shu', 'kata_sho',
    ],
    landmark: 'lantern',
  },
  {
    id: 'kata-conversations',
    order: 14,
    chapter: 'katakana-core',
    chapterTitle: 'Katakana Expedition',
    title: 'Cafe & Station Conversations',
    subtitle: 'Hiragana + Katakana Dialogues',
    description: 'Practice real-world dialogues mixing Hiragana and Katakana at a cafe, konbini, train station, and farewell.',
    tip: 'Spot the Katakana loanwords like アイスコーヒー, サンドイッチ, and スイカ inside each sentence.',
    badgeKana: 'カ',
    kanaIds: [],
    conversationIds: ['conv_cafe', 'conv_konbini', 'conv_train', 'conv_farewell'],
    companionLink: { href: '/phrases', label: 'Open Conversations Directory' },
    landmark: 'bridge',
  },
  {
    id: 'confusables-boss',
    order: 15,
    chapter: 'precision',
    chapterTitle: 'Sharp Eyes & Brush',
    title: 'Look-Alike Gauntlet',
    subtitle: 'シ/ツ · ソ/ン · さ/ち · わ/ね/れ',
    description: 'Drill the most notorious look-alike kana pairs side by side until you never confuse them.',
    tip: 'Focus on stroke direction and tiny hooks — speed comes naturally once your eyes lock in.',
    badgeKana: 'ツ',
    kanaIds: [
      'kata_shi', 'kata_tsu', 'kata_so', 'kata_n',
      'hira_sa', 'hira_chi', 'hira_nu', 'hira_me',
      'hira_wa', 'hira_ne', 'hira_re', 'kata_ku', 'kata_ke', 'kata_ta',
    ],
    companionLink: { href: '/practice', label: 'Open Look-Alike Showdown' },
    landmark: 'dojo',
  },
  {
    id: 'dojo-checkpoint',
    order: 16,
    chapter: 'precision',
    chapterTitle: 'Sharp Eyes & Brush',
    title: 'Calligraphy & Stroke Check',
    subtitle: 'Brush Memory Checkpoint',
    description: 'Practice stroke order in Learn mode and prove your brush memory by writing classic kana shapes from recall.',
    tip: 'Use "Practice Writing" in Learn mode to watch the animated stroke order, then write each kana from memory in the Quiz!',
    badgeKana: 'あ',
    kanaIds: [
      'hira_a', 'hira_ki', 'hira_tsu', 'hira_fu', 'hira_mu',
      'kata_a', 'kata_shi', 'kata_tsu', 'kata_so', 'kata_n',
    ],
    companionLink: { href: '/dojo', label: 'Practice in Calligraphy Dojo' },
    landmark: 'dojo',
  },
  {
    id: 'phrases-milestone',
    order: 17,
    chapter: 'mastery',
    chapterTitle: 'Real-World Mastery',
    title: 'Everyday Reading Fluency',
    subtitle: 'Real Words & Greetings',
    description: 'Bridge individual characters into instant word recognition across both scripts.',
    tip: 'After this check, head to Common Words & Phrases to read full expressions.',
    badgeKana: 'お',
    kanaIds: [
      'hira_o', 'hira_ha', 'hira_yo', 'hira_u',
      'hira_a', 'hira_ri', 'hira_ga', 'hira_to',
      'kata_ko', 'kata_hi', 'kata_ka', 'kata_fu', 'kata_e',
    ],
    companionLink: { href: '/phrases', label: 'Practice Words & Phrases' },
    landmark: 'mountain',
  },
  {
    id: 'mastery-conversations-daily',
    order: 18,
    chapter: 'mastery',
    chapterTitle: 'Real-World Mastery',
    title: 'Dining & Everyday Dialogues',
    subtitle: 'Ramen, Izakaya, Hobbies & Plans',
    description: 'Read natural elementary dialogues about ordering ramen, sharing snacks, talking hobbies, and making weekend plans.',
    tip: 'Notice casual vs. polite endings (だ / する vs. です / します) in the friend conversations.',
    badgeKana: 'ら',
    kanaIds: [],
    conversationIds: ['conv_restaurant', 'conv_izakaya', 'conv_hobbies', 'conv_plans'],
    companionLink: { href: '/phrases', label: 'Open Conversations Directory' },
    landmark: 'sakura',
  },
  {
    id: 'numbers-large',
    order: 19,
    chapter: 'mastery',
    chapterTitle: 'Real-World Mastery',
    title: 'Hundreds, Thousands & 万',
    subtitle: 'ひゃく・せん・いちまん',
    description: 'Read 100s, 1,000s, and 10,000s (万), including sound changes like さんびゃく (300) and さんぜん (3,000).',
    tip: 'Watch the irregulars: 300 (さんびゃく), 600 (ろっぴゃく), 800 (はっぴゃく), 3,000 (さんぜん), 8,000 (はっせん).',
    badgeKana: '万',
    kanaIds: [],
    numberStage: 'large',
    companionLink: { href: '/numbers', label: 'Open Numbers Studio' },
    landmark: 'lantern',
  },
  {
    id: 'decoder-milestone',
    order: 20,
    chapter: 'mastery',
    chapterTitle: 'Real-World Mastery',
    title: 'Street Sign & Menu Decoder',
    subtitle: 'Katakana in the Wild',
    description: 'Sharpen your Katakana reflexes for Tokyo metro signs, ramen shops, and arcade marquees.',
    tip: 'Sound out loanwords syllable by syllable — English roots will click into place!',
    badgeKana: 'ラ',
    kanaIds: [
      'kata_ra', 'kata_me', 'kata_n', 'kata_bi', 'kata_ru',
      'kata_ho', 'kata_te', 'kata_ta', 'kata_ku', 'kata_shi',
      'kata_pa', 'kata_su', 'kata_po', 'kata_to',
    ],
    companionLink: { href: '/decoder', label: 'Launch Sign Decoder' },
    landmark: 'mountain',
  },
  {
    id: 'mastery-conversations-travel',
    order: 21,
    chapter: 'mastery',
    chapterTitle: 'Real-World Mastery',
    title: 'Travel & Shopping Dialogues',
    subtitle: 'Hotel, Souvenirs, Pharmacy & Boutique',
    description: 'Master practical travel and shopping conversations: checking into a hotel, buying gifts, visiting a pharmacy, and trying on clothes.',
    tip: 'Listen to the full dialogue with Play All, then test your comprehension in the quiz.',
    badgeKana: 'ホ',
    kanaIds: [],
    conversationIds: ['conv_hotel', 'conv_shopping', 'conv_pharmacy', 'conv_clothing'],
    companionLink: { href: '/phrases', label: 'Open Conversations Directory' },
    landmark: 'mountain',
  },
  {
    id: 'grand-master',
    order: 22,
    chapter: 'mastery',
    chapterTitle: 'Real-World Mastery',
    title: 'Grand Master Trial',
    subtitle: 'Zero → Master Summit',
    description: 'The final summit! Prove your command of Hiragana, Katakana, Dakuten, and Yōon together.',
    tip: 'Score 80%+ to claim the Kana Master seal on your roadmap.',
    badgeKana: '極',
    kanaIds: [
      'hira_a', 'hira_shi', 'hira_tsu', 'hira_nu', 'hira_re',
      'hira_ga', 'hira_pa', 'hira_kya', 'hira_shu',
      'kata_shi', 'kata_tsu', 'kata_so', 'kata_n',
      'kata_ga', 'kata_po', 'kata_kya', 'kata_sha',
    ],
    companionLink: { href: '/arcade', label: 'Test speed in Kana Rush' },
    landmark: 'shrine',
  },
];

export function getMasterRankTitle(completedCount: number, totalStages: number): {
  rank: string;
  jp: string;
  nextHint: string;
} {
  const ratio = totalStages > 0 ? completedCount / totalStages : 0;
  if (completedCount === 0) {
    return {
      rank: 'Trailhead Traveler',
      jp: '初心者',
      nextHint: 'Complete Stage 1 (The 5 Vowels) to begin your climb!',
    };
  }
  if (ratio < 0.35) {
    return {
      rank: 'Hiragana Apprentice',
      jp: '見習い',
      nextHint: 'Keep climbing through Hiragana Foundations.',
    };
  }
  if (ratio < 0.65) {
    return {
      rank: 'Dual-Script Scribe',
      jp: '書生',
      nextHint: 'You are bridging Hiragana and Katakana!',
    };
  }
  if (ratio < 1) {
    return {
      rank: 'Kana Scholar',
      jp: '達人候補',
      nextHint: 'Almost at the summit — conquer the final trials!',
    };
  }
  return {
    rank: 'Kana Master',
    jp: '免許皆伝',
    nextHint: 'You completed the entire Zero-to-Master roadmap!',
  };
}
