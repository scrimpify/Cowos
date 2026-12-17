import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { CalendarPlus, Check, Download, MapPin, QrCode } from 'lucide-react';
import { inr, longDay, passesLeft, seatsOf, useDb, type Booking, type Db } from '@cowos/proto-shared';
import { Scene, sceneFor } from '../Scene';
import { Bar, Header, Sheet, SupportLine, download, useBrand, useCustomer, locOf } from '../lib';
import { groupOf, groupTotal } from '../flow';

export function placeText(db: Db, b: Booking): string {
  const p = db.products.find((x) => x.id === b.productId);
  const s = seatsOf(db, b.productId).find((x) => x.cell.label === b.seatLabel);
  const t = db.seatTypes.find((x) => x.id === s?.cell.seatTypeId)?.name;
  if (!b.seatLabel) return p?.name ?? '';
  return s ? `${b.seatLabel} · ${t}, ${s.floorName.toLowerCase()}` : `${b.seatLabel} · ${p?.name}`;
}

function ics(db: Db, b: Booking, name: string): string {
  const d = (iso: string, t: string) => iso.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cowos prototype//EN', 'BEGIN:VEVENT', `UID:${b.ref}@cowos-proto`, `DTSTAMP:${d(new Date().toISOString().slice(0, 10), '0000')}`,
    `DTSTART:${d(b.date, b.start === '00:00' ? '09:00' : b.start)}`, `DTEND:${d(b.endDate ?? b.date, b.end === '23:59' ? '18:00' : b.end)}`, `SUMMARY:${name} at ${db.tenant.brand.name}`, `LOCATION:${locOf(db, b.productId).address}`, `DESCRIPTION:Booking ${b.ref}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

export function invoiceHtml(db: Db, inv: Db['invoices'][number], who: string, gstin?: string): string {
  const credit = inv.kind === 'Credit note';
  return `<!doctype html><meta charset=utf-8><title>${inv.number}</title><body style="font-family:sans-serif;max-width:640px;margin:32px auto"><h1>${credit ? 'Credit note' : 'Tax invoice'} ${inv.number}</h1>
<p><b>${db.tenant.profile.legalName}</b><br>${db.tenant.profile.address}<br>GSTIN ${db.tenant.gstin.value}</p><p>Billed to: ${who}${gstin ? '<br>GSTIN ' + gstin : ''}<br>Date: ${inv.date}</p>
<table border=1 cellpadding=8 style="border-collapse:collapse;width:100%"><tr><td>Coworking service (SAC ${db.tenant.invoiceSettings.sac})</td><td align=right>${inr(inv.amount)}</td></tr><tr><td>GST</td><td align=right>${inr(inv.gst)}</td></tr><tr><td><b>Total</b></td><td align=right><b>${credit ? '-' : ''}${inr(inv.amount + inv.gst)}</b></td></tr></table>
<p style="color:#666">${db.tenant.invoiceSettings.footer} · Prototype document, not a real tax invoice.</p></body>`;
}

/** FR-BA-019: confirmation with reference, pass, calendar, directions and invoice. */
export function Confirmed() {
  const { ref = '' } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const customer = useCustomer();
  const brand = useBrand();
  const bs = groupOf(db, ref);
  const b = bs[0];
  const [prep, setPrep] = useState(true);
  const [cal, setCal] = useState(false);
  useEffect(() => { const t = setTimeout(() => setPrep(false), 3500); return () => clearTimeout(t); }, []);
  if (!b || !customer || b.customerId !== customer.id) return <Navigate to="/" replace />;
  const p = db.products.find((x) => x.id === b.productId)!;
  const inv = db.invoices.find((i) => i.bookingId === b.id && i.kind === 'Invoice');
  const total = groupTotal(bs);
  const pp = b.packPurchaseId ? db.packPurchases.find((x) => x.id === b.packPurchaseId) : undefined;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locOf(db, b.productId).address + ' ' + locOf(db, b.productId).city)}`;
  const g = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(p.name + ' at ' + brand.name)}&dates=${b.date.replace(/-/g, '')}T${(b.start === '00:00' ? '0900' : b.start.replace(':', ''))}00/${(b.endDate ?? b.date).replace(/-/g, '')}T${(b.end === '23:59' ? '1800' : b.end.replace(':', ''))}00&location=${encodeURIComponent(locOf(db, b.productId).address)}`;
  return (
    <>
      <Header />
      <main className="page">
        <div className="confimg"><Scene kind={sceneFor(p.type)} variant={0} /></div>
        <div className="eyebrow okline"><Check size={14} /> Booking confirmed</div>
        <h1 className="pagetitle">You're booked, {customer.name.split(' ')[0]}</h1>
        <p className="muted">We sent the pass to WhatsApp{customer.email ? ` and ${customer.email}` : ''}.</p>
        <div className="list" style={{ margin: '16px 0' }}>
          <div className="kv"><span>Booking</span><span className="mono">{b.ref}{bs.length > 1 ? ` +${bs.length - 1}` : ''}</span></div>
          <div className="kv"><span>{bs.length > 1 ? 'Booked' : 'Seat'}</span><span>{bs.length > 1 ? bs.map((x) => x.seatLabel).join(', ') : placeText(db, b)}</span></div>
          <div className="kv"><span>When</span><span>{longDay(b.date)}{b.endDate ? ` to ${longDay(b.endDate)}` : ` · ${b.start}–${b.end}`}</span></div>
          {/* C40: paid with day passes from a pack, which was invoiced when bought */}
          {pp ? <div className="kv"><span>Paid with</span><span>{bs.length === 1 ? '1 day pass' : `${bs.length} day passes`} <small className="muted" style={{ fontWeight: 400 }}>{passesLeft(pp)} left</small></span></div>
            : <div className="kv"><span>Paid</span><span>{inr(total)} <small className="muted" style={{ fontWeight: 400 }}>incl. GST</small></span></div>}
        </div>
        <button className="btn primary block" onClick={() => nav(`/pass/${b.ref}`)}><QrCode size={18} /> Show entry pass</button>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="btn" style={{ flex: 1 }} onClick={() => setCal(true)}><CalendarPlus size={18} /> Calendar</button>
          <a className="btn" style={{ flex: 1 }} href={maps} target="_blank" rel="noreferrer"><MapPin size={18} /> Directions</a>
        </div>
        {cal && <Sheet title="Add to calendar" onClose={() => setCal(false)}>
          <a className="btn block" href={g} target="_blank" rel="noreferrer">Google Calendar</a>
          <button className="btn block" style={{ marginTop: 8 }} onClick={() => { download(`${b.ref}.ics`, ics(db, b, p.name), 'text/calendar'); setCal(false); }}>Download .ics file (Apple, Outlook)</button>
        </Sheet>}
        {!pp && <p style={{ marginTop: 16 }}>{prep || !inv ? <span className="muted">Invoice being prepared…</span> : <button className="linkbtn" onClick={() => download(`${inv.number.replace(/\//g, '-')}.html`, invoiceHtml(db, inv, b.billTo ? db.companies.find((c) => c.id === b.billTo)?.name ?? customer.name : customer.name, b.billTo ? db.companies.find((c) => c.id === b.billTo)?.gstin : undefined), 'text/html')}><Download size={14} style={{ verticalAlign: 'middle' }} /> Download GST invoice {inv.number}</button>}</p>}
        <p><Link to="/bookings">See all my bookings</Link></p>
        <SupportLine />
      </main>
      <Bar><Link className="btn block" to="/spaces">Back to {brand.name}</Link></Bar>
    </>
  );
}
