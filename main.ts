// main.ts — hands The Last Broadcast in. The game is the static game/ folder
// beside this file (plain HTML/CSS/JS, no build step, no network); this
// program copies game/ and screenshots/ to the output directory and writes
// dossier.json with the vendored make.fun library, under the scorer's caps.
//
//   node serve.ts                                  play it locally
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   build the dossier

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text budget, at most 4 screenshots of 256 KiB,
// and game/ bounded to 993 entries / 48 MiB / 1000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  console.log(`dossier.json written to ${join(out, 'dossier.json')} (${dossier.length} bytes, ${shots.length} screenshots: ${shots.sort().join(', ')})`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print the obvious local causes
  // (screenshot count and sizes) alongside its message, then fail loudly.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  const shotsDir = join(out, 'screenshots');
  if (existsSync(shotsDir)) {
    for (const name of readdirSync(shotsDir).sort()) {
      const bytes = statSync(join(shotsDir, name)).size;
      const over = bytes > (caps.screenshots?.max_bytes ?? Infinity) ? '  <-- over the per-image cap' : '';
      console.error(`  screenshots/${name}: ${bytes} bytes${over}`);
    }
  }
  process.exitCode = 1;
}
