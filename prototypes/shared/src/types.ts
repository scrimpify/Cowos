// Mock data model for the Cowos prototypes. Shapes follow the feature documents
// (F02 to F14) loosely; this is not the real API contract.

export interface Brand {
  name: string;
  tagline: string;
  primary: string; // owner's colour
  background: string; // owner's background colour (C20)
  fontPair: string; // key into the font catalogue
  logoText: string;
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
}

export interface Floor {
  id: string;
  locationId: string;
  name: string;
  planFileName?: string; // uploaded floor plan, shown behind the grid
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
  policyId: string;
  minHours?: number;
}

export interface CancellationPolicy {
  id: string;
  name: string;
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

export type BookingStatus = 'Confirmed' | 'Checked in' | 'Completed' | 'Cancelled' | 'No-show' | 'Pending';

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
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
  joined: string;
  notes: string;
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
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Manager' | 'Front desk';
  locationIds: string[];
  invited: boolean;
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

export interface Tenant {
  brand: Brand;
  domain: DomainSettings;
  publishedBrand?: Brand;
  planName: string;
  status: 'Trial' | 'Active';
  trial: { bookingsSoFar: number; milestone: number; dayOf: number; days: number };
  dedicatedHosting: 'Off' | 'Requested';
  onboardingDone: boolean;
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
}
