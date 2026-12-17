import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ShieldCheck } from 'lucide-react';
import { addDays, audit, checkGstin, checkPan, niceDate, todayIso, update, useDb, type BusinessProfile, type InvoiceSettings } from '@cowos/proto-shared';
import { Field, Page, Switch, Tabs, Tag, useToast } from '../ui';
import { setAuth, useAuth } from '../auth';
import { download } from './Customers';
import { useLoc, useLocationId } from '../loc';

const TABS = ['Business and invoices', 'This branch', 'Security and data'];

/** Settings: business profile (FR-TA-003), location (FR-TA-060), invoice settings (FR-TA-135), security (FR-TA-007), data (FR-TA-115, 116), plan and hosting (FR-TA-185). */
export function SettingsPage() {
  const [tab, setTab] = useState(TABS[0]);
  const locId = useLocationId();
  return (
    <Page title="Settings" help={["Business and invoices: your name, GSTIN, address and bank details, as printed on invoices.","This branch: address, opening hours, holidays and check-in.","Security and data: two-step sign-in, exports and customer data requests."]} sub="Set these once. Most owners rarely come back here." feat="F02 business profile, F05 location, F09 invoice settings, F08 data requests, F14 dedicated hosting">
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === TABS[0] && <div style={{ display: 'grid', gap: 16, maxWidth: 720 }}><Business /><InvoiceTab /></div>}
      {tab === TABS[1] && <LocationTab key={locId} />}
      {tab === TABS[2] && <div style={{ display: 'grid', gap: 16 }}><Security /><DataTab /><PlanHosting /></div>}
    </Page>
  );
}

function Business() {
  const db = useDb();
  const toast = useToast();
  const t = db.tenant;
  const [p, setP] = useState<BusinessProfile>(t.profile);
  const [gstin, setGstin] = useState(t.gstin.value);
  const g = p.gstRegistered && gstin ? checkGstin(gstin) : null;
  const panOk = p.gstRegistered ? true : checkPan(p.pan);
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.contactEmail);
  const ok = p.legalName.trim().length > 2 && p.address.trim().length > 5 && emailOk && (p.gstRegistered ? !!g?.ok : panOk);
  const dirty = JSON.stringify([p, gstin]) !== JSON.stringify([t.profile, t.gstin.value]);
  const set = (k: keyof BusinessProfile, v: string | boolean) => setP({ ...p, [k]: v });

  function save() {
    update((d) => {
      d.tenant.profile = { ...p, pan: p.gstRegistered && g?.pan ? g.pan : p.pan.toUpperCase() };
      d.tenant.gstin = p.gstRegistered ? { value: gstin, status: 'Verified' } : { value: '', status: 'Pending' };
      d.tenant.brand.name = p.tradeName || d.tenant.brand.name;
      audit(d, 'Policy', 'Changed business details');
    });
    toast('Business details saved. New invoices use them.');
  }
  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ marginTop: 0 }}>Your business</h3>
      <div className="grid2">
        <Field label="Legal name" hint="As on your GST or PAN record"><input type="text" value={p.legalName} onChange={(e) => set('legalName', e.target.value)} /></Field>
        <Field label="Trade name" hint="Shown to customers"><input type="text" value={p.tradeName} onChange={(e) => set('tradeName', e.target.value)} /></Field>
      </div>
      <label className="row" style={{ gap: 8, margin: '4px 0 12px' }}><input type="checkbox" checked={!p.gstRegistered} onChange={(e) => set('gstRegistered', !e.target.checked)} /> I am not GST registered (invoices become bills of supply, with no tax lines)</label>
      {p.gstRegistered ? (
        <Field label="GSTIN" error={gstin && g && !g.ok ? g.error : undefined} hint={g?.ok ? `Verified format. State: ${g.state}. PAN: ${g.pan}.` : '15 characters. State and PAN are worked out from it.'}>
          <input type="text" className="mono" maxLength={15} value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} />
        </Field>
      ) : (
        <Field label="PAN" error={p.pan && !panOk ? 'A PAN looks like AABCB1234F.' : undefined}><input type="text" className="mono" maxLength={10} value={p.pan} onChange={(e) => set('pan', e.target.value.toUpperCase())} /></Field>
      )}
      <Field label="Registered address"><input type="text" value={p.address} onChange={(e) => set('address', e.target.value)} /></Field>
      <div className="grid2">
        <Field label="Contact email" error={p.contactEmail && !emailOk ? 'Enter a valid email.' : undefined}><input type="email" value={p.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} /></Field>
        <Field label="Contact phone"><input type="tel" value={p.contactPhone} onChange={(e) => set('contactPhone', e.target.value)} /></Field>
      </div>
      <div className="row"><button className="btn primary" disabled={!ok || !dirty} onClick={save}>Save</button>{dirty && <button className="btn" onClick={() => { setP(t.profile); setGstin(t.gstin.value); }}>Undo changes</button>}</div>
    </div>
  );
}

function QrPoster({ slug }: { slug: string }) {
  const cells = Array.from({ length: 169 }, (_, i) => ((i * 7 + (i >> 3) * 3) % 5 < 2) || [0, 1, 2, 12, 13, 14].includes(i % 13) && Math.floor(i / 13) < 3);
  return (
    <div style={{ display: 'inline-block', background: '#fff', padding: 12, borderRadius: 6 }} aria-label={`Door poster QR for ${slug}`}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 8px)' }}>{cells.map((on, i) => <span key={i} style={{ width: 8, height: 8, background: on ? '#1B2A22' : '#fff' }} />)}</div>
    </div>
  );
}

function LocationTab() {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const [holiday, setHoliday] = useState({ date: addDays(todayIso(), 10), name: '' });
  const set = (fn: (l: typeof loc) => void) => update((d) => fn(d.locations.find((l) => l.id === loc.id)!));
  return (
    <div className="grid2" style={{ alignItems: 'start' }}>
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ marginTop: 0 }}>Address and hours</h3>
        <Field label="Name"><input type="text" value={loc.name} onChange={(e) => set((l) => { l.name = e.target.value; })} /></Field>
        <Field label="Address"><input type="text" value={loc.address} onChange={(e) => set((l) => { l.address = e.target.value; })} /></Field>
        <div className="grid2">
          <Field label="City"><input type="text" value={loc.city} onChange={(e) => set((l) => { l.city = e.target.value; })} /></Field>
          <Field label="Phone / WhatsApp"><input type="tel" value={loc.phone} onChange={(e) => set((l) => { l.phone = e.target.value; })} /></Field>
        </div>
        <Field label="Opening hours"><input type="text" value={loc.hours} onChange={(e) => set((l) => { l.hours = e.target.value; })} /></Field>
        <h3>Holidays</h3>
        {loc.holidays.map((h, i) => (
          <div className="row between small" key={i} style={{ padding: '4px 0' }}><span>{niceDate(h.date)} · {h.name}</span><button className="btn sm ghost" onClick={() => set((l) => { l.holidays.splice(i, 1); })}>Remove</button></div>
        ))}
        {db.bookings.some((b) => loc.holidays.some((h) => h.date === b.date) && b.status === 'Confirmed') && <div className="alert warn">Some bookings fall on a holiday. Handle them in Bookings.</div>}
        <div className="row" style={{ marginTop: 8 }}>
          <input type="date" value={holiday.date} onChange={(e) => setHoliday({ ...holiday, date: e.target.value })} style={{ maxWidth: 170 }} aria-label="Holiday date" />
          <input type="text" placeholder="Name" value={holiday.name} onChange={(e) => setHoliday({ ...holiday, name: e.target.value })} style={{ maxWidth: 170 }} aria-label="Holiday name" />
          <button className="btn" disabled={!holiday.name.trim()} onClick={() => { set((l) => { l.holidays.push(holiday); }); setHoliday({ ...holiday, name: '' }); }}>Add</button>
        </div>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ marginTop: 0 }}>Check-in</h3>
        <Field label="How early can people check in?" hint="Before the booking starts">
          <select value={loc.checkInWindowMins} onChange={(e) => set((l) => { l.checkInWindowMins = +e.target.value; })}>{[...new Set([0, 15, 30, 45, 60, 120, loc.checkInWindowMins])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{m === 0 ? 'Only from the start time' : m < 60 ? `${m} minutes before` : `${m / 60} hour${m > 60 ? 's' : ''} before`}</option>)}</select>
        </Field>
        <div className="row between"><div><b>Customers check themselves in at the door</b><div className="small muted">Print the poster; customers scan it and their phone confirms the booking.</div></div><Switch on={loc.selfCheckIn} onChange={(v) => set((l) => { l.selfCheckIn = v; })} label="Self check-in" /></div>
        {loc.selfCheckIn && (
          <div style={{ marginTop: 16 }}>
            <QrPoster slug={db.tenant.domain.slug} />
            <div className="row" style={{ marginTop: 8 }}>
              <button className="btn sm" onClick={() => toast('Poster PDF downloaded (simulated)')}>Download poster</button>
              <button className="btn sm" onClick={() => { update((d) => { audit(d, 'Policy', 'Made a new door poster. Old posters stopped working'); }); toast('New poster made. Old posters no longer work.'); }}>Make a new poster</button>
            </div>
            <p className="hint">The live door screen comes after launch.</p>
          </div>
        )}
      </div>
      {/* C39: what a customer needs on arrival; the WiFi and rules show on the pass only once checked in */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ marginTop: 0 }}>On arrival</h3>
        <Field label="Getting here and getting in" hint="Shown on the pass and the confirmation. Floor, landmarks, parking.">
          <textarea rows={3} maxLength={300} value={loc.arrival ?? ''} onChange={(e) => set((l) => { l.arrival = e.target.value || undefined; })} />
        </Field>
        <div className="row">
          <Field label="WiFi name"><input type="text" value={loc.wifi?.name ?? ''} onChange={(e) => set((l) => { l.wifi = { name: e.target.value, password: l.wifi?.password ?? '' }; })} /></Field>
          <Field label="WiFi password"><input type="text" value={loc.wifi?.password ?? ''} onChange={(e) => set((l) => { l.wifi = { name: l.wifi?.name ?? '', password: e.target.value }; })} /></Field>
        </div>
        <p className="hint">Customers see the WiFi only after they check in, never before.</p>
        <Field label="House rules" hint="One per line, up to 5. Shown after check-in.">
          <textarea rows={4} value={(loc.houseRules ?? []).join('\n')} onChange={(e) => set((l) => { l.houseRules = e.target.value.split('\n').slice(0, 5); })} />
        </Field>
      </div>
    </div>
  );
}

function InvoiceTab() {
  const db = useDb();
  const toast = useToast();
  const cur = db.tenant.invoiceSettings;
  const [s, setS] = useState<InvoiceSettings>(cur);
  const dirty = JSON.stringify(s) !== JSON.stringify(cur);
  const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(s.ifsc);
  const ok = /^[A-Z0-9]{1,6}$/.test(s.prefix) && /^\d{6}$/.test(s.sac) && (!s.ifsc || ifscOk);
  const set = (k: keyof InvoiceSettings, v: string) => setS({ ...s, [k]: v });
  const year = new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1;
  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ marginTop: 0 }}>What prints on invoices</h3>
      <div className="grid2">
        <Field label="Invoice prefix" hint={`Numbers look like ${s.prefix}/${String(year).slice(2)}-${String(year + 1).slice(2)}/0001. The series restarts every 1 April.`}><input type="text" className="mono" maxLength={6} value={s.prefix} onChange={(e) => set('prefix', e.target.value.toUpperCase())} /></Field>
        <Field label="SAC code" hint="997212 for renting of commercial space"><input type="text" className="mono" maxLength={6} value={s.sac} onChange={(e) => set('sac', e.target.value.replace(/\D/g, ''))} /></Field>
      </div>
      <span className="label">Bank details</span>
      <div className="grid2">
        <Field label="Bank"><input type="text" value={s.bankName} onChange={(e) => set('bankName', e.target.value)} /></Field>
        <Field label="Account number"><input type="text" className="mono" value={s.bankAccount} onChange={(e) => set('bankAccount', e.target.value.replace(/\D/g, ''))} /></Field>
        <Field label="IFSC" error={s.ifsc && !ifscOk ? 'An IFSC looks like HDFC0001234.' : undefined}><input type="text" className="mono" maxLength={11} value={s.ifsc} onChange={(e) => set('ifsc', e.target.value.toUpperCase())} /></Field>
      </div>
      <Field label="Footer note"><input type="text" value={s.footer} onChange={(e) => set('footer', e.target.value)} /></Field>
      <Field label="Terms on invoices"><textarea value={s.terms} onChange={(e) => set('terms', e.target.value)} /></Field>
      <div className="row"><button className="btn primary" disabled={!ok || !dirty} onClick={() => { update((d) => { d.tenant.invoiceSettings = s; audit(d, 'Policy', 'Changed invoice settings'); }); toast('Invoice settings saved. They apply to new invoices.'); }}>Save</button></div>
      <p className="hint">Changes apply to new invoices. Invoices already sent stay as they are.</p>
    </div>
  );
}

function Security() {
  const db = useDb();
  const auth = useAuth();
  const toast = useToast();
  const me = db.staff.find((s) => s.id === auth.staffId);
  if (!me) return null;
  const on = !!auth.mfa[me.id];
  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ marginTop: 0 }}><ShieldCheck size={18} style={{ verticalAlign: -3 }} /> Second step at sign-in</h3>
      <div className="row between">
        <div><b>Authenticator app code · {on ? 'On' : 'Off'}</b><div className="small muted">Asks for a 6-digit code after your password.{me.role === 'Owner' ? ' Required before you connect a payment gateway or your own domain.' : ''}</div></div>
        <Switch on={on} label="Authenticator code" onChange={(v) => { setAuth((a) => { a.mfa[me.id] = v; }); toast(v ? 'Second step is on. Next sign-in asks for a code.' : 'Second step is off.'); }} />
      </div>
      {!on && me.role === 'Owner' && <div className="alert warn" style={{ marginTop: 12 }}>You need this on before connecting Razorpay live mode or a custom domain.</div>}
      <p className="hint">Signed in as {me.name} ({me.role}). Prototype: your authenticator code is 123456.</p>
    </div>
  );
}

function DataTab() {
  const db = useDb();
  const toast = useToast();
  const name = (id: string) => db.customers.find((c) => c.id === id)?.name ?? '';
  const prod = (id: string) => db.products.find((p) => p.id === id)?.name ?? '';
  return (
    <>
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ marginTop: 0 }}>Download your data</h3>
        <p className="small muted" style={{ marginTop: 0 }}>Spreadsheet files (CSV) you can open in Excel or Google Sheets.</p>
        <div className="row">
          <button className="btn" onClick={() => { download('bookings.csv', [['Ref', 'Customer', 'Workspace', 'Seat', 'Date', 'Start', 'End', 'Amount', 'GST', 'Status', 'Source'], ...db.bookings.map((b) => [b.ref, name(b.customerId), prod(b.productId), b.seatLabel ?? '', b.date, b.start, b.end, b.amount, b.gst, b.status, b.source])]); toast('Bookings exported.'); }}><Download size={16} /> Bookings</button>
          <button className="btn" onClick={() => { download('invoices.csv', [['Number', 'Kind', 'Customer', 'Date', 'Amount', 'GST', 'Paid'], ...db.invoices.map((i) => [i.number, i.kind, name(i.customerId), i.date, i.amount, i.gst, i.paid ? 'Yes' : 'No'])]); toast('Invoices exported.'); }}><Download size={16} /> Invoices</button>
          <button className="btn" onClick={() => { download('customers.csv', [['Name', 'Phone', 'Email', 'Company'], ...db.customers.filter((c) => !c.erased).map((c) => [c.name, c.phone, c.email, c.company ?? ''])]); toast('Customers exported.'); }}><Download size={16} /> Customers</button>
        </div>
      </div>
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ marginTop: 0 }}>Customers asking about their data</h3>
        <p className="small muted" style={{ marginTop: 0 }}>Under India's data protection law (DPDP), a customer can ask for a copy of their data, a correction, or to be erased.</p>
        <div className="list">
          {db.dpdp.length === 0 && <p className="muted small">No requests.</p>}
          {db.dpdp.map((r) => (
            <Link key={r.id} to={`/customers/${r.customerId}`} className="lrow click" style={{ color: 'inherit', textDecoration: 'none' }}>
              <div className="grow"><div className="t">{r.kind} · {name(r.customerId)}</div><div className="s">Received {niceDate(r.received)} · due {niceDate(r.due)}</div></div>
              <Tag kind={r.status === 'Done' ? 'ok' : r.due < todayIso() ? 'bad' : 'warn'}>{r.status === 'Done' ? 'Done' : r.due < todayIso() ? 'Overdue' : 'Open'}</Tag>
            </Link>
          ))}
        </div>
        <p className="hint">Each request must be answered within 30 days. Open the customer to download, correct or erase their data.</p>
      </div>
    </>
  );
}

function PlanHosting() {
  const db = useDb();
  const toast = useToast();
  const t = db.tenant;
  const [note, setNote] = useState('');
  return (
    <details className="card" style={{ padding: 20 }}>
      <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Your own server (optional){t.dedicatedHosting !== 'Off' && <> · <Tag kind="warn">Requested</Tag></>}</summary>
      <p className="small muted">Most spaces never need this. A dedicated server and database just for your space, for a monthly add-on price from Cowos. Same features. Your plan is under <Link to="/billing">Your Cowos plan</Link>.</p>
      {t.dedicatedHosting === 'Off' ? (
        <>
          <Field label="Note for Cowos (optional)"><input type="text" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <button className="btn" onClick={() => { update((d) => { d.tenant.dedicatedHosting = 'Requested'; audit(d, 'Policy', 'Requested dedicated hosting', undefined, note || undefined); }); toast('Request sent to Cowos. They will contact you with a price.'); }}>Ask Cowos for a price</button>
        </>
      ) : <button className="btn sm ghost" onClick={() => update((d) => { d.tenant.dedicatedHosting = 'Off'; })}>Withdraw the request</button>}
    </details>
  );
}
