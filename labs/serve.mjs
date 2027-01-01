// Opens the labs on this computer only. node serve.mjs [port]
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize, sep } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url)), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg' };
let port = Number(process.argv[2]) || 4173, tries = 0;
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = normalize(join(root, p.endsWith('/') ? p + 'index.html' : p)); if (!f.startsWith(normalize(root.endsWith(sep) ? root : root + sep)) || !types[extname(f)]) throw 0; const b = await readFile(f); r.writeHead(200, { 'content-type': types[extname(f)], 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end('Not found'); } });
server.on('error', e => { if (e.code === 'EADDRINUSE' && tries++ < 10) server.listen(++port, '127.0.0.1'); else { console.error(e.message); process.exit(1); } });
server.on('listening', () => console.log(`UI Studio labs: http://localhost:${port}`)); server.listen(port, '127.0.0.1');
