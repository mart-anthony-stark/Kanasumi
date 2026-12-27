import type { CommonPhrase, ConversationTurn, WordToken } from '@/types/kana';

const t = (kana: string, romaji: string, meaning: string, role?: string): WordToken =>
  role ? { kana, romaji, meaning, role } : { kana, romaji, meaning };

export const PHRASE_BREAKDOWNS: Record<string, WordToken[]> = {
  // === HIRAGANA: GREETINGS ===
  phr_ohayou: [
    t('おはよう', 'ohayō', 'good morning (casual)', 'expression'),
    t('ございます', 'gozaimasu', 'polite ending', 'politeness'),
  ],
  phr_arigatou: [
    t('ありがとう', 'arigatō', 'thank you (casual)', 'expression'),
    t('ございます', 'gozaimasu', 'polite ending', 'politeness'),
  ],
  phr_onegaishimasu: [
    t('おねがい', 'onegai', 'request / favor', 'noun'),
    t('します', 'shimasu', 'to do (polite)', 'verb'),
  ],
  phr_gochisousama: [
    t('ごちそうさま', 'gochisōsama', 'feast / wonderful meal', 'expression'),
    t('でした', 'deshita', 'was (polite past)', 'politeness'),
  ],
  phr_yoroshiku: [
    t('よろしく', 'yoroshiku', 'favorably / kindly', 'adverb'),
    t('おねがいします', 'onegai shimasu', 'please (treat me well)', 'expression'),
  ],
  phr_mata_ne: [
    t('また', 'mata', 'again', 'adverb'),
    t('ね', 'ne', 'right? / warm softening particle', 'particle'),
  ],

  // === HIRAGANA: EVERYDAY & SENTENCES ===
  phr_chotto_matte: [
    t('ちょっと', 'chotto', 'a little / a moment', 'adverb'),
    t('まって', 'matte', 'wait (te-form)', 'verb'),
  ],
  phr_mizu_kudasai: [
    t('おみず', 'omizu', 'water (polite お + みず)', 'noun'),
    t('ください', 'kudasai', 'please give me', 'verb'),
  ],
  phr_eki_doko: [
    t('えき', 'eki', 'train station', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('ですか', 'desu ka', 'is it? (polite question)', 'question'),
  ],
  phr_mou_ichido: [
    t('もう', 'mō', 'more / again', 'adverb'),
    t('いちど', 'ichido', 'one time / once', 'counter'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  phr_yukkuri: [
    t('ゆっくり', 'yukkuri', 'slowly', 'adverb'),
    t('はなして', 'hanashite', 'speak (te-form)', 'verb'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],
  phr_kore_nan: [
    t('これ', 'kore', 'this', 'pronoun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なん', 'nan', 'what', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_suki_desu: [
    t('すき', 'suki', 'like / fond of', 'adjective'),
    t('です', 'desu', 'is / am (polite)', 'politeness'),
  ],
  phr_ki_o_tsukete: [
    t('き', 'ki', 'attention / spirit', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('つけて', 'tsukete', 'attach / pay (te-form)', 'verb'),
  ],
  phr_okaikei: [
    t('おかいけい', 'okaikei', 'the bill / check', 'noun'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  phr_kore_kudasai: [
    t('これ', 'kore', 'this one', 'pronoun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  phr_onaka_suita: [
    t('おなか', 'onaka', 'stomach / belly', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('すいた', 'suita', 'became empty (hungry)', 'verb'),
  ],
  phr_ikura: [
    t('いくら', 'ikura', 'how much', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_otearai: [
    t('おてあらい', 'otearai', 'restroom (polite)', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_tasukete: [
    t('たすけて', 'tasukete', 'help / rescue (te-form)', 'verb'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],
  phr_genki_desu_ka: [
    t('おげんき', 'ogenki', 'healthy / well (polite)', 'adjective'),
    t('ですか', 'desu ka', 'are you?', 'question'),
  ],
  phr_genki_desu: [
    t('おかげさまで', 'okagesama de', 'thanks to you / thankfully', 'expression'),
    t('げんき', 'genki', 'well / healthy', 'adjective'),
    t('です', 'desu', 'am (polite)', 'politeness'),
  ],
  phr_namae_wa: [
    t('おなまえ', 'onamae', 'name (polite)', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なん', 'nan', 'what', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_watashi_no_namae: [
    t('わたし', 'watashi', 'I / me', 'pronoun'),
    t('の', 'no', 'possessive ("my")', 'particle'),
    t('なまえ', 'namae', 'name', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('けんじ', 'kenji', 'Kenji (name)', 'noun'),
    t('です', 'desu', 'is (polite)', 'politeness'),
  ],
  phr_mata_ashita: [
    t('また', 'mata', 'again', 'adverb'),
    t('あした', 'ashita', 'tomorrow', 'noun'),
    t('あいましょう', 'aimashō', 'let us meet', 'verb'),
  ],
  phr_tenki_ii: [
    t('きょう', 'kyō', 'today', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('いい', 'ii', 'good / nice', 'adjective'),
    t('てんき', 'tenki', 'weather', 'noun'),
    t('ですね', 'desu ne', 'is it not?', 'politeness'),
  ],
  phr_nihongo_benkyou: [
    t('にほんご', 'nihongo', 'Japanese language', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('べんきょうしています', 'benkyō shite imasu', 'am studying', 'verb'),
  ],
  phr_ima_nanji: [
    t('いま', 'ima', 'now', 'noun'),
    t('なんじ', 'nanji', 'what time', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_shashin_ii: [
    t('しゃしん', 'shashin', 'photo', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('とっても', 'totte mo', 'even if I take', 'verb'),
    t('いいですか', 'ii desu ka', 'is it okay? / may I?', 'question'),
  ],
  phr_nihongo_sukoshi: [
    t('にほんご', 'nihongo', 'Japanese language', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('すこし', 'sukoshi', 'a little', 'adverb'),
    t('わかります', 'wakarimasu', 'understand', 'verb'),
  ],
  phr_kore_misete: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('これ', 'kore', 'this', 'pronoun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('みせて', 'misete', 'show (te-form)', 'verb'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],
  phr_fukuro_irimasen: [
    t('ふくろ', 'fukuro', 'bag', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('いりません', 'irimasen', 'do not need', 'verb'),
  ],
  phr_chizu_arimasu: [
    t('ちず', 'chizu', 'map', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'do you have? / is there?', 'verb'),
  ],
  phr_genkin_dake: [
    t('げんきん', 'genkin', 'cash', 'noun'),
    t('だけ', 'dake', 'only / just', 'particle'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_shuumatsu_nani: [
    t('しゅうまつ', 'shūmatsu', 'weekend', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なに', 'nani', 'what', 'pronoun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('しますか', 'shimasu ka', 'will you do?', 'verb'),
  ],
  phr_ongaku_kiku: [
    t('おんがく', 'ongaku', 'music', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('きく', 'kiku', 'to listen', 'verb'),
    t('の', 'no', 'nominalizer ("listening")', 'particle'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('すきです', 'suki desu', 'like (polite)', 'adjective'),
  ],
  phr_eiga_mimashita: [
    t('きのう', 'kinō', 'yesterday', 'noun'),
    t('えいが', 'eiga', 'movie', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('みました', 'mimashita', 'watched (polite past)', 'verb'),
  ],
  phr_nihon_ryouri: [
    t('にほんりょうり', 'nihon ryōri', 'Japanese cuisine', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('だいすきです', 'daisuki desu', 'love (polite)', 'adjective'),
  ],
  phr_osusume_dore: [
    t('おすすめ', 'osusume', 'recommendation', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どれ', 'dore', 'which one', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_karai_suki: [
    t('からい', 'karai', 'spicy', 'adjective'),
    t('もの', 'mono', 'thing / food', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('すきですか', 'suki desu ka', 'do you like?', 'question'),
  ],
  phr_futari_desu: [
    t('ふたり', 'futari', 'two people', 'counter'),
    t('です', 'desu', 'it is', 'politeness'),
    t('せき', 'seki', 'seat / table', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'is there?', 'verb'),
  ],
  phr_totemo_oishikatta: [
    t('とても', 'totemo', 'very', 'adverb'),
    t('おいしかった', 'oishikatta', 'was delicious', 'adjective'),
    t('です', 'desu', 'polite ending', 'politeness'),
  ],
  phr_tamago_nuki: [
    t('たまご', 'tamago', 'egg', 'noun'),
    t('ぬき', 'nuki', 'without / omitting', 'noun'),
    t('で', 'de', 'by / with', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  phr_eki_douyatte: [
    t('えき', 'eki', 'train station', 'noun'),
    t('まで', 'made', 'up to / to', 'particle'),
    t('どうやって', 'dōyatte', 'how / by what means', 'adverb'),
    t('いきますか', 'ikimasu ka', 'do I go?', 'verb'),
  ],
  phr_massugu_itte: [
    t('まっすぐ', 'massugu', 'straight ahead', 'adverb'),
    t('いって', 'itte', 'go (te-form)', 'verb'),
    t('みぎ', 'migi', 'right', 'noun'),
    t('に', 'ni', 'direction marker', 'particle'),
    t('まがってください', 'magatte kudasai', 'please turn', 'verb'),
  ],
  phr_koko_wa_doko: [
    t('ここ', 'koko', 'here', 'pronoun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_densha_nanji: [
    t('つぎ', 'tsugi', 'next', 'noun'),
    t('の', 'no', 'possessive / connector', 'particle'),
    t('でんしゃ', 'densha', 'train', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なんじ', 'nanji', 'what time', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_chikaku_omise: [
    t('ちかく', 'chikaku', 'nearby / vicinity', 'noun'),
    t('に', 'ni', 'location marker', 'particle'),
    t('おみせ', 'omise', 'shop / store', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'are there any?', 'verb'),
  ],
  phr_kyou_tsukimashita: [
    t('きょう', 'kyō', 'today', 'noun'),
    t('とうきょう', 'tōkyō', 'Tokyo', 'noun'),
    t('に', 'ni', 'arrival target', 'particle'),
    t('つきました', 'tsukimashita', 'arrived (polite past)', 'verb'),
  ],

  // === KATAKANA COMPOUNDS ===
  phr_hotto_koohii: [
    t('ホット', 'hotto', 'hot', 'adjective'),
    t('コーヒー', 'kōhī', 'coffee', 'noun'),
  ],
  phr_aisu_koohii: [
    t('アイス', 'aisu', 'iced', 'adjective'),
    t('コーヒー', 'kōhī', 'coffee', 'noun'),
  ],
  phr_setto_menyuu: [
    t('セット', 'setto', 'set / combo', 'noun'),
    t('メニュー', 'menyū', 'menu', 'noun'),
  ],
  phr_teikuauto_okkee: [
    t('テイクアウト', 'teikuauto', 'takeout', 'noun'),
    t('オッケー', 'okkē', 'OK / available', 'expression'),
  ],
  phr_chiizubaagaa: [
    t('チーズ', 'chīzu', 'cheese', 'noun'),
    t('バーガー', 'bāgā', 'burger', 'noun'),
  ],
  phr_furaido_poteto: [
    t('フライド', 'furaido', 'fried', 'adjective'),
    t('ポテト', 'poteto', 'potatoes (fries)', 'noun'),
  ],
  phr_koin_rokkaa: [
    t('コイン', 'koin', 'coin', 'noun'),
    t('ロッカー', 'rokkā', 'locker', 'noun'),
  ],
  phr_shoppingu_mooru: [
    t('ショッピング', 'shoppingu', 'shopping', 'noun'),
    t('モール', 'mōru', 'mall', 'noun'),
  ],
  phr_furii_waifai: [
    t('フリー', 'furī', 'free', 'adjective'),
    t('ワイファイ', 'waifai', 'Wi-Fi', 'noun'),
  ],
  phr_mobairu_batterii: [
    t('モバイル', 'mobairu', 'mobile / portable', 'adjective'),
    t('バッテリー', 'batterī', 'battery / power bank', 'noun'),
  ],
  phr_waiyaresu_iyahon: [
    t('ワイヤレス', 'waiyaresu', 'wireless', 'adjective'),
    t('イヤホン', 'iyahon', 'earbuds / earphones', 'noun'),
  ],
  phr_onrain_shoppingu: [
    t('オンライン', 'onrain', 'online', 'adjective'),
    t('ショッピング', 'shoppingu', 'shopping', 'noun'),
  ],
  phr_kyasshuresu_onrii: [
    t('キャッシュレス', 'kyasshuresu', 'cashless', 'adjective'),
    t('オンリー', 'onrī', 'only', 'adverb'),
  ],
  phr_deribarii_saabisu: [
    t('デリバリー', 'deribarī', 'delivery', 'noun'),
    t('サービス', 'sābisu', 'service', 'noun'),
  ],

  // === NEWLY ADDED PHRASES & SENTENCES ===
  phr_ohisashiburi: [
    t('おひさしぶり', 'ohisashiburi', 'long time (polite)', 'expression'),
    t('です', 'desu', 'is (polite)', 'politeness'),
  ],
  phr_otsukaresama: [
    t('おつかれさま', 'otsukaresama', 'good work / tired from effort', 'expression'),
    t('です', 'desu', 'is (polite)', 'politeness'),
  ],
  phr_ojamashimasu: [
    t('おじゃま', 'ojama', 'intrusion / disturbance', 'noun'),
    t('します', 'shimasu', 'to do (polite)', 'verb'),
  ],
  phr_odaijini: [
    t('お', 'o', 'polite prefix', 'politeness'),
    t('だいじに', 'daiji ni', 'with care / carefully', 'adverb'),
  ],
  phr_shitsureishimasu: [
    t('しつれい', 'shitsurei', 'rudeness / impoliteness', 'noun'),
    t('します', 'shimasu', 'to do ("excuse me")', 'verb'),
  ],
  phr_isoideimasu: [
    t('いそいで', 'isoide', 'hurrying (te-form)', 'verb'),
    t('います', 'imasu', 'am currently', 'verb'),
  ],
  phr_tsukaremashita: [
    t('ちょっと', 'chotto', 'a little', 'adverb'),
    t('つかれました', 'tsukaremashita', 'got tired (polite past)', 'verb'),
  ],
  phr_onaka_ippai: [
    t('おなか', 'onaka', 'stomach', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('いっぱい', 'ippai', 'full', 'adjective'),
    t('です', 'desu', 'is (polite)', 'politeness'),
  ],
  phr_kyou_yasumi: [
    t('きょう', 'kyō', 'today', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('やすみ', 'yasumi', 'day off / holiday', 'noun'),
    t('です', 'desu', 'is (polite)', 'politeness'),
  ],
  phr_ima_doko: [
    t('いま', 'ima', 'now', 'noun'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('に', 'ni', 'location marker', 'particle'),
    t('いますか', 'imasu ka', 'are you?', 'verb'),
  ],
  phr_atode_renraku: [
    t('あとで', 'ato de', 'later', 'adverb'),
    t('れんらく', 'renraku', 'contact / message', 'noun'),
    t('します', 'shimasu', 'will do', 'verb'),
  ],
  phr_tetsudatte: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('てつだって', 'tetsudatte', 'help (te-form)', 'verb'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],
  phr_tetsudaimashouka: [
    t('てつだいましょう', 'tetsudaimashō', 'shall I help', 'verb'),
    t('か', 'ka', 'question marker', 'particle'),
  ],
  phr_chotto_kiitemo: [
    t('ちょっと', 'chotto', 'a little / quickly', 'adverb'),
    t('きいても', 'kiite mo', 'even if I ask', 'verb'),
    t('いいですか', 'ii desu ka', 'is it okay?', 'question'),
  ],
  phr_kore_futatsu: [
    t('これ', 'kore', 'this', 'pronoun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('ふたつ', 'futatsu', 'two (items)', 'counter'),
    t('ください', 'kudasai', 'please give me', 'verb'),
  ],
  phr_wasuremashita: [
    t('あ', 'a', 'oh / ah', 'expression'),
    t('わすれて', 'wasurete', 'forget (te-form)', 'verb'),
    t('しまいました', 'shimaimashita', 'ended up doing (regret)', 'verb'),
  ],
  phr_osusume_nan: [
    t('おすすめ', 'osusume', 'recommendation', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なん', 'nan', 'what', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  phr_betsubetsu: [
    t('べつべつ', 'betsubetsu', 'separate / individually', 'noun'),
    t('で', 'de', 'by / in', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  phr_atatakai_ocha: [
    t('あたたかい', 'atatakai', 'warm / hot', 'adjective'),
    t('おちゃ', 'ocha', 'green tea', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],
  phr_koori_nashi: [
    t('こおり', 'kōri', 'ice', 'noun'),
    t('なし', 'nashi', 'without / none', 'noun'),
    t('で', 'de', 'with / in', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  phr_ebi_taberarenai: [
    t('えび', 'ebi', 'shrimp', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('たべられません', 'taberaremasen', 'cannot eat', 'verb'),
  ],
  phr_niku_tabemasen: [
    t('わたし', 'watashi', 'I', 'pronoun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('にく', 'niku', 'meat', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('たべません', 'tabemasen', 'do not eat', 'verb'),
  ],
  phr_omochikaeri_dekimasu: [
    t('おもちかえり', 'omochikaeri', 'takeout / to go', 'noun'),
    t('できますか', 'dekimasu ka', 'is it possible? / can I?', 'verb'),
  ],
  phr_kippu_doko: [
    t('きっぷ', 'kippu', 'ticket', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('で', 'de', 'location of action', 'particle'),
    t('かえますか', 'kaemasu ka', 'can I buy?', 'verb'),
  ],
  phr_densha_tomarimasu: [
    t('この', 'kono', 'this', 'pronoun'),
    t('でんしゃ', 'densha', 'train', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('しんじゅく', 'shinjuku', 'Shinjuku (place)', 'noun'),
    t('に', 'ni', 'destination/stop marker', 'particle'),
    t('とまりますか', 'tomarimasu ka', 'does it stop?', 'verb'),
  ],
  phr_tsugi_orimasu: [
    t('つぎ', 'tsugi', 'next', 'noun'),
    t('の', 'no', 'possessive / connector', 'particle'),
    t('えき', 'eki', 'station', 'noun'),
    t('で', 'de', 'at (location)', 'particle'),
    t('おります', 'orimasu', 'will get off', 'verb'),
  ],
  phr_nimotsu_azukeraremasu: [
    t('にもつ', 'nimotsu', 'luggage / baggage', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('あずけられますか', 'azukeraremasu ka', 'can I leave/check?', 'verb'),
  ],
  phr_michi_mayoimashita: [
    t('みち', 'michi', 'road / way', 'noun'),
    t('に', 'ni', 'target marker', 'particle'),
    t('まよいました', 'mayoimashita', 'got lost (polite past)', 'verb'),
  ],
  phr_otearai_kashite: [
    t('おてあらい', 'otearai', 'restroom', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('かして', 'kashite', 'lend (te-form)', 'verb'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],
  phr_denchi_kiremashita: [
    t('でんち', 'denchi', 'battery', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('きれました', 'kiremashita', 'ran out / died', 'verb'),
  ],
  phr_juuden_shitemo: [
    t('ここ', 'koko', 'here', 'pronoun'),
    t('で', 'de', 'at (location)', 'particle'),
    t('じゅうでん', 'jūden', 'charging', 'noun'),
    t('しても', 'shite mo', 'even if I do', 'verb'),
    t('いいですか', 'ii desu ka', 'is it okay?', 'question'),
  ],
  phr_shashin_totte: [
    t('しゃしん', 'shashin', 'photo', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('とって', 'totte', 'take (te-form)', 'verb'),
    t('くれますか', 'kuremasu ka', 'will you do for me?', 'verb'),
  ],
  phr_onsen_ikitai: [
    t('おんせん', 'onsen', 'hot spring', 'noun'),
    t('に', 'ni', 'destination marker', 'particle'),
    t('いきたい', 'ikitai', 'want to go', 'verb'),
    t('です', 'desu', 'polite ending', 'politeness'),
  ],
  phr_kafe_rate: [
    t('カフェ', 'kafe', 'cafe', 'noun'),
    t('ラテ', 'rate', 'latte', 'noun'),
  ],
  phr_burakku_koohii: [
    t('ブラック', 'burakku', 'black', 'adjective'),
    t('コーヒー', 'kōhī', 'coffee', 'noun'),
  ],
  phr_orenji_juusu: [
    t('オレンジ', 'orenji', 'orange', 'noun'),
    t('ジュース', 'jūsu', 'juice', 'noun'),
  ],
  phr_chokoreeto_keeki: [
    t('チョコレート', 'chokorēto', 'chocolate', 'noun'),
    t('ケーキ', 'kēki', 'cake', 'noun'),
  ],
  phr_eapooto_basu: [
    t('エアポート', 'eapōto', 'airport', 'noun'),
    t('バス', 'basu', 'bus', 'noun'),
  ],
  phr_basu_sutoppu: [
    t('バス', 'basu', 'bus', 'noun'),
    t('ストップ', 'sutoppu', 'stop', 'noun'),
  ],
  phr_pointo_kaado: [
    t('ポイント', 'pointo', 'point / loyalty', 'noun'),
    t('カード', 'kādo', 'card', 'noun'),
  ],
  phr_eko_baggu: [
    t('エコ', 'eko', 'eco / reusable', 'adjective'),
    t('バッグ', 'baggu', 'bag', 'noun'),
  ],
};

export const TURN_BREAKDOWNS: Record<string, WordToken[]> = {
  // === CAFE ===
  cafe_1: [
    t('いらっしゃいませ', 'irasshaimase', 'welcome (shop greeting)', 'expression'),
    t('ごちゅうもん', 'gochūmon', 'order (polite)', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('おきまり', 'okimari', 'decided (polite)', 'noun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  cafe_2: [
    t('はい', 'hai', 'yes', 'expression'),
    t('アイスコーヒー', 'aisu kōhī', 'iced coffee', 'noun'),
    t('と', 'to', 'and (connects nouns)', 'particle'),
    t('チーズケーキ', 'chīzukēki', 'cheesecake', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  cafe_3: [
    t('こちら', 'kochira', 'here (polite)', 'pronoun'),
    t('で', 'de', 'at (location)', 'particle'),
    t('おめしあがり', 'omeshiagari', 'eating/dining (honorific)', 'noun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
    t('おもちかえり', 'omochikaeri', 'takeout / to go', 'noun'),
    t('ですか', 'desu ka', 'or is it?', 'question'),
  ],
  cafe_4: [
    t('こちら', 'kochira', 'here', 'pronoun'),
    t('で', 'de', 'at (location)', 'particle'),
    t('いただきます', 'itadakimasu', 'I will have it (humble)', 'verb'),
    t('いくら', 'ikura', 'how much', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  cafe_5: [
    t('せんえん', 'sen-en', '1,000 yen', 'counter'),
    t('です', 'desu', 'it is (polite)', 'politeness'),
  ],
  cafe_6: [
    t('はい', 'hai', 'yes / here you go', 'expression'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you very much', 'expression'),
  ],

  // === INTRO ===
  intro_1: [
    t('はじめまして', 'hajimemashite', 'nice to meet you', 'expression'),
    t('わたし', 'watashi', 'I', 'pronoun'),
    t('の', 'no', 'possessive ("my")', 'particle'),
    t('なまえ', 'namae', 'name', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('けんじ', 'kenji', 'Kenji', 'noun'),
    t('です', 'desu', 'is (polite)', 'politeness'),
  ],
  intro_2: [
    t('はじめまして', 'hajimemashite', 'nice to meet you', 'expression'),
    t('わたし', 'watashi', 'I', 'pronoun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('アレックス', 'arekkusu', 'Alex', 'noun'),
    t('です', 'desu', 'am (polite)', 'politeness'),
    t('よろしくおねがいします', 'yoroshiku onegai shimasu', 'pleased to meet you', 'expression'),
  ],
  intro_3: [
    t('アレックスさん', 'arekkusu-san', 'Alex (polite -san)', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('にほんご', 'nihongo', 'Japanese language', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('じょうず', 'jōzu', 'skillful / good at', 'adjective'),
    t('ですね', 'desu ne', 'is, isn’t it?', 'politeness'),
  ],
  intro_4: [
    t('いいえ', 'iie', 'no', 'expression'),
    t('まだまだ', 'madamada', 'still not yet / long way to go', 'adverb'),
    t('です', 'desu', 'is', 'politeness'),
    t('いま', 'ima', 'now', 'noun'),
    t('ひらがな', 'hiragana', 'hiragana', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('べんきょうしています', 'benkyō shite imasu', 'am studying', 'verb'),
  ],
  intro_5: [
    t('すごい', 'sugoi', 'amazing / awesome', 'adjective'),
    t('ですね', 'desu ne', 'that is, isn’t it!', 'politeness'),
    t('がんばって', 'ganbatte', 'do your best (te-form)', 'verb'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],

  // === DIRECTIONS ===
  dir_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('えき', 'eki', 'train station', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  dir_2: [
    t('えき', 'eki', 'train station', 'noun'),
    t('ですか', 'desu ka', 'the station?', 'question'),
    t('ここ', 'koko', 'here', 'pronoun'),
    t('を', 'o', 'path marker', 'particle'),
    t('まっすぐ', 'massugu', 'straight ahead', 'adverb'),
    t('いってください', 'itte kudasai', 'please go', 'verb'),
  ],
  dir_3: [
    t('はい', 'hai', 'yes / okay', 'expression'),
    t('まっすぐ', 'massugu', 'straight', 'adverb'),
    t('ですね', 'desu ne', 'right?', 'politeness'),
    t('とおい', 'tōi', 'far', 'adjective'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  dir_4: [
    t('いいえ', 'iie', 'no', 'expression'),
    t('ちかい', 'chikai', 'close / near', 'adjective'),
    t('ですよ', 'desu yo', 'it is (reassuring)', 'politeness'),
    t('あるいて', 'aruite', 'walking / on foot', 'verb'),
    t('ごふん', 'gofun', 'five minutes', 'counter'),
    t('くらい', 'kurai', 'about / approximately', 'particle'),
    t('みぎにみえます', 'migi ni miemasu', 'you will see it on the right', 'verb'),
  ],
  dir_5: [
    t('わかりました', 'wakarimashita', 'understood / got it', 'verb'),
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you very much', 'expression'),
  ],

  // === KONBINI ===
  kon_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('この', 'kono', 'this', 'pronoun'),
    t('サンドイッチ', 'sandoicchi', 'sandwich', 'noun'),
    t('と', 'to', 'and', 'particle'),
    t('おちゃ', 'ocha', 'green tea', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  kon_2: [
    t('あたためます', 'atatamemasu', 'will warm it up', 'verb'),
    t('か', 'ka', 'question marker', 'particle'),
  ],
  kon_3: [
    t('いいえ', 'iie', 'no', 'expression'),
    t('だいじょうぶ', 'daijōbu', 'okay / fine', 'adjective'),
    t('です', 'desu', 'is (polite)', 'politeness'),
  ],
  kon_4: [
    t('ふくろ', 'fukuro', 'bag', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ごりよう', 'goriyō', 'use / need (polite)', 'noun'),
    t('ですか', 'desu ka', 'will you use?', 'question'),
  ],
  kon_5: [
    t('ふくろはいりません', 'fukuro wa irimasen', 'I do not need a bag', 'expression'),
    t('クレジットカード', 'kurejitto kādo', 'credit card', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('つかえますか', 'tsukaemasu ka', 'can I use?', 'verb'),
  ],
  kon_6: [
    t('はい', 'hai', 'yes', 'expression'),
    t('つかえます', 'tsukaemasu', 'you can use it', 'verb'),
    t('こちらへ', 'kochira e', 'this way', 'pronoun'),
    t('どうぞ', 'dōzo', 'please / go ahead', 'expression'),
  ],

  // === RESTAURANT ===
  ram_1: [
    t('こんばんは', 'konbanwa', 'good evening', 'expression'),
    t('ふたり', 'futari', 'two people', 'counter'),
    t('です', 'desu', 'we are', 'politeness'),
    t('せき', 'seki', 'seat / table', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'do you have?', 'verb'),
  ],
  ram_2: [
    t('はい', 'hai', 'yes', 'expression'),
    t('どうぞ', 'dōzo', 'right this way', 'expression'),
    t('メニュー', 'menyū', 'menu', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('こちらです', 'kochira desu', 'is here', 'pronoun'),
  ],
  ram_3: [
    t('おすすめ', 'osusume', 'recommendation', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どれ', 'dore', 'which one', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  ram_4: [
    t('みそラーメン', 'miso rāmen', 'miso ramen', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('にんきですよ', 'ninki desu yo', 'is popular!', 'noun'),
    t('からいもの', 'karai mono', 'spicy food', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('だいじょうぶですか', 'daijōbu desu ka', 'is it okay?', 'question'),
  ],
  ram_5: [
    t('はい', 'hai', 'yes', 'expression'),
    t('だいじょうぶです', 'daijōbu desu', 'it is fine', 'expression'),
    t('それと', 'sore to', 'and also', 'expression'),
    t('おみず', 'omizu', 'water', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('ください', 'kudasai', 'please', 'verb'),
  ],
  ram_6: [
    t('ごちそうさまでした', 'gochisōsama deshita', 'thank you for the meal', 'expression'),
    t('とても', 'totemo', 'very', 'adverb'),
    t('おいしかったです', 'oishikatta desu', 'it was delicious', 'adjective'),
    t('おかいけい', 'okaikei', 'bill / check', 'noun'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],

  // === HOTEL ===
  hot_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('チェックイン', 'chekkuin', 'check-in', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  hot_2: [
    t('おなまえ', 'onamae', 'name (polite)', 'noun'),
    t('をおねがいします', 'o onegai shimasu', 'please', 'expression'),
    t('パスポート', 'pasupōto', 'passport', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('みせてください', 'misete kudasai', 'please show me', 'verb'),
  ],
  hot_3: [
    t('はい', 'hai', 'yes', 'expression'),
    t('どうぞ', 'dōzo', 'here you go', 'expression'),
    t('あの', 'ano', 'um / excuse me', 'expression'),
    t('ワイファイ', 'waifai', 'Wi-Fi', 'noun'),
    t('の', 'no', 'possessive', 'particle'),
    t('パスワード', 'pasuwādo', 'password', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なんですか', 'nan desu ka', 'what is it?', 'question'),
  ],
  hot_4: [
    t('こちら', 'kochira', 'this / here', 'pronoun'),
    t('の', 'no', 'connector', 'particle'),
    t('カード', 'kādo', 'card', 'noun'),
    t('に', 'ni', 'on (location)', 'particle'),
    t('かいてあります', 'kaite arimasu', 'it is written', 'verb'),
    t('おへや', 'oheya', 'room (polite)', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ごかい', 'gokai', '5th floor', 'counter'),
    t('です', 'desu', 'is', 'politeness'),
  ],
  hot_5: [
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you very much', 'expression'),
    t('エレベーター', 'erebētā', 'elevator', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  hot_6: [
    t('みぎ', 'migi', 'right', 'noun'),
    t('の', 'no', 'connector', 'particle'),
    t('おく', 'oku', 'back / inside', 'noun'),
    t('に', 'ni', 'at (location)', 'particle'),
    t('あります', 'arimasu', 'it is located', 'verb'),
  ],

  // === SHOPPING ===
  shop_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('この', 'kono', 'this', 'pronoun'),
    t('ティーシャツ', 'tīshatsu', 'T-shirt', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('いくら', 'ikura', 'how much', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  shop_2: [
    t('にせんえん', 'nisen-en', '2,000 yen', 'counter'),
    t('です', 'desu', 'it is', 'politeness'),
  ],
  shop_3: [
    t('もっと', 'motto', 'more', 'adverb'),
    t('ちいさい', 'chiisai', 'small', 'adjective'),
    t('サイズ', 'saizu', 'size', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'do you have?', 'verb'),
  ],
  shop_4: [
    t('はい', 'hai', 'yes', 'expression'),
    t('エスサイズ', 'esu saizu', 'size S', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('あります', 'arimasu', 'we have', 'verb'),
    t('こちら', 'kochira', 'this one', 'pronoun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('いかがですか', 'ikaga desu ka', 'how about this?', 'question'),
  ],
  shop_5: [
    t('かわいい', 'kawaii', 'cute', 'adjective'),
    t('ですね', 'desu ne', 'isn’t it!', 'politeness'),
    t('これ', 'kore', 'this', 'pronoun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('ください', 'kudasai', 'please give me', 'verb'),
  ],

  // === PLANS ===
  plan_1: [
    t('しゅうまつ', 'shūmatsu', 'weekend', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なに', 'nani', 'what', 'pronoun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('しますか', 'shimasu ka', 'will you do?', 'verb'),
  ],
  plan_2: [
    t('ともだち', 'tomodachi', 'friend', 'noun'),
    t('と', 'to', 'with', 'particle'),
    t('えいが', 'eiga', 'movie', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('みます', 'mimasu', 'will watch', 'verb'),
    t('そのあと', 'sono ato', 'after that', 'adverb'),
    t('カラオケにいきます', 'karaoke ni ikimasu', 'will go to karaoke', 'verb'),
  ],
  plan_3: [
    t('たのしそう', 'tanoshisō', 'looks/sounds fun', 'adjective'),
    t('ですね', 'desu ne', 'doesn’t it!', 'politeness'),
    t('どんな', 'donna', 'what kind of', 'pronoun'),
    t('えいが', 'eiga', 'movie', 'noun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  plan_4: [
    t('にほん', 'nihon', 'Japan', 'noun'),
    t('の', 'no', 'of', 'particle'),
    t('アニメ', 'anime', 'anime', 'noun'),
    t('です', 'desu', 'it is', 'politeness'),
    t('いっしょに', 'issho ni', 'together', 'adverb'),
    t('きませんか', 'kimasen ka', 'won’t you come?', 'verb'),
  ],
  plan_5: [
    t('いい', 'ii', 'good', 'adjective'),
    t('ですね', 'desu ne', 'sounds great!', 'politeness'),
    t('ぜひ', 'zehi', 'by all means / definitely', 'adverb'),
    t('いきたいです', 'ikitai desu', 'I want to go', 'verb'),
  ],

  // === MORNING ===
  morn_1: [
    t('おはようございます', 'ohayō gozaimasu', 'good morning', 'expression'),
    t('きょう', 'kyō', 'today', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('はやい', 'hayai', 'early', 'adjective'),
    t('ですね', 'desu ne', 'isn’t it?', 'politeness'),
  ],
  morn_2: [
    t('おはようございます', 'ohayō gozaimasu', 'good morning', 'expression'),
    t('すこし', 'sukoshi', 'a little', 'adverb'),
    t('ねむい', 'nemui', 'sleepy', 'adjective'),
    t('です', 'desu', 'am (polite)', 'politeness'),
  ],
  morn_3: [
    t('きのう', 'kinō', 'yesterday / last night', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('おそくまで', 'osoku made', 'until late', 'adverb'),
    t('おきていましたか', 'okite imashita ka', 'were you awake?', 'verb'),
  ],
  morn_4: [
    t('はい', 'hai', 'yes', 'expression'),
    t('にほんごの', 'nihongo no', 'Japanese language (possessive)', 'noun'),
    t('べんきょう', 'benkyō', 'study', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('していました', 'shite imashita', 'was doing (polite past)', 'verb'),
  ],
  morn_5: [
    t('えらいですね', 'erai desu ne', 'good for you / admirable!', 'expression'),
    t('あつい', 'atsui', 'hot', 'adjective'),
    t('おちゃ', 'ocha', 'green tea', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('どうぞ', 'dōzo', 'please / here you go', 'expression'),
  ],
  morn_6: [
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you very much', 'expression'),
    t('いただきます', 'itadakimasu', 'let me enjoy it / thank you', 'expression'),
  ],

  // === FAREWELL ===
  fare_1: [
    t('きょうは', 'kyō wa', 'today', 'noun'),
    t('ほんとうに', 'hontō ni', 'truly / really', 'adverb'),
    t('たのしかった', 'tanoshikatta', 'was fun', 'adjective'),
    t('です', 'desu', 'polite ending', 'politeness'),
  ],
  fare_2: [
    t('わたしも', 'watashi mo', 'me too', 'pronoun'),
    t('また', 'mata', 'again', 'adverb'),
    t('いっしょに', 'issho ni', 'together', 'adverb'),
    t('あそびましょう', 'asobimashō', 'let us hang out / play', 'verb'),
  ],
  fare_3: [
    t('はい', 'hai', 'yes', 'expression'),
    t('ぜひ', 'zehi', 'definitely / by all means', 'adverb'),
    t('あとで', 'ato de', 'later', 'adverb'),
    t('メッセージ', 'messēji', 'message', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('おくりますね', 'okurimasu ne', 'I will send', 'verb'),
  ],
  fare_4: [
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you', 'expression'),
    t('きをつけて', 'ki o tsukete', 'take care / be careful', 'expression'),
    t('かえってくださいね', 'kaette kudasai ne', 'please go home safely', 'verb'),
  ],
  fare_5: [
    t('ユキさん', 'yuki-san', 'Yuki (polite -san)', 'noun'),
    t('も', 'mo', 'too / also', 'particle'),
    t('それでは', 'sore de wa', 'well then', 'expression'),
    t('またね', 'mata ne', 'see you later', 'expression'),
  ],

  // === WEATHER ===
  wea_1: [
    t('きょう', 'kyō', 'today', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('いい', 'ii', 'good / nice', 'adjective'),
    t('てんき', 'tenki', 'weather', 'noun'),
    t('ですね', 'desu ne', 'isn’t it?', 'politeness'),
  ],
  wea_2: [
    t('ほんとうですね', 'hontō desu ne', 'really / indeed', 'expression'),
    t('とても', 'totemo', 'very', 'adverb'),
    t('あたたかい', 'atatakai', 'warm', 'adjective'),
    t('です', 'desu', 'is', 'politeness'),
  ],
  wea_3: [
    t('あした', 'ashita', 'tomorrow', 'noun'),
    t('も', 'mo', 'also', 'particle'),
    t('はれ', 'hare', 'sunny / clear', 'noun'),
    t('ですか', 'desu ka', 'will it be?', 'question'),
  ],
  wea_4: [
    t('ニュース', 'nyūsu', 'news', 'noun'),
    t('では', 'dewa', 'according to / in', 'particle'),
    t('ごごから', 'gogo kara', 'from the afternoon', 'noun'),
    t('あめ', 'ame', 'rain', 'noun'),
    t('らしいですよ', 'rashii desu yo', 'it seems / apparently', 'expression'),
  ],
  wea_5: [
    t('そうですか', 'sō desu ka', 'is that so?', 'expression'),
    t('かさ', 'kasa', 'umbrella', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('もっていきます', 'motte ikimasu', 'will bring along', 'verb'),
  ],

  // === HOBBIES ===
  hob_1: [
    t('しゅみ', 'shumi', 'hobby', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なん', 'nan', 'what', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  hob_2: [
    t('おんがく', 'ongaku', 'music', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('きく', 'kiku', 'to listen', 'verb'),
    t('こと', 'koto', 'thing (nominalizer)', 'noun'),
    t('と', 'to', 'and', 'particle'),
    t('しゃしん', 'shashin', 'photography', 'noun'),
    t('です', 'desu', 'is', 'politeness'),
  ],
  hob_3: [
    t('いいですね', 'ii desu ne', 'that is nice!', 'expression'),
    t('どんな', 'donna', 'what kind of', 'pronoun'),
    t('おんがく', 'ongaku', 'music', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('ききますか', 'kikimasu ka', 'do you listen to?', 'verb'),
  ],
  hob_4: [
    t('よく', 'yoku', 'often', 'adverb'),
    t('にほん', 'nihon', 'Japan', 'noun'),
    t('の', 'no', 'of', 'particle'),
    t('ロック', 'rokku', 'rock music', 'noun'),
    t('や', 'ya', 'and (etc.)', 'particle'),
    t('ジャズ', 'jazu', 'jazz', 'noun'),
    t('をききます', 'o kikimasu', 'listen to', 'verb'),
  ],
  hob_5: [
    t('こんど', 'kondo', 'next time', 'noun'),
    t('おすすめ', 'osusume', 'recommendation', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('おしえてください', 'oshiete kudasai', 'please tell me', 'verb'),
  ],

  // === TRAIN ===
  trn_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('この', 'kono', 'this', 'pronoun'),
    t('でんしゃ', 'densha', 'train', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('しぶや', 'shibuya', 'Shibuya', 'noun'),
    t('に', 'ni', 'destination marker', 'particle'),
    t('いきますか', 'ikimasu ka', 'does it go?', 'verb'),
  ],
  trn_2: [
    t('いいえ', 'iie', 'no', 'expression'),
    t('これは', 'kore wa', 'this one', 'pronoun'),
    t('いきません', 'ikimasen', 'does not go', 'verb'),
    t('さんばんせん', 'sanbansen', 'track / platform 3', 'noun'),
    t('から', 'kara', 'from', 'particle'),
    t('のってください', 'notte kudasai', 'please board', 'verb'),
  ],
  trn_3: [
    t('さんばんせん', 'sanbansen', 'platform 3', 'noun'),
    t('ですね', 'desu ne', 'right?', 'politeness'),
    t('つぎ', 'tsugi', 'next', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('なんじ', 'nanji', 'what time', 'pronoun'),
    t('ですか', 'desu ka', 'is it?', 'question'),
  ],
  trn_4: [
    t('じゅうじ', 'jūji', '10 o’clock', 'counter'),
    t('ごふん', 'gofun', '5 minutes', 'counter'),
    t('です', 'desu', 'it is', 'politeness'),
    t('あと', 'ato', 'in / remaining', 'adverb'),
    t('さんぷん', 'sanpun', '3 minutes', 'counter'),
    t('くらい', 'kurai', 'about', 'particle'),
    t('ですよ', 'desu yo', 'you know', 'politeness'),
  ],
  trn_5: [
    t('わかりました', 'wakarimashita', 'got it', 'verb'),
    t('ありがとう', 'arigatō', 'thank you', 'expression'),
    t('ございます', 'gozaimasu', 'polite ending', 'politeness'),
  ],

  // === PHARMACY ===
  phar_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('あたま', 'atama', 'head', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('いたい', 'itai', 'hurts / painful', 'adjective'),
    t('です', 'desu', 'is', 'politeness'),
    t('くすり', 'kusuri', 'medicine', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'do you have?', 'verb'),
  ],
  phar_2: [
    t('ねつ', 'netsu', 'fever', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'do you have?', 'verb'),
  ],
  phar_3: [
    t('いいえ', 'iie', 'no', 'expression'),
    t('ねつ', 'netsu', 'fever', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありません', 'arimasen', 'do not have', 'verb'),
    t('あたま', 'atama', 'head', 'noun'),
    t('だけ', 'dake', 'only / just', 'particle'),
    t('です', 'desu', 'is', 'politeness'),
  ],
  phar_4: [
    t('では', 'dewa', 'then', 'expression'),
    t('こちら', 'kochira', 'this one', 'pronoun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('おすすめ', 'osusume', 'recommended', 'noun'),
    t('です', 'desu', 'is', 'politeness'),
    t('しょくごに', 'shokugo ni', 'after meals', 'noun'),
    t('みずで', 'mizu de', 'with water', 'noun'),
    t('のんでください', 'nonde kudasai', 'please take/drink', 'verb'),
  ],
  phar_5: [
    t('わかりました', 'wakarimashita', 'got it', 'verb'),
    t('いちにちに', 'ichinichi ni', 'per day', 'counter'),
    t('なんかい', 'nankai', 'how many times', 'pronoun'),
    t('のめば', 'nomeba', 'if I take', 'verb'),
    t('いいですか', 'ii desu ka', 'is it good/should I?', 'question'),
  ],
  phar_6: [
    t('いちにちに', 'ichinichi ni', 'per day', 'counter'),
    t('にかい', 'nikai', 'twice', 'counter'),
    t('です', 'desu', 'is', 'politeness'),
    t('おだいじにしてください', 'odaiji ni shite kudasai', 'please take care of yourself', 'expression'),
  ],

  // === CLOTHING ===
  clo_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('この', 'kono', 'this', 'pronoun'),
    t('ジャケット', 'jaketto', 'jacket', 'noun'),
    t('の', 'no', 'of', 'particle'),
    t('ほかの', 'hoka no', 'other', 'noun'),
    t('いろ', 'iro', 'color', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'do you have?', 'verb'),
  ],
  clo_2: [
    t('はい', 'hai', 'yes', 'expression'),
    t('くろ', 'kuro', 'black', 'noun'),
    t('と', 'to', 'and', 'particle'),
    t('ネイビー', 'neibī', 'navy', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('ございます', 'gozaimasu', 'we have (very polite)', 'verb'),
  ],
  clo_3: [
    t('ネイビー', 'neibī', 'navy', 'noun'),
    t('の', 'no', 'in / of', 'particle'),
    t('エルサイズ', 'eru saizu', 'size L', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('きてみても', 'kite mite mo', 'try wearing', 'verb'),
    t('いいですか', 'ii desu ka', 'may I?', 'question'),
  ],
  clo_4: [
    t('はい', 'hai', 'yes', 'expression'),
    t('どうぞ', 'dōzo', 'go ahead', 'expression'),
    t('しちゃくしつ', 'shichakushitsu', 'fitting room', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('こちらです', 'kochira desu', 'is this way', 'pronoun'),
  ],
  clo_5: [
    t('サイズ', 'saizu', 'size', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('ぴったり', 'pittari', 'exact / perfect fit', 'adverb'),
    t('です', 'desu', 'is', 'politeness'),
    t('これ', 'kore', 'this one', 'pronoun'),
    t('にします', 'ni shimasu', 'I will choose / take', 'verb'),
  ],

  // === IZAKAYA ===
  iza_1: [
    t('まずは', 'mazu wa', 'first of all', 'adverb'),
    t('のみもの', 'nomimono', 'drinks', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('たのもう', 'tanomō', 'let us order (casual)', 'verb'),
    t('なにがいい', 'nani ga ii', 'what would you like?', 'question'),
  ],
  iza_2: [
    t('わたしは', 'watashi wa', 'as for me', 'pronoun'),
    t('ウーロンちゃ', 'ūroncha', 'oolong tea', 'noun'),
    t('にするよ', 'ni suru yo', 'I will have', 'verb'),
    t('たべもの', 'tabemono', 'food', 'noun'),
    t('はなにが', 'wa nani ga', 'what is', 'pronoun'),
    t('おすすめ', 'osusume', 'recommended', 'noun'),
  ],
  iza_3: [
    t('ここの', 'koko no', 'this place’s', 'pronoun'),
    t('からあげ', 'karaage', 'Japanese fried chicken', 'noun'),
    t('と', 'to', 'and', 'particle'),
    t('えだまめ', 'edamame', 'edamame', 'noun'),
    t('が', 'ga', 'subject marker', 'particle'),
    t('すごく', 'sugoku', 'super / very', 'adverb'),
    t('おいしいんだ', 'oishii n da', 'is delicious!', 'adjective'),
  ],
  iza_4: [
    t('じゃあ', 'jā', 'then', 'expression'),
    t('それを', 'sore o', 'that', 'pronoun'),
    t('ひとつずつ', 'hitotsu zutsu', 'one each', 'counter'),
    t('たのもう', 'tanomō', 'let us order', 'verb'),
    t('すみません、おねがいします', 'sumimasen, onegai shimasu', 'excuse me, please', 'expression'),
  ],
  iza_5: [
    t('おつかれさま', 'otsukaresama', 'good work today', 'expression'),
    t('かんぱい', 'kanpai', 'cheers!', 'expression'),
  ],

  // === TAXI ===
  taxi_1: [
    t('こんにちは', 'konnichiwa', 'hello', 'expression'),
    t('どちら', 'dochira', 'where (polite)', 'pronoun'),
    t('まで', 'made', 'to / up to', 'particle'),
    t('いきますか', 'ikimasu ka', 'are you going?', 'verb'),
  ],
  taxi_2: [
    t('さくらホテル', 'sakura hoteru', 'Sakura Hotel', 'noun'),
    t('まで', 'made', 'to / up to', 'particle'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  taxi_3: [
    t('はい', 'hai', 'yes', 'expression'),
    t('かしこまりました', 'kashikomarimashita', 'certainly / understood (very polite)', 'expression'),
  ],
  taxi_4: [
    t('どのくらい', 'dono kurai', 'about how long', 'pronoun'),
    t('かかりますか', 'kakarimasu ka', 'does it take?', 'verb'),
  ],
  taxi_5: [
    t('じゅっぷんくらい', 'juppun kurai', 'about 10 minutes', 'counter'),
    t('です', 'desu', 'is', 'politeness'),
    t('つきましたよ', 'tsukimashita yo', 'we have arrived', 'verb'),
    t('せんにひゃくえん', 'sen-nihyaku-en', '1,200 yen', 'counter'),
    t('です', 'desu', 'is', 'politeness'),
  ],
  taxi_6: [
    t('はい', 'hai', 'here you go', 'expression'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
    t('レシート', 'reshīto', 'receipt', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('ください', 'kudasai', 'please give me', 'verb'),
  ],

  // === LOST ===
  lost_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('ちょっときいてもいいですか', 'chotto kiite mo ii desu ka', 'may I ask something?', 'question'),
    t('みちに', 'michi ni', 'on the way / road', 'noun'),
    t('まよいました', 'mayoimashita', 'got lost', 'verb'),
  ],
  lost_2: [
    t('どうしましたか', 'dō shimashita ka', 'what happened?', 'question'),
    t('どこ', 'doko', 'where', 'pronoun'),
    t('に', 'ni', 'destination marker', 'particle'),
    t('いきたいですか', 'ikitai desu ka', 'do you want to go?', 'verb'),
  ],
  lost_3: [
    t('うえのこうえん', 'ueno kōen', 'Ueno Park', 'noun'),
    t('に', 'ni', 'destination marker', 'particle'),
    t('いきたいです', 'ikitai desu', 'I want to go', 'verb'),
    t('ちかいですか', 'chikai desu ka', 'is it close?', 'question'),
  ],
  lost_4: [
    t('はい、ちかいですよ', 'hai, chikai desu yo', 'yes, it is close', 'expression'),
    t('つぎの', 'tsugi no', 'next', 'noun'),
    t('しんごう', 'shingō', 'traffic light', 'noun'),
    t('を', 'o', 'through / at', 'particle'),
    t('ひだりに', 'hidari ni', 'to the left', 'noun'),
    t('まがってください', 'magatte kudasai', 'please turn', 'verb'),
  ],
  lost_5: [
    t('つぎのしんごう', 'tsugi no shingō', 'next traffic light', 'noun'),
    t('をひだりですね', 'o hidari desu ne', 'left, right?', 'expression'),
    t('ほんとうに', 'hontō ni', 'truly / really', 'adverb'),
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you very much', 'expression'),
  ],

  // === ALLERGY ===
  alg_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('わたしは', 'watashi wa', 'I (topic)', 'pronoun'),
    t('にく', 'niku', 'meat', 'noun'),
    t('を', 'o', 'direct object marker', 'particle'),
    t('たべません', 'tabemasen', 'do not eat', 'verb'),
  ],
  alg_2: [
    t('わかりました', 'wakarimashita', 'understood', 'verb'),
    t('さかな', 'sakana', 'fish', 'noun'),
    t('や', 'ya', 'and (etc.)', 'particle'),
    t('たまご', 'tamago', 'eggs', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('だいじょうぶですか', 'daijōbu desu ka', 'are they okay?', 'question'),
  ],
  alg_3: [
    t('はい', 'hai', 'yes', 'expression'),
    t('さかなとやさい', 'sakana to yasai', 'fish and vegetables', 'noun'),
    t('はだいじょうぶです', 'wa daijōbu desu', 'are fine', 'expression'),
    t('おすすめはどれですか', 'osusume wa dore desu ka', 'which do you recommend?', 'question'),
  ],
  alg_4: [
    t('では', 'dewa', 'then', 'expression'),
    t('やさいのてんぷら', 'yasai no tenpura', 'vegetable tempura', 'noun'),
    t('がおすすめです', 'ga osusume desu', 'is recommended', 'expression'),
    t('にくは', 'niku wa', 'meat (topic)', 'noun'),
    t('はいっていません', 'haitte imasen', 'is not inside / included', 'verb'),
  ],
  alg_5: [
    t('いいですね', 'ii desu ne', 'sounds great!', 'expression'),
    t('それを', 'sore o', 'that', 'pronoun'),
    t('ひとつ', 'hitotsu', 'one', 'counter'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],

  // === WIFI & CHARGING ===
  wif_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('このカフェに', 'kono kafe ni', 'at this cafe', 'noun'),
    t('フリーワイファイ', 'furī waifai', 'free Wi-Fi', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ありますか', 'arimasu ka', 'is there?', 'verb'),
  ],
  wif_2: [
    t('はい、ありますよ', 'hai, arimasu yo', 'yes, we do', 'expression'),
    t('レシートに', 'reshīto ni', 'on the receipt', 'noun'),
    t('パスワードが', 'pasuwādo ga', 'password (subject)', 'noun'),
    t('かいてあります', 'kaite arimasu', 'is written', 'verb'),
  ],
  wif_3: [
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you', 'expression'),
    t('スマホを', 'sumaho o', 'smartphone (object)', 'noun'),
    t('じゅうでん', 'jūden', 'charging', 'noun'),
    t('してもいいですか', 'shite mo ii desu ka', 'may I do?', 'question'),
  ],
  wif_4: [
    t('はい', 'hai', 'yes', 'expression'),
    t('まどがわのせき', 'madogawa no seki', 'window seats', 'noun'),
    t('に', 'ni', 'at (location)', 'particle'),
    t('コンセント', 'konsento', 'power outlet', 'noun'),
    t('がありますよ', 'ga arimasu yo', 'there are', 'verb'),
  ],
  wif_5: [
    t('たすかりました', 'tasukarimashita', 'that was a big help', 'verb'),
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you very much', 'expression'),
  ],

  // === CLINIC ===
  cli_1: [
    t('こんにちは', 'konnichiwa', 'hello', 'expression'),
    t('きょうは', 'kyō wa', 'today', 'noun'),
    t('どうされましたか', 'dō saremashita ka', 'what seems to be the matter?', 'question'),
  ],
  cli_2: [
    t('きのうから', 'kinō kara', 'since yesterday', 'noun'),
    t('のどがいたくて', 'nodo ga itakute', 'my throat hurts and', 'adjective'),
    t('すこし', 'sukoshi', 'a little', 'adverb'),
    t('ねつがあります', 'netsu ga arimasu', 'I have a fever', 'verb'),
  ],
  cli_3: [
    t('せき', 'seki', 'cough', 'noun'),
    t('も', 'mo', 'also', 'particle'),
    t('でますか', 'demasu ka', 'does it come out / do you have?', 'verb'),
  ],
  cli_4: [
    t('いいえ', 'iie', 'no', 'expression'),
    t('せきはありません', 'seki wa arimasen', 'I do not have a cough', 'verb'),
    t('のど', 'nodo', 'throat', 'noun'),
    t('だけ', 'dake', 'only / just', 'particle'),
    t('です', 'desu', 'is', 'politeness'),
  ],
  cli_5: [
    t('わかりました', 'wakarimashita', 'understood', 'verb'),
    t('まちあいしつ', 'machiaishitsu', 'waiting room', 'noun'),
    t('で', 'de', 'in / at', 'particle'),
    t('おまちください', 'omachi kudasai', 'please wait (polite)', 'verb'),
  ],

  // === POST OFFICE ===
  pos_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('このポストカードを', 'kono posutokādo o', 'this postcard (object)', 'noun'),
    t('アメリカに', 'amerika ni', 'to America', 'noun'),
    t('おくりたいです', 'okuritai desu', 'I want to send', 'verb'),
  ],
  pos_2: [
    t('はい', 'hai', 'yes', 'expression'),
    t('こうくうびん', 'kōkūbin', 'airmail', 'noun'),
    t('ですね', 'desu ne', 'right?', 'politeness'),
    t('きって', 'kitte', 'postage stamp', 'noun'),
    t('は', 'wa', 'topic marker', 'particle'),
    t('ひゃくえんです', 'hyaku-en desu', 'is 100 yen', 'counter'),
  ],
  pos_3: [
    t('なんにち', 'nannichi', 'how many days', 'pronoun'),
    t('くらいで', 'kurai de', 'in approximately', 'particle'),
    t('とどきますか', 'todokimasu ka', 'will it arrive?', 'verb'),
  ],
  pos_4: [
    t('だいたい', 'daitai', 'roughly / about', 'adverb'),
    t('いっしゅうかん', 'isshūkan', 'one week', 'counter'),
    t('くらいです', 'kurai desu', 'about that long', 'politeness'),
  ],
  pos_5: [
    t('わかりました', 'wakarimashita', 'got it', 'verb'),
    t('よろしくおねがいします', 'yoroshiku onegai shimasu', 'thank you / please take care of it', 'expression'),
  ],

  // === GIFT WRAPPING ===
  gif_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('これを', 'kore o', 'this (object)', 'pronoun'),
    t('プレゼントように', 'purezento-yō ni', 'for a present', 'noun'),
    t('ラッピングできますか', 'rappingu dekimasu ka', 'can you gift-wrap?', 'verb'),
  ],
  gif_2: [
    t('はい、むりょうで', 'hai, muryō de', 'yes, for free', 'noun'),
    t('できますよ', 'dekimasu yo', 'we can do it', 'verb'),
    t('リボンは', 'ribon wa', 'ribbon (topic)', 'noun'),
    t('なにいろがいいですか', 'naniiro ga ii desu ka', 'what color would you like?', 'question'),
  ],
  gif_3: [
    t('あかで', 'aka de', 'in red', 'noun'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
    t('それから', 'sorekara', 'and then / also', 'expression'),
    t('めんぜいは', 'menzei wa', 'tax-free (topic)', 'noun'),
    t('できますか', 'dekimasu ka', 'is it available?', 'verb'),
  ],
  gif_4: [
    t('はい', 'hai', 'yes', 'expression'),
    t('パスポートを', 'pasupōto o', 'passport (object)', 'noun'),
    t('おみせください', 'omise kudasai', 'please show me', 'verb'),
  ],
  gif_5: [
    t('はい、どうぞ', 'hai, dōzo', 'here you go', 'expression'),
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you very much', 'expression'),
  ],

  // === PHOTO ===
  pho_1: [
    t('すみません', 'sumimasen', 'excuse me', 'expression'),
    t('しゃしんを', 'shashin o', 'photo (object)', 'noun'),
    t('とって', 'totte', 'take (te-form)', 'verb'),
    t('いただけますか', 'itadakemasu ka', 'could you please (for me)?', 'verb'),
  ],
  pho_2: [
    t('はい、いいですよ', 'hai, ii desu yo', 'yes, sure', 'expression'),
    t('このボタンを', 'kono botan o', 'this button (object)', 'noun'),
    t('おせば', 'oseba', 'if I press', 'verb'),
    t('いいですか', 'ii desu ka', 'is it good/right?', 'question'),
  ],
  pho_3: [
    t('はい', 'hai', 'yes', 'expression'),
    t('そうです', 'sō desu', 'that is right', 'expression'),
    t('おねがいします', 'onegai shimasu', 'please', 'expression'),
  ],
  pho_4: [
    t('いきますよ', 'ikimasu yo', 'here we go', 'expression'),
    t('はい', 'hai', 'ready / say', 'expression'),
    t('チーズ', 'chīzu', 'cheese!', 'expression'),
  ],
  pho_5: [
    t('ありがとうございます', 'arigatō gozaimasu', 'thank you', 'expression'),
    t('わたしも', 'watashi mo', 'I also', 'pronoun'),
    t('とりましょうか', 'torimashō ka', 'shall I take (one)?', 'verb'),
  ],
};

function buildFallbackBreakdown(
  japanese: string,
  romaji: string,
  meaning: string
): WordToken[] {
  if (japanese.includes(' / ')) {
    const jParts = japanese.split(' / ').map((s) => s.trim());
    const rParts = romaji.split(' / ').map((s) => s.trim());
    const mParts = meaning.split(' / ').map((s) => s.trim());
    return jParts.map((kana, i) => ({
      kana,
      romaji: rParts[i] ?? romaji,
      meaning: mParts[i] ?? meaning,
      role: 'expression',
    }));
  }

  return [
    {
      kana: japanese,
      romaji,
      meaning,
      role: 'expression',
    },
  ];
}

export function getPhraseBreakdown(phrase: CommonPhrase): WordToken[] {
  if (phrase.breakdown && phrase.breakdown.length > 0) {
    return phrase.breakdown;
  }
  const curated = PHRASE_BREAKDOWNS[phrase.id];
  if (curated && curated.length > 0) {
    return curated;
  }
  return buildFallbackBreakdown(phrase.japanese, phrase.romaji, phrase.meaning);
}

export function getTurnBreakdown(turn: ConversationTurn): WordToken[] {
  if (turn.breakdown && turn.breakdown.length > 0) {
    return turn.breakdown;
  }
  const curated = TURN_BREAKDOWNS[turn.id];
  if (curated && curated.length > 0) {
    return curated;
  }
  return buildFallbackBreakdown(turn.japanese, turn.romaji, turn.english);
}
