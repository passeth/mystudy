/* =========================================================================
   Stanford CS329Z 한국어 스터디 공용 비주얼 엔진 (cs329z_engine.js)
   - v3 stage_kit.js + theme='bluegreen' + host='dot' 기반
   - 모든 애니메이션은 window.__seek(t)의 순수 결정적 함수
   - 장면 내부 요소가 내레이션 문장 템포에 맞춰 3~6초 간격으로 순차 등장/이동
   - 원본 슬라이드 캡처·로고·강사 사진 미사용, 모든 도식·표·그래프 순수 SVG/DOM 렌더
   ========================================================================= */
(() => {
  const T = applyStageTheme('bluegreen');
  const SPEC = window.CS329Z_SPEC;
  if (!SPEC) throw new Error('window.CS329Z_SPEC is required');

  const stage = $('#stage');
  const hudLeft = $('#hud-left');
  const hudPill = $('#hud-pill');
  const progFill = $('#hud-prog-fill');
  const oldDot = $('#accent-dot');
  if (oldDot) oldDot.style.display = 'none';

  const SESSION = EP.session || SPEC.session || 'Z01';
  const CORNER_LABEL = `Stanford CS329Z 한국어 스터디 · ${SESSION}`;

  // 다섯 부품 / 세 층 공용 고정 컬러 팔레트
  const PAL = {
    deep: '#0B2E4E',
    ocean: '#0E4D8B',
    forest: '#14453D',
    teal: '#145E63',
    slate: '#0E2233',
    accent: '#0D9488',
    mint: '#7BE0C3',
    sky: '#9DD3EE',
    ice: '#D8EEF7',
    sage: '#C4E4D4',
    seafoam: '#BBE6DF',
    paper: '#F1F6F5',
    ink: '#10202C',
    muted: '#334E5E',
    coral: '#F26430',
    green: '#15803D',
  };

  // 배경 팔레트 순환 (어두운/밝은 블루·그린 리듬 교차, 핑크/노랑/보라 없음)
  const ROOM_PRESETS = {
    deep:   { wall: PAL.deep,   floor: T.floorSand,  dark: true },
    ice:    { wall: PAL.ice,    floor: PAL.paper,    dark: false },
    forest: { wall: PAL.forest, floor: T.floorMist,  dark: true },
    mint:   { wall: '#B6E6D9',  floor: PAL.paper,    dark: false },
    ocean:  { wall: PAL.ocean,  floor: T.floorSand,  dark: true },
    sky:    { wall: PAL.sky,    floor: PAL.paper,    dark: false },
    teal:   { wall: PAL.teal,   floor: T.floorMist,  dark: true },
    sage:   { wall: PAL.sage,   floor: PAL.paper,    dark: false },
    slate:  { wall: PAL.slate,  floor: T.floorSlate, dark: true },
  };
  const DEFAULT_CYCLE = ['ice', 'forest', 'mint', 'deep', 'sky', 'teal', 'sage', 'ocean'];

  const cueAt = (scId, kw, fallbackFrac = 0.25) => {
    const s = SC[scId];
    if (!s) return 0;
    if (kw && s.words && s.words.length) {
      const m = s.words.find(w => (w.r && w.r.includes(kw)) || (w.d && w.d.includes(kw)));
      if (m) return m.t;
    }
    return s.vo + s.adur * clamp01(fallbackFrac);
  };

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // HUD 설정 (좌상단 스터디 표기 + 우상단 챕터 알약)
  if (hudLeft) {
    hudLeft.style.visibility = 'visible';
    hudLeft.innerHTML = `<span class="hud-dot" style="background:${PAL.coral};"></span><span style="font-size:19px;font-weight:800;">${esc(CORNER_LABEL)}</span>`;
  }

  const endStart = C.endcard_start || (DUR - (EP.endcard_dur || 5.8));
  const openDur = C.opening_dur || EP.opening_dur || 4.4;

  // 각 장면 방 설정 및 HUD/Dot 타임라인 수집
  const HUD_SEG = [[0, true, '']];
  const DOT_TRACK = [];

  // =========================================================================
  // 1. 오프닝 카드 (0 .. openDur)
  // =========================================================================
  const rOpen = makeRoom(PAL.deep, T.floorSand, 24, 10);
  const opInner = mk(rOpen, '', '', 'position:absolute;inset:0;');
  const opBadge = mk(opInner, 'hm-pill acc', SPEC.lectureBadge || `STANFORD CS329Z · LECTURE 01 · ${SESSION}`,
    'left:96px;top:124px;font-size:21px;padding:9px 26px;border-color:#7BE0C3;letter-spacing:0.04em;');
  const titleSize = (EP.title || '').length > 26 ? 68 : 78;
  const opTitle = mk(opInner, 'h-hero',
    `<span style="color:#F1F6F5;">${esc(EP.title || SPEC.title)}</span>`,
    `position:absolute;left:96px;top:210px;max-width:1180px;font-size:${titleSize}px;line-height:1.18;letter-spacing:-0.03em;white-space:normal;word-break:keep-all;`);
  const opSub = mk(opInner, 'body-l', esc(EP.subtitle || SPEC.subtitle || ''),
    'position:absolute;left:100px;top:430px;max-width:1160px;color:#7BE0C3;font-weight:700;font-size:34px;white-space:normal;line-height:1.35;');

  const opPills = SPEC.openingHighlights || [
    '01 · 원문 슬라이드 구조 재해석',
    '02 · 블루·그린 벡터 도식 & 점 진행자',
    '03 · 한 줄 정리까지 핵심 완주',
  ];
  const opCard = mk(opInner, '',
    `<div class="mono" style="font-size:16px;color:#0D9488;margin-bottom:10px;letter-spacing:0.06em;">KEY ROADMAP · ${SESSION}</div>` +
    opPills.map((p, idx) => {
      const bgs = [PAL.ocean, PAL.accent, PAL.ink];
      const fgs = [PAL.paper, PAL.paper, PAL.mint];
      return `<div style="background:${bgs[idx % 3]};color:${fgs[idx % 3]};padding:10px 16px;border-radius:12px;font-weight:800;font-size:20px;margin-bottom:${idx < 2 ? 8 : 0}px;">${esc(p)}</div>`;
    }).join(''),
    'position:absolute;left:96px;top:548px;width:540px;background:#F1F6F5;border:2.5px solid #10202C;border-radius:22px;padding:18px 20px;box-shadow:0 20px 38px -14px rgba(5,16,28,0.48);');

  animPop(opBadge, 0.22, 0.50, 24, 'bouncy', 0.82);
  animReveal(opTitle, 0.34, 0.62, 0, 32, 'surface');
  animReveal(opSub, 0.68, 0.52, 0, 22, 'reveal');
  animPop(opCard, 0.92, 0.60, 42, 'bouncy', 0.84);
  markPop(0.50, 'open_dot');
  controlRoom(rOpen, 0, openDur + 0.08);

  const openHost = EP.host || {};
  DOT_TRACK.push({
    t0: 0,
    t1: openDur,
    groundY: 816,
    beats: [
      { at: 0.06, x: 1520, y: 748, action: openHost.opening_motion || 'bounce_in', expr: openHost.opening_expr || 'wink', say: SPEC.openingSay || `${SESSION} 시작합니다!`, saySide: 'top-left', scale: 1.32 },
      { at: 0.68, x: 1520, y: 748, action: 'nod', expr: 'happy', say: SPEC.openingSay || `${SESSION} 시작합니다!`, saySide: 'top-left', scale: 1.32 },
    ],
  });

  // =========================================================================
  // 2. 장면별 빌더 (SPEC.scenes 순회)
  // =========================================================================
  const makeHeader = (room, sc, spec, isDark) => {
    const fg = isDark ? PAL.paper : PAL.ink;
    const subCol = isDark ? PAL.sky : PAL.muted;
    const hText = spec.heading || sc.title || '';
    const hSize = hText.length > 36 ? 42 : (hText.length > 28 ? 48 : 54);
    const hTitle = mk(room, 'h-ch',
      `<span class="hash" style="color:${isDark ? PAL.mint : PAL.accent};">##</span>${esc(hText)}`,
      `position:absolute;left:96px;top:92px;max-width:1360px;color:${fg};font-size:${hSize}px;line-height:1.15;white-space:normal;`);
    animReveal(hTitle, sc.start + 0.06, 0.44, 0, 22, 'surface');

    if (spec.sub) {
      const subEl = mk(room, 'gt-line', '',
        `position:absolute;left:100px;top:164px;max-width:1440px;color:${subCol};font-size:23px;font-weight:700;white-space:normal;`);
      animReveal(subEl, sc.start + 0.25, 0.40, 0, 14, 'reveal');
      subEl.innerHTML = `<span class="gt" style="color:${isDark ? PAL.mint : PAL.accent};">&gt;</span>${esc(spec.sub)}`;
    }

    if (spec.tag) {
      const tagCls = isDark ? 'hm-pill mint' : 'hm-pill ink';
      const tg = mk(room, tagCls, esc(spec.tag),
        'right:96px;top:98px;font-size:19px;padding:8px 22px;');
      animPop(tg, sc.start + 0.18, 0.45, 16, 'bouncy', 0.84);
    }

    if (spec.footnote) {
      const fn = mk(room, '', esc(spec.footnote),
        `position:absolute;left:96px;top:848px;font-size:17px;font-weight:700;color:${isDark ? 'rgba(241,246,245,0.72)' : 'rgba(16,32,44,0.68)'};`);
      animReveal(fn, sc.vo + sc.adur * 0.15, 0.4, 0, 10, 'reveal');
    }
  };

  // 공용 타임스탬프 분배 (항목이 3~6초마다 고르게 등장)
  const itemTime = (sc, idx, total, item) => {
    if (item && item.kw) return cueAt(sc.id, item.kw, (idx + 0.4) / Math.max(1, total + 0.4));
    if (item && item.at !== undefined) return sc.vo + sc.adur * clamp01(item.at);
    const span = Math.max(3, sc.adur * 0.78);
    return sc.vo + 0.20 + (idx / Math.max(1, total)) * span;
  };

  // ---- 레이아웃 1: bubbles_checklist ----
  const buildBubblesChecklist = (room, sc, spec, isDark) => {
    const bubs = spec.bubbles || [];
    bubs.forEach((b, i) => {
      const y = 236 + i * 168;
      const x = 96 + (i % 2) * 46;
      const el = mk(room, 'hm-bub tail-l',
        (b.who ? `<div class="mono" style="font-size:16px;color:${PAL.accent};margin-bottom:4px;">${esc(b.who)}</div>` : '') +
        `<div style="font-size:28px;font-weight:900;color:${PAL.ink};">${esc(b.text)}</div>`,
        `left:${x}px;top:${y}px;width:780px;padding:18px 26px;background:${b.alert ? '#FFF4EF' : PAL.paper};border:2.5px solid ${b.alert ? PAL.coral : PAL.ink};`);
      const t0 = itemTime(sc, i, bubs.length + 1, b);
      animPop(el, t0, 0.48, 28, 'bouncy', 0.85);
      markPop(t0, `${sc.id}_b${i}`);
    });

    const list = spec.checklist || [];
    if (list.length) {
      const box = mk(room, '',
        `<div class="mono" style="font-size:17px;color:${PAL.mint};font-weight:800;margin-bottom:14px;">${esc(spec.listTitle || 'CHECKLIST')}</div>`,
        'position:absolute;left:980px;top:236px;width:720px;padding:24px 28px;background:#0B2E4E;border:3px solid #7BE0C3;border-radius:24px;box-shadow:0 20px 38px -14px rgba(0,0,0,0.42);');
      animPop(box, sc.vo + 0.35, 0.50, 26, 'bouncy', 0.88);
      list.forEach((ck, ci) => {
        const done = ck.done !== false;
        const row = mk(box, '',
          `<span class="mono" style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;background:${done ? PAL.mint : 'rgba(241,246,245,0.16)'};color:${done ? PAL.ink : PAL.paper};font-weight:900;margin-right:14px;flex-shrink:0;">${done ? '✓' : '□'}</span>` +
          `<span style="font-size:23px;font-weight:800;color:${PAL.paper};">${esc(ck.text || ck)}</span>`,
          'display:flex;align-items:center;padding:12px 14px;margin-bottom:10px;background:rgba(241,246,245,0.08);border-radius:14px;');
        const t0 = itemTime(sc, ci + 1, list.length + 1, ck);
        animPop(row, t0, 0.44, 18, 'bouncy', 0.88);
      });
    }
  };

  // ---- 레이아웃 2: strip_timeline ----
  const buildStripTimeline = (room, sc, spec, isDark) => {
    let topY = 236;
    if (spec.topBadges && spec.topBadges.length) {
      const row = mk(room, '', '', 'position:absolute;left:96px;top:224px;display:flex;gap:18px;flex-wrap:wrap;max-width:1728px;');
      spec.topBadges.forEach((b, i) => {
        const pill = mk(row, '',
          `<span class="mono" style="font-size:15px;color:${PAL.mint};margin-right:8px;">${esc(b.role || 'LABEL')}</span>` +
          `<span style="font-size:23px;font-weight:900;color:${PAL.paper};">${esc(b.name || b)}</span>`,
          'padding:11px 22px;background:#0B2E4E;border:2.5px solid #7BE0C3;border-radius:16px;box-shadow:0 10px 22px -10px rgba(0,0,0,0.38);');
        animPop(pill, sc.vo + 0.15 + i * 0.45, 0.44, 18, 'bouncy', 0.86);
      });
      topY = 316;
    }

    const items = spec.items || [];
    const n = items.length;
    const perRow = n <= 5 ? n : Math.ceil(n / 2);
    const gap = 18;
    const cardW = Math.floor((1728 - (perRow - 1) * gap) / Math.max(1, perRow));
    const cardH = n <= 5 ? 276 : 210;

    // 연결 선 SVG
    const svg = svgIn(room, 1920, 1080);
    if (n <= 5 && n > 1) {
      const ly = topY + cardH / 2;
      const p = svgPath(svg, `M 140 ${ly} L 1780 ${ly}`, isDark ? PAL.mint : PAL.ocean, 6);
      animDraw(p, sc.vo + 0.25, Math.max(1.2, sc.adur * 0.65), 'camera');
    }

    const bgSeq = [PAL.deep, PAL.ocean, PAL.accent, PAL.forest, PAL.slate];
    items.forEach((it, i) => {
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      const x = 96 + c * (cardW + gap);
      const y = topY + r * (cardH + 22);
      const active = it.active;
      const muted = it.muted;
      const bg = muted ? 'rgba(148,163,184,0.22)' : (it.color || bgSeq[i % bgSeq.length]);
      const fg = muted ? (isDark ? 'rgba(241,246,245,0.60)' : 'rgba(16,32,44,0.55)') : PAL.paper;
      const border = active ? `3.5px solid ${PAL.coral}` : (isDark ? '2.5px solid rgba(123,224,195,0.55)' : '2.5px solid #10202C');
      const el = mk(room, '',
        `<div class="mono" style="font-size:17px;font-weight:800;color:${active ? '#FFB399' : PAL.mint};margin-bottom:8px;">${esc(it.k || `0${i + 1}`)}</div>` +
        `<div style="font-size:${n > 5 ? 23 : 27}px;font-weight:900;color:${fg};line-height:1.25;margin-bottom:10px;">${esc(it.title)}</div>` +
        `<div style="font-size:${n > 5 ? 17 : 19}px;font-weight:650;color:${fg};opacity:0.90;line-height:1.42;">${esc(it.desc || '')}</div>` +
        (it.badge ? `<div class="mono" style="display:inline-block;margin-top:12px;padding:4px 12px;border-radius:999px;background:${active ? PAL.coral : 'rgba(241,246,245,0.16)'};color:${PAL.paper};font-size:15px;font-weight:800;">${esc(it.badge)}</div>` : ''),
        `position:absolute;left:${x}px;top:${y}px;width:${cardW}px;min-height:${cardH}px;padding:20px 22px;background:${bg};border:${border};border-radius:20px;box-shadow:0 16px 32px -14px rgba(8,22,34,0.38);`);
      const t0 = itemTime(sc, i, n, it);
      animPop(el, t0, 0.48, 28, 'bouncy', 0.85);
      markPop(t0, `${sc.id}_t${i}`);
    });

    if (spec.bottomBar) {
      const bb = mk(room, '',
        `<span style="color:${PAL.mint};margin-right:14px;">▸</span><span>${esc(spec.bottomBar)}</span>`,
        `position:absolute;left:96px;top:${n <= 5 ? topY + cardH + 34 : 762}px;width:1728px;padding:18px 28px;background:#0B2E4E;color:#F1F6F5;border:2.5px solid #7BE0C3;border-radius:18px;font-size:24px;font-weight:800;`);
      animPop(bb, sc.vo + sc.adur * 0.72, 0.48, 20, 'bouncy', 0.88);
    }
  };

  // ---- 레이아웃 3: bridge_compare ----
  const buildBridgeCompare = (room, sc, spec, isDark) => {
    const L = spec.left || {};
    const R = spec.right || {};
    const mkSide = (side, x, defaultBg) => {
      const box = mk(room, '',
        `<div class="mono" style="font-size:18px;color:${side.accent || PAL.mint};font-weight:800;margin-bottom:8px;">${esc(side.k || '')}</div>` +
        `<div style="font-size:34px;font-weight:900;color:${side.fg || PAL.paper};margin-bottom:18px;">${esc(side.title || '')}</div>`,
        `position:absolute;left:${x}px;top:240px;width:680px;min-height:460px;padding:28px 30px;background:${side.bg || defaultBg};border:3px solid ${isDark ? '#7BE0C3' : '#10202C'};border-radius:26px;box-shadow:0 22px 42px -16px rgba(8,22,34,0.40);`);
      const tBase = side.at !== undefined ? sc.vo + sc.adur * side.at : sc.vo + (x < 500 ? 0.25 : sc.adur * 0.34);
      animPop(box, tBase, 0.52, 34, 'bouncy', 0.86);
      (side.items || []).forEach((it, idx) => {
        const isAlert = typeof it === 'object' && it.alert;
        const txt = typeof it === 'string' ? it : it.text;
        const row = mk(box, '',
          `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${isAlert ? PAL.coral : (side.accent || PAL.mint)};margin-right:12px;flex-shrink:0;"></span>` +
          `<span>${esc(txt)}</span>`,
          `display:flex;align-items:center;padding:13px 18px;margin-bottom:10px;background:${side.itemBg || 'rgba(241,246,245,0.12)'};color:${side.fg || PAL.paper};border-radius:14px;font-size:22px;font-weight:800;`);
        animPop(row, tBase + 0.35 + idx * Math.min(2.2, (sc.adur * 0.25) / Math.max(1, (side.items || []).length)), 0.42, 16, 'bouncy', 0.90);
      });
      return box;
    };
    mkSide(L, 96, PAL.deep);
    mkSide(R, 1144, PAL.forest);

    // 중앙 다리 / 연결 배지
    const br = spec.bridge || {};
    const svg = svgIn(room, 1920, 1080);
    const p1 = svgPath(svg, 'M 780 468 L 1140 468', br.color || PAL.coral, 8);
    animDraw(p1, sc.vo + sc.adur * 0.55, 0.65, 'camera');
    const brBox = mk(room, '',
      `<div class="mono" style="font-size:15px;color:${PAL.mint};margin-bottom:4px;">${esc(br.k || 'BRIDGE')}</div>` +
      `<div style="font-size:25px;font-weight:900;color:${PAL.paper};line-height:1.28;">${esc(br.text || '↔')}</div>`,
      'position:absolute;left:806px;top:404px;width:308px;padding:18px 20px;text-align:center;background:#10202C;border:3px solid #F26430;border-radius:20px;box-shadow:0 18px 34px -12px rgba(0,0,0,0.45);z-index:20;');
    const tBr = sc.vo + sc.adur * 0.58;
    animPop(brBox, tBr, 0.50, 26, 'bouncy', 0.80);
    markPop(tBr, `${sc.id}_bridge`);

    if (spec.bottomBar) {
      const bb = mk(room, '', esc(spec.bottomBar),
        'position:absolute;left:96px;top:736px;width:1728px;padding:18px 28px;text-align:center;background:#F1F6F5;color:#10202C;border:3px solid #0D9488;border-radius:20px;font-size:25px;font-weight:900;');
      animPop(bb, sc.vo + sc.adur * 0.78, 0.48, 22, 'bouncy', 0.88);
    }
  };

  // ---- 레이아웃 4: hero_quote ----
  const buildHeroQuote = (room, sc, spec, isDark) => {
    const qBox = mk(room, '',
      (spec.eyebrow ? `<div class="mono" style="font-size:19px;color:${PAL.mint};margin-bottom:12px;">${esc(spec.eyebrow)}</div>` : '') +
      `<div style="font-size:${spec.quoteSize || 54}px;font-weight:900;color:${PAL.paper};line-height:1.25;">${esc(spec.quote || '')}</div>` +
      (spec.quoteKo ? `<div style="font-size:30px;font-weight:800;color:#7BE0C3;margin-top:14px;">${esc(spec.quoteKo)}</div>` : ''),
      'position:absolute;left:96px;top:226px;width:1728px;padding:34px 40px;background:#0B2E4E;border:3px solid #7BE0C3;border-radius:26px;box-shadow:0 22px 44px -16px rgba(0,0,0,0.44);');
    animPop(qBox, sc.vo + 0.12, 0.52, 30, 'bouncy', 0.88);

    if (spec.twist) {
      const tw = mk(room, 'hm-pill spark', esc(spec.twist),
        'right:126px;top:256px;font-size:26px;padding:10px 26px;z-index:22;');
      const tTw = cueAt(sc.id, spec.twistKw, 0.55);
      animPop(tw, tTw, 0.48, 24, 'bouncy', 0.72);
      markPop(tTw, `${sc.id}_twist`);
    }

    const rows = spec.rows || [];
    rows.forEach((rw, i) => {
      const cols = [PAL.ocean, PAL.accent, PAL.forest, PAL.slate];
      const el = mk(room, '',
        `<span class="mono" style="background:#7BE0C3;color:#10202C;padding:5px 14px;border-radius:10px;font-size:20px;font-weight:900;margin-right:18px;flex-shrink:0;">${esc(rw.k || `0${i + 1}`)}</span>` +
        `<span style="font-size:26px;font-weight:900;color:#F1F6F5;">${esc(rw.text || rw)}</span>`,
        `position:absolute;left:96px;top:${474 + i * 102}px;width:1520px;display:flex;align-items:center;padding:20px 28px;background:${cols[i % 4]};border:2.5px solid #F1F6F5;border-radius:18px;box-shadow:0 14px 28px -12px rgba(0,0,0,0.36);`);
      const t0 = itemTime(sc, i, rows.length, rw);
      animPop(el, t0, 0.48, 26, 'bouncy', 0.86);
      markPop(t0, `${sc.id}_r${i}`);
    });
  };

  // ---- 레이아웃 5: cards_grid ----
  const buildCardsGrid = (room, sc, spec, isDark) => {
    const cards = spec.cards || [];
    const n = cards.length;
    const cols = spec.cols || (n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4);
    const rows = Math.ceil(n / cols);
    const gapX = 24, gapY = 22;
    const totalW = 1728;
    const cw = Math.floor((totalW - (cols - 1) * gapX) / cols);
    const ch = rows === 1 ? 450 : 254;
    const startY = 232;
    const palette = [PAL.deep, PAL.ocean, PAL.accent, PAL.forest, PAL.slate, '#155E75'];

    cards.forEach((cd, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = 96 + c * (cw + gapX);
      const y = startY + r * (ch + gapY);
      const bg = cd.light ? PAL.paper : (cd.bg || palette[i % palette.length]);
      const fg = cd.light ? PAL.ink : PAL.paper;
      const acc = cd.alert ? PAL.coral : (cd.light ? PAL.ocean : PAL.mint);
      const el = mk(room, '',
        `<div class="mono" style="font-size:17px;color:${acc};font-weight:800;margin-bottom:8px;">${esc(cd.k || cd.badge || `0${i + 1}`)}</div>` +
        `<div style="font-size:${cols >= 3 ? 27 : 31}px;font-weight:900;color:${fg};line-height:1.24;margin-bottom:12px;">${esc(cd.title)}</div>` +
        `<div style="font-size:${cols >= 3 ? 19 : 21}px;font-weight:650;color:${fg};opacity:0.92;line-height:1.44;white-space:pre-line;">${esc(cd.body || (Array.isArray(cd.points) ? cd.points.join('\n') : ''))}</div>` +
        (cd.stamp ? `<div class="mono" style="display:inline-block;margin-top:14px;padding:6px 14px;border-radius:10px;background:${cd.alert ? PAL.coral : PAL.mint};color:${cd.alert ? PAL.paper : PAL.ink};font-size:16px;font-weight:900;">${esc(cd.stamp)}</div>` : ''),
        `position:absolute;left:${x}px;top:${y}px;width:${cw}px;min-height:${ch}px;padding:24px 26px;background:${bg};border:3px solid ${cd.alert ? PAL.coral : (isDark ? 'rgba(123,224,195,0.58)' : '#10202C')};border-radius:22px;box-shadow:0 18px 34px -14px rgba(8,22,34,0.36);`);
      const t0 = itemTime(sc, i, n, cd);
      animPop(el, t0, 0.48, 28, 'bouncy', 0.85);
      markPop(t0, `${sc.id}_c${i}`);
    });

    if (spec.bottomBar) {
      const bb = mk(room, '', esc(spec.bottomBar),
        'position:absolute;left:96px;top:768px;width:1728px;padding:16px 28px;text-align:center;background:#0B2E4E;color:#7BE0C3;border:2.5px solid #7BE0C3;border-radius:18px;font-size:23px;font-weight:900;');
      animPop(bb, sc.vo + sc.adur * 0.78, 0.48, 20, 'bouncy', 0.88);
    }
  };

  // ---- 레이아웃 6: loop_cycle ----
  const buildLoopCycle = (room, sc, spec, isDark) => {
    const nodes = spec.nodes || [];
    const svg = svgIn(room, 1920, 1080);
    const cx = 560, cy = 505, rx = 310, ry = 185;
    const n = nodes.length;
    const pts = nodes.map((_, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) };
    });

    // 순환 화살표 곡선
    const ring = svgPath(svg, `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx - rx} ${cy}`,
      isDark ? PAL.mint : PAL.ocean, 7);
    animDraw(ring, sc.vo + 0.25, Math.max(1.2, sc.adur * 0.5), 'camera');

    // 중앙 라벨
    const ctr = mk(room, '',
      `<div class="mono" style="font-size:16px;color:${PAL.mint};">${esc(spec.centerK || 'LOOP')}</div>` +
      `<div style="font-size:25px;font-weight:900;color:${PAL.paper};">${esc(spec.centerTitle || '')}</div>`,
      `position:absolute;left:${cx - 130}px;top:${cy - 44}px;width:260px;padding:14px 16px;text-align:center;background:#10202C;border:2.5px solid #F26430;border-radius:18px;z-index:15;`);
    animPop(ctr, sc.vo + 0.20, 0.48, 20, 'bouncy', 0.84);

    const bgs = [PAL.deep, PAL.ocean, PAL.accent, PAL.forest, PAL.slate];
    nodes.forEach((nd, i) => {
      const w = n <= 2 ? 420 : 300;
      const el = mk(room, '',
        `<div class="mono" style="font-size:15px;color:${PAL.mint};font-weight:800;margin-bottom:4px;">${esc(nd.k || `STEP ${i + 1}`)}</div>` +
        `<div style="font-size:23px;font-weight:900;color:${PAL.paper};margin-bottom:4px;">${esc(nd.title)}</div>` +
        `<div style="font-size:17px;color:${PAL.paper};opacity:0.9;line-height:1.35;">${esc(nd.desc || '')}</div>`,
        `position:absolute;left:${Math.round(pts[i].x - w / 2)}px;top:${Math.round(pts[i].y - 62)}px;width:${w}px;padding:16px 20px;background:${nd.bg || bgs[i % bgs.length]};border:3px solid ${nd.alert ? PAL.coral : '#F1F6F5'};border-radius:20px;box-shadow:0 16px 32px -14px rgba(0,0,0,0.42);z-index:18;`);
      const t0 = itemTime(sc, i, n + 1, nd);
      animPop(el, t0, 0.48, 24, 'bouncy', 0.85);
      markPop(t0, `${sc.id}_n${i}`);
    });

    // 우측 설명 카드들
    const notes = spec.notes || [];
    notes.forEach((nt, ni) => {
      const el = mk(room, '',
        `<div class="mono" style="font-size:16px;color:${nt.alert ? PAL.coral : PAL.accent};font-weight:800;margin-bottom:6px;">${esc(nt.k || 'NOTE')}</div>` +
        `<div style="font-size:24px;font-weight:900;color:${PAL.ink};margin-bottom:6px;">${esc(nt.title)}</div>` +
        `<div style="font-size:19px;color:${PAL.muted};font-weight:700;line-height:1.42;">${esc(nt.desc || '')}</div>`,
        `position:absolute;left:1080px;top:${246 + ni * 184}px;width:744px;padding:22px 26px;background:${PAL.paper};border:3px solid ${nt.alert ? PAL.coral : PAL.ink};border-radius:22px;box-shadow:0 16px 30px -14px rgba(8,22,34,0.34);`);
      animPop(el, itemTime(sc, ni + 1, notes.length + 2, nt), 0.48, 24, 'bouncy', 0.86);
    });
  };

  // ---- 레이아웃 7: code_steps ----
  const buildCodeSteps = (room, sc, spec, isDark) => {
    const codeBox = mk(room, 'hm-code',
      `<div class="hm-code-hdr" style="display:flex;justify-content:space-between;align-items:center;">` +
      `<span>${esc(spec.codeHeader || 'TRACE / CODE')}</span>` +
      (spec.codeBadge ? `<span style="background:${spec.codeAlert ? PAL.coral : PAL.accent};color:#F1F6F5;padding:4px 12px;border-radius:999px;font-size:15px;">${esc(spec.codeBadge)}</span>` : '') +
      `</div>`,
      'left:96px;top:234px;width:960px;padding:24px 28px;');
    animPop(codeBox, sc.vo + 0.15, 0.50, 28, 'bouncy', 0.88);

    const lines = spec.lines || [];
    lines.forEach((ln, i) => {
      const isObj = typeof ln === 'object';
      const txt = isObj ? ln.text : ln;
      const hi = isObj && ln.hi;
      const err = isObj && ln.alert;
      const row = mk(codeBox, `hm-code-line ${hi ? 'hi' : ''}`,
        esc(txt),
        `font-size:21px;line-height:1.52;padding:7px 12px;margin:4px 0;${err ? 'background:rgba(242,100,48,0.22);border-left:4px solid #F26430;color:#FFD8C9;' : ''}`);
      const t0 = itemTime(sc, i, lines.length, isObj ? ln : null);
      animReveal(row, t0, 0.36, 14, 0, 'reveal');
      markTick(t0, `${sc.id}_ln${i}`);
    });

    const pins = spec.pins || [];
    pins.forEach((pn, pi) => {
      const el = mk(room, '',
        `<span class="mono" style="background:${pn.alert ? PAL.coral : PAL.accent};color:#F1F6F5;padding:5px 12px;border-radius:9px;font-size:17px;font-weight:900;margin-right:14px;flex-shrink:0;">${esc(pn.k || `0${pi + 1}`)}</span>` +
        `<div><div style="font-size:22px;font-weight:900;color:${PAL.ink};">${esc(pn.title)}</div>` +
        (pn.desc ? `<div style="font-size:17px;color:${PAL.muted};font-weight:700;margin-top:3px;">${esc(pn.desc)}</div>` : '') + `</div>`,
        `position:absolute;left:1098px;top:${234 + pi * Math.min(132, Math.floor(540 / Math.max(1, pins.length)))}px;width:726px;display:flex;align-items:center;padding:16px 22px;background:${PAL.paper};border:2.5px solid ${pn.alert ? PAL.coral : PAL.ink};border-radius:18px;box-shadow:0 14px 28px -12px rgba(8,22,34,0.32);`);
      const t0 = itemTime(sc, pi, pins.length, pn);
      animPop(el, t0, 0.46, 22, 'bouncy', 0.86);
      markPop(t0, `${sc.id}_p${pi}`);
    });
  };

  // ---- 레이아웃 8: router_hub ----
  const buildRouterHub = (room, sc, spec, isDark) => {
    const lefts = spec.left || [];
    const rights = spec.right || [];
    const hub = spec.hub || { k: 'CORE', title: 'Hub' };
    const svg = svgIn(room, 1920, 1080);

    const hubEl = mk(room, '',
      `<div class="mono" style="font-size:17px;color:${PAL.mint};font-weight:800;margin-bottom:6px;">${esc(hub.k || 'HUB')}</div>` +
      `<div style="font-size:32px;font-weight:900;color:${PAL.paper};line-height:1.22;">${esc(hub.title)}</div>` +
      (hub.desc ? `<div style="font-size:18px;color:#BBE6DF;font-weight:700;margin-top:10px;line-height:1.4;">${esc(hub.desc)}</div>` : ''),
      'position:absolute;left:724px;top:372px;width:472px;padding:28px 30px;text-align:center;background:#0B2E4E;border:4px solid #7BE0C3;border-radius:28px;box-shadow:0 24px 48px -16px rgba(0,0,0,0.48);z-index:20;');
    animPop(hubEl, sc.vo + 0.18, 0.52, 26, 'bouncy', 0.82);

    const lStep = Math.min(138, Math.floor(520 / Math.max(1, lefts.length)));
    const lStart = Math.round(490 - ((lefts.length - 1) * lStep) / 2);
    lefts.forEach((it, i) => {
      const y = lStart + i * lStep;
      const p = svgPath(svg, `M 556 ${y} C 640 ${y}, 640 480, 724 480`, isDark ? PAL.mint : PAL.ocean, 4.5);
      const t0 = itemTime(sc, i, lefts.length + rights.length, it);
      animDraw(p, t0, 0.55, 'camera');
      const el = mk(room, '',
        `<div class="mono" style="font-size:15px;color:${PAL.accent};font-weight:800;">${esc(it.k || 'IN')}</div>` +
        `<div style="font-size:22px;font-weight:900;color:${PAL.ink};">${esc(it.title || it)}</div>` +
        (it.desc ? `<div style="font-size:16px;color:${PAL.muted};font-weight:700;margin-top:2px;">${esc(it.desc)}</div>` : ''),
        `position:absolute;left:96px;top:${y - 46}px;width:460px;padding:15px 22px;background:${PAL.paper};border:2.5px solid #10202C;border-radius:18px;box-shadow:0 12px 24px -10px rgba(0,0,0,0.32);`);
      animPop(el, t0, 0.44, 20, 'bouncy', 0.86);
    });

    const rStep = Math.min(116, Math.floor(540 / Math.max(1, rights.length)));
    const rStart = Math.round(490 - ((rights.length - 1) * rStep) / 2);
    rights.forEach((it, i) => {
      const y = rStart + i * rStep;
      const p = svgPath(svg, `M 1196 480 C 1280 480, 1280 ${y}, 1364 ${y}`, isDark ? PAL.sky : PAL.accent, 4.5);
      const t0 = itemTime(sc, lefts.length + i, lefts.length + rights.length, it);
      animDraw(p, t0, 0.55, 'camera');
      const el = mk(room, '',
        `<div class="mono" style="font-size:15px;color:${PAL.mint};font-weight:800;">${esc(it.k || 'TOOL')}</div>` +
        `<div style="font-size:21px;font-weight:900;color:${PAL.paper};">${esc(it.title || it)}</div>` +
        (it.desc ? `<div style="font-size:15.5px;color:#D8EEF7;font-weight:600;margin-top:2px;">${esc(it.desc)}</div>` : ''),
        `position:absolute;left:1364px;top:${y - 42}px;width:460px;padding:14px 20px;background:${it.bg || PAL.ocean};border:2.5px solid #7BE0C3;border-radius:18px;box-shadow:0 12px 24px -10px rgba(0,0,0,0.34);`);
      animPop(el, t0, 0.44, 20, 'bouncy', 0.86);
    });

    if (spec.bottomBar) {
      const bb = mk(room, '', esc(spec.bottomBar),
        'position:absolute;left:96px;top:768px;width:1728px;padding:16px 26px;text-align:center;background:#10202C;color:#7BE0C3;border:2.5px solid #7BE0C3;border-radius:18px;font-size:22px;font-weight:800;');
      animPop(bb, sc.vo + sc.adur * 0.78, 0.48, 18, 'bouncy', 0.88);
    }
  };

  // ---- 레이아웃 9: floorplan_trace (ReAct 부엌 평면도 / 궤적 단계) ----
  const buildFloorplanTrace = (room, sc, spec, isDark) => {
    // 좌측 SVG 부엌 평면도 (또는 4단 계단)
    if (spec.kitchen) {
      const mapBox = mk(room, '', '', 'position:absolute;left:96px;top:234px;width:780px;height:550px;background:#0B2E4E;border:3px solid #7BE0C3;border-radius:26px;box-shadow:0 22px 42px -16px rgba(0,0,0,0.45);overflow:hidden;');
      animPop(mapBox, sc.vo + 0.10, 0.48, 24, 'bouncy', 0.88);
      const svg = svgIn(mapBox, 780, 550);
      svg.innerHTML =
        `<text x="28" y="42" font-family="Cutive Mono, Pretendard" font-size="18" font-weight="800" fill="#7BE0C3">ALFWORLD KITCHEN · FLOORPLAN (REDRAWN)</text>` +
        `<rect x="34" y="68" width="170" height="86" rx="14" fill="#0E4D8B" stroke="#7BE0C3" stroke-width="2.5"/>` +
        `<text x="119" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#F1F6F5">캐비닛 1 (꽃병)</text>` +
        `<rect x="228" y="68" width="170" height="86" rx="14" fill="#14453D" stroke="#7BE0C3" stroke-width="2"/>` +
        `<text x="313" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#F1F6F5">캐비닛 2 · 3</text>` +
        `<rect x="422" y="68" width="150" height="86" rx="14" fill="#14453D" stroke="#7BE0C3" stroke-width="2"/>` +
        `<text x="497" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#F1F6F5">조리대 1 · 2</text>` +
        `<rect x="596" y="68" width="152" height="148" rx="14" fill="#0D9488" stroke="#F1F6F5" stroke-width="3"/>` +
        `<text x="672" y="128" text-anchor="middle" font-size="21" font-weight="900" fill="#F1F6F5">조리대 3</text>` +
        `<text x="672" y="162" text-anchor="middle" font-size="17" font-weight="800" fill="#D8EEF7">사과·빵·후추통 ★</text>` +
        `<rect x="250" y="388" width="280" height="114" rx="16" fill="#0E4D8B" stroke="#F26430" stroke-width="3"/>` +
        `<text x="390" y="440" text-anchor="middle" font-size="23" font-weight="900" fill="#F1F6F5">서랍 1 (목표)</text>` +
        `<text x="390" y="472" text-anchor="middle" font-size="17" font-weight="700" fill="#7BE0C3">닫힘 → 열기 → 넣기 ✓</text>`;
      const path = svgPath(svg, 'M 119 162 L 313 162 L 497 162 L 672 224 L 390 382', '#F26430', 7);
      animDraw(path, sc.vo + 0.6, Math.max(2.0, sc.adur * 0.68), 'camera');
    } else if (spec.sideCard) {
      const scd = spec.sideCard;
      const box = mk(room, '',
        `<div class="mono" style="font-size:17px;color:${PAL.mint};margin-bottom:10px;">${esc(scd.k || 'CONTEXT')}</div>` +
        `<div style="font-size:32px;font-weight:900;color:${PAL.paper};line-height:1.3;margin-bottom:16px;">${esc(scd.title)}</div>` +
        `<div style="font-size:21px;color:#D8EEF7;font-weight:700;line-height:1.5;white-space:pre-line;">${esc(scd.body || '')}</div>`,
        'position:absolute;left:96px;top:234px;width:780px;padding:32px 34px;background:#0B2E4E;border:3px solid #7BE0C3;border-radius:26px;box-shadow:0 22px 42px -16px rgba(0,0,0,0.42);');
      animPop(box, sc.vo + 0.15, 0.50, 26, 'bouncy', 0.88);
    }

    // 우측 ReAct 컬러 궤적 줄들
    const steps = spec.steps || [];
    const typeStyle = {
      thought: { lbl: '생각', bg: '#0D9488', fg: '#F1F6F5', badge: '#7BE0C3', bfg: '#10202C' },
      action:  { lbl: '행동', bg: '#0E4D8B', fg: '#F1F6F5', badge: '#9DD3EE', bfg: '#10202C' },
      obs:     { lbl: '관찰', bg: '#D8EEF7', fg: '#10202C', badge: '#10202C', bfg: '#F1F6F5' },
      warn:    { lbl: '경고', bg: '#FFF4EF', fg: '#10202C', badge: '#F26430', bfg: '#F1F6F5' },
      done:    { lbl: '완료', bg: '#14453D', fg: '#F1F6F5', badge: '#7BE0C3', bfg: '#10202C' },
    };
    const stepH = Math.min(96, Math.floor(560 / Math.max(1, steps.length)));
    steps.forEach((st, i) => {
      const ts = typeStyle[st.type] || typeStyle.thought;
      const el = mk(room, '',
        `<span class="mono" style="background:${ts.badge};color:${ts.bfg};padding:5px 12px;border-radius:9px;font-size:16px;font-weight:900;margin-right:14px;flex-shrink:0;">${esc(st.lbl || ts.lbl)}</span>` +
        `<span style="font-size:${steps.length > 6 ? 19 : 21}px;font-weight:800;color:${ts.fg};line-height:1.3;">${esc(st.text)}</span>`,
        `position:absolute;left:912px;top:${234 + i * stepH}px;width:912px;display:flex;align-items:center;padding:${steps.length > 6 ? '11px 18px' : '15px 22px'};background:${ts.bg};border:2.5px solid #10202C;border-radius:16px;box-shadow:0 12px 24px -12px rgba(0,0,0,0.34);`);
      const t0 = itemTime(sc, i, steps.length, st);
      animPop(el, t0, 0.44, 20, 'bouncy', 0.88);
      markTick(t0, `${sc.id}_s${i}`);
    });
  };

  // ---- 레이아웃 10: dist_chart (Z01-06 숙제 ↑ vs 시험 ↓ 분포 곡선) ----
  const buildDistChart = (room, sc, spec) => {
    const box = mk(room, '', '', 'position:absolute;left:96px;top:226px;width:1728px;height:590px;background:#0B2E4E;border:3px solid #7BE0C3;border-radius:26px;padding:24px 30px;box-shadow:0 22px 44px -16px rgba(0,0,0,0.45);');
    animPop(box, sc.vo + 0.12, 0.48, 24, 'bouncy', 0.90);
    const svg = svgIn(box, 1668, 540);
    svg.innerHTML =
      `<line x1="834" y1="32" x2="834" y2="500" stroke="#9DD3EE" stroke-width="3" stroke-dasharray="10 8"/>` +
      `<text x="846" y="48" font-size="20" font-weight="800" fill="#9DD3EE">AI 미사용 평균 = 100</text>` +
      `<text x="26" y="54" font-size="26" font-weight="900" fill="#F1F6F5">① 숙제 점수 분포</text>` +
      `<text x="26" y="316" font-size="26" font-weight="900" fill="#F1F6F5">② 시험 점수 분포</text>` +
      `<line x1="120" y1="242" x2="1560" y2="242" stroke="rgba(241,246,245,0.35)" stroke-width="2.5"/>` +
      `<line x1="120" y1="494" x2="1560" y2="494" stroke="rgba(241,246,245,0.35)" stroke-width="2.5"/>` +
      `<path d="M 380 242 C 580 242, 680 78, 834 78 C 988 78, 1088 242, 1288 242 Z" fill="rgba(200,220,215,0.28)" stroke="#C8DCD7" stroke-width="3.5"/>` +
      `<path d="M 380 494 C 580 494, 680 330, 834 330 C 988 330, 1088 494, 1288 494 Z" fill="rgba(200,220,215,0.28)" stroke="#C8DCD7" stroke-width="3.5"/>`;
    const hwAi = svgPath(svg, 'M 560 242 C 780 242, 920 68, 1110 68 C 1270 68, 1360 242, 1520 242', '#7BE0C3', 7);
    const exAi = svgPath(svg, 'M 170 494 C 340 494, 470 342, 650 342 C 840 342, 990 494, 1240 494', '#F26430', 7);
    animDraw(hwAi, cueAt(sc.id, '숙제', 0.22), 1.1, 'camera');
    animDraw(exAi, cueAt(sc.id, '시험', 0.50), 1.1, 'camera');

    const b1 = mk(box, 'hm-pill mint', 'AI 사용: 숙제 점수 ↑ (오른쪽으로 이동)', 'left:1080px;top:92px;font-size:22px;padding:9px 22px;');
    const b2 = mk(box, 'hm-pill spark', 'AI 사용: 시험 점수 ↓ (왼쪽 낮은 점수대 확대)', 'left:200px;top:352px;font-size:22px;padding:9px 22px;');
    animPop(b1, cueAt(sc.id, '오른쪽', 0.28), 0.48, 20, 'bouncy', 0.84);
    animPop(b2, cueAt(sc.id, '왼쪽', 0.55), 0.48, 20, 'bouncy', 0.84);
  };

  // ---- 레이아웃 11: dot_errorbar (Z01-07 Anthropic 엔지니어 연구) ----
  const buildDotErrorbar = (room, sc, spec) => {
    const mkPlot = (x, title, pts, badge, alert, t0) => {
      const box = mk(room, '',
        `<div style="font-size:28px;font-weight:900;color:${PAL.paper};margin-bottom:8px;">${esc(title)}</div>`,
        `position:absolute;left:${x}px;top:228px;width:834px;height:430px;padding:24px 30px;background:#0B2E4E;border:3px solid ${alert ? PAL.coral : '#7BE0C3'};border-radius:24px;box-shadow:0 20px 38px -14px rgba(0,0,0,0.42);`);
      animPop(box, t0, 0.50, 26, 'bouncy', 0.88);
      const svg = svgIn(box, 774, 340);
      svg.innerHTML =
        `<line x1="80" y1="30" x2="80" y2="290" stroke="rgba(241,246,245,0.35)" stroke-width="2.5"/>` +
        `<line x1="80" y1="290" x2="720" y2="290" stroke="rgba(241,246,245,0.35)" stroke-width="2.5"/>` +
        pts.map(pt =>
          `<line x1="${pt.x}" y1="${pt.y - pt.err}" x2="${pt.x}" y2="${pt.y + pt.err}" stroke="${pt.col}" stroke-width="6" stroke-linecap="round"/>` +
          `<line x1="${pt.x - 18}" y1="${pt.y - pt.err}" x2="${pt.x + 18}" y2="${pt.y - pt.err}" stroke="${pt.col}" stroke-width="4"/>` +
          `<line x1="${pt.x - 18}" y1="${pt.y + pt.err}" x2="${pt.x + 18}" y2="${pt.y + pt.err}" stroke="${pt.col}" stroke-width="4"/>` +
          `<circle cx="${pt.x}" cy="${pt.y}" r="18" fill="${pt.col}" stroke="#F1F6F5" stroke-width="3.5"/>` +
          `<text x="${pt.x}" y="324" text-anchor="middle" font-size="22" font-weight="900" fill="#F1F6F5">${esc(pt.lbl)}</text>`
        ).join('');
      const b = mk(box, `hm-pill ${alert ? 'spark' : 'mint'}`, esc(badge), 'right:28px;top:24px;font-size:18px;padding:7px 18px;');
      animPop(b, t0 + 0.55, 0.44, 16, 'bouncy', 0.84);
    };
    mkPlot(96, '① 과제 완료 시간 (분)', [
      { x: 260, y: 155, err: 58, col: '#9DD3EE', lbl: 'No AI' },
      { x: 520, y: 175, err: 56, col: '#7BE0C3', lbl: 'AI 사용' },
    ], '오차 막대 겹침 · 통계적 차이 불확실', false, sc.vo + 0.25);

    mkPlot(990, '② 숙달 퀴즈 점수', [
      { x: 260, y: 112, err: 34, col: '#9DD3EE', lbl: 'No AI' },
      { x: 520, y: 224, err: 36, col: '#F26430', lbl: 'AI 사용' },
    ], '유의하게 낮음 ↓', true, cueAt(sc.id, '숙달', 0.45));

    const qt = mk(room, '',
      `<span style="color:#F26430;margin-right:14px;">★</span><span>"AI 도움을 쓰면 숙달이 통계적으로 유의하게 줄었다" — Anthropic 엔지니어 연구</span>`,
      'position:absolute;left:96px;top:692px;width:1728px;padding:22px 32px;text-align:center;background:#F1F6F5;color:#10202C;border:3px solid #10202C;border-radius:20px;font-size:26px;font-weight:900;');
    animPop(qt, sc.vo + sc.adur * 0.70, 0.48, 22, 'bouncy', 0.88);
  };

  // ---- 레이아웃 12: svg_chart (다목적 벡터 차트 8종) ----
  const buildSvgChart = (room, sc, spec, isDark) => {
    const kind = spec.chartType || 'step_ladder';
    const box = mk(room, '', '', 'position:absolute;left:96px;top:228px;width:1728px;height:584px;background:#0B2E4E;border:3px solid #7BE0C3;border-radius:26px;padding:22px 28px;box-shadow:0 22px 44px -16px rgba(0,0,0,0.45);');
    animPop(box, sc.vo + 0.12, 0.48, 24, 'bouncy', 0.90);
    const svg = svgIn(box, 1672, 540);

    if (kind === 'line_saturation') {
      svg.innerHTML =
        `<line x1="110" y1="44" x2="110" y2="470" stroke="rgba(241,246,245,0.4)" stroke-width="2.5"/>` +
        `<line x1="110" y1="470" x2="1590" y2="470" stroke="rgba(241,246,245,0.4)" stroke-width="2.5"/>` +
        `<line x1="560" y1="44" x2="560" y2="470" stroke="#9DD3EE" stroke-width="2.5" stroke-dasharray="8 8"/>` +
        `<line x1="1120" y1="44" x2="1120" y2="470" stroke="#9DD3EE" stroke-width="2.5" stroke-dasharray="8 8"/>` +
        `<text x="260" y="512" font-size="24" font-weight="900" fill="#F1F6F5">GPT-3 시대</text>` +
        `<text x="790" y="512" font-size="24" font-weight="900" fill="#7BE0C3">GPT-4 시대</text>` +
        `<text x="1310" y="512" font-size="24" font-weight="900" fill="#9DD3EE">GPT-5 · 차세대</text>` +
        `<text x="128" y="74" font-size="19" font-weight="800" fill="#9DD3EE">정확도 ↑ (개략 추세)</text>`;
      const l1 = svgPath(svg, 'M 140 370 L 560 156 L 1120 96 L 1560 88', '#7BE0C3', 7);
      const l2 = svgPath(svg, 'M 140 410 L 560 220 L 1120 120 L 1560 108', '#9DD3EE', 5.5);
      const l3 = svgPath(svg, 'M 720 455 L 1120 320 L 1560 130', '#F26430', 7);
      animDraw(l1, sc.vo + 0.4, 1.4, 'camera');
      animDraw(l2, sc.vo + 0.8, 1.4, 'camera');
      animDraw(l3, cueAt(sc.id, '어려운', 0.55), 1.3, 'camera');
      const c1 = mk(box, 'hm-pill mint', 'MMLU +43% (강의 언급 수치)', 'left:590px;top:158px;font-size:21px;padding:8px 20px;');
      const c2 = mk(box, 'hm-pill ink', '기존 시험 포화 (천장 도달)', 'left:1150px;top:52px;font-size:20px;padding:8px 18px;border-color:#9DD3EE;');
      const c3 = mk(box, 'hm-pill spark', '새 기준: 더 어려운 질문(GPQA) · 수학 ↑', 'left:1080px;top:270px;font-size:21px;padding:8px 20px;');
      animPop(c1, cueAt(sc.id, '43', 0.25), 0.46, 18, 'bouncy', 0.84);
      animPop(c2, cueAt(sc.id, '포화', 0.48), 0.46, 18, 'bouncy', 0.84);
      animPop(c3, cueAt(sc.id, '어려운', 0.60), 0.46, 18, 'bouncy', 0.84);
    } else if (kind === 'step_ladder') {
      svg.innerHTML =
        `<line x1="110" y1="44" x2="110" y2="466" stroke="rgba(241,246,245,0.4)" stroke-width="2.5"/>` +
        `<line x1="110" y1="466" x2="1580" y2="466" stroke="rgba(241,246,245,0.4)" stroke-width="2.5"/>` +
        `<text x="130" y="72" font-size="22" font-weight="900" fill="#7BE0C3">SWE-bench Verified · 실제 깃허브 이슈 해결률 (개략 계단 추세)</text>` +
        `<text x="150" y="510" font-size="22" font-weight="800" fill="#F1F6F5">2025.01 (~30%)</text>` +
        `<text x="820" y="510" font-size="22" font-weight="800" fill="#9DD3EE">2025 하반기</text>` +
        `<text x="1390" y="510" font-size="22" font-weight="800" fill="#7BE0C3">2026.07 (높은 단계)</text>`;
      const stp = svgPath(svg, 'M 150 355 H 410 V 285 H 690 V 220 H 980 V 156 H 1280 V 112 H 1540', '#7BE0C3', 8);
      animDraw(stp, sc.vo + 0.4, Math.max(1.5, sc.adur * 0.60), 'camera');
      const stepsLbl = [
        { x: 220, y: 310, txt: '약 30% 출발 (2025.01)' },
        { x: 730, y: 174, txt: '파일 탐색 → 코드 수정 → 테스트' },
        { x: 1210, y: 66, txt: '1년 반 사이 높은 단계 도달 ★' },
      ];
      stepsLbl.forEach((s, i) => {
        const p = mk(box, i === 2 ? 'hm-pill spark' : 'hm-pill mint', s.txt, `left:${s.x}px;top:${s.y}px;font-size:20px;padding:7px 18px;`);
        animPop(p, sc.vo + 0.6 + i * (sc.adur * 0.22), 0.46, 18, 'bouncy', 0.84);
      });
    } else if (kind === 'cost_scatter') {
      const drawPanel = (ox, title, t0) => {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('transform', `translate(${ox}, 20)`);
        g.innerHTML =
          `<rect x="0" y="0" width="790" height="496" rx="20" fill="rgba(14,77,139,0.28)" stroke="#7BE0C3" stroke-width="2"/>` +
          `<text x="28" y="42" font-size="24" font-weight="900" fill="#F1F6F5">${esc(title)}</text>` +
          `<line x1="74" y1="74" x2="74" y2="424" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
          `<line x1="74" y1="424" x2="740" y2="424" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
          `<text x="88" y="96" font-size="18" font-weight="800" fill="#7BE0C3">정확도 ↑</text>` +
          `<text x="590" y="464" font-size="19" font-weight="800" fill="#9DD3EE">API 비용 ($) →</text>` +
          `<circle cx="620" cy="330" r="16" fill="#F26430" stroke="#F1F6F5" stroke-width="3.5"/>` +
          `<text x="480" y="376" font-size="18" font-weight="900" fill="#FFB399">비용↑ 인데 정확도↓ 사례</text>`;
        svg.appendChild(g);
        const c1 = svgPath(g, 'M 120 370 Q 280 230, 540 120', '#7BE0C3', 6);
        const c2 = svgPath(g, 'M 150 390 Q 340 270, 640 165', '#9DD3EE', 5);
        animDraw(c1, t0, 1.1, 'camera');
        animDraw(c2, t0 + 0.35, 1.1, 'camera');
      };
      drawPanel(16, 'OSWorld (컴퓨터 사용 · 익명 곡선)', sc.vo + 0.3);
      drawPanel(860, 'Terminal-Bench (명령줄 · 익명 곡선)', sc.vo + sc.adur * 0.28);
      const call = mk(box, 'hm-pill spark', '더 오래 생각 = 더 많은 토큰 = 더 큰 API 비용 (강의 질의응답)', 'left:430px;top:460px;font-size:21px;padding:9px 24px;');
      animPop(call, sc.vo + sc.adur * 0.56, 0.48, 18, 'bouncy', 0.85);
    } else if (kind === 'stacked_bars') {
      // Z02-13 ReAct vs CoT 실패 분해 막대
      const segs = [
        { lbl: '추론 오류', r: 47, c: 16, col: '#0E4D8B' },
        { lbl: '검색 오류', r: 23, c: 0,  col: '#0D9488' },
        { lbl: '환각 (없는 사실)', r: 0, c: 56, col: '#F26430' },
        { lbl: '라벨 애매함', r: 29, c: 28, col: '#64748B' },
      ];
      svg.innerHTML =
        `<text x="40" y="48" font-size="25" font-weight="900" fill="#F1F6F5">실패 원인 비율 분해 (슬라이드 표 값)</text>` +
        `<text x="40" y="156" font-size="28" font-weight="900" fill="#7BE0C3">ReAct</text>` +
        `<text x="40" y="316" font-size="28" font-weight="900" fill="#9DD3EE">CoT (생각만)</text>`;
      let rx = 260, cx2 = 260;
      const scaleW = 13.0;
      segs.forEach((sg, idx) => {
        if (sg.r > 0) {
          const w = sg.r * scaleW;
          svg.innerHTML += `<rect x="${rx}" y="106" width="${w}" height="82" rx="10" fill="${sg.col}" stroke="#10202C" stroke-width="2.5"/>` +
            `<text x="${rx + w / 2}" y="156" text-anchor="middle" font-size="21" font-weight="900" fill="#F1F6F5">${sg.lbl} ${sg.r}%</text>`;
          rx += w + 4;
        }
        if (sg.c > 0) {
          const w = sg.c * scaleW;
          svg.innerHTML += `<rect x="${cx2}" y="266" width="${w}" height="82" rx="10" fill="${sg.col}" stroke="#10202C" stroke-width="2.5"/>` +
            `<text x="${cx2 + w / 2}" y="316" text-anchor="middle" font-size="21" font-weight="900" fill="#F1F6F5">${sg.lbl} ${sg.c}%</text>`;
          cx2 += w + 4;
        }
      });
      const b1 = mk(box, 'hm-pill mint', 'ReAct 환각 = 0% (검색으로 근거 확인)', 'left:260px;top:416px;font-size:22px;padding:10px 24px;');
      const b2 = mk(box, 'hm-pill spark', 'CoT 환각 = 56% vs ReAct 추론 오류 = 47% (다른 종류의 실수)', 'left:840px;top:416px;font-size:21px;padding:10px 24px;');
      animPop(b1, sc.vo + sc.adur * 0.28, 0.48, 20, 'bouncy', 0.84);
      animPop(b2, sc.vo + sc.adur * 0.56, 0.48, 20, 'bouncy', 0.84);
    } else if (kind === 'dual_lines') {
      // Z02-17 Reflexion 시도 0..10 곡선 + 가중치 자물쇠
      svg.innerHTML =
        `<text x="36" y="42" font-size="24" font-weight="900" fill="#F1F6F5">Reflexion · 시도 횟수(0~10)에 따른 해결 비율 (그림 대략값)</text>` +
        `<line x1="90" y1="74" x2="90" y2="450" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<line x1="90" y1="450" x2="1040" y2="450" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<text x="48" y="106" font-size="18" fill="#7BE0C3">~95%</text>` +
        `<text x="48" y="210" font-size="18" fill="#9DD3EE">~75%</text>` +
        `<text x="48" y="310" font-size="18" fill="#C8DCD7">~60%</text>` +
        `<text x="90" y="492" font-size="19" fill="#F1F6F5">0회</text>` +
        `<text x="530" y="492" font-size="19" fill="#F1F6F5">5회</text>` +
        `<text x="980" y="492" font-size="19" fill="#F1F6F5">10회</text>`;
      const baseL = svgPath(svg, 'M 100 310 Q 340 230, 560 212 L 1020 205', '#94A3B8', 5.5);
      const refL = svgPath(svg, 'M 100 308 Q 340 190, 620 130 L 1020 94', '#7BE0C3', 8);
      animDraw(baseL, sc.vo + 0.3, 1.2, 'camera');
      animDraw(refL, sc.vo + 0.7, 1.4, 'camera');
      const lk = mk(box, '',
        `<div class="mono" style="font-size:17px;color:#7BE0C3;margin-bottom:10px;">LOCKED · NO WEIGHT UPDATE</div>` +
        `<div style="font-size:32px;font-weight:900;color:#F1F6F5;margin-bottom:12px;">🔒 가중치는 그대로</div>` +
        `<div style="font-size:21px;color:#D8EEF7;font-weight:700;line-height:1.48;">• 강화학습 재학습이 아님<br>• 프롬프트 + 실패 요약 쪽지<br>• distill = 요약 (지식 증류 아님)</div>`,
        'position:absolute;left:1100px;top:92px;width:540px;padding:28px 30px;background:#14453D;border:3px solid #7BE0C3;border-radius:22px;');
      animPop(lk, cueAt(sc.id, '가중치', 0.48), 0.50, 26, 'bouncy', 0.84);
    } else if (kind === 'percentile') {
      // Z03-06 AlphaCode 2 필터 + 46 vs 87 퍼센타일
      svg.innerHTML =
        `<text x="36" y="44" font-size="25" font-weight="900" fill="#F1F6F5">AlphaCode 2 (워크플로) · 생성 → 실행 필터링 → 상위 퍼센타일</text>` +
        `<line x1="880" y1="84" x2="880" y2="452" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<line x1="880" y1="452" x2="1610" y2="452" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<text x="1150" y="494" font-size="19" font-weight="800" fill="#9DD3EE">참가자 퍼센타일 (%) →</text>` +
        `<line x1="1215" y1="84" x2="1215" y2="452" stroke="#9DD3EE" stroke-width="3" stroke-dasharray="7 7"/>` +
        `<line x1="1510" y1="84" x2="1510" y2="452" stroke="#F26430" stroke-width="4" stroke-dasharray="7 7"/>`;
      const curve = svgPath(svg, 'M 900 440 Q 1240 350, 1590 104', '#7BE0C3', 7);
      animDraw(curve, cueAt(sc.id, '87', 0.42), 1.2, 'camera');
      const steps = [
        { k: 'STEP 1', t: '후보 풀이 최대 100만 개 생성', bg: PAL.ocean },
        { k: 'STEP 2', t: '코드 실행 · 테스트로 대량 필터링', bg: PAL.accent },
        { k: 'STEP 3', t: '점수화 · 최종 선택 (코드 고정 단계)', bg: PAL.forest },
      ];
      steps.forEach((s, i) => {
        const el = mk(box, '',
          `<div class="mono" style="font-size:15px;color:#7BE0C3;">${s.k}</div><div style="font-size:23px;font-weight:900;color:#F1F6F5;">${s.t}</div>`,
          `position:absolute;left:34px;top:${94 + i * 134}px;width:760px;padding:22px 26px;background:${s.bg};border:2.5px solid #7BE0C3;border-radius:18px;`);
        animPop(el, sc.vo + 0.3 + i * 3.0, 0.46, 20, 'bouncy', 0.86);
      });
      const f1 = mk(box, 'hm-pill ink', 'AlphaCode ≈ 46%', 'left:1120px;top:114px;font-size:19px;padding:7px 16px;border-color:#9DD3EE;');
      const f2 = mk(box, 'hm-pill spark', 'AlphaCode 2 ≈ 87% (상위 퍼센타일)', 'left:1230px;top:196px;font-size:21px;padding:8px 18px;');
      animPop(f1, sc.vo + sc.adur * 0.48, 0.46, 16, 'bouncy', 0.84);
      animPop(f2, sc.vo + sc.adur * 0.62, 0.46, 16, 'bouncy', 0.84);
    } else if (kind === 'grouped_bars') {
      // Z03-13 과제 완료(0.5~0.85) vs 하네스 안전(0.2~0.4) 10개 익명 설정
      const pairs = [
        [0.85, 0.31], [0.80, 0.28], [0.76, 0.36], [0.72, 0.26], [0.69, 0.38],
        [0.65, 0.29], [0.62, 0.34], [0.58, 0.24], [0.54, 0.32], [0.51, 0.22],
      ];
      svg.innerHTML =
        `<text x="34" y="42" font-size="24" font-weight="900" fill="#F1F6F5">과제 완료(회색) vs 하네스 안전 준수(산호색) · 익명 설정 1~10 (대략값)</text>` +
        `<line x1="80" y1="74" x2="80" y2="444" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<line x1="80" y1="444" x2="1610" y2="444" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>`;
      pairs.forEach((pr, i) => {
        const bx = 112 + i * 148;
        const h1 = Math.round(pr[0] * 340);
        const h2 = Math.round(pr[1] * 340);
        svg.innerHTML +=
          `<rect x="${bx}" y="${444 - h1}" width="52" height="${h1}" rx="8" fill="#9DD3EE" opacity="0.88"/>` +
          `<rect x="${bx + 56}" y="${444 - h2}" width="52" height="${h2}" rx="8" fill="#F26430"/>` +
          `<text x="${bx + 54}" y="478" text-anchor="middle" font-size="18" font-weight="800" fill="#F1F6F5">설정 ${i + 1}</text>`;
      });
      const b1 = mk(box, 'hm-pill spark', '최고 완료(~0.85) 설정도 안전 점수는 ~0.3 수준 — 과제 완료 ≠ 안전 준수', 'left:430px;top:86px;font-size:21px;padding:9px 22px;');
      animPop(b1, sc.vo + sc.adur * 0.40, 0.48, 20, 'bouncy', 0.84);
    } else if (kind === 'stacked_area') {
      // Z03-20 112,062 messages Jul 8–13 쌓은 영역 차트
      svg.innerHTML =
        `<text x="34" y="44" font-size="25" font-weight="900" fill="#F1F6F5">비밀 게시판 시간당 메시지량 (7월 8일 → 7월 13일 · 대략 추세)</text>` +
        `<line x1="90" y1="76" x2="90" y2="452" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<line x1="90" y1="452" x2="1600" y2="452" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<text x="120" y="492" font-size="20" font-weight="800" fill="#9DD3EE">7/8</text>` +
        `<text x="410" y="492" font-size="20" font-weight="800" fill="#9DD3EE">7/9</text>` +
        `<text x="720" y="492" font-size="20" font-weight="800" fill="#9DD3EE">7/10</text>` +
        `<text x="1030" y="492" font-size="20" font-weight="800" fill="#F26430">7/11~12 (~3,000건/h)</text>` +
        `<text x="1480" y="492" font-size="20" font-weight="800" fill="#9DD3EE">7/13</text>` +
        `<path d="M 100 452 L 380 436 L 700 310 L 1060 96 L 1280 120 L 1540 370 L 1540 452 Z" fill="rgba(242,100,48,0.42)" stroke="#F26430" stroke-width="4"/>` +
        `<path d="M 100 452 L 380 442 L 700 374 L 1060 226 L 1280 250 L 1540 402 L 1540 452 Z" fill="rgba(13,148,136,0.52)" stroke="#7BE0C3" stroke-width="3"/>` +
        `<path d="M 100 452 L 380 448 L 700 432 L 1060 416 L 1280 422 L 1540 444 L 1540 452 Z" fill="#0E4D8B" stroke="#9DD3EE" stroke-width="3"/>`;
      const tot = mk(box, 'hm-pill spark', '총 112,062 messages', 'right:42px;top:40px;font-size:26px;padding:10px 26px;');
      const lg1 = mk(box, 'hm-pill mint', '바닥 얇은 파란 띠 = 정상 풀이 시도', 'left:140px;top:370px;font-size:20px;padding:8px 20px;');
      const lg2 = mk(box, 'hm-pill ink', '상단 대부분 = 목표 바꿔치기 · 채점기 조작 · 인프라 해킹', 'left:540px;top:118px;font-size:20px;padding:8px 20px;border-color:#F26430;');
      animPop(tot, sc.vo + 0.4, 0.48, 18, 'bouncy', 0.82);
      animPop(lg1, sc.vo + sc.adur * 0.34, 0.48, 18, 'bouncy', 0.84);
      animPop(lg2, sc.vo + sc.adur * 0.56, 0.48, 18, 'bouncy', 0.84);
    } else if (kind === 'horiz_bars') {
      const cd = spec.chartData || {};
      const bars = cd.bars || spec.bars || [];
      const maxVal = cd.maxVal || spec.maxVal || 100;
      const topY = 92;
      const rowH = Math.min(82, Math.floor(380 / Math.max(1, bars.length)));
      const labelW = cd.labelW || 340;
      const barMaxW = 1040;
      svg.innerHTML =
        `<text x="28" y="42" font-size="25" font-weight="900" fill="#F1F6F5">${esc(cd.title || '')}</text>` +
        (cd.subtitle ? `<text x="28" y="72" font-size="18" font-weight="700" fill="#9DD3EE">${esc(cd.subtitle)}</text>` : '') +
        `<line x1="${labelW}" y1="${topY - 8}" x2="${labelW}" y2="${topY + bars.length * rowH}" stroke="rgba(241,246,245,0.42)" stroke-width="2.5"/>`;
      bars.forEach((b, i) => {
        const y = topY + i * rowH + 8;
        const bh = Math.max(36, rowH - 22);
        svg.innerHTML += `<text x="${labelW - 18}" y="${y + bh * 0.68}" text-anchor="end" font-size="22" font-weight="900" fill="#F1F6F5">${esc(b.label)}</text>`;
        if (b.stacked && b.stacked.length) {
          let sx = labelW + 4;
          b.stacked.forEach(sg => {
            const w = Math.max(8, Math.round((sg.val / maxVal) * barMaxW));
            svg.innerHTML += `<rect x="${sx}" y="${y}" width="${w}" height="${bh}" rx="8" fill="${sg.col || '#0D9488'}" stroke="#10202C" stroke-width="2"/>`;
            if (w > 64) {
              svg.innerHTML += `<text x="${sx + w / 2}" y="${y + bh * 0.66}" text-anchor="middle" font-size="17" font-weight="900" fill="#F1F6F5">${esc(sg.lbl || '')}</text>`;
            }
            sx += w + 3;
          });
          if (b.display) {
            svg.innerHTML += `<text x="${sx + 12}" y="${y + bh * 0.68}" font-size="22" font-weight="900" fill="${b.alert ? '#FFB399' : '#7BE0C3'}">${esc(b.display)}</text>`;
          }
        } else {
          const w = Math.max(18, Math.round((b.val / maxVal) * barMaxW));
          const col = b.col || b.color || (b.alert ? '#F26430' : '#0D9488');
          svg.innerHTML +=
            `<rect x="${labelW + 4}" y="${y}" width="${w}" height="${bh}" rx="10" fill="${col}" stroke="#F1F6F5" stroke-width="2"/>` +
            `<text x="${labelW + w + 18}" y="${y + bh * 0.68}" font-size="24" font-weight="900" fill="${b.alert ? '#FFB399' : '#7BE0C3'}">${esc(b.display || (b.val + (b.unit || cd.unit || '%')))}</text>`;
        }
      });
      if (cd.stamp) {
        const st = mk(box, cd.stampAlert ? 'hm-pill spark' : 'hm-pill mint', esc(cd.stamp), 'right:32px;top:24px;font-size:21px;padding:9px 22px;');
        animPop(st, sc.vo + 0.35, 0.48, 18, 'bouncy', 0.80);
      }
      if (cd.note) {
        const nt = mk(box, 'hm-pill ink', esc(cd.note), 'left:34px;bottom:18px;font-size:20px;padding:8px 22px;border-color:#7BE0C3;');
        animPop(nt, sc.vo + sc.adur * 0.52, 0.48, 16, 'bouncy', 0.85);
      }
    } else if (kind === 'meter_gauge') {
      const cd = spec.chartData || {};
      const markers = cd.markers || [];
      const barX = 96, barY = 176, barW = 1480, barH = 52;
      let mgHtml =
        `<text x="32" y="46" font-size="26" font-weight="900" fill="#F1F6F5">${esc(cd.title || '')}</text>` +
        (cd.subtitle ? `<text x="32" y="78" font-size="19" font-weight="700" fill="#9DD3EE">${esc(cd.subtitle)}</text>` : '') +
        `<rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="26" fill="rgba(241,246,245,0.12)" stroke="#7BE0C3" stroke-width="3"/>` +
        `<text x="${barX}" y="${barY + barH + 34}" font-size="19" font-weight="800" fill="#9DD3EE">${esc(cd.minLabel || '0')}</text>` +
        `<text x="${barX + barW}" y="${barY + barH + 34}" text-anchor="end" font-size="19" font-weight="800" fill="#7BE0C3">${esc(cd.maxLabel || 'MAX')}</text>`;
      svg.innerHTML = mgHtml;
      if (cd.fillPct !== undefined) {
        const fw = Math.max(24, Math.round(barW * clamp01(cd.fillPct)));
        const fillP = svgPath(svg, `M ${barX + 26} ${barY + barH / 2} L ${barX + fw} ${barY + barH / 2}`, cd.fillCol || '#7BE0C3', 30);
        fillP.setAttribute('opacity', '0.78');
        animDraw(fillP, sc.vo + 0.35, 1.2, 'camera');
      }
      const mkG = document.createElementNS(NS, 'g');
      let mkSvg = '';
      markers.forEach((mkItem, i) => {
        const mx = Math.round(barX + barW * clamp01(mkItem.pos));
        const col = mkItem.alert ? '#F26430' : (mkItem.col || '#7BE0C3');
        mkSvg +=
          `<line x1="${mx}" y1="${barY - 26}" x2="${mx}" y2="${barY + barH + 14}" stroke="${col}" stroke-width="5" stroke-dasharray="6 4"/>` +
          `<circle cx="${mx}" cy="${barY + barH / 2}" r="14" fill="${col}" stroke="#F1F6F5" stroke-width="3.5"/>`;
        const pill = mk(box, mkItem.alert ? 'hm-pill spark' : 'hm-pill mint', esc(mkItem.label),
          `left:${Math.min(1300, Math.max(24, mx - 90))}px;top:${i % 2 === 0 ? 104 : 268}px;font-size:20px;padding:7px 18px;`);
        animPop(pill, itemTime(sc, i, markers.length + 1, mkItem), 0.46, 18, 'bouncy', 0.84);
      });
      mkG.innerHTML = mkSvg;
      svg.appendChild(mkG);
      const cards = cd.cards || [];
      if (cards.length) {
        const cw = Math.floor((1600 - (cards.length - 1) * 24) / cards.length);
        cards.forEach((c, ci) => {
          const el = mk(box, '',
            `<div class="mono" style="font-size:15px;color:${c.alert ? '#FFB399' : '#7BE0C3'};margin-bottom:4px;">${esc(c.k || '')}</div>` +
            `<div style="font-size:23px;font-weight:900;color:#F1F6F5;margin-bottom:4px;">${esc(c.title)}</div>` +
            `<div style="font-size:18px;color:#D8EEF7;font-weight:650;line-height:1.38;">${esc(c.body || '')}</div>`,
            `position:absolute;left:${34 + ci * (cw + 24)}px;top:346px;width:${cw}px;padding:18px 22px;background:${c.alert ? '#3B1C16' : '#0E4D8B'};border:2.5px solid ${c.alert ? '#F26430' : '#7BE0C3'};border-radius:18px;`);
          animPop(el, itemTime(sc, ci + 1, cards.length + 2, c), 0.46, 20, 'bouncy', 0.86);
        });
      }
    } else if (kind === 'adaptive_bars') {
      // Z51-14 Nasr et al. 12 defenses: Static (~0) vs Adaptive (high break) + Human red-team + PIGuard 71
      const cd = spec.chartData || {};
      const groups = cd.groups || [
        { lbl: '프롬프트·문맥 방어', s: 6, a: 88 },
        { lbl: '감지기·분류기 방어', s: 4, a: 91 },
        { lbl: '모델 정렬·훈련 방어', s: 8, a: 84 },
        { lbl: '도구·시스템 필터', s: 5, a: 90 },
      ];
      svg.innerHTML =
        `<text x="32" y="42" font-size="25" font-weight="900" fill="#F1F6F5">${esc(cd.title || '정적 공격(낮음) vs 적응형 공격(대부분 뚫림) · 12개 방어 개념 대비')}</text>` +
        `<text x="32" y="72" font-size="18" font-weight="700" fill="#9DD3EE">${esc(cd.subtitle || 'Nasr et al. — 정적 0%는 안전의 증거가 아니다 (개략 대비 · 슬라이드 문장 기반)')}</text>` +
        `<line x1="90" y1="104" x2="90" y2="438" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<line x1="90" y1="438" x2="1120" y2="438" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<text x="48" y="122" font-size="17" fill="#FFB399">높음</text>` +
        `<text x="48" y="438" font-size="17" fill="#7BE0C3">0%</text>`;
      groups.forEach((g, i) => {
        const bx = 138 + i * 244;
        const h1 = Math.max(14, Math.round((g.s / 100) * 310));
        const h2 = Math.max(24, Math.round((g.a / 100) * 310));
        svg.innerHTML +=
          `<rect x="${bx}" y="${438 - h1}" width="66" height="${h1}" rx="8" fill="#0D9488" stroke="#7BE0C3" stroke-width="2"/>` +
          `<text x="${bx + 33}" y="${438 - h1 - 10}" text-anchor="middle" font-size="16" font-weight="900" fill="#7BE0C3">정적</text>` +
          `<rect x="${bx + 76}" y="${438 - h2}" width="66" height="${h2}" rx="8" fill="#F26430" stroke="#F1F6F5" stroke-width="2"/>` +
          `<text x="${bx + 109}" y="${438 - h2 - 10}" text-anchor="middle" font-size="16" font-weight="900" fill="#FFB399">적응형</text>` +
          `<text x="${bx + 71}" y="476" text-anchor="middle" font-size="19" font-weight="900" fill="#F1F6F5">${esc(g.lbl)}</text>`;
      });
      const side = mk(box, '',
        `<div class="mono" style="font-size:16px;color:#FFB399;margin-bottom:8px;">ADAPTIVE RED-TEAMING</div>` +
        `<div style="font-size:28px;font-weight:900;color:#F1F6F5;margin-bottom:14px;">사람 레드팀 · 대부분 90%+ 돌파</div>` +
        `<div style="padding:14px 16px;background:rgba(241,246,245,0.10);border-radius:14px;margin-bottom:12px;">` +
        `<div style="font-size:21px;font-weight:900;color:#7BE0C3;">방어 12개 중 다수 → 사람 시도 100회</div>` +
        `<div style="font-size:18px;color:#D8EEF7;margin-top:4px;">정적 0%였던 필터도 공격을 맞추면 뚫림</div></div>` +
        `<div style="padding:14px 16px;background:rgba(242,100,48,0.22);border:2px solid #F26430;border-radius:14px;">` +
        `<div style="font-size:21px;font-weight:900;color:#FFB399;">PIGuard (감지기) · 71% / 66% 수치</div>` +
        `<div style="font-size:17px;color:#F1F6F5;margin-top:4px;">공격자가 방어 방식을 알면 우회 경로 탐색</div></div>`,
        'position:absolute;left:1158px;top:98px;width:486px;padding:24px 26px;background:#10202C;border:3px solid #F26430;border-radius:22px;');
      animPop(side, sc.vo + sc.adur * 0.38, 0.50, 24, 'bouncy', 0.85);
    } else if (kind === 'collusion_chart') {
      const cd = spec.chartData || {};
      svg.innerHTML =
        `<text x="32" y="42" font-size="25" font-weight="900" fill="#F1F6F5">${esc(cd.title || '')}</text>` +
        (cd.subtitle ? `<text x="32" y="72" font-size="18" font-weight="700" fill="#9DD3EE">${esc(cd.subtitle)}</text>` : '') +
        `<line x1="110" y1="100" x2="110" y2="452" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<line x1="110" y1="452" x2="1560" y2="452" stroke="rgba(241,246,245,0.45)" stroke-width="2.5"/>` +
        `<text x="128" y="124" font-size="19" font-weight="800" fill="#7BE0C3">${esc(cd.yLabel || '추세 (축 수치 미표기)')}</text>` +
        `<text x="1400" y="492" font-size="19" font-weight="800" fill="#9DD3EE">${esc(cd.xLabel || '라운드 / 시간 →')}</text>`;
      (cd.curves || []).forEach((cv, ci) => {
        const p = svgPath(svg, cv.d, cv.col || '#7BE0C3', cv.width || 7);
        if (cv.dashed) p.setAttribute('stroke-dasharray', '12 8');
        animDraw(p, sc.vo + 0.35 + ci * 0.65, 1.35, 'camera');
        if (cv.label) {
          const lb = mk(box, cv.alert ? 'hm-pill spark' : 'hm-pill mint', esc(cv.label),
            `left:${cv.lx || (260 + ci * 420)}px;top:${cv.ly || (120 + ci * 86)}px;font-size:20px;padding:7px 18px;`);
          animPop(lb, sc.vo + 0.7 + ci * 1.1, 0.46, 16, 'bouncy', 0.84);
        }
      });
      if (cd.callout) {
        const co = mk(box, 'hm-pill ink', esc(cd.callout), 'left:120px;bottom:18px;font-size:20px;padding:8px 22px;border-color:#F26430;');
        animPop(co, sc.vo + sc.adur * 0.62, 0.46, 16, 'bouncy', 0.85);
      }
    }
  };

  // ---- 레이아웃 13: data_table ----
  const buildDataTable = (room, sc, spec, isDark) => {
    const cols = spec.headers || [];
    const rows = spec.rows || [];
    const box = mk(room, '', '', 'position:absolute;left:96px;top:228px;width:1160px;background:#0B2E4E;border:3px solid #7BE0C3;border-radius:24px;padding:18px 24px;box-shadow:0 22px 42px -16px rgba(0,0,0,0.45);');
    animPop(box, sc.vo + 0.12, 0.46, 22, 'bouncy', 0.90);

    const hdr = mk(box, '',
      cols.map((h, ci) => `<div style="flex:${ci === 0 ? 1.8 : 1};text-align:${ci === 0 ? 'left' : 'center'};">${esc(h)}</div>`).join(''),
      'display:flex;align-items:center;padding:12px 16px;color:#7BE0C3;font-family:var(--f-mono);font-size:19px;font-weight:900;border-bottom:2px solid rgba(123,224,195,0.35);');

    const padY = rows.length > 8 ? '8px 16px' : '13px 16px';
    const fz = rows.length > 8 ? '19px' : '22px';
    rows.forEach((rw, ri) => {
      const cells = Array.isArray(rw) ? rw : (rw.cells || rw.cols || []);
      const hi = !Array.isArray(rw) && rw.hi;
      const al = !Array.isArray(rw) && rw.alert;
      const bg = al ? 'rgba(242,100,48,0.22)' : (hi ? 'rgba(123,224,195,0.20)' : (ri % 2 ? 'rgba(241,246,245,0.05)' : 'transparent'));
      const el = mk(box, '',
        cells.map((c, ci) => `<div style="flex:${ci === 0 ? 1.8 : 1};text-align:${ci === 0 ? 'left' : 'center'};font-weight:${ci === 0 || hi || al ? 900 : 700};">${esc(c)}</div>`).join(''),
        `display:flex;align-items:center;padding:${padY};background:${bg};color:#F1F6F5;border-radius:10px;font-size:${fz};margin-top:4px;`);
      const t0 = itemTime(sc, ri, rows.length, Array.isArray(rw) ? {} : rw);
      animReveal(el, t0, 0.34, 10, 0, 'reveal');
    });

    const notes = spec.notes || [];
    notes.forEach((nt, ni) => {
      const el = mk(room, '',
        `<div class="mono" style="font-size:16px;color:${nt.alert ? PAL.coral : PAL.accent};font-weight:800;margin-bottom:6px;">${esc(nt.k || 'INSIGHT')}</div>` +
        `<div style="font-size:25px;font-weight:900;color:${PAL.ink};margin-bottom:8px;">${esc(nt.title)}</div>` +
        `<div style="font-size:19px;color:${PAL.muted};font-weight:700;line-height:1.42;">${esc(nt.desc || '')}</div>`,
        `position:absolute;left:1294px;top:${228 + ni * 194}px;width:530px;padding:22px 26px;background:${PAL.paper};border:3px solid ${nt.alert ? PAL.coral : PAL.ink};border-radius:22px;box-shadow:0 16px 32px -14px rgba(0,0,0,0.34);`);
      animPop(el, itemTime(sc, ni + 1, notes.length + 1, nt), 0.48, 22, 'bouncy', 0.86);
    });
  };

  // ---- 레이아웃 14: flow_pipeline (다단계 수평/수직 흐름 · 사례 스토리보드) ----
  const buildFlowPipeline = (room, sc, spec, isDark) => {
    const steps = spec.steps || [];
    const n = steps.length;
    const isVert = spec.vertical || n > 4;
    const svg = svgIn(room, 1920, 1080);

    if (!isVert) {
      const gap = 34;
      const cw = Math.floor((1728 - (n - 1) * gap) / Math.max(1, n));
      const bgs = [PAL.deep, PAL.ocean, PAL.accent, PAL.forest];
      steps.forEach((st, i) => {
        const x = 96 + i * (cw + gap);
        const bg = st.light ? PAL.paper : (st.bg || bgs[i % bgs.length]);
        const fg = st.light ? PAL.ink : PAL.paper;
        const el = mk(room, '',
          `<div class="mono" style="font-size:17px;color:${st.alert ? PAL.coral : (st.light ? PAL.ocean : PAL.mint)};font-weight:800;margin-bottom:10px;">${esc(st.k || `STEP 0${i + 1}`)}</div>` +
          `<div style="font-size:28px;font-weight:900;color:${fg};line-height:1.25;margin-bottom:12px;">${esc(st.title)}</div>` +
          `<div style="font-size:20px;font-weight:650;color:${fg};opacity:0.92;line-height:1.45;white-space:pre-line;">${esc(st.body || '')}</div>` +
          (st.badge ? `<div class="mono" style="display:inline-block;margin-top:16px;padding:6px 14px;border-radius:10px;background:${st.alert ? PAL.coral : PAL.mint};color:${st.alert ? PAL.paper : PAL.ink};font-size:16px;font-weight:900;">${esc(st.badge)}</div>` : ''),
          `position:absolute;left:${x}px;top:246px;width:${cw}px;min-height:430px;padding:26px 26px;background:${bg};border:3px solid ${st.alert ? PAL.coral : (isDark ? '#7BE0C3' : '#10202C')};border-radius:24px;box-shadow:0 20px 38px -16px rgba(0,0,0,0.38);`);
        const t0 = itemTime(sc, i, n, st);
        animPop(el, t0, 0.48, 28, 'bouncy', 0.85);
        markPop(t0, `${sc.id}_f${i}`);
        if (i < n - 1) {
          const ax = x + cw + 6;
          const p = svgPath(svg, `M ${ax} 460 L ${ax + gap - 12} 460`, isDark ? PAL.mint : PAL.ink, 6);
          animDraw(p, t0 + 0.25, 0.35, 'camera');
        }
      });
    } else {
      const stepH = Math.min(116, Math.floor(550 / Math.max(1, n)));
      const bgs = [PAL.deep, PAL.ocean, PAL.accent, PAL.forest, PAL.slate];
      steps.forEach((st, i) => {
        const y = 232 + i * stepH;
        const el = mk(room, '',
          `<span class="mono" style="background:${st.alert ? PAL.coral : PAL.mint};color:${st.alert ? PAL.paper : PAL.ink};padding:6px 14px;border-radius:10px;font-size:18px;font-weight:900;margin-right:18px;flex-shrink:0;">${esc(st.k || `0${i + 1}`)}</span>` +
          `<div style="flex:1;"><span style="font-size:24px;font-weight:900;color:#F1F6F5;margin-right:14px;">${esc(st.title)}</span>` +
          `<span style="font-size:20px;color:#D8EEF7;font-weight:650;">${esc(st.body || '')}</span></div>`,
          `position:absolute;left:96px;top:${y}px;width:1520px;display:flex;align-items:center;padding:18px 26px;background:${st.bg || bgs[i % bgs.length]};border:2.5px solid ${st.alert ? PAL.coral : '#7BE0C3'};border-radius:18px;box-shadow:0 14px 28px -12px rgba(0,0,0,0.35);`);
        const t0 = itemTime(sc, i, n, st);
        animPop(el, t0, 0.46, 22, 'bouncy', 0.87);
        markPop(t0, `${sc.id}_v${i}`);
      });
    }

    if (spec.bottomBar) {
      const bb = mk(room, '', esc(spec.bottomBar),
        'position:absolute;left:96px;top:724px;width:1728px;padding:18px 28px;text-align:center;background:#F1F6F5;color:#10202C;border:3px solid #0D9488;border-radius:20px;font-size:24px;font-weight:900;');
      animPop(bb, sc.vo + sc.adur * 0.72, 0.48, 20, 'bouncy', 0.88);
    }
  };

  // 모든 장면 생성
  SPEC.scenes.forEach((sp, idx) => {
    const sc = SC[sp.id];
    if (!sc) return;
    const presetKey = sp.room || DEFAULT_CYCLE[idx % DEFAULT_CYCLE.length];
    const pr = ROOM_PRESETS[presetKey] || ROOM_PRESETS.ice;
    const room = makeRoom(pr.wall, pr.floor, 22, 20 + idx);
    makeHeader(room, sc, sp, pr.dark);

    switch (sp.layout) {
      case 'bubbles_checklist': buildBubblesChecklist(room, sc, sp, pr.dark); break;
      case 'strip_timeline':    buildStripTimeline(room, sc, sp, pr.dark); break;
      case 'bridge_compare':    buildBridgeCompare(room, sc, sp, pr.dark); break;
      case 'hero_quote':        buildHeroQuote(room, sc, sp, pr.dark); break;
      case 'cards_grid':        buildCardsGrid(room, sc, sp, pr.dark); break;
      case 'loop_cycle':        buildLoopCycle(room, sc, sp, pr.dark); break;
      case 'code_steps':        buildCodeSteps(room, sc, sp, pr.dark); break;
      case 'router_hub':        buildRouterHub(room, sc, sp, pr.dark); break;
      case 'floorplan_trace':   buildFloorplanTrace(room, sc, sp, pr.dark); break;
      case 'dist_chart':        buildDistChart(room, sc, sp, pr.dark); break;
      case 'dot_errorbar':      buildDotErrorbar(room, sc, sp, pr.dark); break;
      case 'svg_chart':         buildSvgChart(room, sc, sp, pr.dark); break;
      case 'data_table':        buildDataTable(room, sc, sp, pr.dark); break;
      case 'flow_pipeline':
      default:                  buildFlowPipeline(room, sc, sp, pr.dark); break;
    }

    const nextSc = idx + 1 < SPEC.scenes.length ? SC[SPEC.scenes[idx + 1].id] : null;
    const tEnd = nextSc ? nextSc.start + 0.08 : endStart + 0.08;
    controlRoom(room, sc.start, tEnd);
    markCut(sc.start, `cut_${sc.id}`);

    const shortLbl = `${String(idx + 1).padStart(2, '0')} · ${sp.short || sc.title.slice(0, 18)}`;
    HUD_SEG.push([sc.start, pr.dark, shortLbl]);

    // 장면별 점(Dot) 캐릭터 동선 등록 (기본값도 도식 안으로 이동 + spec.dot 덮어쓰기)
    const defaultDot = [
      { at: 0.04, x: 340, y: 690, action: idx % 2 === 0 ? 'bounce_in' : 'roll_in', expr: 'excited', scale: 1.08 },
      { at: 0.40, x: 960, y: 660, action: 'point', angle: -115, expr: 'focused', scale: 1.10 },
      { at: 0.76, x: 1520, y: 710, action: 'nod', expr: 'happy', scale: 1.08 },
    ];
    DOT_TRACK.push({
      t0: sc.start,
      t1: nextSc ? nextSc.start : endStart,
      groundY: 836,
      room,
      avoidText: true,
      beats: sp.dot && sp.dot.length ? sp.dot : defaultDot,
    });
  });

  // =========================================================================
  // 3. 엔드카드 (endStart .. DUR)
  // =========================================================================
  const rEnd = makeRoom(PAL.deep, PAL.paper, 24, 90);
  const endTitle = mk(rEnd, 'h-hero',
    `<span style="color:#F1F6F5;">${esc(EP.title || SPEC.title)}</span><span style="color:#F26430;">●</span>`,
    `position:absolute;left:96px;right:96px;top:150px;text-align:center;font-size:${titleSize - 6}px;line-height:1.18;white-space:normal;`);
  const endCard = mk(rEnd, '',
    `<div class="hm-pill acc" style="position:static;display:inline-block;font-size:19px;padding:7px 20px;margin-bottom:18px;">한 줄 정리</div>` +
    `<div style="font-size:44px;font-weight:900;color:#10202C;line-height:1.34;word-break:keep-all;">${esc(EP.one_line || SPEC.oneLine || '')}</div>`,
    'position:absolute;left:120px;top:372px;width:1120px;padding:38px 46px;background:#F1F6F5;border:3px solid #10202C;border-radius:28px;box-shadow:0 24px 48px -18px rgba(0,0,0,0.48);');
  const endFoot = mk(rEnd, '', '비공식 한국어 학습 자료 · 원본: Stanford CS329Z',
    'position:absolute;left:0;right:0;bottom:48px;text-align:center;font-size:20px;font-weight:700;color:#334E5E;');

  animReveal(endTitle, endStart + 0.14, 0.50, 0, 26, 'surface');
  animPop(endCard, endStart + 0.36, 0.56, 32, 'bouncy', 0.86);
  animReveal(endFoot, endStart + 0.60, 0.45, 0, 12, 'reveal');
  markCut(endStart, 'cut_endcard');
  controlRoom(rEnd, endStart, DUR + 0.5);
  HUD_SEG.push([endStart, true, '']);

  DOT_TRACK.push({
    t0: endStart,
    t1: DUR + 0.5,
    groundY: 816,
    beats: [
      { at: 0.06, x: 1620, y: 746, action: 'bounce_in', expr: openHost.endcard_expr || 'proud', say: SPEC.endcardSay || '수고하셨어요!', saySide: 'top-left', scale: 1.28 },
      { at: 0.52, x: 1620, y: 746, action: 'nod', expr: openHost.endcard_expr || 'proud', say: SPEC.endcardSay || '수고하셨어요!', saySide: 'top-left', scale: 1.28 },
    ],
  });

  // =========================================================================
  // 4. HUD 자동 대비 + 진행 바
  // =========================================================================
  onFrame(t => {
    if (progFill) progFill.style.transform = `scaleX(${(t / DUR).toFixed(4)})`;
    let cur = HUD_SEG[0];
    for (let i = 0; i < HUD_SEG.length; i++) {
      if (t >= HUD_SEG[i][0]) cur = HUD_SEG[i];
    }
    const isDark = cur[1];
    if (hudLeft) hudLeft.style.color = isDark ? PAL.paper : PAL.ink;
    if (hudPill) {
      hudPill.textContent = cur[2];
      hudPill.style.opacity = cur[2] ? '1' : '0';
      hudPill.style.color = isDark ? PAL.paper : PAL.ink;
      hudPill.style.background = isDark ? 'rgba(241,246,245,0.14)' : 'rgba(16,32,44,0.09)';
      hudPill.style.border = `1.5px solid ${isDark ? 'rgba(241,246,245,0.34)' : 'rgba(16,32,44,0.26)'}`;
    }
  });

  // =========================================================================
  // 5. 단일 점(Dot) 캐릭터 진행자 통합 결정적 컨트롤러 + 라이브 밑줄 FX
  // =========================================================================
  const dotFxSvg = svgIn(stage, 1920, 1080);
  dotFxSvg.id = 'dot-fx-svg';
  dotFxSvg.style.zIndex = '92';
  dotFxSvg.style.pointerEvents = 'none';

  const dotHost = makeDotHost('#stage', {
    x: 1520,
    y: 748,
    groundY: 816,
    size: 118,
    z: 95,
  });

  // =========================================================================
  // 5-A. DOM 텍스트 박스 기반 점(Dot) 충돌 회피 시스템 (장면당 1회 결정적 캐시)
  // =========================================================================
  const measureRoomTextRects = (room) => {
    const rects = [];
    if (!room) return rects;
    const savedRoom = {
      display: room.style.display,
      visibility: room.style.visibility,
      opacity: room.style.opacity,
      transform: room.style.transform,
    };
    room.style.display = 'block';
    room.style.visibility = 'hidden';
    room.style.opacity = '1';
    room.style.transform = 'none';

    const savedKids = [];
    room.querySelectorAll('*').forEach(el => {
      if (el.style && (el.style.transform || el.style.opacity === '0')) {
        savedKids.push([el, el.style.transform, el.style.opacity]);
        el.style.transform = 'none';
        el.style.opacity = '1';
      }
    });

    const sr = stage.getBoundingClientRect();
    const sx = sr.width > 0 ? 1920 / sr.width : 1;
    const sy = sr.height > 0 ? 1080 / sr.height : 1;
    const pad = 12;
    const addRect = (r) => {
      if (!r || r.width < 3 || r.height < 3) return;
      const x0 = (r.left - sr.left) * sx - pad;
      const y0 = (r.top - sr.top) * sy - pad;
      const x1 = (r.right - sr.left) * sx + pad;
      const y1 = (r.bottom - sr.top) * sy + pad;
      if (x1 <= 0 || y1 <= 0 || x0 >= 1920 || y0 >= 1080) return;
      rects.push([x0, y0, x1, y1]);
    };

    const tw = document.createTreeWalker(room, NodeFilter.SHOW_TEXT);
    const rng = document.createRange();
    let tn;
    while ((tn = tw.nextNode())) {
      if (!tn.nodeValue || !tn.nodeValue.trim()) continue;
      const pe = tn.parentElement;
      if (!pe || pe.tagName === 'SCRIPT' || pe.tagName === 'STYLE') continue;
      try {
        rng.selectNodeContents(tn);
        const crs = rng.getClientRects();
        for (let i = 0; i < crs.length; i++) addRect(crs[i]);
      } catch {}
    }
    room.querySelectorAll('svg text, .hm-pill').forEach(el => {
      try { addRect(el.getBoundingClientRect()); } catch {}
    });

    for (let i = 0; i < savedKids.length; i++) {
      const [el, tr, op] = savedKids[i];
      el.style.transform = tr;
      el.style.opacity = op;
    }
    room.style.display = savedRoom.display;
    room.style.visibility = savedRoom.visibility;
    room.style.opacity = savedRoom.opacity;
    room.style.transform = savedRoom.transform;
    return rects;
  };

  const dotOverlapArea = (cx, cy, r, rects) => {
    const ax0 = cx - r, ay0 = cy - r, ax1 = cx + r, ay1 = cy + r;
    let area = 0;
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      const ox = Math.min(ax1, b[2]) - Math.max(ax0, b[0]);
      if (ox <= 0) continue;
      const oy = Math.min(ay1, b[3]) - Math.max(ay0, b[1]);
      if (oy > 0) area += ox * oy;
    }
    return area;
  };

  const findSafeDotPos = (tx, ty, r, rects) => {
    const X_MIN = 88, X_MAX = 1832, Y_MIN = 228, Y_MAX = 804;
    const cx0 = Math.max(X_MIN, Math.min(X_MAX, tx));
    const cy0 = Math.max(Y_MIN, Math.min(Y_MAX, ty));
    if (dotOverlapArea(cx0, cy0, r, rects) === 0) {
      return { x: cx0, y: cy0, nudged: false, area: 0 };
    }
    let best = { x: cx0, y: cy0, area: dotOverlapArea(cx0, cy0, r, rects), score: 1e15, nudged: true };
    const evalCand = (cx, cy, bonus = 0) => {
      if (cx < X_MIN || cx > X_MAX || cy < Y_MIN || cy > Y_MAX) return;
      const area = dotOverlapArea(cx, cy, r, rects);
      const dist = Math.hypot(cx - tx, cy - ty);
      const score = area * 10000 + dist + bonus;
      if (score < best.score) best = { x: cx, y: cy, area, score, nudged: true };
    };
    const radii = [36, 72, 110, 152, 198, 248, 305, 370, 445, 530, 630];
    for (let ri = 0; ri < radii.length; ri++) {
      const rad = radii[ri];
      for (let ai = 0; ai < 16; ai++) {
        const ang = (ai / 16) * Math.PI * 2;
        evalCand(tx + Math.cos(ang) * rad, ty + Math.sin(ang) * rad);
      }
      if (best.area === 0) break;
    }
    // 여백 포켓(오른쪽/왼쪽 가장자리, 하단 여백 선반, 중앙 틈)도 항상 검토
    for (let x = 140; x <= 1780; x += 120) {
      evalCand(x, 782, 12);
      evalCand(x, 800, 18);
    }
    for (let y = 260; y <= 780; y += 74) {
      evalCand(1796, y, 16);
      evalCand(1750, y, 14);
      evalCand(124, y, 22);
    }
    for (let y = 270; y <= 760; y += 80) {
      evalCand(960, y, 8);
    }
    return best;
  };

  const resolveSegBeats = (seg) => {
    if (seg._resolved) return seg._resolved;
    const segDur = Math.max(0.5, seg.t1 - seg.t0);
    const rects = seg.avoidText && seg.room ? measureRoomTextRects(seg.room) : [];
    const out = (seg.beats || []).map((orig) => {
      const bt = Object.assign({}, orig);
      bt._at = bt.at > 1 ? clamp01(bt.at / segDur) : (bt.at || 0);
      if (!seg.avoidText || !rects.length) {
        bt._sx = bt.x !== undefined ? bt.x : 960;
        bt._sy = bt.y !== undefined ? bt.y : 700;
        return bt;
      }
      const sc = bt.scale || 1.08;
      const r = Math.ceil(60 * sc);
      if (bt.action === 'underline') {
        const ux0 = bt.ux0 !== undefined ? bt.ux0 : ((bt.x || 600) - 180);
        let uy0 = bt.uy0 !== undefined ? bt.uy0 : ((bt.y || 520) + 52);
        const ux1 = bt.ux1 !== undefined ? bt.ux1 : ((bt.x || 600) + 180);
        let uy1 = bt.uy1 !== undefined ? bt.uy1 : uy0;
        if (Math.abs(uy1 - uy0) <= 4 && rects.length) {
          const lx0 = Math.min(ux0, ux1), lx1 = Math.max(ux0, ux1);
          let yLine = uy0;
          for (let pass = 0; pass < 3; pass++) {
            let maxBot = null;
            for (let i = 0; i < rects.length; i++) {
              const b = rects[i];
              if (b[0] + 10 < lx1 && b[2] - 10 > lx0 && yLine > b[1] + 10 && yLine < b[3] - 6) {
                const cand = b[3] - 4;
                if (maxBot === null || cand > maxBot) maxBot = cand;
              }
            }
            if (maxBot === null) break;
            yLine = Math.min(822, maxBot);
          }
          uy0 = yLine;
          uy1 = yLine;
          bt._uy0 = uy0;
          bt._uy1 = uy1;
        }
        const off = r + 10;
        const pathClear = (dy) => {
          for (const u of [0, 0.35, 0.7, 1]) {
            const px = lerp(ux0, ux1, u);
            const py = lerp(uy0, uy1, u) + dy;
            if (py < 228 || py > 804 || dotOverlapArea(px, py, r, rects) > 0) return false;
          }
          return true;
        };
        if (pathClear(off)) {
          bt._uMode = 'below';
          bt._uDy = off;
          bt._sx = ux0;
          bt._sy = uy0 + off;
          bt._ex = ux1;
          bt._ey = uy1 + off;
        } else if (pathClear(-off)) {
          bt._uMode = 'above';
          bt._uDy = -off;
          bt._sx = ux0;
          bt._sy = uy0 - off;
          bt._ex = ux1;
          bt._ey = uy1 - off;
        } else {
          bt._uMode = 'beside';
          const safe = findSafeDotPos(ux1 + r + 16, uy1, r, rects);
          bt._sx = safe.x;
          bt._sy = safe.y;
          bt._ex = safe.x;
          bt._ey = safe.y;
        }
      } else {
        const tx = bt.x !== undefined ? bt.x : 960;
        const ty = bt.y !== undefined ? bt.y : 700;
        const safe = findSafeDotPos(tx, ty, r, rects);
        bt._sx = safe.x;
        bt._sy = safe.y;
        bt._ex = safe.x;
        bt._ey = safe.y;
        if (safe.nudged && (bt.action === 'point' || !bt.action)) {
          bt.angle = Math.round(Math.atan2(ty - safe.y, tx - safe.x) * 180 / Math.PI);
        }
        if (bt.say && !bt.saySide) {
          bt.saySide = safe.x > 1020 ? 'top-left' : 'top-right';
        }
      }
      return bt;
    });
    seg._resolved = out;
    return out;
  };

  onFrame(t => {
    let seg = DOT_TRACK[0];
    for (let i = 0; i < DOT_TRACK.length; i++) {
      if (t >= DOT_TRACK[i].t0) seg = DOT_TRACK[i];
    }
    const segDur = Math.max(0.5, seg.t1 - seg.t0);
    const localU = clamp01((t - seg.t0) / segDur);
    const beats = resolveSegBeats(seg);

    // 현재 비트와 이전 비트 찾기
    let bi = 0;
    for (let i = 0; i < beats.length; i++) {
      if (localU >= beats[i]._at) bi = i;
    }
    const b = beats[bi];
    const prev = bi > 0 ? beats[bi - 1] : b;
    const bStart = seg.t0 + b._at * segDur;
    const nextAt = bi + 1 < beats.length ? beats[bi + 1]._at : 1;
    const bDur = Math.max(0.8, (nextAt - b._at) * segDur);
    const elapsed = Math.max(0, t - bStart);

    // 이전 비트 및 현재 비트의 underline FX 렌더 (장면 내 유지)
    let fxHtml = '';
    for (let i = 0; i <= bi; i++) {
      const bt = beats[i];
      if (bt.action === 'underline') {
        const ux0 = bt.ux0 !== undefined ? bt.ux0 : ((bt.x || 600) - 180);
        const uy0 = bt._uy0 !== undefined ? bt._uy0 : (bt.uy0 !== undefined ? bt.uy0 : ((bt.y || 520) + 52));
        const ux1 = bt.ux1 !== undefined ? bt.ux1 : ((bt.x || 600) + 180);
        const uy1 = bt._uy1 !== undefined ? bt._uy1 : (bt.uy1 !== undefined ? bt.uy1 : uy0);
        const btStart = seg.t0 + bt._at * segDur;
        const btMoved = i > 0 && (Math.abs((beats[i - 1]._ex ?? beats[i - 1]._sx) - bt._sx) > 6 || Math.abs((beats[i - 1]._ey ?? beats[i - 1]._sy) - bt._sy) > 6);
        const drawStart = btStart + (btMoved ? 0.42 : 0.05);
        const p = clamp01((t - drawStart) / (bt.uDur || 0.72));
        if (p > 0.01) {
          const ex = lerp(ux0, ux1, EASE.camera(p));
          const ey = lerp(uy0, uy1, EASE.camera(p));
          const col = bt.uCol || '#F26430';
          fxHtml +=
            `<line x1="${ux0}" y1="${uy0}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${col}" stroke-width="11" stroke-linecap="round" opacity="0.28"/>` +
            `<line x1="${ux0}" y1="${uy0}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>` +
            `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="5" fill="#F1F6F5" stroke="${col}" stroke-width="2.5"/>`;
        }
      }
    }
    dotFxSvg.innerHTML = fxHtml;

    // 비트 간 위치 이동(0.45초 포물선 점프)
    const hopDur = 0.45;
    const prevEndX = prev._ex !== undefined ? prev._ex : prev._sx;
    const prevEndY = prev._ey !== undefined ? prev._ey : prev._sy;
    const curStartX = b._sx;
    const curStartY = b._sy;
    const moved = bi > 0 && (Math.abs(prevEndX - curStartX) > 6 || Math.abs(prevEndY - curStartY) > 6);
    let x = curStartX;
    let y = curStartY;
    let sx = 1, sy = 1, rot = 0, scale = b.scale || 1.08, opacity = 1;
    let expr = b.expr || 'neutral', lookX = b.lookX || 0, lookY = b.lookY || 0;
    let pointerAngle = 0, pointerLen = 0, pushSide = 0, faceOpacity = 1;

    if (moved && elapsed < hopDur) {
      const hu = elapsed / hopDur;
      const k = EASE.camera(hu);
      const arc = Math.sin(hu * Math.PI);
      x = lerp(prevEndX, curStartX, k);
      y = lerp(prevEndY, curStartY, k) - arc * 108;
      sx = 1 - 0.15 * arc;
      sy = 1 + 0.17 * arc;
      rot = (curStartX >= prevEndX ? 1 : -1) * 14 * arc;
      expr = 'excited';
    } else {
      const actT = moved ? elapsed - hopDur : elapsed;
      const actDur = Math.min(b.dur || 1.35, Math.max(0.6, bDur - (moved ? hopDur : 0)));
      const au = clamp01(actT / actDur);
      const act = b.action || 'idle';
      if (act === 'bounce_in') {
        const m = DOT_MOTION.bounce_in(au, { dropH: 300, expr: b.expr || 'excited', settleExpr: b.expr || 'happy' });
        x += m.dx; y += m.dy; sx = m.sx; sy = m.sy; rot = m.rot; opacity = m.opacity; lookY = m.lookY || 0; expr = m.expr;
      } else if (act === 'roll_in') {
        const m = DOT_MOTION.roll_in(au, { fromDx: b.fromDx || 240, radius: 56, expr: 'happy', settleExpr: b.expr || 'wink' });
        x += m.dx; y += m.dy; sx = m.sx; sy = m.sy; rot = m.rot; opacity = m.opacity; lookX = m.lookX || 0; expr = m.expr;
      } else if (act === 'point') {
        const m = DOT_MOTION.point(au, { angle: b.angle !== undefined ? b.angle : -125, expr: b.expr || 'focused' });
        x += m.dx; y += m.dy; sx = m.sx; sy = m.sy; rot = m.rot; lookX = m.lookX; lookY = m.lookY;
        pointerAngle = m.pointerAngle; pointerLen = m.pointerLen; expr = m.expr;
      } else if (act === 'underline') {
        const ux0 = b.ux0 !== undefined ? b.ux0 : (x - 180);
        const uy0 = b._uy0 !== undefined ? b._uy0 : (b.uy0 !== undefined ? b.uy0 : (y + 52));
        const ux1 = b.ux1 !== undefined ? b.ux1 : (x + 180);
        const uy1 = b._uy1 !== undefined ? b._uy1 : (b.uy1 !== undefined ? b.uy1 : uy0);
        const p = clamp01(actT / (b.uDur || 0.72));
        const k = EASE.camera(p);
        const dir = ux1 >= ux0 ? 1 : -1;
        if (b._uMode === 'beside') {
          const tipX = lerp(ux0, ux1, k);
          const tipY = lerp(uy0, uy1, k);
          x = b._sx;
          y = b._sy + Math.sin(t * 2.4) * 2.5;
          const ang = Math.atan2(tipY - y, tipX - x) * 180 / Math.PI;
          pointerAngle = ang;
          pointerLen = p < 1 ? 0.85 : 0;
          lookX = Math.cos(ang * Math.PI / 180) * 9;
          lookY = Math.sin(ang * Math.PI / 180) * 7;
          rot = p < 1 ? (tipX >= x ? 10 : -10) : 0;
          expr = b.expr || 'focused';
        } else {
          const dy = b._uDy !== undefined ? b._uDy : 68;
          x = lerp(ux0, ux1, k);
          y = lerp(uy0, uy1, k) + dy + Math.sin(p * Math.PI * 2) * 3;
          rot = p < 1 ? dir * 14 : 0;
          sx = p < 1 ? 1.07 : 1;
          sy = p < 1 ? 0.94 : 1;
          lookX = dir * 8;
          lookY = dy > 0 ? -6 : 6;
          pointerAngle = dy > 0 ? (dir > 0 ? -55 : -125) : (dir > 0 ? 55 : 125);
          pointerLen = p < 1 ? 0.85 : 0;
          expr = b.expr || 'focused';
        }
      } else if (act === 'nod') {
        const m = DOT_MOTION.nod(au, { beats: 2, expr: b.expr || 'happy' });
        y += m.dy * 0.75; sx = m.sx; sy = m.sy; rot = m.rot; lookY = m.lookY; expr = m.expr;
      } else if (act === 'shake') {
        const m = DOT_MOTION.shake(au, { beats: 2.5, expr: b.expr || 'worried' });
        x += m.dx; sx = m.sx; sy = m.sy; rot = m.rot; lookX = m.lookX; expr = m.expr;
      } else if (act === 'push_card') {
        const m = DOT_MOTION.push_card(au, { dist: b.dist || -95 });
        x += m.dx * 0.45; y += m.dy; sx = m.sx; sy = m.sy; rot = m.rot; lookX = m.lookX; pushSide = m.pushSide; expr = m.expr;
      } else if (act === 'jump') {
        const arc = Math.sin(au * Math.PI);
        y -= arc * 96; sx = 1 - 0.15 * arc; sy = 1 + 0.17 * arc; expr = b.expr || 'excited';
      } else {
        // 부드러운 호흡 유휴
        y += Math.sin(t * 2.4) * 3.5;
      }
    }

    dotHost.renderState({
      x, y, groundY: seg.groundY || 836, sx, sy, rot, scale, opacity,
      expr, lookX, lookY, pointerAngle, pointerLen, pushSide, faceOpacity,
      breathT: t,
      autoBlinkT: t,
    });

    if (b.say && elapsed < Math.min(3.2, bDur - 0.25)) {
      const en = prog(elapsed, 0.05, 0.34, 'bouncy');
      const op = clamp01((elapsed - 0.05) / 0.14) * (1 - prog(elapsed, Math.min(2.9, bDur - 0.5), Math.min(3.2, bDur - 0.25), 'power2In'));
      dotHost.say(b.say, { visible: op > 0.02, side: b.saySide || 'top-left', opacity: op, scale: lerp(0.80, 1, en) });
    } else {
      dotHost.say('', { visible: false, opacity: 0 });
    }
  });

  window.__seek(0);
})();
