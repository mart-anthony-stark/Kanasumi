import type { KanaCategory, KanaCharacter, ScriptType } from '@/types/kana';
import { HIRAGANA_LIST } from './hiragana';
import { KATAKANA_LIST } from './katakana';

export const ALL_KANA: KanaCharacter[] = [...HIRAGANA_LIST, ...KATAKANA_LIST];

export const KANA_BY_ID: Record<string, KanaCharacter> = Object.fromEntries(
  ALL_KANA.map((k) => [k.id, k])
);

export const VOWEL_COLUMNS = ['a', 'i', 'u', 'e', 'o'] as const;

export const GOJUON_ROWS = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa', 'n'] as const;
export const DAKUTEN_ROWS = ['ga', 'za', 'da', 'ba', 'pa'] as const;
export const YOON_ROWS = ['kya', 'sha', 'cha', 'nya', 'rya'] as const;

export function getKanaByScriptAndCategory(
  script: ScriptType,
  category: KanaCategory | 'all'
): KanaCharacter[] {
  return ALL_KANA.filter((k) => {
    if (k.script !== script) return false;
    if (category === 'all') return true;
    if (category === 'dakuten') {
      return k.category === 'dakuten' || k.category === 'handakuten';
    }
    return k.category === category;
  });
}

export function getQuickStartStarterIds(): string[] {
  return ['hira_a', 'hira_i', 'hira_u', 'hira_e', 'hira_o'];
}
