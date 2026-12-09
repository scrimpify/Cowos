import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileText } from 'lucide-react';
import { inr, shortDate, useDb } from '@cowos/proto-shared';
import { Header, SupportLine, Tabbar, download, useCustomer } from '../lib';
import { invoiceHtml } from './Confirmed';

/** FR-BA-033: invoices and credit notes with a download. */
export function Invoices() {
  const db = useDb();
  const me = useCustomer();
  const [tab, setTab] = useState<'All' | 'Invoices' | 'Credit notes'>('All');
  const company = me?.companyId ? db.companies.find((c) => c.id === me.companyId) : undefined;
  const all = me ? db.invoices.filter((i) => i.customerId === me.id).sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number)) : [];
  const rows = all.filter((i) => tab === 'All' || (tab === 'Invoices' ? i.kind === 'Invoice' : i.kind === 'Credit note'));
  const what = (i: (typeof all)[number]) => { const b = db.bookings.find((x) => x.id === i.bookingId); const p = db.products.find((x) => x.id === b?.productId); return `${shortDate(i.date)} · ${i.kind === 'Credit note' ? 'Refund · ' : ''}${p?.name ?? ''}${b?.seatLabel ? ' ' + b.seatLabel : ''}`; };
  return (
    <>
      <Header />
      <main className="page">
        <h1 className="big" style={{ fontSize: '2rem' }}>Invoices</h1>
        {!me ? <div className="card" style={{ padding: 16 }}><p style={{ marginTop: 0 }}>Sign in to see your invoices.</p><Link className="btn primary block" to="/signin?next=%2Finvoices">Sign in with mobile</Link></div> : (
          <>
            <div className="seg" role="group" aria-label="Filter" style={{ marginBottom: 14 }}>
              {(['All', 'Invoices', 'Credit notes'] as const).map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
            </div>
            {rows.length === 0 ? <p className="muted">Nothing here yet.</p> : (
              <div className="list">
                {rows.map((i) => (
                  <div key={i.id} className="lrow">
                    <FileText size={22} style={{ flex: 'none' }} />
                    <div className="grow"><div className="mono" style={{ fontSize: '.875rem' }}>{i.number}</div><div className="s">{what(i)}</div></div>
                    <div style={{ textAlign: 'right' }}><b>{i.kind === 'Credit note' ? '−' : ''}{inr(i.amount + i.gst)}</b><div className="small muted">{i.kind}</div></div>
                    <button className="iconbtn" aria-label={`Download ${i.number}`} onClick={() => download(`${i.number.replace(/\//g, '-')}.html`, invoiceHtml(db, i, company?.name ?? me.name, company?.gstin ?? me.gstin), 'text/html')}><Download size={20} /></button>
                  </div>
                ))}
              </div>
            )}
            <p className="small muted" style={{ marginTop: 14 }}>Invoices go to {company ? `${company.name}${company.gstin ? ` · GSTIN ${company.gstin}` : ''}` : me.name}. <Link to="/profile">Change</Link></p>
          </>
        )}
        <SupportLine />
      </main>
      <Tabbar active="invoices" />
    </>
  );
}
