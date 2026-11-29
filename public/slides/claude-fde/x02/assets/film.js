/* v3 Extra X02 Film — "MCP 서버가 이제 스킬까지 보내 준다" (3분 설명 영상)
   - v3 Stage Series (human-md.ai 영감) 디자인 문법 + stage_kit.js 결정적 window.__seek(t)
   - L01..L06 연출:
     * Opening: Cobalt #0B41C2 + Sand #D1C2AF, "추가 자료 X02", "MCP · Skills 업데이트(2026-11)"
     * Opening->L01: 로그 스케일 글자 관통 줌 ("스킬")
     * L01: 앱별 챗봇 창 4개 → 카메라 줌아웃·중심 이동 → 내 에이전트 중심 + 주변 도구 전환
     * L02: 도트 와이프 → MCP 도구 카드 + 에이전트 갸웃/물음표 메모 → 3칸 선반(Skills/Tools/Resources)
     * L03: 원형 아이리스 → 점진적 공개(줌인 펼침) → 허브·바큇살 동시 업데이트 → 텍스트 예시 3장(Shopify/HubSpot/Atlassian)
     * L04: 3단 수평 휩팬 (① Tasks 2줄 타임라인 → ② Elicitation 확인 모달 + 텍스트 라벨 → ③ File Uploads 컨텍스트 우회 경로)
     * L05: 크레인 다운 → 세 층 쌓기("발표자 의견 (Rob Shocks)") → 공식 숫자 3장(85%+/월 7억+/1만+) → 방패·보안 체크리스트("발표자 의견 (Rob Shocks)")
     * L06: 고객사 회의실("주간 보고 절차" 스킬 장착) → 줄 공책 분홍 형광펜 한 줄 정리
     * Endcard: 와이드 풀백 북엔드 + 비공식 안내 + 출처 2줄 (Anthropic 공식 글, 참고 영상 Rob Shocks / Switch Dimension) */

(() => {
  const lerpPt = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

  // 안전한 어절 큐 탐색 (문자열 접두/포함 + 오프셋, 실패 시 비율 폴백)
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

  // 호스트 아트워크 경로 (MP4 렌더 vs 정적 슬라이드 자동 분기)
  const hostSrc = () => {
    const ext = window.ART_EXT || '.png';
    if (window.SHARED_ART_BASE) return `${window.SHARED_ART_BASE}v3_host${ext}`;
    if (window.ART_BASE !== undefined) return `${window.ART_BASE}v3_host${ext}`;
    return `../../../art/v3_host${ext}`;
  };

  const mkHostProp = (parent, x, y, w, h, shadowW) => {
    const wrap = mk(parent, '', '', `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:50% 92%;`);
    const sw = shadowW || Math.round(w * 0.65);
    mk(wrap, 'gshadow', '', `left:${Math.round((w - sw) / 2)}px;bottom:-10px;width:${sw}px;height:28px;`);
    mkImg(wrap, hostSrc(), 'cutout', `left:0;top:0;width:${w}px;height:${h}px;`);
    return wrap;
  };

  const L1 = SC.L01, L2 = SC.L02, L3 = SC.L03, L4 = SC.L04, L5 = SC.L05, L6 = SC.L06;

  // 핵심 전환 시각 계산
  const tOpenZoomStart = C.opening_dur + 0.10;
  const tOpenZoomDive = C.opening_dur + 0.72;
  const tOpenZoomEnd = C.opening_dur + 1.80;
  const tL1Show = C.opening_dur + 1.50;

  // L04 3단 휩팬 시각
  const tL4Elic = cueAt('L04', '일리시테이션', 0.38, -0.35);
  const tL4File = cueAt('L04', '파일', 0.74, -0.35);

  // L06 공책 전환 시각 ("한 줄로")
  const tL6Note = cueAt('L06', '정리할게요', 0.56, -0.85);

  // ---------- 0. 상단 미니멀 HUD (배경 밝기 자동 전환) ----------
  const hudEl = $('#hud');
  const hudLeft = $('#hud-left');
  const hudPill = $('#hud-pill');
  const hudProg = $('#hud-prog-fill');

  const HUD_SEG = [
    [0.00, true, '추가 자료 X02 · OPENING'],
    [tL1Show, false, '01 · 오늘의 질문'],
    [L2.start, false, '02 · 이전의 빈칸'],
    [L3.start, false, '03 · 왜 좋은가'],
    [L4.start, false, '04 · Tasks (정식 출시)'],
    [tL4Elic + 0.25, true, '04 · Elicitation (정식 출시)'],
    [tL4File + 0.25, false, '04 · File Uploads (곧 출시)'],
    [L5.start, false, '05 · 큰 그림과 주의점'],
    [L6.start, false, '06 · 고객 앞에서'],
    [tL6Note, false, '06 · 한 줄 정리'],
    [C.end_start, true, '추가 자료 X02 · Claude FDE'],
  ];

  onFrame(t => {
    hudProg.style.transform = `scaleX(${clamp01(t / DUR).toFixed(5)})`;
    let cur = HUD_SEG[0], prev = HUD_SEG[0];
    for (let i = 0; i < HUD_SEG.length; i++) {
      if (t >= HUD_SEG[i][0]) {
        prev = i > 0 ? HUD_SEG[i - 1] : HUD_SEG[0];
        cur = HUD_SEG[i];
      }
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

  // 떠다니는 #FC4109 점 마스터 트랙 수집
  const DOT_KF = [];
  const addDot = (t, x, y, s = 1.0, ease = 'camera') => DOT_KF.push([t, x, y, s, ease]);

  // =========================================================================
  // 1. 오프닝 표지 (0.00 .. openEnd) — Cobalt #0B41C2 + Sand #D1C2AF
  // =========================================================================
  const rOpen = makeRoom('#0B41C2', '#D1C2AF', 25, 10);
  const openInner = mk(rOpen, '', '', 'position:absolute;inset:0;transform-origin:50% 50%;');

  const opBadge = mk(openInner, 'hm-pill acc', 'MCP · SKILLS UPDATE (2026-11)',
    'left:96px;top:148px;font-size:24px;padding:9px 26px;border-color:#F4EFE8;letter-spacing:0.03em;');
  const opTitle = mk(openInner, 'h-hero',
    '<span style="color:#F4EFE8;">Claude FDE</span><span id="open-dot-slot" style="display:inline-block;width:68px;"></span><span style="color:#FFABC8;font-size:94px;">추가 자료 X02</span>',
    'position:absolute;left:96px;top:228px;font-size:108px;letter-spacing:-0.04em;');
  const opSub = mk(openInner, 'body-l', 'MCP 서버가 이제 스킬까지 보내 준다',
    'position:absolute;left:102px;top:384px;color:#F4EFE8;font-weight:700;font-size:46px;');
  const opGt1 = mk(openInner, 'gt-line', '', 'position:absolute;left:104px;top:486px;color:rgba(244,239,232,0.92);font-size:26px;');
  const opGt2 = mk(openInner, 'gt-line', '', 'position:absolute;left:104px;top:534px;color:rgba(244,239,232,0.86);font-size:24px;');

  // 오프닝 우측 에디토리얼 3층 MCP 카드 + 호스트
  const opCard = mk(openInner, '',
    `<div class="mono" style="font-size:17px;color:#FC4109;margin-bottom:10px;letter-spacing:0.06em;">MCP SERVER · 2026-11</div>` +
    `<div style="background:#FC4109;color:#F4EFE8;padding:10px 16px;border-radius:12px;font-weight:800;font-size:23px;margin-bottom:8px;">Skills <span style="font-size:16px;opacity:0.9;">· 요령 (공개 베타)</span></div>` +
    `<div style="background:#201E1F;color:#F4EFE8;padding:10px 16px;border-radius:12px;font-weight:700;font-size:21px;margin-bottom:8px;">Tools <span style="font-size:16px;opacity:0.75;">· 할 수 있는 일</span></div>` +
    `<div style="background:#26512F;color:#F4EFE8;padding:10px 16px;border-radius:12px;font-weight:700;font-size:21px;">Resources <span style="font-size:16px;opacity:0.8;">· 맥락</span></div>`,
    'position:absolute;left:1045px;top:495px;width:320px;background:#F4EFE8;border:2px solid #201E1F;border-radius:22px;padding:18px 20px;box-shadow:0 18px 34px -14px rgba(10,16,40,0.42);');
  const opHost = mkHostProp(openInner, 1410, 178, 300, 740, 195);

  const opNote = mk(openInner, 'footnote',
    '비공식 학습 자료 · 공식 강의: Anthropic Claude FDE 학습 경로',
    'left:96px;top:886px;color:#201E1F;background:rgba(244,239,232,0.86);');

  animPop(opBadge, 0.25, 0.55, 30, 'bouncy', 0.80);
  animReveal(opTitle, 0.35, 0.68, 0, 38, 'surface');
  animReveal(opSub, 0.72, 0.56, 0, 26, 'reveal');
  animType(opGt1, 'MCP · Skills 업데이트(2026-11)', 1.08, 0.90, '<span class="gt">&gt;</span>', false);
  animType(opGt2, 'Skills over MCP · Tasks · Elicitation · File Uploads', 1.80, 1.05, '<span class="gt">&gt;</span>', true);
  animPop(opHost, 0.52, 0.78, 85, 'bouncy', 0.84);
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

  // 1B. 로그 스케일 글자 관통 줌: "스킬" -> L01 핑크 벽 (#FFABC8)
  const rZoom = mk('#stage', 'room', '', 'background:transparent;z-index:16;visibility:hidden;pointer-events:none;');
  const zWrap = mk(rZoom, '', '', 'position:absolute;inset:0;transform-origin:860px 510px;');
  const zWord = mk(zWrap, 'h-giant', '스킬',
    'position:absolute;left:0;right:0;top:300px;text-align:center;color:#FFABC8;font-size:360px;text-shadow:0 22px 44px rgba(11,28,86,0.32);');
  const zSub = mk(rZoom, 'body-m', '도구에서 요령까지',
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
  // 2. L01 · 오늘의 질문 — 앱별 챗봇 흩어짐 -> 줌아웃 & 내 에이전트 중심 이동
  // =========================================================================
  const r1 = makeRoom('#FFABC8', '#EFEDE8', 24, 22);
  const r1Cam = mk(r1, '', '', 'position:absolute;inset:0;transform-origin:960px 510px;');

  const l1Hdr = mk(r1, 'h-ch', '<span class="hash">##</span>오늘의 질문',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l1Sub = mk(r1, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(l1Hdr, tL1Show + 0.10, 0.50, 0, 22, 'reveal');
  animType(l1Sub, '앱마다 따로 붙은 챗봇 말고, 내 에이전트로 서비스 쓰기', tL1Show + 0.35, 1.4, '<span class="gt">&gt;</span>', false);

  const tL1Center = cueAt('L01', '내', 0.38);
  const tL1Ann = cueAt('L01', '11월', 0.62);
  const tL1Skill = cueAt('L01', '쓰는', 0.80);

  // 중앙 "내 에이전트" 허브 + 연결 SVG 선
  const l1Svg = svgIn(r1Cam);
  const spokeCoords = [
    [960, 505, 340, 380],
    [960, 505, 1580, 380],
    [960, 505, 370, 675],
    [960, 505, 1550, 675],
  ];
  const l1Spokes = spokeCoords.map(([x1, y1, x2, y2], i) => {
    const p = svgPath(l1Svg, `M ${x1} ${y1} L ${x2} ${y2}`, '#201E1F', 4);
    p.setAttribute('stroke-dasharray', '1');
    animDraw(p, tL1Center + 0.35 + i * 0.08, 0.50, 'camera');
    return p;
  });

  const l1Agent = mk(r1Cam, '',
    `<div class="mono" style="font-size:19px;color:#FFABC8;letter-spacing:0.06em;margin-bottom:6px;">MY AGENT · HUB</div>` +
    `<div style="font-size:44px;font-weight:900;color:#F4EFE8;letter-spacing:-0.03em;">내 에이전트</div>` +
    `<div style="font-size:22px;color:rgba(244,239,232,0.82);margin-top:8px;">한 곳에서 여러 서비스 연결</div>`,
    'position:absolute;left:725px;top:395px;width:470px;padding:30px 32px;text-align:center;background:#201E1F;border:3px solid #201E1F;border-radius:28px;box-shadow:0 24px 48px -18px rgba(32,30,31,0.45);');
  animPop(l1Agent, tL1Center, 0.68, 70, 'bouncy', 0.72);
  markPop(tL1Center, 'l1_agent_in');

  // 4개 앱 챗봇 창 -> 중심 이동 후 MCP 도구 카드로 변신
  const l1Apps = [
    { name: '커머스 앱', tool: '스토어 도구 + 스킬', x0: 210, y0: 300, x1: 150, y1: 318, col: '#0B41C2' },
    { name: 'CRM 앱', tool: '고객 도구 + 스킬', x0: 1270, y0: 285, x1: 1380, y1: 318, col: '#26512F' },
    { name: '협업 앱', tool: '문서 도구 + 스킬', x0: 340, y0: 560, x1: 180, y1: 602, col: '#C85A2C' },
    { name: '개발 앱', tool: '배포 도구 + 스킬', x0: 1180, y0: 550, x1: 1350, y1: 602, col: '#6B3FA0' },
  ].map((a, i) => {
    const el = mk(r1Cam, '',
      `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">` +
      `<span class="mono" style="font-size:17px;font-weight:700;color:${a.col};" id="l1_tag_${i}">APP CHATBOT</span>` +
      `<span style="width:10px;height:10px;border-radius:50%;background:${a.col};"></span></div>` +
      `<div style="font-size:30px;font-weight:800;color:#201E1F;" id="l1_lbl_${i}">${a.name} 챗봇</div>` +
      `<div style="font-size:20px;color:#5D5854;margin-top:6px;" id="l1_sub_${i}">따로 로그인 · 따로 대화</div>`,
      `position:absolute;left:0;top:0;width:390px;padding:20px 24px;background:#F4EFE8;border:2px solid #201E1F;border-radius:22px;box-shadow:0 14px 28px -14px rgba(32,30,31,0.28);`);
    markTick(L1.vo + 0.3 + i * 0.45, `l1_chat_${i}`);
    return { ...a, el, tagEl: null, lblEl: null, subEl: null, tIn: L1.vo + 0.15 + i * 0.42 };
  });
  l1Apps.forEach((a, i) => {
    a.tagEl = $(`#l1_tag_${i}`);
    a.lblEl = $(`#l1_lbl_${i}`);
    a.subEl = $(`#l1_sub_${i}`);
  });

  // 하단 발표 배지
  const l1Pill = mk(r1, 'hm-pill acc', '2026-11-24 발표 · MCP 서버가 도구 + 쓰는 법까지 전송',
    'left:430px;top:835px;font-size:30px;padding:13px 34px;');
  animPop(l1Pill, tL1Ann, 0.58, 42, 'bouncy', 0.80);
  markPop(tL1Ann, 'l1_announce');

  addDot(tL1Show + 0.3, 72, 148, 0.95, 'camera');
  addDot(tL1Center + 0.25, 960, 385, 1.15, 'bouncy');
  addDot(tL1Ann + 0.15, 412, 864, 1.05, 'camera');

  onFrame(t => {
    if (t < tL1Show - 0.02 || t >= L2.start + 0.12) { r1.style.visibility = 'hidden'; return; }
    r1.style.visibility = 'visible';
    r1.style.opacity = t < tL1Show + 0.24 ? prog(t, tL1Show, tL1Show + 0.24, 'linear').toFixed(3) : '1';
    // 카메라 줌아웃 (1.10 -> 1.00)
    const zOut = prog(t, tL1Center - 0.20, tL1Center + 0.95, 'camera');
    r1Cam.style.transform = `scale(${lerp(1.10, 1.00, zOut).toFixed(4)})`;
    const morph = prog(t, tL1Center + 0.05, tL1Center + 0.85, 'camera');
    l1Apps.forEach((a, i) => {
      const enterU = prog(t, a.tIn, a.tIn + 0.52, 'bouncy');
      const op = clamp01((t - a.tIn) / 0.18);
      const bob = Math.sin(t * 2.2 + i * 1.4) * 5 * (1 - morph * 0.5);
      const x = lerp(a.x0, a.x1, morph);
      const y = lerp(a.y0, a.y1, morph) + lerp(45, 0, enterU) + bob;
      a.el.style.opacity = op.toFixed(3);
      a.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${lerp(0.84, 1, enterU).toFixed(4)})`;
      if (t >= tL1Center + 0.45) {
        a.tagEl.textContent = t >= tL1Skill ? 'MCP TOOL + SKILL' : 'MCP CONNECTOR';
        a.lblEl.textContent = a.name;
        a.subEl.textContent = t >= tL1Skill ? a.tool : '내 에이전트에 연결됨';
        a.el.style.borderColor = t >= tL1Skill ? '#FC4109' : '#201E1F';
      } else {
        a.tagEl.textContent = 'APP CHATBOT';
        a.lblEl.textContent = `${a.name} 챗봇`;
        a.subEl.textContent = '따로 로그인 · 따로 대화';
        a.el.style.borderColor = '#201E1F';
      }
    });
  });

  // =========================================================================
  // 3. L02 · 이전의 빈칸: 도구는 있는데 요령이 없다 (Dot Wipe -> Sky #5D9DC5)
  // =========================================================================
  addDot(L2.start - 0.55, 960, 540, 1.15, 'camera');
  addDot(L2.start, 960, 540, 82.0, 'dive');
  addDot(L2.start + 0.62, 72, 148, 0.95, 'surface');
  markCut(L2.start, 'dot_wipe_L02');

  const r2 = makeRoom('#5D9DC5', '#FFABC8', 24, 24);
  const l2Hdr = mk(r2, 'h-ch', '<span class="hash">##</span>이전의 빈칸',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l2Sub = mk(r2, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(l2Hdr, L2.start + 0.25, 0.50, 0, 22, 'reveal');
  animType(l2Sub, '도구는 있는데, 여러 단계를 처리하는 요령이 없었다', L2.start + 0.55, 1.5, '<span class="gt">&gt;</span>', false);

  const tL2Before = L2.vo + 0.2;
  const tL2Memo = cueAt('L02', '순서로', 0.22);
  const tL2Warn = cueAt('L02', '따로', 0.38);
  const tL2Shelf = cueAt('L02', '공개', 0.58);
  const tL2ToolRow = cueAt('L02', '하나에', 0.74);
  const tL2ResRow = cueAt('L02', '리소스', 0.82);
  const tL2SkillRow = cueAt('L02', '요령인', 0.90);

  // Act A: 이전 방식 (MCP 박스 -> 도구 카드 + 에이전트 갸웃 메모)
  const l2Before = mk(r2, '', '', 'position:absolute;inset:0;');
  const l2Box = mk(l2Before, '',
    `<div class="mono" style="font-size:20px;color:#FFABC8;margin-bottom:10px;">LEGACY MCP SERVER</div>` +
    `<div style="font-size:38px;font-weight:900;color:#F4EFE8;margin-bottom:16px;">기존 MCP 서버</div>` +
    `<div style="background:#F4EFE8;color:#201E1F;border-radius:16px;padding:18px 20px;border:2px solid #201E1F;">` +
    `<div class="mono" style="font-size:17px;color:#0B41C2;font-weight:700;">TOOL CARD</div>` +
    `<div style="font-size:26px;font-weight:800;margin-top:4px;">update_store_page()</div>` +
    `<div style="font-size:21px;color:#4A4644;margin-top:4px;">"페이지 내용을 수정합니다" (한 줄 설명)</div></div>`,
    'position:absolute;left:96px;top:300px;width:540px;padding:28px 30px;background:#201E1F;border:2.5px solid #201E1F;border-radius:26px;box-shadow:0 20px 42px -18px rgba(32,30,31,0.45);');
  animPop(l2Box, tL2Before, 0.65, 55, 'bouncy', 0.84);

  const l2Memo = mk(l2Before, '',
    `<div style="display:flex;align-items:center;gap:16px;margin-bottom:14px;">` +
    `<span style="width:52px;height:52px;border-radius:50%;background:#FC4109;color:#F4EFE8;font-size:32px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;">?</span>` +
    `<div style="font-size:32px;font-weight:900;color:#201E1F;">에이전트 갸웃</div></div>` +
    `<div style="font-size:30px;font-weight:800;color:#201E1F;line-height:1.42;">여러 단계 업무:<br>어떤 순서로? 주의할 점은?</div>`,
    'position:absolute;left:720px;top:306px;width:580px;padding:28px 32px;background:#F8D867;border:2.5px solid #201E1F;border-radius:24px;box-shadow:0 18px 32px -14px rgba(32,30,31,0.28);transform-origin:50% 50%;');
  animPop(l2Memo, tL2Memo, 0.62, 48, 'bouncy', 0.78);
  markPop(tL2Memo, 'l2_memo');

  const l2Warns = ['스킬 따로 찾아 설치', '놓치기 쉬움', '옛 버전 사용 위험'].map((txt, wi) => {
    const p = mk(l2Before, wi === 2 ? 'hm-pill acc' : 'hm-pill', txt,
      `left:1360px;top:${316 + wi * 92}px;font-size:27px;padding:12px 28px;`);
    animPop(p, tL2Warn + wi * 0.45, 0.52, 34, 'bouncy', 0.78);
    markTick(tL2Warn + wi * 0.45, `l2_warn_${wi}`);
    return p;
  });

  // Act B: 새 3칸 선반 MCP 서버 (Skills / Tools / Resources)
  const l2After = mk(r2, '', '', 'position:absolute;inset:0;opacity:0;');
  const l2Shelf = mk(l2After, '',
    `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">` +
    `<div style="font-size:36px;font-weight:900;color:#F4EFE8;">MCP 서버 · 세 칸 선반</div>` +
    `<span class="mono" style="background:#FC4109;color:#F4EFE8;font-size:20px;font-weight:700;padding:7px 20px;border-radius:999px;">Skills over MCP · 공개 베타</span></div>`,
    'position:absolute;left:180px;top:276px;width:1560px;padding:28px 34px 30px;background:#201E1F;border:3px solid #201E1F;border-radius:28px;box-shadow:0 24px 48px -18px rgba(32,30,31,0.45);');

  const shelfDefs = [
    { id: 'skills', label: 'Skills', badge: '일하는 요령 · 공개 베타', desc: '업무 순서 · 체크리스트 · 주의할 점까지 서버가 함께 전달', bg: '#FFABC8', fg: '#201E1F', tagBg: '#FC4109', t: tL2SkillRow },
    { id: 'tools', label: 'Tools', badge: '할 수 있는 일', desc: 'API 호출 · 데이터 변경 · 실행 가능한 기능 목록', bg: '#F4EFE8', fg: '#201E1F', tagBg: '#0B41C2', t: tL2ToolRow },
    { id: 'resources', label: 'Resources', badge: '가져올 맥락', desc: '문서 · 스키마 · 참고 데이터 제공', bg: '#F4EFE8', fg: '#201E1F', tagBg: '#26512F', t: tL2ResRow },
  ];
  shelfDefs.forEach((sh, si) => {
    const row = mk(l2Shelf, '',
      `<div style="flex:0 0 230px;font-family:var(--f-disp);font-size:36px;font-weight:900;color:${sh.fg};">${sh.label}</div>` +
      `<div style="flex:0 0 280px;"><span class="mono" style="display:inline-block;background:${sh.tagBg};color:#F4EFE8;font-size:19px;font-weight:700;padding:6px 16px;border-radius:999px;">${sh.badge}</span></div>` +
      `<div style="flex:1;font-size:26px;font-weight:700;color:${sh.fg};">${sh.desc}</div>`,
      `display:flex;align-items:center;gap:18px;padding:22px 28px;margin-top:${si === 0 ? 0 : 14}px;background:${sh.bg};border:2px solid #201E1F;border-radius:18px;`);
    animReveal(row, Math.max(tL2Shelf + 0.15, sh.t - 0.15), 0.55, -36, 0, 'reveal');
    markPop(Math.max(tL2Shelf + 0.20, sh.t), `l2_shelf_${sh.id}`);
  });

  const l2PlanNote = mk(l2After, 'footnote',
    '공개 베타 범위 · Pro·Max·Ultra 기본 켜짐 / Team 관리자 활성화 / Enterprise 곧 출시',
    'left:180px;top:836px;color:#201E1F;background:rgba(244,239,232,0.88);font-size:21px;');
  animReveal(l2PlanNote, tL2Shelf + 1.2, 0.50, 0, 14, 'reveal');

  addDot(tL2Shelf + 0.35, 152, 316, 1.05, 'bouncy');

  onFrame(t => {
    if (t < L2.start - 0.02 || t >= L3.start + 0.95) { r2.style.visibility = 'hidden'; return; }
    r2.style.visibility = 'visible';
    const sw = prog(t, tL2Shelf - 0.35, tL2Shelf + 0.35, 'camera');
    l2Before.style.opacity = (1 - sw).toFixed(3);
    l2Before.style.transform = `translate3d(${lerp(0, -140, sw).toFixed(1)}px,0,0)`;
    l2After.style.opacity = sw.toFixed(3);
    l2After.style.transform = `translate3d(${lerp(120, 0, sw).toFixed(1)}px,0,0)`;
    if (t >= tL2Memo && t < tL2Shelf) {
      const tilt = Math.sin((t - tL2Memo) * 2.8) * 2.2;
      l2Memo.style.transform += ` rotate(${tilt.toFixed(2)}deg)`;
    }
  });

  // =========================================================================
  // 4. L03 · 왜 좋은가: 점진적 공개(줌인) + 허브·바큇살 동기화 + 예시 3장
  // =========================================================================
  const tL3Iris = L3.start - 0.15;
  markCut(tL3Iris, 'iris_L03');

  const r3 = makeRoom('#C0902F', '#EFEDE8', 24, 26);
  const l3Hdr = mk(r3, 'h-ch', '<span class="hash">##</span>왜 좋은가',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l3Sub = mk(r3, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(l3Hdr, L3.start + 0.25, 0.50, 0, 22, 'reveal');
  animType(l3Sub, '① 필요할 때만 펼치고   ② 서버와 함께 자동 업데이트', L3.start + 0.55, 1.5, '<span class="gt">&gt;</span>', false);

  const tL3First = cueAt('L03', '첫째', 0.12);
  const tL3Expand = cueAt('L03', '맞을', 0.28);
  const tL3Second = cueAt('L03', '둘째', 0.44);
  const tL3Sync = cueAt('L03', '개발사가', 0.56);
  const tL3Ex1 = cueAt('L03', '쇼피파이', 0.72);
  const tL3Ex2 = cueAt('L03', '허브스팟은', 0.83);
  const tL3Ex3 = cueAt('L03', '아틀라시안은', 0.90);

  // Act A: 점진적 공개 (짧은 이름표 목록 -> 한 장만 펼쳐지며 카메라 줌인!)
  const l3ActA = mk(r3, '', '', 'position:absolute;inset:0;transform-origin:520px 440px;');
  const l3Tags = [
    { name: 'store-design', label: '스토어 디자인', active: true },
    { name: 'customer-onboarding', label: '고객 온보딩', active: false },
    { name: 'org-context', label: '조직 맥락 분석', active: false },
    { name: 'weekly-report', label: '주간 보고 절차', active: false },
  ];
  const l3TagEls = l3Tags.map((tg, ti) => {
    const x = 110 + ti * 430;
    const el = mk(l3ActA, '',
      `<div class="mono" style="font-size:18px;color:#FC4109;font-weight:700;">SKILL 0${ti + 1}</div>` +
      `<div style="font-size:28px;font-weight:800;color:#201E1F;margin-top:4px;">${tg.name}</div>` +
      `<div style="font-size:20px;color:#5D5854;margin-top:2px;">${tg.label}</div>`,
      `position:absolute;left:${x}px;top:300px;width:400px;padding:18px 24px;background:#F4EFE8;border:2px solid #201E1F;border-radius:18px;box-shadow:0 12px 24px -12px rgba(32,30,31,0.28);`);
    animPop(el, tL3First + ti * 0.14, 0.50, 36, 'bouncy', 0.80);
    return el;
  });

  const l3Expanded = mk(l3ActA, '',
    `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">` +
    `<span class="mono" style="background:#FC4109;color:#F4EFE8;font-size:18px;font-weight:700;padding:5px 14px;border-radius:999px;">ACTIVE · 점진적 공개</span>` +
    `<span class="mono" style="font-size:18px;color:#26512F;font-weight:700;">컨텍스트 절약</span></div>` +
    `<div style="font-size:32px;font-weight:900;color:#201E1F;margin-bottom:12px;">store-design · 실행 절차</div>` +
    `<div style="font-size:23px;line-height:1.58;color:#201E1F;font-weight:600;">1. 현재 테마 구조 확인 → 2. 섹션 수정안 생성 → 3. 체크리스트 검증</div>`,
    'position:absolute;left:110px;top:450px;width:820px;padding:24px 30px;background:#FFFFFF;border:3px solid #FC4109;border-radius:22px;box-shadow:0 22px 44px -16px rgba(32,30,31,0.38);transform-origin:0 0;');
  markPop(tL3Expand, 'l3_expand');

  // Act B: 허브와 바큇살 동시 업데이트 + 하단 예시 3장 (텍스트 라벨 전용, 로고 없음!)
  const l3ActB = mk(r3, '', '', 'position:absolute;inset:0;opacity:0;');
  const l3Svg = svgIn(l3ActB);
  const hubNodes = [
    { x: 1400, y: 278, title: 'Claude', sub: 'v2.1 즉시 반영' },
    { x: 1400, y: 394, title: 'Claude Code', sub: 'v2.1 즉시 반영' },
    { x: 1400, y: 510, title: '팀 클라이언트', sub: '따로 설치 없음' },
  ];
  hubNodes.forEach((nd, ni) => {
    const p = svgPath(l3Svg, `M 690 422 C 980 422, 1080 ${nd.y + 42}, 1390 ${nd.y + 42}`, '#201E1F', 4);
    animDraw(p, tL3Sync + ni * 0.16, 0.55, 'camera');
    const card = mk(l3ActB, '',
      `<div style="font-size:26px;font-weight:800;color:#201E1F;">${nd.title}</div>` +
      `<div class="mono" style="font-size:18px;color:#26512F;font-weight:700;margin-top:3px;">✓ ${nd.sub}</div>`,
      `position:absolute;left:${nd.x}px;top:${nd.y}px;width:390px;padding:14px 22px;background:#F4EFE8;border:2px solid #201E1F;border-radius:16px;box-shadow:0 10px 22px -12px rgba(32,30,31,0.26);`);
    animPop(card, tL3Sync + 0.25 + ni * 0.16, 0.50, 26, 'bouncy', 0.84);
  });

  const l3HubBox = mk(l3ActB, '',
    `<div class="mono" style="font-size:18px;color:#FFABC8;margin-bottom:6px;">SINGLE SOURCE OF TRUTH</div>` +
    `<div style="font-size:36px;font-weight:900;color:#F4EFE8;">MCP 서버 업데이트</div>` +
    `<div style="margin-top:14px;display:inline-block;background:#FC4109;color:#F4EFE8;font-size:21px;font-weight:800;padding:6px 18px;border-radius:999px;">Skill v2.0 → v2.1</div>`,
    'position:absolute;left:130px;top:330px;width:560px;padding:28px 32px;background:#201E1F;border:2.5px solid #201E1F;border-radius:24px;box-shadow:0 20px 40px -16px rgba(32,30,31,0.42);');
  animPop(l3HubBox, tL3Second + 0.15, 0.58, 42, 'bouncy', 0.82);

  // 하단 예시 카드 3장 (회사 이름 텍스트 라벨만, 로고 절대 미사용)
  const exCards = [
    { name: 'Shopify', desc: '스토어 디자인 · 수정\n처음부터 끝까지 안내', acc: '#26512F', t: tL3Ex1 },
    { name: 'HubSpot', desc: '고객 온보딩\n절차와 주의점 제공', acc: '#FC4109', t: tL3Ex2 },
    { name: 'Atlassian', desc: '조직의 깊은 맥락\n끌어와 분석 지원', acc: '#0B41C2', t: tL3Ex3 },
  ];
  exCards.forEach((ex, ei) => {
    const x = 110 + ei * 576;
    const card = mk(l3ActB, '',
      `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">` +
      `<span style="font-family:var(--f-disp);font-size:34px;font-weight:900;color:#201E1F;">${ex.name}</span>` +
      `<span class="mono" style="background:${ex.acc};color:#F4EFE8;font-size:17px;font-weight:700;padding:4px 12px;border-radius:999px;">SKILL 예시</span></div>` +
      `<div style="font-size:25px;font-weight:700;line-height:1.42;color:#333;white-space:pre-line;">${ex.desc}</div>`,
      `position:absolute;left:${x}px;top:648px;width:544px;padding:22px 26px;background:#FFFFFF;border:2.5px solid #201E1F;border-radius:22px;box-shadow:0 16px 30px -14px rgba(32,30,31,0.28);`);
    animPop(card, ex.t, 0.56, 48, 'bouncy', 0.80);
    markPop(ex.t, `l3_ex_${ei}`);
  });

  addDot(L3.start + 0.60, 72, 148, 0.95, 'camera');
  addDot(tL3Expand + 0.15, 910, 466, 1.10, 'bouncy');
  addDot(tL3Second + 0.25, 675, 422, 1.05, 'camera');

  onFrame(t => {
    if (t < tL3Iris - 0.02 || t >= L4.start + 0.15) { r3.style.visibility = 'hidden'; return; }
    r3.style.visibility = 'visible';
    if (t < tL3Iris + 0.88) {
      const u = prog(t, tL3Iris, tL3Iris + 0.88, 'power2In');
      r3.style.clipPath = `circle(${lerp(0, 2350, u).toFixed(1)}px at 960px 540px)`;
    } else {
      r3.style.clipPath = 'none';
    }

    const expU = prog(t, tL3Expand, tL3Expand + 0.65, 'camera');
    const swB = prog(t, tL3Second - 0.30, tL3Second + 0.35, 'camera');

    // Act A: 펼쳐지는 순간 카메라 줌인 (1.0 -> 1.18) 후 Act B로 자연스럽게 페이드
    const zoomIn = lerp(1.0, 1.18, expU) * lerp(1.0, 0.94, swB);
    l3ActA.style.opacity = (1 - swB).toFixed(3);
    l3ActA.style.transform = `scale(${zoomIn.toFixed(4)})`;
    l3Expanded.style.opacity = clamp01((t - tL3Expand) / 0.20).toFixed(3);
    l3Expanded.style.transform = `scaleY(${lerp(0.2, 1, expU).toFixed(4)})`;
    l3TagEls.forEach((el, ti) => {
      if (ti > 0) el.style.opacity = (clamp01((t - (tL3First + ti * 0.14)) / 0.18) * lerp(1, 0.35, expU)).toFixed(3);
    });

    l3ActB.style.opacity = swB.toFixed(3);
    l3ActB.style.transform = `translate3d(${lerp(90, 0, swB).toFixed(1)}px,0,0)`;
  });

  // =========================================================================
  // 5. L04 · 함께 나온 것: 3개 서브 장면을 수평 Whip Pan으로 연결!
  //    ① Tasks (Lilac #CB9CF8) -> ② Elicitation (Bottle #26512F) -> ③ File Uploads (Olive #B0BE77)
  // =========================================================================
  const r4 = mk('#stage', 'room', '', 'background:#CB9CF8;z-index:28;visibility:hidden;');
  const r4Track = mk(r4, '', '', 'position:absolute;left:0;top:0;width:5760px;height:1080px;will-change:transform;');

  // --- Panel ①: Tasks (x = 0) ---
  const p4a = mk(r4Track, '', '', 'position:absolute;left:0;top:0;width:1920px;height:1080px;background:#CB9CF8;overflow:hidden;');
  mk(p4a, 'wall-light');
  mk(p4a, 'floor', '', 'height:calc(23% + 40px);background:#201E1F;');
  const p4aHdr = mk(p4a, 'h-ch', '<span class="hash">##</span>함께 나온 것 ① · Tasks',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:64px;');
  const p4aBadge = mk(p4a, 'hm-pill', '정식 출시',
    'left:935px;top:118px;font-size:26px;padding:8px 24px;background:#26512F;color:#F4EFE8;border-color:#201E1F;');
  const p4aSub = mk(p4a, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(p4aHdr, L4.start + 0.15, 0.48, 0, 20, 'reveal');
  animPop(p4aBadge, cueAt('L04', '태스크는', 0.10), 0.50, 28, 'bouncy', 0.78);
  animType(p4aSub, '오래 걸리는 작업을 서버에 맡기고, 그동안 다른 일 계속 진행', L4.start + 0.40, 1.4, '<span class="gt">&gt;</span>', false);

  const tL4TaskStart = cueAt('L04', '서버가', 0.22);
  const tL4TaskDone = cueAt('L04', '결과를', 0.34);

  // 2줄 타임라인
  const tBoard = mk(p4a, '', '',
    'position:absolute;left:96px;top:292px;width:1728px;height:466px;background:#F4EFE8;border:2.5px solid #201E1F;border-radius:26px;padding:32px 38px;box-shadow:0 20px 44px -18px rgba(32,30,31,0.35);');
  // Lane 1: Claude
  mk(tBoard, '',
    `<div style="position:absolute;left:36px;top:52px;width:220px;"><div class="mono" style="font-size:18px;color:#0B41C2;font-weight:700;">LANE 01</div><div style="font-size:32px;font-weight:900;color:#201E1F;">Claude</div></div>` +
    `<div style="position:absolute;left:280px;top:64px;width:1360px;height:52px;background:rgba(32,30,31,0.08);border-radius:999px;border:1.5px solid rgba(32,30,31,0.24);"></div>`,
    '');
  const lane1Fill = mk(tBoard, '',
    '<span style="font-size:22px;font-weight:800;color:#F4EFE8;padding-left:24px;line-height:52px;white-space:nowrap;">긴 작업 맡김 → 다른 질문·작업 계속 진행</span>',
    'position:absolute;left:280px;top:64px;width:1120px;height:52px;background:#0B41C2;border-radius:999px;overflow:hidden;');
  // Lane 2: MCP Server
  mk(tBoard, '',
    `<div style="position:absolute;left:36px;top:276px;width:220px;"><div class="mono" style="font-size:18px;color:#FC4109;font-weight:700;">LANE 02</div><div style="font-size:32px;font-weight:900;color:#201E1F;">MCP Server</div></div>` +
    `<div style="position:absolute;left:280px;top:288px;width:1360px;height:52px;background:rgba(32,30,31,0.08);border-radius:999px;border:1.5px solid rgba(32,30,31,0.24);"></div>`,
    '');
  const lane2Fill = mk(tBoard, '',
    '<span style="font-size:22px;font-weight:800;color:#F4EFE8;padding-left:24px;line-height:52px;white-space:nowrap;">긴 작업 상자 백그라운드 실행 중…</span>',
    'position:absolute;left:420px;top:288px;width:960px;height:52px;background:#FC4109;border-radius:999px;overflow:hidden;');

  const tSvg = svgIn(tBoard, 1728, 466);
  const arrowDown = svgPath(tSvg, 'M 390 120 C 390 205, 430 220, 445 278', '#201E1F', 5);
  const arrowUp = svgPath(tSvg, 'M 1380 284 C 1410 210, 1420 180, 1435 122', '#26512F', 5);
  animDraw(arrowDown, tL4TaskStart, 0.45, 'camera');
  animDraw(arrowUp, tL4TaskDone, 0.45, 'camera');

  const doneBell = mk(tBoard, 'hm-pill', '완료! 결과 수신',
    'left:1340px;top:164px;font-size:26px;padding:10px 24px;background:#26512F;color:#F4EFE8;border-color:#201E1F;');
  animPop(doneBell, tL4TaskDone + 0.10, 0.52, 26, 'bouncy', 0.76);
  markPop(tL4TaskDone + 0.10, 'l4_tasks_done');

  // --- Panel ②: Elicitation (x = 1920) ---
  const p4b = mk(r4Track, '', '', 'position:absolute;left:1920px;top:0;width:1920px;height:1080px;background:#26512F;overflow:hidden;');
  mk(p4b, 'wall-light');
  mk(p4b, 'floor', '', 'height:calc(23% + 40px);background:#D1C2AF;');
  mk(p4b, 'h-ch', '<span class="hash">##</span>함께 나온 것 ② · Elicitation',
    'position:absolute;left:96px;top:112px;color:#F4EFE8;font-size:62px;');
  mk(p4b, 'hm-pill', '정식 출시',
    'left:1100px;top:118px;font-size:26px;padding:8px 24px;background:#FFABC8;color:#201E1F;border-color:#201E1F;');
  mk(p4b, 'gt-line', '<span class="gt">&gt;</span>비용 발생 · 데이터 삭제 앞에서 멈추고 사용자 확인 받기',
    'position:absolute;left:102px;top:202px;color:#FFABC8;font-size:25px;');

  const tL4Modal = cueAt('L04', '결제나', 0.48);
  const tL4Confirm = cueAt('L04', '확인을', 0.56);
  const tL4Gh = cueAt('L04', '깃허브는', 0.62);

  // 확인 양식 카드
  const eModal = mk(p4b, '',
    `<div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:2px solid rgba(32,30,31,0.14);margin-bottom:20px;">` +
    `<span class="mono" style="font-size:20px;color:#FC4109;font-weight:700;">SERVER ELICITATION · PAUSED</span>` +
    `<span style="background:#FFF1D6;color:#8A5400;border:1.5px solid #D99B26;font-size:18px;font-weight:800;padding:4px 12px;border-radius:999px;">사용자 확인 필요</span></div>` +
    `<div style="font-size:38px;font-weight:900;color:#201E1F;line-height:1.35;margin-bottom:14px;">유료 프로젝트를 만들까요?</div>` +
    `<div style="font-size:25px;color:#4A4644;margin-bottom:28px;font-weight:600;">예상 비용과 리소스 구성을 확인한 뒤 진행합니다.</div>` +
    `<div style="display:flex;gap:16px;">` +
    `<div id="elic-ok-btn" style="background:#FC4109;color:#F4EFE8;font-size:26px;font-weight:800;padding:14px 34px;border-radius:14px;border:2px solid #201E1F;">✓ 확인하고 계속</div>` +
    `<div style="background:#ECE6DC;color:#201E1F;font-size:26px;font-weight:700;padding:14px 28px;border-radius:14px;border:2px solid #201E1F;">취소</div></div>`,
    'position:absolute;left:96px;top:300px;width:880px;padding:34px 38px;background:#F4EFE8;border:3px solid #201E1F;border-radius:26px;box-shadow:0 24px 48px -18px rgba(0,0,0,0.45);');
  animPop(eModal, tL4Modal, 0.58, 52, 'bouncy', 0.82);
  markPop(tL4Modal, 'l4_elic_modal');

  // 텍스트 전용 서비스 라벨 예시 3개 (로고 없음!)
  const elicExamples = [
    { name: 'Supabase', desc: '유료 프로젝트 생성 전 비용 확인', t: tL4Confirm - 0.20, hi: false },
    { name: 'Railway', desc: '배포·과금 변경 전 사용자 확인', t: tL4Confirm + 0.25, hi: false },
    { name: 'GitHub', desc: '저장소 삭제 전 저장소 이름 직접 입력', t: tL4Gh, hi: true },
  ];
  elicExamples.forEach((ex, ei) => {
    const card = mk(p4b, '',
      `<div style="display:flex;align-items:center;gap:14px;margin-bottom:6px;">` +
      `<span style="font-family:var(--f-disp);font-size:32px;font-weight:900;color:#201E1F;">${ex.name}</span>` +
      (ex.hi ? '<span class="mono" style="background:#FC4109;color:#F4EFE8;font-size:17px;font-weight:700;padding:4px 12px;border-radius:999px;">삭제 보호</span>' : '') +
      `</div><div style="font-size:24px;font-weight:700;color:#3A3634;">${ex.desc}</div>`,
      `position:absolute;left:1040px;top:${300 + ei * 150}px;width:780px;padding:22px 28px;background:${ex.hi ? '#FFF9F3' : '#F4EFE8'};border:2.5px solid ${ex.hi ? '#FC4109' : '#201E1F'};border-radius:20px;box-shadow:0 14px 28px -14px rgba(0,0,0,0.34);`);
    animReveal(card, ex.t, 0.48, 34, 0, 'reveal');
    markTick(ex.t, `l4_elic_${ei}`);
  });

  // --- Panel ③: File Uploads (x = 3840) ---
  const p4c = mk(r4Track, '', '', 'position:absolute;left:3840px;top:0;width:1920px;height:1080px;background:#B0BE77;overflow:hidden;');
  mk(p4c, 'wall-light');
  mk(p4c, 'floor', '', 'height:calc(23% + 40px);background:#C85A2C;');
  mk(p4c, 'h-ch', '<span class="hash">##</span>함께 나온 것 ③ · File Uploads',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:62px;');
  mk(p4c, 'hm-pill yellow', '곧 출시',
    'left:1125px;top:118px;font-size:26px;padding:8px 24px;');
  mk(p4c, 'gt-line', '<span class="gt">&gt;</span>PDF · 표 · 이미지를 컨텍스트 창을 거치지 않고 옆길로 서버에 바로 전달',
    'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');

  const tL4FilesIn = cueAt('L04', '피디에프나', 0.79);
  const tL4Bypass = cueAt('L04', '컨텍스트', 0.86);

  // 좌측 파일 알약 3개
  ['PDF 문서', '표 · 스프레드시트', '이미지 파일'].forEach((ft, fi) => {
    const fp = mk(p4c, 'hm-pill', ft,
      `left:110px;top:${330 + fi * 116}px;font-size:32px;padding:16px 34px;min-width:320px;text-align:center;`);
    animPop(fp, tL4FilesIn + fi * 0.18, 0.50, 32, 'bouncy', 0.80);
    markTick(tL4FilesIn + fi * 0.18, `l4_file_${fi}`);
  });

  // 중앙: 컨텍스트 창 (우회 표시)
  const ctxBox = mk(p4c, '',
    `<div class="mono" style="font-size:19px;color:#7A746E;font-weight:700;margin-bottom:8px;">CONTEXT WINDOW</div>` +
    `<div style="font-size:34px;font-weight:900;color:#5D5854;">컨텍스트 창</div>` +
    `<div style="margin-top:12px;display:inline-block;background:#ECE6DC;color:#5D5854;font-size:21px;font-weight:800;padding:6px 18px;border-radius:999px;">거치지 않고 우회</div>`,
    'position:absolute;left:670px;top:330px;width:420px;padding:30px 28px;text-align:center;background:rgba(244,239,232,0.72);border:2.5px dashed #5D5854;border-radius:24px;');
  animReveal(ctxBox, tL4File + 0.35, 0.45, 0, 18, 'reveal');

  // 우측: MCP Server 직접 수신
  const srvBox = mk(p4c, '',
    `<div class="mono" style="font-size:19px;color:#FFABC8;font-weight:700;margin-bottom:8px;">DIRECT UPLOAD</div>` +
    `<div style="font-size:38px;font-weight:900;color:#F4EFE8;">MCP Server</div>` +
    `<div style="font-size:23px;color:rgba(244,239,232,0.88);margin-top:10px;font-weight:600;">대용량 파일 바로 수신</div>`,
    'position:absolute;left:1340px;top:370px;width:450px;padding:34px 32px;text-align:center;background:#201E1F;border:3px solid #201E1F;border-radius:26px;box-shadow:0 22px 44px -18px rgba(32,30,31,0.42);');
  animPop(srvBox, tL4Bypass, 0.55, 40, 'bouncy', 0.82);

  // 우회 경로 SVG (파일 -> 아래 곡선 옆길 -> MCP Server)
  const fSvg = svgIn(p4c);
  const bypassPath = svgPath(fSvg, 'M 455 480 C 600 715, 1140 715, 1326 485 M 1296 488 L 1326 485 L 1320 515', '#FC4109', 9);
  animDraw(bypassPath, tL4Bypass, 0.85, 'camera');
  markPop(tL4Bypass, 'l4_file_bypass');
  const bypassTag = mk(p4c, 'hm-pill acc', '옆길로 직접 전달 (컨텍스트 절약)',
    'left:675px;top:675px;font-size:27px;padding:10px 28px;');
  animPop(bypassTag, tL4Bypass + 0.35, 0.50, 26, 'bouncy', 0.80);

  markCut(L4.start, 'cut_L04');
  markCut(tL4Elic, 'whip_pan_L04_elic');
  markCut(tL4File, 'whip_pan_L04_file');
  addDot(L4.start + 0.4, 72, 148, 0.95, 'camera');
  addDot(tL4Elic + 0.65, 72, 148, 0.95, 'camera');
  addDot(tL4File + 0.65, 72, 148, 0.95, 'camera');

  onFrame(t => {
    if (t < L4.start - 0.02 || t >= L5.start + 0.95) { r4.style.visibility = 'hidden'; return; }
    r4.style.visibility = 'visible';
    // 2회 수평 휩팬
    const p1 = prog(t, tL4Elic, tL4Elic + 0.58, 'camera');
    const p2 = prog(t, tL4File, tL4File + 0.58, 'camera');
    const tx = -1920 * p1 - 1920 * p2;
    r4Track.style.transform = `translate3d(${tx.toFixed(1)}px,0,0)`;

    // Panel ① 타임라인 바 진행 (clip-path로 글자 찌그러짐 없이 깔끔하게!)
    const pLane1 = prog(t, tL4TaskStart, tL4TaskDone + 0.3, 'linear');
    const pLane2 = prog(t, tL4TaskStart + 0.30, tL4TaskDone, 'linear');
    lane1Fill.style.clipPath = `inset(0 ${((1 - pLane1) * 100).toFixed(2)}% 0 0 round 999px)`;
    lane2Fill.style.clipPath = `inset(0 ${((1 - pLane2) * 100).toFixed(2)}% 0 0 round 999px)`;

    // L05 크레인 다운 시 위로 밀림
    if (t >= L5.start) {
      const cu = prog(t, L5.start, L5.start + 0.85, 'camera');
      r4.style.transform = `translate3d(0,${lerp(0, -1080, cu).toFixed(1)}px,0)`;
    } else {
      r4.style.transform = 'none';
    }
  });

  // =========================================================================
  // 6. L05 · 큰 그림과 주의점 (Crane Down -> Butter #F8D867 + Sand #D1C2AF)
  //    Act A: 세 층 쌓기("발표자 의견 (Rob Shocks)")
  //    Act B: 공식 수치 3장 (85%+ / 월 7억+ / 1만+)
  //    Act C: 보안 체크리스트("발표자 의견 (Rob Shocks)" + 3항목)
  // =========================================================================
  markCut(L5.start, 'crane_down_L05');
  const r5 = makeRoom('#F8D867', '#D1C2AF', 24, 30);
  const l5Hdr = mk(r5, 'h-ch', '<span class="hash">##</span>큰 그림과 주의점',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l5Sub = mk(r5, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animReveal(l5Hdr, L5.start + 0.35, 0.48, 0, 20, 'reveal');
  animType(l5Sub, '세 층 구조 · 공식 수치 · 원격 지시 보안 체크리스트', L5.start + 0.65, 1.4, '<span class="gt">&gt;</span>', false);

  const tL5L1 = cueAt('L05', '커넥터가', 0.08);
  const tL5L2 = cueAt('L05', '스킬은', 0.14);
  const tL5L3 = cueAt('L05', '플러그인은', 0.20);
  const tL5Nums = cueAt('L05', '공식', 0.34);
  const tL5N1 = cueAt('L05', '85', 0.44);
  const tL5N2 = cueAt('L05', '7억', 0.54);
  const tL5N3 = cueAt('L05', '1만', 0.62);
  const tL5Sec = cueAt('L05', '다만', 0.69);
  const tL5C1 = cueAt('L05', '위험한', 0.80);
  const tL5C2 = cueAt('L05', '관리자가', 0.86);
  const tL5C3 = cueAt('L05', '먼저', 0.92);

  // Act A: 세 층 쌓기 + "발표자 의견 (Rob Shocks)" 태그 필수!
  const l5ActA = mk(r5, '', '', 'position:absolute;inset:0;');
  const l5OpinionTagA = mk(l5ActA, 'hm-pill ink', '발표자 의견 · Rob Shocks (Switch Dimension)',
    'left:1120px;top:122px;font-size:23px;padding:9px 24px;border-color:#201E1F;');
  animPop(l5OpinionTagA, L5.vo + 0.2, 0.50, 24, 'bouncy', 0.84);

  const stackDefs = [
    { name: 'Plugins', sub: '배포 · 관리 단위 (회사가 찾고 설치하고 관리)', bg: '#201E1F', fg: '#F4EFE8', tag: 'LAYER 03 · TOP', y: 292, t: tL5L3 },
    { name: 'Skills', sub: '요령 (특정 업무를 해내는 절차와 판단 기준)', bg: '#FC4109', fg: '#F4EFE8', tag: 'LAYER 02 · MID', y: 454, t: tL5L2 },
    { name: 'Connectors', sub: '손 (외부 앱·데이터에 닿는 MCP 연결)', bg: '#0B41C2', fg: '#F4EFE8', tag: 'LAYER 01 · BASE', y: 616, t: tL5L1 },
  ];
  stackDefs.forEach((stItem, si) => {
    const el = mk(l5ActA, '',
      `<div style="flex:0 0 260px;"><div class="mono" style="font-size:17px;opacity:0.85;margin-bottom:4px;">${stItem.tag}</div>` +
      `<div style="font-family:var(--f-disp);font-size:40px;font-weight:900;">${stItem.name}</div></div>` +
      `<div style="flex:1;font-size:30px;font-weight:700;line-height:1.35;">${stItem.sub}</div>`,
      `position:absolute;left:180px;top:${stItem.y}px;width:1560px;padding:26px 38px;background:${stItem.bg};color:${stItem.fg};border:2.5px solid #201E1F;border-radius:22px;display:flex;align-items:center;gap:28px;box-shadow:0 18px 34px -16px rgba(32,30,31,0.34);`);
    animPop(el, stItem.t, 0.58, 52, 'bouncy', 0.82);
    markPop(stItem.t, `l5_stack_${si}`);
  });

  // Act B: 공식 숫자 카드 3장 (85%+ / 월 7억+ / 1만+)
  const l5ActB = mk(r5, '', '', 'position:absolute;inset:0;opacity:0;');
  const l5OfficialBadge = mk(l5ActB, 'hm-pill', '공식 글 기준 · Anthropic (2026-11-24)',
    'left:1230px;top:122px;font-size:22px;padding:9px 22px;background:#26512F;color:#F4EFE8;border-color:#201E1F;');
  animPop(l5OfficialBadge, tL5Nums + 0.1, 0.45, 22, 'bouncy', 0.84);

  const metrics = [
    { big: '85%+', label: '컨텍스트 절감', desc: 'Tool search 도구 검색\n(여러 서버 구성 기준)', bg: '#0B41C2', t: tL5N1 },
    { big: '월 7억+', label: 'SDK 다운로드', desc: '매월 7억 회 이상\nMCP 생태계 확산', bg: '#26512F', t: tL5N2 },
    { big: '1만+', label: 'MCP 커넥터', desc: 'Claude용 MCP 커넥터\n1만 개 이상 연결', bg: '#FC4109', t: tL5N3 },
  ];
  metrics.forEach((m, mi) => {
    const x = 104 + mi * 580;
    const card = mk(l5ActB, '',
      `<div style="font-family:var(--f-disp);font-size:86px;font-weight:900;letter-spacing:-0.04em;color:#F4EFE8;line-height:1.05;margin-bottom:14px;">${m.big}</div>` +
      `<div style="font-size:34px;font-weight:800;color:#F8D867;margin-bottom:12px;">${m.label}</div>` +
      `<div style="font-size:24px;font-weight:600;color:rgba(244,239,232,0.92);line-height:1.45;white-space:pre-line;">${m.desc}</div>`,
      `position:absolute;left:${x}px;top:310px;width:548px;min-height:390px;padding:38px 34px;background:${m.bg};border:3px solid #201E1F;border-radius:26px;box-shadow:0 22px 44px -18px rgba(32,30,31,0.38);`);
    animPop(card, m.t, 0.62, 72, 'bouncy', 0.78);
    markPop(m.t, `l5_metric_${mi}`);
  });

  // Act C: 방패 + 보안 체크리스트 ("발표자 의견 (Rob Shocks)" 태그 명시!)
  const l5ActC = mk(r5, '', '', 'position:absolute;inset:0;opacity:0;');
  const secPanel = mk(l5ActC, '', '',
    'position:absolute;left:110px;top:272px;width:1700px;min-height:530px;padding:34px 40px;background:#201E1F;color:#F4EFE8;border:3px solid #201E1F;border-radius:28px;box-shadow:0 26px 56px -20px rgba(32,30,31,0.52);display:flex;gap:42px;align-items:center;');
  // 좌측 방패 SVG
  const shieldWrap = mk(secPanel, '',
    `<svg viewBox="0 0 180 210" width="190" height="220" style="position:relative;display:block;margin:0 auto;">` +
    `<path d="M90 12 L164 42 V104 C164 152 132 184 90 198 C48 184 16 152 16 104 V42 Z" fill="#FC4109" stroke="#F4EFE8" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M62 104 L82 124 L122 82" fill="none" stroke="#F4EFE8" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</svg><div class="mono" style="text-align:center;color:#FFABC8;font-size:20px;font-weight:700;margin-top:14px;">SECURITY CHECK</div>`,
    'flex:0 0 240px;');

  const secRight = mk(secPanel, '', '', 'flex:1;display:flex;flex-direction:column;gap:18px;');
  // 보안 첫 문장 + "발표자 의견 (Rob Shocks)" 태그 필수!
  mk(secRight, '',
    `<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:6px;">` +
    `<span class="mono" style="background:#FC4109;color:#F4EFE8;font-size:19px;font-weight:700;padding:5px 15px;border-radius:999px;">발표자 의견 (Rob Shocks)</span>` +
    `<span style="font-size:21px;color:#FFABC8;font-weight:700;">원격 지시 실행 주의</span></div>` +
    `<div style="font-size:32px;font-weight:800;color:#F4EFE8;line-height:1.38;">원격 서버가 보낸 지시를 에이전트가 그대로 따르게 된다</div>`,
    'padding:18px 24px;background:rgba(244,239,232,0.08);border:1.5px solid rgba(255,171,200,0.45);border-radius:16px;');

  const checkItems = [
    { n: '01', txt: '위험한 작업엔 확인 받기(Elicitation) 켜기', t: tL5C1 },
    { n: '02', txt: '관리자가 한 번 승인한 서버만 사용', t: tL5C2 },
    { n: '03', txt: '팀에 퍼뜨리기 전에 먼저 직접 써 보기', t: tL5C3 },
  ];
  checkItems.forEach((ci, idx) => {
    const row = mk(secRight, '',
      `<span class="mono" style="background:#69B488;color:#201E1F;font-size:20px;font-weight:800;padding:6px 14px;border-radius:999px;flex:0 0 auto;">✓ ${ci.n}</span>` +
      `<span style="font-size:29px;font-weight:700;color:#F4EFE8;">${ci.txt}</span>`,
      'display:flex;align-items:center;gap:18px;padding:15px 22px;background:rgba(255,255,255,0.06);border-left:5px solid #69B488;border-radius:14px;');
    animReveal(row, ci.t, 0.45, -28, 0, 'reveal');
    markTick(ci.t, `l5_chk_${idx}`);
  });
  markPop(tL5Sec, 'l5_sec_open');

  addDot(L5.start + 0.55, 72, 148, 0.95, 'camera');
  addDot(tL5Nums + 0.25, 72, 148, 0.95, 'camera');
  addDot(tL5Sec + 0.25, 72, 148, 0.95, 'camera');

  onFrame(t => {
    if (t < L5.start - 0.02 || t >= L6.start + 0.15) { r5.style.visibility = 'hidden'; return; }
    r5.style.visibility = 'visible';
    if (t < L5.start + 0.85) {
      const u = prog(t, L5.start, L5.start + 0.85, 'camera');
      r5.style.transform = `translate3d(0,${lerp(1080, 0, u).toFixed(1)}px,0)`;
    } else {
      r5.style.transform = 'none';
    }
    const swB = prog(t, tL5Nums - 0.30, tL5Nums + 0.32, 'camera');
    const swC = prog(t, tL5Sec - 0.25, tL5Sec + 0.35, 'camera');

    l5ActA.style.opacity = (1 - swB).toFixed(3);
    l5ActA.style.transform = `translate3d(${lerp(0, -120, swB).toFixed(1)}px,0,0)`;

    l5ActB.style.opacity = (swB * (1 - swC)).toFixed(3);
    l5ActB.style.transform = `translate3d(${lerp(100, 0, swB) + lerp(0, -100, swC)}px,0,0)`;

    l5ActC.style.opacity = swC.toFixed(3);
    l5ActC.style.transform = `translate3d(0,${lerp(90, 0, swC).toFixed(1)}px,0)`;
  });

  // =========================================================================
  // 7. L06 · 고객 앞에서 + 줄 공책 한 줄 정리
  // =========================================================================
  const tL6Iris = L6.start - 0.15;
  markCut(tL6Iris, 'iris_L06');

  const r6 = makeRoom('#F8D867', '#D7B583', 24, 34);
  mk(r6, 'h-ch', '<span class="hash">##</span>고객 앞에서',
    'position:absolute;left:96px;top:112px;color:#201E1F;font-size:66px;');
  const l6Sub = mk(r6, 'gt-line', '', 'position:absolute;left:102px;top:202px;color:#201E1F;font-size:25px;');
  animType(l6Sub, 'FDE 실무 제안 · 반복 업무 하나를 사내 MCP 서버 첫 스킬로', L6.start + 0.45, 1.3, '<span class="gt">&gt;</span>', false);

  const tL6Prop = cueAt('L06', '팀이', 0.18);
  const tL6Plug = cueAt('L06', '사내', 0.30);
  const tL6Sync = cueAt('L06', '한', 0.42);

  // 좌측 고객 질문 말풍선
  const l6ClientBub = mk(r6, 'hm-bub tail-l',
    `<span class="mono" style="font-size:19px;color:#FC4109;display:block;margin-bottom:8px;">CLIENT · 회의실 질문</span>` +
    `“매주 반복하는 업무,<br>에이전트가 우리 방식대로<br>하게 할 수 있나요?”`,
    'left:96px;top:310px;width:670px;font-size:34px;line-height:1.42;');
  animPop(l6ClientBub, L6.vo + 0.15, 0.58, 46, 'bouncy', 0.80);
  markPop(L6.vo + 0.15, 'l6_client');

  // 우측 사내 MCP 서버 상자 + "주간 보고 절차" 스킬 카드 장착 애니메이션
  const l6Server = mk(r6, '',
    `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;">` +
    `<span style="font-size:34px;font-weight:900;color:#F4EFE8;">사내 MCP 서버</span>` +
    `<span class="mono" style="font-size:18px;color:#FFABC8;font-weight:700;">COMPANY INTERNAL</span></div>` +
    `<div style="height:106px;border:2.5px dashed rgba(244,239,232,0.36);border-radius:18px;display:flex;align-items:center;justify-content:center;color:rgba(244,239,232,0.55);font-size:22px;font-weight:700;margin-bottom:14px;">FIRST SKILL SLOT</div>` +
    `<div style="display:flex;gap:12px;">` +
    `<div style="flex:1;background:rgba(244,239,232,0.12);padding:12px 16px;border-radius:12px;font-size:21px;color:#F4EFE8;font-weight:700;">Tools · 사내 API</div>` +
    `<div style="flex:1;background:rgba(244,239,232,0.12);padding:12px 16px;border-radius:12px;font-size:21px;color:#F4EFE8;font-weight:700;">Resources · 템플릿</div></div>`,
    'position:absolute;left:940px;top:300px;width:860px;padding:30px 34px;background:#201E1F;border:3px solid #201E1F;border-radius:26px;box-shadow:0 24px 48px -18px rgba(32,30,31,0.42);');
  animPop(l6Server, tL6Prop, 0.56, 48, 'bouncy', 0.84);

  // 슬롯에 꽂히는 "주간 보고 절차" 스킬 카드!
  const l6SkillCard = mk(r6, '',
    `<div style="display:flex;align-items:center;justify-content:space-between;">` +
    `<div><div class="mono" style="font-size:17px;color:#F8D867;font-weight:700;">SKILL #01 · 장착됨</div>` +
    `<div style="font-size:32px;font-weight:900;color:#F4EFE8;margin-top:2px;">주간 보고 절차</div></div>` +
    `<span style="background:#F4EFE8;color:#201E1F;font-size:20px;font-weight:800;padding:8px 18px;border-radius:999px;">전체 클라이언트 반영</span></div>`,
    'position:absolute;left:976px;top:382px;width:788px;padding:18px 26px;background:#FC4109;border:2.5px solid #F4EFE8;border-radius:18px;box-shadow:0 16px 32px -12px rgba(252,65,9,0.55);');
  animDrop(l6SkillCard, tL6Plug, 0.62, -160, 'bouncy');
  markPop(tL6Plug, 'l6_skill_plug');

  const l6SyncBadge = mk(r6, 'hm-pill', '서버에서 한 번 고치면 → 연결된 모든 클라이언트 자동 업데이트',
    'left:940px;top:676px;font-size:25px;padding:12px 26px;background:#26512F;color:#F4EFE8;border-color:#201E1F;');
  animPop(l6SyncBadge, tL6Sync, 0.52, 30, 'bouncy', 0.82);

  // Act B: 줄 공책 한 줄 정리 (tL6Note .. C.end_start)
  const rNote = mk('#stage', 'room', '', 'background:#F4EFE8;z-index:38;visibility:hidden;');
  mk(rNote, 'notebook-page');
  mk(rNote, 'notebook-margin');
  mk(rNote, 'h-ch', '<span class="hash">##</span>딱 한 줄 정리',
    'position:absolute;left:244px;top:116px;color:#201E1F;font-size:66px;');

  const tHl1 = cueAt('L06', '요령을', 0.72);
  const tHl2 = cueAt('L06', '맡기고', 0.84);

  const nLine1 = mk(rNote, '',
    `MCP 서버는 이제 <span class="pink-hl-wrap">도구와 함께 일하는 요령<span class="pink-hl-bar" id="x02-hl1"></span></span>을 보내고,`,
    'position:absolute;left:244px;top:300px;max-width:1520px;font-size:50px;font-weight:800;line-height:1.45;color:#201E1F;');
  const nLine2 = mk(rNote, '',
    `<span class="pink-hl-wrap">긴 일은 맡기고, 중요한 순간엔 확인<span class="pink-hl-bar" id="x02-hl2"></span></span>을 받아요.`,
    'position:absolute;left:244px;top:454px;max-width:1520px;font-size:50px;font-weight:800;line-height:1.45;color:#201E1F;');
  const nRel = mk(rNote, 'hm-pill', '연결 세션 · S14 내장 도구와 Skills · S15 MCP · S22 · S28 · S32',
    'left:244px;top:640px;font-size:26px;padding:12px 28px;background:#ECE6DC;');
  const nFoot = mk(rNote, 'footnote',
    '비공식 학습 자료 · 공식 강의: Anthropic Claude FDE 학습 경로',
    'left:244px;top:792px;color:#5D5854;background:transparent;padding-left:0;');

  animReveal(nLine1, tL6Note + 0.35, 0.50, 0, 22, 'reveal');
  animReveal(nLine2, Math.max(tL6Note + 1.0, tHl2 - 0.5), 0.50, 0, 22, 'reveal');
  animReveal(nRel, Math.max(tL6Note + 1.8, tHl2 + 0.4), 0.50, 0, 16, 'reveal');
  animReveal(nFoot, tL6Note + 0.9, 0.45, 0, 12, 'reveal');
  markCut(tL6Note, 'note_slide_up');
  markTick(tHl1, 'hl1');
  markTick(tHl2, 'hl2');

  const hl1El = $('#x02-hl1');
  const hl2El = $('#x02-hl2');

  addDot(L6.start + 0.45, 72, 148, 0.95, 'camera');
  addDot(tL6Plug + 0.20, 72, 148, 0.95, 'camera');
  addDot(tL6Note + 0.55, 192, 336, 0.90, 'camera');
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
  // 8. 와이드 풀백 북엔드 (C.end_start .. DUR) — 비공식 안내 + 출처 2줄 필수!
  // =========================================================================
  const rEnd = makeRoom('#0B41C2', '#EFEDE8', 29, 52);
  const endWrap = mk(rEnd, '', '', 'position:absolute;inset:0;transform-origin:50% 56%;');

  mk(endWrap, 'h-hero',
    '<span style="color:#F4EFE8;">Claude FDE</span><span id="end-dot-slot" style="display:inline-block;width:68px;"></span><span style="color:#FFABC8;font-size:94px;">추가 자료 X02</span><span class="caret" id="end-caret" style="height:0.76em;width:14px;margin-left:14px;"></span>',
    'position:absolute;left:0;right:0;top:156px;text-align:center;font-size:108px;letter-spacing:-0.04em;');
  mk(endWrap, 'body-l', 'MCP · Skills 업데이트(2026-11) · 도구와 함께 일하는 요령을 보내는 서버',
    'position:absolute;left:120px;right:120px;top:314px;text-align:center;color:#F4EFE8;font-size:35px;font-weight:600;white-space:normal;');

  // 요약 칩 3장 + 호스트
  const endChips = [
    { k: 'Skills over MCP', v: '공개 베타 · 점진적 공개' },
    { k: 'Tasks · Elicitation', v: '정식 출시 · 긴 작업 & 확인' },
    { k: 'File Uploads', v: '곧 출시 · 컨텍스트 우회' },
  ];
  endChips.forEach((ec, ei) => {
    mk(endWrap, '',
      `<div class="mono" style="font-size:18px;color:#FC4109;font-weight:700;margin-bottom:4px;">${ec.k}</div>` +
      `<div style="font-size:24px;font-weight:800;color:#201E1F;">${ec.v}</div>`,
      `position:absolute;left:${150 + ei * 410}px;top:450px;width:380px;padding:20px 24px;background:#F4EFE8;border:2px solid #201E1F;border-radius:18px;box-shadow:0 16px 32px -14px rgba(10,16,40,0.40);`);
  });
  mkHostProp(endWrap, 1465, 390, 185, 445, 120);

  // 끝 카드 하단: 비공식 학습 자료 안내 + 출처 2줄 (정확히 지정된 내용)
  mk(endWrap, '',
    `<div style="font-size:22px;font-weight:800;color:#201E1F;margin-bottom:8px;">비공식 학습 자료 · 공식 강의: Anthropic Claude FDE 학습 경로</div>` +
    `<div class="mono" style="font-size:18px;color:#3A3634;line-height:1.58;">` +
    `출처 1 · Anthropic, "MCP servers can now ship skills, run tasks, and more with Claude" (2026-11-24)<br>` +
    `출처 2 · 참고 영상: Rob Shocks / Switch Dimension ("Stop Building App Agents Claude Says Do This", 2026-11-27)` +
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
