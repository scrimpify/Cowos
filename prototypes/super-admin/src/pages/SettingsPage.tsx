import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { opsAudit, update, updatePlatform, useDb, usePlatform, type PlatformSettings } from '@cowos/proto-shared';
import { Field, Page, Panel, Switch, Tabs, useToast } from '../ui';
import { actor } from '../data';

const TABS = ['Trial and billing', 'Feature flags', 'Slugs and words'];

/** Commercial settings, feature flags and platform settings: no commercial change needs a code change (NFR-CFG-01). */
export function SettingsPage() {
  const [tab, setTab] = useState(TABS[0]);
  return (
    <Page title="Settings and flags" sub="Changes take effect without a deploy and are audited." fr="FR-SA-042 commercial settings · FR-SA-041 platform settings · FR-SA-041a feature flags · NFR-CFG-01">
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'Trial and billing' && <Commercial />}
      {tab === 'Feature flags' && <Flags />}
      {tab === 'Slugs and words' && <Words />}
    </Page>
  );
}

type NumKey = 'trialDays' | 'trialBookingMilestone' | 'graceDays' | 'trialDailyMessageCap' | 'heavySenderMonthly' | 'invoiceDay' | 'paymentTermsDays';
const RANGES: Record<NumKey, [number, number, string, string]> = {
  trialDays: [1, 90, 'Trial days', 'How long a new trial runs.'],
  trialBookingMilestone: [1, 1000, 'Trial bookings', 'The trial ends at this many bookings, if sooner.'],
  graceDays: [1, 180, 'Grace days after the trial', 'The site stays live this long without a plan.'],
  trialDailyMessageCap: [0, 1000, 'SMS and WhatsApp a day in trial', '0 sends every message by email.'],
  heavySenderMonthly: [1, 1000000, 'Heavy-sender alert, messages a month', 'SSPL is alerted once per tenant per month above this.'],
  invoiceDay: [1, 28, 'Invoice day of the month', 'When the monthly invoices are raised.'],
  paymentTermsDays: [1, 60, 'Payment terms, days', 'An invoice is overdue after this.'],
};

function Commercial() {
  const p = usePlatform();
  const toast = useToast();
  const s = p.settings;
  const [f, setF] = useState<Record<string, string>>(() => ({
    ...Object.fromEntries(Object.keys(RANGES).map((k) => [k, String(s[k as NumKey])])),
    whatsapp: String(s.messagePrice.whatsapp), sms: String(s.messagePrice.sms), email: String(s.messagePrice.email),
  }));
  const [err, setErr] = useState<Record<string, string>>({});
  function save() {
    const e: Record<string, string> = {};
    for (const [k, [lo, hi, name]] of Object.entries(RANGES)) {
      const v = f[k]; const n = Number(v);
      if (v.trim() === '' || !Number.isInteger(n) || n < lo || n > hi) e[k] = `${name}: a whole number from ${lo.toLocaleString('en-IN')} to ${hi.toLocaleString('en-IN')}.`;
    }
    for (const k of ['whatsapp', 'sms', 'email']) { const n = Number(f[k]); if (f[k].trim() === '' || !Number.isFinite(n) || n < 0 || n > 10) e[k] = 'A price in ₹ from 0 to 10.'; }
    setErr(e);
    if (Object.keys(e).length) return toast('Nothing saved. Fix the settings marked in red.');
    const changed: string[] = [];
    updatePlatform((x) => {
      for (const k of Object.keys(RANGES) as NumKey[]) { const n = Number(f[k]); if (x.settings[k] !== n) { changed.push(`${RANGES[k][2]} ${x.settings[k]} → ${n}`); (x.settings as PlatformSettings)[k] = n; } }
      for (const k of ['whatsapp', 'sms', 'email'] as const) { const n = Number(f[k]); if (x.settings.messagePrice[k] !== n) { changed.push(`${k} price ₹${x.settings.messagePrice[k]} → ₹${n}`); x.settings.messagePrice[k] = n; } }
      if (changed.length) opsAudit(x, actor(), `Commercial settings: ${changed.join('; ')}`);
    });
    toast(changed.length ? 'Saved. New values apply to trials started and invoices raised from now on.' : 'No changes to save.');
  }
  const num = (k: string, extra?: { step?: string }) => <input type="number" step={extra?.step} value={f[k]} aria-invalid={!!err[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: '' }); }} />;
  return (
    <>
      <Panel title="Trial" pad>
        <div className="formgrid">{(['trialDays', 'trialBookingMilestone', 'graceDays', 'trialDailyMessageCap'] as NumKey[]).map((k) => <Field key={k} label={RANGES[k][2]} hint={RANGES[k][3]} error={err[k]}>{num(k)}</Field>)}</div>
        <p className="small muted" style={{ margin: '12px 0 0' }}>A change applies to trials started after it. To change one running trial, use the tenant's Trial and flags tab.</p>
      </Panel>
      <Panel title="Billing" pad>
        <div className="formgrid">
          {(['invoiceDay', 'paymentTermsDays', 'heavySenderMonthly'] as NumKey[]).map((k) => <Field key={k} label={RANGES[k][2]} hint={RANGES[k][3]} error={err[k]}>{num(k)}</Field>)}
          <Field label="WhatsApp, ₹ a message above the allowance" error={err.whatsapp}>{num('whatsapp', { step: '0.01' })}</Field>
          <Field label="SMS, ₹ a message" error={err.sms}>{num('sms', { step: '0.01' })}</Field>
          <Field label="Email, ₹ a message" error={err.email}>{num('email', { step: '0.01' })}</Field>
        </div>
        <p className="small muted" style={{ margin: '12px 0 0' }}>Plan fees and allowances are on <Link to="/plans">Plans and add-ons</Link>. Issued invoices never change. Sample prices.</p>
      </Panel>
      <button className="btn primary" onClick={save}>Save settings</button>
    </>
  );
}

function Flags() {
  const p = usePlatform();
  const db = useDb();
  const toast = useToast();
  const flags = [
    { key: 'usage_plan_enabled', on: db.billing.usagePlanEnabled, overrides: p.settings.usageOverride.length, text: 'Usage plans are shown on the pricing page and can be assigned. Off at launch; tenants already on a Usage plan stay on it. Metering runs either way.',
      set: (v: boolean) => update((d) => { d.billing.usagePlanEnabled = v; }) },
    { key: 'manual_verification_required', on: p.settings.manualVerification, overrides: p.settings.verifyOverride.length, text: 'Every first publish waits for SSPL in the review queue. Off: it goes live once the automatic checks pass.',
      set: (v: boolean) => updatePlatform((x) => { x.settings.manualVerification = v; }) },
  ];
  return (
    <Panel title="Feature flags" actions={<span className="small muted">Flags never gate features by plan (FR-PL-061)</span>}>
      {flags.map((f) => (
        <div key={f.key} className="lrow">
          <div className="grow"><div className="t mono">{f.key}</div><div className="s">{f.text}{f.overrides ? ` · ${f.overrides} tenant override${f.overrides > 1 ? 's' : ''}` : ''}</div></div>
          <Switch on={f.on} label={f.on ? 'On' : 'Off'} onChange={(v) => { f.set(v); updatePlatform((x) => opsAudit(x, actor(), `Flag ${f.key} turned ${v ? 'on' : 'off'}`)); toast(`${f.key} is ${v ? 'on' : 'off'}.`); }} />
        </div>
      ))}
    </Panel>
  );
}

function Words() {
  const p = usePlatform();
  const toast = useToast();
  return (
    <div className="cols2">
      <ListEditor title="Reserved slugs" hint="No tenant can take these as its address (FR-SA-041, C31)." items={p.settings.reservedSlugs} pattern={/^[a-z0-9-]{2,30}$/} bad="Lower-case letters, numbers and hyphens, 2 to 30 characters."
        onChange={(items, what) => { updatePlatform((x) => { x.settings.reservedSlugs = items; opsAudit(x, actor(), `Reserved slugs: ${what}`); }); toast('Saved.'); }} />
      <ListEditor title="Blocked words" hint="A website with one of these goes to the review queue (content scan)." items={p.settings.blockedWords} pattern={/^.{2,40}$/} bad="2 to 40 characters."
        onChange={(items, what) => { updatePlatform((x) => { x.settings.blockedWords = items; opsAudit(x, actor(), `Blocked words: ${what}`); }); toast('Saved.'); }} />
    </div>
  );
}

function ListEditor({ title, hint, items, pattern, bad, onChange }: { title: string; hint: string; items: string[]; pattern: RegExp; bad: string; onChange: (items: string[], what: string) => void }) {
  const [v, setV] = useState('');
  const [err, setErr] = useState('');
  const add = () => {
    const w = v.trim().toLowerCase();
    if (!pattern.test(w)) return setErr(bad);
    if (items.includes(w)) return setErr(`"${w}" is already on the list.`);
    onChange([...items, w], `added "${w}"`); setV('');
  };
  return (
    <Panel title={title}>
      <div className="body stack">
        <p className="small muted" style={{ margin: 0 }}>{hint}</p>
        <div className="chips">{items.map((w) => <span key={w} className="chip">{w}<button aria-label={`Remove ${w}`} onClick={() => onChange(items.filter((x) => x !== w), `removed "${w}"`)}><X size={12} /></button></span>)}</div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input aria-label={`Add to ${title}`} value={v} aria-invalid={!!err} onChange={(e) => { setV(e.target.value); setErr(''); }} />
          <button className="btn" type="submit">Add</button>
        </form>
        {err && <p role="alert" className="small" style={{ color: 'var(--error)', margin: 0 }}>{err}</p>}
      </div>
    </Panel>
  );
}
