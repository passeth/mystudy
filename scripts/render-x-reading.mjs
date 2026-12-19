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
 * Markdown 변환기는 scripts/lib/study-md.mjs, 선으로 그린 큰 글자는 scripts/lib/draft-glyphs.mjs 예요.
 * 화면 스타일은 x-reading-course/assets/ 에 따로 있고 다른 주제의 스타일을 불러 쓰지 않아요.
 * 확인 문제 형식은 Claude FDE 노트와 같아요(`- (a) 보기`, 정답은 `1. (b). 해설`).
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  esc, inline, isBlank, LIST_RE, collectList, renderBlocks, renderItem,
  parseFrontmatter, splitSections, topOrderedItems, FENCE_RE,
} from "./lib/study-md.mjs";
import { canDraw, draftNumber, draftTitle } from "./lib/draft-glyphs.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const courseDir = join(root, "x-reading-course");
const notesDir = join(courseDir, "notes");
const TOPIC = "x-reading";
const HOME_ID = "0000-home";
const outDir = join(root, "public", "lessons", TOPIC);
const NOTE_RE = /^[a-z]\d{2}-[a-z0-9-]+\.md$/;

const REQUIRED_META = ["id", "group", "title", "summary", "author", "handle", "url", "posted", "checked", "primary"];
const REQUIRED_SECTIONS = ["왜 배울 만한가", "핵심 정리", "사실과 주장", "확인 문제", "정답과 해설", "출처"];
/** `## 사실과 주장` 목록의 [표시] → 모양, 글자, 기호 */
const VERDICTS = {
  확인: ["ok", "확인함", "✓"],
  주장: ["claim", "글쓴이 주장", "“"],
  다름: ["diff", "원문과 달라요", "≠"],
  미확인: ["unknown", "확인 못 함", "?"],
};

const problems = [];
const nonBlank = (lines) => lines.some((l) => !isBlank(l));
const slugId = (s) => s.toLowerCase().replace(/[^\w가-힣]+/g, "-").replace(/^-|-$/g, "");
const href = (slug) => `/t/${TOPIC}/${slug}`;
const homeHref = href(HOME_ID);
const link = (to, html, cls = "") => `<a href="${to}" target="_top"${cls ? ` class="${cls}"` : ""}>${html}</a>`;
const out = (to, html, cls = "") =>
  `<a href="${esc(to)}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ""}>${html}</a>`;

/** `{주장: …}` → 눈에 띄는 "글쓴이 주장" 표시. 표시만 줄 끝에 남지 않게 첫 낱말과 묶어요 */
const claimHtml = (t) => `<span class="claim">${t.replace(/^([^\s<]*)/, '<span class="nb"><b class="claim-tag">글쓴이 주장</b> $1</span>')}</span>`;
/** `37%만`, `(책임)을`의 조사가 다음 줄로 혼자 넘어가지 않게 보이지 않는 이음 글자를 넣어요 */
const claims = (html) => html
  .replace(/([%)])(?=[가-힣])/g, "$1\u2060")
  .replace(/<code>([^<]{1,22})<\/code>/g, '<code class="nb">$1</code>')
  .replace(/\{주장:\s*([^{}]*)\}/g, (_m, t) => claimHtml(t));
const md = (lines, opts) => claims(renderBlocks(lines, opts));
const mdInline = (s) => claims(inline(s));

/**
 * 제목에서 줄이 나뉘면 어색한 곳의 띄어쓰기를 붙여 둬요: 짧은 따옴표 안('모르는 것'), 한 글자 낱말 뒤(한 번에), 매인 낱말 앞(쉬는 동안).
 * 왼쪽 목록은 src/pages/Lesson.tsx 가 같은 규칙으로 붙여요.
 */
const NBSP = "\u00a0";
const glue = (t) => t
  .replace(/'[^']{1,10}'/g, (m) => m.replace(/ /g, NBSP))
  .split(" ").map((w, i, all) => w + (i === all.length - 1 ? "" : /^[가-힣]$/.test(w) || /^(동안|때|것|법)$/.test(all[i + 1]) ? NBSP : " ")).join("");
const titleHtml = (t) => inline(glue(t));

/** 글자 폭 어림(em). 나뉘지 않는 가장 긴 덩어리가 휴대폰 폭을 넘지 않게 제목 크기를 낮추는 데 써요 */
const widthEm = (t) => [...t].reduce((w, c) => w + (/[가-힣]/.test(c) ? 0.95 : /[A-Z0-9]/.test(c) ? 0.7 : /[a-z]/.test(c) ? 0.58 : 0.35), 0);
const longestEm = (t) => Math.max(...glue(t).split(" ").map(widthEm)).toFixed(1);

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
    if (meta.id && !canDraw(meta.id)) bad(`id ${meta.id}를 선 글자로 그릴 수 없어요. 대문자 하나와 숫자로 적거나 scripts/lib/draft-glyphs.mjs 에 글자를 더해 주세요`);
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

function pointsHtml(lines) {
  const { lead, subs } = splitSub(lines);
  return `${nonBlank(lead) ? `<div class="pad md">${md(lead)}</div>` : ""}
<ol class="pts">${subs.map((s, i) => `<li><span class="no">${String(i + 1).padStart(2, "0")}</span><div><h3>${claims(titleHtml(s.title))}</h3>
<div class="md">${md(s.lines)}</div></div></li>`).join("\n")}</ol>`;
}

function factsHtml(lines, n) {
  const first = lines.findIndex((l) => LIST_RE.test(l));
  if (first < 0) { problems.push(`${n.file}: "사실과 주장"은 "- [확인] …" 목록이어야 해요`); return ""; }
  const list = collectList(lines, first);
  const count = new Map();
  const items = list.items.map((b) => {
    const m = b[0].match(/^\[([^\]]+)\]\s*(.*)$/);
    const v = m && VERDICTS[m[1]];
    if (!v) {
      problems.push(`${n.file}: "사실과 주장" 항목 앞에 ${Object.keys(VERDICTS).map((k) => `[${k}]`).join(" ")} 중 하나가 필요해요: ${b[0]}`);
      return "";
    }
    count.set(v, (count.get(v) || 0) + 1);
    return `<li><span class="stamp s-${v[0]}"><i aria-hidden="true">${v[2]}</i>${v[1]}</span><div class="md">${claims(renderItem([m[2], ...b.slice(1)]))}</div></li>`;
  });
  return `${nonBlank(lines.slice(0, first)) ? `<div class="pad md">${md(lines.slice(0, first))}</div>` : ""}
<p class="tally">${Object.values(VERDICTS).filter((v) => count.has(v)).map((v) => `<span>${v[1]} <b>${count.get(v)}</b></span>`).join("")}</p>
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
    const head = `<span class="no">Q${it.num}</span><div><div class="qq">${md(qLines, { tight: true })}</div>`;
    if (!opts.length) {
      const body = [ans[0].replace(/^예시 답\s*:\s*/, ""), ...ans.slice(1)];
      return `<li class="q">${head}
  <details class="ans"><summary>예시 답 보기</summary><div class="md">${md(body)}</div></details></div></li>`;
    }
    const m = ans[0].match(/^\(([a-h])\)\.?\s+(.*)$/);
    const right = m ? opts.findIndex((o) => o[1] === m[1]) : -1;
    if (right < 0) { problems.push(`${n.file} ${it.num}번: 정답은 "(b). 해설" 형식이고 보기 안에 있어야 해요`); return ""; }
    return `<li class="q" data-answer="${right}">${head}
  <div class="opts">${opts.map((o) => `<button class="opt" type="button"><span class="opt-k">${o[1]}</span><span>${mdInline(o[2])}</span></button>`).join("")}</div>
  <div class="why md" aria-live="polite" hidden><p class="why-h"></p>${md([m[2], ...ans.slice(1)])}</div></div></li>`;
  });
  return `<p class="hint">${items.length}문항 · 보기를 누르면 바로 채점돼요. 서술형은 먼저 생각해 본 뒤 예시 답을 펼쳐 보세요.</p>
<ol class="quiz">${items.join("\n")}</ol>`;
}

/** 본문 띠: 왼쪽에 칸 제목, 오른쪽에 내용 */
const band = (id, title, inner) => `<section class="band" id="${id}" aria-labelledby="${id}-h">
  <div class="rail"><h2 id="${id}-h">${inline(title)}</h2></div>
  <div class="body">${inner}</div>
</section>`;

function sectionHtml(s, n) {
  return band(slugId(s.title), s.title, s.title === "핵심 정리" ? pointsHtml(s.lines)
    : s.title === "사실과 주장" ? factsHtml(s.lines, n)
    : s.title === "확인 문제" ? quizHtml(n)
    : `<div class="pad md">${md(s.lines)}</div>`);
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap">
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

const label = (k, v) => `<span class="k">${k}</span><span class="v">${v}</span>`;
const cell = (k, v) => `<div class="cell">${label(k, v)}</div>`;
const corners = '<i class="cr tl"></i><i class="cr tr"></i><i class="cr bl"></i><i class="cr br"></i>';
const SITE = "X에서 고른 글";
/** 선으로 그린 "X에서 고른 글" 판. 넓은 화면은 한 줄, 휴대폰은 두 줄 */
const wordPlate = (tag) => `<${tag} class="plate plate-word"><span class="vh">${SITE}</span><span class="one">${draftTitle([SITE])}</span><span class="two">${draftTitle(["X에서", "고른 글"], { H: 132, lead: 30 })}</span>${corners}</${tag}>`;

const foot = () => `<footer class="foot">
  <p><b>개인 학습용 정리 노트</b>원문을 읽고 우리말로 다시 정리했어요. 글쓴이나 소개된 회사가 만들거나 검토한 자료가 아니에요. 원문의 그림과 영상은 싣지 않고 링크만 걸었고, 기준은 언제나 원문이에요.</p>
  <div class="foot-links">${link(homeHref, SITE)}${link("/", "mystudy")}</div>
</footer>`;

/** 원문과 1차 자료 칸. 한 줄에 많아야 4개이고, 마지막 칸이 남는 자리를 채워요 */
function sourcesHtml(n) {
  const cells = [[n.meta.url, label("원문 글", `${/^https:\/\/(x|twitter)\.com\//.test(n.meta.url) ? "X " : ""}${esc(n.meta.handle)}`)], ...n.primary.map((p) => [p.url, label("1차 자료", esc(p.label))])];
  const cols = cells.length <= 4 ? cells.length : cells.length % 4 && cells.length % 3 === 0 ? 3 : 4;
  const last = (cols - (cells.length % cols)) % cols + 1;
  return `<div class="src" style="--cols:${cols};--last:${last}">${cells.map(([url, html], i) => out(url, html, i % cols ? "cell go" : "cell go row")).join("")}</div>`;
}

function renderNote(n, i, notes, group) {
  const m = n.meta;
  const skip = new Set(["출처", "정답과 해설"]);
  const body = n.sections.filter((s) => !skip.has(s.title));
  const sources = n.sections.find((s) => s.title === "출처");
  const mates = notes.filter((x) => x.meta.group === group.id);
  /** 본문에 {주장: …} 표시가 있을 때만 표시 설명을 붙여요 */
  const marked = [n.pre, ...body.map((s) => s.lines)].some((ls) => ls.some((l) => l.includes("{주장:")));
  const navCell = (x, dir) => (x
    ? link(href(x.slug), `<span class="k">${dir} ${esc(x.meta.id)}</span><span class="t">${titleHtml(x.meta.title)}</span>`, "cell go")
    : link(homeHref, '<span class="k">목록</span><span class="t">전체 글 보기</span>', "cell go"));
  const html = `<div class="cells head">${cell("글", esc(m.id))}${cell(`묶음 ${esc(group.id)}`, esc(group.title))}${cell("글쓴이", `${esc(m.author)} (${esc(m.handle)})`)}${cell("글 날짜", kstDate(m.posted))}</div>
<header class="title">
  <div class="plate plate-no">${draftNumber(m.id)}<ol class="pos" aria-label="묶음 ${esc(group.id)} ${mates.length}편 가운데 ${mates.indexOf(n) + 1}번째">${mates.map((x) => `<li${x === n ? ' class="on"' : ""}>${esc(x.meta.id)}</li>`).join("")}</ol>${corners}</div>
  <h1 style="--em:${longestEm(m.title)}">${titleHtml(m.title)}</h1>
</header>
${sourcesHtml(n)}
<nav class="jump" aria-label="이 글의 차례">${body.map((s) => `<a href="#${slugId(s.title)}">${esc(s.title)}</a>`).join("")}</nav>
<main>
<section class="intro" aria-label="글 소개">
  <div class="lede md">${nonBlank(n.pre) ? md(n.pre) : `<p>${mdInline(m.summary)}</p>`}</div>
  <p class="legend">본문은 원문과 1차 자료의 설명을 정리한 것이라, 모두 확인된 사실은 아니에요. 무엇을 확인했는지는 <a href="#${slugId("사실과 주장")}">사실과 주장</a> 칸에 나눠 적었어요.${marked ? ` 본문에서 <b class="claim-tag">글쓴이 주장</b> 표시가 붙은 문장은 특히 글쓴이의 말로만 알 수 있는 숫자, 경험, 생각이에요.` : ""} 자료는 ${esc(m.checked)}에 봤어요.</p>
</section>
${body.map((s) => sectionHtml(s, n)).join("\n")}
</main>
<label class="tick"><input type="checkbox" data-done="${esc(m.id)}"><span class="box" aria-hidden="true"></span><span><b>${esc(m.id)} 읽었어요</b><small>이 브라우저에만 저장돼요</small></span></label>
${band("출처", "출처", `<div class="pad md src-list">${md(sources.lines)}</div>`)}
<nav class="cells step" aria-label="앞뒤 글">${navCell(notes[i - 1], "이전 글")}${navCell(notes[i + 1], "다음 글")}</nav>
${link(homeHref, wordPlate("span"), "endword")}
${foot()}`;
  return page({ title: `${m.id} · ${m.title}`, description: m.summary, body: html });
}

/** 진도 자. 글마다 눈금 하나, 묶음이 여럿이면 묶음이 시작되는 눈금을 길게 하고 기호를 붙여요 */
function rulerHtml(groups, notes) {
  const total = notes.length;
  const pct = (i) => `${+((i / total) * 100).toFixed(3)}%`;
  const starts = groups.map((g) => [g.id, notes.findIndex((n) => n.meta.group === g.id)]);
  const tick = (x, h) => `<line x1="${x}" x2="${x}" y1="${22 - h}" y2="22"/>`;
  const long = new Set(groups.length > 1 ? starts.map((s) => s[1]) : notes.map((_n, i) => i));
  const small = total > 10 ? [] : notes.flatMap((_n, i) => [0.25, 0.5, 0.75].map((d) => tick(pct(i + d), 7)));
  return `<div class="ruler"><svg aria-hidden="true">${notes.map((_n, i) => tick(pct(i), long.has(i) ? 22 : 12)).join("")}${small.join("")}</svg><i data-progress-bar style="width:0%"></i></div>${groups.length > 1
    ? `<div class="ruler-ids" aria-hidden="true">${starts.map(([id, i]) => `<span style="left:${pct(i)}">${esc(id)}</span>`).join("")}</div>` : ""}`;
}

function renderHome(groups, notes) {
  const overview = readFileSync(join(courseDir, "overview.md"), "utf8").split("\n");
  const cut = overview.findIndex((l) => LIST_RE.test(l));
  const [intro, points] = cut < 0 ? [overview, []] : [overview.slice(0, cut), overview.slice(cut)];
  const html = `<div class="cells head head-home">${cell("X 북마크", "우리말 읽기 노트")}${cell("묶음", `${groups.length}개`)}${cell("글", `${notes.length}편`)}${link("/", label("전체 주제", "mystudy"), "cell go")}</div>
${wordPlate("h1")}
<div class="lead">
  <p class="say">저장만 해 둔 글을 끝까지 읽고, 1차 자료와 견줘 정리했어요</p>
  <div class="prog"><p aria-live="polite"><span class="k">읽은 글</span><span class="big"><b data-progress-count>0</b> / ${notes.length}</span></p>${rulerHtml(groups, notes)}</div>
</div>
<main>
${groups.length > 1 ? `<nav class="index" aria-label="묶음">${groups.map((g) => `<a href="#g-${esc(g.id)}"><b>${esc(g.id)}</b><span>${esc(g.title)}</span><small>${notes.filter((n) => n.meta.group === g.id).length}편</small></a>`).join("")}</nav>` : ""}
${groups.map((g) => {
    const list = notes.filter((n) => n.meta.group === g.id);
    return `<section class="grp" id="g-${esc(g.id)}" aria-labelledby="g-${esc(g.id)}-h">
  <div class="grp-head"><span class="k">묶음 ${esc(g.id)}</span><h2 id="g-${esc(g.id)}-h">${esc(g.title)}</h2><p>${esc(g.desc)}</p></div>
  <ol class="grid">${list.map((n) => `<li data-done-mark="${esc(n.meta.id)}">${link(href(n.slug), `<span class="num">${draftNumber(n.meta.id, 0.7)}</span><span class="rd">읽었어요</span>
    <h3><span class="vh">${esc(n.meta.id)} </span>${titleHtml(n.meta.title)}</h3><p>${esc(n.meta.summary)}</p><span class="by">${esc(n.meta.author)}<span>${kstDate(n.meta.posted)}</span></span>`)}</li>`).join("\n")}</ol>
</section>`;
  }).join("\n")}
<section class="ov" aria-label="이 노트를 읽는 법"><div class="md">${md(intro)}</div>${nonBlank(points) ? `<div class="md">${md(points)}</div>` : ""}</section>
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
