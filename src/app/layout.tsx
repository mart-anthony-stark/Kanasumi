import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/AppShell';
import { ProgressProvider } from '@/context/ProgressContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'KanaFlow — Interactive Hiragana & Katakana Mastery',
  description:
    'Tactile, science-backed Japanese Hiragana and Katakana mastery with FSRS spaced repetition, Calligraphy Dojo, Mnemonic Morphing, and Kana Rush.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="washi-surface min-h-screen">
        <ProgressProvider>
          <AppShell>{children}</AppShell>
        </ProgressProvider>
      </body>
    </html>
  );
}
