import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost:3000' } },
    include: ['src/**/*.test.ts'],
    // Password hashing is slow on purpose.
    testTimeout: 30_000,
  },
});
