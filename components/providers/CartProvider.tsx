'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { computeTotals, normalizeCode, type AppliedPromo, type Totals } from '@/lib/pricing';
import type { ColorCode } from '@/lib/catalog';

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  color: ColorCode;
  price: number; // affichage seulement : le serveur recalcule
  image: string;
  quantity: number;
  maxStock: number;
};

type CartState = {
  items: CartItem[];
  promoCode: string | null;
  /** Coupon vérifié par le serveur (pourcentage, minimum, date d'expiration). */
  promo: AppliedPromo | null;
  totals: Totals;
  count: number;
  isOpen: boolean;
  bump: number;
  open: () => void;
  close: () => void;
  add: (item: Omit<CartItem, 'key' | 'quantity'>, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  applyPromo: (code: string, email?: string) => Promise<PromoResult>;
  removePromo: () => void;
};

export type PromoResult = { ok: true } | { ok: false; reason: 'unknown' | 'expired' | 'used' | 'email' | 'min' | 'tooMany' | 'error'; minSubtotal?: number };

const CartContext = createContext<CartState | null>(null);
const STORAGE_KEY = 'maison-sable-panier-v1';
const MAX_PER_LINE = 10;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [loaded, setLoaded] = useState(false);
  // Les effets des composants enfants s'exécutent AVANT celui-ci : si un enfant vide le panier
  // au montage (page de confirmation), il ne faut pas ensuite recharger l'ancien panier.
  const clearedRef = useRef(false);

  // Lecture du panier sauvegardé (avec contrôle de forme : le stockage local n'est pas fiable).
  useEffect(() => {
    try {
      const raw = clearedRef.current ? null : window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw) as { items?: CartItem[]; promo?: AppliedPromo | null };
        if (Array.isArray(data.items)) {
          setItems(
            data.items
              .filter((i) => i && typeof i.productId === 'string' && typeof i.price === 'number' && i.quantity > 0)
              .slice(0, 30),
          );
        }
        // Un coupon expiré n'est pas rechargé (le serveur le revérifie de toute façon à la commande).
        const p = data.promo;
        if (p && typeof p.code === 'string' && typeof p.percent === 'number' && Date.parse(p.expiresAt) > Date.now()) {
          setPromo({ code: p.code, percent: p.percent, minSubtotal: Number(p.minSubtotal) || 0, expiresAt: p.expiresAt });
        }
      }
    } catch {
      /* stockage indisponible ou corrompu : panier vide */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, promo }));
    } catch {
      /* navigation privée : on garde le panier en mémoire */
    }
  }, [items, promo, loaded]);

  const add = useCallback<CartState['add']>((item, quantity = 1) => {
    const key = `${item.productId}:${item.color}`;
    setItems((prev) => {
      const limit = Math.min(MAX_PER_LINE, item.maxStock);
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, ...item, quantity: Math.min(limit, i.quantity + quantity) } : i));
      }
      return [...prev, { ...item, key, quantity: Math.min(limit, quantity) }];
    });
    setBump((b) => b + 1);
    setOpen(true);
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (i.key !== key) return [i];
        const q = Math.min(Math.min(MAX_PER_LINE, i.maxStock), Math.max(0, quantity));
        return q === 0 ? [] : [{ ...i, quantity: q }];
      }),
    );
    setBump((b) => b + 1);
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => {
    clearedRef.current = true;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* stockage indisponible */
    }
    setItems([]);
    setPromo(null);
    setOpen(false);
  }, []);
  // Le code est vérifié par le serveur : il n'existe aucune liste de codes dans le navigateur.
  const subtotalRef = useRef(0);
  subtotalRef.current = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const applyPromo = useCallback(async (raw: string, email?: string): Promise<PromoResult> => {
    const code = normalizeCode(raw);
    if (!code) return { ok: false, reason: 'unknown' };
    try {
      const res = await fetch('/api/coupons/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, email: email || undefined, subtotal: subtotalRef.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { promo?: AppliedPromo; code?: string; minSubtotal?: number };
      if (res.ok && data.promo) {
        setPromo(data.promo);
        return { ok: true };
      }
      if (res.status === 429) return { ok: false, reason: 'tooMany' };
      const reason = (['unknown', 'expired', 'used', 'email', 'min'] as const).find((r) => r === data.code) ?? 'error';
      return { ok: false, reason, minSubtotal: data.minSubtotal };
    } catch {
      return { ok: false, reason: 'error' };
    }
  }, []);

  const value = useMemo<CartState>(() => {
    const totals = computeTotals(items, promo);
    return {
      items,
      promoCode: promo?.code ?? null,
      promo,
      totals,
      count: items.reduce((n, i) => n + i.quantity, 0),
      isOpen,
      bump,
      open: () => setOpen(true),
      close: () => setOpen(false),
      add,
      setQuantity,
      remove,
      clear,
      applyPromo,
      removePromo: () => setPromo(null),
    };
  }, [items, promo, isOpen, bump, add, setQuantity, remove, clear, applyPromo]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>.');
  return ctx;
}
