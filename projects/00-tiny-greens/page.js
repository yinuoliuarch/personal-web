// on a computer the tool is ready right away; on a phone it waits for a tap, so scrolling never gets caught in it
if (matchMedia('(min-width: 901px) and (hover: hover)').matches) addEventListener('load', () => {
  const box = document.querySelector('.tool .stage'), f = document.createElement('iframe');
  f.src = box.dataset.src; f.title = box.dataset.title; box.append(f); box.querySelector('.shield').remove(); box.classList.add('on');
});

// the matrix: the numbers of four real spots, worked out by the tool itself
(() => {
  const D = JSON.parse(document.getElementById('mxd').textContent), rows = [...document.querySelectorAll('.mx tbody tr')], btn = [...document.querySelectorAll('.mini button')];
  const why = { dark: 'Under a crown, April is the only month that still works, before the leaves are out.', part: 'Between two crowns, leafy greens, mint and raspberries fit. Tomatoes don’t.', six: 'This spot sees the sun from noon to early evening. Almost everything fits.', full: 'The open middle has the longest day, until September, when the sun gets low.' };
  const show = k => {
    const d = D[k]; btn.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); document.getElementById('mxs').textContent = why[k];
    rows.forEach((r, m) => {
      r.querySelectorAll('.h').forEach((c, h) => { c.style.setProperty('--o', d.hr[m][h]); c.title = Math.round(d.hr[m][h] * 100) + '% sun'; });
      r.querySelector('.t').textContent = d.mo[m].toFixed(1);
      r.querySelectorAll('.c').forEach((c, i) => { const f = d.fit[i][m]; c.className = c.className.replace(/ (on|no)\b/g, '') + (f ? f[1] ? ' on' : ' no' : ''); c.textContent = f ? f[0].toFixed(1) : ''; });
    });
  };
  btn.forEach(b => b.addEventListener('click', () => show(b.dataset.k))); show('six');
})();

// the sun moves along the sections as you read
(() => {
  const nav = document.querySelector('.sky'), a = [...nav.querySelectorAll('a')], sun = nav.querySelector('i'), S = a.map(x => document.getElementById(x.hash.slice(1))), intro = document.getElementById('story');
  let q = 0;
  const at = () => {
    q = 0; nav.classList.toggle('up', intro.getBoundingClientRect().top < innerHeight * .5);
    const line = innerHeight * .4, t = S.map(s => s.getBoundingClientRect().top), end = S.at(-1).getBoundingClientRect().bottom; let k = 0; t.forEach((y, i) => { if (y < line) k = i; });
    if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) k = a.length - 1;
    const w = a[0].offsetWidth, p = Math.min(1, Math.max(0, (line - t[k]) / ((t[k + 1] ?? end) - t[k])));
    sun.style.setProperty('--x', a[0].offsetLeft + w * (k + p) + 'px'); a.forEach((x, i) => x.classList.toggle('on', i === k));
  };
  addEventListener('scroll', () => { q ||= requestAnimationFrame(at); }, { passive: true }); addEventListener('resize', at); at();
})();
