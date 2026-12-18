'use client';

import { createContext, useContext } from 'react';
import type { Dictionary } from '@/lib/i18n/dictionaries/fr';
import type { Locale } from '@/lib/i18n/config';

type I18n = { locale: Locale; dict: Dictionary };
const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ locale, dict, children }: I18n & { children: React.ReactNode }) {
  return <I18nContext.Provider value={{ locale, dict }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n doit être utilisé dans <I18nProvider>.');
  return ctx;
}
