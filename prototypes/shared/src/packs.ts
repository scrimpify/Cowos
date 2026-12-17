// C40: day-pass packs and meeting-room guests. Shared by the booking app (buy, use, invite) and the
// Tenant Admin (set up packs, see balances, check guests in).
import type { Booking, Db, PackPurchase, PassPack } from './types';
import { addDays, todayIso } from './format';
import { update, uid } from './store';
import { nextInvoiceNumber } from './booking';

const stamp = () => new Date().toISOString().slice(0, 16);
const hhmm = () => new Date().toTimeString().slice(0, 5);

export const passesLeft = (pp: PackPurchase) => Math.max(0, pp.passes - pp.usedBookingIds.length);

/** A customer's packs that still have passes and haven't expired, soonest expiry first (that one is used first). */
export function livePacks(db: Db, customerId: string, productId?: string, onDate = todayIso()): { pp: PackPurchase; pack: PassPack }[] {
  return db.packPurchases
    .filter((pp) => pp.customerId === customerId && passesLeft(pp) > 0 && pp.expires >= onDate)
    .map((pp) => ({ pp, pack: db.passPacks.find((k) => k.id === pp.packId)! }))
    .filter((x) => x.pack && (!productId || x.pack.productId === productId))
    .sort((a, b) => a.pp.expires.localeCompare(b.pp.expires));
}

/** What one pass costs in a pack, against the normal day price with GST. */
export function packSaving(db: Db, pack: PassPack): { perPass: number; dayPrice: number; pct: number } {
  const p = db.products.find((x) => x.id === pack.productId);
  const day = p?.prices.day ?? 0;
  const dayPrice = Math.round(p?.gstIncluded ? day : day * (1 + (p?.gstRate ?? 18) / 100));
  const perPass = Math.round(pack.price / pack.passes);
  return { perPass, dayPrice, pct: dayPrice ? Math.max(0, Math.round((1 - perPass / dayPrice) * 100)) : 0 };
}

/** Paid through Razorpay (simulated): the pack is the customer's at once, with a GST invoice. */
export function buyPack(packId: string, customerId: string): string {
  const id = uid('pp');
  update((d) => {
    const pack = d.passPacks.find((k) => k.id === packId)!;
    const rate = d.products.find((p) => p.id === pack.productId)?.gstRate ?? 18;
    const amount = Math.round(pack.price / (1 + rate / 100));
    const inv = { id: uid('i'), number: nextInvoiceNumber(d), customerId, date: todayIso(), amount, gst: pack.price - amount, paid: true, kind: 'Invoice' as const, packPurchaseId: id };
    d.invoices.push(inv);
    d.packPurchases.push({ id, packId, customerId, bought: todayIso(), expires: addDays(todayIso(), pack.validDays - 1), passes: pack.passes, usedBookingIds: [], invoiceId: inv.id });
  });
  return id;
}

/**
 * Pay for held desk bookings with passes, one per desk per day: confirmed at once, no payment and no invoice
 * (the pack was invoiced when bought).
 */
export function payWithPasses(bookingIds: string[], purchaseId: string): boolean {
  let ok = false;
  update((d) => {
    const pp = d.packPurchases.find((x) => x.id === purchaseId);
    const bs = d.bookings.filter((b) => bookingIds.includes(b.id));
    if (!pp || passesLeft(pp) < bs.length) return;
    const name = d.passPacks.find((k) => k.id === pp.packId)?.name ?? 'pack';
    for (const b of bs) {
      b.status = 'Confirmed'; b.holdUntil = undefined; b.amount = 0; b.gst = 0; b.promo = undefined; b.packPurchaseId = pp.id; b.payMethod = 'Day pass';
      b.events.push({ at: stamp(), text: `Paid with 1 day pass from "${name}" (${passesLeft(pp) - 1} left after this). Booking confirmed` });
      pp.usedBookingIds.push(b.id);
    }
    d.tenant.trial.bookingsSoFar += 1;
    ok = true;
  });
  return ok;
}

/** Cancelled in time for a full refund: the pass goes back to the pack. Otherwise it stays used. */
export function returnPass(d: Db, b: Booking, fullRefund: boolean) {
  const pp = b.packPurchaseId && d.packPurchases.find((x) => x.id === b.packPurchaseId);
  if (!pp || !fullRefund) return;
  pp.usedBookingIds = pp.usedBookingIds.filter((id) => id !== b.id);
  b.events.push({ at: stamp(), text: 'Day pass returned to the pack' });
}

export function addGuest(bookingId: string, name: string, phone: string) {
  update((d) => {
    const b = d.bookings.find((x) => x.id === bookingId);
    if (!b) return;
    (b.guests ??= []).push({ id: uid('g'), name, phone, addedAt: todayIso() });
    b.events.push({ at: stamp(), text: `Guest ${name} invited. Their pass was sent on WhatsApp` });
  });
}

export function removeGuest(bookingId: string, guestId: string) {
  update((d) => {
    const b = d.bookings.find((x) => x.id === bookingId);
    const g = b?.guests?.find((x) => x.id === guestId);
    if (!b || !g || g.arrivedAt) return;
    b.guests = b.guests!.filter((x) => x.id !== guestId);
    b.events.push({ at: stamp(), text: `Guest ${g.name} removed. Their pass stopped working` });
  });
}

/** A guest checks in with their own pass, at the door or the desk. The booker is told on WhatsApp. */
export function checkInGuest(bookingId: string, guestId: string, how: string) {
  update((d) => {
    const b = d.bookings.find((x) => x.id === bookingId);
    const g = b?.guests?.find((x) => x.id === guestId);
    if (!b || !g || g.arrivedAt) return;
    g.arrivedAt = hhmm();
    const host = d.customers.find((c) => c.id === b.customerId)?.name.split(' ')[0] ?? 'The booker';
    b.events.push({ at: stamp(), text: `Guest ${g.name} checked in (${how}). ${host} was told on WhatsApp` });
  });
}

/** How many people a booked room holds, from the seat map; the booker counts as one. */
export function roomCapacity(db: Db, b: Booking): number | undefined {
  for (const m of db.maps) {
    const c = (m.publishedCells ?? m.cells).find((x) => x.blockId === b.seatLabel && x.productId === b.productId && x.capacity);
    if (c) return c.capacity;
  }
  return undefined;
}
