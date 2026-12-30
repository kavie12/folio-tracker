import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig(
  globalIgnores(['dist', 'artifacts', 'web-ext-artifacts']),
  js.configs.recommended,
  { files: ['src/**'], languageOptions: { globals: { ...globals.browser, ...globals.webextensions } } },
  { files: ['src/sites/_template.js'], rules: { 'no-unused-vars': 'off' } }, // shows every argument a site module gets
  { files: ['scripts/**', 'test/**'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
);
