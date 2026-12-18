import mongoose, { Schema, type Model } from 'mongoose';

export const COUPON_KINDS = ['bienvenue', 'newsletter', 'manuel'] as const;

/**
 * Code promo. Les codes de bienvenue sont uniques, envoyés par e-mail, réservés à l'adresse
 * du destinataire et utilisables une seule fois avant leur date d'expiration.
 */
const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 30 },
    percent: { type: Number, required: true, min: 1, max: 50 },
    minSubtotal: { type: Number, default: 0, min: 0 }, // centimes
    expiresAt: { type: Date, required: true },
    maxUses: { type: Number, default: 1, min: 1 },
    uses: { type: Number, default: 0, min: 0 },
    email: { type: String, lowercase: true, trim: true, index: true }, // vide = utilisable par tous
    kind: { type: String, enum: COUPON_KINDS, default: 'manuel' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type CouponDoc = {
  _id: mongoose.Types.ObjectId;
  code: string;
  percent: number;
  minSubtotal: number;
  expiresAt: Date;
  maxUses: number;
  uses: number;
  email?: string | null;
  kind: (typeof COUPON_KINDS)[number];
  active: boolean;
  createdAt: Date;
};

export const Coupon: Model<CouponDoc> = (mongoose.models.Coupon as Model<CouponDoc>) || mongoose.model<CouponDoc>('Coupon', CouponSchema);
