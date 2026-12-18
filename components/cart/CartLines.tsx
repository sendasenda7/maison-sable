'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../providers/CartProvider';
import { useI18n } from '../providers/I18nProvider';
import { formatPrice } from '@/lib/i18n/format';
import { IconMinus, IconPlus } from '../ui/icons';

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { items, setQuantity, remove, close } = useCart();
  const { locale, dict } = useI18n();

  return (
    <ul className="divide-y divide-ligne">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.key}
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="flex gap-4 py-5">
              <Link href={`/${locale}/produit/${item.slug}`} onClick={close} className="relative block h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-ligne sm:h-28 sm:w-24">
                <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/${locale}/produit/${item.slug}`} onClick={close} className="block truncate font-display text-lg hover:text-cognac-dark">
                      {item.name}
                    </Link>
                    <p className="text-sm text-olive-dark">{dict.colors[item.color]}</p>
                  </div>
                  <p className="shrink-0 text-sm font-medium">{formatPrice(item.price * item.quantity, locale)}</p>
                </div>
                <div className={`mt-auto flex items-center justify-between ${compact ? 'pt-2' : 'pt-4'}`}>
                  <div className="flex items-center rounded-full border border-ligne" role="group" aria-label={`${dict.product.quantity} — ${item.name}`}>
                    <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ligne" onClick={() => setQuantity(item.key, item.quantity - 1)} aria-label={dict.cart.decrease}>
                      <IconMinus />
                    </button>
                    <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ligne disabled:opacity-40"
                      onClick={() => setQuantity(item.key, item.quantity + 1)}
                      disabled={item.quantity >= Math.min(10, item.maxStock)}
                      aria-label={dict.cart.increase}
                    >
                      <IconPlus />
                    </button>
                  </div>
                  <button type="button" onClick={() => remove(item.key)} className="lien min-h-[44px] px-1 text-sm">
                    {dict.cart.remove}
                  </button>
                </div>
              </div>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
