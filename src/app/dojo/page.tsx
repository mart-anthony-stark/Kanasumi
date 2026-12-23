import React, { Suspense } from 'react';
import { DojoWorkspace } from '@/components/dojo/DojoWorkspace';

export default function DojoPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
      }
    >
      <DojoWorkspace />
    </Suspense>
  );
}
