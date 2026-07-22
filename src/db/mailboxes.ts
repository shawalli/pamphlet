import { and, eq, lte, or } from 'drizzle-orm';

import { getDb } from '#/db/client';
import { emailApplicationRuns, emailRoutes, emailSources, forwardingIdentities, mailboxConnections } from '#/db/schema';

const normalizeEmail = (value: string) => value.trim().toLowerCase();
export const normalizeTag = (value: string) => value.trim().replace(/^\+/, '').toLowerCase();

export async function findMailbox(id: string, accountId?: string) {
  const db = getDb();
  const where = accountId ? and(eq(mailboxConnections.id, id), eq(mailboxConnections.accountId, accountId)) : eq(mailboxConnections.id, id);
  const [mailbox] = await db.select().from(mailboxConnections).where(where);
  return mailbox ?? null;
}

export async function findMailboxByGmailAddress(gmailAddress: string) {
  const db = getDb();
  const [mailbox] = await db.select().from(mailboxConnections).where(eq(mailboxConnections.gmailAddress, normalizeEmail(gmailAddress)));
  return mailbox ?? null;
}

export async function listMailboxes(accountId: string) {
  return getDb().select().from(mailboxConnections).where(eq(mailboxConnections.accountId, accountId));
}

export async function listMailboxesNeedingWatch(before: Date) {
  return getDb().select().from(mailboxConnections).where(or(lte(mailboxConnections.watchExpiresAt, before), eq(mailboxConnections.syncState, 'error')));
}

export async function saveMailbox(input: { accountId: string; gmailAddress: string; encryptedRefreshToken: string; watchHistoryId?: string | null; watchExpiresAt?: Date | null }) {
  const db = getDb();
  const [mailbox] = await db.insert(mailboxConnections).values({
    accountId: input.accountId,
    gmailAddress: normalizeEmail(input.gmailAddress),
    encryptedRefreshToken: input.encryptedRefreshToken,
    watchHistoryId: input.watchHistoryId ?? null,
    watchExpiresAt: input.watchExpiresAt ?? null,
    syncState: 'connected',
  }).onConflictDoUpdate({
    target: [mailboxConnections.accountId, mailboxConnections.gmailAddress],
    set: { encryptedRefreshToken: input.encryptedRefreshToken, watchHistoryId: input.watchHistoryId ?? null, watchExpiresAt: input.watchExpiresAt ?? null, syncState: 'connected', lastError: null, updatedAt: new Date() },
  }).returning();
  return mailbox;
}

export async function updateMailboxHealth(id: string, input: { watchHistoryId?: string | null; watchExpiresAt?: Date | null; syncState?: string; lastSyncAt?: Date; lastError?: string | null }) {
  await getDb().update(mailboxConnections).set({ ...input, updatedAt: new Date() }).where(eq(mailboxConnections.id, id));
}

export async function deleteMailbox(id: string, accountId: string) {
  await getDb().delete(mailboxConnections).where(and(eq(mailboxConnections.id, id), eq(mailboxConnections.accountId, accountId)));
}

export async function listRoutes(mailboxConnectionId: string) {
  return getDb().select().from(emailRoutes).where(eq(emailRoutes.mailboxConnectionId, mailboxConnectionId));
}

export async function saveRoute(input: { id?: string; mailboxConnectionId: string; tag: string; applicationId: string; enabled: boolean }) {
  const db = getDb();
  const values = { mailboxConnectionId: input.mailboxConnectionId, tag: normalizeTag(input.tag), applicationId: input.applicationId, enabled: input.enabled, updatedAt: new Date() };
  if (input.id) {
    const [route] = await db.update(emailRoutes).set(values).where(and(eq(emailRoutes.id, input.id), eq(emailRoutes.mailboxConnectionId, input.mailboxConnectionId))).returning();
    return route;
  }
  const [route] = await db.insert(emailRoutes).values(values).returning();
  return route;
}

export async function deleteRoute(id: string, mailboxConnectionId: string) {
  await getDb().delete(emailRoutes).where(and(eq(emailRoutes.id, id), eq(emailRoutes.mailboxConnectionId, mailboxConnectionId)));
}

export async function listForwardingIdentities(accountId: string) {
  return getDb().select().from(forwardingIdentities).where(eq(forwardingIdentities.accountId, accountId));
}

export async function ensureForwardingIdentity(accountId: string, email: string) {
  await getDb().insert(forwardingIdentities).values({ accountId, email: normalizeEmail(email) }).onConflictDoNothing();
}

export async function deleteForwardingIdentity(id: string, accountId: string) {
  await getDb().delete(forwardingIdentities).where(and(eq(forwardingIdentities.id, id), eq(forwardingIdentities.accountId, accountId)));
}

export async function createEmailSource(input: { mailboxConnectionId: string; gmailMessageId: string; gmailThreadId?: string | null; rfcMessageId?: string | null; receivedAt: Date; gmailSearchQuery: string; selectedRouteId?: string | null; forwardedFrom?: string | null }) {
  const [source] = await getDb().insert(emailSources).values(input).onConflictDoNothing().returning();
  return source ?? null;
}

export async function createRun(input: { sourceId: string; applicationId: string; handlerVersion: string; status: string; processedAt?: Date | null; error?: string | null }) {
  const [run] = await getDb().insert(emailApplicationRuns).values(input).onConflictDoNothing().returning();
  return run ?? null;
}

export async function finishRun(id: string, status: 'succeeded' | 'failed', error?: string | null) {
  await getDb().update(emailApplicationRuns).set({ status, processedAt: new Date(), error: error ?? null }).where(eq(emailApplicationRuns.id, id));
}
