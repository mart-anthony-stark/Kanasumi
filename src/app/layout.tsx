import type { Metadata, Viewport } from 'next';
import { AppShell } from '@/components/layout/AppShell';
import { PwaRegistrar } from '@/components/pwa/PwaRegistrar';
import { ProgressProvider } from '@/context/ProgressContext';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#E04F33',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'KanaSumi — Interactive Hiragana & Katakana Mastery',
  description:
    'Tactile, science-backed Japanese Hiragana and Katakana mastery with FSRS spaced repetition, Calligraphy Dojo, Mnemonic Morphing, and Kana Rush.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'KanaSumi',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="washi-surface min-h-screen">
        <PwaRegistrar />
        <ProgressProvider>
          <AppShell>{children}</AppShell>
        </ProgressProvider>
      </body>
    </html>
  );
}
