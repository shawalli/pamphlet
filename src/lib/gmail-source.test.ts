import { describe, expect, it } from 'vitest';

import { normalizeTag } from '#/db/mailboxes';

import { openInGmailUrl } from '#/lib/gmail-source';

describe('Gmail source locators', () => {
  it('normalizes tags without retaining message content', () => {
    expect(normalizeTag(' +Deals ')).toBe('deals');
  });

  it('creates an encoded convenience link', () => {
    expect(openInGmailUrl('message/id')).toContain('message%2Fid');
  });
});
