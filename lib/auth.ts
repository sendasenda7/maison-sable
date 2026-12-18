import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { connectDB } from './db';
import { User } from './models/User';
import { loginSchema } from './validation';
import { rateLimit } from './rate-limit';

// Hash factice : on compare quand même un mot de passe quand l'e-mail n'existe pas,
// pour que le temps de réponse ne révèle pas quels e-mails sont inscrits.
const DUMMY_HASH = '$2a$12$3Wm/OqSeC6Bcah3KPKaXlu.0SwZWNIxNzXvBrtUFu3KFVq8vNmTgO';

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: '/fr/connexion' },
  providers: [
    CredentialsProvider({
      name: 'E-mail',
      credentials: { email: { type: 'email' }, password: { type: 'password' } },
      async authorize(credentials, req) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const ip = (req?.headers?.['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ?? 'inconnu';
        const limit = rateLimit(`login:${ip}:${email}`, 5, 10 * 60 * 1000);
        if (!limit.ok) throw new Error('TOO_MANY');

        await connectDB();
        const user = await User.findOne({ email }).select('+passwordHash').lean();
        const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !valid) return null;

        return { id: String(user._id), name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: 'client' | 'admin' }).role ?? 'client';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as 'client' | 'admin') ?? 'client';
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
