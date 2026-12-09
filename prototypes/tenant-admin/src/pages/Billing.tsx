import { useState } from 'react';
import { AlertTriangle, Download, Info } from 'lucide-react';
import { addDays, audit, estimateOn, inr, messageLines, niceDate, requestSlabs, serverUsageEstimate, storageSlabs, todayIso, uid, update, useDb, type Plan } from '@cowos/proto-shared';
import { Dialog, Field, Page, Tag, useToast } from '../ui';

const GST = 0.18;
const gst = (n: number) => Math.round(n * GST);
const nextFirst = (iso: string) => { const d = new Date(iso + 'T00:00'); return new Date(d.getFullYear(), d.getMonth() + 1, 2).toISOString().slice(0, 8) + '01'; };
const CHANNEL: Record<string, string> = { whatsapp: 'WhatsApp', sms: 'SMS', email: 'Email' };
const OFFERS: Record<string, { ok: boolean; why?: string; text?: string; months?: number }> = {
  WELCOME6: { ok: true, text: '100% off the plan fee and server usage for 6 months, and ₹500 of messages each month', months: 6 },
  OLD2025: { ok: false, why: 'This code has expired.' },
  USEDUP1: { ok: false, why: 'This code has been used up.' },
  PAUSED1: { ok: false, why: 'This code is paused.' },
};

/** Billing with SSPL (F13 FR-TA-175, 176, 181, 182, 183). Phase 2 per D22/C27: at launch SSPL runs billing in Super Admin. No wallet (D27). */
export function Billing() {
  const db = useDb();
  const toast = useToast();
  const b = db.billing;
  const t = db.tenant;
  const today = todayIso();
  const [choose, setChoose] = useState(false);
  const [cancelSwitch, setCancelSwitch] = useState(false);
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [alertText, setAlertText] = useState(b.alertAmount ? String(b.alertAmount) : '');

  const plan = b.plans.find((p) => p.id === b.planId);
  const offerable = b.plans.filter((p) => p.active && p.visibility === 'Public' && (p.type === 'Fixed fee' || b.usagePlanEnabled));
  const trial = t.status === 'Trial';
  const unpaid = b.invoices.filter((i) => !i.paid);
  const due = unpaid.slice().sort((a, c) => a.due.localeCompare(c.due))[0];
  const dueAmt = (i: { lines: { amount: number }[] }) => { const s = i.lines.reduce((n, l) => n + l.amount, 0); return s + gst(s); };
  const msgs = messageLines(b, plan).map((m) => (trial ? { ...m, extra: 0, amount: 0 } : m));
  const msgTotal = msgs.reduce((n, m) => n + m.amount, 0);
  const bookingsValue = db.bookings.filter((x) => x.date.startsWith(today.slice(0, 7)) && x.status !== 'Cancelled').reduce((n, x) => n + x.amount, 0);
  const trialEnds = addDays(today, t.trial.days - t.trial.dayOf);
  const free = !!b.offer;
  const usageEst = serverUsageEstimate(b);
  const planFee = plan?.type === 'Fixed fee' ? plan.fee ?? 0 : 0;
  const monthTotal = (free ? 0 : plan?.type === 'Usage' ? usageEst : planFee) + msgTotal;

  const status = trial
    ? { kind: 'warn' as const, text: `Trial ends ${niceDate(trialEnds)}. No charges during the trial.`, action: 'Choose a plan' }
    : due
      ? { kind: (due.due < today ? 'bad' : 'warn') as 'bad' | 'warn', text: `${inr(dueAmt(due))} due by ${niceDate(due.due)}${due.due < today ? '. Past due' : ''}.`, action: 'Pay now' }
      : { kind: 'ok' as const, text: 'Nothing due.', action: '' };

  function pay(id: string) {
    update((d) => { const i = d.billing.invoices.find((x) => x.id === id)!; i.paid = true; audit(d, 'Refund', `Paid server invoice ${i.number}`); });
    toast('Paid through Razorpay (simulated). Receipt sent by email.');
  }
  function applyCode() {
    if (b.offer) return setCodeMsg({ ok: false, text: 'This tenant already has a code. One code per tenant.' });
    if (b.offerAttempts >= 5) return setCodeMsg({ ok: false, text: 'Too many attempts. Try again in an hour.' });
    const o = OFFERS[code.trim().toUpperCase()];
    update((d) => { d.billing.offerAttempts += 1; });
    if (!o) return setCodeMsg({ ok: false, text: 'We could not find that code.' });
    if (!o.ok) return setCodeMsg({ ok: false, text: o.why! });
    update((d) => { d.billing.offer = { code: code.trim().toUpperCase(), text: o.text!, monthsLeft: o.months! }; audit(d, 'Pricing', `Entered offer code ${code.trim().toUpperCase()}`); });
    setCodeMsg({ ok: true, text: o.text! }); setCode('');
  }
  function saveAlert() {
    const n = Number(alertText);
    update((d) => { d.billing.alertAmount = n > 0 ? n : undefined; });
    toast(n > 0 ? `You will be told at 80% and 100% of ${inr(n)}.` : 'Usage alert cleared.');
  }

  return (
    <Page title="Billing" sub="What you pay SSPL for Cowos. Cowos takes 0% of your bookings." feat="F13 billing, plans and offer codes (FR-TA-175, 176, 181, 182, 183). Phase 2 screen (D22, C27)">
      <div className="alert info" style={{ display: 'flex', gap: 8 }}><Info size={18} style={{ flex: 'none', marginTop: 2 }} /><span>This is a <b>Phase 2</b> screen. At launch SSPL runs billing from Super Admin, you get every invoice and payment link by email and WhatsApp, and Tenant Admin shows only the status banner. There is no wallet: messages are lines on the invoice (D27).</span></div>

      <div className={`alert ${status.kind}`} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ flex: 1 }}><b>{status.text}</b>{trial && ` ${t.trial.bookingsSoFar} of ${t.trial.milestone} bookings, ${t.trial.days - t.trial.dayOf} days left.`}</span>
        {trial && <button className="btn primary sm" onClick={() => setChoose(true)}>{status.action}</button>}
        {!trial && due && <button className="btn primary sm" onClick={() => pay(due.id)}>{status.action}</button>}
      </div>

      <div className="grid2" style={{ alignItems: 'start' }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>This month so far</h3>
          {trial ? <p className="muted">You are on the free trial, so nothing is billed. Messages in the trial are free up to a daily cap.</p> : (
            <>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div><b>{plan?.type === 'Usage' ? 'Usage plan' : 'Fixed plan'} · {plan?.name}</b><div className="muted small">{plan?.blurb}</div></div>
                <button className="btn sm" onClick={() => setChoose(true)}>Change</button>
              </div>
              {b.scheduled && (
                <p className="small" style={{ margin: '8px 0 0' }}>Switching to <b>{b.plans.find((p) => p.id === b.scheduled!.planId)?.name}</b> from {niceDate(b.scheduled.from)}. <button className="linklike" onClick={() => setCancelSwitch(true)}>Cancel</button></p>
              )}
              {free && <p className="small" style={{ color: 'var(--success)' }}>Offer {b.offer!.code}: plan fee and server usage free, {b.offer!.monthsLeft} months left.</p>}
              <table style={{ marginTop: 12, width: '100%' }}><tbody>
                {plan?.type === 'Fixed fee'
                  ? <tr><td>Plan fee</td><td className="money" style={{ textAlign: 'right' }}>{free ? <s>{inr(planFee)}</s> : inr(planFee)}</td></tr>
                  : <>
                    <tr><td>Server requests · {b.usage.requests.toLocaleString('en-IN')} units</td><td className="money" style={{ textAlign: 'right' }}>{inr(requestSlabs(b.usage.requests).reduce((n, l) => n + l.amount, 0))}</td></tr>
                    {requestSlabs(b.usage.requests).map((l) => <tr key={l.label}><td className="muted small" style={{ paddingLeft: 16 }}>{l.label}: {l.units.toLocaleString('en-IN')}</td><td className="muted small" style={{ textAlign: 'right' }}>{inr(l.amount)}</td></tr>)}
                    <tr><td>Storage · {b.usage.storage.toLocaleString('en-IN')} units</td><td className="money" style={{ textAlign: 'right' }}>{inr(storageSlabs(b.usage.storage).reduce((n, l) => n + l.amount, 0))}</td></tr>
                  </>}
                {msgs.filter((m) => m.amount > 0).map((m) => <tr key={m.channel}><td>{CHANNEL[m.channel]} above allowance · {m.extra.toLocaleString('en-IN')} messages</td><td className="money" style={{ textAlign: 'right' }}>{inr(m.amount)}</td></tr>)}
                <tr><td><b>About</b></td><td className="money" style={{ textAlign: 'right' }}><b>{inr(monthTotal)} + GST</b></td></tr>
              </tbody></table>
              <p className="hint">{plan?.type === 'Usage' ? 'Estimate. Final on the 1st.' : 'Estimate of the message lines. Final on the 1st.'} Sample prices in this prototype.</p>
              {b.usagePlanEnabled && plan && (() => { const other = b.plans.find((p) => p.id !== plan.id && p.active && (p.type !== plan.type)); return other ? <p className="small muted">Last month on {other.name}: about {inr(estimateOn(b, other))}.</p> : null; })()}
            </>
          )}
          <p className="small" style={{ marginBottom: 0 }}>0% commission: <b>₹0</b> on <b>{inr(bookingsValue)}</b> of bookings this month.</p>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Messages this month</h3>
          {msgs.map((m) => {
            const pct = m.allowance ? Math.min(100, (m.used / m.allowance) * 100) : 0;
            return (
              <div key={m.channel} style={{ margin: '10px 0' }}>
                <div className="row" style={{ justifyContent: 'space-between' }}><span>{CHANNEL[m.channel]}</span><span className="small">{m.used.toLocaleString('en-IN')}{m.allowance && !trial ? ` of ${m.allowance.toLocaleString('en-IN')}` : ''}</span></div>
                <div className="progress" style={{ display: 'block', width: '100%' }}><i style={{ width: `${pct}%`, background: m.extra > 0 ? 'var(--warning)' : undefined }} /></div>
                {m.extra > 0 && <p className="small" style={{ color: 'var(--warning)', margin: '4px 0 0' }}>{CHANNEL[m.channel]} allowance used. Extra messages are charged on your invoice. They are never blocked.</p>}
              </div>
            );
          })}
        </div>
      </div>

      {!trial && (
        <div className="card" style={{ padding: 20, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Invoices from SSPL</h3>
          <div className="list">
            {b.invoices.length === 0 && <p className="muted">No invoices yet. The first one is raised on the 1st.</p>}
            {b.invoices.map((i) => (
              <div className="lrow" key={i.id}>
                <div className="grow"><div className="t mono">{i.number}</div><div className="s">{i.lines.map((l) => l.text).join(' · ')} · issued {niceDate(i.issued)} · due {niceDate(i.due)}</div></div>
                <span className="money">{inr(dueAmt(i))}</span>
                <Tag kind={i.paid ? 'ok' : i.due < today ? 'bad' : 'warn'}>{i.paid ? 'Paid' : i.due < today ? 'Past due' : 'Due'}</Tag>
                {!i.paid && <button className="btn sm primary" onClick={() => pay(i.id)}>Pay</button>}
                <button className="btn sm" onClick={() => toast(`${i.number}.pdf downloaded (simulated).`)}><Download size={14} /> PDF</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid2" style={{ marginTop: 16, alignItems: 'start' }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>How you pay</h3>
          {b.payment ? <p><b>{b.payment.kind}</b> <span className="muted small">since {niceDate(b.payment.since)}</span>{b.payment.kind === 'UPI Autopay' && <span className="muted small"> · up to ₹5,000 a month</span>}</p> : <p className="muted">No payment method yet. You add one when you choose a plan.</p>}
          {b.payment && <button className="btn sm" onClick={() => setChoose(true)}>Change</button>}
        </div>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Cowos offer code</h3>
          {b.offer ? <p className="small"><b>{b.offer.code}</b>: {b.offer.text}. {b.offer.monthsLeft} months left. We tell you 30 and 7 days before it ends.</p> : (
            <>
              <div className="row" style={{ gap: 8 }}>
                <input type="text" style={{ width: 180 }} aria-label="Offer code" placeholder="Code from SSPL" value={code} onChange={(e) => { setCode(e.target.value); setCodeMsg(null); }} />
                <button className="btn" disabled={!code.trim()} onClick={applyCode}>Apply</button>
              </div>
              <p className="hint">Prototype codes: WELCOME6 works. OLD2025, USEDUP1 and PAUSED1 show the refusal reasons. 5 tries an hour.</p>
            </>
          )}
          {codeMsg && <p className="small" style={{ color: codeMsg.ok ? 'var(--success)' : 'var(--error)' }}>{codeMsg.text}</p>}
        </div>
      </div>

      {!trial && (
        <div className="card" style={{ padding: 20, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Usage alert</h3>
          <p className="muted small">We message you by email and WhatsApp (free) when this month's server estimate passes 80% and 100% of your amount. Alerts never stop your site or bookings.</p>
          <div className="row" style={{ gap: 8 }}>
            <span>₹</span><input type="number" min={0} style={{ width: 140 }} aria-label="Monthly server amount" placeholder={String(Math.ceil((plan?.type === 'Usage' ? usageEst : planFee) / 100) * 100 || 100)} value={alertText} onChange={(e) => setAlertText(e.target.value)} />
            <button className="btn" onClick={saveAlert}>Save</button>
          </div>
          <p className="hint">Server usage only, before GST. Leave empty to be told once if the estimate passes last month's invoice by 50%.</p>
        </div>
      )}

      <p className="hint" style={{ marginTop: 16 }}>
        Prototype switch for the <span className="mono">usage_plan_enabled</span> flag, normally set by SSPL:{' '}
        <label className="row" style={{ display: 'inline-flex', gap: 6 }}><input type="checkbox" checked={b.usagePlanEnabled} onChange={(e) => update((d) => { d.billing.usagePlanEnabled = e.target.checked; })} /> Usage plan visible</label>
      </p>

      {choose && <ChoosePlan plans={offerable} current={plan} trial={trial} onClose={() => setChoose(false)} />}
      {cancelSwitch && (
        <Dialog title={`Stay on ${plan?.name}?`} onClose={() => setCancelSwitch(false)}>
          <p>The switch will not happen and you stay on {plan?.name}.</p>
          <div className="row"><button className="btn primary" onClick={() => { update((d) => { d.billing.scheduled = undefined; audit(d, 'Pricing', 'Cancelled a scheduled plan switch'); }); setCancelSwitch(false); toast('Switch cancelled.'); }}>Stay on {plan?.name}</button><button className="btn" onClick={() => setCancelSwitch(false)}>Keep the switch</button></div>
        </Dialog>
      )}
    </Page>
  );
}

function ChoosePlan({ plans, current, trial, onClose }: { plans: Plan[]; current?: Plan; trial: boolean; onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const b = db.billing;
  const today = todayIso();
  const [sel, setSel] = useState('');
  const [method, setMethod] = useState<'Razorpay payment link' | 'UPI Autopay'>(b.payment?.kind ?? 'Razorpay payment link');
  const costs = plans.map((p) => ({ p, c: estimateOn(b, p) }));
  const cheapest = costs.reduce((a, c) => (c.c < a.c ? c : a), costs[0]);
  const lower = (id: string) => { const me = costs.find((x) => x.p.id === id)!; const maxOther = Math.max(...costs.filter((x) => x.p.id !== id).map((x) => x.c)); return costs.length > 1 && me.p.id === cheapest.p.id && maxOther > me.c * 1.2; };
  const chosen = plans.find((p) => p.id === sel);

  function confirm() {
    if (!chosen) return;
    update((d) => {
      if (trial) {
        d.billing.planId = chosen.id; d.billing.payment = { kind: method, since: today };
        d.tenant.status = 'Active'; d.tenant.planName = `${chosen.type === 'Usage' ? 'Usage' : 'Fixed'} · ${chosen.name}`;
        if (chosen.type === 'Fixed fee' && !d.billing.offer) {
          const dim = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate();
          const left = dim - Number(today.slice(8)) + 1;
          d.billing.invoices.unshift({ id: uid('si'), number: `SSPL/${today.slice(2, 4)}-${String(Number(today.slice(2, 4)) + 1)}/${String(d.billing.invoices.length + 41).padStart(4, '0')}`, month: today.slice(0, 7), issued: today, due: addDays(today, 10), lines: [{ text: `${chosen.name} plan, ${left} of ${dim} days`, amount: Math.round(((chosen.fee ?? 0) * left) / dim) }], paid: false });
        }
        audit(d, 'Pricing', `Chose ${chosen.name} and added ${method}`);
      } else if (chosen.id !== d.billing.planId) {
        d.billing.scheduled = { planId: chosen.id, from: nextFirst(today) };
        audit(d, 'Pricing', `Scheduled switch to ${chosen.name}`, current?.name, chosen.name);
      }
      if (!trial) d.billing.payment = { kind: method, since: d.billing.payment?.since ?? today };
    });
    toast(trial ? `You are on ${chosen.name}. Your trial has become an active plan.` : `Switching to ${chosen.name} from ${niceDate(nextFirst(today))}. Confirmed by email.`);
    onClose();
  }

  return (
    <Dialog title={trial ? 'Choose a plan' : 'Change plan'} onClose={onClose}>
      <p className="muted small">At your usage so far: {costs.map((x) => `${x.p.name} about ${inr(x.c)}/month`).join(' · ')}. You can switch from any 1st of the month. Only the Owner can change the plan.</p>
      <div role="radiogroup" aria-label="Plans" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {plans.map((p) => (
          <label key={p.id} className="lrow" style={{ border: '1px solid ' + (sel === p.id ? 'var(--primary)' : 'var(--border)'), borderRadius: 8, cursor: 'pointer', gap: 12 }}>
            <input type="radio" name="plan" checked={sel === p.id} onChange={() => setSel(p.id)} disabled={!trial && p.id === current?.id} />
            <div className="grow"><div className="t">{p.name} {p.id === current?.id && <Tag>Your plan</Tag>} {lower(p.id) && <Tag kind="ok">Lower for you</Tag>}</div><div className="s">{p.type === 'Fixed fee' ? `${inr(p.fee ?? 0)}/month + GST. ` : ''}{p.blurb}{p.allowance ? ` Messages included: ${p.allowance.whatsapp.toLocaleString('en-IN')} WhatsApp, ${p.allowance.sms} SMS, ${p.allowance.email.toLocaleString('en-IN')} email.` : ''}</div></div>
          </label>
        ))}
      </div>
      {trial && (
        <Field label="How will you pay?" hint={method === 'UPI Autopay' ? 'Up to ₹5,000 a month. You get the RBI pre-debit notice 24 hours before each charge.' : 'We send a Razorpay payment link by email and WhatsApp on the 1st.'}>
          <select value={method} onChange={(e) => setMethod(e.target.value as typeof method)}><option>Razorpay payment link</option><option>UPI Autopay</option></select>
        </Field>
      )}
      {!trial && chosen && <p className="small"><AlertTriangle size={14} style={{ verticalAlign: -2 }} /> The switch applies from {niceDate(nextFirst(today))}. You can cancel it until then.</p>}
      <div className="row"><button className="btn primary" disabled={!chosen} onClick={confirm}>{trial ? 'Choose plan and continue' : 'Schedule switch'}</button><button className="btn" onClick={onClose}>Cancel</button></div>
    </Dialog>
  );
}
