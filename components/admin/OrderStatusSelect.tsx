'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CARRIERS, CARRIER_KEYS, allowedStatuses, trackingUrl, type Carrier, type OrderStatus, type PaymentMethod } from '@/lib/catalog';
import fr from '@/lib/i18n/dictionaries/fr';

type Props = {
  id: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  label: string;
  carrier?: string | null;
  trackingNumber?: string | null;
};

/**
 * Changement de statut d'une commande.
 * « Expédiée » ouvre un petit formulaire (transporteur + numéro de suivi), envoyé au client par e-mail.
 */
export function OrderStatusSelect({ id, status, paymentMethod, label, carrier, trackingNumber }: Props) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [state, setState] = useState<'idle' | 'saving' | 'ok' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [shipping, setShipping] = useState(false);
  const [form, setForm] = useState<{ carrier: Carrier; trackingNumber: string }>({
    carrier: (carrier as Carrier) || 'colissimo',
    trackingNumber: trackingNumber ?? '',
  });

  async function save(next: OrderStatus, extra?: { carrier: Carrier; trackingNumber: string }) {
    const previous = value;
    setValue(next);
    setState('saving');
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next, ...extra }),
    });
    if (res.ok) {
      setState('ok');
      setMessage(next === 'expediee' || next === 'livree' || next === 'annulee' ? 'Statut mis à jour, client prévenu par e-mail.' : 'Statut mis à jour.');
      setShipping(false);
      router.refresh();
    } else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setValue(previous);
      setMessage(data.error ?? 'Mise à jour impossible.');
      setState('error');
    }
  }

  function onSelect(next: OrderStatus) {
    if (next === 'expediee') {
      setShipping(true);
      setState('idle');
      return;
    }
    if (next === 'annulee' && !window.confirm('Annuler cette commande ? Les articles seront remis en stock et le client prévenu.')) return;
    void save(next);
  }

  const link = trackingUrl(carrier, trackingNumber);

  return (
    <div className="min-w-[200px]">
      <select
        aria-label={label}
        className="champ min-h-[40px] py-1"
        value={shipping ? 'expediee' : value}
        onChange={(e) => onSelect(e.target.value as OrderStatus)}
        disabled={state === 'saving' || value === 'annulee'}
      >
        {/* Seuls les changements autorisés pour ce mode de paiement sont proposés. */}
        {allowedStatuses(status, paymentMethod).map((s) => (
          <option key={s} value={s}>
            {fr.status[s]}
          </option>
        ))}
      </select>

      {(value === 'expediee' || value === 'livree') && carrier && !shipping && (
        <p className="mt-1 text-xs">
          {CARRIERS[carrier as Carrier]?.name ?? carrier}
          {trackingNumber && (
            <>
              {' · '}
              {link ? (
                <a href={link} target="_blank" rel="noopener noreferrer" className="lien">
                  {trackingNumber}
                </a>
              ) : (
                trackingNumber
              )}
            </>
          )}
          {value === 'expediee' && (
            <button type="button" className="lien ms-2" onClick={() => setShipping(true)}>
              Modifier
            </button>
          )}
        </p>
      )}

      {shipping && (
        <form
          className="mt-2 space-y-2 rounded-lg border border-ligne bg-creme p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save('expediee', { carrier: form.carrier, trackingNumber: form.trackingNumber.trim() });
          }}
        >
          <label className="block text-xs">
            Transporteur
            <select className="champ mt-1 min-h-[36px] py-1" value={form.carrier} onChange={(e) => setForm({ ...form, carrier: e.target.value as Carrier })}>
              {CARRIER_KEYS.map((k) => (
                <option key={k} value={k}>
                  {CARRIERS[k].name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs">
            Numéro de suivi {form.carrier === 'coursier' && '(facultatif)'}
            <input
              className="champ mt-1 min-h-[36px] py-1"
              value={form.trackingNumber}
              onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })}
              required={form.carrier !== 'coursier'}
              maxLength={60}
              pattern="[A-Za-z0-9 \-]*"
              dir="ltr"
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-primaire min-h-[36px] px-4 py-1 text-xs" disabled={state === 'saving'}>
              Marquer expédiée
            </button>
            <button type="button" className="lien text-xs" onClick={() => setShipping(false)}>
              Annuler
            </button>
          </div>
        </form>
      )}

      <p aria-live="polite" className={`mt-1 text-xs ${state === 'error' ? 'text-[#9B2C1F]' : 'text-olive-dark'}`}>
        {state === 'saving' ? 'Enregistrement…' : state !== 'idle' ? message : ''}
      </p>
    </div>
  );
}
