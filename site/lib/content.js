// Loads everything the site needs at build time: ROADMAP, lesson docs, quizzes and code files.

import fs from 'node:fs';
import path from 'node:path';
import { loadRoadmap, hasDocs } from '../../scripts/lib/repo.js';
import { splitFrontmatter } from '../../scripts/lib/markdown.js';
import { listFiles } from '../../scripts/lib/snippets.js';

const CODE_FILES = {
  java: ['.java', '.kts'],
  csharp: ['.cs', '.csproj'],
};

export function loadContent(root) {
  const roadmap = loadRoadmap(root);
  if (roadmap.errors.length) throw new Error(`ROADMAP.md has errors:\n${roadmap.errors.join('\n')}`);

  const published = [];
  for (const phase of roadmap.phases) {
    for (const lesson of phase.lessons) {
      lesson.id = `${phase.slug}/${lesson.slug}`;
      lesson.published = hasDocs(root, lesson.path);
      if (!lesson.published) continue;

      const dir = path.join(root, lesson.path);
      const { data, body } = splitFrontmatter(fs.readFileSync(path.join(dir, 'docs/en.md'), 'utf8'));
      lesson.meta = data ?? {};
      lesson.body = body;
      const quizPath = path.join(dir, 'quiz.json');
      lesson.quiz = fs.existsSync(quizPath) ? JSON.parse(fs.readFileSync(quizPath, 'utf8')) : null;
      lesson.code = Object.fromEntries(
        Object.entries(CODE_FILES).map(([lang, exts]) => {
          const codeDir = path.join(dir, 'code', lang);
          const files = listFiles(codeDir, exts).map((rel) => ({
            path: rel,
            source: fs.readFileSync(path.join(codeDir, rel), 'utf8'),
          }));
          return [lang, files];
        }),
      );
      published.push({ phase, lesson });
    }
  }
  return { phases: roadmap.phases, published };
}
