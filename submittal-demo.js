// Submittal Register demo: sizes the prototype's iframe to its box, and opens it larger.
(() => {
  const live = document.querySelector('.demo-live');
  if (!live) return;
  const screen = live.querySelector('.demo-screen');
  const frame = live.querySelector('iframe');

  // Phones see a still image instead (see submittal-demo.css), so the demo only loads on
  // wider screens, and loads when a phone is turned or a window is widened past 700px.
  const wide = matchMedia('(min-width: 700px)');
  const load = () => { if (wide.matches && !frame.src) frame.src = frame.dataset.src; };
  wide.addEventListener('change', load);
  load();

  // Narrow boxes show the prototype's own mobile layout at full size. Wider ones show the
  // desktop layout, scaled down until there is room for it at 1280px.
  const fit = () => {
    const w = screen.clientWidth;
    if (!w) return;
    const mobile = w < 700;
    const width = mobile ? w : Math.max(w, 1280);
    const scale = w / width;
    const height = mobile ? 640 : Math.round(width / 1.6);
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    frame.style.transform = scale === 1 ? '' : `scale(${scale})`;
    screen.style.height = `${Math.round(height * scale)}px`;
  };
  new ResizeObserver(fit).observe(screen);
  fit();

  // "Open larger": a popover lifts the demo above the page without moving it in the DOM
  // (moving an iframe would reload it and lose whatever was open).
  const button = document.querySelector('.demo-open');
  const close = live.querySelector('.lightbox-close');
  button.addEventListener('click', () => {
    if (!live.showPopover) { window.open(frame.src, '_blank', 'noopener'); return; }
    live.parentElement.style.minHeight = `${live.parentElement.offsetHeight}px`; // page doesn't jump
    live.setAttribute('popover', 'auto');
    live.showPopover();
    document.documentElement.classList.add('lightbox-open');
    close.focus();
  });
  close.addEventListener('click', () => live.hidePopover());
  live.addEventListener('toggle', e => {
    if (e.newState !== 'closed') return;
    live.removeAttribute('popover');
    live.parentElement.style.minHeight = '';
    document.documentElement.classList.remove('lightbox-open');
    button.focus({ preventScroll: true });
  });
})();
