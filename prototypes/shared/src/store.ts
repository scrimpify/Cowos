import { useSyncExternalStore } from 'react';
import type { Db } from './types';
import { makeSeed, sampleExtras } from './seed';

// One mock database shared by every prototype app on the same browser origin.
// Apps run on different ports in development, so each keeps its own copy until
// they are served together; the key is the same so a combined host shares it.
const KEY = 'cowos-proto-db-v16';

let db: Db = load();
const listeners = new Set<() => void>();

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return sampleExtras(saffron(JSON.parse(raw) as Db));
  } catch { /* fall through to seed */ }
  return sampleExtras(makeSeed());
}

/** One-time update (2026-12-16): demo data saved with the old blue look moves to the Saffron colour set the owner chose. */
function saffron(d: Db): Db {
  const sets = [d.tenant.brand, d.tenant.publishedBrand].filter(Boolean);
  for (const b of sets) if (b!.primary.toUpperCase() === '#2457D6') Object.assign(b!, { primary: '#B45309', secondary: '#2B1A08', accent: '#0F766E', background: '#FFFBF2' });
  // 2026-12-17 (OQ74): saved demo data with a published website already chose "website and booking app"
  if (!d.tenant.siteMode && d.tenant.publishedSite) d.tenant.siteMode = 'full';
  return d;
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage full or blocked */ }
  listeners.forEach((l) => l());
}

// Another app open in another tab on the same origin changed the data: pick it up.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { db = load(); listeners.forEach((l) => l()); } });

export function getDb(): Db { return db; }

/** Change the database. The recipe may mutate the draft it is given. */
export function update(recipe: (draft: Db) => void): void {
  const next = structuredClone(db);
  recipe(next);
  db = next;
  persist();
}

export function resetDemoData(): void {
  db = sampleExtras(makeSeed());
  persist();
}

export function useDb(): Db {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => db,
  );
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Append an audit entry inside an update() recipe (FR-TA-178). */
export function audit(d: Db, area: Db['audit'][number]['area'], text: string, before?: string, after?: string) {
  d.audit.unshift({ id: uid('a'), at: new Date().toISOString().slice(0, 16), actor: d.staff[0]?.name ?? 'Owner', area, text, before, after });
}
