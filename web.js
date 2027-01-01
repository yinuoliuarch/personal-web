const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* phones: the prototypes are drawn at 402 x 874 and scaled to whatever width the phone has */
const fit = new ResizeObserver(es => es.forEach(e => { const f = e.target.querySelector('iframe'); if (f) f.style.transform = `scale(${e.contentRect.width / 402})`; }));
$$('.phone').forEach(p => fit.observe(p));

/* a prototype stays asleep until it is clicked, so scrolling past it never gets caught inside */
$$('.shield').forEach(b => b.addEventListener('click', () => {
  const box = b.parentElement;
  if (box.dataset.src && !box.querySelector('iframe')) {
    const f = document.createElement('iframe'); f.src = box.dataset.src; f.title = box.dataset.title; box.append(f);
  }
  box.classList.add('on'); cur && cur.classList.remove('show');
  box.querySelector('iframe')?.focus();
}));
const sleep = root => $$('.on > .shield', root).forEach(b => b.parentElement.classList.remove('on'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') sleep(document); });
const away = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) sleep(e.target); }), { threshold: .1 });
$$('.stage, .trio').forEach(s => away.observe(s));

/* label on the pointer */
let cur = null;
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); document.body.append(cur);
  let x = -99, y = -99;
  /* first screen of home: the pointer is a solid dot that works as a lens. The first layer turns what is under it
     to grey and flips it, the second adds blue, so paper shows blue and black letters show white. */
  const lens = document.querySelector('.home .hero') ? ['lens', 'lens tint'].map(c => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); document.body.append(d); return d; }) : [];
  const look = () => {
    const at = document.elementFromPoint(x, y), go = !!lens.length && scrollY < innerHeight * .4 && !!at?.closest('.hero, .bar'), t = go ? null : at?.closest('[data-cur]');
    document.documentElement.classList.toggle('aim', go);
    if (go) { const s = at.closest('canvas') ? 44 : at.closest('h1') ? 76 : at.closest('a, button') ? 52 : at.closest('p') ? 40 : 22; lens.forEach(l => l.style.setProperty('--d', s + 'px')); }
    if (t) cur.textContent = t.dataset.cur;
    cur.classList.toggle('show', !!t);
  };
  document.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; [cur, ...lens].forEach(l => { l.style.translate = `${x}px ${y}px`; }); look(); });
  addEventListener('scroll', look, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cur.classList.remove('show'); document.documentElement.classList.remove('aim'); });
}

/* a set of views of one interface: a click goes to the next */
$$('.views').forEach(v => {
  const f = $$('figure', v), name = v.querySelector('.now'), n = v.querySelector('.n'); let i = 0;
  if (!name) return f[0].classList.add('on');
  const show = k => { i = (k + f.length) % f.length; f.forEach((x, j) => x.classList.toggle('on', j === i)); name.textContent = f[i].dataset.cap; n.textContent = `${i + 1} / ${f.length}`; };
  v.querySelector('button.cover')?.addEventListener('click', () => show(i + 1));
  show(0);
});
/* silent loops play only while on screen */
$$('video[data-loop]').forEach(v => { if (calm && !v.loop) v.poster = v.dataset.still || v.poster; if (!calm) new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(), { threshold: .3 }).observe(v); });

/* ---------- home: switch the words at the top ---------- */
const data = document.getElementById('roles');
if (data) {
  const R = JSON.parse(data.textContent), keys = Object.keys(R), btn = document.querySelector('.role');
  let role;
  /* only one label is on the page at any time: the old one leaves letter by letter, then the new one comes in */
  const word = btn.querySelector('span'), art = document.querySelector('.art'), intro = document.querySelector('.intro:not(.ghost)'), arrow = btn.querySelector('svg');
  const small = keys.map(k => R[k].small).filter(Boolean);
  const letters = t => { const s = document.createDocumentFragment(); t.split(' ').forEach((w, i) => { if (i) s.append(' '); const b = document.createElement('i'); if (small.includes(w)) b.className = 'sm'; [...w].forEach(c => { const l = document.createElement('i'); l.textContent = c; b.append(l); }); s.append(b); }); return s; };
  const play = (t, frames, duration, easing) => { word.replaceChildren(letters(t)); const ls = $$('i i', word); return Promise.all(ls.map((l, i) => l.animate(frames, { duration, delay: 110 * i / ls.length, easing, fill: 'both' }).finished)); };
  let showing = '', turn = 0;
  const plain = () => word.replaceChildren(...showing.split(/( )/).map(w => { if (!small.includes(w)) return w; const s = document.createElement('small'); s.textContent = w; return s; }));
  const say = r => { const [w, to] = r.link || [], at = w ? r.intro.indexOf(w) : -1; if (at < 0) return void (intro.textContent = r.intro); const a = document.createElement('a'); a.href = to; a.textContent = w; intro.replaceChildren(r.intro.slice(0, at), a, r.intro.slice(at + w.length)); };
  const put = k => { showing = R[k].label; plain(); art.textContent = R[k].article; say(R[k]); };
  const set = async (k, move) => {
    const me = ++turn, next = R[keys[(keys.indexOf(k) + 1) % keys.length]]; role = k;
    btn.setAttribute('aria-label', `${R[k].label}. Switch to ${next.label}`);
    document.dispatchEvent(new CustomEvent('role', { detail: keys.indexOf(k) }));
    if (!move || calm) return put(k);
    try {
      intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      await play(showing, [{ translate: '0 0', opacity: 1 }, { translate: '0 -45%', opacity: 0 }], 150, 'ease-in');
      if (me !== turn) return;
      const x = arrow.getBoundingClientRect().left; put(k);
      arrow.animate([{ translate: `${x - arrow.getBoundingClientRect().left}px 0` }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
      intro.getAnimations().forEach(a => a.cancel()); intro.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
      await play(showing, [{ translate: '0 45%', opacity: 0 }, { translate: '0 0', opacity: 1 }], 260, 'cubic-bezier(.1,.6,.2,1)');
      if (me === turn) plain();
    } catch (e) { /* another click took over */ }
  };
  const asked = new URLSearchParams(location.search).get('as');
  set(R[asked] ? asked : keys[0]);
  btn.addEventListener('click', () => set(keys[(keys.indexOf(role) + 1) % keys.length], true));
}

/* ---------- home: one click of a mouse wheel is one page; trackpads and touch use the browser's own snapping ---------- */
const pages = $$('.home .hero, .home .slide, .home .end');
if (pages.length) {
  let last = 0, busy = 0;
  addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    const now = e.timeStamp, fresh = now - last > 150, notch = e.wheelDeltaY && e.wheelDeltaY % 120 === 0; last = now;
    if (now < busy) { if (notch) e.preventDefault(); return; }
    if (!fresh || !notch) return;
    const at = pages.reduce((a, x, i) => Math.abs(x.getBoundingClientRect().top) < Math.abs(pages[a].getBoundingClientRect().top) ? i : a, 0);
    const next = pages[at + Math.sign(e.deltaY)]; if (!next) return;
    e.preventDefault(); busy = now + 650; next.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' });
  }, { passive: false });
}

/* ---------- work opens up a little as it scrolls into view, once ---------- */
if (!calm && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.home .slide, .part figure, .part .trio, .row').forEach(x => { if (x.getBoundingClientRect().top > innerHeight * .9) { x.classList.add('wait'); seen.observe(x); } });
}

/* ---------- project page: the index follows the reading position ---------- */
const idx = $$('.index a');
if (idx.length) {
  const dot = document.createElement('i'); dot.className = 'dot'; idx[0].parentElement.append(dot);
  const parts = idx.map(a => document.getElementById(a.hash.slice(1)));
  const mark = () => { let k = 0; parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .4) k = i; }); idx.forEach((a, i) => a.classList.toggle('on', i === k)); dot.style.translate = `0 ${idx[k].offsetTop}px`; };
  addEventListener('scroll', mark, { passive: true }); mark();
  idx.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); parts[i].scrollIntoView({ behavior: calm ? 'instant' : 'smooth' }); }));
}
/* click a figure to see it at window size */
$$('.zoom').forEach(b => b.addEventListener('click', () => {
  const d = document.createElement('dialog'); d.className = 'enlarged'; d.append(b.querySelector('img').cloneNode());
  d.addEventListener('click', () => d.close()); d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal(); if (cur) cur.classList.remove('show');
}));

/* ---------- leave a note ---------- */
const jot = document.querySelector('.jot'), note = document.querySelector('.jotter');
if (jot && note) {
  const form = note.querySelector('form');
  jot.addEventListener('click', () => { note.showModal(); form.note.focus(); });
  note.addEventListener('click', e => { if (e.target === note) note.close(); });
  form.addEventListener('submit', e => {
    e.preventDefault(); const who = form.who.value.trim();
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(who ? `A note from ${who}` : 'A note from your website')}&body=${encodeURIComponent(form.note.value.trim())}`;
    note.close(); document.dispatchEvent(new Event('hop'));
  });
}
/* playground: the frog has four skins */
const skin = document.querySelector('.skin');
if (skin) { let k = 0; skin.addEventListener('click', () => document.dispatchEvent(new CustomEvent('role', { detail: k = (k + 1) % 4 }))); }

/* home: the way down */
const down = document.querySelector('.down');
if (down) down.addEventListener('click', e => { e.preventDefault(); document.querySelector(down.hash).scrollIntoView({ behavior: calm ? 'instant' : 'smooth' }); });
/* a click on the empty part of the first screen goes down too */
const hero = document.querySelector('.home .hero');
if (hero && down) hero.addEventListener('click', e => { if (matchMedia('(hover: hover)').matches && !e.target.closest('a, button, canvas') && !String(getSelection())) down.click(); });
