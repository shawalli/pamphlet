export async function verifyPubSubOidc(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  const audience = process.env.GMAIL_PUBSUB_AUDIENCE;
  if (!token || !audience) return false;
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
  if (!response.ok) return false;
  const claims = await response.json() as { aud?: string; email?: string; email_verified?: string };
  if (claims.aud !== audience || claims.email_verified !== 'true') return false;
  const expectedServiceAccount = process.env.GMAIL_PUBSUB_SERVICE_ACCOUNT?.toLowerCase();
  return !expectedServiceAccount || claims.email?.toLowerCase() === expectedServiceAccount;
}
