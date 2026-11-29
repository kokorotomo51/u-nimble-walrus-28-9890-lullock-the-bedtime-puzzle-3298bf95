// Lullock's hand-in: copy game/ and screenshots/ from this repository to
// /output and write /output/dossier.json with the dossier house's vendored
// library, so the gate can rebuild the same dossier byte for byte. Node 22,
// standard library only; MAKEFUN_OUTPUT_DIR stands in for /output locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

/** The gate's cap on dossier.json: 1.5 MiB, tighter than the library's own. */
const DOSSIER_GATE_MAX_BYTES = 1572864;

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
if (dossier.length > DOSSIER_GATE_MAX_BYTES) {
  console.error(`dossier.json is ${dossier.length} bytes, over the gate cap of ${DOSSIER_GATE_MAX_BYTES}`);
  process.exit(1);
}
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`wrote dossier.json (${dossier.length} bytes) and copied game/ + screenshots/ to ${out}`);
