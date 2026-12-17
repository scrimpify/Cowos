import { useState } from 'react';
import { Plus } from 'lucide-react';
import { addDays, niceDate, opsAudit, todayIso, updatePlatform, usePlatform, type OfferCode } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Panel, Tag, useToast } from '../ui';
import { actor } from '../data';

/** Cowos offer codes for tenants (FR-SA-059, C19): the free duration is set on each code. */
export function Offers() {
  const p = usePlatform();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const today = todayIso();
  const status = (o: OfferCode) => (o.status !== 'Active' ? o.status : o.expires < today ? 'Expired' : o.used >= o.maxUses ? 'Used up' : 'Active');
  const toggle = (o: OfferCode) => {
    const next = o.status === 'Paused' ? 'Active' : 'Paused';
    updatePlatform((x) => { x.offers.find((y) => y.id === o.id)!.status = next; opsAudit(x, actor(), `Offer code ${o.code} ${next === 'Paused' ? 'paused' : 'resumed'}`); });
    toast(`${o.code} ${next === 'Paused' ? 'paused' : 'resumed'}.`);
  };
  return (
    <Page title="Offer codes" sub="Free periods for the first tenants. This is a discount on the normal plan, not a separate programme." fr="FR-SA-059 offer codes · C19 · attach a code on the tenant's Plan and billing tab (FR-SA-060)"
      actions={<button className="btn primary" onClick={() => setOpen(true)}><Plus size={16} />New code</button>}>
      <Panel>
        {p.offers.length === 0 && <Empty>No offer codes yet.</Empty>}
        <div className="tablewrap">
          <table className="table">
            <thead><tr><th>Code</th><th>What it gives</th><th className="r">Free months</th><th className="r">Used</th><th>Tenants</th><th>Last date</th><th>Status</th><th /></tr></thead>
            <tbody>
              {p.offers.map((o) => {
                const s = status(o);
                return (
                  <tr key={o.id}>
                    <td className="mono">{o.code}</td>
                    <td className="small">{o.text}</td>
                    <td className="r money">{o.freeMonths}</td>
                    <td className="r money">{o.used} of {o.maxUses}</td>
                    <td className="small">{o.usedBy.join(', ') || <span className="muted">None yet</span>}</td>
                    <td className="small">{niceDate(o.expires)}</td>
                    <td><Tag kind={s === 'Active' ? 'ok' : s === 'Paused' ? 'warn' : undefined}>{s}</Tag></td>
                    <td className="r">{(o.status === 'Active' || o.status === 'Paused') && o.expires >= today && <button className="btn sm" onClick={() => toggle(o)}>{o.status === 'Paused' ? 'Resume' : 'Pause'}</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ padding: '8px 16px', margin: 0 }}>A tenant with a 100% code becomes Active after the trial without a payment method, and must add one before the free months end.</p>
      </Panel>
      {open && <NewCode onClose={() => setOpen(false)} />}
    </Page>
  );
}

function NewCode({ onClose }: { onClose: () => void }) {
  const p = usePlatform();
  const toast = useToast();
  const [f, setF] = useState({ code: '', months: '6', credit: '500', max: '5', expires: addDays(todayIso(), 90) });
  const [err, setErr] = useState<Record<string, string>>({});
  function save() {
    const e: Record<string, string> = {};
    const code = f.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,16}$/.test(code)) e.code = '4 to 16 letters and numbers, no spaces.';
    else if (p.offers.some((o) => o.code === code)) e.code = 'That code already exists.';
    const m = Number(f.months), c = Number(f.credit), mx = Number(f.max);
    if (!Number.isInteger(m) || m < 1 || m > 24) e.months = '1 to 24 months.';
    if (!Number.isFinite(c) || c < 0) e.credit = '₹0 or more.';
    if (!Number.isInteger(mx) || mx < 1 || mx > 100) e.max = '1 to 100 tenants.';
    if (!f.expires || f.expires < todayIso()) e.expires = 'Pick a date from today on.';
    setErr(e);
    if (Object.keys(e).length) return;
    const text = `100% off the plan fee and server usage for ${m} months${c ? `, and ₹${c.toLocaleString('en-IN')} of messages each month` : ''}`;
    updatePlatform((x) => { x.offers.unshift({ id: `o-${Math.random().toString(36).slice(2, 6)}`, code, text, freeMonths: m, messageCredit: c, maxUses: mx, used: 0, expires: f.expires, status: 'Active', usedBy: [] }); opsAudit(x, actor(), `Offer code ${code} created: ${text}, up to ${mx} tenants`); });
    toast(`${code} created.`);
    onClose();
  }
  const fld = (k: keyof typeof f) => ({ value: f[k], 'aria-invalid': !!err[k], onChange: (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: '' }); } });
  return (
    <Dialog title="New offer code" onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Create code</button></>}>
      <Field label="Code" error={err.code} hint="What SSPL attaches to the tenant, e.g. FIRST5"><input className="mono" {...fld('code')} /></Field>
      <div className="formgrid">
        <Field label="Free months, from activation" error={err.months}><input type="number" {...fld('months')} /></Field>
        <Field label="Message credit a month, ₹" error={err.credit} hint="Can be 0. Never more than the month's message lines."><input type="number" {...fld('credit')} /></Field>
        <Field label="How many tenants" error={err.max} hint="3 to 5 for the launch offer"><input type="number" {...fld('max')} /></Field>
        <Field label="Last date to use it" error={err.expires}><input type="date" {...fld('expires')} /></Field>
      </div>
    </Dialog>
  );
}
