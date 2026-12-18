import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const AddressSchema = new Schema({
  label: { type: String, trim: true, maxlength: 40 },
  fullName: { type: String, required: true, trim: true, maxlength: 80 },
  line1: { type: String, required: true, trim: true, maxlength: 120 },
  line2: { type: String, trim: true, maxlength: 120 },
  postalCode: { type: String, required: true, trim: true, maxlength: 12 },
  city: { type: String, required: true, trim: true, maxlength: 80 },
  country: { type: String, required: true, trim: true, maxlength: 2 },
  phone: { type: String, trim: true, maxlength: 20 },
  isDefault: { type: Boolean, default: false },
});

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Jamais renvoyé par défaut : il faut le demander explicitement avec .select('+passwordHash').
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['client', 'admin'], default: 'client' },
    addresses: { type: [AddressSchema], default: [] },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: mongoose.Types.ObjectId };

export const User: Model<UserDoc> =
  (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>('User', UserSchema);
