{
const $ = (i) => document.getElementById(i), esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const { clock, layoutTitle, domMeasure } = PosterLayout;
const I = {
  pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.300"/>', plus: '<path d="M12 5v14M5 12h14"/>', map: '<path d="M4 6l5.500-2 5 2L20 4v14l-5.500 2-5-2L4 20zM9.500 4v14M14.500 6v14"/>', list: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>',
  mark: '<path class="gl" d="M5.500 21.200V9.500a6.500 6.500 0 0 1 13 0v11.700L12 16.900z"/><path class="fi" d="M12 16.500v-3.200M12 13.300c-2.600-.4-3.500-3.900-1.700-4.300 1.500-.3 1.700 2.600 1.700 4.300 0-1.700.2-4.600 1.700-4.300 1.800.4.900 3.900-1.700 4.300z"/>',
  back: '<path d="M14.500 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', share: '<path d="M12 15V4M8 7.500L12 3.500l4 4M6 11v9h12v-9"/>', time: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.300l3.300 2"/>', price: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/>', note: '<path d="M5 6h14M5 11h14M5 16h8"/>', go: '<path d="M20 4L4 10.800l7 2.200 2.200 7z"/>', compass: '<circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>', cam: '<path d="M3.500 7.500h4L9 5h6l1.500 2.500h4v12h-17z"/><circle cx="12" cy="13" r="3.500"/>' };
Object.assign(I, { here: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.200"/><path d="M12 2.500V6M12 18v3.500M2.500 12H6M18 12h3.500"/>', });
const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const endOf = (x) => (x.h === null || !x.e.l ? null : x.h + x.e.l);

// ---- state. Time is set by hand so every step can be shown.
const MOMENTS = [
  { d: 24, h: 13.33, b: '1:20 pm, Saturday', s: 'Looking for something this afternoon' },
  { d: 24, h: 17.83, b: '5:50 pm, Saturday', s: 'Deciding on tonight' },
  { d: 24, h: 20.1, b: '8:06 pm, Saturday', s: 'The reminder: time to leave', lock: 1 },
  { d: 24, h: 23.67, b: '11:40 pm, Saturday', s: 'Nothing left tonight' },
  { d: 25, h: 10, b: '10 am, Sunday', s: 'The day after: did you make it?', saved: 1 }];
const STARTS = [['2nd Ave & E 12th St', [1, 12]], ['1 Av station', [2, 14]], ['Tompkins Square Park', [3.5, 8.5]], ['2 Av station', [1, 0.6]]];
const FRESH = () => ({ m: 0, tab: 'discover', kind: 'All', types: false, map: false, from: 0, saved: ['93|24|20.5', '4|25|9'], ans: {}, mine: [], sel: null });
let S = FRESH();
const Q = new URLSearchParams(location.hash.slice(1)), EMBED = Q.has('m'); if (EMBED) document.documentElement.classList.add('embed');
const KEY = 'marquee-prototype-2', keep = () => { if (EMBED) return; try { localStorage.setItem(KEY, JSON.stringify({ saved: S.saved, ans: S.ans, mine: S.mine.map((e) => ({ ...e })), from: S.from })); } catch (e) {} };
const doc = EVENTS.find((e) => e.t.startsWith('La Plaza Cultural history')), mkt = EVENTS.find((e) => e.t.startsWith('Tompkins Square Greenmarket'));
const SEED = [doc.i + '|24|20.5', mkt.i + '|25|9'];
S.saved = [...SEED];
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && !EMBED) S = { ...S, ...o }; } catch (e) {}

const now = () => MOMENTS[S.m], from = () => STARTS[S.from], all = () => [...EVENTS, ...S.mine];
const W3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], wd = (d) => W3[new Date(2026, 9, d).getDay()];
const dayName = (d) => (d === now().d ? 'Today' : d === now().d + 1 ? 'Tomorrow' : `${wd(d)}, Oct ${d}`);
// about 2.7 minutes an avenue and 1.2 a street, along the grid
const walk = (e) => (e.c ? Math.max(1, Math.round(Math.abs(e.c[0] - from()[1][0]) * 2.7 + Math.abs(e.c[1] - from()[1][1]) * 1.2)) : null);
const show = (e, [d, h]) => ({ e, d, h, k: e.i + '|' + d + '|' + h, w: walk(e) });
const byKey = (k) => { const [i, d, h] = k.split('|'), e = all().find((x) => String(x.i) === i); return e && show(e, [+d, h === 'null' ? null : +h]); };
const fits = (e, k = S.kind) => k === 'All' || e.k === k;
const shows = (d, k) => all().filter((e) => fits(e, k)).flatMap((e) => e.s.filter((s) => s[0] === d).map((s) => show(e, s))).sort((a, b) => (a.h ?? 99) - (b.h ?? 99) || (a.w ?? 99) - (b.w ?? 99));
// Walk-in means now, so there is no day to pick: time is the order of the list, from now to the seventh day. An event is listed once, at its next showing.
const LAST = () => Math.min(31, now().d + 6), OPEN = ['now', 'soon', 'ok', 'later'];
function ahead(k) { const seen = new Set(), L = []; for (let d = now().d; d <= LAST(); d++) for (const x of shows(d, k)) { const s = state(x); if (s.s === 'over' || seen.has(x.e.i)) continue; if (!['late', 'on'].includes(s.s)) seen.add(x.e.i); L.push({ x, s: s.s }); } return L; }
const isSaved = (x) => S.saved.includes(x.k);
const mins = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`);
const time = (x) => (x.h === null ? 'Time not listed' : clock(x.h));
// the one question the app answers: can I still make it, and when do I have to leave?
function state(x) {
  const n = now(), left = Math.round(((x.d - n.d) * 24 + (x.h ?? 0) - n.h) * 60), out = left - (x.w ?? 0);
  if (x.h === null) return { s: x.d < n.d ? 'over' : 'none', t: 'Time not listed' };
  const end = endOf(x), over = end ? (x.d - n.d) * 24 + end <= n.h : left < -120;
  if (over) return { s: 'over', t: 'Over' };
  if (left <= 0 && end) return { s: 'now', c: 'go', t: `On until ${clock(end)}`, left };
  if (left <= 0) return { s: 'on', t: left > -1 ? 'Starting now' : `Started ${mins(-left)} ago`, left };
  if (x.d !== n.d) return { s: 'later', t: x.w ? `${x.w} min walk` : 'Address not listed', left };
  if (x.w === null) return { s: 'later', t: 'Address not listed', left };
  if (out <= 0) return { s: 'late', c: 'nw', t: out ? `Leave now, ${mins(-out)} late` : 'Leave now', left, out };
  if (out <= 10) return { s: 'soon', c: 'nw', t: `Leave in ${out} min`, left, out };
  return { s: 'ok', c: 'go', t: `Leave by ${clock(Math.floor((x.h - x.w / 60) * 60 + 1e-6) / 60)}`, left, out };
}
// blocks and parks are shapes, so the map stays sharp at every size
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="streets"><path d="${STREETS.b}" style="fill:var(--blk)"/><path d="${STREETS.p}" style="fill:var(--prk)"/></g></defs></svg>`);
const PHOTOS = {}; try { Object.assign(PHOTOS, JSON.parse(localStorage.getItem('marquee-prototype-photos') || '{}')); } catch (e) {}
// The event's own picture. p: a photo fills the space. f: a flyer is shown whole on a blurred copy of itself. l: a bar's sign on black.
// No picture, or it does not load: the street map around the place.
function art(e, big) {
  const mine = PHOTOS[e.i], url_ = mine?.src || window.IMG?.[e.h] || e.h, m = mine ? 'p' : e.m || 'p', im = (k) => `<img class="${k}" src="${esc(url_)}" alt="" referrerpolicy="no-referrer" draggable="false">`, [x, y] = e.c ? pt(e.c) : [1200, 900], z = big ? 300 : 210;
  return `<span class="art k-${m}${url_ ? '' : ' no'}${big ? ' lg' : ''}" style="--f:${mine ? '50% 60%' : e.f || '50% 40%'}">${e.c ? `<svg viewBox="${x - z} ${y - z} ${z * 2} ${z * 2}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#streets"/><circle cx="${x}" cy="${y}" r="${z * (big ? 0.045 : 0.09)}" style="fill:var(--ink)"/></svg>` : ''}${url_ ? (big && m !== 'l' ? im('bk') : '') + im('im') : ''}</span>`;
}
let blocked = 0; document.addEventListener('error', (ev) => { const a = ev.target.closest?.('.art'); if (a) { a.classList.add('no'); if (!blocked++ && $('blk')) $('blk').hidden = false; } }, true);
const ink = (e) => PHOTOS[e.i]?.ink || e.ink || '#efe8da', pic = (e) => `<span class="pic">${art(e)}</span>`;
const SX = `<button class="shx" data-sheetx aria-label="Close">${ico('x')}</button>`;
const save = (x) => `<button class="sv" data-save="${x.k}" aria-pressed="${isSaved(x)}" aria-label="Save ${esc(x.e.t)}">${ico('mark')}</button>`;
const at = (x) => (x.w ? `${x.w} min walk, ` : '') + esc(x.e.p);

// day: say the day on the row, where no heading above says it
function row(x, day) {
  // one time per row: today, when to leave; later, when it starts
  const s = state(x), n = now(), on = day === true && x.d > n.d ? (x.d === n.d + 1 ? 'Tomorrow' : wd(x.d)) : '';
  const t = x.h === null ? (x.d > n.d ? `${on ? on + ', time' : 'Time'} not listed` : s.t) : s.s === 'later' ? `${on ? on + ' ' : ''}${clock(x.h)}` : `<span class="${s.c || ''}">${s.t}</span>`;
  return `<article class="row${['on', 'over'].includes(s.s) ? ' off' : ''}">${pic(x.e)}<div><b>${esc(x.e.t)}</b><p class="t">${t}</p><p>${esc(x.e.p)}</p>${x.e.mine ? '<p>Added by you, not confirmed</p>' : ''}</div><button class="open" data-open="${x.k}" aria-label="${esc(x.e.t)}, ${time(x)}${x.w ? `, ${x.w} min walk` : ''}"></button>${save(x)}</article>`;
}
// The first thing in Discover is a real poster, set like the ones in Saved. It leaves room for the first event below it.
function first(x) {
  const s = state(x), n = now(), W = $('ph').clientWidth, k = W / 402, g = 72 + setTitle(x.e.t).height, H = Math.round(Math.max(g + 218, Math.min(560, $('ph').clientHeight / k - 340)));
  const why = x.d === n.d ? (s.s === 'now' ? 'On now' : 'The next one you can make') : `Nothing left today. ${x.d === n.d + 1 ? 'First up tomorrow' : 'Next, ' + LONG[new Date(2026, 9, x.d).getDay()]}`;
  return `<article class="first">${scaled(poster(x.e, why, clock(x.h), H, isSaved(x)), H, W)}<button class="open" data-open="${x.k}" aria-label="${esc(x.e.t)}"></button><div class="ft"><p><b class="${s.c || ''}">${s.s === 'later' ? (x.w ? `${x.w} min walk` : 'Address not listed') : s.t}</b>${s.s !== 'later' && x.w ? `${x.w} min walk, ` : ''}${esc(x.e.p)}</p>${save(x)}</div></article>`;
}
const LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const group = (t, L, sub = '', day) => (L.length ? `<section class="lay"><h2 class="gh">${t}</h2>${sub ? `<p class="gs">${sub}</p>` : ''}${L.map((x) => row(x, day)).join('')}</section>` : '');

// what you will do there, not where it is
const KINDS = ['All', 'Music', 'Film', 'Stage', 'Community', 'Games'];
let opened = 0;
function top_() {
  return `<div class="top"><div class="bar"><button class="loc" data-sheet="from" aria-label="Starting from ${esc(from()[0])}. Change">${ico('pin')}<span>${esc(from()[0])}</span></button><button class="kd" data-types aria-expanded="${S.types}">${S.kind === 'All' ? 'All types' : S.kind}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.500l6 6 6-6"/></svg></button><button class="add" data-map="${S.map ? 0 : 1}" aria-label="${S.map ? 'Show the list' : 'Show the map'}">${ico(S.map ? 'list' : 'map')}</button><button class="add" data-add="start" aria-label="Add a poster">${ico('plus')}</button></div></div>${S.types ? types() : ''}`;
}
// opens in place under the bar and scrolls away with the list
const types = () => `<div class="ty${opened ? ' in' : ''}"><div class="kr" role="group" aria-label="Type of event">${KINDS.map((k) => `<button data-kind="${k}" aria-pressed="${k === S.kind}"${k === 'All' || k === S.kind || ahead(k).length ? '' : ' disabled'}>${k}</button>`).join('')}</div></div>`;
function list() {
  const n = now(), L = ahead(), today = L.filter((y) => y.x.d === n.d), of = (...a) => today.filter((y) => a.includes(y.s)).map((y) => y.x), sub = 'Check with the host before you go.';
  if (!L.length) return nothing();
  const top = of('soon', 'ok')[0] || of('now')[0] || L.find((y) => y.s === 'later')?.x, rest = (A) => A.filter((x) => x !== top), day = (f) => rest(L.filter((y) => f(y.x.d)).map((y) => y.x));
  return `${top ? first(top) : ''}${group('On now', rest(of('now')))}${group('Later today', rest(of('soon', 'ok', 'later')))}${group('You would be late', of('late'))}${group('Already started', of('on'), 'End time not listed.')}${group('Today, time not listed', top && top.d > n.d ? [] : of('none'), sub)}${group('Tomorrow', day((d) => d === n.d + 1))}${group('Coming up', day((d) => d > n.d + 1), '', true)}`;
}
function nothing() {
  return `<div class="empty"><h2 class="big">Nothing listed${S.kind === 'All' ? '' : ` in ${S.kind}`} this week</h2><button class="btn" data-kind="All">Show all types</button></div>`;
}

// ---- map. The street picture and the avenue/street coordinates come from the first prototype.
const AX = [200, 565, 938, 1288, 1652, 2020], SY = [1958, 1863, 1722, 1592, 1467, 1338, 1208, 1080, 958, 833, 710, 583, 447, 317, 163];
const pt = ([a, b]) => { const i = Math.max(0, Math.min(4, Math.floor(a))), x = AX[i] + (AX[i + 1] - AX[i]) * (a - i), j = Math.max(0, Math.min(13, Math.floor(b))), y = SY[j] + (SY[j + 1] - SY[j]) * (b - j); return [Math.round(x - (14 - b) * 2.2 + (a < 0.5 ? Math.max(0, 5 - b) * 14 : 0)), Math.round(y + (a - 2) * 14)]; };
// along your street, then up or down the avenue you reach first, then in
const legs = (p, q) => { const a = q[0] > p[0] ? Math.floor(q[0]) : Math.ceil(q[0]), s = Math.round(p[1]); return [p, [p[0], s], [a, s], [a, q[1]], q].map(pt); };
const AVE = ['3rd Ave', '2nd Ave', '1st Ave', 'Ave A', 'Ave B', 'Ave C'];
let V = null;
function mapView() {
  return `<div id="map" aria-label="Map of events">${''}<svg aria-hidden="true"></svg><div id="pins"></div></div>${top_()}<div class="zm"><button data-here aria-label="Back to where you are">${ico('here')}</button><button class="zz" data-zoom="0.78" aria-label="Zoom in">${ico('plus')}</button><button class="zz" data-zoom="1.28" aria-label="Zoom out"><svg class="i" viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button></div><div class="shade"></div><div class="car x" id="car"></div><p class="osm">© OpenStreetMap contributors</p>`;
}
// what you can still make today; when today is done, the next day that has something. Your own additions always show.
const mapList = () => { const L = ahead().filter((y) => y.x.e.c), can = L.filter((y) => OPEN.includes(y.s)), d = can[0]?.x.d; return L.filter((y) => y.x.e.mine || (y.x.d === d && OPEN.includes(y.s))).map((y) => y.x); };
// how far you get on foot along the grid: a square standing on its corner
const ring = (m) => { const [a, b] = from()[1], A = m / 2.7, B = m / 1.2; return [[a, b + B], [a + A, b], [a, b - B], [a - A, b]].map(pt); };
function drawMap() {
  const M = $('map'), W = M.clientWidth, H = M.clientHeight, top = [...M.parentElement.querySelectorAll('.top,.ty')].reduce((a, e) => a + e.offsetHeight, 0) + 18, low = 170;
  const at = new Map(); for (const x of mapList()) { const k = x.e.c.join(); (at.get(k) || at.set(k, []).get(k)).push(x); }
  const most = Math.min(2960 / (H - 42 - top), 2800 / W); // never past the edge of the map
  if (!V) { const Q = [from()[1], ...[...at.values()].map((L) => L[0].e.c)].map(pt), xs = Q.map((q) => q[0]), ys = Q.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.max((x1 - x0) / (W - 136), (y1 - y0) / (H - top - low - 100), 2.2), z = Math.min(s, most); V = { s: z, x: (x0 + x1) / 2 + (z < s ? 2 : 16) * z, y: (y0 + y1) / 2 - (top - low) / 2 * z }; } // start with you and everything you can reach in view
  V.s = Math.max(1.1, Math.min(most, V.s));
  const w = W * V.s; V.x = Math.max(-380 + w / 2, Math.min(2420 - w / 2, V.x)); V.y = Math.max(-430 + (H / 2 - top + 18) * V.s, Math.min(2530 - (H / 2 - 60) * V.s, V.y));
  const X = (x) => (x - V.x) / V.s + W / 2, Y = (y) => (y - V.y) / V.s + H / 2, XY = ([x, y]) => [X(x), Y(y)], P = (c) => XY(pt(c)), dd = (L) => 'M' + L.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L');
  const pins = [...at.values()].map((L) => { const [x, y] = P(L[0].e.c); return { L, x, y, ox: x, oy: y, sel: L.some((q) => q.k === S.sel) }; }), me = P(from()[1]);
  for (let n = 0; n < 40; n++) for (const a of pins) { for (const b of pins) if (a !== b) { const big = a.sel || b.sel, dx = b.x - a.x || 0.1, dy = b.y - a.y || 0.1, ox = (big ? 62 : 52) - Math.abs(dx), oy = (big ? 74 : 36) - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy) { a.x -= ox / 4 * Math.sign(dx); b.x += ox / 4 * Math.sign(dx); } else { a.y -= oy / 4 * Math.sign(dy); b.y += oy / 4 * Math.sign(dy); } } }
    const dx = a.x - me[0] || 0.1, dy = a.y - me[1] || 0.1, ox = 40 - Math.abs(dx), oy = 46 - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy) a.x += ox / 2 * Math.sign(dx); else a.y += oy / 2 * Math.sign(dy); } }
  const sel = pins.find((p) => p.sel), rs = [10].map((m) => { const L = ring(m).map(XY), t = [0.42, 0.55, 0.3, 0.68, 0.18, 0.8].map((f) => [L[2][0] + (L[1][0] - L[2][0]) * f, L[2][1] + (L[1][1] - L[2][1]) * f + 4]).find(([x, y]) => x > 60 && x < W - 60 && y > top + 20 && y < H - low && !pins.some((p) => Math.abs(p.x - x) < 52 && y > p.y - 38 && y < p.y + 58)); return `<path d="${dd(L)}Z" class="rg"/>${t ? `<text x="${t[0]}" y="${t[1]}" text-anchor="middle" class="rt">${m} min walk</text>` : ''}`; }).join('');
  M.querySelector('svg').innerHTML = `<use href="#streets" transform="translate(${W / 2 - V.x / V.s} ${H / 2 - V.y / V.s}) scale(${1 / V.s})"/>${rs}` + (sel ? `<path d="${dd(legs(from()[1], sel.L[0].e.c).map(XY))}" class="rw"/>` : '') + pins.map((p) => (Math.hypot(p.x - p.ox, p.y - p.oy) > 12 ? `<path d="M${p.ox} ${p.oy}L${p.x} ${p.y}" class="ld"/><circle cx="${p.ox}" cy="${p.oy}" r="3" style="fill:var(--ink)"/>` : '')).join('') + AVE.map((n, i) => i % 2 ? `<text x="${P([i, 13])[0]}" y="${top}" text-anchor="middle">${n}</text>` : '').join('') + [14, 10, 6, 2].map((b) => { const y = P([0, b])[1] + 4; return y < top + 14 || y > H - low || pins.some((p) => p.x < 66 && y > p.y - 34 && y < p.y + 48) || (me[0] < 62 && Math.abs(me[1] + 4 - y) < 20) ? '' : `<text x="8" y="${y}">E ${b}${b === 2 ? 'nd' : 'th'}</text>`; }).join('');
  $('pins').innerHTML = `<i class="me" style="left:${me[0]}px;top:${me[1]}px"></i>` + pins.map((p) => { const q = p.sel ? p.L.find((z) => z.k === S.sel) : p.L[0], s = state(q), n = p.L.length; return `<button class="pin${p.sel ? ' on' : ''}${n > 1 ? ' many' : ''}${p.L.some(isSaved) ? ' lit' : ''}" data-pin="${q.k}" aria-pressed="${p.sel}" aria-label="${esc(q.e.p)}, ${n > 1 ? n + ' events' : esc(q.e.t) + ', ' + time(q)}" style="left:${p.x}px;top:${p.y}px">${p.sel ? pic(q.e) : '<i class="dot"></i>'}<small class="${s.c === 'nw' ? 'nw' : ''}">${n > 1 && !p.sel ? n + ' events' : s.s === 'now' ? 'On now' : q.h === null ? 'Time not listed' : clock(q.h)}</small></button>`; }).join('');
}
function drawCar(scroll) {
  const L = mapList(); $('car').innerHTML = L.map((x) => row(x, true)).join('') || '<article class="row"><b>Nothing to show on the map</b></article>';
  if (!L.some((x) => x.k === S.sel)) S.sel = (L.find((x) => ['now', 'soon', 'ok', 'later'].includes(state(x).s)) || L[0])?.k ?? null;
  if (scroll !== false) toCard(false);
}
const toCard = (smooth) => { const i = mapList().findIndex((x) => x.k === S.sel); if (i >= 0) { quiet = Date.now() + 700; $('car').scrollTo({ left: i * 350, behavior: smooth ? 'smooth' : 'instant' }); } };
let quiet = 0;
function wireMap() {
  drawCar(); drawMap();
  const M = $('map'), C = $('car'), P = new Map(); let gap = 0, far_ = 0;
  M.onpointerdown = (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); far_ = 0; gap = 0; };
  M.onpointermove = (e) => { const o = P.get(e.pointerId); if (!o) return; const k = $('ph').getBoundingClientRect().width / $('ph').offsetWidth;
    if (P.size === 2) { P.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...P.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) V.s *= gap / g; gap = g; drawMap(); return; }
    const dx = (e.clientX - o[0]) / k, dy = (e.clientY - o[1]) / k; far_ += Math.abs(dx) + Math.abs(dy); if (far_ < 6) return; if (!M.hasPointerCapture(e.pointerId)) M.setPointerCapture(e.pointerId); V.x -= dx * V.s; V.y -= dy * V.s; P.set(e.pointerId, [e.clientX, e.clientY]); drawMap(); };
  M.onpointerup = M.onpointercancel = M.onpointerleave = (e) => P.delete(e.pointerId);
  M.onwheel = (e) => { e.preventDefault(); V.s *= e.deltaY > 0 ? 1.08 : 0.93; drawMap(); };
  C.onscroll = () => { if (Date.now() < quiet) return; const L = mapList(), x = L[Math.min(L.length - 1, Math.round(C.scrollLeft / 350))]; if (x && x.k !== S.sel) { S.sel = x.k; drawMap(); } };
}
// the walk, drawn small on the event page
function mini(x) {
  const A = from()[1], L = legs(A, x.e.c), xs = L.map((p) => p[0]), ys = L.map((p) => p[1]), W = 362, tall = Math.max(...ys) - Math.min(...ys), s = Math.max(2.2, (Math.max(...xs) - Math.min(...xs)) / (W - 130), Math.min(7.2, tall / 106)), H = Math.round(Math.max(210, tall / s + 104)), cx = Math.max(-380 + W / 2 * s, Math.min(2420 - W / 2 * s, (Math.max(...xs) + Math.min(...xs)) / 2)), cy = Math.max(-430 + H / 2 * s, Math.min(2530 - H / 2 * s, (Math.max(...ys) + Math.min(...ys)) / 2));
  const q = ([a, b]) => [((a - cx) / s + W / 2).toFixed(1), ((b - cy) / s + H / 2).toFixed(1)], a = q(L[0]), b = q(L.at(-1)), up = +b[1] < +a[1];
  return `<div class="mm" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the walk"><use href="#streets" transform="translate(${W / 2 - cx / s} ${H / 2 - cy / s}) scale(${1 / s})"/><path d="M${L.map((p) => q(p).join(' ')).join('L')}" fill="none" style="stroke:var(--ink)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="7" fill="#7fb2ff" stroke="#fff" stroke-width="2.500"/><circle cx="${b[0]}" cy="${b[1]}" r="9" style="fill:var(--ink)"/><text x="${Math.max(24, Math.min(W - 24, a[0]))}" y="${+a[1] + (up ? 25 : -15)}" text-anchor="middle">You</text><text x="${Math.max(80, Math.min(W - 80, b[0]))}" y="${+b[1] + (up ? -16 : 27)}" text-anchor="middle">${esc(x.e.p.length > 24 ? x.e.p.slice(0, 23) + '…' : x.e.p)}</text></svg></div>`;
}

// ---- the poster: every title set by the same rules
const memo = {};
// Every line has the same height and runs from edge to edge: the letters get narrower or wider to fill it. The best break keeps them closest to their normal width.
const W_ = 362, TALL = 62, LO = 64, HI = 122, CAP = 0.7, GAP = 9, SMALL_ = /^(A|AN|AND|AT|BY|DE|FOR|FROM|IN|OF|ON|OR|THE|TO|WITH|&)$/;
function stack(t) {
  const m = domMeasure(), w = t.toUpperCase().replace(/[“”"]/g, '').trim().split(/\s+/), N = PosterLayout.NAMES.filter((n) => w.join(' ').includes(n)); let best = null;
  const set = (text) => { const at = (s) => m(text, TALL, s); if (at(LO) >= W_) return { text, size: TALL * W_ / at(LO), wide: LO }; if (at(HI) <= W_) return { text, size: Math.min(80, TALL * W_ / at(HI)), wide: HI }; let lo = LO, hi = HI; for (let i = 0; i < 12; i++) { const k = (lo + hi) / 2; if (at(k) > W_) hi = k; else lo = k; } return { text, size: TALL, wide: lo }; };
  for (let c = 0; c < 1 << Math.min(w.length - 1, 9); c++) {
    const L = [[w[0]]]; w.slice(1).forEach((q, i) => (c >> i & 1 ? L.push([q]) : L.at(-1).push(q))); if (L.length > 4) continue;
    const lines = L.map((l) => set(l.join(' '))), n = lines.length, H = lines.reduce((s, l) => s + l.size * CAP, 0) + GAP * (n - 1), S = lines.map((l) => l.size);
    const cost = lines.reduce((s, l) => s + Math.abs(Math.log(l.wide / 95)), 0) / n + 2 * Math.log(Math.max(...S) / Math.min(...S)) + 2 * Math.log(TALL / Math.min(TALL, ...S)) + Math.max(0, H - 165) / 40 + [0.5, 0.15, 0, 0.15][n - 1] + 0.6 * N.filter((k) => !lines.some((l) => l.text.includes(k))).length + 0.8 * L.filter((l) => l.every((q) => SMALL_.test(q))).length;
    if (!best || cost < best.cost) best = { cost, height: H, lines };
  }
  m.done(); return best;
}
const setTitle = (t) => (memo[t] ||= stack(t || ' '));
function poster(e, when, starts, H, lit) {
  const L = setTitle(e.t), g = Math.round(104 + L.height);
  return `<div class="po${lit ? ' lit' : ''}" style="height:${H}px;--g:${g}px;--pi:${ink(e)}">${art(e, 1)}<div class="sh" style="background:linear-gradient(180deg,rgb(var(--k)/.92) 0,rgb(var(--k)/.88) ${g - 8}px,rgb(var(--k)/.6) calc(${g + 14}px + var(--hz)),rgb(var(--k)/0) calc(${g + 40}px + var(--hz)*2.8))"></div><div class="bd"><div class="wn"><span>${when}</span></div><h1 class="big" aria-label="${esc(e.t)}">${L.lines.map((l) => `<span class="ln" aria-hidden="true" style="height:${l.size * CAP}px"><span style="font-size:${l.size}px;font-stretch:${l.wide}%;line-height:${l.size * CAP}px">${esc(l.text)}</span></span>`).join('')}</h1><p class="st big">${starts ? `Starts ${starts}.` : 'Time not listed.'}</p><p class="pl" style="line-height:22px">${esc(e.p)}</p></div></div>`;
}
const whenOf = (x) => { const o = dayName(x.d); return o.includes('Oct') ? o : `${o}, Oct ${x.d}`; };
const scaled = (html, H, w) => `<div class="crop" style="width:${w}px;height:${H * w / 402}px"><div style="transform:scale(${w / 402});transform-origin:0 0;width:402px">${html}</div></div>`;
const url = (e) => `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${encodeURIComponent((e.a && /\d/.test(e.a) ? e.a : e.p) + ', East Village, New York')}`;

function eventPage(x) {
  const e = x.e, s = state(x), on = isSaved(x), end = endOf(x), others = e.s.filter((q) => q[0] >= now().d && show(e, q).k !== x.k).map((q) => show(e, q)), W = $('ph').clientWidth, g = 72 + setTitle(e.t).height, H = Math.round(PHOTOS[e.i] || e.m !== 'f' ? Math.max(560, g + 350) : g + 560);
  const a = s.s === 'later' ? [dayName(x.d), clock(x.h)] : s.s === 'none' ? ['Time not listed', x.w ? `${x.w} min walk` : ''] : [s.t, x.w ? `${x.w} min walk` : ''];
  return `<div class="pg"><div class="nav"><button data-close aria-label="Back">${ico('back')}</button><button data-share="${x.k}" aria-label="Share">${ico('share')}</button></div>${scaled(poster(e, whenOf(x), x.h === null ? '' : clock(x.h), H, on), H, W)}
  <div class="fact" style="border-top:0">${ico('time')}<div><b>${whenOf(x)}${x.h === null ? '' : ', ' + clock(x.h)}</b><p>${x.h === null ? 'Time not listed.' : end ? `On until ${clock(end)}.` : 'End time not listed.'}${e.r ? ` ${esc(e.r)}.` : ''}</p></div>${others.length ? `<div class="more dates x">${others.map((o) => `<button class="chip" data-open="${o.k}">${wd(o.d)} ${o.d}${o.d === x.d && o.h !== null ? ', ' + clock(o.h) : ''}</button>`).join('')}</div>` : ''}</div>
  <div class="fact">${ico('pin')}<div><b>${esc(e.p)}</b><p>${e.a ? esc(e.a) + '.' : 'Street address not listed.'}${x.w ? ` About ${x.w} min from ${esc(from()[0])}.` : ''}</p></div></div>${e.c ? mini(x) : ''}
  ${e.n ? `<div class="fact" style="border:0">${ico('note')}<div><b>What it is</b><p>${esc(e.n)}.</p></div></div>` : ''}
  <div class="fact"${e.n ? '' : ' style="border-top:0"'}>${ico('price')}<div><b>${e.pr || 'Price not listed'}</b><p>${e.mine ? 'Added by you, not confirmed.' : e.px || (e.pr ? /^Free|^No cover/.test(e.pr) ? 'Just walk in.' : 'Fixed price.' : 'We only show what the listing says.')}</p>${e.mine ? '' : `<a href="${esc(e.u)}" target="_blank" rel="noopener">Source: ${esc(new URL(e.u).hostname.replace('www.', ''))}</a>`}</div></div>
  <div class="fact try">${ico('cam')}<div><b>${PHOTOS[e.i] ? 'Your photo' : e.h ? 'Picture' : 'No picture yet'}</b>${!PHOTOS[e.i] && e.h ? `<p>A stand-in, not the event. ${esc(CREDITS[e.h] || '')}${CREDITS[e.h]?.includes('Drawn') ? '.' : ', via Wikimedia Commons. Cropped and recolored.'}</p>` : ''}<label class="lnk">${e.h || PHOTOS[e.i] ? 'Use another photo' : 'Add a photo'}<input type="file" id="cov" data-for="${e.i}" accept="image/*"></label>${PHOTOS[e.i] ? `<button class="lnk" data-unphoto="${e.i}" style="margin-left:18px">Remove</button>` : ''}</div></div></div>
  <div class="act"><p><b class="${s.c || ''}">${a[0]}</b>${a[1]}</p><div class="g">${on ? `<button class="btn o c" data-save="${x.k}" aria-pressed="true" aria-label="Saved. Tap to remove">${ico('mark')}</button><a class="btn" href="${url(e)}" target="_blank" rel="noopener">${ico('go')}Directions</a>` : `<button class="btn" data-save="${x.k}" aria-pressed="false">${ico('mark')}Save</button>`}</div></div>`;
}

// ---- saved
const mineShows = () => S.saved.map(byKey).filter((x) => x && (S.kind === 'All' || x.e.k === S.kind)).sort((a, b) => a.d - b.d || (a.h ?? 99) - (b.h ?? 99));
const past = (x) => x.d < now().d || (x.d === now().d && state(x).s === 'over');
const WHY = ['Too far', 'Ran late', 'Changed my mind', 'Couldn’t find it'];
// One poster open, the others folded above and below it. p is the position in the row, whole numbers when at rest.
let R = null;
const clash = (x, y) => (x && y && x.d === y.d && x.h !== null && y.h !== null && y.h - x.h < 0.75 && !past(x) ? (y.h === x.h ? 'These two start at the same time' : `These two start ${mins(Math.round((y.h - x.h) * 60))} apart`) : '');
function foot(x) {
  const s = state(x), a = S.ans[x.k];
  if (past(x)) return a?.done ? `<p><b>${a.yes ? 'You made it' : 'Missed it'}</b></p>` : a?.no ? `<div class="why"><b>What got in the way?</b>${WHY.map((w) => `<button class="chip" data-why="${x.k}" data-v="${w}">${w}</button>`).join('')}<button class="chip" data-why="${x.k}" data-v="">Skip</button></div>` : `<p><b>Did you make it?</b><small>The host only sees a count.</small></p><div class="g"><button class="btn" data-yes="${x.k}">Yes</button><button class="btn o" data-no="${x.k}">No</button></div>`;
  return `<p class="${s.s === 'soon' || s.s === 'late' ? 'hot' : ''}"><b class="${s.c || ''}">${s.s === 'later' ? (x.w ? `${x.w} min walk` : 'Address not listed') : s.t}</b><small>${s.c && x.w ? `${x.w} min walk, ` : ''}${esc(x.e.p)}</small></p><div class="g"><a class="ib" href="${url(x.e)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(x.e.p)}">${ico('go')}</a><button class="ib sv" data-save="${x.k}" aria-pressed="true" aria-label="Remove ${esc(x.e.t)}">${ico('mark')}</button></div>`;
}
function savedView() {
  const A = mineShows(), n = A.filter((x) => !past(x)).length;
  if (!A.length && S.kind !== 'All') return `<div class="scr">${top_()}<div class="empty"><p>Nothing saved of this type.</p></div></div>`;
  if (!A.length) return `<div class="scr"><div class="sh1"><h1 class="big">Saved</h1></div><div class="empty" style="padding-top:20px"><h2 class="big">Nothing saved yet</h2><p>Save something. We tell you once, when it is time to leave.</p><button class="btn" data-tab="discover">See what’s on</button></div></div>`;
  return `<div class="scr" style="overflow:hidden">${top_()}<div id="rack" tabindex="0" role="group" aria-label="Saved posters. Swipe up or down, or use the arrow keys">${A.map((x, i) => `<article class="cd${past(x) ? ' was' : ''}" data-i="${i}" data-k="${x.k}">${poster(x.e, whenOf(x), x.h === null ? '' : clock(x.h), 760, !past(x))}<i class="dm"></i><div class="fs"><span><b>${dayName(x.d).replace(', Oct', '')}</b>${x.h === null ? 'Time not listed' : clock(x.h)}</span><div><h2 class="big">${esc(x.e.t)}</h2><small>${past(x) && S.ans[x.k]?.done ? (S.ans[x.k].yes ? 'You made it' : 'Missed it') : esc(x.e.p)}</small></div></div><div class="cf">${foot(x)}</div><i class="eg"></i></article>`).join('')}${A.map((x, i) => (clash(A[i - 1], x) ? `<p class="cl2" data-i="${i}">${clash(A[i - 1], x)}</p>` : '')).join('')}</div></div>`;
}
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
// Only positions and opacity change while the cards move; sizes are set once, so the phone never has to redo the layout.
const F1 = 72, F2 = 31, ease = (v) => v * v * (3 - 2 * v);
function sizes() {
  const K = $('rack'), H = K.clientHeight, up = (i) => F1 * Math.min(i, 1) + F2 * cl(i - 1, 0, 1);
  R.H = H; R.C = [...K.querySelectorAll('.cd')].map((el, i) => {
    const po = el.querySelector('.po'), tp = po.querySelector('.tp') || po.querySelector('.art').appendChild(Object.assign(document.createElement('i'), { className: 'tp' })), M = H - up(i) - up(R.n - 1 - i); el.style.setProperty('--m', M + 'px');
    return { el, i, tp, g: parseFloat(po.style.getPropertyValue('--g')), art: po.querySelector('.art'), im: po.querySelector('.k-f .im'), sh: po.querySelector('.sh'), bd: po.querySelector('.bd'), dm: el.querySelector('.dm'), fs: el.querySelector('.fs'), h2: el.querySelector('.fs h2'), cf: el.querySelector('.cf'), eg: el.querySelector('.eg') };
  });
  R.N = [...K.querySelectorAll('.cl2')].map((el) => ({ el, i: +el.dataset.i }));
}
function lay() {
  if (!$('rack') || !R) return; if (!R.C || R.H !== $('rack').clientHeight) sizes();
  const n = R.n, p = R.p, q = n - 1 - p, T = F1 * cl(p, 0, 1) + F2 * cl(p - 1, 0, 1), B = F1 * cl(q, 0, 1) + F2 * cl(q - 1, 0, 1), M = R.H - T - B, pull = p < 0 ? -p * 120 : p > n - 1 ? (n - 1 - p) * 120 : 0;
  const y = (a) => pull + (a <= 0 ? T - F1 * cl(-a, 0, 1) - F2 * cl(-a - 1, 0, 1) - F2 * Math.max(0, -a - 2) : T + M * cl(a, 0, 1) + F1 * cl(a - 1, 0, 1) + F2 * cl(a - 2, 0, 9));
  for (const c of R.C) {
    const a = c.i - p, far = Math.abs(a) > 3.2; if (far !== c.off) { c.off = far; c.el.style.visibility = far ? 'hidden' : 'visible'; } if (far) continue;
    const o = 1 - cl(Math.abs(a), 0, 1), e = ease(o), b = cl(Math.abs(a) - 1, 0, 1), full = ease(cl(o * 2 - 1, 0, 1)), strip = 1 - ease(cl(o * 2, 0, 1));
    const Y = y(a); c.el.style.transform = `translate3d(0,${Y}px,0)`; c.eg.style.opacity = c.i ? cl(Y / 24, 0, 1) : 0; // no line on the top sheet: nothing lies above it
    c.art.style.transform = `translate3d(0,${(1 - e) * (30 - c.g)}px,0)`;
    c.sh.style.opacity = e; c.tp.style.opacity = cl(o * 5, 0, 1); c.bd.style.opacity = full; c.cf.style.opacity = full; c.dm.style.opacity = 1 - e; if (c.im) c.im.style.opacity = full;
    c.fs.style.opacity = strip; c.fs.style.transform = `translate3d(0,${-7 * b}px,0)`; c.h2.style.transform = `scale(${1 - 0.16 * b})`;
    const mid = o > 0.6; if (mid !== c.mid) { c.mid = mid; c.el.classList.toggle('mid', mid); c.cf.inert = !mid; }
  }
  for (const c of R.N) { const a = c.i - p; c.el.style.transform = `translate3d(-50%,${y(a) - 15}px,0)`; c.el.style.opacity = cl(2 - Math.abs(a - 0.5) * 1.4, 0, 1); }
}
// the bar on top is frosted glass: it takes its light from the poster under it
function glass() {
  const im = document.querySelector('.first .art .im') || ($('rack') && R && document.querySelector(`#rack .cd[data-i="${cl(Math.round(R.p), 0, R.n - 1)}"] .art .im`)), bar = document.querySelector('#view .top, #view .sh1'); if (!bar) return;
  const old = bar.querySelector('.gl'), src = im && !S.map ? im.getAttribute('src') : ''; if (old?.dataset.s === src) return; old?.remove(); if (!src) return;
  const g = document.createElement('span'); g.className = 'gl'; g.dataset.s = src; g.setAttribute('aria-hidden', 'true'); const p = im.cloneNode(); p.removeAttribute('style'); p.className = ''; g.append(p); bar.prepend(g);
}
// a spring that keeps the speed of the finger; timed by the clock, so it feels the same on every screen
function glide(to, v = 0) {
  cancelAnimationFrame(R.f); const r = R; r.to = cl(Math.round(to), 0, r.n - 1); r.v = v; let t0 = 0;
  const done = () => { r.p = r.to; r.v = 0; setTimeout(glass); r.k = r.C?.[r.p]?.el.dataset.k; lay(); };
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return done();
  const go = (t) => { if (r !== R) return; let dt = t0 ? Math.min(0.05, (t - t0) / 1000) : 1 / 60; t0 = t; for (; dt > 0; dt -= 0.004) { const h = Math.min(dt, 0.004); r.v += (170 * (r.to - r.p) - 25 * r.v) * h; r.p += r.v * h; } if (Math.abs(r.to - r.p) < 0.0015 && Math.abs(r.v) < 0.02) return done(); lay(); r.f = requestAnimationFrame(go); };
  r.f = requestAnimationFrame(go);
}
function wireRack() {
  const K = $('rack'); if (!K) { R = null; return; } const A = mineShows(), at = A.findIndex((x) => x.k === R?.k), ask = A.findIndex((x) => past(x) && !S.ans[x.k]?.done), nx = A.findIndex((x) => !past(x));
  const fresh = !R || R.m !== S.m; if (R) cancelAnimationFrame(R.f);
  const p = !fresh && at >= 0 ? at : !fresh && R ? Math.min(R.p, A.length - 1) : ask >= 0 ? ask : nx >= 0 ? nx : A.length - 1; R = { n: A.length, p: Math.round(p), to: Math.round(p), m: S.m, k: A[Math.round(p)].k, f: 0, v: 0 }; lay(); if (fresh && A.length > 1 && !K.dataset.in) { K.dataset.in = 1; const t = R.p; R.p = t + (t < R.n - 1 ? 0.22 : -0.22); lay(); glide(t); }
  let d = null, wt = 0, ws = 0;
  const step = () => Math.max(260, K.clientHeight * 0.62), soft = (p) => (p < 0 ? p * 0.35 : p > R.n - 1 ? R.n - 1 + (p - R.n + 1) * 0.35 : p);
  K.onpointerdown = (e) => { if (e.button) return; const moving = Math.abs(R.v || 0) > 0.3; cancelAnimationFrame(R.f); d = { y: e.clientY, p: R.p, mv: 0, moving, id: e.pointerId, i: e.target.closest('.cd')?.dataset.i, b: e.target.closest('button,a'), h: [[e.timeStamp, e.clientY]] }; };
  K.onpointermove = (e) => { if (!d) return; const dy = e.clientY - d.y; if (!d.mv) { if (Math.abs(dy) < 6) return; d.mv = 1; d.y = e.clientY; K.setPointerCapture(d.id); K.classList.add('drag'); return; } d.h.push([e.timeStamp, e.clientY]); if (d.h.length > 6) d.h.shift(); R.p = soft(d.p - dy / step()); cancelAnimationFrame(R.f); R.f = requestAnimationFrame(lay); };
  K.onpointerup = (e) => { if (!d) return; const o = d; d = null; K.classList.remove('drag');
    if (o.mv) { const [t, y] = o.h[0], ms = e.timeStamp - t, v = ms > 0 && e.timeStamp - o.h.at(-1)[0] < 80 ? -((e.clientY - y) / ms) * 1000 / step() : 0; K.dataset.drag = 1; setTimeout(() => delete K.dataset.drag, 60); glide(cl(R.p + v * 0.16, Math.round(o.p) - 2, Math.round(o.p) + 2), cl(v, -9, 9)); return; }
    if (o.moving || o.b || o.i === undefined) { glide(R.p); return; }
    if (+o.i === Math.round(R.p)) { page = { k: R.C[o.i].el.dataset.k }; drawPage(); glide(R.p); } else glide(+o.i); };
  K.onpointercancel = () => { d = null; K.classList.remove('drag'); glide(R.p); };
  // a trackpad moves the cards directly and lets go after a pause; a mouse wheel goes one card at a time
  K.onwheel = (e) => { e.preventDefault(); if (e.deltaMode || Math.abs(e.deltaY) >= 90 && !wt) { if (e.timeStamp - ws < 180) return; ws = e.timeStamp; glide((R.to ?? R.p) + Math.sign(e.deltaY)); return; } cancelAnimationFrame(R.f); const from_ = Math.round(R.to ?? R.p); R.p = soft(cl(R.p + e.deltaY / step(), from_ - 1.05, from_ + 1.05)); lay(); clearTimeout(wt); wt = setTimeout(() => { wt = 0; const g = R.p - from_; glide(Math.abs(g) > 0.18 ? from_ + Math.sign(g) : from_); }, 90); };
  K.onkeydown = (e) => { const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); glide(R.to + s); } if (e.key === 'Enter' && e.target === K) { page = { k: R.k }; drawPage(); } };
}

// ---- add from a poster
const PLACES = [...new Map(EVENTS.filter((e) => e.c).map((e) => [e.p, e])).values()].sort((a, b) => a.p.localeCompare(b.p));
let D = null;
const SAMPLE = { t: 'Stoop Sing-Along', d: 24, h: 21, p: 'E 7th St, Aves A to B', c: [3.5, 7], g: 'kmic', sample: 1 };
function addPage() {
  const nav = `<div class="nav"><button data-close aria-label="Close">${ico('x')}</button><span>Add a poster</span><i style="width:44px"></i></div>`;
  if (!D) return `<div class="pg cm">${nav}<button class="cam" data-add="sample" aria-label="Camera view. Tap to use the poster in it"><span class="wall"><i class="old"></i><i class="old b"></i><span class="flyer"><p>NEIGHBORS!! rain or shine (we hope)</p><b>Stoop<br>Sing-Along</b><p>bring a chair, a song &amp; something to share</p><p class="u">SAT. OCT 24<br>9 o’clock until the neighbors complain</p><p>E 7th btw A and B, look for the lights. All ages. No auditions. Kazoo provided.</p><p>questions? ask Lou</p></span></span><span class="vf"><i></i><i></i><i></i><i></i></span><small>Fit the poster in the frame</small></button><div class="pad bot"><label class="btn">${ico('cam')}Choose a photo<input type="file" id="photo" accept="image/*"></label></div></div>`;
  const W = $('ph').clientWidth, hrs = Array.from({ length: 31 }, (_, i) => 8 + i / 2);
  return `<div class="pg">${nav}<div id="live"></div>
  <label class="f"><span>What</span><input id="ft" maxlength="60" value="${esc(D.t)}" placeholder="Name of the event" autocomplete="off"></label>
  <div class="two"><label class="f"><span>Day</span><select id="fd">${Array.from({ length: LAST() - now().d + 1 }, (_, i) => now().d + i).map((d) => `<option value="${d}"${d === D.d ? ' selected' : ''}>${wd(d)}, Oct ${d}</option>`).join('')}</select></label>
  <label class="f${D.sample && !D.ok ? ' ck' : ''}"><span>Starts</span><select id="fh"><option value="">Not on the poster</option>${hrs.filter((h) => h < 24).map((h) => `<option value="${h}"${h === D.h ? ' selected' : ''}>${clock(h)}</option>`).join('')}</select>${D.sample && !D.ok ? '<em>It says “9 o’clock”. Is it 9 pm?</em>' : ''}</label></div>
  <label class="f"><span>Where</span><select id="fp">${D.sample ? `<option value="s">${esc(SAMPLE.p)}</option>` : '<option value="">Choose a place</option>'}${PLACES.map((e) => `<option value="${e.i}"${D.pi === e.i ? ' selected' : ''}>${esc(e.p)}</option>`).join('')}</select></label>
  <p class="lead" style="padding-top:14px;font-size:14.5px">${D.sample ? 'In this prototype the sample is already read. ' : D.photo ? 'This prototype can’t read photos yet, so type what the poster says. Your photo stays on this device. ' : ''}The poster above is set as you type.</p>
  <div class="pad"><button class="btn" data-add="done" id="fin">Add to the map</button></div></div>`;
}
const drawLive = () => { if (!$('live')) return; const W = $('ph').clientWidth; $('live').innerHTML = scaled(poster({ ...D, i: D.photo ? 'new' : undefined, t: D.t || 'Your event', p: D.p || 'Choose a place' }, `${wd(D.d)}, Oct ${D.d}`, D.h === null ? '' : clock(D.h), 460, 1), 460, W); $('fin').disabled = !(D.t.trim() && D.c); $('fin').style.opacity = $('fin').disabled ? 0.45 : 1; };

// ---- day and night. Day until sunset: October 24 in New York, about 6:01 pm
const sun = () => { const h = now().h; return h >= 7.3 && h < 18; };
// ---- draw
let page = null;                                 // null, {k: show key} or {add: 1}
function draw() {
  $('ph').classList.toggle('day', sun());
  const v = $('view'), sc = v.querySelector('.scr')?.scrollTop || 0, same = v.dataset.v === `${S.tab}${S.kind}${S.map}${S.m}`;
  $('clk').textContent = clock(Math.floor(now().h * 60 + 0.2) / 60).replace(/ [ap]m/, '').replace(/^\d+$/, '$&:00');
  if (S.tab === 'saved') v.innerHTML = savedView();
  else if (S.map) v.innerHTML = `<div class="scr" style="overflow:hidden">${mapView()}</div>`;
  else v.innerHTML = `<div class="scr">${top_()}<div class="stack">${list()}</div></div>`;
  v.dataset.v = `${S.tab}${S.kind}${S.map}${S.m}`;
  if (same) v.querySelector('.scr').scrollTop = sc; 
  if (S.tab === 'discover' && S.map) wireMap(); if (S.tab === 'saved') wireRack();
  const n = mineShows().filter((x) => !past(x)).length;
  glass();
  $('tabs').innerHTML = [['discover', 'Discover', 'compass'], ['saved', 'Saved', 'mark']].map(([k, t, i]) => `<button data-tab="${k}" aria-current="${S.tab === k}">${ico(i)}${t}${k === 'saved' && n ? `<i>${n}</i>` : ''}</button>`).join('');
  $('moments').innerHTML = MOMENTS.map((m, i) => `<button data-m="${i}" aria-pressed="${i === S.m}"><b>${m.b}</b>${m.s}</button>`).join('');
}
function drawPage() { const p = $('page'), old = p.querySelector('.pg')?.scrollTop, k = page ? page.k || 'add' : '', same = p.dataset.k === k; p.innerHTML = !page ? '' : page.add ? addPage() : eventPage(byKey(page.k)); p.dataset.k = k; if (same && old && !page.add) { const g = p.querySelector('.pg'); g.style.animation = 'none'; g.scrollTop = old; } if (page?.add) drawLive(); }
let tm; let undo = null; const toast = (t, u) => { undo = u || null; $('toast').innerHTML = `<span>${esc(t)}</span>${u ? '<button data-undo>Undo</button>' : ''}`; const up = !page && S.map && S.tab === 'discover'; $('toast').style.bottom = up ? 'auto' : page ? '112px' : '84px'; $('toast').style.top = up ? '50px' : 'auto'; $('toast').classList.add('on'); clearTimeout(tm); tm = setTimeout(() => $('toast').classList.remove('on'), u ? 5000 : 2600); };
const nextAsk = () => { const A = mineShows(), i = A.findIndex((x) => past(x) && !S.ans[x.k]?.done), j = A.findIndex((x) => !past(x)); setTimeout(() => $('rack') && glide(i >= 0 ? i : j >= 0 ? j : R.p), 900); };
function moment(i) {
  $('view').dataset.v = ''; V = null; S.m = i; S.kind = 'All'; S.types = false; S.map = false; page = null; $('toast').classList.remove('on'); $('sheet').innerHTML = ''; S.tab = now().saved ? 'saved' : 'discover';
  const x = mineShows().find((y) => y.d === now().d && ['soon', 'late', 'ok'].includes(state(y).s));
  $('lock').hidden = !now().lock;
  if (now().lock) $('lock').innerHTML = `<p>Saturday, October 24</p><b class="big">8:06</b>${x ? `<button class="n" data-unlock="${x.k}">${pic(x.e)}<span><b>${state(x).t}</b>${esc(x.e.t)}, ${clock(x.h)}. ${x.w} min walk.</span></button>` : '<p style="margin-top:40px">No reminder: nothing is saved for tonight.</p>'}<button class="cl" data-unlock="">Open Marquee</button>`;
  draw(); drawPage();
}
document.addEventListener('click', (ev) => {
  if ($('rack')?.dataset.drag) { ev.preventDefault(); return; } const b = ev.target.closest('button'); if (!b) { if (ev.target.id === 'sheet') $('sheet').innerHTML = ''; return; } const d = b.dataset, go = () => { keep(); draw(); if (page) drawPage(); const h = $('sheet').querySelector('.plc'); if (h && d.save) h.querySelectorAll('.sv').forEach((q) => q.setAttribute('aria-pressed', S.saved.includes(q.dataset.save))); };
  if (b.id === 'reset') { S = { ...FRESH(), saved: [...SEED] }; D = null; keep(); moment(0); return; }
  if (d.m) return moment(+d.m);
  if (d.unlock !== undefined) { $('lock').hidden = true; if (d.unlock) { page = { k: d.unlock }; drawPage(); } return; }
  if (d.undo !== undefined) { $('toast').classList.remove('on'); undo?.(); undo = null; return; }
  if (d.unphoto) { delete PHOTOS[d.unphoto]; keepPhotos(); draw(); drawPage(); return; }
  if (d.save) { const x = byKey(d.save), on = isSaved(x), was = S.saved;
    const card = on && b.closest('.cd'); if (card && !card.dataset.bye && !matchMedia('(prefers-reduced-motion:reduce)').matches) { card.dataset.bye = 1; card.classList.add('bye'); setTimeout(() => b.click(), 190); return; } S.saved = on ? S.saved.filter((k) => k !== x.k) : [...S.saved, x.k]; go(); if (!on) (page ? $('page').querySelector('.po') : document.querySelector(`.first [data-save="${x.k}"]`)?.closest('.first').querySelector('.po'))?.classList.add('lamp');
    const s = state(x); if (on) { toast('Removed from Saved', () => { S.saved = was; R && (R.k = x.k); go(); }); return; } toast( s.out > 0 ? `Saved. We’ll tell you when to leave, by ${clock(Math.floor((x.h - x.w / 60) * 60 + 1e-6) / 60)}.` : x.h === null ? 'Saved. No reminder until a time is listed.' : s.s === 'later' && x.w ? `Saved. One reminder ${dayName(x.d) === 'Tomorrow' ? 'tomorrow' : 'on ' + wd(x.d)}, when it is time to leave.` : 'Saved'); return; }
  if (d.open || d.tab || d.close !== undefined || d.share || d.add) $('toast').classList.remove('on');
  if (d.open) { $('sheet').innerHTML = ''; page = { k: d.open }; drawPage(); return; }
  if (d.close !== undefined) { page = null; D = null; drawPage(); return; }
  if (d.sheetx !== undefined) { $('sheet').innerHTML = ''; return; }
  if (d.tab === 'discover' && S.tab === 'discover') { if (S.map) { S.map = false; draw(); } else document.querySelector('.scr').scrollTo({ top: 0, behavior: 'smooth' }); return; } // the tab you are on takes you back to the top
  if (d.tab) { S.tab = d.tab; draw(); return; }
  if (d.types !== undefined) { const q = document.querySelector('.scr'), far = !S.map && q.scrollTop > 40; S.types = far || !S.types; opened = S.types; draw(); opened = 0; document.querySelector('.scr').scrollTop = 0; return; }
  if (d.kind) { S.kind = d.kind; S.sel = null; V = null; draw(); document.querySelector('.scr').scrollTop = 0; $('view').querySelector(`.kr [data-kind="${d.kind}"]`)?.focus({ preventScroll: true }); return; }
  if (d.map) { S.map = d.map === '1'; if (S.map) S.tab = 'discover'; draw(); return; }
  if (d.here !== undefined) { V = null; drawMap(); return; }
  if (d.zoom) { V.s *= +d.zoom; drawMap(); return; }
  if (d.pin) { const Q = mapList().filter((x) => x.e.c.join() === byKey(d.pin).e.c.join()); if (Q.length > 1) { S.sel = Q.some((x) => x.k === S.sel) ? S.sel : d.pin; drawMap(); toCard(true); $('sheet').innerHTML = `<div role="dialog" aria-label="${esc(Q[0].e.p)}" class="plc">${SX}<h2>${esc(Q[0].e.p)}</h2>${Q.map((x) => row(x, true)).join('')}</div>`; return; } const L = mapList().filter((x) => x.e.c.join() === byKey(d.pin).e.c.join()), i = L.findIndex((x) => x.k === S.sel); S.sel = i >= 0 ? L[(i + 1) % L.length].k : d.pin; drawMap(); toCard(true); return; }
  if (d.yes) { S.ans[d.yes] = { yes: 1, done: 1 }; go(); nextAsk(); toast('Counted for the host'); return; }
  if (d.no) { S.ans[d.no] = { no: 1 }; go(); return; }
  if (d.why) { S.ans[d.why] = { no: 1, why: d.v, done: 1 }; go(); nextAsk(); toast('Thanks, that helps'); return; }
  if (d.sheet) { $('sheet').innerHTML = `<div role="dialog" aria-label="Where are you starting from?">${SX}<h2>Where are you starting from?</h2>${STARTS.map((s, i) => `<button class="opt" data-from="${i}"><span>${s[0]}</span>${i === S.from ? 'Now' : ''}</button>`).join('')}<div class="phone"><h2 style="margin-top:22px">Demo time</h2>${MOMENTS.map((m, i) => `<button class="opt" data-m="${i}"><span>${m.b}</span>${i === S.m ? 'Now' : ''}</button>`).join('')}<p class="nt">${$('note').innerHTML}</p></div></div>`; $('sheet').querySelector('.phone').hidden = innerWidth > 719; return; }
  if (d.from) { S.from = +d.from; $('sheet').innerHTML = ''; V = null; go(); return; }
  if (d.share) { const x = byKey(d.share), H = 714; $('sheet').innerHTML = `<div role="dialog" aria-label="Share">${SX}<h2>Share the poster</h2>${scaled(poster(x.e, whenOf(x).replace(/^(Today|Tomorrow)/, wd(x.d)), x.h === null ? '' : clock(x.h), H), H, 236)}<button class="btn" data-copy="${esc(`${x.e.t}. ${wd(x.d)}, Oct ${x.d}${x.h === null ? '' : ', ' + clock(x.h)}. ${x.e.p}${x.e.a ? ', ' + x.e.a : ''}.`)}">Copy the details</button></div>`; return; }
  if (d.copy) { (navigator.clipboard?.writeText(d.copy) || Promise.reject()).then(() => { $('sheet').innerHTML = ''; toast('Copied'); }, () => { b.textContent = 'Couldn’t copy here'; }); return; }
  if (d.add === 'start') { D = null; page = { add: 1 }; drawPage(); return; }
  if (d.add === 'sample') { D = { ...SAMPLE, d: Math.max(24, now().d) }; drawPage(); return; }
  if (d.add === 'done') { const e = { i: 'm' + Date.now(), t: D.t.trim(), n: '', p: D.p, a: D.a || '', c: D.c, k: 'Community', g: D.g, r: '', s: [[D.d, D.h]], mine: 1 }; if (D.photo) { PHOTOS[e.i] = PHOTOS.new; delete PHOTOS.new; } S.mine = [...S.mine, e]; S.kind = 'All'; S.types = false; S.tab = 'discover'; S.map = true; V = null; S.sel = `${e.i}|${D.d}|${D.h}`; D = null; page = null; keep(); draw(); drawPage(); toast('Added to the map, not confirmed'); }
});
// photos are kept small, in this browser only
const PK = 'marquee-prototype-photos', keepPhotos = () => { try { localStorage.setItem(PK, JSON.stringify(Object.fromEntries(Object.entries(PHOTOS).filter(([k]) => k !== 'new')))); return 1; } catch (e) { return 0; } };
function usePhoto(file, id, then) { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { PHOTOS[id] = Covers.photo(im); URL.revokeObjectURL(u); then(); if (id !== 'new' && !keepPhotos()) toast('Shown now, but too large to keep after a reload'); }; im.onerror = () => { URL.revokeObjectURL(u); toast('This picture could not be opened. Try a JPG or PNG.'); }; im.src = u; }
document.addEventListener('input', (e) => {
  const i = e.target.id, v = e.target.value; if (i === 'cov') { const id = e.target.dataset.for; if (e.target.files[0]) usePhoto(e.target.files[0], id, () => { draw(); drawPage(); }); return; }
  if (!D && i !== 'photo') return;
  if (i === 'ft') { D.t = v; drawLive(); }
  if (i === 'fd') { D.d = +v; drawLive(); }
  if (i === 'fh') { D.h = v === '' ? null : +v; D.ok = 1; drawLive(); const f = e.target.closest('.f'); f.classList.remove('ck'); f.querySelector('em')?.remove(); }
  if (i === 'fp') { const p = v === 's' ? SAMPLE : PLACES.find((x) => String(x.i) === v); D.p = p?.p || ''; D.c = p?.c || null; D.a = p?.a || ''; D.pi = p?.i; drawLive(); }
  if (i === 'photo' && e.target.files[0]) usePhoto(e.target.files[0], 'new', () => { D = { t: '', d: now().d, h: null, p: '', c: null, photo: 1 }; drawPage(); });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('sheet').innerHTML) $('sheet').innerHTML = ''; else if (page) { page = null; D = null; drawPage(); } } });
{ let g = null; const P = $('page');
  P.addEventListener('pointerdown', (e) => { const q = P.querySelector('.pg'); g = q && !page?.add && (q.scrollTop < 1 || e.target.closest('.nav')) && !e.target.closest('button,a,label,.x') ? { y: e.clientY, x: e.clientX, q, dy: 0 } : null; });
  P.addEventListener('pointermove', (e) => { if (!g) return; const dy = e.clientY - g.y; if (dy < 0 || Math.abs(e.clientX - g.x) > Math.abs(dy) + 8) { if (!g.dy) g = null; return; } if (dy < 8) return; g.dy = dy; g.q.style.animation = 'none'; g.q.style.transform = `translateY(${dy * 0.7}px)`; });
  const up = () => { if (!g) return; const o = g; g = null; if (o.dy > 110) { page = null; drawPage(); } else if (o.dy) { o.q.style.transition = 'transform .2s'; o.q.style.transform = ''; } };
  P.addEventListener('pointerup', up); P.addEventListener('pointercancel', up);
  P.addEventListener('touchmove', (e) => { if (g && g.dy > 8 && e.cancelable) e.preventDefault(); }, { passive: false }); }
const fit = () => { const f = $('fit'), p = $('ph'); if (innerWidth < 720) { p.style.transform = f.style.width = f.style.height = ''; } else { const k = Math.min(1, (innerHeight - 24) / 874); p.style.transform = `scale(${k})`; f.style.width = 402 * k + 'px'; f.style.height = 874 * k + 'px'; } };
addEventListener('resize', () => { fit(); if (document.querySelector('.first')) draw(); if ($('map')) drawMap(); if ($('rack')) { R.C = null; lay(); } });
const start = (o) => { if (o && o.S) { S = { ...S, ...o.S }; page = o.page && !o.page.add ? o.page : null; } if (page?.add) D = null; fit(); draw(); if (page && !page.add && !byKey(page.k)) page = null; drawPage(); document.fonts.load('750 60px Archivo').then(() => { for (const k in memo) delete memo[k]; draw(); if (page) drawPage(); }); };
if (EMBED) { S.m = +Q.get('m'); const v = Q.get('v'); if (Q.has('s')) S.saved = Q.get('s').split(','); S.tab = v === 'saved' ? 'saved' : 'discover'; S.map = v === 'map'; if (v === 'add') page = { add: 1 }; if (Q.has('e')) page = { k: Q.get('e') }; }
window.claude?.hot?.snapshot?.(() => ({ S: { ...S, mine: S.mine.map((e) => ({ ...e })) }, page }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
