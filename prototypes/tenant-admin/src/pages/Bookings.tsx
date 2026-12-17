import { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CalendarDays, MessageCircle, Phone, Plus, Search } from 'lucide-react';
import { addDays, inr, niceDate, todayIso, update, useDb, type Booking, type BookingStatus } from '@cowos/proto-shared';
import { bookingsAt, productsAt, useLoc } from '../loc';
import { Empty, Page, Tabs, Tag, useToast } from '../ui';
import { NewBooking } from './NewBooking';
import { CalendarView } from './Calendar';
import { CheckInDialog, codeOf, validate } from './Today';
import { CancelDialog, NoShowDialog, RecordPaymentDialog, RescheduleDialog, noShowDue, owedOf, paidFor } from './booking-actions';

/** "16 Dec, 6:20 pm" for a stored event time. */
const when = (at: string) => new Date(at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const timeText = (b: Booking) => (b.start === '00:00' ? 'All day' : `${b.start}–${b.end}`);
/** Approving or declining a request applies to everything booked with it (desks and a cabin booked together share a group). */
const setStatus = (id: string, status: BookingStatus, text: string) => update((d) => {
  const x = d.bookings.find((y) => y.id === id)!;
  const all = x.status === 'Pending' && x.group ? d.bookings.filter((y) => y.group === x.group && y.status === 'Pending') : [x];
  for (const y of all) { y.status = status; y.events.push({ at: new Date().toISOString().slice(0, 16), text: all.length > 1 ? `${text} (with ${all.filter((z) => z !== y).map((z) => z.seatLabel ?? z.ref).join(', ')})` : text }); }
});
const kind = (s: BookingStatus) => (s === 'Checked in' || s === 'Completed' ? 'ok' : s === 'Cancelled' || s === 'No-show' ? 'bad' : s === 'Pending' || s === 'Awaiting payment' ? 'warn' : 'info');

export function Bookings() {
  return (
    <Routes>
      <Route index element={<List />} />
      <Route path="new" element={<NewBooking />} />
      <Route path=":id" element={<Detail />} />
    </Routes>
  );
}

type Range = 'Any date' | 'Today' | 'Next 7 days' | 'Last 7 days' | 'This month' | 'Last 30 days' | 'Custom';
const RANGES: Record<string, Range[]> = {
  Upcoming: ['Any date', 'Today', 'Next 7 days', 'This month', 'Custom'],
  Past: ['Any date', 'Last 7 days', 'Last 30 days', 'This month', 'Custom'],
  Cancelled: ['Any date', 'Next 7 days', 'Last 30 days', 'This month', 'Custom'],
};
function span(r: Range, today: string, from: string, to: string): [string, string] {
  switch (r) {
    case 'Today': return [today, today];
    case 'Next 7 days': return [today, addDays(today, 6)];
    case 'Last 7 days': return [addDays(today, -7), addDays(today, -1)];
    case 'Last 30 days': return [addDays(today, -30), addDays(today, -1)];
    case 'This month': { const end = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate(); return [today.slice(0, 8) + '01', today.slice(0, 8) + String(end).padStart(2, '0')]; }
    case 'Custom': return [from || '0000-00-00', to || '9999-12-31'];
    default: return ['0000-00-00', '9999-12-31'];
  }
}

function List() {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const [sp] = useSearchParams();
  const [view, setView] = useState(['Calendar', 'Room timeline'].includes(sp.get('view') ?? '') ? sp.get('view')! : 'List');
  const [tab, setTab] = useState('Upcoming');
  const [ask, setAsk] = useState<Booking | null>(null);
  const [noShow, setNoShow] = useState<Booking | null>(null);
  const [range, setRange] = useState<Range>('Any date');
  const today = todayIso();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, 30));
  const [product, setProduct] = useState('');
  const [q, setQ] = useState('');
  const here = bookingsAt(db, loc.id);
  const products = productsAt(db, loc.id);
  const inTab = (t: string) => here.filter((b) => (t === 'Upcoming' ? b.date >= today && b.status !== 'Cancelled' : t === 'Past' ? b.date < today && b.status !== 'Cancelled' : b.status === 'Cancelled'));
  const [d1, d2] = span(range, today, from, to);
  const rows = inTab(tab)
    .filter((b) => b.date >= d1 && b.date <= d2)
    .filter((b) => !product || b.productId === product)
    .filter((b) => {
      const c = db.customers.find((x) => x.id === b.customerId)!;
      return !q || c.name.toLowerCase().includes(q.toLowerCase()) || b.ref.toLowerCase().includes(q.toLowerCase()) || (b.seatLabel ?? '').toLowerCase() === q.toLowerCase();
    })
    .sort((a, b) => (tab === 'Past' ? b.date.localeCompare(a.date) || b.start.localeCompare(a.start) : a.date.localeCompare(b.date) || a.start.localeCompare(b.start)));
  const days = [...new Set(rows.map((b) => b.date))];
  const pending = here.filter((b) => b.status === 'Pending');
  const changeTab = (t: string) => { setTab(t); if (!RANGES[t].includes(range)) setRange('Any date'); };

  return (
    <Page title="Bookings" help={["Every booking at this branch: upcoming, past and cancelled.","Requests that need your OK appear at the top. Approve, and the customer is asked to pay.","Calendar shows whole days and weeks. Room timeline shows which meeting rooms are free today."]} sub={`Everything booked at ${loc.name}.`} feat="F07 bookings, F06 Request to Book"
      actions={<>
        <div className="seg" role="tablist" aria-label="View">
          {['List', 'Calendar', 'Room timeline'].map((v) => <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v}</button>)}
        </div>
        <Link className="btn primary" to="/bookings/new"><Plus size={16} />New booking</Link>
      </>}>
      {pending.length > 0 && (
        <section className="approvals" aria-label="Waiting for approval">
          <div className="approvals-h"><b>{pending.length} {pending.length === 1 ? 'request' : 'requests'} waiting for you</b><span className="small muted">Customers pay only after you approve.</span></div>
          {pending.map((b) => {
            const c = db.customers.find((x) => x.id === b.customerId)!;
            return (
              <div className="approval-row" key={b.id}>
                <span className="avatar">{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                <Link to={`/bookings/${b.id}`} className="grow" style={{ color: 'inherit', textDecoration: 'none' }}><b>{c.name}</b><span className="small muted">{db.products.find((p) => p.id === b.productId)!.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''} · from {niceDate(b.date)}</span></Link>
                <span className="money">{b.packPurchaseId ? 'Day pass' : inr(b.amount + b.gst)}</span>
                <button className="btn sm" onClick={() => setStatus(b.id, 'Cancelled', 'Request declined')}>Decline</button>
                <button className="btn sm primary" onClick={() => { setStatus(b.id, 'Awaiting payment', 'Request approved. Payment link sent'); toast('Approved. The customer is asked to pay.'); }}>Approve</button>
              </div>
            );
          })}
        </section>
      )}
      {view !== 'List' && <CalendarView mode={view as 'Calendar' | 'Room timeline'} />}
      {view === 'List' && <>
      <Tabs tabs={['Upcoming', 'Past', 'Cancelled']} value={tab} onChange={changeTab} counts={{ Upcoming: inTab('Upcoming').length, Past: inTab('Past').length, Cancelled: inTab('Cancelled').length }} />
      <div className="toolbar" role="group" aria-label="Filter bookings">
        <div className="tsearch"><Search size={16} aria-hidden /><input type="search" placeholder="Name, reference or seat" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search bookings" /></div>
        <select aria-label="Workspace" value={product} onChange={(e) => setProduct(e.target.value)}><option value="">All workspaces</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <div className="tsel"><CalendarDays size={16} aria-hidden /><select aria-label="Dates" value={range} onChange={(e) => setRange(e.target.value as Range)}>{RANGES[tab].map((r) => <option key={r} value={r}>{r === 'Custom' ? 'Pick dates…' : r}</option>)}</select></div>
        {range === 'Custom' && <>
          <input type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <span className="muted small">to</span>
          <input type="date" aria-label="To date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        </>}
        <span className="spacer" />
        <span className="small muted">{rows.length} {rows.length === 1 ? 'booking' : 'bookings'}</span>
      </div>
      <div className="list">
        {rows.length === 0 && <Empty>No {tab.toLowerCase()} bookings {range === 'Any date' ? 'yet' : 'in these dates'}.</Empty>}
        {days.map((day) => (
          <div key={day}>
            <div className="dayhead">{day === today ? 'Today · ' : ''}{new Date(day + 'T00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}<span>{rows.filter((b) => b.date === day).length}</span></div>
            {rows.filter((b) => b.date === day).map((b) => (
              <Link key={b.id} to={`/bookings/${b.id}`} className="lrow click">
                <span className="timechip">{b.start === '00:00' ? 'All day' : b.start}</span>
                <div className="grow">
                  <div className="t">{db.customers.find((c) => c.id === b.customerId)!.name}</div>
                  <div className="s">{db.products.find((p) => p.id === b.productId)!.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}{b.start !== '00:00' ? ` · ${b.start}–${b.end}` : ''}{b.endDate ? ` · until ${niceDate(b.endDate)}` : ''}</div>
                </div>
                <span className="money" style={{ minWidth: 76, textAlign: 'right' }}>{b.packPurchaseId ? 'Day pass' : inr(b.amount + b.gst)}</span>
                <span style={{ minWidth: 104, display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  {b.status === 'Confirmed' && b.date === today && validate(db, b).ok && <button className="btn sm primary" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setAsk(b); }}>Check in</button>}
        {noShowDue(b) && <button className="btn sm" title="Nobody checked in" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setNoShow(b); }}>No-show</button>}
                  {b.status !== 'Confirmed' && <Tag kind={kind(b.status)}>{b.status}</Tag>}
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
      </>}
      {ask && <CheckInDialog b={ask} onClose={() => setAsk(null)} onDone={(n) => { setAsk(null); toast(`${n} checked in`); }} />}
      {noShow && <NoShowDialog b={noShow} onClose={() => setNoShow(null)} onDone={(m) => { setNoShow(null); toast(m); }} />}
    </Page>
  );
}

function Detail() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const b = db.bookings.find((x) => x.id === id);
  const [act, setAct] = useState<'' | 'move' | 'cancel' | 'pay' | 'noshow'>('');
  const [ask, setAsk] = useState(false);
  const done = (m: string) => { setAct(''); toast(m); };
  if (!b) return <Page title="Booking not found"><Link to="/bookings">Back to bookings</Link></Page>;
  const c = db.customers.find((x) => x.id === b.customerId)!;
  const p = db.products.find((x) => x.id === b.productId)!;
  const v = validate(db, b);

  return (
    <Page title={`Booking ${b.ref}`} sub={`${c.name} · ${niceDate(b.date)}`} feat="F07 booking detail, change seat (FR-TA-068f)"
      actions={<>
        {b.status === 'Pending' && <><button className="btn primary" onClick={() => { setStatus(b.id, 'Awaiting payment', 'Request approved. Payment link sent'); toast('Approved. The customer is asked to pay.'); }}>Approve</button><button className="btn" onClick={() => { setStatus(b.id, 'Cancelled', 'Request declined'); toast('Request declined'); }}>Decline</button></>}
        {b.status === 'Confirmed' && <button className="btn primary" title={v.ok ? undefined : v.reason} onClick={() => setAsk(true)}>Check in</button>}
        {b.status === 'Awaiting payment' && <><button className="btn primary" onClick={() => setAct('pay')}>Record payment</button><button className="btn" onClick={() => { update((d) => { d.bookings.find((y) => y.id === b.id)!.events.push({ at: new Date().toISOString().slice(0, 16), text: 'Payment link sent again on WhatsApp' }); }); toast(`Payment link sent to ${c.name} again`); }}>Resend payment link</button></>}
        {b.owed && b.status === 'Confirmed' && <button className="btn primary" onClick={() => setAct('pay')}>Record {inr(owedOf(b))} difference</button>}
        {noShowDue(b) && <button className="btn" onClick={() => setAct('noshow')}>Mark no-show</button>}
        {(b.status === 'Confirmed' || b.status === 'Pending' || b.status === 'Awaiting payment') && <button className="btn" onClick={() => setAct('move')}>Move or change seat</button>}
        {(b.status === 'Confirmed' || b.status === 'Awaiting payment') && <button className="btn danger" onClick={() => setAct('cancel')}>Cancel</button>}
      </>}>
      <Link className="back" to="/bookings">‹ All bookings</Link>
      {b.status === 'Confirmed' && !v.ok && <div className="alert warn">{v.reason}</div>}
      <div className="grid2">
        <div className="panel">
          <h3>Booking</h3>
          <table><tbody>
            <tr><td className="muted">Workspace</td><td>{p.name}</td></tr>
            <tr><td className="muted">Seat</td><td>{b.seatLabel ?? 'Any free seat'}</td></tr>
            <tr><td className="muted">When</td><td>{niceDate(b.date)}{b.endDate ? ` to ${niceDate(b.endDate)}` : ` · ${timeText(b)}`}</td></tr>
            <tr><td className="muted">Status</td><td><Tag kind={kind(b.status)}>{b.status}</Tag></td></tr>
            <tr><td className="muted">Booked through</td><td>{b.source}</td></tr>
            <tr><td className="muted">Check-in code</td><td className="mono">{codeOf(b)}</td></tr>
            <tr><td className="muted">{paidFor(db, b).paid && !b.owed ? 'Paid' : 'Price'}</td><td><b className="money">{inr(b.amount + b.gst)}</b> <span className="small muted">({inr(b.amount)} + {inr(b.gst)} GST){b.payMethod ? ` · ${b.payMethod}` : ''}{!paidFor(db, b).paid && b.status !== 'Cancelled' ? ' · not paid yet' : ''}</span>{b.owed && b.status !== 'Cancelled' && <div className="small"><b>{inr(owedOf(b))}</b> still to pay by the link sent after a move</div>}{paidFor(db, b).refunded > 0 && <div className="small">Refunded {inr(paidFor(db, b).refunded)}</div>}</td></tr>
          </tbody></table>
        </div>
        <div className="panel">
          <h3>Customer</h3>
          <p style={{ margin: 0 }}><Link to={`/customers/${c.id}`}><b>{c.name}</b></Link>{c.company ? ` · ${c.company}` : ''}</p>
          <p className="muted" style={{ margin: '4px 0 10px' }}>{c.phone} · {c.email || 'no email'}</p>
          <div className="row" style={{ gap: 8 }}>
            <a className="btn sm" href={`tel:+91${c.phone.replace(/\D/g, '')}`}><Phone size={15} /> Call</a>
            <a className="btn sm" href={`https://wa.me/91${c.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
          </div>
          <h3 style={{ marginTop: 20 }}>History</h3>
          {b.events.map((e, i) => <div key={i} className="small"><span className="muted">{when(e.at)}</span> · {e.text}</div>)}
        </div>
      </div>
      {act === 'move' && <RescheduleDialog b={b} onClose={() => setAct('')} onDone={done} />}
      {act === 'cancel' && <CancelDialog b={b} onClose={() => setAct('')} onDone={(m) => { done(m); nav('/bookings'); }} />}
      {act === 'pay' && <RecordPaymentDialog b={b} onClose={() => setAct('')} onDone={done} />}
      {act === 'noshow' && <NoShowDialog b={b} onClose={() => setAct('')} onDone={done} />}
      {ask && <CheckInDialog b={b} onClose={() => setAsk(false)} onDone={(n) => { setAsk(false); toast(`${n} checked in`); }} />}
    </Page>
  );
}

