// Small, dependency-free helpers for reading lesson Markdown: frontmatter, sections, fences.

export function splitFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: null, body: text, bodyStartLine: 1 };
  return {
    data: parseFrontmatter(match[1]),
    body: text.slice(match[0].length),
    bodyStartLine: match[0].split('\n').length,
  };
}

// Supports the subset the lesson contract uses: scalars, booleans, integers and inline [a, b] lists.
export function parseFrontmatter(block) {
  const data = {};
  for (const raw of block.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, '').trimEnd();
    if (!line.trim()) continue;
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) throw new Error(`cannot parse frontmatter line: "${raw}"`);
    data[kv[1]] = parseScalar(kv[2]);
  }
  return data;
}

function parseScalar(value) {
  if (value.startsWith('[') && value.endsWith(']')) {
    const inner = value.slice(1, -1).trim();
    return inner ? inner.split(',').map((item) => parseScalar(item.trim())) : [];
  }
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+$/.test(value)) return Number(value);
  const quoted = value.match(/^(["'])(.*)\1$/);
  return quoted ? quoted[2] : value;
}

// Yields each line with whether it sits inside a fenced code block, so headings in code are ignored.
export function* linesOutsideFences(body) {
  let fence = null;
  for (const [index, line] of body.split(/\r?\n/).entries()) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && line.trim() === marker[1]) fence = null;
      yield { line, index, inFence: true };
      continue;
    }
    yield { line, index, inFence: fence !== null };
  }
}

// Returns the level-2 sections in order: [{ title, startIndex, lines }].
export function sections(body) {
  const result = [];
  let current = null;
  for (const { line, index, inFence } of linesOutsideFences(body)) {
    const heading = !inFence && line.match(/^## (.+?)\s*$/);
    if (heading) {
      current = { title: heading[1], startIndex: index, lines: [] };
      result.push(current);
    } else if (current) {
      current.lines.push(line);
    }
  }
  return result;
}

// Returns every fenced block: { lang, openIndex, closed, content }.
export function fences(body) {
  const lines = body.split(/\r?\n/);
  const result = [];
  let open = null;
  lines.forEach((line, index) => {
    const marker = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (!marker) {
      open?.content.push(line);
      return;
    }
    if (!open) {
      open = { fence: marker[1], lang: marker[2].trim(), openIndex: index, closed: false, content: [] };
    } else if (marker[1][0] === open.fence[0] && marker[1].length >= open.fence.length && !marker[2].trim()) {
      open.closed = true;
      result.push({ lang: open.lang, openIndex: open.openIndex, closed: true, content: open.content.join('\n') });
      open = null;
    } else {
      open.content.push(line);
    }
  });
  if (open) result.push({ lang: open.lang, openIndex: open.openIndex, closed: false, content: open.content.join('\n') });
  return result;
}
