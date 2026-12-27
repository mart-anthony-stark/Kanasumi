import React, { Suspense } from 'react';
import { SignDecoder } from '@/components/decoder/SignDecoder';

export default function DecoderPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
      }
    >
      <SignDecoder />
    </Suspense>
  );
}
