import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n/dictionaries/fr';
import type { Locale } from '@/lib/i18n/config';
import { CATEGORIES } from '@/lib/catalog';
import { Logo } from '../brand/Logo';

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const col = (title: string, links: { href: string; label: string }[]) => (
    <nav aria-label={title} className="flex flex-col gap-3 text-sm">
      <h2 className="mb-1 text-xs uppercase tracking-large text-ligne">{title}</h2>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="text-sable transition-colors hover:text-cognac-light">
          {l.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <footer className="bg-expresso text-sable">
      <div className="conteneur grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Logo className="h-6 w-[240px] text-creme" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ligne">{f.intro}</p>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-8">
          {col(
            f.shop,
            CATEGORIES.map((c) => ({ href: `/${locale}/collection?categorie=${c}`, label: dict.categories[c] })),
          )}
          {col(f.help, [
            { href: `/${locale}/faq`, label: f.faq },
            { href: `/${locale}/livraison-retours`, label: f.shipping },
            { href: `/${locale}/contact`, label: f.contact },
            { href: `/${locale}/compte`, label: f.account },
          ])}
          {col(f.house, [
            { href: `/${locale}/a-propos`, label: f.about },
            { href: `/${locale}/mentions-legales`, label: f.legal },
            { href: `/${locale}/cgv`, label: f.cgv },
            { href: `/${locale}/credits-photos`, label: f.credits },
          ])}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="conteneur flex flex-col gap-2 py-6 text-xs text-ligne sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Maison Sable</span>
          <span>{f.demo}</span>
        </div>
      </div>
    </footer>
  );
}
