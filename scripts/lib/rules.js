// The lesson contract from CLAUDE.md, expressed as data the validator checks.

export const LESSON_TYPES = ['build', 'learn', 'case-study', 'interview'];
export const TRACKS = ['lld', 'hld', 'both'];
export const FENCE_LANGS = ['java', 'csharp', 'bash', 'console', 'text', 'json', 'yaml', 'mermaid'];

const BASE_SECTIONS = [
  'Learning Objectives',
  'The Problem',
  'The Concept',
  'Build It',
  'Run It',
  'Break It',
  'Interview Angle',
  'Exercises',
  'Key Terms',
  'Further Reading',
];

// Booking-style LLD problems where Break It (double booking, races) is required.
const BOOKING_LESSONS = new Set([
  '04-lld-problem-families/13-bookmyshow',
  '04-lld-problem-families/15-car-rental',
  '04-lld-problem-families/16-hotel-booking',
  '04-lld-problem-families/17-airline-management',
]);

// Returns { required: [...], ordered: [...] }. `ordered` is the base sequence that must appear in order.
export function requiredSections({ phase, type, track }, phaseSlug, lessonSlug) {
  const key = `${phaseSlug}/${lessonSlug}`;
  const breakItRequired = track === 'hld' || phase === 3 || BOOKING_LESSONS.has(key);
  const ordered = BASE_SECTIONS.filter((s) => s !== 'Break It' || breakItRequired);
  const extra = [];

  const isLldProblem = phase === 4 && type === 'build';
  if (isLldProblem) extra.push('Requirements', 'Class Diagram', 'Extensions');

  if (type === 'case-study') extra.push('Estimates', 'API', 'Data Model', 'High-Level Design', 'Deep Dives');

  const lessonNumber = Number(lessonSlug.slice(0, 2));
  const isPatternLesson = phase === 2 && lessonNumber <= 24;
  if (isPatternLesson) extra.push("Where You've Already Seen It");

  return { ordered, required: [...ordered, ...extra] };
}

// Lessons of type "interview" may be prose only; every other type ships code in both languages.
export function codeRequired(type) {
  return type !== 'interview';
}

export const QUIZ_STAGES = ['pre', 'check', 'check', 'check', 'post', 'post'];
export const QUIZ_OPTIONS = 4;
export const MIN_TESTS = 5;
