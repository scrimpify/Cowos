import { useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { audit, inr, uid, update, useDb, type CancellationPolicy } from '@cowos/proto-shared';
import { Dialog, Field, Page, Tabs, Tag, useToast } from '../ui';


/** FR-TA-081: the customer-facing text is generated from the rules, so text and behaviour always match. */
export function policyText(p: CancellationPolicy): string {
  const tiers = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore);
  const back = (n: number) => (n === 100 ? 'Full refund' : n === 0 ? 'No refund' : `${n}% back`);
  return tiers.map((t, i) => (t.hoursBefore === 0
    ? `${back(t.refundPct)} later than that`
    : `${back(t.refundPct)} if you cancel ${timeLabel(t.hoursBefore)} or more before ${i === 0 ? 'the start' : ''}`.trim())).join('. ') + '.';
}

export function refundFor(p: CancellationPolicy, hoursBefore: number, paid: number): number {
  const t = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore).find((x) => hoursBefore >= x.hoursBefore);
  return Math.round((paid * (t?.refundPct ?? 0)) / 100);
}

function problems(p: CancellationPolicy): string[] {
  const out: string[] = [];
  const t = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore);
  if (!t.some((x) => x.hoursBefore === 0)) out.push('Choose what happens for cancellations later than that.');
  if (new Set(t.map((x) => x.hoursBefore)).size !== t.length) out.push('Two steps have the same notice time. Change one of them.');
  for (let i = 1; i < t.length; i++) if (t[i].refundPct > t[i - 1].refundPct) out.push("A later cancellation can't get more back than an earlier one. Lower the refund on the shorter notice.");
  if (t.some((x) => x.refundPct < 0 || x.refundPct > 100)) out.push('Refund must be between 0 and 100%.');
  return out;
}


export function Policies() {
  const toast = useToast();
  const [tab, setTab] = useState('Cancellation');
  return (
    <Page title="Cancellation rules" help={["A cancellation rule says how much money a customer gets back, depending on how early they cancel.","Use different rules for hourly, daily, weekly and monthly bookings. Each workspace picks its rules under Workspaces and prices.","Privacy and terms are the legal pages customers agree to before they pay."]} sub="How much customers get back when they cancel, and your legal pages." feat="F05 cancellation rule and legal pages (US-4.3, FR-TA-080 to 082)">
      <Tabs tabs={['Cancellation', 'Privacy and terms']} value={tab} onChange={setTab} />
      {tab === 'Cancellation' ? <Cancellation toast={toast} /> : <Legal toast={toast} />}
    </Page>
  );
}

const TIMES = [1, 2, 3, 6, 12, 24, 48, 72, 168, 336, 720];
const timeLabel = (h: number) => (h === 168 ? '1 week' : h === 336 ? '2 weeks' : h >= 24 && h % 24 === 0 ? `${h / 24} day${h > 24 ? 's' : ''}` : `${h} hour${h > 1 ? 's' : ''}`);
const PCTS = [100, 75, 50, 25, 0];

/** Ready-made rules, so most owners never edit a step. */
const TEMPLATES: { name: string; bestFor: string; about: string; tiers: CancellationPolicy['tiers'] }[] = [
  { name: 'Flexible', bestFor: 'Hourly rooms and day passes', about: 'Full refund up to 2 hours before.', tiers: [{ hoursBefore: 2, refundPct: 100 }, { hoursBefore: 0, refundPct: 0 }] },
  { name: 'Standard', bestFor: 'Day and week passes', about: 'Full refund up to a day before, half up to 6 hours before.', tiers: [{ hoursBefore: 24, refundPct: 100 }, { hoursBefore: 6, refundPct: 50 }, { hoursBefore: 0, refundPct: 0 }] },
  { name: 'Strict', bestFor: 'Monthly desks and cabins', about: 'Full refund up to a week before, half up to 3 days before.', tiers: [{ hoursBefore: 168, refundPct: 100 }, { hoursBefore: 72, refundPct: 50 }, { hoursBefore: 0, refundPct: 0 }] },
];

function Cancellation({ toast }: { toast: (m: string) => void }) {
  const db = useDb();
  const [sel, setSel] = useState(db.policies[0]?.id);
  const [del, setDel] = useState(false);
  const [adding, setAdding] = useState(false);
  const p = db.policies.find((x) => x.id === sel) ?? db.policies[0];
  const ps = db.policySettings;
  const usedBy = (id: string) => db.products.filter((x) => x.policyId === id || Object.values(x.policyByPeriod ?? {}).includes(id));
  const used = p ? usedBy(p.id) : [];
  const issues = p ? problems(p) : [];

  const edit = (fn: (x: CancellationPolicy) => void, what: string) => {
    update((d) => { const x = d.policies.find((y) => y.id === p.id)!; fn(x); audit(d, 'Policy', `${what} on ${x.name}`); });
  };
  const setPs = (fn: (x: typeof ps) => void) => update((d) => { fn(d.policySettings); });
  function addFrom(t: (typeof TEMPLATES)[number]) {
    const id = uid('pol');
    update((d) => { d.policies.push({ id, name: d.policies.some((x) => x.name === t.name) ? `${t.name} (copy)` : t.name, bestFor: t.bestFor, tiers: structuredClone(t.tiers) }); audit(d, 'Policy', `Added the ${t.name} cancellation rule`); });
    setSel(id); setAdding(false);
  }

  if (!p) return null;
  // the steps before the start, longest notice first; the 0-hour step is "later than that"
  const steps = p.tiers.map((t, i) => ({ ...t, i })).filter((t) => t.hoursBefore > 0).sort((a, b) => b.hoursBefore - a.hoursBefore);
  const last = p.tiers.findIndex((t) => t.hoursBefore === 0);
  const examples = [168, 48, 12, 1];

  return (
    <div className="grid2 rulesplit">
      <div>
        <div className="list">
          {db.policies.map((x) => (
            <button key={x.id} className="lrow" style={{ width: '100%', textAlign: 'left', font: 'inherit', color: 'var(--text)', background: x.id === p.id ? 'var(--primary-tint)' : 'var(--surface)', border: '1px solid ' + (x.id === p.id ? 'var(--primary)' : 'var(--border)'), borderRadius: 8, marginBottom: 6, cursor: 'pointer' }} onClick={() => setSel(x.id)}>
              <div className="grow"><div className="t">{x.name}</div><div className="s">{x.bestFor ? `${x.bestFor} · ` : ''}{usedBy(x.id).length} workspace{usedBy(x.id).length === 1 ? '' : 's'}</div></div>
            </button>
          ))}
        </div>
        <button className="btn" style={{ marginTop: 12 }} onClick={() => setAdding(true)}><Plus size={16} /> New rule</button>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div className="grid2">
          <Field label="Rule name"><input type="text" value={p.name} onChange={(e) => edit((x) => { x.name = e.target.value; }, 'Renamed')} /></Field>
          <Field label="Good for (optional)"><input type="text" value={p.bestFor ?? ''} placeholder="e.g. Meeting rooms" onChange={(e) => edit((x) => { x.bestFor = e.target.value; }, 'Changed what it is for')} /></Field>
        </div>

        <h3 style={{ margin: '16px 0 4px' }}>How much customers get back</h3>
        <p className="muted small" style={{ margin: '0 0 12px' }}>Read each line as a sentence. The earlier they cancel, the more they get back.</p>
        <div className="list" style={{ padding: '4px 16px' }}>
          {steps.map((t, n) => (
            <div className="row" key={t.i} style={{ gap: 8, padding: '10px 0', borderTop: n ? '1px solid var(--line)' : 0, flexWrap: 'wrap', alignItems: 'center' }}>
              <select style={{ width: 150 }} aria-label={`Refund, step ${n + 1}`} value={t.refundPct} onChange={(e) => edit((x) => { x.tiers[t.i].refundPct = +e.target.value; }, 'Changed a step')}>{PCTS.map((v) => <option key={v} value={v}>{v === 100 ? 'Full refund' : `${v}% back`}</option>)}</select>
              <span>if they cancel</span>
              <select style={{ width: 120 }} aria-label={`Notice, step ${n + 1}`} value={t.hoursBefore} onChange={(e) => edit((x) => { x.tiers[t.i].hoursBefore = +e.target.value; }, 'Changed a step')}>{[...new Set([...TIMES, t.hoursBefore])].sort((a, b) => a - b).map((h) => <option key={h} value={h}>{timeLabel(h)}</option>)}</select>
              <span>or more before the start</span>
              <button className="iconbtn sm" style={{ marginLeft: 'auto' }} aria-label={`Remove step ${n + 1}`} disabled={steps.length <= 1} onClick={() => edit((x) => { x.tiers.splice(t.i, 1); }, 'Removed a step')}><Trash2 size={14} /></button>
            </div>
          ))}
          <div className="row" style={{ gap: 8, padding: '10px 0', borderTop: '1px solid var(--line)', alignItems: 'center' }}>
            <span><b>Later than that:</b></span>
            <select style={{ width: 150 }} aria-label="Refund later than that" value={last >= 0 ? p.tiers[last].refundPct : 0} onChange={(e) => edit((x) => { const k = x.tiers.findIndex((y) => y.hoursBefore === 0); if (k >= 0) x.tiers[k].refundPct = +e.target.value; else x.tiers.push({ hoursBefore: 0, refundPct: +e.target.value }); }, 'Changed the last step')}>{PCTS.map((v) => <option key={v} value={v}>{v === 0 ? 'No refund' : v === 100 ? 'Full refund' : `${v}% back`}</option>)}</select>
          </div>
        </div>
        {steps.length < 3 && <button className="btn sm" style={{ marginTop: 8 }} onClick={() => edit((x) => { const lowest = Math.min(...x.tiers.filter((y) => y.hoursBefore > 0).map((y) => y.hoursBefore), 999); const h = [...TIMES].reverse().find((v) => v < lowest) ?? 1; x.tiers.push({ hoursBefore: h, refundPct: 25 }); }, 'Added a step')}><Plus size={14} /> Add a step</button>}
        {issues.map((m) => <p key={m} className="small" style={{ color: 'var(--error)', display: 'flex', gap: 6, margin: '8px 0 0' }}><AlertTriangle size={16} /> {m}</p>)}

        <h3 style={{ margin: '20px 0 8px' }}>What customers see at checkout</h3>
        <p className="card" style={{ padding: 12, background: 'var(--sunken)', margin: 0 }}>{policyText(p)}{ps.customerNote ? ` ${ps.customerNote}` : ''}</p>

        <h3 style={{ margin: '20px 0 8px' }}>For example, a {inr(1000)} booking</h3>
        <div className="list" style={{ padding: '2px 16px' }}>
          {examples.map((h, n) => <div key={h} className="row between" style={{ padding: '8px 0', borderTop: n ? '1px solid var(--line)' : 0 }}><span>Cancelled {timeLabel(h)} before</span><b className="money">{inr(refundFor(p, h, 1000))} back</b></div>)}
        </div>

        <p className="small muted" style={{ marginTop: 16 }}>Used by: {used.length ? used.map((x) => x.name).join(', ') : 'no workspaces yet'}. Choose the rule for each workspace under Workspaces and prices.</p>
        <button className="btn danger sm" disabled={used.length > 0 || db.policies.length <= 1} title={used.length ? 'Move its workspaces to another rule first' : undefined} onClick={() => setDel(true)}>Delete rule</button>
      </div>

      <details className="card" style={{ padding: 20, gridColumn: '1 / -1' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>More settings, for every rule</summary>
        <div className="grid2" style={{ marginTop: 14 }}>
          <Field label="If a customer doesn't turn up"><input type="text" value={ps.noShowRule} onChange={(e) => setPs((x) => { x.noShowRule = e.target.value; })} /></Field>
          <Field label="Changing the date or time"><input type="text" value={ps.rescheduleRule} onChange={(e) => setPs((x) => { x.rescheduleRule = e.target.value; })} /></Field>
          <Field label="Razorpay's fee on a refund" hint="Razorpay keeps its fee when you refund."><select value={ps.gatewayFeeHandling} onChange={(e) => setPs((x) => { x.gatewayFeeHandling = e.target.value as typeof ps.gatewayFeeHandling; })}><option value="Tenant absorbs">I pay it, the customer gets the full refund</option><option value="Deduct from refund">Take it out of the refund</option></select></Field>
          <Field label="Remind monthly and weekly customers before their booking ends" hint="Days before the end date."><input type="number" min={1} max={14} value={ps.bookingEndingAlertDays} onChange={(e) => setPs((x) => { x.bookingEndingAlertDays = Math.min(14, Math.max(1, Number(e.target.value) || 1)); })} /></Field>
        </div>
        <Field label="A note added after the rule (optional)"><input type="text" value={ps.customerNote} maxLength={160} placeholder="e.g. Call us if your plans change, we'll try to help." onChange={(e) => setPs((x) => { x.customerNote = e.target.value; })} /></Field>
      </details>

      {adding && (
        <Dialog title="Start from a ready-made rule" onClose={() => setAdding(false)}>
          <p className="muted small" style={{ marginTop: 0 }}>You can change every step after.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {TEMPLATES.map((t) => (
              <button key={t.name} className="lrow" style={{ textAlign: 'left', font: 'inherit', color: 'var(--text)', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer' }} onClick={() => addFrom(t)}>
                <div className="grow"><div className="t">{t.name} <span className="muted small">· {t.bestFor}</span></div><div className="s">{t.about}</div></div>
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {del && (
        <Dialog title={`Delete ${p.name}?`} onClose={() => setDel(false)}>
          <p>No workspace uses it. This cannot be undone.</p>
          <div className="row"><button className="btn danger" onClick={() => { const name = p.name; update((d) => { d.policies = d.policies.filter((x) => x.id !== p.id); audit(d, 'Policy', `Deleted ${name}`); }); setSel(db.policies.find((x) => x.id !== p.id)?.id ?? ''); setDel(false); toast('Rule deleted.'); }}>Delete</button><button className="btn" onClick={() => setDel(false)}>Cancel</button></div>
        </Dialog>
      )}
    </div>
  );
}

function Legal({ toast }: { toast: (m: string) => void }) {
  const db = useDb();
  const t = db.tenant;
  const l = db.policySettings.legal;
  const [name, setName] = useState(l?.grievanceName ?? '');
  const [email, setEmail] = useState(l?.grievanceEmail ?? '');
  const [legalName, setLegalName] = useState(l?.legalName ?? t.brand.name);
  const [warn, setWarn] = useState(false);
  const ok = name.trim() && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && legalName.trim();
  const loc = db.locations[0];

  function generate() {
    const privacy = `Privacy policy\n\n${legalName} ("we") runs ${loc.name} at ${loc.address}, ${loc.city}. We collect your name, phone, email and booking history to run your bookings and send you desk passes and reminders. We do not sell your data. Payments are processed by Razorpay; we never see your card number.\n\nTo ask about or delete your data, contact our grievance officer ${name} at ${email}.`;
    const terms = `Terms of use\n\nBookings at ${loc.name} are made with ${legalName}. Prices include or exclude GST as shown at checkout. Cancellations and refunds follow the rule shown for each workspace. Please follow the house rules at the space and check in with your desk pass.`;
    update((d) => { d.policySettings.legal = { grievanceName: name, grievanceEmail: email, legalName, privacy, terms, edited: false }; audit(d, 'Policy', 'Generated privacy policy and terms'); });
    toast('Pages generated and linked in your website footer.');
  }
  const edit = (k: 'privacy' | 'terms', v: string) => update((d) => { d.policySettings.legal![k] = v; d.policySettings.legal!.edited = true; });

  return (
    <>
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <div className="grid2">
          <Field label="Legal name of your business"><input type="text" value={legalName} onChange={(e) => setLegalName(e.target.value)} /></Field>
          <span />
          <Field label="Grievance officer name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Grievance officer email"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        </div>
        <button className="btn primary" disabled={!ok} onClick={() => (l?.edited ? setWarn(true) : generate())}>{l ? 'Generate again' : 'Generate privacy policy and terms'}</button>
      </div>
      {l && (
        <div className="grid2">
          {(['privacy', 'terms'] as const).map((k) => (
            <div className="card" style={{ padding: 20 }} key={k}>
              <h3 style={{ marginTop: 0 }}>{k === 'privacy' ? 'Privacy policy' : 'Terms of use'} {l.edited && <Tag kind="warn">Edited by you</Tag>}</h3>
              <textarea rows={12} style={{ width: '100%' }} aria-label={k} value={l[k]} onChange={(e) => edit(k, e.target.value)} />
            </div>
          ))}
          <p className="hint" style={{ gridColumn: '1 / -1' }}>Both pages are linked in your website footer. If you edit the text, you are responsible for it being right and lawful. Cowos does not give legal advice.</p>
        </div>
      )}
      {warn && (
        <Dialog title="Replace your edits?" onClose={() => setWarn(false)}>
          <p>Generating again replaces the text you edited. Your edits are your responsibility, and they are lost.</p>
          <div className="row"><button className="btn primary" onClick={() => { generate(); setWarn(false); }}>Replace</button><button className="btn" onClick={() => setWarn(false)}>Keep my edits</button></div>
        </Dialog>
      )}
    </>
  );
}
