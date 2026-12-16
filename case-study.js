// Case study pages: the section menu, the product tour tabs, the before/after slider, the walkthrough, and the draft bar that counts placeholders on localhost.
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

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Before / after slider: the range input moves the split; it sweeps once on first view to show it can be dragged
  document.querySelectorAll('.ba').forEach(ba => {
    const range = ba.querySelector('input');
    const set = v => { range.value = v; ba.style.setProperty('--at', `${v}%`); };
    let touched = false;
    range.addEventListener('input', () => { touched = true; ba.style.setProperty('--at', `${range.value}%`); });
    range.addEventListener('pointerdown', () => { touched = true; });
    if (still) return;
    range.step = 'any';
    set(88);
    new IntersectionObserver(([e], seen) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const step = now => {
        if (touched) return;
        const t = Math.min(1, Math.max(0, now - start) / 1400);
        set(88 - 48 * (1 - (1 - t) ** 3));
        if (t < 1) return requestAnimationFrame(step);
        range.step = 2;
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 }).observe(ba);
    range.addEventListener('keydown', () => { range.step = 2; });
  });

  // Walkthrough: each step zooms the screenshot to data-focus ("left top width", in %). Plays while on screen until paused or a step is picked.
  document.querySelectorAll('.walk').forEach(walk => {
    const STEP = 5000;
    const ICON = {
      pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
      play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',
    };
    const tabs = [...walk.querySelectorAll('[role="tab"]')];
    const view = walk.querySelector('.walk-view');
    const imgs = [...view.querySelectorAll('img')];
    const toggle = walk.querySelector('.walk-toggle');
    let at = 0, wanted = !still, visible = false, timer;

    walk.style.setProperty('--step', `${STEP}ms`);
    const show = i => {
      at = i;
      tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
      view.setAttribute('aria-labelledby', tabs[i].id);
      const img = imgs[tabs[i].dataset.img];
      const [x, y, w] = tabs[i].dataset.focus.split(' ').map(Number);
      const zoom = `scale(${100 / w}) translate(${-x}%, ${-y}%)`;
      if (img.hidden) {
        // a different screen: show it whole first, then zoom in
        imgs.forEach(o => { o.hidden = o !== img; });
        img.style.transform = 'none';
        img.getBoundingClientRect();
      }
      img.style.transform = zoom;
    };
    const run = () => {
      const on = wanted && visible;
      clearTimeout(timer);
      walk.classList.toggle('is-playing', on);
      toggle.innerHTML = wanted ? ICON.pause : ICON.play;
      toggle.setAttribute('aria-label', wanted ? 'Pause walkthrough' : 'Play walkthrough');
      if (on) timer = setTimeout(() => { show((at + 1) % tabs.length); run(); }, STEP);
    };
    const pick = i => { wanted = false; show(i); run(); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const n = (i + d + tabs.length) % tabs.length;
        pick(n);
        tabs[n].focus();
      });
    });
    toggle.addEventListener('click', () => { wanted = !wanted; run(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.4 }).observe(view);
    show(0);
    run();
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
    const build = () => {
      // sections hidden on the published site (unfilled) or in the other Ontario tab have no height
      parts = [...document.querySelectorAll('.part')].filter(p => p.offsetHeight);
      current = null;
      menu.replaceChildren(...parts.map(p => {
        const a = document.createElement('a');
        a.href = '#' + p.id;
        a.textContent = p.dataset.label;
        // go straight to the chosen item instead of flicking through the ones scrolled past
        a.addEventListener('click', () => { mark(p); held = Date.now() + 1200; });
        return a;
      }));
      spy();
    };
    addEventListener('scroll', spy, { passive: true });
    addEventListener('scrollend', () => { held = 0; });
    addEventListener('resize', spy);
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
