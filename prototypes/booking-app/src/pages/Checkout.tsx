import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Building2, CalendarDays, ChevronDown, ChevronUp, CreditCard, Landmark, Lock, Smartphone, Timer, Wallet, X, Check, ShieldCheck } from 'lucide-react';
import { inr, longDay, phoneKey, startTimes, uid, update, useDb, validIndianPhone, spanFor, seatsOf, takenLabels, getDb, type Customer } from '@cowos/proto-shared';
import { Bar, Banner, Header, Sheet, SupportLine, flash, getDraft, patchDraft, signInAs, takeFlash, useCustomer, useBrand, useDraft, useTick, useToast } from '../lib';
import { billCompany, confirmPayment, createHold, draftQuote, groupOf, groupTotal, holdLeftMs, reHold, releaseHold, setPayState } from '../flow';
import { policyLine } from './Product';

const DEMO_CODE = '123456';

function Steps({ at }: { at: 1 | 2 | 3 }) {
  const s = ['Summary', 'Verify', 'Pay'];
  return (
    <div className="steps" aria-label={`Step ${at} of 3`}>
      {s.map((l, i) => (
        <span key={l} style={{ display: 'contents' }}>
          <span className={at === i + 1 ? 'on' : ''} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span className="dot">{i + 1}</span>{l}</span>
          {i < 2 && <span className="line" />}
        </span>
      ))}
    </div>
  );
}

export function GstLine({ q, rate, open, setOpen }: { q: ReturnType<typeof draftQuote>['q']; rate: number; open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <>
      {open && (
        <>
          {q.cgst > 0 && <div className="kv" style={{ border: 0, padding: '4px 14px' }}><span>CGST {rate / 2}%</span><span style={{ fontWeight: 400 }}>{inr(q.cgst)}</span></div>}
          {q.sgst > 0 && <div className="kv" style={{ border: 0, padding: '4px 14px' }}><span>SGST {rate / 2}%</span><span style={{ fontWeight: 400 }}>{inr(q.sgst)}</span></div>}
          {q.igst > 0 && <div className="kv" style={{ border: 0, padding: '4px 14px' }}><span>IGST {rate}%</span><span style={{ fontWeight: 400 }}>{inr(q.igst)}</span></div>}
        </>
      )}
      <button className="linkbtn" style={{ margin: '4px 14px 12px', color: 'var(--muted)', textDecoration: 'none' }} aria-expanded={open} onClick={() => setOpen(!open)}>
        incl. GST {inr(q.gst)} {open ? <ChevronUp size={14} style={{ verticalAlign: 'middle' }} /> : <ChevronDown size={14} style={{ verticalAlign: 'middle' }} />}
      </button>
    </>
  );
}

/** FR-BA-015 step 1: summary, promo code, bill-to, one-line policy, sticky "Pay" bar. Nothing is held yet. */
export function CheckoutSummary() {
  const db = useDb();
  const nav = useNavigate();
  const brand = useBrand();
  const customer = useCustomer();
  const draft = useDraft();
  const [code, setCode] = useState(draft?.promo ?? '');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const f = takeFlash();
  const [note] = useState(f);
  if (!draft) return <Navigate to="/" replace />;
  const { q, product, promoMsg, seatTypeIds } = draftQuote(db, draft, customer);
  const pol = db.policies.find((x) => x.id === product.policyId);
  const company = customer?.companyId ? db.companies.find((c) => c.id === customer.companyId) : undefined;
  const span = spanFor(draft.period, draft.date, draft.start, draft.hours);
  const seatText = draft.seats.length ? draft.seats.join(', ') : draft.anySeat ? `Any available ${draft.seatTypeId ? db.seatTypes.find((t) => t.id === draft.seatTypeId)?.name.toLowerCase() : 'seat'}` : draft.unit ? draft.unit : product.type === 'Meeting room' ? 'Any free room' : '';
  const floorName = (() => { const s = seatsOf(db, product.id).find((x) => x.cell.label === draft.seats[0]); return s?.floorName; })();
  const typeName = draft.seats.length === 1 ? db.seatTypes.find((t) => t.id === seatTypeIds[0])?.name : undefined;
  const bad = !!promoMsg;
  const co = billCompany(db, customer, draft.billTo);

  function apply() { patchDraft({ promo: code.trim() || undefined }); }
  function pay() {
    if (bad) return;
    if (!customer) return nav('/checkout/verify');
    setBusy(true);
    const r = createHold(draft!, customer);
    if (r.ok) return nav(`/checkout/${r.ref}`);
    setBusy(false);
    if (r.lost) { patchDraft({ lost: r.lost, seats: [] }); return nav(`/p/${product.id}/seat`); }
    flash(`${r.reason} Pick another time.`, 'error');
    nav(`/p/${product.id}/times`);
  }

  return (
    <>
      <Header title="Checkout" />
      <main className="page wide">
        <Steps at={1} />
        {note && <Banner kind={note.kind === 'error' ? 'bad' : 'info'}>{note.msg}</Banner>}
        <div className="cgrid"><div>
        <div className="list" style={{ marginBottom: 14 }}>
          <div className="lrow"><span className="thumb" style={{ width: 40, height: 40 }}><CalendarDays size={20} /></span>
            <div className="grow"><div className="t">{product.name}{seatText ? ` · ${seatText}` : ''}</div><div className="s">{[typeName, floorName].filter(Boolean).join(' · ') || (draft.qty > 1 ? `${draft.qty} seats` : product.type)}{draft.renewOf ? ' · renewal' : ''}</div></div></div>
          <div className="lrow"><span className="thumb" style={{ width: 40, height: 40 }}><CalendarDays size={20} /></span>
            <div className="grow"><div className="t">{longDay(draft.date)}{span.endDate ? ` to ${longDay(span.endDate)}` : ''}, {new Date((span.endDate ?? draft.date) + 'T00:00:00').getFullYear()}</div><div className="s">{span.endDate ? 'Full access' : `${span.start} – ${span.end}`}</div></div></div>
          <div className="lrow"><span className="thumb" style={{ width: 40, height: 40 }}><Building2 size={20} /></span>
            <div className="grow"><div className="t">Pay to {db.tenant.profile.legalName}</div><div className="s">GSTIN {db.tenant.gstin.value}</div></div></div>
        </div>

        </div><div>
        <div className="card" style={{ paddingTop: 4 }}>
          <div className="kv"><span>{product.name}{q.count > 1 ? ` × ${q.count}${draft.period === 'hour' ? ' h' : ''}` : ''}</span><span>{inr(q.base)}</span></div>
          {(product.addOns ?? []).filter((a) => draft.addOns.includes(a.id)).map((a) => <div className="kv" key={a.id}><span>{a.name}</span><span>{inr(a.price * (a.per === 'per person' ? 2 : 1))}</span></div>)}
          {q.discount > 0 && <div className="kv"><span>Promo {draft.promo?.toUpperCase()}</span><span style={{ color: 'var(--ok)' }}>−{inr(q.discount)}</span></div>}
          <div className="kv" style={{ alignItems: 'baseline' }}><span style={{ color: 'var(--text)', fontWeight: 600 }}>Total</span><span style={{ fontSize: '1.5rem' }}>{inr(q.total)}</span></div>
          <GstLine q={q} rate={q.rate} open={open} setOpen={setOpen} />
        </div>

        <label className="label" htmlFor="promo">Promo code</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input id="promo" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} onBlur={apply} onKeyDown={(e) => e.key === 'Enter' && apply()} aria-invalid={bad} aria-describedby="promo-msg" placeholder="Have a code?" style={bad ? { borderColor: 'var(--bad)' } : undefined} />
          <button className="btn" onClick={apply}>Apply</button>
        </div>
        <div id="promo-msg" role="status" className={bad ? 'err' : 'small'} style={!bad && q.discount ? { color: 'var(--ok)', marginTop: 4 } : undefined}>
          {bad ? promoMsg : q.discount ? `${draft.promo?.toUpperCase()} applied. You save ${inr(q.discount)}.` : ''}
        </div>

        {customer && company && (
          <>
            <span className="label">Bill to</span>
            <div className="list" role="radiogroup" aria-label="Bill to">
              <button className="optrow" role="radio" aria-checked={draft.billTo === 'me'} onClick={() => patchDraft({ billTo: 'me' })}><span className="radio" data-on={draft.billTo === 'me'} /><span><b>Me · {customer.name}</b></span></button>
              <button className="optrow" role="radio" aria-checked={draft.billTo === company.id} onClick={() => patchDraft({ billTo: company.id })}><span className="radio" data-on={draft.billTo === company.id} /><span><b>{company.name}</b><div className="small muted">GST invoice to the company{company.gstin ? ` · ${company.gstin}` : ''}</div></span></button>
            </div>
            {co && !co.gstin && <p className="small muted">Add the company's GSTIN in your profile to claim input tax credit.</p>}
          </>
        )}
        {pol && <p className="small muted" style={{ marginTop: 16 }}><b style={{ color: 'var(--text)' }}>Cancellation:</b> {policyLine(pol)}</p>}
        <p className="small muted">You are booking with {brand.name}. Your pass and invoice arrive by WhatsApp and email.</p>
        </div></div>
        <SupportLine />
      </main>
      <Bar>
        <button className="btn primary block" disabled={bad || busy} onClick={pay}>{customer ? <><Lock size={16} /> Hold and pay · {inr(q.total)}</> : <>Verify mobile and pay →</>}</button>
      </Bar>
    </>
  );
}

/** FR-BA-001, 002, 003: phone OTP at checkout (or plain sign-in). The hold starts only after this. */
export function Verify({ signInOnly }: { signInOnly?: boolean }) {
  const db = useDb();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const brand = useBrand();
  const me = useCustomer();
  const toast = useToast();
  const draft = getDraft();
  const next = sp.get('next') ?? '/bookings';
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [chan, setChan] = useState<'SMS' | 'WhatsApp'>('SMS');
  const [wait, setWait] = useState(30);
  const [consent, setConsent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [needName, setNeedName] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const finishing = useRef(false);
  const existing = db.customers.find((c) => phoneKey(c.phone) === phoneKey(phone) && !c.erased);

  useEffect(() => { if (!sent || wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [sent, wait]);
  useEffect(() => { if (sent) refs.current[0]?.focus(); }, [sent]);
  if (me && !signInOnly && draft && !finishing.current) return <Navigate to="/checkout" replace />;
  if (me && signInOnly) return <Navigate to={next} replace />;
  if (!signInOnly && !draft) return <Navigate to="/" replace />;

  const code = digits.join('');
  const masked = `+91 ${phoneKey(phone).slice(0, 5)} •• ${phoneKey(phone).slice(-3)}`;
  function setD(i: number, v: string) {
    const c = v.replace(/\D/g, '');
    if (c.length > 1) { const a = c.slice(0, 6).split(''); setDigits(Array.from({ length: 6 }, (_, k) => a[k] ?? '')); refs.current[Math.min(5, a.length)]?.focus(); return; }
    const nd = [...digits]; nd[i] = c; setDigits(nd);
    if (c && i < 5) refs.current[i + 1]?.focus();
  }

  function send() {
    if (!validIndianPhone(phone)) return setError('Enter a 10-digit mobile number.');
    setError(''); setSent(true); setWait(30);
  }

  function finish(c: Customer) {
    finishing.current = true;
    signInAs(c.id);
    if (consent) update((d) => { const x = d.customers.find((y) => y.id === c.id)!; x.consent = { marketing: true, whatsapp: x.consent.whatsapp, at: new Date().toISOString().slice(0, 10), via: 'Booking app' }; });
    if (signInOnly) { toast(`Signed in as ${c.name}`); return nav(next, { replace: true }); }
    const r = createHold(getDraft()!, getDb().customers.find((x) => x.id === c.id)!);
    if (r.ok) return nav(`/checkout/${r.ref}`, { replace: true });
    const d = getDraft()!;
    if (r.lost) { patchDraft({ lost: r.lost, seats: [] }); return nav(`/p/${d.productId}/seat`, { replace: true }); }
    flash(`${r.reason} Pick another time.`, 'error');
    nav(`/p/${d.productId}/times`, { replace: true });
  }

  function verify() {
    if (code !== DEMO_CODE) return setError("That code isn't right. Check the message and try again.");
    setError('');
    if (existing) return finish(existing);
    setNeedName(true);
  }
  function createNew() {
    if (name.trim().length < 2) return setError('Tell us your name for the pass and invoice.');
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return setError('That email address does not look right.');
    const c: Customer = { id: uid('c'), name: name.trim(), phone: phoneKey(phone).replace(/(\d{5})(\d{5})/, '$1 $2'), email: email.trim(), joined: new Date().toISOString().slice(0, 10), notes: '', emailReceipts: true,
      consent: { marketing: consent, whatsapp: true, at: new Date().toISOString().slice(0, 10), via: 'Booking app' } };
    update((d) => { d.customers.push(c); });
    finish(c);
  }

  function steal() {
    // Prototype: someone else books the seat or slot while this customer verifies (FR-BA-017).
    const d = getDraft()!;
    const span = spanFor(d.period, d.date, d.start, d.hours);
    update((x) => {
      const taken = takenLabels(x, d.productId, d.date, span.start, span.end, span.endDate);
      const labels = d.seats.length ? d.seats.slice(0, 1) : x.products.find((p) => p.id === d.productId)?.type === 'Meeting room' ? [...new Set(x.maps.flatMap((m) => (m.publishedCells ?? []).filter((c) => c.productId === d.productId && c.blockId).map((c) => c.blockId!)))] : seatsOf(x, d.productId).filter((s) => !taken.has(s.cell.label!) && !s.cell.outOfService).map((s) => s.cell.label!);
      labels.forEach((l, i) => x.bookings.push({ id: uid('b'), ref: `CW${6000 + x.bookings.length + i}`, customerId: 'c2', productId: d.productId, seatLabel: l, date: d.date, start: span.start, end: span.end, endDate: span.endDate, amount: 400, gst: 72, status: 'Confirmed', source: 'Booking app', events: [{ at: new Date().toISOString().slice(0, 16), text: 'Booked by another customer (prototype)' }] }));
    });
    toast('Someone else just booked it (prototype)');
  }

  return (
    <>
      <Header title={signInOnly ? 'Sign in' : 'Verify your mobile'} />
      <main className="page">
        {!signInOnly && <Steps at={2} />}
        {!sent ? (
          <>
            <h2 className="big">{signInOnly ? `Sign in to ${brand.name}` : 'Your mobile number'}</h2>
            <p className="muted">We send a one-time code by SMS. No password.</p>
            <label className="label" htmlFor="ph">Mobile number</label>
            <div className="phone"><span>+91</span><input id="ph" inputMode="numeric" autoComplete="tel-national" maxLength={11} placeholder="98480 11223" value={phone} onChange={(e) => setPhone(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} aria-invalid={!!error} /></div>
            {error && <div className="err" role="alert">{error}</div>}
            {!signInOnly && <Banner kind="info"><b style={{ marginTop: 12 }}>Nothing is held yet.</b> We hold your {draft?.seats[0] ? `seat ${draft.seats[0]}` : 'slot'} for 10 minutes once your number is verified.</Banner>}
            <details className="demo"><summary>Prototype</summary>Existing customer: 98480 11223 (Ananya Rao, bills to Pixelforge Studio). Any other number creates a new account. Code is <b>{DEMO_CODE}</b>.</details>
          </>
        ) : needName ? (
          <>
            <h2 className="big">Welcome to {brand.name}</h2>
            <p className="muted">First booking here. Two details for your pass and invoice.</p>
            <label className="label" htmlFor="nm">Your name</label><input id="nm" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            <label className="label" htmlFor="em">Email (optional)</label><input id="em" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            {error && <div className="err" role="alert">{error}</div>}
          </>
        ) : (
          <>
            <h2 className="big">Enter the code we sent</h2>
            <p className="muted" style={{ marginTop: 0 }}>To <b style={{ color: 'var(--text)' }}>{masked}</b> by {chan}. <button className="linkbtn" onClick={() => { setSent(false); setDigits(['', '', '', '', '', '']); }}>Change</button></p>
            <div className="otp" role="group" aria-label="6-digit code">
              {digits.map((d, i) => <input key={i} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6} value={d} aria-label={`Digit ${i + 1}`} onChange={(e) => setD(i, e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus(); if (e.key === 'Enter' && code.length === 6) verify(); }} />)}
            </div>
            {error && <div className="err" role="alert">{error}</div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '12px 0 16px', fontSize: '.875rem' }}>
              <span className="muted">{wait > 0 ? `Resend in 0:${String(wait).padStart(2, '0')}` : <button className="linkbtn" onClick={() => setWait(30)}>Resend code</button>}</span>
              <button className="linkbtn" onClick={() => { setChan(chan === 'SMS' ? 'WhatsApp' : 'SMS'); setWait(30); }}>{chan === 'SMS' ? 'Send on WhatsApp instead' : 'Send by SMS instead'}</button>
            </div>
            <div className="card" style={{ padding: 14 }}>
              <p style={{ margin: '0 0 10px' }}><b>{brand.name}</b> uses your number and email to confirm bookings and send invoices. <a href="#/" onClick={(e) => { e.preventDefault(); toast(`${db.tenant.profile.legalName} is the data fiduciary. Grievances: ${db.tenant.profile.contactEmail}`); }}>Privacy notice</a></p>
              <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Send me offers from {brand.name} on WhatsApp. You can stop any time.</span></label>
            </div>
            {!signInOnly && <Banner kind="info"><div style={{ marginTop: 0 }}><Timer size={14} style={{ verticalAlign: 'middle' }} /> <b>{draft?.seats[0] ? `Seat ${draft.seats[0]}` : 'Your slot'} is not held yet.</b> We hold it for 10 minutes once your number is verified.</div></Banner>}
            <details className="demo"><summary>Prototype</summary>The code is <b>{DEMO_CODE}</b>.
              {!signInOnly && <div><button className="btn sm" onClick={steal}>Simulate: someone else books my {draft?.seats[0] ? 'seat' : 'slot'} now</button></div>}</details>
          </>
        )}
        <SupportLine />
      </main>
      <Bar>
        {!sent ? <button className="btn primary block" disabled={!phone.trim()} onClick={send}>Send code</button>
          : needName ? <button className="btn primary block" onClick={createNew}>{signInOnly ? 'Create account' : 'Continue and hold'}</button>
          : <button className="btn primary block" disabled={code.length < 6} onClick={verify}>{signInOnly ? 'Verify and sign in' : 'Verify and hold'}</button>}
      </Bar>
    </>
  );
}

function fmt(ms: number) { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

/** FR-BA-017, 018, 026: the held booking, its countdown, payment, and every resumable state at /checkout/<ref>. */
export function PayPage() {
  const { ref = '' } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const customer = useCustomer();
  const toast = useToast();
  useTick(1000);
  const bs = groupOf(db, ref);
  const [method, setMethod] = useState('UPI');
  const [rz, setRz] = useState(false);
  const [slowMsg, setSlowMsg] = useState(false);
  const [refund, setRefund] = useState(false);
  const [bill, setBill] = useState(false);
  const announced = useRef('');
  const [live, setLive] = useState('');
  const b = bs[0];
  const left = holdLeftMs(bs);
  const state = b?.payState;

  // a booking approved by the tenant or sent as a payment link has no hold yet: start one now
  useEffect(() => { if (b && customer && b.customerId === customer.id && b.status === 'Awaiting payment' && b.holdUntil == null) reHold(ref); }, [b?.id, customer?.id]);
  // "Confirming your payment…": polled, never an error (FR-BA-018)
  useEffect(() => {
    if (!b || b.status !== 'Awaiting payment' || !state) return;
    const t1 = setTimeout(() => { if (state === 'processing') { confirmPayment(ref, method); } else setSlowMsg(true); }, state === 'processing' ? 2600 : 5000);
    const t2 = state === 'slow' ? setTimeout(() => confirmPayment(ref, method), 14000) : undefined;
    return () => { clearTimeout(t1); if (t2) clearTimeout(t2); };
  }, [state, b?.id, b?.status]);
  useEffect(() => { if (b && (b.status === 'Confirmed' || b.status === 'Checked in') && bs.every((x) => x.status === 'Confirmed' || x.status === 'Checked in')) nav(`/confirmed/${ref}`, { replace: true }); }, [b?.status]);
  // aria-live announcements only at 5 minutes, 1 minute and expiry
  useEffect(() => {
    const m = Math.ceil(left / 1000);
    const key = m <= 0 ? 'x' : m <= 60 ? '1' : m <= 300 ? '5' : '';
    if (key && key !== announced.current) { announced.current = key; setLive(key === '5' ? '5 minutes left on your hold' : key === '1' ? '1 minute left on your hold' : 'Your hold has expired'); }
  }, [Math.ceil(left / 1000)]);

  if (!b) return <><Header title="Checkout" /><main className="page"><h2 className="big">We couldn't find that booking</h2><p className="muted">The link may be old. Your bookings are under My bookings.</p><Link className="btn" to="/bookings">My bookings</Link><SupportLine /></main></>;
  if (!customer) return <Navigate to={`/signin?next=${encodeURIComponent('/checkout/' + ref)}`} replace />;
  if (b.customerId !== customer.id) return <><Header title="Checkout" /><main className="page"><h2 className="big">Not found</h2><p className="muted">This booking isn't on your account.</p><Link className="btn" to="/spaces">Back to booking</Link></main></>;

  const product = db.products.find((p) => p.id === b.productId)!;
  const total = groupTotal(bs);
  const gst = bs.reduce((s, x) => s + x.gst, 0);
  const seats = bs.map((x) => x.seatLabel).filter(Boolean).join(', ');
  const co = b.billTo ? db.companies.find((c) => c.id === b.billTo) : undefined;

  if (b.status === 'Pending') return (
    <><Header title="Request sent" back={false} /><main className="page"><div className="check" style={{ background: 'var(--info)' }}><Timer size={32} /></div><h2 className="big">Awaiting confirmation</h2>
      <p className="muted">{db.tenant.brand.name} will check your request and send a payment link here and on WhatsApp once it is approved.</p><Link className="btn block" to="/bookings">My bookings</Link><SupportLine /></main></>
  );
  if (b.status === 'Cancelled') return (
    <><Header title="Checkout" back={false} /><main className="page"><Banner kind="warn"><b>This hold was released.</b> {b.events[b.events.length - 1]?.text}</Banner><Link className="btn primary block" to={`/p/${product.id}`}>Book again</Link><SupportLine /></main></>
  );

  const expired = b.holdUntil != null && left <= 0 && !state;

  function nextTimes() {
    if (product.type !== 'Meeting room') return [];
    const out: string[] = [];
    for (let i = 0; i < 3 && out.length < 3; i++) { const d = new Date(b.date + 'T00:00:00'); d.setDate(d.getDate() + i); const iso = d.toISOString().slice(0, 10); startTimes(getDb(), product, iso, 1).slice(0, 2).forEach((t) => out.push(`${longDay(iso)} ${t.start}`)); }
    return out.slice(0, 3);
  }

  if (state) return (
    <>
      <Header title="Payment" back={false} />
      <main className="page" aria-live="polite">
        {!slowMsg ? (<>
          <h2 className="big">Confirming your payment…</h2>
          <p className="muted">Hold on, this takes a few seconds. Please don't close this page or pay again.</p>
          <div className="progress" role="progressbar" aria-label="Confirming payment"><i style={{ width: '60%' }} /></div>
        </>) : (<>
          <div className="check"><Check size={36} /></div>
          <h2 className="big">We've got your payment</h2>
          <p className="muted">Your confirmation is on its way by WhatsApp. You can close this page; it can take a couple of minutes.</p>
          <Link className="btn block" to="/bookings">My bookings</Link>
        </>)}
        <SupportLine />
      </main>
    </>
  );

  if (expired) {
    const clash = bs.some((x) => x.seatLabel && takenLabels(db, x.productId, x.date, x.start, x.end, x.endDate, x.id).has(x.seatLabel));
    const times = clash ? nextTimes() : [];
    return (
      <>
        <Header title="Pay" back={false} />
        <main className="page">
          {refund ? (
            <><Banner kind="ok"><b>Full refund of {inr(total)} started.</b> It reaches your account in 5–7 working days.</Banner>{times.length > 0 && <><span className="label">Next free times</span><div className="chips">{times.map((t) => <span key={t} className="tag">{t}</span>)}</div></>}<Link className="btn block" style={{ marginTop: 16 }} to={`/p/${product.id}`}>Pick another {product.type === 'Meeting room' ? 'time' : 'seat'}</Link></>
          ) : clash ? (
            <>
              <Banner kind="bad"><b>Your hold ran out and {seats || 'the slot'} was booked by someone else.</b> You haven't been charged.</Banner>
              {times.length > 0 && <><span className="label">Next free times</span><div className="chips">{times.map((t) => <span key={t} className="tag">{t}</span>)}</div></>}
              <Link className="btn primary block" style={{ marginTop: 16 }} to={`/p/${product.id}${product.type === 'Meeting room' ? '/times' : ''}`}>Pick again</Link>
              <details className="demo"><summary>Prototype</summary><button className="btn sm" onClick={() => { releaseHold(ref, 'Hold expired; slot taken'); setRefund(true); }}>Simulate: my payment was captured after the hold expired</button></details>
            </>
          ) : (
            <>
              <Banner kind="warn"><b>Your hold ran out.</b> {seats || 'The slot'} is still free.</Banner>
              <button className="btn primary block" onClick={() => { const r = reHold(ref); if (!r.ok) toast(r.reason ?? 'That slot is gone.'); }}>Hold again for 10 minutes</button>
            </>
          )}
          <SupportLine />
        </main>
      </>
    );
  }

  const METHODS: [string, string, any, string][] = [['UPI', 'Google Pay, PhonePe, Paytm, BHIM', Smartphone, 'UPI'], ['Card', 'Debit or credit', CreditCard, 'Card'], ['Netbanking', 'All major banks', Landmark, 'Netbanking'], ['Wallet', '', Wallet, 'Wallet']];
  return (
    <>
      <Header title="Pay" back={false} />
      <main className="page">
        <div className="banner warn" role="timer" style={{ alignItems: "center", justifyContent: "flex-start" }}>
          <Timer size={26} /><div><b>{seats || product.name} is held for you</b><div>Pay within <span className="mono" style={{ fontWeight: 600 }}>{fmt(left)}</span> to keep it</div></div>
        </div>
        <div className="sr" style={{ position: 'absolute', left: -9999 }} aria-live="polite">{live}</div>
        <div className="card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><span>{product.name}{seats ? ` · ${seats}` : ''} · {longDay(b.date)}</span><b style={{ fontSize: '1.25rem' }}>{inr(total)}</b></div>
          <div className="small muted">incl. GST {inr(gst)} · price checked just now{co ? ` · invoice to ${co.name}` : ''}</div>
        </div>
        <span className="label">Pay with</span>
        <div className="list" role="radiogroup" aria-label="Pay with">
          {METHODS.map(([k, s, Ic]) => <button key={k} className="optrow" role="radio" aria-checked={method === k} onClick={() => setMethod(k)}><span className="radio" data-on={method === k} /><Ic size={20} /><span><b>{k}</b>{s && <div className="small muted">{s}</div>}</span></button>)}
        </div>
        <p className="small muted" style={{ marginTop: 14, display: 'flex', gap: 8 }}><ShieldCheck size={16} style={{ flex: 'none' }} /> Payment goes straight to {db.tenant.profile.tradeName} through Razorpay.</p>
        <button className="linkbtn small" onClick={() => setBill(!bill)}>{bill ? 'Hide' : 'Show'} invoice details</button>
        {bill && <div className="small muted">Invoice to {co ? `${co.name}${co.gstin ? ' · GSTIN ' + co.gstin : ''}` : customer.name}.</div>}
        <details className="demo"><summary>Prototype</summary>
          <button className="btn sm" onClick={() => update((d) => { d.bookings.filter((x) => bs.some((y) => y.id === x.id)).forEach((x) => { x.holdUntil = Date.now() + 8000; }); })}>Make the hold expire in 8 seconds</button></details>
        <SupportLine />
      </main>
      <Bar><button className="btn primary block" onClick={() => setRz(true)}><Lock size={16} /> Pay {inr(total)}</button></Bar>
      {rz && (
        <Sheet title="Razorpay Checkout" onClose={() => setRz(false)}>
          <div className="ribbon" style={{ borderRadius: 6, marginBottom: 12 }}>Test mode · no real money moves</div>
          <p><b>{db.tenant.profile.tradeName}</b> · {inr(total)} by {method}</p>
          {method === 'UPI' && <><label className="label" htmlFor="upi">UPI ID</label><input id="upi" defaultValue={`${customer.name.split(' ')[0].toLowerCase()}@okbank`} /></>}
          <button className="btn primary block" style={{ marginTop: 14 }} onClick={() => { setRz(false); setPayState(ref, 'processing'); setSlowMsg(false); }}>Pay {inr(total)}</button>
          <button className="btn block" style={{ marginTop: 8 }} onClick={() => { setRz(false); setPayState(ref, 'slow'); setSlowMsg(false); }}>Simulate: payment succeeds, confirmation is slow</button>
          <button className="btn danger block" style={{ marginTop: 8 }} onClick={() => { setRz(false); releaseHold(ref, 'Payment failed. Hold released'); flash('The payment did not go through and nothing was charged. Your hold was released; tap pay to try again.', 'error'); nav('/checkout'); }}>Simulate: payment fails</button>
        </Sheet>
      )}
    </>
  );
}
void X;
