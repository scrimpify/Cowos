import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Clock, Info, MapPin, Users } from 'lucide-react';
import {
  addDays, closedReason, inr, periodsOf, seatsOf, spanFor, startTimes, takenLabels, todayIso, unitsOf, unitPrice, useDb,
  type Period, type Product, type ProductType,
} from '@cowos/proto-shared';
import { Header, Progress, SupportLine, flowSteps, getNow, newDraft, setDraft, useBranch } from '../lib';
import { ICONS, typeIcon } from './Home';

const PLURAL: Partial<Record<ProductType, string>> = { 'Hot desk': 'Desks for a day', 'Dedicated desk': 'Dedicated desks', 'Meeting room': 'Meeting rooms', 'Private cabin': 'Private cabins', 'Virtual office': 'Virtual office', 'Event space': 'Event spaces' };
const DURATIONS: [string, number][] = [['1 hour', 1], ['2 hours', 2], ['Half day', 4], ['Full day', 8]];
const PLABEL: Record<Period, string> = { hour: 'By the hour', halfDay: 'Half day', day: 'For a day', week: 'For a week', month: 'For a month' };

/**
 * Pick a branch and a time on one screen, the way people choose a cinema and a show: dates across the top,
 * then every branch that has this kind of space with its free times (rooms) or free desks (desks), colour-coded.
 */
export function Find() {
  const { type = '' } = useParams();
  const kind = decodeURIComponent(type) as ProductType;
  const [sp] = useSearchParams();
  const db = useDb();
  const nav = useNavigate();
  const home = useBranch();
  const now = getNow();
  const products = db.products.filter((p) => p.type === kind && p.visibility === 'Public');
  const hourly = products.some((p) => periodsOf(p).includes('hour'));
  const allPeriods = [...new Set(products.flatMap((p) => periodsOf(p)))].filter((k) => k !== 'halfDay' && k !== 'hour') as Period[];
  const [date, setDate] = useState(sp.get('date') ?? todayIso());
  const [hours, setHours] = useState(1);
  const [period, setPeriod] = useState<Period>((sp.get('period') as Period) || (allPeriods.includes('day') ? 'day' : allPeriods[0] ?? 'day'));
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(todayIso(), i)), []);
  const Ic = typeIcon(kind);

  // your branch first, then the others
  const branches = [...db.locations].sort((a, b) => (a.id === home.id ? -1 : b.id === home.id ? 1 : 0))
    .map((l) => ({ l, p: products.find((x) => x.locationId === l.id) }));

  const freeDesks = (p: Product, per: Period) => {
    const seats = seatsOf(db, p.id).filter((s) => !s.cell.outOfService);
    if (!seats.length) return 99;
    const span = spanFor(per === 'week' || per === 'month' ? per : 'day', date);
    const t = takenLabels(db, p.id, date, span.start, span.end, span.endDate);
    return seats.filter((s) => !t.has(s.cell.label!)).length;
  };

  // extras ticked on the space page carry over when this branch offers them
  const carried = (p: Product): string[] => { try { const ids: string[] = JSON.parse(sessionStorage.getItem('cowos-proto-addons') ?? '[]'); return ids.filter((id) => p.addOns?.some((a) => a.id === id)); } catch { return []; } };
  function goDesk(p: Product, per: Period) {
    if (p.mode === 'Request') return nav(`/p/${p.id}/request`);
    if (p.mode === 'Enquire') return nav(`/tour?product=${p.id}`);
    setDraft(newDraft(p.id, per, { date, qty: 1, addOns: carried(p) }));
    nav(flowSteps(db, p.id).includes('Seat') ? `/p/${p.id}/seat` : '/checkout');
  }
  function goTime(p: Product, start: string, unit: string) {
    setDraft(newDraft(p.id, 'hour', { date, hours, start, unit, addOns: carried(p) }));
    nav('/checkout');
  }

  return (
    <>
      <Header title={PLURAL[kind] ?? kind} />
      <div className="findhead">
        <div className="findin">
          <div className="dstrip" role="group" aria-label="Date">
            {days.map((d) => {
              const dt = new Date(d + 'T00:00:00');
              return (
                <button key={d} className="dchip" aria-pressed={d === date} onClick={() => setDate(d)}>
                  <small>{dt.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase()}</small>
                  <b>{dt.getDate()}</b>
                  <small>{dt.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}</small>
                </button>
              );
            })}
          </div>
          <div className="findbar">
            {hourly ? (
              <div className="chips filter" role="group" aria-label="How long">
                {DURATIONS.map(([l, h]) => <button key={l} className="chip" aria-pressed={hours === h} onClick={() => setHours(h)}>{l}</button>)}
              </div>
            ) : allPeriods.length > 1 ? (
              <div className="chips filter" role="group" aria-label="How long">
                {allPeriods.map((k) => <button key={k} className="chip" aria-pressed={period === k} onClick={() => setPeriod(k)}>{PLABEL[k]}</button>)}
              </div>
            ) : <span />}
            <div className="legend2" aria-label="Colour key"><span><i className="ok" /> Free</span><span><i className="warn" /> Almost full</span><span><i className="no" /> Full</span></div>
          </div>
        </div>
      </div>

      <main className="page wide" style={{ paddingTop: 16 }}>
        <Progress steps={flowSteps(db, products[0]?.id ?? '')} at="Branch and time" />
        <div className="venues">
          {branches.map(({ l, p }) => {
            const closed = closedReason(db, date, l.id);
            const amen = db.amenities.filter((a) => a.on).slice(0, 4);
            return (
              <section key={l.id} className={`venue ${!p ? 'none' : ''}`}>
                <div className="vhead">
                  <div className="grow">
                    <div className="vname"><Ic size={17} /> {l.name}{l.id === home.id && <span className="tag info">Your branch</span>}</div>
                    <div className="vmeta"><span><MapPin size={13} /> {l.address}</span><span><Clock size={13} /> {l.hours}</span></div>
                    <div className="vamen">{amen.map((a) => { const A = ICONS[a.icon] ?? Info; return <span key={a.id} title={a.name}><A size={14} /></span>; })}{p && <span className="small muted">{p.description}</span>}</div>
                  </div>
                  {p && <Link className="vinfo" to={`/p/${p.id}`}><Info size={15} /> Details</Link>}
                </div>

                {!p ? <p className="small muted vbody">Not offered at this branch.</p>
                  : closed ? <p className="small muted vbody">{closed}. Pick another date.</p>
                  : hourly && periodsOf(p).includes('hour') ? (
                    <div className="vbody">
                      {(unitsOf(db, p.id).length ? unitsOf(db, p.id) : [{ label: '', capacity: undefined, floorName: '' }]).map((u) => {
                        const times = startTimes(db, p, date, hours, u.label || undefined, now);
                        const price = Math.round(unitPrice(p, 'hour') * hours * (p.gstIncluded ? 1 : 1 + p.gstRate / 100));
                        return (
                          <div key={u.label} className="screen">
                            {u.label && <div className="sname"><b>{u.label}</b>{u.capacity ? <span className="small muted"><Users size={12} /> up to {u.capacity}</span> : null}<span className="small muted">{inr(price)} incl. GST</span></div>}
                            {times.length === 0 ? <span className="small muted">{date === todayIso() ? 'No more free times today.' : `Fully booked for ${hours === 8 ? 'a full day' : `${hours} h`} on this date.`}</span> : (
                              <div className="times">
                                {times.map((t) => <button key={t.start} className={`time ${t.left === 1 && !u.label ? 'warn' : 'ok'}`} onClick={() => goTime(p, t.start, u.label || t.unit)} aria-label={`${t.start} to ${t.end}${t.left === 1 && !u.label ? ', last room free' : ''}`}>{t.start}{t.left === 1 && !u.label && <small className="last">Last room</small>}<small>to {t.end}</small></button>)}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="vbody">
                      {(() => {
                        const per: Period = periodsOf(p).includes(period) ? period : periodsOf(p)[0];
                        const n = freeDesks(p, per);
                        const state = n === 0 ? 'no' : n < 6 ? 'warn' : 'ok';
                        const what = p.mode === 'Request' ? 'Ask to book' : p.mode === 'Enquire' ? 'Book a visit' : n >= 99 ? 'Available' : n === 0 ? 'Full' : `${n} free`;
                        return (
                          <div className="times">
                            <button className={`time wide ${state}`} disabled={n === 0 && p.mode === 'Instant'} onClick={() => goDesk(p, per)}>
                              {what}<small>{inr(unitPrice(p, per))} {PLABEL[per].replace('For a ', 'a ').replace('By the ', 'an ')}{p.gstIncluded ? '' : ' + GST'}</small>
                            </button>
                            {per !== period && <span className="small muted">{PLABEL[period]} isn't offered here.</span>}
                          </div>
                        );
                      })()}
                    </div>
                  )}
              </section>
            );
          })}
        </div>
        <p className="small muted" style={{ marginTop: 14 }}>Tap a time or a green box to book it. Prices for rooms include GST.</p>
        <SupportLine />
      </main>
    </>
  );
}
