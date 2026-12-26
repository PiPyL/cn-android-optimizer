import type { Locale } from '@/lib/site';
import type { LocaleDictionary } from './types';
import { ar } from './locales/ar';
import { en } from './locales/en';
import { es } from './locales/es';
import { id } from './locales/id';
import { pt } from './locales/pt';
import { ru } from './locales/ru';
import { vi } from './locales/vi';
import { zh } from './locales/zh';

export const DICTIONARIES: Record<Locale, LocaleDictionary> = {
  en,
  vi,
  zh,
  es,
  pt,
  ru,
  id,
  ar,
};

export function getDictionary(locale: Locale): LocaleDictionary {
  return DICTIONARIES[locale];
}
