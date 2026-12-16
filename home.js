/* Home background: things that drift and bounce off the edges of the screen.
   body[data-bg] picks the version:
     a  green dots, crosshairs and coordinates drifting
     b  one large green disc, bouncing like an old screensaver
     c  keyword chips that collide with each other and move away from the cursor */
(function () {
  const cv = document.getElementById('bg');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const mode = document.body.dataset.bg || 'a';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let GREEN = css('--b') || '#b8ff2e';
  const INK = '#111', MUTE = '#8a8a86', GROUND = '#fcfcfa';
  const MONO = '11px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1;
  const mouse = { x: -1e4, y: -1e4 };

  // on screens the canvas lives on the 1440 x 960 board; on phones it covers the window
  const onBoard = () => typeof stacked === 'function' ? !stacked() : false;
  const scale = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1;
  function size() {
    if (onBoard()) { W = 1440; H = 960; } else { W = window.innerWidth; H = window.innerHeight; }
    dpr = Math.min((window.devicePixelRatio || 1) * (onBoard() ? scale() : 1), 3);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);
  // pointer and obstacles in board coordinates
  function toBoard(x, y) {
    if (!onBoard()) return [x, y];
    const r = cv.getBoundingClientRect(), s = r.width / W;
    return [(x - r.left) / s, (y - r.top) / s];
  }
  window.addEventListener('pointermove', ev => { [mouse.x, mouse.y] = toBoard(ev.clientX, ev.clientY); });
  window.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });

  const rnd = (a, b) => a + Math.random() * (b - a);
  const dir = (speed) => { const t = rnd(0, Math.PI * 2); return [Math.cos(t) * speed, Math.sin(t) * speed]; };
  let items = [];

  if (mode === 'a') {
    const coords = ['40.8075 N', '73.9626 W', '116 St', 'z = 0.00', '1:100', 'x 412 y 88'];
    for (let i = 0; i < 7; i++) { const [vx, vy] = dir(rnd(.15, .35)); items.push({ k: 'dot', r: rnd(5, 14), x: rnd(0, W), y: rnd(0, H), vx, vy }); }
    for (let i = 0; i < 6; i++) { const [vx, vy] = dir(rnd(.1, .3)); items.push({ k: 'cross', r: 9, x: rnd(0, W), y: rnd(0, H), vx, vy }); }
    coords.forEach(t => { const [vx, vy] = dir(rnd(.1, .25)); items.push({ k: 'text', t, r: 30, x: rnd(0, W), y: rnd(0, H), vx, vy }); });
  } else if (mode === 'b') {
    const [vx, vy] = dir(1.1);
    items.push({ k: 'disc', r: Math.min(W, H) * .2, x: W * .7, y: H * .4, vx, vy });
  } else {
    let words = [];
    try { words = JSON.parse(cv.dataset.words || '[]'); } catch (e) {}
    ctx.font = MONO;
    words.forEach(t => {
      const w = ctx.measureText(t.toUpperCase()).width + 14;
      const [vx, vy] = dir(rnd(.3, .6));
      items.push({ k: 'chip', t: t.toUpperCase(), w, h: 19, r: w / 2, x: rnd(w, W - w), y: rnd(40, H - 40), vx, vy });
    });
  }

  /* the About and Contact text are obstacles: things bounce off them instead of covering the words
     and the English name (they may still drift across the big Chinese name) */
  let walls = [];
  function measureWalls() {
    walls = [...document.querySelectorAll('.home section, .home .name .en')].map(el => {
      const r = el.getBoundingClientRect();
      const [l, t] = toBoard(r.left, r.top), [rr, b] = toBoard(r.right, r.bottom);
      return { l: l - 10, r: rr + 10, t: t - 8, b: b + 8 };
    });
  }
  measureWalls();
  window.addEventListener('resize', measureWalls);

  function step() {
    items.forEach(o => {
      // move away from the cursor (version c only)
      if (mode === 'c') {
        const dx = o.x - mouse.x, dy = o.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140 && d > 0) { o.vx += dx / d * .25; o.vy += dy / d * .25; }
        const sp = Math.hypot(o.vx, o.vy), max = 2.2, min = .3;
        if (sp > max) { o.vx *= max / sp; o.vy *= max / sp; }
        if (sp < min && sp > 0) { o.vx *= 1.02; o.vy *= 1.02; }
      }
      o.x += o.vx; o.y += o.vy;
      const hw = o.w ? o.w / 2 : o.r, hh = o.h ? o.h / 2 : o.r;
      if (o.x < hw) { o.x = hw; o.vx = Math.abs(o.vx); }
      if (o.x > W - hw) { o.x = W - hw; o.vx = -Math.abs(o.vx); }
      if (o.y < hh) { o.y = hh; o.vy = Math.abs(o.vy); }
      if (o.y > H - hh) { o.y = H - hh; o.vy = -Math.abs(o.vy); }
    });
    items.forEach(o => {
      const hw = o.w ? o.w / 2 : o.r, hh = o.h ? o.h / 2 : o.r;
      walls.forEach(w => {
        const ox = Math.min(o.x + hw, w.r) - Math.max(o.x - hw, w.l);
        const oy = Math.min(o.y + hh, w.b) - Math.max(o.y - hh, w.t);
        if (ox > 0 && oy > 0) {
          if (ox < oy) { const s = o.x < (w.l + w.r) / 2 ? -1 : 1; o.x += s * ox; o.vx = s * Math.abs(o.vx); }
          else { const s = o.y < (w.t + w.b) / 2 ? -1 : 1; o.y += s * oy; o.vy = s * Math.abs(o.vy); }
        }
      });
    });
    if (mode === 'c') {  // chips bounce off each other (box overlap, swap velocities on the shorter axis)
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        const ox = (a.w + b.w) / 2 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
        if (ox > 0 && oy > 0) {
          if (ox < oy) { const s = Math.sign(a.x - b.x) || 1; a.x += s * ox / 2; b.x -= s * ox / 2; [a.vx, b.vx] = [b.vx, a.vx]; }
          else { const s = Math.sign(a.y - b.y) || 1; a.y += s * oy / 2; b.y -= s * oy / 2; [a.vy, b.vy] = [b.vy, a.vy]; }
        }
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    items.forEach(o => {
      if (o.k === 'dot') { ctx.fillStyle = css('--b'); ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); }
      if (o.k === 'cross') {
        ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath();
        ctx.moveTo(o.x - o.r, o.y); ctx.lineTo(o.x + o.r, o.y); ctx.moveTo(o.x, o.y - o.r); ctx.lineTo(o.x, o.y + o.r); ctx.stroke();
      }
      if (o.k === 'text') { ctx.font = MONO; ctx.fillStyle = MUTE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.t, o.x, o.y); }
      if (o.k === 'mark') { ctx.fillStyle = css('--a'); ctx.fillRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2); }
      if (o.k === 'disc') { ctx.fillStyle = css('--b'); ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); }
      if (o.k === 'chip') {
        const near = Math.hypot(o.x - mouse.x, o.y - mouse.y) < 160;
        ctx.fillStyle = near ? css('--b') : INK; ctx.fillRect(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h);
        ctx.font = MONO; ctx.fillStyle = near ? css('--b-on') : GROUND; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(o.t, o.x, o.y + 1);
      }
    });
  }

  function loop() { step(); draw(); requestAnimationFrame(loop); }
  if (still) draw(); else loop();
})();
