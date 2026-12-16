import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { update, useDb } from '@cowos/proto-shared';
import { Field } from '../ui';

const STEPS = ['Your business', 'Your space', 'Your web address', 'Review'];

export function Onboarding() {
  const db = useDb();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(db.tenant.brand.name);
  const [gst, setGst] = useState('');
  const [city, setCity] = useState(db.locations[0].city);
  const [seats, setSeats] = useState(40);
  const [slug, setSlug] = useState(db.tenant.domain.slug);
  const [taken] = useState(['cowos', 'admin', 'ops', 'test', 'api']);
  const gstOk = gst === '' || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gst);
  const slugOk = /^[a-z][a-z0-9-]{2,30}$/.test(slug) && !taken.includes(slug);
  const valid = [name.trim().length > 1 && gstOk, city.trim().length > 1 && seats > 0, slugOk, true][step];

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '32px 16px' }}>
      <div className="featref">Shows: F02 sign-up and onboarding, F04 "Your web address" step</div>
      <h1>Set up your space</h1>
      <div className="row" style={{ marginBottom: 24 }} role="list" aria-label="Steps">
        {STEPS.map((s, i) => <span key={s} role="listitem" className={`tag ${i === step ? 'info' : i < step ? 'ok' : ''}`}>{i + 1}. {s}</span>)}
      </div>
      <div className="panel">
        {step === 0 && (<>
          <Field label="Business name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
          <Field label="GSTIN (optional now)" hint="15 characters, for your invoices" error={gst && !gstOk ? 'That does not look like a GSTIN' : undefined}><input type="text" className="mono" value={gst} onChange={(e) => setGst(e.target.value.toUpperCase())} maxLength={15} /></Field>
        </>)}
        {step === 1 && (<>
          <Field label="City"><input type="text" value={city} onChange={(e) => setCity(e.target.value)} /></Field>
          <Field label="Roughly how many seats?"><input type="number" value={seats} onChange={(e) => setSeats(+e.target.value)} /></Field>
        </>)}
        {step === 2 && (<>
          <Field label="Your Cowos address" hint="You can use your own domain later, in Website and branding" error={slug && !slugOk ? (taken.includes(slug) ? 'That name is taken' : 'Use 3 to 31 lowercase letters, numbers or hyphens') : undefined}>
            <input type="text" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} />
          </Field>
          <p className="small muted">Website: <span className="mono">{slug || 'yourname'}.sites.scrimpifysoftware.com</span><br />Booking: <span className="mono">{slug || 'yourname'}.booking.scrimpifysoftware.com</span></p>
        </>)}
        {step === 3 && (<>
          <p><b>{name}</b> · {city} · about {seats} seats</p>
          <p className="small muted">{slug}.sites.scrimpifysoftware.com</p>
          <div className="alert">You start on a free trial with the full workspace. Cowos may verify your business before you go live.</div>
        </>)}
        <div className="row between" style={{ marginTop: 8 }}>
          <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          {step < 3
            ? <button className="btn primary" disabled={!valid} onClick={() => setStep(step + 1)}>Continue</button>
            : <button className="btn primary" onClick={() => { update((d) => { d.tenant.brand.name = name; d.tenant.brand.logoText = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(); d.tenant.domain.slug = slug; d.locations[0].city = city; d.tenant.onboardingDone = true; }); nav('/today'); }}>Finish setup</button>}
        </div>
      </div>
    </div>
  );
}
