// Serves both prototypes from ONE origin so they share the same mock database (browser localStorage is per origin).
//   npm run demo    then open http://localhost:5180/  (Tenant Admin at /admin/, booking app at /booking/)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const apps = { '/admin': join(root, 'tenant-admin', 'dist'), '/booking': join(root, 'booking-app', 'dist') };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const port = Number(process.env.PORT ?? 5180);

const home = `<!doctype html><meta charset=utf-8><title>Cowos prototypes</title><body style="font:16px system-ui;max-width:520px;margin:48px auto;padding:0 16px">
<h1>Cowos prototypes</h1><p>Both apps share one mock database in this browser.</p>
<p><a href="/admin/">Tenant Admin</a> (sign in as Suresh, see the demo accounts box)</p>
<p><a href="/booking/">Booking app</a> (customer: 98480 11223, code 123456)</p></body>`;

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x');
  const base = Object.keys(apps).find((b) => url.pathname === b || url.pathname.startsWith(b + '/'));
  if (!base) { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(home); }
  if (url.pathname === base) { res.writeHead(302, { location: base + '/' }); return res.end(); }
  let rel = normalize(url.pathname.slice(base.length));
  while (rel.startsWith('/') || rel.startsWith(String.fromCharCode(92))) rel = rel.slice(1);
  const file = join(apps[base], rel === '' ? 'index.html' : rel);
  if (!file.startsWith(apps[base])) { res.writeHead(403); return res.end(); }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, () => console.log(`Prototypes on http://localhost:${port}/`));
