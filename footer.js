// The 3D room in the footer is an easter egg. It only loads when someone asks for it,
// so nobody pays for a WebGL scene they never touch.
(() => {
  const room = document.querySelector('.footer-room');
  if (!room) return;
  const button = room.querySelector('.footer-room-play');
  const scene = room.dataset.scene;

  // Warm up the connection the first time someone shows interest, so the scene starts faster.
  let warmed = false;
  const warm = () => {
    if (warmed) return;
    warmed = true;
    for (const href of ['https://my.spline.design', 'https://prod.spline.design']) {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = href;
      link.crossOrigin = '';
      document.head.appendChild(link);
    }
  };
  room.addEventListener('pointerenter', warm, { once: true });
  button.addEventListener('focus', warm, { once: true });

  button.addEventListener('click', () => {
    warm();
    room.classList.add('is-loading');
    button.textContent = 'Loading…';
    button.disabled = true;
    const frame = document.createElement('iframe');
    frame.src = scene;
    frame.title = 'My room in 3D. Drag to look around.';
    frame.setAttribute('frameborder', '0');
    frame.addEventListener('load', () => {
      room.classList.remove('is-loading');
      room.classList.add('is-live');
      button.remove();
    }, { once: true });
    room.appendChild(frame);
  });
})();
