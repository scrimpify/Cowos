import { useState } from 'react';
import { usePlatform } from '@cowos/proto-shared';
import { Empty, Page, Panel } from '../ui';

/** Every SSPL action, newest first. */
export function Audit() {
  const p = usePlatform();
  const [q, setQ] = useState('');
  const rows = p.audit.filter((a) => !q.trim() || `${a.text} ${a.actor}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Page title="Audit log" sub="Every action by SSPL staff in Super Admin. Kept for 8 years." fr="FR-SA-003 audit · FR-SA-041a flag changes · FR-SA-042 setting changes">
      <Panel title={<input type="search" aria-label="Search the audit log" placeholder="Tenant, person or action" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 280 }} />} actions={<span className="small muted">{rows.length} entries</span>}>
        {rows.length === 0 && <Empty>Nothing matches.</Empty>}
        <div className="tablewrap">
          <table className="table">
            <tbody>{rows.map((a) => <tr key={a.id}><td className="small" style={{ whiteSpace: 'nowrap' }}>{a.at.replace('T', ' ')}</td><td className="small" style={{ whiteSpace: 'nowrap' }}>{a.actor}</td><td>{a.text}</td></tr>)}</tbody>
          </table>
        </div>
      </Panel>
    </Page>
  );
}
