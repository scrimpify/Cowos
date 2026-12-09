import { useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { audit, inr, uid, update, useDb, type CancellationPolicy } from '@cowos/proto-shared';
import { Dialog, Field, Page, Tabs, Tag, useToast } from '../ui';

const hrs = (h: number) => (h === 0 ? 'after that' : h % 24 === 0 && h >= 48 ? `${h / 24} days before` : `${h} hours before`);

/** FR-TA-081: the customer-facing text is generated from the rules, so text and behaviour always match. */
export function policyText(p: CancellationPolicy): string {
  const tiers = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore);
  return tiers.map((t) => (t.hoursBefore === 0
    ? `${t.refundPct}% refund if you cancel later than that`
    : `${t.refundPct}% refund if you cancel at least ${hrs(t.hoursBefore).replace(' before', '')} before start`)).join('. ') + '.';
}

export function refundFor(p: CancellationPolicy, hoursBefore: number, paid: number): number {
  const t = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore).find((x) => hoursBefore >= x.hoursBefore);
  return Math.round((paid * (t?.refundPct ?? 0)) / 100);
}

function problems(p: CancellationPolicy): string[] {
  const out: string[] = [];
  const t = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore);
  if (!t.some((x) => x.hoursBefore === 0)) out.push('Add a last tier at 0 hours so every cancellation has a refund rule.');
  if (new Set(t.map((x) => x.hoursBefore)).size !== t.length) out.push('Two tiers share the same hours.');
  for (let i = 1; i < t.length; i++) if (t[i].refundPct > t[i - 1].refundPct) out.push('A later cancellation cannot refund more than an earlier one.');
  if (t.some((x) => x.refundPct < 0 || x.refundPct > 100)) out.push('Refund must be between 0 and 100%.');
  return out;
}

const NEW: Omit<CancellationPolicy, 'id'> = { name: 'New policy', tiers: [{ hoursBefore: 24, refundPct: 100 }, { hoursBefore: 0, refundPct: 0 }] };

export function Policies() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Cancellation');
  return (
    <Page title="Policies" sub="Refund rules and the legal pages customers see." feat="F05 cancellation policy and legal pages (US-4.3, FR-TA-080 to 082)">
      <Tabs tabs={['Cancellation', 'Privacy and terms']} value={tab} onChange={setTab} />
      {tab === 'Cancellation' ? <Cancellation toast={toast} /> : <Legal toast={toast} />}
    </Page>
  );
}

function Cancellation({ toast }: { toast: (m: string) => void }) {
  const db = useDb();
  const [sel, setSel] = useState(db.policies[0]?.id);
  const [hoursAway, setHoursAway] = useState(5);
  const [paid, setPaid] = useState(1180);
  const [del, setDel] = useState(false);
  const p = db.policies.find((x) => x.id === sel) ?? db.policies[0];
  const ps = db.policySettings;
  const used = db.products.filter((x) => x.policyId === p?.id);
  const issues = p ? problems(p) : [];

  const edit = (fn: (x: CancellationPolicy) => void, what: string) => {
    update((d) => { const x = d.policies.find((y) => y.id === p.id)!; fn(x); audit(d, 'Policy', `${what} on ${x.name}`); });
  };
  const setPs = (fn: (x: typeof ps) => void) => update((d) => { fn(d.policySettings); });

  if (!p) return null;
  return (
    <div className="grid2" style={{ gridTemplateColumns: 'minmax(220px, 1fr) 2fr', alignItems: 'start' }}>
      <div>
        <div className="list">
          {db.policies.map((x) => (
            <button key={x.id} className="lrow" style={{ width: "100%", textAlign: "left", font: "inherit", color: "var(--text)", background: x.id === p.id ? "var(--primary-tint)" : "var(--surface)", border: "1px solid " + (x.id === p.id ? "var(--primary)" : "var(--border)"), borderRadius: 8, marginBottom: 6, cursor: "pointer" }} onClick={() => setSel(x.id)}>
              <div className="grow"><div className="t">{x.name}</div><div className="s">{db.products.filter((y) => y.policyId === x.id).length} products</div></div>
            </button>
          ))}
        </div>
        <button className="btn" style={{ marginTop: 12 }} onClick={() => { const id = uid('pol'); update((d) => { d.policies.push({ id, ...structuredClone(NEW) }); audit(d, 'Policy', 'Added a cancellation policy'); }); setSel(id); }}><Plus size={16} /> New policy</button>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <Field label="Policy name"><input type="text" value={p.name} onChange={(e) => edit((x) => { x.name = e.target.value; }, 'Renamed')} /></Field>

        <h3 style={{ margin: '16px 0 8px' }}>Refund tiers</h3>
        {p.tiers.map((t, i) => (
          <div className="row" key={i} style={{ gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span>If cancelled at least</span>
            <input type="number" min={0} style={{ width: 90 }} aria-label={`Hours before, tier ${i + 1}`} value={t.hoursBefore} onChange={(e) => edit((x) => { x.tiers[i].hoursBefore = Math.max(0, Number(e.target.value) || 0); }, 'Changed a tier')} />
            <span>hours before start, refund</span>
            <input type="number" min={0} max={100} style={{ width: 80 }} aria-label={`Refund percent, tier ${i + 1}`} value={t.refundPct} onChange={(e) => edit((x) => { x.tiers[i].refundPct = Math.min(100, Math.max(0, Number(e.target.value) || 0)); }, 'Changed a tier')} />
            <span>%</span>
            <button className="btn sm" aria-label={`Remove tier ${i + 1}`} disabled={p.tiers.length <= 1} onClick={() => edit((x) => { x.tiers.splice(i, 1); }, 'Removed a tier')}><Trash2 size={14} /></button>
          </div>
        ))}
        <button className="btn sm" onClick={() => edit((x) => { x.tiers.push({ hoursBefore: 1, refundPct: 0 }); }, 'Added a tier')}><Plus size={14} /> Add tier</button>
        {issues.map((m) => <p key={m} className="small" style={{ color: 'var(--error)', display: 'flex', gap: 6, margin: '8px 0 0' }}><AlertTriangle size={16} /> {m}</p>)}

        <h3 style={{ margin: '20px 0 8px' }}>What customers read</h3>
        <p className="card" style={{ padding: 12, background: 'var(--sunken)', margin: 0 }}>{policyText(p)}{ps.customerNote ? ` ${ps.customerNote}` : ''}</p>
        <p className="hint">Generated from the tiers, so the text always matches what happens. Your note below is added at the end.</p>

        <h3 style={{ margin: '20px 0 8px' }}>Try it</h3>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <span>Booking of</span><input type="number" style={{ width: 110 }} aria-label="Amount paid" value={paid} onChange={(e) => setPaid(Number(e.target.value) || 0)} />
          <span>cancelled</span><input type="number" min={0} style={{ width: 80 }} aria-label="Hours before start" value={hoursAway} onChange={(e) => setHoursAway(Number(e.target.value) || 0)} />
          <span>hours before start: refund <b className="money">{inr(refundFor(p, hoursAway, paid))}</b></span>
        </div>

        <p className="small muted" style={{ marginTop: 16 }}>Used by: {used.length ? used.map((x) => x.name).join(', ') : 'no products yet'}.</p>
        <button className="btn danger sm" disabled={used.length > 0 || db.policies.length <= 1} title={used.length ? 'Move its products to another policy first' : undefined} onClick={() => setDel(true)}>Delete policy</button>
      </div>

      <div className="card" style={{ padding: 20, gridColumn: '1 / -1' }}>
        <h3 style={{ margin: '0 0 12px' }}>Rules for every policy</h3>
        <div className="grid2">
          <Field label="No-show"><input type="text" value={ps.noShowRule} onChange={(e) => setPs((x) => { x.noShowRule = e.target.value; })} /></Field>
          <Field label="Reschedule"><input type="text" value={ps.rescheduleRule} onChange={(e) => setPs((x) => { x.rescheduleRule = e.target.value; })} /></Field>
          <Field label="Payment gateway fee on refunds" hint="Razorpay keeps its fee on a refund."><select value={ps.gatewayFeeHandling} onChange={(e) => setPs((x) => { x.gatewayFeeHandling = e.target.value as typeof ps.gatewayFeeHandling; })}><option>Tenant absorbs</option><option>Deduct from refund</option></select></Field>
          <Field label="Booking-ending alert" hint="Monthly and weekly customers are told this many days before their booking ends (C16)."><input type="number" min={1} max={14} value={ps.bookingEndingAlertDays} onChange={(e) => setPs((x) => { x.bookingEndingAlertDays = Math.min(14, Math.max(1, Number(e.target.value) || 1)); })} /></Field>
        </div>
        <Field label="Your note to customers (optional)"><input type="text" value={ps.customerNote} maxLength={160} onChange={(e) => setPs((x) => { x.customerNote = e.target.value; })} /></Field>
      </div>

      {del && (
        <Dialog title={`Delete ${p.name}?`} onClose={() => setDel(false)}>
          <p>No product uses it. This cannot be undone.</p>
          <div className="row"><button className="btn danger" onClick={() => { const name = p.name; update((d) => { d.policies = d.policies.filter((x) => x.id !== p.id); audit(d, 'Policy', `Deleted ${name}`); }); setSel(db.policies.find((x) => x.id !== p.id)?.id ?? ''); setDel(false); toast('Policy deleted.'); }}>Delete</button><button className="btn" onClick={() => setDel(false)}>Cancel</button></div>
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
    const terms = `Terms of use\n\nBookings at ${loc.name} are made with ${legalName}. Prices include or exclude GST as shown at checkout. Cancellations and refunds follow the policy shown for each product. Please follow the house rules at the space and check in with your desk pass.`;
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
