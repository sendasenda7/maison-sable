'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Publier / masquer / supprimer un avis. */
export function ReviewActions({ id, status }: { id: string; status: 'publie' | 'masque' }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function call(method: 'PATCH' | 'DELETE') {
    if (method === 'DELETE' && !window.confirm('Supprimer définitivement cet avis ?')) return;
    setBusy(true);
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method === 'PATCH' ? JSON.stringify({ status: status === 'publie' ? 'masque' : 'publie' }) : undefined,
    });
    setBusy(false);
    if (res.ok) router.refresh();
    else window.alert(((await res.json().catch(() => ({}))) as { error?: string }).error ?? 'Action impossible.');
  }

  return (
    <div className="flex flex-wrap justify-end gap-4">
      <button type="button" onClick={() => call('PATCH')} disabled={busy} className="min-h-[44px] underline-offset-4 hover:underline disabled:opacity-50">
        {status === 'publie' ? 'Masquer' : 'Publier'}
      </button>
      <button type="button" onClick={() => call('DELETE')} disabled={busy} className="min-h-[44px] text-[#9B2C1F] underline-offset-4 hover:underline disabled:opacity-50">
        Supprimer
      </button>
    </div>
  );
}
