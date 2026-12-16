// Hands Twinscape in. It copies the game (game/, plain static files) and its screenshots
// (screenshots/, the first by name is the cover) from beside this file into the output
// directory, then writes dossier.json there with make.fun's vendored library.
// The grader's output directory is /output; elsewhere MAKEFUN_OUTPUT_DIR stands in for it:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own limits: 4 screenshots of at most 256 KiB, 993 entries and 48 MiB of game
// files, paths of at most 1000 bytes, and 160 KiB of source text in the dossier.
const gateCaps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

/** Copies one folder of the repository into the output, replacing any earlier copy. */
function handInFolder(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  const to = join(outputDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

/** The screenshots the dossier will carry, in name order (the first is the cover). */
function screenshotNames(): string[] {
  return readdirSync(join(repoRoot, 'screenshots'))
    .filter((name) => !name.startsWith('.') && /\.(png|jpe?g)$/i.test(name))
    .sort();
}

function writeDossier(): boolean {
  const shots = screenshotNames();
  if (shots.length < 3 || shots.length > 4) {
    console.error(`main.ts: screenshots/ holds ${shots.length} images; the gate wants 3 or 4`);
    return false;
  }
  try {
    const dossier = buildDossier(outputDir, gateCaps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`main.ts: handed in game/ and ${shots.length} screenshots (cover ${shots[0]}); dossier.json is ${dossier.byteLength} bytes`);
    return true;
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written, buildDossier refused the entry: ${err.message}`);
    return false;
  }
}

mkdirSync(outputDir, { recursive: true });
handInFolder('game');
handInFolder('screenshots');
if (!writeDossier()) process.exitCode = 1;
