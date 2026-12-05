import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { maxWorkers: 1, include: ['candidate-tests/**/*.test.ts'] } });
