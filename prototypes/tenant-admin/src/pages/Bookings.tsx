import { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { inr, niceDate, todayIso, update, useDb, type Booking, type BookingStatus } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Tabs, Tag, useToast } from '../ui';
import { NewBooking } from './NewBooking';
import { CalendarView } from './Calendar';
import { checkIn, codeOf, validate } from './Today';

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

function List() {
  const db = useDb();
  const [sp] = useSearchParams();
  const [view, setView] = useState(['Calendar', 'Room timeline'].includes(sp.get('view') ?? '') ? sp.get('view')! : 'List');
  const [tab, setTab] = useState('Upcoming');
  const [q, setQ] = useState('');
  const today = todayIso();
  const rows = db.bookings
    .filter((b) => (tab === 'Upcoming' ? b.date >= today && b.status !== 'Cancelled' : tab === 'Past' ? b.date < today && b.status !== 'Cancelled' : b.status === 'Cancelled'))
    .filter((b) => {
      const c = db.customers.find((x) => x.id === b.customerId)!;
      return !q || c.name.toLowerCase().includes(q.toLowerCase()) || b.ref.toLowerCase().includes(q.toLowerCase()) || (b.seatLabel ?? '').toLowerCase() === q.toLowerCase();
    })
    .sort((a, b) => (tab === 'Past' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  const pending = db.bookings.filter((b) => b.status === 'Pending');

  return (
    <Page title="Bookings" feat="F07 bookings, F06 Request to Book" actions={<Link className="btn primary" to="/bookings/new">New booking</Link>}>
      {pending.map((b) => (
        <div className="alert warn" key={b.id}>
          <span style={{ flex: 1 }}><b>Request to book:</b> {db.customers.find((c) => c.id === b.customerId)!.name} wants {db.products.find((p) => p.id === b.productId)!.name}.</span>
          <button className="btn sm primary" onClick={() => update((d) => { const x = d.bookings.find((y) => y.id === b.id)!; x.status = 'Confirmed'; x.events.push({ at: new Date().toISOString().slice(0, 16), text: 'Request approved' }); })}>Approve</button>
          <button className="btn sm danger" onClick={() => update((d) => { const x = d.bookings.find((y) => y.id === b.id)!; x.status = 'Cancelled'; x.events.push({ at: new Date().toISOString().slice(0, 16), text: 'Request declined' }); })}>Decline</button>
        </div>
      ))}
      <Tabs tabs={['List', 'Calendar', 'Room timeline']} value={view} onChange={setView} />
      {view !== 'List' && <CalendarView mode={view as 'Calendar' | 'Room timeline'} />}
      {view === 'List' && <>
      <Tabs tabs={['Upcoming', 'Past', 'Cancelled']} value={tab} onChange={setTab} />
      <div className="field" style={{ maxWidth: 360 }}><input type="search" placeholder="Search name, reference or seat" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search bookings" /></div>
      <div className="list">
        {rows.length === 0 && <Empty>No bookings here.</Empty>}
        {rows.map((b) => (
          <Link key={b.id} to={`/bookings/${b.id}`} className="lrow click" style={{ color: 'inherit', textDecoration: 'none' }}>
            <div className="grow">
              <div className="t">{db.customers.find((c) => c.id === b.customerId)!.name}</div>
              <div className="s">{niceDate(b.date)} · {b.start}–{b.end} · {db.products.find((p) => p.id === b.productId)!.name} {b.seatLabel && <span className="mono">{b.seatLabel}</span>}</div>
            </div>
            <span className="money">{inr(b.amount + b.gst)}</span>
            <Tag kind={kind(b.status)}>{b.status}</Tag>
          </Link>
        ))}
      </div>
      </>}
    </Page>
  );
}

function Detail() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const b = db.bookings.find((x) => x.id === id);
  const [moving, setMoving] = useState(false);
  const [cancel, setCancel] = useState(false);
  if (!b) return <Page title="Booking not found"><Link to="/bookings">Back to bookings</Link></Page>;
  const c = db.customers.find((x) => x.id === b.customerId)!;
  const p = db.products.find((x) => x.id === b.productId)!;
  const v = validate(db, b);

  return (
    <Page title={`Booking ${b.ref}`} sub={`${c.name} · ${niceDate(b.date)}`} feat="F07 booking detail, change seat (FR-TA-068f)"
      actions={<>
        {b.status === 'Confirmed' && <button className="btn primary" disabled={!v.ok} onClick={() => { checkIn(b.id); toast('Checked in'); }}>Check in</button>}
        {b.status === 'Awaiting payment' && <button className="btn primary" onClick={() => { update((d) => { const x = d.bookings.find((y) => y.id === b.id)!; x.status = 'Confirmed'; x.events.push({ at: new Date().toISOString().slice(0, 16), text: 'Payment received through the link' }); }); toast('Payment received (simulated). Booking confirmed.'); }}>Simulate payment received</button>}
        {(b.status === 'Confirmed' || b.status === 'Pending') && <button className="btn" onClick={() => setMoving(true)} disabled={!b.seatLabel}>Change seat</button>}
        {(b.status === 'Confirmed' || b.status === 'Pending' || b.status === 'Awaiting payment') && <button className="btn danger" onClick={() => setCancel(true)}>Cancel</button>}
      </>}>
      <p><Link to="/bookings">‹ All bookings</Link></p>
      {b.status === 'Confirmed' && !v.ok && <div className="alert warn">{v.reason}</div>}
      <div className="grid2">
        <div className="panel">
          <h3>Booking</h3>
          <table><tbody>
            <tr><td className="muted">Product</td><td>{p.name}</td></tr>
            <tr><td className="muted">Seat</td><td className="mono">{b.seatLabel ?? 'Not assigned'}</td></tr>
            <tr><td className="muted">When</td><td>{niceDate(b.date)} · {b.start}–{b.end}</td></tr>
            <tr><td className="muted">Status</td><td><Tag kind={kind(b.status)}>{b.status}</Tag></td></tr>
            <tr><td className="muted">Source</td><td>{b.source}</td></tr>
            <tr><td className="muted">Check-in code</td><td className="mono">{codeOf(b)}</td></tr>
            <tr><td className="muted">Price</td><td className="money">{inr(b.amount)} + GST {inr(b.gst)} = {inr(b.amount + b.gst)}</td></tr>
          </tbody></table>
        </div>
        <div className="panel">
          <h3>Customer</h3>
          <p style={{ margin: 0 }}><b>{c.name}</b>{c.company ? ` · ${c.company}` : ''}</p>
          <p className="muted" style={{ margin: '4px 0 0' }}>{c.phone} · {c.email || 'no email'}</p>
          <h3 style={{ marginTop: 20 }}>History</h3>
          {b.events.map((e, i) => <div key={i} className="small"><span className="muted">{e.at.replace('T', ' ')}</span> · {e.text}</div>)}
        </div>
      </div>
      {moving && <ChangeSeat b={b} onClose={() => setMoving(false)} />}
      {cancel && (
        <Dialog title="Cancel this booking?" onClose={() => setCancel(false)}>
          <p>The customer is told by email and WhatsApp. Refund by policy "{db.policies.find((x) => x.id === p.policyId)?.name}".</p>
          <div className="row">
            <button className="btn danger" onClick={() => { update((d) => { const x = d.bookings.find((y) => y.id === b.id)!; x.status = 'Cancelled'; x.events.push({ at: new Date().toISOString().slice(0, 16), text: 'Cancelled by staff' }); }); setCancel(false); toast('Booking cancelled'); nav('/bookings'); }}>Cancel booking</button>
            <button className="btn" onClick={() => setCancel(false)}>Keep it</button>
          </div>
        </Dialog>
      )}
    </Page>
  );
}

function ChangeSeat({ b, onClose }: { b: Booking; onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const [seat, setSeat] = useState('');
  const [notify, setNotify] = useState(true);
  const taken = new Set(db.bookings.filter((x) => x.date === b.date && x.status !== 'Cancelled' && x.id !== b.id).map((x) => x.seatLabel));
  const free = (db.maps[0].publishedCells ?? []).filter((c) => c.kind === 'desk' && c.productId === b.productId && !c.outOfService && c.label && !taken.has(c.label));
  const byRow: Record<string, string[]> = {};
  free.forEach((c) => { (byRow[c.label![0]] ||= []).push(c.label!); });
  const c = db.customers.find((x) => x.id === b.customerId)!;
  return (
    <Dialog title="Change seat" onClose={onClose}>
      <p className="muted">Seats free for the same day and time. Currently <span className="mono">{b.seatLabel}</span>.</p>
      {Object.entries(byRow).map(([row, seats]) => (
        <div key={row} className="row" style={{ marginBottom: 8 }}>
          <b className="mono" style={{ width: 20 }}>{row}</b>
          {seats.map((s) => <button key={s} className={`btn sm ${seat === s ? 'primary' : ''}`} aria-pressed={seat === s} onClick={() => setSeat(s)}><span className="mono">{s}</span></button>)}
        </div>
      ))}
      {seat && (
        <div className="alert" style={{ marginTop: 12 }}><span>Message to {c.name}: "Your seat for {niceDate(b.date)} is now {seat}. Reply here if you'd like a different one."</span></div>
      )}
      <div className="row between"><label className="row"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />Notify customer</label></div>
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn primary" disabled={!seat} onClick={() => { update((d) => { const x = d.bookings.find((y) => y.id === b.id)!; x.events.push({ at: new Date().toISOString().slice(0, 16), text: `Seat changed ${x.seatLabel} → ${seat}${notify ? ', customer notified' : ''}` }); x.seatLabel = seat; }); onClose(); toast(`Moved to ${seat}`); }}>Move to {seat || 'a seat'}</button>
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
