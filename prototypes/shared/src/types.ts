// Mock data model for the Cowos prototypes. Shapes follow the feature documents
// (F02 to F14) loosely; this is not the real API contract.

export type ThemeKey = 'loft' | 'metro' | 'courtyard' | 'campus' | 'suite';

export interface Brand {
  name: string;
  tagline: string;
  primary: string; // owner's colour
  secondary: string;
  accent: string;
  background: string; // owner's background colour, light mode (C20)
  backgroundDark: string; // optional dark-mode background
  fontPair: string; // key into the font catalogue
  logoText: string;
  logoImage?: string; // uploaded logo (data URL, prototype only)
  buttonShape: 'rounded' | 'pill' | 'square';
  mode: 'light' | 'dark' | 'auto';
  baseFontPx: number; // body text size, 14 to 20
  headingScale: number; // percent, 80 to 140
}

export type SectionType = 'header' | 'hero' | 'about' | 'amenities' | 'spaces' | 'gallery' | 'testimonials' | 'faq' | 'location' | 'contact' | 'cta' | 'footer';

export interface SectionStyle {
  bg?: string; // blank = theme default
  text?: string;
  align?: 'left' | 'center';
  headingSize?: 'S' | 'M' | 'L' | 'XL';
  padding?: 'compact' | 'normal' | 'roomy';
}

export interface Section {
  id: string;
  type: SectionType;
  enabled: boolean;
  style: SectionStyle;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: Record<string, any>;
}

export interface SiteConfig {
  theme: ThemeKey;
  sections: Section[];
  seoTitle: string;
  seoDescription: string;
  analyticsId: string;
  /** the booking app's sign-in and sign-up screen, designed in the website builder; published with the site */
  auth?: AuthPageConfig;
}

/** What a signed-out customer sees in the booking app (prototype, owner request 2026-12-16). Colours and fonts come from the brand. */
export interface AuthPageConfig {
  layout: 'split' | 'cover' | 'banner'; // photo beside the form, photo behind the form, photo above the form
  images: { src: string; alt: string }[]; // up to 5, shown one after another
  headline: string; // 8 words at most
  welcome: string; // 25 words at most
  points: string[]; // up to 3 short highlights
  askEmail: 'optional' | 'required';
  askCompany: boolean;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  hours: string;
  phone: string;
  holidays: { date: string; name: string }[];
  checkInWindowMins: number; // C18: validate a booking this long before and after start
  selfCheckIn: boolean; // C28: customers scan the door QR
  wifi?: { name: string; password: string }; // C39: shown on the pass once the customer is checked in
  arrival?: string; // C39: how to find the space and get in, shown on the pass and the confirmation
  houseRules?: string[]; // C39: up to 5 short rules, shown after check-in
}

export interface Floor {
  id: string;
  locationId: string;
  name: string;
  planFileName?: string; // uploaded floor plan, shown behind the grid
  planImage?: string; // downscaled data URL kept in the browser (prototype only)
  planAspect?: number; // height / width of the image
  planScale?: number; // 1 = plan as wide as the grid
  planX?: number; // offset in px from the grid left edge
  planY?: number;
  planOpacity: number;
}

export interface SeatType {
  id: string;
  name: string;
  colour: string; // Tenant Admin only (DR4-1A)
  partition: 0 | 1 | 2 | 3; // sides drawn as thick edges
  description: string;
}

export type CellKind = 'empty' | 'desk' | 'cabin' | 'room' | 'aisle' | 'wall' | 'entrance' | 'label';

export interface Cell {
  kind: CellKind;
  label?: string; // seat label or text
  productId?: string;
  seatTypeId?: string;
  blockId?: string; // cabins and rooms span several cells
  outOfService?: boolean;
  capacity?: number; // rooms and cabins: people it holds
  tags?: string[];
  photos?: { name: string; alt: string }[];
}

export interface SeatMap {
  id: string;
  floorId: string;
  name: string;
  rows: number;
  cols: number;
  cells: Cell[]; // rows * cols, row-major
  publishedAt?: string;
  publishedCells?: Cell[]; // live version; the draft is `cells`
}

export type ProductType = 'Hot desk' | 'Dedicated desk' | 'Private cabin' | 'Meeting room' | 'Event space' | 'Virtual office';
export type BookingMode = 'Instant' | 'Request' | 'Enquire';

export interface Product {
  id: string;
  locationId: string;
  name: string;
  type: ProductType;
  description: string;
  mode: BookingMode;
  visibility: 'Public' | 'Members only' | 'Hidden';
  seatChoice: 'Off' | 'Optional' | 'Required';
  capacity: number;
  prices: { hour?: number; halfDay?: number; day?: number; week?: number; month?: number };
  typePrices: Record<string, { day?: number; month?: number }>; // by seat type id (FR-TA-068j)
  gstIncluded: boolean;
  gstRate: number;
  policyId: string; // fallback policy
  policyByPeriod?: Partial<Record<'hour' | 'halfDay' | 'day' | 'week' | 'month', string>>; // one policy per booking duration
  minHours?: number;
  addOns?: { id: string; name: string; price: number; per: string }[]; // FR-BA-011
}

export interface CancellationPolicy {
  id: string;
  name: string;
  bestFor?: string; // shown next to the name, e.g. "Hourly meeting rooms"
  tiers: { hoursBefore: number; refundPct: number }[];
}

export interface Amenity {
  id: string;
  name: string;
  icon: string;
  on: boolean;
  paid: boolean;
  note: string;
}

export type BookingStatus = 'Confirmed' | 'Checked in' | 'Completed' | 'Cancelled' | 'No-show' | 'Pending' | 'Awaiting payment';

export interface Booking {
  id: string;
  ref: string; // short code shown on the desk pass
  customerId: string;
  productId: string;
  seatLabel?: string;
  date: string; // yyyy-mm-dd
  start: string; // HH:mm
  end: string;
  amount: number; // ₹ before GST
  gst: number;
  status: BookingStatus;
  source: 'Booking app' | 'Walk-in' | 'Phone';
  promo?: string;
  events: { at: string; text: string }[];
  // Added for the booking app prototype
  endDate?: string; // week and month bookings run from `date` to here
  period?: 'hour' | 'halfDay' | 'day' | 'week' | 'month';
  holdUntil?: number; // epoch ms; while in the future an 'Awaiting payment' booking holds its slot (FR-BA-017)
  payState?: 'processing' | 'slow';
  renewOf?: string;
  payMethod?: string;
  owed?: { amount: number; gst: number }; // part of the price sent by payment link and not paid yet (a move to a dearer seat)
  billTo?: string; // company id when billed to a company (FR-BA-023)
  addOns?: { name: string; price: number }[];
  checkedInAt?: string;
  group?: string; // bookings paid together (several seats)
  packPurchaseId?: string; // C40: paid with a day pass from this pack, not with money
  guests?: Guest[]; // C40: people the booker invited to a meeting room
}

/** C40: someone invited to a meeting-room booking. They get their own pass and check in with it. */
export interface Guest {
  id: string;
  name: string;
  phone: string;
  addedAt: string;
  arrivedAt?: string; // HH:mm; the booker is told on WhatsApp
}

/** C40: a bundle of day passes the tenant sells, for one workspace, used within a number of days. */
export interface PassPack {
  id: string;
  name: string;
  productId: string; // the day product the passes are for
  passes: number;
  price: number; // what the customer pays, including GST
  validDays: number;
  active: boolean;
}

/** C40: a pack a customer bought. One pass is used per desk per day. */
export interface PackPurchase {
  id: string;
  packId: string;
  customerId: string;
  bought: string; // yyyy-mm-dd
  expires: string; // last day a pass can be used for
  passes: number;
  usedBookingIds: string[];
  invoiceId?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
  joined: string;
  notes: string;
  companyId?: string; // FR-TA-111: bookings by members can bill to the company
  consent: { marketing: boolean; whatsapp: boolean; at: string; via: string }; // FR-TA-110 consent record
  gstin?: string; billingAddress?: string; emailReceipts?: boolean; // FR-BA-004 profile
  erased?: boolean; // DPDP erase: personal details removed, tax invoices kept (FR-TA-116)
  phoneVerifiedAt?: string; // set when the customer proves the phone with an OTP at the desk (C32)
}

export interface Company {
  id: string;
  name: string;
  gstin?: string;
  billingAddress: string;
  adminContact: string;
}

export interface DpdpRequest {
  id: string;
  customerId: string;
  kind: 'Download' | 'Correct' | 'Erase';
  status: 'Open' | 'Done';
  received: string;
  due: string; // 30 days after receipt
}

export interface BusinessProfile {
  legalName: string;
  tradeName: string;
  gstRegistered: boolean;
  pan: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
}

export interface InvoiceSettings {
  prefix: string;
  sac: string;
  bankName: string;
  bankAccount: string;
  ifsc: string;
  footer: string;
  terms: string;
}

export interface PromoCode {
  id: string;
  code: string;
  kind: 'percent' | 'flat';
  value: number;
  forCustomerId?: string; // C25: a code for one customer
  validTill: string;
  usedCount: number;
  maxUses?: number;
  active: boolean;
  public?: boolean; // shown on the product page (FR-BA-016)
  productIds?: string[]; // blank = every product
  minHours?: number;
  note?: string;
}

export interface Enquiry {
  id: string;
  kind: 'Tour' | 'Request to book' | 'Enquiry';
  name: string;
  phone: string;
  productId?: string;
  when?: string;
  message: string;
  status: 'New' | 'Contacted' | 'Tour booked' | 'Won' | 'Lost';
  createdAt: string;
}

export interface Invoice {
  id: string;
  number: string;
  bookingId?: string;
  customerId: string;
  date: string;
  amount: number;
  gst: number;
  paid: boolean;
  kind: 'Invoice' | 'Credit note';
  packPurchaseId?: string; // C40: invoice for a day-pass pack, not a booking
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Manager' | 'Front desk';
  locationIds: string[];
  invited: boolean;
  active: boolean; // false once deactivated (FR-TA-172)
  phone?: string;
}

export interface AuditEntry {
  id: string;
  at: string; // ISO
  actor: string;
  area: 'Staff' | 'Publish' | 'Pricing' | 'Policy' | 'Refund' | 'Check-in';
  text: string;
  before?: string;
  after?: string;
}

export interface NotificationRule {
  id: string;
  event: string;
  email: boolean;
  whatsapp: boolean;
  sms: boolean;
}

export interface DomainSettings {
  choice: 'cowos' | 'own'; // C29: two radio buttons
  slug: string;
  ownDomain: string;
  status: 'Live' | 'Waiting for DNS' | 'Not set';
}

export interface SiteVersion {
  id: string; // v12
  label: string;
  at: string; // ISO
  by: string;
  note: string;
  snapshot: { brand: Brand; site: SiteConfig };
}

export interface PolicySettings {
  noShowRule: string;
  rescheduleRule: string;
  gatewayFeeHandling: 'Tenant absorbs' | 'Deduct from refund';
  customerNote: string;
  bookingEndingAlertDays: number;
  legal?: { grievanceName: string; grievanceEmail: string; legalName: string; privacy: string; terms: string; edited: boolean };
}

export interface Tenant {
  // FR-TA-006, OQ74: chosen first in the Home checklist's Website step; unset until the owner answers
  siteMode?: 'full' | 'bookingOnly';
  brand: Brand;
  domain: DomainSettings;
  publishedBrand?: Brand;
  site: SiteConfig;
  publishedSite?: SiteConfig;
  versions: SiteVersion[]; // publish history, newest first (FR-TA-044)
  razorpay: {
    kyc: 'Pending' | 'Under review' | 'Verified'; mode: 'Test' | 'Live'; submittedAt?: string;
    // C41 (FR-TA-130, 131): how the tenant's own Razorpay account is linked. 'KYC' = a new account made through Cowos.
    connectedVia?: 'Razorpay sign-in' | 'API keys' | 'KYC';
    accountName?: string; accountId?: string; keyId?: string;
  };
  payMethods?: string[]; // C41: methods customers can pay with; undefined means all of PAY_METHODS
  gstin: { value: string; status: 'Verified' | 'Pending' };
  termsAccepted: boolean;
  profile: BusinessProfile;
  invoiceSettings: InvoiceSettings;
  planName: string;
  status: 'Trial' | 'TrialEnded' | 'Active' | 'PastDue' | 'Suspended'; // set by sign-up, plan choice and SSPL in Super Admin (FR-PL-062)
  trial: { bookingsSoFar: number; milestone: number; dayOf: number; days: number };
  dedicatedHosting: 'Off' | 'Requested';
  onboardingDone: boolean;
}

export interface Plan {
  id: string;
  name: string;
  type: 'Fixed fee' | 'Usage';
  fee?: number; // monthly, before GST (Fixed fee only)
  blurb: string;
  visibility: 'Public' | 'Hidden';
  active: boolean;
  allowance?: { whatsapp: number; sms: number; email: number }; // fair-use messages a month (D27)
}

export interface ServerInvoice {
  id: string;
  number: string;
  month: string; // yyyy-mm
  issued: string;
  due: string;
  lines: { text: string; amount: number }[]; // before GST
  paid: boolean;
}

/** Billing with SSPL. Self-serve screens are Phase 2 (D22, C27); at launch SSPL operates this from Super Admin. */
export interface Billing {
  plans: Plan[]; // the plan catalogue (D20)
  usagePlanEnabled: boolean; // the usage_plan_enabled flag
  planId?: string;
  scheduled?: { planId: string; from: string };
  payment?: { kind: 'Razorpay payment link' | 'UPI Autopay'; since: string };
  offer?: { code: string; text: string; monthsLeft: number };
  offerAttempts: number;
  alertAmount?: number;
  usage: { whatsapp: number; sms: number; email: number; requests: number; storage: number }; // this month
  invoices: ServerInvoice[];
}

export interface Db {
  tenant: Tenant;
  locations: Location[];
  floors: Floor[];
  seatTypes: SeatType[];
  maps: SeatMap[];
  products: Product[];
  policies: CancellationPolicy[];
  amenities: Amenity[];
  customers: Customer[];
  bookings: Booking[];
  promos: PromoCode[];
  enquiries: Enquiry[];
  invoices: Invoice[];
  staff: Staff[];
  notifications: NotificationRule[];
  policySettings: PolicySettings;
  audit: AuditEntry[]; // newest first (FR-TA-178)
  billing: Billing;
  companies: Company[];
  dpdp: DpdpRequest[];
  passPacks: PassPack[]; // C40
  packPurchases: PackPurchase[]; // C40
}
