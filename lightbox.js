// Click-to-enlarge: any <button class="zoom" data-full="…"> wrapping an <img> opens the full-size image.
// Clicking the enlarged image toggles between fit-to-screen and actual size (scrollable).
// Triggers inside the same [data-zoom-set] get previous/next buttons (and the arrow keys).
(() => {
  const triggers = document.querySelectorAll('button.zoom[data-full]');
  if (!triggers.length) return;

  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
    <button type="button" class="lightbox-turn lightbox-turn--prev" aria-label="Previous photo">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    </button>
    <button type="button" class="lightbox-turn lightbox-turn--next" aria-label="Next photo">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </button>
    <figure class="lightbox-stage">
      <img alt="">
      <figcaption></figcaption>
    </figure>`;
  document.body.append(box);

  const img = box.querySelector('img');
  const caption = box.querySelector('figcaption');

  let current;

  const show = trigger => {
    current = trigger;
    const thumb = trigger.querySelector('img');
    const text = trigger.closest('figure')?.querySelector('figcaption')?.textContent.trim() || thumb.alt || trigger.dataset.caption || '';
    box.classList.remove('is-actual');
    img.src = trigger.dataset.full;
    img.alt = thumb.alt || trigger.dataset.caption || '';
    caption.textContent = text;
    trigger.dispatchEvent(new CustomEvent('lightbox-show', { bubbles: true }));
  };
  const open = trigger => {
    const set = !!trigger.closest('[data-zoom-set]');
    box.classList.toggle('is-set', set);
    box.querySelectorAll('.lightbox-turn').forEach(b => { b.hidden = !set; });
    show(trigger);
    box.showModal();
    document.documentElement.classList.add('lightbox-open');
  };
  const turn = step => {
    const all = [...(current.closest('[data-zoom-set]')?.querySelectorAll('button.zoom[data-full]') || [])];
    if (all.length) show(all[(all.indexOf(current) + step + all.length) % all.length]);
  };
  box.querySelector('.lightbox-turn--prev').addEventListener('click', () => turn(-1));
  box.querySelector('.lightbox-turn--next').addEventListener('click', () => turn(1));
  box.addEventListener('keydown', e => {
    if (box.classList.contains('is-actual')) return;
    if (e.key === 'ArrowLeft') turn(-1);
    if (e.key === 'ArrowRight') turn(1);
  });

  box.addEventListener('close', () => {
    document.documentElement.classList.remove('lightbox-open');
    img.removeAttribute('src');
  });
  box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
  // Anything outside the image (the dark backdrop or the empty stage around it) closes it
  box.addEventListener('click', e => {
    if (e.target === box || e.target.classList.contains('lightbox-stage')) box.close();
  });
  // Only offer actual size when the screen is shrinking the image
  const fits = () => img.naturalWidth <= img.clientWidth + 1;
  const mark = () => img.classList.toggle('fits', !box.classList.contains('is-actual') && fits());
  img.addEventListener('load', mark);
  window.addEventListener('resize', mark);
  img.addEventListener('click', () => {
    if (box.classList.contains('is-actual') || !fits()) box.classList.toggle('is-actual');
    mark();
  });

  triggers.forEach(t => t.addEventListener('click', () => open(t)));
})();
