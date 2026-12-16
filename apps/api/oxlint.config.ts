import { defineConfig } from 'oxlint';

// The layers from AGENTS.md → Architecture, as import rules. Files are told apart by
// their name: `<feature>.router.ts`, `.service.ts`, `.repository.ts`, `.schema.ts`.
const contract = {
  group: ['@music-sync/contract', '@orpc/*'],
  message: 'Only routers know the contract and oRPC. Use your own types, and throw an AppError.',
};
const env = {
  group: ['cloudflare:workers'],
  message: 'Only src/index.ts reads `env`. Take the value as a constructor argument.',
};
const database = {
  group: ['drizzle-orm', 'drizzle-orm/*', 'pg', '**/*.schema.ts'],
  message: 'Queries belong in a repository.',
};
const repositories = {
  group: ['**/*.repository.ts'],
  message: "Go through a service. Only a feature's own services use its repository.",
};
const otherRepositories = {
  group: ['../*/*.repository.ts'],
  message: "Use the other feature's service, not its repository.",
};
const composition = {
  group: ['**/container.ts', '**/orpc.ts', '**/router.ts', '**/index.ts', '**/*.router.ts'],
  message: 'Nothing below the routers may depend on them or on the container.',
};
const features = {
  group: ['**/features/**'],
  message: "src/core is shared by every feature, so it can't depend on one.",
};

const restrict = (...patterns: { group: string[]; message: string }[]) => ({
  'no-restricted-imports': ['error', { patterns }] as ['error', { patterns: typeof patterns }],
});

export default defineConfig({
  plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'import'],
  ignorePatterns: ['dist', '.cloudflare'],
  rules: { 'import/no-cycle': 'error' },
  // For each file the last match wins, so the specific kinds come after the general one.
  overrides: [
    { files: ['src/core/**/*.ts'], rules: restrict(features, composition, contract, env) },
    { files: ['src/core/middleware/*.ts'], rules: restrict(features, composition, env) },
    {
      files: ['src/features/**/*.ts'],
      rules: restrict(contract, env, database, repositories, composition),
    },
    {
      files: ['src/features/**/*.service.ts'],
      rules: restrict(contract, env, database, otherRepositories, composition),
    },
    {
      files: ['src/features/**/*.repository.ts', 'src/features/**/*.schema.ts'],
      rules: restrict(contract, env, otherRepositories, composition, {
        group: ['**/*.service.ts'],
        message: 'Services use repositories, not the other way around.',
      }),
    },
    { files: ['src/features/**/*.router.ts'], rules: restrict(env, database, repositories) },
    // Better Auth writes to its tables itself, through its Drizzle adapter.
    {
      files: ['src/features/auth/auth.service.ts'],
      rules: restrict(contract, env, otherRepositories, composition),
    },
    {
      files: ['src/**/*.test.ts', 'src/**/*.test-support.ts'],
      rules: restrict(contract, env, composition),
    },
  ],
});
