import mongoose, { Schema, type Model } from 'mongoose';
import { CATEGORIES, COLOR_CODES, LEATHERS } from '../catalog';

const localized = {
  fr: { type: String, required: true, trim: true },
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const VariantSchema = new Schema(
  {
    color: { type: String, enum: COLOR_CODES, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    images: { type: [String], default: [] },
  },
  { _id: false },
);

const ProductSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: localized,
    description: localized,
    care: localized,
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    leather: { type: String, enum: LEATHERS, required: true },
    price: { type: Number, required: true, min: 0 }, // centimes
    variants: {
      type: [VariantSchema],
      validate: [(v: unknown[]) => v.length > 0, 'Au moins une couleur est requise.'],
    },
    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
      weight: Number,
    },
    isNewArrival: { type: Boolean, default: false },
  },
  { timestamps: true },
);

ProductSchema.index({ 'variants.color': 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ createdAt: -1 });

type Localized = { fr: string; en: string; ar: string };
export type ProductDoc = {
  _id: mongoose.Types.ObjectId;
  slug: string;
  name: Localized;
  description: Localized;
  care: Localized;
  category: string;
  leather: string;
  price: number;
  variants: { color: string; stock: number; images: string[] }[];
  dimensions?: { width?: number | null; height?: number | null; depth?: number | null; weight?: number | null } | null;
  isNewArrival?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

export const Product: Model<ProductDoc> =
  (mongoose.models.Product as Model<ProductDoc>) || mongoose.model<ProductDoc>('Product', ProductSchema);
