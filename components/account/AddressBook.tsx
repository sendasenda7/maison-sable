'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useI18n } from '../providers/I18nProvider';
import { SHIPPING_COUNTRIES } from '@/lib/catalog';
import { intlLocale } from '@/lib/i18n/config';

export type Address = {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2: string;
  postalCode: string;
  city: string;
  country: string;
  phone: string;
  isDefault: boolean;
};

const empty: Omit<Address, 'id'> = { label: '', fullName: '', line1: '', line2: '', postalCode: '', city: '', country: 'FR', phone: '', isDefault: false };

export function AddressBook({ initial }: { initial: Address[] }) {
  const { locale, dict } = useI18n();
  const a = dict.account;
  const [addresses, setAddresses] = useState(initial);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<Omit<Address, 'id'>>(empty);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const countryName = new Intl.DisplayNames([intlLocale[locale]], { type: 'region' });

  function startEdit(addr?: Address) {
    setMessage(null);
    setEditing(addr ? addr.id : 'new');
    setForm(addr ? { ...addr } : { ...empty, isDefault: addresses.length === 0 });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const url = editing === 'new' ? '/api/account/addresses' : `/api/account/addresses/${editing}`;
    const res = await fetch(url, {
      method: editing === 'new' ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = (await res.json().catch(() => ({}))) as { addresses?: Address[]; error?: string };
    setBusy(false);
    if (!res.ok || !data.addresses) {
      setMessage({ type: 'error', text: locale === 'fr' && data.error ? data.error : dict.auth.genericError });
      return;
    }
    setAddresses(data.addresses);
    setEditing(null);
    setMessage({ type: 'ok', text: a.saved });
  }

  async function remove(id: string) {
    if (!window.confirm(a.confirmDelete)) return;
    const res = await fetch(`/api/account/addresses/${id}`, { method: 'DELETE' });
    const data = (await res.json().catch(() => ({}))) as { addresses?: Address[] };
    if (res.ok && data.addresses) {
      setAddresses(data.addresses);
      setMessage({ type: 'ok', text: a.deleted });
    } else setMessage({ type: 'error', text: dict.auth.genericError });
  }

  const field = (key: keyof Omit<Address, 'id' | 'isDefault' | 'country'>, label: string, opts: { required?: boolean; autoComplete?: string; className?: string } = {}) => (
    <div className={opts.className}>
      <label htmlFor={`adr-${key}`} className="etiquette">
        {label}
      </label>
      <input
        id={`adr-${key}`}
        className="champ"
        value={form[key]}
        required={opts.required}
        autoComplete={opts.autoComplete}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
      />
    </div>
  );

  return (
    <div className="mt-10">
      <div aria-live="polite">
        {message && <p className={`mb-6 rounded-lg px-4 py-3 text-sm ${message.type === 'ok' ? 'bg-olive/15' : 'bg-[#9B2C1F]/10 text-[#7A2318]'}`}>{message.text}</p>}
      </div>

      {addresses.length === 0 && editing === null && <p className="carte p-8 text-center">{a.noAddresses}</p>}

      <ul className="grid gap-6 md:grid-cols-2">
        {addresses.map((addr) => (
          <li key={addr.id} className="carte flex flex-col p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-display text-xl">{addr.label || addr.fullName}</p>
              {addr.isDefault && <span className="rounded-full bg-olive px-3 py-1 text-xs text-creme">{a.defaultBadge}</span>}
            </div>
            <address className="not-italic leading-relaxed">
              {addr.fullName}
              <br />
              {addr.line1}
              {addr.line2 && (
                <>
                  <br />
                  {addr.line2}
                </>
              )}
              <br />
              {addr.postalCode} {addr.city}
              <br />
              {countryName.of(addr.country)}
              {addr.phone && (
                <>
                  <br />
                  <span dir="ltr">{addr.phone}</span>
                </>
              )}
            </address>
            <div className="mt-auto flex gap-4 pt-5">
              <button type="button" className="lien min-h-[44px] text-sm" onClick={() => startEdit(addr)}>
                {a.edit}
              </button>
              <button type="button" className="lien min-h-[44px] text-sm" onClick={() => remove(addr.id)}>
                {a.delete}
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing === null && (
        <button type="button" className="btn-primaire mt-8" onClick={() => startEdit()}>
          {a.addAddress}
        </button>
      )}

      <AnimatePresence>
        {editing !== null && (
          <motion.form onSubmit={save} className="carte mt-8 grid gap-5 p-6 md:grid-cols-2 md:p-8" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}>
            <h2 className="font-display text-2xl md:col-span-2">{editing === 'new' ? a.addAddress : a.edit}</h2>
            {field('label', a.label, { className: 'md:col-span-2' })}
            {field('fullName', a.fullName, { required: true, autoComplete: 'name', className: 'md:col-span-2' })}
            {field('line1', a.line1, { required: true, autoComplete: 'address-line1', className: 'md:col-span-2' })}
            {field('line2', a.line2, { autoComplete: 'address-line2', className: 'md:col-span-2' })}
            {field('postalCode', a.postalCode, { required: true, autoComplete: 'postal-code' })}
            {field('city', a.city, { required: true, autoComplete: 'address-level2' })}
            <div>
              <label htmlFor="adr-country" className="etiquette">
                {a.country}
              </label>
              <select id="adr-country" className="champ" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} autoComplete="country">
                {SHIPPING_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {countryName.of(c)}
                  </option>
                ))}
              </select>
            </div>
            {field('phone', a.phone, { autoComplete: 'tel' })}
            <label className="flex min-h-[44px] items-center gap-3 md:col-span-2">
              <input type="checkbox" className="h-5 w-5 accent-cognac" checked={form.isDefault} onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))} />
              {a.isDefault}
            </label>
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className="btn-primaire" disabled={busy}>
                {a.save}
              </button>
              <button type="button" className="btn-contour" onClick={() => setEditing(null)}>
                {a.cancel}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
