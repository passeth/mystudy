/**
 * 학습 노트용 작은 Markdown 변환기 (의존성 없음).
 * Claude FDE(scripts/sync-fde.mjs)와 CS329Z(scripts/sync-cs329z.mjs)가 함께 써요.
 * 노트 형식에 필요한 만큼만 구현했어요: 제목, 문단, 목록, 표, 인용, 코드, <details> 접기, "확인 필요" 배지.
 */

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const CHECK_RE = /확인 필요/g;
export const CHECK_BADGE = '<span class="check" title="원본 노트에 (확인 필요)로 표시된 내용">확인 필요</span>';

export function inline(raw) {
  const slots = [];
  const hold = (html) => `\u0000${slots.push(html) - 1}\u0000`;
  let t = esc(raw);
  t = t.replace(/`([^`]+)`/g, (_m, c) => hold(`<code>${c.replace(CHECK_RE, CHECK_BADGE)}</code>`));
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, href) =>
    hold(href.startsWith("/")
      ? `<a href="${href}" target="_top">${label}</a>`
      : `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`)
  );
  t = t.replace(/https?:\/\/[^\s<>"\u0000]+/g, (url) => {
    let u = url;
    let tail = "";
    while (/[.,;:!?)\]]$/.test(u)) {
      if (u.endsWith(")") && (u.match(/\(/g) || []).length >= (u.match(/\)/g) || []).length) break;
      tail = u.slice(-1) + tail;
      u = u.slice(0, -1);
    }
    return hold(`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`) + tail;
  });
  t = t.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>");
  t = t.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  t = t.replace(CHECK_RE, CHECK_BADGE);
  t = t.replace(/\u0000(\d+)\u0000/g, (_m, n) => slots[Number(n)]);
  return t;
}

export const indentOf = (l) => l.match(/^ */)[0].length;
export const isBlank = (l) => /^\s*$/.test(l);
export const FENCE_RE = /^(\s*)(`{3,}|~{3,})\s*([\w-]*)\s*$/;
export const HEAD_RE = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
export const HR_RE = /^ {0,3}([-*_])(\s*\1){2,}\s*$/;
export const QUOTE_RE = /^ {0,3}>/;
export const LIST_RE = /^(\s*)([-*+]|\d{1,3}[.)])\s+(.*)$/;
// 노트 안에 직접 쓴 <details><summary>…</summary> … </details> (추가 자료의 접힌 정답)
export const DETAILS_RE = /^\s*<details\b[^>]*>(.*)$/i;
export const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(l);
// 표 행 나누기: \| 는 칸 구분이 아니라 글자 | 로 남긴다
export const splitRow = (l) =>
  l.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "")
    .split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));

export function startsBlock(lines, i) {
  const l = lines[i];
  return (
    FENCE_RE.test(l) || HEAD_RE.test(l) || HR_RE.test(l) || QUOTE_RE.test(l) || LIST_RE.test(l) || DETAILS_RE.test(l) ||
    (l.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1]))
  );
}

/** Collect one list starting at lines[i]. Returns { ordered, start, items: string[][], next }. */
export function collectList(lines, i) {
  const first = lines[i].match(LIST_RE);
  const base = first[1].length;
  const ordered = /\d/.test(first[2]);
  const start = ordered ? parseInt(first[2], 10) : 1;
  const items = [];
  while (i < lines.length) {
    const m = lines[i].match(LIST_RE);
    if (!m || m[1].length !== base || /\d/.test(m[2]) !== ordered) break;
    const contentIndent = base + m[2].length + 1;
    const body = [m[3]];
    i++;
    while (i < lines.length) {
      const l = lines[i];
      if (isBlank(l)) {
        let j = i;
        while (j < lines.length && isBlank(lines[j])) j++;
        if (j < lines.length && indentOf(lines[j]) > base) {
          for (; i < j; i++) body.push("");
          continue;
        }
        break;
      }
      const ind = indentOf(l);
      if (ind > base) {
        body.push(l.slice(Math.min(ind, contentIndent)));
        i++;
        continue;
      }
      const sib = l.match(LIST_RE);
      if (sib || startsBlock(lines, i)) break;
      body.push(l.trimStart()); // lazy continuation
      i++;
    }
    items.push(body);
    // 빈 줄 뒤에 같은 목록이 이어지면 계속
    let j = i;
    while (j < lines.length && isBlank(lines[j])) j++;
    const nm = j < lines.length && lines[j].match(LIST_RE);
    if (nm && nm[1].length === base && /\d/.test(nm[2]) === ordered) i = j;
    else break;
  }
  return { ordered, start, items, next: i };
}

export function renderBlocks(lines, opts = {}) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) { i++; continue; }

    const det = line.match(DETAILS_RE);
    if (det) {
      // 접힌 채로 두고, 안쪽은 Markdown으로 그린다. 닫는 </details>까지(중첩 고려) 모은다.
      const inner = [det[1]];
      let depth = 1 - (det[1].match(/<\/details>/gi) || []).length;
      i++;
      while (depth > 0 && i < lines.length) {
        const l = lines[i++];
        depth += (l.match(/<details\b/gi) || []).length - (l.match(/<\/details>/gi) || []).length;
        inner.push(l);
      }
      let text = inner.join("\n").replace(/<\/details>\s*$/i, "");
      let summary = "펼쳐 보기";
      text = text.replace(/^\s*<summary>([\s\S]*?)<\/summary>/i, (_m, t) => { summary = t.trim(); return ""; });
      out.push(`<details class="ans big"><summary>${inline(summary)}</summary><div class="md">${renderBlocks(text.split("\n"))}</div></details>`);
      continue;
    }

    const fence = line.match(FENCE_RE);
    if (fence) {
      const pad = fence[1].length;
      const lang = fence[3];
      const buf = [];
      i++;
      while (i < lines.length && !new RegExp(`^\\s*${fence[2][0]}{${fence[2].length},}\\s*$`).test(lines[i])) {
        buf.push(lines[i].slice(Math.min(pad, indentOf(lines[i]))));
        i++;
      }
      i++;
      const code = esc(buf.join("\n")).replace(CHECK_RE, '<mark class="check-code">확인 필요</mark>');
      out.push(`<pre class="code"${lang ? ` data-lang="${esc(lang)}"` : ""}><code>${code}</code></pre>`);
      continue;
    }

    const h = line.match(HEAD_RE);
    if (h) {
      const level = Math.min(6, h[1].length + (opts.shift || 0));
      out.push(`<h${level}>${inline(h[2])}</h${level}>`);
      i++;
      continue;
    }

    if (HR_RE.test(line)) { out.push("<hr>"); i++; continue; }

    if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && !isBlank(lines[i])) rows.push(splitRow(lines[i++]));
      out.push(
        `<div class="table-scroll"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>` +
          rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("") +
          `</tbody></table></div>`
      );
      continue;
    }

    if (QUOTE_RE.test(line)) {
      const buf = [];
      while (i < lines.length && QUOTE_RE.test(lines[i])) buf.push(lines[i++].replace(/^ {0,3}> ?/, ""));
      out.push(`<blockquote>${renderBlocks(buf)}</blockquote>`);
      continue;
    }

    if (LIST_RE.test(line)) {
      const list = collectList(lines, i);
      i = list.next;
      out.push(renderList(list));
      continue;
    }

    const buf = [];
    while (i < lines.length && !isBlank(lines[i]) && (buf.length === 0 || !startsBlock(lines, i))) {
      buf.push(lines[i].trim());
      i++;
    }
    const text = buf.map(inline).join("<br>");
    out.push(opts.tight ? text : `<p>${text}</p>`);
  }
  return out.join("\n");
}

export function renderItem(body) {
  const tight = !body.some(isBlank);
  return renderBlocks(body, { tight });
}

export function renderList({ ordered, start, items }) {
  const tag = ordered ? "ol" : "ul";
  const startAttr = ordered && start !== 1 ? ` start="${start}"` : "";
  return `<${tag}${startAttr}>${items.map((b) => `<li>${renderItem(b)}</li>`).join("")}</${tag}>`;
}

// ---------------------------------------------------------------- notes

export function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2];
    let comment = "";
    const hash = value.search(/\s+#\s/);
    if (hash >= 0) {
      comment = value.slice(hash).replace(/^\s+#\s*/, "");
      value = value.slice(0, hash);
    }
    value = value.trim();
    if (/^\[.*\]$/.test(value)) {
      try { value = JSON.parse(value); } catch { value = value.slice(1, -1).split(",").map((s) => s.trim().replace(/^"|"$/g, "")); }
    } else value = value.replace(/^"(.*)"$/, "$1");
    meta[kv[1]] = value;
    if (comment) meta[`${kv[1]}_comment`] = comment;
  }
  return { meta, body: text.slice(m[0].length) };
}

/** Split body into h1 / preamble / ## sections, ignoring headings inside fences. */
export function splitSections(body) {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  let title = "";
  const pre = [];
  const sections = [];
  let cur = null;
  let fence = null;
  for (const line of lines) {
    const f = line.match(FENCE_RE);
    if (f) {
      if (!fence) fence = f[2][0];
      else if (line.trim().startsWith(fence)) fence = null;
    }
    if (!fence && !f) {
      const h1 = line.match(/^#\s+(.*)$/);
      if (h1 && !title && !cur) { title = h1[1].trim(); continue; }
      const h2 = line.match(/^##\s+(.*)$/);
      if (h2) { cur = { title: h2[1].trim(), lines: [] }; sections.push(cur); continue; }
    }
    (cur ? cur.lines : pre).push(line);
  }
  return { title, pre, sections };
}

/** Top-level ordered list with the lines before (lead) and after (tail) it. */
export function topOrderedItems(lines) {
  let i = 0;
  const lead = [];
  while (i < lines.length && !LIST_RE.test(lines[i])) lead.push(lines[i++]);
  if (i >= lines.length) return null;
  const m = lines[i].match(LIST_RE);
  if (m[1].length !== 0 || !/\d/.test(m[2])) return null;
  const list = collectList(lines, i);
  const tail = lines.slice(list.next);
  return { lead, tail, items: list.items.map((b, k) => ({ num: list.start + k, body: b })) };
}
