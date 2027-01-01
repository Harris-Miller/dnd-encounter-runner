import { defineConfig } from 'oxfmt';

export default defineConfig({
  arrowParens: 'avoid',
  printWidth: 120,
  singleQuote: true,
  sortImports: true,
  ignorePatterns: ['.agents/**', '.claude/**', 'drizzle/**', 'src/types/database.gen.ts', 'src/routeTree.gen.ts'],
});
