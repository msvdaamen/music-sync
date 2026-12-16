export type Purpose = 'provider-token' | 'connect-state';

/** Shorter secrets are refused. `openssl rand -base64 32` gives 44 characters. */
const MIN_SECRET_LENGTH = 32;

/** The value can't be read: tampered with, or encrypted with another secret, purpose or context. */
export class DecryptionError extends Error {
  override name = 'DecryptionError';
}

const encoder = new TextEncoder();
/**
 * Derived once per isolate; a `Cipher` is made for every request. Holds finished keys,
 * not promises: on Workers a request can't rely on async work another request started.
 */
const keys = new Map<string, CryptoKey>();

async function getKey(secret: string | undefined, purpose: Purpose): Promise<CryptoKey> {
  // A secret that isn't set is `undefined` at runtime, whatever its type says, and
  // would otherwise silently give a key that anyone can derive.
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`CONNECTIONS_SECRET must be set to at least ${MIN_SECRET_LENGTH} characters`);
  }
  const id = `${purpose}\0${secret}`;
  const cached = keys.get(id);
  if (cached) return cached;

  const base = await crypto.subtle.importKey('raw', encoder.encode(secret), 'HKDF', false, [
    'deriveKey',
  ]);
  const key = await crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: new Uint8Array(),
      info: encoder.encode(`music-sync:${purpose}`),
    },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  keys.set(id, key);
  return key;
}

/**
 * Encryption for values the API keeps but must not store or send in the clear:
 * provider tokens in the database, and the OAuth state cookie. AES-256-GCM with
 * a key derived (HKDF) from a secret, one key per purpose.
 *
 * Output is `base64url(iv || ciphertext)`. `context` is authenticated but not
 * stored: decrypting with a different context fails, which stops a value from
 * being copied to another row or used for another purpose.
 */
export class Cipher {
  constructor(private readonly secret: string) {}

  async encrypt(purpose: Purpose, plaintext: string, context: string): Promise<string> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(context) },
      await getKey(this.secret, purpose),
      encoder.encode(plaintext),
    );
    const out = new Uint8Array(iv.length + ciphertext.byteLength);
    out.set(iv);
    out.set(new Uint8Array(ciphertext), iv.length);
    return toBase64Url(out);
  }

  /** Throws `DecryptionError` when the value can't be read. */
  async decrypt(purpose: Purpose, value: string, context: string): Promise<string> {
    // Outside the try: a missing secret is a setup mistake, not an unreadable value.
    const key = await getKey(this.secret, purpose);
    try {
      const bytes = fromBase64Url(value);
      const plaintext = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: encoder.encode(context) },
        key,
        bytes.subarray(12),
      );
      return new TextDecoder().decode(plaintext);
    } catch (cause) {
      throw new DecryptionError("The value can't be decrypted", { cause });
    }
  }
}

/** A random URL-safe string with `bytes` bytes of entropy. */
export function randomString(bytes = 32): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(bytes)));
}

/** The PKCE `code_challenge` for a verifier (S256). */
export async function codeChallenge(verifier: string): Promise<string> {
  return toBase64Url(
    new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(verifier))),
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array {
  const binary = atob(value.replaceAll('-', '+').replaceAll('_', '/'));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
