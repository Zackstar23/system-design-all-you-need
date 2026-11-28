#!/usr/bin/env node
// Builds the static site into site/dist.
//   node build.js               build with search index
//   node build.js --no-search   skip the Pagefind index (faster while editing)
// SITE_BASE sets the URL prefix, e.g. SITE_BASE=/system-design-all-you-need/ for a
// GitHub Pages project site. It defaults to "/".

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT } from '../scripts/lib/repo.js';
import { loadContent } from './lib/content.js';
import { createRenderer } from './lib/render.js';
import { createPages } from './lib/pages.js';

const siteDir = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(siteDir, 'dist');
const base = normalizeBase(process.env.SITE_BASE ?? '/');
const withSearch = !process.argv.includes('--no-search');

function normalizeBase(value) {
  const trimmed = value.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

function write(rel, content) {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function copyTree(from, to, keep = () => true) {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dest, keep);
    else if (keep(entry.name)) {
      fs.mkdirSync(to, { recursive: true });
      fs.copyFileSync(src, dest);
    }
  }
}

const started = performance.now();
fs.rmSync(dist, { recursive: true, force: true });

const content = loadContent(REPO_ROOT);
const renderer = await createRenderer();
const pages = createPages({ base });

write('index.html', pages.home(content));
write('roadmap/index.html', pages.roadmap(content));
write('404.html', pages.notFound());
write('.nojekyll', '');

content.phases.forEach((phase, i) => {
  write(`phase/${phase.slug}/index.html`, pages.phasePage({ phase, prev: content.phases[i - 1], next: content.phases[i + 1] }));
});

content.published.forEach(({ phase, lesson }) => {
  const rendered = renderer.renderLesson(lesson);
  const codeBrowser = renderer.renderCodeBrowser(lesson);
  const html = pages.lessonPage({
    phase,
    lesson,
    rendered,
    codeBrowser,
    content,
  });
  write(`learn/${phase.slug}/${lesson.slug}/index.html`, html);
});

// Static assets, plus Mermaid's ESM build (entry file and lazily loaded chunks, no source maps).
copyTree(path.join(siteDir, 'assets'), path.join(dist, 'assets'));
const mermaidDist = path.join(siteDir, 'node_modules/mermaid/dist');
fs.mkdirSync(path.join(dist, 'assets/mermaid'), { recursive: true });
fs.copyFileSync(path.join(mermaidDist, 'mermaid.esm.min.mjs'), path.join(dist, 'assets/mermaid/mermaid.esm.min.mjs'));
copyTree(path.join(mermaidDist, 'chunks/mermaid.esm.min'), path.join(dist, 'assets/mermaid/chunks/mermaid.esm.min'), (name) =>
  name.endsWith('.mjs'),
);

// Self-hosted fonts (latin subset, variable weight) and their OFL licenses.
const FONTS = {
  'space-grotesk': 'space-grotesk-latin-wght-normal.woff2',
  'jetbrains-mono': 'jetbrains-mono-latin-wght-normal.woff2',
};
fs.mkdirSync(path.join(dist, 'assets/fonts'), { recursive: true });
for (const [name, file] of Object.entries(FONTS)) {
  const pkg = path.join(siteDir, 'node_modules/@fontsource-variable', name);
  fs.copyFileSync(path.join(pkg, 'files', file), path.join(dist, 'assets/fonts', file));
  fs.copyFileSync(path.join(pkg, 'LICENSE'), path.join(dist, 'assets/fonts', `${name}.LICENSE.txt`));
}

if (withSearch) {
  const pagefind = await import('pagefind');
  const { index, errors } = await pagefind.createIndex({});
  if (errors.length) throw new Error(`pagefind: ${errors.join('\n')}`);
  const added = await index.addDirectory({ path: dist });
  if (added.errors.length) throw new Error(`pagefind: ${added.errors.join('\n')}`);
  const written = await index.writeFiles({ outputPath: path.join(dist, 'pagefind') });
  if (written.errors.length) throw new Error(`pagefind: ${written.errors.join('\n')}`);
  await pagefind.close();
  console.log(`Search index: ${added.page_count} page(s)`);
}

const seconds = ((performance.now() - started) / 1000).toFixed(1);
console.log(
  `Built ${content.published.length} lesson page(s) and ${content.phases.length} phase page(s) into ${path.relative(REPO_ROOT, dist)}/ in ${seconds}s (base ${base})`,
);
