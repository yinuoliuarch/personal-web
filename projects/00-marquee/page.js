// any title, set by the same rules as in the prototype
(() => {
  const h = document.getElementById('ttl'), i = document.getElementById('nm'); if (!h) return;
  const draw = () => {
    const m = PosterLayout.domMeasure(), L = PosterLayout.layoutTitle(i.value.trim() || 'Your event', m); m.done(); if (!L) return;
    const c = L.size * .7, sm = t => { const s = document.createElement('span'); s.textContent = t; s.style.cssText = `font-size:${L.size / 2}px;line-height:${c / 2}px;font-stretch:100%`; return s; };
    h.replaceChildren(...L.lines.map(l => { const d = document.createElement('span'); d.className = 'ln2'; d.style.height = c + 'px'; if (l.before) d.append(sm(l.before)); const b = document.createElement('span'); b.textContent = l.text; b.style.cssText = `font-size:${L.size}px;line-height:${c}px;font-stretch:${l.stretch}%`; d.append(b); if (l.after) d.append(sm(l.after)); return d; }));
    const k = Math.min(1.35, h.parentElement.clientWidth / Math.max(362, h.scrollWidth)); h.style.transform = `scale(${k})`; h.parentElement.style.height = h.offsetHeight * k + 'px';
  };
  i.addEventListener('input', draw); addEventListener('resize', draw); document.fonts.load('750 60px Archivo').then(draw);
})();

// the last section is short: at the end of the page it is the current one
(() => {
  const a = [...document.querySelectorAll('.index a')], dot = () => document.querySelector('.dot');
  addEventListener('scroll', () => requestAnimationFrame(() => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
    a.forEach((x, i) => x.classList.toggle('on', i === a.length - 1)); if (dot()) dot().style.translate = `0 ${a.at(-1).offsetTop}px`;
  }), { passive: true });
})();

// the dates start in full ink and fade once they are on screen
(() => {
  const g = document.querySelector('.gone'); if (!g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  g.querySelectorAll('p').forEach((p, k) => p.querySelectorAll('span').forEach((s, i) => s.style.setProperty('--n', 7 - i + k * 3)));
  g.classList.add('whole'); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { g.classList.remove('whole'); o.disconnect(); } }, { threshold: .6 }).observe(g);
})();
