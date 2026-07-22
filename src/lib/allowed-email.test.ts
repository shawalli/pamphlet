import { afterEach, describe, expect, it } from 'vitest';

import { isAllowedGoogleEmail } from '#/lib/allowed-email';

const originalAllowedEmails = process.env.ALLOWED_GOOGLE_EMAILS;

afterEach(() => {
  process.env.ALLOWED_GOOGLE_EMAILS = originalAllowedEmails;
});

describe('isAllowedGoogleEmail', () => {
  it('allows configured addresses case-insensitively', () => {
    process.env.ALLOWED_GOOGLE_EMAILS = 'shawn.p.wallis@gmail.com, family@example.com';

    expect(isAllowedGoogleEmail('Shawn.P.Wallis@gmail.com')).toBe(true);
  });

  it('rejects addresses that are not configured', () => {
    process.env.ALLOWED_GOOGLE_EMAILS = 'shawn.p.wallis@gmail.com';

    expect(isAllowedGoogleEmail('other@example.com')).toBe(false);
    expect(isAllowedGoogleEmail(null)).toBe(false);
  });
});
