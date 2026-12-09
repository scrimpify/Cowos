import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Laptop, Link2, Lock, Maximize2, Moon, Palette, Smartphone, Sun, Tablet, Trash2, Upload } from 'lucide-react';
import { applyTheme, contrast, FONT_PAIRS, readImageFile, rolesFor, SECTION_META, THEMES, update, useDb, words, type Brand, type Section, type SectionStyle, type ThemeKey } from '@cowos/proto-shared';
import { Field, Switch, Tag, useToast } from '../ui';
import { DEVICE_W, SitePreview, type Device } from './SitePreview';
import { BookingPreview } from './BookingPreview';

/** Renders children at the device's real width and scales them down to fit the frame, so a desktop preview looks like a desktop page. */
function Fit({ width, children }: { width: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [k, setK] = useState({ scale: 1, h: 0 });
  useEffect(() => {
    const calc = () => { const w = outer.current?.clientWidth ?? width; setK({ scale: Math.min(1, w / width), h: inner.current?.offsetHeight ?? 0 }); };
    calc();
    const ro = new ResizeObserver(calc);
    if (outer.current) ro.observe(outer.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, [width]);
  return <div ref={outer} style={{ width: '100%', height: k.h ? k.h * k.scale : undefined, overflow: 'hidden' }}><div ref={inner} style={{ width, transform: `scale(${k.scale})`, transformOrigin: 'top left' }}>{children}</div></div>;
}

/** Is this section filled in enough to publish? Used for the checklist. */
function filled(s: Section): boolean {
  const c = s.content;
  switch (s.type) {
    case 'hero': return !!c.h1?.trim() && !!c.sub?.trim() && !!c.image;
    case 'about': return words(c.body ?? '') >= 10;
    case 'gallery': return (c.images ?? []).length >= 3;
    case 'testimonials': return (c.items ?? []).some((t: { quote: string }) => t.quote?.trim());
    case 'faq': return (c.items ?? []).filter((q: { q: string; a: string }) => q.q?.trim() && q.a?.trim()).length >= 2;
    case 'footer': return !!c.phone?.trim() && !!c.email?.trim();
    case 'location': return !!c.directions?.trim();
    default: return true;
  }
}

export function SiteBuilder() {
  const db = useDb();
  const toast = useToast();
  const { brand, site } = db.tenant;
  const [sel, setSel] = useState<string>('design');
  const [view, setView] = useState<'Website' | 'Booking app'>('Website');
  const [device, setDevice] = useState<Device>('desktop');
  const [dark, setDark] = useState(false);
  const [full, setFull] = useState(false);

  const setBrand = (patch: Partial<Brand>) => update((d) => { Object.assign(d.tenant.brand, patch); });
  const setSection = (id: string, fn: (s: Section) => void) => update((d) => { fn(d.tenant.site.sections.find((s) => s.id === id)!); });
  const move = (id: string, dir: -1 | 1) => update((d) => {
    const a = d.tenant.site.sections; const i = a.findIndex((s) => s.id === id); const j = i + dir;
    if (j < 1 || j >= a.length - 1) return; // header and footer keep their places
    [a[i], a[j]] = [a[j], a[i]];
  });
  const section = site.sections.find((s) => s.id === sel);
  const previewProps = { brand, dark, products: db.products, location: db.locations[0] };

  return (
    <div className="sb">
      <aside className="sb-left" aria-label="Sections">
        <button className={`sb-row ${sel === 'design' ? 'on' : ''}`} onClick={() => setSel('design')}><Palette size={18} /><span>Design: theme, colours, fonts</span></button>
        {(() => { const todo = site.sections.filter((x) => x.enabled && !filled(x)); const total = site.sections.filter((x) => x.enabled).length; return (
          <div className="sb-progress"><div className="row between"><b>{total - todo.length} of {total} ready</b>{todo[0] && <button className="linkbtn" onClick={() => setSel(todo[0].id)}>Next: {SECTION_META[todo[0].type].label}</button>}</div><div className="bar"><i style={{ width: `${((total - todo.length) / Math.max(1, total)) * 100}%` }} /></div></div>
        ); })()}
        <div className="sb-h">Sections</div>
        {site.sections.map((s, i) => {
          const m = SECTION_META[s.type];
          return (
            <div key={s.id} className={`sb-row ${sel === s.id ? 'on' : ''} ${s.enabled ? '' : 'off'}`}>
              <button className="sb-pick" onClick={() => setSel(s.id)} data-state={s.enabled ? (filled(s) ? 'done' : 'todo') : 'off'} onKeyDown={(e) => { if (e.altKey && e.key === 'ArrowUp') { e.preventDefault(); move(s.id, -1); } if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); move(s.id, 1); } }}>{m.locked && <Lock size={14} aria-label="Locked position" />}{m.label}</button>
              {!m.locked && <>
                <button className="iconbtn sm" aria-label={`Move ${m.label} up`} disabled={i <= 1} onClick={() => move(s.id, -1)}><ArrowUp size={16} /></button>
                <button className="iconbtn sm" aria-label={`Move ${m.label} down`} disabled={i >= site.sections.length - 2} onClick={() => move(s.id, 1)}><ArrowDown size={16} /></button>
                <button className="iconbtn sm" aria-label={s.enabled ? `Hide ${m.label}` : `Show ${m.label}`} onClick={() => setSection(s.id, (x) => { x.enabled = !x.enabled; })}>{s.enabled ? <Eye size={16} /> : <EyeOff size={16} />}</button>
              </>}
            </div>
          );
        })}
        <p className="hint" style={{ padding: '8px 12px' }}>Alt + arrow keys also move a section. Empty sections hide themselves when live.</p>
      </aside>

      <div className="sb-centre">
        <div className="sb-bar">
          <div className="seg" role="tablist" aria-label="Preview">
            {(['Website', 'Booking app'] as const).map((v) => <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v}</button>)}
          </div>
          {view === 'Website' && (
            <div className="seg" aria-label="Device">
              {([['desktop', <Laptop size={16} key="l" />, 'Desktop'], ['tablet', <Tablet size={16} key="t" />, 'Tablet'], ['mobile', <Smartphone size={16} key="m" />, 'Mobile']] as [Device, ReactNode, string][]).map(([d, ic, label]) => (
                <button key={d} aria-pressed={device === d} className={device === d ? 'on' : ''} onClick={() => setDevice(d)} title={label}>{ic}<span className="hide-sm">{label}</span></button>
              ))}
            </div>
          )}
          <div className="seg" aria-label="Colour mode">
            <button aria-pressed={!dark} className={!dark ? 'on' : ''} onClick={() => setDark(false)}><Sun size={16} />Light</button>
            <button aria-pressed={dark} className={dark ? 'on' : ''} onClick={() => setDark(true)}><Moon size={16} />Dark</button>
          </div>
          <span style={{ flex: 1 }} />
          <button className="btn sm" onClick={() => toast('Preview link copied. It works for 7 days (simulated).')}><Link2 size={16} />Copy preview link</button>
          <button className="btn sm" onClick={() => setFull(true)}><Maximize2 size={16} />Preview both apps</button>
        </div>
        <div className="sb-stage">
          {view === 'Website' ? (
            <div className="sb-frame" style={{ width: DEVICE_W[device] }}>
              <Fit width={typeof DEVICE_W[device] === 'number' ? (DEVICE_W[device] as number) : 1200}><SitePreview {...previewProps} site={site} device={device} amenities={db.amenities} selectedId={sel} onSelect={setSel} /></Fit>
            </div>
          ) : (
            <BookingPreview brand={brand} dark={dark} products={db.products} seatTypes={db.seatTypes} />
          )}
        </div>
      </div>

      <aside className="sb-right" aria-label="Settings">
        {sel === 'design' || !section ? <DesignPanel /> : <SectionForm key={section.id} s={section} setSection={setSection} />}
      </aside>

      {full && (
        <div className="fullpreview" role="dialog" aria-label="Preview both apps">
          <div className="fp-bar">
            <b>Preview before publishing</b><Tag kind="warn">Draft, not live</Tag>
            <span style={{ flex: 1 }} />
            <div className="seg"><button className={!dark ? 'on' : ''} onClick={() => setDark(false)}><Sun size={16} />Light</button><button className={dark ? 'on' : ''} onClick={() => setDark(true)}><Moon size={16} />Dark</button></div>
            <button className="btn sm primary" onClick={() => setFull(false)}>Close preview</button>
          </div>
          <div className="fp-body">
            <div className="fp-site"><div className="fp-label">Website</div><div className="sb-frame" style={{ width: '100%' }}><SitePreview {...previewProps} site={site} device="desktop" amenities={db.amenities} /></div></div>
            <div className="fp-app"><div className="fp-label">Booking app, same branding</div><BookingPreview brand={brand} dark={dark} products={db.products} seatTypes={db.seatTypes} /></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- right panel: design ---------- */

function Group({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return <section className="sb-group"><h3>{title}</h3>{hint && <p className="hint" style={{ marginTop: -4 }}>{hint}</p>}{children}</section>;
}

function ColourField({ label, value, onChange, against }: { label: string; value: string; onChange: (v: string) => void; against?: string }) {
  const cr = against ? contrast(value, against) : null;
  return (
    <div className="field">
      <label>{label}</label>
      <div className="row" style={{ gap: 8 }}>
        <input type="color" value={value} aria-label={`${label} picker`} onChange={(e) => onChange(e.target.value)} />
        <input type="text" className="mono" style={{ maxWidth: 110 }} value={value} aria-label={`${label} hex`} onChange={(e) => /^#[0-9a-fA-F]{6}$/.test(e.target.value) && onChange(e.target.value)} />
        {cr !== null && <span className={`tag ${cr >= 4.5 ? 'ok' : cr >= 3 ? 'warn' : 'bad'}`}>{cr.toFixed(1)}:1</span>}
      </div>
    </div>
  );
}

function DesignPanel() {
  const db = useDb();
  const toast = useToast();
  const { brand, site } = db.tenant;
  const set = (patch: Partial<Brand>) => update((d) => { Object.assign(d.tenant.brand, patch); });
  const theme = THEMES[site.theme];
  const pairs = [...theme.fonts, ...Object.keys(FONT_PAIRS).filter((k) => !theme.fonts.includes(k))];
  const logoRef = useRef<HTMLInputElement>(null);
  const r = rolesFor(brand, false);
  const adjusted = contrast(brand.primary, brand.background) < 3;

  return (
    <>
      <h2 style={{ fontSize: '1.125rem' }}>Design</h2>
      <p className="hint">One publish updates your website and booking app together.</p>

      <Group title="Theme" hint="Switching keeps all your content. Only layout and styling change.">
        <div role="radiogroup" aria-label="Theme">
          {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
            <label key={k} className={`sb-theme ${site.theme === k ? 'on' : ''}`}>
              <input type="radio" name="theme" checked={site.theme === k} onChange={() => { update((d) => { d.tenant.site = applyTheme(d.tenant.site, k); d.tenant.brand.fontPair = THEMES[k].fonts[0]; }); toast(`${THEMES[k].name} applied. Section order follows the theme.`); }} />
              <span><b>{THEMES[k].name}</b><small>Made for: {THEMES[k].madeFor}</small></span>
            </label>
          ))}
        </div>
      </Group>

      <Group title="Colours" hint="These apply to the website and the booking app. Seat colours in the booking app are fixed.">
        <ColourField label="Brand colour (buttons, links)" value={brand.primary} onChange={(v) => set({ primary: v })} against={brand.background} />
        <ColourField label="Secondary colour (footer)" value={brand.secondary} onChange={(v) => set({ secondary: v })} against="#FFFFFF" />
        <ColourField label="Accent colour (call to action band)" value={brand.accent} onChange={(v) => set({ accent: v })} />
        <ColourField label="Background colour, light" value={brand.background} onChange={(v) => set({ background: v })} against={r.text} />
        <ColourField label="Background colour, dark" value={brand.backgroundDark} onChange={(v) => set({ backgroundDark: v })} />
        {adjusted && <div className="alert warn">Your brand colour is hard to see on this background. In preview we lighten it a little; pick a stronger colour to control it yourself.</div>}
        <Field label="Theme mode">
          <select value={brand.mode} onChange={(e) => set({ mode: e.target.value as Brand['mode'] })}><option value="light">Light</option><option value="dark">Dark</option><option value="auto">Follow the visitor's device</option></select>
        </Field>
        <Field label="Button shape">
          <div className="row" role="radiogroup" aria-label="Button shape">
            {(['rounded', 'pill', 'square'] as const).map((s) => <button key={s} role="radio" aria-checked={brand.buttonShape === s} className={`btn sm ${brand.buttonShape === s ? 'primary' : ''}`} style={{ borderRadius: s === 'pill' ? 999 : s === 'square' ? 0 : 6 }} onClick={() => set({ buttonShape: s })}>{s[0].toUpperCase() + s.slice(1)}</button>)}
          </div>
        </Field>
      </Group>

      <Group title="Fonts and sizes" hint="The pair applies to the website and the booking app. Money stays in Public Sans.">
        <Field label="Font pair" hint={`${theme.name}'s suggestions are listed first`}>
          <select value={brand.fontPair} onChange={(e) => set({ fontPair: e.target.value })}>{pairs.map((k, i) => <option key={k} value={k}>{i < 2 ? `★ ${FONT_PAIRS[k].label}` : FONT_PAIRS[k].label}</option>)}</select>
        </Field>
        <Field label={`Body text size: ${brand.baseFontPx}px`}><input type="range" min={14} max={20} step={1} value={brand.baseFontPx} onChange={(e) => set({ baseFontPx: +e.target.value })} /></Field>
        <Field label={`Heading size: ${brand.headingScale}%`}><input type="range" min={80} max={140} step={5} value={brand.headingScale} onChange={(e) => set({ headingScale: +e.target.value })} /></Field>
      </Group>

      <Group title="Logo and name">
        <Field label="Space name"><input type="text" value={brand.name} onChange={(e) => set({ name: e.target.value, logoText: e.target.value.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() })} /></Field>
        <Field label="Tagline (shown in the booking app)"><input type="text" value={brand.tagline} onChange={(e) => set({ tagline: e.target.value })} /></Field>
        <div className="row">
          <button className="btn sm" onClick={() => logoRef.current?.click()}><Upload size={16} />{brand.logoImage ? 'Replace logo' : 'Upload logo'}</button>
          {brand.logoImage && <button className="btn sm ghost" onClick={() => set({ logoImage: undefined })}>Remove</button>}
          <input ref={logoRef} type="file" accept="image/png,image/svg+xml,image/jpeg" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 5 * 1024 * 1024) { toast('Logo must be 5 MB or less'); return; } set({ logoImage: await readImageFile(f, 400) }); toast('Logo added'); }} />
        </div>
        <p className="hint">PNG, SVG or JPG up to 5 MB. Without a logo, your initials are used.</p>
      </Group>

      <Group title="Search and analytics">
        <Field label="Page title"><input type="text" value={site.seoTitle} onChange={(e) => update((d) => { d.tenant.site.seoTitle = e.target.value; })} /></Field>
        <Field label="Meta description"><textarea value={site.seoDescription} onChange={(e) => update((d) => { d.tenant.site.seoDescription = e.target.value; })} /></Field>
        <Field label="Google Analytics 4 ID" hint="Switching this on shows a cookie banner to visitors"><input type="text" className="mono" placeholder="G-XXXXXXXXXX" value={site.analyticsId} onChange={(e) => update((d) => { d.tenant.site.analyticsId = e.target.value; })} /></Field>
      </Group>
    </>
  );
}

/* ---------- right panel: one section ---------- */

const sample = (id: string) => `${import.meta.env.BASE_URL}images/${id}.jpg`;
const SAMPLES = [{ id: 'hall', alt: 'Open desks by tall windows' }, { id: 'hot-1', alt: 'Shared desks in the main hall' }, { id: 'hot-3', alt: 'Coworking floor with plants' }, { id: 'desk-1', alt: 'A dedicated desk by the window' }, { id: 'room-1', alt: 'Meeting room with a long table' }, { id: 'lounge-1', alt: 'Quiet corner with a plant' }];

const Counter = ({ text, max }: { text: string; max: number }) => { const n = words(text); return <span className={`hint ${n > max ? 'err' : ''}`}>{n}/{max} words</span>; };

function SectionForm({ s, setSection }: { s: Section; setSection: (id: string, fn: (s: Section) => void) => void }) {
  const db = useDb();
  const toast = useToast();
  const m = SECTION_META[s.type];
  const c = s.content;
  const setC = (patch: Record<string, unknown>) => setSection(s.id, (x) => { Object.assign(x.content, patch); });
  const setS = (patch: Partial<SectionStyle>) => setSection(s.id, (x) => { x.style = { ...x.style, ...patch }; });
  const text = (label: string, key: string, opts?: { max?: number; area?: boolean; hint?: string }) => (
    <Field label={label} hint={opts?.hint}>
      {opts?.area ? <textarea value={c[key] ?? ''} onChange={(e) => setC({ [key]: e.target.value })} /> : <input type="text" value={c[key] ?? ''} onChange={(e) => setC({ [key]: e.target.value })} />}
      {opts?.max && <Counter text={c[key] ?? ''} max={opts.max} />}
    </Field>
  );
  const imgRef = useRef<HTMLInputElement>(null);

  async function addImages(files: FileList | null, key: 'hero' | 'gallery') {
    if (!files?.length) return;
    for (const f of Array.from(files)) {
      if (f.size > 10 * 1024 * 1024) { toast(`${f.name} is over 10 MB`); continue; }
      const src = await readImageFile(f, 1400);
      const suggested = f.name.replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ');
      if (key === 'hero') setC({ image: src, imageAlt: c.imageAlt || suggested });
      else setSection(s.id, (x) => { if ((x.content.images ??= []).length < 40) x.content.images.push({ src, alt: suggested }); });
    }
    toast(key === 'hero' ? 'Photo added. Check the alt text.' : 'Photos added. Check each alt text.');
  }

  return (
    <>
      <div className="row between"><h2 style={{ fontSize: '1.125rem', margin: 0 }}>{m.label}</h2>{!m.locked && <Switch on={s.enabled} onChange={(v) => setSection(s.id, (x) => { x.enabled = v; })} label={`Show ${m.label}`} />}</div>
      <p className="hint">{m.job}</p>

      {s.type === 'header' && <Group title="Content">
        {text('Button label', 'ctaLabel')}
        <Field label="Button goes to"><select value={c.ctaTarget} onChange={(e) => setC({ ctaTarget: e.target.value })}>{['Book', 'Tour', 'WhatsApp', 'Call'].map((t) => <option key={t}>{t}</option>)}</select></Field>
        <div className="field"><label>Menu</label>
          {s.type === 'header' && (['spaces', 'about', 'gallery', 'faq', 'contact'] as const).map((t) => (
            <div key={t} className="menurow">
              <input type="checkbox" aria-label={`Show ${SECTION_META[t].label} in the menu`} checked={!c.menuHide?.[t]} onChange={(e) => setC({ menuHide: { ...(c.menuHide ?? {}), [t]: !e.target.checked } })} />
              <input type="text" aria-label={`Menu label for ${SECTION_META[t].label}`} value={c.menuLabels?.[t] ?? ''} placeholder={SECTION_META[t].label} onChange={(e) => setC({ menuLabels: { ...(c.menuLabels ?? {}), [t]: e.target.value } })} />
            </div>
          ))}
        </div>
        <div className="row between"><span>Show phone number</span><Switch on={!!c.showPhone} onChange={(v) => setC({ showPhone: v, phone: c.phone || db.locations[0]?.phone || '98480 10101' })} label="Show phone number" /></div>
        {c.showPhone && text('Phone shown', 'phone')}
        <p className="hint">The logo and name come from Design. Menu items only appear for sections you show.</p>
      </Group>}

      {s.type === 'hero' && <Group title="Content">
        {text('Headline (where and for whom)', 'h1', { max: 12 })}
        {text('Sub-line', 'sub', { max: 20 })}
        <div className="grid2">{text('Main button', 'primaryCta')}{text('Second button', 'secondaryCta')}</div>
        {text('Proof line', 'proof', { hint: 'A starting price or a rating' })}
        <div className="field"><label>Photo</label>
          {c.image && <img src={c.image} alt="" style={{ width: '100%', borderRadius: 6, maxHeight: 140, objectFit: 'cover' }} />}
          <div className="row"><button className="btn sm" onClick={() => imgRef.current?.click()}><Upload size={16} />{c.image ? 'Replace photo' : 'Upload photo'}</button><button className="btn sm" onClick={() => setC({ image: sample('hall'), imageAlt: 'Open desks by tall windows' })}>Use a sample</button>{c.image && <button className="btn sm ghost" onClick={() => setC({ image: '', imageAlt: '' })}>Remove</button>}</div>
          <input ref={imgRef} type="file" accept="image/*" hidden onChange={(e) => addImages(e.target.files, 'hero')} />
        </div>
        {c.image && <Field label="Alt text (required)" error={c.imageAlt?.trim() ? undefined : 'Describe the photo'}><input type="text" value={c.imageAlt ?? ''} onChange={(e) => setC({ imageAlt: e.target.value })} /></Field>}
        <p className="hint">Photos get a solid dark overlay so the headline stays readable.</p>
      </Group>}

      {s.type === 'about' && <Group title="Content">{text('Heading', 'heading')}{text('Text', 'body', { area: true, max: 60 })}</Group>}
      {s.type === 'amenities' && <Group title="Content">{text('Heading', 'heading')}<p className="hint">The list comes from Inventory, Amenities. {db.amenities.filter((a) => a.on).length} are on.</p></Group>}

      {s.type === 'spaces' && <Group title="Content">
        {text('Heading', 'heading')}
        <div className="row between"><span>Show "from" prices</span><Switch on={!!c.showPrices} onChange={(v) => setC({ showPrices: v })} label="Show prices" /></div>
        <div className="field" style={{ marginTop: 12 }}><label>Products to show</label>
          {db.products.map((p) => {
            const on = !c.productIds?.length || c.productIds.includes(p.id);
            return <label key={p.id} className="row" style={{ minHeight: 36 }}><input type="checkbox" checked={on} onChange={(e) => { const all = db.products.map((x) => x.id); const cur: string[] = c.productIds?.length ? c.productIds : all; const next = e.target.checked ? [...new Set([...cur, p.id])] : cur.filter((x) => x !== p.id); setC({ productIds: next.length === all.length ? [] : next }); }} />{p.name}</label>;
          })}
        </div>
      </Group>}

      {s.type === 'gallery' && <Group title="Content">
        {text('Heading', 'heading')}
        <div className="row"><button className="btn sm" onClick={() => imgRef.current?.click()} disabled={(c.images ?? []).length >= 40}><Upload size={16} />Add photos</button><button className="btn sm" onClick={() => setSection(s.id, (x) => { x.content.images = [...(x.content.images ?? []), ...SAMPLES.filter((m) => !(x.content.images ?? []).some((i: { src: string }) => i.src === sample(m.id))).map((m) => ({ src: sample(m.id), alt: m.alt }))].slice(0, 40); })}>Add samples</button><span className="hint">{(c.images ?? []).length}/40. The site shows the first 9.</span></div>
        <input ref={imgRef} type="file" accept="image/*" multiple hidden onChange={(e) => addImages(e.target.files, 'gallery')} />
        {(c.images ?? []).map((im: { src: string; alt: string }, i: number) => (
          <div key={i} className="row" style={{ marginTop: 8, alignItems: 'flex-start' }}>
            <img src={im.src} alt="" style={{ width: 56, height: 42, objectFit: 'cover', borderRadius: 3 }} />
            <div style={{ flex: 1 }}><input type="text" aria-label={`Alt text for photo ${i + 1}`} value={im.alt} onChange={(e) => setSection(s.id, (x) => { x.content.images[i].alt = e.target.value; })} />{!im.alt.trim() && <span className="err">Alt text needed</span>}</div>
            <button className="iconbtn sm" aria-label="Move up" disabled={i === 0} onClick={() => setSection(s.id, (x) => { const a = x.content.images; [a[i - 1], a[i]] = [a[i], a[i - 1]]; })}><ArrowUp size={16} /></button>
            <button className="iconbtn sm" aria-label="Remove photo" onClick={() => setSection(s.id, (x) => { x.content.images.splice(i, 1); })}><Trash2 size={16} /></button>
          </div>
        ))}
      </Group>}

      {s.type === 'testimonials' && <Group title="Content">
        {text('Heading', 'heading')}
        {(c.items ?? []).map((t: { name: string; role: string; quote: string; rating: number }, i: number) => (
          <div key={i} className="sb-item">
            <div className="grid2"><Field label="Name"><input type="text" value={t.name} onChange={(e) => setSection(s.id, (x) => { x.content.items[i].name = e.target.value; })} /></Field><Field label="Role, company"><input type="text" value={t.role} onChange={(e) => setSection(s.id, (x) => { x.content.items[i].role = e.target.value; })} /></Field></div>
            <Field label="Quote"><textarea value={t.quote} onChange={(e) => setSection(s.id, (x) => { x.content.items[i].quote = e.target.value; })} /></Field>
            <div className="row between"><Field label="Rating"><select value={t.rating} onChange={(e) => setSection(s.id, (x) => { x.content.items[i].rating = +e.target.value; })}>{[5, 4, 3].map((n) => <option key={n}>{n}</option>)}</select></Field><button className="btn sm danger" onClick={() => setSection(s.id, (x) => { x.content.items.splice(i, 1); })}>Remove</button></div>
          </div>
        ))}
        <button className="btn sm" disabled={(c.items ?? []).length >= 3} onClick={() => setSection(s.id, (x) => { x.content.items.push({ name: '', role: '', quote: '', rating: 5 }); })}>Add a quote (up to 3 show)</button>
      </Group>}

      {s.type === 'faq' && <Group title="Content">
        {text('Heading', 'heading')}
        {(c.items ?? []).map((q: { q: string; a: string }, i: number) => (
          <div key={i} className="sb-item">
            <Field label="Question"><input type="text" value={q.q} onChange={(e) => setSection(s.id, (x) => { x.content.items[i].q = e.target.value; })} /></Field>
            <Field label="Answer"><textarea value={q.a} onChange={(e) => setSection(s.id, (x) => { x.content.items[i].a = e.target.value; })} /><Counter text={q.a} max={40} /></Field>
            <button className="btn sm danger" onClick={() => setSection(s.id, (x) => { x.content.items.splice(i, 1); })}>Remove</button>
          </div>
        ))}
        <button className="btn sm" onClick={() => setSection(s.id, (x) => { x.content.items.push({ q: '', a: '' }); })}>Add a question</button>
      </Group>}

      {s.type === 'location' && <Group title="Content">{text('Heading', 'heading')}{text('How to get here', 'directions', { area: true })}<p className="hint">Address and hours come from Settings, Location.</p></Group>}

      {s.type === 'contact' && <Group title="Content">
        {text('Heading', 'heading')}
        <div className="field"><label>Form fields</label>
          {['name', 'phone', 'email', 'company', 'interest', 'message'].map((k) => <label key={k} className="row" style={{ minHeight: 36 }}><input type="checkbox" checked={!!c.fields?.[k]} onChange={(e) => setSection(s.id, (x) => { x.content.fields[k] = e.target.checked; })} />{k[0].toUpperCase() + k.slice(1)}</label>)}
        </div>
        <p className="hint">Submissions arrive in Enquiries.</p>
      </Group>}

      {s.type === 'cta' && <Group title="Content">{text('Line', 'text', { max: 8 })}{text('Button label', 'button')}</Group>}

      {s.type === 'footer' && <Group title="Content">
        {text('Text', 'text', { area: true })}
        <div className="grid2">{text('Phone', 'phone')}{text('Email', 'email')}</div>
        <div className="grid2">{text('Instagram', 'instagram')}{text('LinkedIn', 'linkedin')}</div>
        {text('WhatsApp number', 'whatsapp')}
        <div className="field"><label>Links</label>
          {(c.links ?? []).map((l: { label: string; href: string }, i: number) => (
            <div key={i} className="row" style={{ marginBottom: 6 }}><input type="text" aria-label="Link label" value={l.label} onChange={(e) => setSection(s.id, (x) => { x.content.links[i].label = e.target.value; })} /><button className="iconbtn sm" aria-label="Remove link" onClick={() => setSection(s.id, (x) => { x.content.links.splice(i, 1); })}><Trash2 size={16} /></button></div>
          ))}
          <button className="btn sm" onClick={() => setSection(s.id, (x) => { x.content.links.push({ label: 'New link', href: '#' }); })}>Add link</button>
        </div>
        <p className="hint">"Powered by Cowos" always shows as the last line. It can't be hidden.</p>
      </Group>}

      <Group title="Look of this section" hint="Leave a colour blank to use the theme's own.">
        <div className="grid2">
          <div className="field"><label>Background</label><div className="row" style={{ gap: 6 }}><input type="color" aria-label="Section background" value={s.style.bg || '#ffffff'} onChange={(e) => setS({ bg: e.target.value })} />{s.style.bg && <button className="btn sm ghost" onClick={() => setS({ bg: undefined })}>Reset</button>}</div></div>
          <div className="field"><label>Text colour</label><div className="row" style={{ gap: 6 }}><input type="color" aria-label="Section text colour" value={s.style.text || '#1a1d1f'} onChange={(e) => setS({ text: e.target.value })} />{s.style.text && <button className="btn sm ghost" onClick={() => setS({ text: undefined })}>Reset</button>}</div></div>
        </div>
        {s.style.bg && s.style.text && <span className={`tag ${contrast(s.style.bg, s.style.text) >= 4.5 ? 'ok' : 'bad'}`}>Text contrast {contrast(s.style.bg, s.style.text).toFixed(1)}:1</span>}
        {!['header', 'footer'].includes(s.type) && <>
          <Field label="Heading size"><select value={s.style.headingSize ?? 'M'} onChange={(e) => setS({ headingSize: e.target.value as SectionStyle['headingSize'] })}><option value="S">Small</option><option value="M">Medium</option><option value="L">Large</option><option value="XL">Extra large</option></select></Field>
          <Field label="Alignment"><select value={s.style.align ?? 'left'} onChange={(e) => setS({ align: e.target.value as SectionStyle['align'] })}><option value="left">Left</option><option value="center">Centre</option></select></Field>
          <Field label="Space above and below"><select value={s.style.padding ?? 'normal'} onChange={(e) => setS({ padding: e.target.value as SectionStyle['padding'] })}><option value="compact">Compact</option><option value="normal">Normal</option><option value="roomy">Roomy</option></select></Field>
        </>}
      </Group>
    </>
  );
}
