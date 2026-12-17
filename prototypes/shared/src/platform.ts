import { useSyncExternalStore } from 'react';
import { addDays, todayIso } from './format';

/*
 * SSPL's platform data for the Sprint 2 prototypes: the other tenants Super Admin sees,
 * the first-publish review queue, offer codes, demo requests from the marketing site,
 * feature flags and commercial settings. Kept under its own browser key so the Sprint 1
 * mock database (Lakeside Cowork, the tenant signed in to Tenant Admin) is not reset.
 * The plan catalogue and the usage_plan_enabled flag stay in Db.billing, where Tenant Admin
 * already reads them; Super Admin edits them there.
 */

export type TenantState = 'Trial' | 'TrialEnded' | 'Active' | 'PastDue' | 'Restricted' | 'Suspended' | 'Cancelled';

export interface PlatformTenant {
  id: string;
  name: string;
  slug: string;
  city: string;
  owner: string;
  phone: string;
  email: string;
  state: TenantState;
  planId?: string; // from the plan catalogue in Db.billing.plans
  signedUp: string; // yyyy-mm-dd
  trialEnds?: string;
  firstPublished?: string;
  lastLogin: string; // ISO
  bookings30d: number;
  paidOnlineByMonth: number[]; // scorecard: last 3 months, oldest first
  seats: number;
  locations: number;
  kyc: 'Pending' | 'Under review' | 'Verified';
  domain: string; // live address
  sslOk: boolean;
  dedicated: 'Off' | 'Requested' | 'Active';
  offerCode?: string;
  notes: string;
  suspendedReason?: string;
  /** running trial (Trial and TrialEnded tenants); Lakeside keeps its own in Db.tenant.trial */
  trial?: { days: number; milestone: number; dayOf: number; bookingsSoFar: number; graceDays: number; messageCap: number };
  payment?: 'Razorpay payment link' | 'UPI Autopay';
  scheduledPlan?: { planId: string; from: string };
  usage?: { whatsapp: number; sms: number; email: number; requests: number; storage: number };
}

/** Add-ons in the plan catalogue (FR-SA-020b, D24). Hidden by default: SSPL assigns them. */
export interface AddOn {
  id: string;
  kind: 'Dedicated hosting' | 'Custom domain';
  name: string;
  description: string;
  sizes?: string; // server and database behind it, seen only by SSPL
  price: number; // ₹ a month before GST
  visibility: 'Hidden' | 'Public';
  status: 'Draft' | 'Active' | 'Retired';
}

export interface PublishReview {
  id: string;
  tenantId: string; // 'lakeside' is the Tenant Admin tenant
  submitted: string; // ISO
  checks: { text: string; ok: boolean }[];
  status: 'Waiting' | 'Approved' | 'Changes asked' | 'Paused';
  note?: string;
}

export interface OfferCode {
  id: string;
  code: string;
  text: string; // what the tenant sees
  freeMonths: number; // C19: the free duration is set on each code
  messageCredit: number; // ₹ of messages a month while free
  maxUses: number;
  used: number;
  expires: string; // yyyy-mm-dd
  status: 'Active' | 'Paused' | 'Expired';
  usedBy: string[]; // tenant names
}

export interface DemoRequest {
  id: string;
  name: string;
  business: string;
  city: string;
  phone: string;
  email: string;
  seats: string;
  when: string; // preferred time, free text
  dedicatedHosting: boolean; // C30
  message: string;
  status: 'New' | 'Contacted' | 'Demo booked' | 'Signed up' | 'Not a fit';
  createdAt: string; // ISO
  emailFailed?: boolean;
  tenantId?: string;
}

export interface SupportGrant {
  id: string;
  tenantId: string;
  requestedBy: string;
  reason: string;
  status: 'Requested' | 'Granted' | 'Ended' | 'Declined';
  at: string; // ISO
  until?: string; // ISO
}

export interface OpsInvoice {
  id: string;
  tenantId: string;
  number: string;
  month: string; // yyyy-mm
  issued: string;
  due: string;
  lines: { text: string; amount: number }[]; // before GST
  paid: boolean;
}

export interface OpsAudit { id: string; at: string; actor: string; text: string }

export interface PlatformSettings {
  trialDays: number;
  trialBookingMilestone: number;
  trialDailyMessageCap: number; // CEO review 5
  graceDays: number; // TrialEnded days before Suspend
  heavySenderMonthly: number; // alert SSPL above this many messages a month
  dedicatedCellPrice: number; // ₹ a month, D24
  messagePrice: { whatsapp: number; sms: number; email: number };
  invoiceDay: number; // day of month SSPL raises invoices
  paymentTermsDays: number; // server invoice due period
  reservedSlugs: string[];
  blockedWords: string[];
  manualVerification: boolean; // manual_verification_required flag (FR-SA-041a)
  verifyOverride: string[]; // tenant ids that always need manual review
  usageOverride: string[]; // tenant ids allowed a Usage plan while the flag is off
}

export interface Platform {
  tenants: PlatformTenant[];
  reviews: PublishReview[];
  offers: OfferCode[];
  demos: DemoRequest[];
  grants: SupportGrant[];
  invoices: OpsInvoice[];
  audit: OpsAudit[];
  settings: PlatformSettings;
  addOns: AddOn[];
}

const KEY = 'cowos-proto-platform-v2';

function seedPlatform(): Platform {
  const t = todayIso();
  const iso = (days: number, hm = '10:00') => `${addDays(t, days)}T${hm}`;
  const tenant = (p: Partial<PlatformTenant> & Pick<PlatformTenant, 'id' | 'name' | 'slug' | 'city' | 'owner' | 'state'>): PlatformTenant => ({
    phone: '98480 00000', email: `${p.slug}@example.in`, signedUp: addDays(t, -60), lastLogin: iso(-1), bookings30d: 0, paidOnlineByMonth: [0, 0, 0], seats: 30, locations: 1,
    kyc: 'Verified', domain: `${p.slug}.sites.scrimpifysoftware.com`, sslOk: true, dedicated: 'Off', notes: '', ...p,
  });
  return {
    tenants: [
      tenant({ id: 'lakeside', name: 'Lakeside Cowork', slug: 'lakeside', city: 'Hyderabad', owner: 'Suresh Kumar', phone: '98480 00001', email: 'hello@lakeside.example', state: 'Trial', signedUp: addDays(t, -9), trialEnds: addDays(t, 21), firstPublished: addDays(t, -40), lastLogin: iso(0, '09:12'), bookings30d: 14, paidOnlineByMonth: [0, 0, 9], seats: 48, locations: 2, kyc: 'Pending', notes: 'The tenant signed in to the Tenant Admin prototype. Its live data comes from Tenant Admin.' }),
      tenant({ id: 't-workloft', name: 'WorkLoft Studios', slug: 'workloft', city: 'Hyderabad', owner: 'Priya Menon', state: 'Active', planId: 'pl-growth', signedUp: addDays(t, -120), firstPublished: addDays(t, -112), bookings30d: 212, paidOnlineByMonth: [31, 38, 44], seats: 90, locations: 2, domain: 'www.workloft.in', offerCode: 'FIRST5' }),
      tenant({ id: 't-nest', name: 'The Nest Hub', slug: 'nesthub', city: 'Hyderabad', owner: 'Rahul Verma', state: 'Active', planId: 'pl-studio', signedUp: addDays(t, -95), firstPublished: addDays(t, -90), bookings30d: 61, paidOnlineByMonth: [12, 14, 11], seats: 32 }),
      tenant({ id: 't-deskdock', name: 'DeskDock', slug: 'deskdock', city: 'Bengaluru', owner: 'Kavya Iyer', state: 'PastDue', planId: 'pl-growth', signedUp: addDays(t, -150), firstPublished: addDays(t, -140), bookings30d: 88, paidOnlineByMonth: [19, 22, 17], seats: 70, notes: 'Invoice overdue 9 days. Called on Monday, promised payment by Friday.' }),
      tenant({ id: 't-banyan', name: 'Banyan Works', slug: 'banyan', city: 'Hyderabad', owner: 'Farhan Ali', state: 'Trial', signedUp: addDays(t, -3), trialEnds: addDays(t, 11), lastLogin: iso(0, '08:05'), kyc: 'Under review', seats: 24, trial: { days: 14, milestone: 25, dayOf: 3, bookingsSoFar: 2, graceDays: 30, messageCap: 50 } }),
      tenant({ id: 't-kora', name: 'Kora Coworks', slug: 'kora', city: 'Pune', owner: 'Sneha Joshi', state: 'TrialEnded', signedUp: addDays(t, -34), trialEnds: addDays(t, -4), lastLogin: iso(-5), bookings30d: 9, paidOnlineByMonth: [0, 3, 6], seats: 40, firstPublished: addDays(t, -30), trial: { days: 14, milestone: 25, dayOf: 18, bookingsSoFar: 25, graceDays: 30, messageCap: 50 }, notes: 'Trial ended. Asked for a call about the Growth plan.' }),
      tenant({ id: 't-orbit', name: 'Orbit Desk', slug: 'orbitdesk', city: 'Hyderabad', owner: 'Manoj Rao', state: 'Suspended', planId: 'pl-studio', signedUp: addDays(t, -80), firstPublished: addDays(t, -75), lastLogin: iso(-12), bookings30d: 0, paidOnlineByMonth: [4, 2, 0], seats: 18, suspendedReason: 'Fraud: fake listings reported by two customers', notes: 'Suspended pending documents.' }),
      tenant({ id: 't-greenbay', name: 'Greenbay Spaces', slug: 'greenbay', city: 'Chennai', owner: 'Lakshmi Narayan', state: 'Active', planId: 'pl-growth', signedUp: addDays(t, -200), firstPublished: addDays(t, -190), bookings30d: 140, paidOnlineByMonth: [26, 29, 33], seats: 120, locations: 3, dedicated: 'Requested', domain: 'www.greenbay.co.in' }),
    ],
    reviews: [
      { id: 'r1', tenantId: 't-banyan', submitted: iso(0, '07:40'), status: 'Waiting', checks: [{ text: 'GSTIN matches the business name', ok: true }, { text: 'Address found on the map', ok: true }, { text: 'No blocked words in the website text', ok: true }, { text: 'Photos are of a real space (not stock)', ok: false }] },
      { id: 'r2', tenantId: 't-kora', submitted: iso(-1, '18:10'), status: 'Waiting', checks: [{ text: 'GSTIN matches the business name', ok: true }, { text: 'Address found on the map', ok: true }, { text: 'No blocked words in the website text', ok: true }, { text: 'Photos are of a real space (not stock)', ok: true }] },
    ],
    offers: [
      { id: 'o1', code: 'FIRST5', text: '100% off the plan fee for 6 months, and ₹500 of messages each month', freeMonths: 6, messageCredit: 500, maxUses: 5, used: 1, expires: addDays(t, 90), status: 'Active', usedBy: ['WorkLoft Studios'] },
      { id: 'o2', code: 'WELCOME6', text: '100% off the plan fee and server usage for 6 months, and ₹500 of messages each month', freeMonths: 6, messageCredit: 500, maxUses: 5, used: 0, expires: addDays(t, 60), status: 'Active', usedBy: [] },
      { id: 'o3', code: 'OLD2025', text: '3 months free', freeMonths: 3, messageCredit: 0, maxUses: 10, used: 2, expires: addDays(t, -10), status: 'Expired', usedBy: ['The Nest Hub', 'DeskDock'] },
      { id: 'o4', code: 'PAUSED1', text: '2 months free', freeMonths: 2, messageCredit: 0, maxUses: 3, used: 0, expires: addDays(t, 30), status: 'Paused', usedBy: [] },
    ],
    demos: [
      { id: 'd1', name: 'Ritu Agarwal', business: 'Hive Collective', city: 'Hyderabad', phone: '98490 12121', email: 'ritu@hive.example', seats: '40–80', when: 'Weekday mornings', dedicatedHosting: false, message: 'We use spreadsheets and WhatsApp today.', status: 'New', createdAt: iso(0, '08:55') },
      { id: 'd2', name: 'Anil Kapoor', business: 'Spaceworks Group', city: 'Bengaluru', phone: '99000 34343', email: 'anil@spaceworks.example', seats: '200+', when: 'Any afternoon', dedicatedHosting: true, message: 'Three centres. Our IT team wants our own server and database.', status: 'Contacted', createdAt: iso(-2, '15:20'), emailFailed: true },
      { id: 'd3', name: 'Neelima Reddy', business: 'Kora Coworks', city: 'Pune', phone: '98222 56565', email: 'neelima@kora.example', seats: '20–40', when: 'Saturday', dedicatedHosting: false, message: '', status: 'Signed up', createdAt: iso(-36, '11:00'), tenantId: 't-kora' },
    ],
    grants: [
      { id: 'g1', tenantId: 't-deskdock', requestedBy: 'Asha (SSPL support)', reason: 'Owner asked for help fixing a seat map', status: 'Granted', at: iso(-1, '12:00'), until: iso(1, '12:00') },
    ],
    invoices: [
      { id: 'i1', tenantId: 't-workloft', number: 'SSPL/26-27/0141', month: addDays(t, -30).slice(0, 7), issued: addDays(t, -16), due: addDays(t, -1), lines: [{ text: 'Growth plan, one month', amount: 4999 }, { text: 'WhatsApp above allowance (212 messages)', amount: 180 }], paid: true },
      { id: 'i2', tenantId: 't-deskdock', number: 'SSPL/26-27/0142', month: addDays(t, -30).slice(0, 7), issued: addDays(t, -16), due: addDays(t, -9), lines: [{ text: 'Growth plan, one month', amount: 4999 }], paid: false },
      { id: 'i3', tenantId: 't-nest', number: 'SSPL/26-27/0143', month: addDays(t, -30).slice(0, 7), issued: addDays(t, -16), due: addDays(t, -1), lines: [{ text: 'Studio plan, one month', amount: 2499 }], paid: true },
      { id: 'i4', tenantId: 't-greenbay', number: 'SSPL/26-27/0144', month: addDays(t, -30).slice(0, 7), issued: addDays(t, -16), due: addDays(t, -1), lines: [{ text: 'Growth plan, one month', amount: 4999 }, { text: 'SMS above allowance (90 messages)', amount: 23 }], paid: true },
    ],
    audit: [
      { id: 'pa2', at: iso(-1, '12:00'), actor: 'Asha (SSPL support)', text: 'Support access granted by DeskDock owner for 48 hours' },
      { id: 'pa1', at: iso(-12, '16:30'), actor: 'Vivek (SSPL ops)', text: 'Suspended Orbit Desk: Fraud: fake listings reported by two customers' },
    ],
    settings: {
      trialDays: 14, trialBookingMilestone: 25, trialDailyMessageCap: 50, graceDays: 30, heavySenderMonthly: 20000, dedicatedCellPrice: 14999,
      messagePrice: { whatsapp: 0.85, sms: 0.25, email: 0.06 }, invoiceDay: 1, paymentTermsDays: 10,
      reservedSlugs: ['www', 'test', 'app', 'api', 'admin', 'ops', 'hooks', 'mail', 'notify', 'edge', 'cdn', 'media', 'static', 'status', 'help', 'blog', 'support', 'book', 'booking', 'sites', 'cowos', 'scrimpify'],
      blockedWords: ['casino', 'escort', 'loan guaranteed'],
      manualVerification: true, verifyOverride: [], usageOverride: [],
    },
    addOns: [
      { id: 'ao-cell', kind: 'Dedicated hosting', name: 'Dedicated cell', description: 'Your own app server and database, kept apart from other tenants.', sizes: 't4g.medium app server, db.t4g.small PostgreSQL', price: 14999, visibility: 'Hidden', status: 'Active' },
      { id: 'ao-cell-l', kind: 'Dedicated hosting', name: 'Dedicated cell, large', description: 'A larger server and database for busy multi-centre operators.', sizes: 't4g.large app server, db.t4g.medium PostgreSQL', price: 29999, visibility: 'Hidden', status: 'Draft' },
      { id: 'ao-domain', kind: 'Custom domain', name: 'Custom domain', description: 'The tenant\'s own domain for the website and booking app.', price: 0, visibility: 'Hidden', status: 'Active' },
    ],
  };
}

let platform: Platform = loadPlatform();
const listeners = new Set<() => void>();

function loadPlatform(): Platform {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as Platform; } catch { /* fall through */ }
  return seedPlatform();
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(platform)); } catch { /* storage full or blocked */ }
  listeners.forEach((l) => l());
}
// Another tab (Super Admin beside Tenant Admin, say) changed the data: pick it up.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { platform = loadPlatform(); listeners.forEach((l) => l()); } });

export function getPlatform(): Platform { return platform; }
export function updatePlatform(recipe: (draft: Platform) => void): void {
  const next = structuredClone(platform);
  recipe(next);
  platform = next;
  persist();
}
export function resetPlatform(): void { platform = seedPlatform(); persist(); }
export function usePlatform(): Platform {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => platform);
}

/** Record an SSPL action in the platform audit log, inside an updatePlatform() recipe. */
export function opsAudit(p: Platform, actor: string, text: string) {
  p.audit.unshift({ id: `pa-${Math.random().toString(36).slice(2, 8)}`, at: new Date().toISOString().slice(0, 16), actor, text });
}

/** A request from the marketing site's "Book a demo" form (FR-MW-008); Super Admin lists it (FR-SA-057). */
export function addDemoRequest(r: Omit<DemoRequest, 'id' | 'status' | 'createdAt'>): DemoRequest {
  const d: DemoRequest = { ...r, id: `d-${Math.random().toString(36).slice(2, 8)}`, status: 'New', createdAt: new Date().toISOString().slice(0, 16) };
  updatePlatform((p) => { p.demos.unshift(d); });
  return d;
}

/** Check an offer code a tenant typed (Tenant Admin, Your Cowos plan). */
export function checkOfferCode(code: string): { ok: true; offer: OfferCode } | { ok: false; why: string } {
  const o = platform.offers.find((x) => x.code === code.trim().toUpperCase());
  if (!o) return { ok: false, why: 'We could not find that code.' };
  if (o.status === 'Expired' || o.expires < todayIso()) return { ok: false, why: 'This code has expired.' };
  if (o.status === 'Paused') return { ok: false, why: 'This code is paused.' };
  if (o.used >= o.maxUses) return { ok: false, why: 'This code has been used up.' };
  return { ok: true, offer: o };
}
