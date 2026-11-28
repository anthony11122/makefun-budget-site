// Hearth & Ledger — hand-in program (Node 22, standard library only).
//
// The site itself is the static app/ folder beside this file: plain HTML, CSS and ES modules with no build
// step and no network loads. This program hands the entry in exactly the way the bounty asks: it copies
// app/ and screenshots/ into the output directory and writes dossier.json there with the vendored
// make.fun library (vendor/makefun-frontend.ts, the kit's copy, left unchanged — the gate rebuilds the
// dossier with its own copy and compares the two byte for byte).
//
// Run it the way the grader does, or locally with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the site and its screenshots into the output, in a fixed layout every run, so two runs of this
// program write the same bytes.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
const shotsDir = join(repoDir, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
}

// The caps are the scorer's own: the dossier text the judge reads is capped at 160 KiB, screenshots at
// 4 files of at most 256 KiB each, and app/ at 993 entries and 16 MiB in all.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
