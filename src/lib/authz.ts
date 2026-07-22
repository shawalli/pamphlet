import { auth } from '@/auth';
import { findUserByEmail } from '@/db/users';

export async function requireCurrentUser() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    throw new Error('Authentication is required.');
  }

  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error('Authenticated user has not been provisioned.');
  }

  return user;
}

export function assertOwnedByCurrentUser(recordUserId: string, currentUserId: string) {
  if (recordUserId !== currentUserId) {
    throw new Error('You are not authorized to access this record.');
  }
}
