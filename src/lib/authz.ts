import { auth } from '#/auth';
import { findAccountByAuthEmail } from '#/db/accounts';

export async function requireCurrentAccount() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    throw new Error('Authentication is required.');
  }

  const account = await findAccountByAuthEmail(email);

  if (!account) {
    throw new Error('Authenticated account has not been provisioned.');
  }

  return account;
}

export function assertOwnedByCurrentAccount(recordAccountId: string, currentAccountId: string) {
  if (recordAccountId !== currentAccountId) {
    throw new Error('You are not authorized to access this record.');
  }
}
