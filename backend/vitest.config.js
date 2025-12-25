import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,       // active describe, it, beforeAll...
    environment: 'node', // pour backend
  },
});

