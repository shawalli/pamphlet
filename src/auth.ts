import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

import { upsertAccount } from '#/db/accounts';
import { isAllowedGoogleEmail } from '#/lib/allowed-email';
import { logger } from '#/lib/logger';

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
    async signIn({ user, account }) {
      const email = user.email;

      if (!isAllowedGoogleEmail(email) || !email || !account?.providerAccountId) {
        return '/unauthorized';
      }

      try {
        await upsertAccount({
          googleSubject: account.providerAccountId,
          authEmail: email,
          displayName: user.name,
          avatarUrl: user.image,
        });
        return true;
      } catch (error) {
        logger.error('Unable to provision signed-in account.', { error });
        return false;
      }
    },
  },
});
