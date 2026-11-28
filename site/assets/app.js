// Progressive enhancement for the static pages: theme, language tabs, copy buttons, quiz,
// progress, the lesson drawer and sidebar, scroll-spy, Mermaid diagrams and search.
// Pages read fine without it. All state lives in localStorage under "sdayn:" and every
// access is wrapped in try/catch.

(() => {
  'use strict';

  const root = document.documentElement;
  const base = document.body.dataset.base || '/';
  const QUIZ_PASS_RATIO = 0.8; // 5 of 6

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(`sdayn:${key}`);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(`sdayn:${key}`, JSON.stringify(value));
      } catch {
        // Storage can be full or blocked (private mode); the page still works without it.
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(`sdayn:${key}`);
      } catch {
        // Ignore, as above.
      }
    },
  };

  // Moves focus between sibling controls with the arrow keys (toggle buttons, quiz options).
  function arrowNav(container, selector, keys, onMove) {
    container.addEventListener('keydown', (event) => {
      const dir = keys.next.includes(event.key) ? 1 : keys.prev.includes(event.key) ? -1 : 0;
      if (!dir) return;
      const items = [...container.querySelectorAll(selector)].filter((el) => !el.disabled);
      const index = items.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      const next = items[(index + dir + items.length) % items.length];
      next.focus();
      onMove?.(next);
    });
  }
  const HORIZONTAL = { next: ['ArrowRight'], prev: ['ArrowLeft'] };
  const VERTICAL = { next: ['ArrowDown', 'ArrowRight'], prev: ['ArrowUp', 'ArrowLeft'] };

  // ------------------------------------------------------------ theme

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const effectiveTheme = () => root.dataset.theme || (media.matches ? 'dark' : 'light');
  const themeListeners = [];
  const themeChanged = () => themeListeners.forEach((fn) => fn());

  document.querySelector('.theme-toggle')?.addEventListener('click', () => {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('theme', next);
    themeChanged();
  });
  media.addEventListener('change', () => {
    if (!root.dataset.theme) themeChanged();
  });

  // ------------------------------------------------------------ language tabs and toggle

  const LANGS = ['java', 'csharp'];

  function setLang(lang, anchor) {
    // Keep the clicked control in place while panels above it change height.
    const before = anchor?.getBoundingClientRect().top;
    document.querySelectorAll('[data-tabs]').forEach((group) => {
      group.querySelectorAll('.tab').forEach((tab) => {
        const selected = tab.dataset.lang === lang;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      group.querySelectorAll('.tab-panel').forEach((panel) => {
        panel.hidden = panel.dataset.lang !== lang;
      });
    });
    document.querySelectorAll('[data-set-lang]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.setLang === lang));
    });
    if (anchor && before !== undefined) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
  }

  const chooseLang = (lang, anchor) => {
    store.set('lang', lang);
    setLang(lang, anchor);
  };

  const savedLang = store.get('lang', 'java');
  setLang(LANGS.includes(savedLang) ? savedLang : 'java');

  document.addEventListener('click', (event) => {
    const target = event.target.closest('.tab, [data-set-lang]');
    if (target) chooseLang(target.dataset.lang || target.dataset.setLang, target);
  });
  document.querySelectorAll('.tab-list').forEach((list) =>
    arrowNav(list, '.tab', HORIZONTAL, (tab) => chooseLang(tab.dataset.lang, tab)),
  );
  document.querySelectorAll('[data-lang-switch]').forEach((el) => {
    if (document.querySelector('[data-tabs]')) el.hidden = false;
    arrowNav(el, 'button', HORIZONTAL, (button) => chooseLang(button.dataset.setLang, button));
  });

  // ------------------------------------------------------------ copy buttons

  document.querySelectorAll('.code-block').forEach((block) => {
    const pre = block.querySelector('pre');
    if (!pre || !navigator.clipboard) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Copy';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ''));
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      setTimeout(() => (button.textContent = 'Copy'), 1500);
    });
    block.append(button);
  });

  // ------------------------------------------------------------ lesson progress line

  const lessonId = document.querySelector('[data-lesson]')?.dataset.lesson;
  const progressListeners = [];
  const progressChanged = () => progressListeners.forEach((fn) => fn());

  // ------------------------------------------------------------ quiz

  const quizRoots = [...document.querySelectorAll('[data-quiz]')];
  if (quizRoots.length) {
    const quizId = quizRoots[0].dataset.quiz;
    const total = Number(quizRoots[0].dataset.total);
    const questions = quizRoots.flatMap((r) => [...r.querySelectorAll('.question')]);
    const scoreEl = document.querySelector('.quiz-score');
    const key = `quiz:${quizId}`;
    let answers = store.get(key, {}).answers || {};

    const show = (question, chosen) => {
      const correct = Number(question.dataset.correct);
      const right = chosen === correct;
      question.dataset.answered = right ? 'right' : 'wrong';
      question.querySelectorAll('.option').forEach((option) => {
        const index = Number(option.dataset.option);
        option.disabled = true;
        option.classList.toggle('is-correct', index === correct);
        option.classList.toggle('is-wrong', index === chosen && !right);
      });
      const feedback = question.querySelector('.feedback');
      feedback.textContent = right ? 'Correct.' : `Not quite. The answer is ${'ABCD'[correct]}.`;
      feedback.hidden = false;
      question.querySelector('.explanation').hidden = false;
    };

    const reset = () => {
      answers = {};
      store.remove(key);
      questions.forEach((question) => {
        delete question.dataset.answered;
        question.querySelectorAll('.option').forEach((o) => {
          o.disabled = false;
          o.classList.remove('is-correct', 'is-wrong');
        });
        question.querySelector('.feedback').hidden = true;
        question.querySelector('.explanation').hidden = true;
      });
      updateScore();
      questions[0]?.querySelector('.option')?.focus();
    };

    function updateScore() {
      const answered = Object.keys(answers).length;
      if (scoreEl) scoreEl.hidden = answered < total;
      if (answered >= total) {
        const right = questions.filter((q) => q.dataset.answered === 'right').length;
        store.set(key, { answers, right, total, at: new Date().toISOString() });
        if (scoreEl) {
          scoreEl.textContent = `You got ${right} of ${total} right. `;
          const retake = document.createElement('button');
          retake.type = 'button';
          retake.className = 'link-button';
          retake.textContent = 'Retake the quiz';
          retake.addEventListener('click', reset);
          scoreEl.append(retake);
        }
      }
      progressChanged();
    }

    questions.forEach((question) => {
      const index = question.dataset.index;
      if (answers[index] !== undefined) show(question, answers[index]);
      arrowNav(question.querySelector('.options'), '.option', VERTICAL);
      question.querySelectorAll('.option').forEach((option) => {
        option.addEventListener('click', () => {
          if (question.dataset.answered) return;
          const chosen = Number(option.dataset.option);
          answers[index] = chosen;
          store.set(key, { ...store.get(key, {}), answers });
          show(question, chosen);
          // The options are now disabled, so move focus to the feedback instead of losing it.
          const feedback = question.querySelector('.feedback');
          feedback.tabIndex = -1;
          feedback.focus();
          updateScore();
        });
      });
    });
    updateScore();
  }

  // ------------------------------------------------------------ completion and phase progress

  const completed = () => new Set(store.get('completed', []));

  function paintProgress() {
    const done = completed();
    document.querySelectorAll('[data-lesson-id]').forEach((row) => {
      row.classList.toggle('is-complete', done.has(row.dataset.lessonId));
    });
    document.querySelectorAll('[data-progress]').forEach((bar) => {
      const ids = bar.dataset.progress.split(' ').filter(Boolean);
      const count = ids.filter((id) => done.has(id)).length;
      bar.hidden = count === 0;
      bar.querySelector('.progress-fill').style.width = `${(100 * count) / ids.length}%`;
      bar.querySelector('.progress-text').textContent = `${count} of ${ids.length} done`;
    });
    document.querySelectorAll('[data-complete]').forEach((button) => {
      const isDone = done.has(button.dataset.complete);
      button.hidden = false;
      button.classList.toggle('is-done', isDone);
      button.setAttribute('aria-pressed', String(isDone));
      button.textContent = isDone ? 'Completed. Mark as not done' : 'Mark lesson complete';
    });
  }

  document.querySelectorAll('[data-complete]').forEach((button) => {
    button.addEventListener('click', () => {
      const done = completed();
      const id = button.dataset.complete;
      if (done.has(id)) done.delete(id);
      else done.add(id);
      store.set('completed', [...done]);
      paintProgress();
    });
  });
  paintProgress();

  // ------------------------------------------------------------ sections read

  if (lessonId) {
    const sections = [...document.querySelectorAll('.prose .sec')];
    const readKey = `read:${lessonId}`;
    const read = new Set(store.get(readKey, []));
    const lines = document.querySelectorAll('[data-progress-line]');

    const quizStatus = () => {
      const quiz = store.get(`quiz:${lessonId}`, null);
      if (!quiz || typeof quiz.right !== 'number') return { text: 'quiz not taken', pass: false };
      const pass = quiz.right / quiz.total >= QUIZ_PASS_RATIO;
      return { text: `quiz ${pass ? 'passed' : 'not passed'} (${quiz.right}/${quiz.total})`, pass };
    };

    const paintLine = () => {
      const count = sections.filter((s) => read.has(s.dataset.section)).length;
      const quiz = quizStatus();
      const summary = `${count} of ${sections.length} sections · ${quiz.text}`;
      lines.forEach((line) => {
        line.hidden = false;
        if (line.classList.contains('lesson-bar-progress')) {
          line.textContent = summary;
          return;
        }
        line.innerHTML = '';
        const bar = document.createElement('span');
        bar.className = 'pl-bar';
        bar.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('span');
        fill.className = 'pl-fill';
        fill.style.width = `${sections.length ? (100 * count) / sections.length : 0}%`;
        bar.append(fill);
        const text = document.createElement('span');
        text.textContent = `${count} of ${sections.length} sections · `;
        const quizText = document.createElement('span');
        quizText.textContent = quiz.text;
        if (quiz.pass) quizText.className = 'pl-pass';
        line.append(bar, text, quizText);
      });
    };

    // A section counts as read once its end marker has scrolled into view.
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        let changed = false;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.closest('.sec')?.dataset.section;
          if (id && !read.has(id)) {
            read.add(id);
            changed = true;
          }
          observer.unobserve(entry.target);
        }
        if (changed) {
          store.set(readKey, [...read]);
          paintLine();
        }
      });
      sections.forEach((s) => {
        const end = s.querySelector('.sec-end');
        if (end && !read.has(s.dataset.section)) observer.observe(end);
      });
    }
    progressListeners.push(paintLine);
    paintLine();
  }

  // ------------------------------------------------------------ lesson sidebar: collapse and drawer

  const shell = document.querySelector('[data-shell]');
  if (shell) {
    const nav = document.getElementById('phase-nav');
    const openButton = document.querySelector('[data-drawer-open]');
    const collapseButton = document.querySelector('[data-nav-collapse]');
    const expandButton = document.querySelector('[data-nav-expand]');

    const setCollapsed = (collapsed, focus) => {
      shell.classList.toggle('nav-collapsed', collapsed);
      store.set('navCollapsed', collapsed);
      if (focus) (collapsed ? expandButton : collapseButton)?.focus();
    };
    setCollapsed(store.get('navCollapsed', false) === true);
    collapseButton?.addEventListener('click', () => setCollapsed(true, true));
    expandButton?.addEventListener('click', () => setCollapsed(false, true));

    const openDrawer = () => {
      root.classList.add('drawer-open');
      openButton?.setAttribute('aria-expanded', 'true');
      // Wait a frame so the drawer is visible before it can take focus.
      requestAnimationFrame(() =>
        (nav.querySelector('[aria-current="page"]') || nav.querySelector('a, button'))?.focus(),
      );
    };
    const closeDrawer = () => {
      if (!root.classList.contains('drawer-open')) return;
      root.classList.remove('drawer-open');
      openButton?.setAttribute('aria-expanded', 'false');
      openButton?.focus();
    };
    openButton?.addEventListener('click', openDrawer);
    document.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeDrawer();
    });
    // Keep keyboard focus inside the open drawer.
    nav?.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || !root.classList.contains('drawer-open')) return;
      const focusable = [...nav.querySelectorAll('a, button')].filter((el) => el.offsetParent !== null);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
      if (e.matches) closeDrawer();
    });
  }

  // ------------------------------------------------------------ on this page: scroll-spy

  const tocLinks = [...document.querySelectorAll('.toc a[data-toc]')];
  if (tocLinks.length) {
    const targets = tocLinks.map((a) => document.getElementById(a.dataset.toc)).filter(Boolean);
    let current = null;
    const update = () => {
      // The active heading is the last one above a reading line 30% down the viewport;
      // at the very bottom of the page the last heading wins.
      const line = window.innerHeight * 0.3;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let active = targets[0];
      for (const t of targets) if (t.getBoundingClientRect().top <= line) active = t;
      if (atBottom) active = targets.at(-1);
      if (active === current) return;
      current = active;
      tocLinks.forEach((a) => {
        const on = a.dataset.toc === active.id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };
    let queued = false;
    window.addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    }, { passive: true });
    update();
  }

  // ------------------------------------------------------------ diagrams

  if (document.body.hasAttribute('data-mermaid')) {
    const blocks = [...document.querySelectorAll('pre.mermaid')];
    blocks.forEach((block) => (block.dataset.source = block.textContent));
    let loading;
    const token = (name) => getComputedStyle(root).getPropertyValue(name).trim();
    const render = async () => {
      loading ??= import(`${base}assets/mermaid/mermaid.esm.min.mjs`).then((m) => m.default);
      const mermaid = await loading;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        fontFamily: token('--mono'),
        themeVariables: {
          darkMode: effectiveTheme() === 'dark',
          background: token('--surface'),
          primaryColor: token('--surface-2'),
          primaryTextColor: token('--text'),
          primaryBorderColor: token('--accent'),
          secondaryColor: token('--surface'),
          tertiaryColor: token('--surface'),
          lineColor: token('--muted'),
          textColor: token('--text-2'),
          edgeLabelBackground: token('--surface'),
          fontSize: '13px',
        },
      });
      blocks.forEach((block) => {
        block.removeAttribute('data-processed');
        block.textContent = block.dataset.source;
      });
      await mermaid.run({ nodes: blocks });
    };
    const safeRender = () => render().catch((err) => console.error('Mermaid failed to render', err));
    safeRender();
    themeListeners.push(safeRender);
  }

  // ------------------------------------------------------------ search

  const searchEl = document.getElementById('search');
  if (searchEl && typeof window.PagefindUI === 'function') {
    new window.PagefindUI({ element: '#search', baseUrl: base, showSubResults: true, showImages: false, resetStyles: false });
  } else if (searchEl) {
    searchEl.hidden = true;
  }
})();
