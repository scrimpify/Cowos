import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Armchair, ArrowRight, CalendarDays, Check, CheckCircle2, Copy, ExternalLink, FileText, Inbox, Landmark, LayoutGrid, Palette, Plus, ShieldCheck, Users, Wallet } from 'lucide-react';
import { addDays, audit, blankCells, checkGstin, inr, periodsOf, PERIOD_LABEL, rowsOfDesks, THEMES, todayIso, uid, update, useDb, type Period, type ThemeKey, isoDate } from '@cowos/proto-shared';
import { Field, Tag, useToast } from '../ui';
import { bookingsAt, mapsAt, floorsAt, productsAt, useLoc } from '../loc';
import { FrontDesk } from './Today';
import { autoLabel } from './seatmap-parts';
import { policyText } from './Policies';
import { PALETTES } from '../site/SiteBuilder';

type StepId = 'loc' | 'prod' | 'pol' | 'seat' | 'site' | 'gst' | 'rzp' | 'terms';

/** Home: today at this branch, and the go-live steps (F01) each with its own form. */
/** One line per menu section, in plain words, so a new owner knows where things live. */
const WAY = [
  { to: '/bookings', icon: <CalendarDays size={18} />, title: 'Bookings', text: 'See who is coming, approve requests, and book for walk-ins.' },
  { to: '/customers', icon: <Users size={18} />, title: 'Customers', text: 'Everyone who booked with you, with their history.' },
  { to: '/enquiries', icon: <Inbox size={18} />, title: 'Enquiries', text: 'People who asked a question or want a tour. Reply and follow up.' },
  { to: '/products', icon: <Armchair size={18} />, title: 'Workspaces', text: 'What you rent out, the prices, and the seat map.' },
  { to: '/site', icon: <Palette size={18} />, title: 'Website', text: 'Your website and booking app: colours, photos and text.' },
  { to: '/payments', icon: <Wallet size={18} />, title: 'Payments', text: 'Money from customers, invoices, reports and your Cowos plan.' },
];

export function Home() {
  const db = useDb();
  const loc = useLoc(db);
  const nav = useNavigate();
  const t = db.tenant;
  const today = todayIso();
  const here = bookingsAt(db, loc.id);
  const todays = here.filter((b) => b.date === today && b.status !== 'Cancelled');
  const products = productsAt(db, loc.id);
  const maps = mapsAt(db, loc.id);

  const sitePublished = !!t.publishedSite && JSON.stringify([t.site, t.brand]) === JSON.stringify([t.publishedSite, t.publishedBrand]);
  const steps: { id: StepId; title: string; sub: string; done: boolean }[] = [
    { id: 'loc', title: 'Branch details', sub: 'Address, hours, check-in', done: !!loc.address && !!loc.hours },
    { id: 'prod', title: 'Workspaces', sub: 'What customers can book', done: products.length > 0 && products.every((p) => periodsOf(p).length > 0) },
    { id: 'pol', title: 'Cancellation rules', sub: 'Refunds by booking length', done: products.length > 0 && products.every((p) => periodsOf(p).every((k) => p.policyByPeriod?.[k])) },
    { id: 'seat', title: 'Seat map', sub: 'Desks, cabins and rooms', done: maps.some((m) => m.publishedAt) },
    { id: 'site', title: t.siteMode === 'bookingOnly' ? 'Booking app' : 'Website', sub: !t.siteMode ? 'Website or booking app only' : t.siteMode === 'bookingOnly' ? 'Colours, link for your site, publish' : 'Colours, theme, publish', done: !!t.siteMode && sitePublished },
    { id: 'gst', title: 'GST number', sub: 'For your tax invoices', done: t.gstin.status === 'Verified' },
    { id: 'rzp', title: 'Get paid', sub: 'Connect your Razorpay account', done: t.razorpay.kyc === 'Verified' || !!t.razorpay.connectedVia },
    { id: 'terms', title: 'Go live', sub: 'Accept the terms', done: t.termsAccepted },
  ];
  const done = steps.filter((s) => s.done).length;
  const [open, setOpen] = useState<StepId>(steps.find((s) => !s.done)?.id ?? 'loc');
  const [showSetup, setShowSetup] = useState(done < steps.length);
  const idx = steps.findIndex((s) => s.id === open);
  const next = () => { const n = steps.slice(idx + 1).find((s) => !s.done) ?? steps.find((s) => !s.done); if (n) setOpen(n.id); };

  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const month = today.slice(0, 7);
  const revenue = here.filter((b) => b.date.startsWith(month) && b.status !== 'Cancelled').reduce((n, b) => n + b.amount, 0);
  const deskSeats = maps.flatMap((m) => m.publishedCells ?? []).filter((c) => c.kind === 'desk' && !c.outOfService).length;
  const desksBooked = todays.filter((b) => db.products.find((p) => p.id === b.productId)?.type === 'Hot desk').length;
  const week = Array.from({ length: 7 }, (_, i) => {
    const iso = addDays(today, i);
    return { iso, label: isoDate(iso).toLocaleDateString('en-IN', { weekday: 'short' }), n: here.filter((b) => b.date === iso && b.status !== 'Cancelled').length };
  });
  const maxN = Math.max(1, ...week.map((d) => d.n));
  const activity = here.flatMap((b) => b.events.map((e) => ({ at: e.at, text: `${db.customers.find((c) => c.id === b.customerId)?.name}: ${e.text}` }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);

  return (
    <>
      <div className="hello">
        <div>
          <div className="eyebrow">{loc.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1>{hello}, {db.staff[0]?.name.split(' ')[0] ?? 'there'}</h1>
          <p className="muted" style={{ margin: 0 }}>{todays.length ? `${todays.length} bookings today, ${todays.filter((b) => b.status === 'Checked in').length} checked in so far.` : 'No bookings today yet.'}</p>
        </div>
        <div className="row">
          {!showSetup && done < steps.length && <button className="btn" onClick={() => setShowSetup(true)}>Finish setting up · {done}/{steps.length}</button>}
          <Link className="btn primary" to="/bookings/new"><Plus size={18} />New booking</Link>
        </div>
      </div>

      {showSetup && (
        <section className="setup" aria-label="Finish setting up">
          <div className="setup-side">
            <div className="setup-top">
              <div>
                <h2>{done === steps.length ? 'You are live' : 'Finish setting up'}</h2>
                <p className="muted small" style={{ margin: 0 }}>{done} of {steps.length} done. Pick a step to open its form.</p>
              </div>
              <div className="setup-meter"><div className="progress" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={steps.length}><i style={{ width: `${(done / steps.length) * 100}%` }} /></div><b>{Math.round((done / steps.length) * 100)}%</b></div>
              {done === steps.length && <button className="btn sm ghost" onClick={() => setShowSetup(false)}>Hide</button>}
            </div>
            <ol className="steps">
              {steps.map((s, i) => (
                <li key={s.id}>
                  <button className={open === s.id ? 'on' : ''} onClick={() => setOpen(s.id)} aria-current={open === s.id ? 'step' : undefined} title={s.done ? 'Done, you can still edit' : s.sub}>
                    <span className={`num ${s.done ? 'done' : open === s.id ? 'cur' : ''}`}>{s.done ? <Check size={14} /> : i + 1}</span>
                    <span className="st-t">{s.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="setup-body" key={open + loc.id}>
            {open === 'loc' && <StepLocation onNext={next} />}
            {open === 'prod' && <StepProducts onNext={next} />}
            {open === 'pol' && <StepPolicies onNext={next} />}
            {open === 'seat' && <StepSeatMap onNext={next} />}
            {open === 'site' && <StepSite onNext={next} />}
            {open === 'gst' && <StepGst onNext={next} />}
            {open === 'rzp' && <StepKyc />}
            {open === 'terms' && <StepTerms onNext={next} />}
          </div>
        </section>
      )}

      <section className="waymap" aria-label="Find your way around">
        <div className="section-h" style={{ marginTop: 0 }}><h2>Find your way around</h2><span className="small muted">What each part of the menu is for</span></div>
        <div className="waygrid">
          {WAY.map((w) => (
            <Link key={w.to} to={w.to} className="way">
              <span className="way-ic">{w.icon}</span>
              <span><b>{w.title}</b><span>{w.text}</span></span>
              <ArrowRight size={16} className="way-go" />
            </Link>
          ))}
        </div>
      </section>

      <div className="statrow">
        <div className="stat"><div className="v">{todays.length}</div><div className="k">bookings today</div></div>
        <div className="stat"><div className="v">{todays.filter((b) => b.status === 'Checked in').length}</div><div className="k">checked in</div></div>
        <div className="stat"><div className="v">{deskSeats ? Math.max(0, deskSeats - desksBooked) : '—'}</div><div className="k">{deskSeats ? `desks free of ${deskSeats}` : 'no seat map yet'}</div></div>
        <div className="stat"><div className="v">{inr(revenue)}</div><div className="k">booked this month, before GST</div></div>
      </div>

      <FrontDesk />

      <div className="twocol" style={{ marginTop: 8 }}>
        <div className="panel">
          <div className="row between"><h3 style={{ margin: 0 }}>Bookings, next 7 days</h3><button className="linklike small" onClick={() => nav('/bookings?view=Calendar')}>Open calendar</button></div>
          <div className="chart" role="img" aria-label={`Bookings per day: ${week.map((d) => `${d.label} ${d.n}`).join(', ')}`}>
            {week.map((d) => <div key={d.iso} className={`bar ${d.iso === today ? 'today' : ''}`}><b>{d.n}</b><i style={{ height: `${(d.n / maxN) * 80}%` }} /><span>{d.label}</span></div>)}
          </div>
        </div>
        <div className="panel">
          <h3>Recent activity</h3>
          <ul className="feed">
            {activity.length === 0 && <li className="muted">Nothing yet.</li>}
            {activity.map((a, i) => <li key={i}><time>{a.at.slice(5, 10).split('-').reverse().join('/')}</time><span>{a.text}</span></li>)}
          </ul>
        </div>
      </div>
    </>
  );
}

/* ---------------- the step forms ---------------- */

function Head({ title, text, done }: { title: string; text: string; done: boolean }) {
  return <div className="stephead"><div><h2 style={{ marginBottom: 4 }}>{title}</h2><p>{text}</p></div>{done ? <Tag kind="ok"><Check size={13} />Done</Tag> : <Tag kind="warn">To do</Tag>}</div>;
}
function Foot({ children }: { children: ReactNode }) { return <div className="stepfoot">{children}</div>; }

function StepLocation({ onNext }: { onNext: () => void }) {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const [f, setF] = useState({ address: loc.address, city: loc.city, hours: loc.hours, phone: loc.phone, checkInWindowMins: loc.checkInWindowMins });
  const ok = f.address.trim().length > 5 && f.hours.trim().length > 3;
  return (
    <>
      <Head title={`${loc.name} branch details`} text="Shown on your website, the booking app and every desk pass." done={!!loc.address && !!loc.hours} />
      <Field label="Address"><input type="text" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
      <div className="grid2">
        <Field label="City"><input type="text" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
        <Field label="Phone for customers"><input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Opening hours" hint="For example Mon–Sat 8:00–21:00"><input type="text" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} /></Field>
        <Field label="Check-in opens" hint="How early staff can check a customer in"><select value={f.checkInWindowMins} onChange={(e) => setF({ ...f, checkInWindowMins: +e.target.value })}>{[10, 15, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes before the start</option>)}</select></Field>
      </div>
      <Foot>
        <button className="btn primary" disabled={!ok} onClick={() => { update((d) => { Object.assign(d.locations.find((l) => l.id === loc.id)!, f); }); toast('Branch details saved'); onNext(); }}>Save and continue <ArrowRight size={16} /></button>
        <Link className="btn ghost" to="/settings">Holidays and self check-in</Link>
      </Foot>
    </>
  );
}

function StepProducts({ onNext }: { onNext: () => void }) {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const products = productsAt(db, loc.id);
  const cols: Period[] = ['hour', 'day', 'week', 'month'];
  const setPrice = (id: string, k: Period, v: string) => update((d) => { const p = d.products.find((x) => x.id === id)!; p.prices[k] = v === '' ? undefined : Math.max(0, +v); });
  const add = (name: string, type: 'Hot desk' | 'Meeting room' | 'Private cabin', prices: Partial<Record<Period, number>>) => update((d) => {
    d.products.push({ id: uid('p'), locationId: loc.id, name, type, description: '', mode: 'Instant', visibility: 'Public', seatChoice: 'Off', capacity: 1, prices, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: d.policies[0].id });
  });
  return (
    <>
      <Head title="Workspaces and prices" text="Type a price for each way you sell a workspace. Leave a box empty if you don't sell it that way. Prices are before GST." done={products.length > 0 && products.every((p) => periodsOf(p).length > 0)} />
      {products.length === 0 ? (
        <div className="opts" style={{ marginBottom: 12 }}>
          <button className="opt" onClick={() => add('Hot desk day pass', 'Hot desk', { day: 400 })}><span className="opt-h">Hot desks</span><p>Any free desk by the day. Starts at ₹400.</p></button>
          <button className="opt" onClick={() => add('Meeting room', 'Meeting room', { hour: 600 })}><span className="opt-h">Meeting room</span><p>By the hour. Starts at ₹600.</p></button>
          <button className="opt" onClick={() => add('Private cabin', 'Private cabin', { month: 30000 })}><span className="opt-h">Private cabin</span><p>By the month. Starts at ₹30,000.</p></button>
        </div>
      ) : (
        <div className="list" style={{ overflowX: 'auto' }}>
          <table className="ptable">
            <thead><tr><th>Workspace</th>{cols.map((k) => <th key={k} className="num">Per {PERIOD_LABEL[k]} (₹)</th>)}</tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.name}</b><div className="small muted">{p.type}</div></td>
                  {cols.map((k) => <td key={k}><input type="number" min={0} aria-label={`${p.name} per ${PERIOD_LABEL[k]}`} placeholder="—" value={p.prices[k] ?? ''} onChange={(e) => setPrice(p.id, k, e.target.value)} style={{ textAlign: 'right' }} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Foot>
        <button className="btn primary" disabled={products.length === 0} onClick={() => { toast('Prices saved. New prices apply to new bookings only.'); onNext(); }}>Save and continue <ArrowRight size={16} /></button>
        <Link className="btn ghost" to="/products">Photos, desk types and more</Link>
      </Foot>
    </>
  );
}

function StepPolicies({ onNext }: { onNext: () => void }) {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const products = productsAt(db, loc.id);
  const sold = (['hour', 'halfDay', 'day', 'week', 'month'] as Period[]).filter((k) => products.some((p) => p.prices[k] != null));
  const current = (k: Period) => { const ids = new Set(products.filter((p) => p.prices[k] != null).map((p) => p.policyByPeriod?.[k] ?? '')); return ids.size === 1 ? [...ids][0] : ''; };
  const setFor = (k: Period, polId: string) => update((d) => { d.products.filter((p) => p.locationId === loc.id && p.prices[k] != null).forEach((p) => { p.policyByPeriod = { ...p.policyByPeriod, [k]: polId }; }); });
  return (
    <>
      <Head title="Cancellation rules by booking length" text="A one-hour room and a monthly cabin need different rules. Pick one for each length you sell; it applies to every workspace of that length at this branch." done={products.length > 0 && products.every((p) => periodsOf(p).every((k) => p.policyByPeriod?.[k]))} />
      {sold.length === 0 && <p className="muted">Set prices first; then you can choose rules here.</p>}
      {sold.map((k) => {
        const pol = db.policies.find((x) => x.id === current(k));
        return (
          <div className="rule" key={k}>
            <b style={{ width: 120 }}>{k === 'hour' ? 'Hourly' : k === 'halfDay' ? 'Half day' : k === 'day' ? 'Daily' : k === 'week' ? 'Weekly' : 'Monthly'}</b>
            <select style={{ width: 220 }} value={current(k)} onChange={(e) => setFor(k, e.target.value)} aria-label={`Rule for ${PERIOD_LABEL[k]} bookings`}>
              <option value="" disabled>{current(k) === '' && products.some((p) => p.policyByPeriod?.[k]) ? 'Mixed' : 'Choose a rule'}</option>
              {db.policies.map((p) => <option key={p.id} value={p.id}>{p.name}{p.bestFor ? ` · ${p.bestFor}` : ''}</option>)}
            </select>
            <span className="small muted" style={{ flex: 1, minWidth: 220 }}>{pol ? policyText(pol) : '—'}</span>
          </div>
        );
      })}
      <Foot>
        <button className="btn primary" onClick={() => { toast('Cancellation rules saved'); onNext(); }}>Save and continue <ArrowRight size={16} /></button>
        <Link className="btn ghost" to="/policies">Edit the rules</Link>
      </Foot>
    </>
  );
}

function StepSeatMap({ onNext }: { onNext: () => void }) {
  const db = useDb();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLoc(db);
  const maps = mapsAt(db, loc.id);
  const floors = floorsAt(db, loc.id);
  const [tpl, setTpl] = useState<'rows' | 'blank'>('rows');
  const desks = productsAt(db, loc.id).find((p) => p.type === 'Hot desk' || p.type === 'Dedicated desk');
  function create() {
    const id = uid('map');
    update((d) => {
      let floor = d.floors.find((f) => f.locationId === loc.id);
      if (!floor) { floor = { id: uid('fl'), locationId: loc.id, name: 'Ground floor', planOpacity: 0.4 }; d.floors.push(floor); }
      const r = tpl === 'rows' ? 7 : 8, c = tpl === 'rows' ? 8 : 10;
      const cells = tpl === 'rows' ? autoLabel(rowsOfDesks(r, c, desks?.id).map((x) => ({ ...x, label: undefined })), c, new Set()) : blankCells(r, c);
      d.maps.push({ id, floorId: floor.id, name: `${floor.name} · Main`, rows: r, cols: c, cells });
    });
    toast('Map created as a draft. Paint it, then publish.');
    nav('/seat-maps');
  }
  return (
    <>
      <Head title="Seat map" text="Customers pick their desk, cabin or room from this map, like choosing a seat at the cinema." done={maps.some((m) => m.publishedAt)} />
      {maps.length > 0 ? (
        <div className="list">
          {maps.map((m) => (
            <div className="lrow" key={m.id}>
              <LayoutGrid size={20} />
              <div className="grow"><div className="t">{m.name}</div><div className="s">{(m.publishedCells ?? m.cells).filter((c) => c.kind === 'desk').length} desks · {new Set((m.publishedCells ?? m.cells).filter((c) => c.blockId).map((c) => c.blockId)).size} cabins and rooms</div></div>
              {m.publishedAt ? <Tag kind="ok">Live</Tag> : <Tag kind="warn">Draft</Tag>}
              <Link className="btn sm" to="/seat-maps">Open builder</Link>
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="label" style={{ marginBottom: 8 }}>Start from {floors.length ? floors[0].name.toLowerCase() : 'a new floor'}</p>
          <div className="opts">
            <button className={`opt ${tpl === 'rows' ? 'on' : ''}`} onClick={() => setTpl('rows')}><span className="opt-h">Rows of desks</span><p>Desk rows with an aisle. Move and add cabins after.</p></button>
            <button className={`opt ${tpl === 'blank' ? 'on' : ''}`} onClick={() => setTpl('blank')}><span className="opt-h">Blank grid</span><p>Paint everything yourself, or trace a floor plan.</p></button>
          </div>
        </>
      )}
      <Foot>
        {maps.length === 0 ? <button className="btn primary" onClick={create}>Create map <ArrowRight size={16} /></button> : <button className="btn primary" onClick={onNext}>Continue <ArrowRight size={16} /></button>}
      </Foot>
    </>
  );
}

function StepSite({ onNext }: { onNext: () => void }) {
  const db = useDb();
  const toast = useToast();
  const { brand, site } = db.tenant;
  const mode = db.tenant.siteMode;
  const only = mode === 'bookingOnly';
  const live = !!mode && !!db.tenant.publishedSite && JSON.stringify([site, brand]) === JSON.stringify([db.tenant.publishedSite, db.tenant.publishedBrand]);
  const slug = db.tenant.domain.slug;
  const bookingUrl = `https://${slug}.booking.scrimpifysoftware.com`;
  const snippet = `<a href="${bookingUrl}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:${brand.primary};color:#fff;font-weight:600;text-decoration:none">Book now</a>`;
  const choose = (m: 'full' | 'bookingOnly') => update((d) => { d.tenant.siteMode = m; });
  // FR-TA-006 (OQ74): the first question of this step, changeable at any time without losing anything
  const modes: [typeof mode, string, string][] = [
    ['full', 'A website and a booking app', 'We build your website from a theme, and customers book from it.'],
    ['bookingOnly', 'Booking app only', 'I already have a website. Give me a booking app and a Book now button for my site.'],
  ];
  if (!mode) return (
    <>
      <Head title="Do you need a website?" text="Choose what Cowos makes for you. You can switch at any time in Website, and nothing is lost." done={false} />
      <div className="list" role="radiogroup" aria-label="What do you need">
        {modes.map(([k, title, text]) => (
          <button key={k} role="radio" aria-checked={false} className="lrow click" style={{ width: '100%', textAlign: 'left', background: 'none', border: 0, font: 'inherit' }} onClick={() => choose(k!)}>
            <span className="grow"><span className="t">{title}</span><br /><span className="s">{text}</span></span><ArrowRight size={16} />
          </button>
        ))}
      </div>
    </>
  );
  return (
    <>
      <Head title={only ? 'Booking app' : 'Website and booking app'} text={only ? 'Pick your colours, then put the Book now button on your own website. Publishing updates the booking app.' : 'Pick a colour palette and a theme. One publish updates both apps. Everything else can be changed later in the builder.'} done={live} />
      <p className="small muted" style={{ marginTop: -4 }}>{only ? 'Booking app only.' : 'Website and booking app.'} <button className="linklike" onClick={() => choose(only ? 'full' : 'bookingOnly')}>{only ? 'I want a website too' : 'I already have a website'}</button></p>
      <p className="label" style={{ marginBottom: 8 }}>Colours</p>
      <div className="palettes" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', marginBottom: 18 }}>
        {PALETTES.map((p) => (
          <button key={p.name} className={`palette ${brand.primary === p.primary ? 'on' : ''}`} onClick={() => update((d) => { Object.assign(d.tenant.brand, { primary: p.primary, secondary: p.secondary, accent: p.accent, background: p.background }); })}>
            <span className="swatches"><i style={{ background: p.primary }} /><i style={{ background: p.secondary }} /><i style={{ background: p.accent }} /><i style={{ background: p.background, borderLeft: '1px solid #eee' }} /></span>{p.name}
          </button>
        ))}
      </div>
      {only ? (
        <>
          <p className="label" style={{ marginBottom: 8 }}>Add booking to your website</p>
          <p className="small muted" style={{ marginTop: 0 }}>Your booking app: <span className="mono">{bookingUrl}</span>. Link to it from your site, or paste this Book now button into your site's HTML.</p>
          <textarea readOnly className="mono" rows={3} value={snippet} aria-label="Book now button code" style={{ fontSize: '.75rem' }} />
          <div className="row" style={{ marginTop: 8, gap: 8 }}>
            <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(snippet).catch(() => {}); toast('Button code copied'); }}><Copy size={14} /> Copy button code</button>
            <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(bookingUrl).catch(() => {}); toast('Booking link copied'); }}><Copy size={14} /> Copy link</button>
          </div>
        </>
      ) : (
        <>
          <p className="label" style={{ marginBottom: 8 }}>Theme</p>
          <div className="row" style={{ gap: 8 }}>
            {(Object.keys(THEMES) as ThemeKey[]).map((k) => <button key={k} className={`chip ${site.theme === k ? 'on' : ''}`} onClick={() => update((d) => { d.tenant.site.theme = k; })}>{THEMES[k].name}</button>)}
          </div>
        </>
      )}
      <Foot>
        <button className="btn primary" disabled={live} onClick={() => {
          update((d) => { const tt = d.tenant; tt.publishedBrand = structuredClone(tt.brand); tt.publishedSite = structuredClone(tt.site); const id = 'v' + (Math.max(9, ...tt.versions.map((v) => Number(v.id.slice(1)) || 0)) + 1); tt.versions.unshift({ id, label: id, at: new Date().toISOString().slice(0, 16), by: d.staff[0]?.name ?? 'Owner', note: 'Published from setup', snapshot: { brand: structuredClone(tt.brand), site: structuredClone(tt.site) } }); audit(d, 'Publish', `Published ${id}`); });
          toast(only ? 'Published: booking app updated' : 'Published: website and booking app updated'); onNext();
        }}>{live ? 'Published' : only ? 'Publish the booking app' : 'Publish both apps'}</button>
        {!only && <Link className="btn ghost" to="/site">Open the website builder <ExternalLink size={15} /></Link>}
      </Foot>
    </>
  );
}

function StepGst({ onNext }: { onNext: () => void }) {
  const db = useDb();
  const toast = useToast();
  const t = db.tenant;
  const [v, setV] = useState(t.gstin.value);
  const [legal, setLegal] = useState(t.profile.legalName);
  const g = v ? checkGstin(v) : null;
  return (
    <>
      <Head title="GSTIN" text="Printed on every tax invoice. We check the format and read your state and PAN from it." done={t.gstin.status === 'Verified'} />
      <div className="grid2">
        <Field label="GSTIN" error={v && g && !g.ok ? g.error : undefined} hint={g?.ok ? `State: ${g.state} · PAN: ${g.pan}` : '15 characters, like 36AABCB1234F1Z9'}>
          <input type="text" className="mono" maxLength={15} value={v} onChange={(e) => setV(e.target.value.toUpperCase())} />
        </Field>
        <Field label="Legal name" hint="As on your GST certificate"><input type="text" value={legal} onChange={(e) => setLegal(e.target.value)} /></Field>
      </div>
      <Foot>
        <button className="btn primary" disabled={!g?.ok} onClick={() => { update((d) => { d.tenant.gstin = { value: v, status: 'Verified' }; d.tenant.profile.legalName = legal; }); toast('GSTIN verified'); onNext(); }}><ShieldCheck size={16} />Verify and continue</button>
        <Link className="btn ghost" to="/settings">Not GST registered?</Link>
      </Foot>
    </>
  );
}

function StepKyc() {
  const db = useDb();
  const r = db.tenant.razorpay;
  return (
    <>
      <Head title="Connect Razorpay" text="Customers pay into your own Razorpay account, so the money goes to your bank, not to Cowos. Sign in to an account you already have, paste its API keys, or create one here. Until then the booking app runs in test mode." done={r.kyc === 'Verified' || !!r.connectedVia} />
      <div className="grid2" style={{ marginBottom: 6 }}>
        <div className="card soft pad"><b>No Razorpay account yet? Have these ready</b><ul className="ticks small">{['PAN of the business and of one director or owner', 'Bank account number and IFSC', 'GST certificate or shop licence', 'Aadhaar of the signatory (OTP)'].map((x) => <li key={x}><Check size={15} />{x}</li>)}</ul></div>
        <div className="card soft pad"><b>What happens</b><p className="small muted" style={{ marginTop: 8 }}>About 10 minutes to fill in. Razorpay usually verifies within 2 working days. We tell you by email and WhatsApp, and live payments switch on by themselves.</p><p className="small" style={{ margin: 0 }}>Status: <Tag kind={r.mode === 'Live' ? 'ok' : 'warn'}>{r.mode === 'Live' ? 'Connected · live payments on' : r.connectedVia ? 'Connected · test keys' : r.kyc === 'Under review' ? 'Razorpay is checking · test mode' : 'Not connected · test mode'}</Tag></p></div>
      </div>
      <Foot>
        <Link className="btn primary" to="/payments"><Landmark size={16} />{r.kyc === 'Verified' || r.connectedVia ? 'See your Razorpay account' : 'Connect Razorpay'}</Link>
      </Foot>
    </>
  );
}

function StepTerms({ onNext }: { onNext: () => void }) {
  const db = useDb();
  const toast = useToast();
  const [ok, setOk] = useState(db.tenant.termsAccepted);
  return (
    <>
      <Head title="Accept the terms" text="The agreement between your business and Cowos for using Cowos." done={db.tenant.termsAccepted} />
      <div className="card soft pad" style={{ marginBottom: 12 }}>
        <div className="row" style={{ marginBottom: 8 }}><FileText size={18} /><b>Cowos platform terms, version 3 (summary)</b></div>
        <ul className="ticks small">
          {['Cowos takes 0% of your booking revenue. You set your own prices and discount codes.', 'You pay Cowos by the plan you choose; switching applies from the next 1st.', 'Your customers’ data is yours. Cowos processes it only to run your apps.', 'Either side can end the agreement with 30 days’ notice.'].map((x) => <li key={x}><Check size={15} />{x}</li>)}
        </ul>
      </div>
      <label className="row" style={{ gap: 10 }}><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />I have read and accept the Cowos platform terms for {db.tenant.profile.legalName}</label>
      <Foot>
        <button className="btn primary" disabled={!ok || db.tenant.termsAccepted} onClick={() => { update((d) => { d.tenant.termsAccepted = true; }); toast('Terms accepted'); onNext(); }}><CheckCircle2 size={16} />{db.tenant.termsAccepted ? 'Accepted' : 'Accept terms'}</button>
      </Foot>
    </>
  );
}
