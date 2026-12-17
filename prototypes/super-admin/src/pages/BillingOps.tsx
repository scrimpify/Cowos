import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Send } from 'lucide-react';
import { inr, niceDate, opsAudit, todayIso, updatePlatform, useDb, usePlatform } from '@cowos/proto-shared';
import { Empty, Page, Panel, Seg, Tabs, Tag, useToast } from '../ui';
import { actor, draftLines, gstOf, invoiceTotal, markPaid, raiseInvoice, tenantName, useInvoices, useTenants, type Row } from '../data';
import { RaiseInvoice } from '../invoice';

const TABS = ['Invoices', 'Past due', 'Raise invoices'];
const daysLate = (due: string) => Math.max(0, Math.round((new Date(todayIso()).getTime() - new Date(due).getTime()) / 864e5));
/** Dunning stages (Pricing Rule #8; the days are settings in the real build). */
const stage = (d: number) => (d >= 30 ? { name: 'Suspend', next: 'Suspend the tenant with reason "Unpaid after final notice"' } : d >= 15 ? { name: 'Final notice', next: `Restricted in ${30 - d} days: call the owner` } : d >= 7 ? { name: 'Second reminder', next: `Final notice in ${15 - d} days` } : { name: 'First reminder', next: `Second reminder in ${7 - d} days` });

/** SSPL operates billing at launch (FR-SA-060, D22): invoices across tenants, dunning, the monthly run. */
export function BillingOps() {
  const [tab, setTab] = useState('Invoices');
  const invoices = useInvoices();
  const today = todayIso();
  const late = invoices.filter((i) => !i.paid && i.due < today);
  return (
    <Page title="Billing" sub="SSPL raises every invoice and sends the payment link. Owners get self-serve billing in Phase 2." fr="FR-SA-021 server invoices · FR-SA-023 dunning · FR-SA-024 message credits · FR-SA-060 · D22, D27 (no wallet)">
      <Tabs tabs={TABS} value={tab} onChange={setTab} counts={{ 'Past due': late.length }} />
      {tab === 'Invoices' && <InvoiceList />}
      {tab === 'Past due' && <Dunning />}
      {tab === 'Raise invoices' && <Run />}
    </Page>
  );
}

function InvoiceList() {
  const invoices = useInvoices();
  const toast = useToast();
  const today = todayIso();
  const [show, setShow] = useState<'Unpaid' | 'Overdue' | 'Paid' | 'All'>('Unpaid');
  const [q, setQ] = useState('');
  const rows = invoices.filter((i) => (show === 'All' || (show === 'Paid' ? i.paid : show === 'Overdue' ? !i.paid && i.due < today : !i.paid))
    && (!q.trim() || `${tenantName(i.tenantId)} ${i.number}`.toLowerCase().includes(q.trim().toLowerCase())));
  const sum = rows.reduce((n, i) => n + invoiceTotal(i) + gstOf(Math.max(0, invoiceTotal(i))), 0);
  return (
    <Panel title={<div className="filters"><Seg label="Show" value={show} options={['Unpaid', 'Overdue', 'Paid', 'All']} onChange={setShow} /><input type="search" aria-label="Search invoices" placeholder="Tenant or invoice number" value={q} onChange={(e) => setQ(e.target.value)} /></div>}
      actions={<span className="small">{rows.length} invoices · <b className="money">{inr(sum)}</b> incl. GST</span>}>
      <div className="tablewrap">
        <table className="table">
          <thead><tr><th>Invoice</th><th>Tenant</th><th>Lines</th><th>Due</th><th className="r">Amount incl. GST</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((i) => {
              const a = invoiceTotal(i);
              const late = !i.paid && i.due < today;
              return (
                <tr key={i.id}>
                  <td className="mono">{i.number}</td>
                  <td><Link to={`/tenants/${i.tenantId}`}>{tenantName(i.tenantId)}</Link></td>
                  <td className="small">{i.lines.map((l) => l.text).join(' · ')}</td>
                  <td className="small">{niceDate(i.due)}</td>
                  <td className="r money">{inr(a + gstOf(Math.max(0, a)))}</td>
                  <td><Tag kind={i.paid ? 'ok' : late ? 'bad' : 'warn'}>{i.paid ? 'Paid' : late ? `${daysLate(i.due)} days late` : 'Due'}</Tag></td>
                  <td className="r">{!i.paid && <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
                    <button className="btn sm" onClick={() => toast(`Payment link for ${i.number} sent again (simulated).`)}><Send size={14} />Resend</button>
                    <button className="btn sm" onClick={() => { markPaid(i); toast(`${i.number} marked paid.`); }}>Mark paid</button></div>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <Empty>{show === 'Overdue' ? 'Nothing is overdue.' : 'No invoices match.'}</Empty>}
      </div>
    </Panel>
  );
}

function Dunning() {
  const invoices = useInvoices();
  const toast = useToast();
  const today = todayIso();
  const late = invoices.filter((i) => !i.paid && i.due < today).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <Panel title="Past due tenants" actions={<span className="small muted">Reminders go by email and WhatsApp with the payment link</span>}>
      {late.length === 0 && <Empty>No tenant is past due.</Empty>}
      {late.map((i) => {
        const d = daysLate(i.due);
        const s = stage(d);
        const a = invoiceTotal(i);
        return (
          <div key={i.id} className="lrow">
            <div className="grow">
              <div className="t row"><Link to={`/tenants/${i.tenantId}`}>{tenantName(i.tenantId)}</Link><Tag kind="bad">{d} days late</Tag><Tag kind="warn">{s.name}</Tag></div>
              <div className="s"><span className="mono">{i.number}</span> · {inr(a + gstOf(a))} incl. GST · due {niceDate(i.due)} · next: {s.next}</div>
            </div>
            <button className="btn sm" onClick={() => { updatePlatform((p) => opsAudit(p, actor(), `${tenantName(i.tenantId)}: reminder sent for ${i.number}`)); toast('Reminder sent with the payment link (simulated).'); }}><Send size={14} />Send reminder</button>
            <button className="btn sm" onClick={() => { markPaid(i); toast(`${i.number} marked paid.`); }}>Mark paid</button>
          </div>
        );
      })}
    </Panel>
  );
}

/** The monthly run: one invoice per Active tenant, from the plan, messages and offer code (FR-PL-060). */
function Run() {
  const tenants = useTenants();
  const invoices = useInvoices();
  const db = useDb();
  const p = usePlatform();
  const toast = useToast();
  const month = todayIso().slice(0, 7);
  const [one, setOne] = useState<Row | null>(null);
  const billable = tenants.filter((t) => ['Active', 'PastDue'].includes(t.state) && t.planId);
  const has = (id: string) => invoices.some((i) => i.tenantId === id && i.month === month);
  const todo = billable.filter((t) => !has(t.id));
  const lines = (t: Row) => draftLines(t, db.billing.plans, p.offers.find((o) => o.code === t.offerCode)?.messageCredit ?? 0);
  function all() {
    todo.forEach((t) => raiseInvoice(t.id, lines(t)));
    toast(`${todo.length} invoices raised and payment links sent (simulated).`);
  }
  return (
    <Panel title={`Invoices for ${month}`} actions={<button className="btn primary" disabled={!todo.length} onClick={all}><FileText size={14} />Raise all {todo.length}</button>}>
      <p className="small muted" style={{ padding: '10px 16px 0', margin: 0 }}>Active and past-due tenants with a plan. Trials are never billed. Each invoice has the plan fee, any add-ons, one line per message channel above the allowance and the offer code discount.</p>
      {billable.length === 0 && <Empty>No tenant is on a paid plan yet.</Empty>}
      {billable.map((t) => {
        const l = lines(t);
        const a = l.reduce((n, x) => n + x.amount, 0);
        return (
          <div key={t.id} className="lrow">
            <div className="grow"><div className="t">{t.name}</div><div className="s">{l.map((x) => `${x.text} ${inr(x.amount)}`).join(' · ')}</div></div>
            <span className="money">{inr(a + gstOf(Math.max(0, a)))}</span>
            {has(t.id) ? <Tag kind="ok">Raised</Tag> : <button className="btn sm" onClick={() => setOne(t)}>Review and raise</button>}
          </div>
        );
      })}
      {one && <RaiseInvoice tenant={one} onClose={() => setOne(null)} />}
    </Panel>
  );
}
