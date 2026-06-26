// Shared Vitest coverage config + thresholds, imported by every workspace.
// Bootstraps, composition roots, configs and test helpers are excluded — they
// are exercised by docker-compose, not unit tests.
export const coverage = {
  enabled: true,
  provider: 'v8',
  all: true,
  include: ['src/**/*.{ts,tsx}'],
  exclude: [
    '**/*.test.{ts,tsx}',
    '**/index.ts', // service bootstraps
    '**/app.ts', // express assembly
    '**/config/**', // composition roots + env
    '**/test/**', // co-located fakes / helpers
    '**/src/main.tsx', // react entrypoint
    '**/vite-env.d.ts',
    '**/setupTests.ts',
    '**/components/ui/**', // vendored shadcn/ui primitives
    '**/lib/utils.ts', // cn() helper
  ],
  thresholds: { lines: 80, functions: 80, statements: 80, branches: 75 },
};
