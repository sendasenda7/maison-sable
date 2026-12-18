'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { useCart } from '../providers/CartProvider';
import { useI18n } from '../providers/I18nProvider';
import { FreeShippingBar, PromoForm, TotalsTable } from '../cart/CartSummary';
import { Skeleton } from '../ui/Skeleton';
import { formatPrice, t } from '@/lib/i18n/format';
import { intlLocale } from '@/lib/i18n/config';
import { SHIPPING_COUNTRIES, type PaymentMethod } from '@/lib/catalog';

type SavedAddress = { id: string; label: string; fullName: string; line1: string; line2: string; postalCode: string; city: string; country: string; phone: string; isDefault: boolean };

const emptyForm = { email: '', fullName: '', phone: '', line1: '', line2: '', postalCode: '', city: '', country: 'FR' };

export function CheckoutForm() {
  const { items, totals, removePromo } = useCart();
  const { locale, dict } = useI18n();
  const c = dict.checkout;
  const { data: session } = useSession();
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [method, setMethod] = useState<PaymentMethod>('carte');
  const [saved, setSaved] = useState<SavedAddress[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const countryName = new Intl.DisplayNames([intlLocale[locale]], { type: 'region' });

  useEffect(() => setReady(true), []);

  // Client connecté : on pré-remplit avec son e-mail et son adresse par défaut.
  useEffect(() => {
    if (!session?.user) return;
    setForm((f) => ({ ...f, email: f.email || session.user.email || '', fullName: f.fullName || session.user.name || '' }));
    fetch('/api/account/addresses')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { addresses?: SavedAddress[] } | null) => {
        const list = data?.addresses ?? [];
        setSaved(list);
        const def = list.find((a) => a.isDefault) ?? list[0];
        if (def) applyAddress(def);
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user]);

  function applyAddress(a: SavedAddress) {
    setForm((f) => ({ ...f, fullName: a.fullName || f.fullName, phone: a.phone || f.phone, line1: a.line1, line2: a.line2, postalCode: a.postalCode, city: a.city, country: a.country }));
  }

  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, color: i.color, quantity: i.quantity })),
          promoCode: totals.promoCode,
          locale,
          paymentMethod: method,
          customer: { email: form.email, fullName: form.fullName, phone: form.phone },
          address: { line1: form.line1, line2: form.line2, postalCode: form.postalCode, city: form.city, country: form.country },
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string; code?: string; reason?: string };
      if (data.code === 'PROMO') {
        // Code refusé au dernier moment (expiré, déjà utilisé, autre adresse) : on le retire et on prévient.
        removePromo();
        setError(data.reason === 'email' ? `${dict.cart.promoEmail} ${dict.cart.promoRemoved}` : dict.cart.promoRemoved);
        setSending(false);
        return;
      }
      if (!res.ok || !data.url) throw new Error(locale === 'fr' && data.error ? data.error : dict.cart.checkoutError);
      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.cart.checkoutError);
      setSending(false);
    }
  }

  if (!ready) {
    return (
      <div className="grid gap-10 lg:grid-cols-12" role="status">
        <Skeleton className="h-[640px] lg:col-span-7" />
        <Skeleton className="h-96 lg:col-span-5" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-20 text-center">
        <p className="font-display text-3xl">{dict.cart.empty}</p>
        <Link href={`/${locale}/collection`} className="btn-primaire">
          {dict.cart.emptyCta}
        </Link>
      </div>
    );
  }

  const field = (key: keyof typeof emptyForm, label: string, opts: { type?: string; autoComplete?: string; required?: boolean; className?: string; dir?: 'ltr'; hint?: string } = {}) => (
    <div className={opts.className}>
      <label htmlFor={`co-${key}`} className="etiquette">
        {label}
        {opts.required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={`co-${key}`}
        type={opts.type ?? 'text'}
        className="champ"
        value={form[key]}
        onChange={set(key)}
        required={opts.required}
        autoComplete={opts.autoComplete}
        dir={opts.dir}
        aria-describedby={opts.hint ? `co-${key}-aide` : undefined}
      />
      {opts.hint && (
        <p id={`co-${key}-aide`} className="mt-1.5 text-xs text-olive-dark">
          {opts.hint}
        </p>
      )}
    </div>
  );

  const methods: { id: PaymentMethod; title: string; text: string; icon: React.ReactNode }[] = [
    {
      id: 'carte',
      title: c.card,
      text: c.cardText,
      icon: (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <rect x="3" y="5.5" width="18" height="13" rx="2" />
          <path d="M3 10h18M7 15h3" />
        </svg>
      ),
    },
    {
      id: 'livraison',
      title: c.cod,
      text: c.codText,
      icon: (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
          <circle cx="7" cy="17.5" r="1.5" />
          <circle cx="17" cy="17.5" r="1.5" />
        </svg>
      ),
    },
  ];

  return (
    <form onSubmit={submit} className="grid gap-12 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-7">
        {!session?.user && (
          <p className="rounded-lg bg-creme px-4 py-3 text-sm">
            {c.loginHint}{' '}
            <Link href={`/${locale}/connexion?callbackUrl=/${locale}/commande`} className="lien font-medium">
              {dict.auth.loginCta}
            </Link>
          </p>
        )}

        <fieldset className="space-y-5">
          <legend className="mb-4 font-display text-3xl">{c.contact}</legend>
          <div className="grid gap-5 md:grid-cols-2">
            {field('email', c.email, { type: 'email', autoComplete: 'email', required: true, dir: 'ltr', className: 'md:col-span-2' })}
            {field('fullName', c.fullName, { autoComplete: 'name', required: true })}
            {field('phone', c.phone, { type: 'tel', autoComplete: 'tel', required: method === 'livraison', dir: 'ltr', hint: method === 'livraison' ? c.phoneHint : undefined })}
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="mb-4 font-display text-3xl">{c.delivery}</legend>
          {saved.length > 0 && (
            <div>
              <label htmlFor="co-saved" className="etiquette">
                {c.savedAddress}
              </label>
              <select
                id="co-saved"
                className="champ"
                defaultValue={(saved.find((a) => a.isDefault) ?? saved[0]).id}
                onChange={(e) => {
                  const a = saved.find((x) => x.id === e.target.value);
                  if (a) applyAddress(a);
                }}
              >
                {saved.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label || a.fullName} — {a.line1}, {a.city}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            {field('line1', dict.account.line1, { autoComplete: 'address-line1', required: true, className: 'md:col-span-2' })}
            {field('line2', dict.account.line2, { autoComplete: 'address-line2', className: 'md:col-span-2' })}
            {field('postalCode', dict.account.postalCode, { autoComplete: 'postal-code', required: true })}
            {field('city', dict.account.city, { autoComplete: 'address-level2', required: true })}
            <div className="md:col-span-2">
              <label htmlFor="co-country" className="etiquette">
                {dict.account.country} <span aria-hidden="true">*</span>
              </label>
              <select id="co-country" className="champ" value={form.country} onChange={set('country')} autoComplete="country">
                {SHIPPING_COUNTRIES.map((code) => (
                  <option key={code} value={code}>
                    {countryName.of(code)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-4 font-display text-3xl">{c.payment}</legend>
          <div className="grid gap-4 md:grid-cols-2">
            {methods.map((m) => (
              <label
                key={m.id}
                className={`relative flex cursor-pointer gap-4 rounded-card border p-5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cognac ${
                  method === m.id ? 'border-cognac bg-creme shadow-doux' : 'border-ligne hover:border-expresso'
                }`}
              >
                <input type="radio" name="paiement" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="sr-only" />
                <span className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${method === m.id ? 'bg-cognac text-creme' : 'bg-sable'}`}>{m.icon}</span>
                <span>
                  <span className="block font-medium">{m.title}</span>
                  <span className="mt-1 block text-sm text-olive-dark">{m.text}</span>
                </span>
                {method === m.id && <motion.span layoutId="paiement-choisi" className="absolute inset-0 rounded-card ring-2 ring-cognac" aria-hidden="true" />}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="lg:col-span-5" aria-label={c.summary}>
        <div className="carte space-y-6 p-6 md:p-8 lg:sticky lg:top-28">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl">{c.summary}</h2>
            <Link href={`/${locale}/panier`} className="lien text-sm">
              {c.editCart}
            </Link>
          </div>
          <ul className="divide-y divide-ligne">
            {items.map((i) => (
              <li key={i.key} className="flex items-center gap-4 py-3">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-md bg-ligne">
                  <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg">{i.name}</p>
                  <p className="text-sm text-olive-dark">
                    {dict.colors[i.color]} × {i.quantity}
                  </p>
                </div>
                <p className="text-sm tabular-nums">{formatPrice(i.price * i.quantity, locale)}</p>
              </li>
            ))}
          </ul>
          <FreeShippingBar />
          <PromoForm email={form.email} />
          <TotalsTable />
          {error && (
            <p role="alert" className="rounded-lg bg-[#9B2C1F]/10 px-4 py-3 text-sm text-[#7A2318]">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primaire w-full" disabled={sending} aria-busy={sending}>
            {sending ? c.sending : t(method === 'carte' ? c.payOnline : c.placeOrder, { total: formatPrice(totals.total, locale) })}
          </button>
          {method === 'carte' && <p className="text-xs text-olive-dark">{dict.cart.testNotice}</p>}
          <p className="text-xs text-olive-dark">{c.legal}</p>
        </div>
      </aside>
    </form>
  );
}
