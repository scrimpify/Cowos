import type { Billing, Plan } from './types';

/** SAMPLE rate card for the prototype only. Real prices are set by SSPL in Super Admin (FR-SA-020). */
export const MESSAGE_PRICE = { whatsapp: 0.85, sms: 0.25, email: 0.06 } as const;
const REQ_SLABS: [number, number][] = [[100000, 10], [500000, 8], [Infinity, 6]]; // [up to units, ₹ per 1,000]
const STORE_SLABS: [number, number][] = [[1000, 0], [Infinity, 0.5]]; // [up to units, ₹ per unit]

export function slabLines(units: number, slabs: [number, number][], per: number): { label: string; units: number; amount: number }[] {
  const out: { label: string; units: number; amount: number }[] = [];
  let from = 0;
  for (const [upTo, price] of slabs) {
    const n = Math.max(0, Math.min(units, upTo) - from);
    if (n > 0) out.push({ label: `${from.toLocaleString('en-IN')} to ${upTo === Infinity ? 'above' : upTo.toLocaleString('en-IN')}`, units: n, amount: Math.round((n / per) * price * 100) / 100 });
    from = upTo;
    if (units <= upTo) break;
  }
  return out;
}
export const requestSlabs = (u: number) => slabLines(u, REQ_SLABS, 1000);
export const storageSlabs = (u: number) => slabLines(u, STORE_SLABS, 1);
const sum = (l: { amount: number }[]) => Math.round(l.reduce((n, x) => n + x.amount, 0));

/** Message charge above the Fixed plan's allowance, per channel (D27: an invoice line, never blocked). */
export function messageLines(b: Billing, plan: Plan | undefined) {
  const a = plan?.allowance;
  return (['whatsapp', 'sms', 'email'] as const).map((k) => {
    const used = b.usage[k];
    const extra = a ? Math.max(0, used - a[k]) : used;
    return { channel: k, used, allowance: a?.[k], extra, amount: Math.round(extra * MESSAGE_PRICE[k]) };
  });
}
export const serverUsageEstimate = (b: Billing) => sum(requestSlabs(b.usage.requests)) + sum(storageSlabs(b.usage.storage));
/** Estimated monthly cost on a plan at the current usage, before GST. */
export function estimateOn(b: Billing, plan: Plan): number {
  const msgs = messageLines(b, plan).reduce((n, m) => n + m.amount, 0);
  return plan.type === 'Fixed fee' ? (plan.fee ?? 0) + msgs : serverUsageEstimate(b) + msgs;
}
