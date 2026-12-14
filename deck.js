// Homepage project deck: "next project" slides the card behind up over the front one,
// which then drops out of the bottom of the stack to wait its turn again.
(() => {
  const deck = document.querySelector('.deck');
  if (!deck) return;

  const cards = [...deck.querySelectorAll('.card')];
  const infos = [...document.querySelectorAll('.deck-info .info')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const RISE = 600;
  const SLIDE = 'cubic-bezier(0.6, 0, 0.15, 1)';
  const SETTLE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const last = cards.length - 1;
  const at = pos => `translateY(${pos * 19}%)`;

  let front = 0;
  let running = [];

  const place = () => {
    cards.forEach((card, i) => {
      const pos = (i - front + cards.length) % cards.length;
      card.dataset.pos = pos;
      // Only the front card is a link you can tab to; the ones behind are just a preview
      card.tabIndex = pos ? -1 : 0;
      card.setAttribute('aria-hidden', String(pos !== 0));
    });
    infos.forEach((info, i) => info.classList.toggle('is-active', i === front));
  };

  const next = () => {
    // A quick second click settles the current move and starts the next one
    running.forEach(a => a.finish());

    const leaving = cards[front];
    front = (front + 1) % cards.length;
    place();
    if (reduced.matches) return;

    running = cards.map(card => {
      const pos = Number(card.dataset.pos);
      if (card === leaving) {
        // Stays put while it's being covered, then drops to the back of the deck
        return card.animate([
          { offset: 0, zIndex: 25, transform: at(0), easing: 'step-end' },
          { offset: 0.5, zIndex: 10, transform: at(0), easing: SETTLE },
          { offset: 1, zIndex: 10, transform: at(last) }
        ], { duration: RISE * 2 });
      }
      const move = [{ transform: at(pos + 1) }, { transform: at(pos) }];
      if (pos === 0) {
        // Starts as just the strip already showing below the front card, and slides up over it
        move[0].clipPath = 'inset(81% 0 0 0 round 16px)';
        move[1].clipPath = 'inset(0 0 0 0 round 16px)';
      }
      return card.animate(move, { duration: RISE, easing: SLIDE });
    });
  };

  deck.querySelector('.deck-next').addEventListener('click', next);

  // Tapping a card that's peeking out brings it forward instead of opening it
  cards.forEach(card => card.addEventListener('click', async e => {
    const steps = Number(card.dataset.pos);
    if (!steps) return;
    e.preventDefault();
    for (let i = 0; i < steps; i++) {
      next();
      if (i < steps - 1) await Promise.all(running.map(a => a.finished));
    }
  }));

  place();
})();
