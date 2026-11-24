// Bundles src/hybrid.js and the Firebase SDK into one local ES module for the side panel.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/hybrid.js'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'chrome139',
  outfile: 'dist/hybrid.bundle.js',
  minify: true,
  sourcemap: false,
  legalComments: 'eof',
  logLevel: 'info',
});
