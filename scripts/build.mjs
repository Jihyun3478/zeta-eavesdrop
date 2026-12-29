import { cp, rm } from 'node:fs/promises';

import { build } from 'esbuild';

const OUTPUT_FOLDER = 'dist';

await rm(OUTPUT_FOLDER, { recursive: true, force: true });

await build({
  entryPoints: ['src/entries/frame.tsx'],
  outfile: `${OUTPUT_FOLDER}/frame.js`,
  bundle: true,
  format: 'iife',
  loader: { '.css': 'text' },
  define: { 'process.env.NODE_ENV': '"production"' },
});

await cp('public', OUTPUT_FOLDER, { recursive: true });
await cp('src/infra/veil.css', `${OUTPUT_FOLDER}/veil.css`);
