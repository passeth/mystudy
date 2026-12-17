/* X에서 고른 글 — 읽음 표시(이 브라우저의 localStorage에만 저장), 객관식 즉시 채점, 지금 읽는 칸을 차례에 표시 */
(function () {
  var KEY = "mystudy.x-reading.done";
  function load() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { window.localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* 저장 불가 — 화면만 갱신 */ }
  }
  var done = load();

  function paint() {
    document.querySelectorAll("[data-done]").forEach(function (box) {
      box.checked = done.indexOf(box.getAttribute("data-done")) >= 0;
    });
    var marks = document.querySelectorAll("[data-done-mark]");
    var count = 0;
    marks.forEach(function (el) {
      var on = done.indexOf(el.getAttribute("data-done-mark")) >= 0;
      el.classList.toggle("is-done", on);
      if (on) count++;
    });
    var countEl = document.querySelector("[data-progress-count]");
    if (!countEl) return;
    countEl.textContent = String(count);
    var total = Number(document.body.getAttribute("data-total")) || 1;
    document.querySelector("[data-progress-bar]").style.width = Math.round((count / total) * 100) + "%";
  }
  document.addEventListener("change", function (e) {
    var box = e.target;
    if (!box || !box.hasAttribute || !box.hasAttribute("data-done")) return;
    var id = box.getAttribute("data-done");
    done = done.filter(function (x) { return x !== id; });
    if (box.checked) done.push(id);
    save(done);
    paint();
  });
  window.addEventListener("storage", function (e) { if (e.key === KEY) { done = load(); paint(); } });
  paint();

  document.querySelectorAll(".q[data-answer]").forEach(function (q) {
    var ans = Number(q.getAttribute("data-answer"));
    var opts = q.querySelectorAll(".opt");
    var why = q.querySelector(".why");
    opts.forEach(function (o, i) {
      o.addEventListener("click", function () {
        if (q.classList.contains("done")) return;
        q.classList.add("done");
        opts[ans].classList.add("right");
        if (i !== ans) o.classList.add("wrong");
        opts.forEach(function (b) { b.setAttribute("aria-disabled", "true"); });
        why.querySelector(".why-h").textContent = i === ans
          ? "맞았어요."
          : "정답은 " + opts[ans].querySelector(".opt-k").textContent + "예요.";
        why.hidden = false;
      });
    });
  });

  var tabs = [].slice.call(document.querySelectorAll(".jump a"));
  if (!tabs.length) return;
  var secs = tabs.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });
  var waiting = false;
  function mark() {
    waiting = false;
    var cur = -1;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < 120) cur = i; });
    tabs.forEach(function (a, i) {
      var on = i === cur;
      if (on === a.classList.contains("cur")) return;
      a.classList.toggle("cur", on);
      if (!on) { a.removeAttribute("aria-current"); return; }
      a.setAttribute("aria-current", "true");
      a.parentNode.scrollLeft = a.offsetLeft - 18; // 휴대폰에서 지금 칸이 보이게
    });
  }
  window.addEventListener("scroll", function () {
    if (!waiting) { waiting = true; window.requestAnimationFrame(mark); }
  }, { passive: true });
  mark();
})();
