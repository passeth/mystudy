#!/usr/bin/env node
/**
 * X에서 고른 글 읽기 노트 → HTML 레슨.
 *
 *   npm run xread:render      # x-reading-course/ → public/lessons/x-reading/*.html
 *   npm run build             # prebuild 에서 이 스크립트와 manifest 생성이 함께 돌아요
 *
 * 글을 더할 때 이 파일은 고치지 않아요. x-reading-course/notes/ 에 Markdown 파일 하나를 넣고,
 * 새 묶음이면 x-reading-course/groups.json 에 id·title·desc 한 항목을 더하면 돼요(형식은 x-reading-course/README.md).
 * 필수 항목이 빠진 노트가 있으면 이유를 모두 출력하고 빌드를 멈춰요.
 *
 * Markdown 변환기는 scripts/lib/study-md.mjs, 화면 바탕은 CS329Z 스타일(cs329z.css)을 함께 써요.
 * 확인 문제 형식은 Claude FDE 노트와 같아요(`- (a) 보기`, 정답은 `1. (b). 해설`).
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  esc, inline, isBlank, LIST_RE, collectList, renderBlocks, renderItem,
  parseFrontmatter, splitSections, topOrderedItems, FENCE_RE,
} from "./lib/study-md.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const courseDir = join(root, "x-reading-course");
const notesDir = join(courseDir, "notes");
const TOPIC = "x-reading";
const HOME_ID = "0000-home";
const outDir = join(root, "public", "lessons", TOPIC);
const NOTE_RE = /^[a-z]\d{2}-[a-z0-9-]+\.md$/;

const REQUIRED_META = ["id", "group", "title", "summary", "author", "handle", "url", "posted", "checked", "primary"];
const REQUIRED_SECTIONS = ["왜 배울 만한가", "핵심 정리", "사실과 주장", "확인 문제", "정답과 해설", "출처"];
const ICONS = {
  "읽은 범위": "▤", "왜 배울 만한가": "◎", "핵심 정리": "◆", "강의 안내": "▶",
  "써먹어 보기": "→", "사실과 주장": "✓", "확인 문제": "?",
};
/** `## 사실과 주장` 목록의 [표시] → 배지 */
const VERDICTS = {
  확인: ["ok", "확인함"],
  주장: ["claim", "글쓴이 주장"],
  다름: ["diff", "원문과 달라요"],
  미확인: ["unknown", "확인 못 함"],
};

const problems = [];
const nonBlank = (lines) => lines.some((l) => !isBlank(l));
const slugId = (s) => s.toLowerCase().replace(/[^\w가-힣]+/g, "-").replace(/^-|-$/g, "");
const href = (slug) => `/t/${TOPIC}/${slug}`;
const homeHref = href(HOME_ID);
const link = (to, html, cls = "") => `<a href="${to}" target="_top"${cls ? ` class="${cls}"` : ""}>${html}</a>`;
const out = (to, html, cls = "") =>
  `<a href="${esc(to)}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ""}>${html}</a>`;

/** `{주장: …}` → 눈에 띄는 "글쓴이 주장" 표시 */
const CLAIM_OPEN = '<span class="claim"><b class="claim-tag">글쓴이 주장</b> ';
const claims = (html) => html.replace(/\{주장:\s*([^{}]*)\}/g, (_m, t) => `${CLAIM_OPEN}${t}</span>`);
const md = (lines, opts) => claims(renderBlocks(lines, opts));
const mdInline = (s) => claims(inline(s));

/** 글이 올라온 시각(UTC) → 한국 날짜 */
function kstDate(iso) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul", year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}년 ${Number(p.month)}월 ${Number(p.day)}일`;
}

// ---------------------------------------------------------------- 읽기·검사

const REQUIRED_GROUP = ["id", "title", "desc"];

function checkGroups(groups) {
  groups.forEach((g, i) => {
    const name = `groups.json ${i + 1}번째 묶음${g.id ? `(${g.id})` : ""}`;
    for (const k of REQUIRED_GROUP) if (typeof g[k] !== "string" || isBlank(g[k])) problems.push(`${name}: ${k} 값이 없거나 비어 있어요`);
    if (g.id && groups.findIndex((x) => x.id === g.id) !== i) problems.push(`${name}: id가 겹쳐요`);
  });
}

function loadNotes(groups) {
  const files = readdirSync(notesDir).filter((f) => f.endsWith(".md")).sort();
  const groupIds = new Set(groups.map((g) => g.id));
  return files.map((f) => {
    const bad = (msg) => problems.push(`${f}: ${msg}`);
    if (!NOTE_RE.test(f)) bad("파일 이름은 a01-짧은-영문-이름.md 형식이어야 해요");
    const { meta, body } = parseFrontmatter(readFileSync(join(notesDir, f), "utf8").replace(/\r\n?/g, "\n"));
    const { pre, sections } = splitSections(body);
    for (const [k, v] of Object.entries(meta)) if (String(v).includes('\\"')) bad(`frontmatter ${k}에 \\"가 있어요. 작은따옴표로 바꿔 주세요`);
    for (const k of REQUIRED_META) if (!meta[k] || !meta[k].length) bad(`frontmatter에 ${k}가 없어요`);
    for (const s of REQUIRED_SECTIONS) {
      const sec = sections.find((x) => x.title === s);
      if (!sec || !nonBlank(sec.lines)) bad(`"## ${s}" 칸이 없거나 비어 있어요`);
    }
    if (meta.group && !groupIds.has(meta.group)) bad(`묶음 ${meta.group}이 groups.json에 없어요`);
    if (meta.posted && Number.isNaN(Date.parse(meta.posted))) bad(`posted 날짜를 읽지 못했어요: ${meta.posted}`);
    const primary = (Array.isArray(meta.primary) ? meta.primary : []).map((p) => {
      const [label, url] = String(p).split("|").map((x) => x.trim());
      if (!label || !/^https?:\/\//.test(url || "")) bad(`primary는 "이름|https://…" 형식이어야 해요: ${p}`);
      return { label, url };
    });
    return { file: f, slug: f.replace(/\.md$/, ""), meta, pre, sections, primary };
  });
}

// ---------------------------------------------------------------- 칸 그리기

function splitSub(lines) {
  const lead = [];
  const subs = [];
  let cur = null;
  let fence = false;
  for (const l of lines) {
    if (FENCE_RE.test(l)) fence = !fence;
    const h = !fence && l.match(/^###\s+(.*)$/);
    if (h) { cur = { title: h[1].trim(), lines: [] }; subs.push(cur); continue; }
    (cur ? cur.lines : lead).push(l);
  }
  return { lead, subs };
}

function cardsHtml(lines) {
  const { lead, subs } = splitSub(lines);
  return `${nonBlank(lead) ? `<div class="md">${md(lead)}</div>` : ""}
<ol class="cards">${subs.map((s, i) => `<li class="card"><div class="card-head"><span class="card-num">${String(i + 1).padStart(2, "0")}</span><h3>${mdInline(s.title)}</h3></div>
<div class="md">${md(s.lines)}</div></li>`).join("\n")}</ol>`;
}

function factsHtml(lines, n) {
  const first = lines.findIndex((l) => LIST_RE.test(l));
  if (first < 0) { problems.push(`${n.file}: "사실과 주장"은 "- [확인] …" 목록이어야 해요`); return ""; }
  const list = collectList(lines, first);
  const items = list.items.map((b) => {
    const m = b[0].match(/^\[([^\]]+)\]\s*(.*)$/);
    const v = m && VERDICTS[m[1]];
    if (!v) {
      problems.push(`${n.file}: "사실과 주장" 항목 앞에 ${Object.keys(VERDICTS).map((k) => `[${k}]`).join(" ")} 중 하나가 필요해요: ${b[0]}`);
      return "";
    }
    return `<li class="fact fact-${v[0]}"><span class="fact-tag">${v[1]}</span><div class="md">${claims(renderItem([m[2], ...b.slice(1)]))}</div></li>`;
  });
  return `${nonBlank(lines.slice(0, first)) ? `<div class="md">${md(lines.slice(0, first))}</div>` : ""}
<ul class="facts">${items.join("\n")}</ul>`;
}

const OPT_RE = /^\s*[-*+]\s+\(([a-h])\)\s*(.*)$/;

/** 객관식은 누르면 바로 채점, 서술형은 예시 답을 접어 둬요. */
function quizHtml(n) {
  const sec = (t) => n.sections.find((s) => s.title === t);
  const q = topOrderedItems(sec("확인 문제").lines);
  const a = topOrderedItems(sec("정답과 해설").lines);
  if (!q || !a || q.items.length !== a.items.length || q.items.some((it, k) => it.num !== a.items[k].num)) {
    problems.push(`${n.file}: 확인 문제와 정답의 번호가 맞지 않아요`);
    return "";
  }
  const items = q.items.map((it, k) => {
    const opts = it.body.map((l) => l.match(OPT_RE)).filter(Boolean);
    const qLines = it.body.filter((l) => !OPT_RE.test(l));
    const ans = a.items[k].body;
    const head = `<p class="qq"><span class="qn">Q${it.num}</span><span>${claims(renderBlocks(qLines, { tight: true }))}</span></p>`;
    if (!opts.length) {
      const body = [ans[0].replace(/^예시 답\s*:\s*/, ""), ...ans.slice(1)];
      return `<li class="q">${head}
  <details class="ans"><summary>예시 답 보기</summary><div class="md">${md(body)}</div></details></li>`;
    }
    const m = ans[0].match(/^\(([a-h])\)\.?\s+(.*)$/);
    const right = m ? opts.findIndex((o) => o[1] === m[1]) : -1;
    if (right < 0) { problems.push(`${n.file} ${it.num}번: 정답은 "(b). 해설" 형식이고 보기 안에 있어야 해요`); return ""; }
    return `<li class="q" data-answer="${right}">${head}
  <div class="opts">${opts.map((o) => `<button class="opt" type="button"><span class="opt-k">${o[1]}</span><span>${mdInline(o[2])}</span></button>`).join("")}</div>
  <div class="why md" aria-live="polite" hidden><p class="why-h"></p>${md([m[2], ...ans.slice(1)])}</div></li>`;
  });
  return `<p class="quiz-hint">${items.length}문항 · 보기를 누르면 바로 채점돼요. 서술형은 먼저 생각해 본 뒤 예시 답을 펼쳐 보세요.</p>
<ol class="quiz">${items.join("\n")}</ol>`;
}

function sectionHtml(s, n) {
  const id = slugId(s.title);
  const inner = s.title === "핵심 정리" ? cardsHtml(s.lines)
    : s.title === "사실과 주장" ? factsHtml(s.lines, n)
    : s.title === "확인 문제" ? quizHtml(n)
    : `<div class="md boxed">${md(s.lines)}</div>`;
  return `<section class="sec" id="${id}" aria-labelledby="${id}-h">
  <h2 id="${id}-h"><span class="sec-icon" aria-hidden="true">${ICONS[s.title] || "#"}</span>${inline(s.title)}</h2>
  ${inner}
</section>`;
}

// ---------------------------------------------------------------- 페이지

function page({ title, description, body, count = 0 }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Space+Grotesk:wght@500;700&display=swap">
<link rel="stylesheet" href="../cs329z/cs329z.css">
<link rel="stylesheet" href="x-reading.css">
</head>
<body${count ? ` data-total="${count}"` : ""}>
<!-- 자동 생성 파일: scripts/render-x-reading.mjs 가 만들어요. x-reading-course/ 의 노트를 고친 뒤 npm run build 하세요. -->
${body}
<script src="x-reading.js"></script>
</body>
</html>
`;
}

const topbar = (right) => `<header class="topbar">
  <div class="wrap">
    ${link(homeHref, `<span class="tb-dot" aria-hidden="true"></span><span class="tb-name">X에서 고른 글</span>`, "tb-brand")}
    <span class="tb-flag">읽기 노트</span>
    <span class="tb-right">${right}</span>
  </div>
</header>`;

const foot = (extra = "") => `<footer class="foot" role="contentinfo">
  <div class="wrap">
    ${extra}
    <p class="disc"><b>개인 학습용 정리 노트</b></p>
    <p class="disc-sub">원문을 읽고 우리말로 다시 정리했어요. 글쓴이나 소개된 회사가 만들거나 검토한 자료가 아니에요. 원문의 그림과 영상은 싣지 않고 링크만 걸었고, 기준은 언제나 원문이에요.</p>
    <p class="foot-brand">${link(homeHref, "X에서 고른 글")} <span aria-hidden="true">·</span> mystudy</p>
  </div>
</footer>`;

function renderNote(n, i, notes, group) {
  const m = n.meta;
  const skip = new Set(["출처", "정답과 해설"]);
  const body = n.sections.filter((s) => !skip.has(s.title));
  const sources = n.sections.find((s) => s.title === "출처");
  /** 본문에 {주장: …} 표시가 있을 때만 표시 설명을 붙여요 */
  const marked = [n.pre, ...body.map((s) => s.lines)].some((ls) => ls.some((l) => l.includes("{주장:")));
  const navCard = (x, dir) => {
    const label = dir === "prev" ? "← 이전 글" : "다음 글 →";
    return x
      ? link(href(x.slug), `<span class="nv-dir">${label}</span><span class="nv-id">${esc(x.meta.id)}</span><span class="nv-t">${inline(x.meta.title)}</span>`, `nv nv-${dir}`)
      : link(homeHref, `<span class="nv-dir">${label.replace(/이전 글|다음 글/, "목록")}</span><span class="nv-t">전체 글 보기</span>`, `nv nv-${dir}`);
  };
  const html = `${topbar(`<span class="mono">${esc(m.id)}</span>`)}
<section class="hero">
  <div class="wrap">
    <p class="kicker"><span>묶음 ${esc(group.id)}</span><span>${esc(group.title)}</span></p>
    <div class="hero-row">
      <span class="hero-num" aria-hidden="true">${esc(m.id)}</span>
      <div>
        <h1>${inline(m.title)}</h1>
        <p class="hero-meta"><span>${esc(m.author)} (${esc(m.handle)})</span><i aria-hidden="true">·</i><span>${kstDate(m.posted)} 글</span></p>
      </div>
    </div>
  </div>
  <div class="waves" aria-hidden="true"></div>
</section>
<section class="stage" aria-label="원문과 1차 자료">
  <div class="wrap">
    <div class="src-row">${out(m.url, `<b>원문 글</b><span>X ${esc(m.handle)}</span>`, "src-chip is-origin")}${n.primary.map((p) => out(p.url, `<b>${esc(p.label)}</b><span>확인한 1차 자료</span>`, "src-chip")).join("")}</div>
  </div>
</section>
<nav class="jump" aria-label="이 글의 차례"><div class="wrap">${body.map((s) => `<a href="#${slugId(s.title)}">${esc(s.title)}</a>`).join("")}</div></nav>
<main class="note">
  <div class="wrap">
    <div class="lede md">${nonBlank(n.pre) ? md(n.pre) : `<p>${mdInline(m.summary)}</p>`}</div>
    <p class="legend">본문은 원문과 1차 자료의 설명을 정리한 것이라, 모두 확인된 사실은 아니에요. 무엇을 확인했는지는 <a href="#${slugId("사실과 주장")}">사실과 주장</a> 칸에 나눠 적었어요.${marked ? ` 본문에서 <b class="claim-tag">글쓴이 주장</b> 표시가 붙은 문장은 특히 글쓴이의 말로만 알 수 있는 숫자, 경험, 생각이에요.` : ""} 자료는 ${esc(m.checked)}에 봤어요.</p>
    ${body.map((s) => sectionHtml(s, n)).join("\n")}
  </div>
</main>
<section class="finish" aria-label="마무리">
  <div class="wrap">
    <label class="done-box"><input type="checkbox" data-done="${esc(m.id)}"><span class="box" aria-hidden="true"></span><span><b>${esc(m.id)} 읽었어요</b><small>이 브라우저에만 저장돼요</small></span></label>
    <div class="nv-row">${navCard(notes[i - 1], "prev")}${navCard(notes[i + 1], "next")}</div>
  </div>
</section>
${foot(`<div class="sources"><h2>출처</h2><div class="md">${md(sources.lines)}</div></div>`)}`;
  return page({ title: `${m.id} · ${m.title}`, description: m.summary, body: html });
}

function renderHome(groups, notes) {
  const overview = readFileSync(join(courseDir, "overview.md"), "utf8").split("\n");
  const html = `${topbar(`<a href="/" target="_top">mystudy</a>`)}
<section class="hero hero-home">
  <div class="wrap">
    <p class="kicker"><span>X 북마크</span><span>우리말 읽기 노트</span></p>
    <h1 class="home-title">X에서 고른 글</h1>
    <p class="home-sub">저장만 해 둔 글을 끝까지 읽고, 1차 자료와 견줘 정리했어요</p>
    <div class="progress" aria-live="polite">
      <div class="progress-top"><span>읽은 글</span><span><b data-progress-count>0</b> / ${notes.length}</span></div>
      <div class="bar"><i data-progress-bar style="width:0%"></i></div>
    </div>
  </div>
  <div class="waves" aria-hidden="true"></div>
</section>
<main class="note home-note">
  <div class="wrap">
    <div class="md boxed">${md(overview)}</div>
    ${groups.length > 1 ? `<p class="group-jump">${groups.map((g) => `<a href="#g-${esc(g.id)}"><b>${esc(g.id)}</b> ${esc(g.title)}</a>`).join("")}</p>` : ""}
    ${groups.map((g) => {
      const list = notes.filter((n) => n.meta.group === g.id);
      return `<section class="sec" id="g-${esc(g.id)}" aria-labelledby="g-${esc(g.id)}-h">
      <h2 id="g-${esc(g.id)}-h"><span class="sec-icon" aria-hidden="true">${esc(g.id)}</span>${esc(g.title)}<small class="mono">${list.length}편</small></h2>
      <p class="group-desc">${esc(g.desc)}</p>
      <ul class="reads">${list.map((n) => `<li>${link(href(n.slug), `<span class="read-id">${esc(n.meta.id)}</span>
        <span class="read-body"><b>${inline(n.meta.title)}</b><span class="read-sum">${esc(n.meta.summary)}</span><small>${esc(n.meta.author)} · ${kstDate(n.meta.posted)}</small></span>
        <span class="done-mark" data-done-mark="${esc(n.meta.id)}" aria-hidden="true"></span>`)}</li>`).join("\n")}</ul>
    </section>`;
    }).join("\n")}
  </div>
</main>
${foot()}`;
  return page({
    title: "X에서 고른 글 · 전체 목록",
    description: "X에서 저장한 글을 1차 자료와 견줘 우리말로 정리한 읽기 노트",
    body: html,
    count: notes.length,
  });
}

// ---------------------------------------------------------------- main

const allGroups = JSON.parse(readFileSync(join(courseDir, "groups.json"), "utf8"));
checkGroups(allGroups);
const loaded = loadNotes(allGroups);
const ids = loaded.map((n) => n.meta.id);
ids.forEach((id, i) => { if (ids.indexOf(id) !== i) problems.push(`${loaded[i].file}: id ${id}가 겹쳐요`); });

const pages = [];
if (!problems.length) {
  // 노트가 하나도 없는 묶음은 화면에 내지 않아요
  const groups = allGroups.filter((g) => loaded.some((n) => n.meta.group === g.id));
  const notes = groups.flatMap((g) => loaded.filter((n) => n.meta.group === g.id));
  pages.push([HOME_ID, renderHome(groups, notes)]);
  notes.forEach((n, i) => pages.push([n.slug, renderNote(n, i, notes, groups.find((g) => g.id === n.meta.group))]));
}
if (problems.length) {
  console.error(`✗ x-reading: 고칠 곳이 ${problems.length}개 있어요\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (f.endsWith(".html")) rmSync(join(outDir, f));
for (const f of ["x-reading.css", "x-reading.js"]) copyFileSync(join(courseDir, "assets", f), join(outDir, f));
for (const [id, html] of pages) writeFileSync(join(outDir, `${id}.html`), html);
console.log(`✓ x-reading: 목록 + 글 ${pages.length - 1}편 → public/lessons/${TOPIC}/`);
