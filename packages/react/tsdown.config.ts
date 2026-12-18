import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: { index: 'src/index.ts' },
  // The hooks only run on the client, so React Server Components bundlers (e.g. Next.js)
  // must treat the package as a client module
  banner: { js: "'use client'" },
})
