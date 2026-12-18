import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n/dictionaries/fr';
import type { Locale } from '@/lib/i18n/config';
import { LogoutButton } from './LogoutButton';

export function AccountNav({ locale, dict, current }: { locale: Locale; dict: Dictionary; current: 'orders' | 'addresses' }) {
  const links = [
    { id: 'orders', href: `/${locale}/compte`, label: dict.account.orders },
    { id: 'addresses', href: `/${locale}/compte/adresses`, label: dict.account.addresses },
  ] as const;
  return (
    <nav aria-label={dict.account.title} className="flex flex-wrap items-center gap-2 border-b border-ligne pb-6">
      {links.map((l) => (
        <Link
          key={l.id}
          href={l.href}
          aria-current={current === l.id ? 'page' : undefined}
          className={`min-h-[44px] rounded-full px-5 py-2.5 text-sm ${current === l.id ? 'bg-expresso text-creme' : 'hover:bg-ligne'}`}
        >
          {l.label}
        </Link>
      ))}
      <LogoutButton className="lien ms-auto min-h-[44px] text-sm" />
    </nav>
  );
}
