// Stickers drift a few pixels away from the pointer; each one's --depth (styles.css) sets how far
(() => {
  const box = document.querySelector('.stickers');
  if (!box || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  let queued = false;
  addEventListener('pointermove', e => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      box.style.setProperty('--px', (1 - 2 * e.clientX / innerWidth).toFixed(3));
      box.style.setProperty('--py', (1 - 2 * e.clientY / innerHeight).toFixed(3));
    });
  }, { passive: true });
})();
