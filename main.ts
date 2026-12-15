// Twin Lanterns — hand-in packager (Node 22+, standard library only).
//
// The game itself is the static site in game/ (index.html + style.css +
// scenes.js + app.js, no libraries, no network). Running this file copies
// game/ and screenshots/ into the output directory and writes dossier.json
// there with the vendored make.fun library, under the same caps the bounty
// scorer applies.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Twin Lanterns packaged into ${out} (game/, screenshots/, dossier.json)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`No dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
