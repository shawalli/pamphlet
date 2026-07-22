import { describe, expect, it } from 'vitest';
import { accounts } from './schema';

describe('accounts schema', () => {
  it('uses a first-class account ID and separate authentication identity', () => {
    expect(accounts.id.name).toBe('id');
    expect(accounts.authEmail.name).toBe('auth_email');
    expect(accounts.googleSubject.name).toBe('google_subject');
  });
});
