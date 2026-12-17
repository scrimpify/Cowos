import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, History as HistoryIcon, Tag as TagIcon } from 'lucide-react';
import { siteChecks, update, useDb } from '@cowos/proto-shared';
import { audit, niceDate } from '@cowos/proto-shared';
import { Dialog, Field, Tag, useToast } from '../ui';
import { SiteBuilder } from '../site/SiteBuilder';

export function Site() {
  const db = useDb();
  const toast = useToast();
  const [checking, setChecking] = useState(false);
  const [history, setHistory] = useState(false);
  const [note, setNote] = useState('');
  const t = db.tenant;
  const dirty = JSON.stringify([t.brand, t.site]) !== JSON.stringify([t.publishedBrand, t.publishedSite]);
  const checks = siteChecks(t.brand, t.site);
  const blocked = checks.some((c) => !c.ok && c.level === 'block');

  return (
    <>
      <SiteBuilder
        status={dirty ? <Tag kind="warn">Unpublished changes</Tag> : <Tag kind="ok">Live</Tag>}
        address={<><Domain /><hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '20px 0' }} /><p className="hint">Discounts for your website visitors live in <Link to="/promos"><TagIcon size={13} /> Discount codes</Link>.</p></>}
        footer={<>
          <button className="btn primary" style={{ flex: 1 }} disabled={!dirty} onClick={() => setChecking(true)}>{dirty ? 'Publish changes' : 'Everything is live'}</button>
          <button className="btn" disabled={!dirty || !t.publishedSite} onClick={() => { update((d) => { d.tenant.brand = structuredClone(d.tenant.publishedBrand!); d.tenant.site = structuredClone(d.tenant.publishedSite!); }); toast('Changes discarded'); }}>Discard</button>
          <button className="iconbtn" title="Publish history" aria-label="Publish history" onClick={() => setHistory(true)}><HistoryIcon size={18} /></button>
        </>}
      />
      {history && <Dialog title="Publish history" wide onClose={() => setHistory(false)}><History /></Dialog>}
      {checking && (
        <Dialog title="Before you publish" onClose={() => setChecking(false)}>
          <p className="muted">One publish updates your website and booking app together. Prices, seat maps and workspaces are already live and don't need publishing.</p>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {checks.map((c, i) => (
              <li key={i} className="row" style={{ gap: 8, padding: '6px 0', alignItems: 'flex-start' }}>
                {c.ok ? <CheckCircle2 size={18} color="var(--success)" /> : <AlertTriangle size={18} color={c.level === 'block' ? 'var(--error)' : 'var(--warning)'} />}
                <span>{c.text}{!c.ok && <span className="muted small"> · {c.level === 'block' ? 'fix before publishing' : 'worth a look'}</span>}</span>
              </li>
            ))}
          </ul>
          <Field label="What changed? (optional)" hint="Shown in your publish history."><input value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} /></Field>
          <div className="row">
            <button className="btn primary" disabled={blocked} onClick={() => { publishDraft(note.trim() || 'Published changes'); setNote(''); setChecking(false); toast('Published: website and booking app updated'); }}>Publish now</button>
            <button className="btn" onClick={() => setChecking(false)}>Keep editing</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

function Domain() {
  const db = useDb();
  const toast = useToast();
  const d0 = db.tenant.domain;
  const [own, setOwn] = useState(d0.ownDomain);
  const validDomain = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(own);
  return (
    <div>
      <fieldset style={{ border: 0, padding: 0 }}>
        <legend className="label" style={{ marginBottom: 8 }}>Your web address</legend>
        <label className="panel row" style={{ gap: 12, cursor: 'pointer', alignItems: 'flex-start', minWidth: 0 }}>
          <input type="radio" name="dom" checked={d0.choice === 'cowos'} onChange={() => update((d) => { d.tenant.domain.choice = 'cowos'; d.tenant.domain.status = 'Live'; })} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <b>A free Cowos address</b>
            {d0.choice === 'cowos' && <div style={{ margin: '8px 0' }}><span className="small" style={{ display: 'block', marginBottom: 4 }}>Your name in the address</span><input aria-label="Your name in the address" type="text" value={d0.slug} style={{ maxWidth: 220 }} onChange={(e) => update((d) => { d.tenant.domain.slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''); })} /></div>}
            <div className="small muted" style={{ overflowWrap: 'anywhere' }}>Website: <b>{d0.slug}.sites.scrimpifysoftware.com</b><br />Booking app: <b>{d0.slug}.booking.scrimpifysoftware.com</b></div>
          </span>
        </label>
        <label className="panel row" style={{ gap: 12, cursor: 'pointer', alignItems: 'flex-start' }}>
          <input type="radio" name="dom" checked={d0.choice === 'own'} onChange={() => update((d) => { d.tenant.domain.choice = 'own'; d.tenant.domain.status = d.tenant.domain.ownDomain ? 'Waiting for DNS' : 'Not set'; })} />
          <span style={{ flex: 1 }}>
            <b>My own domain</b><div className="small muted">One you already bought, like mycowork.in</div>
            {d0.choice === 'own' && (
              <div style={{ marginTop: 8 }}>
                <Field label="Domain you own" error={own && !validDomain ? 'Enter a domain like mycowork.in' : undefined}><input type="text" value={own} placeholder="mycowork.in" onChange={(e) => setOwn(e.target.value.trim().toLowerCase())} /></Field>
                <button className="btn sm primary" disabled={!validDomain} onClick={() => { update((d) => { d.tenant.domain.ownDomain = own; d.tenant.domain.status = 'Waiting for DNS'; }); toast('Add the two records below at your domain provider'); }}>Save and show DNS records</button>
                {d0.ownDomain && (
                  <table style={{ marginTop: 12 }}>
                    <thead><tr><th>Type</th><th>Name</th><th>Points to</th></tr></thead>
                    <tbody>
                      <tr><td>CNAME</td><td className="mono">www</td><td className="mono">sites.cowos-edge.example</td></tr>
                      <tr><td>CNAME</td><td className="mono">booking</td><td className="mono">booking.cowos-edge.example</td></tr>
                    </tbody>
                  </table>
                )}
                {d0.ownDomain && d0.status === 'Waiting for DNS' && <button className="btn sm" style={{ marginTop: 8 }} onClick={() => update((d) => { d.tenant.domain.status = 'Live'; })}>Check now (simulate DNS ready)</button>}
              </div>
            )}
          </span>
        </label>
      </fieldset>
      <p>Status: <Tag kind={d0.status === 'Live' ? 'ok' : 'warn'}>{d0.status}</Tag></p>
    </div>
  );
}

const nextId = (vs: { id: string }[]) => 'v' + (Math.max(9, ...vs.map((v) => Number(v.id.slice(1)) || 0)) + 1);

function publishDraft(note: string) {
  update((d) => {
    const t = d.tenant;
    t.publishedBrand = structuredClone(t.brand); t.publishedSite = structuredClone(t.site);
    const id = nextId(t.versions);
    t.versions.unshift({ id, label: id, at: new Date().toISOString().slice(0, 16), by: d.staff[0]?.name ?? 'Owner', note, snapshot: { brand: structuredClone(t.brand), site: structuredClone(t.site) } });
    audit(d, 'Publish', `Published ${id}`, undefined, note);
  });
}

/** Publish history (FR-TA-044): every publish is kept; roll back to any of them. */
function History() {
  const db = useDb();
  const toast = useToast();
  const [confirm, setConfirm] = useState<string | null>(null);
  const vs = db.tenant.versions;
  const target = vs.find((v) => v.id === confirm);
  return (
    <>
      <p className="muted">Every publish is saved. Rolling back puts an earlier version live for your website and booking app together, and records it as a new version.</p>
      <div className="list">
        {vs.map((v, i) => (
          <div className="lrow" key={v.id}>
            <div className="grow"><div className="t"><span className="mono">{v.label}</span> · {v.note || 'No note'}</div><div className="s">{niceDate(v.at.slice(0, 10))} {v.at.slice(11)} · {v.by} · theme {v.snapshot.site.theme}</div></div>
            {i === 0 ? <Tag kind="ok">Live</Tag> : (
              <>
                <button className="btn sm" onClick={() => { update((d) => { d.tenant.brand = structuredClone(v.snapshot.brand); d.tenant.site = structuredClone(v.snapshot.site); }); toast(`${v.label} loaded as your draft. Not live until you publish.`); }}>Load as draft</button>
                <button className="btn sm" onClick={() => setConfirm(v.id)}>Roll back</button>
              </>
            )}
          </div>
        ))}
      </div>
      {target && (
        <Dialog title={`Roll back to ${target.label}?`} onClose={() => setConfirm(null)}>
          <p>Your live website and booking app will change to how they were in {target.label} ({target.note || 'no note'}). Your current draft is replaced. You can roll forward again from this list.</p>
          <div className="row">
            <button className="btn primary" onClick={() => { update((d) => { d.tenant.brand = structuredClone(target.snapshot.brand); d.tenant.site = structuredClone(target.snapshot.site); }); publishDraft(`Rolled back to ${target.label}`); setConfirm(null); toast(`Rolled back to ${target.label}.`); }}>Roll back now</button>
            <button className="btn" onClick={() => setConfirm(null)}>Cancel</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
