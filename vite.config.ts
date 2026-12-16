import { defineConfig, globalIgnores, recommended } from 'oxlint-flat-config/vite-plus'

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  fmt: {
    semi: false,
    singleQuote: true,
    arrowParens: 'avoid',
    singleAttributePerLine: true,
    ignorePatterns: ['syntaxes/**', 'THIRD_PARTY_NOTICES.md'],
  },
  lint: [
    globalIgnores(['dist', 'coverage', 'syntaxes', 'THIRD_PARTY_NOTICES.md']),
    recommended,
    {
      name: 'base',
      options: { typeAware: true, typeCheck: true },
      rules: { 'no-console': 'warn' },
    },
    {
      name: 'scripts',
      files: ['scripts/**'],
      rules: { 'no-console': 'off' },
    },
    {
      name: 'tests',
      files: ['**/*.test.ts'],
      rules: { 'no-console': 'off' },
    },
  ],
})
