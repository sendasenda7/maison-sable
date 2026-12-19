'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { Logo } from '../brand/Logo';
import { IconBag, IconHeart, IconSearch, IconUser } from '../ui/icons';
import { useWishlist } from '../providers/WishlistProvider';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useI18n } from '../providers/I18nProvider';
import { useCart } from '../providers/CartProvider';
import { CATEGORIES } from '@/lib/catalog';

export function Header() {
  const { locale, dict } = useI18n();
  const { count, bump, open } = useCart();
  const { data: session } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const wishlist = useWishlist();
  const links = [
    { href: `/${locale}/collection`, label: dict.nav.collection },
    ...CATEGORIES.map((c) => ({ href: `/${locale}/collection?categorie=${c}`, label: dict.categories[c] })),
    { href: `/${locale}/a-propos`, label: dict.nav.atelier },
  ];

  return (
    <>
      <a href="#contenu" className="sr-only z-[60] rounded bg-expresso px-4 py-2 text-creme focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {dict.nav.skip}
      </a>
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
          scrolled ? 'border-ligne bg-sable/90 backdrop-blur-md' : 'border-transparent bg-sable'
        }`}
      >
        <div className="conteneur flex h-16 items-center justify-between gap-4 md:h-[72px]">
          <div className="flex items-center gap-3 lg:w-1/3">
            <button
              type="button"
              className="relative flex h-11 w-11 items-center justify-center lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <motion.span className="absolute h-px w-6 bg-expresso" animate={menuOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }} transition={{ duration: 0.25 }} />
              <motion.span className="absolute h-px w-6 bg-expresso" animate={menuOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }} transition={{ duration: 0.25 }} />
            </button>
            <nav aria-label={dict.nav.mainNav} className="hidden lg:block">
              <ul className="flex items-center gap-6 text-[13px] uppercase tracking-[0.12em]">
                {[...links.slice(0, 3), links[links.length - 1]].map((l, i) => (
                  <li key={l.href} className={i === 3 ? 'hidden xl:list-item' : undefined}>
                    <Link href={l.href} className="transition-colors hover:text-cognac-dark">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <Link href={`/${locale}`} className="shrink-0 text-expresso" aria-label={dict.meta.siteName}>
            <Logo className="h-[18px] w-[165px] min-[400px]:h-5 min-[400px]:w-[190px] md:h-6 md:w-[230px]" />
          </Link>

          <div className="flex shrink-0 items-center justify-end gap-1 lg:w-1/3">
            <Suspense fallback={null}>
              <LanguageSwitcher className="hidden md:flex" />
            </Suspense>
            <Link href={`/${locale}/collection#recherche`} className="hidden h-11 w-11 items-center justify-center rounded-full hover:bg-ligne sm:flex" aria-label={dict.nav.search}>
              <IconSearch />
            </Link>
            <Link
              href={`/${locale}/favoris`}
              className="relative hidden h-11 w-11 items-center justify-center rounded-full hover:bg-ligne sm:flex"
              aria-label={`${dict.nav.wishlist} (${wishlist.count})`}
            >
              <IconHeart />
              {wishlist.count > 0 && (
                <span className="absolute end-0 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-expresso px-1 text-[11px] font-medium text-creme" aria-hidden="true">
                  {wishlist.count}
                </span>
              )}
            </Link>
            <Link
              href={session?.user ? (session.user.role === 'admin' ? '/admin' : `/${locale}/compte`) : `/${locale}/connexion`}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ligne"
              aria-label={session?.user ? (session.user.role === 'admin' ? dict.nav.admin : dict.nav.account) : dict.nav.login}
            >
              <IconUser />
            </Link>
            <button type="button" onClick={open} className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-ligne" aria-label={`${dict.nav.cart} (${count})`}>
              <IconBag />
              <AnimatePresence mode="popLayout">
                {count > 0 && (
                  <motion.span
                    key={bump}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                    className="absolute end-0 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-cognac px-1 text-[11px] font-medium text-creme"
                    aria-hidden="true"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="menu-mobile"
            className="fixed inset-0 top-16 z-30 overflow-y-auto bg-sable lg:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <nav aria-label={dict.nav.mainNav} className="conteneur py-8">
              <ul className="space-y-1">
                {links.map((l, i) => (
                  <motion.li key={l.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                    <Link href={l.href} className="block border-b border-ligne py-4 font-display text-3xl">
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * links.length }}>
                  <Link href={`/${locale}/favoris`} className="flex items-center justify-between border-b border-ligne py-4 font-display text-3xl">
                    {dict.nav.wishlist}
                    {wishlist.count > 0 && <span className="font-sans text-base tabular-nums text-olive-dark">{wishlist.count}</span>}
                  </Link>
                </motion.li>
              </ul>
              <Suspense fallback={null}>
                <LanguageSwitcher className="mt-8" />
              </Suspense>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
