// Case study pages: the product tour tabs, and the draft bar that counts placeholders on localhost.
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
  if (!root.classList.contains('draft')) return;
  const left = document.querySelectorAll('.tbd, .ph').length;
  const bar = document.createElement('div');
  bar.className = 'draft-bar';
  bar.innerHTML = `<span>${left} placeholder${left === 1 ? '' : 's'} left</span><button type="button">View as published</button>`;
  bar.querySelector('button').addEventListener('click', e => {
    e.target.textContent = root.classList.toggle('draft') ? 'View as published' : 'Back to draft';
  });
  document.body.append(bar);
})();
