// The mock "API" the booking app calls: quote, hold, pay, cancel. Everything writes to the shared mock database,
// so a booking made here shows up in the Tenant Admin Today view and bookings calendar.
import {
  checkInCode, checkPromo, nextInvoiceNumber, returnPass, periodOfBooking, policyIdFor, quote, refundPct, seatsOf, spanFor, takenLabels, todayIso, uid, unitsOf, update, unitPrice, getDb,
  type Booking, type Company, type Customer, type Db, type Period, type Product, type Quote, addDays } from '@cowos/proto-shared';
import type { Draft } from './lib';

export const HOLD_MS = 10 * 60 * 1000;
const nowIso = () => new Date().toISOString().slice(0, 16);

export function billCompany(db: Db, c: Customer | undefined, billTo: string): Company | undefined {
  if (!c || billTo === 'me') return undefined;
  return db.companies.find((x) => x.id === billTo && x.id === c.companyId);
}

/** IGST when the company's GSTIN is from another state than the tenant's (first two digits). */
export function isInter(db: Db, co?: Company): boolean {
  return !!co?.gstin && co.gstin.slice(0, 2) !== db.tenant.gstin.value.slice(0, 2);
}

/** Cabins and rooms picked on the desk map: one line each, priced for the same length as the desks. */
export function extraLines(db: Db, d: Draft): { productId: string; unit: string; name: string; needsOk: boolean; q: Quote }[] {
  return (d.extras ?? []).map((x) => {
    const p = db.products.find((y) => y.id === x.productId)!;
    return { productId: p.id, unit: x.unit, name: p.name, needsOk: p.mode === 'Request', q: quote(p, { period: d.period, qty: 1 }) };
  });
}

/** True when a cabin or room can be added to a booking of this length: its product is public and sells that length. */
export function sellsFor(p: Product | undefined, period: Draft['period']): boolean {
  return !!p && p.visibility === 'Public' && p.mode !== 'Enquire' && unitPrice(p, period) > 0;
}

export function draftQuote(db: Db, d: Draft, customer?: Customer): { q: Quote; product: Product; promoMsg?: string; seatTypeIds: (string | undefined)[] } {
  const product = db.products.find((p) => p.id === d.productId)!;
  const seatMap = new Map(seatsOf(db, product.id).map((s) => [s.cell.label!, s.cell.seatTypeId]));
  const seatTypeIds = d.seats.length ? d.seats.map((s) => seatMap.get(s)) : d.anySeat && d.seatTypeId ? Array.from({ length: d.qty }, () => d.seatTypeId) : undefined;
  const addOns = (product.addOns ?? []).filter((a) => d.addOns.includes(a.id)).map((a) => ({ name: a.name, price: a.price * (a.per === 'per person' ? 2 : 1) }));
  let promo, promoMsg: string | undefined;
  if (d.promo) { const r = checkPromo(db, d.promo, { product, hours: d.period === 'hour' ? d.hours : d.period === 'halfDay' ? 4 : undefined, customerId: customer?.id }); if (r.ok) promo = r.promo; else promoMsg = r.msg; }
  const co = billCompany(db, customer, d.billTo);
  const q0 = quote(product, { period: d.period, hours: d.hours, qty: d.period === 'day' || d.period === 'hour' ? d.qty : 1, seatTypeIds: d.period === 'hour' ? undefined : seatTypeIds ?? undefined, addOns, promo, inter: isInter(db, co) });
  // cabins and rooms picked with the desks add their own lines; the discount code applies to the desks only
  const q = extraLines(db, d).reduce<Quote>((a, { q: e }) => ({ ...a, base: a.base + e.base, taxable: a.taxable + e.taxable, cgst: a.cgst + (isInter(db, co) ? 0 : e.cgst), sgst: a.sgst + (isInter(db, co) ? 0 : e.sgst), igst: a.igst + (isInter(db, co) ? e.gst : 0), gst: a.gst + e.gst, total: a.total + e.total }), q0);
  return { q, product, promoMsg, seatTypeIds: seatTypeIds ?? [] };
}

export type HoldResult = { ok: true; ref: string } | { ok: false; lost?: string; reason: string };

/** FR-BA-017: the hold starts only after OTP. Re-quotes, checks the slot again and returns the booking ref. */
export function createHold(d: Draft, customer: Customer): HoldResult {
  const db = getDb();
  const product = db.products.find((p) => p.id === d.productId)!;
  const span = spanFor(d.period, d.date, d.start, d.hours);
  const taken = takenLabels(db, product.id, d.date, span.start, span.end, span.endDate);
  const labels: string[] = [];
  if (product.type === 'Meeting room' || product.type === 'Private cabin') {
    const units = unitsOf(db, product.id);
    if (d.units?.length) {
      const lost = d.units.find((u) => taken.has(u));
      if (lost) return { ok: false, reason: `${lost} was just booked for that time.` };
      labels.push(...d.units);
    } else {
      const pick = d.unit ? units.filter((u) => u.label === d.unit) : units;
      const free = pick.find((u) => !taken.has(u.label));
      if (!free) return { ok: false, reason: 'That time was just booked.' };
      labels.push(free.label);
    }
  } else if (d.seats.length) {
    const lost = d.seats.find((s) => taken.has(s));
    if (lost) return { ok: false, lost, reason: `${lost} was just booked.` };
    labels.push(...d.seats);
  } else if (seatsOf(db, product.id).length) {
    const free = seatsOf(db, product.id).filter((s) => !taken.has(s.cell.label!) && !s.cell.outOfService && (!d.seatTypeId || s.cell.seatTypeId === d.seatTypeId));
    if (free.length < d.qty) return { ok: false, reason: 'No free seats left for that time.' };
    labels.push(...free.slice(0, d.qty).map((s) => s.cell.label!));
  } else labels.push('');
  // cabins and rooms picked on the same map: each must still be free for the same dates
  const extras = extraLines(db, d);
  for (const x of extras) {
    const ep = db.products.find((p) => p.id === x.productId)!;
    if (takenLabels(db, ep.id, d.date, span.start, span.end, span.endDate).has(x.unit)) return { ok: false, lost: x.unit, reason: `${x.unit} was just booked.` };
  }
  const needsOk = product.mode === 'Request' || extras.some((x) => x.needsOk);
  // the desks are split across their bookings; each cabin or room is its own booking with its own price
  const { q, seatTypeIds } = draftQuote(db, { ...d, seats: labels.filter(Boolean), anySeat: false, extras: [] }, customer);
  const group = uid('g');
  const hold = Date.now() + HOLD_MS;
  const co = billCompany(db, customer, d.billTo);
  const addOns = (product.addOns ?? []).filter((a) => d.addOns.includes(a.id)).map((a) => ({ name: a.name, price: a.price }));
  const refs: string[] = [];
  update((x) => {
    const per = labels.length || 1;
    const weights = labels.map((_, i) => (seatTypeIds[i] ? unitPrice(product, d.period, seatTypeIds[i]) : unitPrice(product, d.period))).map((w) => w || 1);
    const wSum = weights.reduce((a, b) => a + b, 0) || per;
    let usedAmt = 0, usedGst = 0;
    for (let i = 0; i < per; i++) {
      const last = i === per - 1;
      const amt = last ? q.taxable - usedAmt : Math.round((q.taxable * (weights[i] ?? 1)) / wSum);
      const gst = last ? q.gst - usedGst : Math.round((q.gst * (weights[i] ?? 1)) / wSum);
      usedAmt += amt; usedGst += gst;
      const n = x.bookings.length + 1 + 1000;
      const ref = `CW${4200 + n}`;
      refs.push(ref);
      x.bookings.push({
        id: uid('b'), ref, customerId: customer.id, productId: product.id, seatLabel: labels[i] || undefined, date: d.date, start: span.start, end: span.end, endDate: span.endDate,
        period: d.period, amount: amt, gst, status: needsOk ? 'Pending' : 'Awaiting payment', source: 'Booking app', promo: q.discount ? d.promo?.toUpperCase() : undefined, holdUntil: needsOk ? undefined : hold, group, renewOf: d.renewOf,
        billTo: co?.id, addOns: i === 0 ? addOns : undefined,
        events: [{ at: nowIso(), text: needsOk ? 'Requested in the booking app with a cabin. Waiting for approval' : 'Booked in the booking app. Held for 10 minutes' }],
      });
    }
    for (const e of extras) {
      const n = x.bookings.length + 1 + 1000;
      refs.push(`CW${4200 + n}`);
      x.bookings.push({
        id: uid('b'), ref: `CW${4200 + n}`, customerId: customer.id, productId: e.productId, seatLabel: e.unit, date: d.date, start: span.start, end: span.end, endDate: span.endDate,
        period: d.period, amount: e.q.taxable, gst: e.q.gst, status: needsOk ? 'Pending' : 'Awaiting payment', source: 'Booking app', holdUntil: needsOk ? undefined : hold, group, billTo: co?.id,
        events: [{ at: nowIso(), text: `${needsOk ? 'Requested' : 'Booked'} with ${labels.filter(Boolean).join(', ') || 'desks'} in one booking` }],
      });
    }
    if (needsOk) x.enquiries.unshift({ id: uid('e'), kind: 'Request to book', name: customer.name, phone: customer.phone, productId: extras.find((e) => e.needsOk)?.productId ?? product.id, message: `${[...labels.filter(Boolean), ...extras.map((e) => e.unit)].join(', ')} from ${d.date}, booked together. Approve to send the payment link.`, status: 'New', createdAt: nowIso() });
  });
  return { ok: true, ref: refs[0] };
}

export const groupOf = (db: Db, ref: string): Booking[] => {
  const b = db.bookings.find((x) => x.ref === ref);
  if (!b) return [];
  return b.group ? db.bookings.filter((x) => x.group === b.group) : [b];
};

export function groupTotal(bs: Booking[]) { return bs.reduce((s, b) => s + b.amount + b.gst, 0); }

export function holdLeftMs(bs: Booking[]): number {
  const h = bs[0]?.holdUntil;
  return h == null ? 0 : h - Date.now();
}

/** Keep the hold if the slot is still free (one-tap retry after expiry, FR-BA-017). */
export function reHold(ref: string): { ok: boolean; reason?: string } {
  const db = getDb();
  const bs = groupOf(db, ref);
  if (!bs.length) return { ok: false, reason: 'Booking not found.' };
  for (const b of bs) {
    const t = takenLabels(db, b.productId, b.date, b.start, b.end, b.endDate, b.id);
    if (!b.seatLabel ? false : t.has(b.seatLabel)) return { ok: false, reason: `${b.seatLabel} was just booked.` };
  }
  update((x) => { x.bookings.filter((b) => bs.some((y) => y.id === b.id)).forEach((b) => { b.status = 'Awaiting payment'; b.holdUntil = Date.now() + HOLD_MS; b.events.push({ at: nowIso(), text: 'Hold renewed for 10 minutes' }); }); });
  return { ok: true };
}

/** Payment verified (signature and webhook, simulated): the booking is Confirmed and an invoice is issued. */
export function confirmPayment(ref: string, method: string) {
  update((d) => {
    const bs = d.bookings.filter((b) => { const first = d.bookings.find((x) => x.ref === ref); return first && (first.group ? b.group === first.group : b.id === first.id); });
    if (!bs.length || bs[0].status === 'Confirmed') return;
    const total = bs.reduce((s, b) => s + b.amount, 0), gst = bs.reduce((s, b) => s + b.gst, 0);
    for (const b of bs) { b.status = 'Confirmed'; b.holdUntil = undefined; b.payState = undefined; b.payMethod = method; b.events.push({ at: nowIso(), text: `Payment received by ${method}. Booking confirmed` }); }
    d.invoices.push({ id: uid('i'), number: nextInvoiceNumber(d), bookingId: bs[0].id, customerId: bs[0].customerId, date: todayIso(), amount: total, gst, paid: true, kind: 'Invoice' });
    const promo = bs[0].promo && d.promos.find((p) => p.code === bs[0].promo);
    if (promo) promo.usedCount += 1;
    d.tenant.trial.bookingsSoFar += 1;
    const old = bs[0].renewOf && d.bookings.find((x) => x.id === bs[0].renewOf);
    if (old) old.events.push({ at: nowIso(), text: `Renewed as ${bs[0].ref}` });
  });
}

export function setPayState(ref: string, s: Booking['payState']) {
  update((d) => { const f = d.bookings.find((x) => x.ref === ref); d.bookings.filter((b) => f && (f.group ? b.group === f.group : b.id === f.id)).forEach((b) => { b.payState = s; }); });
}

/** Payment failed or the customer left: the hold is released at once (FR-BA-017). */
export function releaseHold(ref: string, why: string) {
  update((d) => { const f = d.bookings.find((x) => x.ref === ref); d.bookings.filter((b) => f && (f.group ? b.group === f.group : b.id === f.id)).forEach((b) => { b.status = 'Cancelled'; b.holdUntil = undefined; b.payState = undefined; b.events.push({ at: nowIso(), text: why }); }); });
}

export function refundFor(db: Db, b: Booking): { pct: number; paid: number; back: number; hours: number } {
  const pct = refundPct(db, b, new Date());
  const paid = b.amount + b.gst;
  return { pct, paid, back: Math.round((paid * pct) / 100), hours: Math.max(0, Math.floor((new Date(`${b.date}T${b.start === '00:00' ? '09:00' : b.start}:00`).getTime() - Date.now()) / 3600000)) };
}

export function cancelBooking(id: string) {
  update((d) => {
    const b = d.bookings.find((x) => x.id === id);
    if (!b) return;
    const { back, pct } = refundFor(d, b);
    b.status = 'Cancelled';
    b.events.push({ at: nowIso(), text: `Cancelled by customer. Refund ${pct}%` });
    // C40: a booking paid with a day pass gets the pass back instead of money
    if (b.packPurchaseId) { returnPass(d, b, pct === 100); return; }
    if (back > 0) {
      const share = back / (b.amount + b.gst);
      d.invoices.push({ id: uid('i'), number: nextInvoiceNumber(d, true), bookingId: b.id, customerId: b.customerId, date: todayIso(), amount: Math.round(b.amount * share), gst: Math.round(b.gst * share), paid: true, kind: 'Credit note' });
    }
  });
}

export function rescheduleBooking(id: string, date: string, start: string, end: string, seat?: string) {
  update((d) => {
    const b = d.bookings.find((x) => x.id === id);
    if (!b) return;
    const was = `${b.date} ${b.start}`;
    const span = periodOfBooking(b) === 'month' ? 29 : 0;
    b.date = date; b.start = start; b.end = end;
    if (span) b.endDate = addDays(date, span);
    if (seat) b.seatLabel = seat;
    b.events.push({ at: nowIso(), text: `Rescheduled by customer from ${was} to ${date} ${start}. New check-in code and pass` });
  });
}

export function checkInNow(id: string, how: string) {
  update((d) => { const b = d.bookings.find((x) => x.id === id); if (!b) return; b.status = 'Checked in'; b.checkedInAt = new Date().toISOString().slice(11, 16); b.events.push({ at: nowIso(), text: `Checked in (${how})` }); });
}

export { checkInCode };

/**
 * C39: the last moment a booking can be cancelled for a full refund, as a date and time the customer can act on
 * ("Free cancellation until Thu 18 Dec, 9:00 am"), the way WeWork and myHQ state it. Undefined when the policy
 * never gives a full refund; `passed` when that moment has gone.
 */
export function freeCancelUntil(db: Db, productId: string, period: Period, date: string, start: string, now = new Date()): { text: string; passed: boolean } | undefined {
  const p = db.products.find((x) => x.id === productId);
  const pol = db.policies.find((x) => x.id === policyIdFor(p, period));
  const full = pol?.tiers.filter((t) => t.refundPct === 100).sort((a, b) => a.hoursBefore - b.hoursBefore)[0];
  if (!full) return undefined;
  const at = new Date(new Date(`${date}T${start === '00:00' ? '09:00' : start}:00`).getTime() - full.hoursBefore * 3600000);
  const text = `${at.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}, ${at.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`;
  return { text, passed: at.getTime() <= now.getTime() };
}
