import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Download, Mail, Server } from 'lucide-react';
import { niceDate, updatePlatform, usePlatform, opsAudit, type DemoRequest } from '@cowos/proto-shared';
import { Empty, Page, Panel, Tabs, Tag, useToast } from '../ui';
import { actor, MONTHS3, STATE_KIND, stateLabel, useTenants } from '../data';

const STATES = ['Trial', 'TrialEnded', 'Active', 'PastDue', 'Restricted', 'Suspended', 'Cancelled'];
const TABS = ['Tenants', 'Demo requests', 'Tenant scorecard'];
const monthName = (m: string) => new Date(m + '-01T00:00').toLocaleString('en-IN', { month: 'short', year: 'numeric' });

/** Tenants area: the list plus Demo requests and the Tenant scorecard (FR-SA-055). */
export function Tenants() {
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') ?? 'Tenants';
  const p = usePlatform();
  const newDemos = p.demos.filter((d) => d.status === 'New').length;
  return (
    <Page title="Tenants" sub="Every coworking business on Cowos." fr="FR-SA-055 Tenants area · FR-SA-002 list · FR-SA-057 demo requests · FR-SA-058 scorecard">
      <Tabs tabs={TABS} value={tab} counts={{ 'Demo requests': newDemos }} onChange={(t) => setSp(t === 'Tenants' ? {} : { tab: t })} />
      {tab === 'Tenants' && <TenantList initialState={sp.get('state') ?? ''} />}
      {tab === 'Demo requests' && <DemoRequests />}
      {tab === 'Tenant scorecard' && <Scorecard />}
    </Page>
  );
}

function TenantList({ initialState }: { initialState: string }) {
  const tenants = useTenants();
  const p = usePlatform();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [state, setState] = useState(initialState);
  const [city, setCity] = useState('');
  const [since, setSince] = useState('');
  const cities = [...new Set(tenants.map((t) => t.city))].sort();
  const rows = tenants.filter((t) =>
    (!q.trim() || [t.name, t.slug, t.owner, t.email, t.phone].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
    && (!state || t.state === state) && (!city || t.city === city) && (!since || t.signedUp >= since));
  const publish = (id: string, first?: string) => {
    const r = p.reviews.find((x) => x.tenantId === id && x.status === 'Waiting');
    if (r) return <Tag kind="warn">In review</Tag>;
    return first ? <span className="small">Live since {niceDate(first)}</span> : <span className="small muted">Not published</span>;
  };
  return (
    <Panel title={<div className="filters">
      <input type="search" aria-label="Search tenants" placeholder="Name, slug, owner, phone" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 240 }} />
      <select aria-label="Status" value={state} onChange={(e) => setState(e.target.value)}><option value="">Every status</option>{STATES.map((s) => <option key={s} value={s}>{stateLabel(s)}</option>)}</select>
      <select aria-label="City" value={city} onChange={(e) => setCity(e.target.value)}><option value="">Every city</option>{cities.map((c) => <option key={c}>{c}</option>)}</select>
      <label className="check small">Signed up since <input type="date" value={since} onChange={(e) => setSince(e.target.value)} /></label>
      {(q || state || city || since) && <button className="linklike small" onClick={() => { setQ(''); setState(''); setCity(''); setSince(''); }}>Clear filters</button>}
    </div>} actions={<span className="small muted">{rows.length} of {tenants.length} · no plan filter (D1)</span>}>
      <div className="tablewrap">
        <table className="table">
          <thead><tr><th>Tenant</th><th>Status</th><th>City</th><th className="r">Bookings, 30 days</th><th>Last login</th><th>Website</th><th>Signed up</th></tr></thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className="click" tabIndex={0} onClick={() => nav(`/tenants/${t.id}`)} onKeyDown={(e) => { if (e.key === 'Enter') nav(`/tenants/${t.id}`); }}>
                <td><b>{t.name}</b>{t.live && <Tag kind="info">Tenant Admin prototype</Tag>}<div className="mono muted">{t.slug}</div></td>
                <td><Tag kind={STATE_KIND[t.state]}>{stateLabel(t.state)}</Tag></td>
                <td>{t.city}</td>
                <td className="r money">{t.bookings30d}</td>
                <td className="small">{t.lastLogin.replace('T', ' ')}</td>
                <td>{publish(t.id, t.firstPublished)}</td>
                <td className="small">{niceDate(t.signedUp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <Empty>No tenant matches these filters.</Empty>}
      </div>
    </Panel>
  );
}

const DEMO_STATUS: DemoRequest['status'][] = ['New', 'Contacted', 'Demo booked', 'Signed up', 'Not a fit'];

function DemoRequests() {
  const p = usePlatform();
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [dedicated, setDedicated] = useState(false);
  const rows = p.demos.filter((d) => (!status || d.status === status) && (!dedicated || d.dedicatedHosting));
  const set = (id: string, s: DemoRequest['status']) => updatePlatform((x) => { const d = x.demos.find((y) => y.id === id)!; d.status = s; opsAudit(x, actor(), `Demo request from ${d.business}: ${s}`); });
  const resend = (id: string) => { updatePlatform((x) => { x.demos.find((y) => y.id === id)!.emailFailed = false; }); toast('Sent to sales@ again (simulated).'); };
  return (
    <Panel title={<div className="filters">
      <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Every status</option>{DEMO_STATUS.map((s) => <option key={s}>{s}</option>)}</select>
      <label className="check"><input type="checkbox" checked={dedicated} onChange={(e) => setDedicated(e.target.checked)} />Dedicated hosting only</label>
    </div>} actions={<span className="small muted">From "Book a demo" on cowos.scrimpifysoftware.com · kept 12 months</span>}>
      {p.demos.length === 0 && <Empty>No demo requests yet. They appear here when someone fills in "Book a demo" on the marketing site.</Empty>}
      {p.demos.length > 0 && rows.length === 0 && <Empty>No requests match these filters.</Empty>}
      {rows.map((d) => (
        <div key={d.id} className="lrow" style={{ alignItems: 'flex-start' }}>
          <div className="grow">
            <div className="t row">{d.business} <span className="muted" style={{ fontWeight: 400 }}>· {d.city} · {d.seats} seats</span>
              {d.dedicatedHosting && <Tag kind="info"><Server size={12} />Dedicated hosting</Tag>}
              {d.emailFailed && <Tag kind="bad"><AlertTriangle size={12} />Email to sales failed</Tag>}
            </div>
            <div className="s">{d.name} · <a href={`tel:${d.phone.replace(/\s/g, '')}`}>{d.phone}</a> · <a href={`mailto:${d.email}`}>{d.email}</a> · prefers {d.when || 'any time'}</div>
            {d.message && <div className="small" style={{ marginTop: 4 }}>"{d.message}"</div>}
            <div className="s">Received {d.createdAt.replace('T', ' ')}</div>
          </div>
          {d.emailFailed && <button className="btn sm" onClick={() => resend(d.id)}><Mail size={14} />Resend to sales</button>}
          <select aria-label={`Status of ${d.business}`} value={d.status} onChange={(e) => set(d.id, e.target.value as DemoRequest['status'])}>{DEMO_STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
      ))}
    </Panel>
  );
}

function Scorecard() {
  const tenants = useTenants();
  const live = tenants.filter((t) => t.firstPublished && !['Suspended', 'Cancelled'].includes(t.state));
  const active = tenants.filter((t) => t.state === 'Active');
  const at10 = live.filter((t) => t.paidOnlineByMonth[2] >= 10);
  const three = live.filter((t) => t.paidOnlineByMonth.every((n) => n >= 10));
  const gate = three.filter((t) => t.city === 'Hyderabad').length >= 10;
  const asOf = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const cancels = (n: number) => Math.round(n * 0.08);

  function csv() {
    const head = ['Tenant', 'City', ...MONTHS3.map(monthName), 'Cancellations this month', 'First publish'];
    const body = live.map((t) => [t.name, t.city, ...t.paidOnlineByMonth, cancels(t.paidOnlineByMonth[2]), t.firstPublished ?? '']);
    const text = [head, ...body].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = `tenant-scorecard-${MONTHS3[2]}.csv`; a.click();
  }

  return (
    <>
      <Panel>
        <div className="stats">
          <div><b>{live.length}</b><span>Tenants live</span></div>
          <div><b>{at10.length}</b><span>At 10 or more this month</span></div>
          <div><b>{active.length ? Math.round((at10.filter((t) => t.state === 'Active').length / active.length) * 100) : 0}%</b><span>Share of Active tenants (G2)</span></div>
          <div><b>{three.length}</b><span>3 months in a row at 10+</span></div>
          <div><b>{gate ? 'Met' : 'Not yet'}</b><span>Expansion gate: 10 in Hyderabad</span></div>
        </div>
      </Panel>
      <Panel title="Paid online bookings by month" actions={<><span className="small muted">As of {asOf}</span><button className="btn sm" onClick={csv}><Download size={14} />Export CSV</button></>}>
        <div className="tablewrap">
          <table className="table">
            <thead><tr><th>Tenant</th><th>City</th>{MONTHS3.map((m, i) => <th key={m} className="r">{monthName(m)}{i === 2 ? ' (in progress)' : ''}</th>)}<th className="r">Cancellations</th><th>First publish</th></tr></thead>
            <tbody>
              {live.map((t) => (
                <tr key={t.id}>
                  <td><b>{t.name}</b></td><td>{t.city}</td>
                  {t.paidOnlineByMonth.map((n, i) => <td key={i} className="r money">{n}{n >= 10 && <span className="sr"> (10 or more)</span>}{n >= 10 ? ' ✓' : ''}</td>)}
                  <td className="r money">{cancels(t.paidOnlineByMonth[2])}</td>
                  <td className="small">{niceDate(t.firstPublished!)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ padding: '8px 16px', margin: 0 }}>Counts customer-made bookings in the booking app with payment captured and not fully refunded. Staff-made and offline bookings are left out. Months are Asia/Kolkata.</p>
      </Panel>
    </>
  );
}
