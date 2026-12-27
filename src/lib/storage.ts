import type { RoadmapProgress, UserCardProgress, UserPreferences } from '@/types/kana';

const DB_NAME = 'kanasumi_db';
const DB_VERSION = 1;
const PROGRESS_STORE = 'card_progress';
const PREFS_KEY = 'kanasumi_prefs_v1';
const FALLBACK_PROGRESS_KEY = 'kanasumi_progress_v1';
const ROADMAP_KEY = 'kanasumi_roadmap_v1';

export const DEFAULT_ROADMAP_PROGRESS: RoadmapProgress = {
  completedStageIds: [],
  stageBestScores: {},
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  dailyReviewCap: 60,
  reviewsToday: 0,
  lastReviewDate: new Date().toISOString().slice(0, 10),
  streakDays: 1,
  soundEnabled: true,
  ttsRate: 0.92,
  strictRomaji: false,
  theme: 'system',
  highScoreArcade: 0,
  highScoreTypingKpm: 0,
};

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PROGRESS_STORE)) {
        db.createObjectStore(PROGRESS_STORE, { keyPath: 'kanaId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadAllProgress(): Promise<Record<string, UserCardProgress>> {
  if (typeof window === 'undefined') return {};
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PROGRESS_STORE, 'readonly');
      const store = tx.objectStore(PROGRESS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result as UserCardProgress[];
        const map: Record<string, UserCardProgress> = {};
        for (const item of items) {
          map[item.kanaId] = item;
        }
        resolve(map);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = window.localStorage.getItem(FALLBACK_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, UserCardProgress>) : {};
    } catch {
      return {};
    }
  }
}

export async function saveCardProgress(progress: UserCardProgress): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PROGRESS_STORE, 'readwrite');
      tx.objectStore(PROGRESS_STORE).put(progress);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      const current = await loadAllProgress();
      current[progress.kanaId] = progress;
      window.localStorage.setItem(FALLBACK_PROGRESS_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
}

export async function clearAllProgress(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PROGRESS_STORE, 'readwrite');
      tx.objectStore(PROGRESS_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
  try {
    window.localStorage.removeItem(FALLBACK_PROGRESS_KEY);
  } catch {
    // ignore
  }
}

export function loadPreferences(): UserPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const today = new Date().toISOString().slice(0, 10);
    const sameDay = parsed.lastReviewDate === today;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      reviewsToday: sameDay ? (parsed.reviewsToday ?? 0) : 0,
      lastReviewDate: today,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadRoadmapProgress(): RoadmapProgress {
  if (typeof window === 'undefined') return DEFAULT_ROADMAP_PROGRESS;
  try {
    const raw = window.localStorage.getItem(ROADMAP_KEY);
    if (!raw) return DEFAULT_ROADMAP_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<RoadmapProgress>;
    return {
      completedStageIds: Array.isArray(parsed.completedStageIds) ? parsed.completedStageIds : [],
      stageBestScores:
        parsed.stageBestScores && typeof parsed.stageBestScores === 'object'
          ? parsed.stageBestScores
          : {},
      lastVisitedStageId: parsed.lastVisitedStageId,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return DEFAULT_ROADMAP_PROGRESS;
  }
}

export function saveRoadmapProgress(progress: RoadmapProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ROADMAP_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function clearRoadmapProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ROADMAP_KEY);
  } catch {
    // ignore
  }
}

export interface KanaSumiBackup {
  app: 'kanasumi';
  version: 1;
  exportedAt: string;
  progress: Record<string, UserCardProgress>;
  prefs: UserPreferences;
  roadmap: RoadmapProgress;
}

export async function exportAllData(): Promise<KanaSumiBackup> {
  const progress = await loadAllProgress();
  const prefs = loadPreferences();
  const roadmap = loadRoadmapProgress();
  return {
    app: 'kanasumi',
    version: 1,
    exportedAt: new Date().toISOString(),
    progress,
    prefs,
    roadmap,
  };
}

export async function importAllData(raw: unknown): Promise<{
  progress: Record<string, UserCardProgress>;
  prefs: UserPreferences;
  roadmap: RoadmapProgress;
}> {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid backup file: expected a JSON object.');
  }
  const data = raw as Partial<KanaSumiBackup>;
  if (data.app !== 'kanasumi' || data.version !== 1) {
    throw new Error('Unsupported backup format or version.');
  }

  const incomingProgress: Record<string, UserCardProgress> = {};
  if (data.progress && typeof data.progress === 'object') {
    for (const [key, val] of Object.entries(data.progress)) {
      if (val && typeof val === 'object' && typeof val.kanaId === 'string') {
        incomingProgress[key] = val;
      }
    }
  }

  const mergedPrefs: UserPreferences = {
    ...DEFAULT_PREFERENCES,
    ...(data.prefs && typeof data.prefs === 'object' ? data.prefs : {}),
  };

  const mergedRoadmap: RoadmapProgress = {
    ...DEFAULT_ROADMAP_PROGRESS,
    ...(data.roadmap && typeof data.roadmap === 'object' ? data.roadmap : {}),
    completedStageIds: Array.isArray(data.roadmap?.completedStageIds)
      ? data.roadmap.completedStageIds
      : [],
    stageBestScores:
      data.roadmap?.stageBestScores && typeof data.roadmap.stageBestScores === 'object'
        ? data.roadmap.stageBestScores
        : {},
  };

  await clearAllProgress();
  for (const card of Object.values(incomingProgress)) {
    await saveCardProgress(card);
  }
  savePreferences(mergedPrefs);
  saveRoadmapProgress(mergedRoadmap);

  return {
    progress: incomingProgress,
    prefs: mergedPrefs,
    roadmap: mergedRoadmap,
  };
}
