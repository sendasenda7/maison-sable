'use client';

import { SessionProvider } from 'next-auth/react';
import { MotionConfig } from 'framer-motion';
import { I18nProvider } from './I18nProvider';
import { CartProvider } from './CartProvider';
import { WishlistProvider } from './WishlistProvider';
import type { Dictionary } from '@/lib/i18n/dictionaries/fr';
import type { Locale } from '@/lib/i18n/config';

export function Providers({ locale, dict, children }: { locale: Locale; dict: Dictionary; children: React.ReactNode }) {
  return (
    <SessionProvider>
      {/* reducedMotion="user" : les animations Framer Motion suivent prefers-reduced-motion. */}
      <MotionConfig reducedMotion="user">
        <I18nProvider locale={locale} dict={dict}>
          <CartProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </CartProvider>
        </I18nProvider>
      </MotionConfig>
    </SessionProvider>
  );
}
