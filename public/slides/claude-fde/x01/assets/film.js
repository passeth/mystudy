/* v3 Extra X01 Film — "FDE는 왜 존재하는가" (Kevin Bai FDE 101 3분 요약)
   - v3 Stage Series (human-md.ai 영감) 디자인 문법 + stage_kit.js 결정적 window.__seek(t)
   - 강연 사진·화면·슬라이드·회사 로고 미사용 (오직 공용 컷아웃 v3_host/v3_desk_duo + 새 벡터 다이어그램)
   - 발표자 주장·수치·가설에 "발표자 설명 / 발표자가 말한 수치·예시 / 발표자 가설" 태그 명시 */

(() => {
  const lerpPt = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

  const cueAt = (sid, wordOrFrac, fallbackFrac = 0.25, offsetSec = 0) => {
    const s = SC[sid];
    if (!s) return 0;
    const t0 = s.vo, dur = Math.max(0.5, s.adur);
    if (typeof wordOrFrac === 'number') return t0 + dur * clamp01(wordOrFrac) + offsetSec;
    if (typeof wordOrFrac === 'string') {
      const m = s.words.find(w => w.r.startsWith(wordOrFrac) || w.r.includes(wordOrFrac));
      if (m) return m.t + offsetSec;
    }
    return t0 + dur * fallbackFrac + offsetSec;
  };

  const imgSrc = file => {
    const ext = window.ART_EXT || '.png';
    const f = file.replace(/\.png$/i, ext);
    if (window.SHARED_ART_BASE && isHostArt(file)) return `${window.SHARED_ART_BASE}${f}`;
    if (window.ART_BASE !== undefined) return `${window.ART_BASE}${f}`;
    return `../../../art/${f}`;
  };

  const hostPlan = pickHostPlan('X01', EP.host || {
    opening_pose: 'wave',
    opening_motion: 'walk_in',
    scene_pose: 'closeup',
    endcard_pose: 'sit',
    endcard_motion: 'rise_up',
  });

  const mkArt = (parent, file, x, y, w, h, shadowW) => {
    if (isHostArt(file)) {
      return makeHostProp(parent, file, x, y, w, h, shadowW, imgSrc);
    }
    const wrap = mk(parent, '', '', `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:50% 92%;`);
    const sw = shadowW || Math.round(w * 0.65);
    mk(wrap, 'gshadow', '', `left:${Math.round((w - sw) / 2)}px;bottom:-10px;width:${sw}px;height:28px;`);
    mkImg(wrap, imgSrc(file), 'cutout', `left:0;top:0;width:${w}px;height:${h}px;`);
    return wrap;
  };

  const L1 = SC.L01, L2 = SC.L02, L3 = SC.L03, L4 = SC.L04, L5 = SC.L05, L6 = SC.L06;

  const tOpenZoomStart = C.opening_dur + 0.10;
  const tOpenZoomDive = C.opening_dur + 0.72;
  const tOpenZoomEnd = C.opening_dur + 1.80;
  const tL1Show = C.opening_dur + 1.50;

  const tL4Whip = cueAt('L04', '핵심은', 0.54, -0.50);
  const tL6Note = cueAt('L06', '정리할게요', 0.48, -0.80);

  // ---------- 0. 상단 미니멀 HUD ----------
  const hudEl = $('#hud');
  const hudLeft = $('#hud-left');
  const hudPill = $('#hud-pill');
  const hudProg = $('#hud-prog-fill');

  const HUD_SEG = [
    [0.00, true, '추가 자료 X01 · OPENING'],
    [tL1Show, false, '01 · 오늘의 질문'],
    [L2.start, false, '02 · 고객은 결과를 산다'],
    [L3.start, false, '03 · FDE가 필요한 단 한 칸'],
    [L4.start, false, '04 · dev shop (외주)'],
    [tL4Whip + 0.25, true, '04 · FDE (플랫폼 조립)'],
    [L5.start, false, '05 · 시작 전 두 질문'],
    [L6.start, false, '06 · 좋은 FDE란?'],
    [tL6Note, false, '06 · 한 줄 정리'],
    [C.end_start, true, '추가 자료 X01 · Claude FDE'],
  ];

  onFrame(t => {
    hudProg.style.transform = `scaleX(${clamp01(t / DUR).toFixed(5)})`;
    let cur = HUD_SEG[0], prev = HUD_SEG[0];
    for (let i = 0; i < HUD_SEG.length; i++) {
      if (t >= HUD_SEG[i][0]) { prev = i > 0 ? HUD_SEG[i - 1] : HUD_SEG[0]; cur = HUD_SEG[i]; }
    }
    const u = prog(t, cur[0], cur[0] + 0.45, 'sineInOut');
    const darkMix = lerp(prev[1] ? 1 : 0, cur[1] ? 1 : 0, u);
    const r = Math.round(lerp(32, 244, darkMix));
    const g = Math.round(lerp(30, 239, darkMix));
    const b = Math.round(lerp(31, 232, darkMix));
    const fg = `rgb(${r},${g},${b})`;
    hudLeft.style.color = fg;
    hudPill.style.color = fg;
    hudPill.style.background = darkMix > 0.5 ? 'rgba(244,239,232,0.14)' : 'rgba(32,30,31,0.09)';
    hudPill.style.border = `1.5px solid ${darkMix > 0.5 ? 'rgba(244,239,232,0.34)' : 'rgba(32,30,31,0.28)'}`;
    hudPill.textContent = cur[2];
    hudEl.style.opacity = t < 0.45 ? prog(t, 0.15, 0.45, 'reveal').toFixed(3) : '1';
  });

  const DOT_KF = [];
  const addDot = (t, x, y, s = 1.0, ease = 'camera') => DOT_KF.push([t, x, y, s, ease]);

  // =========================================================================
  // 1. 오프닝 표지 (Bottle Green #26512F + Sand #D1C2AF)
  // =========================================================================
  const rOpen = makeRoom('#26512F', '#D1C2AF', 25, 10);
  const openInner = mk(rOpen, '', '', 'position:absolute;inset:0;transform-origin:50% 50%;');

  const opBadge = mk(openInner, 'hm-pill acc', 'FDE 101 · KEVIN BAI 강연 요약',
    'left:96px;top:148px;font-size:24px;padding:9px 26px;border-color:#F4EFE8;letter-spacing:0.02em;');
  const opTitle = mk(openInner, 'h-hero',
    '<span style="color:#F4EFE8;">Claude FDE</span><span id="open-dot-slot" style="display:inline-block;width:68px;"></span><span style="color:#FFABC8;font-size:94px;">추가 자료 X01</span>',
    'position:absolute;left:96px;top:228px;font-size:108px;letter-spacing:-0.04em;');
  const opSub = mk(openInner, 'body-l', 'FDE는 왜 존재하는가 — Forward Deployed Engineering 101',
    'position:absolute;left:102px;top:384px;color:#F4EFE8;font-weight:700;font-size:40px;');
  const opGt1 = mk(openInner, 'gt-line', '', 'position:absolute;left:104px;top:486px;color:rgba(244,239,232,0.92);font-size:26px;');
  const opGt2 = mk(openInner, 'gt-line', '', 'position:absolute;left:104px;top:534px;color:rgba(244,239,232,0.86);font-size:23px;');

  const opCard = mk(openInner, '',
    `<div class="mono" style="font-size:17px;color:#FC4109;margin-bottom:10px;letter-spacing:0.06em;">FDE 101 · 3MIN SUMMARY</div>` +
    `<div style="background:#0B41C2;color:#F4EFE8;padding:10px 16px;border-radius:12px;font-weight:800;font-size:21px;margin-bottom:8px;">01 · Outcome (결과)</div>` +
    `<div style="background:#FC4109;color:#F4EFE8;padding:10px 16px;border-radius:12px;font-weight:800;font-size:21px;margin-bottom:8px;">02 · 2×2 매트릭스</div>` +
    `<div style="background:#201E1F;color:#F4EFE8;padding:10px 16px;border-radius:12px;font-weight:800;font-size:21px;">03 · Primitives (조립)</div>`,
    'position:absolute;left:1045px;top:495px;width:320px;background:#F4EFE8;border:2px solid #201E1F;border-radius:22px;padding:18px 20px;box-shadow:0 18px 34px -14px rgba(10,16,40,0.42);');
  const opHost = mkArt(openInner, hostPlan.openingPose.file, 1345, 178, 430, 740, 210);
  const opNote = mk(openInner, 'footnote',
    '비공식 학습 자료 · 공식 강의: Anthropic Claude FDE 학습 경로',
    'left:96px;top:886px;color:#201E1F;background:rgba(244,239,232,0.88);');

  animPop(opBadge, 0.25, 0.55, 30, 'bouncy', 0.80);
  animReveal(opTitle, 0.35, 0.68, 0, 38, 'surface');
  animReveal(opSub, 0.72, 0.56, 0, 26, 'reveal');
  animType(opGt1, 'FDE 101 · Kevin Bai 강연 요약', 1.08, 0.90, '<span class="gt">&gt;</span>', false);
  animType(opGt2, 'AI Engineer (2026-07-28) · 우리말 3분 정리', 1.80, 1.00, '<span class="gt">&gt;</span>', true);
  animHostEnter(opHost, 0.48, hostPlan.openingMotion);
  animPop(opCard, 0.88, 0.70, 65, 'bouncy', 0.78);
  animReveal(opNote, 1.30, 0.48, 0, 14, 'reveal');
  markPop(0.52, 'open_host');
  markTick(1.08, 'open_type');

  onFrame(t => {
    if (t >= tOpenZoomEnd) { rOpen.style.visibility = 'hidden'; return; }
    rOpen.style.visibility = 'visible';
    const unfurl = prog(t, 0.0, 0.55, 'camera');
    rOpen.style.clipPath = unfurl < 1
      ? `inset(${((1 - unfurl) * 50).toFixed(2)}% 0 ${((1 - unfurl) * 50).toFixed(2)}% 0)`
      : 'none';
    if (t > C.opening_dur - 0.15) {
      const ex = prog(t, C.opening_dur - 0.15, C.opening_dur + 0.65, 'exit');
      openInner.style.transform = `translate3d(0,${lerp(0, -130, ex).toFixed(1)}px,0)`;
      openInner.style.opacity = (1 - clamp01((t - (C.opening_dur - 0.10)) / 0.55)).toFixed(3);
    } else {
      openInner.style.transform = 'none';
      openInner.style.opacity = '1';
    }
  });

  // 1B. 로그 스케일 글자 관통 줌: "왜?" -> L01 핑크 벽 (#FFABC8)
  const rZoom = mk('#stage', 'room', '', 'background:transparent;z-index:16;visibility:hidden;pointer-events:none;');
  const zWrap = mk(rZoom, '', '', 'position:absolute;inset:0;transform-origin:860px 510px;');
  const zWord = mk(zWrap, 'h-giant', '왜?',
    'position:absolute;left:0;right:0;top:300px;text-align:center;color:#FFABC8;font-size:360px;text-shadow:0 22px 44px rgba(10,30,18,0.32);');
  const zSub = mk(rZoom, 'body-m', '엔지니어를 고객사 현장에 보내는 이유',
    'position:absolute;left:0;right:0;top:718px;text-align:center;color:#F4EFE8;font-weight:700;');
  markCut(tOpenZoomDive, 'open_word_zoom');
  onFrame(t => {
    if (t < tOpenZoomStart || t >= tOpenZoomEnd) { rZoom.style.visibility = 'hidden'; return; }
    rZoom.style.visibility = 'visible';
    if (t < tOpenZoomDive) {
      const u = prog(t, tOpenZoomStart, tOpenZoomDive - 0.04, 'rise');
      zWrap.style.transform = `translate3d(0,${lerp(85, 0, u).toFixed(1)}px,0) scale(${lerp(0.68, 1, u).toFixed(4)})`;
      zWord.style.opacity = clamp01((t - tOpenZoomStart) / 0.20).toFixed(3);
      zSub.style.opacity = prog(t, tOpenZoomStart + 0.18, tOpenZoomDive - 0.08, 'reveal').toFixed(3);
    } else {
      const u = prog(t, tOpenZoomDive, tOpenZoomEnd - 0.08, 'power2InOut');
      const s = Math.pow(32, u);
      const fu = prog(t, tOpenZoomDive, tOpenZoomEnd - 0.15, 'sineInOut');
      zWrap.style.transform = `translate3d(${lerp(0, 100, fu).toFixed(1)}px,${lerp(0, 28, fu).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      zWord.style.opacity = '1';
      zSub.style.opacity = (1 - clamp01((t - tOpenZoomDive) / 0.22)).toFixed(3);
    }
  });

  // =========================================================================
  // 2. L01 · 오늘의 질문 — 회의실 임원 & 현장 엔지니어 + 천천히 Dolly-In
  // =========================================================================
  const r1 = makeRoom('#FFABC8', '#D7B583', 24, 22);
  const r1Cam = mk(r1, '', '', 'position:absolute;inset:0;transform-origin:68% 52%;');

  const l1Hdr = mk(r1, 'h-ch', '<span class="hash">##</span>오늘의 질문',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l1Sub = mk(r1, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(l1Hdr, tL1Show + 0.10, 0.50, 0, 22, 'reveal');
  animType(l1Sub, '소프트웨어 회사가 왜 엔지니어를 고객사 현장에 보낼까?', tL1Show + 0.35, 1.4, '<span class="gt">&gt;</span>', false);

  const l1Duo = mkArt(r1Cam, 'v3_desk_duo.png', 510, 325, 900, 560, 720);
  animPop(l1Duo, tL1Show + 0.20, 0.72, 70, 'bouncy', 0.86);

  const l1ExecTag = mk(r1Cam, 'hm-pill', '고객사 임원', 'left:310px;top:410px;font-size:28px;padding:10px 26px;');
  const l1EngTag = mk(r1Cam, 'hm-pill acc', '현장 엔지니어 · FDE', 'left:1340px;top:388px;font-size:28px;padding:10px 26px;');
  const l1Q = mk(r1Cam, '', '?',
    'position:absolute;left:1415px;top:268px;width:88px;height:88px;border-radius:50%;background:#201E1F;color:#F8D867;font-family:var(--f-disp);font-size:56px;font-weight:900;display:flex;align-items:center;justify-content:center;border:3px solid #F4EFE8;box-shadow:0 16px 32px rgba(32,30,31,0.34);');

  const tL1Talk = cueAt('L01', '케빈', 0.34);
  const tL1Bio = cueAt('L01', '라이플링에서', 0.68);
  animPop(l1ExecTag, tL1Show + 0.50, 0.50, 30, 'bouncy', 0.82);
  animPop(l1EngTag, tL1Show + 0.80, 0.50, 30, 'bouncy', 0.82);
  animPop(l1Q, tL1Show + 1.15, 0.58, 40, 'bouncy', 0.65);
  markPop(tL1Show + 1.15, 'l1_q_pop');

  // 하단 발표자 경력 각주 (고정, 줌 영향 없음)
  const l1Bio = mk(r1, 'footnote',
    'Kevin Bai · Anthropic Applied AI (발표 당시) · 전 Rippling 첫 FDE · 전 Palantir',
    'left:96px;top:870px;color:#201E1F;background:rgba(244,239,232,0.92);font-size:22px;padding:8px 20px;border:1.5px solid #201E1F;border-radius:10px;');
  animReveal(l1Bio, tL1Talk, 0.52, 0, 18, 'reveal');
  markTick(tL1Bio, 'l1_bio');

  addDot(tL1Show + 0.35, 72, 148, 0.95, 'camera');
  addDot(L2.start - 1.05, 72, 148, 0.95, 'camera');

  onFrame(t => {
    if (t < tL1Show - 0.02 || t >= L2.start + 0.12) { r1.style.visibility = 'hidden'; return; }
    r1.style.visibility = 'visible';
    r1.style.opacity = t < tL1Show + 0.24 ? prog(t, tL1Show, tL1Show + 0.24, 'linear').toFixed(3) : '1';
    // 천천히 엔지니어 쪽으로 Dolly-In (1.00 -> 1.16)
    const dolly = prog(t, L1.vo + 1.0, L2.start - 1.0, 'sineInOut');
    r1Cam.style.transform = `scale(${lerp(1.0, 1.16, dolly).toFixed(4)})`;
  });

  // =========================================================================
  // 3. L02 · 고객은 결과를 산다 (Dot Wipe -> Sky #5D9DC5 + Table #EFEDE8)
  //    Act A: 왼쪽 접시(플랫폼) + 오른쪽 접시(사람의 시간) -> 중앙 "결과(outcome)" 합체
  //    Act B: 소비재 임원 생각 풍선 ("진열대 확보", "판매량") vs 흐려진 "데이터 구조"
  // =========================================================================
  addDot(L2.start - 0.55, 960, 540, 1.15, 'camera');
  addDot(L2.start, 960, 540, 82.0, 'dive');
  addDot(L2.start + 0.62, 72, 148, 0.95, 'surface');
  markCut(L2.start, 'dot_wipe_L02');

  const r2 = makeRoom('#5D9DC5', '#EFEDE8', 24, 24);
  const l2Hdr = mk(r2, 'h-ch', '<span class="hash">##</span>고객은 결과를 산다',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l2Sub = mk(r2, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(l2Hdr, L2.start + 0.25, 0.50, 0, 22, 'reveal');
  animType(l2Sub, '소프트웨어도, 엔지니어의 시간도 아닌 — 결과(outcome)', L2.start + 0.55, 1.4, '<span class="gt">&gt;</span>', false);

  const tL2Hidden = cueAt('L02', '숨은', 0.20);
  const tL2Merge = cueAt('L02', '묶어서', 0.36);
  const tL2Outcome = cueAt('L02', '결과예요', 0.54);
  const tL2Exec = cueAt('L02', '소비재', 0.66);
  const tL2Shelf = cueAt('L02', '진열대를', 0.80);
  const tL2Sales = cueAt('L02', '매출이', 0.90);

  // Act A: 두 접시 -> 중앙 합체
  const l2ActA = mk(r2, '', '', 'position:absolute;inset:0;');
  const plateL = mk(l2ActA, '',
    `<div class="mono" style="font-size:19px;color:#0B41C2;font-weight:700;margin-bottom:8px;">SOFTWARE</div>` +
    `<div style="font-size:40px;font-weight:900;color:#201E1F;">플랫폼</div>` +
    `<div style="font-size:23px;color:#5D5854;margin-top:8px;font-weight:700;">학습 · 직원 교육의 숨은 비용</div>`,
    'position:absolute;left:0;top:370px;width:520px;padding:34px 36px;text-align:center;background:#F4EFE8;border:3px solid #201E1F;border-radius:999px;box-shadow:0 20px 40px -16px rgba(32,30,31,0.34);');
  const plateR = mk(l2ActA, '',
    `<div class="mono" style="font-size:19px;color:#26512F;font-weight:700;margin-bottom:8px;">SERVICE</div>` +
    `<div style="font-size:40px;font-weight:900;color:#201E1F;">사람의 시간</div>` +
    `<div style="font-size:23px;color:#5D5854;margin-top:8px;font-weight:700;">현장 투입 · 맞춤 구성</div>`,
    'position:absolute;left:0;top:370px;width:520px;padding:34px 36px;text-align:center;background:#F4EFE8;border:3px solid #201E1F;border-radius:999px;box-shadow:0 20px 40px -16px rgba(32,30,31,0.34);');
  const plateCenter = mk(l2ActA, '',
    `<div class="mono" style="font-size:21px;color:#FFABC8;font-weight:700;letter-spacing:0.08em;margin-bottom:8px;">WHAT CUSTOMERS ACTUALLY BUY</div>` +
    `<div style="font-size:66px;font-weight:900;color:#F4EFE8;">결과 <span class="ser-it" style="font-size:60px;color:#F8D867;margin-left:10px;">outcome</span></div>` +
    `<div style="font-size:25px;color:rgba(244,239,232,0.88);margin-top:12px;font-weight:600;">제품 + 사람 = 고객이 원하는 성과 한 접시</div>`,
    'position:absolute;left:510px;top:330px;width:900px;padding:42px 46px;text-align:center;background:#201E1F;border:4px solid #FC4109;border-radius:999px;box-shadow:0 26px 56px -18px rgba(32,30,31,0.50);opacity:0;');
  markPop(tL2Outcome, 'l2_outcome_pop');

  // Act B: 소비재 회사 임원의 생각 풍선
  const l2ActB = mk(r2, '', '', 'position:absolute;inset:0;opacity:0;');
  const dimData = mk(l2ActB, '',
    `<div class="mono" style="font-size:17px;color:#5D5854;margin-bottom:4px;">BACKEND DETAIL</div>` +
    `<div style="font-size:28px;font-weight:700;color:#5D5854;text-decoration:line-through;">데이터 구조 · 파이프라인</div>`,
    'position:absolute;left:130px;top:350px;width:440px;padding:24px 28px;background:rgba(244,239,232,0.52);border:2px dashed #5D5854;border-radius:22px;opacity:0.55;');
  const bub1 = mk(l2ActB, 'hm-bub tail-l',
    `<span class="mono" style="font-size:18px;color:#FC4109;display:block;margin-bottom:6px;">소비재 임원 관심사 01</span>` +
    `<span style="font-size:44px;font-weight:900;">진열대를 얼마나 더 얻었나?</span>`,
    'left:640px;top:290px;width:1120px;');
  const bub2 = mk(l2ActB, 'hm-bub tail-l',
    `<span class="mono" style="font-size:18px;color:#26512F;display:block;margin-bottom:6px;">소비재 임원 관심사 02</span>` +
    `<span style="font-size:44px;font-weight:900;">판매량 · 매출이 얼마나 늘었나?</span>`,
    'left:640px;top:510px;width:1120px;');
  animPop(bub1, tL2Shelf, 0.56, 44, 'bouncy', 0.80);
  animPop(bub2, tL2Sales, 0.56, 44, 'bouncy', 0.80);
  markPop(tL2Shelf, 'l2_shelf_bub');
  markPop(tL2Sales, 'l2_sales_bub');

  onFrame(t => {
    if (t < L2.start - 0.02 || t >= L3.start + 0.95) { r2.style.visibility = 'hidden'; return; }
    r2.style.visibility = 'visible';
    const swB = prog(t, tL2Exec - 0.25, tL2Exec + 0.35, 'camera');
    l2ActA.style.opacity = (1 - swB).toFixed(3);
    l2ActA.style.transform = `translate3d(${lerp(0, -110, swB).toFixed(1)}px,0,0)`;
    l2ActB.style.opacity = swB.toFixed(3);
    l2ActB.style.transform = `translate3d(${lerp(100, 0, swB).toFixed(1)}px,0,0)`;

    const enterU = prog(t, L2.vo + 0.15, L2.vo + 0.75, 'bouncy');
    const mU = prog(t, tL2Merge, tL2Merge + 0.95, 'camera');
    const outU = prog(t, tL2Outcome - 0.10, tL2Outcome + 0.55, 'bouncy');
    const lx = lerp(170, 680, mU);
    const rx = lerp(1230, 720, mU);
    plateL.style.opacity = (clamp01((t - L2.vo) / 0.22) * (1 - clamp01((t - (tL2Outcome - 0.15)) / 0.28))).toFixed(3);
    plateL.style.transform = `translate3d(${lx.toFixed(1)}px,${lerp(50, 0, enterU).toFixed(1)}px,0)`;
    plateR.style.opacity = (clamp01((t - tL2Hidden) / 0.25) * (1 - clamp01((t - (tL2Outcome - 0.15)) / 0.28))).toFixed(3);
    plateR.style.transform = `translate3d(${rx.toFixed(1)}px,${lerp(50, 0, enterU).toFixed(1)}px,0)`;
    plateCenter.style.opacity = clamp01((t - (tL2Outcome - 0.10)) / 0.25).toFixed(3);
    plateCenter.style.transform = `scale(${lerp(0.74, 1.0, outU).toFixed(4)})`;
  });

  // =========================================================================
  // 4. L03 · FDE가 필요한 단 한 칸 (Circle Iris -> Mustard #C0902F + Table #EFEDE8)
  //    2x2 매트릭스 + FDE 칸 줌인 + 우측 "발표자가 말한 수치·예시" 비교 카드
  // =========================================================================
  const tL3Iris = L3.start - 0.15;
  markCut(tL3Iris, 'iris_L03');

  const r3 = makeRoom('#C0902F', '#EFEDE8', 23, 26);
  const l3Hdr = mk(r3, 'h-ch', '<span class="hash">##</span>FDE가 필요한 단 한 칸',
    'position:absolute;left:96px;top:106px;color:#201E1F;font-size:64px;');
  const l3Sub = mk(r3, 'gt-line', '', 'position:absolute;left:102px;top:194px;color:#201E1F;font-size:24px;');
  animReveal(l3Hdr, L3.start + 0.25, 0.48, 0, 20, 'reveal');
  animType(l3Sub, '무엇을 파나 (제품 복잡도) × 누가 사나 (구매자 유형)', L3.start + 0.50, 1.4, '<span class="gt">&gt;</span>', false);

  const tL3Dev = cueAt('L03', '복잡한', 0.22);
  const tL3Saas = cueAt('L03', '설정만', 0.40);
  const tL3Fde = cueAt('L03', '단', 0.56);
  const tL3Deal = cueAt('L03', '발표자는', 0.78);

  // 좌측 2x2 매트릭스 컨테이너
  const matWrap = mk(r3, '', '',
    'position:absolute;left:96px;top:258px;width:1130px;height:552px;transform-origin:78% 28%;');
  // 가로축 라벨 (누가 사나)
  mk(matWrap, '',
    `<div class="mono" style="position:absolute;left:210px;top:0;width:450px;text-align:center;font-size:21px;font-weight:800;color:#201E1F;">기술 구매자</div>` +
    `<div class="mono" style="position:absolute;left:676px;top:0;width:450px;text-align:center;font-size:21px;font-weight:800;color:#201E1F;">비기술 구매자</div>`,
    '');
  // 세로축 라벨 (무엇을 파나)
  mk(matWrap, '',
    `<div style="position:absolute;left:0;top:125px;width:196px;text-align:right;padding-right:16px;font-size:22px;font-weight:800;color:#201E1F;line-height:1.3;">복잡한<br>기술 제품</div>` +
    `<div style="position:absolute;left:0;top:378px;width:196px;text-align:right;padding-right:16px;font-size:22px;font-weight:800;color:#201E1F;line-height:1.3;">설정만 하면<br>되는 도구</div>`,
    '');

  const cellStyle = 'position:absolute;width:450px;height:242px;border:2.5px solid #201E1F;border-radius:22px;padding:24px 28px;display:flex;flex-direction:column;justify-content:center;';
  const cTL = mk(matWrap, '',
    `<div class="mono" style="font-size:18px;color:#0B41C2;font-weight:700;margin-bottom:8px;">개발자 대상</div>` +
    `<div style="font-size:38px;font-weight:900;color:#201E1F;">DevRel</div>` +
    `<div style="font-size:22px;color:#4A4644;margin-top:8px;font-weight:600;">고객이 스스로 복잡함을 소화</div>`,
    `${cellStyle}left:210px;top:40px;background:#F4EFE8;`);
  const cTR = mk(matWrap, '',
    `<div class="mono" style="font-size:18px;color:#F8D867;font-weight:700;margin-bottom:8px;">★ FDE가 필요한 단 한 칸</div>` +
    `<div style="font-family:var(--f-disp);font-size:66px;font-weight:900;color:#F4EFE8;line-height:1;">FDE</div>` +
    `<div style="font-size:23px;color:rgba(244,239,232,0.92);margin-top:10px;font-weight:700;">복잡한 기술 제품 × 비기술 구매자</div>`,
    `${cellStyle}left:676px;top:40px;background:#FC4109;border:4px solid #201E1F;box-shadow:0 22px 44px -16px rgba(252,65,9,0.55);`);
  const cBL = mk(matWrap, '',
    `<div class="mono" style="font-size:17px;color:#6E6862;font-weight:700;margin-bottom:6px;">SELF-SERVE</div>` +
    `<div style="font-size:30px;font-weight:800;color:#5D5854;">셀프 서비스 도구</div>`,
    `${cellStyle}left:210px;top:300px;background:rgba(244,239,232,0.58);`);
  const cBR = mk(matWrap, '',
    `<div class="mono" style="font-size:18px;color:#26512F;font-weight:700;margin-bottom:8px;">STANDARD SAAS</div>` +
    `<div style="font-size:36px;font-weight:900;color:#201E1F;">일반 SaaS 영업</div>` +
    `<div style="font-size:22px;color:#4A4644;margin-top:8px;font-weight:600;">설정만으로 바로 도입 가능</div>`,
    `${cellStyle}left:676px;top:300px;background:#F4EFE8;`);

  animPop(cTL, tL3Dev, 0.52, 34, 'bouncy', 0.82);
  animReveal(cBL, tL3Dev + 0.25, 0.45, 0, 20, 'reveal');
  animPop(cBR, tL3Saas, 0.52, 34, 'bouncy', 0.82);
  animPop(cTR, tL3Fde, 0.62, 46, 'bouncy', 0.72);
  markTick(tL3Dev, 'l3_dev');
  markTick(tL3Saas, 'l3_saas');
  markPop(tL3Fde, 'l3_fde_cell');

  // 우측 발표자 예시 비교 카드 (내레이션에 없는 화면 보강 — 필수 태그 명시!)
  const dealCard = mk(r3, '',
    `<div class="mono" style="display:inline-block;background:#201E1F;color:#FFABC8;font-size:17px;font-weight:700;padding:6px 14px;border-radius:999px;margin-bottom:14px;">발표자가 말한 수치·예시 (Kevin Bai)</div>` +
    `<div style="font-size:28px;font-weight:900;color:#201E1F;margin-bottom:22px;">평균 계약 규모 비교 예시</div>` +
    `<div style="margin-bottom:18px;"><div style="display:flex;justify-content:space-between;font-size:23px;font-weight:800;margin-bottom:6px;"><span>Palantir</span><span style="color:#0B41C2;">약 400만 달러</span></div>` +
    `<div style="height:26px;background:#ECE6DC;border-radius:999px;overflow:hidden;border:1.5px solid #201E1F;"><div style="width:100%;height:100%;background:#0B41C2;"></div></div></div>` +
    `<div style="margin-bottom:18px;"><div style="display:flex;justify-content:space-between;font-size:23px;font-weight:800;margin-bottom:6px;"><span>ServiceNow</span><span style="color:#26512F;">약 120만 달러</span></div>` +
    `<div style="height:26px;background:#ECE6DC;border-radius:999px;overflow:hidden;border:1.5px solid #201E1F;"><div style="width:30%;height:100%;background:#26512F;"></div></div></div>` +
    `<div style="margin-bottom:16px;"><div style="display:flex;justify-content:space-between;font-size:23px;font-weight:800;margin-bottom:6px;"><span>Workday</span><span style="color:#8A5400;">약 60만 달러</span></div>` +
    `<div style="height:26px;background:#ECE6DC;border-radius:999px;overflow:hidden;border:1.5px solid #201E1F;"><div style="width:15%;height:100%;background:#C85A2C;"></div></div></div>` +
    `<div class="mono" style="font-size:15px;color:#5D5854;">※ 강연 속 발표자 설명 기준 (로고 미사용)</div>`,
    'position:absolute;left:1270px;top:298px;width:554px;padding:28px 30px;background:#FFFFFF;border:2.5px solid #201E1F;border-radius:24px;box-shadow:0 20px 42px -16px rgba(32,30,31,0.34);');
  animPop(dealCard, tL3Deal, 0.58, 46, 'bouncy', 0.82);
  markPop(tL3Deal, 'l3_deal_card');

  addDot(L3.start + 0.50, 72, 148, 0.95, 'camera');

  onFrame(t => {
    if (t < tL3Iris - 0.02 || t >= L4.start + 0.15) { r3.style.visibility = 'hidden'; return; }
    r3.style.visibility = 'visible';
    if (t < tL3Iris + 0.88) {
      const u = prog(t, tL3Iris, tL3Iris + 0.88, 'power2In');
      r3.style.clipPath = `circle(${lerp(0, 2350, u).toFixed(1)}px at 960px 540px)`;
    } else {
      r3.style.clipPath = 'none';
    }
    // FDE 칸 강조 줌인 후 비교 카드 나올 때 부드럽게 원위치
    const zIn = prog(t, tL3Fde, tL3Fde + 0.70, 'camera');
    const zOut = prog(t, tL3Deal - 0.25, tL3Deal + 0.45, 'camera');
    const s = lerp(1.0, 1.12, zIn * (1 - zOut));
    matWrap.style.transform = `scale(${s.toFixed(4)})`;
  });

  // =========================================================================
  // 5. L04 · 플랫폼 없이 하면 개발 외주 (2-Panel Horizontal Whip Pan!)
  //    Panel ①: dev shop (흔들리는 맞춤 탑 5개) -> Whip Pan -> Panel ②: FDE (공용 블록 상자 조립)
  // =========================================================================
  const r4 = mk('#stage', 'room', '', 'background:#CB9CF8;z-index:28;visibility:hidden;');
  const r4Track = mk(r4, '', '', 'position:absolute;left:0;top:0;width:3840px;height:1080px;will-change:transform;');

  // --- Panel ①: dev shop (x = 0) ---
  const p4a = mk(r4Track, '', '', 'position:absolute;left:0;top:0;width:1920px;height:1080px;background:#CB9CF8;overflow:hidden;');
  mk(p4a, 'wall-light');
  mk(p4a, 'floor', '', 'height:calc(22% + 40px);background:#201E1F;');
  mk(p4a, 'h-ch', '<span class="hash">##</span>플랫폼 없이 하면 개발 외주',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:64px;');
  mk(p4a, 'hm-pill acc', 'dev shop', 'left:1080px;top:118px;font-size:27px;padding:9px 26px;');
  mk(p4a, 'hm-pill ink', '발표자 설명 · Kevin Bai', 'left:1305px;top:118px;font-size:23px;padding:10px 22px;');
  mk(p4a, 'gt-line', '<span class="gt">&gt;</span>고객마다 처음부터 따로 쌓으면 유지보수가 손익을 먹어 치운다',
    'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');

  const tL4Warn = cueAt('L04', '유지보수', 0.28);
  const towers = [0, 1, 2, 3, 4].map(ti => {
    const x = 148 + ti * 336;
    const h = 320 + (ti % 3) * 44;
    const cols = ['#C85A2C', '#5D9DC5', '#A67325', '#26512F', '#0B41C2'];
    const tw = mk(p4a, '',
      `<div style="position:absolute;top:16px;left:0;right:0;text-align:center;font-size:21px;font-weight:800;color:#F4EFE8;">고객 ${ti + 1} 전용</div>` +
      `<div style="position:absolute;top:56px;left:22px;right:22px;height:34px;background:rgba(255,255,255,0.22);border-radius:8px;"></div>` +
      `<div style="position:absolute;top:104px;left:22px;right:22px;height:34px;background:rgba(255,255,255,0.18);border-radius:8px;"></div>` +
      `<div style="position:absolute;bottom:22px;left:0;right:0;text-align:center;" class="mono"><span style="background:#FC4109;color:#F4EFE8;padding:4px 12px;border-radius:999px;font-size:16px;">⚠ 유지보수</span></div>`,
      `position:absolute;left:${x}px;bottom:238px;width:270px;height:${h}px;background:${cols[ti]};border:3px solid #201E1F;border-radius:18px 18px 0 0;transform-origin:50% 100%;box-shadow:0 18px 34px -14px rgba(32,30,31,0.40);`);
    animPop(tw, L4.vo + 0.20 + ti * 0.14, 0.54, 60, 'bouncy', 0.80);
    return { el: tw, phase: ti * 1.3, dir: ti % 2 ? 1 : -1 };
  });

  const devWarnBar = mk(p4a, 'hm-pill acc', '유지보수 비용이 손익을 잠식 · 엔지니어 번아웃 이탈',
    'left:470px;top:276px;font-size:30px;padding:13px 34px;border-color:#201E1F;');
  animPop(devWarnBar, tL4Warn, 0.56, 36, 'bouncy', 0.80);
  markPop(tL4Warn, 'l4_dev_warn');

  // --- Panel ②: FDE 플랫폼 조립 (x = 1920) ---
  const p4b = mk(r4Track, '', '', 'position:absolute;left:1920px;top:0;width:1920px;height:1080px;background:#26512F;overflow:hidden;');
  mk(p4b, 'wall-light');
  mk(p4b, 'floor', '', 'height:calc(22% + 40px);background:#D1C2AF;');
  mk(p4b, 'h-ch', '<span class="hash">##</span>공용 플랫폼 위에서 조립 = FDE',
    'position:absolute;left:96px;top:112px;color:#F4EFE8;font-size:62px;');
  mk(p4b, 'hm-pill pink', 'primitives (공용 구성요소)', 'left:1230px;top:118px;font-size:25px;padding:9px 24px;');
  mk(p4b, 'gt-line', '<span class="gt">&gt;</span>같은 블록 상자에서 꺼내 고객마다 다른 모양으로 조립한다',
    'position:absolute;left:102px;top:202px;color:#FFABC8;font-size:25px;');

  const tL4Assem = cueAt('L04', '조립하는', 0.68);
  const tL4Promote = cueAt('L04', '올려요', 0.88);

  // 상단: 고객 A / B / C 서로 다른 조립 결과
  const custs = [
    { name: '고객 A 구성', blocks: ['연결', '분석', '커스텀 UI'], x: 140 },
    { name: '고객 B 구성', blocks: ['연결', '평가', '사내 알림'], x: 710 },
    { name: '고객 C 구성', blocks: ['연결', '분석', '승인 흐름'], x: 1280 },
  ];
  custs.forEach((c, ci) => {
    const box = mk(p4b, '',
      `<div class="mono" style="font-size:18px;color:#FC4109;font-weight:700;margin-bottom:10px;">CUSTOMER 0${ci + 1}</div>` +
      `<div style="font-size:30px;font-weight:900;color:#201E1F;margin-bottom:14px;">${c.name}</div>` +
      `<div style="display:flex;gap:8px;flex-wrap:wrap;">` +
      c.blocks.map((b, bi) => `<span style="background:${bi < 2 ? '#0B41C2' : '#FC4109'};color:#F4EFE8;font-size:20px;font-weight:700;padding:6px 14px;border-radius:10px;">${b}</span>`).join('') +
      `</div>`,
      `position:absolute;left:${c.x}px;top:292px;width:500px;padding:24px 28px;background:#F4EFE8;border:2.5px solid #201E1F;border-radius:22px;box-shadow:0 18px 34px -14px rgba(0,0,0,0.34);`);
    animPop(box, tL4Assem + ci * 0.22, 0.54, 46, 'bouncy', 0.80);
    markTick(tL4Assem + ci * 0.22, `l4_cust_${ci}`);
  });

  // 하단: 공용 플랫폼 블록 상자 (Primitives)
  const platBox = mk(p4b, '',
    `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">` +
    `<div style="font-size:34px;font-weight:900;color:#F4EFE8;">공용 플랫폼 · Primitives (공용 구성요소)</div>` +
    `<span class="mono" style="background:#FFABC8;color:#201E1F;font-size:18px;font-weight:800;padding:6px 16px;border-radius:999px;">공통 기능은 플랫폼으로 승격 ↑</span></div>` +
    `<div style="display:flex;gap:14px;">` +
    ['데이터 연결', '권한 · 보안', '에이전트 실행', '평가 · 관측'].map(bk =>
      `<div style="flex:1;background:#0B41C2;color:#F4EFE8;padding:14px 18px;border-radius:14px;font-size:24px;font-weight:800;text-align:center;border:1.5px solid rgba(244,239,232,0.35);">${bk}</div>`
    ).join('') + `</div>`,
    'position:absolute;left:140px;top:576px;width:1640px;padding:26px 32px;background:#201E1F;border:3px solid #F4EFE8;border-radius:24px;box-shadow:0 22px 44px -16px rgba(0,0,0,0.45);');
  animPop(platBox, tL4Whip + 0.55, 0.58, 44, 'bouncy', 0.84);
  markPop(tL4Promote, 'l4_promote');

  markCut(L4.start, 'cut_L04');
  markCut(tL4Whip, 'whip_pan_L04_fde');
  addDot(L4.start + 0.4, 72, 148, 0.95, 'camera');
  addDot(tL4Whip + 0.65, 72, 148, 0.95, 'camera');

  onFrame(t => {
    if (t < L4.start - 0.02 || t >= L5.start + 0.95) { r4.style.visibility = 'hidden'; return; }
    r4.style.visibility = 'visible';
    const wp = prog(t, tL4Whip, tL4Whip + 0.58, 'camera');
    r4Track.style.transform = `translate3d(${(-1920 * wp).toFixed(1)}px,0,0)`;

    // Panel ① 흔들리는 탑
    const wobAmp = prog(t, tL4Warn - 0.5, tL4Warn + 0.5, 'linear') * 4.5;
    towers.forEach(tw => {
      if (t >= tL4Warn - 0.5 && t < tL4Whip + 0.4) {
        const ang = Math.sin(t * 5.2 + tw.phase) * wobAmp * tw.dir;
        tw.el.style.transform = `rotate(${ang.toFixed(2)}deg)`;
      }
    });

    if (t >= L5.start) {
      const cu = prog(t, L5.start, L5.start + 0.85, 'camera');
      r4.style.transform = `translate3d(0,${lerp(0, -1080, cu).toFixed(1)}px,0)`;
    } else {
      r4.style.transform = 'none';
    }
  });

  // =========================================================================
  // 6. L05 · 시작 전 두 질문, 그리고 지금 달라진 것 (Crane Down -> Butter #F8D867)
  //    Act A: 체크카드 두 장
  //    Act B: 크게 줌아웃 + 여러 회사 제품 상자(+ Agent) + "발표자 가설 (Kevin Bai)"
  // =========================================================================
  markCut(L5.start, 'crane_down_L05');
  const r5 = makeRoom('#F8D867', '#D1C2AF', 24, 30);
  const l5Hdr = mk(r5, 'h-ch', '<span class="hash">##</span>시작 전 두 질문 · 달라진 것',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:64px;');
  const l5Sub = mk(r5, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(l5Hdr, L5.start + 0.35, 0.48, 0, 20, 'reveal');
  animType(l5Sub, '도입 전 점검 두 가지 · 에이전트형 소프트웨어 시대의 변화', L5.start + 0.65, 1.4, '<span class="gt">&gt;</span>', false);

  const tL5Q1 = cueAt('L05', '정말', 0.14);
  const tL5Q2 = cueAt('L05', '조립할', 0.32);
  const tL5Shift = cueAt('L05', '지금', 0.46);
  const tL5Hypo = cueAt('L05', '틈새였던', 0.78);

  // Act A: 체크카드 두 장
  const l5ActA = mk(r5, '', '', 'position:absolute;inset:0;');
  const qCard1 = mk(l5ActA, '',
    `<div class="mono" style="display:inline-block;background:#FC4109;color:#F4EFE8;font-size:20px;font-weight:800;padding:6px 18px;border-radius:999px;margin-bottom:18px;">QUESTION 01</div>` +
    `<div style="font-size:44px;font-weight:900;color:#201E1F;line-height:1.28;margin-bottom:14px;">정말 필요한가?</div>` +
    `<div style="font-size:27px;color:#4A4644;font-weight:700;">유행이라 원하는 게 아니라, 제품 구조상 꼭 필요한가</div>`,
    'position:absolute;left:110px;top:308px;width:820px;min-height:360px;padding:38px 40px;background:#FFFFFF;border:3px solid #201E1F;border-radius:26px;box-shadow:0 22px 44px -18px rgba(32,30,31,0.30);');
  const qCard2 = mk(l5ActA, '',
    `<div class="mono" style="display:inline-block;background:#0B41C2;color:#F4EFE8;font-size:20px;font-weight:800;padding:6px 18px;border-radius:999px;margin-bottom:18px;">QUESTION 02</div>` +
    `<div style="font-size:44px;font-weight:900;color:#201E1F;line-height:1.28;margin-bottom:14px;">조립할 플랫폼이 있나?</div>` +
    `<div style="font-size:27px;color:#4A4644;font-weight:700;">없다면 공용 구성요소에 투자할 준비가 되어 있는가</div>`,
    'position:absolute;left:990px;top:308px;width:820px;min-height:360px;padding:38px 40px;background:#FFFFFF;border:3px solid #201E1F;border-radius:26px;box-shadow:0 22px 44px -18px rgba(32,30,31,0.30);');
  animPop(qCard1, tL5Q1, 0.56, 56, 'bouncy', 0.80);
  animPop(qCard2, tL5Q2, 0.56, 56, 'bouncy', 0.80);
  markPop(tL5Q1, 'l5_q1');
  markPop(tL5Q2, 'l5_q2');

  // Act B: 크게 줌아웃 + 에이전트형 제품 상자들 + 필수 "발표자 가설 (Kevin Bai)" 태그!
  const l5ActB = mk(r5, '', '', 'position:absolute;inset:0;opacity:0;');
  const hypoBadge = mk(l5ActB, 'hm-pill ink', '발표자 가설 · Kevin Bai',
    'left:1340px;top:118px;font-size:24px;padding:10px 26px;border-color:#201E1F;');
  animPop(hypoBadge, tL5Shift + 0.20, 0.50, 26, 'bouncy', 0.84);
  const l5Zoom = mk(l5ActB, '', '', 'position:absolute;inset:0;transform-origin:50% 54%;');

  const prods = [
    { name: 'CRM 소프트웨어', col: '#0B41C2' },
    { name: '재무 · ERP', col: '#26512F' },
    { name: '고객 지원 도구', col: '#C85A2C' },
    { name: '데이터 · BI', col: '#6B3FA0' },
  ];
  prods.forEach((pr, pi) => {
    const x = 110 + pi * 440;
    const box = mk(l5Zoom, '',
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">` +
      `<span class="mono" style="background:#FC4109;color:#F4EFE8;font-size:18px;font-weight:800;padding:5px 14px;border-radius:999px;">+ Agent</span>` +
      `<span style="width:40px;height:40px;border-radius:50%;background:#201E1F;color:#F8D867;font-weight:900;font-size:24px;display:inline-flex;align-items:center;justify-content:center;">?</span></div>` +
      `<div style="font-size:30px;font-weight:900;color:#201E1F;margin-bottom:8px;">${pr.name}</div>` +
      `<div style="font-size:21px;color:#4A4644;font-weight:700;">에이전트형 = 고객마다 맞춤 가능</div>`,
      `position:absolute;left:${x}px;top:310px;width:410px;padding:26px 26px;background:#F4EFE8;border:2.5px solid #201E1F;border-top:10px solid ${pr.col};border-radius:22px;box-shadow:0 18px 34px -16px rgba(32,30,31,0.30);`);
    animPop(box, tL5Shift + 0.35 + pi * 0.16, 0.52, 40, 'bouncy', 0.80);
    markTick(tL5Shift + 0.35 + pi * 0.16, `l5_prod_${pi}`);
  });

  const l5Banner = mk(l5Zoom, '',
    `<span class="mono" style="background:#FC4109;color:#F4EFE8;font-size:19px;font-weight:800;padding:6px 16px;border-radius:999px;margin-right:18px;">발표자 가설</span>` +
    `<span style="font-size:34px;font-weight:900;color:#F4EFE8;">틈새였던 FDE → 소프트웨어 판매의 중심으로 이동</span>`,
    'position:absolute;left:180px;top:628px;width:1560px;padding:26px 36px;text-align:center;background:#201E1F;border:3px solid #201E1F;border-radius:22px;box-shadow:0 22px 44px -16px rgba(32,30,31,0.44);');
  animPop(l5Banner, tL5Hypo, 0.58, 44, 'bouncy', 0.82);
  markPop(tL5Hypo, 'l5_hypo_banner');

  addDot(L5.start + 0.55, 72, 148, 0.95, 'camera');

  onFrame(t => {
    if (t < L5.start - 0.02 || t >= L6.start + 0.15) { r5.style.visibility = 'hidden'; return; }
    r5.style.visibility = 'visible';
    if (t < L5.start + 0.85) {
      const u = prog(t, L5.start, L5.start + 0.85, 'camera');
      r5.style.transform = `translate3d(0,${lerp(1080, 0, u).toFixed(1)}px,0)`;
    } else {
      r5.style.transform = 'none';
    }
    const swB = prog(t, tL5Shift - 0.25, tL5Shift + 0.40, 'camera');
    l5ActA.style.opacity = (1 - swB).toFixed(3);
    l5ActA.style.transform = `translate3d(${lerp(0, -120, swB).toFixed(1)}px,0,0)`;
    l5ActB.style.opacity = swB.toFixed(3);
    // 줌아웃 연출 (1.14 -> 1.00, 배지 제외 본문만)
    const zo = prog(t, tL5Shift, tL5Shift + 1.10, 'camera');
    l5Zoom.style.transform = `scale(${lerp(1.14, 1.0, zo).toFixed(4)})`;
  });

  // =========================================================================
  // 7. L06 · 좋은 FDE + 줄 공책 한 줄 정리
  // =========================================================================
  const tL6Iris = L6.start - 0.15;
  markCut(tL6Iris, 'iris_L06');

  const r6 = makeRoom('#FFABC8', '#EFEDE8', 24, 34);
  mk(r6, 'h-ch', '<span class="hash">##</span>좋은 FDE란?',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l6Sub = mk(r6, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animType(l6Sub, '고객을 마주하는 소프트웨어 엔지니어', L6.start + 0.45, 1.2, '<span class="gt">&gt;</span>', false);

  const tL6B1 = cueAt('L06', '팀에', 0.22);
  const tL6B2 = cueAt('L06', '고객', 0.34);

  // 좌측 인물 카드 (상반신 클로즈업 변주 포즈)
  const engCard = mk(r6, '',
    `<div class="mono" style="font-size:19px;color:#FFABC8;font-weight:700;margin-bottom:8px;">GOOD FDE PROFILE</div>` +
    `<div style="font-size:38px;font-weight:900;color:#F4EFE8;line-height:1.25;">고객을 마주하는<br>소프트웨어 엔지니어</div>`,
    'position:absolute;left:96px;top:292px;width:720px;height:500px;padding:34px 36px;background:#201E1F;border:3px solid #201E1F;border-radius:28px;box-shadow:0 24px 48px -18px rgba(32,30,31,0.42);overflow:hidden;');
  const engHost = mkArt(engCard, hostPlan.scenePose.file, 365, 58, 345, 442, 0);
  animHostEnter(engHost, L6.vo + 0.16, 'zoom_in', { dur: 0.72 });
  animPop(engCard, L6.vo + 0.10, 0.58, 48, 'bouncy', 0.84);

  const b1 = mk(r6, '',
    `<div class="mono" style="font-size:19px;color:#FFABC8;font-weight:700;margin-bottom:8px;">BADGE 01 · ENGINEERING</div>` +
    `<div style="font-size:36px;font-weight:900;color:#F4EFE8;">✓ 팀에 뽑고 싶은 엔지니어</div>` +
    `<div style="font-size:23px;color:rgba(244,239,232,0.88);margin-top:8px;font-weight:600;">탄탄한 소프트웨어 설계·구현 역량</div>`,
    'position:absolute;left:876px;top:310px;width:930px;padding:30px 36px;background:#0B41C2;border:3px solid #201E1F;border-radius:24px;box-shadow:0 18px 36px -14px rgba(32,30,31,0.34);');
  const b2 = mk(r6, '',
    `<div class="mono" style="font-size:19px;color:#F8D867;font-weight:700;margin-bottom:8px;">BADGE 02 · CUSTOMER TRUST</div>` +
    `<div style="font-size:36px;font-weight:900;color:#F4EFE8;">✓ 고객 앞에 세워도 믿을 수 있는 사람</div>` +
    `<div style="font-size:23px;color:rgba(244,239,232,0.88);margin-top:8px;font-weight:600;">문제를 듣고 결과로 번역하는 소통과 신뢰</div>`,
    'position:absolute;left:876px;top:542px;width:930px;padding:30px 36px;background:#26512F;border:3px solid #201E1F;border-radius:24px;box-shadow:0 18px 36px -14px rgba(32,30,31,0.34);');
  animPop(b1, tL6B1, 0.54, 42, 'bouncy', 0.82);
  animPop(b2, tL6B2, 0.54, 42, 'bouncy', 0.82);
  markPop(tL6B1, 'l6_b1');
  markPop(tL6B2, 'l6_b2');

  // Act B: 줄 공책 한 줄 정리
  const rNote = mk('#stage', 'room', '', 'background:#F4EFE8;z-index:38;visibility:hidden;');
  mk(rNote, 'notebook-page');
  mk(rNote, 'notebook-margin');
  mk(rNote, 'h-ch', '<span class="hash">##</span>딱 한 줄 정리',
    'position:absolute;left:244px;top:116px;color:#201E1F;font-size:66px;');

  const tHl1 = cueAt('L06', '결과를', 0.58);
  const tHl2 = cueAt('L06', '플랫폼', 0.70);

  const nLine1 = mk(rNote, '',
    `고객은 <span class="pink-hl-wrap">결과(outcome)<span class="pink-hl-bar" id="x01-hl1"></span></span>를 사고,`,
    'position:absolute;left:244px;top:298px;max-width:1520px;font-size:52px;font-weight:800;line-height:1.45;color:#201E1F;');
  const nLine2 = mk(rNote, '',
    `FDE는 <span class="pink-hl-wrap">플랫폼 위에서 그 결과를 조립<span class="pink-hl-bar" id="x01-hl2"></span></span>해요.`,
    'position:absolute;left:244px;top:450px;max-width:1520px;font-size:52px;font-weight:800;line-height:1.45;color:#201E1F;');
  const nRel = mk(rNote, 'hm-pill', '연결 세션 · S35 · S36 · S37 · S42',
    'left:244px;top:628px;font-size:26px;padding:12px 28px;background:#ECE6DC;');
  const nOrig = mk(rNote, 'footnote',
    '원본 강연 (영어 17:48) · Kevin Bai — Forward Deployed Engineering 101 (AI Engineer, 2026-07-28)',
    'left:244px;top:748px;color:#201E1F;background:rgba(255,171,200,0.35);padding:6px 16px;border-radius:8px;');
  const nFoot = mk(rNote, 'footnote',
    '비공식 학습 자료 · 공식 강의: Anthropic Claude FDE 학습 경로',
    'left:244px;top:812px;color:#5D5854;background:transparent;padding-left:0;');

  animReveal(nLine1, tL6Note + 0.35, 0.48, 0, 22, 'reveal');
  animReveal(nLine2, Math.max(tL6Note + 0.9, tHl2 - 0.5), 0.48, 0, 22, 'reveal');
  animReveal(nRel, Math.max(tL6Note + 1.5, tHl2 + 0.3), 0.48, 0, 16, 'reveal');
  animReveal(nOrig, cueAt('L06', '원본', 0.80), 0.48, 0, 14, 'reveal');
  animReveal(nFoot, tL6Note + 0.9, 0.45, 0, 12, 'reveal');
  markCut(tL6Note, 'note_slide_up');
  markTick(tHl1, 'hl1');
  markTick(tHl2, 'hl2');

  const hl1El = $('#x01-hl1');
  const hl2El = $('#x01-hl2');

  addDot(L6.start + 0.45, 72, 148, 0.95, 'camera');
  addDot(tL6Note - 0.08, 72, 148, 0.95, 'camera');
  addDot(tL6Note + 0.65, 192, 336, 0.90, 'camera');
  addDot(Math.max(tL6Note + 1.1, tHl2 - 0.55), 192, 336, 0.90, 'camera');
  addDot(Math.max(tL6Note + 1.6, tHl2 + 0.15), 192, 490, 0.90, 'camera');
  addDot(C.end_start - 0.10, 192, 490, 0.90, 'camera');

  onFrame(t => {
    if (t < tL6Iris - 0.02 || t >= C.end_start + 0.15) {
      r6.style.visibility = 'hidden';
    } else {
      r6.style.visibility = 'visible';
      if (t < tL6Iris + 0.85) {
        const u = prog(t, tL6Iris, tL6Iris + 0.85, 'power2In');
        r6.style.clipPath = `circle(${lerp(0, 2350, u).toFixed(1)}px at 960px 540px)`;
      } else {
        r6.style.clipPath = 'none';
      }
    }
    if (t < tL6Note || t >= C.end_start + 0.65) {
      rNote.style.visibility = 'hidden';
    } else {
      rNote.style.visibility = 'visible';
      const y = t < tL6Note + 0.72 ? lerp(1080, 0, prog(t, tL6Note, tL6Note + 0.72, 'surface')) : 0;
      rNote.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      rNote.style.opacity = t >= C.end_start ? (1 - prog(t, C.end_start, C.end_start + 0.55, 'camera')).toFixed(3) : '1';
      hl1El.style.transform = `scaleX(${prog(t, tHl1 - 0.1, tHl1 + 1.2, 'camera').toFixed(4)})`;
      hl2El.style.transform = `scaleX(${prog(t, tHl2 - 0.1, tHl2 + 1.2, 'camera').toFixed(4)})`;
    }
  });

  // =========================================================================
  // 8. 와이드 풀백 북엔드 (Bottle Green #26512F + Paper #EFEDE8)
  // =========================================================================
  const rEnd = makeRoom('#26512F', '#EFEDE8', 29, 52);
  const endWrap = mk(rEnd, '', '', 'position:absolute;inset:0;transform-origin:50% 56%;');

  mk(endWrap, 'h-hero',
    '<span style="color:#F4EFE8;">Claude FDE</span><span id="end-dot-slot" style="display:inline-block;width:68px;"></span><span style="color:#FFABC8;font-size:94px;">추가 자료 X01</span><span class="caret" id="end-caret" style="height:0.76em;width:14px;margin-left:14px;"></span>',
    'position:absolute;left:0;right:0;top:156px;text-align:center;font-size:108px;letter-spacing:-0.04em;');
  mk(endWrap, 'body-l', 'FDE 101 · Kevin Bai 강연 요약 · 연결 세션 S35 · S36 · S37 · S42',
    'position:absolute;left:120px;right:120px;top:314px;text-align:center;color:#F4EFE8;font-size:35px;font-weight:600;white-space:normal;');

  [
    { k: 'Outcome', v: '고객은 결과를 산다' },
    { k: '2×2 Matrix', v: '복잡 기술 × 비기술 구매자' },
    { k: 'Primitives', v: '공용 플랫폼 위에서 조립' },
  ].forEach((ec, ei) => {
    mk(endWrap, '',
      `<div class="mono" style="font-size:18px;color:#FC4109;font-weight:700;margin-bottom:4px;">${ec.k}</div>` +
      `<div style="font-size:24px;font-weight:800;color:#201E1F;">${ec.v}</div>`,
      `position:absolute;left:${150 + ei * 410}px;top:450px;width:380px;padding:20px 24px;background:#F4EFE8;border:2px solid #201E1F;border-radius:18px;box-shadow:0 16px 32px -14px rgba(10,16,40,0.40);`);
  });
  const endHost = mkArt(endWrap, hostPlan.endcardPose.file, 1410, 390, 330, 445, 155);
  animHostEnter(endHost, C.end_start + 0.18, hostPlan.endcardMotion);

  mk(endWrap, '',
    `<div style="font-size:22px;font-weight:800;color:#201E1F;margin-bottom:8px;">비공식 학습 자료 · 공식 강의: Anthropic Claude FDE 학습 경로</div>` +
    `<div class="mono" style="font-size:18px;color:#3A3634;line-height:1.58;">` +
    `원본 강연 · Kevin Bai, "Forward Deployed Engineering 101" (AI Engineer, 2026-07-28, 영어 17:48)<br>` +
    `링크 · https://youtu.be/KwhgfwOSToQ · https://ai.engineer/talks/KwhgfwOSToQ-forward-deployed-engineering-101` +
    `</div>`,
    'position:absolute;left:96px;right:96px;top:832px;text-align:center;');

  const endCaret = $('#end-caret');
  markCut(C.end_start, 'endcard_pullback');

  onFrame(t => {
    if (t < C.end_start) { rEnd.style.visibility = 'hidden'; return; }
    rEnd.style.visibility = 'visible';
    const u = prog(t, C.end_start, C.end_start + 1.0, 'camera');
    rEnd.style.opacity = clamp01((t - C.end_start) / 0.55).toFixed(3);
    endWrap.style.transform = `scale(${lerp(1.24, 1.0, u).toFixed(4)})`;
    endCaret.style.opacity = (Math.floor((t * 1000) / 525) % 2 === 0) ? '1' : '0';
  });

  // =========================================================================
  // 9. 떠다니는 #FC4109 점 마스터 트랙
  // =========================================================================
  const dot = $('#accent-dot');
  let openDotPos = [700, 314];
  let endDotPos = [930, 240];
  let sortedDotKf = [];

  const buildDotTrack = () => {
    const stageEl = $('#stage');
    const sr = stageEl ? stageEl.getBoundingClientRect() : { left: 0, top: 0, width: 1920, height: 1080 };
    const sx = sr.width > 0 ? sr.width / 1920 : 1;
    const sy = sr.height > 0 ? sr.height / 1080 : 1;
    const oSlot = $('#open-dot-slot');
    if (oSlot) {
      const rc = oSlot.getBoundingClientRect();
      if (rc.width > 1) openDotPos = [(rc.left - sr.left + rc.width / 2) / sx, (rc.bottom - sr.top) / sy - 24];
    }
    const eSlot = $('#end-dot-slot');
    if (eSlot) {
      const prevVis = rEnd.style.visibility, prevTr = endWrap.style.transform;
      rEnd.style.visibility = 'visible';
      endWrap.style.transform = 'none';
      const rc = eSlot.getBoundingClientRect();
      if (rc.width > 1) endDotPos = [(rc.left - sr.left + rc.width / 2) / sx, (rc.bottom - sr.top) / sy - 22];
      rEnd.style.visibility = prevVis;
      endWrap.style.transform = prevTr;
    }
    const full = [
      [0.00, 960, 500, 0.00, 'linear'],
      [0.55, 960, 500, 1.45, 'bouncy'],
      [1.30, openDotPos[0], openDotPos[1], 1.05, 'camera'],
      [C.opening_dur - 0.15, openDotPos[0], openDotPos[1], 1.05, 'linear'],
      ...DOT_KF,
      [C.end_start + 0.90, endDotPos[0], endDotPos[1], 1.05, 'bouncy'],
      [DUR, endDotPos[0], endDotPos[1], 1.05, 'linear'],
    ];
    full.sort((a, b) => a[0] - b[0]);
    sortedDotKf = full;
  };

  onFrame(t => {
    if (!sortedDotKf.length) return;
    let i = 0;
    while (i + 1 < sortedDotKf.length && t >= sortedDotKf[i + 1][0]) i++;
    const a = sortedDotKf[i];
    const b = sortedDotKf[Math.min(i + 1, sortedDotKf.length - 1)];
    const u = prog(t, a[0], b[0], b[4] || 'linear');
    const [x, y, s] = lerpPt([a[1], a[2], a[3]], [b[1], b[2], b[3]], u);
    if (s <= 0.01) {
      dot.style.opacity = '0';
    } else {
      dot.style.opacity = '1';
      dot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
    }
  });

  window.__ready = Promise.all([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    ...Array.from(document.querySelectorAll('img')).map(im =>
      im.complete ? Promise.resolve() : new Promise(res => { im.onload = res; im.onerror = res; })
    ),
  ]).then(() => { buildDotTrack(); });
})();
