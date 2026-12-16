// Hovering a sticker shows a label; clicking it opens the About modal (data-about, handled in about.js)
(() => {
  const box = document.querySelector('.stickers');
  if (!box) return;
  const tip = document.createElement('div');
  tip.className = 'sticker-tip';
  tip.textContent = 'More about me';
  tip.setAttribute('aria-hidden', 'true');
  document.body.append(tip);

  const hide = () => tip.classList.remove('is-on');
  box.querySelectorAll('.sticker img').forEach(img => {
    img.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return; // a tap goes straight to the modal
      const r = img.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      const width = document.documentElement.clientWidth, mid = r.left + r.width / 2;
      const left = Math.min(Math.max(mid - w / 2, 12), width - 12 - w);
      const below = r.top - h - 16 < 120; // no room between the sticker and the nav bar
      tip.classList.toggle('is-below', below);
      tip.style.left = `${left}px`;
      tip.style.top = `${below ? Math.min(r.bottom + 16, innerHeight - h - 12) : r.top - h - 16}px`;
      tip.style.setProperty('--arrow', `${Math.min(Math.max(mid - left - w / 2, 16 - w / 2), w / 2 - 16)}px`);
      tip.classList.add('is-on');
    });
    img.addEventListener('pointerleave', hide);
    img.addEventListener('click', hide);
  });
  addEventListener('scroll', hide, { passive: true });
})();

// Stickers drift a few pixels away from the pointer; each one's --depth (styles.css) sets how far
(() => {
  const box = document.querySelector('.stickers');
  if (!box) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;
  addEventListener('pointermove', e => {
    if (queued || still.matches || e.pointerType === 'touch') return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      box.style.setProperty('--px', (1 - 2 * e.clientX / innerWidth).toFixed(3));
      box.style.setProperty('--py', (1 - 2 * e.clientY / innerHeight).toFixed(3));
    });
  }, { passive: true });
})();
