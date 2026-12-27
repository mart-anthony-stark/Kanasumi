'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  FileDown,
  FileUp,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { useProgress } from '@/context/ProgressContext';
import { usePwaInstall } from '@/components/pwa/usePwaInstall';
import { audioEngine } from '@/lib/audio';
import { useModalHistory } from '@/lib/navigation';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const SPEED_OPTIONS = [
  { label: 'Slow (0.65x)', value: 0.65 },
  { label: 'Normal (0.92x)', value: 0.92 },
  { label: 'Fast (1.15x)', value: 1.15 },
];

const CAP_OPTIONS = [20, 40, 60, 100];

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { prefs, updatePrefs, resetAllProgress, exportBackup, importBackup } = useProgress();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupStatus, setBackupStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      const backup = await exportBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kanasumi-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupStatus({
        type: 'ok',
        text: `Exported ${Object.keys(backup.progress).length} cards.`,
      });
    } catch {
      setBackupStatus({ type: 'err', text: 'Could not export backup.' });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importBackup(parsed);
      setBackupStatus({ type: 'ok', text: 'Backup restored successfully!' });
    } catch (err) {
      setBackupStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Invalid backup JSON file.',
      });
    }
  };

  useModalHistory(open, onClose, 'settings');

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight">Settings &amp; Preferences</h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
              aria-label="Close settings"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Speech Speed */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Japanese Voice Speed
              </span>
              <button
                type="button"
                onClick={() => audioEngine.speak('こんにちは')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-vermilion hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Test Voice
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SPEED_OPTIONS.map((opt) => {
                const active = Math.abs(prefs.ttsRate - opt.value) < 0.05;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updatePrefs({ ttsRate: opt.value })}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-vermilion text-white border-vermilion'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Review Cap */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">
              Daily FSRS Review Cap
            </span>
            <div className="grid grid-cols-4 gap-2">
              {CAP_OPTIONS.map((cap) => {
                const active = prefs.dailyReviewCap === cap;
                return (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => updatePrefs({ dailyReviewCap: cap })}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-indigo-ink text-white border-indigo-ink'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {cap} / day
                  </button>
                );
              })}
            </div>
          </div>

          {/* Romaji Grading */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
            <div className="pr-3">
              <span className="text-sm font-semibold block">Strict Hepburn Romaji</span>
              <span className="text-xs text-[var(--text-secondary)]">
                Require &ldquo;shi / tsu / fu&rdquo; instead of &ldquo;si / tu / hu&rdquo;
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.strictRomaji}
              onClick={() => updatePrefs({ strictRomaji: !prefs.strictRomaji })}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                prefs.strictRomaji ? 'bg-vermilion' : 'bg-[var(--bg-subtle)]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  prefs.strictRomaji ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Theme Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">
              Appearance
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'light', label: 'Washi Light', icon: Sun },
                  { id: 'dark', label: 'Sumi Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = prefs.theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updatePrefs({ theme: id })}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-vermilion text-white border-vermilion'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* PWA Install */}
          <div className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-sm font-semibold block">Install KanaSumi App</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  Offline-ready PWA for desktop &amp; mobile
                </span>
              </div>
              {isInstalled ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-moss">
                  <CheckCircle2 className="w-4 h-4" />
                  Installed
                </span>
              ) : canInstall ? (
                <button
                  type="button"
                  onClick={() => void promptInstall()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vermilion text-white text-xs font-semibold hover:opacity-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  Install
                </button>
              ) : (
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Use browser menu
                </span>
              )}
            </div>
          </div>

          {/* Backup & Restore */}
          <div className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-sm font-semibold block">Backup &amp; Restore</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  Save or transfer your FSRS &amp; roadmap progress as JSON
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleExport()}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-indigo-ink dark:text-blue-300" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <FileUp className="w-3.5 h-3.5 text-vermilion" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleImportFile(e)}
                className="hidden"
              />
            </div>
            {backupStatus && (
              <p
                className={`text-xs font-medium ${
                  backupStatus.type === 'ok' ? 'text-moss' : 'text-vermilion'
                }`}
              >
                {backupStatus.text}
              </p>
            )}
          </div>

          {/* Reset Progress */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">
              Local FSRS &amp; brush data
            </span>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[var(--bg-subtle)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await resetAllProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-vermilion text-white"
                >
                  Confirm Reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-vermilion hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Progress
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
