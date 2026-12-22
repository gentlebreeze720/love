// 클릭 효과음: 캐릭터 선택은 select.mp3, 나머지 클릭은 click.mp3
(() => {
  const SRC = { click: 'assets/sfx/click.mp3', select: 'assets/sfx/select.mp3' }, VOL = 0.45;
  let ac = null; const buf = {};
  function load() {
    if (ac) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    for (const k in SRC) fetch(SRC[k]).then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a)).then(b => { buf[k] = b; }).catch(() => {});
  }
  window.sfx = (k) => {
    try {
      load(); if (!ac) return; if (ac.state === 'suspended') ac.resume();
      if (!buf[k]) { const a = new Audio(SRC[k]); a.volume = VOL; a.play().catch(() => {}); return; }
      const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = VOL; s.buffer = buf[k]; s.connect(g).connect(ac.destination); s.start();
    } catch (e) {}
  };
  // 첫 터치·클릭 때 미리 불러 두기 (휴대폰은 사용자 동작 뒤에만 소리가 남)
  addEventListener('pointerdown', load, { once: true, capture: true });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button, [role="option"], [role="tab"], label, summary, .app, .fd, .lsw, .wg');
    if (!el || el.disabled) return;
    window.sfx(el.closest('[data-sfx="select"]') ? 'select' : 'click');
  }, true);
})();
