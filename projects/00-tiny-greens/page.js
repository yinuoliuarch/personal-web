// the last section is short: at the end of the page it is the current one
(() => {
  const a = [...document.querySelectorAll('.index a')], dot = () => document.querySelector('.dot');
  addEventListener('scroll', () => requestAnimationFrame(() => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
    a.forEach((x, i) => x.classList.toggle('on', i === a.length - 1)); if (dot()) dot().style.translate = `0 ${a.at(-1).offsetTop}px`;
  }), { passive: true });
})();
// on a computer the tool starts by itself, once the picture has finished growing; on a phone it waits for a tap, so scrolling never gets caught in it
if (matchMedia('(min-width: 901px) and (hover: hover)').matches) addEventListener('load', async () => {
  await Promise.race([window.vt?.finished?.catch(() => {}), new Promise(r => setTimeout(r, 2000))]);
  const box = document.querySelector('.tool .stage'), f = document.createElement('iframe');
  f.style.cssText = 'opacity: 0; transition: opacity .4s'; f.addEventListener('load', () => setTimeout(() => { f.style.opacity = 1; box.classList.add('on'); setTimeout(() => box.classList.add('ready'), 450); }, 250));
  f.src = box.dataset.src; f.title = box.dataset.title; box.append(f); box.querySelector('.shield').remove();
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
