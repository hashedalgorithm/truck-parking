import { defineConfig, globalIgnores } from 'eslint/config';
import expoConfig from 'eslint-config-expo/flat.js';
import prettier from 'eslint-config-prettier';

export default defineConfig([
  globalIgnores(['dist/**', '.expo/**', 'node_modules/**']),
  expoConfig,
  prettier,
]);
