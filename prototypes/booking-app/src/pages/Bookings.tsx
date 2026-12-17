import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Bell, ChevronRight, Copy, QrCode, RefreshCw, UserPlus, X } from 'lucide-react';
import {
  addDays, isoDate, monthShort, checkInCode, checkInOpensAt, daysLeft, endsOn, hoursBefore, inr, longDay, periodOfBooking, shortDate, startTimes, takenLabels, todayIso, unitsOf, useDb, validateCheckIn, seatsOf,
  type Booking, type Db,
  addGuest, removeGuest, roomCapacity, validIndianPhone,
} from '@cowos/proto-shared';
import { Banner, Header, Sheet, SupportLine, Tabbar, QrArt, Tag, flash, newDraft, setDraft, useCustomer, getNow, useToast, download, locOf } from '../lib';
import { cancelBooking, freeCancelUntil, refundFor } from '../flow';
import { invoiceHtml, placeText } from './Confirmed';

const active = (b: Booking) => b.status === 'Confirmed' || b.status === 'Checked in';
const stillOn = (b: Booking) => endsOn(b) >= todayIso() && !(b.status === 'Completed' || b.status === 'Cancelled' || b.status === 'No-show');
const visibleHold = (b: Booking) => !(b.status === 'Awaiting payment' && b.holdUntil != null && b.holdUntil < Date.now());
const renewed = (db: Db, b: Booking) => db.bookings.some((x) => x.renewOf === b.id && x.status !== 'Cancelled');
const failedHold = (b: Booking) => b.events.some((e) => /hold released|hold expired|payment failed/i.test(e.text)) && b.status === 'Cancelled';

function statusTag(b: Booking) {
  if (b.status === 'Pending') return <Tag kind="info">Waiting for the team</Tag>;
  if (b.status === 'Awaiting payment') return <Tag kind="warn">{b.holdUntil ? 'Pay now' : 'To pay'}</Tag>;
  if (b.status === 'Checked in') return <Tag kind="ok">Checked in</Tag>;
  if (b.status === 'Cancelled') return <Tag kind="bad">Cancelled</Tag>;
  if (b.status === 'No-show') return <Tag kind="bad">Missed</Tag>;
  if (b.status === 'Completed') return <Tag>Done</Tag>;
  return <Tag kind="ok">Paid</Tag>;
}

function SignInPrompt({ to }: { to: string }) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <b>Sign in to see your bookings</b>
      <p className="muted" style={{ margin: '6px 0 12px' }}>We send a code to your mobile. You don't need to sign in just to browse.</p>
      <Link className="btn primary block" to={`/signin?next=${encodeURIComponent(to)}`}>Sign in with mobile</Link>
    </div>
  );
}

/** FR-BA-030, 039: "Next up", then Upcoming, Past and Cancelled as plain rows. The ending alert sits under the list. */
export function BookingsList() {
  const db = useDb();
  const me = useCustomer();
  const nav = useNavigate();
  const [tab, setTab] = useState<'Upcoming' | 'Past' | 'Cancelled'>('Upcoming');
  const mine = me ? db.bookings.filter((b) => b.customerId === me.id && !failedHold(b) && visibleHold(b)) : [];
  const key = (b: Booking) => b.date + b.start;
  const nowMs = getNow().getTime();
  const endMs = (b: Booking) => new Date(`${b.date}T${b.end === '23:59' ? '23:59' : b.end}:00`).getTime();
  const next = mine.filter((b) => active(b) && stillOn(b) && !b.endDate && endMs(b) >= nowMs).sort((a, b) => key(a).localeCompare(key(b)))[0];
  const upcoming = mine.filter((b) => b.status !== 'Cancelled' && b.status !== 'Completed' && b.status !== 'No-show' && stillOn(b) && b !== next).sort((a, b) => key(a).localeCompare(key(b)));
  const past = mine.filter((b) => b.status === 'Completed' || b.status === 'No-show' || (b.status !== 'Cancelled' && !stillOn(b))).sort((a, b) => key(b).localeCompare(key(a)));
  const cancelled = mine.filter((b) => b.status === 'Cancelled').sort((a, b) => key(b).localeCompare(key(a)));
  const rows = tab === 'Upcoming' ? upcoming : tab === 'Past' ? past : cancelled;
  const alertDays = db.policySettings.bookingEndingAlertDays;
  const ending = mine.filter((b) => active(b) && ['week', 'month'].includes(periodOfBooking(b)) && daysLeft(b) >= 0 && daysLeft(b) <= alertDays && !renewed(db, b));
  const place = (b: Booking) => { const p = db.products.find((x) => x.id === b.productId)!; return `${p.name}${b.seatLabel ? ' · ' + b.seatLabel : ''}`; };
  const when = (b: Booking) => (b.endDate ? `${shortDate(b.date)} – ${shortDate(b.endDate)}` : longDay(b.date));

  return (
    <>
      <Header />
      <main className="page">
        {!me ? <SignInPrompt to="/bookings" /> : (
          <>
            <h1 className="pagetitle" style={{ marginBottom: 14 }}>My bookings</h1>
            {next && (
              <div className="ticket">
                <div className="datebox big"><small>{monthShort(next.date)}</small><b>{Number(next.date.slice(8))}</b></div>
                <div className="grow">
                  <div className="eyebrow">{next.date === todayIso() ? 'Today' : 'Next up'}</div>
                  <div className="t">{place(next)}</div>
                  <div className="s">{next.endDate ? when(next) : `${longDay(next.date)} · ${next.start}–${next.end}`}</div>
                </div>
                <button className="btn primary" onClick={() => nav(`/pass/${next.ref}`)}><QrCode size={17} /> Show pass</button>
              </div>
            )}
            <div className="tabs" role="tablist">
              {(['Upcoming', 'Past', 'Cancelled'] as const).map((t) => { const n = t === 'Upcoming' ? upcoming.length : t === 'Past' ? past.length : cancelled.length; return <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}{n > 0 && <span className="n">{n}</span>}</button>; })}
            </div>
            {rows.length === 0 ? <div className="empty"><p className="muted">{tab === 'Upcoming' ? 'Nothing coming up.' : `No ${tab.toLowerCase()} bookings.`}</p>{tab === 'Upcoming' && <Link className="btn primary" to="/spaces">Book a space</Link>}</div> : (
              <div className="blist">
                {rows.map((b) => (
                  <Link key={b.id} className="brow" to={`/bookings/${b.id}`}>
                    <div className="datebox"><small>{monthShort(b.date)}</small><b>{Number(b.date.slice(8))}</b></div>
                    <div className="grow"><div className="t">{place(b)}</div><div className="s">{b.endDate ? when(b) : `${longDay(b.date)} · ${b.start}–${b.end}`}</div><span className="mtag">{statusTag(b)}</span></div>
                    <span className="dtag">{statusTag(b)}</span><ChevronRight size={18} className="chev" />
                  </Link>
                ))}
              </div>
            )}
            {tab === 'Upcoming' && ending.map((b) => {
              const d = daysLeft(b); const seat = b.seatLabel ?? place(b);
              return <div key={b.id} className="banner warn" style={{ marginTop: 14 }}><Bell size={20} style={{ flex: 'none' }} /><div style={{ flex: 1 }}><b>Your {db.products.find((p) => p.id === b.productId)?.name.toLowerCase()} ends {shortDate(endsOn(b))}.</b> {d === 0 ? `Last day to keep ${seat}.` : `Renew by ${shortDate(endsOn(b))} to keep ${seat}.`} <Link to={`/bookings/${b.id}`}>Renew</Link></div></div>;
            })}
          </>
        )}
        <SupportLine />
      </main>
      <Tabbar active="bookings" />
    </>
  );
}

export function BookingDetail() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const me = useCustomer();
  const [sheet, setSheet] = useState<'' | 'cancel' | 'late' | 'extend' | 'renewlost' | 'guest'>('');
  const [gf, setGf] = useState({ name: '', phone: '', err: '' });
  const b = db.bookings.find((x) => x.id === id);
  if (!me) return <Navigate to={`/signin?next=${encodeURIComponent('/bookings/' + id)}`} replace />;
  if (!b || b.customerId !== me.id) return <><Header title="Booking" /><main className="page"><h2 className="big">Not found</h2><p className="muted">This booking isn't on your account.</p><Link className="btn" to="/bookings">My bookings</Link></main></>;

  const p = db.products.find((x) => x.id === b.productId)!;
  const period = periodOfBooking(b, p);
  const now = getNow();
  const v = validateCheckIn(db, b, now);
  const code = checkInCode(b);
  const inv = db.invoices.find((i) => i.bookingId === b.id && i.kind === 'Invoice');
  const cn = db.invoices.find((i) => i.bookingId === b.id && i.kind === 'Credit note');
  const live = active(b) && stillOn(b);
  const left = daysLeft(b);
  const endsToday = endsOn(b) === todayIso();
  const alertDays = db.policySettings.bookingEndingAlertDays;
  const isRenewed = renewed(db, b);
  const rf = refundFor(db, b);
  const seatFree = (from: string, to: string, st: string, en: string) => !b.seatLabel || !takenLabels(db, b.productId, from, st, en, to, b.id).has(b.seatLabel);
  const pol = db.policies.find((x) => x.id === p.policyId);

  function renew() {
    const date = period === 'hour' ? b!.date : addDays(endsOn(b!), 1);
    const dur = period === 'week' ? 6 : period === 'month' ? 29 : 0;
    const free = period === 'hour' ? true : seatFree(date, addDays(date, dur), period === 'month' || period === 'week' ? '00:00' : b!.start, period === 'month' || period === 'week' ? '23:59' : b!.end);
    if (!free) return setSheet('renewlost');
    setDraft(newDraft(p.id, period, { date, hours: 1, start: b!.start, seats: b!.seatLabel && p.type !== 'Meeting room' ? [b!.seatLabel] : [], unit: p.type === 'Meeting room' ? b!.seatLabel : undefined, renewOf: b!.id }));
    nav('/checkout');
  }
  function extend(h: number) {
    const free = !b!.seatLabel || !takenLabels(db, b!.productId, b!.date, b!.end, `${String(Math.min(23, Number(b!.end.slice(0, 2)) + h)).padStart(2, '0')}${b!.end.slice(2)}`, undefined, b!.id).has(b!.seatLabel);
    if (!free) { setSheet(''); return toast(`${b!.seatLabel} is booked right after yours. Try a different length or book another time.`); }
    setDraft(newDraft(p.id, 'hour', { date: b!.date, hours: h, start: b!.end, unit: b!.seatLabel, renewOf: b!.id }));
    nav('/checkout');
  }
  function reschedule() {
    if (hoursBefore(b!, now) < 24) return setSheet('late');
    nav(`/p/${p.id}/times?reschedule=${b!.id}`);
  }
  const tag = statusTag(b);
  const hourlyEnding = period === 'hour' && live && b.status === 'Checked in' && b.date === todayIso();

  return (
    <>
      <Header title="Booking" to="/bookings" />
      <main className="page">
        {live && !isRenewed && ['week', 'month'].includes(period) && left <= alertDays && (
          <Banner kind="warn"><Bell size={16} style={{ verticalAlign: 'middle' }} /> <b>{endsToday ? `Last day to keep ${b.seatLabel ?? p.name}.` : `Renew by ${shortDate(endsOn(b))} to keep ${b.seatLabel ?? p.name}.`}</b> Your {p.name.toLowerCase()} ends {endsToday ? 'today' : `on ${shortDate(endsOn(b))}`}.</Banner>
        )}
        {hourlyEnding && <Banner kind="warn"><b>This booking ends today at {b.end}.</b> Extend if you need more time.</Banner>}
        {!live && period !== 'hour' && b.status === 'Completed' && b.seatLabel && !takenLabels(db, b.productId, addDays(endsOn(b), 1), '00:00', '23:59', addDays(endsOn(b), 30)).has(b.seatLabel) && <Banner>{b.seatLabel} is now open to everyone. <button className="linkbtn" onClick={renew}>Book again</button></Banner>}
        {isRenewed && <Banner kind="ok">Renewed. Your next period is already booked.</Banner>}
        {b.status === 'Pending' && <Banner><b>Awaiting approval.</b> {db.tenant.brand.name} will send a payment link when it is approved.</Banner>}
        {b.status === 'Awaiting payment' && <Banner kind="warn"><b>Payment due.</b> <Link to={`/checkout/${b.ref}`}>Pay now</Link> to confirm this booking.</Banner>}
        {/* C39: where the refund is, so the customer doesn't have to call to ask */}
        {b.status === 'Cancelled' && cn && (() => {
          const days = Math.floor((now.getTime() - isoDate(cn.date).getTime()) / 86400000);
          const by = shortDate(addDays(cn.date, 9));
          return days >= 9
            ? <Banner kind="ok"><b>Refund of {inr(cn.amount + cn.gst)} completed.</b> It went back to the {b.payMethod ?? 'UPI'} account you paid from. Not there? Call {db.tenant.brand.name} with ref {b.ref}.</Banner>
            : <Banner kind="info"><b>Refund of {inr(cn.amount + cn.gst)} started on {shortDate(cn.date)}.</b> It reaches the {b.payMethod ?? 'UPI'} account you paid from by {by} (5–7 working days).</Banner>;
        })()}

        {live && (
          <div className="card" style={{ padding: 14, display: 'flex', gap: 14, alignItems: 'center', marginBottom: 14 }}>
            <div style={{ flex: 'none' }}><QrArt value={code + b.ref} size={96} /></div>
            <div>
              <div className="eyebrow">Show this at the front desk</div>
              <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 600, letterSpacing: '.14em' }}>{code.slice(0, 3)} {code.slice(3)}</div>
              {b.status === 'Checked in' ? <Tag kind="ok">Checked in {b.checkedInAt ?? ''}</Tag> : !v.ok && v.reason.startsWith('Too early') ? <div className="small muted">Check-in opens at {checkInOpensAt(db, b)}</div> : null}
              <div><Link to={`/pass/${b.ref}`} className="small">Open full pass</Link></div>
            </div>
          </div>
        )}

        <div className="list" style={{ marginBottom: 14 }}>
          <div className="kv"><span>Space</span><span>{p.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}</span></div>
          {b.seatLabel && <div className="kv"><span>Where</span><span>{placeText(db, b).split(' · ').slice(1).join(' · ') || '—'}</span></div>}
          <div className="kv"><span>{b.endDate ? 'Dates' : 'When'}</span><span>{b.endDate ? `${shortDate(b.date)} – ${shortDate(b.endDate)}` : `${longDay(b.date)} · ${b.start}–${b.end}`}</span></div>
          <div className="kv"><span>Status</span><span>{tag}</span></div>
          {b.packPurchaseId ? <div className="kv"><span>Paid with</span><span>1 day pass</span></div>
            : <div className="kv"><span>Paid</span><span>{inr(b.amount + b.gst)} <small className="muted" style={{ fontWeight: 400 }}>incl. GST</small></span></div>}
          <div className="kv"><span>Ref</span><span className="mono">{b.ref}</span></div>
        </div>
        {inv && <p><button className="linkbtn" onClick={() => download(`${inv.number.replace(/\//g, '-')}.html`, invoiceHtml(db, inv, me.name), 'text/html')}>Download invoice {inv.number}</button></p>}
        {cn && <p><button className="linkbtn" onClick={() => download(`${cn.number.replace(/\//g, '-')}.html`, invoiceHtml(db, cn, me.name), 'text/html')}>Download credit note {cn.number}</button></p>}

        {live && (
          <>
            <div style={{ display: 'flex', gap: 8 }}>
              {period !== 'hour' ? <button className="btn primary" style={{ flex: 1 }} onClick={renew} disabled={isRenewed}><RefreshCw size={16} /> Renew{period === 'month' ? ' 1 month' : period === 'week' ? ' 1 week' : ''}</button>
                : <button className="btn primary" style={{ flex: 1 }} onClick={() => setSheet('extend')}>Extend</button>}
              {period === 'hour' && <button className="btn" style={{ flex: 1 }} onClick={reschedule} disabled={b.status === 'Checked in'}>Reschedule</button>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', margin: '14px 0' }}>
              {period !== 'hour' && <button className="btn ghost" onClick={reschedule} disabled={b.status === 'Checked in'}>Reschedule</button>}
              <button className="btn ghost" style={{ color: 'var(--bad)' }} onClick={() => setSheet('cancel')}>Cancel</button>
            </div>
          </>
        )}
        {(b.status === 'Pending' || (b.status === 'Awaiting payment' && !!b.holdUntil === false)) && <button className="btn danger block" onClick={() => setSheet('cancel')}>Cancel request</button>}
        {/* C40: guests for a meeting room. Each gets a pass to check in with; the booker hears when they arrive. */}
        {p.type === 'Meeting room' && live && (() => {
          const gs = b.guests ?? [];
          const cap = roomCapacity(db, b);
          const full = cap != null && gs.length + 1 >= cap;
          const link = (gid: string) => new URL(`../pass/${b.ref}?guest=${gid}`, location.href).href;
          return (
            <section style={{ margin: '18px 0' }}>
              <h2 className="sec" style={{ marginTop: 0 }}>Guests</h2>
              <p className="small muted" style={{ marginTop: 0 }}>Each guest gets their own pass on WhatsApp to check in with. You get a message when they arrive.{cap ? ` ${b.seatLabel} holds ${cap}, you included.` : ''}</p>
              {gs.length > 0 && (
                <div className="list" style={{ marginBottom: 10 }}>
                  {gs.map((g) => (
                    <div key={g.id} className="lrow">
                      <span className="grow" style={{ flex: 1 }}><b>{g.name}</b><span className="small muted" style={{ display: 'block' }}>+91 ••••• {g.phone.replace(/\D/g, '').slice(-5)}</span></span>
                      {g.arrivedAt ? <Tag kind="ok">Arrived {g.arrivedAt}</Tag> : <>
                        <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(link(g.id)); toast(`${g.name.split(' ')[0]}'s pass link copied`); }}><Copy size={14} /> Pass</button>
                        <button className="iconbtn" aria-label={`Remove ${g.name}`} onClick={() => { removeGuest(b.id, g.id); toast(`${g.name.split(' ')[0]} removed. Their pass no longer works.`); }}><X size={18} /></button>
                      </>}
                    </div>
                  ))}
                </div>
              )}
              <button className="btn block" disabled={full} onClick={() => { setGf({ name: '', phone: '', err: '' }); setSheet('guest'); }}><UserPlus size={17} /> {full ? 'The room is full' : 'Add a guest'}</button>
            </section>
          );
        })()}
        {pol && live && b.status !== 'Checked in' && (() => {
          // C39: the cancel deadline as a date and time, and that a reschedule is free up to 24 hours before
          const fc = freeCancelUntil(db, b.productId, period, b.date, b.start, now);
          return <p className="small muted">{fc && !fc.passed ? <><b style={{ color: 'var(--text)' }}>Free cancellation until {fc.text}.</b> </> : fc?.passed ? 'The free cancellation time has passed. ' : ''}Free to reschedule up to 24 hours before the start.</p>;
        })()}
        <SupportLine />
      </main>

      {sheet === 'guest' && (
        <Sheet title="Add a guest" onClose={() => setSheet('')}>
          <label className="label" htmlFor="gn">Name</label>
          <input id="gn" value={gf.name} autoFocus onChange={(e) => setGf({ ...gf, name: e.target.value, err: '' })} />
          <label className="label" htmlFor="gp">Mobile number</label>
          <input id="gp" inputMode="tel" placeholder="98765 43210" value={gf.phone} onChange={(e) => setGf({ ...gf, phone: e.target.value, err: '' })} aria-invalid={!!gf.err} aria-describedby="gerr" />
          <div id="gerr" className="err" role="status">{gf.err}</div>
          <p className="small muted">We send their pass on WhatsApp. It works only for this booking, and only in its check-in window.</p>
          <button className="btn primary block" onClick={() => {
            if (gf.name.trim().length < 2) return setGf({ ...gf, err: 'Enter their name.' });
            if (!validIndianPhone(gf.phone)) return setGf({ ...gf, err: 'Enter a 10-digit Indian mobile number.' });
            const ph = '+91 ' + gf.phone.replace(/\D/g, '').slice(-10).replace(/(\d{5})(\d{5})/, '$1 $2');
            if ((b.guests ?? []).some((g) => g.phone === ph)) return setGf({ ...gf, err: 'This guest is already on the list.' });
            addGuest(b.id, gf.name.trim(), ph); setSheet(''); toast(`Pass sent to ${gf.name.trim().split(' ')[0]} on WhatsApp`);
          }}>Send their pass</button>
        </Sheet>
      )}
      {sheet === 'cancel' && b.packPurchaseId && (
        <Sheet title="Cancel this booking?" onClose={() => setSheet('')}>
          {/* C40: paid with a day pass, so the pass comes back, not money */}
          <p>{rf.pct === 100 ? 'You cancel before the free-cancellation time, so your day pass goes back to your pack.' : 'The free-cancellation time has passed, so this day pass stays used.'}</p>
          <button className="btn danger block" onClick={() => { cancelBooking(b.id); setSheet(''); flash(rf.pct === 100 ? 'Cancelled. Your day pass is back in your pack.' : 'Cancelled.'); nav('/bookings'); }}>Cancel booking</button>
          <button className="btn ghost block" style={{ marginTop: 6 }} onClick={() => setSheet('')}>Keep booking</button>
        </Sheet>
      )}
      {sheet === 'cancel' && !b.packPurchaseId && (
        <Sheet title="Cancel this booking?" onClose={() => setSheet('')}>
          <div className="list" style={{ marginBottom: 12 }}>
            <div className="kv"><span>Paid</span><span>{inr(rf.paid)}</span></div>
            <div className="kv"><span>{b.status === 'Pending' ? 'Not charged yet' : `Cancelled ${rf.hours} h before start`}<br /><small style={{ fontWeight: 400 }}>{rf.pct === 100 ? 'Full refund under the policy' : rf.pct === 0 ? 'No refund under the policy' : `${rf.pct}% refund under the policy`}</small></span><Tag kind={rf.pct === 100 ? 'ok' : rf.pct === 0 ? 'bad' : 'warn'}>{b.status === 'Pending' ? '—' : `${rf.pct}%`}</Tag></div>
            <div className="kv"><span style={{ color: 'var(--text)', fontWeight: 600 }}>You get back</span><span style={{ fontSize: '1.25rem' }}>{inr(b.status === 'Pending' ? 0 : rf.back)}</span></div>
          </div>
          {rf.back > 0 && <p className="muted small">Refund to the {b.payMethod ?? 'UPI'} account you paid from, in 5–7 working days. A credit note is issued.</p>}
          <button className="btn danger block" onClick={() => { cancelBooking(b.id); setSheet(''); flash(rf.back > 0 ? `Cancelled. ${inr(rf.back)} is on its way back.` : 'Cancelled.'); nav('/bookings'); }}>Cancel booking</button>
          <button className="btn ghost block" style={{ marginTop: 6 }} onClick={() => setSheet('')}>Keep booking</button>
        </Sheet>
      )}
      {sheet === 'late' && (
        <Sheet title="Too close to the start" onClose={() => setSheet('')}>
          <p>{db.policySettings.rescheduleRule}. This booking starts in {rf.hours} hours, so please call {db.tenant.brand.name} on {locOf(db, p.id).phone} and the team will move it for you.</p>
          <button className="btn block" onClick={() => setSheet('')}>OK</button>
        </Sheet>
      )}
      {sheet === 'extend' && (
        <Sheet title="Extend your time" onClose={() => setSheet('')}>
          <p className="muted">Add time after {b.end}. You pay the current price for the extra time.</p>
          {[1, 2].map((h) => { const free = !b.seatLabel || !takenLabels(db, b.productId, b.date, b.end, `${String(Math.min(23, Number(b.end.slice(0, 2)) + h)).padStart(2, '0')}${b.end.slice(2)}`, undefined, b.id).has(b.seatLabel); return <button key={h} className="btn block" style={{ marginBottom: 8 }} disabled={!free} onClick={() => extend(h)}>{h} more hour{h > 1 ? 's' : ''} · {inr(Math.round((p.prices.hour ?? 0) * h * 1.18))}{!free ? ' · not free' : ''}</button>; })}
        </Sheet>
      )}
      {sheet === 'renewlost' && (
        <Sheet title={`${b.seatLabel} isn't free after ${shortDate(endsOn(b))}`} onClose={() => setSheet('')}>
          <p>Someone booked it after the renewal deadline. Pick another {p.type === 'Dedicated desk' ? 'desk' : 'seat'} of the same kind.</p>
          <button className="btn primary block" onClick={() => { setDraft(newDraft(p.id, period, { date: addDays(endsOn(b), 1), renewOf: b.id })); nav(`/p/${p.id}/seat`); }}>See free {p.type === 'Dedicated desk' ? 'desks' : 'seats'}</button>
        </Sheet>
      )}
    </>
  );
}
void startTimes; void unitsOf; void seatsOf; void ChevronRight;
