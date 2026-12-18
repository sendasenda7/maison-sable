'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!window.confirm(`Supprimer définitivement « ${name} » ? Cette action est irréversible.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    setBusy(false);
    if (res.ok) router.refresh();
    else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      window.alert(data.error ?? 'La suppression a échoué.');
    }
  }

  return (
    <button type="button" onClick={onDelete} disabled={busy} className="min-h-[44px] text-[#9B2C1F] underline-offset-4 hover:underline disabled:opacity-50">
      {busy ? 'Suppression…' : 'Supprimer'}
    </button>
  );
}
