import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'KanaSumi — Interactive Hiragana & Katakana Mastery',
    short_name: 'KanaSumi',
    description:
      'Tactile, science-backed Japanese Hiragana and Katakana mastery with FSRS spaced repetition, Calligraphy Dojo, and Kana Rush.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8F5',
    theme_color: '#E04F33',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
