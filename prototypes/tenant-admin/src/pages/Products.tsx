import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, FileText, Hand, Inbox, Lock, Plus, ShieldCheck, Tag as TagIcon, Trash2, X, Zap } from 'lucide-react';
import { inr, PERIOD_LABEL, policyIdFor, uid, update, useDb, type CancellationPolicy, type Period, type Product, type ProductType } from '@cowos/proto-shared';
import { policyText } from './Policies';
import { Dialog, Field, OptionCards, Page, Tag, useToast, type Opt } from '../ui';
import { productsAt, useLoc } from '../loc';

const TYPES: ProductType[] = ['Hot desk', 'Dedicated desk', 'Private cabin', 'Meeting room', 'Event space', 'Virtual office'];
const PHOTO: Record<ProductType, string> = { 'Hot desk': 'hot-1', 'Dedicated desk': 'desk-1', 'Private cabin': 'lounge-1', 'Meeting room': 'room-1', 'Event space': 'hall', 'Virtual office': 'hot-3' };
const img = (t: ProductType) => `${import.meta.env.BASE_URL}images/${PHOTO[t]}.jpg`;
const ALL: Period[] = ['hour', 'halfDay', 'day', 'week', 'month'];
export const LENGTH: Record<Period, string> = { hour: 'Hourly', halfDay: 'Half day', day: 'Daily', week: 'Weekly', month: 'Monthly' };

const MODE_OPTS: Opt<Product['mode']>[] = [
  { value: 'Instant', title: 'Books instantly', icon: <Zap size={18} />, text: 'The customer picks a time, pays, and is confirmed straight away. No work for you.', eg: 'Best for day passes and meeting rooms.' },
  { value: 'Request', title: 'Needs your approval', icon: <Hand size={18} />, text: 'The customer asks. You approve or decline under Bookings; they pay only after you approve.', eg: 'Best for cabins and long stays you want to vet.' },
  { value: 'Enquire', title: 'Enquiry only', icon: <Inbox size={18} />, text: 'No booking or payment online. The customer sends their details and it lands in Enquiries.', eg: 'Best for virtual offices and custom deals.' },
];
const VIS_OPTS: Opt<Product['visibility']>[] = [
  { value: 'Public', title: 'Everyone', icon: <Eye size={18} />, text: 'Shown on your website and in the booking app to anyone.', eg: 'Most workspaces.' },
  { value: 'Members only', title: 'Members only', icon: <Lock size={18} />, text: 'Shown only to signed-in customers who already have an active booking with you.', eg: 'A members’ rate or a night-access pass.' },
  { value: 'Hidden', title: 'Staff only', icon: <EyeOff size={18} />, text: 'Not shown to customers. Only your staff can book it for someone.', eg: 'Walk-in rates, or a workspace you are still setting up.' },
];
const BUTTON: Record<Product['mode'], string> = { Instant: 'Book now', Request: 'Request to book', Enquire: 'Send enquiry' };

function from(p: Product) {
  const k = ALL.find((x) => p.prices[x] != null);
  return k ? `${inr(p.prices[k]!)}/${PERIOD_LABEL[k]}` : 'No price yet';
}

export function Products() {
  const db = useDb();
  const loc = useLoc(db);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const list = productsAt(db, loc.id);
  const units = (p: Product) => db.maps.flatMap((m) => m.publishedCells ?? []).filter((c) => c.productId === p.id && c.label && (c.kind === 'desk' || c.blockId === c.label)).length;
  return (
    <Page title="Workspaces and prices" help={["A workspace is anything customers can book: a hot desk, a fixed desk, a private cabin, a meeting room or a virtual office.","For each one, set the price per hour, day, week or month, how customers book it, and what they get back if they cancel.","Then put it on the seat map, so customers can pick the exact desk or room."]} sub={`What customers can book at ${loc.name}, how they book it and what it costs.`} feat="F05 workspaces, pricing and desk types (FR-TA-061 to 068j)"
      actions={<button className="btn primary" onClick={() => setAdding(true)}><Plus size={18} />Add workspace</button>}>
      <div className="pgrid">
        {list.map((p) => (
          <button className="pcard" key={p.id} onClick={() => setEditing(p.id)}>
            <div className="ph" style={{ backgroundImage: `url(${img(p.type)})` }}><span className="tag">{p.type}</span></div>
            <div className="pb">
              <b>{p.name}</b>
              <span className="small muted">{p.description || 'No description yet'}</span>
              <span className="money" style={{ fontSize: '1.0625rem' }}>from {from(p)} <span className="small muted" style={{ fontWeight: 500 }}>+ GST</span></span>
              <div className="meta">
                <Tag kind={p.mode === 'Instant' ? 'ok' : p.mode === 'Request' ? 'warn' : 'info'}>{MODE_OPTS.find((o) => o.value === p.mode)!.title}</Tag>
                <Tag kind={p.visibility === 'Public' ? undefined : 'warn'}>{VIS_OPTS.find((o) => o.value === p.visibility)!.title === 'Everyone' ? 'Shown to everyone' : VIS_OPTS.find((o) => o.value === p.visibility)!.title}</Tag>
                {units(p) > 0 && <Tag>{units(p)} on the map</Tag>}
              </div>
            </div>
          </button>
        ))}
        <button className="pcard" onClick={() => setAdding(true)} style={{ alignItems: 'center', justifyContent: 'center', minHeight: 300, borderStyle: 'dashed', color: 'var(--muted)' }}>
          <Plus size={28} /><b style={{ marginTop: 8 }}>Add a workspace</b><span className="small">Desk, cabin, room, event space or virtual office</span>
        </button>
      </div>
      {editing && <Editor id={editing} onClose={() => setEditing(null)} />}
      {adding && <AddProduct locId={loc.id} onClose={() => setAdding(false)} onAdded={(id) => { setAdding(false); setEditing(id); }} />}
    </Page>
  );
}

function AddProduct({ locId, onClose, onAdded }: { locId: string; onClose: () => void; onAdded: (id: string) => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<ProductType>('Hot desk');
  return (
    <Dialog title="Add a workspace" onClose={onClose}>
      <Field label="Name" hint="What customers see, for example Weekend day pass" error={name.length === 1 ? 'A little longer' : undefined}><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
      <Field label="Type"><select value={type} onChange={(e) => setType(e.target.value as ProductType)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
      <p className="hint">It starts hidden, so customers don't see it until you set a price and choose who can see it.</p>
      <div className="row"><button className="btn primary" disabled={name.trim().length < 2} onClick={() => {
        const id = uid('p');
        update((d) => { d.products.push({ id, locationId: locId, name, type, description: '', mode: type === 'Virtual office' ? 'Enquire' : 'Instant', visibility: 'Hidden', seatChoice: 'Off', capacity: 1, prices: {}, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: d.policies[0].id, policyByPeriod: {} }); });
        onAdded(id);
      }}>Add and set it up</button><button className="btn" onClick={onClose}>Cancel</button></div>
    </Dialog>
  );
}

const SECTIONS = ['Basics', 'How customers book', 'Prices and refunds'] as const;

function Editor({ id, onClose }: { id: string; onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const p = db.products.find((x) => x.id === id)!;
  const [sec, setSec] = useState<(typeof SECTIONS)[number]>('Basics');
  const [del, setDel] = useState(false);
  const set = (fn: (p: Product) => void) => update((d) => fn(d.products.find((x) => x.id === id)!));
  const num = (v: string) => (v === '' ? undefined : Math.max(0, +v));
  const seatCount = db.maps.flatMap((m) => m.cells).filter((c) => c.kind === 'desk' && c.productId === id && !c.outOfService).length;
  const isDesk = p.type === 'Hot desk' || p.type === 'Dedicated desk';
  const [extra, setExtra] = useState<Period[]>([]);
  // the lengths shown: those with a price, plus any the owner just added
  const shown = ALL.filter((k) => p.prices[k] != null || extra.includes(k));

  return (
    <div className="sheetback" onClick={onClose}>
      <div className="sheet xl" role="dialog" aria-label={p.name} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div><div className="eyebrow">{p.type}</div><h2>{p.name}</h2></div>
          <button className="iconbtn" aria-label="Close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="sheet-main">
          <div className="editor">
            <nav className="editor-nav" aria-label="Workspace settings">
              {SECTIONS.map((s) => <button key={s} className={sec === s ? 'on' : ''} onClick={() => setSec(s)}>{s === 'Basics' ? <FileText size={17} /> : s === 'How customers book' ? <Zap size={17} /> : <TagIcon size={17} />}{s}</button>)}
            </nav>
            <div className="editor-body">
              {sec === 'Basics' && (
                <>
                  <Field label="Name"><input type="text" value={p.name} onChange={(e) => set((x) => { x.name = e.target.value; })} /></Field>
                  <Field label="Description" hint="One or two lines customers read before they book"><textarea value={p.description} onChange={(e) => set((x) => { x.description = e.target.value; })} /></Field>
                  {p.type === 'Hot desk' && (
                    <div className="grid2">
                      <Field label="Can customers pick their seat?" hint={seatCount ? undefined : 'Put these desks on a seat map to turn this on'}>
                        <select value={p.seatChoice} disabled={!seatCount} onChange={(e) => set((x) => { x.seatChoice = e.target.value as Product['seatChoice']; })}>
                          <option value="Off">No, we give them any free desk</option><option value="Optional">Yes, if they want to</option><option value="Required">Yes, they must pick one</option>
                        </select>
                      </Field>
                      <Field label="Desks a day" hint={seatCount ? `Counted from the seat map: ${seatCount} active desks` : undefined}>
                        <input type="number" value={seatCount || p.capacity} disabled={!!seatCount} onChange={(e) => set((x) => { x.capacity = +e.target.value; })} />
                      </Field>
                    </div>
                  )}
                  {!isDesk && <Field label={p.type === 'Virtual office' ? 'How many you can take' : 'Units'} hint={p.type === 'Meeting room' || p.type === 'Private cabin' ? 'Rooms and cabins are counted from the seat map, with their size and seats' : undefined}><input type="number" value={p.capacity} onChange={(e) => set((x) => { x.capacity = +e.target.value; })} /></Field>}
                </>
              )}

              {sec === 'How customers book' && (
                <>
                  <h3>How do customers book it?</h3>
                  <p className="muted small">This decides what the button says and whether you need to do anything.</p>
                  <OptionCards label="Booking mode" value={p.mode} options={MODE_OPTS} onChange={(v) => set((x) => { x.mode = v; })} />
                  <h3 style={{ marginTop: 28 }}>Who can see it?</h3>
                  <p className="muted small">Hiding a workspace never cancels bookings already made.</p>
                  <OptionCards label="Visibility" value={p.visibility} options={VIS_OPTS} onChange={(v) => set((x) => { x.visibility = v; })} />
                  <div className="card soft pad" style={{ marginTop: 24 }}>
                    <div className="label" style={{ marginBottom: 10 }}>What the customer sees</div>
                    {p.visibility === 'Hidden' ? <p className="muted" style={{ margin: 0 }}>Nothing: this workspace is hidden. Staff can still book it from New booking.</p> : (
                      <div className="row between" style={{ background: '#fff', borderRadius: 16, padding: 16 }}>
                        <div><b>{p.name}</b>{p.visibility === 'Members only' && <Tag kind="warn">Members</Tag>}<div className="small muted">from {from(p)} + GST</div></div>
                        <span className="btn primary sm" aria-hidden>{BUTTON[p.mode]}</span>
                      </div>
                    )}
                    <p className="hint" style={{ margin: '10px 0 0' }}>{p.mode === 'Instant' ? 'Paid and confirmed in one go.' : p.mode === 'Request' ? 'You get an alert under Bookings to approve or decline. The customer pays after you approve.' : 'You get it under Enquiries. Nothing is paid online.'}</p>
                  </div>
                </>
              )}

              {sec === 'Prices and refunds' && (
                <>
                  <h3>What it costs, and what customers get back</h3>
                  <p className="muted small">One line for each booking length you sell. A price change applies to new bookings; paid bookings keep their price.</p>
                  <div className="list">
                    <table className="ptable">
                      <thead><tr><th>Length</th><th className="num">Price (₹)</th><th>If they cancel</th><th aria-label="Remove" /></tr></thead>
                      <tbody>
                        {shown.map((k) => {
                          const pol = db.policies.find((x) => x.id === policyIdFor(p, k));
                          return (
                            <tr key={k}>
                              <td><b>{LENGTH[k]}</b><div className="small muted">{k === 'hour' ? 'Per hour' : k === 'halfDay' ? '4 hours' : k === 'day' ? 'Opening to closing' : k === 'week' ? '7 days in a row' : 'A month from any date'}</div></td>
                              <td style={{ width: 150 }}>
                                <input type="number" min={0} placeholder="Price" autoFocus={extra.includes(k) && p.prices[k] == null} value={p.prices[k] ?? ''} onChange={(e) => set((x) => { x.prices[k] = num(e.target.value); })} style={{ textAlign: 'right' }} aria-label={`${LENGTH[k]} price`} />
                                {p.prices[k] != null && <div className="small muted" style={{ textAlign: 'right', marginTop: 4 }}>{p.gstIncluded ? 'incl. GST' : `+ ${inr(Math.round(p.prices[k]! * p.gstRate / 100))} GST`}</div>}
                              </td>
                              <td>
                                <select value={pol?.id ?? ''} onChange={(e) => set((x) => { x.policyByPeriod = { ...x.policyByPeriod, [k]: e.target.value }; })} aria-label={`Cancellation rule for ${LENGTH[k]} bookings`}>
                                  {db.policies.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                                </select>
                                {pol && <div className="small muted" style={{ marginTop: 4 }}>{policyText(pol)}</div>}
                              </td>
                              <td style={{ width: 44 }}><button className="iconbtn sm" aria-label={`Stop selling ${LENGTH[k]}`} title="Stop selling this length" onClick={() => { setExtra(extra.filter((x) => x !== k)); set((x) => { delete x.prices[k]; }); }}><X size={15} /></button></td>
                            </tr>
                          );
                        })}
                        {shown.length === 0 && <tr><td colSpan={4} className="muted">No price yet. Add a booking length below.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                  {ALL.some((k) => !shown.includes(k)) && (
                    <div className="row" style={{ gap: 8, flexWrap: 'wrap', margin: '4px 0 18px' }}>
                      <span className="small muted">Also sell:</span>
                      {ALL.filter((k) => !shown.includes(k)).map((k) => <button key={k} className="btn sm" onClick={() => setExtra([...extra, k])}><Plus size={14} /> {LENGTH[k]}</button>)}
                    </div>
                  )}
                  <div className="grid2">
                    <Field label="GST rate"><select value={p.gstRate} onChange={(e) => set((x) => { x.gstRate = +e.target.value; })}><option value={18}>18% (most coworking)</option><option value={12}>12%</option><option value={5}>5%</option><option value={0}>0%</option></select></Field>
                    <Field label="Do your prices include GST?"><select value={p.gstIncluded ? 'in' : 'ex'} onChange={(e) => set((x) => { x.gstIncluded = e.target.value === 'in'; })}><option value="ex">No, GST is added at checkout</option><option value="in">Yes, the price includes GST</option></select></Field>
                  </div>
                  <p className="hint">Change what a refund rule says under <Link to="/policies">Cancellation rules</Link>.</p>
                  {isDesk && db.seatTypes.length > 1 && (
                    <details open={Object.values(p.typePrices).some((v) => v?.day != null || v?.month != null)} style={{ marginTop: 16 }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Charge more for some desk types?</summary>
                      <p className="muted small">For example, cubicles cost more than open desks. Leave a box empty to use the price above.</p>
                      <div className="list">
                        <table className="ptable">
                          <thead><tr><th>Desk type</th><th className="num">Daily (₹)</th><th className="num">Monthly (₹)</th></tr></thead>
                          <tbody>
                            {db.seatTypes.map((t) => (
                              <tr key={t.id}>
                                <td>{t.name}<div className="small muted">{t.description}</div></td>
                                {(['day', 'month'] as const).map((k) => (
                                  <td key={k} style={{ width: 150 }}><input type="number" aria-label={`${t.name} ${k}`} placeholder={String(p.prices[k] ?? '—')} value={p.typePrices[t.id]?.[k] ?? ''} onChange={(e) => set((x) => { x.typePrices[t.id] = { ...x.typePrices[t.id], [k]: num(e.target.value) }; })} style={{ textAlign: 'right' }} /></td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        <div className="sheet-foot">
          <button className="btn danger" onClick={() => setDel(true)}><Trash2 size={16} />Delete</button>
          <span style={{ flex: 1 }} />
          <span className="small muted" style={{ alignSelf: 'center' }}><ShieldCheck size={14} style={{ verticalAlign: -2 }} /> Changes save as you type</span>
          <button className="btn dark" onClick={() => { toast('Saved'); onClose(); }}>Done</button>
        </div>
        {del && (
          <Dialog title={`Delete ${p.name}?`} onClose={() => setDel(false)}>
            <p>Customers can no longer book it. Bookings already made stay as they are. This cannot be undone.</p>
            <div className="row"><button className="btn danger" onClick={() => { update((d) => { d.products = d.products.filter((x) => x.id !== id); }); onClose(); toast('Workspace deleted'); }}>Delete workspace</button><button className="btn" onClick={() => setDel(false)}>Keep it</button></div>
          </Dialog>
        )}
      </div>
    </div>
  );
}

const fmtH = (h: number) => (h === 0 ? 'the start' : h % 24 === 0 ? `${h / 24} ${h === 24 ? 'day' : 'days'}` : `${h} ${h === 1 ? 'hour' : 'hours'}`);

/** Explains a policy for one booking length: a bar of refund windows and a worked example with real times. */
export function PolicyExplainer({ policy, period, price }: { policy: CancellationPolicy; period: Period; price: number }) {
  const tiers = [...policy.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore);
  const colour = (pct: number) => (pct >= 100 ? '#0F7B4F' : pct > 0 ? '#C98A00' : '#B42318');
  // A sample start: Friday 3 PM for a room, Friday 9 AM for a day, Monday 9 AM for a week, 1 March for a month.
  const startAt = new Date(period === 'hour' ? '2027-03-05T15:00' : period === 'week' || period === 'month' ? '2027-03-01T09:00' : '2027-03-05T09:00');
  const fmt = (d: Date) => d.toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const start = fmt(startAt);
  const before = (h: number) => fmt(new Date(startAt.getTime() - h * 3600000));
  return (
    <>
      <div className="timeline-mini" aria-hidden>
        {tiers.map((t, i) => <span key={i} style={{ background: colour(t.refundPct), flex: i === tiers.length - 1 ? 1 : 2 }}>{t.refundPct}% back</span>)}
      </div>
      <div className="row between small muted" style={{ marginBottom: 10 }}><span>Booked</span><span>Start of the booking →</span></div>
      <ul className="ticks small" style={{ marginTop: 0 }}>
        {tiers.map((t, i) => {
          const prev = tiers[i - 1];
          const when = t.hoursBefore === 0 ? (prev ? `Less than ${fmtH(prev.hoursBefore)} before the start` : 'Any time') : prev ? `Between ${fmtH(prev.hoursBefore)} and ${fmtH(t.hoursBefore)} before` : `${fmtH(t.hoursBefore)} or more before the start`;
          return <li key={i}><span className="dot" style={{ color: colour(t.refundPct), marginTop: 7 }} /><span><b>{when}:</b> {t.refundPct === 0 ? 'no refund' : `${t.refundPct}% back (${inr(Math.round(price * t.refundPct / 100))} of ${inr(price)})`}</span></li>;
        })}
      </ul>
      <p className="small" style={{ margin: '10px 0 0', padding: '10px 12px', background: 'var(--soft)', borderRadius: 12 }}>
        <b>Example:</b> a {LENGTH[period].toLowerCase()} booking starting {start}. {tiers.filter((t) => t.hoursBefore > 0).map((t) => `Cancel by ${before(t.hoursBefore)} → ${inr(Math.round(price * t.refundPct / 100))} back`).join('; ')}{tiers.some((t) => t.hoursBefore === 0) ? `; later than that → ${inr(Math.round(price * tiers[tiers.length - 1].refundPct / 100))}.` : '.'}
      </p>
    </>
  );
}
