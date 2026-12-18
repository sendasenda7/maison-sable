'use client';

import { motion } from 'framer-motion';
import { useWishlist } from '../providers/WishlistProvider';
import { useI18n } from '../providers/I18nProvider';

/** Cœur « ajouter aux favoris ». variant="card" : rond flottant sur la photo ; "inline" : bouton à côté du panier. */
export function WishlistButton({ slug, name, variant = 'card' }: { slug: string; name: string; variant?: 'card' | 'inline' }) {
  const { has, toggle, ready } = useWishlist();
  const { dict } = useI18n();
  const active = ready && has(slug);
  const label = `${active ? dict.wishlist.remove : dict.wishlist.add} : ${name}`;

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={active ? dict.wishlist.remove : dict.wishlist.add}
      onClick={(e) => {
        // Sur une carte produit, le cœur ne doit pas ouvrir la fiche.
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      className={
        variant === 'card'
          ? 'flex h-11 w-11 items-center justify-center rounded-full bg-creme/90 text-expresso shadow-doux backdrop-blur transition hover:bg-creme'
          : 'flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-expresso text-expresso transition hover:bg-expresso/5'
      }
    >
      <motion.svg
        key={String(active)}
        initial={{ scale: 0.7 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill={active ? '#9A5B34' : 'none'}
        stroke={active ? '#9A5B34' : 'currentColor'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      >
        <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4 7.4 4c2 0 3.6 1.1 4.6 2.7C13 5.1 14.6 4 16.6 4c3.5 0 5.8 3.6 4.6 7.1-1.7 4.8-9.2 9.4-9.2 9.4Z" />
      </motion.svg>
    </button>
  );
}
