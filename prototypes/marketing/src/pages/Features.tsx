import { Link } from 'react-router-dom';
import { FeatRef } from '../App';
import { ThemeStrip, Tick } from '../parts';

/* Features (FR-MW-001) and demo sites (FR-MW-007). Plain rows, grouped by job. */

const GROUPS: { id: string; title: string; line: string; items: string[] }[] = [
  { id: 'website', title: 'Website builder', line: 'Your own website, without a designer.', items: [
    'Five designs, one per kind of space: Loft, Metro, Courtyard, Campus and Suite',
    'Your logo, colours, background and fonts, changed any time after you go live',
    'Turn sections on and off, reorder them and edit the words in place',
    'Preview on phone, tablet and desktop before you publish',
    'Your own domain, like www.yourspace.in, or a free Cowos address',
    'Every published version is kept, so you can go back',
  ] },
  { id: 'booking', title: 'Booking app', line: 'One app for your customers, in your brand.', items: [
    'Customers pick a seat, cabin or meeting room on your floor map',
    'Up to 5 photos per seat, cabin or room',
    'Book by the hour, day, week or month; renew and extend in a tap',
    'Request to book and tour requests for spaces you sell in person',
    'Desk pass with a QR code; self check-in at the door',
    '"Booking ending" reminders by WhatsApp, SMS or email',
  ] },
  { id: 'spaces', title: 'Spaces and seat maps', line: 'Draw your floor once. Sell every seat.', items: [
    'Several locations and floors, each with its own floor plan',
    'Paint desks, cabins and rooms over your plan, or start from a template',
    'Seat types like open, partition and cubicle, each with its own price',
    'Amenities list shown on your website',
  ] },
  { id: 'payments', title: 'Payments and invoices', line: 'Money goes straight to your bank.', items: [
    'UPI and cards through your own Razorpay account',
    'A GST invoice for every booking, with your GSTIN and numbering',
    'Refunds and credit notes by your own cancellation policy',
    'Promo codes, including a code for one customer',
  ] },
  { id: 'desk', title: 'Front desk and customers', line: 'Run the day from one screen.', items: [
    "Today's bookings, check-in by QR or 6-digit code, walk-ins",
    'Customers, companies and their booking history',
    'Enquiries and tour requests in one list',
    'Staff accounts for managers and front desk, with an audit log',
    'Reports on bookings, revenue and occupancy',
  ] },
];

export function Features({ themesOnly }: { themesOnly?: boolean }) {
  if (themesOnly) {
    return (
      <>
        <section className="sec">
          <div className="wrap">
            <div className="sec-h"><h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Demo sites</h1><p>One sample space, Lakeside Cowork, in each of the five designs. Each opens a working website; "Book" opens the booking app with test payments.</p></div>
            <ThemeStrip />
            <p className="muted small" style={{ marginTop: 20 }}>You choose a design when you set up, and can switch any time. Your words and photos stay; only the layout and style change.</p>
          </div>
        </section>
        <FeatRef>F01 · FR-MW-007 · themes from the theme registry (D18)</FeatRef>
      </>
    );
  }
  return (
    <>
      <section className="sec tight">
        <div className="wrap">
          <div className="sec-h" style={{ marginBottom: 20 }}>
            <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Everything a coworking space needs to sell online</h1>
            <p>Every feature below is on every plan. Nothing is locked behind a bigger plan.</p>
          </div>
          <nav aria-label="Feature groups" className="row" style={{ gap: 8 }}>
            {GROUPS.map((g) => <a key={g.id} href={`#${g.id}`} className="btn" onClick={(e) => { e.preventDefault(); document.getElementById(g.id)?.scrollIntoView({ block: 'start' }); }}>{g.title}</a>)}
          </nav>
        </div>
      </section>
      <section className="sec white" style={{ paddingTop: 24 }}>
        <div className="wrap">
          {GROUPS.map((g) => (
            <div key={g.id} id={g.id} className="split" style={{ alignItems: 'start' }}>
              <div><h2>{g.title}</h2><p className="muted" style={{ marginTop: 10, fontSize: '1.0625rem' }}>{g.line}</p></div>
              <ul>{g.items.map((i) => <Tick key={i}>{i}</Tick>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="sec-h"><h2>See it on a real site</h2><p>The same sample space in each design.</p></div>
          <ThemeStrip />
          <div className="row" style={{ marginTop: 36 }}><Link to="/start" className="btn primary lg">Start free trial</Link><Link to="/pricing" className="btn lg">See pricing</Link></div>
        </div>
      </section>
      <FeatRef>F01 · FR-MW-001, FR-MW-007</FeatRef>
    </>
  );
}
