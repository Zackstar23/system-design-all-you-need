// Loads ROADMAP.md and the lesson folders that exist on disk.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRoadmap } from './roadmap.js';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function loadRoadmap(root = REPO_ROOT) {
  return parseRoadmap(fs.readFileSync(path.join(root, 'ROADMAP.md'), 'utf8'));
}

// Every phases/<phase>/<lesson> directory on disk, as POSIX paths relative to the repo root.
export function lessonDirsOnDisk(root = REPO_ROOT) {
  const phasesDir = path.join(root, 'phases');
  if (!fs.existsSync(phasesDir)) return [];
  const dirs = (dir) =>
    fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  return dirs(phasesDir).flatMap((phase) =>
    dirs(path.join(phasesDir, phase)).map((lesson) => `phases/${phase}/${lesson}`),
  );
}

export function hasDocs(root, lessonPath) {
  return fs.existsSync(path.join(root, lessonPath, 'docs', 'en.md'));
}
