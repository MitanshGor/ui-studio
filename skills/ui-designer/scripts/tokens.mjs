#!/usr/bin/env node
// Turns tokens.json (W3C design token format) into CSS variables and checks colour contrast.
//   node tokens.mjs tokens.json            check contrast and print the CSS
//   node tokens.mjs tokens.json out.css    the same, and write the CSS if out.css does not exist
// A dark value goes in "$extensions": { "dark": "#..." }. {group.name} points at another token.
import { readFileSync, writeFileSync } from 'node:fs';
const [, , file, out] = process.argv;
const stop = m => { console.error(m); process.exit(2); };
if (!file) stop('Use: node tokens.mjs tokens.json [out.css]');
let tree; try { tree = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { stop(`Could not read ${file}: ${e.message}`); }
const flat = new Map();
(function walk(node, path, type) {
  type = node.$type ?? type;
  if ('$value' in node) { flat.set(path.join('.'), { type, light: node.$value, dark: node.$extensions?.dark }); return; }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...path, k], type);
})(tree, []);
if (!flat.size) stop('No tokens found.');
const resolve = (v, mode, seen = []) => {
  const m = typeof v === 'string' && v.match(/^\{([^}]+)\}$/); if (!m) return v;
  const t = flat.get(m[1]); if (!t) stop(`Unknown token {${m[1]}}`); if (seen.includes(m[1])) stop(`Loop: ${[...seen, m[1]].join(' > ')}`);
  return resolve(mode === 'dark' ? t.dark ?? t.light : t.light, mode, [...seen, m[1]]);
};
const css = v => Array.isArray(v) ? v.map(x => typeof x === 'string' && /\s/.test(x) ? `"${x}"` : x).join(', ') : v && typeof v === 'object' ? ('hex' in v ? v.hex : 'unit' in v ? `${v.value}${v.unit}` : stop(`Unsupported value ${JSON.stringify(v)}`)) : String(v);
const name = k => `--${k.replaceAll('.', '-')}`;
const light = [...flat].map(([k, t]) => `  ${name(k)}: ${css(resolve(t.light, 'light'))};`);
const dark = [...flat].map(([k, t]) => [k, css(resolve(t.light, 'light')), css(resolve(t.dark ?? t.light, 'dark'))]).filter(([, a, b]) => a !== b).map(([k, , b]) => `${name(k)}: ${b};`);
let text = `:root {\n  color-scheme: light${dark.length ? ' dark' : ''};\n${light.join('\n')}\n}\n`;
if (dark.length) text += `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) { ${dark.join(' ')} }\n}\n:root[data-theme="dark"] { color-scheme: dark; ${dark.join(' ')} }\n:root[data-theme="light"] { color-scheme: light; }\n`;
const lum = h => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(h); if (!m) return null; const x = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]; const [r, g, b] = [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const ON = [['text', 'background', 4.5], ['text', 'surface', 4.5], ['text-secondary', 'background', 4.5], ['text-secondary', 'surface', 4.5], ['on-accent', 'accent', 4.5], ['error', 'background', 4.5], ['error', 'surface', 4.5], ['accent', 'background', 3]];
let failed = 0;
for (const mode of dark.length ? ['light', 'dark'] : ['light']) for (const [a, b, need] of ON) {
  const [x, y] = [a, b].map(k => flat.get(`color.${k}`)); if (!x || !y) continue;
  const [la, lb] = [`{color.${a}}`, `{color.${b}}`].map(r => lum(css(resolve(r, mode))));
  if (la === null || lb === null) { console.error(`SKIP ${mode}: ${a} on ${b} (only hex colours can be checked)`); continue; }
  const c = (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05), ok = c >= need; if (!ok) failed++;
  console.error(`${ok ? 'ok  ' : 'FAIL'} ${mode}: ${a} on ${b} ${(Math.floor(c * 100) / 100).toFixed(2)} (needs ${need})`);
}
if (out) { try { writeFileSync(out, text, { flag: 'wx' }); console.error(`Wrote ${out}`); } catch (e) { stop(e.code === 'EEXIST' ? `${out} exists, so nothing was written. Choose another name.` : e.message); } } else process.stdout.write(text);
process.exit(failed ? 1 : 0);
