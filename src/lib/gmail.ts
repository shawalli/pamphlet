import { decryptSecret } from '#/lib/crypto';

const GMAIL_API = 'https://gmail.googleapis.com/gmail/v1/users/me';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';
const GMAIL_REQUEST_TIMEOUT_MS = 20_000;

export type GmailHeader = { name?: string | null; value?: string | null };
export type GmailMessage = {
  id?: string;
  threadId?: string;
  internalDate?: string;
  payload?: { headers?: GmailHeader[] };
};

function oauthClient() {
  const clientId = process.env.GMAIL_CLIENT_ID ?? process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GMAIL_CLIENT_SECRET ?? process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error('Gmail OAuth credentials are not configured.');
  return { clientId, clientSecret };
}

export function gmailRedirectUri() {
  const appUrl = process.env.APP_URL;
  if (!appUrl) throw new Error('APP_URL must be configured.');
  return new URL('/api/gmail/callback', appUrl).toString();
}

export function gmailAuthorizationUrl(state: string) {
  const { clientId } = oauthClient();
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', gmailRedirectUri());
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email https://www.googleapis.com/auth/gmail.readonly');
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  url.searchParams.set('state', state);
  return url.toString();
}

export async function exchangeGmailCode(code: string) {
  const { clientId, clientSecret } = oauthClient();
  const response = await fetch(GOOGLE_TOKEN, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: gmailRedirectUri(), grant_type: 'authorization_code' }),
    cache: 'no-store',
    signal: AbortSignal.timeout(GMAIL_REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error('Gmail authorization code exchange failed.');
  const payload = await response.json() as { refresh_token?: string };
  if (!payload.refresh_token) throw new Error('Google did not issue a refresh token. Reconnect and approve access.');
  return payload.refresh_token;
}

export async function gmailAccessToken(encryptedRefreshToken: string) {
  const { clientId, clientSecret } = oauthClient();
  const response = await fetch(GOOGLE_TOKEN, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ refresh_token: decryptSecret(encryptedRefreshToken), client_id: clientId, client_secret: clientSecret, grant_type: 'refresh_token' }),
    cache: 'no-store',
    signal: AbortSignal.timeout(GMAIL_REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error('Gmail credential refresh failed. Reconnect the mailbox.');
  const payload = await response.json() as { access_token?: string };
  if (!payload.access_token) throw new Error('Gmail did not return an access token.');
  return payload.access_token;
}

async function gmailFetch<T>(accessToken: string, path: string, init?: RequestInit) {
  const response = await fetch(`${GMAIL_API}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${accessToken}`, ...(init?.headers ?? {}) },
    cache: 'no-store',
    signal: init?.signal ?? AbortSignal.timeout(GMAIL_REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    const error = new Error(`Gmail API request failed (${response.status}).`);
    Object.assign(error, { status: response.status });
    throw error;
  }
  return response.json() as Promise<T>;
}

export async function gmailProfile(accessToken: string) {
  return gmailFetch<{ emailAddress?: string; historyId?: string }>(accessToken, '/profile');
}

export async function startGmailWatch(accessToken: string) {
  const topicName = process.env.GMAIL_PUBSUB_TOPIC;
  if (!topicName) throw new Error('GMAIL_PUBSUB_TOPIC must be configured.');
  return gmailFetch<{ historyId?: string; expiration?: string }>(accessToken, '/watch', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topicName, labelIds: ['INBOX'] }),
  });
}

export async function listGmailHistory(accessToken: string, startHistoryId: string) {
  const query = new URLSearchParams({ startHistoryId, historyTypes: 'messageAdded', maxResults: '50' });
  return gmailFetch<{ history?: Array<{ messagesAdded?: Array<{ message?: { id?: string } }> }>; historyId?: string }>(accessToken, `/history?${query}`);
}

export async function listRecentGmailMessages(accessToken: string) {
  return gmailFetch<{ messages?: Array<{ id?: string }> }>(accessToken, '/messages?maxResults=50&q=newer_than%3A7d');
}

export async function getGmailMessageMetadata(accessToken: string, messageId: string) {
  const headers = ['Delivered-To', 'To', 'Cc', 'X-Original-To', 'Message-ID', 'Date', 'From', 'Sender', 'X-Forwarded-For', 'X-Forwarded-To', 'Resent-From'];
  const query = new URLSearchParams({ format: 'metadata' });
  for (const header of headers) query.append('metadataHeaders', header);
  return gmailFetch<GmailMessage>(accessToken, `/messages/${encodeURIComponent(messageId)}?${query}`);
}
