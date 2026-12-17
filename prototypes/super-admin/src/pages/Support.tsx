import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { opsAudit, updatePlatform, usePlatform, type SupportGrant } from '@cowos/proto-shared';
import { Empty, Page, Panel, Tag, useToast } from '../ui';
import { actor, setSupport, tenantName, useSupport } from '../data';

const later = (h: number) => new Date(Date.now() + h * 36e5).toISOString().slice(0, 16);

/** Support access with the owner's consent (FR-SA-030, FR-TA-177). SSPL never sees a tenant without a grant. */
export function Support() {
  const p = usePlatform();
  const toast = useToast();
  const session = useSupport();
  const set = (g: SupportGrant, status: SupportGrant['status'], text: string) => updatePlatform((x) => {
    const y = x.grants.find((z) => z.id === g.id)!; y.status = status; if (status === 'Granted') y.until = later(48);
    opsAudit(x, actor(), `${tenantName(g.tenantId)}: support access ${text}`);
  });
  const now = new Date().toISOString().slice(0, 16);
  return (
    <Page title="Support access" sub="The owner approves each request in Tenant Admin. Access is read only, ends on its own and is audited." fr="FR-SA-030 support tools · US-10.2 · FR-SA-031 tickets (help desk link)">
      <Panel title="Requests and grants" actions={<Link className="small" to="/tenants">Ask from a tenant's page</Link>}>
        {p.grants.length === 0 && <Empty>No support requests yet.</Empty>}
        {p.grants.map((g) => {
          const live = g.status === 'Granted' && (!g.until || g.until > now);
          return (
            <div key={g.id} className="lrow">
              <div className="grow">
                <div className="t"><Link to={`/tenants/${g.tenantId}`}>{tenantName(g.tenantId)}</Link></div>
                <div className="s">{g.reason} · asked by {g.requestedBy} · {g.at.replace('T', ' ')}{g.until && live ? ` · until ${g.until.replace('T', ' ')}` : ''}</div>
              </div>
              <Tag kind={live ? 'ok' : g.status === 'Requested' ? 'warn' : undefined}>{live ? 'Granted' : g.status === 'Granted' ? 'Expired' : g.status}</Tag>
              {g.status === 'Requested' && <button className="btn sm" onClick={() => { set(g, 'Granted', 'granted by the owner (simulated)'); toast('Owner approval simulated: access for 48 hours.'); }}>Simulate owner approval</button>}
              {live && session?.grantId !== g.id && <button className="btn sm primary" onClick={() => { setSupport({ tenantId: g.tenantId, grantId: g.id, until: g.until! }); updatePlatform((x) => opsAudit(x, actor(), `${tenantName(g.tenantId)}: support session started (read only)`)); }}><Eye size={14} />Start session</button>}
              {live && <button className="btn sm" onClick={() => { set(g, 'Ended', 'ended by SSPL'); if (session?.grantId === g.id) setSupport(null); }}>End access</button>}
            </div>
          );
        })}
      </Panel>
      <Panel title="Tickets" pad>
        <p className="small" style={{ margin: 0 }}>Tickets live in the help desk (Freshdesk or Zoho Desk, to be chosen). Each ticket links back to the tenant here by its slug. Prototype: not connected.</p>
      </Panel>
    </Page>
  );
}
