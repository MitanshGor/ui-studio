#!/usr/bin/env node
// Checks the plugin before a pull request. Run from anywhere: node scripts/check.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), at = p => join(root, p), read = p => readFileSync(at(p), 'utf8');
const problems = [], bad = m => problems.push(m);
for (const f of ['.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', '.mcp.json', 'skills/ui-designer/assets/tokens.json']) try { JSON.parse(read(f)); } catch (e) { bad(`${f}: ${e.message}`); }
// skills: a name that matches the folder, a description, and a line in NOTICE.md
const notice = read('NOTICE.md');
for (const s of readdirSync(at('skills'))) {
  const f = `skills/${s}/SKILL.md`; if (!existsSync(at(f))) { bad(`${f} is missing`); continue; }
  const fm = read(f).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '', name = fm.match(/^name:\s*["']?([^"'\r\n]+)/m)?.[1].trim();
  if (name !== s) bad(`${f}: name is "${name}", folder is "${s}"`);
  if (!/^description:/m.test(fm)) bad(`${f}: no description`);
  if (!notice.includes(`\`${s}\``)) bad(`NOTICE.md does not say whose work "${s}" is`);
}
// labs: every item has the fields the board needs, a page that exists, and a unique id
const { CATALOG } = await import(pathToFileURL(at('labs/catalog.js'))), ids = new Set();
for (const c of CATALOG) {
  for (const k of ['id', 'type', 'src', 'name', 'where', 'cost', 'ask']) if (!c[k]) bad(`labs/catalog.js: ${c.id ?? '?'} has no "${k}"`);
  if (ids.has(c.id)) bad(`labs/catalog.js: "${c.id}" is used twice`); ids.add(c.id);
  if (c.src && !existsSync(at(`labs/${c.src.split('#')[0]}`))) bad(`labs/catalog.js: ${c.src} does not exist`);
}
// links between files in the main documents
for (const f of ['README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'CODE_OF_CONDUCT.md', 'CHANGELOG.md']) {
  const t = read(f), heads = [...t.matchAll(/^#+ (.+)$/gm)].map(m => m[1].toLowerCase().replace(/[^\w\- ]/g, '').replaceAll(' ', '-'));
  for (const [, l] of t.matchAll(/\]\(([^)\s]+)\)/g)) if (l[0] === '#' ? !heads.includes(l.slice(1)) : !/^https?:/.test(l) && !existsSync(at(l.split('#')[0]))) bad(`${f}: broken link ${l}`);
}
// keys and paths from someone's own computer
const files = execFileSync('git', ['-C', root, 'ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' }).split('\n').filter(f => f && existsSync(at(f)) && !/\.(jpe?g|png|webp|gif|woff2?)$/.test(f) && f !== 'scripts/check.mjs');
const secret = /sk-[A-Za-z0-9_-]{24,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w+|xox[bap]-\w+|AIza[\w-]{35}|PRIVATE KEY-----|\/Users\/[a-z]\w+\//;
for (const f of files) { const m = read(f).match(secret); if (m) bad(`${f}: looks like a key or a personal path (${m[0].slice(0, 8)}...)`); }
if (problems.length) { console.error(problems.map(p => `- ${p}`).join('\n')); console.error(`\n${problems.length} to fix.`); process.exit(1); }
console.log(`All good: ${readdirSync(at('skills')).length} skills, ${CATALOG.length} catalog entries, ${files.length} files checked.`);
