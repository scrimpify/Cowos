import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Download, Search } from 'lucide-react';
import { inr, niceDate, todayIso, uid, update, useDb, type Invoice } from '@cowos/proto-shared';
import { Dialog, Empty, Page, Tabs, Tag, useToast } from '../ui';

/** Customer payments (F09): money in, refunds out, and the one setup step that matters (Razorpay KYC) shown only until it is done. */
export function Payments() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Paid to you');
  const [q, setQ] = useState('');
  const [refund, setRefund] = useState<Invoice | null>(null);
  const rp = db.tenant.razorpay;
  const name = (i: Invoice) => db.customers.find((c) => c.id === i.customerId)?.name ?? 'Customer';
  const refunded = (i: Invoice) => db.invoices.some((x) => x.kind === 'Credit note' && x.bookingId === i.bookingId);
  const rows = db.invoices
    .filter((i) => (tab === 'Paid to you' ? i.kind === 'Invoice' : i.kind === 'Credit note'))
    .filter((i) => !q || name(i).toLowerCase().includes(q.toLowerCase()) || i.number.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));
  const received = db.invoices.filter((i) => i.kind === 'Invoice' && i.paid).reduce((s, i) => s + i.amount + i.gst, 0);
  const back = db.invoices.filter((i) => i.kind === 'Credit note').reduce((s, i) => s + i.amount + i.gst, 0);
  const gst = db.invoices.reduce((s, i) => s + (i.kind === 'Invoice' ? i.gst : -i.gst), 0);

  function doRefund(i: Invoice) {
    update((d) => { d.invoices.push({ id: uid('i'), number: `LC/26-27/CN-${String(d.invoices.length + 5).padStart(4, '0')}`, bookingId: i.bookingId, customerId: i.customerId, date: todayIso(), amount: i.amount, gst: i.gst, paid: true, kind: 'Credit note' }); });
    setRefund(null);
    toast(`${inr(i.amount + i.gst)} refunded to ${name(i)}. A credit note was sent to them.`);
  }

  return (
    <Page title="Customer payments" help={['Money your customers paid you online. Each payment has a GST invoice, sent to the customer.', 'When you refund someone, Cowos makes the credit note for you.', 'Cowos takes 0% commission. Razorpay sends the money to your bank.']} sub="What customers paid you. Cowos takes 0% commission." feat="F09 payments, invoices and credit notes">
      {rp.kyc !== 'Verified' && (
        <div className="alert warn" style={{ alignItems: 'center' }}>
          <AlertTriangle size={18} />
          <span style={{ flex: 1 }}><b>Finish the Razorpay check to get paid.</b> Until then payments are in test mode and no money reaches your bank. It takes about 10 minutes.</span>
          <Link className="btn sm primary" to="/payments/kyc">{rp.kyc === 'Pending' ? 'Start the check' : 'See the check'}</Link>
        </div>
      )}
      <div className="statrow">
        <div className="stat"><div className="v money">{inr(received)}</div><div className="k">received, incl. GST</div></div>
        <div className="stat"><div className="v money">{inr(back)}</div><div className="k">refunded</div></div>
        <div className="stat"><div className="v money">{inr(gst)}</div><div className="k">GST collected, to pay to the government</div></div>
      </div>
      <Tabs tabs={['Paid to you', 'Refunds']} value={tab} onChange={setTab} counts={{ 'Paid to you': db.invoices.filter((i) => i.kind === 'Invoice').length, Refunds: db.invoices.filter((i) => i.kind === 'Credit note').length }} />
      <div className="toolbar"><div className="tsearch"><Search size={16} aria-hidden /><input type="search" placeholder="Customer name or invoice number" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search payments" /></div></div>
      <div className="list">
        {rows.length === 0 && <Empty>{q ? 'Nothing matches.' : tab === 'Refunds' ? 'No refunds yet.' : 'No payments yet.'}</Empty>}
        {rows.map((i) => (
          <div className="lrow" key={i.id}>
            <div className="grow">
              <div className="t">{name(i)}</div>
              <div className="s">{niceDate(i.date)} · {i.kind === 'Invoice' ? 'Invoice' : 'Credit note'} {i.number}</div>
            </div>
            <span style={{ textAlign: 'right' }}><b className="money">{inr(i.amount + i.gst)}</b><div className="small muted">incl. {inr(i.gst)} GST</div></span>
            <span style={{ minWidth: 92, display: 'flex', justifyContent: 'flex-end' }}>
              {i.kind === 'Credit note' ? <Tag kind="info">Refunded</Tag> : !i.paid ? <Tag kind="warn">Not paid</Tag> : refunded(i) ? <Tag>Refunded</Tag> : <button className="btn sm" onClick={() => setRefund(i)}>Refund</button>}
            </span>
            <button className="iconbtn sm" aria-label={`Download ${i.number}`} title="Download PDF" onClick={() => toast(`${i.number}.pdf downloaded (simulated).`)}><Download size={16} /></button>
          </div>
        ))}
      </div>
      <p className="hint">Business details on invoices: GSTIN <span className="mono">{db.tenant.gstin.value}</span> ({db.tenant.gstin.status.toLowerCase()}) · Razorpay {rp.kyc === 'Verified' ? 'verified' : `check ${rp.kyc.toLowerCase()}`}, {rp.mode.toLowerCase()} mode. <Link to="/payments/kyc">Razorpay details</Link></p>

      {refund && (
        <Dialog title={`Refund ${name(refund)}?`} onClose={() => setRefund(null)}>
          <p><b className="money">{inr(refund.amount + refund.gst)}</b> goes back to the way they paid, usually within 5 to 7 days. A credit note for invoice {refund.number} is made and sent to them.</p>
          <p className="small muted">This refunds the whole amount. For a partial refund by your cancellation rule, cancel the booking instead.</p>
          <div className="row"><button className="btn primary" onClick={() => doRefund(refund)}>Refund {inr(refund.amount + refund.gst)}</button><button className="btn" onClick={() => setRefund(null)}>Don't refund</button></div>
        </Dialog>
      )}
    </Page>
  );
}

