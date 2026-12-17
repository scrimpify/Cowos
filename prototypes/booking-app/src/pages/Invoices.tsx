import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { inr, shortDate, useDb } from '@cowos/proto-shared';
import { Header, SupportLine, Tabbar, download, useCustomer } from '../lib';
import { invoiceHtml } from './Confirmed';

/** FR-BA-033: invoices and credit notes with a download. */
export function Invoices() {
  const db = useDb();
  const me = useCustomer();
  const company = me?.companyId ? db.companies.find((c) => c.id === me.companyId) : undefined;
  const rows = me ? db.invoices.filter((i) => i.customerId === me.id).sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number)) : [];
  const what = (i: (typeof rows)[number]) => { const pp = i.packPurchaseId && db.packPurchases.find((x) => x.id === i.packPurchaseId); if (pp) return `${shortDate(i.date)} · ${db.passPacks.find((k) => k.id === pp.packId)?.name ?? 'Day-pass pack'}`; const b = db.bookings.find((x) => x.id === i.bookingId); const p = db.products.find((x) => x.id === b?.productId); return `${shortDate(i.date)} · ${p?.name ?? ''}${b?.seatLabel ? ' ' + b.seatLabel : ''}`; };
  // A credit note names the invoice it reverses (FR-TA-137), so the customer sees which bill the refund belongs to.
  const refundOf = (i: (typeof rows)[number]) => i.kind === 'Credit note' ? rows.find((x) => x.kind === 'Invoice' && x.bookingId && x.bookingId === i.bookingId)?.number : undefined;
  return (
    <>
      <Header title="Invoices and credit notes" to="/payments" />
      <main className="page">
        {!me ? <div className="card" style={{ padding: 16 }}><p style={{ marginTop: 0 }}>Sign in to see your invoices.</p><Link className="btn primary block" to="/signin?next=%2Finvoices">Sign in with mobile</Link></div> : (
          <>
            {rows.length === 0 ? <p className="muted">Your invoices appear here after you pay for a booking.</p> : (
              <div className="list">
                {rows.map((i) => (
                  <div key={i.id} className="lrow">
                    
                    <div className="grow"><div className="mono" style={{ fontSize: '.875rem' }}>{i.number}</div><div className="s">{what(i)}</div>{i.kind === 'Credit note' && <div className="small muted">Refund{refundOf(i) ? ` of ${refundOf(i)}` : ''}</div>}</div>
                    <div style={{ textAlign: 'right' }}><b>{i.kind === 'Credit note' ? '−' : ''}{inr(i.amount + i.gst)}</b><div className="small muted">{i.kind === 'Credit note' ? 'Credit note' : 'Invoice'}</div></div>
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
      <Tabbar active="payments" />
    </>
  );
}
