import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import { saveMailbox } from '#/db/mailboxes';
import { requireCurrentAccount } from '#/lib/authz';
import { encryptSecret } from '#/lib/crypto';
import { exchangeGmailCode, gmailAccessToken, gmailProfile, startGmailWatch } from '#/lib/gmail';
import { seedInitialForwardingIdentity } from '#/lib/email-processor';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const account = await requireCurrentAccount();
  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const cookieStore = await cookies();
  const expectedState = cookieStore.get('pamphlet_gmail_oauth_state')?.value;
  cookieStore.delete('pamphlet_gmail_oauth_state');
  if (!code || !state || state !== expectedState) return NextResponse.redirect(new URL('/?gmail=invalid-state', request.url));
  try {
    const refreshToken = await exchangeGmailCode(code);
    const encryptedRefreshToken = encryptSecret(refreshToken);
    const accessToken = await gmailAccessToken(encryptedRefreshToken);
    const [profile, watch] = await Promise.all([gmailProfile(accessToken), startGmailWatch(accessToken)]);
    if (!profile.emailAddress) throw new Error('Gmail did not return the mailbox address.');
    await saveMailbox({ accountId: account.id, gmailAddress: profile.emailAddress, encryptedRefreshToken, watchHistoryId: watch.historyId ?? profile.historyId ?? null, watchExpiresAt: watch.expiration ? new Date(Number(watch.expiration)) : null });
    await seedInitialForwardingIdentity(account.id);
    return NextResponse.redirect(new URL('/?gmail=connected', request.url));
  } catch {
    return NextResponse.redirect(new URL('/?gmail=connect-failed', request.url));
  }
}
