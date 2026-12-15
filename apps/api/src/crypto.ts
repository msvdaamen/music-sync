/**
 * Encryption for values the API keeps but must not store or send in the clear:
 * provider tokens in the database, and the OAuth state cookie. AES-256-GCM with
 * a key derived (HKDF) from a secret, one key per purpose.
 *
 * Output is `base64url(iv || ciphertext)`. `context` is authenticated but not
 * stored: decrypting with a different context fails, which stops a value from
 * being copied to another row or used for another purpose.
 */

export type Purpose = 'provider-token' | 'connect-state';

const encoder = new TextEncoder();
const keys = new Map<string, Promise<CryptoKey>>();

function getKey(secret: string, purpose: Purpose): Promise<CryptoKey> {
  const id = `${purpose}\0${secret}`;
  let key = keys.get(id);
  if (!key) {
    key = crypto.subtle
      .importKey('raw', encoder.encode(secret), 'HKDF', false, ['deriveKey'])
      .then((base) =>
        crypto.subtle.deriveKey(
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
        ),
      );
    keys.set(id, key);
  }
  return key;
}

export async function encrypt(
  secret: string,
  purpose: Purpose,
  plaintext: string,
  context: string,
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: encoder.encode(context) },
    await getKey(secret, purpose),
    encoder.encode(plaintext),
  );
  const out = new Uint8Array(iv.length + ciphertext.byteLength);
  out.set(iv);
  out.set(new Uint8Array(ciphertext), iv.length);
  return toBase64Url(out);
}

/** Throws when the value was tampered with, or encrypted with another secret, purpose or context. */
export async function decrypt(
  secret: string,
  purpose: Purpose,
  value: string,
  context: string,
): Promise<string> {
  const bytes = fromBase64Url(value);
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: encoder.encode(context) },
    await getKey(secret, purpose),
    bytes.subarray(12),
  );
  return new TextDecoder().decode(plaintext);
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
