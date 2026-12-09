import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, niceDate, todayIso, useDb, type Booking, type BookingStatus } from '@cowos/proto-shared';
import { Tabs } from '../ui';

const STATUSES: BookingStatus[] = ['Confirmed', 'Pending', 'Awaiting payment', 'Checked in', 'Completed', 'No-show', 'Cancelled'];
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const dow = (iso: string) => (new Date(iso + 'T00:00').getDay() + 6) % 7; // Monday = 0
const startOfWeek = (iso: string) => addDays(iso, -dow(iso));
const monthStart = (iso: string) => iso.slice(0, 8) + '01';
const daysIn = (iso: string) => new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), 0).getDate();
const cls = (s: BookingStatus) => 'ev ev-' + s.toLowerCase().replace(' ', '');

/** F07 FR-TA-090: day, week and month calendar with filters, colour by status, and a meeting-room timeline. */
export function CalendarView({ mode }: { mode: 'Calendar' | 'Room timeline' }) {
  const db = useDb();
  const [range, setRange] = useState<'Day' | 'Week' | 'Month'>('Week');
  const [anchor, setAnchor] = useState(todayIso());
  const [product, setProduct] = useState('');
  const [status, setStatus] = useState('');
  const today = todayIso();

  const visible = useMemo(() => db.bookings.filter((b) => (!product || b.productId === product) && (!status || b.status === status)), [db.bookings, product, status]);
  const forDay = (d: string) => visible.filter((b) => b.date === d).sort((a, b) => a.start.localeCompare(b.start));
  const nameOf = (b: Booking) => db.customers.find((c) => c.id === b.customerId)?.name ?? '';
  const prodOf = (b: Booking) => db.products.find((p) => p.id === b.productId)?.name ?? '';
  const step = mode === 'Room timeline' || range === 'Day' ? 1 : range === 'Week' ? 7 : 0;

  function move(dir: number) {
    if (range === 'Month' && mode === 'Calendar') { const d = new Date(monthStart(anchor) + 'T00:00'); d.setMonth(d.getMonth() + dir); setAnchor(d.toISOString().slice(0, 10).slice(0, 8) + '01'); }
    else setAnchor(addDays(anchor, dir * step));
  }
  const title = mode === 'Room timeline' || range === 'Day' ? niceDate(anchor)
    : range === 'Week' ? `${niceDate(startOfWeek(anchor))} – ${niceDate(addDays(startOfWeek(anchor), 6))}`
    : new Date(anchor + 'T00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const Event = ({ b, full }: { b: Booking; full?: boolean }) => (
    <Link to={`/bookings/${b.id}`} className={cls(b.status)} title={`${nameOf(b)} · ${prodOf(b)} · ${b.start}–${b.end} · ${b.status}`}>
      <b>{b.start === '00:00' && b.end === '23:59' ? 'All day' : b.start}</b> {full ? `${nameOf(b)} · ${prodOf(b)}${b.seatLabel ? ' · ' + b.seatLabel : ''}` : nameOf(b)}
    </Link>
  );

  return (
    <>
      <div className="cal-bar">
        <div className="row" style={{ gap: 6 }}>
          <button className="btn sm" aria-label="Previous" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
          <button className="btn sm" onClick={() => setAnchor(mode === 'Calendar' && range === 'Month' ? monthStart(today) : today)}>Today</button>
          <button className="btn sm" aria-label="Next" onClick={() => move(1)}><ChevronRight size={16} /></button>
          <b style={{ marginLeft: 8 }}>{title}</b>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          {mode === 'Calendar' && <Tabs tabs={['Day', 'Week', 'Month']} value={range} onChange={(v) => setRange(v as typeof range)} />}
          <select aria-label="Filter by product" value={product} style={{ width: 170, minHeight: 36 }} onChange={(e) => setProduct(e.target.value)}>
            <option value="">All products</option>{db.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select aria-label="Filter by status" value={status} style={{ width: 150, minHeight: 36 }} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="cal-legend">{STATUSES.map((s) => <span key={s}><i className={cls(s)} /> {s}</span>)}</div>

      {mode === 'Calendar' && range === 'Day' && (
        <div className="cal-day">
          {forDay(anchor).length === 0 ? <p className="muted">Nothing booked this day.</p> : forDay(anchor).map((b) => <Event key={b.id} b={b} full />)}
        </div>
      )}

      {mode === 'Calendar' && range === 'Week' && (
        <div className="cal-week">
          {Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(anchor), i)).map((d) => (
            <div key={d} className={`cal-col ${d === today ? 'is-today' : ''}`}>
              <div className="cal-head"><span>{new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short' })}</span><b>{Number(d.slice(8))}</b></div>
              {forDay(d).map((b) => <Event key={b.id} b={b} />)}
            </div>
          ))}
        </div>
      )}

      {mode === 'Calendar' && range === 'Month' && (
        <div className="cal-month">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((h) => <div key={h} className="cal-dow">{h}</div>)}
          {Array.from({ length: dow(monthStart(anchor)) }, (_, i) => <div key={'x' + i} />)}
          {Array.from({ length: daysIn(anchor) }, (_, i) => {
            const d = monthStart(anchor).slice(0, 8) + String(i + 1).padStart(2, '0');
            const list = forDay(d);
            return (
              <div key={d} className={`cal-cell ${d === today ? 'is-today' : ''}`}>
                <b>{i + 1}</b>
                {list.slice(0, 2).map((b) => <Event key={b.id} b={b} />)}
                {list.length > 2 && <button className="linklike small" onClick={() => { setRange('Day'); setAnchor(d); }}>+{list.length - 2} more</button>}
              </div>
            );
          })}
        </div>
      )}

      {mode === 'Room timeline' && <Timeline day={anchor} bookings={visible} nameOf={nameOf} />}
    </>
  );
}

const H0 = 7, H1 = 21;

function Timeline({ day, bookings, nameOf }: { day: string; bookings: Booking[]; nameOf: (b: Booking) => string }) {
  const db = useDb();
  const roomIds = new Set(db.products.filter((p) => p.type === 'Meeting room').map((p) => p.id));
  const fromMap = (db.maps.flatMap((m) => m.publishedCells ?? m.cells)).filter((c) => c.kind === 'room' && c.label).map((c) => c.label!);
  const fromBookings = bookings.filter((b) => roomIds.has(b.productId) && b.seatLabel).map((b) => b.seatLabel!);
  const rooms = [...new Set([...fromMap, ...fromBookings])];
  const span = (H1 - H0) * 60;
  const mine = bookings.filter((b) => b.date === day && roomIds.has(b.productId));
  if (!rooms.length) return <p className="muted">No meeting rooms yet. Add rooms in a seat map.</p>;
  return (
    <div className="tl">
      <div className="tl-row tl-hours"><div className="tl-name" />{Array.from({ length: H1 - H0 }, (_, i) => <div key={i} className="tl-h">{String(H0 + i).padStart(2, '0')}</div>)}</div>
      {rooms.map((r) => (
        <div className="tl-row" key={r}>
          <div className="tl-name">{r}</div>
          <div className="tl-track">
            {mine.filter((b) => b.seatLabel === r).map((b) => {
              const left = Math.max(0, ((mins(b.start) - H0 * 60) / span) * 100);
              const width = Math.min(100 - left, ((Math.min(mins(b.end), H1 * 60) - Math.max(mins(b.start), H0 * 60)) / span) * 100);
              return <Link key={b.id} to={`/bookings/${b.id}`} className={cls(b.status)} style={{ position: 'absolute', left: `${left}%`, width: `${width}%`, top: 4, bottom: 4 }} title={`${nameOf(b)} · ${b.start}–${b.end} · ${b.status}`}><b>{b.start}</b> {nameOf(b)}</Link>;
            })}
          </div>
        </div>
      ))}
      <p className="hint">Rooms across the day, 07:00 to 21:00. Click a booking to open it.</p>
    </div>
  );
}
