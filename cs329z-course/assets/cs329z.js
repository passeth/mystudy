/* CS329Z 한국어 스터디 — 진도(이 브라우저의 localStorage에만 저장) */
(function () {
  var KEY = "mystudy.cs329z.done";
  function load() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { window.localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* 저장 불가 — 화면만 갱신 */ }
  }
  var data = {};
  try {
    var el = document.getElementById("cs-data");
    data = el ? JSON.parse(el.textContent) : {};
  } catch (e) { data = {}; }
  var done = load();

  function paint() {
    document.querySelectorAll("[data-done]").forEach(function (box) {
      box.checked = done.indexOf(box.getAttribute("data-done")) >= 0;
    });
    document.querySelectorAll("[data-done-mark]").forEach(function (el) {
      el.classList.toggle("is-done", done.indexOf(el.getAttribute("data-done-mark")) >= 0);
    });
    var sessions = data.sessions || [];
    var countEl = document.querySelector("[data-progress-count]");
    if (!countEl) return;
    var count = done.filter(function (id) { return /^Z\d{2}$/.test(id); }).length;
    countEl.textContent = String(count);
    var bar = document.querySelector("[data-progress-bar]");
    if (bar && data.total) bar.style.width = Math.min(100, Math.round((count / data.total) * 100)) + "%";
    var nextEl = document.querySelector("[data-progress-next]");
    if (nextEl) {
      var next = sessions.filter(function (s) { return done.indexOf(s.id) < 0; })[0];
      nextEl.textContent = "";
      if (count > 0 && next) {
        var a = document.createElement("a");
        a.href = next.href;
        a.target = "_top";
        a.textContent = "이어서: " + next.id + " · " + next.title + " →";
        nextEl.appendChild(a);
      } else if (count > 0) {
        nextEl.textContent = "준비된 세션을 모두 마쳤어요. 새 세션이 올라오면 여기에 보여요.";
      } else {
        nextEl.textContent = "세션 끝의 ‘마쳤어요’를 누르면 여기에 진도가 쌓여요.";
      }
    }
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
})();
