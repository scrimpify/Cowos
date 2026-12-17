import { useState, type CSSProperties, type ReactNode } from 'react';
import { CalendarDays, Check, ChevronRight, Clock, FileText, Home, MapPin, QrCode, User, Wifi, Coffee, Car } from 'lucide-react';
import { FONT_PAIRS, inr, rolesFor, type Brand, type Product, type SeatType } from '@cowos/proto-shared';
import { fromPrice, useBrandFonts } from '@cowos/proto-shared';

/* The one booking app structure for every tenant, wearing the tenant's branding (D19). Seat colours are fixed.
   Every screen of the customer's journey, so the owner sees their colours, fonts and buttons everywhere. */
const SCREENS = ['Home', 'Space', 'Day and time', 'Seat', 'Pay', 'Booked', 'My bookings', 'Profile'] as const;
type Screen = (typeof SCREENS)[number];
const img = (id: string) => `${import.meta.env.BASE_URL}images/${id}.jpg`;
const PHOTO: Record<string, string> = { 'Hot desk': 'hot-1', 'Dedicated desk': 'desk-1', 'Private cabin': 'lounge-1', 'Meeting room': 'room-1', 'Virtual office': 'hall' };

export function BookingPreview({ brand, dark, products, seatTypes, width = 390 }: { brand: Brand; dark: boolean; products: Product[]; seatTypes: SeatType[]; width?: number }) {
  useBrandFonts(brand.fontPair);
  const [screen, setScreen] = useState<Screen>('Home');
  const [picked, setPicked] = useState('B3');
  const [day, setDay] = useState(1);
  const [len, setLen] = useState<'Full day' | 'Half day'>('Full day');
  const r = rolesFor(brand, dark);
  const f = FONT_PAIRS[brand.fontPair] ?? FONT_PAIRS['metro-a'];
  const radius = brand.buttonShape === 'pill' ? 999 : brand.buttonShape === 'square' ? 0 : 10;
  const card = Math.min(radius, 14);
  const scale = brand.headingScale / 100;
  const display = `'${f.display}', sans-serif`;
  const money: CSSProperties = { fontWeight: 650, fontVariantNumeric: 'tabular-nums' };
  const h: CSSProperties = { fontFamily: display, fontWeight: 700, margin: '0 0 6px', fontSize: `${1.4 * scale}rem`, lineHeight: 1.15 };
  const btn: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, borderRadius: radius, background: r.primary, color: r.onPrimary, fontWeight: 650, fontFamily: display, width: '100%', border: 0, cursor: 'pointer', fontSize: '0.95em' };
  const ghost: CSSProperties = { ...btn, background: 'transparent', color: r.text, border: `1px solid ${r.border}` };
  const chip = (on: boolean): CSSProperties => ({ border: `1.5px solid ${on ? r.primary : r.border}`, background: on ? r.tint : r.surface, color: r.text, borderRadius: Math.min(radius, 12), minHeight: 40, padding: '0 12px', fontWeight: on ? 650 : 500, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.85em' });
  const muted: CSSProperties = { color: r.muted, fontSize: '0.85em' };
  const seat = dark ? { free: '#A9B3BC', picked: '#E7EAE8', onPicked: '#121416', booked: '#727A82', bg: '#1A1D20' } : { free: '#4A545E', picked: '#1A1D1F', onPicked: '#fff', booked: '#858C93', bg: '#fff' };
  const pub = products.filter((p) => p.visibility === 'Public');
  const hot = pub.find((p) => p.type === 'Hot desk') ?? pub[0];
  const price = ((hot && fromPrice(hot)?.amount) || 400) * (len === 'Half day' ? 0.6 : 1);
  const gst = Math.round(price * 0.18);
  const go = (s: Screen) => setScreen(s);
  const days = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
  const dayLabel = days[day].toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  const tabbar = (on: string) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderTop: `1px solid ${r.border}`, background: r.surface }}>
      {([['Book', <Home size={18} key="h" />, 'Home'], ['Bookings', <CalendarDays size={18} key="c" />, 'My bookings'], ['Invoices', <FileText size={18} key="f" />, 'Profile'], ['Profile', <User size={18} key="u" />, 'Profile']] as [string, ReactNode, Screen][]).map(([l, ic, to]) => (
        <button key={l} onClick={() => go(to)} style={{ display: 'grid', placeItems: 'center', gap: 2, padding: '8px 0 10px', border: 0, background: 'none', color: l === on ? r.primary : r.muted, fontSize: 11, fontWeight: l === on ? 700 : 500, cursor: 'pointer', fontFamily: 'inherit' }}>{ic}{l}</button>
      ))}
    </div>
  );
  const bar = (label: ReactNode, next: Screen, note?: ReactNode) => (
    <div style={{ padding: 12, borderTop: `1px solid ${r.border}`, background: r.surface }}>
      {note && <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85em' }}>{note}</div>}
      <button style={btn} onClick={() => go(next)}>{label}</button>
    </div>
  );
  const back = (to: Screen, title: string) => (
    <div style={{ padding: '12px 14px', borderBottom: `1px solid ${r.border}`, display: 'flex', alignItems: 'center', gap: 10, background: r.surface }}>
      <button onClick={() => go(to)} aria-label="Back" style={{ border: 0, background: 'none', color: r.text, fontSize: 20, cursor: 'pointer', lineHeight: 1 }}>←</button>
      <b style={{ fontFamily: display }}>{title}</b>
      <span style={{ flex: 1 }} /><span style={{ ...muted, fontSize: 11 }}>{['Space', 'Day and time', 'Seat', 'Pay'].includes(screen) ? `Step ${['Space', 'Day and time', 'Seat', 'Pay'].indexOf(screen) + 1} of 4` : ''}</span>
    </div>
  );
  const logo = brand.logoImage ? <img src={brand.logoImage} alt="" style={{ height: 30, borderRadius: 6 }} /> : <span style={{ width: 30, height: 30, borderRadius: radius ? 8 : 0, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', fontFamily: display, fontWeight: 700, fontSize: 12 }}>{brand.logoText}</span>;

  let body: ReactNode, foot: ReactNode = null, top: ReactNode = null;
  switch (screen) {
    case 'Home':
      top = <div style={{ padding: '12px 14px', borderBottom: `1px solid ${r.border}`, display: 'flex', alignItems: 'center', gap: 10, background: r.surface }}>{logo}<b style={{ fontFamily: display }}>{brand.name}</b><span style={{ flex: 1 }} /><span style={{ width: 30, height: 30, borderRadius: 99, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 700 }}>AR</span></div>;
      body = (<>
        <h2 style={h}>Hi Ananya</h2>
        <p style={{ ...muted, margin: '0 0 14px' }}>What would you like to book?</p>
        <button onClick={() => go('Seat')} style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: card, border: `1.5px solid ${r.primary}`, background: r.tint, color: r.text, cursor: 'pointer', fontFamily: 'inherit', marginBottom: 16 }}>
          <span style={{ width: 36, height: 36, borderRadius: 99, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', flex: 'none' }}><Clock size={18} /></span>
          <span style={{ flex: 1 }}><b>Book again: seat B3</b><div style={muted}>Hot desk · tomorrow · full day</div></span><ChevronRight size={18} />
        </button>
        {pub.slice(0, 4).map((p) => {
          const fp = fromPrice(p);
          return (
            <button key={p.id} onClick={() => go('Space')} style={{ width: '100%', display: 'flex', gap: 12, alignItems: 'center', padding: 8, marginBottom: 8, borderRadius: card, border: `1px solid ${r.border}`, background: r.surface, color: r.text, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
              <img src={img(PHOTO[p.type] ?? 'hall')} alt="" style={{ width: 64, height: 52, objectFit: 'cover', borderRadius: Math.min(radius, 8), flex: 'none' }} />
              <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block' }}>{p.name}</b><span style={muted}>{p.mode === 'Instant' ? 'Book now' : p.mode === 'Request' ? 'On request' : 'Book a tour'}</span></span>
              {fp && <span style={{ ...money, fontSize: '0.85em', textAlign: 'right' }}>{inr(fp.amount)}<div style={{ ...muted, fontWeight: 400, fontSize: '0.8em' }}>/{fp.unit}</div></span>}
            </button>
          );
        })}
      </>);
      foot = tabbar('Book');
      break;
    case 'Space':
      top = back('Home', hot?.name ?? 'Hot desk');
      body = (<>
        <img src={img('hot-1')} alt="" style={{ width: 'calc(100% + 32px)', margin: '-16px -16px 14px', height: 180, objectFit: 'cover', display: 'block' }} />
        <h2 style={h}>{hot?.name ?? 'Hot desk day pass'}</h2>
        <p style={{ ...muted, margin: '0 0 12px' }}><MapPin size={13} style={{ verticalAlign: -2 }} /> Madhapur · open 7 am to 10 pm</p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {[[<Wifi size={14} key="w" />, 'Fast Wi-Fi'], [<Coffee size={14} key="c" />, 'Free coffee'], [<Car size={14} key="p" />, 'Parking']].map(([ic, t]) => <span key={t as string} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 99, background: r.tint, fontSize: '0.8em' }}>{ic}{t}</span>)}
        </div>
        <p style={{ margin: 0, fontSize: '0.9em' }}>Any free desk in the main hall. Pick your seat on the map. No contract.</p>
      </>);
      foot = bar(<>Choose a day <ChevronRight size={16} /></>, 'Day and time', <><span style={muted}>From</span><span style={money}>{inr((hot && fromPrice(hot)?.amount) || 400)} + GST</span></>);
      break;
    case 'Day and time':
      top = back('Space', 'Pick a day');
      body = (<>
        <div style={{ fontWeight: 650, marginBottom: 8 }}>Day</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6, marginBottom: 16 }}>
          {days.map((d, i) => <button key={i} onClick={() => setDay(i)} style={{ ...chip(day === i), padding: '6px 0', minHeight: 56, display: 'grid', placeItems: 'center' }}><span style={{ fontSize: 10, color: r.muted }}>{i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' })}</span><b style={{ fontSize: 16 }}>{d.getDate()}</b></button>)}
        </div>
        <div style={{ fontWeight: 650, marginBottom: 8 }}>How long?</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
          {(['Full day', 'Half day'] as const).map((l) => <button key={l} onClick={() => setLen(l)} style={{ ...chip(len === l), minHeight: 52, textAlign: 'left' }}><b>{l}</b><div style={{ ...muted, fontSize: 11 }}>{l === 'Full day' ? '9 am to 7 pm' : '9 am to 1 pm or 2 to 6 pm'}</div></button>)}
        </div>
        <p style={{ ...muted, margin: 0 }}>32 desks free on {dayLabel}.</p>
      </>);
      foot = bar(<>Pick a seat <ChevronRight size={16} /></>, 'Seat', <><span style={muted}>{dayLabel} · {len}</span><span style={money}>{inr(price)} + GST</span></>);
      break;
    case 'Seat': {
      const rows = ['A', 'B', 'C'];
      const bookedSeats = ['A2', 'B1', 'C4'];
      const typeOf = (row: string) => (row === 'C' ? seatTypes[2] : row === 'B' ? seatTypes[1] : seatTypes[0]);
      top = back('Day and time', 'Pick your seat');
      body = (<>
        <div style={{ display: 'flex', gap: 12, fontSize: 11, color: r.muted, marginBottom: 10 }}>
          <span><i style={{ display: 'inline-block', width: 10, height: 10, border: `2px solid ${seat.free}`, borderRadius: 2, marginRight: 4 }} />Free</span>
          <span><i style={{ display: 'inline-block', width: 10, height: 10, background: seat.picked, borderRadius: 2, marginRight: 4 }} />Yours</span>
          <span><i style={{ display: 'inline-block', width: 10, height: 10, background: seat.booked, borderRadius: 2, marginRight: 4 }} />Taken</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
          {rows.flatMap((row) => Array.from({ length: 6 }, (_, i) => `${row}${i + 1}`)).map((id) => {
            const booked = bookedSeats.includes(id), isPicked = picked === id, t = typeOf(id[0]);
            const edge = t?.partition ?? 0;
            const line = `5px solid ${dark ? '#E7EAE8' : '#1A1D1F'}`;
            return (
              <button key={id} disabled={booked} onClick={() => setPicked(id)} aria-pressed={isPicked} aria-label={`${id}${booked ? ', taken' : isPicked ? ', yours' : ', free'}`}
                style={{ height: 44, borderRadius: 3, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, cursor: booked ? 'not-allowed' : 'pointer', background: booked ? seat.booked : isPicked ? seat.picked : seat.bg, color: booked ? '#fff' : isPicked ? seat.onPicked : r.text,
                  border: `2px solid ${booked ? seat.booked : isPicked ? seat.picked : seat.free}`, borderTop: edge >= 1 ? line : undefined, borderLeft: edge >= 2 ? line : undefined, borderRight: edge >= 3 ? line : undefined }}>
                {booked ? <User size={14} /> : isPicked ? <><Check size={12} /> {id}</> : id}
              </button>
            );
          })}
        </div>
        <p style={{ ...muted, fontSize: 11, marginTop: 10 }}>Window side is at the top. Tap any free seat.</p>
      </>);
      foot = bar(<>Continue with {picked} <ChevronRight size={16} /></>, 'Pay');
      break;
    }
    case 'Pay':
      top = back('Seat', 'Confirm and pay');
      body = (<>
        <div style={{ padding: 12, borderRadius: card, border: `1px solid ${r.border}`, background: r.surface, marginBottom: 14 }}>
          <b>{hot?.name ?? 'Hot desk'} · seat {picked}</b>
          <div style={muted}>{dayLabel} · {len}</div>
        </div>
        {[[`${len} pass`, price], ['GST 18%', gst]].map(([k, v]) => <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', fontSize: '0.9em' }}><span>{k}</span><span style={money}>{inr(v as number)}</span></div>)}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: `1px solid ${r.border}`, fontWeight: 700 }}><span>Total</span><span style={money}>{inr(price + gst)}</span></div>
        <div style={{ fontWeight: 650, margin: '8px 0' }}>Pay with</div>
        {['UPI (GPay, PhonePe, Paytm)', 'Card'].map((m, i) => <div key={m} style={{ ...chip(i === 0), display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, cursor: 'default' }}><span style={{ width: 16, height: 16, borderRadius: 99, border: `5px solid ${i === 0 ? r.primary : r.border}` }} />{m}</div>)}
        <p style={{ ...muted, fontSize: 11 }}>Free cancellation until 9 pm the day before.</p>
      </>);
      foot = bar(<>Pay {inr(price + gst)}</>, 'Booked');
      break;
    case 'Booked':
      top = <div style={{ height: 8 }} />;
      body = (<div style={{ textAlign: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: 99, background: '#17703F', color: '#fff', display: 'grid', placeItems: 'center', margin: '8px auto 12px' }}><Check size={30} /></div>
        <h2 style={h}>You're booked</h2>
        <p style={{ ...muted, margin: '0 0 16px' }}>Seat {picked} · {dayLabel} · {len}</p>
        <div style={{ display: 'inline-grid', placeItems: 'center', gap: 6, padding: 14, borderRadius: card, border: `1px solid ${r.border}`, background: '#fff', color: '#1A1D1F', marginBottom: 10 }}><QrCode size={110} strokeWidth={1.2} /><b style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '.15em' }}>482 913</b></div>
        <p style={{ ...muted, fontSize: 11, margin: '0 0 14px' }}>Show this at the front desk, or scan the QR at the door.</p>
        <div style={{ display: 'grid', gap: 8 }}><button style={ghost}>Add to calendar</button><button style={ghost}><MapPin size={16} /> Directions</button></div>
      </div>);
      foot = bar('Done', 'My bookings');
      break;
    case 'My bookings':
      top = <div style={{ padding: '12px 14px', borderBottom: `1px solid ${r.border}`, background: r.surface }}><b style={{ fontFamily: display }}>My bookings</b></div>;
      body = (<>
        <div style={{ fontWeight: 650, marginBottom: 8 }}>Coming up</div>
        {[[`Seat ${picked} · ${hot?.name ?? 'Hot desk'}`, `${dayLabel} · ${len}`, true], ['Boardroom · Meeting room', 'Fri · 2 to 4 pm', false]].map(([t, s, first]) => (
          <div key={t as string} style={{ padding: 12, borderRadius: card, border: `1px solid ${r.border}`, background: r.surface, marginBottom: 8 }}>
            <b>{t}</b><div style={muted}>{s}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}><button style={{ ...btn, minHeight: 38, fontSize: '0.8em' }} onClick={() => go('Booked')}>{first ? 'Show pass' : 'Show pass'}</button><button style={{ ...ghost, minHeight: 38, fontSize: '0.8em' }}>Change or cancel</button></div>
          </div>
        ))}
        <div style={{ fontWeight: 650, margin: '14px 0 8px' }}>Past</div>
        <div style={{ ...muted, padding: '8px 0', borderBottom: `1px solid ${r.border}`, display: 'flex', justifyContent: 'space-between' }}><span>Seat B3 · 9 Dec</span><span style={{ color: r.primary, fontWeight: 650 }}>Book again</span></div>
      </>);
      foot = tabbar('Bookings');
      break;
    case 'Profile':
      top = <div style={{ padding: '12px 14px', borderBottom: `1px solid ${r.border}`, background: r.surface }}><b style={{ fontFamily: display }}>Profile</b></div>;
      body = (<>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}><span style={{ width: 52, height: 52, borderRadius: 99, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', fontWeight: 700 }}>AR</span><div><b>Ananya Rao</b><div style={muted}>+91 98480 11223</div></div></div>
        {['Invoices and receipts', 'Bill to my company (GST)', 'Notifications', 'Privacy and my data', 'Help'].map((t) => <div key={t} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 0', borderBottom: `1px solid ${r.border}` }}><span>{t}</span><ChevronRight size={16} color={r.muted} /></div>)}
        <button style={{ ...ghost, marginTop: 16 }}>Sign out</button>
      </>);
      foot = tabbar('Profile');
      break;
  }

  return (
    <div style={{ width, maxWidth: '100%', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 }} role="tablist" aria-label="Booking app screens">
        {SCREENS.map((s) => <button key={s} role="tab" aria-selected={screen === s} className={`btn sm ${screen === s ? 'primary' : ''}`} onClick={() => go(s)}>{s}</button>)}
      </div>
      <div style={{ border: '8px solid #1A1D1F', borderRadius: 32, overflow: 'hidden', background: r.bg, color: r.text, fontFamily: `'${f.body}', sans-serif`, fontSize: brand.baseFontPx, height: 700, display: 'flex', flexDirection: 'column' }}>
        {top}
        <div style={{ flex: 1, padding: 16, overflow: 'auto' }}>{body}</div>
        {foot}
        <div style={{ textAlign: 'center', fontSize: 10, color: r.muted, padding: '4px 0 6px', background: r.surface }}>Powered by Cowos</div>
      </div>
    </div>
  );
}
