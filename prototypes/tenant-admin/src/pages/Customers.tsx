import { useRef, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Download, Plus, Upload } from 'lucide-react';
import { addDays, audit, checkGstin, inr, niceDate, todayIso, uid, update, useDb, validIndianPhone } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Tabs, Tag, useToast } from '../ui';
import { CustomerNew } from './CustomerNew';
import { CustomerProfile } from './CustomerProfile';

export function Customers() {
  return (
    <Routes>
      <Route index element={<List />} />
      <Route path="new" element={<CustomerNew />} />
      <Route path=":id/*" element={<CustomerProfile />} />
    </Routes>
  );
}

const csvCell = (v: unknown) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function download(name: string, rows: unknown[][]) {
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cur = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); if (row.some((x) => x.trim())) rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
const digits = (p: string) => p.replace(/\D/g, '').slice(-10);

function List() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('People');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  const [imp, setImp] = useState(false);
  const today = todayIso();
  const lastVisit = (id: string) => db.bookings.filter((b) => b.customerId === id && ['Checked in', 'Completed'].includes(b.status)).map((b) => b.date).sort().pop();
  const nextVisit = (id: string) => db.bookings.filter((b) => b.customerId === id && b.date >= today && ['Confirmed', 'Pending', 'Awaiting payment'].includes(b.status)).map((b) => b.date).sort()[0];
  const hasActive = (id: string) => db.bookings.some((b) => b.customerId === id && b.date >= today && ['Confirmed', 'Pending', 'Awaiting payment', 'Checked in'].includes(b.status));
  const spent = (id: string) => db.bookings.filter((b) => b.customerId === id && b.status !== 'Cancelled').reduce((s, b) => s + b.amount + b.gst, 0);
  const rows = db.customers
    .filter((c) => !c.erased)
    .filter((c) => !q || [c.name, c.phone, c.email, c.company ?? ''].some((v) => v.toLowerCase().includes(q.toLowerCase())))
    .filter((c) => filter === 'All' || (filter === 'Active booking' ? hasActive(c.id) : filter === 'Company' ? !!c.companyId : filter === 'Visited in 30 days' ? (lastVisit(c.id) ?? '') >= addDays(today, -30) : !hasActive(c.id)));

  function exportCsv() {
    download('customers.csv', [['Name', 'Phone', 'Email', 'Company', 'Customer since', 'Bookings', 'Spent incl. GST', 'Marketing consent'],
      ...rows.map((c) => [c.name, c.phone, c.email, c.company ?? '', c.joined, db.bookings.filter((b) => b.customerId === c.id).length, spent(c.id), c.consent.marketing ? 'Yes' : 'No'])]);
    toast(`${rows.length} customers exported.`);
  }

  return (
    <Page title="Customers" help={["Anyone who books or contacts you is added here on their own.","Open a customer to see their bookings, payments and notes.","Companies groups people from the same company, so you can bill them together."]} sub="Everyone who has booked or enquired." feat="F08 customers, companies, import and export (FR-TA-110, 111, 114, 115)"
      actions={<>
        <button className="btn" onClick={() => setImp(true)}><Upload size={16} /> Import CSV</button>
        <button className="btn" onClick={exportCsv}><Download size={16} /> Export</button>
        <Link className="btn primary" to="/customers/new"><Plus size={16} /> Add customer</Link>
      </>}>
      <Tabs tabs={['People', 'Companies']} value={tab} onChange={setTab} />
      {tab === 'People' ? (
        <>
          <div className="row" style={{ gap: 8, marginBottom: 12 }}>
            <div className="field" style={{ flex: '1 1 260px', maxWidth: 360, margin: 0 }}><input type="search" placeholder="Search name, phone, email or company" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" /></div>
            <div className="chips" role="group" aria-label="Show" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {([['All', 'Everyone'], ['Active booking', 'Coming in soon'], ['Visited in 30 days', 'Came in the last 30 days'], ['No active booking', 'Nothing booked'], ['Company', 'From a company']] as const).map(([k, l]) => <button key={k} className={`btn sm ${filter === k ? 'primary' : ''}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>)}
            </div>
          </div>
          <div className="list">
            {rows.length === 0 && <Empty>No customers match.</Empty>}
            {rows.map((x) => (
              <Link to={`/customers/${x.id}`} className="lrow click" key={x.id} style={{ color: 'inherit', textDecoration: 'none' }}>
                <span className="avatar" style={{ background: 'var(--primary-tint)', color: 'var(--primary)' }}>{x.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                <div className="grow"><div className="t">{x.name}</div><div className="s">{x.company ? `${x.company} · ` : ''}{x.phone}{lastVisit(x.id) ? ` · last visit ${niceDate(lastVisit(x.id)!)}` : ''}</div></div>
                <span className="small hide-sm" style={{ width: 140, textAlign: 'right' }}>{nextVisit(x.id) ? <>Next visit <b>{nextVisit(x.id) === today ? 'today' : niceDate(nextVisit(x.id)!)}</b></> : <span className="muted">Nothing booked</span>}</span>
                <span style={{ width: 120, textAlign: 'right' }}><b className="money">{inr(spent(x.id))}</b><div className="small muted">{db.bookings.filter((b) => b.customerId === x.id).length} {db.bookings.filter((b) => b.customerId === x.id).length === 1 ? 'booking' : 'bookings'}</div></span>
              </Link>
            ))}
          </div>
        </>
      ) : <Companies />}
      {imp && <ImportDialog onClose={() => setImp(false)} />}
    </Page>
  );
}

function Companies() {
  const db = useDb();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', gstin: '', billingAddress: '', adminContact: '' });
  const g = f.gstin ? checkGstin(f.gstin) : null;
  const ok = f.name.trim().length > 1 && (!g || g.ok) && f.billingAddress.trim().length > 4;
  return (
    <>
      <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 8 }}><button className="btn" onClick={() => setOpen(true)}><Plus size={16} /> Add company</button></div>
      <div className="list">
        {db.companies.map((c) => (
          <div className="lrow" key={c.id}>
            <div className="grow"><div className="t">{c.name} {c.gstin ? <Tag kind="ok">GSTIN</Tag> : <Tag>No GSTIN</Tag>}</div><div className="s">{c.billingAddress}{c.gstin ? ` · ${c.gstin}` : ''} · admin {c.adminContact}</div></div>
            <span className="small muted">{db.customers.filter((x) => x.companyId === c.id).length} members</span>
          </div>
        ))}
      </div>
      <p className="hint">Bookings by a company's members can bill to the company. With a GSTIN the invoice is a B2B invoice.</p>
      {open && (
        <Dialog title="Add company" onClose={() => setOpen(false)}>
          <Field label="Company name"><input type="text" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></Field>
          <Field label="GSTIN (optional)" error={f.gstin && g && !g.ok ? g.error : undefined} hint={g?.ok ? `${g.state} · PAN ${g.pan}` : undefined}><input type="text" className="mono" maxLength={15} value={f.gstin} onChange={(e) => setF({ ...f, gstin: e.target.value.toUpperCase() })} /></Field>
          <Field label="Billing address"><input type="text" value={f.billingAddress} onChange={(e) => setF({ ...f, billingAddress: e.target.value })} /></Field>
          <Field label="Admin contact (email)"><input type="email" value={f.adminContact} onChange={(e) => setF({ ...f, adminContact: e.target.value })} /></Field>
          <button className="btn primary" disabled={!ok} onClick={() => { update((d) => { d.companies.push({ id: uid('co'), name: f.name.trim(), gstin: f.gstin || undefined, billingAddress: f.billingAddress, adminContact: f.adminContact }); }); setOpen(false); setF({ name: '', gstin: '', billingAddress: '', adminContact: '' }); toast('Company added.'); }}>Add company</button>
        </Dialog>
      )}
    </>
  );
}

const SAMPLE = 'name,phone,email,company\nAsha Menon,98450 12345,asha@example.com,Menon Design\nVikram,12345,not-an-email,\nKarthik Reddy,99890 44556,karthik.r@gmail.com,\n';

/** FR-TA-114: import with a validation report. Valid rows are imported; the rest are listed with the reason. */
function ImportDialog({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const [text, setText] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const parsed = text.trim() ? parseCsv(text) : [];
  const head = (parsed[0] ?? []).map((h) => h.trim().toLowerCase());
  const col = (n: string) => head.indexOf(n);
  const body = parsed.slice(1);
  const seen = new Set(db.customers.map((c) => digits(c.phone)));
  const report = body.map((r, i) => {
    const name = (r[col('name')] ?? '').trim(); const phone = (r[col('phone')] ?? '').trim(); const email = (r[col('email')] ?? '').trim(); const company = (r[col('company')] ?? '').trim();
    let why = '';
    if (name.length < 2) why = 'Name is missing.';
    else if (!validIndianPhone(phone)) why = 'Phone is not a valid Indian mobile number.';
    else if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) why = 'Email is not valid.';
    else if (seen.has(digits(phone))) why = 'A customer with this phone already exists.';
    if (!why) seen.add(digits(phone));
    return { line: i + 2, name, phone, email, company, why };
  });
  const good = report.filter((r) => !r.why);
  const missingCols = parsed.length > 0 && (col('name') < 0 || col('phone') < 0);

  function run() {
    update((d) => {
      good.forEach((r) => d.customers.push({ id: uid('c'), name: r.name, phone: r.phone, email: r.email, company: r.company || undefined, joined: todayIso(), notes: '', consent: { marketing: false, whatsapp: false, at: todayIso(), via: 'CSV import' } }));
      audit(d, 'Staff', `Imported ${good.length} customers from CSV`);
    });
    toast(`${good.length} customers imported. Imported people have no marketing consent.`);
    onClose();
  }
  return (
    <Dialog title="Import customers" onClose={onClose}>
      <p className="muted small">A CSV with the columns <span className="mono">name, phone, email, company</span>. Name and phone are needed.</p>
      <div className="row" style={{ gap: 8 }}>
        <button className="btn sm" onClick={() => file.current?.click()}>Choose a file</button>
        <button className="btn sm" onClick={() => setText(SAMPLE)}>Use a sample</button>
        <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); }} />
      </div>
      <textarea rows={5} style={{ width: '100%', marginTop: 8 }} aria-label="CSV text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Or paste CSV here" />
      {missingCols && <p className="small" style={{ color: 'var(--error)' }}>The first row must have the columns name and phone.</p>}
      {!missingCols && body.length > 0 && (
        <>
          <p><b>{good.length}</b> ready to import, <b>{report.length - good.length}</b> skipped.</p>
          {report.filter((r) => r.why).map((r) => <p key={r.line} className="small" style={{ margin: '2px 0', color: 'var(--warning)' }}>Line {r.line}{r.name ? ` (${r.name})` : ''}: {r.why}</p>)}
        </>
      )}
      <div className="row" style={{ marginTop: 12 }}><button className="btn primary" disabled={missingCols || good.length === 0} onClick={run}>Import {good.length || ''} customers</button><button className="btn" onClick={onClose}>Cancel</button></div>
    </Dialog>
  );
}
