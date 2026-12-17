import { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { Download, MessageCircle, Pencil, Phone, Plus, ShieldAlert } from 'lucide-react';
import { addDays, audit, inr, niceDate, todayIso, uid, update, useDb } from '@cowos/proto-shared';
import { Dialog, Empty, Page, Tabs, Tag, useToast } from '../ui';
import { CustomerEdit } from './CustomerNew';

const kind = (s: string) => (s === 'Checked in' || s === 'Completed' ? 'ok' : s === 'Cancelled' || s === 'No-show' ? 'bad' : s === 'Pending' || s === 'Awaiting payment' ? 'warn' : 'info');

export function CustomerProfile() {
  return (
    <Routes>
      <Route index element={<Profile />} />
      <Route path="edit" element={<CustomerEdit />} />
    </Routes>
  );
}

/** Customer profile (FR-TA-110): bookings, payments, invoices, credits, notes, consent, and DPDP requests (FR-TA-116). */
function Profile() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const [tab, setTab] = useState('Bookings');
  const [erase, setErase] = useState(false);
  const c = db.customers.find((x) => x.id === id);
  if (!c) return <Page title="Customer not found"><Link to="/customers">Back to customers</Link></Page>;

  const bookings = db.bookings.filter((b) => b.customerId === c.id).sort((a, b) => b.date.localeCompare(a.date));
  const invoices = db.invoices.filter((i) => i.customerId === c.id);
  const company = db.companies.find((x) => x.id === c.companyId);
  const spent = bookings.filter((b) => b.status !== 'Cancelled').reduce((s, b) => s + b.amount + b.gst, 0);
  const isNext = (b: (typeof bookings)[number]) => (b.endDate ?? b.date) >= todayIso() && ['Confirmed', 'Pending', 'Awaiting payment', 'Checked in'].includes(b.status);
  const upcoming = bookings.filter(isNext).length;
  const requests = db.dpdp.filter((r) => r.customerId === c.id);
  const prod = (pid: string) => db.products.find((p) => p.id === pid)?.name ?? '';

  function exportData() {
    const data = {
      customer: { name: c!.name, phone: c!.phone, email: c!.email, company: company?.name, joined: c!.joined, consent: c!.consent, notes: c!.notes },
      bookings: bookings.map((b) => ({ ref: b.ref, date: b.date, product: prod(b.productId), seat: b.seatLabel, status: b.status, amount: b.amount, gst: b.gst })),
      invoices: invoices.map((i) => ({ number: i.number, date: i.date, amount: i.amount, gst: i.gst, kind: i.kind })),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `${c!.name.replace(/\s+/g, '-').toLowerCase()}-data.json`; a.click(); URL.revokeObjectURL(url);
    update((d) => { audit(d, 'Staff', `Downloaded data of ${c!.name}`); d.dpdp.filter((r) => r.customerId === c!.id && r.kind === 'Download' && r.status === 'Open').forEach((r) => { r.status = 'Done'; }); });
    toast('Their data was downloaded.');
  }
  function logRequest(k: 'Download' | 'Correct' | 'Erase') {
    update((d) => { d.dpdp.push({ id: uid('dp'), customerId: c!.id, kind: k, status: 'Open', received: todayIso(), due: addDays(todayIso(), 30) }); });
    toast(`${k} request logged. Due in 30 days.`);
  }
  function doErase() {
    update((d) => {
      const x = d.customers.find((y) => y.id === c!.id)!;
      const was = x.name;
      Object.assign(x, { name: 'Erased customer', phone: '', email: '', company: undefined, companyId: undefined, notes: '', erased: true, consent: { marketing: false, whatsapp: false, at: todayIso(), via: 'Erased on request' } });
      d.dpdp.filter((r) => r.customerId === x.id && r.kind === 'Erase').forEach((r) => { r.status = 'Done'; });
      audit(d, 'Staff', `Erased personal data of ${was} (tax invoices kept)`);
    });
    setErase(false); toast('Personal details removed. Tax invoices are kept as the law requires.');
    nav('/customers');
  }

  return (
    <Page title={c.name} sub={`${c.phone || 'no phone'} · ${c.email || 'no email'}`} feat="F08 customer profile (FR-TA-110, 111, 116)"
      actions={<>
        {c.phone && <a className="btn" href={`tel:+91${c.phone.replace(/\D/g, '')}`}><Phone size={16} /> Call</a>}
        {c.phone && <a className="btn" href={`https://wa.me/91${c.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a>}
        <Link className="btn" to={`/customers/${c.id}/edit`}><Pencil size={16} /> Edit</Link>
        <Link className="btn primary" to={`/bookings/new?customer=${c.id}`}><Plus size={16} /> New booking</Link>
      </>}>
      <Link className="back" to="/customers">‹ All customers</Link>
      <div className="statrow">
        <div className="stat"><div className="v money">{inr(spent)}</div><div className="k">spent, incl. GST</div></div>
        <div className="stat"><div className="v">{bookings.length}</div><div className="k">bookings</div></div>
        <div className="stat"><div className="v" style={{ fontSize: '1.25rem' }}>{niceDate(c.joined)}</div><div className="k">customer since</div></div>
      </div>
      {company && <p className="muted small">Works at <b>{company.name}</b>{company.gstin ? ` · GSTIN ${company.gstin}` : ''}. Bookings can be billed to the company.</p>}

      <Tabs tabs={['Bookings', 'Invoices', 'Notes', 'Privacy']} value={tab} onChange={setTab} counts={upcoming ? { Bookings: upcoming } : undefined} />

      {tab === 'Bookings' && (
        <div className="list">
          {bookings.length === 0 && <Empty>No bookings yet.</Empty>}
          {([['Coming up', bookings.filter(isNext).reverse()], ['Past and cancelled', bookings.filter((b) => !isNext(b))]] as const).map(([head, list]) => list.length > 0 && (
            <div key={head}>
              <div className="dayhead">{head}<span>{list.length}</span></div>
              {list.map((b) => (
                <Link key={b.id} to={`/bookings/${b.id}`} className="lrow click" style={{ color: 'inherit', textDecoration: 'none' }}>
                  <div className="grow"><div className="t">{prod(b.productId)}{b.seatLabel ? ` · ${b.seatLabel}` : ''}</div><div className="s">{niceDate(b.date)}{b.endDate ? ` to ${niceDate(b.endDate)}` : b.start === '00:00' ? ' · all day' : ` · ${b.start}–${b.end}`}</div></div>
                  <span className="money">{b.packPurchaseId ? 'Day pass' : inr(b.amount + b.gst)}</span>{b.status !== 'Confirmed' && <Tag kind={kind(b.status)}>{b.status}</Tag>}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}

      {tab === 'Invoices' && (
        <>
          <div className="list">
            {invoices.length === 0 && <Empty>No invoices yet.</Empty>}
            {invoices.map((i) => (
              <div className="lrow" key={i.id}>
                <div className="grow"><div className="t mono">{i.number}</div><div className="s">{i.kind} · {niceDate(i.date)}</div></div>
                <span className="money">{inr(i.amount + i.gst)}</span>
                <Tag kind={i.kind === 'Credit note' ? 'info' : i.paid ? 'ok' : 'warn'}>{i.kind === 'Credit note' ? 'Credit note' : i.paid ? 'Paid' : 'Unpaid'}</Tag>
              </div>
            ))}
          </div>
          <h3 style={{ marginTop: 20 }}>Discount codes only for this customer</h3>
          {db.promos.filter((p) => p.forCustomerId === c.id).map((p) => <div key={p.id} className="small"><span className="mono">{p.code}</span> · {p.kind === 'percent' ? `${p.value}%` : inr(p.value)} off · {p.active ? 'active' : 'off'}</div>)}
          {!db.promos.some((p) => p.forCustomerId === c.id) && <p className="muted small">None. Create one in Discount codes.</p>}
        </>
      )}

      {tab === 'Notes' && (
        <div className="card" style={{ padding: 20, maxWidth: 640 }}>
          <label className="label" htmlFor="notes">Notes (staff only)</label>
          <textarea id="notes" rows={6} style={{ width: '100%' }} value={c.notes} onChange={(e) => update((d) => { d.customers.find((x) => x.id === c.id)!.notes = e.target.value; })} />
          <p className="hint">Saved as you type. Customers never see these.</p>
        </div>
      )}

      {tab === 'Privacy' && (
        <>
          <div className="card" style={{ padding: 20, marginBottom: 16 }}>
            <h3 style={{ marginTop: 0 }}>Consent record</h3>
            <p className="small">WhatsApp messages: <b>{c.consent.whatsapp ? 'agreed' : 'not agreed'}</b> · Offers and news: <b>{c.consent.marketing ? 'agreed' : 'not agreed'}</b><br />Recorded {niceDate(c.consent.at)} via {c.consent.via}.</p>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ marginTop: 0 }}>Data requests (DPDP)</h3>
            {requests.length === 0 && <p className="muted small">No requests from this customer.</p>}
            {requests.map((r) => <p key={r.id} className="small" style={{ margin: '4px 0' }}>{r.kind} request received {niceDate(r.received)}, due {niceDate(r.due)} <Tag kind={r.status === 'Done' ? 'ok' : 'warn'}>{r.status}</Tag></p>)}
            <div className="row" style={{ marginTop: 12 }}>
              <button className="btn" onClick={exportData}><Download size={16} /> Download their data</button>
              <button className="btn" onClick={() => logRequest('Correct')}>Log a correction request</button>
              <button className="btn danger" onClick={() => setErase(true)}><ShieldAlert size={16} /> Erase personal data</button>
            </div>
            <p className="hint">Erasing removes name, phone, email and notes. Tax invoices stay, because the law requires them. Requests are answered within 30 days.</p>
          </div>
        </>
      )}

      {erase && (
        <Dialog title={`Erase ${c.name}?`} onClose={() => setErase(false)}>
          <p>This removes their name, phone, email, company and notes. Their bookings and invoices stay, without a name. It cannot be undone.</p>
          <div className="row"><button className="btn danger" onClick={doErase}>Erase now</button><button className="btn" onClick={() => setErase(false)}>Not now</button></div>
        </Dialog>
      )}
    </Page>
  );
}
