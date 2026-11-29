#!/usr/bin/env node
/**
 * Claude FDE 슬라이드 강의 묶음 가져오기.
 *
 *   npm run fde:slides                  # 봇 폴더 slides/site → public/slides/claude-fde/
 *   npm run fde:slides -- --src <dir>   # 다른 묶음 폴더(_shared/, s01/ … 가 있는 폴더)
 *   npm run fde:slides -- --check       # 복사 없이 public/ 쪽 링크만 검사
 *
 * 흐름
 *   <study>/slides/site/  ──copy──▶  public/slides/claude-fde/   (커밋되는 사본)
 *                         ──fix───▶  사이트 링크(/t/claude-fde/…)를 실제 노트 경로로 맞춤
 *                                    + 세션 페이지에 "끝 슬래시 보정" 한 줄 삽입
 *   claude-fde-course/slides-overlay/ ──copy──▶ _shared/mystudy_*  (mystudy 쪽 덧붙임: 강의 이동·위치 표시)
 *                                    + 세션 페이지마다 <link>/<script> 한 줄씩 삽입 (--check 에서도 다시 맞춰요)
 *   추가 자료 xNN/ (42편 밖, 선택)    ──▶ 그대로 복사 + _shared/mystudy_extras.js (fde.config.json slideExtras + xNN 폴더)
 *                                    + assets/study_data.js 의 노트 경로·영상을 사이트 자료 노트(frontmatter our_video, 없으면 url)로 맞춤
 *                                    + 아래 패널에 "영상" 탭(맨 앞)을 넣어요
 *
 * 원본 폴더는 읽기만 해요. 묶음이 다 만들어지지 않았으면(세션 폴더·_shared 누락) 복사하지 않고 멈춰요.
 * 다 가져온 뒤에는 `npm run fde:render` 로 세션 페이지의 "슬라이드로 보기" 버튼을 다시 만들어요.
 */
import {
  readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, copyFileSync, rmSync, statSync,
} from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOPIC = "claude-fde";
const lessonsDir = join(root, "public", "lessons", TOPIC);
const outDir = join(root, "public", "slides", TOPIC);
const config = JSON.parse(readFileSync(join(root, "claude-fde-course", "fde.config.json"), "utf8"));

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const srcArgIdx = args.indexOf("--src");

// 슬라이드 HTML이 끝 슬래시 없이 열리면(/slides/claude-fde/s01) 상대 경로(./assets, ../_shared)가 깨져요.
// 정적 호스팅마다 디렉터리 처리 방식이 달라서, 페이지 안에서 한 번 보정해요.
const SLASH_MARK = "<!-- mystudy:trailing-slash -->";
const SLASH_FIX = `${SLASH_MARK}<script>(function(l){if(!/\\/$|\\.html$/.test(l.pathname))l.replace(l.pathname+"/"+l.search+l.hash)})(location)</script>`;

// 묶음 바깥(mystudy 저장소)에서 관리하는 덧붙임. 묶음을 다시 가져와도 이 단계가 다시 넣어요.
const OVERLAY_DIR = join(root, "claude-fde-course", "slides-overlay");
const OVERLAY_FILES = [
  { src: "lecture_nav.css", dest: "mystudy_lecture_nav.css", tag: (href) => `<link rel="stylesheet" href="${href}">`, after: /<link[^>]+study_panels\.css[^>]*>/i, fallback: /<\/head>/i },
  { src: "lecture_nav.js", dest: "mystudy_lecture_nav.js", tag: (href) => `<script src="${href}"></script>`, after: /<script[^>]+study_panels\.js[^>]*><\/script>/i, fallback: /<\/body>/i },
];
const OVERLAY_MARK = "<!-- mystudy:lecture-nav -->";
const PAGE_DIR = /^[sx]\d{2}$/; // 본 강의 sNN + 추가 자료 xNN
const EXTRA_DIR = /^x\d{2}$/;

/** 추가 자료 목록: fde.config.json 의 slideExtras(직접 적는 목록) + 묶음에 실제로 있는 xNN 폴더.
 *  폴더가 없는 항목은 목록에 "준비 중"으로만 보여요. */
function extrasList() {
  const byId = new Map();
  for (const x of Array.isArray(config.slideExtras) ? config.slideExtras : []) {
    const id = String(x.id || "").toUpperCase();
    if (!/^X\d{2}$/.test(id)) throw new Error(`fde.config.json slideExtras: id는 X01 같은 형식이어야 해요 (${x.id})`);
    byId.set(id, { id, slug: x.slug || id.toLowerCase(), title: x.title || id, durText: x.durText || "" });
  }
  if (existsSync(outDir)) {
    for (const e of readdirSync(outDir, { withFileTypes: true })) {
      if (!e.isDirectory() || !EXTRA_DIR.test(e.name)) continue;
      const id = e.name.toUpperCase();
      const page = join(outDir, e.name, "index.html");
      const m = existsSync(page) && readFileSync(page, "utf8").match(/<title>\s*(?:[SX]\d{2}\s*[·:\-]\s*)?([\s\S]*?)\s*(?:\(슬라이드 강의\))?\s*<\/title>/i);
      const have = byId.get(id);
      byId.set(id, { id, slug: e.name, title: (have && have.title !== id && have.title) || (m && m[1].trim()) || id, durText: (have && have.durText) || "" });
    }
  }
  return [...byId.values()]
    .map((x) => ({ ...x, available: existsSync(join(outDir, x.slug, "index.html")) }))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

function applyOverlay() {
  if (!existsSync(OVERLAY_DIR)) return { files: 0, pages: 0, extras: [] };
  const shared = join(outDir, "_shared");
  const extras = extrasList();
  const files = [
    { ...OVERLAY_FILES[1], dest: "mystudy_extras.js", body: Buffer.from(`/* mystudy: 추가 자료 목록 (npm run fde:slides 가 만듦, 직접 고치지 않기) */\nwindow.MYSTUDY_EXTRAS = ${JSON.stringify(extras)};\n`) },
    ...OVERLAY_FILES.map((f) => ({ ...f, body: readFileSync(join(OVERLAY_DIR, f.src)) })),
  ];
  // 같은 자리(after)에 넣는 줄은 묶어서 순서대로: extras.js 가 lecture_nav.js 보다 먼저 와야 해요
  const groups = new Map();
  for (const f of files) {
    writeFileSync(join(shared, f.dest), f.body);
    const v = createHash("sha1").update(f.body).digest("hex").slice(0, 8);
    const key = String(f.after);
    if (!groups.has(key)) groups.set(key, { after: f.after, fallback: f.fallback, lines: [] });
    groups.get(key).lines.push(`${OVERLAY_MARK}${f.tag(`../_shared/${f.dest}?v=${v}`)}`);
  }
  const stale = new RegExp(`${OVERLAY_MARK}<(?:link|script)[^>]*mystudy_[a-z_]+\\.(?:css|js)[^>]*>(?:</script>)?\\n?`, "g");
  let pages = 0;
  for (const e of readdirSync(outDir, { withFileTypes: true })) {
    if (!e.isDirectory() || !PAGE_DIR.test(e.name)) continue;
    const file = join(outDir, e.name, "index.html");
    if (!existsSync(file)) continue;
    const before = readFileSync(file, "utf8");
    let html = before.replace(stale, "");
    for (const g of groups.values()) {
      const block = g.lines.join("\n");
      if (g.after.test(html)) html = html.replace(g.after, (m) => `${m}\n${block}`);
      else html = html.replace(g.fallback, (m) => `${block}\n${m}`);
    }
    if (html !== before) writeFileSync(file, html);
    pages++;
  }
  return { files: files.length, pages, extras };
}

const EXTRA_NOTE_DIR = join(root, "claude-fde-course", "source", "extra");
const YT_ID = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/;

/** 자료 노트 frontmatter 에서 한 줄 값 (our_video, url …) */
function frontValue(md, key) {
  const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const m = fm && fm[1].match(new RegExp(`^${key}:\\s*["']?([^"'\\r\\n]+?)["']?\\s*$`, "m"));
  return m ? m[1].trim() : "";
}

/** 추가 자료 xNN 슬라이드: 아래 패널(학습 자료 + 영상)이 사이트 노트와 우리 영상을 가리키게 맞춰요.
 *  묶음의 study_data.js 는 notePath 가 비어 있고, 영상은 원본 강연(또는 없음)이라서요. 여러 번 돌려도 같아요. */
function patchExtras(lessons) {
  const out = [];
  if (!existsSync(outDir)) return out;
  for (const e of readdirSync(outDir, { withFileTypes: true })) {
    if (!e.isDirectory() || !EXTRA_DIR.test(e.name)) continue;
    const slug = lessons.bySession.get(e.name);
    const dataFile = join(outDir, e.name, "assets", "study_data.js");
    const pageFile = join(outDir, e.name, "index.html");
    if (!slug || !existsSync(dataFile) || !existsSync(pageFile)) { out.push(`${e.name.toUpperCase()}(노트 없음, 그대로)`); continue; }
    const mdFile = join(EXTRA_NOTE_DIR, `${slug}.md`);
    const md = existsSync(mdFile) ? readFileSync(mdFile, "utf8") : "";
    const ourVideo = frontValue(md, "our_video");
    const videoUrl = ourVideo || frontValue(md, "url");
    const ytId = (videoUrl.match(YT_ID) || [])[1] || "";

    const raw = readFileSync(dataFile, "utf8");
    const jm = raw.match(/window\.STUDY_DATA\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
    if (!jm) throw new Error(`${relative(root, dataFile)}: window.STUDY_DATA={…} 형식이 아니에요`);
    const data = JSON.parse(jm[1]);
    data.noteSlug = slug;
    data.notePath = `/t/${TOPIC}/${slug}`;
    if (ytId) {
      data.youtubeUrl = videoUrl;
      data.youtubeId = ytId;
      const sources = Array.isArray(data.sources) ? data.sources : [];
      if (!sources.some((t) => String(t).includes(ytId))) {
        sources.unshift(`${ourVideo ? "우리 영상" : "영상"}: ${data.title || ""} ${videoUrl}`.replace(/\s+/g, " "));
      }
      data.sources = sources;
    }
    const next = `window.STUDY_DATA=${JSON.stringify(data)};\n`;
    if (next !== raw) writeFileSync(dataFile, next);

    // 아래 패널: "영상" 탭을 맨 앞에(기본 탭), 원본 강연 이름표는 "영상"으로
    const before = readFileSync(pageFile, "utf8");
    let html = before;
    if (ytId) {
      html = html.replace(/(<div class="study-tabs"[^>]*>)([\s\S]*?)(\n?\s*<\/div>)/, (_m, open, tabs, close) => {
        const rest = tabs.replace(/\s*<button[^>]*data-tab="video"[^>]*>[\s\S]*?<\/button>/, "").replace(/aria-selected="true"/g, 'aria-selected="false"');
        return `${open}\n    <button class="study-tab" type="button" role="tab" data-tab="video" aria-selected="true">영상</button>${rest}${close}`;
      });
      html = html
        .replace(/(<button id="btn-study"[^>]*?)aria-label="[^"]*"/, '$1aria-label="학습 자료 및 영상 열기"')
        .replace(/(<button id="btn-study"[^>]*?)title="[^"]*"/, '$1title="학습 자료 · 영상"')
        .replace(/(<section id="study-sheet"[^>]*?)aria-label="[^"]*"/, '$1aria-label="학습 자료 및 영상"')
        .replace(/(<div class="panel-hdr-title">[\s\S]*?<span>[^<]*?)\s*·\s*원본 강연(<\/span>)/, "$1$2");
    }
    if (html !== before) writeFileSync(pageFile, html);
    out.push(`${e.name.toUpperCase()} → ${slug}${ytId ? ` · 영상 ${ytId}${ourVideo ? "(우리 영상)" : ""}` : " · 영상 없음"}`);
  }
  return out;
}

function resolveSrc() {
  const raw = srcArgIdx >= 0 ? args[srcArgIdx + 1] : process.env.FDE_SLIDES_SRC || (config.source && join(config.source, "slides", "site"));
  if (!raw) throw new Error("슬라이드 묶음 폴더를 알 수 없어요. --src <dir> 를 주세요.");
  if (existsSync(join(raw, "site", "_shared"))) return join(raw, "site");
  if (existsSync(join(raw, "slides", "site", "_shared"))) return join(raw, "slides", "site");
  return raw;
}

/** 사이트에 실제로 있는 노트 경로: sNN → 슬러그 */
function siteLessons() {
  if (!existsSync(lessonsDir)) throw new Error(`노트 페이지가 없어요: ${relative(root, lessonsDir)} (먼저 npm run fde:render)`);
  const files = readdirSync(lessonsDir).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
  const bySession = new Map(files.filter((f) => /^[sx]\d{2}-/.test(f)).map((f) => [f.slice(0, 3), f]));
  return { files: new Set(files), bySession };
}

function validateBundle(src, sessions) {
  const missing = [];
  if (!existsSync(join(src, "index.html"))) missing.push("index.html");
  if (!existsSync(join(src, "_shared"))) missing.push("_shared/");
  // 추가 자료 xNN 은 있으면 같은 형식인지 확인 (없어도 돼요)
  const extraDirs = existsSync(src) ? readdirSync(src, { withFileTypes: true }).filter((e) => e.isDirectory() && EXTRA_DIR.test(e.name)).map((e) => e.name) : [];
  for (const s of [...sessions.filter((x) => /^s/.test(x)), ...extraDirs]) {
    const dir = join(src, s);
    if (!existsSync(join(dir, "index.html"))) missing.push(`${s}/index.html`);
    else if (!existsSync(join(dir, "assets"))) missing.push(`${s}/assets/`);
  }
  if (missing.length) {
    throw new Error(`슬라이드 묶음이 아직 다 만들어지지 않았어요 (${src}).\n  없는 것: ${missing.slice(0, 12).join(", ")}${missing.length > 12 ? ` 외 ${missing.length - 12}개` : ""}\n  묶음 생성이 끝난 뒤 다시 실행하세요.`);
  }
}

function copyTree(from, to) {
  let n = 0;
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue; // .DS_Store 등
    const a = join(from, e.name);
    const b = join(to, e.name);
    if (e.isDirectory()) n += copyTree(a, b);
    else if (e.isFile()) { copyFileSync(a, b); n++; }
  }
  return n;
}

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

/** /t/claude-fde/<id> 링크를 실제 노트 경로로 맞춰요. 고칠 수 없는 링크는 모아서 알려요. */
function fixLinks(lessons) {
  const re = new RegExp(`/t/${TOPIC}/([A-Za-z0-9_-]+)`, "g");
  const changed = [];
  const broken = new Set();
  const extraFallback = new Set();
  let total = 0;
  for (const file of walk(outDir).filter((f) => /\.(html|js|css)$/.test(f))) {
    const text = readFileSync(file, "utf8");
    let edits = 0;
    let next = text.replace(re, (whole, id) => {
      total++;
      if (lessons.files.has(id)) return whole;
      const sid = id.match(/^([sx]\d{2})(?:-|$)/i)?.[1]?.toLowerCase();
      const real = sid && lessons.bySession.get(sid);
      // 추가 자료(xNN)는 사이트에 노트가 아직 없을 수 있어요 → 코스 홈으로 (실패 대신 알림)
      const extraHome = !real && /^x/.test(sid || "") && lessons.files.has("0000-course-home") ? "0000-course-home" : "";
      if (extraHome) extraFallback.add(id);
      const fixed = real || extraHome || (/course-home|^0+-/.test(id) && lessons.files.has("0000-course-home") ? "0000-course-home" : "");
      if (!fixed) { broken.add(id); return whole; }
      edits++;
      changed.push(`${id} → ${fixed}`);
      return `/t/${TOPIC}/${fixed}`;
    });
    if (/[\\/][sx]\d{2}[\\/]index\.html$|[\\/]claude-fde[\\/]index\.html$/.test(file) && !next.includes(SLASH_MARK)) {
      next = /<meta charset[^>]*>/i.test(next)
        ? next.replace(/<meta charset[^>]*>/i, (m) => `${m}\n${SLASH_FIX}`)
        : next.replace(/<head>/i, `<head>\n${SLASH_FIX}`);
      edits++;
    }
    if (edits) writeFileSync(file, next);
  }
  return { total, changed, broken: [...broken], extraFallback: [...extraFallback] };
}

function sizeOf(dir) {
  return walk(dir).reduce((a, f) => a + statSync(f).size, 0);
}

function main() {
  const lessons = siteLessons();
  const sessions = [...lessons.bySession.keys()].sort();

  if (!checkOnly) {
    const src = resolveSrc();
    validateBundle(src, sessions);
    rmSync(outDir, { recursive: true, force: true });
    const n = copyTree(src, outDir);
    console.log(`✓ copy: ${src} → ${relative(root, outDir)}/ (파일 ${n}개)`);
  } else if (!existsSync(outDir)) {
    throw new Error(`${relative(root, outDir)} 가 없어요. 먼저 npm run fde:slides`);
  }

  // 링크·슬래시 보정을 먼저 해야 추가 자료 제목을 읽을 때 <title> 이 그대로예요(순서 무관), 덧붙임은 그다음
  const { total, changed, broken, extraFallback } = fixLinks(lessons);
  const patched = patchExtras(lessons);
  if (patched.length) console.log(`✓ extras: 아래 패널 노트·영상 맞춤 — ${patched.join(" · ")}`);
  const ov = applyOverlay();
  if (ov.files) {
    const ex = ov.extras.length ? ov.extras.map((x) => `${x.id}${x.available ? "" : "(준비 중)"}`).join(", ") : "없음(목록에서 숨김)";
    console.log(`✓ overlay: 강의 이동·위치 표시 (${relative(root, OVERLAY_DIR)}/) → _shared/ · 페이지 ${ov.pages}개 · 추가 자료: ${ex}`);
  }
  if (extraFallback.length) console.log(`  ! 추가 자료 링크 ${extraFallback.length}개는 사이트 노트가 없어 코스 홈으로 연결: ${extraFallback.join(", ")}`);
  const uniq = [...new Set(changed)];
  console.log(`✓ links: 사이트 링크 ${total}곳 확인, 고친 링크 ${changed.length}곳${uniq.length ? `\n    - ${uniq.join("\n    - ")}` : " (모두 실제 경로와 같아요)"}`);
  const files = walk(outDir);
  console.log(`  크기: ${(sizeOf(outDir) / 1024 / 1024).toFixed(1)}MB · 파일 ${files.length}개 · 세션 ${sessions.filter((s) => existsSync(join(outDir, s, "index.html"))).length}/${sessions.length}`);
  if (broken.length) {
    console.error(`✗ 실제 노트가 없는 링크 ${broken.length}개: ${broken.join(", ")}`);
    process.exit(1);
  }
  if (!checkOnly) console.log("  다음: npm run fde:render  (세션 페이지의 \"슬라이드로 보기\" 버튼 갱신)");
}

try {
  main();
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(1);
}
