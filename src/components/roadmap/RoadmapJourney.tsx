'use client';

import React, { useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Compass,
  HardDrive,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  getMasterRankTitle,
  ROADMAP_CHAPTERS,
  ROADMAP_STAGES,
  type RoadmapStage,
} from '@/data/roadmap';
import { SAMPLE_CONVERSATIONS } from '@/data/conversations';
import { useProgress } from '@/context/ProgressContext';
import { updateQueryParams } from '@/lib/navigation';
import { GuidedStageModal } from './GuidedStageModal';
import {
  LandmarkIllustration,
  RoadConnector,
  SummitIllustration,
  TrailheadIllustration,
} from './RoadScenery';

export function RoadmapJourney() {
  const searchParams = useSearchParams();
  const { roadmapProgress, progressMap, getMastery, stats, hydrated } = useProgress();
  const stageParam = searchParams.get('stage');
  const activeStage = useMemo(
    () => ROADMAP_STAGES.find((s) => s.id === stageParam) ?? null,
    [stageParam]
  );
  const openedViaPushRef = useRef(false);

  const openStage = (stage: RoadmapStage) => {
    if (updateQueryParams({ stage: stage.id }, 'push')) {
      openedViaPushRef.current = true;
    }
  };

  const closeStage = () => {
    if (openedViaPushRef.current) {
      openedViaPushRef.current = false;
      window.history.back();
    } else {
      updateQueryParams({ stage: null }, 'replace');
    }
  };

  const completedSet = useMemo(
    () => new Set(roadmapProgress.completedStageIds),
    [roadmapProgress.completedStageIds]
  );

  const nextRecommendedStage = useMemo(() => {
    return (
      ROADMAP_STAGES.find((s) => !completedSet.has(s.id)) ??
      ROADMAP_STAGES[ROADMAP_STAGES.length - 1]
    );
  }, [completedSet]);

  const completedCount = completedSet.size;
  const totalStages = ROADMAP_STAGES.length;
  const overallPct = Math.round((completedCount / totalStages) * 100);
  const rankInfo = getMasterRankTitle(completedCount, totalStages);
  const allComplete = completedCount === totalStages;

  const handleGoNextStage = () => {
    if (!activeStage) return;
    const idx = ROADMAP_STAGES.findIndex((s) => s.id === activeStage.id);
    if (idx >= 0 && idx + 1 < ROADMAP_STAGES.length) {
      updateQueryParams({ stage: ROADMAP_STAGES[idx + 1].id }, 'replace');
    } else {
      closeStage();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Progress Overview Card */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vermilion/10 text-vermilion text-xs font-bold">
              <Compass className="w-3.5 h-3.5" />
              Guided Zero-to-Master Roadmap
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Your Road to Kana Mastery
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Follow the winding path from your very first 5 vowels (あいうえお) to reading
              Katakana signs, conquering look-alikes, and passing the Grand Master Trial.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openStage(nextRecommendedStage)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-vermilion text-white font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
            >
              <Play className="w-4 h-4" />
              {completedCount === 0
                ? 'Start Stage 1: The 5 Vowels'
                : allComplete
                ? 'Replay Grand Master Trial'
                : `Continue: Stage ${nextRecommendedStage.order}`}
            </button>
            <div className="inline-flex items-center justify-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
              <HardDrive className="w-3.5 h-3.5 text-moss" />
              <span>Progress saved on this device · No account needed</span>
            </div>
          </div>
        </div>

        {/* Progress Strip */}
        <div className="pt-5 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-vermilion/10 text-vermilion flex items-center justify-center font-kana font-bold text-lg shrink-0">
              {rankInfo.jp}
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
                Current Rank
              </div>
              <div className="font-bold text-sm sm:text-base flex items-center gap-1.5">
                {rankInfo.rank}
                {allComplete && <Award className="w-4 h-4 text-amber-wash" />}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--text-secondary)]">Road Progress</span>
              <span>
                {hydrated ? `${completedCount} / ${totalStages} stages (${overallPct}%)` : '—'}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${hydrated ? overallPct : 0}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full bg-vermilion rounded-full"
              />
            </div>
          </div>

          <div className="flex sm:justify-end gap-5 text-xs">
            <div>
              <span className="text-[var(--text-secondary)] block">Kana Seen</span>
              <span className="text-lg font-bold">
                {hydrated ? stats.learnedCount : '—'}{' '}
                <span className="text-xs font-normal text-[var(--text-secondary)]">
                  / {stats.totalCount}
                </span>
              </span>
            </div>
            <div>
              <span className="text-[var(--text-secondary)] block">Mastered</span>
              <span className="text-lg font-bold text-indigo-ink dark:text-blue-300">
                {hydrated ? stats.masteredCount : '—'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Trailhead Illustration */}
      <TrailheadIllustration />

      {/* Winding Road Milestones */}
      <div className="max-w-4xl mx-auto space-y-1">
        {ROADMAP_STAGES.map((stage, index) => {
          const prevStage = index > 0 ? ROADMAP_STAGES[index - 1] : null;
          const isNewChapter = !prevStage || prevStage.chapter !== stage.chapter;
          const chapterMeta = ROADMAP_CHAPTERS[stage.chapter];

          const isCompleted = completedSet.has(stage.id);
          const isNext = !allComplete && nextRecommendedStage.id === stage.id;
          const bestScore = roadmapProgress.stageBestScores[stage.id];

          // Compute live FSRS progress for this stage's kana, or stats for conversation/number stages
          const isConversationStage = Boolean(stage.conversationIds && stage.conversationIds.length > 0);
          const isNumberStage = Boolean(stage.numberStage);
          const stageConversations = isConversationStage
            ? SAMPLE_CONVERSATIONS.filter((c) => stage.conversationIds!.includes(c.id))
            : [];
          const totalDialogueLines = stageConversations.reduce((acc, c) => acc + c.turns.length, 0);

          let seenInStage = 0;
          let masteredInStage = 0;
          for (const kid of stage.kanaIds) {
            if (progressMap[kid] && progressMap[kid].reps > 0) seenInStage++;
            if (getMastery(kid) === 'mastered') masteredInStage++;
          }
          const stageProgressPct =
            isConversationStage || isNumberStage
              ? isCompleted
                ? 100
                : 0
              : stage.kanaIds.length > 0
                ? Math.round((seenInStage / stage.kanaIds.length) * 100)
                : 0;

          const isLeft = index % 2 === 0;
          const connectorDirection = isLeft ? 'left-to-right' : 'right-to-left';

          return (
            <React.Fragment key={stage.id}>
              {isNewChapter && (
                <div className="pt-6 pb-3 text-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold ${chapterMeta.badgeBg}`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {chapterMeta.title}
                  </span>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    {chapterMeta.subtitle}
                  </p>
                </div>
              )}

              {/* Stage Node positioned on alternating side of the winding road */}
              <div
                className={`flex w-full ${
                  isLeft ? 'md:justify-start' : 'md:justify-end'
                } justify-center`}
              >
                <button
                  type="button"
                  onClick={() => openStage(stage)}
                  className={`group relative w-full md:w-[62%] text-left rounded-3xl border p-5 transition-all hover:-translate-y-0.5 shadow-xs ${
                    isNext
                      ? 'border-vermilion bg-[var(--bg-card)] ring-2 ring-vermilion/20 shadow-md'
                      : isCompleted
                      ? 'border-moss/45 bg-[var(--bg-card)] hover:border-moss'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-vermilion/50'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Landmark + Kana Stamp */}
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${
                          isCompleted
                            ? 'bg-moss/10 border-moss/30'
                            : isNext
                            ? 'bg-vermilion/10 border-vermilion/30'
                            : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
                        }`}
                      >
                        <LandmarkIllustration landmark={stage.landmark} />
                      </div>
                      <span className="font-kana text-xs font-bold text-[var(--text-secondary)]">
                        {stage.badgeKana}
                      </span>
                    </div>

                    {/* Stage Details */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                          Stage {stage.order}
                        </span>

                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-moss/15 text-moss text-[11px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            Completed{bestScore !== undefined ? ` · ${bestScore}%` : ''}
                          </span>
                        ) : isNext ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-vermilion text-white text-[11px] font-bold">
                            <Play className="w-3 h-3" />
                            Up Next
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-[var(--text-secondary)] group-hover:text-vermilion transition-colors">
                            Start Lesson →
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-bold text-base sm:text-lg group-hover:text-vermilion transition-colors">
                          {stage.title}
                        </h3>
                        <p className="text-xs font-medium text-vermilion/90">{stage.subtitle}</p>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {stage.description}
                      </p>

                      {/* Mini Mastery Bar */}
                      <div className="pt-1 flex items-center gap-3">
                        <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isCompleted ? 'bg-moss' : 'bg-vermilion'
                            }`}
                            style={{ width: `${stageProgressPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[var(--text-secondary)] shrink-0">
                          {isConversationStage ? (
                            `${stageConversations.length} dialogues · ${totalDialogueLines} lines`
                          ) : isNumberStage ? (
                            stage.numberStage === 'basic'
                              ? '0–99 · 2 combination rules'
                              : '100–10,000+ · sound rules'
                          ) : (
                            <>
                              {hydrated ? `${seenInStage}/${stage.kanaIds.length} seen` : '—'}
                              {hydrated && masteredInStage > 0 ? ` · ${masteredInStage} mastered` : ''}
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              {/* Winding Road Connector to Next Stage */}
              {index < ROADMAP_STAGES.length - 1 && (
                <RoadConnector
                  direction={connectorDirection}
                  completed={isCompleted}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Summit Illustration */}
      <div className="pt-2">
        <SummitIllustration unlocked={allComplete} />
      </div>

      {/* Guided Lesson Modal */}
      <GuidedStageModal
        stage={activeStage}
        hasNextStage={
          activeStage !== null &&
          ROADMAP_STAGES.findIndex((s) => s.id === activeStage.id) < ROADMAP_STAGES.length - 1
        }
        onClose={closeStage}
        onGoNextStage={handleGoNextStage}
      />
    </div>
  );
}
