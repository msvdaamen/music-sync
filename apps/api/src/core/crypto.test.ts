import { describe, expect, it, vi } from 'vitest';
import { Cipher, codeChallenge, DecryptionError, randomString } from './crypto.ts';

const cipher = new Cipher('s'.repeat(32));

describe('Cipher', () => {
  it('decrypts what it encrypted, and never gives the same output twice', async () => {
    const a = await cipher.encrypt('provider-token', 'tøken', 'user:spotify');
    const b = await cipher.encrypt('provider-token', 'tøken', 'user:spotify');
    expect(a).not.toBe(b);
    expect(await cipher.decrypt('provider-token', a, 'user:spotify')).toBe('tøken');
  });

  it('refuses another context, purpose or secret, and tampered values', async () => {
    const value = await cipher.encrypt('provider-token', 'token', 'user:spotify');
    const tampered = (value.startsWith('A') ? 'B' : 'A') + value.slice(1);
    const attempts = [
      () => cipher.decrypt('provider-token', value, 'other:spotify'),
      () => cipher.decrypt('connect-state', value, 'user:spotify'),
      () => new Cipher('x'.repeat(32)).decrypt('provider-token', value, 'user:spotify'),
      () => cipher.decrypt('provider-token', tampered, 'user:spotify'),
      () => cipher.decrypt('provider-token', 'not a value', 'user:spotify'),
    ];
    for (const attempt of attempts) await expect(attempt()).rejects.toThrow(DecryptionError);
  });

  it('works again after deriving a key failed once', async () => {
    const other = new Cipher('o'.repeat(32));
    vi.spyOn(crypto.subtle, 'deriveKey').mockRejectedValueOnce(new Error('interrupted'));

    await expect(other.encrypt('provider-token', 'token', '')).rejects.toThrow('interrupted');
    await expect(other.encrypt('provider-token', 'token', '')).resolves.toBeTypeOf('string');
  });

  it('refuses to work with a missing or short secret', async () => {
    for (const secret of [undefined, '', 's'.repeat(31)]) {
      const weak = new Cipher(secret as string);
      await expect(weak.encrypt('provider-token', 'token', '')).rejects.toThrow(
        'CONNECTIONS_SECRET',
      );
      // Not a DecryptionError, which would tell the user to connect again.
      await expect(weak.decrypt('provider-token', 'value', '')).rejects.toThrow(
        'CONNECTIONS_SECRET',
      );
    }
  });
});

it('makes the PKCE challenge from RFC 7636, appendix B', async () => {
  expect(await codeChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe(
    'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
  );
});

it('makes PKCE verifiers of at least 43 URL-safe characters', () => {
  expect(randomString(48)).toMatch(/^[\w-]{64}$/);
});
