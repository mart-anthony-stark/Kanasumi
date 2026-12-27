'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Share2,
  Smartphone,
  Square,
  X,
} from 'lucide-react';
import {
  renderShareCardToBlob,
  type ShareCardAspect,
  type ShareCardPayload,
  type ShareCardTheme,
} from '@/lib/share-card';
import { useModalHistory } from '@/lib/navigation';

interface ShareStatsModalProps {
  open: boolean;
  onClose: () => void;
  payload: ShareCardPayload | null;
}

const THEME_OPTIONS: { id: ShareCardTheme; label: string }[] = [
  { id: 'washi', label: 'Washi' },
  { id: 'sumi', label: 'Sumi' },
  { id: 'transparent', label: 'Transparent' },
];

const ASPECT_OPTIONS: { id: ShareCardAspect; label: string; icon: React.ReactNode }[] = [
  { id: 'square', label: '1:1 Square', icon: <Square className="w-3.5 h-3.5" /> },
  { id: 'story', label: '9:16 Story', icon: <Smartphone className="w-3.5 h-3.5" /> },
];

export function ShareStatsModal({ open, onClose, payload }: ShareStatsModalProps) {
  const [theme, setTheme] = useState<ShareCardTheme>('washi');
  const [aspect, setAspect] = useState<ShareCardAspect>('square');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useModalHistory(open, onClose, 'share-stats');

  // Sync default theme to current dark mode when opening
  useEffect(() => {
    if (!open) return;
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'sumi' : 'washi');
    setCopied(false);
    setStatusMsg(null);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Render PNG whenever modal is open or options/payload change
  useEffect(() => {
    if (!open || !payload) return;
    let cancelled = false;
    let objectUrl: string | null = null;

    setRendering(true);
    renderShareCardToBlob(payload, { theme, aspect })
      .then((generatedBlob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(generatedBlob);
        setBlob(generatedBlob);
        setPreviewUrl(objectUrl);

        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          try {
            const testFile = new File([generatedBlob], 'kanasumi-stats.png', {
              type: 'image/png',
            });
            setCanNativeShare(
              typeof navigator.canShare === 'function'
                ? navigator.canShare({ files: [testFile] })
                : true
            );
          } catch {
            setCanNativeShare(false);
          }
        } else {
          setCanNativeShare(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatusMsg('Could not generate share card.');
        }
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, payload, theme, aspect]);

  const fileName = payload
    ? `${payload.game}-${aspect}-${new Date().toISOString().slice(0, 10)}.png`
    : 'kanasumi-stats.png';

  const handleDownload = () => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatusMsg('Saved PNG to your device.');
  };

  const handleCopyImage = async () => {
    if (!blob) return;
    try {
      if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof ClipboardItem === 'undefined'
      ) {
        setStatusMsg('Clipboard image copy is not supported here — use Download PNG.');
        return;
      }
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setCopied(true);
      setStatusMsg('Image copied! Paste it anywhere.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusMsg('Could not copy image — try Download PNG instead.');
    }
  };

  const handleNativeShare = async () => {
    if (!blob || !payload) return;
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      await navigator.share({
        title: `KanaSumi — ${payload.title}`,
        text: `${payload.heroValue} ${payload.heroLabel} • ${payload.subtitle}`,
        files: [file],
      });
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setStatusMsg('Share cancelled or unavailable — try Download PNG.');
      }
    }
  };

  return (
    <AnimatePresence>
      {open && payload && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-2xl space-y-4 my-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">Share Your Run</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Generated locally in your browser — no server required.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share modal"
                className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Theme & Aspect Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      theme === opt.id
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
                {ASPECT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAspect(opt.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      aspect === opt.id
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Card Preview */}
            <div
              className="relative rounded-2xl border border-[var(--border-subtle)] overflow-hidden flex items-center justify-center p-3 min-h-[260px]"
              style={
                theme === 'transparent'
                  ? {
                      backgroundImage:
                        'linear-gradient(45deg, #2b2926 25%, transparent 25%), linear-gradient(-45deg, #2b2926 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #2b2926 75%), linear-gradient(-45deg, transparent 75%, #2b2926 75%)',
                      backgroundSize: '20px 20px',
                      backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                      backgroundColor: '#1f1d1a',
                    }
                  : { backgroundColor: 'var(--bg-subtle)' }
              }
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Shareable KanaSumi stats card preview"
                  className={`rounded-xl shadow-md object-contain ${
                    aspect === 'story' ? 'max-h-[340px] w-auto' : 'max-h-[320px] w-auto'
                  }`}
                />
              ) : null}

              {rendering && (
                <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                </div>
              )}
            </div>

            {statusMsg && (
              <p className="text-xs text-center font-medium text-[var(--text-secondary)]">
                {statusMsg}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  disabled={!blob || rendering}
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-vermilion text-white text-sm font-semibold shadow-md hover:opacity-95 disabled:opacity-50 transition-opacity"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              )}

              <button
                type="button"
                onClick={handleDownload}
                disabled={!blob || rendering}
                className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all disabled:opacity-50 ${
                  canNativeShare
                    ? 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-vermilion/60'
                    : 'bg-vermilion text-white shadow-md hover:opacity-95'
                }`}
              >
                <Download className="w-4 h-4" />
                Download PNG
              </button>

              <button
                type="button"
                onClick={handleCopyImage}
                disabled={!blob || rendering}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold hover:border-vermilion/60 disabled:opacity-50 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-moss" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
