import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { addDays, inr, niceDate, todayIso, useDb, usePlatform } from '@cowos/proto-shared';
import { Page, Panel, Tag } from '../ui';
import { invoiceTotal, MONTHS3, STATE_KIND, stateLabel, tenantName, useInvoices, useSession, useTenants } from '../data';

/** What needs SSPL today, and the business at a glance (FR-SA-051). */
export function Overview() {
  const me = useSession()!;
  const tenants = useTenants();
  const invoices = useInvoices();
  const p = usePlatform();
  const db = useDb();
  const today = todayIso();
  const by = (s: string) => tenants.filter((t) => t.state === s).length;
  const overdue = invoices.filter((i) => !i.paid && i.due < today);
  const ending = tenants.filter((t) => t.state === 'Trial' && t.trialEnds && t.trialEnds <= addDays(today, 5));
  const ended = tenants.filter((t) => t.state === 'TrialEnded');
  const waiting = p.reviews.filter((r) => r.status === 'Waiting');
  const demos = p.demos.filter((d) => d.status === 'New');
  const dedicated = tenants.filter((t) => t.dedicated === 'Requested');
  const grants = p.grants.filter((g) => g.status === 'Requested');
  const billed = invoices.filter((i) => i.issued.startsWith(today.slice(0, 7)) || i.month === MONTHS3[1]).reduce((n, i) => n + invoiceTotal(i), 0);
  const unpaidAmt = overdue.reduce((n, i) => n + invoiceTotal(i), 0);
  const live = tenants.filter((t) => t.firstPublished && t.state !== 'Suspended' && t.state !== 'Cancelled');
  const at10 = live.filter((t) => t.paidOnlineByMonth[2] >= 10).length;

  const todo: { to: string; text: string; sub: string; kind: 'bad' | 'warn' | 'info' }[] = [
    ...waiting.map((r) => ({ to: '/reviews', text: `Review the first publish of ${tenantName(r.tenantId)}`, sub: `Waiting since ${r.submitted.replace('T', ' ')} · target: one working day`, kind: 'warn' as const })),
    ...overdue.map((i) => ({ to: `/tenants/${i.tenantId}`, text: `${tenantName(i.tenantId)}: invoice ${i.number} is overdue`, sub: `${inr(invoiceTotal(i) * 1.18)} incl. GST, due ${niceDate(i.due)}`, kind: 'bad' as const })),
    ...ended.map((t) => ({ to: `/tenants/${t.id}`, text: `${t.name}: trial ended, no plan agreed yet`, sub: `Call the owner, ${t.owner}, on ${t.phone}. The site pauses after ${t.trial?.graceDays ?? p.settings.graceDays} days of grace.`, kind: 'warn' as const })),
    ...ending.map((t) => ({ to: `/tenants/${t.id}`, text: `${t.name}: trial ends ${niceDate(t.trialEnds!)}`, sub: `${t.trial?.bookingsSoFar ?? 0} of ${t.trial?.milestone ?? 0} trial bookings used`, kind: 'info' as const })),
    ...demos.map((d) => ({ to: '/tenants?tab=Demo+requests', text: `New demo request from ${d.business}, ${d.city}`, sub: `${d.name} · ${d.phone}${d.dedicatedHosting ? ' · wants dedicated hosting' : ''}`, kind: 'info' as const })),
    ...dedicated.map((t) => ({ to: `/tenants/${t.id}`, text: `${t.name} asked for dedicated hosting`, sub: 'Agree the price and set up the cell (D24)', kind: 'info' as const })),
    ...grants.map((g) => ({ to: '/support', text: `Support access requested for ${tenantName(g.tenantId)}`, sub: g.reason, kind: 'info' as const })),
  ];

  return (
    <Page title={`Good ${new Date().getHours() < 12 ? 'morning' : 'afternoon'}, ${me.name}`} sub={`${todo.length} things need SSPL today.`} fr="Overview · FR-SA-051 business dashboard, FR-SA-023 dunning">
      <Panel>
        <div className="stats">
          <Link to="/tenants?state=Active"><b>{by('Active')}</b><span>Active</span></Link>
          <Link to="/tenants?state=Trial"><b>{by('Trial')}</b><span>In trial</span></Link>
          <Link to="/tenants?state=TrialEnded"><b>{by('TrialEnded')}</b><span>Trial ended</span></Link>
          <Link to="/tenants?state=PastDue"><b>{by('PastDue')}</b><span>Past due</span></Link>
          <Link to="/tenants?state=Suspended"><b>{by('Suspended')}</b><span>Suspended</span></Link>
          <div><b className="money">{inr(billed)}</b><span>Billed last month, + GST</span></div>
          <Link to="/billing"><b className="money" style={{ color: unpaidAmt ? 'var(--error)' : undefined }}>{inr(unpaidAmt)}</b><span>Overdue, + GST</span></Link>
        </div>
      </Panel>
      <div className="cols2">
        <Panel title="Needs action">
          {todo.length === 0 && <p className="empty">Nothing needs action. Every review, invoice and request is handled.</p>}
          {todo.map((t, i) => (
            <Link key={i} to={t.to} className="lrow" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Tag kind={t.kind}>{t.kind === 'bad' ? 'Overdue' : t.kind === 'warn' ? 'Today' : 'Soon'}</Tag>
              <div className="grow"><div className="t">{t.text}</div><div className="s">{t.sub}</div></div>
              <ChevronRight size={18} className="muted" />
            </Link>
          ))}
        </Panel>
        <div>
          <Panel title="Launch goal" actions={<Link to="/tenants?tab=Tenant+scorecard" className="small">Scorecard</Link>}>
            <div className="body">
              <p style={{ margin: 0 }}><b className="money" style={{ fontSize: '1.375rem' }}>{at10} of {live.length}</b> live tenants have 10 or more paid online bookings this month.</p>
              <p className="small muted" style={{ margin: '6px 0 0' }}>Goal G2: 10 tenants in Hyderabad at 10 or more for 3 months in a row. Month in progress.</p>
            </div>
          </Panel>
          <Panel title="Recent SSPL actions" actions={<Link to="/audit" className="small">Audit log</Link>}>
            {p.audit.slice(0, 5).map((a) => <div key={a.id} className="lrow"><div className="grow"><div className="small">{a.text}</div><div className="s">{a.actor} · {a.at.replace('T', ' ')}</div></div></div>)}
          </Panel>
          <Panel title="Tenant Admin prototype">
            <div className="body small">
              <p style={{ marginTop: 0 }}><b>{db.tenant.brand.name}</b> is the tenant signed in to the Tenant Admin prototype. What you do to it here shows there at once (plan, invoices, state, offer code, trial limits).</p>
              <Link to="/tenants/lakeside">Open {db.tenant.brand.name}</Link> · <Tag kind={STATE_KIND[db.tenant.status]}>{stateLabel(db.tenant.status)}</Tag>
            </div>
          </Panel>
        </div>
      </div>
    </Page>
  );
}
