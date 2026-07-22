import { eq } from 'drizzle-orm';

import { getDb } from './client';
import { users } from './schema';

export async function upsertUser(input: {
  email: string;
  name?: string | null;
  image?: string | null;
}) {
  const db = getDb();
  const [user] = await db
    .insert(users)
    .values({
      email: input.email.toLowerCase(),
      name: input.name ?? null,
      image: input.image ?? null,
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: input.name ?? null,
        image: input.image ?? null,
        updatedAt: new Date(),
      },
    })
    .returning();

  return user;
}

export async function findUserByEmail(email: string) {
  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()));

  return user ?? null;
}
