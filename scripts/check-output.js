#!/usr/bin/env node
// Runs each lesson's Java and C# entry points and compares their output with the
// `text` block in the lesson's Run It section.
// Usage: node scripts/check-output.js [phases/<phase>/<lesson> ...]
// Expects the code to be built already (CI runs this after the test steps).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadRoadmap, REPO_ROOT } from './lib/repo.js';
import { splitFrontmatter, sections, fences } from './lib/markdown.js';
import { lessonConventions } from './lib/conventions.js';

const root = REPO_ROOT;
const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
const normalize = (s) =>
  s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();

const requested = new Set(process.argv.slice(2).map((p) => p.replace(/\/+$/, '')));
const lessons = loadRoadmap(root)
  .phases.flatMap((phase) => phase.lessons.map((lesson) => ({ phase, lesson })))
  .filter(({ lesson }) => (requested.size ? requested.has(lesson.path) : lesson.status === 'done'))
  .filter(({ lesson }) => fs.existsSync(path.join(root, lesson.path, 'code')));

let failures = 0;
for (const { phase, lesson } of lessons) {
  const docs = fs.readFileSync(path.join(root, lesson.path, 'docs/en.md'), 'utf8');
  const runIt = sections(splitFrontmatter(docs).body).find((s) => s.title === 'Run It');
  const expectedBlock = runIt && fences(runIt.lines.join('\n')).find((f) => f.lang === 'text');
  if (!expectedBlock) {
    console.error(`FAIL ${lesson.path}: no expected output block in Run It`);
    failures++;
    continue;
  }
  const expected = normalize(expectedBlock.content);
  const { gradleProject } = lessonConventions(phase.number, lesson.slug);
  const runs = {
    java: () => execFileSync(gradlew, ['-q', `:${gradleProject}:run`], { cwd: root, encoding: 'utf8' }),
    csharp: () =>
      execFileSync('dotnet', ['run', '--project', `${lesson.path}/code/csharp/src`], { cwd: root, encoding: 'utf8' }),
  };
  for (const [lang, run] of Object.entries(runs)) {
    let actual;
    try {
      actual = normalize(run());
    } catch (e) {
      console.error(`FAIL ${lesson.path} (${lang}): entry point exited with an error\n${e.stdout ?? ''}${e.stderr ?? ''}`);
      failures++;
      continue;
    }
    if (actual === expected) {
      console.log(`ok   ${lesson.path} (${lang})`);
    } else {
      console.error(`FAIL ${lesson.path} (${lang}): output differs from docs\n--- expected\n${expected}\n--- actual\n${actual}`);
      failures++;
    }
  }
}

if (failures) {
  console.error(`\n${failures} output check(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${lessons.length} lesson(s) print the output shown in their docs.`);
