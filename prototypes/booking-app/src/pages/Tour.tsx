import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { addDays, closedReason, dayName, inr, longDay, todayIso, uid, update, useDb, validIndianPhone, periodsOf, quote, unitPrice, unitsOf } from '@cowos/proto-shared';
import { Bar, Banner, Header, SupportLine, useBrand, useCustomer, useBranch } from '../lib';
import { RoomPicker } from './RoomPicker';
import { fromPrice } from './Home';

const TEAM = ['Just me', '2 people', '3 to 5 people', '6 to 10 people', 'More than 10'];
const BUDGET = ['Under ₹10,000', '₹10,000 – ₹25,000', '₹25,000 – ₹40,000', '₹40,000 – ₹60,000', 'Over ₹60,000'];
const MOVE = (() => { const m: string[] = []; const d = new Date(); for (let i = 0; i < 6; i++) { m.push(new Date(d.getFullYear(), d.getMonth() + i, 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })); } return m; })();

/** FR-BA-021: Book a tour. A tour slot, name and mobile, team size, move-in and budget create an enquiry for the owner (a lead from Phase 2). */
export function Tour() {
  const db = useDb();
  const branch = useBranch();
  const me = useCustomer();
  const brand = useBrand();
  const [sp] = useSearchParams();
  const product = db.products.find((p) => p.id === sp.get('product'));
  const slots = useMemo(() => {
    const out: { key: string; label: string }[] = [];
    for (let i = 1; i < 14 && out.length < 6; i++) {
      const d = addDays(todayIso(), i);
      if (closedReason(db, d)) continue;
      const times = new Date(d + 'T00:00:00').getDay() === 6 ? ['11:00', '12:00', '16:00'] : ['10:30', '15:00', '11:00'];
      times.slice(0, out.length < 3 ? 2 : 1).forEach((t) => out.length < 6 && out.push({ key: `${d} ${t}`, label: `${dayName(d)} ${t}` }));
    }
    return out;
  }, [db]);
  const [slot, setSlot] = useState(slots[0]?.key ?? '');
  const [name, setName] = useState(me?.name ?? '');
  const [phone, setPhone] = useState(me?.phone ?? '');
  const [team, setTeam] = useState(TEAM[2]);
  const [move, setMove] = useState(MOVE[1]);
  const [budget, setBudget] = useState(BUDGET[2]);
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});

  function submit() {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Enter your name.';
    if (!validIndianPhone(phone)) e.phone = 'Enter a 10-digit mobile number.';
    setErr(e);
    if (Object.keys(e).length) return;
    update((d) => { d.enquiries.unshift({ id: uid('e'), kind: 'Tour', name: name.trim(), phone: phone.trim(), productId: product?.id, when: slot, message: `Team: ${team}. Move in: ${move}. Budget per month: ${budget}.`, status: 'New', createdAt: new Date().toISOString().slice(0, 16) }); });
    setDone(slot);
  }

  if (done) return (
    <>
      <Header title="Tour booked" back={false} />
      <main className="page">
        <div className="check"><Check size={40} /></div>
        <h1 className="big">See you {longDay(done.slice(0, 10))} at {done.slice(11)}</h1>
        <p className="muted">{brand.name} has your request and will confirm on WhatsApp. The visit takes about 20 minutes.</p>
        <p className="muted small">{branch.address}, {branch.city}</p>
        <Link className="btn block" to="/spaces">Back to {brand.name}</Link>
        <SupportLine />
      </main>
    </>
  );
  return (
    <>
      <Header title="Book a visit" />
      <main className="page">
        <p className="muted">See the cabins and meet the team. Takes about 20 minutes.{product ? ` You asked about ${product.name}.` : ''}</p>
        <span className="label">Pick a slot</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }} role="radiogroup" aria-label="Tour slot">
          {slots.map((s) => <button key={s.key} className="chip" role="radio" aria-checked={slot === s.key} onClick={() => setSlot(s.key)}>{s.label}</button>)}
        </div>
        <label className="label" htmlFor="tn">Your name</label><input id="tn" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!err.name} />{err.name && <div className="err">{err.name}</div>}
        <label className="label" htmlFor="tp">Mobile</label><div className="phone"><span>+91</span><input id="tp" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!err.phone} /></div>{err.phone && <div className="err">{err.phone}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div><label className="label" htmlFor="tt">Team size</label><select id="tt" value={team} onChange={(e) => setTeam(e.target.value)}>{TEAM.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label className="label" htmlFor="tm">Move in</label><select id="tm" value={move} onChange={(e) => setMove(e.target.value)}>{MOVE.map((t) => <option key={t}>{t}</option>)}</select></div>
        </div>
        <label className="label" htmlFor="tb">Budget per month</label><select id="tb" value={budget} onChange={(e) => setBudget(e.target.value)}>{BUDGET.map((t) => <option key={t}>{t}</option>)}</select>
        <SupportLine />
      </main>
      <Bar><button className="btn primary block" disabled={!slot} onClick={submit}>Book visit · {slots.find((s) => s.key === slot)?.label}</button></Bar>
    </>
  );
}

/** FR-BA-020: Request to Book. The tenant approves, then the customer gets a payment link and pays here. */
export function RequestToBook() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const me = useCustomer();
  const p = db.products.find((x) => x.id === id);
  const [date, setDate] = useState(addDays(todayIso(), 7));
  const [months, setMonths] = useState(3);
  const [note, setNote] = useState('');
  const [cabins, setCabins] = useState<string[]>([]);
  if (!p) return <Navigate to="/" replace />;
  if (!me) return <Navigate to={`/signin?next=${encodeURIComponent(`/p/${p.id}/request`)}`} replace />;
  const per = periodsOf(p).includes('month') ? 'month' : periodsOf(p)[0];
  const n = Math.max(1, cabins.length);
  const q = quote(p, { period: per, qty: 1 });
  const closed = closedReason(db, date);

  function send() {
    update((d) => {
      const group = uid('g');
      for (const cabin of cabins.length ? cabins : [undefined]) {
      const n = d.bookings.length + 1 + 1000;
      d.bookings.push({ id: uid('b'), ref: `CW${4200 + n}`, group, customerId: me!.id, productId: p!.id, seatLabel: cabin, date, start: '00:00', end: '23:59', endDate: addDays(date, 29 * months), period: per, amount: q.taxable * months, gst: q.gst * months, status: 'Pending', source: 'Booking app',
        events: [{ at: new Date().toISOString().slice(0, 16), text: `Request to book for ${months} month${months > 1 ? 's' : ''} from ${date}${note ? '. ' + note : ''}` }] });
      }
      d.enquiries.unshift({ id: uid('e'), kind: 'Request to book', name: me!.name, phone: me!.phone, productId: p!.id, message: `${p!.name}${cabins.length ? ` (${cabins.join(', ')})` : ''} for ${months} month${months > 1 ? 's' : ''} from ${date}. ${note}`.trim(), status: 'New', createdAt: new Date().toISOString().slice(0, 16) });
    });
    nav('/bookings');
  }
  return (
    <>
      <Header title={`Request · ${p.name}`} />
      <main className="page">
        <Banner>This one needs {db.tenant.brand.name}'s approval. Nothing is charged now. After approval you get a payment link here and on WhatsApp.</Banner>
        <div className="small muted">{fromPrice(p)} · {inr(unitPrice(p, per))} a month</div>
        {unitsOf(db, p.id).length > 0 && <RoomPicker productId={p.id} value={cabins} onChange={setCabins} anyLabel="Any cabin" noun={p.type === 'Private cabin' ? 'cabin' : 'room'} />}
        <label className="label" htmlFor="rd">Start date</label><input id="rd" type="date" min={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} />
        {closed && <div className="err">{closed}. Pick another day.</div>}
        <label className="label" htmlFor="rm">For how many months?</label><select id="rm" value={months} onChange={(e) => setMonths(Number(e.target.value))}>{[1, 2, 3, 6, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? 's' : ''}</option>)}</select>
        <label className="label" htmlFor="rn">Anything the team should know?</label><textarea id="rn" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Team size, move-in needs" />
        <p style={{ marginTop: 14 }}>About <b>{inr(q.total * months * n)}</b> for {n > 1 ? `${n} cabins, ` : ''}{months} month{months > 1 ? 's' : ''} incl. GST. The team confirms the final price and the cabin.</p>
        <SupportLine />
      </main>
      <Bar><button className="btn primary block" disabled={!!closed || date < todayIso()} onClick={send}>Send request</button></Bar>
    </>
  );
}
