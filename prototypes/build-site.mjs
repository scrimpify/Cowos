// Builds every prototype into one static site for Vercel: / (start page), /admin/ (Tenant Admin), /booking/ (booking app),
// /site/ (tenant website), /marketing/ (Cowos marketing site), /ops/ (Super Admin).
// One origin, so all apps share the same mock database in the browser. Run after `npm run build:demo`.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apps, home } from './demo-home.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = join(root, 'site');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const [base, dir] of Object.entries(apps)) await cp(join(root, dir, 'dist'), join(out, base.slice(1)), { recursive: true });
await writeFile(join(out, 'index.html'), home);
console.log(`Site ready in ${out}`);
