'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Download,
  Flame,
  Grid3X3,
  Languages,
  MessageSquareText,
  Moon,
  PenTool,
  Settings,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useProgress } from '@/context/ProgressContext';
import { usePwaInstall } from '@/components/pwa/usePwaInstall';
import { SettingsModal } from './SettingsModal';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Sparkles },
  { href: '/matrix', label: 'Matrix', icon: Grid3X3 },
  { href: '/practice', label: 'Practice', icon: BookOpen },
  { href: '/dojo', label: 'Dojo', icon: PenTool },
  { href: '/arcade', label: 'Kana Rush', icon: Zap },
  { href: '/decoder', label: 'Decoder', icon: Languages },
  { href: '/phrases', label: 'Phrases', icon: MessageSquareText },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { prefs, stats, updatePrefs } = useProgress();
  const { canInstall, promptInstall } = usePwaInstall();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    updatePrefs({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-vermilion text-white flex items-center justify-center font-kana font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
              あ
            </div>
            <div className="leading-tight">
              <span className="font-bold tracking-tight text-lg block">KanaSumi</span>
              <span className="text-[11px] text-[var(--text-secondary)] hidden sm:block">
                FSRS Kana Mastery
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-xl">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right Status & Controls */}
          <div className="flex items-center gap-2">
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-medium"
              title="Daily reviews / Anti-burnout cap"
            >
              <Flame className="w-3.5 h-3.5 text-vermilion" />
              <span>
                {prefs.reviewsToday}/{prefs.dailyReviewCap}
              </span>
              {stats.dueCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-vermilion/15 text-vermilion font-semibold">
                  {stats.dueCount} due
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => updatePrefs({ soundEnabled: !prefs.soundEnabled })}
              className="p-2 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-label={prefs.soundEnabled ? 'Mute sound' : 'Enable sound'}
              title={prefs.soundEnabled ? 'Sound On' : 'Sound Muted'}
            >
              {prefs.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-label="Toggle color theme"
              title="Toggle theme"
            >
              <Sun className="w-4 h-4 hidden dark:block" />
              <Moon className="w-4 h-4 block dark:hidden" />
            </button>

            {canInstall && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-vermilion text-white text-xs font-semibold hover:opacity-95 transition-opacity"
                title="Install KanaSumi App"
              >
                <Download className="w-3.5 h-3.5" />
                Install
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-label="Open settings"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-24 md:pb-10">
        {children}
      </main>

      {/* Footer / Credits */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 py-5 px-4 mb-16 md:mb-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span>
            Created by <strong className="text-[var(--text-primary)]">Mart Salazar</strong>
          </span>
          <span>
            Built with Next.js, TypeScript, Tailwind CSS, ts-fsrs &amp; perfect-freehand
          </span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="grid grid-cols-7 h-16">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  active ? 'text-vermilion' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
