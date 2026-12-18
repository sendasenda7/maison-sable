'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: 'Tableau de bord' },
  { href: '/admin/produits', label: 'Produits' },
  { href: '/admin/commandes', label: 'Commandes' },
  { href: '/admin/avis', label: 'Avis clients' },
  { href: '/admin/coupons', label: 'Codes promo' },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administration" className="px-3 pb-3 lg:pb-0">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {links.map((l) => {
          const active = l.href === '/admin' ? pathname === '/admin' : pathname.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`block min-h-[44px] whitespace-nowrap rounded-lg px-3 py-2.5 text-sm ${active ? 'bg-expresso text-creme' : 'hover:bg-ligne'}`}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
