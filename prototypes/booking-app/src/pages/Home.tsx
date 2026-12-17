import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Armchair, Bell, Building2, Car, Check, Clock, Coffee, CalendarCheck, DoorOpen, Lock, MapPin, MessageCircle, Microwave, Phone, Printer, QrCode, Snowflake, Users, Utensils, Wifi, Wind, Zap, type LucideIcon,
  Ticket,
} from 'lucide-react';
import { inr, livePacks, packSaving, passesLeft, shortDate, nextFree, seatsOf, takenLabels, todayIso, useDb, closedReason, longDay, unitPrice, endsOn, type Booking, type Product, monthShort } from '@cowos/proto-shared';
import { Scene, sceneFor } from '../Scene';
import { BranchPicker, Header, Tabbar, takeFlash, Banner, getNow, useBranch, setBranch, useCustomer, useSupport, newDraft, setDraft, flowSteps } from '../lib';

export const ICONS: Record<string, LucideIcon> = { wifi: Wifi, utensils: Utensils, coffee: Coffee, snowflake: Snowflake, microwave: Microwave, printer: Printer, car: Car, zap: Zap, wind: Wind, lock: Lock, phone: Phone, bell: Bell };
export const typeIcon = (t: Product['type']): LucideIcon => (t === 'Meeting room' ? Users : t === 'Private cabin' ? DoorOpen : t === 'Virtual office' ? Building2 : Armchair);

/** One plain line on what each kind of space is for. */
export function goodFor(p: Product): string {
  switch (p.type) {
    case 'Hot desk': return 'Any free desk, for a day. Walk in and work.';
    case 'Dedicated desk': return 'The same desk every day, booked by the month.';
    case 'Meeting room': return 'Meetings, calls and interviews, by the hour.';
    case 'Private cabin': return 'A lockable room for you and your team.';
    case 'Virtual office': return 'A business address and mail handling, no desk.';
    default: return p.description;
  }
}

export function fromPrice(p: Product): string {
  const order = ['hour', 'day', 'week', 'month'] as const;
  const k = order.find((x) => p.prices[x] != null) ?? 'day';
  const vals = [p.prices[k] ?? 0, ...Object.values(p.typePrices).map((t) => t[k as 'day' | 'month']).filter((v): v is number => v != null)];
  return `from ${inr(Math.min(...vals))}/${k === 'hour' ? 'hour' : k === 'day' ? 'day' : k === 'week' ? 'week' : 'month'}${p.gstIncluded ? '' : ' + GST'}`;
}


/** FR-BA-010: the home screen. One clear question ("what do you need?"), today's quick option, then every space as a card. */
export function Spaces() {
  const db = useDb();
  const nav = useNavigate();
  const me = useCustomer();
  const support = useSupport();
  const location = useBranch();
  // the first branch is chosen for the customer; "Change" switches it (no pop-up on the first visit)
  const [loc, setLoc] = useState(false);
  const [f] = useState(takeFlash);
  const today = todayIso();
  const products = db.products.filter((p) => p.visibility === 'Public' && p.locationId === location.id);
  const hot = products.find((p) => p.type === 'Hot desk' && p.mode === 'Instant');
  const closed = closedReason(db, today, location.id);
  const now = getNow();
  const freeSeats = (p: Product) => { const t = takenLabels(db, p.id, today, '08:00', '21:00'); return seatsOf(db, p.id).filter((s) => !s.cell.outOfService && !t.has(s.cell.label!)).length; };
  const left = hot ? freeSeats(hot) : 0;
  const amenities = db.amenities.filter((a) => a.on);
  const [see, setSee] = useState(false);
  const shown = see ? amenities : amenities.slice(0, 8);

  const avail = (p: Product): { text: string; kind: 'ok' | 'warn' | 'info' } => {
    if (p.mode === 'Enquire') return { text: 'Ask the team', kind: 'info' };
    if (p.mode === 'Request') return { text: 'The team confirms first', kind: 'info' };
    if (p.type === 'Meeting room') { const n = nextFree(db, p, now); return n ? { text: n, kind: 'ok' } : { text: 'Full this week', kind: 'warn' }; }
    const n = freeSeats(p);
    if (!seatsOf(db, p.id).length) return { text: 'Available', kind: 'ok' };
    return n ? { text: `${n} free today`, kind: 'ok' } : { text: 'Full today', kind: 'warn' };
  };
  const list = products;

  // the customer's next booking, so the pass is one tap away
  const mine = me ? db.bookings.filter((b) => b.customerId === me.id && (b.status === 'Confirmed' || b.status === 'Checked in') && endsOn(b) >= today) : [];
  const byDate = (a: Booking, b: Booking) => (a.date + a.start).localeCompare(b.date + b.start);
  // a dated visit coming up comes first; a running monthly desk shows only when there is nothing else
  const next: Booking | undefined = mine.filter((b) => !b.endDate).sort(byDate)[0] ?? mine.sort(byDate)[0];
  const running = !!next?.endDate && next.date <= today;
  const nextP = next && db.products.find((p) => p.id === next.productId);
  const first = me?.name.split(' ')[0];
  const offers = db.promos.filter((c) => c.public && c.active);
  const myPass = me && hot ? livePacks(db, me.id, hot.id)[0] : undefined;
  const bestPack = hot ? db.passPacks.filter((k) => k.active && k.productId === hot.id).sort((a, b) => packSaving(db, b).pct - packSaving(db, a).pct)[0] : undefined;
  const others = db.locations.filter((l) => l.id !== location.id);
  const hour = now.getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <Header />
      <main className="page wide">
        {f && <Banner kind={f.kind === 'error' ? 'bad' : 'info'}>{f.msg}</Banner>}
        {/* C40: the booker hears when a guest arrives (also sent on WhatsApp) */}
        {mine.filter((b) => b.date === today).flatMap((b) => (b.guests ?? []).filter((g) => g.arrivedAt).map((g) => ({ b, g }))).map(({ b, g }) => <Banner key={g.id} kind="ok"><b>{g.name} arrived at {g.arrivedAt}</b> for {b.seatLabel ?? 'your room'}.</Banner>)}

        {next && nextP && (
          <Link to={`/pass/${next.ref}`} className="nextup">
            <div className="datebox"><small>{monthShort(next.date)}</small><b>{Number(next.date.slice(8))}</b></div>
            <div className="grow">
              <div className="eyebrow">{running ? 'Yours now' : 'Your next booking'}</div>
              <div className="t">{running ? '' : next.date === today ? 'Today · ' : `${longDay(next.date)} · `}{nextP.name}{next.seatLabel ? ` · ${next.seatLabel}` : ''}</div>
              <div className="s">{next.endDate ? `Until ${longDay(next.endDate)}` : `${next.start} – ${next.end}`}</div>
            </div>
            <span className="btn sm primary"><QrCode size={15} /> Pass</span>
          </Link>
        )}

        <section className="welcome">
          <div className="wl-text">
            <button className="locbtn" onClick={() => setLoc(true)} aria-haspopup="dialog" title="Change branch">
              <MapPin size={15} /> {location.name} branch, {location.city} {db.locations.length > 1 && <span className="chg">Change</span>}
            </button>
            <h1 className="pagetitle">{first ? `${hello}, ${first}.` : 'Find a place to work.'}<br /><span>What do you need today?</span></h1>
            <p className="wl-meta"><Clock size={15} /> {closed ? closed : `Open ${location.hours}`}</p>
            {hot && (
              <div className="quick">
                <div>
                  <div className="q-t">A desk for today</div>
                  <div className="q-s">{myPass ? `1 day pass (${passesLeft(myPass.pp)} left)` : <>{inr(unitPrice(hot, 'day'))}{hot.gstIncluded ? '' : ' + GST'}</>} · {closed ? 'closed today' : left ? `${left} desks free` : 'full today'}</div>
                </div>
                <button className="btn primary" disabled={!!closed || left === 0} onClick={() => { setDraft(newDraft(hot.id, 'day', { date: today, qty: 1 })); nav(flowSteps(db, hot.id).includes('Seat') ? `/p/${hot.id}/seat` : '/checkout'); }}>Book now <ArrowRight size={17} /></button>
              </div>
            )}
          </div>
          <div className="wl-art" aria-hidden><Scene kind="hall" variant={2} /></div>
        </section>

        {/* C40: the customer's day passes, or the pack offer when they have none */}
        {myPass ? (
          <Link to="/packs" className="nextup" style={{ marginTop: 12 }}>
            <Ticket size={26} style={{ flex: 'none' }} />
            <div className="grow"><div className="eyebrow">Your day passes</div><div className="t">{passesLeft(myPass.pp)} of {myPass.pp.passes} left</div><div className="s">Use by {shortDate(myPass.pp.expires)}. Pick "Use 1 day pass" at checkout.</div></div>
          </Link>
        ) : bestPack && (
          <Link to="/packs" className="nextup" style={{ marginTop: 12 }}>
            <Ticket size={26} style={{ flex: 'none' }} />
            <div className="grow"><div className="eyebrow">Coming in often?</div><div className="t">{bestPack.name} for {inr(bestPack.price)}</div><div className="s">{inr(packSaving(db, bestPack).perPass)} a day{packSaving(db, bestPack).pct ? `, save ${packSaving(db, bestPack).pct}%` : ''}</div></div>
            <span className="btn sm">See packs</span>
          </Link>
        )}

        {offers.length > 0 && (
          <div className="offers" aria-label="Offers">
            {offers.map((o, i) => (
              <div key={o.id} className={`offercard o${i % 3}`}>
                <small>OFFER</small>
                <b>{o.kind === 'percent' ? `${o.value}% off` : `${inr(o.value)} off`}</b>
                <span>{o.note ?? 'On your next booking'}</span>
                <span className="ocode">Use code {o.code}</span>
              </div>
            ))}
          </div>
        )}


        <h2 className="sec">Spaces at {location.name}</h2>
        <div className="pcards">
          {list.map((p, i) => {
            const Ic = typeIcon(p.type);
            const a = avail(p);
            return (
              <Link key={p.id} className="pcard" to={`/p/${p.id}`}>
                <div className="pimg"><Scene kind={sceneFor(p.type)} variant={i} /><span className="ptype"><Ic size={14} /> {p.type}</span></div>
                <div className="pbody">
                  <div className="t">{p.name}</div>
                  <div className="s">{goodFor(p)}</div>
                  <div className="pfoot">
                    <span className="price">{fromPrice(p)}</span>
                    <span className={`tag ${a.kind}`}>{a.text}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {others.length > 0 && (
          <>
            <h2 className="sec">Other branches</h2>
            <div className="otherbranches">
              {others.map((l, i) => {
                const ps = db.products.filter((p) => p.locationId === l.id && p.visibility === 'Public');
                return (
                  <button key={l.id} className="obranch" onClick={() => { setBranch(l.id); window.scrollTo(0, 0); }}>
                    <div className="ob-img"><Scene kind="hall" variant={i + 2} /></div>
                    <div className="ob-body"><b>{l.name}</b><span className="small muted">{l.address}</span><span className="small">{ps.map((p) => p.type).join(' · ')}</span></div>
                    <span className="btn sm">Switch</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="homecols">
          <section className="card pad">
            <h2 className="sec" style={{ marginTop: 0 }}>What's included</h2>
            <ul className="amengrid">
              {shown.map((a) => { const Ic = ICONS[a.icon] ?? Check; return <li key={a.id}><span className="ai"><Ic size={18} /></span><span>{a.name}{a.paid && <em> · extra cost</em>}</span></li>; })}
            </ul>
            {amenities.length > 8 && <button className="linkbtn" onClick={() => setSee(!see)}>{see ? 'Show fewer' : `See all ${amenities.length}`}</button>}
          </section>
          <section className="card pad helpcard">
            <h2 className="sec" style={{ marginTop: 0 }}>Not sure what to book?</h2>
            <p className="muted">Come and see the space first, or ask the team. They reply in working hours.</p>
            <div className="btnrow">
              <Link className="btn" to="/tour"><CalendarCheck size={17} /> Book a visit</Link>
              <a className="btn" href={support.wa} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp</a>
              <a className="btn" href={support.tel}><Phone size={17} /> Call</a>
            </div>
            <p className="small muted addr"><MapPin size={14} /> {location.address}, {location.city} · <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.address + ' ' + location.city)}`} target="_blank" rel="noreferrer">Directions</a></p>
          </section>
        </div>
      </main>
      {loc && <BranchPicker onClose={() => setLoc(false)} />}
      <Tabbar active="book" />
    </>
  );
}
