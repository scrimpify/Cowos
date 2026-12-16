// Booking rules shared by the customer booking app prototype (F06) and anything else that
// needs to ask "is it free?" or "what does it cost?". Mock rules, not the real API.
import type { Booking, Cell, Db, Product, PromoCode, SeatMap } from './types';
import { addDays, todayIso } from './format';

export type Period = 'hour' | 'halfDay' | 'day' | 'week' | 'month';
export const PERIOD_LABEL: Record<Period, string> = { hour: 'hour', halfDay: 'half day', day: 'day', week: 'week', month: 'month' };
export const DAY_START = '08:00';
export const DAY_END = '21:00';

export const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const fromMin = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const addHoursTo = (t: string, h: number) => fromMin(Math.min(23 * 60 + 59, toMin(t) + Math.round(h * 60)));

export function periodsOf(p: Product): Period[] {
  return (['hour', 'halfDay', 'day', 'week', 'month'] as Period[]).filter((k) => p.prices[k] != null);
}

/** The cancellation policy for one booking duration of a product; falls back to the product's policy. */
export function policyIdFor(p: Product | undefined, period: Period): string | undefined {
  return p?.policyByPeriod?.[period] ?? p?.policyId;
}

/** The period a stored booking was made for (older seed rows have none). */
export function periodOfBooking(b: Booking, p?: Product): Period {
  if (b.period) return b.period;
  if (b.endDate || b.start === '00:00') return 'month';
  if (p?.type === 'Meeting room') return 'hour';
  return 'day';
}

export interface SeatRef { cell: Cell; index: number; map: SeatMap; floorId: string; floorName: string; cells: Cell[] }

export function publishedMaps(db: Db) {
  return db.maps.map((m) => ({ map: m, cells: m.publishedCells ?? [], floor: db.floors.find((f) => f.id === m.floorId) })).filter((x) => x.cells.length > 0);
}

/** Every pickable desk of a product on the published maps. */
export function seatsOf(db: Db, productId: string): SeatRef[] {
  const out: SeatRef[] = [];
  for (const { map, cells, floor } of publishedMaps(db)) {
    cells.forEach((cell, index) => {
      if (cell.kind === 'desk' && cell.productId === productId && cell.label) out.push({ cell, index, map, floorId: map.floorId, floorName: floor?.name ?? '', cells });
    });
  }
  return out;
}

/** Rooms or cabins (one block per label) of a product. */
export interface Unit { label: string; floorId: string; floorName: string; cells: number; capacity?: number; tags: string[]; kind: 'room' | 'cabin' }
export function unitsOf(db: Db, productId: string): Unit[] {
  const seen = new Map<string, Unit>();
  for (const { map, cells, floor } of publishedMaps(db)) {
    for (const c of cells) {
      if ((c.kind === 'room' || c.kind === 'cabin') && c.productId === productId && c.blockId) {
        const u = seen.get(c.blockId) ?? { label: c.blockId, floorId: map.floorId, floorName: floor?.name ?? '', cells: 0, capacity: c.capacity, tags: c.tags ?? [], kind: c.kind as 'room' | 'cabin' };
        u.cells++;
        seen.set(c.blockId, u);
      }
    }
  }
  return [...seen.values()];
}

const stamp = (date: string, time: string) => `${date}T${time}`;

/** Does this booking take the slot? Cancelled, no-show and expired holds do not. */
export function holdsSlot(b: Booking, now = Date.now()): boolean {
  if (b.status === 'Cancelled' || b.status === 'No-show') return false;
  if (b.status === 'Awaiting payment' && b.holdUntil != null && b.holdUntil < now) return false;
  return true;
}

export function overlaps(b: Booking, date: string, start: string, end: string, endDate?: string): boolean {
  const aS = stamp(b.date, b.start), aE = stamp(b.endDate ?? b.date, b.end);
  const bS = stamp(date, start), bE = stamp(endDate ?? date, end);
  return aS < bE && bS < aE;
}

/** Labels (seats or rooms) of a product that are taken for the given span. */
export function takenLabels(db: Db, productId: string, date: string, start: string, end: string, endDate?: string, ignoreBookingId?: string): Set<string> {
  const now = Date.now();
  const out = new Set<string>();
  for (const b of db.bookings) {
    if (b.id === ignoreBookingId || b.productId !== productId || !b.seatLabel || !holdsSlot(b, now)) continue;
    if (overlaps(b, date, start, end, endDate)) out.add(b.seatLabel);
  }
  return out;
}

export function spanFor(period: Period, date: string, start?: string, hours?: number): { start: string; end: string; endDate?: string } {
  if (period === 'hour') return { start: start ?? '10:00', end: addHoursTo(start ?? '10:00', hours ?? 1) };
  if (period === 'halfDay') return { start: DAY_START, end: '13:00' };
  if (period === 'day') return { start: DAY_START, end: DAY_END };
  return { start: '00:00', end: '23:59', endDate: addDays(date, period === 'week' ? 6 : 29) };
}

export function dayName(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' });
}
export function longDay(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}
export function shortDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** Why a branch is closed on a date: its holidays, Sundays, and Saturdays for a branch open Mon–Fri. Without a branch, the first one. */
export function closedReason(db: Db, date: string, locationId?: string): string | undefined {
  const loc = db.locations.find((l) => l.id === locationId) ?? db.locations[0];
  const h = loc.holidays.find((x) => x.date === date);
  if (h) return `Closed for ${h.name}`;
  const wd = new Date(date + 'T00:00:00').getDay();
  if (wd === 0) return 'Closed on Sundays';
  if (wd === 6 && /^Mon.Fri/.test(loc.hours)) return 'Closed on Saturdays';
  return undefined;
}

/** Start times for an hourly product: free in at least one unit (or the chosen unit). FR-BA-012. */
export function startTimes(db: Db, p: Product, date: string, hours: number, unit?: string, now = new Date()): { start: string; end: string; left: number; unit: string }[] {
  const units = unitsOf(db, p.id).filter((u) => !unit || u.label === unit);
  const open = toMin(DAY_START), close = toMin(DAY_END), dur = Math.round(hours * 60);
  const cand = new Set<number>();
  for (let m = open; m + dur <= close; m += 60) cand.add(m);
  for (const b of db.bookings) if (b.productId === p.id && b.date === date && holdsSlot(b)) { const e = toMin(b.end); if (e >= open && e + dur <= close) cand.add(e); }
  const nowMin = date === todayIso() ? now.getHours() * 60 + now.getMinutes() : -1;
  const rows: { start: string; end: string; left: number; unit: string }[] = [];
  [...cand].sort((a, b) => a - b).forEach((m) => {
    if (m <= nowMin) return;
    const s = fromMin(m), e = fromMin(m + dur);
    const free = units.filter((u) => !takenLabels(db, p.id, date, s, e).has(u.label));
    if (free.length) rows.push({ start: s, end: e, left: free.length, unit: free[0].label });
  });
  return rows;
}

/** Next free time today or later, for the home list ("Free from 14:00"). */
export function nextFree(db: Db, p: Product, now = new Date()): string | undefined {
  for (let i = 0; i < 7; i++) {
    const d = addDays(todayIso(), i);
    if (closedReason(db, d, p.locationId)) continue;
    const t = startTimes(db, p, d, p.minHours ?? 1, undefined, now)[0];
    if (t) return i === 0 ? `Free from ${t.start}` : `Next free ${longDay(d)} ${t.start}`;
  }
  return undefined;
}

export interface PriceOpts {
  period: Period;
  hours?: number; // hourly
  qty?: number; // seats for day passes, months for monthly
  seatTypeIds?: (string | undefined)[]; // one per seat
  addOns?: { name: string; price: number }[];
  promo?: PromoCode;
  inter?: boolean; // IGST instead of CGST + SGST (bill-to company in another state)
}

export interface Quote {
  unit: number;
  count: number;
  label: string;
  base: number; // the product before add-ons and discount, excluding GST
  addOns: number;
  discount: number;
  taxable: number;
  cgst: number; sgst: number; igst: number; gst: number;
  total: number;
  rate: number;
}

export function unitPrice(p: Product, period: Period, seatTypeId?: string): number {
  if ((period === 'day' || period === 'month') && seatTypeId) {
    const v = p.typePrices[seatTypeId]?.[period];
    if (v != null) return v;
  }
  if (period === 'hour') return p.prices.hour ?? 0;
  if (period === 'halfDay') return p.prices.halfDay ?? (p.prices.hour ?? 0) * 4;
  return p.prices[period] ?? 0;
}

export function quote(p: Product, o: PriceOpts): Quote {
  const qty = Math.max(1, o.qty ?? 1);
  const hours = o.hours ?? 1;
  let gross = 0, count = qty;
  if (o.period === 'hour') { gross = unitPrice(p, 'hour') * hours * qty; count = hours; }
  else if (o.seatTypeIds && o.seatTypeIds.length) { gross = o.seatTypeIds.reduce<number>((s, t) => s + unitPrice(p, o.period, t), 0); count = o.seatTypeIds.length; }
  else gross = unitPrice(p, o.period) * qty;
  const baseEx = p.gstIncluded ? Math.round(gross / (1 + p.gstRate / 100)) : gross;
  const addOns = (o.addOns ?? []).reduce((s, a) => s + a.price, 0);
  let discount = 0;
  if (o.promo) discount = Math.min(baseEx, o.promo.kind === 'percent' ? Math.round((baseEx * o.promo.value) / 100) : o.promo.value);
  const taxable = baseEx + addOns - discount;
  const gst = Math.round((taxable * p.gstRate) / 100);
  const half = Math.round(gst / 2);
  return {
    unit: count ? Math.round(baseEx / count) : baseEx, count, label: '', base: baseEx, addOns, discount, taxable,
    cgst: o.inter ? 0 : half, sgst: o.inter ? 0 : gst - half, igst: o.inter ? gst : 0, gst, total: taxable + gst, rate: p.gstRate,
  };
}

export type PromoCheck = { ok: true; promo: PromoCode } | { ok: false; msg: string };

/** FR-BA-016: immediate validation. A code made for another customer reads exactly like an unknown one (C25). */
export function checkPromo(db: Db, code: string, ctx: { product: Product; hours?: number; customerId?: string }): PromoCheck {
  const c = db.promos.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
  if (!c || !c.active) return { ok: false, msg: "This code isn't valid" };
  if (c.forCustomerId && c.forCustomerId !== ctx.customerId) return { ok: false, msg: "This code isn't valid" };
  if (c.validTill < todayIso()) return { ok: false, msg: 'This code has expired' };
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { ok: false, msg: 'This code has been used up' };
  if (c.productIds && !c.productIds.includes(ctx.product.id)) return { ok: false, msg: `Not valid for ${ctx.product.name.toLowerCase()}` };
  if (c.minHours && (ctx.hours ?? 0) < c.minHours) return { ok: false, msg: `Needs ${c.minHours} hours or more` };
  return { ok: true, promo: c };
}

/** Hours between now and the booking start. */
export function hoursBefore(b: Booking, now = new Date()): number {
  const s = new Date(`${b.date}T${b.start === '00:00' ? '09:00' : b.start}:00`).getTime();
  return (s - now.getTime()) / 3600000;
}

export function refundPct(db: Db, b: Booking, now = new Date()): number {
  const p = db.products.find((x) => x.id === b.productId);
  const pol = db.policies.find((x) => x.id === policyIdFor(p, periodOfBooking(b, p)));
  if (!pol) return 0;
  const h = hoursBefore(b, now);
  const tiers = [...pol.tiers].sort((a, c) => c.hoursBefore - a.hoursBefore);
  return tiers.find((t) => h >= t.hoursBefore)?.refundPct ?? 0;
}

export const checkInCode = (b: Booking) => b.ref.slice(2).padStart(6, '0');

/** Door and desk check-in checks, FR-TA-096a / FR-BA-048. The prototype clock can be overridden. */
export function validateCheckIn(db: Db, b: Booking | undefined, now = new Date()): { ok: boolean; reason: string } {
  if (!b) return { ok: false, reason: 'No booking found for this pass.' };
  if (b.status === 'Checked in') return { ok: false, reason: 'Already checked in.' };
  if (b.status !== 'Confirmed') return { ok: false, reason: `This booking is ${b.status.toLowerCase()}.` };
  const w = db.locations[0].checkInWindowMins;
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const last = b.endDate ?? b.date;
  if (today < b.date || today > last) return { ok: false, reason: 'This booking is not for today.' };
  const n = now.getHours() * 60 + now.getMinutes();
  const startMin = today === b.date ? toMin(b.start) : toMin(DAY_START);
  const endMin = today === last ? toMin(b.end) : toMin(DAY_END);
  if (n < startMin - w) return { ok: false, reason: `Too early. Check-in opens at ${fromMin(Math.max(0, startMin - w))}. Ask at the desk if you need help.` };
  if (n > endMin) return { ok: false, reason: 'This booking has ended.' };
  return { ok: true, reason: '' };
}

export function checkInOpensAt(db: Db, b: Booking): string {
  const w = db.locations[0].checkInWindowMins;
  return fromMin(Math.max(0, toMin(b.start === '00:00' ? DAY_START : b.start) - w));
}

/** The booking's end as a Date, for "ends in 2 days". */
export function endsOn(b: Booking): string { return b.endDate ?? b.date; }
export function daysLeft(b: Booking): number {
  const a = new Date(todayIso() + 'T00:00:00').getTime(), e = new Date(endsOn(b) + 'T00:00:00').getTime();
  return Math.round((e - a) / 86400000);
}

export function nextInvoiceNumber(db: Db, credit = false): string {
  const pre = db.tenant.invoiceSettings.prefix;
  const n = db.invoices.filter((i) => i.kind === (credit ? 'Credit note' : 'Invoice')).length + (credit ? 10 : 103);
  return credit ? `${pre}/26-27/CN-${String(n).padStart(4, '0')}` : `${pre}/26-27/${String(n).padStart(4, '0')}`;
}

/** Digits only, last 10, for matching a phone number to a customer. */
export const phoneKey = (s: string) => s.replace(/\D/g, '').slice(-10);
