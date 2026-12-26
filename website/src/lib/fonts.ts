import {
  IBM_Plex_Sans,
  IBM_Plex_Sans_Arabic,
  IBM_Plex_Serif,
  JetBrains_Mono,
} from 'next/font/google';

export const displayFont = IBM_Plex_Serif({
  subsets: ['latin', 'latin-ext', 'vietnamese', 'cyrillic'],
  weight: ['500', '600'],
  display: 'swap',
  variable: '--font-display',
});

export const bodyFont = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext', 'vietnamese', 'cyrillic'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-body',
});

export const monoFont = JetBrains_Mono({
  subsets: ['latin', 'latin-ext', 'vietnamese', 'cyrillic'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono',
  preload: false,
});

export const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-arabic',
  preload: false,
});

export const ALL_FONT_VARIABLES = [
  displayFont.variable,
  bodyFont.variable,
  monoFont.variable,
  arabicFont.variable,
].join(' ');
