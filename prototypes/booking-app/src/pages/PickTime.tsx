import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import {
  addDays, closedReason, dayName, inr, longDay, periodsOf, quote, seatsOf, spanFor, startTimes, takenLabels, todayIso, unitsOf, unitPrice, useDb, shortDate, toMin, fromMin, getDb,
  type Period,
} from '@cowos/proto-shared';
import { Bar, Banner, Header, Skeleton, SupportLine, getDraft, getNow, newDraft, setDraft, useBrand, useToast } from '../lib';
import { rescheduleBooking } from '../flow';

const DURATIONS: [string, number][] = [['1 h', 1], ['2 h', 2], ['Half day', 4], ['Full day', 8]];
const PLABEL: Record<Period, string> = { hour: 'By the hour', halfDay: 'Half day', day: 'Day', week: 'Week', month: 'Month' };

/** FR-BA-012 / FR-BA-014: date strip, duration chips, start times as a labelled radio group; day, week and month products get a capacity calendar. */
export function PickTime() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const brand = useBrand();
  const resched = db.bookings.find((b) => b.id === sp.get('reschedule'));
  const p = db.products.find((x) => x.id === id);
  const draft0 = getDraft();
  const draft = draft0 && draft0.productId === id ? draft0 : undefined;
  const periods = p ? periodsOf(p) : [];
  const hourly = p?.type === 'Meeting room' && periods.includes('hour');
  const [period, setPeriod] = useState<Period>(resched ? (resched.endDate ? 'month' : hourly ? 'hour' : 'day') : draft ? draft.period : hourly ? 'hour' : periods.includes('day') ? 'day' : periods[0] ?? 'day');
  const [date, setDate] = useState(() => (resched ? resched.date : draft ? draft.date : todayIso()));
  const [hours, setHours] = useState(() => (draft ? draft.hours : Math.max(1, p?.minHours ?? 1)));
  const [anyRoom, setAnyRoom] = useState(true);
  const [unit, setUnit] = useState('');
  const [start, setStart] = useState('');
  const [qty, setQty] = useState(draft ? draft.qty : 1);
  const [busy, setBusy] = useState(true);
  const [fail, setFail] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => { setBusy(true); const t = setTimeout(() => setBusy(false), 350); return () => clearTimeout(t); }, [date, hours, unit, anyRoom, period, tick]);
  useEffect(() => { setStart(''); }, [date, hours, unit, anyRoom, period]);

  const now = getNow();
  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(todayIso(), i)), []);
  const units = p ? unitsOf(db, p.id) : [];
  const dayLeft = (iso: string) => {
    if (!p) return 0;
    const seats = seatsOf(db, p.id).filter((s) => !s.cell.outOfService);
    if (!seats.length) return 99;
    const sp2 = spanFor(period === 'week' || period === 'month' ? period : 'day', iso);
    const taken = takenLabels(db, p.id, iso, sp2.start, sp2.end, sp2.endDate);
    return seats.filter((s) => !taken.has(s.cell.label!)).length;
  };
  const times = useMemo(() => (p && hourly ? startTimes(db, p, date, hours, anyRoom ? undefined : unit || undefined, now) : []), [db, p, hourly, date, hours, anyRoom, unit]);
  if (!p) return <Navigate to="/" replace />;
  if (resched && resched.productId !== p.id) return <Navigate to="/bookings" replace />;

  const closed = closedReason(db, date);
  const sel = times.find((t) => t.start === start);
  const qd = quote(p, { period: hourly ? 'hour' : period, hours, qty: hourly ? 1 : period === 'day' ? qty : 1 });
  const rowTotal = (h: number) => quote(p, { period: 'hour', hours: h }).total;
  const nextDay = (() => {
    if (!hourly) return undefined;
    for (let i = 1; i < 14; i++) { const d = addDays(date, i); if (closedReason(db, d)) continue; const t = startTimes(db, p, d, hours, undefined, now)[0]; if (t) return { d, t: t.start }; }
  })();
  const remaining = dayLeft(date);
  const okDay = !hourly && !closed && remaining >= (period === 'day' ? qty : 1);
  const canGo = !fail && !closed && !busy && (hourly ? !!sel : okDay);
  const unitLabel = hourly ? (anyRoom ? sel?.unit : unit) : undefined;

  function go() {
    const span = spanFor(period, date, start, hours);
    if (resched) {
      const price = 'No price difference';
      let seat = resched.seatLabel;
      if (!hourly) {
        const taken = takenLabels(db, p!.id, date, span.start, span.end, span.endDate, resched.id);
        if (seat && taken.has(seat)) {
          const alt = seatsOf(getDb(), p!.id).find((s) => !taken.has(s.cell.label!) && !s.cell.outOfService && s.cell.seatTypeId === seatsOf(getDb(), p!.id).find((x) => x.cell.label === seat)?.cell.seatTypeId);
          if (!alt) return toast(`${seat} is taken that day and nothing else is free. Pick another date.`);
          seat = alt.cell.label;
        }
      } else if (unitLabel) seat = unitLabel;
      rescheduleBooking(resched.id, date, span.start, span.end, seat);
      toast(`Rescheduled. ${price}. Your pass and check-in code changed.`);
      return nav(`/bookings/${resched.id}`);
    }
    setDraft({ ...(draft ?? newDraft(p!.id, period)), productId: p!.id, period: hourly ? 'hour' : period, date, hours, start: hourly ? start : undefined, unit: hourly ? unitLabel : undefined, qty: hourly ? 1 : qty, seats: [], anySeat: false });
    const hasMap = seatsOf(db, p!.id).length > 0 && p!.seatChoice !== 'Off';
    nav(hasMap ? `/p/${p!.id}/seat` : '/checkout');
  }

  function onKey(e: React.KeyboardEvent, i: number) {
    const n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : -1;
    if (n >= 0 && n < times.length) { e.preventDefault(); setStart(times[n].start); (document.getElementById(`slot-${n}`) as HTMLElement | null)?.focus(); }
  }

  return (
    <>
      <Header title={resched ? `Reschedule · ${p.name}` : `${p.name} · pick a time`} />
      <main className="page">
        {resched && <Banner>Moving booking <b className="mono">{resched.ref}</b>. Choose a new time; the price stays the same.</Banner>}
        {periods.length > 1 && !resched && (
          <div className="seg" role="group" aria-label="Booking length" style={{ marginBottom: 12 }}>
            {periods.filter((k) => k !== 'halfDay').map((k) => <button key={k} aria-pressed={period === k} onClick={() => setPeriod(k)}>{PLABEL[k]}</button>)}
          </div>
        )}
        <div className="strip" role="group" aria-label="Date">
          {days.map((d) => {
            const c = closedReason(db, d);
            const left = !hourly && !c ? dayLeft(d) : undefined;
            return (
              <button key={d} className="day" aria-pressed={d === date} disabled={!!c} title={c} aria-label={`${longDay(d)}${c ? `, ${c}` : left != null ? `, ${left} left` : ''}`} onClick={() => setDate(d)}>
                <span>{dayName(d)}</span><b>{Number(d.slice(8))}</b>
                {left != null && <span style={{ fontSize: '.6875rem' }}>{left === 0 ? 'Full' : left < 99 ? `${left} left` : ''}</span>}
              </button>
            );
          })}
        </div>
        <p className="small muted" style={{ margin: '0 0 8px' }}>Closed on Sundays{db.locations[0].holidays.map((h) => ` and for ${h.name} on ${shortDate(h.date)}`).join('')}.</p>

        {hourly ? (
          <>
            <span className="label">How long?</span>
            <div className="chips" role="group" aria-label="Duration">
              {DURATIONS.map(([l, h]) => <button key={l} className="chip" aria-pressed={hours === h} disabled={h < (p.minHours ?? 1)} onClick={() => setHours(h)}>{l}</button>)}
            </div>
            {units.length > 1 && (
              <div className="card" style={{ padding: 14, margin: '16px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1 }}><b>Any free room</b><div className="small muted">{units.map((u) => u.label).join(' or ')}, whichever is free</div></div>
                <button className="toggle" role="switch" aria-checked={anyRoom} aria-label="Any free room" onClick={() => setAnyRoom(!anyRoom)} />
              </div>
            )}
            {!anyRoom && <div className="chips" role="group" aria-label="Room" style={{ margin: '12px 0' }}>{units.map((u) => <button key={u.label} className="chip" aria-pressed={unit === u.label} onClick={() => setUnit(u.label)}>{u.label} · {u.floorName}</button>)}</div>}
            <span className="label">Start time · {longDay(date)}</span>
            {fail ? (
              <Banner kind="bad"><b>{brand.name} couldn't load times.</b> <button className="linkbtn" onClick={() => { setFail(false); setTick(tick + 1); }}>Try again</button></Banner>
            ) : busy ? <Skeleton /> : closed ? (
              <Banner kind="warn"><b>{closed}.</b> Pick another day.</Banner>
            ) : !anyRoom && !unit ? <p className="muted">Choose a room above to see its times.</p> : times.length === 0 ? (
              <div className="card" style={{ padding: 14 }}>
                <b>Fully booked on {longDay(date)}</b>
                {nextDay && <div style={{ marginTop: 6 }}>Next free: {longDay(nextDay.d)} {nextDay.t} <button className="btn sm" style={{ marginLeft: 8 }} onClick={() => setDate(nextDay.d)}>Go there</button></div>}
              </div>
            ) : (
              <div className="list" role="radiogroup" aria-label="Start times">
                {times.map((t, i) => (
                  <button key={t.start} id={`slot-${i}`} className="slot" role="radio" aria-checked={t.start === start} tabIndex={t.start === start || (!start && i === 0) ? 0 : -1}
                    aria-label={`${t.start} to ${t.end}, ${inr(rowTotal(hours))}, ${t.left === 1 ? 'last one' : 'available'}`} onClick={() => setStart(t.start)} onKeyDown={(e) => onKey(e, i)}>
                    <span>{t.start} – {t.end}</span>
                    <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{t.left === 1 && units.length > 1 && <span className="tag warn">Last one</span>}<b>{inr(rowTotal(hours))}</b></span>
                  </button>
                ))}
              </div>
            )}
            <p className="small muted" style={{ marginTop: 10 }}>Prices include GST. {(() => { const b = db.bookings.filter((x) => x.productId === p.id && x.date === date && x.status !== 'Cancelled'); return b.length ? b.slice(0, 2).map((x) => `${x.start}–${x.end}`).join(', ') + ' is booked.' : ''; })()}</p>
          </>
        ) : (
          <>
            <span className="label">{period === 'day' ? 'Seats' : period === 'week' ? 'Starting' : 'Starting'}</span>
            {period === 'day' ? (
              <div className="card" style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1 }}><b>{longDay(date)}</b><div className="small muted">{closed ?? (remaining >= 99 ? 'Available' : remaining === 0 ? 'Sold out' : `${remaining} seats left`)}</div></div>
                <button className="iconbtn" aria-label="Fewer seats" onClick={() => setQty(Math.max(1, qty - 1))}><Minus /></button>
                <b aria-live="polite" style={{ minWidth: 24, textAlign: 'center' }}>{qty}</b>
                <button className="iconbtn" aria-label="More seats" onClick={() => setQty(Math.min(4, qty + 1))}><Plus /></button>
              </div>
            ) : (
              <div className="card" style={{ padding: 14 }}>
                <b>{longDay(date)} to {longDay(addDays(date, period === 'week' ? 6 : 29))}</b>
                <div className="small muted">{closed ?? (remaining === 0 ? 'No seat is free for the whole period.' : remaining >= 99 ? 'Available' : `${remaining} ${p.seatChoice === 'Required' ? 'desks' : 'seats'} free for the whole period`)}</div>
              </div>
            )}
            {!closed && remaining === 0 && <Banner kind="warn"><b>Fully booked.</b> Try another date.</Banner>}
          </>
        )}
        <details className="demo"><summary>Prototype</summary><button className="btn sm" onClick={() => setFail(true)}>Simulate a load failure</button></details>
        <SupportLine />
      </main>
      <Bar>
        <div className="row">
          <div>
            <b>{hourly && sel ? `${longDay(date)} · ${sel.start}–${sel.end}` : longDay(date)}</b>
            <div className="small muted">{resched ? 'No price difference' : `incl. GST ${inr(qd.gst)}`}{unitLabel ? ` · ${unitLabel}` : ''}</div>
          </div>
          <button className="btn primary" disabled={!canGo} onClick={go}>{resched ? 'Reschedule' : `Continue · ${inr(qd.total)}`}</button>
        </div>
      </Bar>
    </>
  );
}
void toMin; void fromMin; void unitPrice;
