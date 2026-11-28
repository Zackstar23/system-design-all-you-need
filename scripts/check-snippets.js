#!/usr/bin/env node
// Prints every snippet include in the lesson docs with the code it resolves to.
// Use it to preview what a <!-- snippet: ... --> line will show. validate.js
// performs the same resolution and fails CI on missing regions.
// Usage: node scripts/check-snippets.js [phases/<phase>/<lesson> ...]

import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, lessonDirsOnDisk, hasDocs } from './lib/repo.js';
import { linesOutsideFences, splitFrontmatter } from './lib/markdown.js';
import { SNIPPET_LINE, parseSnippetRef, findSourceFiles, extractRegion } from './lib/snippets.js';

const requested = process.argv.slice(2).map((p) => p.replace(/\/+$/, ''));
const dirs = (requested.length ? requested : lessonDirsOnDisk()).filter((d) => hasDocs(REPO_ROOT, d));
let missing = 0;

for (const dir of dirs) {
  const { body } = splitFrontmatter(fs.readFileSync(path.join(REPO_ROOT, dir, 'docs/en.md'), 'utf8'));
  for (const { line, inFence } of linesOutsideFences(body)) {
    const match = !inFence && line.match(SNIPPET_LINE);
    if (!match) continue;
    const ref = parseSnippetRef(match[1]);
    const files = ref ? findSourceFiles(path.join(REPO_ROOT, dir), ref.lang, ref.file) : [];
    const code = files.length === 1 ? extractRegion(fs.readFileSync(files[0], 'utf8'), ref.lang, ref.region) : null;
    if (code === null) {
      console.error(`MISSING ${dir}: ${match[1]}`);
      missing++;
    } else {
      console.log(`== ${dir}: ${match[1]}\n${code}\n`);
    }
  }
}
process.exit(missing ? 1 : 0);
