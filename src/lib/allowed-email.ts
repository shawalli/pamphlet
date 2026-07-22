export function allowedGoogleEmails() {
  return new Set(
    (process.env.ALLOWED_GOOGLE_EMAILS ?? '')
      .split(',')
      .map(email => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAllowedGoogleEmail(email: string | null | undefined) {
  return Boolean(email && allowedGoogleEmails().has(email.toLowerCase()));
}
