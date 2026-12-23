import { buildKanaList, type KanaSeed } from './kanaBuilder';

const HIRAGANA_SEEDS: KanaSeed[] = [
  // === GOJUON (46) ===
  // Vowels
  { id: 'hira_a', kana: 'あ', romaji: ['a'], script: 'hiragana', category: 'gojuon', row: 'a', column: 'a', counterpartId: 'kata_a', confusableIds: ['hira_o'], sampleWords: [{ word: 'あおい', romaji: 'aoi', meaning: 'blue' }, { word: 'あめ', romaji: 'ame', meaning: 'rain' }] },
  { id: 'hira_i', kana: 'い', romaji: ['i'], script: 'hiragana', category: 'gojuon', row: 'a', column: 'i', counterpartId: 'kata_i', confusableIds: ['hira_ri'], sampleWords: [{ word: 'いえ', romaji: 'ie', meaning: 'house' }, { word: 'いぬ', romaji: 'inu', meaning: 'dog' }] },
  { id: 'hira_u', kana: 'う', romaji: ['u'], script: 'hiragana', category: 'gojuon', row: 'a', column: 'u', counterpartId: 'kata_u', confusableIds: ['hira_ra'], sampleWords: [{ word: 'うみ', romaji: 'umi', meaning: 'sea' }, { word: 'うえ', romaji: 'ue', meaning: 'above' }] },
  { id: 'hira_e', kana: 'え', romaji: ['e'], script: 'hiragana', category: 'gojuon', row: 'a', column: 'e', counterpartId: 'kata_e', confusableIds: ['hira_n'], sampleWords: [{ word: 'えき', romaji: 'eki', meaning: 'station' }, { word: 'え', romaji: 'e', meaning: 'picture' }] },
  { id: 'hira_o', kana: 'お', romaji: ['o'], script: 'hiragana', category: 'gojuon', row: 'a', column: 'o', counterpartId: 'kata_o', confusableIds: ['hira_a'], sampleWords: [{ word: 'おと', romaji: 'oto', meaning: 'sound' }, { word: 'おちゃ', romaji: 'ocha', meaning: 'tea' }] },

  // K-row
  { id: 'hira_ka', kana: 'か', romaji: ['ka'], script: 'hiragana', category: 'gojuon', row: 'ka', column: 'a', counterpartId: 'kata_ka', sampleWords: [{ word: 'かさ', romaji: 'kasa', meaning: 'umbrella' }, { word: 'かわ', romaji: 'kawa', meaning: 'river' }] },
  { id: 'hira_ki', kana: 'き', romaji: ['ki'], script: 'hiragana', category: 'gojuon', row: 'ka', column: 'i', counterpartId: 'kata_ki', confusableIds: ['hira_sa'], sampleWords: [{ word: 'き', romaji: 'ki', meaning: 'tree' }, { word: 'きた', romaji: 'kita', meaning: 'north' }] },
  { id: 'hira_ku', kana: 'く', romaji: ['ku'], script: 'hiragana', category: 'gojuon', row: 'ka', column: 'u', counterpartId: 'kata_ku', confusableIds: ['hira_he'], sampleWords: [{ word: 'くち', romaji: 'kuchi', meaning: 'mouth' }, { word: 'くも', romaji: 'kumo', meaning: 'cloud' }] },
  { id: 'hira_ke', kana: 'け', romaji: ['ke'], script: 'hiragana', category: 'gojuon', row: 'ka', column: 'e', counterpartId: 'kata_ke', confusableIds: ['hira_ha'], sampleWords: [{ word: 'いけ', romaji: 'ike', meaning: 'pond' }, { word: 'けさ', romaji: 'kesa', meaning: 'this morning' }] },
  { id: 'hira_ko', kana: 'こ', romaji: ['ko'], script: 'hiragana', category: 'gojuon', row: 'ka', column: 'o', counterpartId: 'kata_ko', sampleWords: [{ word: 'こえ', romaji: 'koe', meaning: 'voice' }, { word: 'ここ', romaji: 'koko', meaning: 'here' }] },

  // S-row
  { id: 'hira_sa', kana: 'さ', romaji: ['sa'], script: 'hiragana', category: 'gojuon', row: 'sa', column: 'a', counterpartId: 'kata_sa', confusableIds: ['hira_chi', 'hira_ki'], sampleWords: [{ word: 'さかな', romaji: 'sakana', meaning: 'fish' }, { word: 'あさ', romaji: 'asa', meaning: 'morning' }] },
  { id: 'hira_shi', kana: 'し', romaji: ['shi', 'si'], script: 'hiragana', category: 'gojuon', row: 'sa', column: 'i', counterpartId: 'kata_shi', sampleWords: [{ word: 'しろ', romaji: 'shiro', meaning: 'white' }, { word: 'すし', romaji: 'sushi', meaning: 'sushi' }] },
  { id: 'hira_su', kana: 'す', romaji: ['su'], script: 'hiragana', category: 'gojuon', row: 'sa', column: 'u', counterpartId: 'kata_su', confusableIds: ['hira_mu'], sampleWords: [{ word: 'すき', romaji: 'suki', meaning: 'like' }, { word: 'すいか', romaji: 'suika', meaning: 'watermelon' }] },
  { id: 'hira_se', kana: 'せ', romaji: ['se'], script: 'hiragana', category: 'gojuon', row: 'sa', column: 'e', counterpartId: 'kata_se', sampleWords: [{ word: 'せかい', romaji: 'sekai', meaning: 'world' }, { word: 'みせ', romaji: 'mise', meaning: 'shop' }] },
  { id: 'hira_so', kana: 'そ', romaji: ['so'], script: 'hiragana', category: 'gojuon', row: 'sa', column: 'o', counterpartId: 'kata_so', sampleWords: [{ word: 'そら', romaji: 'sora', meaning: 'sky' }, { word: 'そこ', romaji: 'soko', meaning: 'there' }] },

  // T-row
  { id: 'hira_ta', kana: 'た', romaji: ['ta'], script: 'hiragana', category: 'gojuon', row: 'ta', column: 'a', counterpartId: 'kata_ta', confusableIds: ['hira_na'], sampleWords: [{ word: 'たべる', romaji: 'taberu', meaning: 'to eat' }, { word: 'たかい', romaji: 'takai', meaning: 'tall / expensive' }] },
  { id: 'hira_chi', kana: 'ち', romaji: ['chi', 'ti'], script: 'hiragana', category: 'gojuon', row: 'ta', column: 'i', counterpartId: 'kata_chi', confusableIds: ['hira_sa'], sampleWords: [{ word: 'ちず', romaji: 'chizu', meaning: 'map' }, { word: 'いち', romaji: 'ichi', meaning: 'one' }] },
  { id: 'hira_tsu', kana: 'つ', romaji: ['tsu', 'tu'], script: 'hiragana', category: 'gojuon', row: 'ta', column: 'u', counterpartId: 'kata_tsu', sampleWords: [{ word: 'つき', romaji: 'tsuki', meaning: 'moon' }, { word: 'つくえ', romaji: 'tsukue', meaning: 'desk' }] },
  { id: 'hira_te', kana: 'て', romaji: ['te'], script: 'hiragana', category: 'gojuon', row: 'ta', column: 'e', counterpartId: 'kata_te', sampleWords: [{ word: 'て', romaji: 'te', meaning: 'hand' }, { word: 'てがみ', romaji: 'tegami', meaning: 'letter' }] },
  { id: 'hira_to', kana: 'と', romaji: ['to'], script: 'hiragana', category: 'gojuon', row: 'ta', column: 'o', counterpartId: 'kata_to', sampleWords: [{ word: 'とり', romaji: 'tori', meaning: 'bird' }, { word: 'とけい', romaji: 'tokei', meaning: 'clock' }] },

  // N-row
  { id: 'hira_na', kana: 'な', romaji: ['na'], script: 'hiragana', category: 'gojuon', row: 'na', column: 'a', counterpartId: 'kata_na', confusableIds: ['hira_ta'], sampleWords: [{ word: 'なつ', romaji: 'natsu', meaning: 'summer' }, { word: 'なまえ', romaji: 'namae', meaning: 'name' }] },
  { id: 'hira_ni', kana: 'に', romaji: ['ni'], script: 'hiragana', category: 'gojuon', row: 'na', column: 'i', counterpartId: 'kata_ni', sampleWords: [{ word: 'にわ', romaji: 'niwa', meaning: 'garden' }, { word: 'にく', romaji: 'niku', meaning: 'meat' }] },
  { id: 'hira_nu', kana: 'ぬ', romaji: ['nu'], script: 'hiragana', category: 'gojuon', row: 'na', column: 'u', counterpartId: 'kata_nu', confusableIds: ['hira_me'], sampleWords: [{ word: 'いぬ', romaji: 'inu', meaning: 'dog' }, { word: 'ぬの', romaji: 'nuno', meaning: 'cloth' }] },
  { id: 'hira_ne', kana: 'ね', romaji: ['ne'], script: 'hiragana', category: 'gojuon', row: 'na', column: 'e', counterpartId: 'kata_ne', confusableIds: ['hira_re', 'hira_wa'], sampleWords: [{ word: 'ねこ', romaji: 'neko', meaning: 'cat' }, { word: 'ねる', romaji: 'neru', meaning: 'to sleep' }] },
  { id: 'hira_no', kana: 'の', romaji: ['no'], script: 'hiragana', category: 'gojuon', row: 'na', column: 'o', counterpartId: 'kata_no', sampleWords: [{ word: 'のり', romaji: 'nori', meaning: 'seaweed' }, { word: 'きのう', romaji: 'kinou', meaning: 'yesterday' }] },

  // H-row
  { id: 'hira_ha', kana: 'は', romaji: ['ha'], script: 'hiragana', category: 'gojuon', row: 'ha', column: 'a', counterpartId: 'kata_ha', confusableIds: ['hira_ho'], sampleWords: [{ word: 'はな', romaji: 'hana', meaning: 'flower' }, { word: 'はし', romaji: 'hashi', meaning: 'chopsticks / bridge' }] },
  { id: 'hira_hi', kana: 'ひ', romaji: ['hi'], script: 'hiragana', category: 'gojuon', row: 'ha', column: 'i', counterpartId: 'kata_hi', sampleWords: [{ word: 'ひと', romaji: 'hito', meaning: 'person' }, { word: 'ひこうき', romaji: 'hikouki', meaning: 'airplane' }] },
  { id: 'hira_fu', kana: 'ふ', romaji: ['fu', 'hu'], script: 'hiragana', category: 'gojuon', row: 'ha', column: 'u', counterpartId: 'kata_fu', sampleWords: [{ word: 'ふゆ', romaji: 'fuyu', meaning: 'winter' }, { word: 'ふね', romaji: 'fune', meaning: 'ship' }] },
  { id: 'hira_he', kana: 'へ', romaji: ['he'], script: 'hiragana', category: 'gojuon', row: 'ha', column: 'e', counterpartId: 'kata_he', confusableIds: ['hira_ku'], sampleWords: [{ word: 'へや', romaji: 'heya', meaning: 'room' }, { word: 'へび', romaji: 'hebi', meaning: 'snake' }] },
  { id: 'hira_ho', kana: 'ほ', romaji: ['ho'], script: 'hiragana', category: 'gojuon', row: 'ha', column: 'o', counterpartId: 'kata_ho', confusableIds: ['hira_ha'], sampleWords: [{ word: 'ほし', romaji: 'hoshi', meaning: 'star' }, { word: 'ほん', romaji: 'hon', meaning: 'book' }] },

  // M-row
  { id: 'hira_ma', kana: 'ま', romaji: ['ma'], script: 'hiragana', category: 'gojuon', row: 'ma', column: 'a', counterpartId: 'kata_ma', confusableIds: ['hira_mo'], sampleWords: [{ word: 'まち', romaji: 'machi', meaning: 'town' }, { word: 'まど', romaji: 'mado', meaning: 'window' }] },
  { id: 'hira_mi', kana: 'み', romaji: ['mi'], script: 'hiragana', category: 'gojuon', row: 'ma', column: 'i', counterpartId: 'kata_mi', sampleWords: [{ word: 'みず', romaji: 'mizu', meaning: 'water' }, { word: 'みみ', romaji: 'mimi', meaning: 'ear' }] },
  { id: 'hira_mu', kana: 'む', romaji: ['mu'], script: 'hiragana', category: 'gojuon', row: 'ma', column: 'u', counterpartId: 'kata_mu', confusableIds: ['hira_su'], sampleWords: [{ word: 'むし', romaji: 'mushi', meaning: 'insect' }, { word: 'むら', romaji: 'mura', meaning: 'village' }] },
  { id: 'hira_me', kana: 'め', romaji: ['me'], script: 'hiragana', category: 'gojuon', row: 'ma', column: 'e', counterpartId: 'kata_me', confusableIds: ['hira_nu'], sampleWords: [{ word: 'め', romaji: 'me', meaning: 'eye' }, { word: 'あめ', romaji: 'ame', meaning: 'rain / candy' }] },
  { id: 'hira_mo', kana: 'も', romaji: ['mo'], script: 'hiragana', category: 'gojuon', row: 'ma', column: 'o', counterpartId: 'kata_mo', confusableIds: ['hira_ma'], sampleWords: [{ word: 'もり', romaji: 'mori', meaning: 'forest' }, { word: 'もも', romaji: 'momo', meaning: 'peach' }] },

  // Y-row
  { id: 'hira_ya', kana: 'や', romaji: ['ya'], script: 'hiragana', category: 'gojuon', row: 'ya', column: 'a', counterpartId: 'kata_ya', sampleWords: [{ word: 'やま', romaji: 'yama', meaning: 'mountain' }, { word: 'やすみ', romaji: 'yasumi', meaning: 'holiday' }] },
  { id: 'hira_yu', kana: 'ゆ', romaji: ['yu'], script: 'hiragana', category: 'gojuon', row: 'ya', column: 'u', counterpartId: 'kata_yu', sampleWords: [{ word: 'ゆき', romaji: 'yuki', meaning: 'snow' }, { word: 'ゆめ', romaji: 'yume', meaning: 'dream' }] },
  { id: 'hira_yo', kana: 'よ', romaji: ['yo'], script: 'hiragana', category: 'gojuon', row: 'ya', column: 'o', counterpartId: 'kata_yo', sampleWords: [{ word: 'よる', romaji: 'yoru', meaning: 'night' }, { word: 'よむ', romaji: 'yomu', meaning: 'to read' }] },

  // R-row
  { id: 'hira_ra', kana: 'ら', romaji: ['ra'], script: 'hiragana', category: 'gojuon', row: 'ra', column: 'a', counterpartId: 'kata_ra', confusableIds: ['hira_u'], sampleWords: [{ word: 'さくら', romaji: 'sakura', meaning: 'cherry blossom' }, { word: 'そら', romaji: 'sora', meaning: 'sky' }] },
  { id: 'hira_ri', kana: 'り', romaji: ['ri'], script: 'hiragana', category: 'gojuon', row: 'ra', column: 'i', counterpartId: 'kata_ri', confusableIds: ['hira_i'], sampleWords: [{ word: 'りんご', romaji: 'ringo', meaning: 'apple' }, { word: 'とり', romaji: 'tori', meaning: 'bird' }] },
  { id: 'hira_ru', kana: 'る', romaji: ['ru'], script: 'hiragana', category: 'gojuon', row: 'ra', column: 'u', counterpartId: 'kata_ru', confusableIds: ['hira_ro'], sampleWords: [{ word: 'くるま', romaji: 'kuruma', meaning: 'car' }, { word: 'さる', romaji: 'saru', meaning: 'monkey' }] },
  { id: 'hira_re', kana: 'れ', romaji: 're'.split(','), script: 'hiragana', category: 'gojuon', row: 'ra', column: 'e', counterpartId: 'kata_re', confusableIds: ['hira_ne', 'hira_wa'], sampleWords: [{ word: 'れきし', romaji: 'rekishi', meaning: 'history' }, { word: 'これ', romaji: 'kore', meaning: 'this' }] },
  { id: 'hira_ro', kana: 'ろ', romaji: ['ro'], script: 'hiragana', category: 'gojuon', row: 'ra', column: 'o', counterpartId: 'kata_ro', confusableIds: ['hira_ru'], sampleWords: [{ word: 'しろ', romaji: 'shiro', meaning: 'white' }, { word: 'ろく', romaji: 'roku', meaning: 'six' }] },

  // W-row & N
  { id: 'hira_wa', kana: 'わ', romaji: ['wa'], script: 'hiragana', category: 'gojuon', row: 'wa', column: 'a', counterpartId: 'kata_wa', confusableIds: ['hira_ne', 'hira_re'], sampleWords: [{ word: 'わたし', romaji: 'watashi', meaning: 'I / me' }, { word: 'かわ', romaji: 'kawa', meaning: 'river' }] },
  { id: 'hira_wo', kana: 'を', romaji: ['wo', 'o'], script: 'hiragana', category: 'gojuon', row: 'wa', column: 'o', counterpartId: 'kata_wo', sampleWords: [{ word: 'ほんをよむ', romaji: 'hon wo yomu', meaning: 'read a book' }] },
  { id: 'hira_n', kana: 'ん', romaji: ['n', 'nn'], script: 'hiragana', category: 'gojuon', row: 'n', column: 'a', counterpartId: 'kata_n', sampleWords: [{ word: 'ほん', romaji: 'hon', meaning: 'book' }, { word: 'にほん', romaji: 'nihon', meaning: 'Japan' }] },

  // === DAKUTEN (20) ===
  { id: 'hira_ga', kana: 'が', romaji: ['ga'], script: 'hiragana', category: 'dakuten', row: 'ga', column: 'a', counterpartId: 'kata_ga', baseId: 'hira_ka', sampleWords: [{ word: 'がっこう', romaji: 'gakkou', meaning: 'school' }] },
  { id: 'hira_gi', kana: 'ぎ', romaji: ['gi'], script: 'hiragana', category: 'dakuten', row: 'ga', column: 'i', counterpartId: 'kata_gi', baseId: 'hira_ki', sampleWords: [{ word: 'かぎ', romaji: 'kagi', meaning: 'key' }] },
  { id: 'hira_gu', kana: 'ぐ', romaji: ['gu'], script: 'hiragana', category: 'dakuten', row: 'ga', column: 'u', counterpartId: 'kata_gu', baseId: 'hira_ku', sampleWords: [{ word: 'ぐあい', romaji: 'guai', meaning: 'condition' }] },
  { id: 'hira_ge', kana: 'げ', romaji: ['ge'], script: 'hiragana', category: 'dakuten', row: 'ga', column: 'e', counterpartId: 'kata_ge', baseId: 'hira_ke', sampleWords: [{ word: 'げんき', romaji: 'genki', meaning: 'energetic' }] },
  { id: 'hira_go', kana: 'ご', romaji: ['go'], script: 'hiragana', category: 'dakuten', row: 'ga', column: 'o', counterpartId: 'kata_go', baseId: 'hira_ko', sampleWords: [{ word: 'ごはん', romaji: 'gohan', meaning: 'rice / meal' }] },

  { id: 'hira_za', kana: 'ざ', romaji: ['za'], script: 'hiragana', category: 'dakuten', row: 'za', column: 'a', counterpartId: 'kata_za', baseId: 'hira_sa', sampleWords: [{ word: 'ざっし', romaji: 'zasshi', meaning: 'magazine' }] },
  { id: 'hira_ji', kana: 'じ', romaji: ['ji', 'zi'], script: 'hiragana', category: 'dakuten', row: 'za', column: 'i', counterpartId: 'kata_ji', baseId: 'hira_shi', sampleWords: [{ word: 'じかん', romaji: 'jikan', meaning: 'time' }] },
  { id: 'hira_zu', kana: 'ず', romaji: ['zu'], script: 'hiragana', category: 'dakuten', row: 'za', column: 'u', counterpartId: 'kata_zu', baseId: 'hira_su', sampleWords: [{ word: 'ちず', romaji: 'chizu', meaning: 'map' }] },
  { id: 'hira_ze', kana: 'ぜ', romaji: ['ze'], script: 'hiragana', category: 'dakuten', row: 'za', column: 'e', counterpartId: 'kata_ze', baseId: 'hira_se', sampleWords: [{ word: 'かぜ', romaji: 'kaze', meaning: 'wind' }] },
  { id: 'hira_zo', kana: 'ぞ', romaji: ['zo'], script: 'hiragana', category: 'dakuten', row: 'za', column: 'o', counterpartId: 'kata_zo', baseId: 'hira_so', sampleWords: [{ word: 'ぞう', romaji: 'zou', meaning: 'elephant' }] },

  { id: 'hira_da', kana: 'だ', romaji: ['da'], script: 'hiragana', category: 'dakuten', row: 'da', column: 'a', counterpartId: 'kata_da', baseId: 'hira_ta', sampleWords: [{ word: 'だれ', romaji: 'dare', meaning: 'who' }] },
  { id: 'hira_di', kana: 'ぢ', romaji: ['ji', 'di'], script: 'hiragana', category: 'dakuten', row: 'da', column: 'i', counterpartId: 'kata_di', baseId: 'hira_chi', sampleWords: [{ word: 'はなぢ', romaji: 'hanaji', meaning: 'nosebleed' }] },
  { id: 'hira_du', kana: 'づ', romaji: ['zu', 'du'], script: 'hiragana', category: 'dakuten', row: 'da', column: 'u', counterpartId: 'kata_du', baseId: 'hira_tsu', sampleWords: [{ word: 'つづく', romaji: 'tsuzuku', meaning: 'to continue' }] },
  { id: 'hira_de', kana: 'で', romaji: ['de'], script: 'hiragana', category: 'dakuten', row: 'da', column: 'e', counterpartId: 'kata_de', baseId: 'hira_te', sampleWords: [{ word: 'でんしゃ', romaji: 'densha', meaning: 'train' }] },
  { id: 'hira_do', kana: 'ど', romaji: ['do'], script: 'hiragana', category: 'dakuten', row: 'da', column: 'o', counterpartId: 'kata_do', baseId: 'hira_to', sampleWords: [{ word: 'まど', romaji: 'mado', meaning: 'window' }] },

  { id: 'hira_ba', kana: 'ば', romaji: ['ba'], script: 'hiragana', category: 'dakuten', row: 'ba', column: 'a', counterpartId: 'kata_ba', baseId: 'hira_ha', sampleWords: [{ word: 'ばしょ', romaji: 'basho', meaning: 'place' }] },
  { id: 'hira_bi', kana: 'び', romaji: ['bi'], script: 'hiragana', category: 'dakuten', row: 'ba', column: 'i', counterpartId: 'kata_bi', baseId: 'hira_hi', sampleWords: [{ word: 'はなび', romaji: 'hanabi', meaning: 'fireworks' }] },
  { id: 'hira_bu', kana: 'ぶ', romaji: ['bu'], script: 'hiragana', category: 'dakuten', row: 'ba', column: 'u', counterpartId: 'kata_bu', baseId: 'hira_fu', sampleWords: [{ word: 'ぶた', romaji: 'buta', meaning: 'pig' }] },
  { id: 'hira_be', kana: 'べ', romaji: ['be'], script: 'hiragana', category: 'dakuten', row: 'ba', column: 'e', counterpartId: 'kata_be', baseId: 'hira_he', sampleWords: [{ word: 'べんきょう', romaji: 'benkyou', meaning: 'study' }] },
  { id: 'hira_bo', kana: 'ぼ', romaji: ['bo'], script: 'hiragana', category: 'dakuten', row: 'ba', column: 'o', counterpartId: 'kata_bo', baseId: 'hira_ho', sampleWords: [{ word: 'ぼうし', romaji: 'boushi', meaning: 'hat' }] },

  // === HANDAKUTEN (5) ===
  { id: 'hira_pa', kana: 'ぱ', romaji: ['pa'], script: 'hiragana', category: 'handakuten', row: 'pa', column: 'a', counterpartId: 'kata_pa', baseId: 'hira_ha', sampleWords: [{ word: 'ぱん', romaji: 'pan', meaning: 'bread' }] },
  { id: 'hira_pi', kana: 'ぴ', romaji: ['pi'], script: 'hiragana', category: 'handakuten', row: 'pa', column: 'i', counterpartId: 'kata_pi', baseId: 'hira_hi', sampleWords: [{ word: 'えんぴつ', romaji: 'enpitsu', meaning: 'pencil' }] },
  { id: 'hira_pu', kana: 'ぷ', romaji: ['pu'], script: 'hiragana', category: 'handakuten', row: 'pa', column: 'u', counterpartId: 'kata_pu', baseId: 'hira_fu', sampleWords: [{ word: 'てんぷら', romaji: 'tenpura', meaning: 'tempura' }] },
  { id: 'hira_pe', kana: 'ぺ', romaji: ['pe'], script: 'hiragana', category: 'handakuten', row: 'pa', column: 'e', counterpartId: 'kata_pe', baseId: 'hira_he', sampleWords: [{ word: 'ぺこぺこ', romaji: 'pekopeko', meaning: 'hungry' }] },
  { id: 'hira_po', kana: 'ぽ', romaji: ['po'], script: 'hiragana', category: 'handakuten', row: 'pa', column: 'o', counterpartId: 'kata_po', baseId: 'hira_ho', sampleWords: [{ word: 'さんぽ', romaji: 'sanpo', meaning: 'stroll' }] },

  // === YOON (Selected core digraphs) ===
  { id: 'hira_kya', kana: 'きゃ', romaji: ['kya'], script: 'hiragana', category: 'yoon', row: 'kya', column: 'a', counterpartId: 'kata_kya', baseId: 'hira_ki', sampleWords: [{ word: 'きゃく', romaji: 'kyaku', meaning: 'guest' }] },
  { id: 'hira_kyu', kana: 'きゅ', romaji: ['kyu'], script: 'hiragana', category: 'yoon', row: 'kya', column: 'u', counterpartId: 'kata_kyu', baseId: 'hira_ki', sampleWords: [{ word: 'きゅう', romaji: 'kyuu', meaning: 'nine' }] },
  { id: 'hira_kyo', kana: 'きょ', romaji: ['kyo'], script: 'hiragana', category: 'yoon', row: 'kya', column: 'o', counterpartId: 'kata_kyo', baseId: 'hira_ki', sampleWords: [{ word: 'きょう', romaji: 'kyou', meaning: 'today' }] },
  { id: 'hira_sha', kana: 'しゃ', romaji: ['sha', 'sya'], script: 'hiragana', category: 'yoon', row: 'sha', column: 'a', counterpartId: 'kata_sha', baseId: 'hira_shi', sampleWords: [{ word: 'しゃしん', romaji: 'shashin', meaning: 'photo' }] },
  { id: 'hira_shu', kana: 'しゅ', romaji: ['shu', 'syu'], script: 'hiragana', category: 'yoon', row: 'sha', column: 'u', counterpartId: 'kata_shu', baseId: 'hira_shi', sampleWords: [{ word: 'しゅみ', romaji: 'shumi', meaning: 'hobby' }] },
  { id: 'hira_sho', kana: 'しょ', romaji: ['sho', 'syo'], script: 'hiragana', category: 'yoon', row: 'sha', column: 'o', counterpartId: 'kata_sho', baseId: 'hira_shi', sampleWords: [{ word: 'しょうゆ', romaji: 'shouyu', meaning: 'soy sauce' }] },
  { id: 'hira_cha', kana: 'ちゃ', romaji: ['cha', 'tya'], script: 'hiragana', category: 'yoon', row: 'cha', column: 'a', counterpartId: 'kata_cha', baseId: 'hira_chi', sampleWords: [{ word: 'おちゃ', romaji: 'ocha', meaning: 'tea' }] },
  { id: 'hira_chu', kana: 'ちゅ', romaji: ['chu', 'tyu'], script: 'hiragana', category: 'yoon', row: 'cha', column: 'u', counterpartId: 'kata_chu', baseId: 'hira_chi', sampleWords: [{ word: 'ちゅうごく', romaji: 'chuugoku', meaning: 'China' }] },
  { id: 'hira_cho', kana: 'ちょ', romaji: ['cho', 'tyo'], script: 'hiragana', category: 'yoon', row: 'cha', column: 'o', counterpartId: 'kata_cho', baseId: 'hira_chi', sampleWords: [{ word: 'ちょっと', romaji: 'chotto', meaning: 'a little' }] },
  { id: 'hira_nya', kana: 'にゃ', romaji: ['nya'], script: 'hiragana', category: 'yoon', row: 'nya', column: 'a', counterpartId: 'kata_nya', baseId: 'hira_ni', sampleWords: [{ word: 'にゃんこ', romaji: 'nyanko', meaning: 'kitty' }] },
  { id: 'hira_nyu', kana: 'にゅ', romaji: ['nyu'], script: 'hiragana', category: 'yoon', row: 'nya', column: 'u', counterpartId: 'kata_nyu', baseId: 'hira_ni', sampleWords: [{ word: 'ぎゅうにゅう', romaji: 'gyuunyuu', meaning: 'milk' }] },
  { id: 'hira_nyo', kana: 'にょ', romaji: ['nyo'], script: 'hiragana', category: 'yoon', row: 'nya', column: 'o', counterpartId: 'kata_nyo', baseId: 'hira_ni', sampleWords: [{ word: 'にょうぼう', romaji: 'nyoubou', meaning: 'wife' }] },
  { id: 'hira_rya', kana: 'りゃ', romaji: ['rya'], script: 'hiragana', category: 'yoon', row: 'rya', column: 'a', counterpartId: 'kata_rya', baseId: 'hira_ri', sampleWords: [{ word: 'りゃく', romaji: 'ryaku', meaning: 'abbreviation' }] },
  { id: 'hira_ryu', kana: 'りゅ', romaji: ['ryu'], script: 'hiragana', category: 'yoon', row: 'rya', column: 'u', counterpartId: 'kata_ryu', baseId: 'hira_ri', sampleWords: [{ word: 'りゅう', romaji: 'ryuu', meaning: 'dragon' }] },
  { id: 'hira_ryo', kana: 'りょ', romaji: ['ryo'], script: 'hiragana', category: 'yoon', row: 'rya', column: 'o', counterpartId: 'kata_ryo', baseId: 'hira_ri', sampleWords: [{ word: 'りょこう', romaji: 'ryokou', meaning: 'travel' }] },
];

export const HIRAGANA_LIST = buildKanaList(HIRAGANA_SEEDS);
