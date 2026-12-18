import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';
import { CARRIER_KEYS, ORDER_STATUSES, PAYMENT_METHODS } from '../catalog';

const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    color: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true }, // centimes, figé au moment de l'achat
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    email: { type: String, lowercase: true, trim: true },
    locale: { type: String, default: 'fr' },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    total: { type: Number, required: true },
    promoCode: { type: String },
    // Vrai quand une utilisation du coupon a été consommée (à rendre si la commande est annulée).
    couponReserved: { type: Boolean, default: false },
    status: { type: String, enum: ORDER_STATUSES, default: 'en_attente', index: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: 'carte' },
    // Jeton secret pour afficher la confirmation d'une commande payée à la livraison.
    accessToken: { type: String, select: false },
    // Vrai quand le stock a été retiré pour cette commande (à remettre en cas d'annulation).
    stockReserved: { type: Boolean, default: false },
    phone: { type: String },
    stripeSessionId: { type: String, unique: true, sparse: true },
    shippingAddress: {
      name: String,
      phone: String,
      line1: String,
      line2: String,
      postalCode: String,
      city: String,
      country: String,
    },
    paidAt: { type: Date },
    // Suivi d'expédition, renseigné par l'admin au passage à « Expédiée ».
    carrier: { type: String, enum: CARRIER_KEYS },
    trackingNumber: { type: String, trim: true, maxlength: 60 },
    shippedAt: { type: Date },
    deliveredAt: { type: Date },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

OrderSchema.index({ createdAt: -1 });

export type OrderDoc = InferSchemaType<typeof OrderSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const Order: Model<OrderDoc> =
  (mongoose.models.Order as Model<OrderDoc>) || mongoose.model<OrderDoc>('Order', OrderSchema);
