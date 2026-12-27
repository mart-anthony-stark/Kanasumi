'use client';

import { useEffect, useRef } from 'react';

/**
 * Update URL query parameters using the browser History API without triggering
 * a full Next.js server navigation. Next.js App Router patches pushState and
 * replaceState so `useSearchParams()` stays in sync automatically.
 */
export function updateQueryParams(
  updates: Record<string, string | null | undefined>,
  mode: 'push' | 'replace' = 'push'
): boolean {
  if (typeof window === 'undefined') return false;

  const url = new URL(window.location.href);
  let changed = false;

  for (const [key, value] of Object.entries(updates)) {
    const current = url.searchParams.get(key);
    if (value === null || value === undefined || value === '') {
      if (current !== null) {
        url.searchParams.delete(key);
        changed = true;
      }
    } else if (current !== value) {
      url.searchParams.set(key, value);
      changed = true;
    }
  }

  if (!changed) return false;

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  if (mode === 'push') {
    window.history.pushState(null, '', nextUrl);
  } else {
    window.history.replaceState(null, '', nextUrl);
  }
  return true;
}

/**
 * Tie an ephemeral modal's open state to browser history so that pressing/swiping
 * Back closes the modal instead of leaving the current page.
 */
export function useModalHistory(open: boolean, onClose: () => void, modalKey: string) {
  const pushedRef = useRef(false);
  const closedByPopRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (open) {
      if (!pushedRef.current) {
        const currentState =
          window.history.state && typeof window.history.state === 'object'
            ? window.history.state
            : {};
        window.history.pushState(
          { ...currentState, __kanaModal: modalKey },
          '',
          window.location.href
        );
        pushedRef.current = true;
        closedByPopRef.current = false;
      }

      const handlePopState = () => {
        const activeModal = window.history.state?.__kanaModal;
        if (activeModal !== modalKey && pushedRef.current) {
          pushedRef.current = false;
          closedByPopRef.current = true;
          onCloseRef.current();
        }
      };

      window.addEventListener('popstate', handlePopState);
      return () => {
        window.removeEventListener('popstate', handlePopState);
      };
    }

    if (pushedRef.current) {
      pushedRef.current = false;
      if (!closedByPopRef.current && window.history.state?.__kanaModal === modalKey) {
        window.history.back();
      }
      closedByPopRef.current = false;
    }
  }, [open, modalKey]);
}
