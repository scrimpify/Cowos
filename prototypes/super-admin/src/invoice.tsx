import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { inr, usePlatform, useDb } from '@cowos/proto-shared';
import { Dialog, useToast } from './ui';
import { draftLines, gstOf, raiseInvoice, type Row } from './data';

/**
 * Raise a server invoice for one tenant (FR-SA-060, FR-PL-060). It starts from the lines the monthly
 * run would write; SSPL can add a message credit with a reason (FR-SA-024, D27). There is no wallet.
 */
export function RaiseInvoice({ tenant, onClose }: { tenant: Row; onClose: () => void }) {
  const db = useDb();
  const p = usePlatform();
  const toast = useToast();
  const offer = p.offers.find((o) => o.code === tenant.offerCode);
  const [lines, setLines] = useState(() => {
    const l = draftLines(tenant, db.billing.plans, offer?.messageCredit ?? 0);
    return (l.length ? l : [{ text: '', amount: 0 }]).map((x) => ({ text: x.text, amount: String(x.amount) }));
  });
  const [err, setErr] = useState('');
  const nums = lines.map((l) => Number(l.amount));
  const sub = nums.reduce((n, x) => n + (Number.isFinite(x) ? x : 0), 0);
  const set = (i: number, k: 'text' | 'amount', v: string) => { setLines(lines.map((l, j) => (j === i ? { ...l, [k]: v } : l))); setErr(''); };

  function go() {
    if (lines.some((l) => !l.text.trim())) return setErr('Every line needs a description.');
    if (nums.some((n) => !Number.isFinite(n))) return setErr('Every amount must be a number. Use a minus sign for a credit.');
    if (sub < 0) return setErr('Credits cannot be more than the charges. Carry the rest to next month.');
    if (lines.some((l, i) => nums[i] < 0 && !/credit|waived|offer|goodwill/i.test(l.text))) return setErr('A credit line needs its reason in the description, for example "Goodwill credit: SMS outage on 3 Dec".');
    const n = raiseInvoice(tenant.id, lines.map((l, i) => ({ text: l.text.trim(), amount: nums[i] })));
    toast(`${n} raised. Payment link sent to ${tenant.owner} by email and WhatsApp (simulated).`);
    onClose();
  }

  return (
    <Dialog wide title={`Raise an invoice for ${tenant.name}`} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={go}>Raise and send payment link</button></>}>
      <p className="small muted" style={{ margin: 0 }}>Lines are filled in from the plan, messages above the allowance and any offer code. Amounts in ₹ before GST. FR-SA-060, FR-SA-024.</p>
      {lines.map((l, i) => (
        <div key={i} className="row" style={{ flexWrap: 'nowrap' }}>
          <input aria-label={`Line ${i + 1} description`} style={{ flex: 1 }} value={l.text} onChange={(e) => set(i, 'text', e.target.value)} placeholder="Description" />
          <input aria-label={`Line ${i + 1} amount`} type="number" style={{ width: 120, textAlign: 'right' }} value={l.amount} onChange={(e) => set(i, 'amount', e.target.value)} />
          <button className="iconbtn" aria-label={`Remove line ${i + 1}`} onClick={() => setLines(lines.filter((_, j) => j !== i))} disabled={lines.length === 1}><Trash2 size={16} /></button>
        </div>
      ))}
      <div className="row">
        <button className="btn sm" onClick={() => setLines([...lines, { text: '', amount: '' }])}><Plus size={14} />Add a line</button>
        <button className="btn sm" onClick={() => setLines([...lines, { text: 'Message credit: ', amount: '-' }])}><Plus size={14} />Add a message credit</button>
      </div>
      <table className="table" style={{ maxWidth: 320, marginLeft: 'auto' }}><tbody>
        <tr><td>Subtotal</td><td className="r money">{inr(sub)}</td></tr>
        <tr><td className="muted">GST 18%</td><td className="r money muted">{inr(gstOf(Math.max(0, sub)))}</td></tr>
        <tr><td><b>Total</b></td><td className="r money">{inr(Math.max(0, sub) + gstOf(Math.max(0, sub)))}</td></tr>
      </tbody></table>
      {err && <p role="alert" className="small" style={{ color: 'var(--error)', margin: 0, fontWeight: 500 }}>{err}</p>}
      <p className="small muted" style={{ margin: 0 }}>Due {p.settings.paymentTermsDays} days from today (Settings, payment terms). Unpaid after that, the tenant moves to Past due.</p>
    </Dialog>
  );
}
