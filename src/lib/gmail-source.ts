/** A Gmail deep link is a convenience only; the saved search remains the durable fallback. */
export function openInGmailUrl(gmailMessageId: string) {
  return `https://mail.google.com/mail/u/0/#all/${encodeURIComponent(gmailMessageId)}`;
}
