// Turns lesson Markdown into HTML: shiki highlighting at build time, Mermaid blocks for the
// client, snippet include pairs as Java/C# tab groups, and a full-code browser.

import path from 'node:path';
import { Marked } from 'marked';
import { createHighlighter } from 'shiki';
import { linesOutsideFences } from '../../scripts/lib/markdown.js';
import { SNIPPET_LINE, parseSnippetRef, extractRegion } from '../../scripts/lib/snippets.js';

export const LANGS = { java: 'Java', csharp: 'C#' };
const SHIKI_LANGS = ['java', 'csharp', 'bash', 'shellsession', 'json', 'yaml', 'xml', 'kotlin'];
const ALIASES = { console: 'shellsession', csproj: 'xml', kts: 'kotlin', cs: 'csharp' };
const THEMES = { light: 'github-light', dark: 'github-dark' };

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z0-9#]+;/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

export async function createRenderer() {
  const highlighter = await createHighlighter({ themes: Object.values(THEMES), langs: SHIKI_LANGS });

  function highlight(code, lang) {
    const resolved = ALIASES[lang] ?? lang;
    if (!SHIKI_LANGS.includes(resolved)) {
      return `<pre class="shiki plain" tabindex="0"><code>${escapeHtml(code)}</code></pre>`;
    }
    return highlighter.codeToHtml(code, { lang: resolved, themes: THEMES, defaultColor: false });
  }

  function codeBlock(code, lang, filename) {
    const head = filename ? `<div class="code-head"><span class="code-file">${escapeHtml(filename)}</span></div>` : '';
    return `<div class="code-block">${head}${highlight(code.replace(/\n+$/, ''), lang)}</div>`;
  }

  // A Java/C# pair. Without JavaScript both panels show, one after the other.
  function tabGroup(panels, extraClass = '') {
    const buttons = Object.keys(panels)
      .map((lang, i) => `<button type="button" role="tab" class="tab" data-lang="${lang}" aria-selected="${i === 0}">${LANGS[lang]}</button>`)
      .join('');
    const bodies = Object.entries(panels)
      .map(([lang, html]) => `<div class="tab-panel" role="tabpanel" data-lang="${lang}"><p class="tab-label">${LANGS[lang]}</p>${html}</div>`)
      .join('');
    return `<div class="tabs ${extraClass}" data-tabs><div class="tab-list" role="tablist" aria-label="Language">${buttons}</div>${bodies}</div>`;
  }

  // State the marked renderer writes into while one lesson renders.
  let page = null;

  const marked = new Marked({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        const language = (lang ?? '').trim().split(/\s+/)[0];
        if (language === 'mermaid') {
          page.hasMermaid = true;
          return `<div class="diagram"><pre class="mermaid">${escapeHtml(text)}</pre></div>`;
        }
        return codeBlock(text, language);
      },
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        let id = slugify(inner) || `section-${page.toc.length + 1}`;
        while (page.ids.has(id)) id = `${id}-2`;
        page.ids.add(id);
        if (depth === 2) page.toc.push({ id, html: inner });
        return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1" data-pagefind-ignore>#</a>${inner}</h${depth}>\n`;
      },
    },
  });

  function renderLesson(lesson) {
    page = { toc: [], ids: new Set(['quiz', 'full-code']), hasMermaid: false };
    const snippets = [];
    const lines = lesson.body.split(/\r?\n/);
    const out = [];
    const hook = [];
    // The H1 and the "> hook" under it move into the page header, so drop them from the body.
    let header = 'title';

    for (const { line, index, inFence } of linesOutsideFences(lesson.body)) {
      if (!inFence && header !== 'done') {
        if (header === 'title' && /^# /.test(line)) {
          header = 'hook';
          continue;
        }
        if (header === 'hook' && /^>\s?/.test(line)) {
          hook.push(line.replace(/^>\s?/, ''));
          continue;
        }
        if (line.trim() && header === 'hook') header = 'done';
      }
      const ref = !inFence && parseSnippetRef(line.match(SNIPPET_LINE)?.[1] ?? '');
      if (ref?.lang === 'java') {
        const pair = parseSnippetRef(lines[index + 1]?.match(SNIPPET_LINE)?.[1] ?? '');
        snippets.push({ java: ref, csharp: pair });
        out.push('', `<!--SDAYN-SNIPPET-${snippets.length - 1}-->`, '');
        continue;
      }
      if (ref?.lang === 'csharp') continue;
      out.push(line);
    }

    let html = marked.parse(out.join('\n'));
    html = html.replaceAll('<table>', '<div class="table-wrap"><table>').replaceAll('</table>', '</table></div>');
    html = html.replace(/<!--SDAYN-SNIPPET-(\d+)-->/g, (_, n) => renderSnippetPair(lesson, snippets[Number(n)]));
    return {
      html: wrapSections(html),
      hook: hook.length ? marked.parseInline(hook.join(' ').trim()) : '',
      toc: page.toc,
      hasMermaid: page.hasMermaid,
    };
  }

  // Wraps each h2 and the content under it in <section data-section="<id>">, so sections such as
  // Break It can be styled, and adds an end marker the client uses to count sections read.
  function wrapSections(html) {
    const parts = html.split(/(?=<h2 id=")/);
    return parts
      .map((part) => {
        const id = part.match(/^<h2 id="([^"]+)"/)?.[1];
        if (!id) return part;
        return `<section class="sec" data-section="${id}">\n${part}<span class="sec-end" aria-hidden="true"></span></section>\n`;
      })
      .join('');
  }

  function renderSnippetPair(lesson, pair) {
    const panels = {};
    for (const lang of Object.keys(LANGS)) {
      const ref = pair[lang];
      const file = ref && lesson.code[lang].find((f) => f.path === ref.file || f.path.endsWith(`/${ref.file}`));
      const code = file && extractRegion(file.source, lang, ref.region);
      if (code == null) throw new Error(`${lesson.path}: snippet ${lang}/${ref?.file}#${ref?.region} does not resolve`);
      panels[lang] = codeBlock(code, lang, path.posix.basename(file.path));
    }
    return tabGroup(panels, 'snippet');
  }

  function renderCodeBrowser(lesson) {
    const panels = {};
    for (const lang of Object.keys(LANGS)) {
      const files = lesson.code[lang];
      if (!files.length) return '';
      panels[lang] = `<div class="file-list">${files
        .map((f) => {
          const ext = path.posix.extname(f.path).slice(1);
          return `<details class="file"><summary><span class="code-file">${escapeHtml(f.path)}</span></summary>${codeBlock(f.source, ALIASES[ext] ?? ext)}</details>`;
        })
        .join('')}</div>`;
    }
    return tabGroup(panels, 'code-browser');
  }

  return { renderLesson, renderCodeBrowser };
}
