'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronDown,
  Compass,
  Download,
  Flame,
  Grid3X3,
  Hash,
  Keyboard,
  Languages,
  LayoutGrid,
  Menu,
  MessageSquareText,
  Moon,
  PenTool,
  Settings,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { useProgress } from '@/context/ProgressContext';
import { usePwaInstall } from '@/components/pwa/usePwaInstall';
import { SettingsModal } from './SettingsModal';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Sparkles },
  { href: '/roadmap', label: 'Roadmap', icon: Compass },
  { href: '/matrix', label: 'Matrix', icon: Grid3X3 },
  { href: '/practice', label: 'Practice', icon: BookOpen },
  { href: '/dojo', label: 'Dojo', icon: PenTool },
  { href: '/typing', label: 'KanaType', icon: Keyboard },
  { href: '/arcade', label: 'Kana Rush', icon: Zap },
  { href: '/decoder', label: 'Decoder', icon: Languages },
  { href: '/phrases', label: 'Expressions', icon: MessageSquareText },
  { href: '/numbers', label: 'Numbers', icon: Hash },
];

const MOBILE_LEFT_ITEMS = NAV_ITEMS.slice(0, 2); // Home, Roadmap
const MOBILE_RIGHT_ITEMS = NAV_ITEMS.slice(2, 4); // Matrix, Practice
const MOBILE_MORE_ITEMS = NAV_ITEMS.slice(4); // Dojo, KanaType, Kana Rush, Decoder, Expressions, Numbers
const DESKTOP_PRIMARY_ITEMS = NAV_ITEMS.slice(0, 7); // Home .. Kana Rush
const DESKTOP_MORE_ITEMS = NAV_ITEMS.slice(7); // Decoder, Expressions, Numbers

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { prefs, stats, updatePrefs } = useProgress();
  const { canInstall, promptInstall } = usePwaInstall();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const desktopMoreRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setMoreOpen(false);
    setDesktopMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!desktopMoreOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (desktopMoreRef.current && !desktopMoreRef.current.contains(e.target as Node)) {
        setDesktopMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDesktopMoreOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [desktopMoreOpen]);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    updatePrefs({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-md">
        <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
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
          <nav className="hidden xl:flex items-center gap-0.5 bg-[var(--bg-subtle)] p-1 rounded-xl">
            {DESKTOP_PRIMARY_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </Link>
              );
            })}

            {/* Inline on 2xl+, grouped in More dropdown on xl */}
            {DESKTOP_MORE_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`hidden 2xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </Link>
              );
            })}

            <div ref={desktopMoreRef} className="relative 2xl:hidden">
              <button
                type="button"
                onClick={() => setDesktopMoreOpen((o) => !o)}
                aria-expanded={desktopMoreOpen}
                aria-haspopup="menu"
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  desktopMoreOpen || DESKTOP_MORE_ITEMS.some((item) => item.href === pathname)
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${desktopMoreOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {desktopMoreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    role="menu"
                    className="absolute right-0 mt-2 w-44 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5 shadow-lg z-50"
                  >
                    {DESKTOP_MORE_ITEMS.map(({ href, label, icon: Icon }) => {
                      const active = pathname === href;
                      return (
                        <Link
                          key={href}
                          href={href}
                          role="menuitem"
                          onClick={() => setDesktopMoreOpen(false)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            active
                              ? 'bg-vermilion text-white'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{label}</span>
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right Status & Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-medium whitespace-nowrap shrink-0"
              title="Daily reviews / Anti-burnout cap"
            >
              <Flame className="w-3.5 h-3.5 text-vermilion shrink-0" />
              <span>
                {prefs.reviewsToday}/{prefs.dailyReviewCap}
              </span>
              {stats.dueCount > 0 && (
                <span className="ml-1 px-2 py-0.5 rounded-full bg-vermilion/15 text-vermilion font-semibold whitespace-nowrap leading-tight">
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

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="hidden md:inline-flex xl:hidden p-2 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet / Narrow Desktop Dropdown Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="hidden md:block xl:hidden overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            >
              <div className="max-w-6xl mx-auto px-4 py-3 grid grid-cols-4 gap-2">
                {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? 'bg-vermilion text-white shadow-xs'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full min-w-0 mx-auto px-4 py-6 pb-24 md:pb-10">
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

      {/* Mobile More Popup */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="md:hidden fixed bottom-20 inset-x-4 z-50 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 shadow-2xl"
            >
              <div className="grid grid-cols-2 gap-2">
                {MOBILE_MORE_ITEMS.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMoreOpen(false)}
                      className={`flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-vermilion text-white shadow-sm'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-card)]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="grid grid-cols-5 h-16 items-center">
          {MOBILE_LEFT_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  active ? 'text-vermilion' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}

          {/* Center More Button */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setMoreOpen((o) => !o)}
              aria-label={moreOpen ? 'Close more modes' : 'Open more modes'}
              aria-expanded={moreOpen}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-md transition-all active:scale-95 ${
                moreOpen || MOBILE_MORE_ITEMS.some((item) => item.href === pathname)
                  ? 'bg-vermilion text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
              }`}
            >
              <motion.div
                animate={{ rotate: moreOpen ? 90 : 0 }}
                transition={{ duration: 0.18 }}
              >
                {moreOpen ? <X className="w-5 h-5" /> : <LayoutGrid className="w-5 h-5" />}
              </motion.div>
            </button>
          </div>

          {MOBILE_RIGHT_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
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
