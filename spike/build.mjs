// Bundles src/main.js and the Firebase SDK into one local file for the MV3 page.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'chrome139',
  outfile: 'dist/spike.bundle.js',
  minify: true,
  sourcemap: false,
  legalComments: 'eof',
  logLevel: 'info',
});
