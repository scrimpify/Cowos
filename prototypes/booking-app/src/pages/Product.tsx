import { useRef, useState } from 'react';
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, MapPin, ShieldCheck, Tag as TagIcon, Users } from 'lucide-react';
import { inr, periodsOf, unitPrice, unitsOf, useDb, type CancellationPolicy, type Period } from '@cowos/proto-shared';
import { Scene, sceneFor } from '../Scene';
import { Bar, Header, SupportLine, flowSteps, newDraft, setDraft } from '../lib';
import { ICONS, fromPrice, goodFor, typeIcon } from './Home';

export function policyLine(p: CancellationPolicy): string {
  const t = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore);
  const full = t.find((x) => x.refundPct === 100);
  const part = t.find((x) => x.refundPct > 0 && x.refundPct < 100);
  const when = (h: number) => (h >= 48 ? `${Math.round(h / 24)} days` : `${h} hours`);
  if (!full) return 'No refund if you cancel.';
  return `Full refund if you cancel ${when(full.hoursBefore)} or more before the start${part ? `, ${part.refundPct}% back up to ${when(part.hoursBefore)} before` : ''}. After that, no refund.`;
}

const PER: Record<Period, string> = { hour: 'Per hour', halfDay: 'Half day (4 hours)', day: 'Per day', week: 'Per week', month: 'Per month' };

/** FR-BA-011: photos, what it is for, prices for every length, how booking works, what's included, the cancellation rule, sticky bar. */
export function ProductPage() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const p = db.products.find((x) => x.id === id && x.visibility !== 'Hidden');
  const [slide, setSlide] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const [addOns, setAddOns] = useState<string[]>([]);
  const go2 = (d: number) => { const el = strip.current; if (el) el.scrollTo({ left: Math.max(0, Math.min(2, Math.round(el.scrollLeft / el.clientWidth) + d)) * el.clientWidth, behavior: 'smooth' }); };
  if (!p) return <Navigate to="/" replace />;
  const Ic = typeIcon(p.type);
  const periods = periodsOf(p);
  const offers = db.promos.filter((c) => c.public && c.active && (!c.productIds || c.productIds.includes(p.id)));
  const pol = db.policies.find((x) => x.id === p.policyId);
  const amenities = db.amenities.filter((a) => a.on).slice(0, 8);
  const steps = p.mode === 'Enquire'
    ? ['Pick a day to visit', 'Meet the team and see the space', 'They help you choose and book']
    : p.mode === 'Request'
      ? ['Tell us when you need it', 'The team confirms, usually within a few hours', 'Pay with the link they send. Your pass arrives on WhatsApp']
      : [...flowSteps(db, p.id).slice(0, -1).map((s) => s === 'Branch and time' ? 'Pick the date, branch and time' : s === 'Seat' ? 'Choose your seat on the map' : 'Check the details and your mobile number'), 'Pay. Your pass arrives on WhatsApp'];

  function go() {
    if (p!.mode === 'Enquire') return nav('/tour?product=' + p!.id);
    if (p!.mode === 'Request') return nav(`/p/${p!.id}/request`);
    sessionStorage.setItem('cowos-proto-addons', JSON.stringify(addOns));
    nav(`/find/${encodeURIComponent(p!.type)}`);
  }
  const cta = p.mode === 'Enquire' ? 'Book a visit' : p.mode === 'Request' ? 'Ask to book' : p.type === 'Meeting room' ? 'See free times' : 'Choose a date';

  return (
    <>
      <Header title="" />
      <main className="page wide">
        <div className="pgrid">
          <div className="gallery" role="group" aria-roledescription="carousel" aria-label="Photos">
            <div className="slides" ref={strip} onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
              {[0, 1, 2].map((i) => <div key={i} className="slide" role="group" aria-roledescription="slide" aria-label={`Photo ${i + 1} of 3`}><Scene kind={i === 2 ? 'lounge' : sceneFor(p.type)} variant={i} /></div>)}
            </div>
            <button className="iconbtn gal l" aria-label="Previous photo" onClick={() => go2(-1)}><ChevronLeft /></button>
            <button className="iconbtn gal r" aria-label="Next photo" onClick={() => go2(1)}><ChevronRight /></button>
            <span className="galcount" aria-live="polite">{slide + 1}/3</span>
          </div>

          <div className="pdetail">
            <span className="typechip"><Ic size={14} /> {p.type}</span>
            <h1 className="pagetitle">{p.name}</h1>
            <p className="lead">{goodFor(p)}</p>
            {(() => { const caps = unitsOf(db, p.id).map((u) => u.capacity ?? 0).filter(Boolean); if (!caps.length) return null; const lo = Math.min(...caps), hi = Math.max(...caps); return <p className="muted inl" style={{ marginTop: 4 }}><Users size={15} /> {lo === hi ? `Up to ${hi} people` : `${lo} to ${hi} people, by room`}</p>; })()}

            {offers.map((o) => <div key={o.id} className="offer"><TagIcon size={18} /><div><b>Use code {o.code}</b> · {o.note ?? `${o.kind === 'percent' ? o.value + '%' : inr(o.value)} off`}, until {new Date(o.validTill + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div></div>)}

            {(() => { const loc = db.locations.find((l) => l.id === p.locationId); const also = db.products.filter((x) => x.type === p.type && x.id !== p.id && x.visibility === 'Public'); return (
              <div className="atbranch">
                <span className="atline"><MapPin size={15} /><span>At <b>{loc?.name}</b>, {loc?.address}</span></span>
                {also.length > 0 && <span className="small muted">Also at {also.map((x, i) => <span key={x.id}>{i ? ', ' : ''}<Link to={`/p/${x.id}`}>{db.locations.find((l) => l.id === x.locationId)?.name}</Link> ({fromPrice(x).replace('from ', '')})</span>)}</span>}
              </div>
            ); })()}
            <section className="card pad">
              <h2 className="sec" style={{ marginTop: 0 }}>Prices</h2>
              <div className="pricelist">
                {periods.map((k) => <div key={k}><span>{PER[k]}</span><b>{inr(unitPrice(p, k))}</b></div>)}
              </div>
              <p className="small muted" style={{ margin: '8px 0 0' }}>{p.gstIncluded ? 'Prices include GST.' : '18% GST is added at checkout.'}{p.minHours ? ` Book at least ${p.minHours} hour${p.minHours > 1 ? 's' : ''}.` : ''}{Object.keys(p.typePrices).length ? ' Some desks cost a little more; you see the price on each seat.' : ''}</p>
            </section>

            <section className="card pad">
              <h2 className="sec" style={{ marginTop: 0 }}>How booking works</h2>
              <ol className="howsteps">{steps.map((s, i) => <li key={s}><span className="n">{i + 1}</span>{s}</li>)}</ol>
            </section>

            <h2 className="sec">What's included</h2>
            <ul className="amengrid">
              {amenities.map((a) => { const A = ICONS[a.icon] ?? Check; return <li key={a.id}><span className="ai"><A size={18} /></span><span>{a.name}{a.paid && <em> · extra cost</em>}</span></li>; })}
            </ul>

            {p.addOns && p.addOns.length > 0 && (
              <>
                <h2 className="sec">Add extras <small>optional</small></h2>
                <div className="list">
                  {p.addOns.map((a) => (
                    <button key={a.id} className="optrow" role="checkbox" aria-checked={addOns.includes(a.id)} onClick={() => setAddOns(addOns.includes(a.id) ? addOns.filter((x) => x !== a.id) : [...addOns, a.id])}>
                      <input type="checkbox" readOnly checked={addOns.includes(a.id)} tabIndex={-1} aria-hidden />
                      <span style={{ flex: 1 }}><b>{a.name}</b><div className="small muted">{a.per}</div></span>
                      <b>{inr(a.price)}</b>
                    </button>
                  ))}
                </div>
              </>
            )}

            {pol && (
              <div className="note">
                <ShieldCheck size={20} />
                <div><b>If your plans change</b><div className="small">{policyLine(pol)}</div></div>
              </div>
            )}
            <SupportLine />
          </div>
        </div>
      </main>
      <Bar>
        <div className="row">
          <div><b className="barprice">{fromPrice(p).replace('from ', '').split(' +')[0]}</b><div className="small muted">{p.gstIncluded ? 'incl. GST' : '+ GST'}</div></div>
          <button className="btn primary" onClick={go}>{cta} <ChevronRight size={18} /></button>
        </div>
      </Bar>
    </>
  );
}
