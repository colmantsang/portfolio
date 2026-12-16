// Case study pages: the section menu, the product tour tabs, and the draft bar that counts placeholders on localhost.
(() => {
  document.querySelectorAll('.tour').forEach(tour => {
    const tabs = [...tour.querySelectorAll('[role="tab"]')];
    const select = tab => tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        select(next);
      });
    });
    if (tabs.length) select(tabs[0]);
  });

  const root = document.documentElement;

  // Section menu: one link per visible .part, highlighting the one being read
  const menu = document.querySelector('.rail-nav');
  if (menu) {
    let parts = [], current, held = 0;
    const mark = part => {
      if (!part || part === current) return;
      current = part;
      menu.querySelectorAll('a').forEach(a => {
        if (a.hash !== '#' + part.id) return a.removeAttribute('aria-current');
        a.setAttribute('aria-current', 'true');
        // keep the highlighted item in view inside the menu, without moving the page
        const m = menu.getBoundingClientRect(), r = a.getBoundingClientRect();
        menu.scrollBy({ left: r.left - m.left - (m.width - r.width) / 2, top: r.top < m.top ? r.top - m.top : Math.max(0, r.bottom - m.bottom) });
      });
    };
    const spy = () => {
      if (Date.now() < held) return;
      const line = innerHeight * 0.35;
      const atEnd = innerHeight + scrollY >= root.scrollHeight - 4;
      mark(atEnd ? parts.at(-1) : parts.filter(p => p.getBoundingClientRect().top <= line).at(-1) || parts[0]);
    };
    const fit = () => {
      menu.classList.remove('is-tight');
      menu.classList.toggle('is-tight', menu.scrollHeight > menu.clientHeight + 1);
    };
    const build = () => {
      // sections hidden on the published site (unfilled) or in the other Ontario tab have no height
      parts = [...document.querySelectorAll('.part')].filter(p => p.offsetHeight);
      current = null;
      menu.replaceChildren(...parts.map(p => {
        const a = document.createElement('a'), label = document.createElement('b'), sub = document.createElement('span');
        a.href = '#' + p.id;
        label.textContent = p.dataset.label;
        sub.textContent = p.dataset.sub;
        a.append(label, sub);
        // go straight to the chosen item instead of flicking through the ones scrolled past
        a.addEventListener('click', () => { mark(p); held = Date.now() + 1200; });
        return a;
      }));
      spy();
      fit();
    };
    addEventListener('scroll', spy, { passive: true });
    addEventListener('scrollend', () => { held = 0; });
    addEventListener('resize', () => { fit(); spy(); });
    document.addEventListener('sections-changed', build);
    build();

    // Opened on a section link: line it up again once images above it have loaded, unless the reader has moved on
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target) {
      const stop = new AbortController();
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, () => stop.abort(), { once: true, passive: true }));
      const align = () => { if (!stop.signal.aborted) { target.scrollIntoView({ behavior: 'instant' }); spy(); } };
      addEventListener('load', () => document.fonts.ready.then(align), { signal: stop.signal });
    }
  }

  if (!root.classList.contains('draft')) return;
  const left = document.querySelectorAll('.tbd, .ph').length;
  const bar = document.createElement('div');
  bar.className = 'draft-bar';
  bar.innerHTML = `<span>${left} placeholder${left === 1 ? '' : 's'} left</span><button type="button">View as published</button>`;
  bar.querySelector('button').addEventListener('click', e => {
    e.target.textContent = root.classList.toggle('draft') ? 'View as published' : 'Back to draft';
    document.dispatchEvent(new Event('sections-changed'));
  });
  document.body.append(bar);
})();
