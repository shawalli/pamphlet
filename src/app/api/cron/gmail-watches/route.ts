import { listMailboxesNeedingWatch, updateMailboxHealth } from '#/db/mailboxes';
import { gmailAccessToken, startGmailWatch } from '#/lib/gmail';
import { logger } from '#/lib/logger';

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new NextResponse('Unauthorized', { status: 401 });
  const mailboxes = await listMailboxesNeedingWatch(new Date(Date.now() + 48 * 60 * 60 * 1000));
  let renewed = 0;
  for (const mailbox of mailboxes) {
    try {
      const watch = await startGmailWatch(await gmailAccessToken(mailbox.encryptedRefreshToken));
      await updateMailboxHealth(mailbox.id, { watchHistoryId: watch.historyId ?? mailbox.watchHistoryId, watchExpiresAt: watch.expiration ? new Date(Number(watch.expiration)) : null, syncState: 'healthy', lastError: null });
      renewed += 1;
    } catch (error) {
      logger.error('Gmail watch renewal failed.', { error, mailboxId: mailbox.id });
      await updateMailboxHealth(mailbox.id, { syncState: 'error', lastError: 'Gmail watch renewal failed.' });
    }
  }
  return NextResponse.json({ renewed });
}
