import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Check, MessageCircle, Star } from 'lucide-react';
import { FONT_PAIRS, rolesFor } from './brand';
import { inr } from './format';
import { THEMES } from './site';
import type { Amenity, Brand, Location, Product, Section, SiteConfig } from './types';

/*
 * The tenant website renderer. The website builder in Tenant Admin shows it as a preview,
 * and the tenant website prototype renders the same component with `live` set, so the
 * published site is exactly the sample the owner saw in the builder (Sprint 2, P3).
 */

export type Device = 'desktop' | 'tablet' | 'mobile';
export const DEVICE_W: Record<Device, number | string> = { desktop: '100%', tablet: 768, mobile: 390 };

/** What the buttons and the contact form do on the real website. */
export interface LiveActions {
  /** open the booking app, at one product when given */
  book: (productId?: string) => void;
  /** open the booking app's tour request */
  tour: () => void;
  /** a visitor sent the contact form */
  contact: (values: Record<string, string>) => void;
  /** where "Powered by Cowos" points */
  cowosHome?: string;
  /** Restricted tenant (FR-TW-012): every Book button becomes this, and opens WhatsApp or the phone */
  restrictedLabel?: string;
}

/** Load the owner's font pair from Google Fonts (the real build self-hosts WOFF2). */
export function useBrandFonts(fontPair: string) {
  useEffect(() => {
    const f = FONT_PAIRS[fontPair];
    if (!f) return;
    const fams = [...new Set([f.display, f.body])].map((n) => `family=${n.replace(/ /g, '+')}:wght@400;500;600;700;800`).join('&');
    const id = `pv-font-${fontPair}`;
    if (document.getElementById(id)) return;
    const l = document.createElement('link');
    l.id = id; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?${fams}&display=swap`;
    document.head.appendChild(l);
  }, [fontPair]);
}

const PAD = { compact: 28, normal: 56, roomy: 88 };
const DENSITY = { tight: 0.75, normal: 1, airy: 1.3 };
const HSIZE = { S: 1.25, M: 1.65, L: 2.1, XL: 2.7 };
const MENU: Record<string, string> = { spaces: 'Spaces', about: 'About', gallery: 'Gallery', faq: 'FAQ', contact: 'Contact' };
const FIELD_LABEL: Record<string, string> = { name: 'Your name', phone: 'Mobile number', email: 'Email', company: 'Company', interest: 'Interested in', message: 'Message' };
const isTour = (label?: string) => /tour|visit/i.test(label ?? '');

export function fromPrice(p: Product): { amount: number; unit: string } | null {
  if (p.prices.hour && !p.prices.day && !p.prices.month) return { amount: p.prices.hour, unit: 'hour' };
  const day = [p.prices.day, ...Object.values(p.typePrices).map((t) => t.day)].filter((x): x is number => !!x);
  if (day.length) return { amount: Math.min(...day), unit: 'day' };
  if (p.prices.month) return { amount: p.prices.month, unit: 'month' };
  if (p.prices.hour) return { amount: p.prices.hour, unit: 'hour' };
  return null;
}

interface Props {
  brand: Brand;
  site: SiteConfig;
  dark: boolean;
  device: Device;
  products: Product[];
  amenities: Amenity[];
  location: Location;
  /** every location of the space; the Find us section lists them all (defaults to `location`) */
  locations?: Location[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** set on the real website: buttons, menu links and the contact form work */
  live?: LiveActions;
}

export function SitePreview({ brand, site, dark, device, products, amenities, location, locations, selectedId, onSelect, live }: Props) {
  useBrandFonts(brand.fontPair);
  const [form, setForm] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [formErr, setFormErr] = useState('');
  const theme = THEMES[site.theme];
  const r = rolesFor(brand, dark);
  const f = FONT_PAIRS[brand.fontPair] ?? FONT_PAIRS['metro-a'];
  const mobile = device === 'mobile';
  const narrow = device !== 'desktop';
  const radius = brand.buttonShape === 'pill' ? 999 : brand.buttonShape === 'square' ? 0 : Math.max(6, theme.radius);
  const scale = brand.headingScale / 100;
  const dens = DENSITY[theme.density];

  const root: CSSProperties = { background: r.bg, color: r.text, fontFamily: `'${f.body}', system-ui, sans-serif`, fontSize: brand.baseFontPx, lineHeight: 1.55, minHeight: '100%' };
  const heading = (size: keyof typeof HSIZE = 'M', color?: string): CSSProperties => ({ fontFamily: `'${f.display}', system-ui, sans-serif`, fontSize: `${HSIZE[size] * scale * (mobile ? 0.72 : 1)}rem`, lineHeight: 1.1, margin: '0 0 12px', fontWeight: 700, color: color ?? 'inherit', letterSpacing: '-0.01em' });
  const btn = (kind: 'primary' | 'ghost' = 'primary', on?: { bg: string; fg: string }): CSSProperties => ({
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: '0 20px', borderRadius: radius, fontFamily: 'inherit', fontWeight: 600, fontSize: '0.95em', cursor: 'pointer', textDecoration: 'none', whiteSpace: 'nowrap',
    background: kind === 'primary' ? (on?.bg ?? r.primary) : 'transparent', color: kind === 'primary' ? (on?.fg ?? r.onPrimary) : (on?.fg ?? r.text), border: `2px solid ${kind === 'primary' ? (on?.bg ?? r.primary) : (on?.fg ?? r.text)}`,
  });

  /** A call to action: a plain label in the builder, a working button on the live site. */
  const footerC = site.sections.find((x) => x.type === 'footer')?.content ?? {};
  const wa = String(footerC.whatsapp ?? '').replace(/\D/g, '');
  const callOrWa = () => window.open(wa ? `https://wa.me/91${wa.slice(-10)}` : `tel:${location.phone.replace(/\s/g, '')}`, '_blank', 'noopener');
  const act = (label: string, style: CSSProperties, opts: { productId?: string; tour?: boolean } = {}) => {
    if (!live) return <span style={style}>{label}</span>;
    const tour = opts.tour ?? isTour(label);
    if (live.restrictedLabel && !tour) return <button type="button" onClick={callOrWa} style={style}>{live.restrictedLabel}</button>;
    return <button type="button" onClick={() => (tour ? live.tour() : live.book(opts.productId))} style={style}>{label}</button>;
  };
  const scrollTo = (type: string) => document.getElementById(`sec-${type}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });

  const wrap = (s: Section, children: ReactNode, extra?: CSSProperties) => {
    const st = s.style;
    const pad = PAD[st.padding ?? 'normal'] * dens * (mobile ? 0.7 : 1);
    const sel = selectedId === s.id;
    return (
      <section key={s.id} id={s.id} onClick={(e) => { e.stopPropagation(); onSelect?.(s.id); }}
        style={{ scrollMarginTop: 72, background: st.bg || undefined, color: st.text || undefined, textAlign: st.align ?? 'left', padding: `${pad}px ${mobile ? 20 : 48}px`, outline: sel ? '3px solid #F2C230' : undefined, outlineOffset: -3, cursor: onSelect ? 'pointer' : undefined, ...extra }}>
        <div style={{ maxWidth: 1080, margin: st.align === 'center' ? '0 auto' : live ? '0 auto' : undefined }}>{children}</div>
      </section>
    );
  };

  const shown = products.filter((p) => p.visibility === 'Public');
  const sections = site.sections.filter((s) => s.enabled);

  function render(s: Section) {
    const c = s.content;
    const hs = s.style.headingSize ?? 'M';
    const tcol = s.style.text || undefined;
    switch (s.type) {
      case 'header':
        return (
          <header key={s.id} onClick={(e) => { e.stopPropagation(); onSelect?.(s.id); }} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: `14px ${mobile ? 16 : 48}px`, borderBottom: `1px solid ${r.border}`, background: s.style.bg || r.bg, color: s.style.text || r.text, position: 'sticky', top: 0, zIndex: 2, outline: selectedId === s.id ? '3px solid #F2C230' : undefined, outlineOffset: -3, cursor: onSelect ? 'pointer' : undefined }}>
            {brand.logoImage ? <img src={brand.logoImage} alt={brand.name} style={{ height: 36 }} /> : <span aria-hidden style={{ width: 36, height: 36, borderRadius: radius ? Math.min(radius, 8) : 0, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', fontFamily: `'${f.display}'`, fontWeight: 700, fontSize: 14 }}>{brand.logoText}</span>}
            <b style={{ fontFamily: `'${f.display}'`, fontSize: '1.1em' }}>{brand.name}</b>
            <span style={{ flex: 1 }} />
            {!mobile && <nav aria-label="Main" style={{ display: 'flex', gap: 20, fontSize: '0.9em' }}>{sections.filter((x) => ['spaces', 'about', 'gallery', 'faq', 'contact'].includes(x.type) && !c.menuHide?.[x.type]).map((x) => {
              const label = c.menuLabels?.[x.type] || MENU[x.type];
              return live
                ? <a key={x.id} href={`#${x.id}`} onClick={(e) => { e.preventDefault(); scrollTo(x.type); }} style={{ color: 'inherit', textDecoration: 'none', minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>{label}</a>
                : <span key={x.id}>{label}</span>;
            })}</nav>}
            {!mobile && c.showPhone && c.phone && <span style={{ fontSize: '0.9em', fontWeight: 600 }}>{c.phone}</span>}
            {act(c.ctaLabel || theme.primaryAction, btn('primary'), { tour: c.ctaTarget === 'Tour' || isTour(c.ctaLabel || theme.primaryAction) })}
          </header>
        );
      case 'hero': {
        const h1 = <h1 style={{ ...heading(s.style.headingSize ?? 'XL', theme.hero === 'overlay' && c.image ? '#fff' : tcol), margin: '0 0 14px' }}>{c.h1}</h1>;
        const body = (
          <div style={{ color: theme.hero === 'overlay' && c.image ? '#fff' : undefined }}>
            {h1}
            <p style={{ fontSize: '1.15em', margin: '0 0 20px', maxWidth: 560, opacity: 0.92 }}>{c.sub}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {act(c.primaryCta, btn('primary'))}
              {c.secondaryCta && act(c.secondaryCta, btn('ghost', theme.hero === 'overlay' && c.image ? { bg: '', fg: '#fff' } : undefined))}
            </div>
            {c.proof && <p style={{ margin: '16px 0 0', fontSize: '0.9em', opacity: 0.85 }}>{c.proof}</p>}
          </div>
        );
        const img = c.image
          ? <img src={c.image} alt={c.imageAlt} style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: mobile ? 200 : 320, borderRadius: radius ? Math.min(radius, 10) : 0, display: 'block' }} />
          : <div style={{ width: '100%', minHeight: mobile ? 200 : 320, background: r.tint, border: `1px dashed ${r.border}`, borderRadius: radius ? Math.min(radius, 10) : 0, display: 'grid', placeItems: 'center', color: r.muted, fontSize: '0.85em' }}>Hero photo goes here</div>;
        if (theme.hero === 'overlay') {
          return wrap(s, <div style={{ position: 'relative', minHeight: mobile ? 360 : 420, display: 'flex', alignItems: 'center' }}>
            {c.image && <><img src={c.image} alt={c.imageAlt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', inset: 0, background: 'rgba(16,18,20,.62)' }} /></>}
            <div style={{ position: 'relative', padding: mobile ? 8 : 24, maxWidth: 700 }}>{body}</div>
          </div>, { padding: 0 });
        }
        return wrap(s, <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : '1.1fr 1fr', gap: 32, alignItems: 'center' }}>{body}{img}</div>);
      }
      case 'about':
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2><p style={{ maxWidth: 680, margin: s.style.align === 'center' ? '0 auto' : 0 }}>{c.body}</p></>);
      case 'amenities': {
        const on = amenities.filter((a) => a.on);
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: s.style.align === 'center' ? 'center' : 'flex-start' }}>
            {on.map((a) => <span key={a.id} style={{ padding: '8px 14px', border: `1px solid ${r.border}`, borderRadius: Math.min(radius, 8), background: r.surface, fontSize: '0.9em' }}>{a.name}{a.paid ? ` · paid${a.note ? ` ${a.note}` : ''}` : a.note ? ` · ${a.note}` : ''}</span>)}
            {on.length === 0 && !live && <span style={{ color: r.muted }}>Switch facilities on under Workspaces, Facilities.</span>}
          </div></>);
      }
      case 'spaces': {
        const list = (c.productIds?.length ? shown.filter((p) => c.productIds.includes(p.id)) : shown);
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: theme.spaces === 'grid' && !mobile ? `repeat(${narrow ? 2 : 3}, 1fr)` : '1fr', gap: theme.spaces === 'rows' ? 0 : 16 }}>
            {list.map((p) => {
              const fp = fromPrice(p);
              return (
                <div key={p.id} style={{ padding: theme.spaces === 'rows' ? '14px 0' : 20, borderBottom: theme.spaces === 'rows' ? `1px solid ${r.border}` : undefined, border: theme.spaces === 'rows' ? undefined : `1px solid ${r.border}`, borderRadius: theme.spaces === 'rows' ? 0 : Math.min(radius, 10), background: theme.spaces === 'rows' ? 'transparent' : r.surface, display: theme.spaces === 'grid' ? 'block' : 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
                  <div style={{ flex: '1 1 200px' }}><b style={{ fontFamily: `'${f.display}'`, fontSize: '1.1em' }}>{p.name}</b><div style={{ color: r.muted, fontSize: '0.9em' }}>{p.description}</div></div>
                  {c.showPrices && fp && <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 600, fontVariantNumeric: 'tabular-nums', marginTop: theme.spaces === 'grid' ? 10 : 0 }}>from {inr(fp.amount)}<span style={{ fontWeight: 400, color: r.muted }}>/{fp.unit} + GST</span></div>}
                  {act(p.mode === 'Enquire' ? 'Book a tour' : p.mode === 'Request' ? 'Request' : 'Book', { ...btn('primary'), minHeight: live ? 44 : 38, marginTop: theme.spaces === 'grid' ? 12 : 0 }, { productId: p.id, tour: p.mode === 'Enquire' })}
                </div>
              );
            })}
          </div>
          {c.showPrices && <p style={{ color: r.muted, fontSize: '0.8em', marginTop: 10 }}>Prices confirmed at checkout.</p>}</>);
      }
      case 'gallery': {
        const imgs: { src: string; alt: string }[] = c.images ?? [];
        if (live && imgs.length === 0) return null; // an empty gallery hides itself when live
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
          {imgs.length === 0
            ? <div style={{ padding: 28, border: `1px dashed ${r.border}`, borderRadius: Math.min(radius, 10), color: r.muted, textAlign: 'center' }}>Add photos in the Gallery section. An empty gallery hides itself when live.</div>
            : <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 2 : 3}, 1fr)`, gap: 10 }}>{imgs.slice(0, 9).map((im, i) => <img key={i} src={im.src} alt={im.alt} loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: Math.min(radius, 8) }} />)}</div>}
          {imgs.length > 9 && <p style={{ marginTop: 10 }}><u>See all {imgs.length} photos</u></p>}</>);
      }
      case 'testimonials':
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 1 : Math.min(3, (c.items ?? []).length || 1)}, 1fr)`, gap: 20 }}>
            {(c.items ?? []).slice(0, 3).map((t: { name: string; role: string; quote: string; rating: number }, i: number) => (
              <figure key={i} style={{ margin: 0, padding: 20, border: `1px solid ${r.border}`, borderRadius: Math.min(radius, 10), background: r.surface }}>
                <div role="img" aria-label={`${t.rating} out of 5`} style={{ display: 'flex', gap: 2, color: r.accent }}>{Array.from({ length: t.rating }, (_, k) => <Star key={k} size={14} fill="currentColor" />)}</div>
                <blockquote style={{ margin: '8px 0 12px' }}>{t.quote}</blockquote>
                <figcaption style={{ fontSize: '0.85em', color: r.muted }}><b style={{ color: r.text }}>{t.name}</b> · {t.role}</figcaption>
              </figure>
            ))}
          </div></>);
      case 'faq':
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
          {(c.items ?? []).map((q: { q: string; a: string }, i: number) => (
            <details key={i} style={{ borderBottom: `1px solid ${r.border}`, padding: '12px 0' }} open={i === 0}><summary style={{ fontWeight: 600, cursor: 'pointer', minHeight: live ? 32 : undefined }}>{q.q}</summary><p style={{ margin: '8px 0 0', color: r.muted }}>{q.a}</p></details>
          ))}</>);
      case 'location':
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : '1fr 1fr', gap: 24 }}>
            <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
              {(locations?.length ? locations : [location]).map((l, i, all) => (
                <div key={l.id}>
                  {all.length > 1 && <b style={{ display: 'block', fontFamily: `'${f.display}'`, fontSize: '1.05em', marginBottom: 4 }}>{l.name}</b>}
                  <p style={{ margin: '0 0 6px' }}>{l.address}, {l.city}</p>
                  {i === 0 && c.directions && <p style={{ color: r.muted, margin: '0 0 6px' }}>{c.directions}</p>}
                  <p style={{ margin: 0 }}>{l.hours}{all.length > 1 ? ` · ${l.phone}` : ''}</p>
                  {live && <p style={{ margin: '6px 0 0' }}><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.address}, ${l.city}`)}`} target="_blank" rel="noreferrer" style={{ color: 'inherit', minHeight: 32, display: 'inline-flex', alignItems: 'center' }}>Get directions{all.length > 1 ? ` to ${l.name}` : ''}</a></p>}
                </div>
              ))}
            </div>
            <div style={{ minHeight: 160, background: r.tint, border: `1px solid ${r.border}`, borderRadius: Math.min(radius, 10), display: 'grid', placeItems: 'center', color: r.muted, fontSize: '0.85em' }}>Map loads when you tap or scroll to it</div>
          </div></>);
      case 'contact': {
        const fields = Object.entries(c.fields ?? {}).filter(([, on]) => on).map(([k]) => k);
        const input = { height: 42, border: `1px solid ${r.border}`, borderRadius: Math.min(radius, 8), background: r.surface, padding: '0 12px', color: r.muted, display: 'flex', alignItems: 'center', fontSize: '0.9em' } as CSSProperties;
        if (live) {
          // inputs need a 3:1 edge, so they use the muted text colour rather than the divider colour
          const field: CSSProperties = { ...input, color: r.text, width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', fontSize: '1rem', border: `1px solid ${r.muted}`, fontWeight: 400 };
          const send = (e: FormEvent) => {
            e.preventDefault();
            if (fields.includes('name') && !form.name?.trim()) return setFormErr('Please add your name.');
            if (fields.includes('phone') && (form.phone ?? '').replace(/\D/g, '').length < 10) return setFormErr('Please add a 10-digit mobile number so we can call you back.');
            setFormErr(''); live.contact(form); setSent(true); setForm({});
          };
          return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
            {sent
              ? <div role="status" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', maxWidth: 640, padding: 18, border: `1px solid ${r.border}`, borderRadius: Math.min(radius, 10), background: r.surface, textAlign: 'left' }}>
                  <Check size={22} style={{ color: r.primary, flexShrink: 0 }} />
                  <div><b>Thanks, we have your message.</b><div style={{ color: r.muted }}>We will call or WhatsApp you within one working day. Need us sooner? Call {location.phone}.</div>
                    <button type="button" onClick={() => setSent(false)} style={{ background: 'none', border: 0, padding: 0, color: r.text, textDecoration: 'underline', cursor: 'pointer', font: 'inherit', minHeight: 44 }}>Send another message</button></div>
                </div>
              : <form onSubmit={send} noValidate style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 12, maxWidth: 640, textAlign: 'left' }}>
                  {fields.map((k) => (
                    <label key={k} style={{ display: 'grid', gap: 4, gridColumn: k === 'message' ? '1 / -1' : undefined, fontSize: '0.9em', fontWeight: 600 }}>
                      <span>{FIELD_LABEL[k] ?? k}{k === 'email' || k === 'company' ? <span style={{ fontWeight: 400, color: r.muted }}> (optional)</span> : null}</span>
                      {k === 'message'
                        ? <textarea value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} rows={4} style={{ ...field, height: 'auto', padding: 10 }} />
                        : k === 'interest'
                          ? <select value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} style={field}><option value="">Choose one</option>{shown.map((p) => <option key={p.id}>{p.name}</option>)}<option>Not sure yet</option></select>
                          : <input value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'} inputMode={k === 'phone' ? 'numeric' : undefined} autoComplete={k === 'name' ? 'name' : k === 'phone' ? 'tel' : k === 'email' ? 'email' : 'organization'} style={field} />}
                    </label>
                  ))}
                  {formErr && <p role="alert" style={{ gridColumn: '1 / -1', margin: 0, color: dark ? '#F2867D' : '#B3261E', fontWeight: 600 }}>{formErr}</p>}
                  <div style={{ gridColumn: '1 / -1' }}><button type="submit" style={btn('primary')}>Send</button></div>
                </form>}</>);
        }
        return wrap(s, <><h2 style={heading(hs, tcol)}>{c.heading}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 12, maxWidth: 640 }}>
            {fields.map((k) => <div key={k} style={{ ...input, gridColumn: k === 'message' ? '1 / -1' : undefined, height: k === 'message' ? 90 : 42, alignItems: k === 'message' ? 'flex-start' : 'center', paddingTop: k === 'message' ? 10 : 0 }}>{k[0].toUpperCase() + k.slice(1)}</div>)}
          </div><p style={{ marginTop: 12 }}><span style={btn('primary')}>Send</span></p></>);
      }
      case 'cta':
        return wrap(s, <div style={{ textAlign: 'center' }}><h2 style={heading(s.style.headingSize ?? 'L', tcol)}>{c.text}</h2>{act(c.button, btn('primary', { bg: r.accent, fg: r.onAccent }))}</div>, { background: s.style.bg || r.tint });
      case 'footer':
        return (
          <footer key={s.id} onClick={(e) => { e.stopPropagation(); onSelect?.(s.id); }} style={{ padding: `32px ${mobile ? 20 : 48}px 20px`, background: s.style.bg || (dark ? '#0D0F10' : r.secondary), color: s.style.text || '#fff', fontSize: '0.9em', outline: selectedId === s.id ? '3px solid #F2C230' : undefined, outlineOffset: -3, cursor: onSelect ? 'pointer' : undefined }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'space-between', maxWidth: live ? 1080 : undefined, margin: live ? '0 auto' : undefined }}>
              <div style={{ maxWidth: 360 }}><b style={{ fontFamily: `'${f.display}'`, fontSize: '1.2em' }}>{brand.name}</b><p style={{ opacity: 0.85 }}>{c.text}</p></div>
              <div>
                {live ? <><a href={`tel:${(c.phone ?? '').replace(/\s/g, '')}`} style={{ color: 'inherit', display: 'block' }}>{c.phone}</a><a href={`mailto:${c.email}`} style={{ color: 'inherit', display: 'block' }}>{c.email}</a></> : <><div>{c.phone}</div><div>{c.email}</div></>}
                <div style={{ opacity: 0.85, marginTop: 6 }}>{[c.instagram && 'Instagram', c.linkedin && 'LinkedIn', c.whatsapp && 'WhatsApp'].filter(Boolean).join(' · ')}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{(c.links ?? []).map((l: { label: string; href?: string }, i: number) => live ? <a key={i} href={l.href || '#'} style={{ color: 'inherit' }}>{l.label}</a> : <u key={i}>{l.label}</u>)}</div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,.25)', marginTop: 20, paddingTop: 12, minHeight: 44, display: 'flex', alignItems: 'center', opacity: 0.85, maxWidth: live ? 1080 : undefined, marginLeft: live ? 'auto' : undefined, marginRight: live ? 'auto' : undefined }}>
              {live ? <a href={live.cowosHome ?? '#'} style={{ color: 'inherit', minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>Powered by Cowos</a> : 'Powered by Cowos'}
            </div>
          </footer>
        );
    }
  }

  return (
    <div style={root} data-site-preview>
      {sections.map((s) => render(s))}
      {mobile && <div style={{ position: 'sticky', bottom: 0, padding: 10, background: r.bg, borderTop: `1px solid ${r.border}`, display: 'flex', gap: 8, zIndex: 2 }}>
        {act(site.sections.find((x) => x.type === 'hero')?.content.primaryCta || 'Book', { ...btn('primary'), flex: 1 })}
        {wa && (live
          ? <a href={`https://wa.me/91${wa.slice(-10)}`} target="_blank" rel="noopener" aria-label="WhatsApp us" style={{ ...btn('ghost'), padding: 0, width: 48, flex: 'none' }}><MessageCircle size={20} /></a>
          : <span aria-label="WhatsApp" style={{ ...btn('ghost'), padding: 0, width: 48, flex: 'none' }}><MessageCircle size={20} /></span>)}
      </div>}
    </div>
  );
}
