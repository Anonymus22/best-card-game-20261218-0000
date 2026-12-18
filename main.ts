// MOONPETAL DUEL hand-in program.
// Copies the static game and its screenshots to the output directory and
// writes dossier.json with the kit library, byte for byte deterministically.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeIntoOutput(name: string): number {
  const from = join(repoRoot, name);
  if (!existsSync(from)) {
    throw new Error('missing required directory: ' + name);
  }
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, force: true });
  return countFiles(to);
}

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) total += countFiles(join(dir, entry.name));
    else if (entry.isFile()) total += 1;
  }
  return total;
}

function requireHandInShape(): void {
  // Fail loudly before copying if the entry layout is incomplete, so a
  // broken hand-in never reaches the grader as a silent partial output.
  const required = [
    join(repoRoot, 'game', 'index.html'),
    join(repoRoot, 'game', 'style.css'),
    join(repoRoot, 'game', 'src', 'main.js'),
  ];
  for (const path of required) {
    if (!existsSync(path)) throw new Error('required game file missing: ' + path);
  }
  const shots = readdirSync(join(repoRoot, 'screenshots'))
    .filter((name) => /\.(jpg|jpeg|png)$/i.test(name));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error('screenshots/ must hold 3 or 4 images, found ' + shots.length);
  }
}

function handInMoonpetalDuel(): void {
  requireHandInShape();
  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyTreeIntoOutput('game');
  const shotFiles = copyTreeIntoOutput('screenshots');
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('moonpetal-duel: game files ' + gameFiles + ', screenshots ' + shotFiles +
    ', dossier bytes ' + dossier.length);
}

handInMoonpetalDuel();
