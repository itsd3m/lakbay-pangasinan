import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  test: {
    environment: 'node',
    // Load apps/api/.env (all keys, not just VITE_*) so TEST_DATABASE_URL is available.
    env: { ...loadEnv(mode, process.cwd(), ''), NODE_ENV: 'test' },
    globalSetup: ['./test/global-setup.ts'],
    // Tests share one database, so run files one after another.
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 60000,
  },
}));
