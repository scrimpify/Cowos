import { useSyncExternalStore } from 'react';
import type { Booking, Db, Location, Product } from '@cowos/proto-shared';

/** The branch the staff member is looking at. Kept per browser; every location-scoped page reads it. */
const KEY = 'cowos-proto-loc-v1';
let current = localStorage.getItem(KEY) ?? 'loc-1';
const subs = new Set<() => void>();

export function setLocationId(id: string) { current = id; localStorage.setItem(KEY, id); subs.forEach((f) => f()); }
export function useLocationId(): string { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => current); }

/** The current location, falling back to the first one if the saved id no longer exists. */
export function useLoc(db: Db): Location {
  const id = useLocationId();
  return db.locations.find((l) => l.id === id) ?? db.locations[0];
}

export const productsAt = (db: Db, locId: string): Product[] => db.products.filter((p) => p.locationId === locId);
export const bookingsAt = (db: Db, locId: string): Booking[] => {
  const ids = new Set(productsAt(db, locId).map((p) => p.id));
  return db.bookings.filter((b) => ids.has(b.productId));
};
export const floorsAt = (db: Db, locId: string) => db.floors.filter((f) => f.locationId === locId);
export const mapsAt = (db: Db, locId: string) => { const f = new Set(floorsAt(db, locId).map((x) => x.id)); return db.maps.filter((m) => f.has(m.floorId)); };
