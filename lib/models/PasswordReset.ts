import mongoose, { Schema, type Model } from 'mongoose';

/**
 * Demande de réinitialisation de mot de passe.
 * Seule l'empreinte SHA-256 du jeton est stockée : une fuite de la base ne permet pas
 * de réutiliser les liens. MongoDB supprime automatiquement les demandes expirées (index TTL).
 */
const PasswordResetSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

type PasswordResetDoc = { user: mongoose.Types.ObjectId; tokenHash: string; expiresAt: Date };

export const PasswordReset: Model<PasswordResetDoc> =
  (mongoose.models.PasswordReset as Model<PasswordResetDoc>) || mongoose.model<PasswordResetDoc>('PasswordReset', PasswordResetSchema);
