export type ScriptType = 'hiragana' | 'katakana';
export type KanaCategory = 'gojuon' | 'dakuten' | 'handakuten' | 'yoon';

export type MasteryLevel = 'unlearned' | 'learning' | 'mastered';

export interface SampleWord {
  word: string;
  romaji: string;
  meaning: string;
}

export interface KanaMnemonic {
  keyword: string;
  story: string;
  /** Vector paths in 0..100 viewBox representing the visual mnemonic object */
  illustrationPaths: string[];
  /** Accent color for the mnemonic illustration */
  accentColor?: string;
}

export interface KanaCharacter {
  id: string;
  kana: string;
  romaji: string[];
  script: ScriptType;
  category: KanaCategory;
  row: string;
  column: string;
  counterpartId: string;
  confusableIds: string[];
  /** Normalized SVG stroke paths in a 0..100 coordinate space */
  strokePaths: string[];
  mnemonic: KanaMnemonic;
  sampleWords: SampleWord[];
}

export interface UserCardProgress {
  kanaId: string;
  stability: number;
  difficulty: number;
  dueDate: string;
  reps: number;
  lapses: number;
  state: number; // FSRS State: 0=New, 1=Learning, 2=Review, 3=Relearning
  lastReview?: string;
  avgResponseMs: number;
  strokeAccuracy: number;
}

export interface UserPreferences {
  dailyReviewCap: number;
  reviewsToday: number;
  lastReviewDate: string;
  streakDays: number;
  soundEnabled: boolean;
  ttsRate: number;
  strictRomaji: boolean;
  theme: 'light' | 'dark' | 'system';
  highScoreArcade: number;
  highScoreTypingKpm?: number;
}

export interface StrokePoint {
  x: number;
  y: number;
  t?: number;
  pressure?: number;
}

export interface StrokeValidationResult {
  score: number; // 0..100
  passed: boolean;
  strokeCountMatch: boolean;
  expectedStrokes: number;
  actualStrokes: number;
  feedback: string;
  perStrokeScores: number[];
}

export interface ConfusableGroup {
  id: string;
  title: string;
  script: ScriptType;
  description: string;
  kanaIds: string[];
  tip: string;
}

export interface DecoderSyllable {
  kana: string;
  romaji: string;
}

export interface DecoderItem {
  id: string;
  japanese: string;
  romaji: string;
  englishRoot: string;
  meaning: string;
  syllables: DecoderSyllable[];
  x: number; // percentage position in scene
  y: number;
}

export interface DecoderScene {
  id: string;
  title: string;
  subtitle: string;
  themeColor: string;
  badge: string;
  items: DecoderItem[];
}

export type PhraseCategory =
  | 'Greetings'
  | 'Pronouns'
  | 'Family & People'
  | 'Everyday'
  | 'Food & Cafe'
  | 'Travel'
  | 'Tech & Culture';

export type PhraseKind = 'word' | 'phrase' | 'sentence';

export interface WordToken {
  kana: string;
  romaji: string;
  meaning: string;
  role?: string;
}

export interface CommonPhrase {
  id: string;
  japanese: string;
  romaji: string;
  meaning: string;
  script: ScriptType;
  category: PhraseCategory;
  kind?: PhraseKind;
  pitch?: string;
  note?: string;
  breakdown?: WordToken[];
}

export type ConversationCategory =
  | 'Greetings'
  | 'Everyday'
  | 'Food & Cafe'
  | 'Travel'
  | 'Shopping';

export interface ConversationTurn {
  id: string;
  speaker: string;
  side: 'left' | 'right';
  japanese: string;
  romaji: string;
  english: string;
  note?: string;
  breakdown?: WordToken[];
}

export interface SampleConversation {
  id: string;
  title: string;
  japaneseTitle: string;
  category: ConversationCategory;
  level: 'Beginner' | 'Elementary';
  scriptFocus: 'Hiragana' | 'Hiragana + Katakana';
  summary: string;
  setting: string;
  turns: ConversationTurn[];
}

export interface RoadmapProgress {
  completedStageIds: string[];
  stageBestScores: Record<string, number>;
  lastVisitedStageId?: string;
  updatedAt: string;
}
