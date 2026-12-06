import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Every docs page is static: demo sources and ../docs/*.md are read at build time.
  outputFileTracingIncludes: { '/docs/**': ['./demos/**/*', '../docs/**/*'] },
};

export default config;
