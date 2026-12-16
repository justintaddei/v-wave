import type { UserConfig } from '@commitlint/types'

export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'body-max-length': [0],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
  ignores: [(commit) => /^WIP(:\s(.|\n)+)?$/.test(commit.trim())],
} satisfies UserConfig
