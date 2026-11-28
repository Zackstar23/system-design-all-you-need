#!/usr/bin/env node
// Validates the repo against the lesson contract in CLAUDE.md.
// Usage: node scripts/validate.js [phases/<phase>/<lesson> ...]
// Exits 1 if any error is found. Warnings are printed but don't fail the run.

import fs from 'node:fs';
import path from 'node:path';
import { checkRoadmap } from './lib/roadmap.js';
import { loadRoadmap, lessonDirsOnDisk, REPO_ROOT } from './lib/repo.js';
import { splitFrontmatter, sections, fences, linesOutsideFences } from './lib/markdown.js';
import {
  SNIPPET_LINE,
  parseSnippetRef,
  findSourceFiles,
  extractRegion,
  checkRegionBalance,
  listFiles,
  SOURCE_EXTENSIONS,
} from './lib/snippets.js';
import { lessonConventions } from './lib/conventions.js';
import {
  LESSON_TYPES,
  TRACKS,
  FENCE_LANGS,
  requiredSections,
  codeRequired,
  QUIZ_STAGES,
  QUIZ_OPTIONS,
  MIN_TESTS,
} from './lib/rules.js';

const root = REPO_ROOT;
const errors = [];
const warnings = [];
const error = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));

// ---------------------------------------------------------------- ROADMAP

const roadmap = loadRoadmap(root);
errors.push(...roadmap.errors, ...checkRoadmap(roadmap));

const lessonsByPath = new Map();
for (const phase of roadmap.phases) {
  for (const lesson of phase.lessons) lessonsByPath.set(lesson.path, { phase, lesson });
}

const onDisk = lessonDirsOnDisk(root);
for (const dir of onDisk) {
  if (!lessonsByPath.has(dir)) error(dir, 'folder is not listed in ROADMAP.md (add it there first, or rename the folder)');
}
for (const { lesson } of lessonsByPath.values()) {
  if (lesson.status === 'done' && !exists(lesson.path)) error(lesson.path, 'ROADMAP.md marks this lesson done but the folder does not exist');
}

// ---------------------------------------------------------------- lessons

const requested = process.argv.slice(2).map((p) => p.replace(/\/+$/, ''));
const targets = (requested.length ? requested : onDisk).filter((dir) => lessonsByPath.has(dir));
const slnx = exists('SystemDesign.slnx') ? read('SystemDesign.slnx') : '';

for (const dir of targets) validateLesson(dir, lessonsByPath.get(dir));

function validateLesson(dir, { phase, lesson }) {
  const docsPath = `${dir}/docs/en.md`;
  if (!exists(docsPath)) {
    error(dir, 'missing docs/en.md');
    return;
  }
  const meta = validateDocs(docsPath, phase, lesson);
  if (!meta) return;
  validateQuiz(`${dir}/quiz.json`, lesson, meta);
  if (codeRequired(meta.type) || exists(`${dir}/code`)) validateCode(dir, phase, lesson);
  if (meta.type === 'case-study' && !exists(`${dir}/compose.yaml`)) error(dir, 'case-study lessons need a compose.yaml');
}

function validateDocs(docsPath, phase, lesson) {
  const text = read(docsPath);
  let parsed;
  try {
    parsed = splitFrontmatter(text);
  } catch (e) {
    error(docsPath, e.message);
    return null;
  }
  const { data: meta, body, bodyStartLine } = parsed;
  const at = (index) => `${docsPath}:${bodyStartLine + index}`;
  if (!meta) {
    error(docsPath, 'missing frontmatter block');
    return null;
  }

  // Frontmatter
  const expect = (key, ok, message) => {
    if (!(key in meta)) error(docsPath, `frontmatter is missing "${key}"`);
    else if (!ok(meta[key])) error(docsPath, `frontmatter "${key}" ${message}`);
  };
  expect('title', (v) => v === lesson.title, `must match ROADMAP.md ("${lesson.title}")`);
  expect('phase', (v) => v === phase.number, `must be ${phase.number}`);
  expect('lesson', (v) => v === lesson.number, `must be ${lesson.number}`);
  expect('type', (v) => LESSON_TYPES.includes(v), `must be one of ${LESSON_TYPES.join(', ')}`);
  expect('track', (v) => TRACKS.includes(v), `must be one of ${TRACKS.join(', ')}`);
  expect('flagship', (v) => v === lesson.flagship, `must be ${lesson.flagship} to match ROADMAP.md`);
  expect('prerequisites', Array.isArray, 'must be a list, e.g. [] or [phases/06-building-blocks/02-load-balancer]');
  expect('time_minutes', (v) => Number.isInteger(v) && v > 0, 'must be a positive integer');
  for (const prereq of Array.isArray(meta.prerequisites) ? meta.prerequisites : []) {
    if (!lessonsByPath.has(prereq)) error(docsPath, `prerequisite "${prereq}" is not a lesson folder in ROADMAP.md`);
  }

  // Title and hook
  const content = [...linesOutsideFences(body)].filter((l) => !l.inFence && l.line.trim());
  const h1 = content[0]?.line.match(/^# (.+)$/);
  if (!h1) error(docsPath, 'the first line after the frontmatter must be "# <title>"');
  else if (h1[1] !== meta.title) error(at(content[0].index), `heading "${h1[1]}" does not match the title "${meta.title}"`);
  if (!content[1]?.line.startsWith('> ')) error(docsPath, 'a one-line "> hook" must follow the title');

  // Sections
  const found = sections(body);
  const titles = found.map((s) => s.title);
  const { ordered, required } = requiredSections(meta, phase.slug, lesson.slug);
  for (const name of required) {
    if (!titles.includes(name)) error(docsPath, `missing section "## ${name}"`);
  }
  const positions = ordered.map((name) => titles.indexOf(name)).filter((i) => i !== -1);
  if (positions.some((p, i) => i > 0 && p < positions[i - 1])) {
    error(docsPath, `sections are out of order; expected: ${ordered.join(' > ')}`);
  }
  const objectives = found.find((s) => s.title === 'Learning Objectives');
  if (objectives) {
    const bullets = objectives.lines.filter((l) => /^- /.test(l)).length;
    if (bullets < 4 || bullets > 6) error(docsPath, `Learning Objectives needs 4 to 6 bullets, found ${bullets}`);
  }
  const runIt = found.find((s) => s.title === 'Run It');
  if (runIt) {
    const textBlocks = fences(runIt.lines.join('\n')).filter((f) => f.lang === 'text').length;
    if (textBlocks !== 1) error(docsPath, `Run It needs exactly one \`text\` block with the expected output, found ${textBlocks}`);
  }

  // Code fences and diagrams
  for (const fence of fences(body)) {
    if (!fence.closed) error(at(fence.openIndex), 'code block is never closed');
    else if (!FENCE_LANGS.includes(fence.lang)) {
      error(at(fence.openIndex), `code block language "${fence.lang || '(none)'}" must be one of ${FENCE_LANGS.join(', ')}`);
    }
  }
  body.split(/\r?\n/).forEach((line, index) => {
    if (/[─-╿]/.test(line)) error(at(index), 'box-drawing characters found; use a Mermaid diagram instead');
  });

  validateSnippetIncludes(docsPath, body, at, path.dirname(path.dirname(docsPath)));
  return meta;
}

function validateSnippetIncludes(docsPath, body, at, lessonDir) {
  const lines = body.split(/\r?\n/);
  for (const { line, index, inFence } of linesOutsideFences(body)) {
    const match = !inFence && line.match(SNIPPET_LINE);
    if (!match) continue;
    const ref = parseSnippetRef(match[1]);
    if (!ref) {
      error(at(index), `bad snippet reference "${match[1]}"; expected java/<File>.java#region or csharp/<File>.cs#region`);
      continue;
    }
    // Includes come in pairs: a java line immediately followed by a csharp line.
    if (ref.lang === 'java') {
      const next = parseSnippetRef(lines[index + 1]?.match(SNIPPET_LINE)?.[1] ?? '');
      if (next?.lang !== 'csharp') error(at(index), 'a java snippet must be followed directly by its csharp pair');
    } else {
      const prev = parseSnippetRef(lines[index - 1]?.match(SNIPPET_LINE)?.[1] ?? '');
      if (prev?.lang !== 'java') error(at(index), 'a csharp snippet must directly follow its java pair');
    }
    const files = findSourceFiles(path.join(root, lessonDir), ref.lang, ref.file);
    if (files.length === 0) {
      error(at(index), `snippet file "${ref.file}" not found under code/${ref.lang}`);
    } else if (files.length > 1) {
      error(at(index), `snippet file "${ref.file}" is ambiguous; use more of its path`);
    } else if (extractRegion(fs.readFileSync(files[0], 'utf8'), ref.lang, ref.region) === null) {
      error(at(index), `region "${ref.region}" not found in ${path.relative(root, files[0])}`);
    }
  }
}

function validateQuiz(quizPath, lesson, meta) {
  if (!exists(quizPath)) {
    error(quizPath, 'missing quiz.json');
    return;
  }
  let quiz;
  try {
    quiz = JSON.parse(read(quizPath));
  } catch (e) {
    error(quizPath, `invalid JSON: ${e.message}`);
    return;
  }
  if (quiz.lesson !== lesson.slug) error(quizPath, `"lesson" must be "${lesson.slug}"`);
  if (quiz.title !== meta.title) error(quizPath, `"title" must be "${meta.title}"`);
  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
  const stages = questions.map((q) => q.stage).join(',');
  if (questions.length !== QUIZ_STAGES.length || stages !== QUIZ_STAGES.join(',')) {
    error(quizPath, `needs exactly 6 questions with stages ${QUIZ_STAGES.join(', ')}; found [${stages}]`);
  }
  let longestIsCorrect = 0;
  questions.forEach((q, i) => {
    const where = `${quizPath} question ${i + 1}`;
    if (typeof q.question !== 'string' || !q.question.trim()) error(where, '"question" must be a non-empty string');
    if (!Array.isArray(q.options) || q.options.length !== QUIZ_OPTIONS || !q.options.every((o) => typeof o === 'string' && o.trim())) {
      error(where, `"options" must be ${QUIZ_OPTIONS} non-empty strings`);
      return;
    }
    if (new Set(q.options).size !== q.options.length) error(where, 'options must be distinct');
    if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) {
      error(where, `"correct" must be an index from 0 to ${q.options.length - 1}`);
    }
    if (typeof q.explanation !== 'string' || !q.explanation.trim()) error(where, '"explanation" must be a non-empty string');
    const lengths = q.options.map((o) => o.length);
    if (lengths[q.correct] === Math.max(...lengths) && lengths.filter((l) => l === lengths[q.correct]).length === 1) longestIsCorrect++;
  });
  const positions = new Set(questions.map((q) => q.correct));
  if (questions.length && positions.size < 3) error(quizPath, 'spread correct answers across at least 3 different positions');
  if (longestIsCorrect > questions.length / 2) {
    warn(quizPath, `the correct option is the longest in ${longestIsCorrect} of ${questions.length} questions; even out option lengths`);
  }
}

function validateCode(dir, phase, lesson) {
  const names = lessonConventions(phase.number, lesson.slug);

  // Java
  const javaMain = `${dir}/code/java/src/main/java/${names.javaPackageDir}`;
  const javaTest = `${dir}/code/java/src/test/java/${names.javaPackageDir}`;
  if (!exists(`${javaMain}/Main.java`)) error(dir, `missing Java entry point ${javaMain}/Main.java (package ${names.javaPackage})`);
  const javaTests = testNames(path.join(root, javaTest), 'java');
  if (!exists(javaTest)) error(dir, `missing Java tests in ${javaTest}`);
  else if (javaTests.length < MIN_TESTS) error(dir, `Java needs at least ${MIN_TESTS} tests, found ${javaTests.length}`);

  // C#
  const csSrc = `${dir}/code/csharp/src/${names.csharpProject}.csproj`;
  const csTests = `${dir}/code/csharp/tests/${names.csharpTestProject}.csproj`;
  if (!exists(csSrc)) error(dir, `missing ${csSrc}`);
  if (!exists(csTests)) error(dir, `missing ${csTests}`);
  if (!exists(`${dir}/code/csharp/src/Program.cs`)) error(dir, 'missing C# entry point code/csharp/src/Program.cs');
  for (const proj of [csSrc, csTests]) {
    if (exists(proj) && !slnx.includes(`Path="${proj}"`)) error(proj, 'not listed in SystemDesign.slnx (run dotnet sln SystemDesign.slnx add <csproj>)');
  }
  const csharpTests = testNames(path.join(root, dir, 'code/csharp/tests'), 'csharp');
  if (exists(csTests) && csharpTests.length < MIN_TESTS) error(dir, `C# needs at least ${MIN_TESTS} tests, found ${csharpTests.length}`);

  // Mirrored test names: emptyListGivesNoDays (Java) <-> EmptyListGivesNoDays (C#)
  const key = (n) => n.toLowerCase();
  const javaSet = new Set(javaTests.map(key));
  const csSet = new Set(csharpTests.map(key));
  for (const t of javaTests) if (!csSet.has(key(t))) error(dir, `Java test "${t}" has no C# twin`);
  for (const t of csharpTests) if (!javaSet.has(key(t))) error(dir, `C# test "${t}" has no Java twin`);

  // Region markers must be balanced in every source file
  for (const lang of ['java', 'csharp']) {
    const codeDir = path.join(root, dir, 'code', lang);
    for (const rel of listFiles(codeDir, SOURCE_EXTENSIONS[lang])) {
      for (const problem of checkRegionBalance(fs.readFileSync(path.join(codeDir, rel), 'utf8'), lang)) {
        error(`${dir}/code/${lang}/${rel}`, problem);
      }
    }
  }
}

function testNames(dir, lang) {
  const pattern =
    lang === 'java'
      ? /@(?:Test|ParameterizedTest|RepeatedTest)\b[\s\S]*?\bvoid\s+(\w+)\s*\(/g
      : /\[(?:Fact|Theory)\b[^\]]*\][\s\S]*?\b(?:void|Task)\s+(\w+)\s*\(/g;
  return listFiles(dir, SOURCE_EXTENSIONS[lang]).flatMap((rel) =>
    [...fs.readFileSync(path.join(dir, rel), 'utf8').matchAll(pattern)].map((m) => m[1]),
  );
}

// ---------------------------------------------------------------- report

for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);
const done = roadmap.phases.flatMap((p) => p.lessons).filter((l) => l.status === 'done').length;
const summary = `${targets.length} lesson folder(s) checked, ${done} lesson(s) marked done in ROADMAP.md`;
if (errors.length) {
  console.error(`\n${errors.length} error(s), ${warnings.length} warning(s). ${summary}.`);
  process.exit(1);
}
console.log(`OK: ${summary}, ${warnings.length} warning(s).`);
