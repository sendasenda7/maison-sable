'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const inDays = (n: number) => new Date(Date.now() + n * 86400_000).toISOString().slice(0, 10);

/** Formulaire de création d'un code promo. */
export function CouponCreateForm() {
  const router = useRouter();
  const [state, setState] = useState<{ status: 'idle' | 'saving' | 'ok' | 'error'; message?: string }>({ status: 'idle' });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const f = new FormData(formEl);
    setState({ status: 'saving' });
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: String(f.get('code') ?? '').trim().toUpperCase(),
        percent: Number(f.get('percent')),
        minSubtotal: Math.round(Number(f.get('min') || 0) * 100),
        expiresAt: String(f.get('expiresAt')),
        maxUses: Number(f.get('maxUses')),
        email: String(f.get('email') ?? '').trim(),
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { code?: string; error?: string };
    if (res.ok) {
      setState({ status: 'ok', message: `Code ${data.code} créé.` });
      formEl.reset();
      router.refresh();
    } else setState({ status: 'error', message: data.error ?? 'Création impossible.' });
  }

  const field = 'champ mt-1';
  return (
    <form onSubmit={onSubmit} className="carte grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-sm">
        Code (vide = généré)
        <input name="code" className={`${field} uppercase`} maxLength={30} pattern="[A-Za-z0-9\-]{4,30}" placeholder="MS-XXXXXX" dir="ltr" />
      </label>
      <label className="text-sm">
        Remise (%)
        <input name="percent" type="number" min={1} max={50} defaultValue={10} required className={field} />
      </label>
      <label className="text-sm">
        Expire le
        <input name="expiresAt" type="date" min={inDays(1)} defaultValue={inDays(30)} required className={field} />
      </label>
      <label className="text-sm">
        Utilisations maximum
        <input name="maxUses" type="number" min={1} max={100000} defaultValue={1} required className={field} />
      </label>
      <label className="text-sm">
        Achat minimum (€)
        <input name="min" type="number" min={0} step="0.01" defaultValue={0} className={field} />
      </label>
      <label className="text-sm">
        Réservé à l’e-mail (facultatif)
        <input name="email" type="email" maxLength={120} className={field} dir="ltr" />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-3">
        <button type="submit" className="btn-primaire" disabled={state.status === 'saving'}>
          {state.status === 'saving' ? 'Création…' : 'Créer le code'}
        </button>
        {state.message && (
          <p role={state.status === 'error' ? 'alert' : 'status'} className={`text-sm ${state.status === 'error' ? 'text-[#9B2C1F]' : 'text-olive-dark'}`}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

export function CouponToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="min-h-[44px] underline-offset-4 hover:underline disabled:opacity-50"
      onClick={async () => {
        setBusy(true);
        const res = await fetch(`/api/admin/coupons/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !active }) });
        setBusy(false);
        if (res.ok) router.refresh();
      }}
    >
      {active ? 'Désactiver' : 'Réactiver'}
    </button>
  );
}
