import { useState } from 'react';
import { contrast, deriveRoles, FONT_PAIRS, update, useDb, type Brand } from '@cowos/proto-shared';
import { Field, Page, Tabs, Tag, useToast } from '../ui';

export function Site() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Branding');
  const t = db.tenant;
  const b = t.brand;
  const set = (patch: Partial<Brand>) => update((d) => { Object.assign(d.tenant.brand, patch); });
  const dirty = JSON.stringify(t.brand) !== JSON.stringify(t.publishedBrand);
  const roles = deriveRoles(b.primary);
  const fp = FONT_PAIRS[b.fontPair];
  const cr = contrast(roles.primary, b.background);

  return (
    <Page title="Website and branding" sub="Change anything, any time. One publish updates your website and booking app together." feat="F03 builder and branding (C20), F04 publishing and domains (C29)"
      actions={<>
        {dirty ? <Tag kind="warn">Unpublished changes</Tag> : <Tag kind="ok">Live</Tag>}
        <button className="btn primary" disabled={!dirty} onClick={() => { update((d) => { d.tenant.publishedBrand = structuredClone(d.tenant.brand); }); toast('Published: website and booking app updated'); }}>Publish</button>
      </>}>
      <Tabs tabs={['Branding', 'Your web address']} value={tab} onChange={setTab} />
      {tab === 'Branding' && (
        <div className="grid2">
          <div>
            <Field label="Space name"><input type="text" value={b.name} onChange={(e) => set({ name: e.target.value, logoText: e.target.value.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() })} /></Field>
            <Field label="Tagline"><input type="text" value={b.tagline} onChange={(e) => set({ tagline: e.target.value })} /></Field>
            <div className="grid2">
              <Field label="Brand colour"><input type="color" value={b.primary} onChange={(e) => set({ primary: e.target.value })} /></Field>
              <Field label="Background colour"><input type="color" value={b.background} onChange={(e) => set({ background: e.target.value })} /></Field>
            </div>
            {roles.usedFallback && <div className="alert warn">This colour is close to the red or green used for errors and success, so Tenant Admin uses ink. Your website and booking app still use your colour.</div>}
            {cr < 3 && <div className="alert warn">Brand colour on this background has low contrast ({cr.toFixed(1)}:1). Buttons may be hard to see; try a darker colour or lighter background.</div>}
            <Field label="Font pair" hint="The same pair is used on your website and booking app. Money stays in Public Sans."><select value={b.fontPair} onChange={(e) => set({ fontPair: e.target.value })}>{Object.entries(FONT_PAIRS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
            <Field label="Logo" hint="PNG or SVG, up to 2 MB (simulated: initials are used)"><input type="file" accept="image/png,image/svg+xml" onChange={(e) => e.target.files?.[0] && toast('Logo uploaded')} /></Field>
          </div>
          <div>
            <div className="label" style={{ marginBottom: 8 }}>Booking app preview</div>
            <div className="sitepreview" style={{ background: b.background, fontFamily: `'${fp.body}', sans-serif`, color: '#1A1D1F', padding: 20 }}>
              <div className="row" style={{ marginBottom: 16 }}><span className="logo" style={{ background: roles.primary, color: roles.onPrimary }}>{b.logoText}</span><b style={{ fontFamily: `'${fp.display}', sans-serif`, fontSize: '1.25rem' }}>{b.name}</b></div>
              <h2 style={{ fontFamily: `'${fp.display}', sans-serif`, fontSize: '1.6rem' }}>{b.tagline}</h2>
              <p>Pick a day, pick a seat, pay by UPI.</p>
              <div className="row" style={{ gap: 6 }}>
                {['A3', 'A4', 'B1'].map((s, i) => <span key={s} className="cell desk" style={{ width: 40, height: 40, background: i === 1 ? '#858C93' : '#fff', color: i === 1 ? '#fff' : '#1A1D1F', border: '2px solid #4A545E' }}>{s}</span>)}
              </div>
              <button className="btn" style={{ marginTop: 16, width: '100%', background: roles.primary, color: roles.onPrimary, borderColor: roles.primary }}>Continue with A3 · <span className="money" style={{ fontFamily: "'Public Sans'" }}>₹400</span></button>
            </div>
            <p className="hint">Seat colours stay fixed; your colour appears on buttons only.</p>
          </div>
        </div>
      )}
      {tab === 'Your web address' && <Domain />}
    </Page>
  );
}

function Domain() {
  const db = useDb();
  const toast = useToast();
  const d0 = db.tenant.domain;
  const [own, setOwn] = useState(d0.ownDomain);
  const validDomain = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(own);
  return (
    <div style={{ maxWidth: 640 }}>
      <fieldset style={{ border: 0, padding: 0 }}>
        <legend className="label" style={{ marginBottom: 8 }}>How should customers find you?</legend>
        <label className="panel row" style={{ gap: 12, cursor: 'pointer', alignItems: 'flex-start' }}>
          <input type="radio" name="dom" checked={d0.choice === 'cowos'} onChange={() => update((d) => { d.tenant.domain.choice = 'cowos'; d.tenant.domain.status = 'Live'; })} />
          <span style={{ flex: 1 }}>
            <b>A Cowos address</b> (free, ready now)
            <div className="small muted">Website: <span className="mono">{d0.slug}.sites.scrimpifysoftware.com</span><br />Booking: <span className="mono">{d0.slug}.booking.scrimpifysoftware.com</span></div>
            {d0.choice === 'cowos' && <div style={{ marginTop: 8 }}><input type="text" aria-label="Address name" value={d0.slug} style={{ maxWidth: 220 }} onChange={(e) => update((d) => { d.tenant.domain.slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''); })} /></div>}
          </span>
        </label>
        <label className="panel row" style={{ gap: 12, cursor: 'pointer', alignItems: 'flex-start' }}>
          <input type="radio" name="dom" checked={d0.choice === 'own'} onChange={() => update((d) => { d.tenant.domain.choice = 'own'; d.tenant.domain.status = d.tenant.domain.ownDomain ? 'Waiting for DNS' : 'Not set'; })} />
          <span style={{ flex: 1 }}>
            <b>My own domain</b> (you buy it; Cowos never buys domains for you)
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
