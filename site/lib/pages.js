// HTML templates for every page. Pages are fully rendered at build time; JavaScript only
// adds tabs, the quiz, progress, the lesson drawer, scroll-spy, theme switching, diagrams and search.

import { escapeHtml as e } from './render.js';

export const SITE_NAME = 'System Design All You Need';
export const REPO_URL = 'https://github.com/Zackstar23/system-design-all-you-need';
const TAGLINE = 'Learn LLD and HLD by building every pattern, problem and component in Java and C#, then breaking it.';

// The "Ready now" stat stays hidden until there is enough to make it worth showing.
const READY_STAT_MIN = 20;
// Used for time estimates when a lesson has no time_minutes yet (it isn't written).
const DEFAULT_LESSON_MINUTES = 45;

const ENTRY_POINTS = [
  {
    title: 'LLD round in 2 weeks',
    blurb: 'Learn how the round runs, then work through the problem families interviewers ask most.',
    phase: 4,
    lesson: 1,
  },
  {
    title: 'New to design patterns',
    blurb: 'Start with classes, interfaces and SOLID, then move on to the 25 patterns.',
    phase: 1,
  },
  {
    title: 'Know the basics, want HLD',
    blurb: 'Estimation, availability, CAP and storage choices before the case studies.',
    phase: 5,
  },
  {
    title: 'Build real infrastructure',
    blurb: 'Write a load balancer, cache server, rate limiter and message queue yourself.',
    phase: 6,
  },
];

const STAGE_LABEL = { pre: 'Before you start', check: 'Check', post: 'Interview' };
const TRACK_LABEL = { lld: 'LLD', hld: 'HLD', both: 'LLD + HLD' };
const pad = (n) => String(n).padStart(2, '0');
const upper = (s) => String(s).toUpperCase();

const ICONS = {
  logo: `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
  <rect x="1.5" y="1.5" width="29" height="29" rx="2" class="logo-frame"/>
  <path d="M9.5 10.5h7v11h6" class="logo-trace"/>
  <circle cx="9.5" cy="10.5" r="3.2" class="logo-node"/>
  <circle cx="22.5" cy="21.5" r="3.2" class="logo-node logo-node-on"/>
</svg>`,
  star: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.3L8 11.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z"/></svg>',
  sun: '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
  moon: '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  collapse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  expand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  tick: '<svg class="tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>',
};

export function createPages({ base }) {
  const url = (p = '') => `${base}${p}`;
  const phaseUrl = (phase) => url(`phase/${phase.slug}/`);
  const lessonUrl = (phase, lesson) => url(`learn/${phase.slug}/${lesson.slug}/`);
  const lessonHref = (phase, lesson) => (lesson.published ? lessonUrl(phase, lesson) : `${phaseUrl(phase)}#${lesson.slug}`);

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
<link rel="preload" href="${url('assets/fonts/space-grotesk-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${url('assets/fonts/jetbrains-mono-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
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
  <div class="header-row">
    <a class="brand" href="${url()}" aria-label="${SITE_NAME}, home">
      ${ICONS.logo}
      <span class="wordmark"><span class="wordmark-main">System Design</span><span class="wordmark-sub">all you need</span></span>
    </a>
    <nav class="site-nav" aria-label="Main">
      <a href="${url('roadmap/')}">Roadmap</a>
    </nav>
    <div class="header-tools">
      <div id="search" class="search" role="search"></div>
      <a class="gh-star" href="${REPO_URL}" title="Star the course on GitHub">${ICONS.star}<span>Star</span><span class="gh-star-long">on GitHub</span></a>
      <button type="button" class="icon-button theme-toggle" aria-label="Switch colour theme" title="Switch colour theme">${ICONS.sun}${ICONS.moon}</button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-row">
    <p>${SITE_NAME} is free and open source under the <a href="${REPO_URL}/blob/main/LICENSE">MIT license</a>.</p>
    <p class="annot">Progress is saved only in this browser</p>
  </div>
</footer>
</body>
</html>
`;
  }

  // ------------------------------------------------------------ shared pieces

  const publishedCount = (phase) => phase.lessons.filter((l) => l.published).length;
  const lessonIds = (phase) => phase.lessons.map((l) => l.id).join(' ');
  const phaseHours = (phase) =>
    Math.round(phase.lessons.reduce((m, l) => m + (l.meta?.time_minutes ?? DEFAULT_LESSON_MINUTES), 0) / 60);
  const phaseAnnot = (phase) => `PHASE ${pad(phase.number)} · ${TRACK_LABEL[phase.track] ?? upper(phase.track)}`;

  function progressBar(phase) {
    return `<div class="progress" data-progress="${e(lessonIds(phase))}" hidden>
  <div class="progress-track"><div class="progress-fill"></div></div>
  <span class="progress-text"></span>
</div>`;
  }

  function stateBadge(lesson) {
    return lesson.published ? '<span class="state state-ready">Ready</span>' : '<span class="state state-planned">Planned</span>';
  }

  function lessonRow(phase, lesson, { anchor = false } = {}) {
    const name = lesson.published
      ? `<a href="${lessonUrl(phase, lesson)}">${e(lesson.title)}</a>`
      : `<span>${e(lesson.title)}</span>`;
    const flag = lesson.flagship ? '<span class="flag" title="Flagship lesson">Flagship</span>' : '';
    const minutes = lesson.meta?.time_minutes ? `<span class="minutes">${lesson.meta.time_minutes} min</span>` : '';
    return `<li class="lesson-row ${lesson.published ? 'is-ready' : 'is-planned'}" data-lesson-id="${e(lesson.id)}"${anchor ? ` id="${e(lesson.slug)}"` : ''}>
  <span class="lesson-num">${pad(lesson.number)}</span>
  <span class="lesson-name">${name}${flag}</span>
  <span class="lesson-meta">${minutes}${stateBadge(lesson)}<span class="done-mark" title="Completed">${ICONS.tick}<span class="visually-hidden">Completed</span></span></span>
</li>`;
  }

  function phaseCard(phase) {
    return `<li class="phase-card" data-track="${e(phase.track)}">
  <a href="${phaseUrl(phase)}">
    <span class="annot">${phaseAnnot(phase)}</span>
    <span class="phase-title">${e(phase.title)}</span>
    <span class="phase-meta">${phase.lessons.length} lessons${publishedCount(phase) ? ` · ${publishedCount(phase)} ready` : ''}</span>
  </a>
  ${progressBar(phase)}
</li>`;
  }

  // ------------------------------------------------------------ home

  function home({ phases, published }) {
    const totalLessons = phases.reduce((n, p) => n + p.lessons.length, 0);
    const byNumber = (n) => phases.find((p) => p.number === n);
    const first = published[0];
    const start = first
      ? `<a class="button primary" href="${lessonUrl(first.phase, first.lesson)}">Start with lesson 1</a>`
      : '';
    const stats = [
      ['Lessons', totalLessons],
      ['Phases', phases.length],
      ['Languages', 'Java + C#'],
      ...(published.length >= READY_STAT_MIN ? [['Ready now', published.length]] : []),
    ];

    const entries = ENTRY_POINTS.map((entry) => {
      const phase = byNumber(entry.phase);
      if (!phase) return '';
      const lesson = entry.lesson && phase.lessons.find((l) => l.number === entry.lesson);
      const href = lesson ? lessonHref(phase, lesson) : phaseUrl(phase);
      const target = lesson ? `Phase ${phase.number}, lesson ${lesson.number}` : `Phase ${phase.number}`;
      return `<li class="entry-card">
  <a href="${href}">
    <span class="annot">${upper(target)}</span>
    <span class="entry-title">${e(entry.title)}</span>
    <span class="entry-blurb">${e(entry.blurb)}</span>
    <span class="entry-foot"><span>${e(phase.title)}</span><span>${phase.lessons.length} lessons · about ${phaseHours(phase)} h</span></span>
  </a>
</li>`;
    }).join('\n');

    const lane = (track, label, numbers) => `<div class="lane" data-track="${track}">
    <p class="lane-label annot">${label}</p>
    <ol class="lane-phases">
${numbers.map(byNumber).filter(Boolean).map(phaseCard).join('\n')}
    </ol>
  </div>`;
    const row = (numbers) => `<ol class="lane-row">${numbers.map(byNumber).filter(Boolean).map(phaseCard).join('\n')}</ol>`;

    return layout({
      title: '',
      bodyClass: 'page-home',
      body: `<section class="hero">
  <div class="wrap">
    <p class="annot hero-annot">OPEN COURSE · LLD + HLD · JAVA + C#</p>
    <h1>Learn system design by building it.</h1>
    <p class="lead">${e(TAGLINE)}</p>
    <div class="hero-actions">${start}<a class="button" href="${url('roadmap/')}">See the roadmap</a></div>
    <dl class="stats">
${stats.map(([k, v]) => `      <div><dt class="annot">${upper(k)}</dt><dd>${e(v)}</dd></div>`).join('\n')}
    </dl>
  </div>
</section>
<section class="wrap section" aria-labelledby="start-where">
  <h2 id="start-where">Start where you are</h2>
  <ul class="entry-grid">
${entries}
  </ul>
</section>
<section class="wrap section" aria-labelledby="how-it-works">
  <h2 id="how-it-works">How every lesson works</h2>
  <ol class="loop">
    <li><span class="annot">01</span><strong>Problem</strong><span>Why it matters, with requirements.</span></li>
    <li><span class="annot">02</span><strong>Concept</strong><span>Intuition and diagrams before code.</span></li>
    <li><span class="annot">03</span><strong>Build</strong><span>Java and C# side by side, simplest first.</span></li>
    <li><span class="annot">04</span><strong>Run</strong><span>Commands and the exact output.</span></li>
    <li class="loop-break"><span class="annot">05</span><strong>Break</strong><span>Cause a failure on purpose.</span></li>
    <li><span class="annot">06</span><strong>Interview</strong><span>Follow-ups and a 2-minute answer.</span></li>
  </ol>
</section>
<section class="wrap section" aria-labelledby="tracks">
  <h2 id="tracks">Two tracks, one course</h2>
  <p class="section-lead">Phase 0 sets you up. Then follow the LLD lane, the HLD lane, or both side by side. Both lanes end in interview practice.</p>
  <div class="track-map">
    ${row([0])}
    <div class="lanes">
  ${lane('lld', 'LLD TRACK · PHASES 1–4', [1, 2, 3, 4])}
  ${lane('hld', 'HLD TRACK · PHASES 5–9', [5, 6, 7, 8, 9])}
    </div>
    ${row([10, 11])}
  </div>
</section>`,
    });
  }

  // ------------------------------------------------------------ roadmap and phases

  function roadmap({ phases }) {
    const sections = phases
      .map(
        (phase) => `<section class="roadmap-phase" id="${e(phase.slug)}">
  <p class="annot">${phaseAnnot(phase)}</p>
  <h2><a href="${phaseUrl(phase)}">${e(phase.title)}</a></h2>
  <p class="phase-meta">${phase.lessons.length} lessons · ${publishedCount(phase)} ready</p>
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
    <p class="annot">ROADMAP</p>
    <h1>Every lesson, in order</h1>
    <p class="lead">${phases.reduce((n, p) => n + p.lessons.length, 0)} lessons in ${phases.length} phases. Flagship lessons go deepest and set the pattern for their family.</p>
  </header>
${sections}
</div>`,
    });
  }

  function phasePage({ phase, prev, next }) {
    const nav = pager(
      prev && { href: phaseUrl(prev), annot: `PHASE ${pad(prev.number)}`, label: prev.title },
      next && { href: phaseUrl(next), annot: `PHASE ${pad(next.number)}`, label: next.title },
    );
    return layout({
      title: `Phase ${phase.number}: ${phase.title}`,
      description: `${phase.lessons.length} lessons on ${phase.title}.`,
      body: `<div class="wrap narrow">
  <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${url('roadmap/')}">Roadmap</a><span aria-current="page">Phase ${phase.number}</span></nav>
  <header class="page-head">
    <p class="annot">${phaseAnnot(phase)}</p>
    <h1>${e(phase.title)}</h1>
    <p class="lead">${phase.lessons.length} lessons · ${publishedCount(phase)} ready · about ${phaseHours(phase)} hours</p>
    ${progressBar(phase)}
  </header>
  <ol class="lesson-list">
${phase.lessons.map((l) => lessonRow(phase, l, { anchor: true })).join('\n')}
  </ol>
  ${nav}
</div>`,
    });
  }

  // ------------------------------------------------------------ lesson

  function quizQuestion(q, index) {
    const options = q.options
      .map((o, i) => `<button type="button" class="option" data-option="${i}"><span class="option-key">${'ABCD'[i] ?? i + 1}</span><span>${e(o)}</span></button>`)
      .join('');
    return `<li class="question" data-index="${index}" data-correct="${q.correct}">
  <p class="annot stage">${upper(STAGE_LABEL[q.stage] ?? q.stage)}</p>
  <p class="question-text">${e(q.question)}</p>
  <div class="options" role="group" aria-label="Answers">${options}</div>
  <p class="feedback" aria-live="polite" hidden></p>
  <p class="explanation" hidden>${e(q.explanation)}</p>
</li>`;
  }

  function phaseNav(phase, lesson, phases) {
    const prevPhase = phases[phases.indexOf(phase) - 1];
    const nextPhase = phases[phases.indexOf(phase) + 1];
    const items = phase.lessons
      .map((l) => {
        const current = l === lesson;
        const label = `<span class="pn-num">${pad(l.number)}</span><span class="pn-title">${e(l.title)}</span>`;
        const state = l.published ? '' : '<span class="pn-state">Planned</span>';
        const tick = `<span class="done-mark" title="Completed">${ICONS.tick}<span class="visually-hidden">Completed</span></span>`;
        const inner = l.published
          ? `<a href="${lessonUrl(phase, l)}"${current ? ' aria-current="page"' : ''}>${label}${state}${tick}</a>`
          : `<span class="pn-planned">${label}${state}</span>`;
        return `<li class="${l.published ? 'is-ready' : 'is-planned'}${current ? ' is-current' : ''}" data-lesson-id="${e(l.id)}">${inner}</li>`;
      })
      .join('');
    const phaseLink = (p, dir) =>
      p
        ? `<a class="pn-phase pn-phase-${dir}" href="${phaseUrl(p)}" title="Phase ${p.number}: ${e(p.title)}">${dir === 'prev' ? '← ' : ''}Phase ${pad(p.number)}${dir === 'next' ? ' →' : ''}</a>`
        : '<span></span>';
    return `<nav class="phase-nav" id="phase-nav" aria-label="Phase ${phase.number} lessons">
  <div class="pn-head">
    <a class="pn-phase-title" href="${phaseUrl(phase)}"><span class="annot">PHASE ${pad(phase.number)}</span><span>${e(phase.title)}</span></a>
    <button type="button" class="icon-button pn-collapse" data-nav-collapse aria-label="Hide lesson list" title="Hide lesson list" hidden>${ICONS.collapse}</button>
    <button type="button" class="icon-button pn-close" data-drawer-close aria-label="Close lesson list" hidden>${ICONS.close}</button>
  </div>
  <div class="pn-phases">${phaseLink(prevPhase, 'prev')}${phaseLink(nextPhase, 'next')}</div>
  ${progressBar(phase)}
  <ol class="pn-lessons">${items}</ol>
</nav>`;
  }

  function lessonPage({ phase, lesson, rendered, codeBrowser, content }) {
    const m = lesson.meta;
    const questions = lesson.quiz?.questions ?? [];
    const pre = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.stage === 'pre');
    const rest = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.stage !== 'pre');
    const quizAttrs = `data-quiz="${e(lesson.id)}" data-total="${questions.length}"`;
    const noscript = '<noscript><p class="note">The quiz needs JavaScript.</p></noscript>';

    const preQuiz = pre.length
      ? `<aside class="quiz quiz-pre" ${quizAttrs} data-pagefind-ignore aria-label="Before you start">
  <ol class="questions">${pre.map(({ q, i }) => quizQuestion(q, i)).join('')}</ol>${noscript}
</aside>`
      : '';
    const mainQuiz = rest.length
      ? `<section class="quiz quiz-main" ${quizAttrs} data-pagefind-ignore>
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

    // Metadata chips: type, track, time, then prerequisites as links.
    const lessonsByPath = new Map(content.phases.flatMap((p) => p.lessons.map((l) => [l.path, { phase: p, lesson: l }])));
    const prereqs = (Array.isArray(m.prerequisites) ? m.prerequisites : [])
      .map((p) => lessonsByPath.get(p))
      .filter(Boolean)
      .map(({ phase: p, lesson: l }) => `<a class="chip chip-link" href="${lessonHref(p, l)}">${e(l.title)}</a>`);
    const chips = [
      m.type && `<span class="chip"><span class="chip-key">Type</span>${e(m.type)}</span>`,
      m.track && `<span class="chip"><span class="chip-key">Track</span>${TRACK_LABEL[m.track] ?? e(m.track)}</span>`,
      m.time_minutes && `<span class="chip"><span class="chip-key">Time</span>${m.time_minutes} min</span>`,
      lesson.flagship && '<span class="chip chip-flag">Flagship</span>',
    ].filter(Boolean);
    const prereqChips = prereqs.length
      ? `<span class="chip-group"><span class="chip-key">Needs</span>${prereqs.join('')}</span>`
      : '<span class="chip chip-muted">No prerequisites</span>';

    // Prev/next follow roadmap order. A planned neighbour links to its row on the phase page.
    const ordered = content.phases.flatMap((p) => p.lessons.map((l) => ({ phase: p, lesson: l })));
    const at = ordered.findIndex((x) => x.lesson === lesson);
    const card = (x) =>
      x && {
        href: lessonHref(x.phase, x.lesson),
        annot: `P${pad(x.phase.number)} · L${pad(x.lesson.number)}${x.lesson.published ? '' : ' · PLANNED'}`,
        label: x.lesson.title,
        planned: !x.lesson.published,
      };
    const nav = pager(card(ordered[at - 1]), card(ordered[at + 1]));

    return layout({
      title: lesson.title,
      description: `${lesson.title}: lesson ${lesson.number} of Phase ${phase.number}, ${phase.title}.`,
      mermaid: rendered.hasMermaid,
      bodyClass: 'page-lesson',
      body: `<div class="lesson-bar" hidden>
  <button type="button" class="lesson-bar-button" data-drawer-open aria-controls="phase-nav" aria-expanded="false">${ICONS.menu}<span>Phase ${phase.number} lessons</span></button>
  <span class="lesson-bar-progress" data-progress-line></span>
</div>
<div class="drawer-scrim" data-drawer-close hidden></div>
<div class="lesson-shell" data-shell>
  ${phaseNav(phase, lesson, content.phases)}
  <button type="button" class="icon-button pn-expand" data-nav-expand aria-label="Show lesson list" title="Show lesson list" hidden>${ICONS.expand}</button>
  <article class="lesson" data-lesson="${e(lesson.id)}">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${url('roadmap/')}">Roadmap</a><a href="${phaseUrl(phase)}">Phase ${phase.number}: ${e(phase.title)}</a><span aria-current="page">Lesson ${lesson.number}</span></nav>
    <header class="lesson-head">
      <p class="annot">PHASE ${pad(phase.number)} · LESSON ${pad(lesson.number)} · ${upper(m.type ?? '')}</p>
      <h1>${e(lesson.title)}</h1>
      ${rendered.hook ? `<blockquote class="hook"><p>${rendered.hook}</p></blockquote>` : ''}
      <div class="chips">${chips.join('')}${prereqChips}</div>
      <div class="lesson-controls">
        <div class="lang-switch" data-lang-switch role="group" aria-label="Code language" hidden>
          <button type="button" data-set-lang="java" aria-pressed="true">Java</button>
          <button type="button" data-set-lang="csharp" aria-pressed="false">C#</button>
        </div>
        <p class="progress-line" data-progress-line aria-live="polite" hidden></p>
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
  <aside class="toc" aria-label="On this page">
    <p class="annot toc-title">ON THIS PAGE</p>
    <ol>${toc.map((t) => `<li><a href="#${t.id}" data-toc="${t.id}">${t.html}</a></li>`).join('')}</ol>
  </aside>
</div>`,
    });
  }

  function pager(prev, next) {
    if (!prev && !next) return '';
    const link = (item, dir) =>
      item
        ? `<a class="pager-card pager-${dir}${item.planned ? ' is-planned' : ''}" href="${item.href}"><span class="annot">${dir === 'prev' ? '← PREVIOUS' : 'NEXT →'} · ${e(item.annot)}</span><span class="pager-label">${e(item.label)}</span></a>`
        : '<span></span>';
    return `<nav class="pager" aria-label="Pagination">${link(prev, 'prev')}${link(next, 'next')}</nav>`;
  }

  function notFound() {
    return layout({
      title: 'Page not found',
      body: `<div class="wrap narrow page-head">
  <p class="annot">ERROR 404</p>
  <h1>Page not found</h1>
  <p class="lead">That page doesn't exist, or the lesson hasn't been written yet.</p>
  <p><a class="button" href="${url('roadmap/')}">Go to the roadmap</a></p>
</div>`,
    });
  }

  return { home, roadmap, phasePage, lessonPage, notFound };
}
