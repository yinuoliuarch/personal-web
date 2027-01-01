// the last section is short: at the end of the page it is the current one
(() => {
  const a = [...document.querySelectorAll('.index a')], dot = () => document.querySelector('.dot');
  addEventListener('scroll', () => requestAnimationFrame(() => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
    a.forEach((x, i) => x.classList.toggle('on', i === a.length - 1)); if (dot()) dot().style.translate = `0 ${a.at(-1).offsetTop}px`;
  }), { passive: true });
})();
