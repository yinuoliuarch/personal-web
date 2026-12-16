/* artboard: scale the fixed 1440 x 960 board to the window; extra room is ground colour.
   Below MIN the board stops shrinking and the window scrolls. Phones use the stacked layout (CSS). */
const BOARD = { w: 1440, h: 960, min: 0.8 };
const stacked = () => window.matchMedia('(max-width: 900px), (orientation: portrait) and (max-width: 1100px)').matches;
function fitBoard() {
  const root = document.documentElement;
  if (stacked()) { root.classList.remove('clamped'); root.style.removeProperty('--s'); return; }
  let s = Math.min(window.innerWidth / BOARD.w, window.innerHeight / BOARD.h);
  const clamped = s < BOARD.min;
  if (clamped) s = BOARD.min;
  root.style.setProperty('--s', s.toFixed(4));
  root.classList.toggle('clamped', clamped);
}
fitBoard();
window.addEventListener('resize', fitBoard);

/* project page: the caption of the image in the middle of the image column is shown on the left */
(function () {
  const stream = document.querySelector('.stream');
  if (!stream) return;
  const figs = [...stream.querySelectorAll('figure, .embed')];
  const capNow = document.querySelector('.cap-now');
  let last = null;
  function frame() {
    const box = stacked() ? { top: 0, bottom: window.innerHeight } : stream.getBoundingClientRect();
    const mid = (box.top + box.bottom) / 2;
    let best = null, bestD = Infinity;
    figs.forEach(f => {
      const r = f.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid);
      if (d < bestD) { bestD = d; best = f; }
    });
    if (capNow && best !== last) { last = best; capNow.textContent = best ? (best.dataset.cap || '') : ''; }
  }
  let ticking = false;
  const req = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); };
  stream.addEventListener('scroll', req, { passive: true });
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  // on screens, scrolling anywhere on the page moves the images
  document.addEventListener('wheel', ev => {
    if (stacked() || document.documentElement.classList.contains('clamped') || stream.contains(ev.target) || ev.target.closest('.desc')) return;
    stream.scrollTop += ev.deltaY; ev.preventDefault();
  }, { passive: false });
  document.addEventListener('keydown', ev => {
    if (stacked()) return;
    const step = { ArrowDown: 120, ArrowUp: -120, PageDown: 600, PageUp: -600, ' ': 600 }[ev.key];
    if (step) { stream.scrollBy({ top: step, behavior: 'smooth' }); ev.preventDefault(); }
  });
  frame();
})();

/* lightbox */
(function () {
  const lb = document.querySelector('.lightbox');
  if (!lb) return;
  const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('p');
  document.querySelectorAll('.stream img').forEach(img => {
    img.addEventListener('click', () => {
      lbImg.src = img.currentSrc || img.src;
      const fc = img.closest('figure');
      lbCap.textContent = fc ? (fc.dataset.cap || '') : img.alt;
      lb.hidden = false;
    });
  });
  lb.addEventListener('click', () => { lb.hidden = true; lbImg.src = ''; });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') lb.hidden = true; });
})();

/* live embed: load only when asked */
document.querySelectorAll('.embed').forEach(box => {
  box.querySelector('.shield').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = box.dataset.src; f.title = box.dataset.title;
    box.querySelector('.frame').appendChild(f);
    box.classList.add('live');
  });
});


/* projects page: hovering a name shows its image */
(function () {
  const master = document.querySelector('.master');
  if (!master) return;
  const pics = [...master.querySelectorAll('img')];
  document.querySelectorAll('.list a').forEach(a => {
    const show = on => pics.forEach(im => im.classList.toggle('on', on && im.dataset.k === a.dataset.k));
    // line the preview's centre up with the row, kept inside the board
    const place = () => {
      const stage = document.getElementById('stage');
      const z = stage.getBoundingClientRect().height / stage.offsetHeight || 1;
      const row = (a.getBoundingClientRect().top - stage.getBoundingClientRect().top) / z;
      const h = master.offsetHeight, rowH = a.offsetHeight;
      const top = Math.max(140, Math.min(stage.offsetHeight - 100 - h, row + rowH / 2 - h / 2));
      master.style.top = top + 'px';
    };
    a.addEventListener('mouseenter', () => { place(); show(true); });
    a.addEventListener('focus', () => { place(); show(true); });
    a.addEventListener('mouseleave', () => show(false));
    a.addEventListener('blur', () => show(false));
  });
})();
