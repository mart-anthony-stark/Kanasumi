import type { KanaMnemonic } from '@/types/kana';

export const MNEMONICS: Record<string, KanaMnemonic> = {
  // === HIRAGANA ===
  hira_a: {
    keyword: 'Apple',
    story: 'An Apple with a stem on top and a round, juicy body looped underneath.',
    illustrationPaths: [
      'M 30 28 Q 50 22 72 28',
      'M 50 12 Q 48 24 52 34',
      'M 50 34 C 24 34 20 82 50 84 C 80 82 76 34 50 34 Z',
    ],
    accentColor: '#E04F33',
  },
  hira_i: {
    keyword: 'Eels (ii)',
    story: 'Two slim eels swimming side by side — the left one is slightly longer.',
    illustrationPaths: [
      'M 30 22 Q 24 52 36 78 Q 42 82 46 70',
      'M 68 28 Q 76 48 72 72',
    ],
    accentColor: '#2B4C7E',
  },
  hira_u: {
    keyword: 'Umpire',
    story: 'An umpire bending forward with a cap tilted on top, shouting "oooh!"',
    illustrationPaths: [
      'M 38 18 L 62 24',
      'M 28 42 Q 52 28 70 42 Q 74 68 40 86',
    ],
    accentColor: '#4A7C59',
  },
  hira_e: {
    keyword: 'Energetic Ninja',
    story: 'An energetic ninja dashing forward with a headband fluttering behind.',
    illustrationPaths: [
      'M 38 18 L 64 24',
      'M 24 40 L 66 36 L 26 78 Q 52 56 64 66 Q 70 78 84 76',
    ],
    accentColor: '#7C4D8B',
  },
  hira_o: {
    keyword: 'UFO',
    story: 'A UFO beaming a loop down from the sky with a tiny star on its right.',
    illustrationPaths: [
      'M 22 32 L 66 28',
      'M 42 16 L 42 74 Q 24 82 24 66 Q 28 50 54 50 Q 78 52 76 74 Q 68 86 58 84',
      'M 74 22 L 86 36',
    ],
    accentColor: '#D97706',
  },
  hira_ka: {
    keyword: 'Katana Blade',
    story: 'A curved katana blade slicing through a wooden stand with a flying chip.',
    illustrationPaths: [
      'M 22 38 Q 44 32 52 40 Q 54 62 44 78',
      'M 40 16 L 22 82',
      'M 68 26 L 84 54',
    ],
    accentColor: '#E04F33',
  },
  hira_ki: {
    keyword: 'Key',
    story: 'An old-fashioned skeleton key with two teeth at the top and a round bow below.',
    illustrationPaths: [
      'M 24 30 L 74 24',
      'M 22 48 L 76 42',
      'M 44 16 L 60 66',
      'M 30 70 Q 48 86 70 80',
    ],
    accentColor: '#D97706',
  },
  hira_ku: {
    keyword: 'Cuckoo Beak',
    story: 'The wide-open beak of a cuckoo bird chirping "ku-ku!"',
    illustrationPaths: ['M 64 16 L 26 50 L 66 86'],
    accentColor: '#2B4C7E',
  },
  hira_ke: {
    keyword: 'Keg',
    story: 'A wooden sake keg with two curved staves and a tap in the middle.',
    illustrationPaths: [
      'M 26 20 Q 22 50 26 80',
      'M 44 38 L 80 34',
      'M 64 16 Q 66 56 52 84',
    ],
    accentColor: '#8B5E3C',
  },
  hira_ko: {
    keyword: 'Koi Fish',
    story: 'Two koi fish swimming in a circle — one at the top, one at the bottom.',
    illustrationPaths: [
      'M 28 28 Q 50 22 70 30',
      'M 24 68 Q 48 82 74 76',
    ],
    accentColor: '#E04F33',
  },
  hira_sa: {
    keyword: 'Samurai Hat',
    story: 'A conical straw samurai hat perched above a curved chin.',
    illustrationPaths: [
      'M 22 34 L 76 26',
      'M 44 16 L 62 62',
      'M 28 68 Q 48 84 70 82',
    ],
    accentColor: '#4A7C59',
  },
  hira_shi: {
    keyword: 'Shepherd Hook',
    story: 'A long curved shepherd hook (or fishhook) dangling down.',
    illustrationPaths: ['M 36 18 L 36 72 Q 48 88 74 72'],
    accentColor: '#2B4C7E',
  },
  hira_su: {
    keyword: 'Swing',
    story: 'A playground swing looping around a crossbar before dropping down.',
    illustrationPaths: [
      'M 20 30 L 80 26',
      'M 56 14 L 54 60 A 10 10 0 1 1 40 48 Q 58 58 46 86',
    ],
    accentColor: '#E04F33',
  },
  hira_se: {
    keyword: 'Say / Seat',
    story: 'A seat with a backrest and a person sitting, about to say something.',
    illustrationPaths: [
      'M 18 42 L 82 34',
      'M 66 18 L 62 56',
      'M 36 22 L 36 74 L 74 78',
    ],
    accentColor: '#7C4D8B',
  },
  hira_so: {
    keyword: 'Sewing Stitch',
    story: 'A zigzag sewing stitch thread looping neatly down the fabric.',
    illustrationPaths: ['M 28 22 L 62 20 L 22 52 L 76 48 Q 48 64 52 84 L 72 84'],
    accentColor: '#2B4C7E',
  },
  hira_ta: {
    keyword: 'Ta-da!',
    story: 'A clear "t" and "a" standing side by side — spelling "ta"!',
    illustrationPaths: [
      'M 20 32 L 56 26',
      'M 40 14 L 22 84',
      'M 54 46 L 78 46',
      'M 52 72 Q 66 82 82 80',
    ],
    accentColor: '#E04F33',
  },
  hira_chi: {
    keyword: 'Cheerleader (5)',
    story: 'Looks like the number 5 — think of a cheerleader shouting "5, 6, 7, 8!"',
    illustrationPaths: [
      'M 22 30 L 74 24',
      'M 46 14 L 36 52 Q 68 46 72 68 Q 62 86 34 82',
    ],
    accentColor: '#D97706',
  },
  hira_tsu: {
    keyword: 'Tsunami Wave',
    story: 'A curling tsunami wave cresting over the ocean.',
    illustrationPaths: ['M 20 42 Q 54 18 78 42 Q 80 74 34 82'],
    accentColor: '#2B4C7E',
  },
  hira_te: {
    keyword: 'Telescope / Tail',
    story: 'A dog’s tail curling down from a flat tabletop.',
    illustrationPaths: ['M 22 26 L 78 24 Q 44 48 48 72 Q 56 86 74 82'],
    accentColor: '#4A7C59',
  },
  hira_to: {
    keyword: 'Toe',
    story: 'A big toe with a tiny splinter stuck in the top.',
    illustrationPaths: [
      'M 36 16 L 46 52',
      'M 72 34 Q 30 52 30 72 Q 38 84 78 78',
    ],
    accentColor: '#E04F33',
  },
  hira_na: {
    keyword: 'Knot',
    story: 'A cross-post on the left and a tied knot dangling on the right.',
    illustrationPaths: [
      'M 20 30 L 54 24',
      'M 38 14 L 20 76',
      'M 64 28 L 80 42',
      'M 62 46 L 58 80 Q 38 82 38 70 Q 52 62 78 80',
    ],
    accentColor: '#8B5E3C',
  },
  hira_ni: {
    keyword: 'Knee',
    story: 'A vertical shin bone on the left and a bent knee cap on the right.',
    illustrationPaths: [
      'M 28 20 Q 22 52 26 82',
      'M 48 34 L 76 34',
      'M 46 68 Q 62 78 80 76',
    ],
    accentColor: '#2B4C7E',
  },
  hira_nu: {
    keyword: 'Noodles',
    story: 'Swirling ramen noodles tangled around two chopsticks.',
    illustrationPaths: [
      'M 28 26 L 42 74',
      'M 56 18 Q 38 66 22 70 Q 28 42 64 40 Q 82 48 72 74 Q 56 76 64 66 L 82 76',
    ],
    accentColor: '#D97706',
  },
  hira_ne: {
    keyword: 'Neko (Cat)',
    story: 'A sleeping cat (neko) curled up with its tail tucked in a loop.',
    illustrationPaths: [
      'M 34 16 L 34 86',
      'M 20 36 L 46 32 L 18 70 Q 52 38 72 44 Q 76 74 56 76 Q 58 64 82 78',
    ],
    accentColor: '#7C4D8B',
  },
  hira_no: {
    keyword: 'No Sign',
    story: 'A big round "No" prohibition sign drawn in one smooth loop.',
    illustrationPaths: ['M 54 24 Q 44 68 24 72 Q 20 36 58 26 Q 84 36 74 74 Q 60 84 52 84'],
    accentColor: '#E04F33',
  },
  hira_ha: {
    keyword: 'Ha-ha! (Harp)',
    story: 'Looks like a capital H on the left and a little loop laughing "ha-ha!"',
    illustrationPaths: [
      'M 26 20 L 26 82',
      'M 46 36 L 78 32',
      'M 64 18 L 62 76 Q 44 82 44 68 Q 56 62 82 80',
    ],
    accentColor: '#4A7C59',
  },
  hira_hi: {
    keyword: 'Hehe Smile',
    story: 'A cheeky wide grin laughing "he-he-he!"',
    illustrationPaths: ['M 20 32 L 42 26 Q 28 66 48 80 Q 68 78 66 26 L 84 68'],
    accentColor: '#D97706',
  },
  hira_fu: {
    keyword: 'Mt. Fuji',
    story: 'Snow-capped Mt. Fuji rising majestically in the center with clouds on each side.',
    illustrationPaths: [
      'M 44 16 L 58 24',
      'M 42 36 Q 58 48 56 76 L 38 80',
      'M 26 52 L 18 76',
      'M 72 50 L 84 74',
    ],
    accentColor: '#2B4C7E',
  },
  hira_he: {
    keyword: 'Heavenly Peak',
    story: 'A simple mountain peak pointing straight up toward heaven.',
    illustrationPaths: ['M 16 58 L 42 36 L 84 74'],
    accentColor: '#4A7C59',
  },
  hira_ho: {
    keyword: 'Ho-ho Santa',
    story: 'Like は (ha) with an extra roof bar — Santa’s chimney shouting "Ho-ho!"',
    illustrationPaths: [
      'M 24 20 L 24 82',
      'M 44 28 L 78 24',
      'M 44 46 L 78 42',
      'M 62 26 L 60 76 Q 42 82 42 68 Q 54 62 82 80',
    ],
    accentColor: '#E04F33',
  },
  hira_ma: {
    keyword: 'Mama',
    story: 'Mama carrying two bowls on two shelves with an apron loop below.',
    illustrationPaths: [
      'M 24 28 L 76 24',
      'M 26 48 L 74 44',
      'M 52 14 L 50 76 Q 32 82 32 68 Q 48 62 78 80',
    ],
    accentColor: '#7C4D8B',
  },
  hira_mi: {
    keyword: 'Me (21)',
    story: 'Looks like the cursive number 21 — "When I turned 21, I found ME!"',
    illustrationPaths: [
      'M 24 28 L 52 22 L 38 72 Q 20 72 26 56 Q 56 50 84 68',
      'M 74 44 Q 70 70 58 86',
    ],
    accentColor: '#2B4C7E',
  },
  hira_mu: {
    keyword: 'Moo Cow',
    story: 'A cow’s nose ring and curling horn saying "Moooo!"',
    illustrationPaths: [
      'M 22 30 L 58 26',
      'M 42 14 L 38 58 Q 26 58 28 46 Q 42 48 42 80 Q 64 86 76 72',
      'M 68 24 L 84 38',
    ],
    accentColor: '#8B5E3C',
  },
  hira_me: {
    keyword: 'Me (Eye)',
    story: 'A wide-open eye (me in Japanese) with eyelashes and an iris.',
    illustrationPaths: [
      'M 30 26 L 46 74',
      'M 60 18 Q 44 68 24 72 Q 24 40 64 38 Q 82 48 76 72 Q 66 84 52 86',
    ],
    accentColor: '#4A7C59',
  },
  hira_mo: {
    keyword: 'More Worms',
    story: 'A fishhook with two juicy worms trying to catch MORE fish.',
    illustrationPaths: [
      'M 46 14 L 42 74 Q 56 88 74 74 L 74 54',
      'M 26 36 L 66 32',
      'M 24 56 L 68 52',
    ],
    accentColor: '#E04F33',
  },
  hira_ya: {
    keyword: 'Yak',
    story: 'A shaggy yak with two curved horns and a sturdy leg.',
    illustrationPaths: [
      'M 18 46 Q 54 26 76 44 Q 78 66 52 68',
      'M 54 18 L 68 30',
      'M 34 22 L 54 86',
    ],
    accentColor: '#8B5E3C',
  },
  hira_yu: {
    keyword: 'U-turn / Fish',
    story: 'A tropical fish swimming in a big U-turn.',
    illustrationPaths: [
      'M 26 22 L 26 78 Q 46 38 74 44 Q 82 68 44 76',
      'M 56 16 Q 60 56 46 86',
    ],
    accentColor: '#2B4C7E',
  },
  hira_yo: {
    keyword: 'Yo-yo',
    story: 'A yo-yo dangling from a string with a little finger loop.',
    illustrationPaths: [
      'M 50 34 L 76 30',
      'M 48 16 L 48 76 Q 28 82 28 66 Q 48 62 78 80',
    ],
    accentColor: '#E04F33',
  },
  hira_ra: {
    keyword: 'Rabbit',
    story: 'A cute rabbit with floppy ears sitting up, ready to hop.',
    illustrationPaths: [
      'M 40 16 L 62 26',
      'M 34 32 L 30 58 Q 58 44 72 58 Q 72 82 32 84',
    ],
    accentColor: '#7C4D8B',
  },
  hira_ri: {
    keyword: 'Reeds',
    story: 'Two tall river reeds swaying gently in the breeze.',
    illustrationPaths: [
      'M 32 22 Q 28 48 34 64',
      'M 64 18 Q 70 52 46 84',
    ],
    accentColor: '#4A7C59',
  },
  hira_ru: {
    keyword: 'Ruby Loop',
    story: 'A fancy 3 with a ruby ring looped at the bottom.',
    illustrationPaths: ['M 30 22 L 64 18 L 22 56 Q 60 44 74 62 Q 74 82 44 82 Q 38 70 56 70 L 68 80'],
    accentColor: '#E04F33',
  },
  hira_re: {
    keyword: 'Reclining',
    story: 'A person reclining back in a chair after a long day.',
    illustrationPaths: [
      'M 34 16 L 34 86',
      'M 20 36 L 46 32 L 18 70 Q 54 38 68 40 L 72 78 L 84 74',
    ],
    accentColor: '#2B4C7E',
  },
  hira_ro: {
    keyword: 'Road (No Ruby)',
    story: 'Like る (ru) without the ruby loop — just an open road shaped like a 3.',
    illustrationPaths: ['M 30 22 L 64 18 L 22 56 Q 62 44 74 62 Q 70 84 32 84'],
    accentColor: '#D97706',
  },
  hira_wa: {
    keyword: 'Wasp',
    story: 'A wasp with a big round belly buzzing around a flower stem.',
    illustrationPaths: [
      'M 34 16 L 34 86',
      'M 20 36 L 46 32 L 18 70 Q 56 36 74 48 Q 78 74 44 82',
    ],
    accentColor: '#D97706',
  },
  hira_wo: {
    keyword: 'Whoa!',
    story: 'Someone tripping over a hurdle and shouting "Whoa!"',
    illustrationPaths: [
      'M 24 30 L 70 24',
      'M 44 14 L 32 52 Q 52 46 58 68',
      'M 72 46 Q 40 58 38 76 Q 52 86 82 80',
    ],
    accentColor: '#E04F33',
  },
  hira_n: {
    keyword: 'n (Cursive)',
    story: 'Looks just like a lowercase cursive "n"!',
    illustrationPaths: ['M 46 16 L 20 82 Q 40 54 52 58 Q 60 82 86 58'],
    accentColor: '#2B4C7E',
  },

  // === KATAKANA ===
  kata_a: {
    keyword: 'Axe',
    story: 'A sharp axe head poised on top of a slanted handle.',
    illustrationPaths: [
      'M 20 26 L 78 24 L 56 46',
      'M 48 36 Q 48 64 28 84',
    ],
    accentColor: '#E04F33',
  },
  kata_i: {
    keyword: 'Easel',
    story: 'An artist’s easel standing upright with a slanted canvas.',
    illustrationPaths: [
      'M 68 20 L 22 56',
      'M 52 42 L 52 86',
    ],
    accentColor: '#2B4C7E',
  },
  kata_u: {
    keyword: 'Urn',
    story: 'A tall ceramic urn with a lid handle on top.',
    illustrationPaths: [
      'M 50 14 L 50 28',
      'M 26 30 L 26 50',
      'M 26 30 L 74 28 Q 70 62 36 86',
    ],
    accentColor: '#4A7C59',
  },
  kata_e: {
    keyword: 'Elevator Doors',
    story: 'Steel elevator doors with a vertical seam and top/bottom tracks.',
    illustrationPaths: [
      'M 28 28 L 72 28',
      'M 50 28 L 50 76',
      'M 18 76 L 82 76',
    ],
    accentColor: '#7C4D8B',
  },
  kata_o: {
    keyword: 'Opera Singer',
    story: 'An opera singer raising one arm high while belting out "O!"',
    illustrationPaths: [
      'M 20 36 L 80 34',
      'M 56 16 L 56 84 L 44 76',
      'M 54 36 L 20 74',
    ],
    accentColor: '#D97706',
  },
  kata_ka: {
    keyword: 'Sharp Katana',
    story: 'A sharp, angular version of Hiragana か (ka).',
    illustrationPaths: [
      'M 22 36 L 74 34 L 62 82 L 52 74',
      'M 48 16 L 22 82',
    ],
    accentColor: '#E04F33',
  },
  kata_ki: {
    keyword: 'Key (Angular)',
    story: 'A crisp metal key with two sharp teeth.',
    illustrationPaths: [
      'M 22 38 L 74 30',
      'M 18 60 L 82 50',
      'M 44 16 L 56 86',
    ],
    accentColor: '#D97706',
  },
  kata_ku: {
    keyword: 'Cook’s Hat',
    story: 'A chef’s tall angled hat.',
    illustrationPaths: [
      'M 46 16 L 22 50',
      'M 40 28 L 74 26 Q 62 64 28 86',
    ],
    accentColor: '#2B4C7E',
  },
  kata_ke: {
    keyword: 'K (Letter K)',
    story: 'Tilted sideways, it looks like a capital letter K!',
    illustrationPaths: [
      'M 42 16 L 20 52',
      'M 34 36 L 80 34',
      'M 58 36 Q 54 66 34 86',
    ],
    accentColor: '#4A7C59',
  },
  kata_ko: {
    keyword: 'Corner',
    story: 'Two sharp 90-degree corners forming a box.',
    illustrationPaths: [
      'M 24 28 L 74 28 L 74 74',
      'M 24 74 L 74 74',
    ],
    accentColor: '#E04F33',
  },
  kata_sa: {
    keyword: 'Saddle',
    story: 'A horse saddle with two stirrups hanging down.',
    illustrationPaths: [
      'M 18 38 L 82 36',
      'M 34 18 L 34 56',
      'M 64 16 L 64 46 Q 62 72 38 86',
    ],
    accentColor: '#8B5E3C',
  },
  kata_shi: {
    keyword: 'She Looks Up',
    story: 'A smiley face looking UP and to the right ("She" looks up!).',
    illustrationPaths: [
      'M 28 24 L 42 32',
      'M 22 44 L 36 52',
      'M 28 80 Q 58 64 80 30',
    ],
    accentColor: '#2B4C7E',
  },
  kata_su: {
    keyword: 'Skiier',
    story: 'A skiier zooming down a steep slope with a ski pole.',
    illustrationPaths: [
      'M 24 28 L 72 26 Q 52 60 20 82',
      'M 54 54 L 80 78',
    ],
    accentColor: '#E04F33',
  },
  kata_se: {
    keyword: 'Angular Seat',
    story: 'A sleek modern chair, just like Hiragana せ (se).',
    illustrationPaths: [
      'M 20 44 L 78 34 L 62 56',
      'M 38 18 L 38 74 L 76 74',
    ],
    accentColor: '#7C4D8B',
  },
  kata_so: {
    keyword: 'Soft Ice Cream',
    story: 'One drop and a long scoop — like a soft-serve cone.',
    illustrationPaths: [
      'M 28 24 L 40 44',
      'M 72 24 Q 56 62 28 84',
    ],
    accentColor: '#D97706',
  },
  kata_ta: {
    keyword: 'Taco',
    story: 'A folded taco shell with a little filling inside.',
    illustrationPaths: [
      'M 46 16 L 22 52',
      'M 40 28 L 72 26 Q 60 64 26 86',
      'M 36 48 L 54 60',
    ],
    accentColor: '#E04F33',
  },
  kata_chi: {
    keyword: 'Cheerleader',
    story: 'A cheerleader doing a split kick with arms out.',
    illustrationPaths: [
      'M 68 18 L 28 28',
      'M 18 48 L 82 46',
      'M 52 24 L 52 54 Q 50 74 32 86',
    ],
    accentColor: '#D97706',
  },
  kata_tsu: {
    keyword: 'Tsu Looks Down',
    story: 'Two eyes side-by-side and a smile looking DOWN ("Tsu" drops down!).',
    illustrationPaths: [
      'M 24 24 L 32 42',
      'M 46 20 L 54 38',
      'M 76 24 Q 62 64 30 84',
    ],
    accentColor: '#2B4C7E',
  },
  kata_te: {
    keyword: 'Telephone Pole',
    story: 'A telephone pole with two crossbars for wires.',
    illustrationPaths: [
      'M 28 24 L 72 24',
      'M 18 46 L 82 44',
      'M 52 46 Q 50 70 32 86',
    ],
    accentColor: '#4A7C59',
  },
  kata_to: {
    keyword: 'Totem Pole',
    story: 'A tall totem pole with one wing sticking out.',
    illustrationPaths: [
      'M 42 16 L 42 86',
      'M 44 44 L 74 58',
    ],
    accentColor: '#8B5E3C',
  },
  kata_na: {
    keyword: 'Narwhal',
    story: 'A narwhal with a long horn pointing across the water.',
    illustrationPaths: [
      'M 18 40 L 82 38',
      'M 52 16 L 52 48 Q 50 72 30 86',
    ],
    accentColor: '#2B4C7E',
  },
  kata_ni: {
    keyword: 'Needle (Two)',
    story: 'Two parallel needles — "ni" also means 2 in Japanese!',
    illustrationPaths: [
      'M 28 32 L 72 32',
      'M 18 72 L 82 72',
    ],
    accentColor: '#E04F33',
  },
  kata_nu: {
    keyword: 'Noodle Chopsticks',
    story: 'A pair of chopsticks crossing over a long noodle.',
    illustrationPaths: [
      'M 26 26 L 74 24 Q 56 62 22 84',
      'M 40 46 L 72 74',
    ],
    accentColor: '#D97706',
  },
  kata_ne: {
    keyword: 'Nest',
    story: 'A bird nest perched high in the branches of a tree.',
    illustrationPaths: [
      'M 46 14 L 56 26',
      'M 26 32 L 72 30 L 20 66',
      'M 50 48 L 50 86',
      'M 54 54 L 78 70',
    ],
    accentColor: '#4A7C59',
  },
  kata_no: {
    keyword: 'No Slash',
    story: 'One clean diagonal slash — "No!"',
    illustrationPaths: ['M 68 20 Q 54 58 26 84'],
    accentColor: '#E04F33',
  },
  kata_ha: {
    keyword: 'Haha Roof',
    story: 'A pitched tent roof with two flaps open.',
    illustrationPaths: [
      'M 38 26 L 18 80',
      'M 62 26 L 82 78',
    ],
    accentColor: '#4A7C59',
  },
  kata_hi: {
    keyword: 'Heel',
    story: 'A high-heel shoe viewed from the side.',
    illustrationPaths: [
      'M 34 38 L 76 28',
      'M 32 18 L 32 76 L 78 76',
    ],
    accentColor: '#7C4D8B',
  },
  kata_fu: {
    keyword: 'Fool’s Cap',
    story: 'A streamlined version of a jester’s pointed cap.',
    illustrationPaths: ['M 24 28 L 76 26 Q 64 62 28 84'],
    accentColor: '#2B4C7E',
  },
  kata_he: {
    keyword: 'Heavenly Peak',
    story: 'Identical to Hiragana へ — a mountain peak reaching heaven.',
    illustrationPaths: ['M 16 58 L 42 36 L 84 74'],
    accentColor: '#4A7C59',
  },
  kata_ho: {
    keyword: 'Holy Cross',
    story: 'A cross with two rays shining down at its base.',
    illustrationPaths: [
      'M 20 34 L 80 34',
      'M 50 16 L 50 84 L 40 76',
      'M 32 50 L 20 72',
      'M 68 50 L 82 72',
    ],
    accentColor: '#D97706',
  },
  kata_ma: {
    keyword: 'Manta Ray',
    story: 'A sleek manta ray gliding with a pointed tail.',
    illustrationPaths: [
      'M 22 28 L 78 26 L 46 62',
      'M 34 52 L 62 78',
    ],
    accentColor: '#2B4C7E',
  },
  kata_mi: {
    keyword: 'Three Missiles',
    story: 'Three parallel missiles streaking across the sky.',
    illustrationPaths: [
      'M 32 22 L 68 32',
      'M 30 46 L 68 56',
      'M 26 70 L 74 82',
    ],
    accentColor: '#E04F33',
  },
  kata_mu: {
    keyword: 'Moose Antler',
    story: 'A geometric triangle like a moose’s snout.',
    illustrationPaths: [
      'M 50 18 L 24 74 L 76 70',
      'M 64 52 L 82 80',
    ],
    accentColor: '#8B5E3C',
  },
  kata_me: {
    keyword: 'Meh X',
    story: 'A crossed-out X mark.',
    illustrationPaths: [
      'M 66 20 L 24 84',
      'M 32 38 L 70 68',
    ],
    accentColor: '#7C4D8B',
  },
  kata_mo: {
    keyword: 'More Angles',
    story: 'An angular version of Hiragana も (mo).',
    illustrationPaths: [
      'M 26 30 L 72 30',
      'M 18 52 L 82 52',
      'M 48 30 L 48 76 L 74 76',
    ],
    accentColor: '#E04F33',
  },
  kata_ya: {
    keyword: 'Sharp Yak',
    story: 'An angular version of Hiragana や (ya).',
    illustrationPaths: [
      'M 18 46 L 78 32 L 60 56',
      'M 40 16 L 56 86',
    ],
    accentColor: '#8B5E3C',
  },
  kata_yu: {
    keyword: 'U-Boat',
    story: 'A submarine periscope rising from a flat ocean line.',
    illustrationPaths: [
      'M 26 30 L 66 30 L 62 74',
      'M 18 74 L 82 74',
    ],
    accentColor: '#2B4C7E',
  },
  kata_yo: {
    keyword: 'Yoga Mat',
    story: 'A rolled-up yoga mat with three neat straps.',
    illustrationPaths: [
      'M 26 26 L 72 26 L 72 76',
      'M 26 50 L 70 50',
      'M 22 76 L 74 76',
    ],
    accentColor: '#4A7C59',
  },
  kata_ra: {
    keyword: 'Raptor',
    story: 'A velociraptor’s head with a flat brow and open jaw.',
    illustrationPaths: [
      'M 30 24 L 70 24',
      'M 24 44 L 74 42 Q 64 68 32 86',
    ],
    accentColor: '#E04F33',
  },
  kata_ri: {
    keyword: 'Reeds (Sharp)',
    story: 'Two straight river reeds standing tall.',
    illustrationPaths: [
      'M 34 22 L 34 56',
      'M 66 18 L 66 56 Q 64 74 42 86',
    ],
    accentColor: '#4A7C59',
  },
  kata_ru: {
    keyword: 'Roots',
    story: 'Two tree roots branching apart at the bottom.',
    illustrationPaths: [
      'M 34 22 L 34 54 L 18 84',
      'M 58 20 L 58 80 L 84 52',
    ],
    accentColor: '#8B5E3C',
  },
  kata_re: {
    keyword: 'Razor',
    story: 'Half of ル (ru) — a sharp razor blade.',
    illustrationPaths: ['M 34 20 L 34 80 L 82 44'],
    accentColor: '#2B4C7E',
  },
  kata_ro: {
    keyword: 'Robot Mouth',
    story: 'A square robot mouth saying "Ro-bot!"',
    illustrationPaths: [
      'M 26 26 L 26 76',
      'M 26 26 L 74 26 L 74 76',
      'M 26 76 L 74 76',
    ],
    accentColor: '#D97706',
  },
  kata_wa: {
    keyword: 'Wine Glass',
    story: 'A sleek wine glass with a curved stem.',
    illustrationPaths: [
      'M 26 26 L 26 50',
      'M 26 26 L 74 26 Q 68 64 34 84',
    ],
    accentColor: '#7C4D8B',
  },
  kata_wo: {
    keyword: 'Whoa! (Sharp)',
    story: 'An angular hurdler leaping over a bar.',
    illustrationPaths: [
      'M 24 26 L 74 26',
      'M 22 50 L 68 50',
      'M 74 26 Q 64 64 32 84',
    ],
    accentColor: '#E04F33',
  },
  kata_n: {
    keyword: 'One-Eyed N',
    story: 'One single dot looking UP — like a cyclops saying "Nnn!"',
    illustrationPaths: [
      'M 26 26 L 44 38',
      'M 24 80 Q 56 64 80 30',
    ],
    accentColor: '#2B4C7E',
  },
};

export function getMnemonicForKana(
  id: string,
  baseId: string,
  kana: string,
  romaji: string,
  category: 'gojuon' | 'dakuten' | 'handakuten' | 'yoon'
): KanaMnemonic {
  const existing = MNEMONICS[id];
  if (existing) return existing;

  const base = MNEMONICS[baseId];
  if (category === 'dakuten' && base) {
    return {
      keyword: `${base.keyword} (Voiced)`,
      story: `Add two dakuten marks (゛) to ${base.keyword} to voice the sound into "${romaji}".`,
      illustrationPaths: [...base.illustrationPaths, 'M 76 16 L 83 25', 'M 86 13 L 93 22'],
      accentColor: base.accentColor,
    };
  }
  if (category === 'handakuten' && base) {
    return {
      keyword: `${base.keyword} (Pop!)`,
      story: `Add a small circle handakuten (゜) to ${base.keyword} to pop the sound into "${romaji}".`,
      illustrationPaths: [...base.illustrationPaths, 'M 82 14 A 6 6 0 1 0 82.1 14 Z'],
      accentColor: base.accentColor,
    };
  }

  return {
    keyword: `${kana} (${romaji})`,
    story: `Combines the consonant sound with a glide into "${romaji}".`,
    illustrationPaths: base?.illustrationPaths ?? ['M 25 25 L 75 75'],
    accentColor: base?.accentColor ?? '#E04F33',
  };
}
