import 'server-only';
import fr from './dictionaries/fr';
import en from './dictionaries/en';
import ar from './dictionaries/ar';
import type { Locale } from './config';

const dictionaries = { fr, en, ar };

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? fr;
}

export type { Dictionary } from './dictionaries/fr';
