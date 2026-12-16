import { expect, it } from 'vitest';
import { ProviderRegistry } from './provider-registry.ts';

it('refuses to connect a service whose credentials are not set', () => {
  const registry = new ProviderRegistry({
    spotify: { clientId: undefined as unknown as string, clientSecret: 'secret' },
  });

  expect(() => registry.findOAuthClient('spotify')).toThrow('spotify must be set');
  expect(registry.findOAuthClient('tidal')).toBeNull();
});
