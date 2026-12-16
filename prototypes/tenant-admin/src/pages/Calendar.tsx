import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, Users } from 'lucide-react';
import { addDays, niceDate, todayIso, useDb, type Booking, type BookingStatus } from '@cowos/proto-shared';
import { bookingsAt, mapsAt, productsAt, useLoc } from '../loc';

const STATUSES: BookingStatus[] = ['Confirmed', 'Pending', 'Awaiting payment', 'Checked in', 'Completed', 'No-show', 'Cancelled'];
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const dow = (iso: string) => (new Date(iso + 'T00:00').getDay() + 6) % 7; // Monday = 0
const startOfWeek = (iso: string) => addDays(iso, -dow(iso));
const monthStart = (iso: string) => iso.slice(0, 8) + '01';
const daysIn = (iso: string) => new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), 0).getDate();
const cls = (s: BookingStatus) => 'ev ev-' + s.toLowerCase().replace(/ /g, '').replace('-', '');

/** F07 FR-TA-090: day, week and month calendar with filters, colour by status, and a meeting-room timeline. */
export function CalendarView({ mode }: { mode: 'Calendar' | 'Room timeline' }) {
  const db = useDb();
  const loc = useLoc(db);
  const here = bookingsAt(db, loc.id);
  const [range, setRange] = useState<'Day' | 'Week' | 'Month'>('Week');
  const [anchor, setAnchor] = useState(todayIso());
  const [product, setProduct] = useState('');
  const [status, setStatus] = useState('');
  const today = todayIso();

  const visible = useMemo(() => here.filter((b) => (!product || b.productId === product) && (!status || b.status === status)), [here, product, status]);
  const forDay = (d: string) => visible.filter((b) => b.date === d).sort((a, b) => a.start.localeCompare(b.start));
  const nameOf = (b: Booking) => db.customers.find((c) => c.id === b.customerId)?.name ?? '';
  const prodOf = (b: Booking) => db.products.find((p) => p.id === b.productId)?.name ?? '';
  const step = mode === 'Room timeline' || range === 'Day' ? 1 : range === 'Week' ? 7 : 0;

  function move(dir: number) {
    if (range === 'Month' && mode === 'Calendar') { const d = new Date(monthStart(anchor) + 'T00:00'); d.setMonth(d.getMonth() + dir); setAnchor(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`); }
    else setAnchor(addDays(anchor, dir * step));
  }
  const title = mode === 'Room timeline' || range === 'Day' ? `${anchor === today ? 'Today, ' : ''}${niceDate(anchor)}`
    : range === 'Week' ? `${niceDate(startOfWeek(anchor))} – ${niceDate(addDays(startOfWeek(anchor), 6))}`
    : new Date(anchor + 'T00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const Event = ({ b, full }: { b: Booking; full?: boolean }) => (
    <Link to={`/bookings/${b.id}`} className={cls(b.status)} title={`${nameOf(b)} · ${prodOf(b)} · ${b.start}–${b.end} · ${b.status}`}>
      {b.start === '00:00' && b.end === '23:59' ? 'All day' : b.start} {full ? `${nameOf(b)} · ${prodOf(b)}${b.seatLabel ? ' · ' + b.seatLabel : ''}` : nameOf(b)}
    </Link>
  );

  return (
    <>
      <div className="cal-bar">
        <div className="row" style={{ gap: 6 }}>
          <button className="iconbtn" aria-label="Previous" onClick={() => move(-1)}><ChevronLeft size={18} /></button>
          <button className="btn sm" onClick={() => setAnchor(mode === 'Calendar' && range === 'Month' ? monthStart(today) : today)}>Today</button>
          <button className="iconbtn" aria-label="Next" onClick={() => move(1)}><ChevronRight size={18} /></button>
          <span className="title">{title}</span>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          {mode === 'Calendar' && <div className="seg">{(['Day', 'Week', 'Month'] as const).map((v) => <button key={v} className={range === v ? 'on' : ''} onClick={() => setRange(v)}>{v}</button>)}</div>}
          {mode === 'Calendar' && (
            <select aria-label="Filter by workspace" value={product} style={{ width: 180, minHeight: 38, borderRadius: 999 }} onChange={(e) => setProduct(e.target.value)}>
              <option value="">All workspaces</option>{productsAt(db, loc.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <select aria-label="Filter by status" value={status} style={{ width: 160, minHeight: 38, borderRadius: 999 }} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="cal-legend">{STATUSES.map((s) => <span key={s}><i className={cls(s)} />{s}</span>)}</div>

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

const H0 = 8, H1 = 21;

/** Every meeting room across one day: who has it when, where the gaps are, and a line for now. */
function Timeline({ day, bookings, nameOf }: { day: string; bookings: Booking[]; nameOf: (b: Booking) => string }) {
  const db = useDb();
  const loc = useLoc(db);
  const roomProducts = productsAt(db, loc.id).filter((p) => p.type === 'Meeting room');
  const roomIds = new Set(roomProducts.map((p) => p.id));
  const cells = mapsAt(db, loc.id).flatMap((m) => m.publishedCells ?? m.cells).filter((c) => c.kind === 'room' && c.label && c.blockId === c.label);
  const rooms = cells.map((c) => ({ name: c.label!, capacity: c.capacity, productId: c.productId ?? roomProducts[0]?.id, tags: c.tags ?? [] }));
  bookings.filter((b) => roomIds.has(b.productId) && b.seatLabel && !rooms.some((r) => r.name === b.seatLabel)).forEach((b) => rooms.push({ name: b.seatLabel!, capacity: undefined, productId: b.productId, tags: [] }));
  const span = (H1 - H0) * 60;
  const mine = bookings.filter((b) => b.date === day && roomIds.has(b.productId) && b.status !== 'Cancelled');
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pct = (m: number) => ((Math.min(Math.max(m, H0 * 60), H1 * 60) - H0 * 60) / span) * 100;
  const booked = mine.reduce((n, b) => n + (mins(b.end) - mins(b.start)), 0);
  const capacity = rooms.length * span;

  if (!rooms.length) return <div className="card pad"><b>No meeting rooms at {loc.name} yet.</b><p className="muted" style={{ margin: '4px 0 0' }}>Draw a room on a <Link to="/seat-maps">seat map</Link> and link it to a meeting room workspace. It then shows here.</p></div>;

  return (
    <>
      <div className="explain">
        <div><b>How to read it</b>Each row is a room, from 08:00 to 21:00. Coloured blocks are bookings; the colour is the status.</div>
        <div><b>Gaps are free</b>Click a dashed gap to book that room at that time, for example a walk-in team asking for a room now.</div>
        <div><b>{mine.length} bookings, {Math.round((booked / capacity) * 100)}% busy</b>{rooms.length} rooms at {loc.name} on {niceDate(day)}. Use the arrows to see another day.</div>
      </div>
      <div className="tl">
        <div className="tl-row tl-hours"><div className="tl-name" />{Array.from({ length: H1 - H0 }, (_, i) => <div key={i} className="tl-h">{String(H0 + i).padStart(2, '0')}:00</div>)}</div>
        {rooms.map((r, ri) => {
          const list = mine.filter((b) => b.seatLabel === r.name).sort((a, b) => a.start.localeCompare(b.start));
          // free gaps of an hour or more between bookings
          const gaps: [number, number][] = [];
          let t = Math.max(H0 * 60, day === todayIso() ? Math.ceil(nowMin / 30) * 30 : H0 * 60);
          for (const b of list) { if (mins(b.start) - t >= 60) gaps.push([t, mins(b.start)]); t = Math.max(t, mins(b.end)); }
          if (H1 * 60 - t >= 60) gaps.push([t, H1 * 60]);
          return (
            <div className="tl-row" key={r.name}>
              <div className="tl-name"><b>{r.name}</b><small><Users size={11} style={{ verticalAlign: -1 }} /> {r.capacity ? `Seats ${r.capacity}` : 'Room'}{r.tags.length ? ` · ${r.tags.join(', ')}` : ''}</small></div>
              <div className="tl-track">
                {gaps.map(([a, b]) => (
                  <Link key={a} className="tl-free" style={{ left: `calc(${pct(a)}% + 3px)`, width: `calc(${pct(b) - pct(a)}% - 6px)`, textDecoration: 'none' }} to={`/bookings/new?product=${r.productId}&date=${day}&start=${hhmm(a)}&seat=${encodeURIComponent(r.name)}`} title={`Book ${r.name} from ${hhmm(a)}`}>
                    <span><Plus size={12} style={{ verticalAlign: -2 }} /> Free {hhmm(a)}–{hhmm(b)}</span>
                  </Link>
                ))}
                {list.map((b) => (
                  <Link key={b.id} to={`/bookings/${b.id}`} className={cls(b.status)} style={{ position: 'absolute', left: `${pct(mins(b.start))}%`, width: `calc(${pct(mins(b.end)) - pct(mins(b.start))}% - 2px)`, top: 5, bottom: 5 }} title={`${nameOf(b)} · ${b.start}–${b.end} · ${b.status}`}>
                    {nameOf(b)}<small>{b.start}–{b.end}</small>
                  </Link>
                ))}
                {day === todayIso() && nowMin > H0 * 60 && nowMin < H1 * 60 && <span className={`tl-now ${ri === 0 ? "lbl" : ""}`} style={{ left: `${pct(nowMin)}%` }} aria-label={`Now, ${hhmm(nowMin)}`} />}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
