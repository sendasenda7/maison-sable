'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CATEGORIES, COLORS, COLOR_CODES, LEATHERS, type ColorCode } from '@/lib/catalog';
import fr from '@/lib/i18n/dictionaries/fr';

type L = { fr: string; en: string; ar: string };
type Variant = { color: ColorCode; stock: number; images: string[] };
export type ProductFormValues = {
  slug: string;
  name: L;
  description: L;
  care: L;
  category: (typeof CATEGORIES)[number];
  leather: (typeof LEATHERS)[number];
  price: number; // centimes
  variants: Variant[];
  dimensions: { width?: number; height?: number; depth?: number; weight?: number };
  isNewArrival: boolean;
};

const emptyL = { fr: '', en: '', ar: '' };
export const emptyProduct: ProductFormValues = {
  slug: '',
  name: { ...emptyL },
  description: { ...emptyL },
  care: { ...emptyL },
  category: 'sacs',
  leather: 'lisse',
  price: 0,
  variants: [{ color: 'cognac', stock: 0, images: [] }],
  dimensions: {},
  isNewArrival: true,
};

const langs = [
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
] as const;

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

export function ProductForm({ initial, id }: { initial: ProductFormValues; id?: string }) {
  const router = useRouter();
  const [v, setV] = useState<ProductFormValues>(initial);
  const [priceInput, setPriceInput] = useState(initial.price ? (initial.price / 100).toFixed(2) : '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);

  const setL = (field: 'name' | 'description' | 'care', lang: keyof L, value: string) =>
    setV((p) => ({ ...p, [field]: { ...p[field], [lang]: value }, ...(field === 'name' && lang === 'fr' && !id ? { slug: slugify(value) } : {}) }));
  const setVariant = (i: number, patch: Partial<Variant>) => setV((p) => ({ ...p, variants: p.variants.map((x, n) => (n === i ? { ...x, ...patch } : x)) }));

  async function upload(i: number, files: FileList | null) {
    if (!files?.length) return;
    setUploading(i);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append('file', file);
        const res = await fetch('/api/admin/upload', { method: 'POST', body });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) throw new Error(data.error ?? 'Envoi de l’image impossible.');
        setV((p) => ({ ...p, variants: p.variants.map((x, n) => (n === i ? { ...x, images: [...x.images, data.url!] } : x)) }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Envoi de l’image impossible.');
    } finally {
      setUploading(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const price = Math.round(Number(priceInput.replace(',', '.')) * 100);
    const payload = { ...v, price: Number.isFinite(price) ? price : 0 };
    const res = await fetch(id ? `/api/admin/products/${id}` : '/api/admin/products', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setSaving(false);
    if (!res.ok) {
      setError(data.error ?? 'Enregistrement impossible.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    router.push('/admin/produits');
    router.refresh();
  }

  const num = (key: keyof ProductFormValues['dimensions'], label: string) => (
    <div>
      <label htmlFor={`dim-${key}`} className="etiquette">
        {label}
      </label>
      <input
        id={`dim-${key}`}
        type="number"
        min={0}
        step="0.5"
        className="champ"
        value={v.dimensions[key] ?? ''}
        onChange={(e) => setV((p) => ({ ...p, dimensions: { ...p.dimensions, [key]: e.target.value === '' ? undefined : Number(e.target.value) } }))}
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-8">
      {error && (
        <p role="alert" className="rounded-lg bg-[#9B2C1F]/10 px-4 py-3 text-[#7A2318]">
          {error}
        </p>
      )}

      <section className="rounded-card border border-ligne bg-white p-6">
        <h2 className="mb-5 font-display text-2xl">Textes (3 langues)</h2>
        <div className="grid gap-6 lg:grid-cols-3">
          {langs.map((l) => (
            <fieldset key={l.code} className="space-y-4" dir={l.dir} lang={l.code}>
              <legend className="mb-2 text-sm font-medium">{l.label}</legend>
              <div>
                <label htmlFor={`name-${l.code}`} className="etiquette">
                  Nom
                </label>
                <input id={`name-${l.code}`} className="champ" required maxLength={80} value={v.name[l.code]} onChange={(e) => setL('name', l.code, e.target.value)} />
              </div>
              <div>
                <label htmlFor={`desc-${l.code}`} className="etiquette">
                  Description
                </label>
                <textarea id={`desc-${l.code}`} className="champ py-3" rows={5} required maxLength={2000} value={v.description[l.code]} onChange={(e) => setL('description', l.code, e.target.value)} />
              </div>
              <div>
                <label htmlFor={`care-${l.code}`} className="etiquette">
                  Guide d’entretien
                </label>
                <textarea id={`care-${l.code}`} className="champ py-3" rows={3} required maxLength={1000} value={v.care[l.code]} onChange={(e) => setL('care', l.code, e.target.value)} />
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <section className="grid gap-6 rounded-card border border-ligne bg-white p-6 md:grid-cols-2 xl:grid-cols-4">
        <h2 className="font-display text-2xl md:col-span-2 xl:col-span-4">Caractéristiques</h2>
        <div>
          <label htmlFor="slug" className="etiquette">
            Adresse (slug)
          </label>
          <input id="slug" className="champ" required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={v.slug} onChange={(e) => setV((p) => ({ ...p, slug: slugify(e.target.value) }))} />
        </div>
        <div>
          <label htmlFor="price" className="etiquette">
            Prix (€ TTC)
          </label>
          <input id="price" className="champ" required inputMode="decimal" value={priceInput} onChange={(e) => setPriceInput(e.target.value)} placeholder="195.00" />
        </div>
        <div>
          <label htmlFor="category" className="etiquette">
            Catégorie
          </label>
          <select id="category" className="champ" value={v.category} onChange={(e) => setV((p) => ({ ...p, category: e.target.value as ProductFormValues['category'] }))}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {fr.categories[c]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="leather" className="etiquette">
            Cuir
          </label>
          <select id="leather" className="champ" value={v.leather} onChange={(e) => setV((p) => ({ ...p, leather: e.target.value as ProductFormValues['leather'] }))}>
            {LEATHERS.map((l) => (
              <option key={l} value={l}>
                {fr.leathers[l]}
              </option>
            ))}
          </select>
        </div>
        {num('width', 'Largeur (cm)')}
        {num('height', 'Hauteur (cm)')}
        {num('depth', 'Profondeur (cm)')}
        {num('weight', 'Poids (g)')}
        <label className="flex min-h-[44px] items-center gap-3 md:col-span-2">
          <input type="checkbox" className="h-5 w-5 accent-cognac" checked={v.isNewArrival} onChange={(e) => setV((p) => ({ ...p, isNewArrival: e.target.checked }))} />
          Afficher dans les nouveautés
        </label>
      </section>

      <section className="rounded-card border border-ligne bg-white p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Couleurs, stock et images</h2>
          <button
            type="button"
            className="btn-contour"
            disabled={v.variants.length >= 6}
            onClick={() => {
              const free = COLOR_CODES.find((c) => !v.variants.some((x) => x.color === c)) ?? 'cognac';
              setV((p) => ({ ...p, variants: [...p.variants, { color: free, stock: 0, images: [] }] }));
            }}
          >
            Ajouter une couleur
          </button>
        </div>
        <ul className="space-y-6">
          {v.variants.map((variant, i) => (
            <li key={i} className="rounded-lg border border-ligne p-4">
              <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
                <div>
                  <label htmlFor={`color-${i}`} className="etiquette">
                    Couleur
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="h-8 w-8 shrink-0 rounded-full border border-ligne" style={{ background: COLORS[variant.color] }} aria-hidden="true" />
                    <select id={`color-${i}`} className="champ" value={variant.color} onChange={(e) => setVariant(i, { color: e.target.value as ColorCode })}>
                      {COLOR_CODES.map((c) => (
                        <option key={c} value={c}>
                          {fr.colors[c]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor={`stock-${i}`} className="etiquette">
                    Stock
                  </label>
                  <input id={`stock-${i}`} type="number" min={0} className="champ" value={variant.stock} onChange={(e) => setVariant(i, { stock: Math.max(0, Number(e.target.value) || 0) })} />
                </div>
                <button
                  type="button"
                  className="min-h-[48px] text-sm text-[#9B2C1F] underline-offset-4 hover:underline disabled:opacity-40"
                  disabled={v.variants.length === 1}
                  onClick={() => setV((p) => ({ ...p, variants: p.variants.filter((_, n) => n !== i) }))}
                >
                  Retirer cette couleur
                </button>
              </div>
              <div className="mt-4">
                <p className="etiquette">Images (la première est l’image principale)</p>
                <ul className="flex flex-wrap gap-3">
                  {variant.images.map((src) => (
                    <li key={src} className="relative h-24 w-20 overflow-hidden rounded-lg bg-ligne">
                      <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                      <button
                        type="button"
                        aria-label="Retirer l’image"
                        className="absolute end-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-creme text-sm shadow"
                        onClick={() => setVariant(i, { images: variant.images.filter((x) => x !== src) })}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                  <li>
                    <label className="flex h-24 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-olive text-center text-xs hover:bg-sable">
                      {uploading === i ? 'Envoi…' : '+ Ajouter'}
                      <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => upload(i, e.target.files)} disabled={uploading !== null} />
                    </label>
                  </li>
                </ul>
                <p className="mt-2 text-xs text-olive-dark">JPEG, PNG ou WebP, 2 Mo maximum par image.</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex gap-3">
        <button type="submit" className="btn-primaire" disabled={saving || uploading !== null}>
          {saving ? 'Enregistrement…' : id ? 'Enregistrer les modifications' : 'Créer le produit'}
        </button>
        <button type="button" className="btn-contour" onClick={() => router.push('/admin/produits')}>
          Annuler
        </button>
      </div>
    </form>
  );
}
