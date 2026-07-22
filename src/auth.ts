import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

import { upsertUser } from '@/db/users';
import { isAllowedGoogleEmail } from '@/lib/allowed-email';
import { logger } from '@/lib/logger';

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt' },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    }),
  ],
  pages: {
    signIn: '/sign-in',
    error: '/sign-in',
  },
  callbacks: {
    async signIn({ user }) {
      const email = user.email;

      if (!isAllowedGoogleEmail(email) || !email) {
        return '/unauthorized';
      }

      try {
        await upsertUser({ email, name: user.name, image: user.image });
        return true;
      } catch (error) {
        logger.error('Unable to provision signed-in user.', { error });
        return false;
      }
    },
  },
});
