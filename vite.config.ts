import { defineConfig } from 'vite-plus';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    globals: false,
    restoreMocks: true,
  },
  pack: {
    dts: true,
    clean: true,
    tsconfig: 'tsconfig.lib.json',
    format: ['cjs', 'esm'],
    platform: 'neutral',

    unbundle: true,

    // Experimental
    exports: {
      customExports(exports) {
        const entries = Object.entries(exports).map(([key, value]) => [
          key.replace('units/', ''),
          value,
        ]);

        return Object.fromEntries(entries);
      },
    },

    entry: ['src/units/*.ts', 'src/index.ts'],
  },
  fmt: {
    singleQuote: true,
    ignorePatterns: ['CHANGELOG.md', 'README.md'],
  },
  lint: {
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      'vite-plus/vitest-matcher-types': 'error',
    },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    options: { typeAware: true, typeCheck: true },
  },
});
