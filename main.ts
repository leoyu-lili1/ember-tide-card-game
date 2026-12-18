// Ember Tide · 余烬潮汐 — hand-in program (Node 22, standard library only).
// It mirrors this repository's game/ and screenshots/ into the output
// directory and writes dossier.json there with the kit's buildDossier.
// Run it locally with MAKEFUN_OUTPUT_DIR set; on the platform /output is used.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Two runs write byte-identical output: each target tree is wiped before it
// is copied, and nothing written carries a timestamp.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// Where the entry goes: the platform's /output, or MAKEFUN_OUTPUT_DIR locally.
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
// The repository root is the directory this file lives in.
const repoDir = resolve(fileURLToPath(new URL('.', import.meta.url)));

// The caps the scorer enforces: the dossier text cap shapes the bytes, the
// rest refuse anything the scorer would refuse (too many or too large
// screenshots, too many game files or bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one source tree into place, wiping any older copy first. */
function mirror(source: string, target: string): void {
  const st = statSync(source, { throwIfNoEntry: false });
  if (!st || !st.isDirectory()) throw new Error(`main.ts: missing source tree: ${source}`);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

/** Count files and bytes under a tree, for the run summary. */
function treeSize(root: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) {
        files += 1;
        bytes += statSync(path).size;
      }
    }
  };
  walk(root);
  return { files, bytes };
}

function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  mirror(join(repoDir, 'game'), join(outDir, 'game'));
  mirror(join(repoDir, 'screenshots'), join(outDir, 'screenshots'));
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  const game = treeSize(join(outDir, 'game'));
  const shots = readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.'));
  const dossierBytes = statSync(join(outDir, 'dossier.json')).size;
  console.log(
    `handed in game/ (${game.files} files, ${game.bytes} bytes), ` +
      `screenshots/ (${shots.length}: ${shots.join(', ')}), ` +
      `dossier.json (${dossierBytes} bytes) to ${outDir}`,
  );
}

handIn();
