import { defineConfig, type Options } from 'tsup';

const shared: Options = {
  format: ['esm'],
  dts: false, // declarations come from tsc (tsconfig.build.json)
  sourcemap: true,
  treeshake: true,
  clean: false,
  target: 'es2022',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
};

export default defineConfig([
  // React components. treeshake (rollup) drops a 'use client' banner, so
  // scripts/add-directives.mjs adds it after the build. No splitting: each entry is self-contained.
  {
    ...shared,
    entry: { index: 'src/index.ts', 'portal/index': 'src/portal/index.ts' },
    splitting: false,
  },
  // Plain data and functions: no 'use client', so server code can call them directly.
  {
    ...shared,
    entry: { 'tokens/index': 'src/tokens/index.ts', 'lib/format': 'src/lib/format.ts' },
    splitting: false,
  },
]);
