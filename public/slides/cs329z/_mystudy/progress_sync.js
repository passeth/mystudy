/* CS329Z 슬라이드 강의 ↔ 사이트 진도 잇기 (study_panels.js 보다 먼저 실행)
   - 슬라이드(study_panels.js 사본)의 완료 키: cs329z_completed_v1
   - 사이트 세션 페이지 "마쳤어요"의 키: mystudy.cs329z.done
   열릴 때 사이트에서 마친 세션을 슬라이드 쪽에도 합치고, 슬라이드를 끝까지 들으면 사이트 쪽에도 적어요.
   원본: cs329z-course/slides-overlay/ — npm run cs329z:slides 가 복사해요. */
(function () {
  var SLIDE_KEY = "cs329z_completed_v1";
  var SITE_KEY = "mystudy.cs329z.done";
  function read(k) {
    try { var v = JSON.parse(window.localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function write(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 */ } }
  function union(a, b) { var out = a.slice(); b.forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); return out; }
  var slide = read(SLIDE_KEY);
  var merged = union(slide, read(SITE_KEY));
  if (merged.length !== slide.length) write(SLIDE_KEY, merged);
  window.addEventListener("slideplayer:session-complete", function () {
    var ep = window.EPISODE || {};
    var id = String(ep.session || "").toUpperCase();
    if (!/^Z\d{2}$/.test(id)) return;
    var site = read(SITE_KEY);
    if (site.indexOf(id) < 0) { site.push(id); write(SITE_KEY, site); }
  });
})();
