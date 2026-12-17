import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Download, Trash2 } from 'lucide-react';
import { addDays, checkGstin, resetDemoData, todayIso, uid, update, useDb, validIndianPhone } from '@cowos/proto-shared';
import { Header, Sheet, SupportLine, Tabbar, download, signOut, useBrand, useCustomer, useToast } from '../lib';

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button className="toggle" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />;
}

/** FR-BA-004, 005: profile, company, GSTIN, notification choices, and the customer's data rights (DPDP). */
export function Profile() {
  const db = useDb();
  const me = useCustomer();
  const brand = useBrand();
  const nav = useNavigate();
  const toast = useToast();
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ name: '', email: '', gstin: '', addr: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [del, setDel] = useState(false);

  if (!me) return (
    <>
      <Header />
      <main className="page">
        <h1 className="big">Profile</h1>
        <div className="card" style={{ padding: 16 }}><p style={{ marginTop: 0 }}>Sign in with your mobile number to see your profile, bookings and invoices at {brand.name}.</p><Link className="btn primary block" to="/signin?next=%2Fprofile">Sign in with mobile</Link></div>
        <ResetBox />
        <SupportLine />
      </main>
      <Tabbar active="profile" />
    </>
  );

  const company = me.companyId ? db.companies.find((c) => c.id === me.companyId) : undefined;
  const open = db.dpdp.filter((d) => d.customerId === me.id && d.status === 'Open');
  const initials = me.name.split(' ').map((x) => x[0]).join('').slice(0, 2);
  const masked = `+91 ${me.phone.replace(/\D/g, '').slice(0, 5)} •• ${me.phone.replace(/\D/g, '').slice(-3)}`;
  const set = (patch: Partial<typeof me>) => update((d) => { Object.assign(d.customers.find((c) => c.id === me.id)!, patch); });
  const setConsent = (patch: Partial<typeof me.consent>) => update((d) => { const c = d.customers.find((x) => x.id === me.id)!; c.consent = { ...c.consent, ...patch, at: todayIso(), via: 'Booking app' }; });

  function startEdit() { setF({ name: me!.name, email: me!.email, gstin: me!.gstin ?? '', addr: me!.billingAddress ?? '' }); setErr({}); setEdit(true); }
  function save() {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Enter your name.';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'That email address does not look right.';
    if (f.gstin) { const g = checkGstin(f.gstin); if (!g.ok) e.gstin = g.error ?? 'Check the GSTIN.'; }
    setErr(e);
    if (Object.keys(e).length) return;
    set({ name: f.name.trim(), email: f.email.trim(), gstin: f.gstin.trim().toUpperCase() || undefined, billingAddress: f.addr.trim() || undefined });
    setEdit(false); toast('Profile saved');
  }

  function request(kind: 'Download' | 'Erase') {
    update((d) => { d.dpdp.push({ id: uid('dp'), customerId: me!.id, kind, status: 'Open', received: todayIso(), due: addDays(todayIso(), 30) }); });
    if (kind === 'Download') {
      const mine = db.bookings.filter((b) => b.customerId === me!.id);
      download('my-data.json', JSON.stringify({ profile: { name: me!.name, phone: me!.phone, email: me!.email, company: company?.name, gstin: me!.gstin, consent: me!.consent }, bookings: mine.map((b) => ({ ref: b.ref, date: b.date, start: b.start, end: b.end, seat: b.seatLabel, status: b.status })), invoices: db.invoices.filter((i) => i.customerId === me!.id).map((i) => i.number) }, null, 2), 'application/json');
      toast(`Request sent to ${brand.name}. A copy of your data was also downloaded.`);
    } else { setDel(false); toast(`Deletion request sent to ${brand.name}. They confirm within 30 days. Tax invoices are kept as the law requires.`); }
  }

  return (
    <>
      <Header />
      <main className="page">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="avatar" aria-hidden>{initials}</span>
          <div style={{ flex: 1 }}><b style={{ fontSize: '1.25rem' }}>{me.name}</b><div className="mono muted">{masked}</div></div>
          {!edit && <button className="linkbtn" onClick={startEdit}>Edit</button>}
        </div>

        <label className="label" htmlFor="pe">Email</label>
        {edit ? <input id="pe" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-invalid={!!err.email} /> : <input id="pe" value={me.email || '—'} disabled />}
        {err.email && <div className="err">{err.email}</div>}
        {edit && <><label className="label" htmlFor="pn">Name</label><input id="pn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!err.name} />{err.name && <div className="err">{err.name}</div>}</>}

        <label className="label" htmlFor="pc">Company</label>
        <input id="pc" value={company?.name ?? me.company ?? 'None'} disabled />
        <p className="small muted" style={{ margin: '6px 0 0' }}>{company ? "You're a member. Bookings can bill to the company." : 'Ask your company admin to invite you, or add a GSTIN below to get a GST invoice.'}</p>

        <label className="label" htmlFor="pg">GSTIN for invoices</label>
        {edit ? <input id="pg" value={f.gstin} onChange={(e) => setF({ ...f, gstin: e.target.value.toUpperCase() })} placeholder="36AABCB1234F1Z5" aria-invalid={!!err.gstin} /> : <input id="pg" value={me.gstin ?? company?.gstin ?? 'Not added'} disabled />}
        {err.gstin && <div className="err">{err.gstin}</div>}
        {edit && <><label className="label" htmlFor="pa">Billing address</label><input id="pa" value={f.addr} onChange={(e) => setF({ ...f, addr: e.target.value })} /></>}
        {!edit && me.billingAddress && <p className="small muted">Billing address: {me.billingAddress}</p>}
        {edit && <div style={{ display: 'flex', gap: 8, marginTop: 14 }}><button className="btn primary" style={{ flex: 1 }} onClick={save}>Save</button><button className="btn" onClick={() => setEdit(false)}>Cancel</button></div>}

        <p className="small muted" style={{ marginTop: 16 }}>Payments, refunds, invoices and day passes are in the <Link to="/payments">Payments</Link> tab.</p>

        <h2 className="sec">Messages from {brand.name}</h2>
        <div className="list">
          <div className="lrow"><span className="grow" style={{ flex: 1 }}>Booking updates on WhatsApp</span><Switch on={me.consent.whatsapp} onChange={(v) => setConsent({ whatsapp: v })} label="Booking updates on WhatsApp" /></div>
          <div className="lrow"><span className="grow" style={{ flex: 1 }}>Invoices and receipts by email<span className="small muted" style={{ display: "block" }}>Always on, so you have them for your accounts</span></span></div>
          <div className="lrow"><span className="grow" style={{ flex: 1 }}>Offers and events</span><Switch on={me.consent.marketing} onChange={(v) => setConsent({ marketing: v })} label="Offers and events" /></div>
        </div>
        <p className="small muted">Consent saved {me.consent.at} via {me.consent.via}.</p>

        <h2 className="sec">Your data</h2>
        <div className="list">
          <button className="lrow" onClick={() => request('Download')}><Download size={20} /><span className="grow" style={{ flex: 1 }}>Download my data</span><ChevronRight size={18} /></button>
          <button className="lrow" style={{ color: 'var(--bad)' }} onClick={() => setDel(true)}><Trash2 size={20} /><span className="grow" style={{ flex: 1 }}>Delete my account</span><ChevronRight size={18} /></button>
        </div>
        {open.length > 0 && <p className="small muted">Open requests with {brand.name}: {open.map((d) => `${d.kind === 'Erase' ? 'Delete account' : 'Data copy'} (due ${d.due})`).join(', ')}.</p>}

        <button className="btn block" style={{ marginTop: 20 }} onClick={() => { signOut(); toast('Signed out'); nav('/'); }}>Sign out</button>
        <ResetBox />
        <SupportLine />
      </main>
      {del && <Sheet title="Delete my account?" onClose={() => setDel(false)}>
        <p>This sends a request to {brand.name}, who are responsible for your data. They confirm within 30 days. Your name, phone and email are removed; tax invoices are kept because the law requires it.</p>
        <button className="btn danger block" onClick={() => request('Erase')}>Send deletion request</button>
        <button className="btn ghost block" style={{ marginTop: 6 }} onClick={() => setDel(false)}>Keep my account</button>
      </Sheet>}
      <Tabbar active="profile" />
    </>
  );
}

function ResetBox() {
  const toast = useToast();
  return <details className="demo"><summary>Prototype</summary>Demo customer: 98480 11223 (Ananya Rao). Sign-in code 123456.<div><button className="btn sm" onClick={() => { signOut(); resetDemoData(); toast('Demo data reset'); }}>Reset demo data</button></div></details>;
}
void validIndianPhone;
