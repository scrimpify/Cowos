import { useSyncExternalStore } from 'react';
import {
  addDays, getDb, getPlatform, messageLines, opsAudit, todayIso, update, updatePlatform, useDb, usePlatform,
  type Db, type OpsInvoice, type Plan, type Platform, type PlatformTenant, type TenantState,
} from '@cowos/proto-shared';

/*
 * Super Admin sees every tenant. Lakeside Cowork is the tenant signed in to the Tenant Admin
 * prototype, so its row is built from the Sprint 1 database and every action on it is written
 * back there: Tenant Admin's "Your Cowos plan" page and status banner change at once.
 * The other tenants live only in the platform store.
 */
export const LAKESIDE = 'lakeside';

// ---- signed-in SSPL user ------------------------------------------------------------
export interface OpsUser { id: string; name: string; role: 'Operations' | 'Support' | 'Finance'; email: string }
export const OPS_USERS: OpsUser[] = [
  { id: 'vivek', name: 'Vivek', role: 'Operations', email: 'vivek@scrimpifysoftware.com' },
  { id: 'asha', name: 'Asha', role: 'Support', email: 'asha@scrimpifysoftware.com' },
  { id: 'meera', name: 'Meera', role: 'Finance', email: 'meera@scrimpifysoftware.com' },
];
const SESSION = 'cowos-ops-session';
const SUPPORT = 'cowos-ops-support';
const subs = new Set<() => void>();
const ping = () => subs.forEach((f) => f());
const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null; } catch { return null; } };
let session = read<OpsUser>(SESSION);
let support = read<{ tenantId: string; grantId: string; until: string }>(SUPPORT);
const sub = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
export const useSession = () => useSyncExternalStore(sub, () => session);
export const useSupport = () => useSyncExternalStore(sub, () => support);
export function signIn(u: OpsUser | null) { session = u; u ? localStorage.setItem(SESSION, JSON.stringify(u)) : localStorage.removeItem(SESSION); if (!u) setSupport(null); ping(); }
export function setSupport(s: typeof support) { support = s; s ? localStorage.setItem(SUPPORT, JSON.stringify(s)) : localStorage.removeItem(SUPPORT); ping(); }
export const actor = () => (session ? `${session.name} (SSPL ${session.role.toLowerCase()})` : 'SSPL');

// ---- tenants -------------------------------------------------------------------------
export interface Row extends PlatformTenant { live: boolean }

const monthKey = (offset: number) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
export const MONTHS3 = [monthKey(-2), monthKey(-1), monthKey(0)];

function lakesideRow(db: Db, p: Platform): Row {
  const base = p.tenants.find((t) => t.id === LAKESIDE)!;
  const t = db.tenant;
  const today = todayIso();
  const paid = (m: string) => db.bookings.filter((b) => b.source === 'Booking app' && b.date.startsWith(m) && ['Confirmed', 'Checked in', 'Completed'].includes(b.status)).length;
  const own = t.domain.choice === 'own' && t.domain.ownDomain;
  return {
    ...base,
    live: true,
    name: t.publishedBrand?.name ?? t.brand.name,
    slug: t.domain.slug,
    owner: db.staff.find((s) => s.role === 'Owner')?.name ?? base.owner,
    email: t.profile.contactEmail,
    phone: t.profile.contactPhone,
    state: t.status as TenantState,
    planId: db.billing.planId,
    scheduledPlan: db.billing.scheduled,
    payment: db.billing.payment?.kind,
    trialEnds: addDays(today, t.trial.days - t.trial.dayOf),
    trial: { days: t.trial.days, milestone: t.trial.milestone, dayOf: t.trial.dayOf, bookingsSoFar: t.trial.bookingsSoFar, graceDays: base.trial?.graceDays ?? p.settings.graceDays, messageCap: base.trial?.messageCap ?? p.settings.trialDailyMessageCap },
    bookings30d: db.bookings.filter((b) => b.date >= addDays(today, -30) && b.date <= today && b.status !== 'Cancelled').length,
    paidOnlineByMonth: [base.paidOnlineByMonth[0], base.paidOnlineByMonth[1], paid(MONTHS3[2])],
    locations: db.locations.length,
    kyc: t.razorpay.kyc,
    domain: own ? `www.${t.domain.ownDomain}` : `${t.domain.slug}.sites.scrimpifysoftware.com`,
    sslOk: t.domain.status === 'Live',
    dedicated: base.dedicated === 'Active' ? 'Active' : t.dedicatedHosting === 'Requested' ? 'Requested' : 'Off',
    offerCode: db.billing.offer?.code,
    usage: db.billing.usage,
  };
}

/** Month-to-date usage for a tenant with no live data: made up from its size, steady between renders. */
export function usageOf(r: Row) {
  return r.usage ?? { whatsapp: r.seats * 22, sms: r.seats * 4, email: r.seats * 30, requests: r.seats * 3900, storage: r.seats * 60 };
}

export function useTenants(): Row[] {
  const db = useDb();
  const p = usePlatform();
  return p.tenants.map((t) => (t.id === LAKESIDE ? lakesideRow(db, p) : { ...t, live: false }));
}
export function useTenant(id: string): Row | undefined { return useTenants().find((t) => t.id === id); }
export const tenantName = (id: string) => (id === LAKESIDE ? (getDb().tenant.publishedBrand?.name ?? getDb().tenant.brand.name) : getPlatform().tenants.find((t) => t.id === id)?.name ?? id);

/** Every SSPL invoice, Lakeside's from the Sprint 1 database. */
export function useInvoices(): OpsInvoice[] {
  const db = useDb();
  const p = usePlatform();
  return [...db.billing.invoices.map((i) => ({ ...i, tenantId: LAKESIDE })), ...p.invoices].sort((a, b) => b.issued.localeCompare(a.issued));
}
export const invoiceTotal = (i: { lines: { amount: number }[] }) => i.lines.reduce((n, l) => n + l.amount, 0);
export const gstOf = (n: number) => Math.round(n * 0.18);

export const STATE_KIND: Record<string, 'ok' | 'warn' | 'bad' | 'info' | undefined> = { Active: 'ok', Trial: 'info', TrialEnded: 'warn', PastDue: 'bad', Restricted: 'bad', Suspended: 'bad', Cancelled: undefined };
export const STATE_LABEL: Record<string, string> = { TrialEnded: 'Trial ended', PastDue: 'Past due' };
export const stateLabel = (s: string) => STATE_LABEL[s] ?? s;

// ---- actions ---------------------------------------------------------------------------
const nowIso = () => new Date().toISOString().slice(0, 16);
/** A line in Tenant Admin's audit log, so the owner sees what SSPL did. */
const tenantAudit = (d: Db, text: string, before?: string, after?: string) => d.audit.unshift({ id: `a-${Math.random().toString(36).slice(2, 8)}`, at: nowIso(), actor: 'Cowos team', area: 'Pricing', text, before, after });
export const nextFirst = (iso = todayIso()) => { const d = new Date(iso + 'T00:00'); const n = new Date(d.getFullYear(), d.getMonth() + 1, 1); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-01`; };

function setStateRaw(id: string, state: TenantState, text: string, reason?: string) {
  if (id === LAKESIDE) {
    update((d) => { const before = d.tenant.status; d.tenant.status = state as Db['tenant']['status']; tenantAudit(d, text, before, state); });
    updatePlatform((p) => { const t = p.tenants.find((x) => x.id === id)!; t.suspendedReason = state === 'Suspended' ? reason : undefined; opsAudit(p, actor(), `${tenantName(id)}: ${text}${reason ? `. Reason: ${reason}` : ''}`); });
  } else {
    updatePlatform((p) => { const t = p.tenants.find((x) => x.id === id)!; t.state = state; t.suspendedReason = state === 'Suspended' ? reason : undefined; opsAudit(p, actor(), `${t.name}: ${text}${reason ? `. Reason: ${reason}` : ''}`); });
  }
}

export function suspend(id: string, reason: string) { setStateRaw(id, 'Suspended', 'Suspended', reason); }
export function reinstate(id: string, to: TenantState) { setStateRaw(id, to, `Reinstated to ${stateLabel(to)}`); }

/** FR-SA-060: Trial or TrialEnded to Active once a plan is agreed. */
export function activate(id: string, plan: Plan) {
  if (id === LAKESIDE) update((d) => { d.billing.planId = plan.id; d.tenant.planName = `${plan.type === 'Usage' ? 'Usage' : 'Fixed'} · ${plan.name}`; d.billing.payment ??= { kind: 'Razorpay payment link', since: todayIso() }; });
  else updatePlatform((p) => { const t = p.tenants.find((x) => x.id === id)!; t.planId = plan.id; t.trial = undefined; t.payment ??= 'Razorpay payment link'; });
  setStateRaw(id, 'Active', `Activated on the ${plan.name} plan`);
}

/** Choose or switch a plan: at once during a trial, from the 1st of next month once Active (Pricing Rule #12). */
export function assignPlan(id: string, plan: Plan, inTrial: boolean) {
  const from = nextFirst();
  if (id === LAKESIDE) update((d) => {
    if (inTrial) { d.billing.planId = plan.id; d.billing.scheduled = undefined; tenantAudit(d, `Cowos set your plan to ${plan.name}`); }
    else { d.billing.scheduled = { planId: plan.id, from }; tenantAudit(d, `Cowos scheduled a switch to ${plan.name} from ${from}`); }
  });
  else updatePlatform((p) => { const t = p.tenants.find((x) => x.id === id)!; if (inTrial) { t.planId = plan.id; t.scheduledPlan = undefined; } else t.scheduledPlan = { planId: plan.id, from }; });
  updatePlatform((p) => opsAudit(p, actor(), `${tenantName(id)}: ${inTrial ? `plan set to ${plan.name}` : `switch to ${plan.name} scheduled from ${from}`}`));
}

export function cancelSwitch(id: string) {
  if (id === LAKESIDE) update((d) => { d.billing.scheduled = undefined; tenantAudit(d, 'Cowos cancelled the scheduled plan switch'); });
  else updatePlatform((p) => { p.tenants.find((x) => x.id === id)!.scheduledPlan = undefined; });
  updatePlatform((p) => opsAudit(p, actor(), `${tenantName(id)}: scheduled plan switch cancelled`));
}

export function setPayment(id: string, kind: 'Razorpay payment link' | 'UPI Autopay') {
  if (id === LAKESIDE) update((d) => { d.billing.payment = { kind, since: todayIso() }; tenantAudit(d, `Cowos recorded how you pay: ${kind}`); });
  else updatePlatform((p) => { p.tenants.find((x) => x.id === id)!.payment = kind; });
  updatePlatform((p) => opsAudit(p, actor(), `${tenantName(id)}: payment method set to ${kind}`));
}

export function attachOffer(id: string, code: string, reason: string) {
  const o = getPlatform().offers.find((x) => x.code === code)!;
  if (id === LAKESIDE) update((d) => { d.billing.offer = { code: o.code, text: o.text, monthsLeft: o.freeMonths }; tenantAudit(d, `Cowos added offer code ${o.code}`); });
  updatePlatform((p) => {
    const off = p.offers.find((x) => x.code === code)!; off.used += 1; off.usedBy.push(tenantName(id));
    const t = p.tenants.find((x) => x.id === id)!; if (id !== LAKESIDE) t.offerCode = code;
    opsAudit(p, actor(), `${tenantName(id)}: offer code ${code} attached. Reason: ${reason}`);
  });
}
export function removeOffer(id: string, code: string, reason: string) {
  if (id === LAKESIDE) update((d) => { d.billing.offer = undefined; tenantAudit(d, `Cowos removed offer code ${code}`); });
  updatePlatform((p) => {
    const off = p.offers.find((x) => x.code === code);
    if (off) { off.used = Math.max(0, off.used - 1); off.usedBy = off.usedBy.filter((n) => n !== tenantName(id)); }
    if (id !== LAKESIDE) p.tenants.find((x) => x.id === id)!.offerCode = undefined;
    opsAudit(p, actor(), `${tenantName(id)}: offer code ${code} removed. Reason: ${reason}`);
  });
}

function nextInvoiceNumber(): string {
  const all = [...getDb().billing.invoices, ...getPlatform().invoices].map((i) => Number(i.number.split('/').pop()) || 0);
  const n = Math.max(144, ...all) + 1;
  const y = Number(todayIso().slice(2, 4));
  const fy = Number(todayIso().slice(5, 7)) >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
  return `SSPL/${fy}/${String(n).padStart(4, '0')}`;
}

/** The lines the monthly run would write for a tenant (FR-PL-060): plan fee, message lines above the allowance, offer discount. */
export function draftLines(r: Row, plans: Plan[], offerMonthsCredit: number): { text: string; amount: number }[] {
  const plan = plans.find((p) => p.id === r.planId);
  const lines: { text: string; amount: number }[] = [];
  if (plan?.type === 'Fixed fee') lines.push({ text: `${plan.name} plan, one month`, amount: plan.fee ?? 0 });
  if (plan?.type === 'Usage') lines.push({ text: 'Server usage (requests and storage)', amount: Math.round(usageOf(r).requests / 1000 * 9) });
  const u = usageOf(r);
  const msgs = messageLines({ ...getDb().billing, usage: u }, plan);
  for (const m of msgs) if (m.amount > 0) lines.push({ text: `${m.channel === 'whatsapp' ? 'WhatsApp' : m.channel === 'sms' ? 'SMS' : 'Email'} above allowance (${m.extra.toLocaleString('en-IN')} messages)`, amount: m.amount });
  if (r.offerCode) {
    const fee = lines.filter((l) => l.text.includes('plan') || l.text.startsWith('Server')).reduce((n, l) => n + l.amount, 0);
    const msg = lines.filter((l) => l.text.includes('above allowance')).reduce((n, l) => n + l.amount, 0);
    if (fee) lines.push({ text: `Offer ${r.offerCode}: plan fee waived`, amount: -fee });
    if (msg && offerMonthsCredit) lines.push({ text: `Offer ${r.offerCode}: message credit`, amount: -Math.min(msg, offerMonthsCredit) });
  }
  return lines;
}

export function raiseInvoice(id: string, lines: { text: string; amount: number }[]) {
  const today = todayIso();
  const due = addDays(today, getPlatform().settings.paymentTermsDays);
  const inv = { id: `si-${Math.random().toString(36).slice(2, 8)}`, number: nextInvoiceNumber(), month: today.slice(0, 7), issued: today, due, lines, paid: false };
  if (id === LAKESIDE) update((d) => { d.billing.invoices.unshift(inv); tenantAudit(d, `Cowos raised invoice ${inv.number}`); });
  else updatePlatform((p) => { p.invoices.unshift({ ...inv, tenantId: id }); });
  updatePlatform((p) => opsAudit(p, actor(), `${tenantName(id)}: invoice ${inv.number} raised, payment link sent by email and WhatsApp`));
  return inv.number;
}

export function markPaid(inv: OpsInvoice) {
  if (inv.tenantId === LAKESIDE) update((d) => { const i = d.billing.invoices.find((x) => x.id === inv.id); if (i) i.paid = true; tenantAudit(d, `Cowos marked invoice ${inv.number} paid`); if (d.tenant.status === 'PastDue' && !d.billing.invoices.some((x) => !x.paid && x.due < todayIso())) d.tenant.status = 'Active'; });
  updatePlatform((p) => {
    const i = p.invoices.find((x) => x.id === inv.id); if (i) i.paid = true;
    const t = p.tenants.find((x) => x.id === inv.tenantId);
    if (t && inv.tenantId !== LAKESIDE && t.state === 'PastDue' && !p.invoices.some((x) => x.tenantId === t.id && !x.paid && x.due < todayIso())) t.state = 'Active';
    opsAudit(p, actor(), `${tenantName(inv.tenantId)}: invoice ${inv.number} marked paid (offline)`);
  });
}

/** Trial overrides (FR-SA-042). The state is worked out from usage and limits (eng review 8, D3). */
export function overrideTrial(r: Row, next: { days: number; milestone: number; graceDays: number; messageCap: number }): string {
  const t = r.trial!;
  const ends = next.days <= t.dayOf || next.milestone <= t.bookingsSoFar;
  let state: TenantState = r.state;
  if (r.state === 'Trial' && ends) state = 'TrialEnded';
  else if (r.state === 'TrialEnded' && !ends) state = 'Trial';
  const text = `Trial override: ${t.days}→${next.days} days, ${t.milestone}→${next.milestone} bookings, grace ${t.graceDays}→${next.graceDays} days, message cap ${t.messageCap}→${next.messageCap} a day`;
  if (r.id === LAKESIDE) update((d) => { d.tenant.trial.days = next.days; d.tenant.trial.milestone = next.milestone; if (state !== r.state) d.tenant.status = state as Db['tenant']['status']; tenantAudit(d, 'Cowos changed your trial', `${t.days} days, ${t.milestone} bookings`, `${next.days} days, ${next.milestone} bookings`); });
  updatePlatform((p) => {
    const pt = p.tenants.find((x) => x.id === r.id)!;
    pt.trial = { ...(pt.trial ?? t), ...next, dayOf: t.dayOf, bookingsSoFar: t.bookingsSoFar };
    if (r.id !== LAKESIDE) { pt.state = state; pt.trialEnds = addDays(todayIso(), next.days - t.dayOf); }
    opsAudit(p, actor(), `${r.name}: ${text}${state !== r.state ? `. State ${stateLabel(r.state)} → ${stateLabel(state)} (reason: override)` : ''}`);
  });
  return state !== r.state ? `${r.name} is now ${stateLabel(state)}.` : 'Trial limits saved.';
}

export function setDedicated(id: string, v: 'Off' | 'Requested' | 'Active') {
  if (id === LAKESIDE) update((d) => { d.tenant.dedicatedHosting = v === 'Off' ? 'Off' : 'Requested'; });
  updatePlatform((p) => { p.tenants.find((x) => x.id === id)!.dedicated = v; opsAudit(p, actor(), `${tenantName(id)}: dedicated hosting set to ${v}`); });
}

export function setNotes(id: string, notes: string) {
  updatePlatform((p) => { p.tenants.find((x) => x.id === id)!.notes = notes; opsAudit(p, actor(), `${tenantName(id)}: notes edited`); });
}

/** Approve a first publish (FR-SA-010): the site goes live. */
export function decideReview(reviewId: string, status: 'Approved' | 'Changes asked', note?: string) {
  updatePlatform((p) => {
    const r = p.reviews.find((x) => x.id === reviewId)!; r.status = status; r.note = note;
    const t = p.tenants.find((x) => x.id === r.tenantId);
    if (t && status === 'Approved') t.firstPublished = todayIso();
    opsAudit(p, actor(), `${tenantName(r.tenantId)}: first publish ${status === 'Approved' ? 'approved, site is live' : `sent back. Changes asked: ${note}`}`);
  });
}

export const useDbAndPlatform = () => ({ db: useDb(), p: usePlatform() });
