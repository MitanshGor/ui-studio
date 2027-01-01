// Interface motion, no dependencies. One spring and one list animator drive everything, so any movement can be reversed halfway.
// Every function takes existing accessible markup and returns { destroy } or a small controller.
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---- the engine: keeps its position and speed when the target changes
const active = new Set(); let raf = 0, last = 0;
const frame = now => { const dt = Math.min((now - last) / 1000 || 1 / 60, 1 / 30); last = now; for (const s of [...active]) s.tick(dt); raf = active.size ? requestAnimationFrame(frame) : 0; };
const wake = s => { active.add(s); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
// values: array of numbers. stiffness 300 to 700 for interface work; bounce 0 is smooth, .2 is lively
export function spring(values, apply, { stiffness = 420, bounce = 0, done } = {}) {
  const x = [...values], v = x.map(() => 0), to = [...values], c = 2 * Math.sqrt(stiffness) * (1 - bounce);
  const s = {
    x, v, to,
    set(next, { jump = false, velocity } = {}) { next.forEach((n, i) => { to[i] = n; if (velocity) v[i] = velocity[i]; if (jump || still()) { x[i] = n; v[i] = 0; } }); if (jump || still()) { active.delete(s); apply(x); if (!jump) done?.(); } else wake(s); },
    tick(dt) { let rest = true; for (let n = 0; n < 4; n++) for (let i = 0; i < x.length; i++) { const h = dt / 4; v[i] += ((to[i] - x[i]) * stiffness - v[i] * c) * h; x[i] += v[i] * h; } for (let i = 0; i < x.length; i++) if (Math.abs(to[i] - x[i]) > .01 || Math.abs(v[i]) > .05) rest = false; if (rest) { x.forEach((_, i) => { x[i] = to[i]; v[i] = 0; }); active.delete(s); } apply(x); if (rest) done?.(); },
    stop() { active.delete(s); },
  }; return s;
}
// Animates a list after any change: sort, filter, insert, remove, reorder. Call it again mid-flight and it carries on from where things are
const moving = new WeakMap();
export function flip(list, change, { skip, stiffness = 380, bounce = .08 } = {}) {
  const was = new Map([...list.children].map(e => [e, e.getBoundingClientRect()])); change();
  for (const e of list.children) { if (e === skip) continue; const a = was.get(e), m = moving.get(e); const t = e.style.transform; e.style.transform = ''; const b = e.getBoundingClientRect(); e.style.transform = t; if (!a) continue; const dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) continue;
    const s = m || spring([0, 0], ([x, y]) => { e.style.transform = Math.abs(x) + Math.abs(y) < .01 ? '' : `translate(${x}px,${y}px)`; }, { stiffness, bounce }); moving.set(e, s); s.x[0] = dx; s.x[1] = dy; e.style.transform = `translate(${dx}px,${dy}px)`; s.set([0, 0]); }
}

// 1. Button press is CSS only: see .press in micro.css

// 2. Tabs. A coloured copy of the row is revealed through a moving window, so the text changes colour exactly at the edge
export function tabs(root) {
  const row = root.querySelector('[role=tablist]'), all = [...row.querySelectorAll('[role=tab]')], copy = row.cloneNode(true); copy.removeAttribute('role'); copy.removeAttribute('aria-label'); copy.className += ' tabs-on'; copy.ariaHidden = 'true'; copy.inert = true; copy.querySelectorAll('*').forEach(e => { e.removeAttribute('id'); e.removeAttribute('role'); e.removeAttribute('aria-controls'); e.tabIndex = -1; }); row.after(copy);
  const s = spring([0, 0], ([l, r]) => { copy.style.clipPath = `inset(0 ${r.toFixed(2)}px 0 ${l.toFixed(2)}px round 8px)`; }, { stiffness: 620 }); const at = t => { const l = t.offsetLeft; return [l, row.offsetWidth - l - t.offsetWidth]; };
  const pick = (t, jump) => { const from = all.findIndex(x => x.ariaSelected === 'true'), to = all.indexOf(t); all.forEach(x => { const on = x === t; x.ariaSelected = on; x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) { p.hidden = !on; if (on && !jump && from !== to) slideIn(p, to > from ? 1 : -1, 12); } }); s.set(at(t), { jump }); };
  const click = e => { const t = e.target.closest('[role=tab]'); if (t) pick(t); }, key = e => { const i = all.indexOf(document.activeElement), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key]; if (n === undefined || i < 0) return; e.preventDefault(); const t = all[(n + all.length) % all.length]; t.focus(); pick(t); };
  row.addEventListener('click', click); row.addEventListener('keydown', key); const ro = new ResizeObserver(() => pick(all.find(x => x.ariaSelected === 'true') || all[0], true)); ro.observe(row);
  return { destroy() { s.stop(); ro.disconnect(); copy.remove(); row.removeEventListener('click', click); row.removeEventListener('keydown', key); } };
}
const slideIn = (el, dir, px = 24) => { if (!still()) el.animate([{ opacity: 0, transform: `translateX(${dir * px}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' }); };

// 3. Number counting. Each digit rolls on its own; change the value as often as you like
export function counter(el, { value = 0, format = {}, locale } = {}) {
  const nf = new Intl.NumberFormat(locale, format), box = document.createElement('span'), text = document.createElement('span'); box.className = 'count'; box.ariaHidden = 'true'; text.className = 'sr'; el.replaceChildren(text, box); let cols = [];
  const set = v => { const parts = [...nf.format(v)].reverse(); text.textContent = nf.format(v); while (cols.length > parts.length) { const c = cols.pop(); c.el.remove(); c.s?.stop(); } parts.forEach((ch, i) => { const dig = ch >= '0' && ch <= '9'; let c = cols[i]; if (!c || c.dig !== dig) { c?.el.remove(); c?.s?.stop(); const e = document.createElement('span'); e.className = dig ? 'count-d' : 'count-s'; c = { el: e, dig, pos: 0 }; if (dig) { e.innerHTML = '<span>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<i>${n}</i>`).join('') + '</span>'; c.nums = [...e.querySelectorAll('i')]; c.s = spring([0], ([p]) => c.nums.forEach((n, k) => { let q = ((k - p) % 10 + 10) % 10; if (q > 5) q -= 10; n.style.transform = `translateY(${q * 100}%)`; n.style.opacity = Math.abs(q) < 1 ? 1 : 0; }), { stiffness: 170 - Math.min(i, 5) * 14 }); c.s.set([0], { jump: true }); } cols[i] = c; box.prepend(e); if (i) box.insertBefore(e, cols[i - 1].el); } if (dig) { let d = (+ch - c.pos) % 10; const up = v >= cur; if (up && d < 0) d += 10; if (!up && d > 0) d -= 10; c.pos += d; c.s.set([c.pos]); } else c.el.textContent = ch; }); cur = v; }; let cur = -Infinity; set(value); return { set, get value() { return cur; }, destroy() { cols.forEach(c => c.s?.stop()); el.textContent = nf.format(cur); } };
}

// 4. Expanding card. The card itself grows into a real <dialog>, and can be closed while it is still opening
export function expandCard(card, dialog) {
  let from, open = false; const s = spring([0], ([k]) => { const b = size; if (!b) return; const q = 1 - k, sx = (from.width / b.width), sy = from.height / b.height, l = (b.width * (1 - sx)) / 2, t = (b.height * (1 - sy)) / 2, cx = from.left + from.width / 2 - b.left - b.width / 2, cy = from.top + from.height / 2 - b.top - b.height / 2; dialog.style.transform = q < .001 ? '' : `translate(${cx * q}px,${cy * q}px)`; dialog.style.clipPath = q < .001 ? '' : `inset(${Math.max(0, t * q)}px ${Math.max(0, l * q)}px round 12px)`; dialog.style.setProperty('--k', Math.min(1, Math.max(0, k))); }, { stiffness: 340, done() { if (!open) { dialog.close(); card.style.visibility = ''; card.focus({ preventScroll: true }); } } }); let size;
  const show = () => { open = true; if (!dialog.open) { from = card.getBoundingClientRect(); dialog.style.transform = dialog.style.clipPath = ''; dialog.showModal(); size = dialog.getBoundingClientRect(); card.style.visibility = 'hidden'; s.set([0], { jump: true }); } s.set([1]); }, hide = () => { if (!dialog.open) return; open = false; s.set([0]); }, cancel = e => { e.preventDefault(); hide(); }, back = e => { if (e.target === dialog || e.target.closest('[data-close]')) hide(); };
  card.addEventListener('click', show); dialog.addEventListener('cancel', cancel); dialog.addEventListener('click', back); return { show, hide, destroy() { s.stop(); card.removeEventListener('click', show); dialog.removeEventListener('cancel', cancel); dialog.removeEventListener('click', back); } };
}

// 5. Magnetic button. Only for a mouse; touch and keyboard users get the plain button
export function magnetic(el, { reach = 64, pull = .34 } = {}) {
  const label = el.firstElementChild, s = spring([0, 0], ([x, y]) => { el.style.transform = `translate(${x}px,${y}px)`; if (label) label.style.transform = `translate(${x * .35}px,${y * .35}px)`; }, { stiffness: 260, bounce: .28 }); let r = null;
  const move = e => { if (!fine() || still()) return; const [ox, oy] = s.x; r = el.getBoundingClientRect(); const cx = r.left - ox + r.width / 2, cy = r.top - oy + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, ex = Math.max(0, Math.abs(dx) - r.width / 2), ey = Math.max(0, Math.abs(dy) - r.height / 2), k = Math.max(0, 1 - Math.hypot(ex, ey) / reach); const to = [dx * pull * k, dy * pull * k]; if (k || s.to[0] || s.to[1]) s.set(to); }, out = () => s.set([0, 0]);
  addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', out); return { destroy() { s.stop(); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); el.style.transform = ''; } };
}

// 6. Mouse spotlight. One listener lights the edges of every card in the group
export function spotlight(group) { const move = e => { if (!fine()) return; for (const c of group.children) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); } }; group.addEventListener('pointermove', move, { passive: true }); return { destroy() { group.removeEventListener('pointermove', move); } }; }

// 7. Icon morphing. Two shapes with the same number of points; in between they blend
export const ICONS = { play: [[7, 4, 13, 8, 13, 16, 7, 20], [13, 8, 20, 12, 20, 12, 13, 16]], pause: [[6, 4, 10, 4, 10, 20, 6, 20], [14, 4, 18, 4, 18, 20, 14, 20]] };
export function morph(svg, from, to) { const P = from.map(() => svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'))), draw = ([k]) => P.forEach((p, i) => { const q = from[i].map((v, j) => v + (to[i][j] - v) * k); let d = ''; for (let j = 0; j < q.length; j += 2) d += (j ? 'L' : 'M') + q[j].toFixed(2) + ' ' + q[j + 1].toFixed(2); p.setAttribute('d', d + 'Z'); }), s = spring([0], draw, { stiffness: 520, bounce: .12 }); draw([0]); return { set: on => s.set([on ? 1 : 0]), destroy: () => s.stop() }; }

// 8. Expanding button. The wide version is already there; a moving window uncovers it, so neighbours never shift
export function expandButton(root) {
  const b = root.querySelector('[aria-expanded]'), panel = root.querySelector('[data-panel]'); const w = () => [root.offsetWidth - b.offsetWidth], s = spring([0], ([k]) => { root.style.clipPath = `inset(0 ${(w()[0] * (1 - k)).toFixed(2)}px 0 0 round 8px)`; panel.style.transform = `translateX(${(1 - k) * -16}px)`; }, { stiffness: 480, bounce: .06 }); const set = on => { b.ariaExpanded = on; panel.inert = !on; root.classList.toggle('open', on); s.set([on ? 1 : 0]); };
  const click = () => set(b.ariaExpanded !== 'true'), key = e => { if (e.key === 'Escape' && b.ariaExpanded === 'true') { set(false); b.focus(); } }; b.addEventListener('click', click); root.addEventListener('keydown', key); panel.inert = true; s.set([0], { jump: true }); return { set, destroy() { s.stop(); b.removeEventListener('click', click); root.removeEventListener('keydown', key); } };
}

// 9. Slide direction. Forward comes from the right, back from the left. The reader always knows which way they went
export function steps(root, { onchange } = {}) {
  const track = root.querySelector('[data-track]'), pages = [...track.children]; let i = 0; const s = spring([0], ([p]) => pages.forEach((e, k) => { const q = k - p; e.style.transform = `translateX(${(q * 100).toFixed(3)}%)`; e.style.visibility = Math.abs(q) < .999 ? 'visible' : 'hidden'; }), { stiffness: 300 });
  const go = n => { i = Math.min(pages.length - 1, Math.max(0, n)); pages.forEach((e, k) => { e.inert = k !== i; }); s.set([i]); onchange?.(i, pages.length); }; s.set([0], { jump: true }); go(0); return { next: () => go(i + 1), back: () => go(i - 1), go, destroy: () => s.stop() };
}

// 10. Animated sorting
export const sortList = (list, compare) => flip(list, () => list.append(...[...list.children].sort(compare)));

// 11. Drag and drop reordering, with the same thing on the keyboard: Space lifts, arrows move, Space drops, Escape puts back
export function reorder(list, { say = () => {}, onchange, name = e => e.dataset.name || e.textContent.trim() } = {}) {
  let d = null, k = null, busy = false; const grab = e => e.target.closest('[data-grip]'), idx = e => [...list.children].indexOf(e), swap = (item, to) => { const o = list.children[to], after = to > idx(item); flip(list, () => o[after ? 'after' : 'before'](item), { skip: item }); };
  const down = e => { const g = grab(e); if (!g || e.button) return; const item = g.closest('li'); moving.get(item)?.stop(); const [ox, oy] = d?.item === item ? d.s.x : [0, 0]; d = { item, y: e.clientY, x: e.clientX, top: item.offsetTop, id: e.pointerId, vy: 0, t: e.timeStamp, ly: e.clientY, s: spring([ox, oy], ([x, y]) => { item.style.transform = `translate(${x}px,${y}px)`; }, { stiffness: 460, bounce: .1, done() { item.style.transform = ''; item.classList.remove('drop'); } }) }; g.setPointerCapture(e.pointerId); item.classList.add('lift'); };
  const move = e => { if (!d || e.pointerId !== d.id) return; const dt = (e.timeStamp - d.t) / 1000 || .016; d.vy = (e.clientY - d.ly) / dt; d.ly = e.clientY; d.t = e.timeStamp; const want = e.clientY - d.y + d.top, mid = want + d.item.offsetHeight / 2; for (const o of list.children) { if (o === d.item) continue; const m = o.offsetTop + o.offsetHeight / 2, a = idx(o), b = idx(d.item); if ((a < b && mid < m + 4) || (a > b && mid > m - 4)) { swap(d.item, a); break; } } d.s.set([(e.clientX - d.x) * .12, want - d.item.offsetTop], { jump: true }); };
  const up = e => { if (!d || e.pointerId !== d.id) return; const { item, s, vy } = d; item.classList.remove('lift'); item.classList.add('drop'); s.set([0, 0], { velocity: [0, Math.max(-900, Math.min(900, vy * .3))] }); d = null; say(`${name(item)} is now ${idx(item) + 1} of ${list.children.length}`); onchange?.([...list.children]); };
  const key = e => { const g = grab(e); if (!g) return; const item = g.closest('li'), n = list.children.length; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (k) { k = null; item.classList.remove('lift'); say(`Dropped. ${name(item)} is ${idx(item) + 1} of ${n}`); onchange?.([...list.children]); } else { k = { at: idx(item) }; item.classList.add('lift'); say(`${name(item)} lifted. Use the arrow keys to move it`); } } else if (k && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); const to = idx(item) + (e.key === 'ArrowUp' ? -1 : 1); if (to < 0 || to >= n) return; const o = list.children[to]; busy = true; flip(list, () => o[to > idx(item) ? 'after' : 'before'](item)); g.focus(); busy = false; say(`${to + 1} of ${n}`); } else if (k && e.key === 'Escape') { if (idx(item) !== k.at) { const o = list.children[k.at], at = k.at; busy = true; flip(list, () => o[at > idx(item) ? 'after' : 'before'](item)); busy = false; } k = null; item.classList.remove('lift'); g.focus(); say('Put back'); } }, blur = e => { if (k && !busy && grab(e) && !list.contains(e.relatedTarget)) { k = null; list.querySelector('.lift')?.classList.remove('lift'); } };
  for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['focusout', blur]]) list.addEventListener(n, f); return { destroy() { for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['focusout', blur]]) list.removeEventListener(n, f); } };
}

// 12. Interruptible movement is the spring above: call set() at any moment

// 13. Animated undo. The row leaves, the list closes up, and Undo brings it back to the same place from the same side
export function undoable(list, toast, { ms = 6000, onremove } = {}) {
  const text = toast.querySelector('[data-text]'), btn = toast.querySelector('button'), ring = toast.querySelector('circle'); let gone = null, left = 0, t0 = 0, timer = 0, anim; const t = spring([1], ([k]) => { toast.style.transform = `translateY(${k * 120}%)`; toast.style.visibility = k > .98 ? 'hidden' : 'visible'; }, { stiffness: 380, bounce: .1 }); t.set([1], { jump: true }); toast.inert = true;
  const run = () => { t0 = performance.now(); clearTimeout(timer); timer = setTimeout(finish, left); anim?.play(); }, hold = () => { if (!gone) return; clearTimeout(timer); left -= performance.now() - t0; anim?.pause(); }, finish = () => { clearTimeout(timer); if (gone) onremove?.(gone.item); gone = null; toast.inert = true; t.set([1]); };
  const remove = item => { if (gone) finish(); const next = item.nextElementSibling, r = item.getBoundingClientRect(), p = list.getBoundingClientRect(), ghost = item.cloneNode(true); ghost.ariaHidden = 'true'; ghost.inert = true; ghost.style.cssText = `position:absolute;left:${r.left - p.left}px;top:${r.top - p.top}px;width:${r.width}px;margin:0;pointer-events:none`; const focus = next || item.previousElementSibling; flip(list, () => item.remove()); if (!still()) { const h = document.createElement('div'); h.append(ghost); h.style.cssText = 'position:absolute;inset:0;pointer-events:none;list-style:none'; list.parentElement.append(h); ghost.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(48px)', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' }).onfinish = () => h.remove(); } gone = { item, next }; text.textContent = `${item.dataset.name} deleted`; toast.inert = false; t.set([0]); left = ms; anim?.cancel(); anim = ring?.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: ms, fill: 'forwards' }); run(); (focus?.querySelector('button') || btn).focus({ preventScroll: true }); };
  const undo = () => { if (!gone) return; const { item, next } = gone; gone = null; clearTimeout(timer); flip(list, () => next?.isConnected ? next.before(item) : list.append(item)); if (!still()) item.animate([{ transform: 'translateX(48px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' }); toast.inert = true; t.set([1]); item.querySelector('button')?.focus({ preventScroll: true }); };
  const click = e => { const b = e.target.closest('[data-delete]'); if (b) remove(b.closest('li')); }, key = e => { if ((e.metaKey || e.ctrlKey) && e.key === 'z' && gone && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); undo(); } }; list.addEventListener('click', click); btn.addEventListener('click', undo); addEventListener('keydown', key); for (const n of ['pointerenter', 'focusin']) toast.addEventListener(n, hold); for (const n of ['pointerleave', 'focusout']) toast.addEventListener(n, () => { if (gone) run(); });
  return { undo, destroy() { clearTimeout(timer); t.stop(); list.removeEventListener('click', click); btn.removeEventListener('click', undo); removeEventListener('keydown', key); } };
}

// 14. Pulse to confirm. One ring, once, after the work has really finished. Never as decoration or on a loop
export function pulse(el) { if (still()) return; el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)', offset: .35 }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' }); const r = document.createElement('span'); r.className = 'ring1'; r.ariaHidden = 'true'; el.append(r); r.animate([{ opacity: .7, boxShadow: '0 0 0 0 currentColor' }, { opacity: 0, boxShadow: '0 0 0 14px currentColor' }], { duration: 560, easing: 'cubic-bezier(.23,1,.32,1)' }).onfinish = () => r.remove(); }

// 15. Expand the same element. The button and the panel are one shape: a window opens from the button's size to the panel's
export function growFrom(root) {
  const b = root.querySelector('[aria-expanded]'), panel = root.querySelector('[data-panel]'); const s = spring([0], ([k]) => { const r = Math.max(0, panel.offsetWidth - b.offsetWidth) * (1 - k), t = Math.max(0, panel.offsetHeight - b.offsetHeight) * (1 - k); panel.style.clipPath = `inset(0 ${r}px ${t}px 0 round ${8 + 4 * k}px)`; panel.style.setProperty('--k', Math.min(1, Math.max(0, k))); panel.style.visibility = k < .004 ? 'hidden' : 'visible'; b.style.opacity = k < .004 ? 1 : 0; }, { stiffness: 380, bounce: .04 });
  const set = (on, focus = true) => { b.ariaExpanded = on; panel.inert = !on; s.set([on ? 1 : 0]); if (focus) { panel.style.visibility = on ? 'visible' : panel.style.visibility; (on ? panel.querySelector('button,input,a') : b)?.focus({ preventScroll: true }); } }, click = () => set(b.ariaExpanded !== 'true'), key = e => { if (e.key === 'Escape' && b.ariaExpanded === 'true') set(false); }; b.addEventListener('click', click); root.addEventListener('keydown', key); panel.inert = true; s.set([0], { jump: true });
  return { set, destroy() { s.stop(); b.removeEventListener('click', click); root.removeEventListener('keydown', key); } };
}

// 16. Rubber band. Past the end, movement gets heavier, then springs back. Only for surfaces you drag yourself; native scrolling already does this
export const rubber = (over, size, c = .55) => over * size * c / (size + c * over);
export function rubberBand(box, inner, { give = true } = {}) {
  let y = 0, d = null; const lim = () => Math.min(0, box.clientHeight - inner.offsetHeight), put = v => { inner.style.transform = `translateY(${v}px)`; }, s = spring([0], ([v]) => put(v), { stiffness: 260 }), at = raw => { const m = lim(); if (raw > 0) return give ? rubber(raw, box.clientHeight) : 0; if (raw < m) return give ? m - rubber(m - raw, box.clientHeight) : m; return raw; };
  const down = e => { if (e.button) return; s.stop(); y = s.x[0]; d = { y: e.clientY, from: y, l: e.clientY, t: e.timeStamp, v: 0 }; box.setPointerCapture(e.pointerId); }, move = e => { if (!d) return; const dt = (e.timeStamp - d.t) / 1000 || .016; d.v = (e.clientY - d.l) / dt; d.l = e.clientY; d.t = e.timeStamp; y = at(d.from + e.clientY - d.y); s.set([y], { jump: true }); }, up = () => { if (!d) return; const v = Math.max(-2400, Math.min(2400, d.v)), want = Math.max(lim(), Math.min(0, y + v * .18)); s.set([want], { velocity: [give ? v * .6 : 0] }); y = want; d = null; }, nudge = n => { const want = Math.max(lim(), Math.min(0, s.to[0] + n)); if (want === s.to[0] && give) s.set([want], { velocity: [Math.sign(n) * 420] }); else s.set([want]); }, key = e => { const n = { ArrowDown: -56, ArrowUp: 56, PageDown: -160, PageUp: 160 }[e.key]; if (n) { e.preventDefault(); nudge(n); } };
  const E = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key]]; for (const [n, f] of E) box.addEventListener(n, f); return { nudge, destroy() { s.stop(); for (const [n, f] of E) box.removeEventListener(n, f); } };
}
