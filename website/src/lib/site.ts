import type { Metadata } from 'next';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://cn-android-optimizer.dev'
).replace(/\/+$/, '');

export const SITE_NAME = 'CN Android Optimizer';
export const REPO_URL = 'https://github.com/PiPyL/cn-android-optimizer';
export const VERSION = '3.2.0';
export const LAST_VERIFIED = '2026-12-29';

export const LOCALE_ORDER = ['en', 'vi', 'zh', 'es', 'pt', 'ru', 'id', 'ar'] as const;
export type Locale = (typeof LOCALE_ORDER)[number];

export const NON_DEFAULT_LOCALES = ['vi', 'zh', 'es', 'pt', 'ru', 'id', 'ar'] as const;
export type NonDefaultLocale = (typeof NON_DEFAULT_LOCALES)[number];

export const HREFLANG_MAP: Record<Locale, string> = {
  en: 'en',
  vi: 'vi',
  zh: 'zh-Hans',
  es: 'es',
  pt: 'pt',
  ru: 'ru',
  id: 'id',
  ar: 'ar',
};

export const LOCALE_DIR: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  vi: 'ltr',
  zh: 'ltr',
  es: 'ltr',
  pt: 'ltr',
  ru: 'ltr',
  id: 'ltr',
  ar: 'rtl',
};

export const LOCALE_NATIVE_NAME: Record<Locale, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
  zh: '简体中文',
  es: 'Español',
  pt: 'Português',
  ru: 'Русский',
  id: 'Bahasa Indonesia',
  ar: 'العربية',
};

export const LOCALE_SHORT_LABEL: Record<Locale, string> = {
  en: 'EN',
  vi: 'VI',
  zh: 'ZH',
  es: 'ES',
  pt: 'PT',
  ru: 'RU',
  id: 'ID',
  ar: 'AR',
};

export const OEM_SLUGS = [
  'vivo-originos',
  'oppo-coloros',
  'xiaomi-hyperos',
  'honor-magicos',
  'generic-aosp',
] as const;
export type OemSlug = (typeof OEM_SLUGS)[number];

export function isNonDefaultLocale(value: string): value is NonDefaultLocale {
  return (NON_DEFAULT_LOCALES as readonly string[]).includes(value);
}

export function isOemSlug(value: string): value is OemSlug {
  return (OEM_SLUGS as readonly string[]).includes(value);
}

export function landingPath(locale: Locale): string {
  return locale === 'en' ? '/' : `/${locale}`;
}

export function oemPath(locale: Locale, slug: OemSlug): string {
  return locale === 'en' ? `/oems/${slug}` : `/${locale}/oems/${slug}`;
}

export function landingUrl(locale: Locale): string {
  return locale === 'en' ? `${SITE_URL}/` : `${SITE_URL}/${locale}`;
}

export function oemUrl(locale: Locale, slug: OemSlug): string {
  return `${SITE_URL}${oemPath(locale, slug)}`;
}

export function landingMarkdownPath(locale: Locale): string {
  return locale === 'en' ? '/index.html.md' : `/${locale}.md`;
}

export function oemMarkdownPath(locale: Locale, slug: OemSlug): string {
  return locale === 'en' ? `/oems/${slug}.md` : `/${locale}/oems/${slug}.md`;
}

export function landingMarkdownUrl(locale: Locale): string {
  return `${SITE_URL}${landingMarkdownPath(locale)}`;
}

export function oemMarkdownUrl(locale: Locale, slug: OemSlug): string {
  return `${SITE_URL}${oemMarkdownPath(locale, slug)}`;
}

export function buildLandingAlternates(locale: Locale): Metadata['alternates'] {
  const languages: Record<string, string> = {
    'x-default': landingUrl('en'),
  };
  for (const loc of LOCALE_ORDER) {
    languages[HREFLANG_MAP[loc]] = landingUrl(loc);
  }
  return {
    canonical: landingUrl(locale),
    languages,
    types: {
      'text/markdown': landingMarkdownUrl(locale),
    },
  };
}

export function buildOemAlternates(locale: Locale, slug: OemSlug): Metadata['alternates'] {
  const languages: Record<string, string> = {
    'x-default': oemUrl('en', slug),
  };
  for (const loc of LOCALE_ORDER) {
    languages[HREFLANG_MAP[loc]] = oemUrl(loc, slug);
  }
  return {
    canonical: oemUrl(locale, slug),
    languages,
    types: {
      'text/markdown': oemMarkdownUrl(locale, slug),
    },
  };
}
