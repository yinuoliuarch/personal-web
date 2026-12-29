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

/* project page: the viewer — one image at a time inside the panel */
(function () {
  const viewer = document.querySelector('.viewer');
  if (!viewer) return;
  const figs = [...viewer.querySelectorAll('figure')];
  const count = document.querySelector('.panel-bar .count'), cap = document.querySelector('.panel-bar .cap-now');
  const pad = n => String(n).padStart(2, '0');
  let i = 0;
  function show(k) {
    i = (k + figs.length) % figs.length;
    figs.forEach((f, n) => f.classList.toggle('on', n === i));
    if (count) count.textContent = `${pad(i + 1)} / ${pad(figs.length)}`;
    if (cap) cap.textContent = figs[i].dataset.cap || '';
    [i + 1, i - 1].forEach(n => { const im = figs[(n + figs.length) % figs.length].querySelector('img'); if (im) im.loading = 'eager'; });
  }
  document.querySelectorAll('.prev').forEach(b => b.addEventListener('click', () => show(i - 1)));
  document.querySelectorAll('.next').forEach(b => b.addEventListener('click', () => show(i + 1)));
  document.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight') show(i + 1);
    if (ev.key === 'ArrowLeft') show(i - 1);
  });
  show(0);
})();

/* projects page: hovering a name shows its image */
(function () {
  const master = document.querySelector('.master');
  if (!master) return;
  const pics = [...master.querySelectorAll('img')];
  // nothing is shown until a name is pointed at; meanwhile the drifting words step aside
  const rest = () => { pics.forEach(im => im.classList.remove('on')); document.body.classList.remove('showing'); };
  document.querySelectorAll('.list a').forEach(a => {
    const show = () => { pics.forEach(im => im.classList.toggle('on', im.dataset.k === a.dataset.k)); document.body.classList.add('showing'); };
    a.addEventListener('mouseenter', () => show(true));
    a.addEventListener('focus', () => show(true));
    a.addEventListener('mouseleave', rest);
    a.addEventListener('blur', rest);
  });
})();

/* project page with a live web page: render it at its desktop width, scaled to fit the panel; Enlarge = full screen */
(function () {
  const f = document.querySelector('.panel iframe.win');
  if (!f) return;
  const box = f.parentElement, W = +f.dataset.w || 1440;
  function fit() {
    const full = document.fullscreenElement === box;
    const s = full ? 1 : box.clientWidth / W;
    f.style.width = (full ? box.clientWidth : W) + 'px';
    f.style.height = (box.clientHeight / s) + 'px';
    f.style.transform = full ? 'none' : `scale(${s})`;
  }
  fit();
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', fit);
  const btn = document.querySelector('.win-full');
  if (btn) btn.addEventListener('click', () => {
    if (box.requestFullscreen) box.requestFullscreen(); else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
  });
})();
