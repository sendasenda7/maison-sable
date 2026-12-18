'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useCart } from '../providers/CartProvider';
import { useI18n } from '../providers/I18nProvider';
import { formatDate, formatPrice, t } from '@/lib/i18n/format';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/pricing';

export function FreeShippingBar() {
  const { totals } = useCart();
  const { locale, dict } = useI18n();
  const base = totals.subtotal - totals.discount;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - base);
  const progress = Math.min(100, (base / FREE_SHIPPING_THRESHOLD) * 100);
  return (
    <div>
      <p className="mb-2 text-sm" aria-live="polite">
        {remaining > 0 ? t(dict.cart.progress, { amount: formatPrice(remaining, locale) }) : dict.cart.progressDone}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-ligne" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label={dict.cart.shipping}>
        <motion.div className="h-full rounded-full bg-cognac" initial={false} animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
      </div>
    </div>
  );
}

/** Champ « code promo ». Le code est vérifié par le serveur ; aucun code n'est suggéré à l'écran. */
export function PromoForm({ email }: { email?: string }) {
  const { promo, totals, applyPromo, removePromo } = useCart();
  const { locale, dict } = useI18n();
  const c = dict.cart;
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (checking) return;
    setChecking(true);
    setError(null);
    const result = await applyPromo(code, email);
    setChecking(false);
    if (result.ok) {
      setCode('');
      return;
    }
    const messages = {
      unknown: c.promoUnknown,
      expired: c.promoExpired,
      used: c.promoUsed,
      email: c.promoEmail,
      min: t(c.promoMin, { amount: formatPrice(result.minSubtotal ?? 0, locale) }),
      tooMany: c.promoTooMany,
      error: dict.common.error,
    };
    setError(messages[result.reason]);
  }

  if (promo) {
    const belowMin = totals.promoCode === null;
    return (
      <div className={`rounded-lg px-4 py-3 text-sm ${belowMin ? 'bg-cognac/10' : 'bg-olive/10'}`}>
        <div className="flex items-center justify-between gap-3">
          <span>
            {belowMin ? '' : `${t(c.promoOk, { percent: promo.percent })} `}
            <strong className="font-medium" dir="ltr">
              {belowMin ? promo.code : `(${promo.code})`}
            </strong>
          </span>
          <button type="button" className="lien min-h-[44px] shrink-0" onClick={removePromo}>
            {c.removePromo}
          </button>
        </div>
        <p className="text-xs text-olive-dark">
          {belowMin ? t(c.promoMin, { amount: formatPrice(promo.minSubtotal, locale) }) : t(c.promoUntil, { date: formatDate(promo.expiresAt, locale) })}
        </p>
      </div>
    );
  }
  return (
    // Pas de <form> ici : ce bloc est aussi placé dans le formulaire de commande,
    // et un formulaire imbriqué serait ignoré par le navigateur.
    <div className="space-y-2">
      <label htmlFor="code-promo" className="etiquette">
        {c.promo}
      </label>
      <div className="flex gap-2">
        <input
          id="code-promo"
          className="champ uppercase placeholder:normal-case"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError(null);
          }}
          placeholder={c.promoPlaceholder}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'promo-erreur' : undefined}
          maxLength={30}
          dir="ltr"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void submit();
            }
          }}
        />
        <button type="button" onClick={() => void submit()} disabled={checking || !code.trim()} aria-busy={checking} className="btn-contour shrink-0 px-5">
          {checking ? c.promoChecking : c.apply}
        </button>
      </div>
      {error && (
        <p id="promo-erreur" role="alert" className="text-sm text-[#9B2C1F]">
          {error}
        </p>
      )}
    </div>
  );
}

export function TotalsTable() {
  const { totals } = useCart();
  const { locale, dict } = useI18n();
  const row = (label: string, value: string, strong = false) => (
    <div className={`flex justify-between ${strong ? 'border-t border-ligne pt-3 text-lg font-medium' : 'text-sm'}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
  return (
    <dl className="space-y-2">
      {row(dict.cart.subtotal, formatPrice(totals.subtotal, locale))}
      {totals.discount > 0 && row(dict.cart.discount, `-${formatPrice(totals.discount, locale)}`)}
      {row(dict.cart.shipping, totals.shipping === 0 ? dict.cart.free : formatPrice(totals.shipping, locale))}
      {row(dict.cart.total, formatPrice(totals.total, locale), true)}
    </dl>
  );
}

/** Mène à la page de commande (coordonnées, adresse et choix du paiement). */
export function CheckoutButton({ onNavigate }: { onNavigate?: () => void }) {
  const { items } = useCart();
  const { locale, dict } = useI18n();
  if (items.length === 0) return null;
  return (
    <Link href={`/${locale}/commande`} onClick={onNavigate} className="btn-primaire w-full">
      {dict.cart.checkout}
    </Link>
  );
}
