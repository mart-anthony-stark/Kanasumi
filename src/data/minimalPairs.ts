export type MinimalPairRule = 'sokuon' | 'choonpu';

export interface MinimalPairOption {
  japanese: string;
  romaji: string;
  meaning: string;
  mora: string[];
}

export interface MinimalPairItem {
  id: string;
  rule: MinimalPairRule;
  pair: [MinimalPairOption, MinimalPairOption];
  tip: string;
}

export const MINIMAL_PAIRS: MinimalPairItem[] = [
  {
    id: 'sokuon-kita-kitta',
    rule: 'sokuon',
    pair: [
      {
        japanese: 'きた',
        romaji: 'kita',
        meaning: 'came / north',
        mora: ['き', 'た'],
      },
      {
        japanese: 'きった',
        romaji: 'kitta',
        meaning: 'cut (past)',
        mora: ['き', 'っ', 'た'],
      },
    ],
    tip: 'Small っ doubles the following consonant and adds a 1-beat silent pause before "ta".',
  },
  {
    id: 'sokuon-kata-katta',
    rule: 'sokuon',
    pair: [
      {
        japanese: 'かた',
        romaji: 'kata',
        meaning: 'shoulder / person',
        mora: ['か', 'た'],
      },
      {
        japanese: 'かった',
        romaji: 'katta',
        meaning: 'bought / won',
        mora: ['か', 'っ', 'た'],
      },
    ],
    tip: 'Listen for the crisp stop between "ka" and "tta" — 3 mora beats instead of 2.',
  },
  {
    id: 'sokuon-saka-sakka',
    rule: 'sokuon',
    pair: [
      {
        japanese: 'さか',
        romaji: 'saka',
        meaning: 'hill / slope',
        mora: ['さ', 'か'],
      },
      {
        japanese: 'さっか',
        romaji: 'sakka',
        meaning: 'author / writer',
        mora: ['さ', 'っ', 'か'],
      },
    ],
    tip: 'Small っ holds the "k" closure for one full beat: sa · (k) · ka.',
  },
  {
    id: 'sokuon-oto-otto',
    rule: 'sokuon',
    pair: [
      {
        japanese: 'おと',
        romaji: 'oto',
        meaning: 'sound',
        mora: ['お', 'と'],
      },
      {
        japanese: 'おっと',
        romaji: 'otto',
        meaning: 'husband',
        mora: ['お', 'っ', 'と'],
      },
    ],
    tip: 'Compare the smooth 2-beat "o-to" with the paused 3-beat "o-(t)-to".',
  },
  {
    id: 'sokuon-kappu-kapu',
    rule: 'sokuon',
    pair: [
      {
        japanese: 'カプ',
        romaji: 'kapu',
        meaning: '(non-word / short)',
        mora: ['カ', 'プ'],
      },
      {
        japanese: 'カップ',
        romaji: 'kappu',
        meaning: 'cup',
        mora: ['カ', 'ッ', 'プ'],
      },
    ],
    tip: 'In Katakana loanwords, small ッ marks a clipped stop before "pu" (cup → ka-p-pu).',
  },
  {
    id: 'sokuon-beddo-bedo',
    rule: 'sokuon',
    pair: [
      {
        japanese: 'ベド',
        romaji: 'bedo',
        meaning: '(short form)',
        mora: ['ベ', 'ド'],
      },
      {
        japanese: 'ベッド',
        romaji: 'beddo',
        meaning: 'bed',
        mora: ['ベ', 'ッ', 'ド'],
      },
    ],
    tip: 'English "-d" endings often map to ッド in Katakana: be · (d) · do.',
  },
  {
    id: 'choonpu-obasan',
    rule: 'choonpu',
    pair: [
      {
        japanese: 'おばさん',
        romaji: 'obasan',
        meaning: 'aunt / middle-aged woman',
        mora: ['お', 'ば', 'さ', 'ん'],
      },
      {
        japanese: 'おばあさん',
        romaji: 'obaasan',
        meaning: 'grandmother / elderly woman',
        mora: ['お', 'ば', 'あ', 'さ', 'ん'],
      },
    ],
    tip: 'Adding あ doubles the "a" vowel length (4 beats → 5 beats) and changes the meaning!',
  },
  {
    id: 'choonpu-ojisan',
    rule: 'choonpu',
    pair: [
      {
        japanese: 'おじさん',
        romaji: 'ojisan',
        meaning: 'uncle',
        mora: ['お', 'じ', 'さ', 'ん'],
      },
      {
        japanese: 'おじいさん',
        romaji: 'ojiisan',
        meaning: 'grandfather',
        mora: ['お', 'じ', 'い', 'さ', 'ん'],
      },
    ],
    tip: 'Hold "ji" for two full beats (ji-i) for grandfather.',
  },
  {
    id: 'choonpu-biru-biiru',
    rule: 'choonpu',
    pair: [
      {
        japanese: 'ビル',
        romaji: 'biru',
        meaning: 'building',
        mora: ['ビ', 'ル'],
      },
      {
        japanese: 'ビール',
        romaji: 'biiru',
        meaning: 'beer',
        mora: ['ビ', 'ー', 'ル'],
      },
    ],
    tip: 'Chōonpu (ー) stretches the preceding vowel for one extra beat: bi-i-ru (beer) vs bi-ru (building).',
  },
  {
    id: 'choonpu-kaado-kado',
    rule: 'choonpu',
    pair: [
      {
        japanese: 'カド',
        romaji: 'kado',
        meaning: 'corner',
        mora: ['カ', 'ド'],
      },
      {
        japanese: 'カード',
        romaji: 'kaado',
        meaning: 'card',
        mora: ['カ', 'ー', 'ド'],
      },
    ],
    tip: 'カド (2 beats) means corner; カード (3 beats with ー) means card.',
  },
  {
    id: 'choonpu-chiizu-chizu',
    rule: 'choonpu',
    pair: [
      {
        japanese: 'チズ',
        romaji: 'chizu',
        meaning: 'map',
        mora: ['チ', 'ズ'],
      },
      {
        japanese: 'チーズ',
        romaji: 'chiizu',
        meaning: 'cheese',
        mora: ['チ', 'ー', 'ズ'],
      },
    ],
    tip: 'Stretch the "i" sound with ー: chi-i-zu (cheese) vs chi-zu (map).',
  },
  {
    id: 'choonpu-yuki-yuuki',
    rule: 'choonpu',
    pair: [
      {
        japanese: 'ゆき',
        romaji: 'yuki',
        meaning: 'snow',
        mora: ['ゆ', 'き'],
      },
      {
        japanese: 'ゆうき',
        romaji: 'yuuki',
        meaning: 'courage',
        mora: ['ゆ', 'う', 'き'],
      },
    ],
    tip: 'Extra う lengthens "yu" into "yuu": 2 beats (snow) vs 3 beats (courage).',
  },
];
