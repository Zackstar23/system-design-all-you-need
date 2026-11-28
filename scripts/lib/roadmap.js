// Parses ROADMAP.md into phases and lessons. ROADMAP.md is the source of truth for slugs.

const PHASE_HEADING = /^## Phase (\d+): (.+) \((\d+) lessons, track: (\w+)\)\s*$/;
const LESSON_ROW = /^\| (\d{2}) \| (.+?) \| `phases\/([^/`]+)\/([^/`]+)` \| (.*?) \| (\w+) \|\s*$/;
const TOTAL_LINE = /^Total: (\d+) lessons in (\d+) phases\./;

export function parseRoadmap(text) {
  const phases = [];
  const errors = [];
  let declaredTotal = null;
  let current = null;

  text.split(/\r?\n/).forEach((line, index) => {
    const lineNo = index + 1;
    const total = line.match(TOTAL_LINE);
    if (total) {
      declaredTotal = { lessons: Number(total[1]), phases: Number(total[2]) };
      return;
    }
    const heading = line.match(PHASE_HEADING);
    if (heading) {
      current = {
        number: Number(heading[1]),
        title: heading[2],
        declaredCount: Number(heading[3]),
        track: heading[4],
        slug: null,
        lessons: [],
      };
      phases.push(current);
      return;
    }
    if (!current) return;
    const row = line.match(LESSON_ROW);
    if (!row) {
      if (/^\| \d/.test(line)) errors.push(`ROADMAP.md:${lineNo}: lesson row does not match the expected format`);
      return;
    }
    const [, num, title, phaseSlug, lessonSlug, flagship, status] = row;
    current.slug ??= phaseSlug;
    if (phaseSlug !== current.slug) {
      errors.push(`ROADMAP.md:${lineNo}: folder uses phase "${phaseSlug}" but the phase is "${current.slug}"`);
    }
    current.lessons.push({
      number: Number(num),
      title,
      phaseSlug,
      slug: lessonSlug,
      path: `phases/${phaseSlug}/${lessonSlug}`,
      flagship: flagship.trim() === 'yes',
      status,
      line: lineNo,
    });
  });

  return { phases, declaredTotal, errors };
}

export function checkRoadmap({ phases, declaredTotal }) {
  const errors = [];
  const seen = new Set();
  phases.forEach((phase, i) => {
    if (phase.number !== i) errors.push(`ROADMAP.md: phase ${phase.number} is out of order (expected ${i})`);
    if (!phase.slug?.startsWith(`${String(phase.number).padStart(2, '0')}-`)) {
      errors.push(`ROADMAP.md: phase ${phase.number} folder "${phase.slug}" must start with its number`);
    }
    if (phase.lessons.length !== phase.declaredCount) {
      errors.push(`ROADMAP.md: phase ${phase.number} declares ${phase.declaredCount} lessons but lists ${phase.lessons.length}`);
    }
    phase.lessons.forEach((lesson, j) => {
      const nn = String(j + 1).padStart(2, '0');
      if (lesson.number !== j + 1) errors.push(`ROADMAP.md:${lesson.line}: lesson number ${lesson.number} should be ${j + 1}`);
      if (!lesson.slug.startsWith(`${nn}-`)) errors.push(`ROADMAP.md:${lesson.line}: folder "${lesson.slug}" must start with "${nn}-"`);
      if (!/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/.test(lesson.slug)) errors.push(`ROADMAP.md:${lesson.line}: folder "${lesson.slug}" is not a lowercase hyphenated slug`);
      if (!['planned', 'done'].includes(lesson.status)) errors.push(`ROADMAP.md:${lesson.line}: status must be "planned" or "done"`);
      if (seen.has(lesson.path)) errors.push(`ROADMAP.md:${lesson.line}: duplicate folder ${lesson.path}`);
      seen.add(lesson.path);
    });
  });
  const lessonCount = phases.reduce((sum, p) => sum + p.lessons.length, 0);
  if (!declaredTotal) {
    errors.push('ROADMAP.md: missing "Total: N lessons in M phases." line');
  } else if (declaredTotal.lessons !== lessonCount || declaredTotal.phases !== phases.length) {
    errors.push(`ROADMAP.md: says ${declaredTotal.lessons} lessons in ${declaredTotal.phases} phases, found ${lessonCount} in ${phases.length}`);
  }
  return errors;
}
