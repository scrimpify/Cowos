import { ArrowRight, Check } from 'lucide-react';
import { appUrl, THEMES, type ThemeKey } from '@cowos/proto-shared';

/* Small, real-looking glimpses of the product, built in HTML (no icon grids, DESIGN.md Layout "Marketing"). */

export function Tick({ children }: { children: React.ReactNode }) {
  return <li><Check size={18} strokeWidth={2.4} aria-hidden />{children}</li>;
}

export function AdminGlimpse() {
  const rows = [
    ['AR', 'Ananya Rao', 'Window desk B4 · 9:00 to 18:00', 'Checked in', ''],
    ['KR', 'Karthik Reddy', 'Meeting room 2 · 11:00 to 13:00', 'Confirmed', 'grey'],
    ['MI', 'Meera Iyer', 'Cabin 1 · month pass', 'Paid ₹18,000', ''],
  ];
  return (
    <div className="glimpse" role="img" aria-label="Tenant Admin: today's bookings, with check-in status and payments">
      <div className="bar"><i /><i /><i /><span>admin.cowos.scrimpifysoftware.com</span></div>
      <div className="g-admin">
        <div className="side"><b><i />Lakeside</b><span className="on">Home</span><span>Bookings</span><span>Customers</span><span>Workspaces</span><span>Website</span><span>Payments</span></div>
        <div className="main">
          <h4>Today · 14 bookings</h4>
          {rows.map(([av, n, t, s, k]) => (
            <div className="g-row" key={n}><span className="av">{av}</span><span className="t"><b>{n}</b><small>{t}</small></span><span className={`tag ${k}`}>{s}</span></div>
          ))}
          <div className="g-row"><span className="av" style={{ background: 'var(--signal)', color: 'var(--ink)' }}>2</span><span className="t"><b>New enquiries</b><small>A tour request and a cabin request</small></span></div>
        </div>
      </div>
    </div>
  );
}

export function SeatGlimpse() {
  // a picked seat, booked seats, partition edges and an aisle gap, using the fixed seat colours
  const cells = ['', '', 'b', '', 'gap', 'p', 'p', 'b', '', 'b', '', '', 'gap', 'p', 'pk', 'p', '', '', 'b', 'b', 'gap', '', '', 'b'];
  return (
    <div className="glimpse" role="img" aria-label="Booking app seat picker: a customer picks seat C6 like a movie ticket">
      <div className="bar"><i /><i /><i /><span>lakeside.booking.scrimpifysoftware.com</span></div>
      <div className="g-seats">
        <div className="row" style={{ justifyContent: 'space-between' }}><b>1st floor · 9 free</b><span className="tag grey">Tue 6 Jan</span></div>
        <div className="grid">
          {cells.map((c, i) => <span key={i} className={`seat${c === 'b' ? ' booked' : ''}${c === 'pk' ? ' picked part' : ''}${c === 'p' ? ' part' : ''}${c === 'gap' ? ' gap' : ''}`}>{c === 'gap' ? '' : c === 'pk' ? 'C6' : ''}</span>)}
        </div>
        <div className="row small muted" style={{ gap: 14 }}><span>□ Free</span><span>■ Booked</span><span style={{ color: 'var(--seat-picked)', fontWeight: 700 }}>■ Yours</span></div>
        <div className="sticky" style={{ marginTop: 12 }}><span><b>Cubicle C6</b><br /><span className="muted">₹650 + GST · 1 day</span></span><span className="go">Continue</span></div>
      </div>
    </div>
  );
}

export function SiteGlimpse() {
  return (
    <div className="glimpse" role="img" aria-label="A tenant website in the Courtyard theme, with the space's own colours and a Book a desk button">
      <div className="bar"><i /><i /><i /><span>www.lakesidecowork.in</span></div>
      <div className="g-site">
        <img src="images/hall.jpg" alt="" />
        <div className="ov"><b>Coworking in Madhapur for teams that like quiet</b><span>Book a desk</span></div>
      </div>
      <div className="themes">{Object.values(THEMES).map((t) => <span key={t.key} className={`tag ${t.key === 'courtyard' ? '' : 'grey'}`}>{t.name}</span>)}</div>
    </div>
  );
}

const THEME_IMG: Record<ThemeKey, string> = { loft: 'images/hall.jpg', metro: 'images/room-2.jpg', courtyard: 'images/lounge-1.jpg', campus: 'images/hot-3.jpg', suite: 'images/cabin-1.jpg' };

/** The five launch themes, each opening the live demo tenant site in that theme (FR-MW-007). */
export function ThemeStrip() {
  return (
    <div className="themes5">
      {Object.values(THEMES).map((t) => (
        <a key={t.key} className="theme" href={appUrl('site', `#/?theme=${t.key}`)}>
          <img src={THEME_IMG[t.key]} alt="" loading="lazy" />
          <div><b>{t.name}</b><p>{t.madeFor}</p><u>See the demo site <ArrowRight size={14} style={{ verticalAlign: '-2px' }} aria-hidden /></u></div>
        </a>
      ))}
    </div>
  );
}
