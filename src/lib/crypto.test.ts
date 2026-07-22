import { afterEach, describe, expect, it } from 'vitest';

import { decryptSecret, encryptSecret } from '#/lib/crypto';

const originalKey = process.env.APP_ENCRYPTION_KEY;

afterEach(() => {
  if (originalKey === undefined) delete process.env.APP_ENCRYPTION_KEY;
  else process.env.APP_ENCRYPTION_KEY = originalKey;
});

describe('credential encryption', () => {
  it('round-trips a secret without returning it in the ciphertext', () => {
    process.env.APP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
    const encrypted = encryptSecret('refresh-token-value');
    expect(encrypted).not.toContain('refresh-token-value');
    expect(decryptSecret(encrypted)).toBe('refresh-token-value');
  });
});
