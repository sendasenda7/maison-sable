'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../providers/CartProvider';
import { useI18n } from '../providers/I18nProvider';
import { CartLines } from './CartLines';
import { CheckoutButton, FreeShippingBar, TotalsTable } from './CartSummary';
import { IconClose } from '../ui/icons';
import { t } from '@/lib/i18n/format';

/** Mini-panier qui glisse depuis le côté (droite, ou gauche en arabe). */
export function CartDrawer() {
  const { isOpen, close, items, count } = useCart();
  const { locale, dict } = useI18n();
  const panel = useRef<HTMLDivElement>(null);
  const fromSide = locale === 'ar' ? '-100%' : '100%';

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      // Garde le focus dans le tiroir (navigation au clavier).
      if (e.key === 'Tab' && panel.current) {
        const focusables = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div className="absolute inset-0 bg-expresso/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden="true" />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-panier"
            tabIndex={-1}
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-creme shadow-flottant focus:outline-none"
            initial={{ x: fromSide }}
            animate={{ x: 0 }}
            exit={{ x: fromSide }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-ligne px-6 py-5">
              <h2 id="titre-panier" className="font-display text-2xl">
                {dict.cart.title} <span className="font-sans text-sm text-olive-dark">· {t(dict.cart.itemsCount, { n: count })}</span>
              </h2>
              <button type="button" onClick={close} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ligne" aria-label={dict.cart.close}>
                <IconClose />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
                <p className="font-display text-2xl">{dict.cart.empty}</p>
                <Link href={`/${locale}/collection`} onClick={close} className="btn-primaire">
                  {dict.cart.emptyCta}
                </Link>
              </div>
            ) : (
              <>
                <div className="border-b border-ligne px-6 py-4">
                  <FreeShippingBar />
                </div>
                <div className="flex-1 overflow-y-auto px-6">
                  <CartLines compact />
                </div>
                <div className="space-y-4 border-t border-ligne px-6 py-5">
                  <TotalsTable />
                  <CheckoutButton onNavigate={close} />
                  <Link href={`/${locale}/panier`} onClick={close} className="btn-contour w-full">
                    {dict.cart.viewCart}
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
