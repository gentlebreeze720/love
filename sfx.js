// 클릭 효과음: 캐릭터 선택은 select.mp3, 나머지 클릭은 click.mp3
(() => {
  const SRC = { click: 'assets/sfx/click.mp3', select: 'assets/sfx/select.mp3' }, VOL = 0.28;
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
  // 마우스 커서: 조준점 (누를 수 있는 곳은 가운데가 채워진 조준점)
  const X = (fill) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><g fill='none' stroke='%23FFFFFF' stroke-width='3.5' stroke-linecap='round'><circle cx='16' cy='16' r='8'/><path d='M16 2v6M16 24v6M2 16h6M24 16h6'/></g><g fill='none' stroke='%2316205A' stroke-width='1.6' stroke-linecap='round'><circle cx='16' cy='16' r='8'/><path d='M16 2v6M16 24v6M2 16h6M24 16h6'/></g><circle cx='16' cy='16' r='${fill ? 3 : 1.4}' fill='%23${fill ? 'E5576F' : '16205A'}' stroke='%23FFFFFF' stroke-width='1'/></svg>`).replace(/%2523/g, '%23')}") 16 16`;
  const st = document.createElement('style');
  st.textContent = `@media (pointer:fine){html,body,*{cursor:${X(0)},crosshair}a,button,[role=option],[role=tab],label,summary,select,.app,.fd,.lsw,.wg,.sec,.mtab,.ttab,[data-open],[data-close]{cursor:${X(1)},pointer!important}input[type=text],input:not([type]),input[type=password],textarea,[contenteditable]{cursor:text!important}}`;
  document.head.appendChild(st);
  document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button, [role="option"], [role="tab"], label, summary, .app, .fd, .lsw, .wg');
    if (!el || el.disabled) return;
    window.sfx(el.closest('[data-sfx="select"]') ? 'select' : 'click');
  }, true);
})();
