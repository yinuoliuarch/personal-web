// one stack at a time: its photo, its nine images and what happened
(() => {
  const s = document.querySelector('.stacks'), b = [...s.querySelectorAll('.pick button')], p = s.querySelectorAll('.pair'), n = s.querySelectorAll('.note span');
  b.forEach((x, i) => x.addEventListener('click', () => b.forEach((y, j) => { y.setAttribute('aria-pressed', i === j); p[j].hidden = n[j].hidden = i !== j; })));
})();
// the last section is short: at the end of the page it is the current one
(() => {
  const a = [...document.querySelectorAll('.index a')];
  addEventListener('scroll', () => requestAnimationFrame(() => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
    a.forEach((x, i) => x.classList.toggle('on', i === a.length - 1)); const d = document.querySelector('.dot'); if (d) d.style.translate = `0 ${a.at(-1).offsetTop}px`;
  }), { passive: true });
})();
