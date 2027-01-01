import { defineConfig } from 'oxlint';
import {
  ecmaRules,
  jsTsFilesAll,
  jsTsFilesNode,
  nodeRules,
  reactRules,
  testFiles,
  tsFiles,
  typescriptRules,
  vitestRules,
} from 'oxlint-config-harris';

export default defineConfig({
  options: { denyWarnings: true, typeAware: true, reportUnusedDisableDirectives: 'error' },
  categories: { correctness: 'off' },
  ignorePatterns: [
    'dist/**',
    'coverage/**',
    'stuff/**',
    '.agents/**',
    '.claude/**',
    'src/vite-env.d.ts',
    'src/types/database.gen.ts',
    'src/routeTree.gen.ts',
  ],
  overrides: [
    {
      files: jsTsFilesAll,
      plugins: ['eslint', 'import', 'oxc', 'promise'],
      rules: { ...ecmaRules, 'eslint/no-console': 'off' },
    },
    {
      files: tsFiles,
      plugins: ['typescript'],
      rules: {
        ...typescriptRules,
        'eslint/no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['effect/*'],
                message: "Import effect modules from the package root, e.g. `import { Schema } from 'effect'`.",
              },
            ],
          },
        ],
        'typescript/no-deprecated': 'off',
      },
    },
    {
      files: ['src/**/*.{ts,tsx}'],
      plugins: ['react', 'jsx-a11y'],
      env: { browser: true },
      rules: { ...reactRules, 'react/only-export-components': 'off' },
    },
    { files: jsTsFilesNode, plugins: ['node'], env: { node: true }, rules: nodeRules },
    { files: ['db/**'], rules: { 'eslint/no-await-in-loop': 'off' } },
    { files: testFiles, plugins: ['vitest'], env: { vitest: true }, rules: vitestRules },
  ],
});
