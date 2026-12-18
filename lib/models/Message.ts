import mongoose, { Schema, type Model } from 'mongoose';

const SubscriberSchema = new Schema(
  { email: { type: String, required: true, unique: true, lowercase: true, trim: true }, locale: String },
  { timestamps: true },
);

const ContactSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    email: { type: String, required: true, maxlength: 120 },
    subject: { type: String, required: true, maxlength: 120 },
    message: { type: String, required: true, maxlength: 3000 },
  },
  { timestamps: true },
);

type Subscriber = { email: string; locale?: string };
type Contact = { name: string; email: string; subject: string; message: string };

export const NewsletterSubscriber: Model<Subscriber> =
  (mongoose.models.NewsletterSubscriber as Model<Subscriber>) ||
  mongoose.model<Subscriber>('NewsletterSubscriber', SubscriberSchema);

export const ContactMessage: Model<Contact> =
  (mongoose.models.ContactMessage as Model<Contact>) || mongoose.model<Contact>('ContactMessage', ContactSchema);
