import { createAuthClient } from 'better-auth/client';

// The vanilla client: `better-auth/solid` targets Solid 1.
export const authClient = createAuthClient({ baseURL: window.location.origin });
