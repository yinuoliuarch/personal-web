/* The frog on the first screen. One shape made of rounded volumes, drawn four ways, in the order of the roles in site.json:
   0 solid (product), 1 dots (computational), 2 polished metal (3D), 3 section lines (architectural).
   It turns slowly by itself, can be dragged around, and hops when clicked. */
(() => {
  const cv = document.querySelector('.frog'); if (!cv) return;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return cv.remove();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FRAG = `precision highp float;
uniform vec2 R; uniform float Y, P, H, A, B, W, D;
const vec3 GROUND = vec3(.988, .988, .980), LIME = vec3(.651, .886, .180), LEAF = vec3(.33, .60, .02), INK = vec3(.067);
#define S min(R.y, R.x * .74)
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float ell(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.) / length(p / (r * r)); }
float cap(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
const vec3 EYE = vec3(.25, .40, .42);
float map(vec3 p) {
  p.y -= H; p.y /= 1. + H * .25;
  vec3 q = vec3(abs(p.x), p.yz), b = q - vec3(0., -.13, -.14); b.yz = rot(.42) * b.yz;
  float d = ell(b, vec3(.45, .33, .62));
  d = smin(d, ell(q - vec3(0., .17, .42), vec3(.42, .235, .36)), .22);
  d = smin(d, length(q - EYE) - .13, .07);
  vec3 t = q - vec3(.45, -.27, -.3); t.xz = rot(-.25) * t.xz;
  d = smin(d, ell(t, vec3(.18, .24, .38)), .08);
  float l = cap(q, vec3(.55, -.42, -.55), vec3(.62, -.49, .02), .075);
  l = smin(l, cap(q, vec3(.62, -.52, .0), vec3(.54, -.545, .34), .032), .05);
  l = min(l, cap(q, vec3(.62, -.52, .0), vec3(.70, -.545, .38), .032));
  l = min(l, cap(q, vec3(.62, -.52, .0), vec3(.85, -.545, .30), .032));
  l = min(l, min(length(q - vec3(.54, -.54, .34)), min(length(q - vec3(.70, -.54, .38)), length(q - vec3(.85, -.54, .30)))) - .05);
  float f = cap(q, vec3(.28, -.08, .34), vec3(.44, -.28, .42), .08);
  f = smin(f, cap(q, vec3(.44, -.28, .42), vec3(.38, -.51, .56), .055), .06);
  f = min(f, cap(q, vec3(.38, -.52, .56), vec3(.25, -.545, .74), .028));
  f = min(f, cap(q, vec3(.38, -.52, .56), vec3(.39, -.545, .80), .028));
  f = min(f, cap(q, vec3(.38, -.52, .56), vec3(.53, -.545, .74), .028));
  f = min(f, min(length(q - vec3(.25, -.54, .74)), min(length(q - vec3(.39, -.54, .80)), length(q - vec3(.53, -.54, .74)))) - .045);
  return smin(d, min(l, f), .05);
}
vec3 nor(vec3 p) { vec2 e = vec2(.002, -.002); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
/* returns hit, light, position and how edge-on the surface is */
bool look(vec2 px, out float lit, out vec3 p, out float rim, out vec3 n) {
  vec2 uv = (px * 2. - R) / S + vec2(0., .15);
  vec3 o = vec3(0., -.02, 4.4), d = normalize(vec3(uv * .188, -1.));
  o.yz = rot(-P) * o.yz; d.yz = rot(-P) * d.yz; o.xz = rot(Y) * o.xz; d.xz = rot(Y) * d.xz;
  lit = 0.; rim = 1.; n = vec3(0.); p = o;
  float t = 3.1; bool hit = false;
  for (int i = 0; i < 70; i++) { p = o + d * t; float h = map(p); if (h < .002) { hit = true; break; } t += h * .85; if (t > 5.8) break; }
  if (!hit) return false;
  n = nor(p); vec3 L = vec3(-.45, .8, .55); L.xz = rot(Y) * L.xz;
  lit = clamp(dot(n, normalize(L)) * .5 + .5, 0., 1.); rim = -dot(n, d);
  return true;
}
/* 1 = pupil, 2 = eye, 3 = mouth */
float mark(vec3 p) {
  p.y -= H; vec3 q = vec3(abs(p.x), p.yz), e = normalize(q - EYE);
  float near = step(length(q - EYE), .15);
  vec3 g = normalize(vec3(.62, .18, .76)); float c = dot(e, g);
  if (near > .5 && c > .90) return 1.; if (near > .5 && c > .74) return 2.;
  if (q.z > .45 && q.x < .36 && abs(q.y - (.115 + .32 * q.x * q.x)) < .0085) return 3.;
  return 0.;
}
vec3 draw(float s, vec2 px) {
  float lit, rim; vec3 p, n;
  if (s > .5 && s < 1.5) {
    float c = 6.5 * D; vec2 g = mat2(.8, -.6, .6, .8) * px, m = (floor(g / c) + .5) * c, at = mat2(.8, .6, -.6, .8) * m;
    if (!look(at, lit, p, rim, n)) return GROUND;
    float k = mark(p), r = k == 1. ? .74 : k == 2. ? .0 : k == 3. ? .7 : mix(.66, .16, smoothstep(.22, 1., lit));
    return mix(LEAF, GROUND, smoothstep(r * c - .7 * D, r * c + .7 * D, length(g - m)));
  }
  if (!look(px, lit, p, rim, n)) return GROUND;
  float k = mark(p);
  if (s > 1.5 && s < 2.5) {
    if (k == 1.) return INK; if (k == 3.) return vec3(.06, .12, .02);
    vec3 v = vec3(0., 0., -1.); v.yz = rot(-P) * v.yz; v.xz = rot(Y) * v.xz;
    vec3 r = reflect(v, n); r.xz = rot(-Y) * r.xz; float h = r.y + .16 * sin(r.x * 3.2 + .6);
    vec3 c = mix(vec3(.10, .24, .03), LIME, smoothstep(-.75, -.1, h));
    c = mix(c, vec3(.05, .13, .02), smoothstep(-.10, .0, h)); c = mix(c, vec3(.80, .96, .52), smoothstep(.10, .34, h));
    c = mix(c, vec3(.42, .68, .08), smoothstep(.45, .85, h)); c = mix(c, vec3(1.), smoothstep(.90, .94, dot(r, normalize(vec3(-.5, .62, .6)))));
    c = mix(c, vec3(.93, 1., .78), pow(1. - clamp(rim, 0., 1.), 3.) * .7);
    return k == 2. ? GROUND : c;
  }
  if (s < .5) {
    vec3 c = mix(vec3(.273, .443, .090), LIME, smoothstep(.25, .6, lit)); c = mix(c, vec3(.860, .954, .672), smoothstep(.72, 1., lit) * .75);
    c += vec3(.5) * smoothstep(.985, .998, lit);
    return k == 1. ? INK : k == 2. ? GROUND : k == 3. ? vec3(.13, .22, .04) : c;
  }
  if (k == 1. || k == 3.) return LEAF;
  float slope = max(length(vec2(n.x, n.z)), .18), h = (p.y - H) / .042, w = .042 * S / (.376 * 4.4);
  float line = 1. - smoothstep(.45 * D, 1.35 * D, abs(fract(h) - .5) * w / slope);
  line = max(line, 1. - smoothstep(.16, .30, rim));
  return mix(GROUND, LEAF, line);
}
void main() {
  vec2 px = gl_FragCoord.xy; float y = 1. - px.y / R.y;
  gl_FragColor = vec4(draw(y < W ? B : A, px), 1.);
}`;
  const make = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, make(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'));
  gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('frog:', gl.getProgramInfoLog(pr)); return cv.remove(); }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of 'RYPHABWD') U[k] = gl.getUniformLocation(pr, k);

  let dpr = 1.5, slow = 0;  /* coarser on a slow machine */
  let yaw = -.6, pitch = .22, spin = .45, from = 0, to = 0, wipe = 1, hop = 1, shown = true, last = 0, raf = 0;
  const paint = () => {
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.Y, yaw); gl.uniform1f(U.P, pitch); gl.uniform1f(U.D, dpr);
    gl.uniform1f(U.H, hop < 1 ? Math.sin(hop * Math.PI) * .13 : 0);
    gl.uniform1f(U.A, from); gl.uniform1f(U.B, to); gl.uniform1f(U.W, wipe * 1.01); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const step = now => {
    raf = 0; slow = now - last > 34 && now - last < 400 ? slow + 1 : Math.max(slow - 1, 0);
    if (slow > 20 && dpr > .75) { dpr = dpr > 1 ? 1 : .75; slow = 0; size(); }
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (bait && !held) { /* something tasty: turn and look at it */
      const b = cv.getBoundingClientRect(), tau = Math.PI * 2, lim = (v, a, z) => Math.max(a, Math.min(z, v));
      const ty = lim(-(bait.x - b.left - b.width / 2) / innerWidth * 2.6, -1.15, 1.15), tp = lim(.2 - (bait.y - b.top - b.height * .4) / innerHeight * .7, .04, .42);
      const d = ((ty - yaw) % tau + tau * 1.5) % tau - Math.PI, k = Math.min(dt * 4.5, 1); yaw += d * k; pitch += (tp - pitch) * k; spin = 0;
    } else if (!held) { spin += (.45 - spin) * Math.min(dt * 1.5, 1); yaw += spin * dt; pitch += (.22 - pitch) * Math.min(dt * 1.5, 1); }
    if (wipe < 1) wipe = Math.min(wipe + dt / .7, 1);
    if (hop < 1) hop = Math.min(hop + dt / .5, 1);
    paint(); wake();
  };
  const wake = () => { if (!calm && shown && !raf && !document.hidden) raf = requestAnimationFrame(step); };
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(e => { shown = e[0].isIntersecting; wake(); }).observe(cv);
  const size = () => { cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr); gl.viewport(0, 0, cv.width, cv.height); paint(); };
  new ResizeObserver(size).observe(cv);

  let bait = null; document.addEventListener('bait', e => { bait = e.detail; });
  let held = false, x = 0, y = 0, far = 0;
  cv.addEventListener('pointerdown', e => { held = true; far = 0; x = e.clientX; y = e.clientY; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!held) return; const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; far += Math.abs(dx) + Math.abs(dy);
    yaw += dx * .01; spin = Math.max(-6, Math.min(6, dx * .4)); pitch = Math.max(-.1, Math.min(1.1, pitch + dy * .006)); if (calm) paint();
  });
  const drop = () => { if (held && far < 5 && !calm) hop = 0; held = false; };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', () => { held = false; });
  document.addEventListener('hop', () => { if (!calm) { hop = 0; } });
  document.addEventListener('role', e => { from = to; to = e.detail; wipe = calm || !e.detail && !last ? 1 : 0; if (calm || !last) { from = to; wipe = 1; paint(); } });
  wake();
})();
