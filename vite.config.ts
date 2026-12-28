import { defineConfig } from 'vitest/config';

// Relative base so the build also works from a sub-folder.
export default defineConfig({
  base: './',
  build: { target: 'es2022' },
  test: { include: ['tests/*.test.ts'] },
});
