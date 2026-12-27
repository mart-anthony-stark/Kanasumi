import React, { Suspense } from 'react';
import { RoadmapJourney } from '@/components/roadmap/RoadmapJourney';

export default function RoadmapPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
      }
    >
      <RoadmapJourney />
    </Suspense>
  );
}
