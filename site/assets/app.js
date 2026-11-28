// Progressive enhancement for the static pages: theme, language tabs, copy buttons,
// quiz, progress, Mermaid diagrams and search. Pages read fine without it.
// All state lives in localStorage under "sdayn:" and every access is wrapped in try/catch.

(() => {
  'use strict';

  const root = document.documentElement;
  const base = document.body.dataset.base || '/';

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

  // ------------------------------------------------------------ language tabs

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

  const savedLang = store.get('lang', 'java');
  setLang(LANGS.includes(savedLang) ? savedLang : 'java');

  document.addEventListener('click', (event) => {
    const target = event.target.closest('.tab, [data-set-lang]');
    if (!target) return;
    const lang = target.dataset.lang || target.dataset.setLang;
    store.set('lang', lang);
    setLang(lang, target);
  });
  document.addEventListener('keydown', (event) => {
    const tab = event.target.closest('.tab');
    if (!tab || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const tabs = [...tab.parentElement.querySelectorAll('.tab')];
    const next = tabs[(tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    store.set('lang', next.dataset.lang);
    setLang(next.dataset.lang, next);
    next.focus();
  });
  document.querySelectorAll('[data-lang-switch]').forEach((el) => {
    if (document.querySelector('[data-tabs]')) el.hidden = false;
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
    };

    function updateScore() {
      if (!scoreEl) return;
      const answered = Object.keys(answers).length;
      if (answered < total) {
        scoreEl.hidden = true;
        return;
      }
      const right = questions.filter((q) => q.dataset.answered === 'right').length;
      scoreEl.hidden = false;
      scoreEl.textContent = `You got ${right} of ${total} right. `;
      const retake = document.createElement('button');
      retake.type = 'button';
      retake.className = 'link-button';
      retake.textContent = 'Retake the quiz';
      retake.addEventListener('click', reset);
      scoreEl.append(retake);
      store.set(key, { answers, right, total, at: new Date().toISOString() });
    }

    questions.forEach((question) => {
      const index = question.dataset.index;
      if (answers[index] !== undefined) show(question, answers[index]);
      question.querySelectorAll('.option').forEach((option) => {
        option.addEventListener('click', () => {
          if (question.dataset.answered) return;
          const chosen = Number(option.dataset.option);
          answers[index] = chosen;
          store.set(key, { ...store.get(key, {}), answers });
          show(question, chosen);
          updateScore();
        });
      });
    });
    updateScore();
  }

  // ------------------------------------------------------------ progress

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

  // ------------------------------------------------------------ diagrams

  if (document.body.hasAttribute('data-mermaid')) {
    const blocks = [...document.querySelectorAll('pre.mermaid')];
    blocks.forEach((block) => (block.dataset.source = block.textContent));
    let loading;
    const render = async () => {
      loading ??= import(`${base}assets/mermaid/mermaid.esm.min.mjs`).then((m) => m.default);
      const mermaid = await loading;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: effectiveTheme() === 'dark' ? 'dark' : 'neutral',
        fontFamily: getComputedStyle(document.body).fontFamily,
      });
      blocks.forEach((block) => {
        block.removeAttribute('data-processed');
        block.textContent = block.dataset.source;
      });
      await mermaid.run({ nodes: blocks });
    };
    render().catch((err) => console.error('Mermaid failed to render', err));
    themeListeners.push(() => render().catch((err) => console.error('Mermaid failed to render', err)));
  }

  // ------------------------------------------------------------ search

  const searchEl = document.getElementById('search');
  if (searchEl && typeof window.PagefindUI === 'function') {
    new window.PagefindUI({ element: '#search', baseUrl: base, showSubResults: true, showImages: false, resetStyles: false });
  } else if (searchEl) {
    searchEl.hidden = true;
  }
})();
