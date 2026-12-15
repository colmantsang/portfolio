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
