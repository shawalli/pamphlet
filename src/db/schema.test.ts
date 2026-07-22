import { describe, expect, it } from 'vitest';
import { accounts, emailApplicationRuns, emailRoutes, emailSources, mailboxConnections } from '#/db/schema';

describe('accounts schema', () => {
  it('uses a first-class account ID and separate authentication identity', () => {
    expect(accounts.id.name).toBe('id');
    expect(accounts.authEmail.name).toBe('auth_email');
    expect(accounts.googleSubject.name).toBe('google_subject');
  });
});

describe('generic email platform schema', () => {
  it('stores locators and derived routing metadata, not email content fields', () => {
    expect(mailboxConnections.accountId.name).toBe('account_id');
    expect(emailRoutes.tag.name).toBe('tag');
    expect(emailSources.gmailSearchQuery.name).toBe('gmail_search_query');
    expect(emailSources.forwardedFrom.name).toBe('forwarded_from');
    expect(emailApplicationRuns.handlerVersion.name).toBe('handler_version');
    expect(Object.keys(emailSources)).not.toEqual(expect.arrayContaining(['body', 'html', 'subject', 'excerpt', 'attachments']));
  });
});
