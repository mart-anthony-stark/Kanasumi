'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Grade } from 'ts-fsrs';
import { ALL_KANA } from '@/data';
import { audioEngine } from '@/lib/audio';
import { getMasteryLevel, isCardDue, scheduleReview } from '@/lib/fsrs';
import {
  clearAllProgress,
  clearRoadmapProgress,
  DEFAULT_PREFERENCES,
  DEFAULT_ROADMAP_PROGRESS,
  exportAllData,
  importAllData,
  loadAllProgress,
  loadPreferences,
  loadRoadmapProgress,
  saveCardProgress,
  savePreferences,
  saveRoadmapProgress,
  type KanaSumiBackup,
} from '@/lib/storage';
import type { MasteryLevel, RoadmapProgress, UserCardProgress, UserPreferences } from '@/types/kana';

interface ProgressContextValue {
  progressMap: Record<string, UserCardProgress>;
  prefs: UserPreferences;
  roadmapProgress: RoadmapProgress;
  hydrated: boolean;
  stats: {
    learnedCount: number;
    masteredCount: number;
    dueCount: number;
    totalCount: number;
  };
  getMastery: (kanaId: string) => MasteryLevel;
  recordReview: (
    kanaId: string,
    rating: Grade,
    responseMs: number,
    strokeAccuracy?: number
  ) => Promise<void>;
  completeRoadmapStage: (stageId: string, score: number) => void;
  updatePrefs: (patch: Partial<UserPreferences>) => void;
  resetAllProgress: () => Promise<void>;
  exportBackup: () => Promise<KanaSumiBackup>;
  importBackup: (raw: unknown) => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progressMap, setProgressMap] = useState<Record<string, UserCardProgress>>({});
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [roadmapProgress, setRoadmapProgress] = useState<RoadmapProgress>(DEFAULT_ROADMAP_PROGRESS);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const loadedPrefs = loadPreferences();
    setPrefs(loadedPrefs);
    setRoadmapProgress(loadRoadmapProgress());
    setPrefsLoaded(true);
    audioEngine.setEnabled(loadedPrefs.soundEnabled);
    audioEngine.setTtsRate(loadedPrefs.ttsRate);

    loadAllProgress().then((map) => {
      if (active) {
        setProgressMap(map);
        setHydrated(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Sync theme class to <html> once saved preferences are loaded
  useEffect(() => {
    if (!prefsLoaded || typeof document === 'undefined') return;
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const prefersDark =
        prefs.theme === 'dark' || (prefs.theme === 'system' && media.matches);
      root.classList.toggle('dark', prefersDark);
    };

    applyTheme();

    if (prefs.theme === 'system') {
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
  }, [prefs.theme, prefsLoaded]);

  const updatePrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      if (patch.soundEnabled !== undefined) {
        audioEngine.setEnabled(patch.soundEnabled);
      }
      if (patch.ttsRate !== undefined) {
        audioEngine.setTtsRate(patch.ttsRate);
      }
      return next;
    });
  }, []);

  const recordReview = useCallback(
    async (
      kanaId: string,
      rating: Grade,
      responseMs: number,
      strokeAccuracy?: number
    ) => {
      const nextCard = scheduleReview(
        progressMap[kanaId],
        kanaId,
        rating,
        responseMs,
        strokeAccuracy
      );
      setProgressMap((prev) => ({ ...prev, [kanaId]: nextCard }));
      await saveCardProgress(nextCard);

      setPrefs((prev) => {
        const today = new Date().toISOString().slice(0, 10);
        const next: UserPreferences = {
          ...prev,
          reviewsToday: prev.lastReviewDate === today ? prev.reviewsToday + 1 : 1,
          lastReviewDate: today,
        };
        savePreferences(next);
        return next;
      });
    },
    [progressMap]
  );

  const completeRoadmapStage = useCallback((stageId: string, score: number) => {
    setRoadmapProgress((prev) => {
      const completed = prev.completedStageIds.includes(stageId)
        ? prev.completedStageIds
        : [...prev.completedStageIds, stageId];
      const prevBest = prev.stageBestScores[stageId] ?? 0;
      const next: RoadmapProgress = {
        completedStageIds: completed,
        stageBestScores: {
          ...prev.stageBestScores,
          [stageId]: Math.max(prevBest, score),
        },
        lastVisitedStageId: stageId,
        updatedAt: new Date().toISOString(),
      };
      saveRoadmapProgress(next);
      return next;
    });
  }, []);

  const resetAllProgress = useCallback(async () => {
    await clearAllProgress();
    clearRoadmapProgress();
    setProgressMap({});
    setRoadmapProgress(DEFAULT_ROADMAP_PROGRESS);
    updatePrefs({ reviewsToday: 0, highScoreArcade: 0 });
  }, [updatePrefs]);

  const exportBackup = useCallback(async () => {
    return exportAllData();
  }, []);

  const importBackup = useCallback(async (raw: unknown) => {
    const restored = await importAllData(raw);
    setProgressMap(restored.progress);
    setPrefs(restored.prefs);
    setRoadmapProgress(restored.roadmap);
    audioEngine.setEnabled(restored.prefs.soundEnabled);
    audioEngine.setTtsRate(restored.prefs.ttsRate);
  }, []);

  const getMastery = useCallback(
    (kanaId: string) => getMasteryLevel(progressMap[kanaId]),
    [progressMap]
  );

  const stats = useMemo(() => {
    let learnedCount = 0;
    let masteredCount = 0;
    let dueCount = 0;
    const now = new Date();
    for (const k of ALL_KANA) {
      const p = progressMap[k.id];
      const level = getMasteryLevel(p);
      if (level !== 'unlearned') learnedCount++;
      if (level === 'mastered') masteredCount++;
      if (p && p.reps > 0 && isCardDue(p, now)) dueCount++;
    }
    return {
      learnedCount,
      masteredCount,
      dueCount,
      totalCount: ALL_KANA.length,
    };
  }, [progressMap]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progressMap,
      prefs,
      roadmapProgress,
      hydrated,
      stats,
      getMastery,
      recordReview,
      completeRoadmapStage,
      updatePrefs,
      resetAllProgress,
      exportBackup,
      importBackup,
    }),
    [
      progressMap,
      prefs,
      roadmapProgress,
      hydrated,
      stats,
      getMastery,
      recordReview,
      completeRoadmapStage,
      updatePrefs,
      resetAllProgress,
      exportBackup,
      importBackup,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
