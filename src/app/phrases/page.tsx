import React, { Suspense } from 'react';
import { PhrasesStudio } from '@/components/phrases/PhrasesStudio';

export default function PhrasesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
      }
    >
      <PhrasesStudio />
    </Suspense>
  );
}
