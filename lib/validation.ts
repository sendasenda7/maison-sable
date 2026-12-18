import { z } from 'zod';
import { CARRIER_KEYS, CATEGORIES, COLOR_CODES, LEATHERS, ORDER_STATUSES, PAYMENT_METHODS, SHIPPING_COUNTRIES, type Carrier } from './catalog';
import { locales } from './i18n/config';

// Messages d'erreur Zod en français par défaut.
z.setErrorMap((issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      return { message: issue.received === 'undefined' ? 'Champ obligatoire manquant.' : 'Type de donnée invalide.' };
    case z.ZodIssueCode.too_small:
      return { message: issue.type === 'array' ? 'Liste trop courte.' : 'Valeur trop courte ou trop petite.' };
    case z.ZodIssueCode.too_big:
      return { message: issue.type === 'array' ? 'Liste trop longue.' : 'Valeur trop longue ou trop grande.' };
    case z.ZodIssueCode.invalid_enum_value:
      return { message: 'Valeur non autorisée.' };
    case z.ZodIssueCode.invalid_string:
      return { message: 'Format invalide.' };
    case z.ZodIssueCode.unrecognized_keys:
      return { message: 'Champ inconnu.' };
    default:
      return { message: ctx.defaultError };
  }
});

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Identifiant invalide.');
const email = z.string().trim().toLowerCase().email('Adresse e-mail invalide.').max(120);

const newPassword = z
  .string()
  .min(10, 'Le mot de passe doit faire au moins 10 caractères.')
  .max(100)
  .regex(/[A-Za-z]/, 'Le mot de passe doit contenir une lettre.')
  .regex(/\d/, 'Le mot de passe doit contenir un chiffre.');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nom trop court.').max(80, 'Nom trop long.'),
  email,
  password: newPassword,
  locale: z.enum(locales).optional(),
});

export const forgotPasswordSchema = z.object({ email, locale: z.enum(locales).optional() });

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{40,60}$/, 'Lien invalide ou expiré.'),
  password: newPassword,
});

export const loginSchema = z.object({ email, password: z.string().min(1).max(100) });

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional().default(''),
  fullName: z.string().trim().min(2, 'Nom requis.').max(80),
  line1: z.string().trim().min(3, 'Adresse requise.').max(120),
  line2: z.string().trim().max(120).optional().default(''),
  postalCode: z.string().trim().min(3, 'Code postal invalide.').max(12),
  city: z.string().trim().min(2, 'Ville requise.').max(80),
  country: z.enum(SHIPPING_COUNTRIES, { errorMap: () => ({ message: 'Pays non desservi.' }) }),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[+\d\s().-]*$/, 'Numéro de téléphone invalide.')
    .optional()
    .default(''),
  isDefault: z.boolean().optional().default(false),
});

export const checkoutSchema = z
  .object({
    items: z
      .array(
        z.object({
          productId: objectId,
          color: z.enum(COLOR_CODES as [string, ...string[]]),
          quantity: z.number().int().min(1).max(10),
        }),
      )
      .min(1, 'Le panier est vide.')
      .max(30),
    promoCode: z.string().trim().max(30).optional().nullable(),
    locale: z.enum(locales).default('fr'),
    paymentMethod: z.enum(PAYMENT_METHODS, { errorMap: () => ({ message: 'Choisissez un mode de paiement.' }) }),
    customer: z.object({
      email,
      fullName: z.string().trim().min(2, 'Nom requis.').max(80),
      phone: z
        .string()
        .trim()
        .max(20)
        .regex(/^[+\d\s().-]*$/, 'Numéro de téléphone invalide.')
        .optional()
        .default(''),
    }),
    address: z.object({
      line1: z.string().trim().min(3, 'Adresse requise.').max(120),
      line2: z.string().trim().max(120).optional().default(''),
      postalCode: z.string().trim().min(3, 'Code postal invalide.').max(12),
      city: z.string().trim().min(2, 'Ville requise.').max(80),
      country: z.enum(SHIPPING_COUNTRIES, { errorMap: () => ({ message: 'Pays non desservi.' }) }),
    }),
  })
  // Le livreur doit pouvoir joindre le client pour un paiement à la livraison.
  .refine((d) => d.paymentMethod !== 'livraison' || d.customer.phone.replace(/\D/g, '').length >= 8, {
    message: 'Un numéro de téléphone est obligatoire pour le paiement à la livraison.',
    path: ['customer', 'phone'],
  });

export const newsletterSchema = z.object({ email, locale: z.enum(locales).optional() });

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  subject: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10, 'Message trop court.').max(3000),
  // Champ piège invisible : les robots le remplissent, les humains non.
  website: z.string().max(0).optional().default(''),
});

const localizedText = (max: number) =>
  z.object({
    fr: z.string().trim().min(1, 'Texte français requis.').max(max),
    en: z.string().trim().min(1, 'Texte anglais requis.').max(max),
    ar: z.string().trim().min(1, 'Texte arabe requis.').max(max),
  });

const imagePath = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) => v.startsWith('/images/') || v.startsWith('/uploads/') || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(v),
    'Chemin d’image non autorisé.',
  );

export const productSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Le slug ne doit contenir que des lettres, chiffres et tirets.')
    .max(80),
  name: localizedText(80),
  description: localizedText(2000),
  care: localizedText(1000),
  category: z.enum(CATEGORIES),
  leather: z.enum(LEATHERS),
  price: z.number().int('Prix invalide.').min(100, 'Prix minimum : 1 €.').max(1_000_000),
  variants: z
    .array(
      z.object({
        color: z.enum(COLOR_CODES as [string, ...string[]]),
        stock: z.number().int().min(0).max(10_000),
        images: z.array(imagePath).min(1, 'Ajoutez au moins une image par couleur.').max(8),
      }),
    )
    .min(1, 'Au moins une couleur est requise.')
    .max(6),
  dimensions: z.object({
    width: z.number().min(0).max(500).optional(),
    height: z.number().min(0).max(500).optional(),
    depth: z.number().min(0).max(500).optional(),
    weight: z.number().min(0).max(20000).optional(),
  }),
  isNewArrival: z.boolean().default(false),
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  carrier: z.enum(CARRIER_KEYS as [Carrier, ...Carrier[]]).optional(),
  trackingNumber: z
    .string()
    .trim()
    .max(60)
    .regex(/^[A-Za-z0-9 -]*$/, 'Numéro de suivi : lettres, chiffres, espaces et tirets uniquement.')
    .optional(),
});

export const reviewSchema = z.object({
  productId: objectId,
  rating: z.number().int().min(1, 'Choisissez une note.').max(5),
  title: z.string().trim().min(3, 'Titre trop court.').max(80, 'Titre trop long.'),
  body: z.string().trim().min(10, 'Votre avis doit faire au moins 10 caractères.').max(1500, 'Avis trop long (1 500 caractères maximum).'),
  locale: z.enum(locales).optional(),
});

export const couponCheckSchema = z.object({
  code: z.string().trim().min(1).max(40),
  email: z.string().trim().toLowerCase().email().max(120).optional().or(z.literal('')),
  subtotal: z.number().int().min(0).max(10_000_000).optional(),
});

export const couponCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{4,30}$/, 'Code : 4 à 30 caractères, lettres, chiffres et tirets.')
    .optional()
    .or(z.literal('')),
  percent: z.number().int().min(1, 'Remise entre 1 et 50 %.').max(50, 'Remise entre 1 et 50 %.'),
  minSubtotal: z.number().int().min(0).max(10_000_000).default(0),
  expiresAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)) && Date.parse(v) > Date.now(), 'La date d’expiration doit être dans le futur.'),
  maxUses: z.number().int().min(1).max(100_000).default(1),
  email: z.string().trim().toLowerCase().email('Adresse e-mail invalide.').max(120).optional().or(z.literal('')),
});

export const couponUpdateSchema = z.object({ active: z.boolean() });

export const reviewModerationSchema = z.object({ status: z.enum(['publie', 'masque']) });

export { objectId };

/** Transforme une erreur Zod en message lisible (premier problème rencontré). */
export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Données invalides.';
}
