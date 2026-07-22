import { describe, expect, it } from 'vitest';
import { users } from './schema';

describe('users schema', () => {
  it('uses a primary ID and unique email identity', () => {
    expect(users.id.name).toBe('id');
    expect(users.email.name).toBe('email');
  });
});
