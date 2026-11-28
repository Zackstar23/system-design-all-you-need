// HTML templates for every page. Pages are fully rendered at build time; JavaScript only
// adds tabs, the quiz, progress, copy buttons, theme switching, diagrams and search.

import { escapeHtml as e } from './render.js';

export const SITE_NAME = 'System Design All You Need';
export const REPO_URL = 'https://github.com/Zackstar23/system-design-all-you-need';
const TAGLINE = 'Learn LLD and HLD by building every pattern, problem and component in Java and C#, then breaking it.';

const STAGE_LABEL = { pre: 'Before you start', check: 'Check', post: 'Interview' };
const TRACK_LABEL = { lld: 'LLD', hld: 'HLD', both: 'LLD + HLD' };
const pad = (n) => String(n).padStart(2, '0');

export function createPages({ base }) {
  const url = (p = '') => `${base}${p}`;
  const phaseUrl = (phase) => url(`phase/${phase.slug}/`);
  const lessonUrl = (phase, lesson) => url(`learn/${phase.slug}/${lesson.slug}/`);

  function layout({ title, description = TAGLINE, body, mermaid = false, bodyClass = '' }) {
    const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(fullTitle)}</title>
<meta name="description" content="${e(description)}">
<link rel="icon" href="${url('assets/favicon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${url('assets/style.css')}">
<link rel="stylesheet" href="${url('pagefind/pagefind-ui.css')}">
<script>
  document.documentElement.classList.add('js');
  try { var t = JSON.parse(localStorage.getItem('sdayn:theme')); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch (err) {}
</script>
<script src="${url('pagefind/pagefind-ui.js')}" defer></script>
<script src="${url('assets/app.js')}" defer></script>
</head>
<body class="${bodyClass}" data-base="${e(base)}"${mermaid ? ' data-mermaid' : ''}>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="${url()}"><span class="brand-mark" aria-hidden="true">SD</span><span class="brand-name">${SITE_NAME}</span></a>
    <nav class="site-nav" aria-label="Main">
      <a href="${url('roadmap/')}">Roadmap</a>
      <a href="${REPO_URL}">GitHub</a>
    </nav>
    <div class="header-tools">
      <div id="search" class="search" role="search"></div>
      <button type="button" class="theme-toggle" aria-label="Switch colour theme" title="Switch colour theme">
        <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
      </button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <p>${SITE_NAME} is free and open source under the <a href="${REPO_URL}/blob/main/LICENSE">MIT license</a>. Progress is saved only in this browser.</p>
  </div>
</footer>
</body>
</html>
`;
  }

  // ------------------------------------------------------------ shared pieces

  const publishedCount = (phase) => phase.lessons.filter((l) => l.published).length;
  const lessonIds = (phase) => phase.lessons.map((l) => l.id).join(' ');

  function progressBar(phase) {
    return `<div class="progress" data-progress="${e(lessonIds(phase))}" hidden>
  <div class="progress-track"><div class="progress-fill"></div></div>
  <span class="progress-text"></span>
</div>`;
  }

  function lessonRow(phase, lesson) {
    const name = lesson.published
      ? `<a href="${lessonUrl(phase, lesson)}">${e(lesson.title)}</a>`
      : `<span class="unpublished">${e(lesson.title)}</span>`;
    const flag = lesson.flagship ? '<span class="badge flagship" title="Flagship lesson">Flagship</span>' : '';
    const status = lesson.status === 'done'
      ? '<span class="badge done">Ready</span>'
      : '<span class="badge planned">Planned</span>';
    const minutes = lesson.meta?.time_minutes ? `<span class="minutes">${lesson.meta.time_minutes} min</span>` : '';
    return `<li class="lesson-row" data-lesson-id="${e(lesson.id)}">
  <span class="lesson-num">${pad(lesson.number)}</span>
  <span class="lesson-name">${name} ${flag}</span>
  <span class="lesson-meta">${minutes}${status}<span class="check" aria-label="Completed" title="Completed">✓</span></span>
</li>`;
  }

  // ------------------------------------------------------------ pages

  function home({ phases, published }) {
    const totalLessons = phases.reduce((n, p) => n + p.lessons.length, 0);
    const first = published[0];
    const start = first
      ? `<a class="button primary" href="${lessonUrl(first.phase, first.lesson)}">Start with lesson 1</a>`
      : '';
    const cards = phases
      .map(
        (phase) => `<li class="phase-card" data-track="${e(phase.track)}">
  <a href="${phaseUrl(phase)}">
    <span class="phase-num">Phase ${phase.number}</span>
    <span class="phase-title">${e(phase.title)}</span>
    <span class="phase-meta">${phase.lessons.length} lessons · ${TRACK_LABEL[phase.track] ?? e(phase.track)} · ${publishedCount(phase)} ready</span>
  </a>
  ${progressBar(phase)}
</li>`,
      )
      .join('\n');

    return layout({
      title: '',
      bodyClass: 'page-home',
      body: `<section class="hero">
  <div class="wrap">
    <h1>Learn system design by building it.</h1>
    <p class="lead">${e(TAGLINE)}</p>
    <div class="hero-actions">${start}<a class="button" href="${url('roadmap/')}">See the roadmap</a></div>
    <dl class="stats">
      <div><dt>Lessons</dt><dd>${totalLessons}</dd></div>
      <div><dt>Phases</dt><dd>${phases.length}</dd></div>
      <div><dt>Languages</dt><dd>Java + C#</dd></div>
      <div><dt>Ready now</dt><dd>${published.length}</dd></div>
    </dl>
  </div>
</section>
<section class="wrap section">
  <h2>How every lesson works</h2>
  <ol class="loop">
    <li><strong>Problem</strong><span>Why it matters, with requirements.</span></li>
    <li><strong>Concept</strong><span>Intuition and diagrams before code.</span></li>
    <li><strong>Build</strong><span>Java and C# side by side, simplest first.</span></li>
    <li><strong>Run</strong><span>Commands and the exact output.</span></li>
    <li><strong>Break</strong><span>Cause a failure on purpose.</span></li>
    <li><strong>Interview</strong><span>Follow-ups and a 2-minute answer.</span></li>
  </ol>
</section>
<section class="wrap section">
  <h2>Phases</h2>
  <ul class="phase-grid">
${cards}
  </ul>
</section>`,
    });
  }

  function roadmap({ phases }) {
    const sections = phases
      .map(
        (phase) => `<section class="roadmap-phase" id="${e(phase.slug)}">
  <h2><a href="${phaseUrl(phase)}">Phase ${phase.number}: ${e(phase.title)}</a></h2>
  <p class="phase-meta">${phase.lessons.length} lessons · ${TRACK_LABEL[phase.track] ?? e(phase.track)} track · ${publishedCount(phase)} ready</p>
  ${progressBar(phase)}
  <ol class="lesson-list">
${phase.lessons.map((l) => lessonRow(phase, l)).join('\n')}
  </ol>
</section>`,
      )
      .join('\n');
    return layout({
      title: 'Roadmap',
      description: 'Every phase and lesson in the course, in order.',
      body: `<div class="wrap narrow">
  <header class="page-head">
    <h1>Roadmap</h1>
    <p class="lead">${phases.reduce((n, p) => n + p.lessons.length, 0)} lessons in ${phases.length} phases. Flagship lessons go deepest and set the pattern for their family.</p>
  </header>
${sections}
</div>`,
    });
  }

  function phasePage({ phase, prev, next }) {
    const nav = pager(
      prev && { href: phaseUrl(prev), label: `Phase ${prev.number}: ${prev.title}` },
      next && { href: phaseUrl(next), label: `Phase ${next.number}: ${next.title}` },
    );
    return layout({
      title: `Phase ${phase.number}: ${phase.title}`,
      description: `${phase.lessons.length} lessons on ${phase.title}.`,
      body: `<div class="wrap narrow">
  <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${url('roadmap/')}">Roadmap</a><span>Phase ${phase.number}</span></nav>
  <header class="page-head">
    <h1>Phase ${phase.number}: ${e(phase.title)}</h1>
    <p class="lead">${phase.lessons.length} lessons · ${TRACK_LABEL[phase.track] ?? e(phase.track)} track · ${publishedCount(phase)} ready</p>
    ${progressBar(phase)}
  </header>
  <ol class="lesson-list">
${phase.lessons.map((l) => lessonRow(phase, l)).join('\n')}
  </ol>
  ${nav}
</div>`,
    });
  }

  function quizQuestion(q, index) {
    const options = q.options
      .map((o, i) => `<button type="button" class="option" data-option="${i}"><span class="option-key">${'ABCD'[i] ?? i + 1}</span><span>${e(o)}</span></button>`)
      .join('');
    return `<li class="question" data-index="${index}" data-correct="${q.correct}">
  <p class="stage">${STAGE_LABEL[q.stage] ?? e(q.stage)}</p>
  <p class="question-text">${e(q.question)}</p>
  <div class="options" role="group" aria-label="Answers">${options}</div>
  <p class="feedback" aria-live="polite" hidden></p>
  <p class="explanation" hidden>${e(q.explanation)}</p>
</li>`;
  }

  function lessonPage({ phase, lesson, rendered, codeBrowser, prev, next }) {
    const m = lesson.meta;
    const questions = lesson.quiz?.questions ?? [];
    const pre = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.stage === 'pre');
    const rest = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.stage !== 'pre');
    const quizAttrs = `data-quiz="${e(lesson.id)}" data-total="${questions.length}"`;
    const noscript = '<noscript><p class="note">The quiz needs JavaScript.</p></noscript>';

    const preQuiz = pre.length
      ? `<aside class="quiz quiz-pre" ${quizAttrs} data-pagefind-ignore>
  <ol class="questions">${pre.map(({ q, i }) => quizQuestion(q, i)).join('')}</ol>${noscript}
</aside>`
      : '';
    const mainQuiz = rest.length
      ? `<section class="quiz" ${quizAttrs} data-pagefind-ignore>
  <h2 id="quiz"><a class="anchor" href="#quiz" aria-hidden="true" tabindex="-1">#</a>Quiz</h2>
  <ol class="questions">${rest.map(({ q, i }) => quizQuestion(q, i)).join('')}</ol>${noscript}
  <p class="quiz-score" aria-live="polite" hidden></p>
</section>`
      : '';
    const fullCode = codeBrowser
      ? `<section class="full-code" data-pagefind-ignore>
  <h2 id="full-code"><a class="anchor" href="#full-code" aria-hidden="true" tabindex="-1">#</a>View full code</h2>
  <p>Every file in this lesson, exactly as CI builds and tests it. <a href="${REPO_URL}/tree/main/${lesson.path}/code">Browse on GitHub</a>.</p>
  ${codeBrowser}
</section>`
      : '';

    const toc = [...rendered.toc];
    if (mainQuiz) toc.push({ id: 'quiz', html: 'Quiz' });
    if (fullCode) toc.push({ id: 'full-code', html: 'View full code' });

    const facts = [
      `Phase ${phase.number} · Lesson ${lesson.number}`,
      m.time_minutes ? `${m.time_minutes} min` : '',
      m.type ? e(m.type) : '',
      m.track ? `${TRACK_LABEL[m.track] ?? e(m.track)}` : '',
      lesson.flagship ? 'Flagship' : '',
    ].filter(Boolean);

    const nav = pager(
      prev && { href: lessonUrl(prev.phase, prev.lesson), label: prev.lesson.title },
      next && { href: lessonUrl(next.phase, next.lesson), label: next.lesson.title },
    );

    return layout({
      title: lesson.title,
      description: `${lesson.title}: lesson ${lesson.number} of Phase ${phase.number}, ${phase.title}.`,
      mermaid: rendered.hasMermaid,
      bodyClass: 'page-lesson',
      body: `<div class="wrap lesson-layout">
  <aside class="toc" aria-label="On this page">
    <p class="toc-title">On this page</p>
    <ol>${toc.map((t) => `<li><a href="#${t.id}">${t.html}</a></li>`).join('')}</ol>
  </aside>
  <article class="lesson" data-lesson="${e(lesson.id)}">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${url('roadmap/')}">Roadmap</a><a href="${phaseUrl(phase)}">Phase ${phase.number}: ${e(phase.title)}</a></nav>
    <header class="lesson-head">
      <h1>${e(lesson.title)}</h1>
      <p class="facts">${facts.map((f) => `<span>${f}</span>`).join('')}</p>
      <div class="lang-switch" data-lang-switch hidden>
        <span>Code in</span>
        <button type="button" data-set-lang="java">Java</button>
        <button type="button" data-set-lang="csharp">C#</button>
      </div>
    </header>
    ${preQuiz}
    <div class="prose" data-pagefind-body>
${rendered.html}
    </div>
    ${mainQuiz}
    ${fullCode}
    <div class="lesson-actions">
      <button type="button" class="button complete-toggle" data-complete="${e(lesson.id)}" hidden>Mark lesson complete</button>
      <a class="edit-link" href="${REPO_URL}/edit/main/${lesson.path}/docs/en.md">Suggest an edit</a>
    </div>
    ${nav}
  </article>
</div>`,
    });
  }

  function pager(prev, next) {
    if (!prev && !next) return '';
    const link = (item, dir) =>
      item
        ? `<a class="pager-${dir}" href="${item.href}"><span class="pager-dir">${dir === 'prev' ? 'Previous' : 'Next'}</span><span class="pager-label">${e(item.label)}</span></a>`
        : '<span></span>';
    return `<nav class="pager" aria-label="Pagination">${link(prev, 'prev')}${link(next, 'next')}</nav>`;
  }

  function notFound() {
    return layout({
      title: 'Page not found',
      body: `<div class="wrap narrow page-head">
  <h1>Page not found</h1>
  <p class="lead">That page doesn't exist, or the lesson hasn't been written yet.</p>
  <p><a class="button" href="${url('roadmap/')}">Go to the roadmap</a></p>
</div>`,
    });
  }

  return { home, roadmap, phasePage, lessonPage, notFound };
}
