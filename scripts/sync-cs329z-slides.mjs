#!/usr/bin/env node
/**
 * CS329Z 슬라이드 강의 묶음 가져오기 (Claude FDE의 fde:slides 와 같은 방식).
 *
 *   npm run cs329z:slides                  # 봇 폴더 cs329z/slides/zNN/ → public/slides/cs329z/zNN/
 *   npm run cs329z:slides -- --src <dir>   # 다른 묶음 폴더(z01/, z02/ … 가 있는 폴더)
 *   npm run cs329z:slides -- --check       # 복사 없이 public/ 쪽 사본에 덧붙임만 다시 넣기
 *
 * 흐름
 *   <src>/zNN/ (index.html + assets/ + audio/, 세션마다 따로 완결) ──copy──▶ public/slides/cs329z/zNN/
 *   README 커리큘럼 표 + 사이트 노트   ──gen──▶ public/slides/cs329z/_mystudy/curriculum.js
 *                                               (17강 = 오른쪽 목록 묶음, 51세션, 묶음이 없는 편은 "준비 중")
 *   cs329z-course/slides-overlay/      ──copy─▶ public/slides/cs329z/_mystudy/ (강의 이동·위치 표시, 진도 잇기)
 *   사본만 고쳐요(원본 폴더는 읽기만):
 *     - index.html: 끝 슬래시 보정, curriculum.js 를 공용 파일로, 오른쪽 "전체 커리큘럼" 칸 보이기, 덧붙임 <link>/<script>
 *     - assets/study_panels.js: 진도 키를 FDE와 겹치지 않게(cs329z_completed_v1), 출처 탭 안내 문구를 CS329Z로
 *     - assets/study_data.js: 노트 경로, 오늘의 목표·핵심 정리 제목·출처를 사이트 세션 노트에서 채움
 *     - assets/curriculum.js(묶음에 잘못 들어 있는 FDE 커리큘럼)는 지워요
 *
 * 다 가져온 뒤에는 `npm run cs329z:render` 로 코스 홈·세션 페이지의 "슬라이드로 보기" 버튼을 다시 만들어요.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, cpSync, rmSync, copyFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { splitRow, parseFrontmatter, splitSections, collectList, LIST_RE, isBlank } from "./lib/study-md.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOPIC = "cs329z";
const courseDir = join(root, "cs329z-course");
const outDir = join(root, "public", "slides", TOPIC);
const sharedDir = join(outDir, "_mystudy");
const overlayDir = join(courseDir, "slides-overlay");
const config = JSON.parse(readFileSync(join(courseDir, "cs329z.config.json"), "utf8"));
const SITE_URL = config.siteUrl || "https://cs329z.stanford.edu/";

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const srcArgIdx = args.indexOf("--src");
const PAGE_DIR = /^z\d{2}$/;
const PLACEHOLDER_MARK = "<!-- mystudy:cs329z-slides-placeholder -->";
const MARK = "<!-- mystudy:cs329z -->";
const SLASH_FIX = `${MARK}<script>(function(l){if(!/\\/$|\\.html$/.test(l.pathname))l.replace(l.pathname+"/"+l.search+l.hash)})(location)</script>`;

const hash = (f) => createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 8);

// ---------------------------------------------------------------- copy

function resolveSrc() {
  const raw = srcArgIdx >= 0 ? args[srcArgIdx + 1] : process.env.CS329Z_SLIDES_SRC || join(config.source, "slides");
  if (!raw || !existsSync(raw)) throw new Error(`슬라이드 묶음 폴더가 없어요: ${raw}`);
  return raw;
}

function copyBundles() {
  const src = resolveSrc();
  const dirs = readdirSync(src, { withFileTypes: true }).filter((e) => e.isDirectory() && PAGE_DIR.test(e.name)).map((e) => e.name).sort();
  if (!dirs.length) throw new Error(`${src} 에 zNN/ 묶음이 없어요.`);
  // 다 만들어진 묶음인지 먼저 확인 (만드는 중이면 아무것도 복사하지 않아요)
  const problems = [];
  for (const d of dirs) {
    for (const need of ["index.html", "assets/cues.js", "assets/slide_player.js", "assets/study_panels.js", "assets/study_data.js", "audio"]) {
      if (!existsSync(join(src, d, need))) problems.push(`${d}/${need}`);
    }
  }
  if (problems.length) throw new Error(`묶음이 아직 다 만들어지지 않았어요(없음: ${problems.join(", ")}). 생성이 끝난 뒤 다시 실행하세요.`);
  mkdirSync(outDir, { recursive: true });
  let bytes = 0;
  for (const d of dirs) {
    const to = join(outDir, d);
    rmSync(to, { recursive: true, force: true });
    cpSync(join(src, d), to, { recursive: true });
    const walk = (p) => readdirSync(p, { withFileTypes: true }).forEach((e) => {
      const f = join(p, e.name);
      if (e.isDirectory()) walk(f); else bytes += statSync(f).size;
    });
    walk(to);
  }
  console.log(`✓ copy: ${dirs.join(", ")} → public/slides/cs329z/ (${(bytes / 1048576).toFixed(1)}MB)`);
}

// ---------------------------------------------------------------- curriculum

function loadSite() {
  const readme = readFileSync(join(courseDir, "source", "README.md"), "utf8");
  const lectures = [];
  let week = "";
  let lec = null;
  for (const line of readme.split("\n")) {
    if (!line.startsWith("|")) continue;
    const c = splitRow(line);
    const sid = (c[2] || "").match(/^Z(\d{2})$/);
    if (!sid) continue;
    if (c[0]) week = c[0];
    if (c[1]) {
      const m = c[1].match(/^(L\d{2})\s+(.*)$/);
      lec = { id: m ? m[1] : c[1], title: m ? m[2] : c[1], week, sessions: [] };
      lectures.push(lec);
    }
    lec.sessions.push({ id: `Z${sid[1]}`, title: c[3] || "" });
  }
  const sessDir = join(courseDir, "source", "sessions");
  const notes = new Map();
  for (const f of existsSync(sessDir) ? readdirSync(sessDir).filter((x) => /^Z\d{2}-.*\.md$/.test(x)) : []) {
    const raw = readFileSync(join(sessDir, f), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const { sections } = splitSections(body);
    const id = meta.id || f.slice(0, 3);
    notes.set(id, { id, meta, sections, slug: f.replace(/\.md$/, "").toLowerCase(), title: meta.title || id });
  }
  return { lectures, notes };
}

const notePathOf = (n) => (n ? `/t/${TOPIC}/${n.slug}` : "");

function durOf(dir) {
  try {
    const t = readFileSync(join(outDir, dir, "assets", "cues.js"), "utf8");
    const m = t.match(/"dur":\s*([\d.]+)/);
    if (!m) return {};
    const sec = Number(m[1]);
    return { durSec: sec, durText: `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}` };
  } catch { return {}; }
}

function writeCurriculum(site) {
  const courses = site.lectures.map((l, i) => ({
    id: l.id,
    num: i + 1,
    title: l.title,
    meta: l.week ? `${l.week}주차` : "",
    sessions: l.sessions.map((s) => {
      const n = site.notes.get(s.id);
      const dir = s.id.toLowerCase();
      const available = existsSync(join(outDir, dir, "index.html")) &&
        !readFileSync(join(outDir, dir, "index.html"), "utf8").includes(PLACEHOLDER_MARK);
      return { id: s.id, slug: dir, title: n ? n.title : s.title, notePath: notePathOf(n), ...(available ? durOf(dir) : {}), available };
    }),
  }));
  const data = { courseHomePath: `/t/${TOPIC}/0000-course-home`, courses };
  mkdirSync(sharedDir, { recursive: true });
  writeFileSync(join(sharedDir, "curriculum.js"),
    `/* 자동 생성: scripts/sync-cs329z-slides.mjs (cs329z-course/source/README.md + 세션 노트). 직접 고치지 마세요. */\nwindow.CURRICULUM=${JSON.stringify(data)};\n`);
  return courses.flatMap((c) => c.sessions).filter((s) => s.available).length;
}

// ---------------------------------------------------------------- study_data (아래 패널)

function listItems(lines) {
  const i = lines.findIndex((l) => LIST_RE.test(l));
  if (i < 0) return [];
  return collectList(lines, i).items.map((b) => b.filter((l) => !isBlank(l)).join(" ").trim());
}

const ytIdOf = (url) => (String(url || "").match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/) || [])[1] || "";
const noteVideo = (note) => (note ? note.meta.our_video || note.meta.video || note.meta.youtube || "" : "");

/** 노트의 "## 확인 문제" → study_panels.js 퀴즈 형식
 *  **N. (객관식)** 질문 / (a) … (b) … / <details><summary>정답과 해설</summary> (c). 해설 </details> */
function parseQuiz(note) {
  const sec = note && note.sections.find((s) => s.title === "확인 문제");
  if (!sec) return [];
  const items = [];
  let cur = null;
  let inAns = false;
  for (const raw of sec.lines) {
    const l = raw.trim();
    const q = l.match(/^\*\*(\d+)\.\s*(?:\(([^)]*)\))?\*\*\s*(.*)$/);
    if (q && !inAns) { cur = { num: Number(q[1]), kind: q[2] || "", lines: q[3] ? [q[3]] : [], ans: [] }; items.push(cur); continue; }
    if (!cur) continue;
    if (/^<details/i.test(l)) { inAns = true; const rest = l.replace(/^<details[^>]*>\s*(<summary>[\s\S]*?<\/summary>)?/i, "").trim(); if (rest) cur.ans.push(rest); continue; }
    if (/<\/details>/i.test(l)) { const rest = l.replace(/<\/details>.*/i, "").trim(); if (rest) cur.ans.push(rest); inAns = false; continue; }
    if (!l) continue;
    (inAns ? cur.ans : cur.lines).push(l);
  }
  return items.map((it) => {
    const optLines = it.lines.filter((l) => /^\([a-h]\)\s/.test(l));
    const promptLines = it.lines.filter((l) => !/^\([a-h]\)\s/.test(l));
    const options = [];
    for (const l of optLines) {
      const parts = l.split(/\(([a-h])\)\s*/).slice(1);
      for (let k = 0; k < parts.length; k += 2) options.push({ key: parts[k], text: parts[k + 1].trim() });
    }
    const ans = it.ans.join(" ").trim();
    const am = ans.match(/^\(([a-h])\)\.?\s*(.*)$/);
    const sequential = options.length >= 2 && options.every((o, k) => o.key === "abcdefgh"[k]);
    const isMc = /객관식/.test(it.kind) && sequential && am && options.some((o) => o.key === am[1]);
    const label = it.kind && !/^객관식$/.test(it.kind) ? `(${it.kind}) ` : "";
    if (isMc) return { num: it.num, type: "mc", prompt: promptLines.join(" "), options, answerKey: am[1], explanation: am[2] };
    return { num: it.num, type: "essay", prompt: label + [...promptLines, ...optLines].join(" "), sampleAnswer: ans.replace(/^예시 답\s*:\s*/, "") };
  });
}

/** 새 묶음은 카드 본문을 points, 막대 그래프를 장면의 bars에 둔다. 렌더러는 body·chartData만 읽어서 그 장면이 비었다. */
function patchFilm(dir) {
  const f = join(outDir, dir, "assets", "film.js");
  if (!existsSync(f)) return;
  let text = readFileSync(f, "utf8");
  const swaps = [
    ["${esc(cd.k || `0${i + 1}`)}", "${esc(cd.k || cd.badge || `0${i + 1}`)}"],
    ["${esc(cd.body || '')}", "${esc(cd.body || (Array.isArray(cd.points) ? cd.points.join('\\n') : ''))}"],
    ["const bars = cd.bars || [];", "const bars = cd.bars || spec.bars || [];"],
    ["const maxVal = cd.maxVal || 100;", "const maxVal = cd.maxVal || spec.maxVal || 100;"],
    ["const col = b.col || (b.alert ? '#F26430' : '#0D9488');", "const col = b.col || b.color || (b.alert ? '#F26430' : '#0D9488');"],
    ["b.display || (b.val + (cd.unit || '%'))", "b.display || (b.val + (b.unit || cd.unit || '%'))"],
  ];
  let n = 0;
  for (const [from, to] of swaps) {
    if (text.includes(to) || !text.includes(from)) continue;
    text = text.replaceAll(from, to);
    n++;
  }
  if (n) writeFileSync(f, text);
}

function patchStudyData(dir, note) {
  const f = join(outDir, dir, "assets", "study_data.js");
  const text = readFileSync(f, "utf8");
  const m = text.match(/^\s*window\.STUDY_DATA\s*=\s*([\s\S]*?);?\s*$/);
  if (!m) { console.warn(`! ${dir}/assets/study_data.js 형식을 읽지 못해 그대로 둬요.`); return; }
  let data;
  try { data = JSON.parse(m[1].replace(/;\s*$/, "")); } catch { console.warn(`! ${dir}/assets/study_data.js JSON을 읽지 못해 그대로 둬요.`); return; }
  data.course = "Stanford CS329Z 한국어 스터디";
  if (note) {
    const sec = (t) => note.sections.find((s) => s.title === t);
    data.notePath = notePathOf(note);
    const goals = sec("오늘의 목표") ? listItems(sec("오늘의 목표").lines) : [];
    if (goals.length) data.goals = goals;
    const core = sec("핵심 정리");
    if (core) {
      const heads = core.lines.map((l) => l.match(/^###\s+(.*)$/)).filter(Boolean)
        .map((h) => h[1].replace(/\s*\(슬라이드[^)]*\)\s*$/, "").trim());
      const card = { heading: `핵심 정리 · ${note.id} (노트 ${heads.length}개 항목)`, blocks: [{ type: "ul", items: heads }], mystudy: true };
      data.summaryCards = [card, ...(data.summaryCards || []).filter((c) => !c.mystudy)];
    }
    const srcs = sec("출처") ? listItems(sec("출처").lines).filter((s) => !/digest\//.test(s)) : [];
    if (srcs.length) data.sources = srcs;
    data.quiz = parseQuiz(note);
    const vurl = noteVideo(note);
    const vid = ytIdOf(vurl);
    if (vid) {
      data.youtubeUrl = vurl;
      data.youtubeId = vid;
      const sources = Array.isArray(data.sources) ? data.sources : [];
      if (!sources.some((t) => String(t).includes(vid))) sources.unshift(`우리 영상: ${note.id} ${data.title || ""} ${vurl}`.replace(/\s+/g, " "));
      data.sources = sources;
    }
  }
  writeFileSync(f, `window.STUDY_DATA=${JSON.stringify(data)};\n`);
  return { video: !!data.youtubeId, quiz: (data.quiz || []).length };
}

// ---------------------------------------------------------------- page patches

const NOTICE_RE = /(<div class="src-notice">\s*<strong>비공식 학습 자료 안내<\/strong><br>)[\s\S]*?(<\/div>)/;
const NOTICE = `비공식 한국어 학습 자료예요. Stanford CS329Z "Engineering AI Agents"의 공개 슬라이드와 강의 영상을 우리말로 정리했고, 스탠퍼드나 강사진이 만들거나 검토한 자료가 아니에요. 사실의 기준은 원본이에요. 원본: <a href="${SITE_URL}" target="_blank" rel="noopener noreferrer">Stanford CS329Z</a>`;

function patchPanels(dir) {
  const f = join(outDir, dir, "assets", "study_panels.js");
  let t = readFileSync(f, "utf8");
  t = t.replace(/'claude_fde_completed_v1'/g, "'cs329z_completed_v1'");
  if (NOTICE_RE.test(t)) t = t.replace(NOTICE_RE, `$1\n            ${NOTICE}\n          $2`);
  else console.warn(`! ${dir}/assets/study_panels.js: 출처 탭 안내 문구 자리를 못 찾았어요.`);
  writeFileSync(f, t);
}

function patchIndex(dir, v, tabs = { video: false, quiz: false }) {
  const f = join(outDir, dir, "index.html");
  // 이전에 넣은 덧붙임 줄(MARK로 시작)을 지우고 다시 넣어요. --check 를 여러 번 돌려도 결과가 같아요.
  let h = readFileSync(f, "utf8").split("\n").filter((l) => !l.trimStart().startsWith(MARK)).join("\n");
  const must = (re, what) => { if (!re.test(h)) throw new Error(`${dir}/index.html: ${what} 자리를 못 찾았어요.`); };
  const curTag = `${MARK}<script src="../_mystudy/curriculum.js?v=${v.curriculum}"></script>`;

  must(/<head>/i, "<head>");
  h = h.replace(/<head>/i, `<head>\n${SLASH_FIX}`);
  // 묶음의 FDE 커리큘럼 대신 공용 CS329Z 커리큘럼 (study_data.js 바로 앞)
  h = h.replace(/[ \t]*<script src="\.\/assets\/curriculum\.js"><\/script>\n?/, "");
  must(/<script src="\.\/assets\/study_data\.js"><\/script>/, "study_data.js");
  h = h.replace(/(<script src="\.\/assets\/study_data\.js"><\/script>)/, `${curTag}\n$1`);
  // 오른쪽 "전체 커리큘럼" 칸 보이기 (처음 한 번만 바뀌어요)
  h = h.replace(/<div style="display:none;">(<div id="toc-courses-list" class="toc-courses"><\/div>)<\/div>/,
    `<div><div class="toc-sec-label"><span>전체 커리큘럼 · 17개 강의</span><span>51세션</span></div>$1</div>`);
  must(/toc-courses-list/, "toc-courses-list");
  // 아래 패널 탭: 영상(있으면 맨 앞·기본) · 노트 · 확인 문제(있으면) · 출처
  must(/<div class="study-tabs"[^>]*>[\s\S]*?<\/div>/, "study-tabs");
  const tab = (id, label, on) => `\n    <button class="study-tab" type="button" role="tab" data-tab="${id}" aria-selected="${on}">${label}</button>`;
  h = h.replace(/(<div class="study-tabs"[^>]*>)[\s\S]*?(\n?\s*<\/div>)/, (_m, open, close) =>
    open + (tabs.video ? tab("video", "영상", true) : "") + tab("notes", "노트", !tabs.video) +
    (tabs.quiz ? tab("quiz", "확인 문제", false) : "") + tab("sources", "출처", false) + close);
  // 덧붙임
  must(/<link[^>]+study_panels\.css[^>]*>/i, "study_panels.css");
  h = h.replace(/(<link[^>]+study_panels\.css[^>]*>)/i, `$1\n${MARK}<link rel="stylesheet" href="../_mystudy/lecture_nav.css?v=${v.css}">`);
  must(/<script src="\.\/assets\/study_panels\.js"><\/script>/, "study_panels.js");
  h = h.replace(/(<script src="\.\/assets\/study_panels\.js"><\/script>)/,
    `${MARK}<script src="../_mystudy/progress_sync.js?v=${v.sync}"></script>\n$1\n${MARK}<script src="../_mystudy/lecture_nav.js?v=${v.js}"></script>`);
  writeFileSync(f, h);
}

// ---------------------------------------------------------------- main

function main() {
  if (!checkOnly) copyBundles();
  if (!existsSync(outDir)) throw new Error("public/slides/cs329z/ 가 없어요. 먼저 npm run cs329z:slides 를 실행하세요.");
  const site = loadSite();
  const dirs = readdirSync(outDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && PAGE_DIR.test(e.name) && existsSync(join(outDir, e.name, "index.html")) &&
      !readFileSync(join(outDir, e.name, "index.html"), "utf8").includes(PLACEHOLDER_MARK))
    .map((e) => e.name).sort();

  mkdirSync(sharedDir, { recursive: true });
  for (const f of ["lecture_nav.js", "lecture_nav.css", "progress_sync.js"]) copyFileSync(join(overlayDir, f), join(sharedDir, f));
  const ready = writeCurriculum(site);
  const v = {
    curriculum: hash(join(sharedDir, "curriculum.js")),
    css: hash(join(sharedDir, "lecture_nav.css")),
    js: hash(join(sharedDir, "lecture_nav.js")),
    sync: hash(join(sharedDir, "progress_sync.js")),
  };

  for (const d of dirs) {
    const note = site.notes.get(d.toUpperCase());
    if (!note) console.warn(`! ${d}: 사이트에 ${d.toUpperCase()} 세션 노트가 없어요. 아래 패널의 노트 링크 없이 둬요.`);
    rmSync(join(outDir, d, "assets", "curriculum.js"), { force: true });
    patchFilm(d);
    patchPanels(d);
    const info = patchStudyData(d, note) || {};
    patchIndex(d, v, { video: !!info.video, quiz: info.quiz > 0 });
    console.log(`  ${d}: 영상 ${info.video ? "있음" : "없음"} · 확인 문제 ${info.quiz || 0}문항`);
  }
  console.log(`✓ slides: ${dirs.length}개 세션(${dirs.join(", ")}) · 커리큘럼 51편 중 슬라이드 ${ready}편 · 덧붙임 → public/slides/cs329z/_mystudy/`);
  console.log("  다음: npm run cs329z:render (세션 페이지·코스 홈의 '슬라이드로 보기' 버튼) → npm run build");
}

main();
