// 탭 브라우저: 탭마다 iframe 하나, 탭 추가(+) · 닫기(×) · 뒤로/앞으로/새로고침 · 주소 입력
// 사용: new TabBrowser(rootEl, { start: ['roster.html'], onCloseAll() {} })
(function () {
  // 주소창에 쳐서 갈 수 있는 곳
  const SITES = {
    'karon/roster': 'roster.html',
    'karon.wiki/w/karon/2020 시즌': 'wiki.html?w=season',
    'karon.wiki/w/벡사': 'wiki.html?w=vexa',
    'karon.wiki/w/(검열)': 'wiki.html?w=censored',
    'karon.wiki/w/█████': 'wiki.html?w=censored',
    'karon.wiki/w/흑요석/블루페어리': 'wiki.html?w=obsidian',
    'gall.karon.net/board/kalp': 'web.html?s=kalp',
    'community.bluefairy.gg': 'web.html?s=comm',
    'community.bluefairy.gg/board/free': 'web.html?s=comm',
    'x.com/dearlight': 'web.html?s=x'
  };
  const ICON = {
    back: '<path d="M16 10H4M9 5l-5 5 5 5"/>', fwd: '<path d="M4 10h12M11 5l5 5-5 5"/>',
    reload: '<path d="M15.5 10a5.5 5.5 0 1 1-1.6-3.9M15.5 4v3.5H12"/>'
  };
  const svg = k => `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

  class TabBrowser {
    constructor(root, opts = {}) {
      this.root = root; this.opts = opts; this.tabs = []; this.cur = null;
      this.strip = root.querySelector('.tstrip');
      this.body = root.querySelector('.bbody');
      this.addr = root.querySelector('.baddr');
      const nav = root.querySelector('.nav');
      nav.innerHTML = ['back', 'fwd', 'reload'].map(k => `<button type="button" data-b="${k}" aria-label="${{ back: '뒤로', fwd: '앞으로', reload: '새로고침' }[k]}">${svg(k)}</button>`).join('');
      nav.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || !this.cur) return;
        const w = this.cur.frame.contentWindow;
        try { if (b.dataset.b === 'back') w.history.back(); else if (b.dataset.b === 'fwd') w.history.forward(); else w.location.reload(); } catch (err) {}
      });
      root.querySelector('.tplus').addEventListener('click', () => { this.add('newtab.html'); root.classList.remove('showtabs'); });
      root.classList.add('tb');
      // 휴대폰: 탭 개수 버튼 → 탭 목록
      this.tcount = document.createElement('button');
      this.tcount.type = 'button'; this.tcount.className = 'tcount'; this.tcount.setAttribute('aria-label', '탭 목록');
      this.tcount.addEventListener('click', () => root.classList.toggle('showtabs'));
      nav.appendChild(this.tcount);
      this.addr.closest('form').addEventListener('submit', e => { e.preventDefault(); this.go(this.addr.value); });
      (opts.start && opts.start.length ? opts.start : ['newtab.html']).forEach((u, i) => this.add(u, i === 0));
      // 탭 안의 페이지가 새 탭을 열어 달라고 하면 (위키 글리치 등) 그 탭 바로 옆에 띄움
      window.addEventListener('message', e => {
        if (!e.data || e.data.type !== 'open-tab' || !/^[\w-]+\.html/.test(e.data.url || '')) return;
        const from = this.tabs.find(t => t.frame.contentWindow === e.source);
        if (!from) return;
        // 같은 문서가 이미 탭에 열려 있으면 새로 열지 않고 그 탭으로
        const same = this.tabs.find(t => { try { return t.frame.contentWindow.location.href.endsWith('/' + e.data.url); } catch (err) { return false; } });
        if (same) { this.show(same); return; }
        const t = this.add(e.data.url, true);
        from.el.after(t.el);
        this.tabs.splice(this.tabs.indexOf(t), 1); this.tabs.splice(this.tabs.indexOf(from) + 1, 0, t);
      });
    }
    add(url, focus = true) {
      const t = { frame: document.createElement('iframe'), el: document.createElement('div') };
      t.frame.className = 'bframe'; t.frame.title = '탭'; t.frame.src = url;
      t.el.className = 'btab ttab'; t.el.setAttribute('role', 'tab');
      t.el.innerHTML = '<span class="tt">새 탭</span><button type="button" class="tx" aria-label="탭 닫기">×</button>';
      t.el.addEventListener('click', e => { if (e.target.closest('.tx')) this.close(t); else this.show(t); });
      t.el.addEventListener('auxclick', e => { if (e.button === 1) this.close(t); });
      t.frame.addEventListener('load', () => this.sync(t));
      this.strip.appendChild(t.el); this.body.appendChild(t.frame); this.tabs.push(t);
      if (focus || !this.cur) this.show(t); else t.frame.hidden = true;
      return t;
    }
    show(t) {
      this.cur = t;
      this.tabs.forEach(o => { o.el.classList.toggle('on', o === t); o.el.setAttribute('aria-selected', o === t); o.frame.hidden = o !== t; });
      this.root.classList.remove('showtabs');
      this.paint();
    }
    close(t) {
      const i = this.tabs.indexOf(t); if (i < 0) return;
      t.el.remove(); t.frame.remove(); this.tabs.splice(i, 1);
      if (!this.tabs.length) { this.cur = null; if (this.opts.onCloseAll) this.opts.onCloseAll(); return; }
      if (this.cur === t) this.show(this.tabs[Math.min(i, this.tabs.length - 1)]); else this.paint();
    }
    // 탭 안의 페이지가 바뀌면 탭 이름 · 주소 갱신
    sync(t) {
      let title = '새 탭', addr = '';
      try {
        const d = t.frame.contentDocument;
        const a = d.getElementById('addr'); addr = a ? a.textContent.trim() : '';
        const n = d.querySelector('.tabbtn.on') || d.getElementById('tabName') || d.querySelector('.btab');
        title = (n && n.textContent.trim()) || d.title || title;
        // 탭 안의 KARON 로고 · HOME은 데스크탑이 아니라 로스터로
        d.querySelectorAll('a[href="index.html"], a[href="index.html#desk"]').forEach(x => x.setAttribute('href', 'roster.html'));
      } catch (e) {}
      t.title = title; t.addr = addr;
      t.el.querySelector('.tt').textContent = title; t.el.title = title;
      if (t === this.cur) this.paint();
    }
    paint() {
      if (this.tcount) this.tcount.textContent = this.tabs.length;
      const t = this.cur; if (!t) return;
      this.addr.value = t.addr || '';
      const nav = window.navigation, w = t.frame.contentWindow;
      let back = true, fwd = false;
      try { if (w.navigation) { back = w.navigation.canGoBack; fwd = w.navigation.canGoForward; } } catch (e) {}
      this.root.querySelector('[data-b=back]').disabled = !back;
      this.root.querySelector('[data-b=fwd]').disabled = !fwd;
    }
    go(v) {
      v = (v || '').trim(); if (!v || !this.cur) return;
      const key = v.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase();
      if (SITES[key]) { this.cur.frame.src = SITES[key]; return; }
      if (/^https?:\/\//.test(v) || /^[^\s]+\.[a-z]{2,}/i.test(v)) { window.open(/^https?:/.test(v) ? v : 'https://' + v, '_blank', 'noopener'); return; }
      window.open('https://www.google.com/search?q=' + encodeURIComponent(v), '_blank', 'noopener');
    }
  }
  window.TabBrowser = TabBrowser;
})();
