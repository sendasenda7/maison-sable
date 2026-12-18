import { intlLocale, type Locale } from './config';

/** Les prix sont stockés en centimes pour éviter les erreurs d'arrondi. */
export function formatPrice(cents: number, locale: Locale = 'fr'): string {
  return new Intl.NumberFormat(intlLocale[locale], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatDate(date: Date | string, locale: Locale = 'fr'): string {
  return new Intl.DateTimeFormat(intlLocale[locale], { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(date),
  );
}

/** Remplace {cle} par la valeur correspondante. */
export function t(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}
