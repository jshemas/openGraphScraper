import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mocha from 'eslint-plugin-mocha'

const require = createRequire(import.meta.url)
const { FlatCompat } = require('@eslint/eslintrc')
const compat = new FlatCompat({ baseDirectory: path.dirname(fileURLToPath(import.meta.url)) })
const withFiles = (configs, files) => configs.map((config) => ({ ...config, files }))

export default [
  {
    ignores: ['coverage/**', 'dist/**', 'node_modules/**', 'example/**', 'types/**', 'lib/isUrl.ts'],
  },
  ...withFiles(
    compat.config({
      extends: [
        'plugin:import/recommended',
        'plugin:promise/recommended',
        'plugin:@typescript-eslint/strict-type-checked',
        'plugin:@typescript-eslint/recommended-type-checked',
        'plugin:@typescript-eslint/stylistic-type-checked',
      ],
      plugins: ['import', 'promise'],
      parserOptions: { project: './tsconfig.json' },
      rules: {
        '@typescript-eslint/no-dynamic-delete': 'warn',
        '@typescript-eslint/no-misused-spread': 'warn',
        '@typescript-eslint/no-unnecessary-condition': 'warn',
        '@typescript-eslint/no-unsafe-class-instance-assignment': 'warn',
        'max-len': ['error', {
          code: 120,
          ignoreStrings: true,
          ignoreTrailingComments: true,
        }]
      },
      settings: {
        'import/resolver': {
          node: {
            extensions: ['.js', '.mjs', '.ts'],
          },
        },
      },
    }),
    ['index.ts', 'lib/**/*.ts'],
  ),
  ...withFiles(
    compat.config({
      extends: [
        'plugin:@typescript-eslint/recommended',
        'plugin:promise/recommended',
      ],
      plugins: ['import'],
      parserOptions: { project: './tsconfig.tests.json' },
    }),
    ['tests/**/*.ts'],
  ),
  {
    ...mocha.configs.recommended,
    files: ['tests/**/*.ts'],
  },
  {
    files: ['tests/**/*.ts'],
    rules: {
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unused-expressions': 0,
      'max-len': ['error', {
        code: 120,
        ignoreStrings: true,
        ignoreTrailingComments: true,
      }],
      'no-console': 0,
      'promise/always-return': 0,
    },
  },
]
