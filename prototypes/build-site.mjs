// Builds both prototypes into one static site for Vercel: / (start page), /admin/ (Tenant Admin), /booking/ (booking app).
// One origin, so both apps share the same mock database in the browser. Run after `npm run build:demo`.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { home } from './demo-home.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = join(root, 'site');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'tenant-admin', 'dist'), join(out, 'admin'), { recursive: true });
await cp(join(root, 'booking-app', 'dist'), join(out, 'booking'), { recursive: true });
await writeFile(join(out, 'index.html'), home);
console.log(`Site ready in ${out}`);
