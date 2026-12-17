// 선택한 캐릭터(무음/벡사)에 맞춰 데스크탑 배경을 바꿉니다.
(function () {
  var map = { '무음': 'mu', '벡사': 've' };
  window.setDeskTheme = function (name) {
    var desk = document.querySelector('.desk');
    if (!desk) return;
    desk.classList.remove('mu', 've');
    if (map[name]) desk.classList.add(map[name]);
  };
  var saved = null;
  try { saved = localStorage.getItem('bf-character'); } catch (e) {}
  if (document.querySelector('.desk[data-theme="char"]')) window.setDeskTheme(saved || '벡사');
})();

// 게임 창: 제목줄을 끌어서 옮기고, 오른쪽 아래 모서리로 크기 조절, 초록 버튼으로 최대화
(function () {
  var win = document.querySelector('.stage > .win');
  if (!win) return;
  var stage = win.parentElement;
  function center() {
    if (win.classList.contains('max')) return;
    win.style.left = Math.max(0, (stage.clientWidth - win.offsetWidth) / 2) + 'px';
    win.style.top = Math.max(0, (stage.clientHeight - win.offsetHeight) / 2) + 'px';
  }
  center();
  var bar = win.querySelector('.win-bar, .tabs-row');
  var g = bar && bar.querySelector('.g');
  if (g) {
    g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', '창 최대화');
    var toggle = function () { win.classList.toggle('max'); if (!win.classList.contains('max')) center(); };
    g.addEventListener('click', toggle);
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  }
  if (bar) bar.addEventListener('dblclick', function (e) { if (e.target === bar || e.target.classList.contains('t')) { win.classList.toggle('max'); if (!win.classList.contains('max')) center(); } });
  var sx, sy, ox, oy, drag = false;
  if (bar) bar.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a,button,input,.d,.ttab') || win.classList.contains('max')) return;
    drag = true; win.classList.add('dragging'); document.body.style.userSelect = 'none';
    sx = e.clientX; sy = e.clientY; ox = win.offsetLeft; oy = win.offsetTop;
    bar.setPointerCapture(e.pointerId);
  });
  if (bar) bar.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var nx = Math.min(Math.max(ox + e.clientX - sx, -win.offsetWidth + 120), stage.clientWidth - 120);
    var ny = Math.min(Math.max(oy + e.clientY - sy, 0), stage.clientHeight - 40);
    win.style.left = nx + 'px'; win.style.top = ny + 'px';
  });
  if (bar) bar.addEventListener('pointerup', function () { drag = false; win.classList.remove('dragging'); document.body.style.userSelect = ''; });
  window.addEventListener('resize', function () {
    if (win.offsetLeft + 120 > stage.clientWidth || win.offsetTop + 40 > stage.clientHeight) center();
  });
})();

// 브라우저 창의 뒤로 · 앞으로 · 새로고침
(function () {
  const nav = window.navigation;
  document.querySelectorAll('[data-nav]').forEach(b => {
    const k = b.dataset.nav;
    if (k === 'back' && nav && 'canGoBack' in nav) b.disabled = !nav.canGoBack;
    if (k === 'fwd') b.disabled = !(nav && nav.canGoForward);
    b.addEventListener('click', () => { if (k === 'back') history.back(); else if (k === 'fwd') history.forward(); else location.reload(); });
  });
})();
