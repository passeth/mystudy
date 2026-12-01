#!/usr/bin/env node
/**
 * Stanford CS329Z 한국어 스터디 동기화 스크립트.
 *
 *   npm run cs329z:sync                 # 봇 원본 폴더 → 스냅샷 복사 → HTML 생성
 *   npm run cs329z:sync -- --src <dir>  # 다른 원본 폴더(README.md + sessions/ 가 있는 cs329z 폴더)
 *   npm run cs329z:render               # 스냅샷(cs329z-course/source)만으로 HTML 다시 생성
 *
 * 흐름
 *   <src>/README.md, sessions/ZNN-*.md ──import──▶ cs329z-course/source/          (커밋되는 스냅샷)
 *   cs329z-course/source + overview.md + cs329z.config.json
 *                                       ──render──▶ public/lessons/cs329z/*.html    (코스 홈 + 세션 페이지)
 *                                                   public/slides/cs329z/**         (슬라이드 묶음이 없을 때만 "준비 중" 자리)
 *
 * 원본 폴더는 읽기만 해요. README.md와 sessions/ZNN-*.md만 가져오고,
 * source/(원본 슬라이드·자막), digest/(내부 정리본), video/(영상 원고), out/(영상 파일)은 절대 가져오지 않아요.
 * 영상은 유튜브에 올린 뒤 세션 노트 frontmatter의 `video:`(또는 cs329z.config.json sessions.ZNN.video)에 주소를 적어요.
 *
 * Markdown 변환기는 Claude FDE 섹션과 같은 scripts/lib/study-md.mjs 를 써요.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  esc, inline, isBlank, LIST_RE, indentOf, splitRow, collectList, renderBlocks, renderItem,
  parseFrontmatter, splitSections, FENCE_RE,
} from "./lib/study-md.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const courseDir = join(root, "cs329z-course");
const snapshotDir = join(courseDir, "source");
const sessionsSnapDir = join(snapshotDir, "sessions");
const configFile = join(courseDir, "cs329z.config.json");
const overviewFile = join(courseDir, "overview.md");
const TOPIC = "cs329z";
const outDir = join(root, "public", "lessons", TOPIC);
const slidesDir = join(root, "public", "slides", TOPIC);
const HOME_ID = "0000-course-home";
const SESSION_RE = /^Z\d{2}-.*\.md$/;

const args = process.argv.slice(2);
const renderOnly = args.includes("--render-only");
const srcArgIdx = args.indexOf("--src");
const config = JSON.parse(readFileSync(configFile, "utf8"));
const SITE_URL = config.siteUrl || "https://cs329z.stanford.edu/";

// ---------------------------------------------------------------- import

function resolveSrc() {
  const raw = srcArgIdx >= 0 ? args[srcArgIdx + 1] : process.env.CS329Z_SRC || config.source;
  if (!raw) throw new Error("원본 폴더를 알 수 없어요. --src <dir> 를 주세요.");
  if (!existsSync(join(raw, "README.md"))) throw new Error(`원본 폴더에 README.md가 없어요: ${raw}`);
  return raw;
}

function importFromSource() {
  const src = resolveSrc();
  const sessSrc = join(src, "sessions");
  const all = existsSync(sessSrc) ? readdirSync(sessSrc).filter((f) => SESSION_RE.test(f)) : [];
  // 공개 관문: status 가 draft 가 아니거나(review·done·final), cs329z.config.json "publish" 에 적힌 세션만 가져와요.
  // 나머지 노트는 본문을 저장소에 넣지 않고, 코스 홈 목차에 "준비 중"으로만 보여요.
  const allow = new Set((config.publish || []).map((x) => String(x).toUpperCase()));
  const skipped = [];
  const wanted = all.filter((f) => {
    const { meta } = parseFrontmatter(readFileSync(join(sessSrc, f), "utf8"));
    const id = String(meta.id || f.slice(0, 3)).toUpperCase();
    const status = String(meta.status || "draft").toLowerCase();
    const ok = allow.has(id) || (status && status !== "draft");
    if (!ok) skipped.push(id);
    return ok;
  });
  mkdirSync(sessionsSnapDir, { recursive: true });
  // 원본에서 사라진 노트는 스냅샷에서도 지운다
  for (const f of readdirSync(sessionsSnapDir)) {
    if (f.endsWith(".md") && !wanted.includes(f)) rmSync(join(sessionsSnapDir, f));
  }
  writeFileSync(join(snapshotDir, "README.md"), publicReadme(readFileSync(join(src, "README.md"), "utf8")));
  for (const f of wanted) writeFileSync(join(sessionsSnapDir, f), publicNote(readFileSync(join(sessSrc, f), "utf8")));

  // 로컬에 영상 파일만 있고 주소가 없는 세션 (알림용)
  const outSrc = join(src, "out");
  const videos = existsSync(outSrc) ? readdirSync(outSrc).filter((f) => /^z\d{2}\.mp4$/i.test(f)) : [];
  console.log(`✓ import: README.md + 세션 노트 ${wanted.length}개 → cs329z-course/source/`);
  if (skipped.length) console.log(`  공개 대기(draft, publish 목록에 없음) ${skipped.length}개는 가져오지 않음: ${skipped[0]}${skipped.length > 1 ? `~${skipped[skipped.length - 1]}` : ""} — 공개하려면 cs329z.config.json "publish" 에 추가`);
  return videos.map((f) => "Z" + f.slice(1, 3));
}

// ---------------------------------------------------------------- 공개용으로 거르기
// 이 저장소는 공개예요. 봇 원본의 제작 흐름(원본 PDF·자막, digest, 생성 도구, 내부 경로) 문구는
// 스냅샷에 넣지 않아요. 봇 원본 파일은 그대로 두고, 복사하면서만 걸러요.
const PRIVATE_RE = /digest\/|source\/|\bGrok\b|\bagy\b|자막|제작 흐름|SPEC\.md|Claude\)|\(Claude|out\/z\d/i;

/** README → 제목 + 원본 링크 + 커리큘럼 표 + 표 아래 안내(공개 예정 강의) + 비공식 안내만 */
function publicReadme(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const title = lines.find((l) => /^#\s/.test(l)) || "# Stanford CS329Z \"Engineering AI Agents\" 한국어 스터디 — 커리큘럼";
  const origin = lines.find((l) => /^-\s*원본\s*:/.test(l) && !PRIVATE_RE.test(l));
  const table = lines.filter((l) => l.startsWith("|"));
  const lastRow = lines.map((l, i) => (l.startsWith("|") ? i : -1)).filter((i) => i >= 0).pop() ?? -1;
  const after = lastRow >= 0
    ? lines.slice(lastRow + 1).filter((l) => l.trim() && !l.startsWith("|") && !PRIVATE_RE.test(l))
    : [];
  return [
    "<!-- 봇 원본 README에서 커리큘럼 표·원본 링크만 옮긴 공개용 스냅샷 (scripts/sync-cs329z.mjs 가 만들어요. 직접 고치지 마세요) -->",
    title, "",
    ...(origin ? [origin] : [`- 원본: ${SITE_URL}`]),
    "- 비공식 한국어 학습 자료예요. 스탠퍼드 대학교나 강사진이 만들거나 검토한 자료가 아니고, 사실의 기준은 원본 슬라이드와 강의 영상이에요.",
    "", ...table, "", ...after, "",
  ].join("\n").replace(/\n{3,}/g, "\n\n");
}

/** 세션 노트 → 내부 정리본·제작 경로를 가리키는 줄만 빼요(본문은 그대로) */
function publicNote(text) {
  return text.split("\n").filter((l) => !/digest\//.test(l)).join("\n");
}

// ---------------------------------------------------------------- curriculum (README 표)

/** | 주 | 강의 | 세션 | 제목(가제) | → weeks[{ week, lectures[{ id, name, guest, sessions[{ id, title }] }] }] */
function parseCurriculum(readme) {
  const weeks = [];
  const lectures = [];
  let week = null;
  let lecture = null;
  const lines = readme.split("\n");
  let tableEnd = -1;
  lines.forEach((line, i) => {
    if (!line.startsWith("|")) return;
    const c = splitRow(line);
    const sid = (c[2] || "").match(/^Z(\d{2})$/);
    if (!sid) return;
    tableEnd = i;
    if (c[0]) {
      if (!week || week.week !== c[0]) { week = { week: c[0], lectures: [] }; weeks.push(week); }
    }
    if (c[1]) {
      const m = c[1].match(/^(L\d{2})\s+(.*)$/);
      lecture = { id: m ? m[1] : c[1], name: m ? m[2] : c[1], sessions: [] };
      lecture.guest = /^(Guest|Fireside)/i.test(lecture.name);
      week.lectures.push(lecture);
      lectures.push(lecture);
    }
    lecture.sessions.push({ id: `Z${sid[1]}`, title: c[3] || "" });
  });
  // 표 아래 덧붙인 문장(예: 아직 공개되지 않은 강의 안내)
  const after = tableEnd >= 0 ? lines.slice(tableEnd + 1).filter((l) => !isBlank(l) && !l.startsWith("|")) : [];
  return { weeks, lectures, after };
}

// ---------------------------------------------------------------- helpers

const STATUS_LABEL = { draft: "노트 초안", review: "검토 중", done: "완성", final: "완성" };
const sessionHref = (slug) => `/t/${TOPIC}/${slug}`;
const homeHref = `/t/${TOPIC}/${HOME_ID}`;
const slideHref = (id) => `/slides/${TOPIC}/${id.toLowerCase()}/`;
const PLACEHOLDER_MARK = "<!-- mystudy:cs329z-slides-placeholder -->";
/** 진짜 슬라이드 묶음이 들어온 세션만 true ("준비 중" 자리 페이지는 제외) */
const hasSlides = (id) => {
  const f = join(slidesDir, id.toLowerCase(), "index.html");
  return existsSync(f) && !readFileSync(f, "utf8").includes(PLACEHOLDER_MARK);
};
/** 슬라이드 묶음의 장면 수·길이 (assets/cues.js) */
function slideInfo(id) {
  try {
    const t = readFileSync(join(slidesDir, id.toLowerCase(), "assets", "cues.js"), "utf8");
    const dur = Number((t.match(/"dur":\s*([\d.]+)/) || [])[1] || 0);
    const scenes = (t.match(/"vo":/g) || []).length;
    const parts = [scenes ? `${scenes}장면` : "", dur ? `${Math.floor(dur / 60)}분 ${String(Math.round(dur % 60)).padStart(2, "0")}초` : ""].filter(Boolean);
    return parts.join(" · ");
  } catch { return ""; }
}
const link = (href, html, cls = "") => `<a href="${href}" target="_top"${cls ? ` class="${cls}"` : ""}>${html}</a>`;
const out = (href, html, cls = "") =>
  `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ""}>${html}</a>`;
const nonBlank = (lines) => lines.some((l) => !isBlank(l));
const slugId = (s) => s.toLowerCase().replace(/[^\w가-힣]+/g, "-").replace(/^-|-$/g, "");

function videoOf(url) {
  if (!url) return null;
  const yt = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) {
    const t = url.match(/[?&](?:t|start)=(\d+)/);
    return { kind: "youtube", id: yt[1], start: t ? Number(t[1]) : 0, url };
  }
  return { kind: "file", src: url, url };
}

const toSec = (ts) => ts.split(":").map(Number).reduce((a, n) => a * 60 + n, 0);

function disclaimer() {
  return `<p class="disc"><b>비공식 한국어 학습 자료</b> · 원본: ${out(SITE_URL, "Stanford CS329Z")}</p>
    <p class="disc-sub">개인 학습을 위해 원본 슬라이드와 강의 영상을 우리말로 정리한 노트예요. 스탠퍼드 대학교나 강사진이 만들거나 검토한 자료가 아니고, 사실의 기준은 언제나 원본이에요. 그림은 새로 그리며 원본 이미지·로고는 쓰지 않아요.</p>`;
}

function foot(extra = "") {
  return `<footer class="foot" role="contentinfo">
  <div class="wrap">
    ${extra}
    ${disclaimer()}
    <p class="foot-brand">${link(homeHref, "CS329Z 한국어 스터디")} <span aria-hidden="true">·</span> mystudy</p>
  </div>
</footer>`;
}

function topbar(right) {
  return `<header class="topbar">
  <div class="wrap">
    ${link(homeHref, `<span class="tb-dot" aria-hidden="true"></span><span class="tb-name">CS329Z <span>한국어 스터디</span></span>`, "tb-brand")}
    <span class="tb-flag">비공식</span>
    <span class="tb-right">${right}</span>
  </div>
</header>`;
}

function page({ title, description, body, sessionId = "", data = null }) {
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
<link rel="stylesheet" href="cs329z.css">
</head>
<body${sessionId ? ` data-session="${sessionId}"` : ""}>
<!-- 자동 생성 파일: scripts/sync-cs329z.mjs 가 만들어요. 직접 고치지 말고 원본 노트나 cs329z-course/ 를 고친 뒤 npm run cs329z:render 하세요. -->
${body}
${data ? `<script type="application/json" id="cs-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>` : ""}
<script src="cs329z.js"></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------- notes

function loadNotes(localVideos) {
  const files = existsSync(sessionsSnapDir) ? readdirSync(sessionsSnapDir).filter((f) => SESSION_RE.test(f)).sort() : [];
  return files.map((f) => {
    const raw = readFileSync(join(sessionsSnapDir, f), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const { title, pre, sections } = splitSections(body);
    const id = meta.id || f.slice(0, 3);
    const cfg = (config.sessions || {})[id] || {};
    const videoUrl = meta.our_video || meta.video || meta.youtube || cfg.video || ""; // our_video: 추가 자료 노트와 같은 키
    return {
      id, meta, pre, sections, cfg, file: f,
      slug: f.replace(/\.md$/, "").toLowerCase(),
      title: meta.title || title.replace(/^Z\d+\.\s*/, "") || id,
      video: videoOf(videoUrl),
      localVideo: localVideos.includes(id),
      sourceVideo: videoOf(String(meta.source_video || "").split(/\s/)[0]),
      sourceVideoNote: (String(meta.source_video || "").match(/\((.*)\)/) || [])[1] || "",
    };
  });
}

/** 출처에서 원본 슬라이드 PDF 주소를 찾는다 */
function slidesPdf(n) {
  const src = n.sections.find((s) => s.title === "출처");
  const text = src ? src.lines.join("\n") : "";
  const m = text.match(/https?:\/\/\S+?\.pdf/i);
  return m ? m[0] : "";
}

// ---------------------------------------------------------------- session sections

/** 핵심 정리 → ### 마다 카드 한 장 (fence 고려) */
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

/** 목록 하나뿐인 섹션 → 체크 목록 */
function ticksOrBlocks(lines) {
  const first = lines.findIndex((l) => !isBlank(l));
  if (first >= 0 && LIST_RE.test(lines[first]) && indentOf(lines[first]) === 0) {
    const list = collectList(lines, first);
    if (!nonBlank(lines.slice(list.next))) {
      return `<ul class="ticks">${list.items.map((b) => `<li>${renderItem(b)}</li>`).join("")}</ul>`;
    }
  }
  return `<div class="md">${renderBlocks(lines)}</div>`;
}

/** `- [02:29] …` 의 시각을 원본 강의 영상의 그 지점 링크로 */
function timestampLinks(lines, sv) {
  if (!sv || sv.kind !== "youtube") return lines;
  return lines.map((l) =>
    l.replace(/^(\s*[-*+]\s+)\[(\d{1,2}:\d{2}(?::\d{2})?)\]/, (_m, lead, ts) =>
      `${lead}[▶ ${ts}](https://youtu.be/${sv.id}?t=${toSec(ts)})`)
  );
}

const SECTION_META = {
  "오늘의 목표": { cls: "goals", icon: "◎" },
  "핵심 정리": { cls: "core", icon: "◆" },
  "원본 슬라이드 지도": { cls: "map", icon: "▦" },
  "교수 강의에서 건질 말": { cls: "quotes", icon: "❝" },
  "용어 사전": { cls: "terms", icon: "Aa" },
  "확인 문제": { cls: "quiz", icon: "?" },
  "읽기 자료 안내": { cls: "reading", icon: "▤" },
  "FDE·실무 관점": { cls: "field", icon: "→" },
  "다음 세션 예고": { cls: "next", icon: "»" },
};

function sectionHtml(s, n) {
  const metaS = SECTION_META[s.title] || { cls: "plain", icon: "#" };
  const id = slugId(s.title);
  let inner;
  if (s.title === "오늘의 목표") {
    inner = ticksOrBlocks(s.lines);
  } else if (s.title === "핵심 정리") {
    const { lead, subs } = splitSub(s.lines);
    inner = `${nonBlank(lead) ? `<div class="md">${renderBlocks(lead)}</div>` : ""}
<ol class="cards">${subs.map((sub) => {
      const m = sub.title.match(/^(\d+)\.\s*(.*)$/);
      const num = m ? m[1] : "";
      let t = m ? m[2] : sub.title;
      const sl = t.match(/\s*\((슬라이드[^)]*)\)\s*$/);
      if (sl) t = t.slice(0, sl.index);
      return `<li class="card"><div class="card-head">${num ? `<span class="card-num">${num.padStart(2, "0")}</span>` : ""}<h3>${inline(t)}</h3>${sl ? `<span class="card-src">${esc(sl[1])}</span>` : ""}</div>
<div class="md">${renderBlocks(sub.lines)}</div></li>`;
    }).join("\n")}</ol>`;
  } else if (s.title === "교수 강의에서 건질 말") {
    inner = `<div class="md">${renderBlocks(timestampLinks(s.lines, n.sourceVideo))}</div>`;
  } else if (s.title === "확인 문제") {
    const count = s.lines.filter((l) => /^\*\*\d+\./.test(l.trim())).length;
    inner = `<p class="quiz-hint">${count ? `${count}문항 · ` : ""}먼저 답을 정한 뒤 <b>정답과 해설</b>을 펼쳐 보세요.</p>
<div class="md">${renderBlocks(s.lines)}</div>`;
  } else {
    inner = `<div class="md">${renderBlocks(s.lines)}</div>`;
  }
  return `<section class="sec sec-${metaS.cls}" id="${id}" aria-labelledby="${id}-h">
  <h2 id="${id}-h"><span class="sec-icon" aria-hidden="true">${metaS.icon}</span>${inline(s.title)}</h2>
  ${inner}
</section>`;
}

// ---------------------------------------------------------------- session page

function videoRoom(n) {
  const v = n.video;
  if (v && v.kind === "youtube") {
    return `<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.id)}${v.start ? `?start=${v.start}` : ""}" title="${esc(n.id)} 설명 영상" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
  }
  if (v && v.kind === "file") {
    return `<div class="player"><video controls preload="metadata" playsinline src="${esc(v.src)}"></video></div>`;
  }
  return `<div class="player soon" role="img" aria-label="영상 준비 중">
  <div class="soon-inner">
    <span class="soon-ring" aria-hidden="true"><i></i></span>
    <p class="soon-title">영상 준비 중</p>
    <p class="soon-sub">${esc(n.id)} 설명 영상(${esc(n.meta.minutes || "15~20")}분)을 만드는 중이에요. 그동안 ${hasSlides(n.id) ? "슬라이드 강의와 " : ""}아래 노트, 원본 강의 영상으로 공부할 수 있어요.</p>
    ${hasSlides(n.id) ? link(slideHref(n.id), `▶ 슬라이드 강의로 보기`, "soon-cta") : ""}
  </div>
</div>`;
}

function renderSession(n, idx, notes, cur) {
  const { lecture, week, lectureIdx, posInLecture, total } = cur;
  const prev = idx > 0 ? notes[idx - 1] : null;
  const next = idx < notes.length - 1 ? notes[idx + 1] : null;
  const pdf = slidesPdf(n);
  const status = STATUS_LABEL[n.meta.status] || n.meta.status || "";
  const known = new Set(Object.keys(SECTION_META));
  const body = n.sections.filter((s) => s.title !== "출처");
  const srcSec = n.sections.find((s) => s.title === "출처");
  const jump = body.filter((s) => known.has(s.title) || nonBlank(s.lines));

  // 원본 정보 칩
  const srcLinks = [
    pdf ? out(pdf, `<b>원본 슬라이드</b><span>PDF${n.meta.source_slides ? ` · ${esc(String(n.meta.source_slides).split(/\s*\(/)[0])}장` : ""}</span>`, "src-chip") : "",
    n.sourceVideo ? out(n.sourceVideo.url, `<b>원본 강의 영상</b><span>${esc(n.sourceVideoNote || "YouTube")}</span>`, "src-chip") : "",
    hasSlides(n.id)
      ? link(slideHref(n.id), `<b>슬라이드로 보기</b><span>${esc(slideInfo(n.id) || "장면 단위로 보기")}</span>`, "src-chip is-slides")
      : `<span class="src-chip off" aria-disabled="true"><b>슬라이드 강의</b><span>준비 중</span></span>`,
    out(SITE_URL, `<b>원본 코스 사이트</b><span>cs329z.stanford.edu</span>`, "src-chip"),
  ].filter(Boolean).join("");

  // 같은 강의의 세션들
  const siblings = lecture ? lecture.sessions.map((s) => {
    const sn = notes.find((x) => x.id === s.id);
    const label = `<span class="mono">${s.id}</span><span class="tt">${inline(sn ? sn.title : s.title)}</span>`;
    const isCur = s.id === n.id;
    if (sn) return `<li class="${isCur ? "now" : ""}"${isCur ? ' aria-current="page"' : ""}>${link(sessionHref(sn.slug), `${label}<span class="done-mark" data-done-mark="${s.id}" aria-hidden="true"></span>`)}</li>`;
    return `<li class="soon-row"><span class="row">${label}<span class="tag-soon">준비 중</span></span></li>`;
  }).join("") : "";

  const navCard = (x, dir) => x
    ? link(sessionHref(x.slug), `<span class="nv-dir">${dir === "prev" ? "← 이전 세션" : "다음 세션 →"}</span><span class="nv-id">${x.id}</span><span class="nv-t">${inline(x.title)}</span>`, `nv nv-${dir}`)
    : `<span class="nv nv-${dir} nv-empty"><span class="nv-dir">${dir === "prev" ? "← 이전 세션" : "다음 세션 →"}</span><span class="nv-t">${dir === "prev" ? "첫 세션이에요" : "다음 세션은 준비 중이에요"}</span></span>`;

  const lede = nonBlank(n.pre) ? `<div class="lede md">${renderBlocks(n.pre)}</div>` : "";
  const sourceLines = srcSec ? srcSec.lines.filter((l) => !/digest\//.test(l)) : [];

  const bodyHtml = `${topbar(`<span class="mono">${esc(n.id)} · ${total}세션</span>`)}
<section class="hero hero-session">
  <div class="wrap">
    <p class="kicker"><span>${esc(week ? `${week.week}주차` : "")}</span><span>${esc(lecture ? `${lecture.id} ${lecture.name}` : n.meta.lecture || "")}</span>${lecture ? `<span>세션 ${posInLecture + 1}/${lecture.sessions.length}</span>` : ""}</p>
    <div class="hero-row">
      <span class="hero-num" aria-hidden="true">${esc(n.id)}</span>
      <div>
        <h1>${inline(n.title)}</h1>
        <p class="hero-meta">${[n.meta.minutes ? `${esc(n.meta.minutes)}분` : "", status ? `<span class="pill">${esc(status)}</span>` : "", n.meta.source_slides ? `원본 슬라이드 ${esc(String(n.meta.source_slides).split(/\s*\(/)[0])}` : ""].filter(Boolean).join('<i aria-hidden="true">·</i>')}</p>
      </div>
    </div>
  </div>
  <div class="waves" aria-hidden="true"></div>
</section>
<section class="stage" aria-label="설명 영상">
  <div class="wrap">
    ${videoRoom(n)}
    <div class="src-row">${srcLinks}</div>
  </div>
</section>
<nav class="jump" aria-label="이 세션의 차례"><div class="wrap">${jump.map((s) => `<a href="#${slugId(s.title)}">${esc(s.title)}</a>`).join("")}</div></nav>
<main class="note">
  <div class="wrap">
    ${lede}
    ${body.map((s) => sectionHtml(s, n)).join("\n")}
  </div>
</main>
<section class="finish" aria-label="마무리">
  <div class="wrap">
    <label class="done-box"><input type="checkbox" data-done="${esc(n.id)}"><span class="box" aria-hidden="true"></span><span><b>${esc(n.id)} 마쳤어요</b><small>이 브라우저에만 저장돼요</small></span></label>
    <div class="nv-row">${navCard(prev, "prev")}${navCard(next, "next")}</div>
    ${lecture ? `<div class="lecture-box"><h2><span class="mono">${esc(lecture.id)}</span> ${esc(lecture.name)}</h2><ol class="sess-list">${siblings}</ol>${link(homeHref, "전체 51세션 목차 보기 →", "to-home")}</div>` : ""}
  </div>
</section>
${foot(nonBlank(sourceLines) ? `<div class="sources"><h2>출처</h2><div class="md">${renderBlocks(sourceLines)}</div></div>` : "")}`;

  return page({
    title: `${n.id} · ${n.title}`,
    description: `Stanford CS329Z 한국어 스터디 ${n.id} — ${lecture ? `${lecture.id} ${lecture.name}` : ""}. 비공식 학습 노트.`,
    body: bodyHtml,
    sessionId: n.id,
  });
}

// ---------------------------------------------------------------- course home

function renderHome(cur, notes, overviewMd) {
  const { weeks, lectures, after } = cur;
  const byId = new Map(notes.map((n) => [n.id, n]));
  const all = lectures.flatMap((l) => l.sessions);
  const first = notes[0];
  const instructors = (config.instructors || []).join(" · ");

  const toc = weeks.map((w) => `<section class="week" aria-labelledby="w${esc(w.week)}">
  <h3 class="week-h" id="w${esc(w.week)}"><span class="mono">WEEK</span>${esc(w.week)}<small>${w.week}주차</small></h3>
  <div class="week-body">${w.lectures.map((l) => {
    const ready = l.sessions.filter((s) => byId.has(s.id)).length;
    return `<div class="lec${ready ? "" : " lec-soon"}">
    <div class="lec-h"><span class="lec-id">${esc(l.id)}</span><span class="lec-name">${esc(l.name)}</span>${l.guest ? `<span class="tag-guest">초청</span>` : ""}<span class="lec-count mono">${ready}/${l.sessions.length}</span></div>
    <ol class="sess-list">${l.sessions.map((s) => {
      const n = byId.get(s.id);
      const label = `<span class="mono">${s.id}</span><span class="tt">${inline(n ? n.title : s.title)}</span>`;
      if (n) {
        const tag = n.video ? `<span class="tag-v">영상</span>` : `<span class="tag-n">노트</span>`;
        const mins = n.meta.minutes ? `<span class="mins mono">${esc(n.meta.minutes)}분</span>` : "";
        const sl = hasSlides(s.id) ? link(slideHref(s.id), "슬라이드", "sl").replace("<a ", `<a aria-label="${s.id} 슬라이드로 보기" `) : "";
        return `<li${sl ? ' class="has-sl"' : ""}>${link(sessionHref(n.slug), `${label}${mins}${tag}<span class="done-mark" data-done-mark="${s.id}" aria-hidden="true"></span>`)}${sl}</li>`;
      }
      return `<li class="soon-row"><span class="row">${label}<span class="tag-soon">준비 중</span></span></li>`;
    }).join("")}</ol>
  </div>`;
  }).join("")}</div>
</section>`).join("\n");

  const sessionsData = notes.map((n) => ({ id: n.id, title: n.title, href: sessionHref(n.slug) }));
  const weeksN = weeks.length;

  const bodyHtml = `${topbar(`<a href="${esc(SITE_URL)}" target="_blank" rel="noopener noreferrer">원본 사이트 ↗</a>`)}
<section class="hero hero-home">
  <div class="wrap">
    <p class="kicker"><span>Stanford CS329Z</span><span>${esc(config.term || "")}</span><span>비공식 한국어 스터디</span></p>
    <h1 class="home-title">${esc(config.courseName || "Engineering AI Agents")}</h1>
    <p class="home-sub">에이전트를 만들고, 재고, 안전하게 내보내는 법을 우리말로 한 학기</p>
    <p class="home-inst">원본 강의 <b>${esc(instructors)}</b> · ${out(SITE_URL, "cs329z.stanford.edu ↗")}</p>
    <dl class="stats">
      <div><dt>주</dt><dd>${weeksN}</dd></div>
      <div><dt>강의</dt><dd>${lectures.length}</dd></div>
      <div><dt>세션</dt><dd>${all.length}</dd></div>
      <div><dt>준비됨</dt><dd>${notes.length}</dd></div>
    </dl>
    <div class="progress" aria-live="polite">
      <div class="progress-top"><span>내 진도</span><span><b data-progress-count>0</b> / ${all.length} 세션 마침</span></div>
      <div class="bar"><i data-progress-bar style="width:0%"></i></div>
      <p class="progress-next" data-progress-next></p>
    </div>
    <div class="cta">
      ${first ? link(sessionHref(first.slug), `${esc(first.id)}부터 시작하기 →`, "btn btn-main") : ""}
      ${first && hasSlides(first.id) ? link(slideHref(first.id), "▶ 슬라이드로 처음부터", "btn btn-ghost") : ""}
      <a class="btn btn-ghost" href="#toc">51세션 목차 ↓</a>
    </div>
  </div>
  <div class="waves" aria-hidden="true"></div>
</section>
<main class="note home-note">
  <div class="wrap">
    <section class="sec sec-intro" aria-labelledby="intro-h">
      <h2 id="intro-h"><span class="sec-icon" aria-hidden="true">◎</span>이 스터디는</h2>
      <div class="md">${renderBlocks(overviewMd.split("\n"))}</div>
    </section>
    <section class="sec sec-toc" id="toc" aria-labelledby="toc-h">
      <h2 id="toc-h"><span class="sec-icon" aria-hidden="true">▦</span>주차별 목차 <small class="mono">${notes.length} / ${all.length} 준비됨</small></h2>
      <p class="toc-legend"><span class="tag-n">노트</span> 노트가 있어요 <span class="tag-v">영상</span> 영상까지 있어요 <span class="sl">슬라이드</span> 슬라이드 강의 <span class="tag-soon">준비 중</span> 아직 만드는 중 <span class="done-mark is-done" aria-hidden="true"></span> 내가 마친 세션</p>
      <div class="toc">${toc}</div>
      ${after.length ? `<div class="toc-after md">${renderBlocks(after)}</div>` : ""}
    </section>
  </div>
</main>
${foot()}`;

  return page({
    title: "CS329Z 코스 홈",
    description: "Stanford CS329Z Engineering AI Agents 비공식 한국어 스터디 — 17개 강의를 51개 세션으로.",
    body: bodyHtml,
    data: { sessions: sessionsData, total: all.length },
  });
}

// ---------------------------------------------------------------- slides placeholder

/** /slides/cs329z/ 와 세션별 /slides/cs329z/zNN/ 에 "준비 중" 자리. 진짜 묶음이 있으면 건드리지 않아요. */
function writeSlidePlaceholders(notes) {
  const shell = (title, inner) => `<!DOCTYPE html>
${PLACEHOLDER_MARK}
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0B2E4E;color:#E9F6FA;font:16px/1.6 "IBM Plex Sans KR",system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}
h1{font-size:1.5rem;margin:.2em 0}a{color:#7BE0C3}.k{font:600 12px/1 ui-monospace,monospace;letter-spacing:.12em;color:#7BE0C3}p{max-width:34rem;margin:.6em auto}small{opacity:.7}</style></head>
<body><main><p class="k">CS329Z 슬라이드 강의</p>${inner}
<p><small>비공식 한국어 학습 자료 · 원본: <a href="${esc(SITE_URL)}" target="_blank" rel="noopener noreferrer">Stanford CS329Z</a></small></p></main></body></html>
`;
  const write = (rel, html) => {
    const f = join(slidesDir, rel, "index.html");
    if (existsSync(f) && !readFileSync(f, "utf8").includes(PLACEHOLDER_MARK)) return false;
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, html);
    return true;
  };
  const firstSl = notes.find((x) => hasSlides(x.id));
  if (firstSl) {
    // 슬라이드가 있으면 /slides/cs329z/ 는 첫 슬라이드 강의로 보내요 (FDE의 /slides/claude-fde/ → S01 과 같음)
    const to = slideHref(firstSl.id);
    write("", shell("CS329Z 슬라이드 강의", `<h1>${esc(firstSl.id)} 슬라이드 강의로 이동해요</h1><p><a href="${to}">바로 가기 →</a></p>`)
      .replace("<title>", `<meta http-equiv="refresh" content="0; url=${to}"><script>location.replace(${JSON.stringify(to)}+location.search+location.hash)</script><title>`));
  } else write("", shell("CS329Z 슬라이드 강의 준비 중", `<h1>슬라이드 강의 준비 중</h1><p>장면 단위로 넘겨 보는 슬라이드 강의를 만들고 있어요. 그동안 <a href="${homeHref}">코스 홈</a>에서 노트로 공부할 수 있어요.</p>`));
  // 공개 목록에서 빠진 세션의 "준비 중" 자리는 지워요 (진짜 묶음은 건드리지 않아요)
  const keep = new Set(notes.map((x) => x.id.toLowerCase()));
  if (existsSync(slidesDir)) {
    for (const e of readdirSync(slidesDir, { withFileTypes: true })) {
      if (!e.isDirectory() || !/^z\d{2}$/.test(e.name) || keep.has(e.name)) continue;
      const f = join(slidesDir, e.name, "index.html");
      if (existsSync(f) && readFileSync(f, "utf8").includes(PLACEHOLDER_MARK) && readdirSync(join(slidesDir, e.name)).length === 1) {
        rmSync(join(slidesDir, e.name), { recursive: true });
      }
    }
  }
  let n = 0;
  for (const x of notes) {
    if (write(x.id.toLowerCase(), shell(`${x.id} 슬라이드 강의 준비 중`, `<h1>${esc(x.id)} 슬라이드 강의 준비 중</h1><p>${esc(x.title)}</p><p><a href="${sessionHref(x.slug)}">${esc(x.id)} 노트로 가기 →</a></p>`))) n++;
  }
  return n;
}

// ---------------------------------------------------------------- main

function main() {
  let localVideos = [];
  if (!renderOnly) localVideos = importFromSource();

  const cur = parseCurriculum(readFileSync(join(snapshotDir, "README.md"), "utf8"));
  const notes = loadNotes(localVideos);
  const total = cur.lectures.reduce((a, l) => a + l.sessions.length, 0);
  const where = new Map();
  cur.weeks.forEach((w) => w.lectures.forEach((l) => l.sessions.forEach((s, si) =>
    where.set(s.id, { week: w, lecture: l, posInLecture: si }))));

  for (const n of notes) {
    if (!where.has(n.id)) console.warn(`! ${n.file}: README 커리큘럼 표에 ${n.id}가 없어요.`);
    if (n.localVideo && !n.video) console.log(`· ${n.id}: 원본 out/ 에 영상 파일이 있어요. 유튜브에 올린 뒤 노트 frontmatter에 video: <주소> 를 넣으면 붙어요.`);
  }

  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(outDir)) if (f.endsWith(".html")) rmSync(join(outDir, f));
  copyFileSync(join(courseDir, "assets", "cs329z.css"), join(outDir, "cs329z.css"));
  copyFileSync(join(courseDir, "assets", "cs329z.js"), join(outDir, "cs329z.js"));

  writeFileSync(join(outDir, `${HOME_ID}.html`), renderHome(cur, notes, readFileSync(overviewFile, "utf8")));
  notes.forEach((n, i) => {
    const w = where.get(n.id) || {};
    writeFileSync(join(outDir, `${n.slug}.html`), renderSession(n, i, notes, { ...w, total }));
  });
  const ph = writeSlidePlaceholders(notes);

  console.log(`✓ render: 코스 홈 + ${notes.length}개 세션 (커리큘럼 ${cur.lectures.length}강 · ${total}세션) → public/lessons/${TOPIC}/`);
  console.log(`  영상: ${notes.filter((n) => n.video).length}개 연결 · 슬라이드 강의: ${notes.filter((n) => hasSlides(n.id)).length}개 (준비 중 자리 ${ph}개)`);
}

main();
