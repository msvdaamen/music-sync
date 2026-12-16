import type { ProviderId } from '@music-sync/provider';
import { type Cipher, DecryptionError } from '../../core/crypto.ts';
import { ConnectionError } from './connections.errors.ts';

/**
 * Encrypts service tokens for the database. A token is bound to its user, service
 * and kind, so a value copied to another row or column doesn't decrypt.
 */
export class TokenCipher {
  constructor(private readonly cipher: Cipher) {}

  encrypt(token: string, owner: TokenOwner, kind: TokenKind): Promise<string> {
    return this.cipher.encrypt('provider-token', token, tokenContext(owner, kind));
  }

  async decrypt(token: string, owner: TokenOwner, kind: TokenKind): Promise<string> {
    try {
      return await this.cipher.decrypt('provider-token', token, tokenContext(owner, kind));
    } catch (error) {
      // CONNECTIONS_SECRET was changed: the stored tokens are lost.
      if (error instanceof DecryptionError) {
        throw new ConnectionError('reconnect_required', owner.provider);
      }
      throw error;
    }
  }
}

export interface TokenOwner {
  userId: string;
  provider: ProviderId;
}

export type TokenKind = 'access' | 'refresh';

// Changing this format makes every stored token unreadable.
function tokenContext({ userId, provider }: TokenOwner, kind: TokenKind) {
  return `${userId}:${provider}:${kind}`;
}
