import { cp, rm } from 'node:fs/promises';

import { build } from 'esbuild';

const OUTPUT_FOLDER = 'dist';

await rm(OUTPUT_FOLDER, { recursive: true, force: true });

await build({
  entryPoints: ['src/entries/frame.tsx'],
  outfile: `${OUTPUT_FOLDER}/frame.js`,
  bundle: true,
  format: 'iife',
});

await cp('public', OUTPUT_FOLDER, { recursive: true });
