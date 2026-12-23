import type { KanaCategory, KanaCharacter, SampleWord, ScriptType } from '@/types/kana';
import { getMnemonicForKana } from './mnemonics';
import { getStrokePathsForKana } from './strokes';

export interface KanaSeed {
  id: string;
  kana: string;
  romaji: string[];
  script: ScriptType;
  category: KanaCategory;
  row: string;
  column: string;
  counterpartId: string;
  baseId?: string;
  confusableIds?: string[];
  sampleWords: SampleWord[];
}

export function buildKanaList(seeds: KanaSeed[]): KanaCharacter[] {
  return seeds.map((s) => {
    const baseId = s.baseId ?? s.id;
    return {
      id: s.id,
      kana: s.kana,
      romaji: s.romaji,
      script: s.script,
      category: s.category,
      row: s.row,
      column: s.column,
      counterpartId: s.counterpartId,
      confusableIds: s.confusableIds ?? [],
      strokePaths: getStrokePathsForKana(baseId, s.category),
      mnemonic: getMnemonicForKana(s.id, baseId, s.kana, s.romaji[0], s.category),
      sampleWords: s.sampleWords,
    };
  });
}
