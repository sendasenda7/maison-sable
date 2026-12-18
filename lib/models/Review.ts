import mongoose, { Schema, type Model } from 'mongoose';

/** Avis d'un client sur un produit qu'il a acheté (un seul avis par client et par produit). */
const ReviewSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    author: { type: String, required: true, trim: true, maxlength: 60 }, // « Prénom N. »
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    body: { type: String, required: true, trim: true, maxlength: 1500 },
    locale: { type: String, default: 'fr' },
    status: { type: String, enum: ['publie', 'masque'], default: 'publie', index: true },
  },
  { timestamps: true },
);
ReviewSchema.index({ product: 1, user: 1 }, { unique: true });

export type ReviewDoc = {
  _id: mongoose.Types.ObjectId;
  product: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  author: string;
  rating: number;
  title: string;
  body: string;
  locale: string;
  status: 'publie' | 'masque';
  createdAt: Date;
};

export const Review: Model<ReviewDoc> = (mongoose.models.Review as Model<ReviewDoc>) || mongoose.model<ReviewDoc>('Review', ReviewSchema);
