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
