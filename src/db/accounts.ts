import { eq } from 'drizzle-orm';

import { getDb } from '#/db/client';
import { accounts } from '#/db/schema';

export async function upsertAccount(input: {
  googleSubject: string;
  authEmail: string;
  displayName?: string | null;
  avatarUrl?: string | null;
}) {
  const db = getDb();
  const [account] = await db
    .insert(accounts)
    .values({
      googleSubject: input.googleSubject,
      authEmail: input.authEmail.toLowerCase(),
      displayName: input.displayName ?? null,
      avatarUrl: input.avatarUrl ?? null,
    })
    .onConflictDoUpdate({
      target: accounts.googleSubject,
      set: {
        authEmail: input.authEmail.toLowerCase(),
        displayName: input.displayName ?? null,
        avatarUrl: input.avatarUrl ?? null,
        updatedAt: new Date(),
      },
    })
    .returning();

  return account;
}

export async function findAccountByAuthEmail(authEmail: string) {
  const db = getDb();
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.authEmail, authEmail.toLowerCase()));

  return account ?? null;
}
