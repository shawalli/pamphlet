import { describe, expect, it } from 'vitest';

import { getEmailApplication, listEmailApplications } from '#/lib/email-applications';

describe('generic email application registry', () => {
  it('has a versioned source-index application but no Deal Me In handler yet', () => {
    expect(getEmailApplication('source-index')?.handlerVersion).toBe('1');
    expect(listEmailApplications().map(app => app.id)).not.toContain('deal-me-in');
  });
});
