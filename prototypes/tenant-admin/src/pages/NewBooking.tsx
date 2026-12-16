import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, UserPlus } from 'lucide-react';
import { addDays, audit, inr, todayIso, uid, update, useDb, type Booking, type Customer, type Product } from '@cowos/proto-shared';
import { Field, Page, Tag, useToast } from '../ui';

type Period = 'hour' | 'halfDay' | 'day' | 'week' | 'month';
const PERIOD_LABEL: Record<Period, string> = { hour: 'By the hour', halfDay: 'Half day', day: 'Day', week: 'Week', month: 'Month' };
type Pay = 'link' | 'offline' | 'complimentary';
type Role = 'Owner' | 'Manager' | 'Front desk';

const pad = (n: number) => String(n).padStart(2, '0');
const addHours = (t: string, h: number) => `${pad(Math.min(23, Number(t.slice(0, 2)) + h))}:${t.slice(3, 5)}`;

/** US-8.11 / FR-TA-092 / FR-TA-159: staff create a booking for a customer. Payment link, offline, or complimentary (Owner/Manager, with reason). */
export function NewBooking() {
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const [acting, setActing] = useState<Role>('Owner'); // prototype only: lets you see the Front desk limits
  const [q, setQ] = useState('');
  const [sp] = useSearchParams();
  const [customer, setCustomer] = useState<Customer | null>(db.customers.find((c) => c.id === sp.get('customer') && !c.erased) ?? null);
  const [quick, setQuick] = useState(false);
  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [productId, setProductId] = useState(db.products.find((p) => p.id === sp.get('product'))?.id ?? db.products.find((p) => p.type !== 'Virtual office')?.id ?? db.products[0].id);
  const p = db.products.find((x) => x.id === productId)!;
  const periods = (Object.keys(PERIOD_LABEL) as Period[]).filter((k) => p.prices[k] != null);
  const [period, setPeriod] = useState<Period>(sp.get('start') ? 'hour' : 'day');
  const per: Period = periods.includes(period) ? period : periods[0] ?? 'day';
  const [date, setDate] = useState(sp.get('date') ?? todayIso());
  const [start, setStart] = useState(sp.get('start') ?? '09:00');
  const [hours, setHours] = useState(1);
  const [seat, setSeat] = useState(sp.get('seat') ?? '');
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<string | null>(null);
  const [promoMsg, setPromoMsg] = useState('');
  const [pay, setPay] = useState<Pay>('link');
  const [method, setMethod] = useState('Cash');
  const [ref, setRef] = useState('');
  const [reason, setReason] = useState('');
  const [source, setSource] = useState<Booking['source']>('Phone');

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s.length < 2 ? [] : db.customers.filter((c) => c.name.toLowerCase().includes(s) || c.phone.replace(/\s/g, '').includes(s.replace(/\s/g, '')) || c.email.toLowerCase().includes(s)).slice(0, 5);
  }, [q, db.customers]);

  // Seats: free on that date for the chosen product (map cell -> label), priced by seat type when set.
  const cells = (db.maps.flatMap((m) => m.publishedCells ?? m.cells)).filter((c) => c.kind === 'desk' && c.productId === productId && c.label && !c.outOfService);
  const taken = new Set(db.bookings.filter((b) => b.date === date && !['Cancelled', 'No-show'].includes(b.status)).map((b) => b.seatLabel));
  const freeSeats = cells.filter((c) => !taken.has(c.label!));
  const seatCell = cells.find((c) => c.label === seat);
  const needSeat = p.seatChoice === 'Required' && cells.length > 0;

  const unit = (seatCell?.seatTypeId && (per === 'day' || per === 'month') ? p.typePrices[seatCell.seatTypeId]?.[per] : undefined) ?? p.prices[per] ?? 0;
  const gross = per === 'hour' ? unit * hours : unit;
  const base = p.gstIncluded ? Math.round(gross / (1 + p.gstRate / 100)) : gross;

  const promo = applied ? db.promos.find((x) => x.code === applied) : undefined;
  const discount = promo ? Math.min(base, promo.kind === 'percent' ? Math.round((base * promo.value) / 100) : promo.value) : 0;
  const net = base - discount;
  const gstAmt = pay === 'complimentary' ? 0 : Math.round((net * p.gstRate) / 100);
  const total = pay === 'complimentary' ? 0 : net + gstAmt;

  function applyPromo() {
    const c = db.promos.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
    if (!c || !c.active) return setPromoMsg('No active code like that.');
    if (c.validTill < todayIso()) return setPromoMsg('This code has expired.');
    if (c.maxUses != null && c.usedCount >= c.maxUses) return setPromoMsg('This code has been used up.');
    if (c.forCustomerId && c.forCustomerId !== customer?.id) return setPromoMsg(customer ? 'This code was given to another customer.' : 'Choose the customer first. This code is for one customer.');
    setApplied(c.code); setPromoMsg(`${c.code} applied.`);
  }

  const canComp = acting !== 'Front desk';
  const phoneOk = /^\+?\d[\d ]{8,}$/.test(qPhone.trim());
  const payOk = pay === 'link' || (pay === 'offline' && (method === 'Cash' || ref.trim().length >= 4)) || (pay === 'complimentary' && canComp && reason.trim().length >= 3);
  const ready = !!customer && payOk && (!needSeat || !!seat) && periods.length > 0 && date >= todayIso() && (per !== 'hour' || (hours >= 1 && hours <= 12));

  function span(): { start: string; end: string; note?: string } {
    if (per === 'hour') return { start, end: addHours(start, hours) };
    if (per === 'halfDay') return { start: '09:00', end: '13:00' };
    if (per === 'day') return { start: '09:00', end: '18:00' };
    return { start: '00:00', end: '23:59', note: `${per === 'week' ? 'Week' : 'Month'} booking until ${per === 'week' ? addDays(date, 6) : addDays(date, 29)}` };
  }

  function save() {
    if (!customer) return;
    const t = span();
    const id = uid('b');
    const status: Booking['status'] = pay === 'link' ? 'Awaiting payment' : 'Confirmed';
    const now = new Date().toISOString().slice(0, 16);
    update((d) => {
      const n = d.bookings.length + 1;
      const events: Booking['events'] = [{ at: now, text: `Created by ${acting.toLowerCase()} (${source.toLowerCase()})` }];
      if (t.note) events.push({ at: now, text: t.note });
      if (promo) events.push({ at: now, text: `Promo ${promo.code} applied, ${inr(discount)} off` });
      if (pay === 'link') events.push({ at: now, text: 'Payment link sent. Slot held for 30 minutes' });
      if (pay === 'offline') events.push({ at: now, text: `Paid offline: ${method}${ref ? ' ' + ref : ''}` });
      if (pay === 'complimentary') events.push({ at: now, text: `Marked complimentary: ${reason}` });
      d.bookings.push({ id, ref: `CW${4200 + n}`, customerId: customer.id, productId, seatLabel: seat || undefined, date, start: t.start, end: t.end, amount: net, gst: gstAmt, status, source, promo: promo?.code, events });
      if (promo) d.promos.find((x) => x.id === promo.id)!.usedCount += 1;
      if (pay === 'offline') d.invoices.push({ id: uid('i'), number: `LC/26-27/INV-${String(d.invoices.filter((i) => i.kind === 'Invoice').length + 6).padStart(4, '0')}`, bookingId: id, customerId: customer.id, date: todayIso(), amount: net, gst: gstAmt, paid: true, kind: 'Invoice' });
      if (pay === 'complimentary') audit(d, 'Pricing', `Complimentary booking CW${4200 + n} for ${customer.name}`, undefined, reason);
    });
    toast(pay === 'link' ? 'Booking held. Payment link sent.' : 'Booking confirmed. The customer has been told.');
    nav(`/bookings/${id}`);
  }

  function addQuick() {
    const exist = db.customers.find((c) => c.phone.replace(/\s/g, '') === qPhone.replace(/\s/g, ''));
    if (exist) { setCustomer(exist); setQuick(false); toast(`${exist.name} already has that number. Selected.`); return; }
    const c: Customer = { id: uid('c'), name: qName.trim(), phone: qPhone.trim(), email: '', company: undefined, joined: todayIso(), notes: '', consent: { marketing: false, whatsapp: true, at: todayIso(), via: 'Front desk' } };
    update((d) => { d.customers.push(c); });
    setCustomer(c); setQuick(false); setQName(''); setQPhone('');
  }

  const fieldRow: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 };
  return (
    <Page title="New booking" help={["Use this when someone books by phone or walks in.","Pick the workspace, the date and time, and a seat if needed. The price is worked out for you."]} sub="For someone on the phone or at the desk." feat="F07 book for a customer (US-8.11, FR-TA-092, FR-TA-159)"
      actions={<Link className="btn" to="/bookings">Cancel</Link>}>
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>1 · Customer</h3>
        {customer ? (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div><b>{customer.name}</b><div className="muted small">{customer.phone}{customer.email ? ` · ${customer.email}` : ''}</div></div>
            <button className="btn sm" onClick={() => { setCustomer(null); setApplied(null); }}>Change</button>
          </div>
        ) : (
          <>
            <div className="field" style={{ position: 'relative', maxWidth: 420 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--muted)' }} />
              <input type="search" style={{ paddingLeft: 36 }} placeholder="Search name, phone or email" aria-label="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="list" style={{ marginTop: 8 }}>
              {matches.map((c) => <button key={c.id} className="lrow" style={{ width: '100%', textAlign: 'left', font: 'inherit', color: 'var(--text)', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, marginBottom: 6, cursor: 'pointer' }} onClick={() => setCustomer(c)}><div className="grow"><div className="t">{c.name}</div><div className="s">{c.phone}</div></div></button>)}
              {q.trim().length >= 2 && matches.length === 0 && <p className="muted small">No customer found.</p>}
            </div>
            {!quick ? <button className="btn sm" onClick={() => setQuick(true)}><UserPlus size={14} /> New customer</button> : (
              <div style={{ ...fieldRow, marginTop: 8 }}>
                <Field label="Name"><input type="text" value={qName} onChange={(e) => setQName(e.target.value)} autoFocus /></Field>
                <Field label="Phone" error={qPhone && !phoneOk ? 'Enter a phone number' : undefined}><input type="tel" value={qPhone} onChange={(e) => setQPhone(e.target.value)} /></Field>
                <div className="row" style={{ alignItems: 'end' }}><button className="btn primary" disabled={qName.trim().length < 2 || !phoneOk} onClick={addQuick}>Add customer</button><button className="btn" onClick={() => setQuick(false)}>Cancel</button></div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>2 · What and when</h3>
        <div style={fieldRow}>
          <Field label="Workspace"><select value={productId} onChange={(e) => { setProductId(e.target.value); setSeat(''); }}>{db.products.map((x: Product) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
          <Field label="Length"><select value={per} onChange={(e) => setPeriod(e.target.value as Period)}>{periods.map((k) => <option key={k} value={k}>{PERIOD_LABEL[k]}</option>)}</select></Field>
          <Field label="Date" error={date < todayIso() ? 'Pick today or later' : undefined}><input type="date" min={todayIso()} value={date} onChange={(e) => { setDate(e.target.value); setSeat(''); }} /></Field>
          {per === 'hour' && <>
            <Field label="Starts"><input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
            <Field label="Hours" error={hours < 1 || hours > 12 ? '1 to 12' : undefined}><input type="number" min={1} max={12} value={hours} onChange={(e) => setHours(Number(e.target.value) || 1)} /></Field>
          </>}
        </div>
        {periods.length === 0 && <p className="small" style={{ color: 'var(--warning)' }}>This workspace has no prices yet. Set them under Workspaces and prices, or choose another workspace.</p>}
        {p.type === 'Virtual office' && <p className="small muted">Virtual offices usually go through an enquiry first. Booking here skips that.</p>}
        {cells.length > 0 && (
          <Field label={`Seat${needSeat ? '' : ' (optional)'}`} hint={`${freeSeats.length} free on ${date}.${p.seatChoice === 'Off' ? ' This workspace does not use seat choice, so any seat is assigned on the day.' : ''}`}>
            <select value={seat} onChange={(e) => setSeat(e.target.value)}><option value="">{needSeat ? 'Choose a seat' : 'Any free seat'}</option>{freeSeats.map((c) => <option key={c.label}>{c.label}</option>)}</select>
          </Field>
        )}
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>3 · Price</h3>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <input type="text" style={{ width: 180 }} placeholder="Discount code" aria-label="Discount code" value={code} onChange={(e) => { setCode(e.target.value); setPromoMsg(''); }} />
          <button className="btn" disabled={!code.trim()} onClick={applyPromo}>Apply</button>
          {applied && <button className="btn sm" onClick={() => { setApplied(null); setCode(''); setPromoMsg(''); }}>Remove</button>}
          {promoMsg && <span className="small" style={{ color: applied ? 'var(--success)' : 'var(--error)' }}>{promoMsg}</span>}
        </div>
        <table style={{ marginTop: 12, maxWidth: 420 }}><tbody>
          <tr><td className="muted">{PERIOD_LABEL[per]}{per === 'hour' ? ` × ${hours}` : ''}</td><td className="money" style={{ textAlign: 'right' }}>{inr(base)}</td></tr>
          {discount > 0 && <tr><td className="muted">Promo {applied}</td><td className="money" style={{ textAlign: 'right' }}>− {inr(discount)}</td></tr>}
          <tr><td className="muted">GST {p.gstRate}%{p.gstIncluded ? ' (was included in the price)' : ''}</td><td className="money" style={{ textAlign: 'right' }}>{inr(gstAmt)}</td></tr>
          <tr><td><b>Total</b></td><td className="money" style={{ textAlign: 'right' }}><b>{inr(total)}</b></td></tr>
        </tbody></table>
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>4 · Payment</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label className="row" style={{ gap: 8 }}><input type="radio" name="pay" checked={pay === 'link'} onChange={() => setPay('link')} /> Send a payment link <span className="muted small">· the slot is held for 30 minutes</span></label>
          <label className="row" style={{ gap: 8 }}><input type="radio" name="pay" checked={pay === 'offline'} onChange={() => setPay('offline')} /> Record an offline payment</label>
          <label className="row" style={{ gap: 8, opacity: canComp ? 1 : 0.55 }}><input type="radio" name="pay" disabled={!canComp} checked={pay === 'complimentary'} onChange={() => setPay('complimentary')} /> Complimentary {!canComp && <Tag kind="warn">Owner or Manager only</Tag>}</label>
        </div>
        {pay === 'offline' && (
          <div style={{ ...fieldRow, marginTop: 12 }}>
            <Field label="Method"><select value={method} onChange={(e) => setMethod(e.target.value)}><option>Cash</option><option>UPI</option><option>Card</option><option>Bank transfer</option></select></Field>
            {method !== 'Cash' && <Field label="Reference" hint="UPI or bank reference" error={ref && ref.trim().length < 4 ? 'Too short' : undefined}><input type="text" value={ref} onChange={(e) => setRef(e.target.value)} /></Field>}
          </div>
        )}
        {pay === 'complimentary' && <Field label="Reason" hint="Audited."><input type="text" value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}
        <div style={{ ...fieldRow, marginTop: 12 }}>
          <Field label="Booked via"><select value={source} onChange={(e) => setSource(e.target.value as Booking['source'])}><option value="Phone">Phone</option><option value="Walk-in">At the desk</option></select></Field>
          <Field label="Acting as (prototype only)" hint="Switch to Front desk to see the complimentary limit."><select value={acting} onChange={(e) => { setActing(e.target.value as Role); if (e.target.value === 'Front desk' && pay === 'complimentary') setPay('link'); }}><option>Owner</option><option>Manager</option><option>Front desk</option></select></Field>
        </div>
      </div>

      <div className="row">
        <button className="btn primary" disabled={!ready} onClick={save}>{pay === 'link' ? `Hold and send link · ${inr(total)}` : pay === 'offline' ? `Confirm · ${inr(total)} received` : 'Confirm complimentary booking'}</button>
        {!ready && <span className="muted small">{!customer ? 'Choose a customer.' : needSeat && !seat ? 'Choose a seat.' : !payOk ? 'Complete the payment details.' : 'Check the date and length.'}</span>}
      </div>
      <p className="hint">The customer gets the confirmation with a calendar file and a Google Calendar link. Prototype: messages and payment links are simulated.</p>
    </Page>
  );
}
