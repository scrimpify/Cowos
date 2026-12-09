import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Armchair, Bell, Building2, Car, ChevronDown, ChevronRight, Check, Coffee, CalendarCheck, DoorOpen, Lock, MapPin, Microwave, Phone, Printer, Snowflake, Users, Utensils, Wifi, Wind, Zap, type LucideIcon } from 'lucide-react';
import { inr, nextFree, seatsOf, takenLabels, todayIso, useDb, closedReason, longDay, unitPrice, type Product } from '@cowos/proto-shared';
import { Scene, sceneFor } from '../Scene';
import { Header, Sheet, SupportLine, Tabbar, takeFlash, useBrand, Banner, getNow } from '../lib';

const ICONS: Record<string, LucideIcon> = { wifi: Wifi, utensils: Utensils, coffee: Coffee, snowflake: Snowflake, microwave: Microwave, printer: Printer, car: Car, zap: Zap, wind: Wind, lock: Lock, phone: Phone, bell: Bell };
export const typeIcon = (t: Product['type']): LucideIcon => (t === 'Meeting room' ? Users : t === 'Private cabin' ? DoorOpen : t === 'Virtual office' ? Building2 : Armchair);

export function fromPrice(p: Product): string {
  const order = ['hour', 'day', 'week', 'month'] as const;
  const k = order.find((x) => p.prices[x] != null) ?? 'day';
  const vals = [p.prices[k] ?? 0, ...Object.values(p.typePrices).map((t) => t[k as 'day' | 'month']).filter((v): v is number => v != null)];
  return `from ${inr(Math.min(...vals))}/${k === 'hour' ? 'hour' : k === 'day' ? 'day' : k === 'week' ? 'week' : 'month'}${p.gstIncluded ? '' : ' + GST'}`;
}

/** FR-BA-010: location, "Today: n seats left", then products as a plain list. No tiles or card grid. */
export function Spaces() {
  const db = useDb();
  const b = useBrand();
  const nav = useNavigate();
  const [see, setSee] = useState(false);
  const [loc, setLoc] = useState(false);
  const f = takeFlash();
  const today = todayIso();
  const location = db.locations[0];
  const products = db.products.filter((p) => p.visibility === 'Public' && p.locationId === location.id);
  const hot = products.find((p) => p.type === 'Hot desk') ?? products.find((p) => p.mode === 'Instant') ?? products[0];
  const allEnquire = products.length > 0 && products.every((p) => p.mode === 'Enquire');
  const closed = closedReason(db, today);
  const now = getNow();
  let left = 0;
  if (hot) {
    const taken = takenLabels(db, hot.id, today, '08:00', '21:00');
    left = seatsOf(db, hot.id).filter((s) => !s.cell.outOfService && !taken.has(s.cell.label!)).length;
  }
  const amenities = db.amenities.filter((a) => a.on);
  const shown = amenities.slice(0, 5);
  const others = products.filter((p) => p !== hot);

  const sub = (p: Product) => {
    if (p.type === 'Meeting room') return nextFree(db, p, now) ?? 'Fully booked this week';
    if (p.mode === 'Enquire') return 'Ask the team';
    if (p.mode === 'Request') return 'On request';
    if (p.type === 'Hot desk') { const t = takenLabels(db, p.id, today, '08:00', '21:00'); const n = seatsOf(db, p.id).filter((s) => !s.cell.outOfService && !t.has(s.cell.label!)).length; return n ? `${n} seats left today` : 'Sold out today'; }
    const t = takenLabels(db, p.id, today, '08:00', '21:00'); const n = seatsOf(db, p.id).filter((s) => !t.has(s.cell.label!)).length;
    return n ? `${n} free` : 'Available';
  };

  return (
    <>
      <Header />
      <main className="page flush">
        <div className="hero photo" role="img" aria-label={`${b.name}, ${location.name}`}>
          <Scene kind="hall" className="herobg" />
          <p>{b.tagline}</p>
          <button className="locpill" onClick={() => db.locations.length > 1 && setLoc(true)} aria-haspopup={db.locations.length > 1 ? 'dialog' : undefined}>
            <MapPin size={16} /> {location.name}, {location.city} {db.locations.length > 1 && <ChevronDown size={16} />}
          </button>
        </div>
        {loc && <Sheet title="Choose a location" onClose={() => setLoc(false)}>{db.locations.map((l) => <button key={l.id} className="lrow" onClick={() => setLoc(false)}>{l.name}, {l.city}</button>)}</Sheet>}

        <div className="inner"><div className="homegrid"><div>
          {f && <div style={{ margin: '40px 0 0' }}><Banner kind={f.kind === 'error' ? 'bad' : 'info'}>{f.msg}</Banner></div>}
          {hot && !allEnquire && (
            <div className="today" style={f ? { marginTop: 12 } : undefined}>
              <div className="top"><span>Today · {longDay(today)}</span><span className="tag ok">{closed ? closed : left ? `${left} seats left` : 'Sold out today'}</span></div>
              <div className="go">
                <div className="price">{inr(unitPrice(hot, hot.prices.day != null ? 'day' : 'hour'))} <small>{hot.prices.day != null ? 'day pass' : 'per hour'}{hot.gstIncluded ? '' : ' + GST'}</small></div>
                <button className="btn primary" disabled={!!closed || left === 0} onClick={() => nav(`/p/${hot.id}`)}>Book <ChevronRight size={18} /></button>
              </div>
            </div>
          )}
          <div>
            <h2 className="sec">Spaces <small>{products.length} options</small></h2>
            <div className="list">
              {allEnquire && <Link className="lrow" to="/tour"><span className="thumb"><CalendarCheck size={26} /></span><div className="grow"><div className="t">Book a tour</div><div className="s">See the space and meet the team</div></div><ChevronRight size={20} /></Link>}
              {[...(hot && !allEnquire ? [hot] : []), ...others].map((p, i) => {
                return (
                  <Link key={p.id} className="lrow" to={`/p/${p.id}`}>
                    <span className="thumb photo"><Scene kind={sceneFor(p.type)} variant={i} /></span>
                    <div className="grow"><div className="t">{p.name}</div><div className="s"><b style={{ color: 'var(--text)' }}>{fromPrice(p)}</b></div><div className="s" style={{ color: 'var(--ok)' }}>{sub(p)}</div></div>
                    <ChevronRight size={20} />
                  </Link>
                );
              })}
              {!allEnquire && <Link className="lrow" to="/tour"><span className="thumb"><CalendarCheck size={26} /></span><div className="grow"><div className="t">Book a tour</div><div className="s">Not sure yet? Visit us first</div></div><ChevronRight size={20} /></Link>}
            </div>

          </div></div>
          <aside>
            <h2 className="sec" style={{ marginTop: 0 }}>What's here <small>{amenities.length} amenities</small></h2>
            <div className="amen">
              {(see ? amenities : shown).map((a) => { const Ic = ICONS[a.icon] ?? Check; return <div key={a.id}><Ic size={24} /><span>{a.name}{a.paid ? ' (paid)' : ''}</span>{a.note && see && <span className="muted">{a.note}</span>}</div>; })}
            </div>
            {amenities.length > shown.length && <button className="linkbtn" onClick={() => setSee(!see)}>{see ? 'Show fewer' : 'See all'}</button>}
            <p className="small muted" style={{ marginTop: 12 }}>{location.address}, {location.city} · {location.hours}</p>
            <a className="small" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.address + ' ' + location.city)}`} target="_blank" rel="noreferrer">Directions</a>
            <p className="small" style={{ marginTop: 8 }}><a href={`https://${db.tenant.domain.slug}.sites.scrimpifysoftware.com`} target="_blank" rel="noreferrer">Back to {b.name} website</a></p>
            <SupportLine />
          </aside>
        </div></div>
      </main>
      <Tabbar active="book" />
    </>
  );
}
