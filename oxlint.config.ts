import { defineConfig } from 'oxlint'

export default defineConfig({
  options: {
    typeAware: true,
    typeCheck: true,
  },
  overrides: [
    {
      // The core is shared by the framework packages, so it must not depend on any framework
      files: ['packages/core/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  'vue',
                  '@vue/*',
                  'nuxt',
                  'nuxt/*',
                  '@nuxt/*',
                  '#app',
                  '#imports',
                  '#build/*',
                  'react',
                  'react/*',
                  'react-dom',
                  'react-dom/*',
                ],
                message: 'packages/core must stay framework-agnostic.',
              },
            ],
          },
        ],
      },
    },
    {
      // Importing the core's source would bundle a copy of it into the framework package
      files: ['packages/vue/**', 'packages/nuxt/**', 'packages/react/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['**/core/src', '**/core/src/**'],
                message: 'Import @material-ripple/core instead.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['packages/react/**'],
      plugins: ['react'],
      rules: {
        'react/rules-of-hooks': 'error',
        'react/exhaustive-deps': 'error',
      },
    },
  ],
})
