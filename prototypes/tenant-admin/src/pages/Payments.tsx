import { useState } from 'react';
import { inr, niceDate, todayIso, uid, update, useDb, type Invoice } from '@cowos/proto-shared';
import { Page, Tabs, Tag, useToast } from '../ui';

export function Payments() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Invoices');
  const inv = db.invoices.filter((i) => (tab === 'Invoices' ? i.kind === 'Invoice' : i.kind === 'Credit note'));
  const collected = db.invoices.filter((i) => i.kind === 'Invoice' && i.paid).reduce((s, i) => s + i.amount + i.gst, 0);
  const refunded = db.invoices.filter((i) => i.kind === 'Credit note').reduce((s, i) => s + i.amount + i.gst, 0);
  const gst = db.invoices.reduce((s, i) => s + (i.kind === 'Invoice' ? i.gst : -i.gst), 0);

  function creditNote(i: Invoice) {
    update((d) => { d.invoices.push({ id: uid('i'), number: `LC/26-27/CN-${String(d.invoices.length + 5).padStart(4, '0')}`, bookingId: i.bookingId, customerId: i.customerId, date: todayIso(), amount: i.amount, gst: i.gst, paid: true, kind: 'Credit note' }); });
    toast('Credit note issued; the refund goes back by UPI');
  }

  return (
    <Page title="Payments and invoices" sub="What customers paid you through Razorpay. Cowos takes 0% commission." feat="F09 payments, invoices and credit notes">
      <div className="statrow">
        <div className="stat"><div className="v money">{inr(collected)}</div><div className="k">collected, incl. GST</div></div>
        <div className="stat"><div className="v money">{inr(refunded)}</div><div className="k">refunded by credit notes</div></div>
        <div className="stat"><div className="v money">{inr(gst)}</div><div className="k">GST on invoices, net</div></div>
      </div>
      <Tabs tabs={['Invoices', 'Credit notes']} value={tab} onChange={setTab} />
      <div className="list">
        {inv.map((i) => (
          <div className="lrow" key={i.id}>
            <div className="grow"><div className="t mono">{i.number}</div><div className="s">{db.customers.find((c) => c.id === i.customerId)?.name} · {niceDate(i.date)} · {inr(i.amount)} + GST {inr(i.gst)}</div></div>
            <span className="money">{inr(i.amount + i.gst)}</span>
            <Tag kind={i.paid ? 'ok' : 'warn'}>{i.paid ? 'Paid' : 'Unpaid'}</Tag>
            {i.kind === 'Invoice' && <button className="btn sm" onClick={() => creditNote(i)}>Issue credit note</button>}
          </div>
        ))}
      </div>
      <p className="hint">Your own plan invoices from SSPL are raised by SSPL at launch and shown here from Phase 2.</p>
    </Page>
  );
}
