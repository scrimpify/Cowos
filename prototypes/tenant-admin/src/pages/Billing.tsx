import { useState } from 'react';
import { AlertTriangle, Check, Download, Gift, Info, PauseCircle } from 'lucide-react';
import { addDays, audit, checkOfferCode, estimateOn, inr, messageLines, niceDate, opsAudit, requestSlabs, serverUsageEstimate, storageSlabs, todayIso, uid, update, updatePlatform, useDb, usePlatform, type Plan } from '@cowos/proto-shared';
import { Dialog, Field, Page, Tabs, Tag, useToast } from '../ui';

const GST = 0.18;
const gst = (n: number) => Math.round(n * GST);
const nextFirst = (iso: string) => { const d = new Date(iso + 'T00:00'); return new Date(d.getFullYear(), d.getMonth() + 1, 2).toISOString().slice(0, 8) + '01'; };
const CHANNEL: Record<string, string> = { whatsapp: 'WhatsApp', sms: 'SMS', email: 'Email' };
/*
 * Offer codes come from Super Admin, Offer codes (FR-SA-059), through the shared platform store,
 * so a code SSPL creates or pauses there is accepted or refused here at once.
 */

/** Plan and billing: what the tenant pays SSPL (F13). Phase 2 per D22/C27: at launch SSPL runs billing in Super Admin. No wallet (D27). */
export function Billing() {
  const db = useDb();
  const toast = useToast();
  const b = db.billing;
  const t = db.tenant;
  const today = todayIso();
  const [choose, setChoose] = useState<string | null>(null);
  const [cancelSwitch, setCancelSwitch] = useState(false);
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [alertText, setAlertText] = useState(b.alertAmount ? String(b.alertAmount) : '');

  const plan = b.plans.find((p) => p.id === b.planId);
  const offerable = b.plans.filter((p) => p.active && p.visibility === 'Public' && (p.type === 'Fixed fee' || b.usagePlanEnabled));
  const trial = t.status === 'Trial' || t.status === 'TrialEnded';
  const unpaid = b.invoices.filter((i) => !i.paid);
  const due = unpaid.slice().sort((a, c) => a.due.localeCompare(c.due))[0];
  const dueAmt = (i: { lines: { amount: number }[] }) => { const s = i.lines.reduce((n, l) => n + l.amount, 0); return s + gst(s); };
  const msgs = messageLines(b, plan).map((m) => (trial ? { ...m, extra: 0, amount: 0 } : m));
  const msgTotal = msgs.reduce((n, m) => n + m.amount, 0);
  const bookingsValue = db.bookings.filter((x) => x.date.startsWith(today.slice(0, 7)) && x.status !== 'Cancelled').reduce((n, x) => n + x.amount, 0);
  const daysLeft = t.trial.days - t.trial.dayOf;
  const trialEnds = addDays(today, daysLeft);
  const free = !!b.offer;
  const usageEst = serverUsageEstimate(b);
  const planFee = plan?.type === 'Fixed fee' ? plan.fee ?? 0 : 0;
  const monthTotal = (free ? 0 : plan?.type === 'Usage' ? usageEst : planFee) + msgTotal;
  const costs = offerable.map((p) => ({ p, c: estimateOn(b, p) }));
  const cheapest = costs.length ? costs.reduce((a, c) => (c.c < a.c ? c : a), costs[0]) : undefined;

  function pay(id: string) {
    update((d) => { const i = d.billing.invoices.find((x) => x.id === id)!; i.paid = true; audit(d, 'Refund', `Paid server invoice ${i.number}`); });
    toast('Paid (simulated). Receipt sent by email.');
  }
  function applyCode() {
    if (b.offer) return setCodeMsg({ ok: false, text: 'You already have a code. One code per business.' });
    if (b.offerAttempts >= 5) return setCodeMsg({ ok: false, text: 'Too many attempts. Try again in an hour.' });
    const r = checkOfferCode(code);
    update((d) => { d.billing.offerAttempts += 1; });
    if (!r.ok) return setCodeMsg({ ok: false, text: r.why });
    const o = r.offer;
    update((d) => { d.billing.offer = { code: o.code, text: o.text, monthsLeft: o.freeMonths }; audit(d, 'Pricing', `Entered offer code ${o.code}`); });
    updatePlatform((p) => { const x = p.offers.find((y) => y.id === o.id)!; x.used += 1; x.usedBy.push(t.brand.name); opsAudit(p, `${t.brand.name} (owner)`, `${t.brand.name}: entered offer code ${o.code} in Tenant Admin`); });
    setCodeMsg({ ok: true, text: o.text }); setCode('');
  }
  function saveAlert() {
    const n = Number(alertText);
    update((d) => { d.billing.alertAmount = n > 0 ? n : undefined; });
    toast(n > 0 ? `You will be told at 80% and 100% of ${inr(n)}.` : 'Usage alert cleared.');
  }
  const included = (p: Plan) => [
    p.type === 'Fixed fee' ? 'Website, booking app and Tenant Admin' : 'Website, booking app and Tenant Admin',
    'Unlimited bookings, 0% commission',
    p.type === 'Fixed fee' ? 'Server usage unlimited, never metered' : 'Pay only for what you use, like an electricity bill',
    p.allowance ? `${p.allowance.whatsapp.toLocaleString('en-IN')} WhatsApp, ${p.allowance.sms} SMS and ${p.allowance.email.toLocaleString('en-IN')} emails a month` : 'Every message charged at a small set price',
  ];

  const [tab, setTab] = useState('This month');
  const [showCode, setShowCode] = useState(false);
  const usedOf = (m: (typeof msgs)[number]) => `${m.used.toLocaleString('en-IN')}${m.allowance ? ` of ${m.allowance.toLocaleString('en-IN')}` : ''}`;

  const codeBox = (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ marginTop: 0 }}>Offer code</h3>
      {b.offer ? <p className="small" style={{ margin: 0 }}><Gift size={14} style={{ verticalAlign: -2 }} /> <b>{b.offer.code}</b>: {b.offer.text}. {b.offer.monthsLeft} months left. We remind you 30 and 7 days before it ends.</p> : (
        <>
          <p className="muted small" style={{ marginTop: 0 }}>Got a code from the Cowos team? Enter it here.</p>
          <div className="row" style={{ gap: 8 }}>
            <input type="text" style={{ width: 200 }} aria-label="Offer code" placeholder="e.g. WELCOME6" value={code} onChange={(e) => { setCode(e.target.value); setCodeMsg(null); }} />
            <button className="btn" disabled={!code.trim()} onClick={applyCode}>Apply</button>
          </div>
          <p className="hint">Prototype: codes are made in Super Admin, Offer codes. WELCOME6 works; OLD2025 and PAUSED1 show why a code is refused.</p>
        </>
      )}
      {codeMsg && <p className="small" style={{ color: codeMsg.ok ? 'var(--success)' : 'var(--error)' }}>{codeMsg.text}</p>}
    </div>
  );

  return (
    <Page title="Your Cowos plan" help={["This is what you pay for the Cowos software. It is separate from what your customers pay you.","During the free trial you pay nothing. When it ends, choose a plan below.","Messages to your customers (WhatsApp, SMS and email) are included up to a monthly amount."]} sub="What you pay for Cowos. You keep 100% of your booking money.">
      {trial ? (
        <>
          {/* Trial: where you stand, then pick a plan. Nothing else to read. */}
          <div className="planhero">
            <div>
              <span className="label">Your plan</span>
              <h2 style={{ margin: '6px 0 4px', fontSize: '1.75rem' }}>Free trial · ₹0</h2>
              <p className="muted" style={{ margin: '6px 0 14px' }}>The trial ends on {niceDate(trialEnds)} or at your {t.trial.milestone}th booking, whichever comes first. Then choose a plan to keep taking bookings.</p>
              <div className="meter"><div className="row"><span>Days</span><b>{t.trial.dayOf} of {t.trial.days}</b></div><span className="progress"><i style={{ width: `${(t.trial.dayOf / t.trial.days) * 100}%` }} /></span></div>
              <div className="meter"><div className="row"><span>Bookings</span><b>{t.trial.bookingsSoFar} of {t.trial.milestone}</b></div><span className="progress"><i style={{ width: `${(t.trial.bookingsSoFar / t.trial.milestone) * 100}%` }} /></span></div>
            </div>
            <div className="side">
              <span className="label">This month</span>
              <p style={{ margin: '8px 0 0' }}>Bookings taken: <b>{inr(bookingsValue)}</b><br />Cowos's share: <b>₹0</b></p>
              <p className="muted small" style={{ margin: '14px 0 0' }}>Messages to your customers are free during the trial, up to a daily limit.</p>
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', margin: '0 0 4px' }}>Choose a plan</h2>
          <p className="muted" style={{ margin: '0 0 18px' }}>Every plan has every feature. They only differ in how you pay.</p>
          <div className="plancards">
            {costs.map(({ p, c }) => (
              <div key={p.id} className="plancard">
                {cheapest?.p.id === p.id && costs.length > 1 && <span className="ribbon"><Tag kind="ok">Lowest for you</Tag></span>}
                <b style={{ fontSize: '1.125rem' }}>{p.name}</b>
                <div className="bigprice" style={{ fontSize: '2rem' }}>{p.type === 'Fixed fee' ? <>{inr(p.fee ?? 0)}<small> /month + GST</small></> : <>₹0<small> fee, pay per use</small></>}</div>
                <ul className="ticks" style={{ flex: 1 }}>{included(p).slice(2).map((x) => <li key={x} className="small"><Check size={15} />{x}</li>)}</ul>
                {costs.length > 1 && <p className="small" style={{ margin: 0 }}>At your usage: about <b>{inr(c)}</b> a month</p>}
                <button className="btn primary" onClick={() => setChoose(p.id)}>Choose {p.name}</button>
              </div>
            ))}
          </div>
          {b.offer || showCode ? codeBox : <p className="small"><button className="linklike" onClick={() => setShowCode(true)}>Have an offer code?</button></p>}
        </>
      ) : (
        <>
          {/* Active: one summary card with the three answers owners look for: what plan, what is due, what next */}
          <div className="planhero">
            <div>
              <span className="label">Your plan</span>
              <h2 style={{ margin: '6px 0 4px', fontSize: '1.75rem' }}>{plan?.name} <Tag>{plan?.type === 'Usage' ? 'Pay as you use' : 'Fixed monthly fee'}</Tag></h2>
              <div className="bigprice">{plan?.type === 'Usage' ? 'Pay as you use' : <>{free ? <s style={{ opacity: .4 }}>{inr(planFee)}</s> : inr(planFee)} <small>/ month + GST</small></>}</div>
              {free && <p className="small" style={{ color: 'var(--success)', margin: '8px 0 0' }}><Gift size={14} style={{ verticalAlign: -2 }} /> Offer {b.offer!.code}: plan fee free for {b.offer!.monthsLeft} more months.</p>}
              {b.scheduled && <div className="alert info" style={{ marginTop: 14 }}>Switching to <b>{b.plans.find((p) => p.id === b.scheduled!.planId)?.name}</b> on {niceDate(b.scheduled.from)}. <button className="linklike" onClick={() => setCancelSwitch(true)}>Cancel the switch</button></div>}
              <div className="row" style={{ marginTop: 14, gap: 8 }}>
                {offerable.length > 1 && <button className="btn" onClick={() => setChoose('')}>Change plan</button>}
              </div>
            </div>
            <div className="side">
              {due ? (
                <>
                  <span className="label">{due.due < today ? 'Overdue' : 'To pay now'}</span>
                  <div style={{ font: '800 1.75rem var(--font-ui)', margin: '6px 0 2px', color: due.due < today ? 'var(--error)' : undefined }}>{inr(dueAmt(due))}</div>
                  <p className="muted small" style={{ margin: '0 0 12px' }}>due {niceDate(due.due)}</p>
                  <button className="btn primary" onClick={() => pay(due.id)}>Pay now</button>
                </>
              ) : (
                <>
                  <span className="label">Nothing to pay now</span>
                  <p className="muted small" style={{ margin: '6px 0 0' }}>Every invoice is paid.</p>
                </>
              )}
              <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '18px 0' }} />
              <span className="label">Next bill</span>
              <div style={{ font: '700 1.25rem var(--font-ui)', margin: '4px 0 2px' }}>about {inr(monthTotal + gst(monthTotal))}</div>
              <p className="muted small" style={{ margin: 0 }}>incl. GST, on {niceDate(nextFirst(today))} · paid by {b.payment ? b.payment.kind : 'payment link'}</p>
            </div>
          </div>

          <Tabs tabs={['This month', 'Invoices', 'Offer code and alert']} value={tab} onChange={setTab} counts={unpaid.length ? { Invoices: unpaid.length } : undefined} />

          {tab === 'This month' && (
            <div className="card" style={{ padding: 24 }}>
              <table className="receipt"><tbody>
                {plan?.type === 'Fixed fee'
                  ? <tr><td>{plan.name} plan fee</td><td className="money" style={{ textAlign: 'right' }}>{free ? <><s className="muted">{inr(planFee)}</s> ₹0</> : inr(planFee)}</td></tr>
                  : <>
                    <tr><td>Server requests · {b.usage.requests.toLocaleString('en-IN')} units</td><td className="money" style={{ textAlign: 'right' }}>{inr(requestSlabs(b.usage.requests).reduce((n, l) => n + l.amount, 0))}</td></tr>
                    <tr><td>Storage · {b.usage.storage.toLocaleString('en-IN')} units</td><td className="money" style={{ textAlign: 'right' }}>{inr(storageSlabs(b.usage.storage).reduce((n, l) => n + l.amount, 0))}</td></tr>
                  </>}
                {msgs.map((m) => {
                  const pct = m.allowance ? Math.min(100, (m.used / m.allowance) * 100) : 0;
                  return (
                    <tr key={m.channel}>
                      <td>
                        {CHANNEL[m.channel]} messages <span className="muted small">· {usedOf(m)} {m.allowance ? 'included' : 'sent'}</span>
                        {m.allowance ? <span className="progress" style={{ display: 'block', maxWidth: 260, marginTop: 6 }}><i style={{ width: `${pct}%`, background: m.extra > 0 ? 'var(--warning)' : undefined }} /></span> : null}
                        {m.extra > 0 && <div className="small" style={{ color: 'var(--warning)' }}>{m.extra.toLocaleString('en-IN')} extra. They are still sent, and added to your bill.</div>}
                      </td>
                      <td className="money" style={{ textAlign: 'right' }}>{inr(m.amount)}</td>
                    </tr>
                  );
                })}
                <tr><td className="muted">GST 18%</td><td className="money muted" style={{ textAlign: 'right' }}>{inr(gst(monthTotal))}</td></tr>
                <tr className="total"><td>Estimated total</td><td className="money" style={{ textAlign: 'right' }}>{inr(monthTotal + gst(monthTotal))}</td></tr>
              </tbody></table>
              <p className="hint">An estimate until the 1st, when the invoice is raised. Bookings this month: {inr(bookingsValue)}; Cowos's share: ₹0. Sample prices.</p>
            </div>
          )}

          {tab === 'Invoices' && (
            <div className="list">
              {b.invoices.length === 0 && <p className="muted" style={{ padding: 16 }}>No invoices yet. The first one is raised on the 1st.</p>}
              {b.invoices.map((i) => (
                <div className="lrow" key={i.id}>
                  <div className="grow"><div className="t">{niceDate(i.issued)} <span className="mono muted small">{i.number}</span></div><div className="s">{i.lines.map((l) => l.text).join(' · ')} · due {niceDate(i.due)}</div></div>
                  <span className="money">{inr(dueAmt(i))}</span>
                  <Tag kind={i.paid ? 'ok' : i.due < today ? 'bad' : 'warn'}>{i.paid ? 'Paid' : i.due < today ? 'Late' : 'Due'}</Tag>
                  {!i.paid && <button className="btn sm primary" onClick={() => pay(i.id)}>Pay</button>}
                  <button className="iconbtn sm" aria-label="Download PDF" onClick={() => toast(`${i.number}.pdf downloaded (simulated).`)}><Download size={16} /></button>
                </div>
              ))}
            </div>
          )}

          {tab === 'Offer code and alert' && (
            <div className="grid2" style={{ alignItems: 'start' }}>
              {codeBox}
              <div className="card" style={{ padding: 20 }}>
                <h3 style={{ marginTop: 0 }}>Spending alert</h3>
                <p className="muted small" style={{ marginTop: 0 }}>We message you when your bill reaches 80% and 100% of this amount. Your site and bookings never stop.</p>
                <div className="row" style={{ gap: 8 }}>
                  <span>₹</span><input type="number" min={0} style={{ width: 140 }} aria-label="Monthly amount" placeholder={String(Math.ceil((plan?.type === 'Usage' ? usageEst : planFee) / 100) * 100 || 100)} value={alertText} onChange={(e) => setAlertText(e.target.value)} />
                  <button className="btn" onClick={saveAlert}>Save</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <div className="simnote" style={{ marginTop: 24 }}>
        <Info size={16} style={{ flex: 'none' }} />
        <span>Prototype notes. This screen is planned for a later version: at launch the Cowos team bills you and sends invoices and payment links by email and WhatsApp. <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', marginLeft: 6 }}><input type="checkbox" checked={b.usagePlanEnabled} onChange={(e) => update((d) => { d.billing.usagePlanEnabled = e.target.checked; })} /> Show the "Pay as you use" plan</label></span>
      </div>

      {choose !== null && <ChoosePlan plans={offerable} current={plan} trial={trial} initial={choose} onClose={() => setChoose(null)} />}
      {cancelSwitch && (
        <Dialog title={`Stay on ${plan?.name}?`} onClose={() => setCancelSwitch(false)}>
          <p>The switch will not happen and you stay on {plan?.name}.</p>
          <div className="row"><button className="btn primary" onClick={() => { update((d) => { d.billing.scheduled = undefined; audit(d, 'Pricing', 'Cancelled a scheduled plan switch'); }); setCancelSwitch(false); toast('Switch cancelled.'); }}>Stay on {plan?.name}</button><button className="btn" onClick={() => setCancelSwitch(false)}>Keep the switch</button></div>
        </Dialog>
      )}
    </Page>
  );
}

function ChoosePlan({ plans, current, trial, initial, onClose }: { plans: Plan[]; current?: Plan; trial: boolean; initial?: string; onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const b = db.billing;
  const today = todayIso();
  const [sel, setSel] = useState(initial ?? '');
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

/**
 * What needs action on the account, set by SSPL in Super Admin (US-9.11, FR-TA-184, FR-SA-011).
 * Shown above every Tenant Admin page; nothing shows when nothing needs action.
 */
export function AccountBanner() {
  const db = useDb();
  const p = usePlatform();
  const t = db.tenant;
  const today = todayIso();
  const late = db.billing.invoices.filter((i) => !i.paid && i.due < today).sort((a, b) => a.due.localeCompare(b.due))[0];
  const contact = <a href="mailto:support@scrimpifysoftware.com">Contact Cowos</a>;
  if (t.status === 'Suspended') {
    const why = p.tenants.find((x) => x.id === 'lakeside')?.suspendedReason;
    return <div className="alert bad" role="status"><PauseCircle size={18} /><div><b>Your account is suspended by Cowos.</b> Your website and booking app show a paused page and you cannot publish.{why ? ` Reason: ${why}.` : ''} {contact}</div></div>;
  }
  if (late || t.status === 'PastDue') {
    const amt = late ? late.lines.reduce((n, l) => n + l.amount, 0) : 0;
    return <div className="alert bad" role="status"><AlertTriangle size={18} /><div><b>Your Cowos invoice is overdue.</b>{late ? <> {inr(amt + gst(amt))} incl. GST was due on {niceDate(late.due)}. <a href="#/billing">Pay with the payment link</a></> : <> {contact}</>}</div></div>;
  }
  if (t.status === 'TrialEnded') {
    const grace = p.tenants.find((x) => x.id === 'lakeside')?.trial?.graceDays ?? p.settings.graceDays;
    return <div className="alert warn" role="status"><AlertTriangle size={18} /><div><b>Your trial has ended.</b> Your site stays live until {niceDate(addDays(today, grace))}. Agree a plan with us to keep taking bookings. {contact}</div></div>;
  }
  return null;
}
