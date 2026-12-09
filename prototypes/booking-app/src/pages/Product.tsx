import { useRef, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Tag as TagIcon, Users } from 'lucide-react';
import { inr, periodsOf, useDb, type CancellationPolicy, type Period } from '@cowos/proto-shared';
import { Scene, sceneFor } from '../Scene';
import { Bar, Header, SupportLine, newDraft, setDraft } from '../lib';
import { fromPrice, typeIcon } from './Home';
import { Wifi, Coffee, Wind, Zap, Lock, Printer, Utensils, Snowflake, Phone, Car, Bell, Microwave, type LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = { wifi: Wifi, utensils: Utensils, coffee: Coffee, snowflake: Snowflake, microwave: Microwave, printer: Printer, car: Car, zap: Zap, wind: Wind, lock: Lock, phone: Phone, bell: Bell };

export function policyLine(p: CancellationPolicy): string {
  const t = [...p.tiers].sort((a, b) => b.hoursBefore - a.hoursBefore);
  const full = t.find((x) => x.refundPct === 100);
  const part = t.find((x) => x.refundPct > 0 && x.refundPct < 100);
  const when = (h: number) => (h >= 48 ? `${Math.round(h / 24)} days` : `${h} h`);
  if (!full) return 'No refund on cancellation.';
  return `Full refund up to ${when(full.hoursBefore)} before the start${part ? `, ${part.refundPct}% up to ${when(part.hoursBefore)}` : ''}.`;
}

/** FR-BA-011: photo strip, title, capacity and price on one line, description, amenities, add-ons, policy, sticky bar. */
export function ProductPage() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const p = db.products.find((x) => x.id === id && x.visibility !== 'Hidden');
  const [slide, setSlide] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const go2 = (d: number) => { const el = strip.current; if (el) el.scrollTo({ left: Math.max(0, Math.min(2, Math.round(el.scrollLeft / el.clientWidth) + d)) * el.clientWidth, behavior: 'smooth' }); };
  const [addOns, setAddOns] = useState<string[]>([]);
  if (!p) return <Navigate to="/" replace />;
  const Ic = typeIcon(p.type);
  const periods = periodsOf(p);
  const offers = db.promos.filter((c) => c.public && c.active && (!c.productIds || c.productIds.includes(p.id)));
  const pol = db.policies.find((x) => x.id === p.policyId);
  const amenities = db.amenities.filter((a) => a.on).slice(0, 5);

  function go() {
    if (p!.mode === 'Enquire') return nav('/tour?product=' + p!.id);
    if (p!.mode === 'Request') return nav(`/p/${p!.id}/request`);
    const first: Period = periods.includes('day') ? 'day' : periods[0];
    setDraft(newDraft(p!.id, first, { addOns, hours: p!.type === 'Meeting room' ? Math.max(1, p!.minHours ?? 1) : 1 }));
    nav(`/p/${p!.id}/times`);
  }
  const cta = p.mode === 'Enquire' ? 'Book a tour' : p.mode === 'Request' ? 'Request to book' : p.type === 'Meeting room' ? 'Check times' : 'Choose date';

  return (
    <>
      <Header title="" />
      <main className="page flush">
        <div className="inner pgrid">
        <div className="gallery" role="group" aria-roledescription="carousel" aria-label="Photos">
          <div className="slides" ref={strip} onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {[0, 1, 2].map((i) => <div key={i} className="slide" role="group" aria-roledescription="slide" aria-label={`Photo ${i + 1} of 3`}><Scene kind={i === 2 ? 'lounge' : sceneFor(p.type)} variant={i} /></div>)}
          </div>
          <button className="iconbtn gal l" aria-label="Previous photo" onClick={() => go2(-1)}><ChevronLeft /></button>
          <button className="iconbtn gal r" aria-label="Next photo" onClick={() => go2(1)}><ChevronRight /></button>
          <span className="galcount" aria-live="polite">{slide + 1}/3</span>
        </div>
        <div className="pbody" style={{ padding: 16 }}>
          <h1 style={{ font: '700 1.75rem/1.15 var(--font-display)', margin: '0 0 8px' }}>{p.name}</h1>
          <div className="small" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            {p.type === 'Meeting room' && <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Users size={16} /> Up to 10</span>}
            <b>{fromPrice(p)}</b>
          </div>
          <p className="muted" style={{ marginTop: 12 }}>{p.description}.</p>
          <div className="amen" aria-label="Amenities">
            {amenities.map((a) => { const A = ICONS[a.icon] ?? Check; return <div key={a.id}><A size={24} /><span>{a.name}{a.paid ? ' · paid' : ''}</span></div>; })}
          </div>
          {offers.map((o) => <div key={o.id} className="offer"><TagIcon size={20} /><div><b>{o.code}</b> · {o.note ?? `${o.kind === 'percent' ? o.value + '%' : inr(o.value)} off`}, till {new Date(o.validTill + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div></div>)}
          {p.addOns && p.addOns.length > 0 && (
            <>
              <h2 className="sec" style={{ marginTop: 16 }}>Add-ons</h2>
              <div className="list">
                {p.addOns.map((a) => (
                  <button key={a.id} className="optrow" role="checkbox" aria-checked={addOns.includes(a.id)} onClick={() => setAddOns(addOns.includes(a.id) ? addOns.filter((x) => x !== a.id) : [...addOns, a.id])}>
                    <input type="checkbox" readOnly checked={addOns.includes(a.id)} tabIndex={-1} aria-hidden />
                    <span className="grow" style={{ flex: 1 }}><b>{a.name}</b><div className="small muted">{a.per}</div></span>
                    <b>{inr(a.price)}</b>
                  </button>
                ))}
              </div>
            </>
          )}
          {pol && <p className="small muted" style={{ marginTop: 16 }}><b style={{ color: 'var(--text)' }}>Cancellation:</b> {policyLine(pol)}</p>}
          <SupportLine />
        </div>
        </div>
      </main>
      <Bar>
        <div className="row">
          <div><b style={{ fontSize: '1.0625rem' }}>{fromPrice(p).replace('from ', '').split(' +')[0]}</b><div className="small muted">{p.gstIncluded ? 'incl. GST' : '+ GST'}{p.minHours ? ` · from ${p.minHours} hour` : ''}</div></div>
          <button className="btn primary" onClick={go}>{cta}</button>
        </div>
      </Bar>
    </>
  );
}
