import { buildKanaList, type KanaSeed } from './kanaBuilder';

const KATAKANA_SEEDS: KanaSeed[] = [
  // === GOJUON (46) ===
  // Vowels
  { id: 'kata_a', kana: 'ア', romaji: ['a'], script: 'katakana', category: 'gojuon', row: 'a', column: 'a', counterpartId: 'hira_a', sampleWords: [{ word: 'アイス', romaji: 'aisu', meaning: 'ice cream' }, { word: 'アニメ', romaji: 'anime', meaning: 'anime' }] },
  { id: 'kata_i', kana: 'イ', romaji: ['i'], script: 'katakana', category: 'gojuon', row: 'a', column: 'i', counterpartId: 'hira_i', sampleWords: [{ word: 'インク', romaji: 'inku', meaning: 'ink' }, { word: 'イベント', romaji: 'ibento', meaning: 'event' }] },
  { id: 'kata_u', kana: 'ウ', romaji: ['u'], script: 'katakana', category: 'gojuon', row: 'a', column: 'u', counterpartId: 'hira_u', confusableIds: ['kata_wa', 'kata_fu'], sampleWords: [{ word: 'ウイルス', romaji: 'uirusu', meaning: 'virus' }, { word: 'ウール', romaji: 'uuru', meaning: 'wool' }] },
  { id: 'kata_e', kana: 'エ', romaji: ['e'], script: 'katakana', category: 'gojuon', row: 'a', column: 'e', counterpartId: 'hira_e', sampleWords: [{ word: 'エレベーター', romaji: 'erebeetaa', meaning: 'elevator' }, { word: 'エアコン', romaji: 'eakon', meaning: 'aircon' }] },
  { id: 'kata_o', kana: 'オ', romaji: ['o'], script: 'katakana', category: 'gojuon', row: 'a', column: 'o', counterpartId: 'hira_o', sampleWords: [{ word: 'オレンジ', romaji: 'orenji', meaning: 'orange' }, { word: 'オフィス', romaji: 'ofisu', meaning: 'office' }] },

  // K-row
  { id: 'kata_ka', kana: 'カ', romaji: ['ka'], script: 'katakana', category: 'gojuon', row: 'ka', column: 'a', counterpartId: 'hira_ka', sampleWords: [{ word: 'カメラ', romaji: 'kamera', meaning: 'camera' }, { word: 'カード', romaji: 'kaado', meaning: 'card' }] },
  { id: 'kata_ki', kana: 'キ', romaji: ['ki'], script: 'katakana', category: 'gojuon', row: 'ka', column: 'i', counterpartId: 'hira_ki', sampleWords: [{ word: 'キー', romaji: 'kii', meaning: 'key' }, { word: 'キャンプ', romaji: 'kyanpu', meaning: 'camp' }] },
  { id: 'kata_ku', kana: 'ク', romaji: ['ku'], script: 'katakana', category: 'gojuon', row: 'ka', column: 'u', counterpartId: 'hira_ku', confusableIds: ['kata_ke', 'kata_ta'], sampleWords: [{ word: 'クラス', romaji: 'kurasu', meaning: 'class' }, { word: 'クッキー', romaji: 'kukkii', meaning: 'cookie' }] },
  { id: 'kata_ke', kana: 'ケ', romaji: ['ke'], script: 'katakana', category: 'gojuon', row: 'ka', column: 'e', counterpartId: 'hira_ke', confusableIds: ['kata_ku', 'kata_ta'], sampleWords: [{ word: 'ケーキ', romaji: 'keeki', meaning: 'cake' }, { word: 'ケース', romaji: 'keesu', meaning: 'case' }] },
  { id: 'kata_ko', kana: 'コ', romaji: ['ko'], script: 'katakana', category: 'gojuon', row: 'ka', column: 'o', counterpartId: 'hira_ko', confusableIds: ['kata_yu'], sampleWords: [{ word: 'コーヒー', romaji: 'koohii', meaning: 'coffee' }, { word: 'コイン', romaji: 'koin', meaning: 'coin' }] },

  // S-row
  { id: 'kata_sa', kana: 'サ', romaji: ['sa'], script: 'katakana', category: 'gojuon', row: 'sa', column: 'a', counterpartId: 'hira_sa', sampleWords: [{ word: 'サラダ', romaji: 'sarada', meaning: 'salad' }, { word: 'サッカー', romaji: 'sakkaa', meaning: 'soccer' }] },
  { id: 'kata_shi', kana: 'シ', romaji: ['shi', 'si'], script: 'katakana', category: 'gojuon', row: 'sa', column: 'i', counterpartId: 'hira_shi', confusableIds: ['kata_tsu', 'kata_n'], sampleWords: [{ word: 'シャツ', romaji: 'shatsu', meaning: 'shirt' }, { word: 'タクシー', romaji: 'takushii', meaning: 'taxi' }] },
  { id: 'kata_su', kana: 'ス', romaji: ['su'], script: 'katakana', category: 'gojuon', row: 'sa', column: 'u', counterpartId: 'hira_su', confusableIds: ['kata_nu'], sampleWords: [{ word: 'スタート', romaji: 'sutaato', meaning: 'start' }, { word: 'スープ', romaji: 'suupu', meaning: 'soup' }] },
  { id: 'kata_se', kana: 'セ', romaji: ['se'], script: 'katakana', category: 'gojuon', row: 'sa', column: 'e', counterpartId: 'hira_se', sampleWords: [{ word: 'セーター', romaji: 'seetaa', meaning: 'sweater' }, { word: 'セット', romaji: 'setto', meaning: 'set' }] },
  { id: 'kata_so', kana: 'ソ', romaji: ['so'], script: 'katakana', category: 'gojuon', row: 'sa', column: 'o', counterpartId: 'hira_so', confusableIds: ['kata_n'], sampleWords: [{ word: 'ソファ', romaji: 'sofa', meaning: 'sofa' }, { word: 'ソース', romaji: 'soosu', meaning: 'sauce' }] },

  // T-row
  { id: 'kata_ta', kana: 'タ', romaji: ['ta'], script: 'katakana', category: 'gojuon', row: 'ta', column: 'a', counterpartId: 'hira_ta', confusableIds: ['kata_ku', 'kata_ke'], sampleWords: [{ word: 'タクシー', romaji: 'takushii', meaning: 'taxi' }, { word: 'タオル', romaji: 'taoru', meaning: 'towel' }] },
  { id: 'kata_chi', kana: 'チ', romaji: ['chi', 'ti'], script: 'katakana', category: 'gojuon', row: 'ta', column: 'i', counterpartId: 'hira_chi', sampleWords: [{ word: 'チーズ', romaji: 'chiizu', meaning: 'cheese' }, { word: 'チケット', romaji: 'chiketto', meaning: 'ticket' }] },
  { id: 'kata_tsu', kana: 'ツ', romaji: ['tsu', 'tu'], script: 'katakana', category: 'gojuon', row: 'ta', column: 'u', counterpartId: 'hira_tsu', confusableIds: ['kata_shi', 'kata_so'], sampleWords: [{ word: 'ツアー', romaji: 'tsuaa', meaning: 'tour' }, { word: 'シャツ', romaji: 'shatsu', meaning: 'shirt' }] },
  { id: 'kata_te', kana: 'テ', romaji: ['te'], script: 'katakana', category: 'gojuon', row: 'ta', column: 'e', counterpartId: 'hira_te', sampleWords: [{ word: 'テスト', romaji: 'tesuto', meaning: 'test' }, { word: 'テレビ', romaji: 'terebi', meaning: 'TV' }] },
  { id: 'kata_to', kana: 'ト', romaji: ['to'], script: 'katakana', category: 'gojuon', row: 'ta', column: 'o', counterpartId: 'hira_to', sampleWords: [{ word: 'トマト', romaji: 'tomato', meaning: 'tomato' }, { word: 'トイレ', romaji: 'toire', meaning: 'restroom' }] },

  // N-row
  { id: 'kata_na', kana: 'ナ', romaji: ['na'], script: 'katakana', category: 'gojuon', row: 'na', column: 'a', counterpartId: 'hira_na', sampleWords: [{ word: 'ナイフ', romaji: 'naifu', meaning: 'knife' }, { word: 'バナナ', romaji: 'banana', meaning: 'banana' }] },
  { id: 'kata_ni', kana: 'ニ', romaji: ['ni'], script: 'katakana', category: 'gojuon', row: 'na', column: 'i', counterpartId: 'hira_ni', sampleWords: [{ word: 'ニュース', romaji: 'nyuusu', meaning: 'news' }, { word: 'テニス', romaji: 'tenisu', meaning: 'tennis' }] },
  { id: 'kata_nu', kana: 'ヌ', romaji: ['nu'], script: 'katakana', category: 'gojuon', row: 'na', column: 'u', counterpartId: 'hira_nu', confusableIds: ['kata_su'], sampleWords: [{ word: 'ヌードル', romaji: 'nuudoru', meaning: 'noodle' }] },
  { id: 'kata_ne', kana: 'ネ', romaji: ['ne'], script: 'katakana', category: 'gojuon', row: 'na', column: 'e', counterpartId: 'hira_ne', sampleWords: [{ word: 'ネット', romaji: 'netto', meaning: 'internet' }, { word: 'ネクタイ', romaji: 'nekutai', meaning: 'necktie' }] },
  { id: 'kata_no', kana: 'ノ', romaji: ['no'], script: 'katakana', category: 'gojuon', row: 'na', column: 'o', counterpartId: 'hira_no', sampleWords: [{ word: 'ノート', romaji: 'nooto', meaning: 'notebook' }] },

  // H-row
  { id: 'kata_ha', kana: 'ハ', romaji: ['ha'], script: 'katakana', category: 'gojuon', row: 'ha', column: 'a', counterpartId: 'hira_ha', sampleWords: [{ word: 'ハム', romaji: 'hamu', meaning: 'ham' }, { word: 'ハンバーガー', romaji: 'hanbaagaa', meaning: 'hamburger' }] },
  { id: 'kata_hi', kana: 'ヒ', romaji: ['hi'], script: 'katakana', category: 'gojuon', row: 'ha', column: 'i', counterpartId: 'hira_hi', sampleWords: [{ word: 'ヒーター', romaji: 'hiitaa', meaning: 'heater' }, { word: 'コーヒー', romaji: 'koohii', meaning: 'coffee' }] },
  { id: 'kata_fu', kana: 'フ', romaji: ['fu', 'hu'], script: 'katakana', category: 'gojuon', row: 'ha', column: 'u', counterpartId: 'hira_fu', confusableIds: ['kata_u', 'kata_wa'], sampleWords: [{ word: 'フルーツ', romaji: 'furuutsu', meaning: 'fruit' }, { word: 'フォーク', romaji: 'fooku', meaning: 'fork' }] },
  { id: 'kata_he', kana: 'ヘ', romaji: ['he'], script: 'katakana', category: 'gojuon', row: 'ha', column: 'e', counterpartId: 'hira_he', sampleWords: [{ word: 'ヘルメット', romaji: 'herumetto', meaning: 'helmet' }] },
  { id: 'kata_ho', kana: 'ホ', romaji: ['ho'], script: 'katakana', category: 'gojuon', row: 'ha', column: 'o', counterpartId: 'hira_ho', sampleWords: [{ word: 'ホテル', romaji: 'hoteru', meaning: 'hotel' }, { word: 'ホーム', romaji: 'hoomu', meaning: 'home / platform' }] },

  // M-row
  { id: 'kata_ma', kana: 'マ', romaji: ['ma'], script: 'katakana', category: 'gojuon', row: 'ma', column: 'a', counterpartId: 'hira_ma', sampleWords: [{ word: 'マスク', romaji: 'masuku', meaning: 'mask' }, { word: 'マップ', romaji: 'mappu', meaning: 'map' }] },
  { id: 'kata_mi', kana: 'ミ', romaji: ['mi'], script: 'katakana', category: 'gojuon', row: 'ma', column: 'i', counterpartId: 'hira_mi', sampleWords: [{ word: 'ミルク', romaji: 'miruku', meaning: 'milk' }, { word: 'ミート', romaji: 'miito', meaning: 'meat' }] },
  { id: 'kata_mu', kana: 'ム', romaji: ['mu'], script: 'katakana', category: 'gojuon', row: 'ma', column: 'u', counterpartId: 'hira_mu', sampleWords: [{ word: 'ゲーム', romaji: 'geemu', meaning: 'game' }, { word: 'チーム', romaji: 'chiimu', meaning: 'team' }] },
  { id: 'kata_me', kana: 'メ', romaji: ['me'], script: 'katakana', category: 'gojuon', row: 'ma', column: 'e', counterpartId: 'hira_me', sampleWords: [{ word: 'メニュー', romaji: 'menyuu', meaning: 'menu' }, { word: 'メモ', romaji: 'memo', meaning: 'memo' }] },
  { id: 'kata_mo', kana: 'モ', romaji: ['mo'], script: 'katakana', category: 'gojuon', row: 'ma', column: 'o', counterpartId: 'hira_mo', sampleWords: [{ word: 'モニター', romaji: 'monitaa', meaning: 'monitor' }] },

  // Y-row
  { id: 'kata_ya', kana: 'ヤ', romaji: ['ya'], script: 'katakana', category: 'gojuon', row: 'ya', column: 'a', counterpartId: 'hira_ya', sampleWords: [{ word: 'タイヤ', romaji: 'taiya', meaning: 'tire' }] },
  { id: 'kata_yu', kana: 'ユ', romaji: ['yu'], script: 'katakana', category: 'gojuon', row: 'ya', column: 'u', counterpartId: 'hira_yu', confusableIds: ['kata_ko'], sampleWords: [{ word: 'ユーザー', romaji: 'yuuzaa', meaning: 'user' }] },
  { id: 'kata_yo', kana: 'ヨ', romaji: ['yo'], script: 'katakana', category: 'gojuon', row: 'ya', column: 'o', counterpartId: 'hira_yo', sampleWords: [{ word: 'ヨガ', romaji: 'yoga', meaning: 'yoga' }] },

  // R-row
  { id: 'kata_ra', kana: 'ラ', romaji: ['ra'], script: 'katakana', category: 'gojuon', row: 'ra', column: 'a', counterpartId: 'hira_ra', sampleWords: [{ word: 'ラーメン', romaji: 'raamen', meaning: 'ramen' }, { word: 'ラジオ', romaji: 'rajio', meaning: 'radio' }] },
  { id: 'kata_ri', kana: 'リ', romaji: ['ri'], script: 'katakana', category: 'gojuon', row: 'ra', column: 'i', counterpartId: 'hira_ri', sampleWords: [{ word: 'リスト', romaji: 'risuto', meaning: 'list' }] },
  { id: 'kata_ru', kana: 'ル', romaji: ['ru'], script: 'katakana', category: 'gojuon', row: 'ra', column: 'u', counterpartId: 'hira_ru', confusableIds: ['kata_re'], sampleWords: [{ word: 'ルール', romaji: 'ruuru', meaning: 'rule' }] },
  { id: 'kata_re', kana: 'レ', romaji: ['re'], script: 'katakana', category: 'gojuon', row: 'ra', column: 'e', counterpartId: 'hira_re', confusableIds: ['kata_ru'], sampleWords: [{ word: 'レストラン', romaji: 'resutoran', meaning: 'restaurant' }] },
  { id: 'kata_ro', kana: 'ロ', romaji: ['ro'], script: 'katakana', category: 'gojuon', row: 'ra', column: 'o', counterpartId: 'hira_ro', sampleWords: [{ word: 'ロボット', romaji: 'robotto', meaning: 'robot' }] },

  // W-row & N
  { id: 'kata_wa', kana: 'ワ', romaji: ['wa'], script: 'katakana', category: 'gojuon', row: 'wa', column: 'a', counterpartId: 'hira_wa', confusableIds: ['kata_u', 'kata_fu'], sampleWords: [{ word: 'ワイン', romaji: 'wain', meaning: 'wine' }] },
  { id: 'kata_wo', kana: 'ヲ', romaji: ['wo', 'o'], script: 'katakana', category: 'gojuon', row: 'wa', column: 'o', counterpartId: 'hira_wo', sampleWords: [{ word: 'ヲタク', romaji: 'wotaku', meaning: 'otaku' }] },
  { id: 'kata_n', kana: 'ン', romaji: ['n', 'nn'], script: 'katakana', category: 'gojuon', row: 'n', column: 'a', counterpartId: 'hira_n', confusableIds: ['kata_so', 'kata_shi'], sampleWords: [{ word: 'パン', romaji: 'pan', meaning: 'bread' }, { word: 'ラーメン', romaji: 'raamen', meaning: 'ramen' }] },

  // === DAKUTEN (20) ===
  { id: 'kata_ga', kana: 'ガ', romaji: ['ga'], script: 'katakana', category: 'dakuten', row: 'ga', column: 'a', counterpartId: 'hira_ga', baseId: 'kata_ka', sampleWords: [{ word: 'ガス', romaji: 'gasu', meaning: 'gas' }] },
  { id: 'kata_gi', kana: 'ギ', romaji: ['gi'], script: 'katakana', category: 'dakuten', row: 'ga', column: 'i', counterpartId: 'hira_gi', baseId: 'kata_ki', sampleWords: [{ word: 'ギター', romaji: 'gitaa', meaning: 'guitar' }] },
  { id: 'kata_gu', kana: 'グ', romaji: ['gu'], script: 'katakana', category: 'dakuten', row: 'ga', column: 'u', counterpartId: 'hira_gu', baseId: 'kata_ku', sampleWords: [{ word: 'グラス', romaji: 'gurasu', meaning: 'glass' }] },
  { id: 'kata_ge', kana: 'ゲ', romaji: ['ge'], script: 'katakana', category: 'dakuten', row: 'ga', column: 'e', counterpartId: 'hira_ge', baseId: 'kata_ke', sampleWords: [{ word: 'ゲーム', romaji: 'geemu', meaning: 'game' }] },
  { id: 'kata_go', kana: 'ゴ', romaji: ['go'], script: 'katakana', category: 'dakuten', row: 'ga', column: 'o', counterpartId: 'hira_go', baseId: 'kata_ko', sampleWords: [{ word: 'ゴルフ', romaji: 'gorufu', meaning: 'golf' }] },

  { id: 'kata_za', kana: 'ザ', romaji: ['za'], script: 'katakana', category: 'dakuten', row: 'za', column: 'a', counterpartId: 'hira_za', baseId: 'kata_sa', sampleWords: [{ word: 'ピザ', romaji: 'piza', meaning: 'pizza' }] },
  { id: 'kata_ji', kana: 'ジ', romaji: ['ji', 'zi'], script: 'katakana', category: 'dakuten', row: 'za', column: 'i', counterpartId: 'hira_ji', baseId: 'kata_shi', sampleWords: [{ word: 'ジュース', romaji: 'juusu', meaning: 'juice' }] },
  { id: 'kata_zu', kana: 'ズ', romaji: ['zu'], script: 'katakana', category: 'dakuten', row: 'za', column: 'u', counterpartId: 'hira_zu', baseId: 'kata_su', sampleWords: [{ word: 'チーズ', romaji: 'chiizu', meaning: 'cheese' }] },
  { id: 'kata_ze', kana: 'ゼ', romaji: ['ze'], script: 'katakana', category: 'dakuten', row: 'za', column: 'e', counterpartId: 'hira_ze', baseId: 'kata_se', sampleWords: [{ word: 'ゼロ', romaji: 'zero', meaning: 'zero' }] },
  { id: 'kata_zo', kana: 'ゾ', romaji: ['zo'], script: 'katakana', category: 'dakuten', row: 'za', column: 'o', counterpartId: 'hira_zo', baseId: 'kata_so', sampleWords: [{ word: 'ゾーン', romaji: 'zoon', meaning: 'zone' }] },

  { id: 'kata_da', kana: 'ダ', romaji: ['da'], script: 'katakana', category: 'dakuten', row: 'da', column: 'a', counterpartId: 'hira_da', baseId: 'kata_ta', sampleWords: [{ word: 'ダンス', romaji: 'dansu', meaning: 'dance' }] },
  { id: 'kata_di', kana: 'ヂ', romaji: ['ji', 'di'], script: 'katakana', category: 'dakuten', row: 'da', column: 'i', counterpartId: 'hira_di', baseId: 'kata_chi', sampleWords: [{ word: 'ヂ', romaji: 'ji', meaning: 'rare voiced chi' }] },
  { id: 'kata_du', kana: 'ヅ', romaji: ['zu', 'du'], script: 'katakana', category: 'dakuten', row: 'da', column: 'u', counterpartId: 'hira_du', baseId: 'kata_tsu', sampleWords: [{ word: 'ヅ', romaji: 'zu', meaning: 'rare voiced tsu' }] },
  { id: 'kata_de', kana: 'デ', romaji: ['de'], script: 'katakana', category: 'dakuten', row: 'da', column: 'e', counterpartId: 'hira_de', baseId: 'kata_te', sampleWords: [{ word: 'データ', romaji: 'deeta', meaning: 'data' }] },
  { id: 'kata_do', kana: 'ド', romaji: ['do'], script: 'katakana', category: 'dakuten', row: 'da', column: 'o', counterpartId: 'hira_do', baseId: 'kata_to', sampleWords: [{ word: 'ドア', romaji: 'doa', meaning: 'door' }] },

  { id: 'kata_ba', kana: 'バ', romaji: ['ba'], script: 'katakana', category: 'dakuten', row: 'ba', column: 'a', counterpartId: 'hira_ba', baseId: 'kata_ha', sampleWords: [{ word: 'バス', romaji: 'basu', meaning: 'bus' }] },
  { id: 'kata_bi', kana: 'ビ', romaji: ['bi'], script: 'katakana', category: 'dakuten', row: 'ba', column: 'i', counterpartId: 'hira_bi', baseId: 'kata_hi', sampleWords: [{ word: 'ビール', romaji: 'biiru', meaning: 'beer' }] },
  { id: 'kata_bu', kana: 'ブ', romaji: ['bu'], script: 'katakana', category: 'dakuten', row: 'ba', column: 'u', counterpartId: 'hira_bu', baseId: 'kata_fu', sampleWords: [{ word: 'ブログ', romaji: 'burogu', meaning: 'blog' }] },
  { id: 'kata_be', kana: 'ベ', romaji: ['be'], script: 'katakana', category: 'dakuten', row: 'ba', column: 'e', counterpartId: 'hira_be', baseId: 'kata_he', sampleWords: [{ word: 'ベッド', romaji: 'beddo', meaning: 'bed' }] },
  { id: 'kata_bo', kana: 'ボ', romaji: ['bo'], script: 'katakana', category: 'dakuten', row: 'ba', column: 'o', counterpartId: 'hira_bo', baseId: 'kata_ho', sampleWords: [{ word: 'ボタン', romaji: 'botan', meaning: 'button' }] },

  // === HANDAKUTEN (5) ===
  { id: 'kata_pa', kana: 'パ', romaji: ['pa'], script: 'katakana', category: 'handakuten', row: 'pa', column: 'a', counterpartId: 'hira_pa', baseId: 'kata_ha', sampleWords: [{ word: 'パン', romaji: 'pan', meaning: 'bread' }] },
  { id: 'kata_pi', kana: 'ピ', romaji: ['pi'], script: 'katakana', category: 'handakuten', row: 'pa', column: 'i', counterpartId: 'hira_pi', baseId: 'kata_hi', sampleWords: [{ word: 'ピアノ', romaji: 'piano', meaning: 'piano' }] },
  { id: 'kata_pu', kana: 'プ', romaji: ['pu'], script: 'katakana', category: 'handakuten', row: 'pa', column: 'u', counterpartId: 'hira_pu', baseId: 'kata_fu', sampleWords: [{ word: 'プール', romaji: 'puuru', meaning: 'pool' }] },
  { id: 'kata_pe', kana: 'ペ', romaji: ['pe'], script: 'katakana', category: 'handakuten', row: 'pa', column: 'e', counterpartId: 'hira_pe', baseId: 'kata_he', sampleWords: [{ word: 'ペン', romaji: 'pen', meaning: 'pen' }] },
  { id: 'kata_po', kana: 'ポ', romaji: ['po'], script: 'katakana', category: 'handakuten', row: 'pa', column: 'o', counterpartId: 'hira_po', baseId: 'kata_ho', sampleWords: [{ word: 'ポスト', romaji: 'posuto', meaning: 'mailbox' }] },

  // === YOON ===
  { id: 'kata_kya', kana: 'キャ', romaji: ['kya'], script: 'katakana', category: 'yoon', row: 'kya', column: 'a', counterpartId: 'hira_kya', baseId: 'kata_ki', sampleWords: [{ word: 'キャンプ', romaji: 'kyanpu', meaning: 'camp' }] },
  { id: 'kata_kyu', kana: 'キュ', romaji: ['kyu'], script: 'katakana', category: 'yoon', row: 'kya', column: 'u', counterpartId: 'hira_kyu', baseId: 'kata_ki', sampleWords: [{ word: 'サンキュー', romaji: 'sankyuu', meaning: 'thank you' }] },
  { id: 'kata_kyo', kana: 'キョ', romaji: ['kyo'], script: 'katakana', category: 'yoon', row: 'kya', column: 'o', counterpartId: 'hira_kyo', baseId: 'kata_ki', sampleWords: [{ word: 'キョリ', romaji: 'kyori', meaning: 'distance' }] },
  { id: 'kata_sha', kana: 'シャ', romaji: ['sha', 'sya'], script: 'katakana', category: 'yoon', row: 'sha', column: 'a', counterpartId: 'hira_sha', baseId: 'kata_shi', sampleWords: [{ word: 'シャツ', romaji: 'shatsu', meaning: 'shirt' }] },
  { id: 'kata_shu', kana: 'シュ', romaji: ['shu', 'syu'], script: 'katakana', category: 'yoon', row: 'sha', column: 'u', counterpartId: 'hira_shu', baseId: 'kata_shi', sampleWords: [{ word: 'シューズ', romaji: 'shuuzu', meaning: 'shoes' }] },
  { id: 'kata_sho', kana: 'ショ', romaji: ['sho', 'syo'], script: 'katakana', category: 'yoon', row: 'sha', column: 'o', counterpartId: 'hira_sho', baseId: 'kata_shi', sampleWords: [{ word: 'ショー', romaji: 'shoo', meaning: 'show' }] },
  { id: 'kata_cha', kana: 'チャ', romaji: ['cha', 'tya'], script: 'katakana', category: 'yoon', row: 'cha', column: 'a', counterpartId: 'hira_cha', baseId: 'kata_chi', sampleWords: [{ word: 'チャンス', romaji: 'chansu', meaning: 'chance' }] },
  { id: 'kata_chu', kana: 'チュ', romaji: ['chu', 'tyu'], script: 'katakana', category: 'yoon', row: 'cha', column: 'u', counterpartId: 'hira_chu', baseId: 'kata_chi', sampleWords: [{ word: 'チューリップ', romaji: 'chuurippu', meaning: 'tulip' }] },
  { id: 'kata_cho', kana: 'チョ', romaji: ['cho', 'tyo'], script: 'katakana', category: 'yoon', row: 'cha', column: 'o', counterpartId: 'hira_cho', baseId: 'kata_chi', sampleWords: [{ word: 'チョコ', romaji: 'choko', meaning: 'chocolate' }] },
  { id: 'kata_nya', kana: 'ニャ', romaji: ['nya'], script: 'katakana', category: 'yoon', row: 'nya', column: 'a', counterpartId: 'hira_nya', baseId: 'kata_ni', sampleWords: [{ word: 'ニャー', romaji: 'nyaa', meaning: 'meow' }] },
  { id: 'kata_nyu', kana: 'ニュ', romaji: ['nyu'], script: 'katakana', category: 'yoon', row: 'nya', column: 'u', counterpartId: 'hira_nyu', baseId: 'kata_ni', sampleWords: [{ word: 'ニュース', romaji: 'nyuusu', meaning: 'news' }] },
  { id: 'kata_nyo', kana: 'ニョ', romaji: ['nyo'], script: 'katakana', category: 'yoon', row: 'nya', column: 'o', counterpartId: 'hira_nyo', baseId: 'kata_ni', sampleWords: [{ word: 'ニョッキ', romaji: 'nyokki', meaning: 'gnocchi' }] },
  { id: 'kata_rya', kana: 'リャ', romaji: ['rya'], script: 'katakana', category: 'yoon', row: 'rya', column: 'a', counterpartId: 'hira_rya', baseId: 'kata_ri', sampleWords: [{ word: 'リャク', romaji: 'ryaku', meaning: 'abbreviation' }] },
  { id: 'kata_ryu', kana: 'リュ', romaji: ['ryu'], script: 'katakana', category: 'yoon', row: 'rya', column: 'u', counterpartId: 'hira_ryu', baseId: 'kata_ri', sampleWords: [{ word: 'リュック', romaji: 'ryukku', meaning: 'backpack' }] },
  { id: 'kata_ryo', kana: 'リョ', romaji: ['ryo'], script: 'katakana', category: 'yoon', row: 'rya', column: 'o', counterpartId: 'hira_ryo', baseId: 'kata_ri', sampleWords: [{ word: 'リョコウ', romaji: 'ryokou', meaning: 'travel' }] },
];

export const KATAKANA_LIST = buildKanaList(KATAKANA_SEEDS);
