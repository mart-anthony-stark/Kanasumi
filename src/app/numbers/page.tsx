import React, { Suspense } from 'react';
import { NumbersStudio } from '@/components/numbers/NumbersStudio';

export default function NumbersPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
      }
    >
      <NumbersStudio />
    </Suspense>
  );
}
