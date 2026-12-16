// Event photo stacks: the arrows (or clicking a side photo) turn the fan one photo at a time.
(() => {
  document.querySelectorAll('.stack-stage').forEach(stage => {
    const photos = [...stage.querySelectorAll('.photo')];
    let center = photos.findIndex(p => p.dataset.pos === 'center');
    const n = photos.length;

    const place = () => {
      photos.forEach((photo, i) => {
        const offset = (i - center + n) % n;
        const pos = offset === 0 ? 'center' : offset === 1 ? 'right' : offset === n - 1 ? 'left' : 'back';
        photo.dataset.pos = pos;
        photo.setAttribute('aria-hidden', pos === 'center' ? 'false' : 'true');
      });
    };
    const turn = step => { center = (center + step + n) % n; place(); };

    stage.querySelector('.stack-btn--next').addEventListener('click', () => turn(1));
    stage.querySelector('.stack-btn--prev').addEventListener('click', () => turn(-1));
    photos.forEach(photo => photo.addEventListener('click', () => {
      if (photo.dataset.pos === 'right') turn(1);
      else if (photo.dataset.pos === 'left') turn(-1);
    }));
    place();
  });
})();

// Experience pills: keep the site preview clear of the nav bar and inside the window
(() => {
  const pills = [...document.querySelectorAll('.experience li')].filter(pill => pill.querySelector('.exp-site'));
  const place = pill => {
    const site = pill.querySelector('.exp-site');
    const r = pill.getBoundingClientRect(), half = site.offsetWidth / 2, mid = r.left + r.width / 2;
    const width = document.documentElement.clientWidth;
    site.classList.toggle('is-below', r.top - site.offsetHeight - 12 < 110);
    site.style.setProperty('--nudge', `${Math.max(16 - (mid - half), 0) + Math.min(width - 16 - (mid + half), 0)}px`);
  };
  pills.forEach(pill => pill.addEventListener('pointerenter', () => place(pill)));
  // Also whenever the pills move (window resized, fonts loaded): a hidden preview
  // past the window's edge would let the page scroll sideways
  const moved = new ResizeObserver(() => pills.forEach(place));
  [document.body, ...pills].forEach(el => moved.observe(el));
})();
