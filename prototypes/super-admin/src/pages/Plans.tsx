import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { appUrl, inr, opsAudit, update, updatePlatform, useDb, usePlatform, type AddOn, type Plan } from '@cowos/proto-shared';
import { Dialog, Field, Page, Panel, Seg, Switch, Tag, useToast } from '../ui';
import { actor, useTenants } from '../data';

/** Plan catalogue, the Usage plan flag and add-ons (FR-SA-020a, FR-SA-020b, FR-SA-041a, D20, D24). */
export function Plans() {
  const db = useDb();
  const p = usePlatform();
  const tenants = useTenants();
  const toast = useToast();
  const [edit, setEdit] = useState<Plan | 'new' | null>(null);
  const [addOn, setAddOn] = useState<AddOn | 'new' | null>(null);
  const flag = db.billing.usagePlanEnabled;
  const on = (id: string) => tenants.filter((t) => t.planId === id).length;

  return (
    <Page title="Plans and add-ons" sub="Every plan has every feature. Plans differ only in how a tenant pays." fr="FR-SA-020a plan catalogue · FR-SA-020b add-ons · FR-SA-041a usage_plan_enabled · D20, D21, D24"
      actions={<button className="btn primary" onClick={() => setEdit('new')}><Plus size={16} />New plan</button>}>
      <Panel>
        <div className="body row between">
          <div>
            <Switch on={flag} onChange={(v) => { update((d) => { d.billing.usagePlanEnabled = v; }); updatePlatform((x) => opsAudit(x, actor(), `Flag usage_plan_enabled turned ${v ? 'on' : 'off'}`)); toast(v ? 'Usage plans now show on the pricing page and in Tenant Admin.' : 'Usage plans are hidden everywhere. Tenants already on one stay on it.'); }}
              label={<b>Offer Usage plans</b>} />
            <p className="small muted" style={{ margin: '4px 0 0 42px' }}>Off: no Usage plan on the <a href={appUrl('marketing')} target="_blank" rel="noreferrer">pricing page</a> or in Tenant Admin, and SSPL cannot assign one. Metering keeps running either way. Locked off at launch (US-10.21).</p>
          </div>
          <span className="mono small muted">usage_plan_enabled = {String(flag)}</span>
        </div>
      </Panel>

      <Panel title="Plan catalogue">
        <div className="tablewrap">
          <table className="table">
            <thead><tr><th>Plan</th><th>Type</th><th className="r">Fee a month</th><th>Messages included a month</th><th>Shown</th><th className="r">Tenants</th><th /></tr></thead>
            <tbody>
              {db.billing.plans.map((pl) => (
                <tr key={pl.id}>
                  <td><b>{pl.name}</b><div className="small muted">{pl.blurb}</div></td>
                  <td>{pl.type}{pl.type === 'Usage' && !flag && <div><Tag kind="warn">Hidden by flag</Tag></div>}</td>
                  <td className="r money">{pl.type === 'Fixed fee' ? <>{inr(pl.fee ?? 0)}<div className="small muted" style={{ fontWeight: 400 }}>+ GST</div></> : 'Metered'}</td>
                  <td className="small">{pl.allowance ? `${pl.allowance.whatsapp.toLocaleString('en-IN')} WhatsApp · ${pl.allowance.sms.toLocaleString('en-IN')} SMS · ${pl.allowance.email.toLocaleString('en-IN')} email` : 'Each message charged'}</td>
                  <td>{!pl.active ? <Tag>Retired</Tag> : pl.visibility === 'Public' ? <Tag kind="ok">Public</Tag> : <Tag>Hidden</Tag>}</td>
                  <td className="r money">{on(pl.id)}</td>
                  <td className="r"><button className="btn sm" onClick={() => setEdit(pl)}><Pencil size={14} />Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ padding: '8px 16px', margin: 0 }}>Prices before GST. A price change applies from the 1st of a month; issued invoices never change. Public plans appear on the marketing site and, in Phase 2, in Tenant Admin. The pricing page never shows usage units or slabs (D21).</p>
      </Panel>

      <Panel title="Add-ons" actions={<button className="btn sm" onClick={() => setAddOn('new')}><Plus size={14} />New add-on</button>}>
        {p.addOns.map((a) => (
          <div key={a.id} className="lrow">
            <div className="grow"><div className="t">{a.name} <Tag>{a.kind}</Tag></div><div className="s">{a.description}{a.sizes ? ` · SSPL only: ${a.sizes}` : ''}</div></div>
            <span className="money">{a.price ? `${inr(a.price)} + GST` : '₹0'}</span>
            <Tag kind={a.status === 'Active' ? 'ok' : a.status === 'Draft' ? 'info' : undefined}>{a.status}</Tag>
            <Tag>{a.visibility}</Tag>
            <button className="btn sm" onClick={() => setAddOn(a)}><Pencil size={14} />Edit</button>
          </div>
        ))}
        <p className="small muted" style={{ padding: '8px 16px', margin: 0 }}>Add-ons are hidden by default: SSPL assigns them. The marketing site says "Need your own server and database?" and links to Book a demo.</p>
      </Panel>

      {edit && <PlanDialog plan={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
      {addOn && <AddOnDialog addOn={addOn === 'new' ? null : addOn} onClose={() => setAddOn(null)} />}
    </Page>
  );
}

function PlanDialog({ plan, onClose }: { plan: Plan | null; onClose: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({
    name: plan?.name ?? '', blurb: plan?.blurb ?? '', type: plan?.type ?? 'Fixed fee' as Plan['type'], fee: String(plan?.fee ?? ''),
    wa: String(plan?.allowance?.whatsapp ?? 500), sms: String(plan?.allowance?.sms ?? 250), email: String(plan?.allowance?.email ?? 2500),
    visibility: plan?.visibility ?? 'Public' as Plan['visibility'], active: plan?.active ?? true,
  });
  const [err, setErr] = useState<Record<string, string>>({});
  const num = (v: string) => Number(v);
  function save() {
    const e: Record<string, string> = {};
    if (!f.name.trim()) e.name = 'Give the plan a name.';
    if (f.blurb.trim().length > 80) e.blurb = 'Keep the description to 80 characters.';
    if (f.type === 'Fixed fee') {
      if (!Number.isFinite(num(f.fee)) || num(f.fee) <= 0) e.fee = 'Enter the monthly fee in rupees, before GST.';
      for (const k of ['wa', 'sms', 'email'] as const) if (!Number.isInteger(num(f[k])) || num(f[k]) < 0) e[k] = 'A whole number, 0 or more.';
    }
    setErr(e);
    if (Object.keys(e).length) return;
    const next: Plan = {
      id: plan?.id ?? `pl-${f.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).slice(2, 5)}`,
      name: f.name.trim(), blurb: f.blurb.trim(), type: f.type, visibility: f.active ? f.visibility : 'Hidden', active: f.active,
      ...(f.type === 'Fixed fee' ? { fee: num(f.fee), allowance: { whatsapp: num(f.wa), sms: num(f.sms), email: num(f.email) } } : {}),
    };
    update((d) => { const i = d.billing.plans.findIndex((x) => x.id === next.id); if (i >= 0) d.billing.plans[i] = next; else d.billing.plans.push(next); });
    updatePlatform((x) => opsAudit(x, actor(), plan ? `Plan ${next.name} edited${plan.fee !== next.fee ? `: fee ${plan.fee ?? '-'} → ${next.fee ?? '-'}` : ''}${!next.active && plan.active ? ', retired' : ''}` : `Plan ${next.name} created`));
    toast(plan ? 'Plan saved. Price changes apply from the 1st.' : 'Plan created.');
    onClose();
  }
  const fld = (k: keyof typeof f) => ({ value: String(f[k]), 'aria-invalid': !!err[k], onChange: (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: '' }); } });
  return (
    <Dialog title={plan ? `Edit ${plan.name}` : 'New plan'} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>{plan ? 'Save plan' : 'Create plan'}</button></>}>
      <Field label="Name" error={err.name}><input {...fld('name')} /></Field>
      <Field label="Short description" error={err.blurb} hint="Shown on the pricing page. 80 characters at most."><input {...fld('blurb')} /></Field>
      <Field label="Type"><Seg label="Type" value={f.type} options={['Fixed fee', 'Usage']} onChange={(v) => setF({ ...f, type: v })} /></Field>
      {f.type === 'Fixed fee' ? (
        <div className="formgrid">
          <Field label="Fee a month, ₹ before GST" error={err.fee}><input type="number" {...fld('fee')} /></Field>
          <Field label="WhatsApp included" error={err.wa}><input type="number" {...fld('wa')} /></Field>
          <Field label="SMS included" error={err.sms}><input type="number" {...fld('sms')} /></Field>
          <Field label="Email included" error={err.email}><input type="number" {...fld('email')} /></Field>
        </div>
      ) : <p className="small muted" style={{ margin: 0 }}>No fee. Server usage and messages are metered in slabs at the rate card prices. Offered only while usage_plan_enabled is on.</p>}
      <Field label="Shown to tenants"><Seg label="Shown" value={f.visibility} options={['Public', 'Hidden']} onChange={(v) => setF({ ...f, visibility: v })} /></Field>
      <Switch on={f.active} onChange={(v) => setF({ ...f, active: v })} label={f.active ? 'Active' : 'Retired: no new tenants; tenants on it stay until moved'} />
    </Dialog>
  );
}

function AddOnDialog({ addOn, onClose }: { addOn: AddOn | null; onClose: () => void }) {
  const toast = useToast();
  const [f, setF] = useState<AddOn>(addOn ?? { id: `ao-${Math.random().toString(36).slice(2, 6)}`, kind: 'Dedicated hosting', name: '', description: '', sizes: '', price: 0, visibility: 'Hidden', status: 'Draft' });
  const [price, setPrice] = useState(String(f.price));
  const [err, setErr] = useState('');
  function save() {
    if (!f.name.trim()) return setErr('Give the add-on a name.');
    const n = Number(price);
    if (!Number.isFinite(n) || n < 0) return setErr('The price must be ₹0 or more.');
    const next = { ...f, name: f.name.trim(), price: n };
    updatePlatform((x) => {
      const i = x.addOns.findIndex((a) => a.id === next.id); if (i >= 0) x.addOns[i] = next; else x.addOns.push(next);
      if (next.kind === 'Dedicated hosting' && next.status === 'Active') x.settings.dedicatedCellPrice = next.price;
      opsAudit(x, actor(), `Add-on ${next.name} ${addOn ? 'edited' : 'created'}: ${inr(next.price)} a month, ${next.status}`);
    });
    toast('Add-on saved.');
    onClose();
  }
  return (
    <Dialog title={addOn ? `Edit ${addOn.name}` : 'New add-on'} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>
      <Field label="Kind"><Seg label="Kind" value={f.kind} options={['Dedicated hosting', 'Custom domain']} onChange={(v) => setF({ ...f, kind: v })} /></Field>
      <Field label="Name" error={err && !f.name.trim() ? err : undefined}><input value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setErr(''); }} /></Field>
      <Field label="Description"><input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      {f.kind === 'Dedicated hosting' && <Field label="Server and database (SSPL only)"><input value={f.sizes ?? ''} onChange={(e) => setF({ ...f, sizes: e.target.value })} /></Field>}
      <Field label="Price a month, ₹ before GST" error={err && f.name.trim() ? err : undefined}><input type="number" value={price} onChange={(e) => { setPrice(e.target.value); setErr(''); }} /></Field>
      <div className="row"><Seg label="Status" value={f.status} options={['Draft', 'Active', 'Retired']} onChange={(v) => setF({ ...f, status: v })} /><Seg label="Visibility" value={f.visibility} options={['Hidden', 'Public']} onChange={(v) => setF({ ...f, visibility: v })} /></div>
    </Dialog>
  );
}
