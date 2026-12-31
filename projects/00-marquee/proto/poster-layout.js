/* Marquee poster layout. Rules only: no AI, no network.
 *
 *   splitTitle(listing)          -> the short title, and the note that goes to the description
 *   layoutTitle(title, measure)  -> where the title breaks, one letter height, a width for each line
 *   startLine(event)             -> "7 min away." and "Starts 2 pm."
 *   pictureColor(pixels)         -> the one color a poster uses, read from its picture
 *
 * measure(text, size, stretch) returns the width in px of `text` set in the title font.
 * domMeasure() below makes one for the browser.
 */
const PosterLayout = (() => {
  const RULE = {
    width: 362,          // the title column
    height: 142,         // the most the title may take
    size: 66,            // letters start at this size and shrink only if nothing fits
    minSize: 28,
    cap: 0.7,            // capital height of the font, as a share of its size
    gap: 9,              // space between lines
    space: 10,           // space between a small word and a big one
    narrow: 62, wide: 125, // how far the letters may be squeezed or stretched, in %
    small: 0.5,          // small words are half size, hung from the top of the line
    maxLines: 4,
    names: [],           // see NAMES
  };
  const SMALL = new Set('A AN AT AND BY DE DEL FOR FROM IN OF ON OR THE TO WITH & +'.split(' '));

  // names that read wrong when a line breaks inside them; add the neighborhood's own
  const NAMES = ['EAST VILLAGE', 'TOMPKINS SQUARE', 'LA MAMA', 'LA PLAZA', 'EL SOL BRILLANTE', 'GREEN OASIS', 'NEW YORK', 'AVENUE B', 'ST MARKS',
    'DÍA DE LOS MUERTOS', 'DÍA DE MUERTOS', 'KAREN BLACK', 'RON DROTOS', 'EDGAR ALLAN POE', 'JEAN-MICHEL BASQUIAT', 'DANIEL D. TOMPKINS', 'VLAD HOLIDAY', 'YUNGCHEN LHAMO',
    'OPEN MIC', 'DRAG KING', 'DRAG QUEEN', 'QUEER PONG', 'TEA DANCE', 'BLOCK PARTY', 'COSTUME BALL', 'DOG PARADE', 'EARTH SCHOOL', "NUKE 'EM HIGH", 'TNC VILLAGE', 'CORMA KELLEY'];

  // how many of those names a set of breaks cuts in two
  function split(cut, names) {
    const all = cut.flat().join(' ');
    return names.filter((n) => all.includes(n) && !cut.some((l) => l.join(' ').includes(n))).length;
  }

  // every way to cut the words into n lines
  function* cuts(words, n) {
    if (n === 1) { yield [words]; return; }
    for (let i = 1; i <= words.length - n + 1; i++)
      for (const rest of cuts(words.slice(i), n - 1)) yield [words.slice(0, i), ...rest];
  }

  // ways to set one line: small words may hang before or after the big ones
  function* forms(line) {
    let a = 0, b = line.length;
    while (a < b && SMALL.has(line[a])) a++;
    if (a === b) return;                         // never a line of small words alone
    while (SMALL.has(line[b - 1])) b--;
    const j = (x, y) => line.slice(x, y).join(' ');
    yield { before: j(0, a), text: j(a, b), after: j(b), cost: b < line.length ? 1.1 : 0 };
    if (b < line.length) yield { before: j(0, a), text: j(a), after: '', cost: 0.9 };
  }

  // one line at one size: the letter width that fills it, and how far that is from normal
  function setLine(line, size, measure, r) {
    let best = null;
    for (const f of forms(line)) {
      const side = [f.before, f.after].filter(Boolean)
        .reduce((w, t) => w + measure(t, size * r.small, 100) + r.space, 0);
      const room = r.width - side;
      if (measure(f.text, size, r.narrow) > room) continue;        // too long even when squeezed
      let lo = r.narrow, hi = r.wide;
      if (measure(f.text, size, hi) <= room) lo = hi;              // too short: leave the end open
      else for (let i = 0; i < 12; i++) {
        const m = (lo + hi) / 2;
        if (measure(f.text, size, m) > room) hi = m; else lo = m;
      }
      const open = Math.max(0, room - measure(f.text, size, lo)) / r.width;
      const cost = f.cost + Math.abs(Math.log(lo / 100)) + open * 1.1;
      if (!best || cost < best.cost) best = { ...f, stretch: Math.round(lo * 10) / 10, cost };
    }
    return best;
  }

  function layoutTitle(title, measureRaw, options = {}) {
    const r = { ...RULE, names: NAMES, ...options }, memo = new Map();
    const measure = (t, s, w) => {
      const k = t + '|' + s + '|' + w;
      if (!memo.has(k)) memo.set(k, measureRaw(t, s, w));
      return memo.get(k);
    };
    const words = title.toUpperCase().replace(/[“”"]/g, '').trim().split(/\s+/).filter(Boolean);
    let best = null;
    for (let size = r.size; size >= r.minSize; size -= 2) {
      const shrink = Math.log(r.size / size) * 1.6;
      if (best && shrink >= best.cost) break;                      // smaller letters cannot win any more
      const most = Math.min(r.maxLines, words.length, Math.floor((r.height + r.gap) / (size * r.cap + r.gap)));
      for (let n = 1; n <= most; n++) {
        for (const cut of cuts(words, n)) {
          const lines = [];
          for (const c of cut) { const l = setLine(c, size, measure, r); if (!l) break; lines.push(l); }
          if (lines.length < n) continue;
          const widths = lines.map((l) => l.stretch);
          const cost = shrink + 0.3 * split(cut, r.names) + lines.reduce((s, l) => s + l.cost, 0) / n
            + (Math.max(...widths) - Math.min(...widths)) / 190    // lines should look alike
            + [0.5, 0.12, 0, 0.1][n - 1];                          // three lines look most like a sign
          if (!best || cost < best.cost) best = { size, lines, cost, height: n * size * r.cap + (n - 1) * r.gap };
        }
      }
    }
    return best;
  }

  // listings carry dates and notes in the title: "(runs Oct 1-4)", "Day: plant the garden". Those move to the description.
  function splitTitle(raw) {
    const notes = [];
    let t = raw.replace(/\s*\(([^)]*)\)/g, (_, n) => { notes.push(n); return ''; }).trim();
    const m = t.match(/^(.+?)(?::\s+|\s+[–—-]\s+)(.+)$/);
    if (m && m[1].split(/\s+/).length > 1) { t = m[1]; notes.unshift(m[2]); }
    return { title: t.replace(/[,;:]$/, ''), note: notes.join('. ') };
  }

  const clock = (h) => ((Math.floor(h) + 11) % 12 + 1) + (h % 1 ? ':' + String(Math.round((h % 1) * 60)).padStart(2, '0') : '')
    + (h % 24 < 12 ? ' am' : ' pm');
  const startLine = (e) => ({ away: e.minutes + ' min away.', starts: 'Starts ' + clock(e.hour) + '.' });

  // pixels: RGBA bytes, as canvas getImageData gives them. The strongest hue, made bright enough for black.
  function pictureColor(px) {
    const bins = Array.from({ length: 24 }, () => ({ w: 0, h: 0, s: 0 }));
    for (let i = 0; i < px.length; i += 16) {
      const r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
      const v = Math.max(r, g, b), c = v - Math.min(r, g, b), s = v ? c / v : 0;
      if (v < 0.4 || s < 0.18) continue;
      const h = (v === r ? ((g - b) / c + 6) % 6 : v === g ? (b - r) / c + 2 : (r - g) / c + 4) / 6;
      const bin = bins[Math.floor(h * 24) % 24], w = s * v;
      bin.w += w; bin.h += h * w; bin.s += s * w;
    }
    const top = bins.reduce((a, b) => (b.w > a.w ? b : a));
    if (!top.w) return '#ffe2a6';                                  // a picture without color gets lamp light
    const h = top.h / top.w * 6;
    let s = Math.min(0.85, Math.max(0.42, top.s / top.w * 1.1));
    const make = () => [5, 3, 1].map((n) => { const k = (n + h) % 6; return 1 - s * Math.max(0, Math.min(k, 4 - k, 1)); });
    const light = (c) => c.reduce((t, u, i) => t + [0.2126, 0.7152, 0.0722][i] * (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4), 0);
    while (s > 0.1 && (light(make()) + 0.05) / 0.0535 < 7) s -= 0.03; // at least 7:1 on the card's black
    return '#' + make().map((u) => Math.round(u * 255).toString(16).padStart(2, '0')).join('');
  }

  // measures with the real font; wait for document.fonts.ready first
  function domMeasure(font = 'Archivo', weight = 750) {
    const el = document.createElement('span');
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'display:inline-block;position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;letter-spacing:0;font-family:' + font + ';font-weight:' + weight;
    document.body.appendChild(el);
    const measure = (text, size, stretch) => {
      el.style.fontSize = size + 'px'; el.style.fontStretch = stretch + '%'; el.textContent = text;
      return el.offsetWidth ? parseFloat(getComputedStyle(el).width) : 0; // not affected by zoom or scale
    };
    measure.done = () => el.remove();
    return measure;
  }

  return { splitTitle, layoutTitle, startLine, pictureColor, domMeasure, clock, RULE, NAMES };
})();
if (typeof module !== 'undefined') module.exports = PosterLayout;
