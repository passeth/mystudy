/* v3 Stage Kit — human-md.ai 커스텀 이징 사전 + 단일 스테이지 마스터 타임라인 엔진
   모든 애니메이션은 window.__seek(t)의 순수 함수로 평가되어 30fps 결정적 렌더를 보장한다. */

const C = window.CUES;
const EP = window.EPISODE || {};
const FPS = 30;
const DUR = C.dur;
const NS = 'http://www.w3.org/2000/svg';
const $ = s => document.querySelector(s);
const SC = Object.fromEntries(C.scenes.map(s => [s.id, s]));

/* ---------- 재사용 스테이지 컬러 테마 (default / bluegreen) ---------- */
const STAGE_THEMES = {
  default: {
    name: 'default',
    ink: '#201E1F',
    paper: '#F4EFE8',
    accent: '#FC4109',
    spark: '#FC4109',
    heroWall: '#0B41C2',
    heroFloor: '#D1C2AF',
    wallsDark: ['#0B41C2', '#26512F', '#171B33'],
    wallsLight: ['#FFABC8', '#5D9DC5', '#C0902F', '#CB9CF8', '#F8D867'],
    floorsLight: ['#EFEDE8', '#D1C2AF', '#D7B583'],
    floorsDark: ['#201E1F', '#171B33'],
  },
  bluegreen: {
    name: 'bluegreen',
    ink: '#10202C',
    paper: '#F1F6F5',
    accent: '#0D9488',
    accentBlue: '#0B63B8',
    accentGreen: '#15803D',
    accentMint: '#7BE0C3',
    spark: '#F26430',
    heroWall: '#0B2E4E',
    heroFloor: '#C8DCD7',
    deepOcean: '#0B2E4E',
    cobalt: '#0E4D8B',
    forest: '#14453D',
    teal: '#145E63',
    slateNight: '#0E2233',
    sky: '#9DD3EE',
    mint: '#A6E3CD',
    sage: '#C4E4D4',
    ice: '#D8EEF7',
    seafoam: '#BBE6DF',
    floorMist: '#DCE9E6',
    floorSand: '#C8DCD7',
    floorSlate: '#162B3A',
    wallsDark: ['#0B2E4E', '#14453D', '#0E4D8B', '#145E63', '#0E2233'],
    wallsLight: ['#D8EEF7', '#A6E3CD', '#9DD3EE', '#C4E4D4', '#BBE6DF'],
    floorsLight: ['#F1F6F5', '#DCE9E6', '#C8DCD7'],
    floorsDark: ['#10202C', '#162B3A'],
  },
};

const applyStageTheme = (themeName = null) => {
  const name = String(themeName || EP.theme || C.theme || 'default').toLowerCase();
  const theme = STAGE_THEMES[name] || STAGE_THEMES.default;
  const stEl = $('#stage');
  if (stEl) {
    stEl.classList.remove('theme-bluegreen');
    if (theme.name !== 'default') stEl.classList.add(`theme-${theme.name}`);
  }
  window.ACTIVE_STAGE_THEME = theme;
  return theme;
};
if (EP.theme || C.theme) applyStageTheme(EP.theme || C.theme);

// 어절 시각 조회
const wt = (id, pre, n = 0) => {
  const s = SC[id];
  if (!s) throw new Error(`no scene ${id}`);
  const w = s.words.filter(w => w.r.startsWith(pre) || w.r.includes(pre));
  if (!w[n]) throw new Error(`no word ${id} "${pre}" #${n} in: ${s.words.map(x => x.r).join(' ')}`);
  return w[n].t;
};
const st = id => SC[id].start;
const en = id => SC[id].start + SC[id].dur;
const vo = id => SC[id].vo;
const ae = id => SC[id].vo + SC[id].adur;
const clamp01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const lerp = (a, b, u) => a + (b - a) * u;

/* ---------- human-md.ai 커스텀 이징 사전 (원문 그대로) ---------- */
function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sampleX = t => ((ax * t + bx) * t + cx) * t;
  const sampleY = t => ((ay * t + by) * t + cy) * t;
  const sampleDX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      t -= (sampleX(t) - x) / dx;
      t = Math.max(0, Math.min(1, t));
    }
    return sampleY(t);
  };
}

function makeSpring(zeta, omega) {
  // 감쇠 조화 진동자: f(0)=0, f(1)=1 정규화
  const wd = omega * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  const raw = t => 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
  const end = raw(1);
  return t => (t <= 0 ? 0 : t >= 1 ? 1 : raw(t) / end);
}

const EASE = {
  linear: t => clamp01(t),
  power2In: t => { t = clamp01(t); return t * t; },
  power2Out: t => { t = clamp01(t); return 1 - (1 - t) * (1 - t); },
  power2InOut: t => { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
  sineInOut: t => -(Math.cos(Math.PI * clamp01(t)) - 1) / 2,
  // 사이트 커스텀 곡선
  camera: cubicBezier(0.62, 0, 0.22, 1),
  dive: cubicBezier(0.7, 0, 0.84, 0.28),
  surface: cubicBezier(0.08, 0.7, 0.18, 1),
  reveal: cubicBezier(0.18, 0.82, 0.24, 1),
  exit: cubicBezier(0.3, -0.16, 0.62, 0),
  // dolly: 74%에서 1.03까지 갔다가 1.0으로 숨 쉬며 복귀
  dolly: t => {
    t = clamp01(t);
    if (t <= 0.74) return 1.03 * EASE.camera(t / 0.74);
    const u = (t - 0.74) / 0.26;
    return 1.03 - 0.03 * EASE.sineInOut(u);
  },
  // rise: 60%에서 1.04까지 솟아오른 뒤 감쇠
  rise: t => {
    t = clamp01(t);
    if (t <= 0.60) return 1.04 * EASE.surface(t / 0.60);
    const u = (t - 0.60) / 0.40;
    return 1.04 - 0.04 * EASE.sineInOut(u);
  },
  // 스프링 6종
  spring: makeSpring(0.62, 11),
  springOut: makeSpring(0.50, 12),
  bouncy: makeSpring(0.34, 14),
  snappy: makeSpring(0.78, 16),
  wobble: makeSpring(0.18, 20),
  settle: makeSpring(0.90, 9),
  steps6: t => Math.floor(clamp01(t) * 6) / 6,
};

const prog = (t, a, b, easeName = 'linear') => {
  if (b <= a) return t >= b ? 1 : 0;
  const u = clamp01((t - a) / (b - a));
  const fn = typeof easeName === 'function' ? easeName : (EASE[easeName] || EASE.linear);
  return fn(u);
};

/* ---------- 단일 결정적 렌더러 큐 + 오디오 이벤트 기록 ---------- */
const updaters = [];
const events = [];
const onFrame = fn => updaters.push(fn);
const mark = (t, type, label = '') => events.push({ t: Number(t.toFixed(3)), frame: Math.round(t * FPS), type, label });
const markTick = (t, label = 'tick') => mark(t, 'tick', label);
const markPop = (t, label = 'pop') => mark(t, 'pop', label);
const markCut = (t, label = 'cut') => mark(t, 'cut', label);

/* ---------- DOM 헬퍼 ---------- */
let uid = 0;
const mk = (parent, cls = '', html = '', style = '') => {
  const e = document.createElement('div');
  e.id = 'v' + (uid++);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  if (style) e.style.cssText = style;
  (typeof parent === 'string' ? $(parent) : parent).appendChild(e);
  return e;
};
const mkImg = (parent, src, cls = 'cutout', style = '') => {
  const img = document.createElement('img');
  img.id = 'v' + (uid++);
  img.className = cls;
  img.src = src;
  if (style) img.style.cssText = style;
  (typeof parent === 'string' ? $(parent) : parent).appendChild(img);
  return img;
};
const svgIn = (parent, w = 1920, h = 1080) => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('width', w);
  s.setAttribute('height', h);
  s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none;';
  (typeof parent === 'string' ? $(parent) : parent).appendChild(s);
  return s;
};
const svgPath = (svg, d, stroke = '#FC4109', width = 6) => {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', stroke);
  p.setAttribute('stroke-width', width);
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  p.setAttribute('pathLength', '1');
  p.setAttribute('stroke-dasharray', '1');
  p.setAttribute('stroke-dashoffset', '1');
  svg.appendChild(p);
  return p;
};

/* ---------- 무대 룸 빌더 (단색 벽 + 좌상단 빛 + 바닥 띠 70~80%) ---------- */
const makeRoom = (wallColor, floorColor, floorHeightPct = 24, z = 10) => {
  const r = mk('#stage', 'room', '', `background:${wallColor};z-index:${z};visibility:hidden;`);
  mk(r, 'wall-light');
  let fl = null;
  if (floorColor) {
    fl = mk(r, 'floor', '', `height:calc(${floorHeightPct}% + 40px);background:${floorColor};`);
  }
  r.floor = fl;
  return r;
};

// 접지 그림자 + 컷아웃 오브젝트 묶음 (window.ART_BASE / window.ART_EXT 지정 시 정적 슬라이드 경로로 해석)
const isHostArt = artFile => /^v3_host(_[a-z0-9]+)?\.png$/i.test(String(artFile || ''));
const artUrl = artFile => {
  const f = window.ART_EXT ? artFile.replace(/\.png$/i, window.ART_EXT) : artFile;
  if (window.SHARED_ART_BASE && isHostArt(artFile)) return `${window.SHARED_ART_BASE}${f}`;
  return (window.ART_BASE !== undefined ? window.ART_BASE : '../art/') + f;
};
const makeProp = (parent, artFile, x, y, w, h, shadowW = null) => {
  const wrap = mk(parent, '', '', `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:50% 92%;`);
  const sw = shadowW || Math.round(w * 0.72);
  const sh = mk(wrap, 'gshadow', '', `left:${Math.round((w - sw) / 2)}px;bottom:-10px;width:${sw}px;height:28px;`);
  const img = mkImg(wrap, artUrl(artFile), 'cutout', `left:0;top:0;width:${w}px;height:${h}px;`);
  wrap.img = img;
  wrap.shadow = sh;
  return wrap;
};

/* ---------- 진행자(v3_host) 포즈·모션 변주 키트 ---------- */
const HOST_POSES = {
  stand:   { id: 'stand',   file: 'v3_host.png',         label: '기본 서기 · 노트',       outfit: 'terracotta',   framing: 'full' },
  wave:    { id: 'wave',    file: 'v3_host_wave.png',    label: '손 흔들며 걸어 들어옴',  outfit: 'terracotta',   framing: 'full' },
  point:   { id: 'point',   file: 'v3_host_point.png',   label: '제목 가리키기',          outfit: 'bottle_green', framing: 'full' },
  tablet:  { id: 'tablet',  file: 'v3_host_tablet.png',  label: '태블릿·노트 설명',       outfit: 'cobalt_navy',  framing: 'full' },
  sit:     { id: 'sit',     file: 'v3_host_sit.png',     label: '스툴에 걸터앉음',        outfit: 'terracotta',   framing: 'full' },
  coffee:  { id: 'coffee',  file: 'v3_host_coffee.png',  label: '커피잔 들고 기대섬',     outfit: 'bottle_green', framing: 'full' },
  arms:    { id: 'arms',    file: 'v3_host_arms.png',    label: '팔짱 끼고 미소',         outfit: 'cobalt_navy',  framing: 'full' },
  look:    { id: 'look',    file: 'v3_host_look.png',    label: '고개 돌려 화면 보기',    outfit: 'terracotta',   framing: 'full' },
  one:     { id: 'one',     file: 'v3_host_one.png',     label: '손가락 하나 · 핵심 강조', outfit: 'bottle_green', framing: 'full' },
  closeup: { id: 'closeup', file: 'v3_host_closeup.png', label: '상반신 클로즈업',        outfit: 'cobalt_navy',  framing: 'bust' },
};
const HOST_FULL_IDS = ['wave', 'point', 'tablet', 'sit', 'coffee', 'arms', 'look', 'one', 'stand'];
const HOST_MOTION_IDS = ['walk_in', 'rise_up', 'zoom_in', 'turn_glance', 'lean_slide'];

const resolveHostPose = (poseOrFile, fallbackId = 'stand') => {
  if (!poseOrFile) return HOST_POSES[fallbackId] || HOST_POSES.stand;
  const key = String(poseOrFile).trim();
  if (HOST_POSES[key]) return HOST_POSES[key];
  const byFile = Object.values(HOST_POSES).find(p => p.file.toLowerCase() === key.toLowerCase());
  if (byFile) return byFile;
  if (/\.png$/i.test(key)) return { id: key.replace(/\.png$/i, ''), file: key, label: key, framing: 'full' };
  return HOST_POSES[fallbackId] || HOST_POSES.stand;
};

const parseEpisodeIndex = epId => {
  const s = String(epId || EP.session || C.session || 'S01').trim().toUpperCase();
  const m = s.match(/^([A-Z]+)(\d+)$/);
  if (m) {
    const prefix = m[1];
    const num = parseInt(m[2], 10);
    if (prefix === 'S') return num;
    if (prefix === 'X') return 100 + num;
    return 200 + num;
  }
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  return h;
};

/**
 * 편 번호 기준으로 오프닝/엔드카드/장면 포즈와 등장 모션을 결정적으로 배정한다.
 * - 이웃한 편(n, n+1)끼리 오프닝 포즈, 엔드카드 포즈, 등장 모션이 절대 겹치지 않는다.
 * - 한 편 안에서 오프닝 포즈 ≠ 엔드카드 포즈, 오프닝 모션 ≠ 엔드카드 모션을 보장한다.
 * - EP.host / C.host / override 로 직접 지정해 덮어쓸 수 있다.
 *   예: { opening_pose: 'point', endcard_pose: 'one', opening_motion: 'walk_in', endcard_motion: 'rise_up', scene_pose: 'closeup' }
 */
const normalizeHostCfg = val => {
  if (!val) return {};
  if (typeof val === 'string') return { type: val.trim().toLowerCase() };
  if (typeof val === 'object') return val;
  return {};
};

const resolveHostMode = (override = null) => {
  const raw =
    (typeof override === 'string' ? override : override && (override.type || override.mode || override.host)) ||
    (typeof EP.host === 'string' ? EP.host : EP.host && (EP.host.type || EP.host.mode)) ||
    EP.host_type ||
    (typeof C.host === 'string' ? C.host : C.host && (C.host.type || C.host.mode)) ||
    'person';
  return String(raw).trim().toLowerCase() === 'dot' ? 'dot' : 'person';
};

const pickHostPlan = (epId = null, override = null) => {
  const n = parseEpisodeIndex(epId);
  const N = HOST_FULL_IDS.length;      // 9
  const M = HOST_MOTION_IDS.length;    // 5
  const openIdx = (n * 4) % N;                        // gcd(4,9)=1 -> 이웃 편 절대 중복 없음
  const endIdx = (openIdx + 1 + (n % 7)) % N;         // step +5 or +7 (mod 9) -> 이웃 편 중복 없음, open !== end 보장
  let sceneIdx = (endIdx + 2 + (n % 5)) % N;
  if (sceneIdx === openIdx || sceneIdx === endIdx) sceneIdx = (sceneIdx + 1) % N;
  if (sceneIdx === openIdx || sceneIdx === endIdx) sceneIdx = (sceneIdx + 1) % N;
  const openMotIdx = (n * 2) % M;                     // gcd(2,5)=1 -> 이웃 편 절대 중복 없음
  const endMotIdx = (openMotIdx + 1 + (n % 2)) % M;   // step +3 or +1 (mod 5) -> 이웃 편 중복 없음, openMot !== endMot 보장

  const cfg = Object.assign({}, normalizeHostCfg(C.host), normalizeHostCfg(EP.host), normalizeHostCfg(override));
  const hostType = resolveHostMode(cfg);
  const openingPose = resolveHostPose(cfg.opening_pose || HOST_FULL_IDS[openIdx], HOST_FULL_IDS[openIdx]);
  const endcardPose = resolveHostPose(cfg.endcard_pose || HOST_FULL_IDS[endIdx], HOST_FULL_IDS[endIdx]);
  const scenePose = resolveHostPose(cfg.scene_pose || HOST_FULL_IDS[sceneIdx], HOST_FULL_IDS[sceneIdx]);
  const openingMotion = HOST_MOTION_IDS.includes(cfg.opening_motion) ? cfg.opening_motion : HOST_MOTION_IDS[openMotIdx];
  const endcardMotion = HOST_MOTION_IDS.includes(cfg.endcard_motion) ? cfg.endcard_motion : HOST_MOTION_IDS[endMotIdx];

  return {
    episodeIndex: n,
    hostType,
    host: hostType,
    openingPose,
    endcardPose,
    scenePose,
    openingMotion,
    endcardMotion,
  };
};

// 비율 왜곡 없는 진행자 컷아웃(object-fit: contain; 하단 정렬)
const makeHostProp = (parent, poseOrFile, x, y, w, h, shadowW = null, urlResolver = artUrl) => {
  const pose = resolveHostPose(poseOrFile);
  const wrap = mk(parent, '', '', `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:50% 92%;`);
  let sh = null;
  if (pose.framing !== 'bust' && shadowW !== 0) {
    const sw = shadowW || Math.round(w * 0.56);
    sh = mk(wrap, 'gshadow', '', `left:${Math.round((w - sw) / 2)}px;bottom:-10px;width:${sw}px;height:28px;`);
  }
  const objPos = pose.framing === 'bust' ? '50% 100%' : '50% 100%';
  const img = mkImg(
    wrap,
    urlResolver(pose.file),
    'cutout',
    `left:0;top:0;width:${w}px;height:${h}px;object-fit:contain;object-position:${objPos};`
  );
  wrap.img = img;
  wrap.shadow = sh;
  wrap.pose = pose;
  return wrap;
};

// 진행자 등장 모션 5종 (순수 함수: window.__seek(t) 결정적 렌더)
const animHostEnter = (el, t0, motionName = 'rise_up', opts = {}) => {
  const dur = opts.dur || (motionName === 'walk_in' ? 1.05 : motionName === 'turn_glance' ? 0.85 : 0.82);
  const delay = motionName === 'turn_glance' ? (opts.delay !== undefined ? opts.delay : 0.35) : (opts.delay || 0);
  const startT = t0 + delay;
  const idle = opts.idle !== false;
  const fromDir = opts.fromLeft ? -1 : 1; // 기본: 오른쪽 무대 밖에서 등장

  onFrame(t => {
    if (t < startT) {
      el.style.opacity = '0';
      if (motionName === 'walk_in') {
        el.style.transform = `translate3d(${240 * fromDir}px,0,0) rotate(${-2.8 * fromDir}deg)`;
      } else if (motionName === 'rise_up') {
        el.style.transform = 'translate3d(0,175px,0) scale(0.92)';
      } else if (motionName === 'zoom_in') {
        el.style.transform = 'translate3d(0,26px,0) scale(0.80)';
      } else if (motionName === 'turn_glance') {
        el.style.transform = `perspective(900px) translate3d(${48 * fromDir}px,12px,0) rotateY(${24 * fromDir}deg) rotate(${-3.2 * fromDir}deg) scale(0.95)`;
      } else {
        el.style.transform = `translate3d(${115 * fromDir}px,36px,0) rotate(${3.4 * fromDir}deg) scale(0.92)`;
      }
      return;
    }

    const op = clamp01((t - startT) / (motionName === 'zoom_in' ? 0.28 : 0.16));
    el.style.opacity = op.toFixed(3);

    const idleY = idle && t > startT + dur ? Math.sin((t - startT - dur) * 2.0) * 2.2 : 0;
    const idleR = idle && t > startT + dur ? Math.sin((t - startT - dur) * 1.4) * 0.35 : 0;

    if (motionName === 'walk_in') {
      const u = prog(t, startT, startT + dur, 'surface');
      const dx = lerp(240 * fromDir, 0, u);
      const stepBob = Math.abs(Math.sin(clamp01((t - startT) / dur) * Math.PI * 2.5)) * (1 - u) * -15;
      const rot = lerp(-2.8 * fromDir, 0, u) + idleR;
      el.style.transform = `translate3d(${dx.toFixed(1)}px,${(stepBob + idleY).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
    } else if (motionName === 'rise_up') {
      const u = prog(t, startT, startT + dur, 'bouncy');
      const dy = lerp(175, 0, u) + idleY;
      const sc = lerp(0.92, 1.0, u);
      el.style.transform = `translate3d(0,${dy.toFixed(1)}px,0) scale(${sc.toFixed(4)}) rotate(${idleR.toFixed(2)}deg)`;
    } else if (motionName === 'zoom_in') {
      const u = prog(t, startT, startT + dur, 'surface');
      const dy = lerp(26, 0, u) + idleY;
      const sc = lerp(0.80, 1.0, u);
      el.style.transform = `translate3d(0,${dy.toFixed(1)}px,0) scale(${sc.toFixed(4)}) rotate(${idleR.toFixed(2)}deg)`;
    } else if (motionName === 'turn_glance') {
      const u = prog(t, startT, startT + dur, 'springOut');
      const dx = lerp(48 * fromDir, 0, u);
      const dy = lerp(12, 0, u) + idleY;
      const ry = lerp(24 * fromDir, 0, u);
      const rz = lerp(-3.2 * fromDir, 0, u) + idleR;
      const sc = lerp(0.95, 1.0, u);
      el.style.transform = `perspective(900px) translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) rotateY(${ry.toFixed(2)}deg) rotate(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    } else {
      const u = prog(t, startT, startT + dur, 'springOut');
      const dx = lerp(115 * fromDir, 0, u);
      const dy = lerp(36, 0, u) + idleY;
      const rz = lerp(3.4 * fromDir, 0, u) + idleR;
      const sc = lerp(0.92, 1.0, u);
      el.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) rotate(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    }
  });
};

/* ---------- 애니메이션 유틸 (순수 함수) ---------- */
// 스프링 팝업 (아래에서 튀어 올라 착지)
const animPop = (el, t0, dur = 0.65, dy = 80, easeName = 'bouncy', s0 = 0.72) => {
  onFrame(t => {
    if (t < t0) {
      el.style.opacity = '0';
      el.style.transform = `translate3d(0,${dy}px,0) scale(${s0})`;
      return;
    }
    const u = prog(t, t0, t0 + dur, easeName);
    const op = clamp01((t - t0) / 0.14);
    el.style.opacity = op.toFixed(3);
    el.style.transform = `translate3d(0,${lerp(dy, 0, u).toFixed(1)}px,0) scale(${lerp(s0, 1, u).toFixed(4)})`;
  });
};

// 중력 낙하 + 스쿼시 착지
const animDrop = (el, t0, dur = 0.7, dy = -220, easeName = 'bouncy') => {
  onFrame(t => {
    if (t < t0) {
      el.style.opacity = '0';
      el.style.transform = `translate3d(0,${dy}px,0)`;
      return;
    }
    const u = prog(t, t0, t0 + dur, easeName);
    el.style.opacity = clamp01((t - t0) / 0.12).toFixed(3);
    el.style.transform = `translate3d(0,${lerp(dy, 0, u).toFixed(1)}px,0)`;
  });
};

// 부드러운 등장 (reveal / surface)
const animReveal = (el, t0, dur = 0.5, dx = 0, dy = 26, easeName = 'reveal') => {
  onFrame(t => {
    if (t < t0) {
      el.style.opacity = '0';
      el.style.transform = `translate3d(${dx}px,${dy}px,0)`;
      return;
    }
    const u = prog(t, t0, t0 + dur, easeName);
    el.style.opacity = clamp01((t - t0) / Math.min(0.22, dur)).toFixed(3);
    el.style.transform = `translate3d(${lerp(dx, 0, u).toFixed(1)}px,${lerp(dy, 0, u).toFixed(1)}px,0)`;
  });
};

// SVG 선 그리기
const animDraw = (p, t0, dur = 0.55, easeName = 'camera') => {
  onFrame(t => {
    const u = prog(t, t0, t0 + dur, easeName);
    p.setAttribute('stroke-dashoffset', (1 - u).toFixed(4));
  });
};

// 타이핑 텍스트 (글자 단위)
const animType = (el, fullText, t0, dur = 1.2, prefixHtml = '', withCaret = false) => {
  const chars = Array.from(fullText);
  onFrame(t => {
    if (t < t0) { el.style.opacity = '0'; el.innerHTML = ''; return; }
    el.style.opacity = '1';
    const n = Math.round(clamp01((t - t0) / dur) * chars.length);
    const caret = withCaret && (Math.floor((t * 1000) / 525) % 2 === 0) ? '<span class="caret"></span>' : (withCaret ? '<span class="caret" style="opacity:0"></span>' : '');
    el.innerHTML = prefixHtml + chars.slice(0, n).join('') + caret;
  });
};

// 룸 가시성 + 아이리스 포털(clip-path circle) 제어
// open = {t0, dur, cx, cy} (선택), close = {t0, dur, cx, cy} (선택)
const controlRoom = (room, tStart, tEnd, opts = {}) => {
  onFrame(t => {
    if (t < tStart - 0.001 || t >= tEnd) {
      room.style.visibility = 'hidden';
      return;
    }
    room.style.visibility = 'visible';
    let clip = 'none';
    if (opts.irisIn && t < opts.irisIn.t0 + opts.irisIn.dur) {
      const u = prog(t, opts.irisIn.t0, opts.irisIn.t0 + opts.irisIn.dur, 'power2In');
      const r = lerp(0, 2350, u);
      clip = `circle(${r.toFixed(1)}px at ${opts.irisIn.cx}px ${opts.irisIn.cy}px)`;
    } else if (opts.irisOut && t >= opts.irisOut.t0) {
      const u = prog(t, opts.irisOut.t0, opts.irisOut.t0 + opts.irisOut.dur, 'power2Out');
      const r = lerp(2350, 0, u);
      clip = `circle(${r.toFixed(1)}px at ${opts.irisOut.cx}px ${opts.irisOut.cy}px)`;
    }
    room.style.clipPath = clip;
  });
};

/* ---------- 6단 계단 필름 그레인 (0.9초 / 6단계) ---------- */
{
  const grain = $('#grain');
  const G = [[0, 0], [-6, 4], [5, -7], [-8, -2], [6, 6], [2, -4]];
  onFrame(t => {
    const k = Math.floor(Math.round(t * FPS) / 4.5) % 6;
    grain.style.transform = `translate3d(${G[k][0] * 3}px, ${G[k][1] * 3}px, 0)`;
  });
}

/* ---------- 자막 렌더러 (어절별 부드러운 상승, cues.json 완전 동기화) ---------- */
{
  const capsWrap = $('#caps');
  const all = [];
  C.scenes.forEach(s => s.caps.forEach(c => all.push(c)));
  const els = all.map((c, i) => {
    const d = mk(capsWrap, 'cap', '', 'visibility:hidden;');
    const words = c.text.split(' ');
    d.innerHTML = words.map(w => `<span style="display:inline-block;margin:0 4px;">${w}</span>`).join('');
    const spans = [...d.querySelectorAll('span')];
    const startT = c.t0 - 0.08;
    const endT = i + 1 < all.length ? Math.min(all[i + 1].t0 - 0.08, c.t1 + 0.7) : c.t1 + 0.7;
    return { d, spans, wTimes: c.w, startT, endT };
  });
  onFrame(t => {
    for (const item of els) {
      if (t < item.startT || t >= item.endT) {
        item.d.style.visibility = 'hidden';
        continue;
      }
      item.d.style.visibility = 'visible';
      item.spans.forEach((sp, k) => {
        const wt0 = (item.wTimes && item.wTimes[k] !== undefined) ? item.wTimes[k] - 0.08 : item.startT + k * 0.1;
        const u = prog(t, wt0, wt0 + 0.22, 'reveal');
        sp.style.opacity = u.toFixed(3);
        sp.style.transform = `translate3d(0,${lerp(12, 0, u).toFixed(1)}px,0)`;
      });
    }
  });
}

/* =========================================================================
   진행자 점(Dot) 캐릭터 SVG/DOM 벡터 키트 (host='dot' | 'person')
   - 표정 10종 + 동작 9종, 모든 모션이 window.__seek(t)의 순수 결정적 함수
   - 어두운 바닥(Deep Ocean/Forest)과 밝은 바닥(Ice/Mint/Mist) 모두에서 선명
   ========================================================================= */
const DOT_EXPRESSIONS = {
  neutral:   { id: 'neutral',   label: '기본',    desc: '또렷한 눈빛 · 잔잔한 미소' },
  happy:     { id: 'happy',     label: '웃음',    desc: '반달 눈웃음 · 밝은 환호' },
  surprised: { id: 'surprised', label: '놀람',    desc: '동그란 눈 · 스파크 반짝' },
  thinking:  { id: 'thinking',  label: '생각 중', desc: '위쪽 시선 · 말풍선 점 3개' },
  wink:      { id: 'wink',      label: '윙크',    desc: '한쪽 윙크 · 장난기 미소' },
  worried:   { id: 'worried',   label: '걱정',    desc: '찌푸린 눈썹 · 땀방울' },
  excited:   { id: 'excited',   label: '신남',    desc: '별눈 반짝 · 큰 웃음' },
  sleepy:    { id: 'sleepy',    label: '졸림',    desc: '반감긴 눈꺼풀 · zZ' },
  focused:   { id: 'focused',   label: '집중',    desc: '결연한 눈썹 · 핵심 설명' },
  proud:     { id: 'proud',     label: '뿌듯',    desc: '만족한 미소 · 민트 별' },
};
const DOT_EXPRESSION_IDS = Object.keys(DOT_EXPRESSIONS);

const DOT_ACTIONS = {
  bounce_in:       { id: 'bounce_in',       label: '튀어 등장',     desc: '낙하 스트래치 → 착지 스쿼시 → 탄성 바운스' },
  roll_in:         { id: 'roll_in',         label: '굴러 들어오기', desc: '거리 연동 회전 + 정지 탄성 반동' },
  point:           { id: 'point',           label: '가리키기',      desc: '시선 고정 + 미니 화살표 꼬리 돌출' },
  underline:       { id: 'underline',       label: '밑줄 긋기',     desc: '속도감 스트래치로 이동하며 벡터 밑줄 드로잉' },
  push_card:       { id: 'push_card',       label: '카드 밀기',     desc: '예비 동작 → 몸 기대 밀기 → 카드 연동 이동' },
  jump_on_card:    { id: 'jump_on_card',    label: '카드 위 점프',  desc: '웅크림 → 포물선 도약 → 카드 상단 착지 반동' },
  iris_transition: { id: 'iris_transition', label: '화면 전환',     desc: '예비 수축 → 원형 아이리스 풀스크린 확대' },
  nod:             { id: 'nod',             label: '끄덕이기',      desc: '리듬감 있는 두 번 끄덕임 + 스쿼시' },
  shake:           { id: 'shake',           label: '고개 젓기',     desc: '좌우 단호한 젓기 + 걱정·의문 시선' },
};
const DOT_ACTION_IDS = Object.keys(DOT_ACTIONS);

const DOT_FACE_SVG = (expr, blink = false) => {
  const ink = '#10202C';
  const cheek = (op = 0.5) =>
    `<ellipse cx="-27" cy="9" rx="7.5" ry="4.5" fill="#FFB293" opacity="${op}"/>` +
    `<ellipse cx="27" cy="9" rx="7.5" ry="4.5" fill="#FFB293" opacity="${op}"/>`;
  const blinkEyes =
    `<path d="M -23 -4 Q -16 -1 -9 -4" fill="none" stroke="${ink}" stroke-width="4.6" stroke-linecap="round"/>` +
    `<path d="M 9 -4 Q 16 -1 23 -4" fill="none" stroke="${ink}" stroke-width="4.6" stroke-linecap="round"/>`;
  const stdEyes = (ox = 0, oy = 0, rx = 6.2, ry = 8.0) =>
    `<ellipse cx="${-16 + ox}" cy="${-4 + oy}" rx="${rx}" ry="${ry}" fill="${ink}"/>` +
    `<circle cx="${-13.6 + ox}" cy="${-7.4 + oy}" r="2.3" fill="#FFFFFF"/>` +
    `<ellipse cx="${16 + ox}" cy="${-4 + oy}" rx="${rx}" ry="${ry}" fill="${ink}"/>` +
    `<circle cx="${18.4 + ox}" cy="${-7.4 + oy}" r="2.3" fill="#FFFFFF"/>`;

  switch (expr) {
    case 'happy':
      return (
        cheek(0.75) +
        `<path d="M -24 -1 Q -16 -13 -8 -1" fill="none" stroke="${ink}" stroke-width="5.2" stroke-linecap="round"/>` +
        `<path d="M 8 -1 Q 16 -13 24 -1" fill="none" stroke="${ink}" stroke-width="5.2" stroke-linecap="round"/>` +
        `<path d="M -13 10 Q 0 28 13 10 Z" fill="${ink}"/>` +
        `<path d="M -6.5 19.5 Q 0 24 6.5 19.5" fill="none" stroke="#FF9B76" stroke-width="3.6" stroke-linecap="round"/>`
      );
    case 'surprised':
      return (
        `<path d="M -24 -19 Q -16 -24 -9 -18" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/>` +
        `<path d="M 9 -18 Q 16 -24 24 -19" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/>` +
        `<circle cx="-16" cy="-4" r="10.2" fill="#FFFFFF" stroke="${ink}" stroke-width="3.4"/>` +
        `<circle cx="-16" cy="-4" r="4.5" fill="${ink}"/><circle cx="-14.2" cy="-6" r="1.6" fill="#FFFFFF"/>` +
        `<circle cx="16" cy="-4" r="10.2" fill="#FFFFFF" stroke="${ink}" stroke-width="3.4"/>` +
        `<circle cx="16" cy="-4" r="4.5" fill="${ink}"/><circle cx="17.8" cy="-6" r="1.6" fill="#FFFFFF"/>` +
        `<ellipse cx="0" cy="18" rx="6.2" ry="7.8" fill="${ink}"/>` +
        `<g stroke="${ink}" stroke-width="2.4" stroke-linecap="round">` +
        `<path d="M 41 -44 L 51 -56" stroke="#7BE0C3" stroke-width="5.2"/>` +
        `<path d="M 52 -32 L 65 -38" stroke="#7BE0C3" stroke-width="5.2"/>` +
        `<path d="M 27 -52 L 31 -65" stroke="#7BE0C3" stroke-width="5.2"/>` +
        `<path d="M 41 -44 L 51 -56" stroke="${ink}" stroke-width="1.8"/>` +
        `</g>`
      );
    case 'thinking':
      return (
        `<path d="M -24 -16 L -9 -16" fill="none" stroke="${ink}" stroke-width="4.0" stroke-linecap="round"/>` +
        `<path d="M 9 -18 Q 17 -24 25 -17" fill="none" stroke="${ink}" stroke-width="4.0" stroke-linecap="round"/>` +
        (blink ? blinkEyes : stdEyes(2.6, -2.0, 5.8, 7.2)) +
        `<path d="M -6 17 Q 2 13 10 17" fill="none" stroke="${ink}" stroke-width="4.0" stroke-linecap="round"/>` +
        `<circle cx="44" cy="-38" r="3.4" fill="#F1F6F5" stroke="${ink}" stroke-width="2.4"/>` +
        `<circle cx="53" cy="-48" r="4.8" fill="#F1F6F5" stroke="${ink}" stroke-width="2.4"/>` +
        `<circle cx="65" cy="-60" r="6.8" fill="#F1F6F5" stroke="${ink}" stroke-width="2.6"/>`
      );
    case 'wink':
      return (
        cheek(0.68) +
        `<ellipse cx="-16" cy="-4" rx="6.4" ry="8.4" fill="${ink}"/>` +
        `<circle cx="-13.6" cy="-7.6" r="2.4" fill="#FFFFFF"/>` +
        `<path d="M 8 -10 L 22 -4 L 8 2" fill="none" stroke="${ink}" stroke-width="5.0" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M -10 14 Q 2 24 14 11" fill="none" stroke="${ink}" stroke-width="4.4" stroke-linecap="round"/>`
      );
    case 'worried':
      return (
        `<path d="M -24 -14 L -8 -20" fill="none" stroke="${ink}" stroke-width="4.0" stroke-linecap="round"/>` +
        `<path d="M 8 -20 L 24 -14" fill="none" stroke="${ink}" stroke-width="4.0" stroke-linecap="round"/>` +
        (blink ? blinkEyes : stdEyes(0, 1.0, 6.0, 7.2)) +
        `<path d="M -12 18 Q -6 13 0 18 Q 6 23 12 18" fill="none" stroke="${ink}" stroke-width="4.0" stroke-linecap="round"/>` +
        `<path d="M 34 -24 C 34 -24 42 -12 42 -6 A 8 8 0 1 1 26 -6 C 26 -12 34 -24 34 -24 Z" fill="#9DD3EE" stroke="${ink}" stroke-width="2.6"/>`
      );
    case 'excited':
      return (
        cheek(0.8) +
        `<path d="M -16 -15 L -12.6 -7 L -4.5 -4 L -12.6 -1 L -16 7 L -19.4 -1 L -27.5 -4 L -19.4 -7 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="3.0" stroke-linejoin="round"/>` +
        `<path d="M 16 -15 L 19.4 -7 L 27.5 -4 L 19.4 -1 L 16 7 L 12.6 -1 L 4.5 -4 L 12.6 -7 Z" fill="#FFFFFF" stroke="${ink}" stroke-width="3.0" stroke-linejoin="round"/>` +
        `<path d="M -15 9 Q 0 30 15 9 Z" fill="${ink}"/>` +
        `<path d="M -8 19.5 Q 0 25 8 19.5" fill="none" stroke="#FF9B76" stroke-width="4.0" stroke-linecap="round"/>` +
        `<path d="M -46 -52 L -43 -45 L -36 -42 L -43 -39 L -46 -32 L -49 -39 L -56 -42 L -49 -45 Z" fill="#7BE0C3" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M 48 -50 L 50.5 -44 L 56.5 -41.5 L 50.5 -39 L 48 -33 L 45.5 -39 L 39.5 -41.5 L 45.5 -44 Z" fill="#7BE0C3" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>`
      );
    case 'sleepy':
      return (
        `<path d="M -23 -4 A 7 7 0 0 0 -9 -4 Z" fill="${ink}"/>` +
        `<path d="M 9 -4 A 7 7 0 0 0 23 -4 Z" fill="${ink}"/>` +
        `<path d="M -25 -5 L -7 -5" fill="none" stroke="${ink}" stroke-width="4.6" stroke-linecap="round"/>` +
        `<path d="M 7 -5 L 25 -5" fill="none" stroke="${ink}" stroke-width="4.6" stroke-linecap="round"/>` +
        `<ellipse cx="0" cy="16" rx="5.0" ry="4.4" fill="${ink}"/>` +
        `<text x="38" y="-34" font-family="Bricolage Grotesque, Pretendard, sans-serif" font-size="18" font-weight="900" fill="#F1F6F5" stroke="${ink}" stroke-width="4.5" paint-order="stroke">z</text>` +
        `<text x="51" y="-48" font-family="Bricolage Grotesque, Pretendard, sans-serif" font-size="25" font-weight="900" fill="#7BE0C3" stroke="${ink}" stroke-width="5" paint-order="stroke">Z</text>`
      );
    case 'focused':
      return (
        `<path d="M -24 -16 L -8 -12" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/>` +
        `<path d="M 8 -12 L 24 -16" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/>` +
        (blink ? blinkEyes : stdEyes(0, 0, 5.8, 7.2)) +
        `<path d="M -9 15 Q 2 19 11 13" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/>`
      );
    case 'proud':
      return (
        cheek(0.7) +
        `<path d="M -23 -5 Q -16 3 -9 -5" fill="none" stroke="${ink}" stroke-width="4.8" stroke-linecap="round"/>` +
        `<path d="M 9 -5 Q 16 3 23 -5" fill="none" stroke="${ink}" stroke-width="4.8" stroke-linecap="round"/>` +
        `<path d="M -11 12 Q 0 23 11 12" fill="none" stroke="${ink}" stroke-width="4.4" stroke-linecap="round"/>` +
        `<path d="M 45 -52 L 48 -44 L 56 -41 L 48 -38 L 45 -30 L 42 -38 L 34 -41 L 42 -44 Z" fill="#7BE0C3" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`
      );
    case 'neutral':
    default:
      return (
        cheek(0.45) +
        (blink ? blinkEyes : stdEyes(0, 0, 6.2, 8.0)) +
        `<path d="M -9 14 Q 0 21 9 14" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round"/>`
      );
  }
};

/* ---------- 순수 결정적 모션 평가기 (DOT_MOTION, u in [0..1]) ---------- */
const DOT_MOTION = {
  // 1. 튀어 등장: 낙하 스트래치 -> 바닥 스쿼시 -> 2단 탄성 바운스
  bounce_in(u, opts = {}) {
    u = clamp01(u);
    const dropH = opts.dropH !== undefined ? opts.dropH : 340;
    const opacity = clamp01(u / 0.10);
    if (u < 0.34) {
      const k = u / 0.34;
      const dy = lerp(-dropH, 0, k * k);
      const sx = lerp(0.86, 0.78, k);
      const sy = lerp(1.16, 1.28, k);
      return { dx: 0, dy, sx, sy, rot: 0, opacity, lookY: 5, expr: opts.expr || 'excited' };
    }
    if (u < 0.48) {
      const k = (u - 0.34) / 0.14;
      const sq = Math.sin(k * Math.PI);
      return { dx: 0, dy: sq * 6, sx: 1 + 0.38 * sq, sy: 1 - 0.32 * sq, rot: 0, opacity: 1, lookY: 2, expr: opts.expr || 'happy' };
    }
    if (u < 0.74) {
      const k = (u - 0.48) / 0.26;
      const arc = Math.sin(k * Math.PI);
      const dy = -dropH * 0.28 * arc;
      const st2 = arc * 0.14;
      return { dx: 0, dy, sx: 1 - st2 * 0.7, sy: 1 + st2, rot: Math.sin(k * Math.PI) * -5, opacity: 1, lookY: -2, expr: opts.expr || 'happy' };
    }
    const k = (u - 0.74) / 0.26;
    const damp = Math.exp(-4.5 * k) * Math.sin(k * Math.PI * 2.0);
    return { dx: 0, dy: Math.max(0, damp * 4), sx: 1 + 0.16 * damp, sy: 1 - 0.14 * damp, rot: 0, opacity: 1, expr: opts.settleExpr || 'neutral' };
  },

  // 2. 굴러 들어오기: 이동 거리 비례 회전 + 정지 시 탄성 스쿼시
  roll_in(u, opts = {}) {
    u = clamp01(u);
    const fromDx = opts.fromDx !== undefined ? opts.fromDx : -420;
    const radius = opts.radius || 56;
    const opacity = clamp01(u / 0.12);
    if (u < 0.80) {
      const k = EASE.surface(u / 0.80);
      const dx = lerp(fromDx, 0, k);
      const traveled = dx - fromDx;
      const rot = (traveled / radius) * (180 / Math.PI);
      const speed = 1 - k;
      return { dx, dy: 0, sx: 1 + 0.08 * speed, sy: 1 - 0.06 * speed, rot, opacity, lookX: fromDx < 0 ? 6 : -6, expr: opts.expr || 'happy' };
    }
    const k = (u - 0.80) / 0.20;
    const damp = Math.sin(k * Math.PI) * (1 - k * 0.4);
    const dir = fromDx < 0 ? 1 : -1;
    return { dx: dir * damp * 14, dy: 0, sx: 1 - 0.14 * damp, sy: 1 + 0.12 * damp, rot: dir * damp * 10, opacity: 1, lookX: dir * 3, expr: opts.settleExpr || 'wink' };
  },

  // 3. 가리키기: 대상 방향 기울임 + 미니 화살표 꼬리 돌출 + 시선 고정
  point(u, opts = {}) {
    u = clamp01(u);
    const angle = opts.angle !== undefined ? opts.angle : -150;
    const rad = (angle * Math.PI) / 180;
    const enter = EASE.bouncy(clamp01(u / 0.28));
    const exit = u > 0.86 ? 1 - EASE.power2In((u - 0.86) / 0.14) : 1;
    const amt = enter * exit;
    const pulse = u > 0.28 && u <= 0.86 ? Math.sin((u - 0.28) * Math.PI * 4) * 5 : 0;
    return {
      dx: Math.cos(rad) * (12 * amt + pulse * 0.5),
      dy: Math.sin(rad) * (8 * amt + pulse * 0.3),
      sx: 1 + 0.06 * amt,
      sy: 1 - 0.05 * amt,
      rot: Math.cos(rad) * 8 * amt,
      lookX: Math.cos(rad) * 11 * amt,
      lookY: Math.sin(rad) * 8 * amt,
      pointerAngle: angle,
      pointerLen: amt * (1 + pulse * 0.025),
      expr: opts.expr || 'focused',
    };
  },

  // 4. 밑줄 긋기: (x0,y0) -> (x1,y1) 속도 스트래치 이동 + trailU 반환
  underline(u, opts = {}) {
    u = clamp01(u);
    const x0 = opts.x0 || 0, y0 = opts.y0 || 0;
    const x1 = opts.x1 !== undefined ? opts.x1 : 520;
    const y1 = opts.y1 !== undefined ? opts.y1 : y0;
    const k = EASE.camera(u);
    const vel = Math.sin(u * Math.PI);
    const dx = lerp(x0, x1, k);
    const dy = lerp(y0, y1, k) - vel * 6;
    const dir = x1 >= x0 ? 1 : -1;
    return {
      dx,
      dy,
      sx: 1 + 0.26 * vel,
      sy: 1 - 0.20 * vel,
      rot: dir * 10 * vel,
      lookX: dir * 10 * vel,
      lookY: 4 * vel,
      trailU: k,
      expr: opts.expr || 'excited',
    };
  },

  // 5. 카드 밀기: 예비 후퇴 -> 밀기 접촉 스쿼시 -> 카드 연동 이동 -> 반동 복귀
  push_card(u, opts = {}) {
    u = clamp01(u);
    const dist = opts.dist !== undefined ? opts.dist : 320;
    const dir = dist >= 0 ? 1 : -1;
    if (u < 0.20) {
      // 예비 동작 (뒤로 힘 모으기)
      const k = EASE.power2InOut(u / 0.20);
      return {
        dx: -dir * 28 * k,
        dy: 4 * k,
        sx: 1 + 0.14 * k,
        sy: 1 - 0.12 * k,
        rot: -dir * 12 * k,
        lookX: dir * 8,
        pushSide: 0,
        cardDx: 0,
        expr: 'focused',
      };
    }
    if (u < 0.78) {
      // 힘껏 밀어 이동 (카드와 완전 동기화)
      const k = EASE.power2InOut((u - 0.20) / 0.58);
      const effort = Math.sin(((u - 0.20) / 0.58) * Math.PI);
      const wobble = Math.sin((u - 0.20) * 28) * 2.2 * effort;
      const cardDx = lerp(0, dist, k);
      return {
        dx: cardDx + dir * 6 * effort,
        dy: wobble,
        sx: 1 - 0.16 * effort,
        sy: 1 + 0.14 * effort,
        rot: dir * 16 * effort,
        lookX: dir * 11,
        lookY: -1,
        pushSide: dir,
        cardDx,
        expr: effort > 0.55 ? 'worried' : 'focused',
      };
    }
    // 밀기 완료 후 안도 반동
    const k = (u - 0.78) / 0.22;
    const bounce = Math.sin(k * Math.PI) * (1 - k * 0.3);
    return {
      dx: dist - dir * 18 * EASE.surface(k),
      dy: -10 * bounce,
      sx: 1 + 0.10 * bounce,
      sy: 1 - 0.08 * bounce,
      rot: -dir * 6 * bounce,
      lookX: dir * 4,
      pushSide: 0,
      cardDx: dist,
      expr: 'proud',
    };
  },

  // 6. 카드 위 점프: 웅크림 -> 포물선 도약 -> 착지 스쿼시 + 카드 반동(cardDip)
  jump_on_card(u, opts = {}) {
    u = clamp01(u);
    const x0 = opts.x0 || 0, y0 = opts.y0 || 0;
    const x1 = opts.x1 !== undefined ? opts.x1 : 220;
    const y1 = opts.y1 !== undefined ? opts.y1 : -160;
    const arcH = opts.arcH !== undefined ? opts.arcH : 150;
    if (u < 0.20) {
      const k = EASE.power2InOut(u / 0.20);
      return { dx: x0, dy: y0 + 10 * k, sx: 1 + 0.28 * k, sy: 1 - 0.26 * k, rot: 0, lookX: (x1 >= x0 ? 8 : -8) * k, lookY: -6 * k, cardDip: 0, expr: 'focused' };
    }
    if (u < 0.76) {
      const k = (u - 0.20) / 0.56;
      const dx = lerp(x0, x1, k);
      const dy = lerp(y0, y1, k) - Math.sin(k * Math.PI) * arcH;
      const air = Math.sin(k * Math.PI);
      const dir = x1 >= x0 ? 1 : -1;
      return {
        dx,
        dy,
        sx: 1 - 0.18 * air,
        sy: 1 + 0.22 * air,
        rot: dir * lerp(-16, 14, k),
        lookX: dir * 6,
        lookY: lerp(-8, 6, k),
        cardDip: 0,
        expr: 'excited',
      };
    }
    const k = (u - 0.76) / 0.24;
    const sq = Math.exp(-3.5 * k) * Math.sin(k * Math.PI * 1.6);
    const cardDip = Math.max(0, sq) * 9;
    return {
      dx: x1,
      dy: y1 + cardDip,
      sx: 1 + 0.28 * sq,
      sy: 1 - 0.24 * sq,
      rot: 0,
      lookX: 0,
      lookY: 0,
      cardDip,
      expr: 'happy',
    };
  },

  // 7. 확대돼 화면 전환(아이리스): 예비 수축 -> 기하급수 풀스크린 확대 -> 수축/복귀
  iris_transition(u, opts = {}) {
    u = clamp01(u);
    const maxScale = opts.maxScale || 44;
    if (u < 0.18) {
      const k = EASE.power2InOut(u / 0.18);
      return { dx: 0, dy: 0, sx: 1 + 0.18 * k, sy: 1 - 0.18 * k, scale: lerp(1, 0.74, k), rot: 0, faceOpacity: 1, expr: 'wink' };
    }
    if (u < 0.62) {
      const k = EASE.power2In((u - 0.18) / 0.44);
      const scale = Math.pow(maxScale, k) * lerp(0.74, 1, clamp01(k * 2.5));
      return { dx: 0, dy: 0, sx: 1, sy: 1, scale, rot: 0, faceOpacity: clamp01(1 - k * 2.4), expr: 'excited' };
    }
    const k = EASE.surface((u - 0.62) / 0.38);
    const scale = Math.pow(maxScale, 1 - k);
    return { dx: 0, dy: 0, sx: 1, sy: 1, scale: Math.max(0.01, scale), rot: 0, faceOpacity: clamp01((k - 0.55) / 0.35), expr: 'happy' };
  },

  // 8. 끄덕이기: 2회 경쾌한 수직 끄덕임 + 스쿼시
  nod(u, opts = {}) {
    u = clamp01(u);
    const beats = opts.beats || 2;
    const ph = Math.sin(u * Math.PI * beats * 2);
    const env = Math.sin(u * Math.PI);
    const dip = Math.max(0, ph) * env;
    return {
      dx: 0,
      dy: dip * 14,
      sx: 1 + 0.14 * dip,
      sy: 1 - 0.14 * dip,
      rot: dip * 4,
      lookY: dip * 7,
      expr: opts.expr || 'happy',
    };
  },

  // 9. 고개 젓기: 좌우 3회 단호한 젓기
  shake(u, opts = {}) {
    u = clamp01(u);
    const beats = opts.beats || 2.5;
    const env = Math.sin(u * Math.PI);
    const sw = Math.sin(u * Math.PI * beats * 2) * env;
    return {
      dx: sw * 16,
      dy: 0,
      sx: 1 - Math.abs(sw) * 0.05,
      sy: 1 + Math.abs(sw) * 0.04,
      rot: sw * 11,
      lookX: sw * 9,
      expr: opts.expr || 'worried',
    };
  },
};

/**
 * SVG/DOM 벡터 진행자 점(Dot) 캐릭터 생성기
 * - 반환 API: pose(name, extra), renderState(st), say(text, opts), attachUnderline(svg, d, opts), play(segments)
 * - 결정적 seek(t) 계약 100% 준수 (CSS keyframe / RAF / Timer 미사용)
 */
const makeDotHost = (parent, opts = {}) => {
  const size = opts.size || 116;
  const radiusPx = size * 0.42;
  const color = opts.color || '#F26430';
  const colorHi = opts.colorHi || '#FF8D57';
  const colorLo = opts.colorLo || '#D44517';
  const stroke = opts.stroke || '#10202C';
  const z = opts.z !== undefined ? opts.z : 56;
  const showShadow = opts.shadow !== false;
  const gradId = 'dotGrad_' + (uid++);

  const hostParent = typeof parent === 'string' ? $(parent) : parent;
  const root = mk(hostParent, 'dot-host-root', '', `z-index:${z};`);
  const sh = showShadow
    ? mk(root, 'dot-host-shadow', '', `width:${Math.round(size * 0.72)}px;height:${Math.round(size * 0.19)}px;margin-left:${-Math.round(size * 0.36)}px;margin-top:${-Math.round(size * 0.095)}px;`)
    : null;
  const irisDisk = mk(root, '', '',
    `position:absolute;left:0;top:0;border-radius:50%;background:${color};border:8px solid ${stroke};pointer-events:none;visibility:hidden;transform:translate(-50%,-50%);`);

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'dot-host-body');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('viewBox', '-80 -80 160 160');
  svg.style.marginLeft = `${-size / 2}px`;
  svg.style.marginTop = `${-size / 2}px`;
  svg.innerHTML =
    `<defs>` +
    `<radialGradient id="${gradId}" cx="34%" cy="28%" r="72%">` +
    `<stop offset="0%" stop-color="${colorHi}"/>` +
    `<stop offset="56%" stop-color="${color}"/>` +
    `<stop offset="100%" stop-color="${colorLo}"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<g class="dot-pointer" opacity="0">` +
    `<path d="M 60 0 L 90 0 M 78 -11 L 92 0 L 78 11" fill="none" stroke="${stroke}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M 60 0 L 90 0 M 78 -11 L 92 0 L 78 11" fill="none" stroke="#7BE0C3" stroke-width="6.0" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g>` +
    `<g class="dot-push-nub" opacity="0">` +
    `<ellipse cx="52" cy="10" rx="11" ry="9" fill="${color}" stroke="${stroke}" stroke-width="4.2"/>` +
    `</g>` +
    `<circle class="dot-halo" cx="0" cy="0" r="57.2" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="2.4"/>` +
    `<circle class="dot-sphere" cx="0" cy="0" r="54" fill="url(#${gradId})" stroke="${stroke}" stroke-width="4.8"/>` +
    `<ellipse class="dot-sheen" cx="-18" cy="-26" rx="13" ry="6.2" transform="rotate(-28 -18 -26)" fill="rgba(255,255,255,0.28)"/>` +
    `<g class="dot-face"></g>`;
  root.appendChild(svg);

  const faceG = svg.querySelector('.dot-face');
  const ptrG = svg.querySelector('.dot-pointer');
  const nubG = svg.querySelector('.dot-push-nub');
  const haloEl = svg.querySelector('.dot-halo');
  const sheenEl = svg.querySelector('.dot-sheen');

  const bubble = mk(root, 'dot-host-say side-top', '', 'opacity:0;visibility:hidden;');

  const st = {
    x: opts.x !== undefined ? opts.x : 960,
    y: opts.y !== undefined ? opts.y : 540,
    groundY: opts.groundY !== undefined ? opts.groundY : null,
    sx: 1,
    sy: 1,
    rot: 0,
    scale: opts.scale !== undefined ? opts.scale : 1,
    opacity: opts.opacity !== undefined ? opts.opacity : 1,
    expr: opts.expression || 'neutral',
    lookX: 0,
    lookY: 0,
    pointerAngle: 0,
    pointerLen: 0,
    pushSide: 0,
    blink: false,
    faceOpacity: 1,
  };
  let lastFaceKey = '';
  let bubbleCfg = { text: '', visible: false, side: 'top', offsetX: 0, offsetY: 0, opacity: 0, scale: 1 };

  const applyBubble = () => {
    if (!bubbleCfg.visible || !bubbleCfg.text || bubbleCfg.opacity <= 0.005) {
      bubble.style.visibility = 'hidden';
      bubble.style.opacity = '0';
      return;
    }
    bubble.style.visibility = 'visible';
    bubble.style.opacity = clamp01(bubbleCfg.opacity).toFixed(3);
    if (bubble.textContent !== bubbleCfg.text) bubble.textContent = bubbleCfg.text;
    const side = bubbleCfg.side || 'top';
    bubble.className = `dot-host-say side-${side}`;
    const sc = bubbleCfg.scale !== undefined ? bubbleCfg.scale : 1;
    const gap = Math.round(size * 0.56 * st.scale) + 18;
    let tx = st.x + (bubbleCfg.offsetX || 0);
    let ty = st.y + (bubbleCfg.offsetY || 0);
    let anchor = 'translate(-50%, -100%)';
    if (side === 'top') {
      ty -= gap;
      anchor = 'translate(-50%, -100%)';
    } else if (side === 'top-left') {
      tx += 18;
      ty -= gap;
      anchor = 'translate(-85%, -100%)';
    } else if (side === 'top-right') {
      tx -= 18;
      ty -= gap;
      anchor = 'translate(-15%, -100%)';
    } else if (side === 'left') {
      tx -= gap;
      anchor = 'translate(-100%, -50%)';
    } else if (side === 'right') {
      tx += gap;
      anchor = 'translate(0%, -50%)';
    }
    bubble.style.left = `${tx.toFixed(1)}px`;
    bubble.style.top = `${ty.toFixed(1)}px`;
    bubble.style.transform = `${anchor} scale(${sc.toFixed(4)})`;
  };

  const apply = () => {
    root.style.opacity = clamp01(st.opacity).toFixed(3);
    const sx = st.sx * st.scale;
    const sy = st.sy * st.scale;
    const isIris = st.scale > 2.2;
    if (isIris) {
      // 대형 아이리스 확대 시 블러 없는 선명한 벡터 원형 디스크로 전환
      const d = Math.round(size * 0.675 * st.scale);
      irisDisk.style.visibility = 'visible';
      irisDisk.style.left = `${st.x.toFixed(1)}px`;
      irisDisk.style.top = `${st.y.toFixed(1)}px`;
      irisDisk.style.width = `${d}px`;
      irisDisk.style.height = `${d}px`;
      svg.style.visibility = 'hidden';
    } else {
      irisDisk.style.visibility = 'hidden';
      svg.style.visibility = 'visible';
      svg.style.transformOrigin = st.scale > 1.7 ? '50% 50%' : '50% 85%';
      svg.style.transform =
        `translate3d(${st.x.toFixed(1)}px,${st.y.toFixed(1)}px,0) ` +
        `rotate(${st.rot.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    }

    // 표정 SVG 갱신 (변경 시에만 DOM 패치)
    const fKey = `${st.expr}|${st.blink ? 1 : 0}`;
    if (fKey !== lastFaceKey) {
      faceG.innerHTML = DOT_FACE_SVG(st.expr, st.blink);
      lastFaceKey = fKey;
    }
    faceG.setAttribute('transform', `translate(${st.lookX.toFixed(2)},${st.lookY.toFixed(2)})`);
    faceG.setAttribute('opacity', clamp01(st.faceOpacity).toFixed(3));
    sheenEl.setAttribute('opacity', (st.scale > 3 ? 0 : 0.28).toFixed(3));
    haloEl.setAttribute('opacity', (st.scale > 3 ? 0 : 1).toFixed(3));

    // 가리키기 꼬리 화살표
    if (st.pointerLen > 0.01) {
      ptrG.setAttribute('opacity', clamp01(st.pointerLen).toFixed(3));
      const pSc = 0.65 + 0.35 * st.pointerLen;
      ptrG.setAttribute('transform', `rotate(${st.pointerAngle.toFixed(2)}) scale(${pSc.toFixed(3)})`);
    } else {
      ptrG.setAttribute('opacity', '0');
    }

    // 카드 밀기 미니 접촉 범퍼
    if (st.pushSide) {
      nubG.setAttribute('opacity', '1');
      nubG.setAttribute('transform', st.pushSide < 0 ? 'scale(-1,1)' : 'scale(1,1)');
    } else {
      nubG.setAttribute('opacity', '0');
    }

    // 접지 그림자 (높이에 따라 자동 축소·연해짐)
    if (sh) {
      const gY = st.groundY !== null ? st.groundY : (st.y + radiusPx * st.scale);
      const heightAbove = Math.max(0, gY - (st.y + radiusPx * st.scale));
      const airFactor = clamp01(1 - heightAbove / 360);
      const shScaleX = (0.45 + 0.55 * airFactor) * st.sx * Math.min(1.6, st.scale);
      const shScaleY = (0.50 + 0.50 * airFactor) * Math.min(1.4, st.scale);
      const shOp = st.scale > 2.2 ? 0 : (0.12 + 0.88 * airFactor);
      sh.style.opacity = shOp.toFixed(3);
      sh.style.transform = `translate3d(${st.x.toFixed(1)}px,${gY.toFixed(1)}px,0) scale(${shScaleX.toFixed(3)},${shScaleY.toFixed(3)})`;
    }

    applyBubble();
  };

  const api = {
    el: root,
    svg,
    bubble,
    shadow: sh,
    size,
    state: st,

    pose(exprName = 'neutral', extra = {}) {
      st.expr = DOT_EXPRESSIONS[exprName] ? exprName : 'neutral';
      Object.assign(st, extra);
      apply();
      return api;
    },

    renderState(next = {}) {
      if (next.breathT !== undefined) {
        const b = Math.sin(next.breathT * 2.6);
        next.sx = (next.sx !== undefined ? next.sx : 1) * (1 + b * 0.022);
        next.sy = (next.sy !== undefined ? next.sy : 1) * (1 - b * 0.022);
      }
      if (next.autoBlinkT !== undefined && next.blink === undefined) {
        const cyc = next.autoBlinkT % 3.4;
        next.blink = cyc > 3.24 && cyc < 3.36;
      }
      Object.assign(st, next);
      apply();
      return api;
    },

    // 즉시 표시 또는 (t0, t1 지정 시) 결정적 타임라인 큐 자동 등록
    say(text, sayOpts = {}) {
      if (sayOpts.t0 !== undefined && sayOpts.t1 !== undefined) {
        const t0 = sayOpts.t0;
        const t1 = sayOpts.t1;
        const side = sayOpts.side || 'top';
        const ox = sayOpts.offsetX || 0;
        const oy = sayOpts.offsetY || 0;
        onFrame(t => {
          if (t < t0 || t > t1 + 0.25) return;
          if (t >= t1) {
            const ex = 1 - prog(t, t1, t1 + 0.22, 'power2In');
            bubbleCfg = { text, visible: ex > 0.02, side, offsetX: ox, offsetY: oy, opacity: ex, scale: lerp(0.86, 1, ex) };
          } else {
            const en = prog(t, t0, t0 + 0.34, 'bouncy');
            const op = clamp01((t - t0) / 0.14);
            bubbleCfg = { text, visible: true, side, offsetX: ox, offsetY: oy, opacity: op, scale: lerp(0.76, 1, en) };
          }
          applyBubble();
        });
        return api;
      }
      bubbleCfg = Object.assign({}, bubbleCfg, {
        text: text || '',
        visible: sayOpts.visible !== undefined ? sayOpts.visible : Boolean(text),
        side: sayOpts.side || bubbleCfg.side || 'top',
        offsetX: sayOpts.offsetX !== undefined ? sayOpts.offsetX : 0,
        offsetY: sayOpts.offsetY !== undefined ? sayOpts.offsetY : 0,
        opacity: sayOpts.opacity !== undefined ? sayOpts.opacity : (text ? 1 : 0),
        scale: sayOpts.scale !== undefined ? sayOpts.scale : 1,
      });
      applyBubble();
      return api;
    },

    attachUnderline(parentSvg, d, uOpts = {}) {
      const p = svgPath(parentSvg, d, uOpts.color || '#F26430', uOpts.width || 9);
      return p;
    },
  };

  apply();
  return api;
};

/* ---------- 결정적 시크 계약 (render_sw.mjs 연동) ---------- */
window.__duration = DUR;
window.__seek = t => {
  const tt = Math.max(0, Math.min(DUR, Number(t) || 0));
  for (let i = 0; i < updaters.length; i++) updaters[i](tt);
};
window.__events = () => events;
