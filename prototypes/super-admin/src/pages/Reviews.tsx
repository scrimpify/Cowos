import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink, X } from 'lucide-react';
import { appUrl, opsAudit, updatePlatform, usePlatform } from '@cowos/proto-shared';
import { Empty, Page, Panel, ReasonDialog, Switch, Tag, useToast } from '../ui';
import { actor, decideReview, LAKESIDE, tenantName } from '../data';

const hoursSince = (iso: string) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 36e5));

/** First-publish review queue and the manual verification flag (FR-SA-010, FR-SA-010a, FR-SA-041a, D23). */
export function Reviews() {
  const p = usePlatform();
  const toast = useToast();
  const [ask, setAsk] = useState<string | null>(null);
  const waiting = p.reviews.filter((r) => r.status === 'Waiting');
  const done = p.reviews.filter((r) => r.status !== 'Waiting');
  const flag = p.settings.manualVerification;

  return (
    <Page title="First-publish review" sub="Only a tenant's first publish is reviewed (D12). Later publishes go live at once." fr="FR-SA-010 review queue · FR-SA-010a go live without review · FR-SA-041a manual_verification_required">
      <Panel>
        <div className="body row between">
          <div>
            <Switch on={flag} onChange={(v) => { updatePlatform((x) => { x.settings.manualVerification = v; opsAudit(x, actor(), `Flag manual_verification_required turned ${v ? 'on' : 'off'}`); }); toast(v ? 'Every first publish now comes to this queue.' : 'First publishes go live once the automatic checks pass.'); }}
              label={<b>Review every new tenant by hand</b>} />
            <p className="small muted" style={{ margin: '4px 0 0 42px' }}>{flag ? 'On: every first publish waits here for SSPL.' : 'Off: a first publish goes live once the business details are in and the automatic checks pass. A failed or unavailable check still sends it here.'} Turning it off does not release tenants already waiting.</p>
          </div>
          <span className="mono small muted">manual_verification_required = {String(flag)}</span>
        </div>
      </Panel>

      <Panel title={`Waiting (${waiting.length})`} actions={<span className="small muted">Target: one working day</span>}>
        {waiting.length === 0 && <Empty>The queue is empty. New first publishes appear here.</Empty>}
        {waiting.map((r) => {
          const h = hoursSince(r.submitted);
          const failed = r.checks.filter((c) => !c.ok);
          return (
            <div key={r.id} className="lrow" style={{ alignItems: 'flex-start' }}>
              <div className="grow">
                <div className="t row"><Link to={`/tenants/${r.tenantId}`}>{tenantName(r.tenantId)}</Link><Tag kind={h > 24 ? 'bad' : h > 16 ? 'warn' : undefined}>{h} h waiting</Tag>{failed.length > 0 && <Tag kind="warn">{failed.length} check{failed.length > 1 ? 's' : ''} need a look</Tag>}</div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '6px 0 0', display: 'grid', gap: 2 }}>
                  {r.checks.map((c) => <li key={c.text} className="small row" style={{ gap: 6 }}>{c.ok ? <Check size={14} color="var(--success)" aria-label="Passed" /> : <X size={14} color="var(--error)" aria-label="Failed" />}{c.text}</li>)}
                </ul>
                <div className="s" style={{ marginTop: 4 }}>Submitted {r.submitted.replace('T', ' ')} · {r.tenantId === LAKESIDE ? <a href={appUrl('site')} target="_blank" rel="noreferrer">Preview the website <ExternalLink size={12} /></a> : 'Preview link sent to reviewers'}</div>
              </div>
              <button className="btn" onClick={() => setAsk(r.id)}>Ask for changes</button>
              <button className="btn primary" onClick={() => { decideReview(r.id, 'Approved'); toast(`${tenantName(r.tenantId)} is live. The owner is told by email and WhatsApp.`); }}>Approve and go live</button>
            </div>
          );
        })}
      </Panel>

      {done.length > 0 && (
        <Panel title="Decided">
          {done.map((r) => <div key={r.id} className="lrow"><div className="grow"><div className="t">{tenantName(r.tenantId)}</div>{r.note && <div className="s">Changes asked: {r.note}</div>}</div><Tag kind={r.status === 'Approved' ? 'ok' : 'warn'}>{r.status}</Tag></div>)}
        </Panel>
      )}

      {ask && <ReasonDialog title={`Ask ${tenantName(p.reviews.find((r) => r.id === ask)!.tenantId)} for changes`} label="What to change (the owner sees this)" action="Send to owner"
        presets={['Replace stock photos with photos of your space', 'GSTIN does not match the business name', 'Remove a word on our blocked list']}
        onClose={() => setAsk(null)} onConfirm={(note) => { decideReview(ask, 'Changes asked', note); setAsk(null); toast('Sent to the owner. The site stays unpublished until they publish again.'); }} />}
    </Page>
  );
}
