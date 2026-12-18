import 'server-only';
import { trusted } from 'mongoose';
import { connectDB } from './db';
import { Product, type ProductDoc } from './models/Product';
import { CATEGORIES, COLOR_CODES, LEATHERS, PAGE_SIZE, type Category, type ColorCode, type Leather } from './catalog';
import { pick, type Locale } from './i18n/config';

export type ProductVariant = { color: ColorCode; stock: number; images: string[] };

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: Category;
  isNewArrival: boolean;
  variants: ProductVariant[];
};

export type ProductDetail = ProductCardData & {
  description: string;
  care: string;
  leather: Leather;
  dimensions: { width?: number; height?: number; depth?: number; weight?: number };
};

function toCard(p: ProductDoc, locale: Locale): ProductCardData {
  return {
    id: String(p._id),
    slug: p.slug,
    name: pick(p.name, locale),
    price: p.price,
    category: p.category as Category,
    isNewArrival: !!p.isNewArrival,
    variants: (p.variants ?? []).map((v) => ({ color: v.color as ColorCode, stock: v.stock, images: [...v.images] })),
  };
}

function toDetail(p: ProductDoc, locale: Locale): ProductDetail {
  return {
    ...toCard(p, locale),
    description: pick(p.description, locale),
    care: pick(p.care, locale),
    leather: p.leather as Leather,
    dimensions: {
      width: p.dimensions?.width ?? undefined,
      height: p.dimensions?.height ?? undefined,
      depth: p.dimensions?.depth ?? undefined,
      weight: p.dimensions?.weight ?? undefined,
    },
  };
}

export type CatalogQuery = {
  q?: string;
  categorie?: Category;
  couleurs: ColorCode[];
  cuirs: Leather[];
  min?: number;
  max?: number;
  tri: 'nouveautes' | 'prix-asc' | 'prix-desc';
  page: number;
};

const asArray = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? v.split(',') : []);

/** Lit et nettoie les paramètres d'URL du catalogue (tout ce qui est inconnu est ignoré). */
export function parseCatalogParams(sp: Record<string, string | string[] | undefined>): CatalogQuery {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]?.[0] : (sp[k] as string | undefined));
  const cat = one('categorie');
  const num = (k: string) => {
    const n = Number(one(k));
    return Number.isFinite(n) && n >= 0 && n <= 100000 ? n : undefined;
  };
  const tri = one('tri');
  const page = Math.max(1, Math.min(100, Number(one('page')) || 1));
  return {
    q: one('q')?.trim().slice(0, 60) || undefined,
    categorie: (CATEGORIES as readonly string[]).includes(cat ?? '') ? (cat as Category) : undefined,
    couleurs: asArray(sp.couleur).filter((c): c is ColorCode => (COLOR_CODES as string[]).includes(c)),
    cuirs: asArray(sp.cuir).filter((c): c is Leather => (LEATHERS as readonly string[]).includes(c)),
    min: num('min'),
    max: num('max'),
    tri: tri === 'prix-asc' || tri === 'prix-desc' ? tri : 'nouveautes',
    page,
  };
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listProducts(query: CatalogQuery, locale: Locale) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (query.categorie) filter.category = query.categorie;
  if (query.couleurs.length) filter['variants.color'] = trusted({ $in: query.couleurs });
  if (query.cuirs.length) filter.leather = trusted({ $in: query.cuirs });
  if (query.min !== undefined || query.max !== undefined) {
    filter.price = trusted({
      ...(query.min !== undefined ? { $gte: Math.round(query.min * 100) } : {}),
      ...(query.max !== undefined ? { $lte: Math.round(query.max * 100) } : {}),
    });
  }
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ 'name.fr': rx }, { 'name.en': rx }, { 'name.ar': rx }, { [`description.${locale}`]: rx }];
  }
  const sort: Record<string, 1 | -1> =
    query.tri === 'prix-asc' ? { price: 1 } : query.tri === 'prix-desc' ? { price: -1 } : { isNewArrival: -1, createdAt: -1 };

  // Le filtre est construit uniquement avec des valeurs validées ci-dessus.
  // Nos propres opérateurs sont marqués « trusted » pour passer la protection sanitizeFilter.
  const [docs, total] = await Promise.all([
    Product.find(filter)
      .sort(sort)
      .skip((query.page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean<ProductDoc[]>(),
    Product.countDocuments(filter),
  ]);
  return { items: docs.map((d) => toCard(d, locale)), total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getNewArrivals(locale: Locale, limit = 8) {
  await connectDB();
  const docs = await Product.find({ isNewArrival: true }).sort({ createdAt: -1 }).limit(limit).lean<ProductDoc[]>();
  return docs.map((d) => toCard(d, locale));
}

export async function getProductBySlug(slug: string, locale: Locale) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  await connectDB();
  const doc = await Product.findOne({ slug }).lean<ProductDoc>();
  return doc ? toDetail(doc, locale) : null;
}

export async function getSimilarProducts(product: ProductDetail, locale: Locale, limit = 4) {
  await connectDB();
  const docs = await Product.find({ category: product.category, slug: trusted({ $ne: product.slug }) })
    .limit(limit)
    .lean<ProductDoc[]>();
  return docs.map((d) => toCard(d, locale));
}

export async function getCategoryCounts(): Promise<Record<Category, number>> {
  await connectDB();
  const rows = await Product.aggregate<{ _id: Category; n: number }>([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const r of rows) counts[r._id] = r.n;
  return counts;
}

export async function getAllSlugs() {
  await connectDB();
  return Product.find({}, { slug: 1, updatedAt: 1 }).lean<{ slug: string; updatedAt?: Date }[]>();
}

export const totalStock = (p: { variants: { stock: number }[] }) => p.variants.reduce((s, v) => s + v.stock, 0);

/** Produits d'une liste de favoris, dans l'ordre où le client les a ajoutés. */
export async function getProductsBySlugs(slugs: string[], locale: Locale) {
  const clean = [...new Set(slugs.filter((s) => /^[a-z0-9-]{1,80}$/.test(s)))].slice(0, 60);
  if (clean.length === 0) return [];
  await connectDB();
  const docs = await Product.find({ slug: trusted({ $in: clean }) }).lean<ProductDoc[]>();
  const bySlug = new Map(docs.map((d) => [d.slug, toCard(d, locale)]));
  return clean.map((s) => bySlug.get(s)).filter((p): p is ProductCardData => Boolean(p));
}
