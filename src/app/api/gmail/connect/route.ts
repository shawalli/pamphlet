import { randomUUID } from 'node:crypto';

import { requireCurrentAccount } from '#/lib/authz';
import { gmailAuthorizationUrl } from '#/lib/gmail';

import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  await requireCurrentAccount();
  const state = randomUUID();
  const cookieStore = await cookies();
  cookieStore.set('pamphlet_gmail_oauth_state', state, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 600, path: '/' });
  return NextResponse.redirect(gmailAuthorizationUrl(state));
}
