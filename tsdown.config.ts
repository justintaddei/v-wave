import { defineConfig } from 'tsdown'

export default defineConfig([
  {
    entry: { index: 'src/core/index.ts' },
  },
  // Compiled, so consumers' TS settings (e.g. nodenext) and Node type stripping don't apply (#1070)
  {
    entry: {
      'nuxt/module': 'src/nuxt/module.ts',
      'nuxt/runtime/plugin': 'src/nuxt/runtime/plugin.ts',
    },
    deps: {
      // `v-wave` stays external so the app and user code share one copy of the core
      neverBundle: ['v-wave', '#app'],
    },
  },
])
