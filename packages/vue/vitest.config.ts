import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // Setting conditions replaces Vite's defaults, so they are repeated after the core's source condition
    conditions: ['@material-ripple/source', 'module', 'browser', 'development|production'],
  },
  test: {
    environment: 'jsdom',
    coverage: {
      reporter: ['text', 'html'],
    },
  },
})
