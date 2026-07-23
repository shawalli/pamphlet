import { createEmailSource, createRun, ensureForwardingIdentity, finishRun, listForwardingIdentities, listRoutes, updateMailboxHealth } from '#/db/mailboxes';
import type { MailboxConnection } from '#/db/schema';
import { getEmailApplication, type EphemeralEmail } from '#/lib/email-applications';
import { getGmailMessageMetadata, gmailAccessToken, gmailProfile, listGmailHistory, listRecentGmailMessages } from '#/lib/gmail';
import { logger } from '#/lib/logger';

function headerMap(headers: Array<{ name?: string | null; value?: string | null }> = []) {
  const map = new Map<string, string[]>();
  for (const header of headers) {
    if (!header.name || !header.value) continue;
    const key = header.name.toLowerCase();
    map.set(key, [...(map.get(key) ?? []), header.value]);
  }
  return map;
}

function addressTag(values: string[], gmailAddress: string) {
  const [local, domain] = gmailAddress.toLowerCase().split('@');
  if (!local || !domain) return null;
  for (const value of values) {
    for (const match of value.toLowerCase().matchAll(/[\w.+-]+@[\w.-]+/g)) {
      const [candidateLocal, candidateDomain] = match[0].split('@');
      if (candidateDomain === domain && candidateLocal.startsWith(`${local}+`)) return candidateLocal.slice(local.length + 1);
    }
  }
  return null;
}

function messageId(headers: ReadonlyMap<string, string[]>) {
  const value = headers.get('message-id')?.[0]?.trim();
  return value?.replace(/^<|>$/g, '') ?? null;
}

function receivedAt(internalDate?: string) {
  const milliseconds = internalDate ? Number(internalDate) : NaN;
  return Number.isFinite(milliseconds) ? new Date(milliseconds) : new Date();
}

function redactedError(error: unknown) {
  return error instanceof Error ? error.message.replace(/[A-Za-z0-9_-]{24,}/g, '[redacted]') : 'Unexpected processing error.';
}

async function processMessageBatch(mailbox: MailboxConnection, accessToken: string, messageIds: string[]) {
  const concurrency = 5;
  for (let start = 0; start < messageIds.length; start += concurrency) {
    await Promise.all(messageIds.slice(start, start + concurrency).map(id => processGmailMessage(mailbox, accessToken, id)));
  }
}

export async function processGmailMessage(mailbox: MailboxConnection, accessToken: string, gmailMessageId: string) {
  const message = await getGmailMessageMetadata(accessToken, gmailMessageId);
  if (!message.id) return;
  const headers = headerMap(message.payload?.headers);
  const deliveryHeaders = [...(headers.get('delivered-to') ?? []), ...(headers.get('x-original-to') ?? []), ...(headers.get('to') ?? []), ...(headers.get('cc') ?? [])];
  const tag = addressTag(deliveryHeaders, mailbox.gmailAddress);
  const routes = await listRoutes(mailbox.id);
  const route = tag ? routes.find(item => item.enabled && item.tag === tag.toLowerCase()) : undefined;
  const identities = await listForwardingIdentities(mailbox.accountId);
  // A Gmail UI forward is a new message from the forwarding account, while automatic
  // forwards commonly carry X-Forwarded-* headers. Both are reduced to one label.
  const forwardingHeaders = ['from', 'sender', 'x-forwarded-for', 'x-forwarded-to', 'resent-from'].flatMap(name => headers.get(name) ?? []).join('\n').toLowerCase();
  const forwardedFrom = identities.find(identity => forwardingHeaders.includes(identity.email.toLowerCase()))?.email ?? null;
  const rfcMessageId = messageId(headers);
  const source = await createEmailSource({
    mailboxConnectionId: mailbox.id,
    gmailMessageId: message.id,
    gmailThreadId: message.threadId ?? null,
    rfcMessageId,
    receivedAt: receivedAt(message.internalDate),
    gmailSearchQuery: rfcMessageId ? `rfc822msgid:${rfcMessageId}` : `in:anywhere rfc822msgid:${message.id}`,
    selectedRouteId: route?.id ?? null,
    forwardedFrom,
  });
  if (!source || !route) return;
  const application = getEmailApplication(route.applicationId);
  if (!application || !(await application.enabled(mailbox.accountId))) return;
  const email: EphemeralEmail = { gmailMessageId: message.id, gmailThreadId: message.threadId ?? undefined, receivedAt: receivedAt(message.internalDate), headers };
  const run = await createRun({ sourceId: source.id, applicationId: application.id, handlerVersion: application.handlerVersion, status: 'processing' });
  if (!run) return;
  try {
    await application.handle({ accountId: mailbox.accountId, sourceId: source.id, email });
    await finishRun(run.id, 'succeeded');
  } catch (error) {
    logger.error('Email application processing failed.', { error: redactedError(error), applicationId: application.id, sourceId: source.id });
    await finishRun(run.id, 'failed', redactedError(error));
  }
}

export async function processMailboxHistory(mailbox: MailboxConnection, incomingHistoryId?: string) {
  const accessToken = await gmailAccessToken(mailbox.encryptedRefreshToken);
  const startHistoryId = mailbox.watchHistoryId;
  try {
    const history = startHistoryId ? await listGmailHistory(accessToken, startHistoryId) : null;
    const ids = history?.history?.flatMap(item => item.messagesAdded?.flatMap(added => added.message?.id ? [added.message.id] : []) ?? []) ?? [];
    await processMessageBatch(mailbox, accessToken, [...new Set(ids)]);
    const profile = await gmailProfile(accessToken);
    await updateMailboxHealth(mailbox.id, { watchHistoryId: incomingHistoryId ?? history?.historyId ?? profile.historyId ?? mailbox.watchHistoryId, syncState: 'healthy', lastSyncAt: new Date(), lastError: null });
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status !== 404) {
      await updateMailboxHealth(mailbox.id, { syncState: 'error', lastError: redactedError(error) });
      throw error;
    }
    // Gmail only retains History for a limited window. Recover a bounded set, then reset the cursor.
    const recent = await listRecentGmailMessages(accessToken);
    await processMessageBatch(mailbox, accessToken, (recent.messages ?? []).flatMap(item => item.id ? [item.id] : []));
    const profile = await gmailProfile(accessToken);
    await updateMailboxHealth(mailbox.id, { watchHistoryId: profile.historyId ?? incomingHistoryId ?? null, syncState: 'recovered', lastSyncAt: new Date(), lastError: null });
  }
}

export async function seedInitialForwardingIdentity(accountId: string) {
  await ensureForwardingIdentity(accountId, 'shawn.p.wallis@gmail.com');
}
