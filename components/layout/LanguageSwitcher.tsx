'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n/config';
import { useI18n } from '../providers/I18nProvider';

const labels: Record<Locale, { short: string; full: string }> = {
  fr: { short: 'FR', full: 'Français' },
  en: { short: 'EN', full: 'English' },
  ar: { short: 'ع', full: 'العربية' },
};

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const search = useSearchParams();
  const rest = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, '');
  const query = search.toString();

  return (
    <nav aria-label={dict.nav.language} className={`flex items-center gap-1 ${className}`}>
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}${query ? `?${query}` : ''}`}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? 'true' : undefined}
          title={labels[l].full}
          className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-xs tracking-wider transition-colors ${
            l === locale ? 'bg-expresso text-creme' : 'hover:bg-ligne'
          }`}
        >
          <span aria-hidden="true">{labels[l].short}</span>
          <span className="sr-only">{labels[l].full}</span>
        </Link>
      ))}
    </nav>
  );
}
