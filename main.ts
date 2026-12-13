// PRESSWORK LABYRINTH — deterministic make.fun program/v1 hand-in entrypoint (Node 22, standard library only).
// Copies game/ and screenshots/ from the read-only /bot mount into /output with clean 0755/0644 permissions
// and writes /output/dossier.json via the unchanged vendored makefun-game.ts builder.

import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function ensureReadableDir(dirPath: string): void {
  mkdirSync(dirPath, { recursive: true, mode: 0o755 });
  try {
    chmodSync(dirPath, 0o755);
  } catch {
    // Root-owned /output mount cannot be chmodded; subdirectories created inside it are 0755.
  }
}

function copyTreeDeterministic(srcDir: string, dstDir: string): void {
  ensureReadableDir(dstDir);
  const entries = readdirSync(srcDir, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.'))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  for (const entry of entries) {
    const srcPath = join(srcDir, entry.name);
    const dstPath = join(dstDir, entry.name);
    const stat = lstatSync(srcPath);

    if (stat.isDirectory()) {
      copyTreeDeterministic(srcPath, dstPath);
    } else if (stat.isFile()) {
      const payload = readFileSync(srcPath);
      writeFileSync(dstPath, payload, { mode: 0o644 });
      chmodSync(dstPath, 0o644);
    }
  }
}

function packageEntry(): void {
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true, mode: 0o755 });
  }

  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');

  copyTreeDeterministic(gameSrc, join(outputDir, 'game'));
  if (existsSync(shotsSrc)) {
    copyTreeDeterministic(shotsSrc, join(outputDir, 'screenshots'));
  }

  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000
  };

  try {
    const dossierBytes = buildDossier(outputDir, caps);
    const dossierPath = join(outputDir, 'dossier.json');
    writeFileSync(dossierPath, dossierBytes, { mode: 0o644 });
    chmodSync(dossierPath, 0o644);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier validation failed: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

packageEntry();
