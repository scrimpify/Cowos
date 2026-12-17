// Serves every prototype from ONE origin so they share the same mock database (browser localStorage is per origin).
//   npm run demo    then open http://localhost:5180/
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apps as dirs, home } from './demo-home.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const apps = Object.fromEntries(Object.entries(dirs).map(([base, dir]) => [base, join(root, dir, 'dist')]));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2' };
const port = Number(process.env.PORT ?? 5180);

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x');
  const base = Object.keys(apps).find((b) => url.pathname === b || url.pathname.startsWith(b + '/'));
  if (!base) { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(home); }
  if (url.pathname === base) { res.writeHead(302, { location: base + '/' }); return res.end(); }
  let rel = normalize(decodeURIComponent(url.pathname.slice(base.length)));
  while (rel.startsWith('/') || rel.startsWith(String.fromCharCode(92))) rel = rel.slice(1);
  const file = join(apps[base], rel === '' ? 'index.html' : rel);
  if (!file.startsWith(apps[base])) { res.writeHead(403); return res.end(); }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, () => console.log(`Prototypes on http://localhost:${port}/`));
