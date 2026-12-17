/**
 * 자와 컴퍼스로 그린 듯한 선 글자(SVG) — "X에서 고른 글" 페이지의 글 번호와 큰 제목에 써요.
 * 글꼴이 아니라 여기서 직접 정한 좌표예요.
 *
 * 글자 하나는 조각(볼록 다각형, 고리)을 겹친 것이에요. 조각마다 선을 먼저 긋고 종이색으로 속을 덮으면
 * 겹친 안쪽 선은 사라지고 바깥 선만 남아요. 그 위에 모서리 연장선, 중심표, 보조 원을 얹어요.
 *
 * 글자를 더하려면 GLYPHS 에 [폭, 조각 목록]을 넣어요. 높이는 100, 획 두께는 21 안팎이에요.
 */
const round = (n) => +n.toFixed(2);
const rad = (deg) => (deg * Math.PI) / 180;

const poly = (pts) => ({ t: "poly", pts });
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
/** 고리. 각도는 오른쪽이 0이고 시계 방향으로 커져요 */
const ring = (cx, cy, R, r, a0 = 0, a1 = 360) => ({ t: "ring", cx, cy, R, r, a0, a1 });

const S = 21;
const GLYPHS = {
  A: [92, [poly([[0, 100], [23, 100], [57, 0], [35, 0]]), poly([[92, 100], [69, 100], [35, 0], [57, 0]]), rect(21, 61, 50, 18)]],
  B: [80, [rect(0, 0, S, 100), rect(0, 0, 48, 19), rect(0, 39, 48, 19), rect(0, 81, 48, 19), ring(48, 29, 29, 10, 270, 450), ring(48, 69.5, 30.5, 11.5, 270, 450)]],
  C: [88, [ring(50, 50, 50, 29, 42, 318)]],
  D: [88, [rect(0, 0, S, 100), rect(0, 0, 40, 20), rect(0, 80, 40, 20), ring(38, 50, 50, 30, 270, 450)]],
  E: [70, [rect(0, 0, S, 100), rect(0, 0, 70, 19), rect(0, 40.5, 60, 19), rect(0, 81, 70, 19)]],
  F: [68, [rect(0, 0, S, 100), rect(0, 0, 68, 19), rect(0, 42, 58, 19)]],
  G: [92, [ring(50, 50, 50, 29, 0, 318), rect(56, 46, 44, 18)]],
  H: [84, [rect(0, 0, S, 100), rect(63, 0, S, 100), rect(0, 40.5, 84, 19)]],
  0: [76, [ring(38, 38, 38, 17, 180, 360), ring(38, 62, 38, 17, 0, 180), rect(0, 37, S, 26), rect(55, 37, S, 26)]],
  1: [62, [rect(22, 0, S, 100), poly([[22, 0], [43, 0], [43, 14], [0, 40], [0, 17]]), rect(0, 81, 64, 19)]],
  2: [76, [ring(38, 31, 31, 11, 188, 400), poly([[46.4, 38.1], [61.75, 50.9], [30, 88], [5, 88]]), rect(0, 81, 76, 19)]],
  3: [74, [ring(38, 28.5, 28.5, 10, 200, 450), ring(40, 69.25, 30.75, 12.25, 270, 515), rect(21, 38.5, 18.5, 18.5)]],
  4: [86, [poly([[42, 0], [66, 0], [24, 66], [0, 66]]), rect(46, 0, S, 100), rect(0, 62, 86, 19)]],
  5: [76, [rect(8, 0, 62, 19), rect(8, 0, 20, 52), ring(39, 67, 33, 13, 218, 515)]],
  6: [78, [ring(39, 66, 34, 14), poly([[43, 0], [67, 0], [31, 52], [8, 52]])]],
  7: [72, [rect(0, 0, 72, 19), poly([[49, 0], [72, 0], [35, 100], [12, 100]])]],
  8: [72, [ring(36, 28, 28, 9.5), ring(36, 68, 32, 12)]],
  9: [78, [ring(39, 34, 34, 14), poly([[35, 100], [11, 100], [47, 48], [70, 48]])]],
};

/** 큰 제목 "X에서 고른 글"의 글자. H 는 글자 높이, v 는 세로획, h 는 가로획 두께 */
const WORD = {
  X: (H, v) => [82, [poly([[0, 0], [v + 5, 0], [82, H], [77 - v, H]]), poly([[82, 0], [77 - v, 0], [0, H], [v + 5, H]])]],
  에: (H, v, h) => {
    const R = 25, y = H / 2, s = Math.max(0, H * 0.2 - R * 0.5);
    return [100, [ring(R, y - s, R, R - v, 180, 360), ring(R, y + s, R, R - v, 0, 180), rect(0, y - s - 0.5, v, 2 * s + 1), rect(2 * R - v, y - s - 0.5, v, 2 * s + 1), rect(54, y - h / 2, 14, h), rect(65, H * 0.03, v, H * 0.94), rect(100 - v, 0, v, H)]];
  },
  서: (H, v, h) => [100, [poly([[22, H * 0.1], [23 + v, H * 0.1], [v + 1, H * 0.9], [0, H * 0.9]]), poly([[22, H * 0.1], [23 + v, H * 0.1], [58, H * 0.9], [57 - v, H * 0.9]]), rect(62, H * 0.46 - h / 2, 28, h), rect(100 - v, 0, v, H)]],
  고: (H, v, h) => [100, [rect(9, H * 0.05, 82, h), rect(91 - v, H * 0.05, v, H * 0.52), rect(50 - v / 2, H * 0.5, v, H * 0.48), rect(0, H - h, 100, h)]],
  른: (H, v, h) => {
    const a = h * 0.86, z = H * 0.47, m = (z - a) / 2;
    return [100, [rect(10, 0, 80, a), rect(10, m, 80, a), rect(10, z - a, 80, a), rect(90 - v, 0, v, m + a), rect(10, m, v, z - m), rect(0, H * 0.57, 100, a), rect(10, H * 0.74, v, H * 0.26), rect(10, H - a, 80, a)]];
  },
  글: (H, v, h) => {
    const a = h * 0.86, o = H * 0.53, z = H * 0.47, m = (z - a) / 2;
    return [100, [rect(10, 0, 80, a), rect(90 - v, 0, v, H * 0.29), rect(0, H * 0.355, 100, a), rect(10, o, 80, a), rect(10, o + m, 80, a), rect(10, H - a, 80, a), rect(90 - v, o, v, m + a), rect(10, o + m, v, z - m)]];
  },
};

// ---------------------------------------------------------------- 조각 → 선

const at = (s, R, deg) => [s.cx + R * Math.cos(rad(deg)), s.cy + R * Math.sin(rad(deg))];
const isFull = (s) => s.a1 - s.a0 >= 360;
const circle = (s, R) => `M${round(s.cx - R)} ${round(s.cy)}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`;

function outline(s) {
  if (s.t === "poly") return `M${s.pts.map((p) => p.map(round).join(" ")).join("L")}Z`;
  if (isFull(s)) return circle(s, s.R) + circle(s, s.r);
  const big = s.a1 - s.a0 > 180 ? 1 : 0;
  const [p, q, u, w] = [at(s, s.R, s.a0), at(s, s.R, s.a1), at(s, s.r, s.a1), at(s, s.r, s.a0)].map((x) => x.map(round).join(" "));
  return `M${p}A${s.R} ${s.R} 0 ${big} 1 ${q}L${u}A${s.r} ${s.r} 0 ${big} 0 ${w}Z`;
}

/** 점이 조각 안쪽에 있는가(가장자리는 빼고) */
function inside(s, [x, y], edge = 0.6) {
  if (s.t === "ring") {
    const d = Math.hypot(x - s.cx, y - s.cy);
    if (d > s.R - edge || d < s.r + edge) return false;
    if (isFull(s)) return true;
    let a = (Math.atan2(y - s.cy, x - s.cx) * 180) / Math.PI;
    while (a < s.a0) a += 360;
    return a < s.a1 - 2 && a > s.a0 + 2;
  }
  let side = 0;
  for (let i = 0; i < s.pts.length; i++) {
    const a = s.pts[i], b = s.pts[(i + 1) % s.pts.length];
    const c = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (Math.abs(c) < edge || (side && Math.sign(c) !== side)) return false;
    side = Math.sign(c);
  }
  return true;
}

/** 모서리 연장선(over), 중심표와 눈금(mid), 보조 원(comp) */
function marks(shapes, k, rnd) {
  const over = [], mid = [], comp = [];
  const seg = (p, d, l) => over.push(`M${round(p[0])} ${round(p[1])}l${round(d[0] * l)} ${round(d[1] * l)}`);
  const len = () => (3.5 + rnd() * 5) * k;
  const dir = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  for (const s of shapes) {
    const hidden = (p) => shapes.some((o) => o !== s && inside(o, p));
    if (s.t === "poly") {
      s.pts.forEach((p, i) => {
        if (hidden(p)) return;
        const n = s.pts.length;
        seg(p, dir(s.pts[(i + n - 1) % n], p), len());
        seg(p, dir(s.pts[(i + 1) % n], p), len());
      });
      continue;
    }
    const c = 3.2 * k;
    mid.push(`M${round(s.cx - c)} ${round(s.cy)}h${round(2 * c)}M${round(s.cx)} ${round(s.cy - c)}v${round(2 * c)}`);
    for (const a of [0, 90, 180, 270, 360, 450]) {
      if (a <= s.a0 + 4 || a >= s.a1 - 4) continue;
      for (const R of [s.R, s.r]) {
        const p = at(s, R, a);
        if (hidden(p)) continue;
        const d = [Math.cos(rad(a)), Math.sin(rad(a))], t = 2.4 * k;
        mid.push(`M${round(p[0] - d[0] * t)} ${round(p[1] - d[1] * t)}l${round(d[0] * 2 * t)} ${round(d[1] * 2 * t)}`);
      }
    }
    if (isFull(s)) continue;
    comp.push(circle(s, s.R));
    for (const a of [s.a0, s.a1]) for (const R of [s.R, s.r]) {
      const p = at(s, R, a);
      if (hidden(p)) continue;
      const turn = a === s.a1 ? 1 : -1, way = R === s.R ? 1 : -1;
      seg(p, [-Math.sin(rad(a)) * turn, Math.cos(rad(a)) * turn], len());
      seg(p, [Math.cos(rad(a)) * way, Math.sin(rad(a)) * way], len() * 0.7);
    }
  }
  return { over: over.join(""), mid: mid.join(""), comp: comp.join("") };
}

function compose(items, k) {
  // 연장선 길이는 들쭉날쭉해 보이지만, 같은 글자는 빌드할 때마다 똑같이 나와요
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pad = 12;
  const w = Math.max(...items.map((i) => i.x + i.w)), h = Math.max(...items.map((i) => i.y + i.h));
  const body = items.map(({ x, y, shapes }) => {
    const m = marks(shapes, k, rnd), d = shapes.map(outline);
    return `<g transform="translate(${round(x)} ${round(y)})"><path class="g-comp" d="${m.comp}"/><path class="g-line" d="${d.join("")}"/><path class="g-over" d="${m.over}"/>${d.map((p) => `<path class="g-fill" fill-rule="evenodd" d="${p}"/>`).join("")}<path class="g-mid" d="${m.mid}"/></g>`;
  }).join("");
  const guides = [...new Set(items.flatMap((i) => [i.y, i.y + i.h]))].map((y) => `<path class="g-guide" d="M-900 ${round(y)}H2400"/>`).join("");
  return `<svg class="draft" viewBox="${-pad} ${-pad} ${round(w + 2 * pad)} ${round(h + 2 * pad)}" aria-hidden="true">${guides}${body}</svg>`;
}

export const canDraw = (text) => [...text].every((c) => GLYPHS[c]);

/** 글 번호("A3"). k 는 연장선과 중심표의 크기 */
export function draftNumber(text, k = 1) {
  let x = 0;
  return compose([...text].map((c) => {
    const [w, shapes] = GLYPHS[c];
    const item = { x, y: 0, w, h: 100, shapes };
    x += w + 13;
    return item;
  }), k);
}

/** 큰 제목. 줄마다 문자열 하나 */
export function draftTitle(lines, { H = 170, lead = 34 } = {}) {
  return compose(lines.flatMap((line, row) => {
    let x = 0;
    return [...line].flatMap((c) => {
      if (c === " ") { x += 34; return []; }
      const [w, shapes] = WORD[c](H, 13, 15);
      const item = { x, y: row * (H + lead), w, h: H, shapes };
      x += w + 15;
      return [item];
    });
  }), 1);
}
