// Website effects, no dependencies. Each function fills an element and returns { destroy }.
// Every effect: pauses off screen, respects reduced motion, works by keyboard where it is interactive, and cleans up.
// Pass your own image addresses. Images must be on your own site (or allow cross-origin reading) for the pixel effects.

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not load ' + src)); i.src = src; });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const damp = (k, dt) => 1 - Math.exp(-k * dt);

// one frame loop that stops off screen and in hidden tabs
function loop(el, fn) {
  let id = 0, last = 0, seen = false, t = 0;
  const tick = now => { const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60; last = now; t += dt; fn(dt, t); id = requestAnimationFrame(tick); };
  const sync = () => { const on = seen && !document.hidden; if (on && !id) { last = 0; id = requestAnimationFrame(tick); } else if (!on && id) { cancelAnimationFrame(id); id = 0; } };
  const io = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; sync(); }); io.observe(el); document.addEventListener('visibilitychange', sync);
  return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); cancelAnimationFrame(id); id = 0; };
}
// pointer position in the element, 0..1. Wanders on its own until someone takes over
function track(el, { wander = true } = {}) {
  const p = { x: .5, y: .5, in: false, used: false };
  const move = e => { const r = el.getBoundingClientRect(); p.x = (e.clientX - r.left) / r.width; p.y = (e.clientY - r.top) / r.height; p.in = p.used = true; }, out = () => { p.in = false; };
  el.addEventListener('pointermove', move); el.addEventListener('pointerdown', move); el.addEventListener('pointerleave', out);
  p.step = t => { if (!p.used && wander && !still()) { p.x = .5 + Math.sin(t * .9) * .3; p.y = .5 + Math.sin(t * 1.37 + 1) * .24; p.in = true; } };
  p.off = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', move); el.removeEventListener('pointerleave', out); };
  return p;
}
function fit(el, canvas, done, max = 2) {
  const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, max); canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d)); done(r.width, r.height, d); });
  ro.observe(el); return () => ro.disconnect();
}
const cover = (x, img, w, h) => { const s = Math.max(w / img.width, h / img.height); x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); };

// 1. Before / after hero. Both pictures must share the same camera and crop
export function beforeAfter(el, { before, after, beforeAlt = '', afterAlt = '', start = 50, focus = '50% 50%', label = 'Compare before and after' }) {
  const range = make('input', { type: 'range', min: 0, max: 100, step: .1, value: start, className: 'ba-range', ariaLabel: label });
  const set = () => { el.style.setProperty('--x', range.value + '%'); range.setAttribute('aria-valuetext', `${Math.round(100 - range.value)}% after`); };
  el.classList.add('ba'); el.style.setProperty('--focus', focus); el.append(make('img', { src: after, alt: afterAlt }), make('img', { src: before, alt: beforeAlt, className: 'ba-before' }), make('span', { className: 'ba-line', ariaHidden: 'true' }), range);
  range.addEventListener('input', set); set();
  let id = 0; if (!still()) { const t0 = performance.now(), hint = now => { const t = (now - t0) / 1600; if (t >= 1) { range.value = start; set(); return; } range.value = start + Math.sin(t * Math.PI * 2) * 14 * (1 - t); set(); id = requestAnimationFrame(hint); }; id = requestAnimationFrame(hint); range.addEventListener('pointerdown', () => cancelAnimationFrame(id), { once: true }); range.addEventListener('keydown', () => cancelAnimationFrame(id), { once: true }); }
  return { destroy() { cancelAnimationFrame(id); el.replaceChildren(); el.classList.remove('ba'); } };
}

// 2. Liquid distortion. The pointer pushes a small flow grid; the picture follows it and settles
export async function liquid(el, { src, alt = '', strength = .3 }) {
  const img = await load(src), canvas = make('canvas', { className: 'fill' }); canvas.setAttribute('role', 'img'); canvas.ariaLabel = alt;
  const g = canvas.getContext('webgl2', { antialias: false }); if (!g) { el.append(make('img', { src, alt, className: 'fill' })); return { destroy() { el.replaceChildren(); } }; }
  el.append(canvas);
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, '#version 300 es\nprecision highp float;' + s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, pr = g.createProgram();
  g.attachShader(pr, sh(g.VERTEX_SHADER, 'out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'));
  g.attachShader(pr, sh(g.FRAGMENT_SHADER, `in vec2 v;out vec4 o;uniform sampler2D P,F;uniform vec2 S;uniform float K,T;
    vec3 pic(vec2 u){return texture(P,(u-.5)*S+.5).rgb;}
    void main(){vec2 u=vec2(v.x,1.-v.y),f=(texture(F,u).rg-.5)*2.;float e=.004;vec2 gr=vec2(length(texture(F,u+vec2(e*4.,0)).rg-.5)-length(texture(F,u-vec2(e*4.,0)).rg-.5),length(texture(F,u+vec2(0,e*4.)).rg-.5)-length(texture(F,u-vec2(0,e*4.)).rg-.5));
    float m=length(f);vec2 w=vec2(sin(u.y*26.+T*3.),cos(u.x*24.-T*2.6))*.006*smoothstep(0.,.5,m);vec2 d=f*K+w;
    vec3 c=vec3(pic(u-d*1.06).r,pic(u-d).g,pic(u-d*.94).b);c+=clamp(dot(gr,vec2(-.7,-.7))*2.2,-.12,.3)*smoothstep(.05,.5,m);o=vec4(c,1);}`));
  g.linkProgram(pr); g.useProgram(pr); const U = n => g.getUniformLocation(pr, n), tex = u => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); return t; };
  tex(0); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); tex(1); g.uniform1i(U('P'), 0); g.uniform1i(U('F'), 1); g.uniform1f(U('K'), still() ? 0 : strength);
  const W = 64, H = 40, V = new Float32Array(W * H * 2), N = new Float32Array(W * H * 2), B = new Uint8Array(W * H * 4); let asp = 1, px = null, py;
  const unfit = fit(el, canvas, (w, h) => { asp = w / h; const ia = img.width / img.height; g.viewport(0, 0, canvas.width, canvas.height); g.uniform2f(U('S'), ia > asp ? asp / ia : 1, ia > asp ? 1 : ia / asp); draw(0); }), p = track(el);
  const draw = t => { for (let i = 0; i < W * H; i++) { B[i * 4] = clamp(V[i * 2] * .5 + .5) * 255; B[i * 4 + 1] = clamp(V[i * 2 + 1] * .5 + .5) * 255; } g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, B); g.uniform1f(U('T'), t); g.drawArrays(g.TRIANGLES, 0, 3); };
  const stop = loop(el, (dt, t) => {
    if (still()) return; p.step(t); if (px === null || !p.in) { px = p.x; py = p.y; } const vx = clamp((p.x - px) / dt * .9, -1, 1), vy = clamp((p.y - py) / dt * .9, -1, 1); px = p.x; py = p.y; const keep = Math.exp(-1.5 * dt);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 2, dx = (x / (W - 1) - p.x) * asp, dy = y / (H - 1) - p.y, f = p.in ? Math.exp(-(dx * dx + dy * dy) / .03) * Math.min(1, dt * 16) : 0, l = (y * W + Math.max(0, x - 1)) * 2, r = (y * W + Math.min(W - 1, x + 1)) * 2, u = (Math.max(0, y - 1) * W + x) * 2, b = (Math.min(H - 1, y + 1) * W + x) * 2; for (let j = 0; j < 2; j++) { const a = (V[l + j] + V[r + j] + V[u + j] + V[b + j]) / 4; N[k + j] = ((V[k + j] * .8 + a * .2) + ((j ? vy : vx) - V[k + j]) * f) * keep; } }
    V.set(N); draw(t);
  });
  return { destroy() { stop(); unfit(); p.off(); g.getExtension('WEBGL_lose_context')?.loseContext(); el.replaceChildren(); } };
}

// 3. Venom button: black liquid that clings to a real <button> and reaches for the pointer
export function venomButton(button, { ink = '#0b0d0d', pad = 150 } = {}) {
  const wrap = make('span', { className: 'goo' }), id = 'goo' + Math.random().toString(36).slice(2), c = make('canvas', { ariaHidden: 'true' }), gloss = make('canvas', { ariaHidden: 'true' }); button.before(wrap);
  wrap.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -10"/></filter></svg>`); wrap.append(c, gloss, button); c.style.filter = `url(#${id})`;
  const x = c.getContext('2d'), s = gloss.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), m = { x: 0, y: 0, on: 0, near: false }; let w, h, A = [], drops = [];
  const size = () => { w = button.offsetWidth; h = button.offsetHeight; for (const k of [c, gloss]) { k.width = (w + pad * 2) * d; k.height = (h + pad * 2) * d; k.style.cssText += `;left:${-pad}px;top:${-pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px`; } const n = Math.round((w + h) / 7), per = 2 * (w + h); A = Array.from({ length: n }, (_, i) => { let q = (i + Math.sin(i * 7.3) * .35) / n * per; const [px, py, nx, ny] = q < w ? [q, 0, 0, -1] : (q -= w) < h ? [w, q, 1, 0] : (q -= h) < w ? [w - q, h, 0, 1] : [0, h - (q - w), -1, 0]; return { px: px + pad, py: py + pad, nx, ny, l: 0, v: 0, s: i * 1.7, r: 4.5 + (Math.sin(i * 3.1) + 1) * 2 }; }); };
  const ro = new ResizeObserver(() => { size(); paint(1, 1 / 60); }); ro.observe(button);
  const move = e => { const r = button.getBoundingClientRect(); m.x = e.clientX - r.left + pad; m.y = e.clientY - r.top + pad; m.near = e.type !== 'pointerleave' && m.x > -40 && m.y > -40 && m.x < w + pad * 2 + 40 && m.y < h + pad * 2 + 40; }, press = () => { if (still()) return; for (let i = 0; i < 16; i++) { const a = A[Math.floor(Math.random() * A.length)], k = 120 + Math.random() * 170; drops.push({ x: a.px, y: a.py, vx: a.nx * k + (Math.random() - .5) * 120, vy: a.ny * k + (Math.random() - .5) * 90, r: 3 + Math.random() * 5, t: 0 }); } };
  addEventListener('pointermove', move); button.addEventListener('click', press);
  const paint = (t, dt) => {
    const focus = button.matches(':focus-visible'), go = m.near || focus ? 1 : 0; m.on += (go - m.on) * damp(7, dt); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, c.width, c.height); s.setTransform(d, 0, 0, d, 0, 0); s.clearRect(0, 0, c.width, c.height); x.fillStyle = ink; x.beginPath(); x.roundRect(pad - 3, pad - 3, w + 6, h + 6, 16); x.fill();
    const tx = focus && !m.near ? pad + w / 2 + Math.cos(t * 1.4) * w * .7 : m.x, ty = focus && !m.near ? pad + h / 2 + Math.sin(t * 1.4) * h * 1.3 : m.y;
    for (const a of A) {
      const dx = tx - a.px, dy = ty - a.py, L = Math.hypot(dx, dy) || 1, face = clamp((dx * a.nx + dy * a.ny) / L), want = 5 + Math.sin(t * 1.6 + a.s) * 3 + m.on * (9 + Math.sin(t * 3.1 + a.s * 2) * 6 + face ** 1.2 * (.3 + .7 * Math.abs(Math.sin(a.s * 5.3))) * Math.min(128, L * .98 + 12) * Math.exp(-Math.max(0, L - 135) / 70)); a.v += ((want - a.l) * 90 - a.v * 8) * dt; a.l = clamp(a.l + a.v * dt, 0, pad - 16);
      const pull = m.on * face * (.34 + .3 * Math.abs(Math.sin(a.s * 2.9))), ex = a.nx * (1 - pull) + dx / L * pull, ey = a.ny * (1 - pull) + dy / L * pull, curl = Math.sin(t * 2 + a.s) * .22; let gx, gy;
      for (let i = 0; i <= 16; i++) { const k = i / 16, q = k * a.l, cx = a.px + (ex - ey * curl * k) * q, cy = a.py + (ey + ex * curl * k) * q; x.beginPath(); x.arc(cx, cy, a.r * (1.25 - k * 1.02) + 2.9, 0, 7); x.fill(); if (i === 6) { gx = cx; gy = cy; } }
      if (a.l > 22) { s.strokeStyle = `rgb(255 255 255/${clamp((a.l - 22) / 50) * .55})`; s.lineWidth = 1.3; s.lineCap = 'round'; s.beginPath(); s.moveTo(gx - 1.6 - ex * 5, gy - 1.8 - ey * 5); s.lineTo(gx - 1.6 + ex * 5, gy - 1.8 + ey * 5); s.stroke(); }
    }
    drops = drops.filter(o => o.t < 1.1); for (const o of drops) { o.t += dt; const hx = clamp(o.x, pad, pad + w) - o.x, hy = clamp(o.y, pad, pad + h) - o.y; o.vx += hx * 22 * dt * (o.t > .2 ? 3 : .4); o.vy += hy * 22 * dt * (o.t > .2 ? 3 : .4); o.vx *= Math.exp(-2.4 * dt); o.vy *= Math.exp(-2.4 * dt); o.x += o.vx * dt; o.y += o.vy * dt; x.beginPath(); x.arc(o.x, o.y, o.r + 2, 0, 7); x.fill(); }
  };
  size(); paint(1, 1 / 60); const stop = still() ? () => {} : loop(wrap, (dt, t) => paint(t, dt));
  return { destroy() { stop(); ro.disconnect(); removeEventListener('pointermove', move); button.removeEventListener('click', press); wrap.replaceWith(button); } };
}

// 4. Spiral gallery. Drag, arrow keys or buttons turn it. The page's own scrolling is never taken over
export function spiralGallery(el, { items, angle = 42, rise = 54 }) {
  const ring = make('div', { className: 'sp-ring' }), name = make('p', { className: 'sp-name' }); const n = items.length;
  const cards = items.map((it, i) => { const b = make('button', { type: 'button', className: 'sp-card', ariaLabel: `Show ${it.title}` }, make('img', { src: it.src, alt: it.alt || '', draggable: false })); b.onclick = () => { if (moved < 6) { auto = false; go(i); } }; return b; });
  const nav = (t, s) => { const b = make('button', { type: 'button', className: 'sp-nav', textContent: t }); b.onclick = () => { auto = false; goal = Math.round(goal) + s; say(); }; return b; };
  let goal = 0, pos = -3, auto = !still(), down = null, moved = 0, said = -1; const wrapTo = v => { v = ((v % n) + n) % n; return v > n / 2 ? v - n : v; }, go = i => { goal += wrapTo(i - goal); say(); }, say = () => { const i = ((Math.round(pos) % n) + n) % n; if (i !== said) { said = i; name.textContent = items[i].title; } };
  ring.append(...cards); el.classList.add('sp'); el.append(ring, make('div', { className: 'sp-bar' }, nav('Previous', -1), name, nav('Next', 1))); say();
  const place = () => { const R = Math.min(360, el.clientWidth * .36), cw = Math.min(260, el.clientWidth * .5); cards.forEach((c, i) => { const q = wrapTo(i - pos), far = Math.abs(q), front = Math.cos(q * angle * Math.PI / 180); c.style.width = cw + 'px'; c.style.transform = `translate(-50%,-50%) translateZ(${-R}px) rotateY(${q * angle}deg) translate3d(0,${q * rise}px,${R}px)`; c.style.filter = `brightness(${(.42 + .58 * clamp(front * .7 + .4)).toFixed(2)})`; c.style.opacity = clamp((n / 2 - far) * 1.6).toFixed(2); c.tabIndex = far < 1.6 ? 0 : -1; }); };
  const key = e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { auto = false; goal = Math.round(goal) + s; say(); e.preventDefault(); } }, pd = e => { down = { x: e.clientX, g: goal }; moved = 0; auto = false; }, pm = e => { if (!down) return; const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx)); goal = down.g - dx / 170; }, pu = () => { if (down) { down = null; if (moved >= 6) { goal = Math.round(goal); say(); } } };
  el.addEventListener('keydown', key); ring.addEventListener('pointerdown', pd); addEventListener('pointermove', pm); addEventListener('pointerup', pu); addEventListener('pointercancel', pu);
  if (still()) { pos = goal; } place(); const stop = loop(el, dt => { if (auto) goal += dt * .28; const d = goal - pos; if (Math.abs(d) < .0005) return; pos += still() ? d : d * damp(5, dt); place(); say(); });
  return { destroy() { stop(); removeEventListener('pointermove', pm); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pu); el.removeEventListener('keydown', key); el.replaceChildren(); el.classList.remove('sp'); } };
}

// 5. Particle portrait. Brightness becomes dot size. setImage() swaps the picture and the dots travel
export async function particlePortrait(el, { src, alt = '', light = '#f1e8d6', hot = '#ff7a4d', cell = 6 }) {
  const canvas = make('canvas', { className: 'fill' }); canvas.setAttribute('role', 'img'); canvas.ariaLabel = alt; el.append(canvas); const x = canvas.getContext('2d'), p = track(el); let img = await load(src), P = [], w = 1, h = 1, d = 1;
  const sample = () => { const step = Math.max(4, Math.min(cell, w / 90)), cols = Math.floor(w / step), rows = Math.floor(h / step), o = make('canvas', { width: cols, height: rows }), k = o.getContext('2d', { willReadFrequently: true }), s = Math.min(cols / img.width, rows / img.height), iw = img.width * s, ih = img.height * s; k.drawImage(img, (cols - iw) / 2, rows - ih, iw, ih); const D = k.getImageData(0, 0, cols, rows).data, T = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const q = (j * cols + i) * 4, l = (D[q] * .3 + D[q + 1] * .59 + D[q + 2] * .11) / 255 * (D[q + 3] / 255); if (l > .07) T.push([(i + .5) * step, (j + .5) * step, .5 + l ** 1.25 * step * .9]); } for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; }
    P = T.map(([a, b, r], i) => { const o = P[i] || { x: still() ? a : Math.random() * w, y: still() ? b : Math.random() * h, vx: 0, vy: 0, r: 0 }; o.a = a; o.b = b; o.R = r; o.k = 26 + Math.random() * 30; if (still()) { o.x = a; o.y = b; o.r = r; } return o; }); };
  const draw = () => { x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); for (const fast of [0, 1]) { x.fillStyle = fast ? hot : light; for (const o of P) if ((o.vx * o.vx + o.vy * o.vy > 5200) == fast) x.fillRect(o.x - o.r / 2, o.y - o.r / 2, o.r, o.r); } };
  const unfit = fit(el, canvas, (a, b, c) => { w = a; h = b; d = c; sample(); draw(); });
  const stop = loop(el, (dt, t) => { if (still()) return; if (t > 3) p.step(t); const mx = p.x * w, my = p.y * h, R = Math.min(w, h) * .11, on = p.in; for (const o of P) { let ax = (o.a - o.x) * o.k, ay = (o.b - o.y) * o.k; if (on) { const ex = o.x - mx, ey = o.y - my, q = ex * ex + ey * ey; if (q < R * R) { const l = Math.sqrt(q) || 1, f = (1 - l / R) * 5200; ax += ex / l * f; ay += ey / l * f; } } const c = Math.exp(-7.5 * dt); o.vx = (o.vx + ax * dt) * c; o.vy = (o.vy + ay * dt) * c; o.x += o.vx * dt; o.y += o.vy * dt; o.r += (o.R - o.r) * damp(4, dt); } draw(); });
  return { async setImage(s) { img = await load(s); sample(); if (still()) draw(); }, destroy() { stop(); unfit(); p.off(); el.replaceChildren(); } };
}

// 6. Image accordion. Panels slide over each other, so only transform animates and nothing reflows
export function imageAccordion(el, { items, open = 0 }) {
  el.classList.add('ac'); let cur = open; const panels = items.map((it, i) => { const b = make('button', { type: 'button', className: 'ac-panel' }, make('img', { src: it.src, alt: '' }), make('span', { className: 'ac-text' }, make('b', { textContent: it.title }), make('span', { textContent: it.text }))); b.onclick = b.onfocus = () => set(i); b.onpointerenter = e => { if (e.pointerType === 'mouse') set(i); }; return b; }); el.append(...panels);
  const lay = () => { const tall = el.clientWidth < 620, L = tall ? el.clientHeight : el.clientWidth, n = panels.length, shut = Math.max(tall ? 56 : 64, L * .085), big = L - shut * (n - 1); let at = 0; panels.forEach((b, i) => { const on = i === cur, vis = on ? big : shut; b.style[tall ? 'height' : 'width'] = big + 'px'; b.style[tall ? 'width' : 'height'] = '100%'; b.style.transform = tall ? `translateY(${at}px)` : `translateX(${at}px)`; b.firstChild.style.transform = tall ? `translateY(${(vis - big) / 2}px) scale(${on ? 1 : 1.08})` : `translateX(${(vis - big) / 2}px) scale(${on ? 1 : 1.08})`; b.style.zIndex = i; b.ariaExpanded = on; at += vis; }); }, set = i => { if (i !== cur) { cur = i; lay(); } };
  const ro = new ResizeObserver(lay); ro.observe(el); lay(); return { destroy() { ro.disconnect(); el.replaceChildren(); el.classList.remove('ac'); } };
}

// 7. ASCII animation from a strip of frames laid side by side (or swap in a <video> or canvas)
export async function asciiStrip(el, { src, frames, alt = '', fps = 10, ink = '#e9e2d2', accent = '#ff7a4d', ramp = ' .,:;-~+=*?%#@' }) {
  const img = await load(src), canvas = make('canvas', { className: 'fill' }); canvas.setAttribute('role', 'img'); canvas.ariaLabel = alt; el.append(canvas); const x = canvas.getContext('2d'), p = track(el), fw = img.width / frames, o = make('canvas'), k = o.getContext('2d', { willReadFrequently: true }); let w = 1, h = 1, d = 1, fs = 10, cw = 6, cols = 1, rows = 1, lead = '';
  const draw = (f, t) => { const iw = Math.round(rows * fs / cw * fw / img.height), a = Math.floor(f) % frames, b = (a + 1) % frames, ox = Math.round((cols - iw) / 2); k.globalAlpha = 1; k.fillStyle = '#000'; k.fillRect(0, 0, cols, rows); k.drawImage(img, a * fw, 0, fw, img.height, ox, 0, iw, rows); k.globalAlpha = f % 1; k.drawImage(img, b * fw, 0, fw, img.height, ox, 0, iw, rows); const D = k.getImageData(0, 0, cols, rows).data;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.font = `500 ${fs}px ui-monospace,Menlo,Consolas,monospace`; x.textBaseline = 'top'; const mx = p.x * w / cw, my = p.y * h / fs, R = 11;
    for (let j = 0; j < rows; j++) { let base = '', lit = ''; for (let i = 0; i < cols; i++) { const l = D[(j * cols + i) * 4] / 255, q = Math.hypot((i - mx) * cw / fs, j - my), near = p.in && q < R; let g = ramp[Math.min(ramp.length - 1, Math.floor(l ** .9 * ramp.length))]; if (near && l > .06) g = Math.random() < .25 ? '01'[(i + j + Math.floor(t * 9)) % 2] : g; base += near ? ' ' : g; lit += near ? g : ' '; } x.fillStyle = ink; x.fillText(base, 0, j * fs); if (lit.trim()) { x.fillStyle = accent; x.fillText(lit, 0, j * fs); } } };
  const unfit = fit(el, canvas, (a, b, c) => { w = a; h = b; d = c; fs = clamp(h / 62, 7, 13); x.font = `500 ${fs}px ui-monospace,Menlo,Consolas,monospace`; cw = x.measureText('M').width; cols = Math.ceil(w / cw); rows = Math.ceil(h / fs); o.width = cols; o.height = rows; draw(0, 0); });
  let acc = 0; const stop = loop(el, (dt, t) => { if (still()) return; p.step(t); acc += dt; if (acc < 1 / 24) return; acc = 0; draw(t * fps % frames, t); });
  return { destroy() { stop(); unfit(); p.off(); el.replaceChildren(); } };
}

// 8. 3D parallax. Real depth from CSS perspective; the heading sits between layers
export function parallax(el, { title, palette = ['#f4b183', '#e58a5c', '#b9583f', '#7c3b38', '#472a30', '#231a20'], sky = ['#f8d9b0', '#f3a26d'], sun = '#fff1d6' }) {
  el.classList.add('px'); el.style.background = `linear-gradient(${sky[0]},${sky[1]} 70%)`; const scene = make('div', { className: 'px-scene' }); el.append(scene); const r = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, N = palette.length, layers = [];
  const add = (node, z) => { node.classList.add('px-layer'); scene.append(node); layers.push([node, z]); };
  const disc = make('div'); disc.innerHTML = `<i style="background:${sun}"></i>`; disc.className = 'px-sun'; add(disc, -900);
  palette.forEach((c, k) => { const base = 255 + k * 92, amp = 150 - k * 15; let pts = []; for (let i = 0; i <= 96; i++) { const u = i / 96 * 1600; let y = 0; for (let o = 0; o < 4; o++) { const q = u / (420 / 2 ** o) + k * 9, a = Math.floor(q), f = q - a, s = f * f * (3 - 2 * f); y += (r(a, k * 5 + o) * (1 - s) + r(a + 1, k * 5 + o) * s) / 2 ** o; } pts.push([u, base - (y / 1.9 - .35) * amp * 1.7]); } let d = 'M0 1300L' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'L1600 1300Z'; if (k > 2) for (let i = 0; i < 96; i++) if (r(i, k + 40) > .38 && r(Math.floor(i / 7), k + 60) > .3) { const [a, b] = pts[i], s = (10 + r(i, k + 50) * 16) * (1 + (k - 3) * .75); d += `M${a - s * .36} ${b + 6}L${a} ${b - s * 2}L${a + s * .36} ${b + 6}Z`; }
    const v = make('div'); v.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" overflow="visible" aria-hidden="true"><path fill="${c}" d="${d}"/></svg>`; if (k === 2 && title) { const t = make('h2', { textContent: title }); const box = make('div', { className: 'px-title' }, t); add(box, -430); } add(v, -760 + k * 165); });
  const P = 1000, p = track(el); let cx = 0, cy = 0; const draw = () => { for (const [n, z] of layers) n.style.transform = `translate3d(${(-cx * (z + 900) * .1).toFixed(2)}px,${(-cy * (z + 900) * .045).toFixed(2)}px,${z}px) scale(${((P - z) / P * 1.06).toFixed(4)})`; scene.style.transform = `rotateY(${(cx * 2.4).toFixed(3)}deg) rotateX(${(-cy * 1.4).toFixed(3)}deg)`; }; draw();
  const stop = loop(el, (dt, t) => { if (still()) return; p.step(t * .6); const a = damp(4, dt), gx = p.in ? (p.x - .5) * 2 : 0, gy = p.in ? (p.y - .5) * 2 : 0; cx += (gx - cx) * a; cy += (gy - cy) * a; draw(); });
  return { destroy() { stop(); p.off(); el.replaceChildren(); el.classList.remove('px'); el.style.background = ''; } };
}

// 9. Dither explosion. Every black pixel of a 1-bit picture is a particle. Press to blow it apart; it rebuilds as the next picture
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
export async function ditherExplosion(el, { images, ink = [29, 35, 33], paper = [233, 228, 216], hot = [200, 73, 43], width = 300 }) {
  const pics = await Promise.all(images.map(i => load(i.src))), canvas = make('canvas', { className: 'fill px1' }), btn = make('button', { type: 'button', className: 'fill dx', ariaLabel: 'Blow the picture apart and show the next one' }, canvas); el.append(btn); const x = canvas.getContext('2d'); let W = 1, H = 1, im, out, n = 0, X, Y, VX, VY, TX, TY, hotN = 0, phase = 'hold', clock = 0, idx = 0;
  const P32 = c => (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0], bits = i => { const o = make('canvas', { width: W, height: H }), k = o.getContext('2d', { willReadFrequently: true }); cover(k, pics[i], W, H); const D = k.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); let lo = 1, hi = 0; for (let q = 0; q < L.length; q++) { const v = L[q] = (D[q * 4] * .3 + D[q * 4 + 1] * .59 + D[q * 4 + 2] * .11) / 255; if (v < lo) lo = v; if (v > hi) hi = v; } const R = []; for (let q = 0; q < L.length; q++) { const a = q % W, b = (q / W) | 0; if (((L[q] - lo) / (hi - lo || 1)) ** .8 < (BAYER[(b & 7) * 8 + (a & 7)] + .5) / 64) R.push(q); } return R; };
  const aim = (i, jump) => { const R = bits(i), m = Math.max(R.length, 1), old = X ? [X, Y, VX, VY, n] : null; for (let a = R.length - 1; a > 0; a--) { const b = (Math.random() * (a + 1)) | 0;[R[a], R[b]] = [R[b], R[a]]; } n = m; X = new Float32Array(n); Y = new Float32Array(n); VX = new Float32Array(n); VY = new Float32Array(n); TX = new Float32Array(n); TY = new Float32Array(n); for (let a = 0; a < n; a++) { TX[a] = R[a] % W; TY[a] = (R[a] / W) | 0; if (old && !jump) { const s = a % old[4]; X[a] = old[0][s]; Y[a] = old[1][s]; VX[a] = old[2][s]; VY[a] = old[3][s]; } else { X[a] = TX[a]; Y[a] = TY[a]; } } };
  const draw = () => { const A = P32(ink), B = P32(hot); out.fill(P32(paper)); for (let i = 0; i < n; i++) { const a = X[i] + .5 | 0, b = Y[i] + .5 | 0; if (a >= 0 && b >= 0 && a < W && b < H) out[b * W + a] = phase !== 'hold' && VX[i] * VX[i] + VY[i] * VY[i] > 2600 ? B : A; } x.putImageData(im, 0, 0); };
  const boom = (cx, cy) => { if (still()) { idx = (idx + 1) % pics.length; aim(idx, true); draw(); return; } phase = 'out'; clock = 0; for (let i = 0; i < n; i++) { const dx = X[i] - cx, dy = Y[i] - cy, l = Math.hypot(dx, dy) || 1, f = (60 + Math.random() * 210) * Math.exp(-l / (W * .42)) + 18 * Math.random(), a = (Math.random() - .5) * .9, c = Math.cos(a), s = Math.sin(a); VX[i] += (dx * c - dy * s) / l * f; VY[i] += (dx * s + dy * c) / l * f - 18; } };
  btn.onclick = e => { const r = btn.getBoundingClientRect(), k = e.detail === 0; boom(k ? W / 2 : (e.clientX - r.left) / r.width * W, k ? H / 2 : (e.clientY - r.top) / r.height * H); };
  const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); W = canvas.width = Math.round(Math.min(width, r.width / 2)); H = canvas.height = Math.max(1, Math.round(W * r.height / r.width)); im = x.createImageData(W, H); out = new Uint32Array(im.data.buffer); phase = 'hold'; aim(idx, true); draw(); }); ro.observe(el); let first = true;
  const stop = loop(el, (dt, t) => { if (first && t > 1.2) { first = false; if (phase === 'hold' && !still()) boom(W * .5, H * .55); } if (phase === 'hold') return; clock += dt; if (phase === 'out' && clock > .95) { phase = 'in'; clock = 0; idx = (idx + 1) % pics.length; aim(idx); } const inn = phase === 'in', k = inn ? 10 + clock * 46 : 0, c = Math.exp(-(inn ? 7.5 : 1.5) * dt); for (let i = 0; i < n; i++) { if (inn) { VX[i] += (TX[i] - X[i]) * k * dt; VY[i] += (TY[i] - Y[i]) * k * dt; } else VY[i] += 70 * dt; VX[i] *= c; VY[i] *= c; X[i] += VX[i] * dt; Y[i] += VY[i] * dt; } if (inn && clock > 2.6) { phase = 'hold'; X.set(TX); Y.set(TY); } draw(); });
  return { boom: () => boom(W / 2, H / 2), destroy() { stop(); ro.disconnect(); el.replaceChildren(); } };
}
