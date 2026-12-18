'use client';

import { useEffect } from 'react';
import { useCart } from '../providers/CartProvider';

/** Vide le panier une fois la commande payée. */
export function ClearCart() {
  const { clear } = useCart();
  useEffect(() => clear(), [clear]);
  return null;
}
