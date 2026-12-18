import { builder } from '@nuxt/module-builder/tsdown'
import { defineConfig } from 'tsdown'

export default defineConfig({
  // tsrs (used by the root for oxlint's type checking) fails to load as a declaration engine (NUXT_MB_C0404)
  plugins: [builder({ declarations: { engine: 'typescript' } })],
})
