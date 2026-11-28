// Snippet regions: `// region name` / `// endregion` in Java, `#region name` / `#endregion` in C#.
// Docs pull them in with a pair of lines:
//   <!-- snippet: java/HashRing.java#addNode -->
//   <!-- snippet: csharp/HashRing.cs#addNode -->

import fs from 'node:fs';
import path from 'node:path';

export const SNIPPET_LINE = /^<!--\s*snippet:\s*(\S+?)\s*-->\s*$/;
const SNIPPET_REF = /^(java|csharp)\/(.+)#([\w-]+)$/;

const MARKERS = {
  java: { start: /^\s*\/\/\s*region\s+([\w-]+)\s*$/, end: /^\s*\/\/\s*endregion\b/ },
  csharp: { start: /^\s*#region\s+([\w-]+)\s*$/, end: /^\s*#endregion\b/ },
};

export const SOURCE_EXTENSIONS = { java: ['.java'], csharp: ['.cs'] };
const IGNORED_DIRS = new Set(['build', 'bin', 'obj', '.gradle', 'node_modules']);

export function parseSnippetRef(ref) {
  const match = ref.match(SNIPPET_REF);
  return match ? { lang: match[1], file: match[2], region: match[3] } : null;
}

// Lists files under dir (recursively), skipping build output. Paths are POSIX-style and relative to dir.
export function listFiles(dir, extensions) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) walk(full);
      } else if (!extensions || extensions.some((ext) => entry.name.endsWith(ext))) {
        out.push(path.relative(dir, full).split(path.sep).join('/'));
      }
    }
  };
  walk(dir);
  return out;
}

// Finds source files in code/<lang> whose path ends with the referenced path, e.g. "HashRing.java".
export function findSourceFiles(lessonDir, lang, file) {
  const codeDir = path.join(lessonDir, 'code', lang);
  return listFiles(codeDir, SOURCE_EXTENSIONS[lang])
    .filter((rel) => rel === file || rel.endsWith(`/${file}`))
    .map((rel) => path.join(codeDir, rel));
}

// Returns the region's lines, dedented, with nested region markers removed; null if not found.
export function extractRegion(source, lang, name) {
  const { start, end } = MARKERS[lang];
  const lines = source.split(/\r?\n/);
  const first = lines.findIndex((line) => line.match(start)?.[1] === name);
  if (first === -1) return null;
  const body = [];
  let depth = 1;
  for (let i = first + 1; i < lines.length; i++) {
    if (start.test(lines[i])) {
      depth++;
      continue;
    }
    if (end.test(lines[i])) {
      if (--depth === 0) return dedent(body).join('\n');
      continue;
    }
    body.push(lines[i]);
  }
  return null;
}

// Checks that every region in a file is closed, named once, and that no endregion is unmatched.
export function checkRegionBalance(source, lang) {
  const { start, end } = MARKERS[lang];
  const errors = [];
  const stack = [];
  const names = new Set();
  source.split(/\r?\n/).forEach((line, index) => {
    const opened = line.match(start);
    if (opened) {
      if (names.has(opened[1])) errors.push(`line ${index + 1}: region "${opened[1]}" is defined twice`);
      names.add(opened[1]);
      stack.push({ name: opened[1], line: index + 1 });
    } else if (end.test(line)) {
      if (!stack.pop()) errors.push(`line ${index + 1}: endregion without a matching region`);
    }
  });
  for (const open of stack) errors.push(`line ${open.line}: region "${open.name}" is never closed`);
  return errors;
}

export function stripRegionMarkers(source, lang) {
  const { start, end } = MARKERS[lang];
  return source
    .split(/\r?\n/)
    .filter((line) => !start.test(line) && !end.test(line))
    .join('\n');
}

function dedent(lines) {
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines.at(-1).trim()) lines.pop();
  return lines.map((l) => l.slice(min));
}
