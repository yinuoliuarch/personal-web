// the last section is short: at the end of the page it is the current one
(() => {
  const a = [...document.querySelectorAll('.index a')], dot = () => document.querySelector('.dot');
  addEventListener('scroll', () => requestAnimationFrame(() => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
    a.forEach((x, i) => x.classList.toggle('on', i === a.length - 1)); if (dot()) dot().style.translate = `0 ${a.at(-1).offsetTop}px`;
  }), { passive: true });
})();
// on a computer the tool is ready right away; on a phone it waits for a tap, so scrolling never gets caught in it
if (matchMedia('(min-width: 901px) and (hover: hover)').matches) addEventListener('load', () => {
  const box = document.querySelector('.tool .stage'), f = document.createElement('iframe');
  f.src = box.dataset.src; f.title = box.dataset.title; box.append(f); box.querySelector('.shield').remove(); box.classList.add('on');
});
