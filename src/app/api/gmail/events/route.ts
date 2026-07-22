import { findMailboxByGmailAddress } from '#/db/mailboxes';
import { processMailboxHistory } from '#/lib/email-processor';
import { logger } from '#/lib/logger';
import { verifyPubSubOidc } from '#/lib/pubsub';

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  if (!(await verifyPubSubOidc(request))) return new NextResponse('Unauthorized', { status: 401 });
  try {
    const body = await request.json() as { message?: { data?: string } };
    if (!body.message?.data) return new NextResponse('Bad Request', { status: 400 });
    const event = JSON.parse(Buffer.from(body.message.data, 'base64').toString('utf8')) as { emailAddress?: string; historyId?: string };
    if (!event.emailAddress) return new NextResponse('Bad Request', { status: 400 });
    const mailbox = await findMailboxByGmailAddress(event.emailAddress);
    if (!mailbox) return NextResponse.json({ ignored: true });
    await processMailboxHistory(mailbox, event.historyId);
    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error('Gmail Pub/Sub event processing failed.', { error });
    return new NextResponse('Retry later', { status: 500 });
  }
}
