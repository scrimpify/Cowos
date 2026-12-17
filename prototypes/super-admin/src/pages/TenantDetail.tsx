import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ExternalLink, FileText, Gift, LifeBuoy, Send } from 'lucide-react';
import { appUrl, inr, niceDate, opsAudit, todayIso, updatePlatform, useDb, usePlatform, type Plan } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Panel, ReasonDialog, Seg, Switch, Tabs, Tag, useToast } from '../ui';
import {
  activate, actor, assignPlan, attachOffer, cancelSwitch, gstOf, invoiceTotal, LAKESIDE, markPaid, overrideTrial, reinstate, removeOffer,
  setDedicated, setNotes, setPayment, STATE_KIND, stateLabel, suspend, usageOf, useInvoices, useSupport, useTenant, type Row,
} from '../data';
import { RaiseInvoice } from '../invoice';

const TABS = ['Overview', 'Plan and billing', 'Trial and flags', 'Hosting', 'Audit'];

/** Everything about one tenant, and the SSPL actions on it (FR-SA-003, FR-SA-011, FR-SA-060). */
export function TenantDetail() {
  const { id = '' } = useParams();
  const t = useTenant(id);
  const p = usePlatform();
  const toast = useToast();
  const support = useSupport();
  const [tab, setTab] = useState('Overview');
  const [dlg, setDlg] = useState<'' | 'suspend' | 'activate' | 'grant'>('');
  if (!t) return <Page title="Tenant not found" fr="FR-SA-003"><Link to="/tenants">Back to tenants</Link></Page>;

  const review = p.reviews.find((r) => r.tenantId === t.id && r.status === 'Waiting');
  const grant = p.grants.find((g) => g.tenantId === t.id && g.status === 'Granted');
  const viewing = support?.tenantId === t.id;
  const canActivate = t.state === 'Trial' || t.state === 'TrialEnded';

  return (
    <Page title={t.name} fr="Tenant detail · FR-SA-003, FR-SA-011 suspend and reinstate, FR-SA-060 billing operations"
      sub={`${t.owner} · ${t.city} · signed up ${niceDate(t.signedUp)}`}
      actions={<>
        <Link className="btn ghost" to="/tenants"><ArrowLeft size={16} />Tenants</Link>
        {canActivate && <button className="btn primary" onClick={() => setDlg('activate')}><Check size={16} />Activate</button>}
        {t.state === 'Suspended'
          ? <button className="btn" onClick={() => { reinstate(t.id, t.planId ? 'Active' : 'Trial'); toast(`${t.name} reinstated. The site is back within about 2 minutes.`); }}>Reinstate</button>
          : <button className="btn danger" onClick={() => setDlg('suspend')}>Suspend</button>}
        {!grant && <button className="btn" onClick={() => setDlg('grant')}><LifeBuoy size={16} />Ask for support access</button>}
      </>}>
      <div className="row" style={{ marginBottom: 14 }}>
        <Tag kind={STATE_KIND[t.state]}>{stateLabel(t.state)}</Tag>
        <span className="mono">{t.slug}</span>
        {t.live && <Tag kind="info">Live data from the Tenant Admin prototype</Tag>}
        {review && <Link to="/reviews"><Tag kind="warn">First publish waiting for review</Tag></Link>}
        {grant && !viewing && <Tag kind="ok">Support access granted until {grant.until?.replace('T', ' ')}</Tag>}
      </div>
      {t.state === 'Suspended' && <div className="alert bad"><b>Suspended.</b>&nbsp;{t.suspendedReason ?? 'No reason recorded.'} The website shows the suspended page and the owner cannot publish.</div>}
      {t.state === 'TrialEnded' && <div className="alert warn"><b>Trial ended, no plan yet.</b>&nbsp;The site stays live for {t.trial?.graceDays ?? p.settings.graceDays} days of grace, then pauses. Agree a plan with the owner, then Activate.</div>}

      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'Overview' && <Overview t={t} viewing={viewing} />}
      {tab === 'Plan and billing' && <BillingTab t={t} />}
      {tab === 'Trial and flags' && <TrialTab t={t} />}
      {tab === 'Hosting' && <HostingTab t={t} />}
      {tab === 'Audit' && <AuditTab t={t} />}

      {dlg === 'suspend' && <ReasonDialog title={`Suspend ${t.name}?`} label="Reason (sent to the owner and kept in the audit log)" action="Suspend" danger
        presets={['Content violation', 'Fraud', 'Legal request', 'Unpaid after final notice']} onClose={() => setDlg('')}
        onConfirm={(r) => { suspend(t.id, r); setDlg(''); toast(`${t.name} suspended. The site shows the suspended page within about 2 minutes.`); }}>
        <p className="small" style={{ margin: 0 }}>The website and booking app show a suspended page, bookings stop and the owner cannot publish. Data is kept. You can reinstate at any time.</p>
      </ReasonDialog>}
      {dlg === 'activate' && <ActivateDialog t={t} onClose={() => setDlg('')} />}
      {dlg === 'grant' && <ReasonDialog title={`Ask ${t.owner} for support access`} label="Why you need access (the owner sees this)" action="Send request"
        presets={['Owner asked for help with the seat map', 'Owner asked for help publishing', 'Billing question']} onClose={() => setDlg('')}
        onConfirm={(r) => { updatePlatform((x) => { x.grants.unshift({ id: `g-${Math.random().toString(36).slice(2, 7)}`, tenantId: t.id, requestedBy: actor(), reason: r, status: 'Requested', at: new Date().toISOString().slice(0, 16) }); opsAudit(x, actor(), `${t.name}: support access requested. ${r}`); }); setDlg(''); toast('Request sent to the owner. They approve it in Tenant Admin.'); }} />}
    </Page>
  );
}

function Overview({ t, viewing }: { t: Row; viewing: boolean }) {
  const toast = useToast();
  const [notes, setN] = useState(t.notes);
  const u = usageOf(t);
  const siteHref = t.live ? appUrl('site') : undefined;
  return (
    <div className="cols2">
      <div>
        <Panel title="Profile">
          <div className="body kv">
            <div>Owner</div><div>{t.owner}</div>
            <div>Phone</div><div><a href={`tel:${t.phone.replace(/\s/g, '')}`}>{t.phone}</a></div>
            <div>Email</div><div><a href={`mailto:${t.email}`}>{t.email}</a></div>
            <div>City</div><div>{t.city} · {t.locations} location{t.locations > 1 ? 's' : ''} · {t.seats} seats</div>
            <div>Razorpay KYC</div><div><Tag kind={t.kyc === 'Verified' ? 'ok' : t.kyc === 'Pending' ? 'warn' : 'info'}>{t.kyc}</Tag></div>
            <div>Trial ends</div><div>{t.trialEnds && (t.state === 'Trial' || t.state === 'TrialEnded') ? niceDate(t.trialEnds) : 'Not in trial'}</div>
            <div>Website</div><div className="row"><span className="mono">{t.domain}</span><Tag kind={t.sslOk ? 'ok' : 'warn'}>{t.sslOk ? 'SSL OK' : 'Waiting for DNS'}</Tag>{siteHref && <a href={siteHref} target="_blank" rel="noreferrer" className="small"><ExternalLink size={12} /> Open</a>}</div>
            <div>First published</div><div>{t.firstPublished ? niceDate(t.firstPublished) : 'Not yet'}</div>
          </div>
        </Panel>
        <Panel title="This month's usage" actions={<span className="small muted">Month to date · FR-PL-068</span>}>
          <table className="table"><tbody>
            <tr><td>WhatsApp messages</td><td className="r money">{u.whatsapp.toLocaleString('en-IN')}</td></tr>
            <tr><td>SMS</td><td className="r money">{u.sms.toLocaleString('en-IN')}</td></tr>
            <tr><td>Email</td><td className="r money">{u.email.toLocaleString('en-IN')}</td></tr>
            <tr><td>Server requests</td><td className="r money">{u.requests.toLocaleString('en-IN')}</td></tr>
            <tr><td>Storage units</td><td className="r money">{u.storage.toLocaleString('en-IN')}</td></tr>
          </tbody></table>
        </Panel>
      </div>
      <div>
        <Panel title="SSPL notes" actions={<button className="btn sm" disabled={notes === t.notes} onClick={() => { setNotes(t.id, notes); toast('Notes saved.'); }}>Save</button>}>
          <div className="body"><textarea aria-label="Notes" rows={5} style={{ width: '100%' }} value={notes} onChange={(e) => setN(e.target.value)} placeholder="Calls, promises, anything the next person should know. Only SSPL sees this." /></div>
        </Panel>
        {viewing && t.live && (
          <Panel title="Support session">
            <div className="body small">
              <p style={{ marginTop: 0 }}>Open the owner's Tenant Admin to see what they see. Read only: do not change anything without the owner on the phone.</p>
              <a className="btn" href={appUrl('admin', '#/home')} target="_blank" rel="noreferrer"><ExternalLink size={14} />Open Tenant Admin</a>
            </div>
          </Panel>
        )}
        <Panel title="Bookings">
          <div className="body kv">
            <div>Last 30 days</div><div className="money">{t.bookings30d}</div>
            <div>Paid online, this month</div><div className="money">{t.paidOnlineByMonth[2]}</div>
            <div>Last login</div><div>{t.lastLogin.replace('T', ' ')}</div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function ActivateDialog({ t, onClose }: { t: Row; onClose: () => void }) {
  const db = useDb();
  const p = usePlatform();
  const toast = useToast();
  const usageOk = db.billing.usagePlanEnabled || p.settings.usageOverride.includes(t.id);
  const plans = db.billing.plans.filter((x) => x.active && (x.type === 'Fixed fee' || usageOk));
  const [planId, setPlanId] = useState(t.planId ?? '');
  const [pay, setPay] = useState<'Razorpay payment link' | 'UPI Autopay'>(t.payment ?? 'Razorpay payment link');
  const [err, setErr] = useState('');
  const offer = p.offers.find((o) => o.code === t.offerCode);
  function go() {
    const plan = plans.find((x) => x.id === planId);
    if (!plan) return setErr('Choose the plan the owner agreed to.');
    if (!offer && !pay) return setErr('Record how the owner pays.');
    activate(t.id, plan);
    if (!offer) setPayment(t.id, pay);
    toast(`${t.name} is Active on ${plan.name}. The owner is told by email.`);
    onClose();
  }
  return (
    <Dialog title={`Activate ${t.name}`} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={go}>Activate</button></>}>
      <p className="small" style={{ margin: 0 }}>Moves the tenant from {stateLabel(t.state)} to Active once the owner has agreed a plan (FR-SA-060). Billing starts today; the first invoice is raised on the 1st.</p>
      <Field label="Plan" error={err && !planId ? err : undefined}>
        <select value={planId} aria-invalid={!!err && !planId} onChange={(e) => { setPlanId(e.target.value); setErr(''); }}>
          <option value="">Choose a plan</option>
          {plans.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.type === 'Fixed fee' ? `${inr(x.fee ?? 0)}/month + GST` : 'pay as you use'}</option>)}
        </select>
      </Field>
      {offer
        ? <div className="alert ok"><Gift size={16} />Offer {offer.code}: {offer.text}. No payment method needed until the free months end.</div>
        : <Field label="How the owner pays"><select value={pay} onChange={(e) => setPay(e.target.value as typeof pay)}><option>Razorpay payment link</option><option>UPI Autopay</option></select></Field>}
      {!usageOk && <p className="small muted" style={{ margin: 0 }}>The Usage plan is hidden: the usage_plan_enabled flag is off and this tenant has no override.</p>}
    </Dialog>
  );
}

function BillingTab({ t }: { t: Row }) {
  const db = useDb();
  const p = usePlatform();
  const toast = useToast();
  const invoices = useInvoices().filter((i) => i.tenantId === t.id);
  const today = todayIso();
  const usageOk = db.billing.usagePlanEnabled || p.settings.usageOverride.includes(t.id);
  const plans = db.billing.plans.filter((x) => x.active && (x.type === 'Fixed fee' || usageOk));
  const plan = db.billing.plans.find((x) => x.id === t.planId);
  const sched = t.scheduledPlan && db.billing.plans.find((x) => x.id === t.scheduledPlan!.planId);
  const inTrial = t.state === 'Trial' || t.state === 'TrialEnded';
  const [sel, setSel] = useState('');
  const [raise, setRaise] = useState(false);
  const [offerDlg, setOfferDlg] = useState<'' | 'attach' | 'remove'>('');
  const [code, setCode] = useState('');
  const codes = p.offers.filter((o) => o.status === 'Active' && o.used < o.maxUses && o.expires >= today);

  return (
    <div className="cols2">
      <div>
        <Panel title="Plan" actions={<span className="small muted">FR-SA-060 · Pricing Rule #12</span>}>
          <div className="body stack">
            <div className="row"><b style={{ fontSize: '1rem' }}>{plan ? plan.name : 'No plan yet'}</b>{plan && <span className="muted">{plan.type === 'Fixed fee' ? `${inr(plan.fee ?? 0)} a month + GST` : 'Pay as you use'}</span>}</div>
            {sched && <div className="alert">Switching to <b>&nbsp;{sched.name}&nbsp;</b> on {niceDate(t.scheduledPlan!.from)}. <button className="linklike" onClick={() => { cancelSwitch(t.id); toast('Switch cancelled.'); }}>Cancel switch</button></div>}
            <div className="row">
              <select aria-label="New plan" value={sel} onChange={(e) => setSel(e.target.value)}>
                <option value="">{inTrial ? 'Choose a plan' : 'Switch to…'}</option>
                {plans.filter((x) => x.id !== t.planId).map((x) => <option key={x.id} value={x.id}>{x.name}{x.type === 'Usage' ? ' (Usage)' : ` · ${inr(x.fee ?? 0)}`}</option>)}
              </select>
              <button className="btn" disabled={!sel} onClick={() => { const pl = plans.find((x) => x.id === sel)! as Plan; assignPlan(t.id, pl, inTrial); setSel(''); toast(inTrial ? `Plan set to ${pl.name}. Activate when the owner is ready.` : `Switch to ${pl.name} scheduled from the 1st. The owner is told by email.`); }}>{inTrial ? 'Set plan' : 'Schedule switch'}</button>
            </div>
            <p className="small muted" style={{ margin: 0 }}>{inTrial ? 'During a trial the plan is set at once; Activate starts billing.' : 'Switches apply from the 1st of next month.'}{!usageOk && ' The Usage plan is not offered while its flag is off.'}</p>
            <Field label="How the owner pays">
              <select value={t.payment ?? ''} onChange={(e) => { setPayment(t.id, e.target.value as 'Razorpay payment link'); toast('Payment method recorded.'); }}>
                <option value="" disabled>Not recorded</option><option>Razorpay payment link</option><option>UPI Autopay</option>
              </select>
            </Field>
          </div>
        </Panel>
        <Panel title="Invoices" actions={<button className="btn sm primary" disabled={!t.planId && !inTrial} onClick={() => setRaise(true)}><FileText size={14} />Raise invoice</button>}>
          {invoices.length === 0 && <Empty>No invoices yet. {inTrial ? 'Nothing is billed during the trial.' : 'The first one is raised on the 1st.'}</Empty>}
          {invoices.map((i) => {
            const amt = invoiceTotal(i);
            const late = !i.paid && i.due < today;
            return (
              <div key={i.id} className="lrow">
                <div className="grow"><div className="t mono">{i.number}</div><div className="s">{i.lines.map((l) => l.text).join(' · ')} · due {niceDate(i.due)}</div></div>
                <span className="money">{inr(amt + gstOf(Math.max(0, amt)))}</span>
                <Tag kind={i.paid ? 'ok' : late ? 'bad' : 'warn'}>{i.paid ? 'Paid' : late ? 'Overdue' : 'Due'}</Tag>
                {!i.paid && <button className="btn sm" onClick={() => toast(`Payment link for ${i.number} sent again (simulated).`)}><Send size={14} />Resend link</button>}
                {!i.paid && <button className="btn sm" onClick={() => { markPaid(i); toast(`${i.number} marked paid.`); }}>Mark paid</button>}
              </div>
            );
          })}
          <p className="small muted" style={{ padding: '8px 16px', margin: 0 }}>Amounts include 18% GST. Messages above the allowance are invoice lines; there is no wallet (D27).</p>
        </Panel>
      </div>
      <Panel title="Offer code" actions={<span className="small muted">FR-SA-059</span>}>
        <div className="body stack">
          {t.offerCode ? (
            <>
              <p style={{ margin: 0 }}><Gift size={16} style={{ verticalAlign: -3 }} /> <span className="mono">{t.offerCode}</span>: {p.offers.find((o) => o.code === t.offerCode)?.text}</p>
              <button className="btn danger" onClick={() => setOfferDlg('remove')}>Remove code</button>
            </>
          ) : (
            <>
              <select aria-label="Offer code" value={code} onChange={(e) => setCode(e.target.value)}>
                <option value="">Choose a code</option>
                {codes.map((o) => <option key={o.id} value={o.code}>{o.code} · {o.freeMonths} months free · {o.maxUses - o.used} left</option>)}
              </select>
              <button className="btn" disabled={!code} onClick={() => setOfferDlg('attach')}>Attach code</button>
              {codes.length === 0 && <p className="small muted" style={{ margin: 0 }}>No code has uses left. <Link to="/offers">Create one</Link>.</p>}
            </>
          )}
        </div>
      </Panel>
      {raise && <RaiseInvoice tenant={t} onClose={() => setRaise(false)} />}
      {offerDlg === 'attach' && <ReasonDialog title={`Attach ${code} to ${t.name}`} label="Reason" action="Attach" presets={['Launch offer for the first tenants']} onClose={() => setOfferDlg('')} onConfirm={(r) => { attachOffer(t.id, code, r); setCode(''); setOfferDlg(''); toast(`${code} attached. The owner is told what it gives by email.`); }} />}
      {offerDlg === 'remove' && <ReasonDialog title={`Remove ${t.offerCode} from ${t.name}?`} label="Reason" action="Remove" danger onClose={() => setOfferDlg('')} onConfirm={(r) => { removeOffer(t.id, t.offerCode!, r); setOfferDlg(''); toast('Code removed.'); }} />}
    </div>
  );
}

function TrialTab({ t }: { t: Row }) {
  const p = usePlatform();
  const toast = useToast();
  const tr = t.trial;
  const [f, setF] = useState({ days: String(tr?.days ?? ''), milestone: String(tr?.milestone ?? ''), graceDays: String(tr?.graceDays ?? ''), messageCap: String(tr?.messageCap ?? '') });
  const [err, setErr] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState(false);
  const RANGE = { days: [1, 90, 'Trial days'], milestone: [1, 1000, 'Trial bookings'], graceDays: [1, 180, 'Grace days'], messageCap: [0, 1000, 'Daily message cap'] } as const;
  const verifyOn = p.settings.verifyOverride.includes(t.id);
  const usageOn = p.settings.usageOverride.includes(t.id);

  function check() {
    const e: Record<string, string> = {};
    for (const [k, [lo, hi, name]] of Object.entries(RANGE)) {
      const v = (f as Record<string, string>)[k];
      const n = Number(v);
      if (v.trim() === '' || !Number.isInteger(n) || n < lo || n > hi) e[k] = `${name} must be a whole number from ${lo} to ${hi}.`;
    }
    setErr(e);
    return Object.keys(e).length === 0;
  }
  const next = { days: Number(f.days), milestone: Number(f.milestone), graceDays: Number(f.graceDays), messageCap: Number(f.messageCap) };
  const ends = tr && t.state === 'Trial' && (next.days <= tr.dayOf || next.milestone <= tr.bookingsSoFar);
  function save() {
    if (!check()) return;
    if (ends && !confirm) return setConfirm(true);
    setConfirm(false);
    toast(overrideTrial(t, next));
  }
  const flag = (list: 'verifyOverride' | 'usageOverride', on: boolean, text: string) => updatePlatform((x) => {
    const l = x.settings[list]; x.settings[list] = on ? [...l, t.id] : l.filter((y) => y !== t.id); opsAudit(x, actor(), `${t.name}: ${text} ${on ? 'on' : 'off'}`);
  });

  return (
    <div className="cols2">
      <Panel title="Trial limits for this tenant" actions={<span className="small muted">FR-SA-042 overrides</span>}>
        <div className="body stack">
          {!tr || !(t.state === 'Trial' || t.state === 'TrialEnded')
            ? <p className="muted" style={{ margin: 0 }}>{t.name} is not in a trial. Overrides apply only to a running trial; an Active or Suspended tenant is not moved by one.</p>
            : <>
              <p className="small" style={{ margin: 0 }}>Used so far: day <b>{tr.dayOf}</b> and <b>{tr.bookingsSoFar}</b> trial bookings. Platform defaults: {p.settings.trialDays} days, {p.settings.trialBookingMilestone} bookings.</p>
              <div className="formgrid">
                <Field label="Trial days" error={err.days} hint="1 to 90"><input type="number" value={f.days} aria-invalid={!!err.days} onChange={(e) => setF({ ...f, days: e.target.value })} /></Field>
                <Field label="Trial bookings" error={err.milestone} hint="1 to 1,000"><input type="number" value={f.milestone} aria-invalid={!!err.milestone} onChange={(e) => setF({ ...f, milestone: e.target.value })} /></Field>
                <Field label="Grace days" error={err.graceDays} hint="1 to 180"><input type="number" value={f.graceDays} aria-invalid={!!err.graceDays} onChange={(e) => setF({ ...f, graceDays: e.target.value })} /></Field>
                <Field label="SMS and WhatsApp a day" error={err.messageCap} hint="0 to 1,000; 0 sends all by email"><input type="number" value={f.messageCap} aria-invalid={!!err.messageCap} onChange={(e) => setF({ ...f, messageCap: e.target.value })} /></Field>
              </div>
              {t.state === 'TrialEnded' && <p className="small muted" style={{ margin: 0 }}>Raising a limit above what is used returns {t.name} to Trial and forgets the grace period.</p>}
              {confirm && <div className="alert warn" role="alert">This ends the trial of <b>&nbsp;{t.name}&nbsp;</b> now: it has used {tr.dayOf} days and {tr.bookingsSoFar} bookings. Save again to confirm.</div>}
              <div><button className="btn primary" onClick={save}>{confirm ? 'Yes, end the trial' : 'Save trial limits'}</button></div>
            </>}
        </div>
      </Panel>
      <Panel title="Flags for this tenant" actions={<span className="small muted">FR-SA-041a overrides</span>}>
        <div className="body stack">
          <Switch on={verifyOn || p.settings.manualVerification} disabled={p.settings.manualVerification} onChange={(v) => flag('verifyOverride', v, 'manual review required')} label="Manual review of the first publish" />
          <p className="small muted" style={{ margin: 0 }}>{p.settings.manualVerification ? 'On for every tenant: manual_verification_required is on.' : 'The platform flag is off; switch this on to review this tenant anyway.'}</p>
          <Switch on={usageOn} onChange={(v) => flag('usageOverride', v, 'Usage plan allowed')} label="Allow the Usage plan" />
          <p className="small muted" style={{ margin: 0 }}>Lets SSPL put this tenant on a Usage plan while usage_plan_enabled is off.</p>
        </div>
      </Panel>
    </div>
  );
}

function HostingTab({ t }: { t: Row }) {
  const p = usePlatform();
  const toast = useToast();
  const cell = p.addOns.find((a) => a.kind === 'Dedicated hosting' && a.status === 'Active');
  return (
    <Panel title="Dedicated hosting" actions={<span className="small muted">F14 · D24 · FR-SA-020b</span>}>
      <div className="body stack">
        <p style={{ margin: 0 }}>A dedicated cell is the tenant's own app server and database, charged as a monthly add-on{cell ? ` (${cell.name}: ${inr(cell.price)} a month + GST)` : ''}. Phase 2.</p>
        <Seg label="Dedicated hosting" value={t.dedicated} options={['Off', 'Requested', 'Active']} onChange={(v) => { setDedicated(t.id, v); toast(`Dedicated hosting: ${v}.`); }} />
        {t.dedicated === 'Requested' && <div className="alert">The owner asked for dedicated hosting. Agree the price, set up the cell, then mark it Active.</div>}
        {t.dedicated === 'Active' && <p className="small muted" style={{ margin: 0 }}>The add-on is added as a line on each monthly invoice.</p>}
      </div>
    </Panel>
  );
}

function AuditTab({ t }: { t: Row }) {
  const p = usePlatform();
  const db = useDb();
  const rows = [
    ...p.audit.filter((a) => a.text.startsWith(t.name) || a.text.includes(` ${t.name}`)).map((a) => ({ ...a, where: 'Super Admin' })),
    ...(t.id === LAKESIDE ? db.audit.map((a) => ({ id: a.id, at: a.at, actor: a.actor, text: a.text, where: 'Tenant Admin' })) : []),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <Panel title="Audit log" actions={<span className="small muted">FR-SA-003</span>}>
      {rows.length === 0 && <Empty>Nothing recorded yet.</Empty>}
      {rows.map((a) => <div key={a.where + a.id} className="lrow"><div className="grow"><div className="small">{a.text}</div><div className="s">{a.actor} · {a.at.replace('T', ' ')}</div></div><Tag>{a.where}</Tag></div>)}
    </Panel>
  );
}

