import type { Cell, Db, PassPack, SeatMap } from './types';
import { addDays, rowLetter, todayIso } from './format';
import { samplePlan } from './plan';
import { defaultSite } from './site';

const empty = (): Cell => ({ kind: 'empty' });

/** "Rows of desks" template: desk rows separated by an aisle row (US-4.6). */
export function rowsOfDesks(rows: number, cols: number, productId?: string, seatTypeId = 'st-open'): Cell[] {
  const cells: Cell[] = Array.from({ length: rows * cols }, empty);
  let seatRow = 0;
  for (let r = 0; r < rows; r++) {
    if (r > 0 && r % 3 === 0) {
      for (let c = 0; c < cols; c++) cells[r * cols + c] = { kind: 'aisle' };
      continue;
    }
    let n = 1;
    for (let c = 0; c < cols; c++) {
      cells[r * cols + c] = { kind: 'desk', label: `${rowLetter(seatRow)}${n++}`, productId, seatTypeId, tags: [] };
    }
    seatRow++;
  }
  return cells;
}

export function blankCells(rows: number, cols: number): Cell[] {
  return Array.from({ length: rows * cols }, empty);
}

/** Spread a plain grid into pods: map[c] is the new column of old column c; the other columns become aisle. */
function podify(cells: Cell[], rows: number, cols: number, map: number[], newCols: number): Cell[] {
  const out: Cell[] = Array.from({ length: rows * newCols }, empty);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) out[r * newCols + map[c]] = cells[r * cols + c];
    for (let c = 0; c < newCols; c++) if (out[r * newCols + c].kind === 'empty' && cells[r * cols].kind === 'aisle') out[r * newCols + c] = { kind: 'aisle' };
  }
  return out;
}

function groundMap(): SeatMap {
  const rows = 8, cols = 8;
  let cells = rowsOfDesks(rows, cols, 'p-hot');
  // a few cubicles and partition desks in the last desk row
  for (let c = 0; c < 4; c++) {
    const i = 7 * cols + c; // row index 7
    if (cells[i].kind === 'desk') cells[i].seatTypeId = 'st-cubicle';
  }
  for (let c = 4; c < 8; c++) {
    const i = 7 * cols + c;
    if (cells[i].kind === 'desk') cells[i].seatTypeId = 'st-partition';
  }
  cells[0].tags = ['window', 'power'];
  // pods of 3 + 3 + 2 seats with aisles between, a cabin and a meeting room on the right
  // the right-hand block is sized by capacity: a 4-person cabin is 2×2, 6 people 2×3, the 10-seat boardroom 3×5
  const nc = 16;
  cells = podify(cells, rows, cols, [0, 1, 2, 4, 5, 6, 8, 9], nc);
  const place = (r: number, c: number, h: number, w: number, kind: 'cabin' | 'room', label: string, productId: string, capacity: number, tags: string[] = []) => {
    for (let dr = 0; dr < h; dr++)
      for (let dc = 0; dc < w; dc++)
        cells[(r + dr) * nc + c + dc] = { kind, label: dr === 0 && dc === 0 ? label : undefined, productId, blockId: label, capacity, tags };
  };
  place(0, 11, 2, 2, 'cabin', 'Cabin 1', 'p-cabin', 4, ['window']);
  place(0, 13, 2, 3, 'cabin', 'Cabin 2', 'p-cabin', 6, ['window', 'whiteboard']);
  place(3, 11, 3, 5, 'room', 'Boardroom', 'p-room', 10, ['screen', 'whiteboard']);
  place(6, 11, 2, 2, 'room', 'Huddle', 'p-room', 4, ['screen']);
  cells[2 * nc + 13] = { kind: 'label', label: 'Pantry' };
  cells[7 * nc + 10] = { kind: 'entrance' };
  return {
    id: 'map-ground', floorId: 'fl-0', name: 'Ground floor · Main hall', rows, cols: nc, cells,
    publishedAt: addDays(todayIso(), -20) + 'T10:00', publishedCells: structuredClone(cells),
  };
}

function firstFloorMap(): SeatMap {
  const rows = 8, cols = 8;
  let cells: Cell[] = Array.from({ length: rows * cols }, empty);
  const types = ['st-open', 'st-partition', 'st-cubicle'];
  // rows M..O: hot desks, one seat type per row; row 3: aisle; rows P..Q: dedicated desks
  const put = (r: number, letter: string, productId: string, typeFor: (r: number) => string, cols2: number) => {
    for (let c = 0; c < cols2; c++) cells[r * cols + c] = { kind: 'desk', label: letter + (c + 1), productId, seatTypeId: typeFor(r), tags: [] };
  };
  put(0, 'M', 'p-hot', () => types[0], 8); put(1, 'N', 'p-hot', () => types[1], 8); put(2, 'O', 'p-hot', () => types[2], 8);
  for (let c = 0; c < cols; c++) cells[3 * cols + c] = { kind: 'aisle' };
  put(4, 'P', 'p-ded', () => types[1], 8); put(5, 'Q', 'p-ded', () => types[1], 8);
  cells[0].tags = ['window', 'power'];
  cells[0 * cols + 5].outOfService = true;
  const nc = 13;
  cells = podify(cells, rows, cols, [0, 1, 2, 3, 5, 6, 7, 8], nc);
  const room = (r: number, c: number, label: string) => { for (let dr = 0; dr < 2; dr++) for (let dc = 0; dc < 3; dc++) cells[(r + dr) * nc + c + dc] = { kind: 'room', label: dr === 0 && dc === 0 ? label : undefined, productId: 'p-room', blockId: label, capacity: 6, tags: ['screen'] }; };
  room(0, 10, 'Neem');
  for (let dr = 0; dr < 2; dr++) for (let dc = 0; dc < 2; dc++) cells[(2 + dr) * nc + 10 + dc] = { kind: 'cabin', label: dr === 0 && dc === 0 ? 'Cabin 3' : undefined, productId: 'p-cabin', blockId: 'Cabin 3', capacity: 4, tags: ['quiet'] };
  cells[6 * nc + 10] = { kind: 'entrance' };
  return { id: 'map-first', floorId: 'fl-1', name: '1st floor · Quiet zone', rows, cols: nc, cells, publishedAt: addDays(todayIso(), -20) + 'T10:00', publishedCells: structuredClone(cells) };
}

/** The second branch (Hitec City): one floor with two pods of desks and a meeting room. */
function hitecMap(): SeatMap {
  const rows = 6, cols = 12;
  const cells: Cell[] = Array.from({ length: rows * cols }, empty);
  const letters = ['H', 'J', 'K', 'L'];
  [0, 1, 3, 4].forEach((r, i) => { for (let c = 0; c < 6; c++) cells[r * cols + c] = { kind: 'desk', label: letters[i] + (c + 1), productId: 'p2-hot', seatTypeId: 'st-open', tags: [] }; });
  for (let c = 0; c < 7; c++) cells[2 * cols + c] = { kind: 'aisle' };
  for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 4; dc++) cells[(dr) * cols + 8 + dc] = { kind: 'room', label: dr === 0 && dc === 0 ? 'Banyan' : undefined, productId: 'p2-room', blockId: 'Banyan', capacity: 8, tags: ['screen'] };
  cells[5 * cols + 7] = { kind: 'entrance' };
  return { id: 'map-hitec', floorId: 'fl-2', name: '4th floor · Hitec City', rows, cols, cells, publishedAt: addDays(todayIso(), -8) + 'T10:00', publishedCells: structuredClone(cells) };
}

/** The default site with a hero photo and a few gallery photos, so the builder preview looks like a real site. */
function seededSite() {
  const s = defaultSite();
  const hero = s.sections.find((x) => x.type === 'hero');
  if (hero) Object.assign(hero.content, { image: 'images/hall.jpg', imageAlt: 'Open desks by tall windows' });
  const gal = s.sections.find((x) => x.type === 'gallery');
  if (gal) gal.content.images = [
    { src: 'images/hot-1.jpg', alt: 'Shared desks in the main hall' }, { src: 'images/room-1.jpg', alt: 'Meeting room with a long table' },
    { src: 'images/lounge-1.jpg', alt: 'Quiet corner with a plant' }, { src: 'images/desk-1.jpg', alt: 'A dedicated desk by the window' },
    { src: 'images/hot-3.jpg', alt: 'Coworking floor with plants' }, { src: 'images/hall.jpg', alt: 'Open desks by tall windows' },
  ];
  return s;
}

const BRAND0 = { name: 'Lakeside Cowork', tagline: 'Quiet desks by the lake, Madhapur', primary: '#B45309', secondary: '#2B1A08', accent: '#0F766E', background: '#FFFBF2', // the Saffron colour set (owner, 2026-12-16)
   backgroundDark: '#0B1220', fontPair: 'pro-a', logoText: 'LC', buttonShape: 'rounded' as const, mode: 'light' as const, baseFontPx: 16, headingScale: 100 };

/** C40: the sample day-pass packs (also added to saved demo data by the store). */
export function seedPacks(): PassPack[] {
  return [
    { id: 'pk-5', name: '5 day passes', productId: 'p-hot', passes: 5, price: 2100, validDays: 30, active: true },
    { id: 'pk-10', name: '10 day passes', productId: 'p-hot', passes: 10, price: 3800, validDays: 60, active: true },
  ];
}

export function makeSeed(): Db {
  const today = todayIso();
  const customers = [
    ['c1', 'Ananya Rao', '98480 11223', 'ananya@pixelforge.in', 'Pixelforge Studio'],
    ['c2', 'Karthik Reddy', '99890 44556', 'karthik.r@gmail.com', ''],
    ['c3', 'Meera Iyer', '90300 77881', 'meera@lumen.co', 'Lumen Labs'],
    ['c4', 'Rohit Sharma', '98765 43210', 'rohit.s@outlook.com', ''],
    ['c5', 'Divya Nair', '91000 22334', 'divya@northwind.in', 'Northwind Analytics'],
    ['c6', 'Imran Shaikh', '99080 66120', 'imran@shaikh.dev', ''],
  ].map(([id, name, phone, email, company], i) => ({
    id, name, phone, email, company: company || undefined, joined: addDays(today, -90 + i * 11), notes: '',
    companyId: company ? 'co-' + id : undefined, emailReceipts: true,
    consent: { marketing: i % 2 === 0, whatsapp: true, at: addDays(today, -90 + i * 11), via: 'Booking app' },
  }));

  const mk = (n: number, customerId: string, productId: string, seatLabel: string | undefined, dayOffset: number,
    start: string, end: string, amount: number, status: Db['bookings'][number]['status'], source: Db['bookings'][number]['source'] = 'Booking app') => ({
    id: `b${n}`, ref: `CW${String(4200 + n)}`, customerId, productId, seatLabel, date: addDays(today, dayOffset),
    start, end, amount, gst: Math.round(amount * 0.18), status, source,
    events: [{ at: addDays(today, dayOffset - 1) + 'T18:20', text: `Booked by ${source === 'Booking app' ? 'customer' : 'front desk'}` }],
  });

  return {
    tenant: {
      siteMode: 'full',
      brand: { name: 'Lakeside Cowork', tagline: 'Quiet desks by the lake, Madhapur', primary: '#B45309', secondary: '#2B1A08', accent: '#0F766E', background: '#FFFBF2', backgroundDark: '#0B1220', fontPair: 'pro-a', logoText: 'LC', buttonShape: 'rounded', mode: 'light', baseFontPx: 16, headingScale: 100 },
      domain: { choice: 'cowos', slug: 'lakeside', ownDomain: '', status: 'Live' },
      publishedBrand: { name: 'Lakeside Cowork', tagline: 'Quiet desks by the lake, Madhapur', primary: '#B45309', secondary: '#2B1A08', accent: '#0F766E', background: '#FFFBF2', backgroundDark: '#0B1220', fontPair: 'pro-a', logoText: 'LC', buttonShape: 'rounded', mode: 'light', baseFontPx: 16, headingScale: 100 },
      site: seededSite(), publishedSite: seededSite(),
      versions: [
        { id: 'v12', label: 'v12', at: addDays(today, -11) + 'T10:30', by: 'Suresh Kumar', note: 'Updated prices and hero photo', snapshot: { brand: structuredClone(BRAND0), site: seededSite() } },
        { id: 'v11', label: 'v11', at: addDays(today, -26) + 'T16:05', by: 'Suresh Kumar', note: 'Added FAQ', snapshot: { brand: structuredClone(BRAND0), site: seededSite() } },
        { id: 'v10', label: 'v10', at: addDays(today, -40) + 'T09:12', by: 'Lakshmi P', note: 'First publish', snapshot: { brand: structuredClone(BRAND0), site: seededSite() } },
      ],
      razorpay: { kyc: 'Pending', mode: 'Test' }, gstin: { value: '36AABCB1234F1Z9', status: 'Verified' }, termsAccepted: true,
      profile: { legalName: 'Lakeside Cowork Private Limited', tradeName: 'Lakeside Cowork', gstRegistered: true, pan: 'AABCB1234F', address: 'Plot 12, Lakeview Road, Madhapur, Hyderabad 500081', contactEmail: 'hello@lakeside.example', contactPhone: '+91 98480 00001' },
      invoiceSettings: { prefix: 'LC', sac: '997212', bankName: 'HDFC Bank', bankAccount: '50200012345678', ifsc: 'HDFC0001234', footer: 'Thank you for working with us.', terms: 'Payment is due on receipt. Disputes within 7 days.' },
      planName: 'Trial', status: 'Trial',
      trial: { bookingsSoFar: 14, milestone: 25, dayOf: 9, days: 30 },
      dedicatedHosting: 'Off', onboardingDone: true,
    },
    locations: [{
      id: 'loc-1', name: 'Madhapur', address: '3rd Floor, Lakeview Plaza, Madhapur', city: 'Hyderabad', hours: 'Mon–Sat 8:00–21:00',
      phone: '98480 10101', holidays: [{ date: addDays(today, 24), name: 'Diwali' }], checkInWindowMins: 30, selfCheckIn: true,
      wifi: { name: 'Workloft-Members', password: 'loft@2026' },
      arrival: 'Take the lift to the 3rd floor and turn left. Reception is behind the glass doors. Visitor parking is in basement 1.',
      houseRules: ['Phone calls in the phone booths, please', 'Leave the desk clear when you go', 'Coffee and tea are free till 6 PM'],
    }, {
      id: 'loc-2', name: 'Hitec City', address: '4th Floor, Cyber Towers Annexe, Hitec City', city: 'Hyderabad', hours: 'Mon–Fri 8:00–20:00',
      phone: '98480 20202', holidays: [], checkInWindowMins: 15, selfCheckIn: false,
    }],
    floors: [
      { id: 'fl-0', locationId: 'loc-1', name: 'Ground floor', planFileName: 'ground-floor-plan.pdf', planImage: samplePlan().image, planAspect: samplePlan().aspect, planScale: 1, planX: 0, planY: 0, planOpacity: 0.5 },
      { id: 'fl-1', locationId: 'loc-1', name: '1st floor', planOpacity: 0.4 },
      { id: 'fl-2', locationId: 'loc-2', name: '4th floor', planOpacity: 0.4 },
    ],
    seatTypes: [
      { id: 'st-open', name: 'Open desk', colour: '#4A8FD6', partition: 0, description: 'Shared bench, no partition' },
      { id: 'st-partition', name: 'Partition desk', colour: '#C9892B', partition: 2, description: 'Panels on two sides' },
      { id: 'st-cubicle', name: 'Cubicle', colour: '#8A5CC9', partition: 3, description: 'Three-sided, most privacy' },
    ],
    maps: [groundMap(), firstFloorMap(), hitecMap()],
    products: [
      { id: 'p-hot', locationId: 'loc-1', name: 'Hot desk day pass', type: 'Hot desk', description: 'Any free desk, by the day', mode: 'Instant', visibility: 'Public', seatChoice: 'Optional', capacity: 0,
        prices: { day: 400, week: 1800, month: 6000 }, typePrices: { 'st-partition': { day: 500, month: 7500 }, 'st-cubicle': { day: 650, month: 9500 } }, gstIncluded: false, gstRate: 18, policyId: 'pol-day', policyByPeriod: { day: 'pol-day', week: 'pol-week', month: 'pol-2' } },
      { id: 'p-ded', locationId: 'loc-1', name: 'Dedicated desk', type: 'Dedicated desk', description: 'Your own desk, lockable drawer, 24x7 access on the 1st floor', mode: 'Instant', visibility: 'Public', seatChoice: 'Required', capacity: 0,
        prices: { month: 7500 }, typePrices: { 'st-partition': { month: 7500 } }, gstIncluded: false, gstRate: 18, policyId: 'pol-2', policyByPeriod: { month: 'pol-2' } },
      { id: 'p-cabin', locationId: 'loc-1', name: 'Private cabins', type: 'Private cabin', description: '4-seat lockable cabins, monthly', mode: 'Request', visibility: 'Public', seatChoice: 'Off', capacity: 1,
        prices: { week: 11000, month: 38000 }, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: 'pol-2', policyByPeriod: { week: 'pol-week', month: 'pol-2' } },
      { id: 'p-room', locationId: 'loc-1', name: 'Meeting rooms', type: 'Meeting room', description: 'Boardroom for 10, huddle for 4', mode: 'Instant', visibility: 'Public', seatChoice: 'Off', capacity: 1,
        prices: { hour: 600, halfDay: 2000, day: 3600 }, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: 'pol-1', policyByPeriod: { hour: 'pol-1', halfDay: 'pol-day', day: 'pol-day' }, minHours: 1,
        addOns: [{ id: 'ao-lunch', name: 'Lunch for the room', price: 180, per: 'per person' }, { id: 'ao-proj', name: 'Projector', price: 200, per: 'per booking' }] },
      { id: 'p-virtual', locationId: 'loc-1', name: 'Virtual office', type: 'Virtual office', description: 'Registered address and mail handling', mode: 'Enquire', visibility: 'Public', seatChoice: 'Off', capacity: 50,
        prices: { month: 1500 }, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: 'pol-2', policyByPeriod: { month: 'pol-2' } },
      { id: 'p2-hot', locationId: 'loc-2', name: 'Hot desk day pass', type: 'Hot desk', description: 'Any free desk at Hitec City, by the day', mode: 'Instant', visibility: 'Public', seatChoice: 'Optional', capacity: 0,
        prices: { day: 450, month: 6500 }, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: 'pol-day', policyByPeriod: { day: 'pol-day', month: 'pol-2' } },
      { id: 'p2-room', locationId: 'loc-2', name: 'Meeting room', type: 'Meeting room', description: 'Banyan, seats 8, with a screen', mode: 'Instant', visibility: 'Public', seatChoice: 'Off', capacity: 1,
        prices: { hour: 700 }, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: 'pol-1', policyByPeriod: { hour: 'pol-1' }, minHours: 1 },
    ],
    policies: [
      { id: 'pol-1', name: 'Hourly', bestFor: 'Meeting rooms by the hour', tiers: [{ hoursBefore: 24, refundPct: 100 }, { hoursBefore: 2, refundPct: 50 }, { hoursBefore: 0, refundPct: 0 }] },
      { id: 'pol-day', name: 'Daily', bestFor: 'Day passes and half days', tiers: [{ hoursBefore: 24, refundPct: 100 }, { hoursBefore: 6, refundPct: 50 }, { hoursBefore: 0, refundPct: 0 }] },
      { id: 'pol-week', name: 'Weekly', bestFor: 'Week passes', tiers: [{ hoursBefore: 72, refundPct: 100 }, { hoursBefore: 24, refundPct: 50 }, { hoursBefore: 0, refundPct: 0 }] },
      { id: 'pol-2', name: 'Monthly', bestFor: 'Monthly desks, cabins and virtual offices', tiers: [{ hoursBefore: 168, refundPct: 100 }, { hoursBefore: 72, refundPct: 50 }, { hoursBefore: 0, refundPct: 0 }] },
    ],
    amenities: [
      ['Wi-Fi', 'wifi', true, false, 'Fibre, 500 Mbps'], ['Pantry', 'utensils', true, false, ''], ['Coffee and tea', 'coffee', true, false, 'Free till 6 PM'],
      ['Fridge', 'snowflake', true, false, ''], ['Microwave or oven', 'microwave', false, false, ''], ['Printer', 'printer', true, true, '₹3 a page'],
      ['Parking', 'car', true, true, '₹50/day'], ['Power backup', 'zap', true, false, ''], ['AC', 'wind', true, false, ''],
      ['Lockers', 'lock', false, false, ''], ['Phone booth', 'phone', true, false, ''], ['Reception', 'bell', true, false, ''],
    ].map(([name, icon, on, paid, note], i) => ({ id: `am-${i}`, name: name as string, icon: icon as string, on: on as boolean, paid: paid as boolean, note: note as string })),
    customers,
    bookings: [
      mk(1, 'c1', 'p-hot', 'A3', 0, '09:00', '18:00', 400, 'Checked in'),
      mk(2, 'c2', 'p-hot', 'A4', 0, '09:00', '18:00', 400, 'Confirmed'),
      mk(3, 'c3', 'p-room', 'Boardroom', 0, '14:00', '16:00', 1200, 'Confirmed'),
      mk(4, 'c4', 'p-hot', 'B2', 0, '09:00', '18:00', 400, 'Confirmed', 'Walk-in'),
      mk(5, 'c5', 'p-hot', 'D2', 1, '09:00', '18:00', 650, 'Confirmed'),
      mk(6, 'c1', 'p-room', 'Boardroom', 2, '11:00', '12:00', 600, 'Confirmed'),
      mk(7, 'c6', 'p-hot', 'C5', -1, '09:00', '18:00', 400, 'Completed'),
      mk(8, 'c2', 'p-hot', 'A4', -3, '09:00', '18:00', 400, 'Cancelled'),
      mk(9, 'c3', 'p-cabin', 'Cabin 1', 0, '00:00', '23:59', 38000, 'Pending'),
      { ...mk(10, 'c1', 'p-ded', 'P2', -27, '00:00', '23:59', 7500, 'Confirmed'), endDate: addDays(today, 2), period: 'month' as const },
      mk(11, 'c1', 'p-room', 'Neem', 4, '10:00', '12:00', 1200, 'Confirmed'),
      mk(12, 'c1', 'p-room', 'Boardroom', -9, '10:00', '12:00', 1200, 'Completed'),
      mk(13, 'c1', 'p-room', 'Neem', -6, '15:00', '16:00', 600, 'Cancelled'),
      // a full day of meeting rooms today, so the room timeline has something to show
      mk(14, 'c5', 'p-room', 'Boardroom', 0, '09:00', '10:30', 900, 'Checked in'),
      mk(15, 'c4', 'p-room', 'Boardroom', 0, '11:00', '12:00', 600, 'Confirmed', 'Phone'),
      mk(16, 'c6', 'p-room', 'Huddle', 0, '10:00', '11:00', 600, 'Confirmed'),
      mk(17, 'c2', 'p-room', 'Huddle', 0, '13:00', '15:30', 1500, 'Confirmed'),
      mk(18, 'c1', 'p-room', 'Huddle', 0, '17:00', '18:00', 600, 'Pending'),
      mk(19, 'c3', 'p-room', 'Neem', 0, '09:30', '12:30', 1800, 'Confirmed'),
      mk(20, 'c5', 'p-room', 'Neem', 0, '16:00', '18:00', 1200, 'Confirmed'),
      mk(21, 'c6', 'p-room', 'Boardroom', 1, '10:00', '13:00', 1800, 'Confirmed'),
      mk(22, 'c2', 'p-room', 'Huddle', 1, '15:00', '16:00', 600, 'Confirmed'),
      mk(23, 'c4', 'p-hot', 'A2', 3, '09:00', '18:00', 400, 'Confirmed'),
      mk(24, 'c3', 'p-hot', 'B4', 6, '09:00', '18:00', 400, 'Confirmed'),
      mk(25, 'c6', 'p-hot', 'C1', -12, '09:00', '18:00', 400, 'Completed'),
      mk(26, 'c5', 'p-room', 'Huddle', -15, '14:00', '15:00', 600, 'No-show'),
      mk(27, 'c4', 'p-hot', 'A1', 9, '09:00', '18:00', 400, 'Cancelled'),
      // Hitec City
      mk(28, 'c3', 'p2-hot', 'H2', 0, '09:00', '18:00', 450, 'Confirmed'),
      mk(29, 'c5', 'p2-room', 'Banyan', 0, '11:00', '13:00', 1400, 'Confirmed'),
      mk(30, 'c2', 'p2-room', 'Banyan', 0, '15:00', '16:00', 700, 'Confirmed'),
    ],
    promos: [
      { id: 'pr1', code: 'WELCOME10', kind: 'percent', value: 10, validTill: addDays(today, 60), usedCount: 7, active: true, public: true, productIds: ['p-hot', 'p-ded'], note: '10% off your first day pass or desk' },
      { id: 'pr3', code: 'MONSOON10', kind: 'percent', value: 10, validTill: addDays(today, 22), usedCount: 3, active: true, public: true, productIds: ['p-room'], minHours: 3, note: '10% off rooms booked for 3 hours or more' },
      { id: 'pr2', code: 'ANANYA500', kind: 'flat', value: 500, forCustomerId: 'c1', validTill: addDays(today, 30), usedCount: 0, maxUses: 1, active: true },
    ],
    enquiries: [
      { id: 'e1', kind: 'Tour', name: 'Sandeep Varma', phone: '98490 55012', when: addDays(today, 1) + ' 11:00', message: 'Team of 6, looking for a cabin from next month.', status: 'New', createdAt: addDays(today, 0) + 'T08:40' },
      { id: 'e2', kind: 'Request to book', name: 'Pooja Menon', phone: '90001 23456', productId: 'p-cabin', message: 'Cabin 1 for 3 months starting the 1st.', status: 'Contacted', createdAt: addDays(today, -2) + 'T16:05' },
      { id: 'e3', kind: 'Enquiry', name: 'Vikram Singh', phone: '99999 11111', productId: 'p-virtual', message: 'Do you provide GST registration address?', status: 'New', createdAt: addDays(today, -1) + 'T12:30' },
      { id: 'e4', kind: 'Tour', name: 'Neha Gupta', phone: '98480 33445', when: addDays(today, 2) + ' 16:00', message: 'Freelancer, wants to see the quiet zone first.', status: 'Tour booked', createdAt: addDays(today, -3) + 'T10:15' },
      { id: 'e5', kind: 'Enquiry', name: 'Arjun Das', phone: '99123 45678', productId: 'p-ded', message: 'Two dedicated desks for my team.', status: 'Won', createdAt: addDays(today, -12) + 'T11:00' },
      { id: 'e6', kind: 'Enquiry', name: 'Farah Khan', phone: '90909 80808', productId: 'p-cabin', message: 'Cabin for 8 under ₹30,000?', status: 'Lost', createdAt: addDays(today, -20) + 'T17:40' },
    ],
    invoices: [
      { id: 'i1', number: 'LC/26-27/0101', bookingId: 'b7', customerId: 'c6', date: addDays(today, -1), amount: 400, gst: 72, paid: true, kind: 'Invoice' },
      { id: 'i2', number: 'LC/26-27/0102', bookingId: 'b1', customerId: 'c1', date: today, amount: 400, gst: 72, paid: true, kind: 'Invoice' },
      { id: 'i4', number: 'LC/26-27/0071', bookingId: 'b10', customerId: 'c1', date: addDays(today, -27), amount: 7500, gst: 1350, paid: true, kind: 'Invoice' },
      { id: 'i5', number: 'LC/26-27/0088', bookingId: 'b12', customerId: 'c1', date: addDays(today, -9), amount: 1200, gst: 216, paid: true, kind: 'Invoice' },
      { id: 'i6', number: 'LC/26-27/0092', bookingId: 'b13', customerId: 'c1', date: addDays(today, -7), amount: 600, gst: 108, paid: true, kind: 'Invoice' },
      { id: 'i7', number: 'LC/26-27/CN-0009', bookingId: 'b13', customerId: 'c1', date: addDays(today, -6), amount: 600, gst: 108, paid: true, kind: 'Credit note' },
      { id: 'i3', number: 'LC/26-27/CN-0007', bookingId: 'b8', customerId: 'c2', date: addDays(today, -3), amount: 400, gst: 72, paid: true, kind: 'Credit note' },
      { id: 'i8', number: 'LC/26-27/0079', customerId: 'c1', date: addDays(today, -12), amount: 3220, gst: 580, paid: true, kind: 'Invoice', packPurchaseId: 'pp1' },
    ],
    // C40: day-pass packs for the Madhapur hot desk (₹472 a day with GST), and one Ananya bought
    passPacks: seedPacks(),
    packPurchases: [{ id: 'pp1', packId: 'pk-10', customerId: 'c1', bought: addDays(today, -12), expires: addDays(today, 48), passes: 10, usedBookingIds: ['seed-used-1', 'seed-used-2', 'seed-used-3'], invoiceId: 'i8' }],
    staff: [
      { id: 's1', name: 'Suresh Kumar', email: 'suresh@lakeside.example', role: 'Owner', locationIds: ['loc-1', 'loc-2'], invited: false, active: true, phone: '+91 98480 00001' },
      { id: 's2', name: 'Lakshmi P', email: 'lakshmi@lakeside.example', role: 'Front desk', locationIds: ['loc-1'], invited: false, active: true, phone: '+91 98480 00002' },
    ],
    companies: [
      { id: 'co-c1', name: 'Pixelforge Studio', gstin: '29AABCP1234F1ZX', billingAddress: '4th Floor, Indiranagar, Bengaluru', adminContact: 'ananya@pixelforge.in' },
      { id: 'co-c3', name: 'Lumen Labs', billingAddress: 'Banjara Hills, Hyderabad', adminContact: 'meera@lumen.co' },
      { id: 'co-c5', name: 'Northwind Analytics', billingAddress: 'Gachibowli, Hyderabad', adminContact: 'divya@northwind.in' },
    ],
    dpdp: [
      { id: 'dp1', customerId: 'c6', kind: 'Download', status: 'Open', received: addDays(today, -4), due: addDays(today, 26) },
    ],
    audit: [
      { id: 'a3', at: addDays(today, -11) + 'T10:30', actor: 'Suresh Kumar', area: 'Publish', text: 'Published v12', after: 'Updated prices and hero photo' },
      { id: 'a2', at: addDays(today, -20) + 'T12:10', actor: 'Suresh Kumar', area: 'Pricing', text: 'Changed Hot desk day pass price', before: '₹450', after: '₹500' },
      { id: 'a1', at: addDays(today, -40) + 'T09:00', actor: 'Suresh Kumar', area: 'Staff', text: 'Invited Lakshmi P as Front desk' },
    ],
    billing: {
      plans: [
        { id: 'pl-growth', name: 'Growth', type: 'Fixed fee', fee: 4999, blurb: 'One flat monthly fee. Server usage unlimited.', visibility: 'Public', active: true, allowance: { whatsapp: 1000, sms: 500, email: 5000 } },
        { id: 'pl-studio', name: 'Studio', type: 'Fixed fee', fee: 2499, blurb: 'For one small space. Smaller message allowance.', visibility: 'Public', active: true, allowance: { whatsapp: 500, sms: 250, email: 2500 } },
        { id: 'pl-usage', name: 'Pay as you use', type: 'Usage', blurb: 'No fee. Server usage and messages metered in slabs.', visibility: 'Public', active: true },
        { id: 'pl-old', name: 'Starter (retired)', type: 'Fixed fee', fee: 1499, blurb: 'No longer offered.', visibility: 'Hidden', active: false, allowance: { whatsapp: 200, sms: 100, email: 1000 } },
      ],
      usagePlanEnabled: false,
      offerAttempts: 0,
      usage: { whatsapp: 1240, sms: 180, email: 900, requests: 182400, storage: 3200 },
      invoices: [],
    },
    policySettings: { noShowRule: 'No refund if the customer does not check in within the window', rescheduleRule: 'Free reschedule up to 24 hours before start', gatewayFeeHandling: 'Tenant absorbs', customerNote: 'Please arrive 10 minutes early with your desk pass.', bookingEndingAlertDays: 3 },
    notifications: [
      { id: 'n1', event: 'Booking confirmed', email: true, whatsapp: true, sms: false },
      { id: 'n2', event: 'Booking ending soon', email: true, whatsapp: true, sms: false },
      { id: 'n3', event: 'Seat changed', email: true, whatsapp: true, sms: false },
      { id: 'n4', event: 'Payment receipt', email: true, whatsapp: false, sms: false },
      { id: 'n5', event: 'New enquiry (to staff)', email: true, whatsapp: false, sms: true },
    ],
  };
}

/**
 * C39 and C40: sample data for the newer features. Added to saved demo data on load, so the features show without
 * "Reset demo data"; anything already there is kept.
 */
export function sampleExtras(d: Db): Db {
  const today = todayIso();
  d.passPacks ??= seedPacks();
  d.packPurchases ??= [{ id: 'pp1', packId: 'pk-10', customerId: 'c1', bought: addDays(today, -12), expires: addDays(today, 48), passes: 10, usedBookingIds: ['seed-used-1', 'seed-used-2', 'seed-used-3'] }];
  const loc = d.locations.find((l) => l.id === 'loc-1');
  if (loc && !loc.wifi && !loc.arrival && !loc.houseRules) {
    loc.wifi = { name: 'Workloft-Members', password: 'loft@2026' };
    loc.arrival = 'Take the lift to the 3rd floor and turn left. Reception is behind the glass doors. Visitor parking is in basement 1.';
    loc.houseRules = ['Phone calls in the phone booths, please', 'Leave the desk clear when you go', 'Coffee and tea are free till 6 PM'];
  }
  // Ananya's Boardroom booking in two days already has one guest invited
  const b6 = d.bookings.find((b) => b.id === 'b6');
  if (b6 && !b6.guests) b6.guests = [{ id: 'g-seed-1', name: 'Rahul Menon', phone: '+91 98665 43210', addedAt: addDays(today, -1) }];
  return d;
}
