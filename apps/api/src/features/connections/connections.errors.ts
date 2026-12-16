import type { ProviderId } from '@music-sync/provider';
import { AppError } from '../../core/errors.ts';

export type ConnectionErrorReason = 'not_connected' | 'reconnect_required';

/** The user has to connect the service (again) before the API can call it. */
export class ConnectionError extends AppError {
  override name = 'ConnectionError';
  readonly code = 'PRECONDITION_FAILED';
  override readonly data: { provider: ProviderId; reason: ConnectionErrorReason };

  constructor(reason: ConnectionErrorReason, provider: ProviderId) {
    super(
      reason === 'not_connected'
        ? `${provider} is not connected`
        : `${provider} access was revoked or expired; connect it again`,
    );
    this.data = { provider, reason };
  }
}
