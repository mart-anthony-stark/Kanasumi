import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
} from 'ts-fsrs';
import type { MasteryLevel, UserCardProgress } from '@/types/kana';

const scheduler = fsrs(
  generatorParameters({
    enable_fuzz: true,
    maximum_interval: 365,
  })
);

export { Rating };

export function createInitialProgress(kanaId: string): UserCardProgress {
  const empty = createEmptyCard(new Date());
  return {
    kanaId,
    stability: empty.stability,
    difficulty: empty.difficulty,
    dueDate: empty.due.toISOString(),
    reps: empty.reps,
    lapses: empty.lapses,
    state: empty.state,
    avgResponseMs: 0,
    strokeAccuracy: 0,
  };
}

function toFsrsCard(progress: UserCardProgress): Card {
  const base = createEmptyCard(new Date(progress.dueDate));
  return {
    ...base,
    due: new Date(progress.dueDate),
    stability: progress.stability,
    difficulty: progress.difficulty,
    reps: progress.reps,
    lapses: progress.lapses,
    state: progress.state as State,
    last_review: progress.lastReview ? new Date(progress.lastReview) : undefined,
  };
}

export function scheduleReview(
  existing: UserCardProgress | undefined,
  kanaId: string,
  rating: Grade,
  responseMs: number,
  strokeAccuracy?: number
): UserCardProgress {
  const current = existing ?? createInitialProgress(kanaId);
  const now = new Date();
  const card = toFsrsCard(current);
  const result = scheduler.repeat(card, now);
  const next = result[rating].card;

  const prevReps = current.reps;
  const avgResponseMs =
    prevReps === 0 || current.avgResponseMs === 0
      ? responseMs
      : Math.round((current.avgResponseMs * prevReps + responseMs) / (prevReps + 1));

  return {
    kanaId,
    stability: next.stability,
    difficulty: next.difficulty,
    dueDate: next.due.toISOString(),
    reps: next.reps,
    lapses: next.lapses,
    state: next.state,
    lastReview: now.toISOString(),
    avgResponseMs,
    strokeAccuracy:
      strokeAccuracy !== undefined
        ? Math.max(current.strokeAccuracy, strokeAccuracy)
        : current.strokeAccuracy,
  };
}

export function getMasteryLevel(progress?: UserCardProgress): MasteryLevel {
  if (!progress || progress.reps === 0) return 'unlearned';
  if (progress.stability >= 5 && progress.state === State.Review) {
    return 'mastered';
  }
  return 'learning';
}

export function isCardDue(progress?: UserCardProgress, now = new Date()): boolean {
  if (!progress) return false;
  return new Date(progress.dueDate).getTime() <= now.getTime();
}

/**
 * Builds an optimal 10-card micro-session queue:
 * 1. Due review cards first (sorted by oldest due date)
 * 2. Learning cards next
 * 3. Unlearned cards (gojuon prioritized) up to sessionSize
 */
export function buildMicroSessionQueue(
  allIds: string[],
  progressMap: Record<string, UserCardProgress>,
  sessionSize = 10
): string[] {
  const now = new Date();
  const recentCutoffMs = now.getTime() - 2 * 60 * 1000;
  const due: string[] = [];
  const learning: string[] = [];
  const recentLearning: string[] = [];
  const unseen: string[] = [];

  for (const id of allIds) {
    const p = progressMap[id];
    if (!p || p.reps === 0) {
      unseen.push(id);
    } else if (isCardDue(p, now)) {
      due.push(id);
    } else {
      const lastMs = p.lastReview ? new Date(p.lastReview).getTime() : 0;
      if (lastMs > recentCutoffMs) {
        recentLearning.push(id);
      } else {
        learning.push(id);
      }
    }
  }

  due.sort(
    (a, b) =>
      new Date(progressMap[a].dueDate).getTime() -
      new Date(progressMap[b].dueDate).getTime()
  );

  learning.sort((a, b) => {
    const aMs = progressMap[a].lastReview
      ? new Date(progressMap[a].lastReview!).getTime()
      : 0;
    const bMs = progressMap[b].lastReview
      ? new Date(progressMap[b].lastReview!).getTime()
      : 0;
    return aMs - bMs;
  });

  const queue: string[] = [...due.slice(0, sessionSize)];
  if (queue.length < sessionSize) {
    // Mix up to 5 new items per sprint for chunked learning
    const needed = sessionSize - queue.length;
    queue.push(...unseen.slice(0, Math.min(5, needed)));
  }
  if (queue.length < sessionSize) {
    const needed = sessionSize - queue.length;
    queue.push(...learning.slice(0, needed));
  }
  if (queue.length < sessionSize) {
    const needed = sessionSize - queue.length;
    const remainingUnseen = unseen.filter((id) => !queue.includes(id));
    queue.push(...remainingUnseen.slice(0, needed));
  }
  if (queue.length < sessionSize) {
    const needed = sessionSize - queue.length;
    queue.push(...recentLearning.slice(0, needed));
  }

  return queue;
}

/**
 * Ranks attempted kana by weakness (lapses, due status, low stability, slow recall,
 * and low calligraphy accuracy) so learners can drill their trouble characters.
 */
export function getTroubleKanaIds(
  progressMap: Record<string, UserCardProgress>,
  limit = 10,
  allowedIds?: Set<string>
): string[] {
  const now = new Date();
  const scored: { id: string; weakness: number }[] = [];

  for (const [id, p] of Object.entries(progressMap)) {
    if (allowedIds && !allowedIds.has(id)) continue;
    if (p.reps === 0 && p.lapses === 0) continue;

    let weakness = 0;
    weakness += p.lapses * 30;
    if (isCardDue(p, now)) weakness += 20;
    if (p.stability < 5) weakness += (5 - p.stability) * 4;
    if (p.avgResponseMs > 2500) {
      weakness += Math.min(25, (p.avgResponseMs - 2500) / 180);
    }
    if (p.strokeAccuracy > 0 && p.strokeAccuracy < 75) {
      weakness += (75 - p.strokeAccuracy) * 0.6;
    }

    if (weakness > 0) {
      scored.push({ id, weakness });
    }
  }

  scored.sort((a, b) => b.weakness - a.weakness);
  return scored.slice(0, limit).map((item) => item.id);
}
