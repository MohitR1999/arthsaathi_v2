import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { coverage } from '../../vitest.coverage.mjs';

const src = (pkg: string) =>
  fileURLToPath(new URL(`../../packages/${pkg}/src/index.ts`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@arthsaathi/shared': src('shared'),
      '@arthsaathi/contracts': src('contracts'),
      '@arthsaathi/llm-client': src('llm-client'),
      '@arthsaathi/test-utils': src('test-utils'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage,
  },
});
