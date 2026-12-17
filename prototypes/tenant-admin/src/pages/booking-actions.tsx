// Front-desk actions on one booking (F07, F09): cancel with the right refund, record a payment taken at the desk,
// mark a no-show, and move a booking to another date or seat. Every action writes the booking history; refunds make
// a credit note and payments make an invoice, so Payments and the customer's invoices stay in step.
import { useMemo, useState } from 'react';
import {
  audit, hoursBefore, inr, nextInvoiceNumber, niceDate, periodOfBooking, refundPct, startTimes, takenLabels, todayIso, uid, unitPrice, unitsOf, update, useDb,
  type Booking, type Db, type Product,
} from '@cowos/proto-shared';
import { Dialog, Field } from '../ui';
import { useAuth } from '../auth';

const now16 = () => new Date().toISOString().slice(0, 16);
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fromMin = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** The signed-in staff member, and whether they may override a rule (Owner or Manager). */
export function useStaffMe(db: Db) {
  const auth = useAuth();
  const me = db.staff.find((s) => s.id === auth.staffId);
  return { me, canOverride: me?.role === 'Owner' || me?.role === 'Manager' };
}

/** What the customer actually paid for this booking, less anything already refunded. */
export function paidFor(db: Db, b: Booking): { paid: number; refunded: number; left: number } {
  // a price difference sent by payment link is part of the price but not money received
  const paid = ['Confirmed', 'Checked in', 'Completed', 'No-show'].includes(b.status) ? b.amount + b.gst - owedOf(b) : 0;
  const refunded = db.invoices.filter((i) => i.kind === 'Credit note' && i.bookingId === b.id).reduce((s, i) => s + i.amount + i.gst, 0);
  return { paid, refunded, left: Math.max(0, paid - refunded) };
}

/** The price difference still to be paid by link, incl. GST. */
export const owedOf = (b: Booking) => (b.owed ? b.owed.amount + b.owed.gst : 0);

/** Credit note for part or all of a booking, split back into amount and GST in the booking's own ratio. */
function creditNote(d: Db, b: Booking, total: number) {
  const share = total / (b.amount + b.gst || 1);
  const amount = Math.round(b.amount * share);
  d.invoices.push({ id: uid('i'), number: nextInvoiceNumber(d, true), bookingId: b.id, customerId: b.customerId, date: todayIso(), amount, gst: total - amount, paid: true, kind: 'Credit note' });
}

export const NO_SHOW_GRACE_MINS = 30;
/** A day or hourly booking nobody checked in to, 30 minutes or more after its start (or any day after). */
export function noShowDue(b: Booking, at = new Date()): boolean {
  if (b.status !== 'Confirmed' || b.endDate) return false;
  const today = todayIso();
  if (b.date < today) return true;
  if (b.date > today) return false;
  return at.getHours() * 60 + at.getMinutes() >= toMin(b.start === '00:00' ? '09:00' : b.start) + NO_SHOW_GRACE_MINS;
}

/* ---------------- Cancel with refund (FR-TA-094, FR-TA-137) ---------------- */

type Choice = 'rule' | 'full' | 'none' | 'other';

export function CancelDialog({ b, onClose, onDone }: { b: Booking; onClose: () => void; onDone: (msg: string) => void }) {
  const db = useDb();
  const { me, canOverride } = useStaffMe(db);
  const p = db.products.find((x) => x.id === b.productId)!;
  const c = db.customers.find((x) => x.id === b.customerId);
  const { paid, refunded, left } = paidFor(db, b);
  const pct = refundPct(db, b);
  const ruleAmt = Math.min(left, Math.round((paid * pct) / 100));
  const pol = db.policies.find((x) => x.id === (p.policyByPeriod?.[periodOfBooking(b, p)] ?? p.policyId));
  const h = Math.max(0, Math.floor(hoursBefore(b)));
  const [who, setWho] = useState<'customer' | 'us'>('customer');
  const [choice, setChoice] = useState<Choice>('rule');
  const [other, setOther] = useState('');
  const [why, setWhy] = useState('');
  const [to, setTo] = useState<'original' | 'cash'>('original');
  const amt = choice === 'rule' ? ruleAmt : choice === 'full' ? left : choice === 'none' ? 0 : Math.min(left, Math.max(0, Math.round(Number(other) || 0)));
  // the space cancelling is not the customer's fault: a full refund needs no override
  const isOverride = amt !== ruleAmt && !(who === 'us' && choice === 'full');
  const blocked = isOverride && (!canOverride || why.trim().length < 3);
  const method = b.payMethod ?? (b.source === 'Booking app' ? 'online payment' : 'payment');

  function confirm() {
    update((d) => {
      const x = d.bookings.find((y) => y.id === b.id)!;
      x.status = 'Cancelled';
      x.owed = undefined;
      const refundText = amt > 0 ? `Refund ${inr(amt)} ${to === 'cash' ? 'in cash at the desk' : `to the original ${method}`}` : paid ? 'No refund' : 'Nothing was paid';
      x.events.push({ at: now16(), text: `Cancelled by ${me?.name ?? 'staff'} (${who === 'us' ? 'the space cancelled' : 'customer asked'}). ${refundText}${isOverride ? `. Override: ${why.trim()}` : ''}` });
      if (amt > 0) creditNote(d, x, amt);
      if (isOverride) audit(d, 'Refund', `Refund on ${x.ref} set to ${inr(amt)} instead of ${inr(ruleAmt)}: ${why.trim()}`, inr(ruleAmt), inr(amt));
    });
    onDone(amt > 0 ? `Cancelled. ${inr(amt)} refund recorded and a credit note sent to ${c?.name ?? 'the customer'}.` : 'Booking cancelled. No refund.');
  }

  return (
    <Dialog title={`Cancel ${b.ref}?`} onClose={onClose}>
      <p className="muted" style={{ marginTop: -6 }}>{c?.name} · {p.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''} · {niceDate(b.date)}</p>
      <span className="label">Who is cancelling?</span>
      <div className="seg" role="group" aria-label="Who is cancelling" style={{ marginBottom: 12 }}>
        <button className={who === 'customer' ? 'on' : ''} aria-pressed={who === 'customer'} onClick={() => { setWho('customer'); setChoice('rule'); }}>The customer asked</button>
        <button className={who === 'us' ? 'on' : ''} aria-pressed={who === 'us'} onClick={() => { setWho('us'); setChoice('full'); }}>We have to cancel</button>
      </div>
      {paid === 0 ? <div className="alert">Nothing was paid for this booking, so there is nothing to refund.</div> : (
        <>
          <div className="panel" style={{ padding: 12, marginBottom: 12 }}>
            <div className="row between"><span>Paid</span><b>{inr(paid)}</b></div>
            {refunded > 0 && <div className="row between"><span>Already refunded</span><span>−{inr(refunded)}</span></div>}
            <div className="row between"><span>Rule "{pol?.name ?? 'Default'}" · {h} hours before the start</span><b>{pct}% back = {inr(ruleAmt)}</b></div>
          </div>
          <span className="label">Refund</span>
          <div className="list" role="radiogroup" aria-label="Refund">
            {([['rule', `As the rule says · ${inr(ruleAmt)}`], ['full', `Full refund · ${inr(left)}`], ['none', 'No refund'], ['other', 'Another amount']] as [Choice, string][]).map(([k, l]) => (
              <label key={k} className="lrow click" style={{ gap: 10 }}><input type="radio" name="refund" checked={choice === k} onChange={() => setChoice(k)} /> {l}</label>
            ))}
          </div>
          {choice === 'other' && <Field label="Amount to refund (₹)" hint={`Up to ${inr(left)}`}><input type="number" min={0} max={left} value={other} onChange={(e) => setOther(e.target.value)} autoFocus /></Field>}
          {amt > 0 && (
            <>
              <span className="label">Refund to</span>
              <div className="seg" role="group" aria-label="Refund to">
                <button className={to === 'original' ? 'on' : ''} aria-pressed={to === 'original'} onClick={() => setTo('original')}>How they paid ({method})</button>
                <button className={to === 'cash' ? 'on' : ''} aria-pressed={to === 'cash'} onClick={() => setTo('cash')}>Cash at the desk</button>
              </div>
              <p className="small muted">{to === 'cash' ? 'Hand over the cash now.' : 'Razorpay returns it to their account in 5 to 7 working days.'} A credit note is made and sent to the customer.</p>
            </>
          )}
          {isOverride && (canOverride
            ? <Field label="Why is this different from the rule?" hint="Saved in the booking history and the activity log with your name."><input type="text" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. Regular customer, AC broke in the room" /></Field>
            : <div className="alert warn">Only a manager or the owner can refund a different amount from the rule. Choose "As the rule says", or ask them.</div>)}
        </>
      )}
      <p className="small muted">The customer is told by WhatsApp and email.</p>
      <div className="row" style={{ marginTop: 12, gap: 8 }}>
        <button className="btn danger" disabled={blocked} onClick={confirm}>{amt > 0 ? `Cancel and refund ${inr(amt)}` : 'Cancel booking'}</button>
        <button className="btn" onClick={onClose}>Keep it</button>
      </div>
    </Dialog>
  );
}

/* ---------------- Record a payment taken at the desk (FR-TA-134, FR-TA-136) ---------------- */

const METHODS = ['Cash', 'UPI to your QR', 'Card at the desk', 'Bank transfer'];

/** Everything booked together (desks and a cabin) is paid at once. */
export const groupOf = (db: Db, b: Booking) => (b.owed ? [b] : b.group ? db.bookings.filter((x) => x.group === b.group && x.status === b.status) : [b]);

export function RecordPaymentDialog({ b, onClose, onDone }: { b: Booking; onClose: () => void; onDone: (msg: string) => void }) {
  const db = useDb();
  const { me } = useStaffMe(db);
  const bs = groupOf(db, b);
  // a confirmed booking moved to a dearer seat owes only the difference; otherwise the whole price is due
  const topUp = !!b.owed;
  const lineOf = (x: Booking) => (x.owed ? { amount: x.owed.amount, gst: x.owed.gst } : { amount: x.amount, gst: x.gst });
  const due = bs.reduce((s, x) => s + lineOf(x).amount + lineOf(x).gst, 0);
  const [method, setMethod] = useState(METHODS[0]);
  const [ref, setRef] = useState('');
  const [got, setGot] = useState(String(due));
  const needsRef = method !== 'Cash';
  const short = Number(got) < due;
  const ok = !short && (!needsRef || ref.trim().length >= 4);

  function confirm() {
    let number = '';
    update((d) => {
      const xs = d.bookings.filter((x) => bs.some((y) => y.id === x.id));
      for (const x of xs) {
        x.status = 'Confirmed'; x.holdUntil = undefined; x.payState = undefined; x.owed = undefined; if (!topUp) x.payMethod = method;
        x.events.push({ at: now16(), text: `${topUp ? 'Price difference' : 'Payment'} of ${inr(due)} recorded by ${me?.name ?? 'staff'} · ${method}${ref.trim() ? ` · ref ${ref.trim()}` : ''}` });
      }
      number = nextInvoiceNumber(d);
      d.invoices.push({ id: uid('i'), number, bookingId: xs[0].id, customerId: xs[0].customerId, date: todayIso(), amount: bs.reduce((s, x) => s + lineOf(x).amount, 0), gst: bs.reduce((s, x) => s + lineOf(x).gst, 0), paid: true, kind: 'Invoice' });
    });
    onDone(topUp ? `${inr(due)} price difference recorded. Invoice ${number} sent.` : `${inr(due)} recorded. Booking confirmed and invoice ${number} sent.`);
  }

  return (
    <Dialog title={topUp ? 'Record the price difference' : 'Record a payment'} onClose={onClose}>
      <p className="muted" style={{ marginTop: -6 }}>{topUp ? 'This booking was moved to a dearer seat and the difference was sent by payment link. Record it here if they paid at the desk instead.' : 'For money taken at the desk. Online payments through the link are recorded by themselves.'}</p>
      <div className="panel" style={{ padding: 12, marginBottom: 12 }}>
        {bs.map((x) => <div key={x.id} className="row between"><span>{db.products.find((p) => p.id === x.productId)?.name}{x.seatLabel ? ` · ${x.seatLabel}` : ''}</span><span>{inr(lineOf(x).amount + lineOf(x).gst)}</span></div>)}
        <div className="row between" style={{ marginTop: 6 }}><b>Due, incl. GST</b><b>{inr(due)}</b></div>
      </div>
      <span className="label">How did they pay?</span>
      <div className="seg" role="group" aria-label="Payment method" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        {METHODS.map((m) => <button key={m} className={method === m ? 'on' : ''} aria-pressed={method === m} onClick={() => setMethod(m)}>{m}</button>)}
      </div>
      <div className="grid2">
        <Field label="Amount received (₹)" error={short ? `That is less than ${inr(due)}. Take the full amount to confirm.` : undefined}><input type="number" value={got} onChange={(e) => setGot(e.target.value)} /></Field>
        {needsRef && <Field label={method === 'Card at the desk' ? 'Last 4 digits or slip number' : 'UPI or bank reference'} hint="So the accountant can match it."><input type="text" value={ref} onChange={(e) => setRef(e.target.value)} /></Field>}
      </div>
      <div className="row" style={{ marginTop: 12, gap: 8 }}>
        <button className="btn primary" disabled={!ok} onClick={confirm}>Record {inr(due)}{topUp ? '' : ' and confirm'}</button>
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}

/* ---------------- No-show (FR-TA-096) ---------------- */

export function NoShowDialog({ b, onClose, onDone }: { b: Booking; onClose: () => void; onDone: (msg: string) => void }) {
  const db = useDb();
  const { me } = useStaffMe(db);
  const c = db.customers.find((x) => x.id === b.customerId);
  const [tell, setTell] = useState(true);
  function confirm() {
    update((d) => {
      const x = d.bookings.find((y) => y.id === b.id)!;
      x.status = 'No-show';
      x.events.push({ at: now16(), text: `Marked as no-show by ${me?.name ?? 'staff'}${x.seatLabel ? `. ${x.seatLabel} is free again` : ''}${tell ? '. Customer told on WhatsApp' : ''}` });
    });
    onDone(`${c?.name ?? 'Booking'} marked as no-show${b.seatLabel ? `. ${b.seatLabel} is free to book again` : ''}.`);
  }
  return (
    <Dialog title={`${c?.name ?? 'Customer'} didn't come?`} onClose={onClose}>
      <p>Mark this booking as a no-show. {b.seatLabel ? <><b>{b.seatLabel}</b> becomes free for the rest of {b.date === todayIso() ? 'today' : 'that day'}, so someone else can book it.</> : 'The space becomes free to book again.'}</p>
      <p className="small muted">No refund: the money stays paid. If they turn up later, cancel this and make a new booking. No-shows count in Reports.</p>
      <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} /> Tell the customer on WhatsApp</label>
      <div className="row" style={{ marginTop: 14, gap: 8 }}>
        <button className="btn danger" onClick={confirm}>Mark as no-show</button>
        <button className="btn" onClick={onClose}>Not yet</button>
      </div>
    </Dialog>
  );
}

/* ---------------- Reschedule (FR-TA-095) ---------------- */

const addDaysIso = (iso: string, n: number) => { const t = new Date(iso + 'T00:00:00'); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const daysBetween = (a: string, b2: string) => Math.round((new Date(b2 + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);

/** Free places of the same workspace for the new date and time: desks for desk products, rooms or cabins otherwise. */
function freePlaces(db: Db, p: Product, b: Booking, date: string, start: string, end: string, endDate?: string): string[] {
  const taken = takenLabels(db, p.id, date, start, end, endDate, b.id);
  const units = unitsOf(db, p.id).map((u) => u.label);
  const desks = db.maps.flatMap((m) => m.publishedCells ?? []).filter((c) => c.kind === 'desk' && c.productId === p.id && !c.outOfService && c.label).map((c) => c.label!);
  return [...new Set([...units, ...desks])].filter((l) => !taken.has(l));
}

export function RescheduleDialog({ b, onClose, onDone }: { b: Booking; onClose: () => void; onDone: (msg: string) => void }) {
  const db = useDb();
  const { me } = useStaffMe(db);
  const p = db.products.find((x) => x.id === b.productId)!;
  const c = db.customers.find((x) => x.id === b.customerId);
  const period = periodOfBooking(b, p);
  const hourly = period === 'hour' || period === 'halfDay';
  const span = b.endDate ? daysBetween(b.date, b.endDate) : 0;
  const dur = toMin(b.end) - toMin(b.start);
  const [date, setDate] = useState(b.date < todayIso() ? todayIso() : b.date);
  const times = useMemo(() => (hourly ? startTimes(db, p, date, dur / 60, undefined, new Date()) : []), [db, p, date, hourly, dur]);
  const [start, setStart] = useState(hourly ? b.start : b.start);
  const end = hourly ? fromMin(toMin(start) + dur) : b.end;
  const endDate = span ? addDaysIso(date, span) : undefined;
  const free = freePlaces(db, p, b, date, start, end, endDate);
  const keep = !!b.seatLabel && free.includes(b.seatLabel);
  const [place, setPlace] = useState<string>('');
  const seat = place || (keep ? b.seatLabel! : free[0] ?? '');
  const [tell, setTell] = useState(true);
  const [settle, setSettle] = useState<'desk' | 'link'>('desk');
  // price follows the desk type of the new seat (day and month); same length, so dates alone don't change it
  const typeOf = (l?: string) => db.maps.flatMap((m) => m.publishedCells ?? []).find((x) => x.label === l && x.productId === p.id)?.seatTypeId;
  const oldUnit = unitPrice(p, period, typeOf(b.seatLabel)), newUnit = unitPrice(p, period, typeOf(seat));
  const diffEx = hourly ? 0 : newUnit - oldUnit;
  const diff = diffEx + Math.round((diffEx * p.gstRate) / 100);
  const paid = paidFor(db, b).paid > 0;
  const same = date === b.date && start === b.start && seat === (b.seatLabel ?? '');
  const okTime = !hourly || times.some((t) => t.start === start) || (date === b.date && start === b.start);
  const ok = !same && okTime && (!b.seatLabel || !!seat);

  function confirm() {
    update((d) => {
      const x = d.bookings.find((y) => y.id === b.id)!;
      const was = `${niceDate(x.date)}${hourly ? ` ${x.start}` : ''}${x.seatLabel ? `, ${x.seatLabel}` : ''}`;
      x.date = date; x.start = hourly ? start : x.start; x.end = end; x.endDate = endDate;
      if (b.seatLabel) x.seatLabel = seat;
      let money = '';
      if (diff !== 0 && !paid) { x.amount += diffEx; x.gst += diff - diffEx; money = `. New price ${inr(x.amount + x.gst)}`; }
      else if (diff !== 0) {
        const before = { ...x };
        x.amount += diffEx; x.gst += diff - diffEx;
        if (diff < 0) {
          // anything still owed by link is cancelled first; only money actually received is refunded
          const owed = owedOf(x), back = -diff - Math.min(owed, -diff);
          if (owed) { const left = Math.max(0, owed + diff); x.owed = left ? { amount: Math.round(left * (x.owed!.amount / owed)), gst: 0 } : undefined; if (x.owed) x.owed.gst = left - x.owed.amount; }
          if (back > 0) { creditNote(d, before, back); money = `. ${inr(back)} refunded, credit note sent`; } else money = `. Payment link reduced to ${inr(owedOf(x))}`;
        }
        else if (settle === 'desk') { d.invoices.push({ id: uid('i'), number: nextInvoiceNumber(d), bookingId: x.id, customerId: x.customerId, date: todayIso(), amount: diffEx, gst: diff - diffEx, paid: true, kind: 'Invoice' }); money = `. ${inr(diff)} more collected at the desk, invoice sent`; }
        else { x.owed = { amount: (x.owed?.amount ?? 0) + diffEx, gst: (x.owed?.gst ?? 0) + diff - diffEx }; money = `. Payment link for ${inr(diff)} sent`; }
      }
      x.events.push({ at: now16(), text: `Moved by ${me?.name ?? 'staff'} from ${was} to ${niceDate(date)}${hourly ? ` ${start}` : ''}${b.seatLabel ? `, ${seat}` : ''}${money}${tell ? '. Customer told on WhatsApp' : ''}` });
    });
    onDone(`Moved to ${niceDate(date)}${hourly ? ` at ${start}` : ''}${b.seatLabel ? `, ${seat}` : ''}.`);
  }

  return (
    <Dialog title={`Move ${b.ref}`} onClose={onClose}>
      <p className="muted" style={{ marginTop: -6 }}>{c?.name} · {p.name} · now {niceDate(b.date)}{hourly ? ` ${b.start}–${b.end}` : b.endDate ? ` to ${niceDate(b.endDate)}` : ''}{b.seatLabel ? ` · ${b.seatLabel}` : ''}</p>
      <div className="grid2">
        <Field label={span ? 'New start date' : 'New date'} hint={span ? `Same length: ends ${niceDate(endDate!)}` : undefined}><input type="date" min={todayIso()} value={date} onChange={(e) => { setDate(e.target.value); setPlace(''); }} /></Field>
        {hourly && (
          <Field label={`Start time (${dur / 60} h)`} error={!okTime ? 'Not free at that time. Pick another.' : undefined}>
            <select value={start} onChange={(e) => { setStart(e.target.value); setPlace(''); }}>
              {date === b.date && !times.some((t) => t.start === b.start) && <option value={b.start}>{b.start} (current)</option>}
              {times.map((t) => <option key={t.start} value={t.start}>{t.start} – {t.end}</option>)}
            </select>
          </Field>
        )}
      </div>
      {b.seatLabel && (
        <>
          <span className="label">{keep ? `${b.seatLabel} is free then. Keep it, or pick another:` : free.length ? `${b.seatLabel} is taken then. Pick another:` : 'Nothing of this kind is free then. Try another date.'}</span>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6, maxHeight: 150, overflow: 'auto' }}>
            {free.map((l) => <button key={l} className={`btn sm ${seat === l ? 'primary' : ''}`} aria-pressed={seat === l} onClick={() => setPlace(l)}><span className="mono">{l}</span></button>)}
          </div>
        </>
      )}
      {diff !== 0 && !paid && <p className="small muted" style={{ marginTop: 12 }}>Not paid yet: the price becomes {inr(b.amount + b.gst + diff)} and the payment link updates.</p>}
      {diff !== 0 && paid && (
        <div className={`alert ${diff > 0 ? 'warn' : ''}`} style={{ marginTop: 12, display: 'block' }}>
          <b>{seat} costs {diff > 0 ? 'more' : 'less'}: {diff > 0 ? '+' : '−'}{inr(Math.abs(diff))} incl. GST.</b>{' '}
          {diff < 0 ? (b.owed ? 'What they still owe by link is cancelled first; anything left is refunded with a credit note.' : 'The difference is refunded and a credit note is sent.') : (
            <span className="row" style={{ gap: 6, marginTop: 6 }}>
              <button className={`btn sm ${settle === 'desk' ? 'primary' : ''}`} onClick={() => setSettle('desk')}>Collected at the desk</button>
              <button className={`btn sm ${settle === 'link' ? 'primary' : ''}`} onClick={() => setSettle('link')}>Send a payment link</button>
            </span>
          )}
        </div>
      )}
      <label className="row" style={{ gap: 8, marginTop: 12 }}><input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} /> Tell the customer on WhatsApp (their pass updates by itself)</label>
      <div className="row" style={{ marginTop: 14, gap: 8 }}>
        <button className="btn primary" disabled={!ok} onClick={confirm}>Move booking</button>
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
