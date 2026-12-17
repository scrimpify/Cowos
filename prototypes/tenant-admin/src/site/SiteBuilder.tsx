import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronRight, Columns2, Eye, EyeOff, Globe, Image as ImageIcon, Laptop, LayoutList, Lock, LogIn, Maximize2, Moon, Paintbrush, PanelTop, Settings2, Smartphone, Sun, Tablet, Trash2, Upload } from 'lucide-react';
import { applyTheme, authPageOf, contrast, FONT_PAIRS, readImageFile, SECTION_META, THEMES, update, useDb, words, type AuthPageConfig, type Brand, type Section, type SectionStyle, type ThemeKey } from '@cowos/proto-shared';
import { Field, OptionCards, Switch, Tag, useToast } from '../ui';
import { DEVICE_W, SitePreview, type Device } from '@cowos/proto-shared';
import { BookingPreview } from './BookingPreview';
import { AuthPreview } from './AuthPreview';

/** Ready-made colour sets. One click sets brand, footer, accent and background together. */
export { PALETTES } from '@cowos/proto-shared';
import { PALETTES } from '@cowos/proto-shared';

/** Renders children at the device's real width and scales them down to fit, so a desktop preview looks like a desktop page. Height follows the content, so the stage scrolls the whole page. */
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

type SideTab = 'Style' | 'Sections' | 'Sign-in' | 'Brand' | 'Address';
const SIDE_TABS: [SideTab, ReactNode][] = [['Style', <Paintbrush size={18} key="s" />], ['Sections', <LayoutList size={18} key="l" />], ['Sign-in', <LogIn size={18} key="i" />], ['Brand', <Settings2 size={18} key="d" />], ['Address', <Globe size={18} key="g" />]];

export function SiteBuilder({ status, footer, address }: { status: ReactNode; footer: ReactNode; address: ReactNode }) {
  const db = useDb();
  const { brand, site } = db.tenant;
  const [tab, setTab] = useState<SideTab>('Style');
  const [sel, setSel] = useState<string | null>(null);
  const [view, setView] = useState<'Website' | 'Booking app'>('Website');
  const [device, setDevice] = useState<Device>('desktop');
  const [dark, setDark] = useState(false);
  const [full, setFull] = useState(false);
  const [bookScreen, setBookScreen] = useState<'signin' | 'app'>('signin');
  const [authDevice, setAuthDevice] = useState<'phone' | 'desktop'>('phone');
  const auth = authPageOf(site);
  const stage = useRef<HTMLDivElement>(null);

  const setSection = (id: string, fn: (s: Section) => void) => update((d) => { fn(d.tenant.site.sections.find((s) => s.id === id)!); });
  const section = site.sections.find((s) => s.id === sel);
  const previewProps = { brand, dark, products: db.products, location: db.locations[0], locations: db.locations };
  const host = db.tenant.domain.choice === 'own' && db.tenant.domain.ownDomain ? `www.${db.tenant.domain.ownDomain}` : `${db.tenant.domain.slug}.sites.scrimpifysoftware.com`;
  const bookHost = db.tenant.domain.choice === 'own' && db.tenant.domain.ownDomain ? `booking.${db.tenant.domain.ownDomain}` : `${db.tenant.domain.slug}.booking.scrimpifysoftware.com`;

  // Clicking a section in the preview opens its form.
  const pick = (id: string) => { setSel(id); setTab('Sections'); };

  return (
    <div className="studio">
      <aside className="studio-side" aria-label="Website settings">
        <div className="studio-top">
          <div className="row between"><h1>Website</h1>{status}</div>
          <p className="hint" style={{ margin: 0 }}>Your website and booking app share these settings. Changes stay in a draft until you publish.</p>
        </div>
        <div className="studio-tabs" role="tablist">
          {SIDE_TABS.map(([t, ic]) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); if (t !== 'Sections') setSel(null); if (t === 'Sign-in') { setView('Booking app'); setBookScreen('signin'); } else if (tab === 'Sign-in' || t === 'Sections') setView('Website'); }}>{ic}{t}</button>)}
        </div>
        <div className="studio-scroll">
          {tab === 'Style' && <StylePanel />}
          {tab === 'Sections' && (section
            ? <><button className="back linkbtn" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 14 }} onClick={() => setSel(null)}><ArrowLeft size={16} />All sections</button><SectionForm key={section.id} s={section} setSection={setSection} /></>
            : <SectionList onPick={pick} />)}
          {tab === 'Sign-in' && <SignInPanel />}
          {tab === 'Brand' && <DetailsPanel />}
          {tab === 'Address' && address}
        </div>
        <div className="studio-foot">{footer}</div>
      </aside>

      <div className="studio-stage">
        <div className="stagebar">
          <div className="seg" role="tablist" aria-label="Which app">
            {(['Website', 'Booking app'] as const).map((v) => <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v}</button>)}
          </div>
          {view === 'Website' && (
            <div className="seg" aria-label="Device">
              {([['desktop', <Laptop size={16} key="l" />, 'Desktop'], ['tablet', <Tablet size={16} key="t" />, 'Tablet'], ['mobile', <Smartphone size={16} key="m" />, 'Phone']] as [Device, ReactNode, string][]).map(([d, ic, label]) => (
                <button key={d} aria-pressed={device === d} className={device === d ? 'on' : ''} onClick={() => setDevice(d)} title={label} aria-label={label}>{ic}<span className="lbl">{label}</span></button>
              ))}
            </div>
          )}
          {view === 'Booking app' && (
            <div className="seg" aria-label="Booking app screen">
              <button aria-pressed={bookScreen === 'signin'} className={bookScreen === 'signin' ? 'on' : ''} onClick={() => setBookScreen('signin')}>Sign-in page</button>
              <button aria-pressed={bookScreen === 'app'} className={bookScreen === 'app' ? 'on' : ''} onClick={() => setBookScreen('app')}>After sign-in</button>
            </div>
          )}
          {view === 'Booking app' && bookScreen === 'signin' && (
            <div className="seg" aria-label="Device">
              <button aria-pressed={authDevice === 'phone'} className={authDevice === 'phone' ? 'on' : ''} onClick={() => setAuthDevice('phone')} title="Phone" aria-label="Phone"><Smartphone size={16} /></button>
              <button aria-pressed={authDevice === 'desktop'} className={authDevice === 'desktop' ? 'on' : ''} onClick={() => setAuthDevice('desktop')} title="Desktop" aria-label="Desktop"><Laptop size={16} /></button>
            </div>
          )}
          <div className="seg" aria-label="Light or dark">
            <button aria-pressed={!dark} className={!dark ? 'on' : ''} onClick={() => setDark(false)} title="Light"><Sun size={16} /></button>
            <button aria-pressed={dark} className={dark ? 'on' : ''} onClick={() => setDark(true)} title="Dark"><Moon size={16} /></button>
          </div>
          <div className="url"><Lock size={13} />{view === 'Website' ? host : bookHost}</div>
          <button className="iconbtn" title="Full preview of both apps" aria-label="Full preview" onClick={() => setFull(true)}><Maximize2 size={16} /></button>
        </div>
        <div className="stage" ref={stage}>
          {view === 'Website' ? (
            <div className={`frame ${device === 'mobile' ? 'phone' : ''}`} style={{ width: DEVICE_W[device], maxWidth: 1280 }}>
              {device !== 'mobile' && <div className="chrome"><i /><i /><i /></div>}
              <Fit width={typeof DEVICE_W[device] === 'number' ? (DEVICE_W[device] as number) : 1200}><SitePreview {...previewProps} site={site} device={device} amenities={db.amenities} selectedId={sel ?? undefined} onSelect={pick} /></Fit>
            </div>
          ) : (
            bookScreen === 'signin'
              ? (authDevice === 'phone'
                ? <div style={{ display: 'grid', placeItems: 'center' }}><div style={{ width: 390, maxWidth: '100%', border: '8px solid #1A1D1F', borderRadius: 32, overflow: 'hidden' }}><AuthPreview brand={brand} cfg={auth} dark={dark} device="phone" /></div></div>
                : <div className="frame" style={{ width: '100%', maxWidth: 1280 }}><div className="chrome"><i /><i /><i /></div><Fit width={1200}><AuthPreview brand={brand} cfg={auth} dark={dark} device="desktop" /></Fit></div>)
              : <div style={{ display: 'grid', placeItems: 'center' }}><BookingPreview brand={brand} dark={dark} products={db.products} seatTypes={db.seatTypes} /></div>
          )}
          <p className="hint" style={{ textAlign: 'center', marginTop: 14 }}>{view === 'Website' ? 'Scroll to see the whole page. Click any part of the website to edit it.' : bookScreen === 'signin' ? 'Customers who are not signed in see only this page. Try the Sign in and Create account tabs.' : 'What signed-in customers see. One structure for every space, in your branding.'}</p>
        </div>
      </div>

      {full && (
        <div className="fullpreview" role="dialog" aria-label="Full preview">
          <div className="fp-bar">
            <b>Full preview</b><Tag kind="warn">Draft, not live</Tag>
            <span style={{ flex: 1 }} />
            <div className="seg"><button className={!dark ? 'on' : ''} onClick={() => setDark(false)}><Sun size={16} />Light</button><button className={dark ? 'on' : ''} onClick={() => setDark(true)}><Moon size={16} />Dark</button></div>
            <button className="btn sm primary" onClick={() => setFull(false)}>Close</button>
          </div>
          <div className="fp-body">
            <div><div className="fp-label">Website · {host}</div><div className="frame" style={{ width: '100%' }}><SitePreview {...previewProps} site={site} device="desktop" amenities={db.amenities} /></div></div>
            <div><div className="fp-label">Booking app · sign-in page</div><div style={{ width: 390, border: '8px solid #1A1D1F', borderRadius: 32, overflow: 'hidden' }}><AuthPreview brand={brand} cfg={auth} dark={dark} device="phone" /></div></div>
            <div><div className="fp-label">Booking app · after sign-in</div><BookingPreview brand={brand} dark={dark} products={db.products} seatTypes={db.seatTypes} /></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Style tab ---------- */

function Group({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return <section className="sb-group"><h3>{title}</h3>{hint && <span className="hint">{hint}</span>}{children}</section>;
}

function ColourRow({ label, use, value, onChange, against }: { label: string; use: string; value: string; onChange: (v: string) => void; against?: string }) {
  const cr = against ? contrast(value, against) : null;
  return (
    <div className="colourrow">
      <input type="color" value={value} aria-label={`${label} picker`} onChange={(e) => onChange(e.target.value)} />
      <div className="ct"><b>{label}</b><span>{use}</span></div>
      {cr !== null && cr < 3 && <span className="tag bad" title="Hard to read">Low contrast</span>}
      <input type="text" className="mono" value={value} aria-label={`${label} hex`} onChange={(e) => /^#[0-9a-fA-F]{6}$/.test(e.target.value) && onChange(e.target.value)} />
    </div>
  );
}

function StylePanel() {
  const db = useDb();
  const toast = useToast();
  const { brand, site } = db.tenant;
  const set = (patch: Partial<Brand>) => update((d) => { Object.assign(d.tenant.brand, patch); });
  const theme = THEMES[site.theme];
  const pairs = [...theme.fonts, ...Object.keys(FONT_PAIRS).filter((k) => !theme.fonts.includes(k))];
  const [allFonts, setAllFonts] = useState(false);
  const shown = allFonts ? pairs : pairs.slice(0, 4);

  return (
    <>
      <Group title="1. Colours" hint="Pick a ready-made set. It colours your website and booking app together.">
        <div className="palettes">
          {PALETTES.map((p) => {
            const on = brand.primary.toLowerCase() === p.primary.toLowerCase() && brand.secondary.toLowerCase() === p.secondary.toLowerCase();
            return (
              <button key={p.name} className={`palette ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set({ primary: p.primary, secondary: p.secondary, accent: p.accent, background: p.background })}>
                <span className="swatches"><i style={{ background: p.primary }} /><i style={{ background: p.secondary }} /><i style={{ background: p.accent }} /><i style={{ background: p.background, borderLeft: '1px solid #eee' }} /></span>
                <span className="row between">{p.name}{on && <Check size={15} />}</span>
              </button>
            );
          })}
        </div>
        <details style={{ marginTop: 14 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Fine-tune colours</summary>
        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
          <ColourRow label="Brand" use="Buttons, links, highlights" value={brand.primary} onChange={(v) => set({ primary: v })} against={brand.background} />
          <ColourRow label="Dark" use="Footer and dark bands" value={brand.secondary} onChange={(v) => set({ secondary: v })} against="#FFFFFF" />
          <ColourRow label="Accent" use="Call-to-action band" value={brand.accent} onChange={(v) => set({ accent: v })} />
          <ColourRow label="Background" use="Page background, light mode" value={brand.background} onChange={(v) => set({ background: v })} />
          <ColourRow label="Background, dark mode" use="Used when dark mode is on" value={brand.backgroundDark} onChange={(v) => set({ backgroundDark: v })} />
        </div>
        <Field label="Light or dark for visitors">
          <div className="seg">{([['light', 'Light'], ['dark', 'Dark'], ['auto', 'Follow their device']] as const).map(([k, l]) => <button key={k} className={brand.mode === k ? 'on' : ''} onClick={() => set({ mode: k })}>{l}</button>)}</div>
        </Field>
        </details>
      </Group>

      <Group title="2. Layout theme" hint="Changes the layout only. Your text and photos stay.">
        <div className="themecards" role="radiogroup" aria-label="Theme">
          {(Object.keys(THEMES) as ThemeKey[]).map((k) => {
            const t = THEMES[k];
            return (
              <button key={k} role="radio" aria-checked={site.theme === k} className={`themecard ${site.theme === k ? 'on' : ''}`} onClick={() => { update((d) => { d.tenant.site = applyTheme(d.tenant.site, k); d.tenant.brand.fontPair = THEMES[k].fonts[0]; }); toast(`${t.name} layout applied`); }}>
                <span className="thumb" style={{ alignItems: t.hero === 'split' ? 'stretch' : 'center', borderRadius: 0 }}>
                  {t.hero === 'split'
                    ? <span style={{ display: 'flex', gap: 6, flex: 1 }}><span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, justifyContent: 'center' }}><i style={{ width: '90%', background: brand.secondary }} /><i style={{ width: '60%' }} /><i style={{ width: 34, height: 10, background: brand.primary, borderRadius: t.radius }} /></span><span style={{ flex: 1, background: '#BDBDBD', borderRadius: Math.min(t.radius, 6) }} /></span>
                    : <span style={{ flex: 1, width: '100%', background: '#8a8a8a', borderRadius: Math.min(t.radius, 6), display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'center', justifyContent: 'center' }}><i style={{ width: '60%', background: '#fff' }} /><i style={{ width: 34, height: 10, background: brand.primary, borderRadius: t.radius }} /></span>}
                </span>
                <span className="tb"><b>{t.name}</b><small>{t.madeFor}</small></span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="3. Fonts" hint={`${theme.name} works best with the first two.`}>
        <div className="fontcards">
          {shown.map((k) => {
            const f = FONT_PAIRS[k];
            return (
              <button key={k} className={`fontcard ${brand.fontPair === k ? 'on' : ''}`} aria-pressed={brand.fontPair === k} onClick={() => set({ fontPair: k })}>
                <span className="aa" style={{ fontFamily: `'${f.display}', system-ui` }}>Aa</span>
                <small style={{ fontFamily: `'${f.body}', system-ui` }}>{f.display === f.body ? f.display : `${f.display} + ${f.body}`}</small>
              </button>
            );
          })}
        </div>
        {pairs.length > 4 && <button className="linkbtn" style={{ marginTop: 10 }} onClick={() => setAllFonts(!allFonts)}>{allFonts ? 'Show fewer' : `Show all ${pairs.length} font pairs`}</button>}
        <div className="grid2" style={{ marginTop: 14 }}>
          <Field label={`Text size · ${brand.baseFontPx}px`}><input type="range" min={14} max={20} step={1} value={brand.baseFontPx} onChange={(e) => set({ baseFontPx: +e.target.value })} /></Field>
          <Field label={`Headings · ${brand.headingScale}%`}><input type="range" min={80} max={140} step={5} value={brand.headingScale} onChange={(e) => set({ headingScale: +e.target.value })} /></Field>
        </div>
      </Group>

      <Group title="4. Buttons">
        <div className="row" role="radiogroup" aria-label="Button shape">
          {(['rounded', 'pill', 'square'] as const).map((s) => <button key={s} role="radio" aria-checked={brand.buttonShape === s} className="btn sm" style={{ borderRadius: s === 'pill' ? 999 : s === 'square' ? 0 : 8, background: brand.buttonShape === s ? brand.primary : '#fff', color: brand.buttonShape === s ? '#fff' : 'inherit', borderColor: brand.buttonShape === s ? brand.primary : undefined }} onClick={() => set({ buttonShape: s })}>{s[0].toUpperCase() + s.slice(1)}</button>)}
        </div>
      </Group>
    </>
  );
}

/* ---------- Sections tab ---------- */

function SectionList({ onPick }: { onPick: (id: string) => void }) {
  const db = useDb();
  const { site } = db.tenant;
  const setSection = (id: string, fn: (s: Section) => void) => update((d) => { fn(d.tenant.site.sections.find((s) => s.id === id)!); });
  const move = (id: string, dir: -1 | 1) => update((d) => {
    const a = d.tenant.site.sections; const i = a.findIndex((s) => s.id === id); const j = i + dir;
    if (j < 1 || j >= a.length - 1) return; // header and footer keep their places
    [a[i], a[j]] = [a[j], a[i]];
  });
  const on = site.sections.filter((x) => x.enabled);
  const todo = on.filter((x) => !filled(x));
  return (
    <>
      <div className="readybar">
        <div className="row between"><b>{on.length - todo.length} of {on.length} sections ready</b>{todo[0] && <button className="linkbtn" onClick={() => onPick(todo[0].id)}>Fill in {SECTION_META[todo[0].type].label}</button>}</div>
        <span className="progress"><i style={{ width: `${((on.length - todo.length) / Math.max(1, on.length)) * 100}%` }} /></span>
      </div>
      <p className="hint" style={{ marginTop: 0 }}>Top to bottom, as on your page. Click a section to edit its text and photos. Use the eye to hide it.</p>
      {site.sections.map((s, i) => {
        const m = SECTION_META[s.type];
        return (
          <div key={s.id} className={`secrow ${s.enabled ? '' : 'off'}`}>
            <button className="sb-pick" onClick={() => onPick(s.id)}>
              <span className={`st ${s.enabled ? (filled(s) ? 'done' : 'todo') : 'off'}`} />
              <span style={{ flex: 1, minWidth: 0 }}>{m.label}<span className="hint" style={{ display: 'block', fontWeight: 400, fontSize: '.75rem' }}>{m.job}</span></span>
              {m.locked && <Lock size={14} aria-label="Fixed position" />}
            </button>
            {!m.locked && <>
              <button className="iconbtn sm" aria-label={`Move ${m.label} up`} disabled={i <= 1} onClick={() => move(s.id, -1)}><ArrowUp size={15} /></button>
              <button className="iconbtn sm" aria-label={`Move ${m.label} down`} disabled={i >= site.sections.length - 2} onClick={() => move(s.id, 1)}><ArrowDown size={15} /></button>
              <button className="iconbtn sm" aria-label={s.enabled ? `Hide ${m.label}` : `Show ${m.label}`} onClick={() => setSection(s.id, (x) => { x.enabled = !x.enabled; })}>{s.enabled ? <Eye size={15} /> : <EyeOff size={15} />}</button>
            </>}
            {m.locked && <ChevronRight size={16} style={{ marginRight: 6, color: 'var(--muted)' }} />}
          </div>
        );
      })}
      <p className="hint"><span className="st done" style={{ display: 'inline-block', verticalAlign: 'middle' }} /> ready &nbsp; <span className="st todo" style={{ display: 'inline-block', verticalAlign: 'middle' }} /> needs content &nbsp; Empty sections hide themselves when live.</p>
    </>
  );
}

/* ---------- Brand tab: name, logo and how you show up on Google ---------- */

function DetailsPanel() {
  const db = useDb();
  const toast = useToast();
  const { brand, site } = db.tenant;
  const set = (patch: Partial<Brand>) => update((d) => { Object.assign(d.tenant.brand, patch); });
  const logoRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Group title="Logo and name">
        <div className="row" style={{ gap: 14, marginBottom: 12 }}>
          <span style={{ width: 64, height: 64, borderRadius: 16, display: 'grid', placeItems: 'center', background: brand.logoImage ? '#fff' : brand.primary, color: '#fff', fontWeight: 800, fontSize: '1.25rem', border: '1px solid var(--border)', overflow: 'hidden' }}>{brand.logoImage ? <img src={brand.logoImage} alt="" style={{ maxWidth: '100%', maxHeight: '100%' }} /> : brand.logoText}</span>
          <div>
            <div className="row"><button className="btn sm" onClick={() => logoRef.current?.click()}><Upload size={15} />{brand.logoImage ? 'Replace' : 'Upload logo'}</button>{brand.logoImage && <button className="btn sm ghost" onClick={() => set({ logoImage: undefined })}>Remove</button>}</div>
            <span className="hint">PNG, SVG or JPG, up to 5 MB. Without one, your initials show.</span>
          </div>
          <input ref={logoRef} type="file" accept="image/png,image/svg+xml,image/jpeg" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 5 * 1024 * 1024) { toast('Logo must be 5 MB or less'); return; } set({ logoImage: await readImageFile(f, 400) }); toast('Logo added'); }} />
        </div>
        <Field label="Business name"><input type="text" value={brand.name} onChange={(e) => set({ name: e.target.value, logoText: e.target.value.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() })} /></Field>
        <Field label="Tagline" hint="Shown under your name in the booking app"><input type="text" value={brand.tagline} onChange={(e) => set({ tagline: e.target.value })} /></Field>
      </Group>
      <Group title="Google search" hint="How your site appears in search results.">
        <div className="panel" style={{ padding: 14, marginBottom: 12 }}>
          <div className="small" style={{ color: '#1a0dab', fontSize: '1rem' }}>{site.seoTitle || brand.name}</div>
          <div className="small" style={{ color: '#006621' }}>{db.tenant.domain.slug}.sites.scrimpifysoftware.com</div>
          <div className="small muted">{site.seoDescription || 'Add a description below.'}</div>
        </div>
        <Field label="Page title"><input type="text" value={site.seoTitle} onChange={(e) => update((d) => { d.tenant.site.seoTitle = e.target.value; })} /></Field>
        <Field label="Description"><textarea value={site.seoDescription} onChange={(e) => update((d) => { d.tenant.site.seoDescription = e.target.value; })} /></Field>
      </Group>
      <details className="sb-group">
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Advanced: visitor analytics</summary>
        <Field label="Google Analytics 4 ID" hint="Adding one shows a cookie banner to visitors"><input type="text" className="mono" placeholder="G-XXXXXXXXXX" value={site.analyticsId} onChange={(e) => update((d) => { d.tenant.site.analyticsId = e.target.value; })} /></Field>
      </details>
    </>
  );
}

const Counter = ({ text, max }: { text: string; max: number }) => { const n = words(text); return <span className={`hint ${n > max ? 'err' : ''}`}>{n}/{max} words</span>; };

/* ---------- Sign-in tab: the booking app's signed-out screen ---------- */

const LAYOUTS: { value: AuthPageConfig['layout']; title: string; text: string; icon: ReactNode }[] = [
  { value: 'split', title: 'Photo beside the form', text: 'Big photos on one side, the form on the other. On phones the photo sits on top.', icon: <Columns2 size={16} /> },
  { value: 'cover', title: 'Photo behind the form', text: 'Your photos fill the screen and the form floats over them.', icon: <ImageIcon size={16} /> },
  { value: 'banner', title: 'Photo above the form', text: 'A photo band at the top, your words and the form below. Quiet and simple.', icon: <PanelTop size={16} /> },
];

function SignInPanel() {
  const db = useDb();
  const toast = useToast();
  const a = authPageOf(db.tenant.site);
  const gallery: { src: string; alt: string }[] = db.tenant.site.sections.find((s) => s.type === 'gallery')?.content.images ?? [];
  const set = (fn: (x: AuthPageConfig) => void) => update((d) => { const x = authPageOf(d.tenant.site); fn(x); d.tenant.site.auth = x; });
  const fileRef = useRef<HTMLInputElement>(null);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    for (const f of Array.from(files)) {
      if (f.size > 10 * 1024 * 1024) { toast(`${f.name} is over 10 MB`); continue; }
      const src = await readImageFile(f, 1600);
      set((x) => { if (x.images.length < 5) x.images.push({ src, alt: f.name.replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ') }); });
    }
    toast('Photos added. Check each alt text.');
  }
  return (
    <>
      <p className="hint" style={{ marginTop: 0 }}>Customers who are not signed in to your booking app see only this page: your photos, a few words, and Sign in or Create account. Colours, fonts and button shape come from Style. It goes live when you publish.</p>
      <Group title="Layout">
        <OptionCards label="Sign-in page layout" value={a.layout} options={LAYOUTS.map((l) => ({ value: l.value, title: l.title, text: l.text, icon: l.icon as React.ReactElement }))} onChange={(v) => set((x) => { x.layout = v; })} />
      </Group>
      <Group title="Photos" hint="Up to 5. They change every few seconds. Use real photos of your space, at least 1600 px wide.">
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <button className="btn sm" onClick={() => fileRef.current?.click()} disabled={a.images.length >= 5}><Upload size={16} />Upload photos</button>
          <button className="btn sm" disabled={!gallery.length} title={gallery.length ? '' : 'Your gallery is empty'} onClick={() => { set((x) => { x.images = [...x.images, ...gallery.filter((g) => !x.images.some((i) => i.src === g.src))].slice(0, 5); }); toast('Copied from your gallery'); }}>Use gallery photos</button>
          <span className="hint">{a.images.length}/5</span>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
        {a.images.length === 0 && <p className="hint" style={{ marginTop: 10 }}>Without photos the page shows your footer colour.</p>}
        {a.images.map((im, i) => (
          <div key={im.src + i} className="row" style={{ marginTop: 8, alignItems: 'flex-start' }}>
            <img src={im.src} alt="" style={{ width: 64, height: 44, objectFit: 'cover', borderRadius: 4 }} />
            <div style={{ flex: 1 }}><input type="text" aria-label={`Alt text for photo ${i + 1}`} placeholder="Describe the photo" value={im.alt} onChange={(e) => set((x) => { x.images[i].alt = e.target.value; })} />{!im.alt.trim() && <span className="err">Alt text needed</span>}</div>
            <button className="iconbtn sm" aria-label="Show this photo first" title="Show first" disabled={i === 0} onClick={() => set((x) => { const [m] = x.images.splice(i, 1); x.images.unshift(m); })}><ArrowUp size={16} /></button>
            <button className="iconbtn sm" aria-label="Remove photo" onClick={() => set((x) => { x.images.splice(i, 1); })}><Trash2 size={16} /></button>
          </div>
        ))}
      </Group>
      <Group title="Words">
        <Field label="Headline"><input type="text" value={a.headline} onChange={(e) => set((x) => { x.headline = e.target.value; })} /><Counter text={a.headline} max={8} /></Field>
        <Field label="Welcome line"><textarea value={a.welcome} onChange={(e) => set((x) => { x.welcome = e.target.value; })} /><Counter text={a.welcome} max={25} /></Field>
        <div className="field"><label>Highlights (up to 3, short)</label>
          {[0, 1, 2].map((i) => <input key={i} type="text" style={{ marginBottom: 6 }} aria-label={`Highlight ${i + 1}`} placeholder={['Pick your seat on the map', 'Open 7 am to 10 pm', 'Free filter coffee'][i]} maxLength={40} value={a.points[i] ?? ''} onChange={(e) => set((x) => { x.points[i] = e.target.value; x.points = x.points.slice(0, 3); })} />)}
        </div>
      </Group>
      <Group title="Create-account form" hint="Name and mobile number are always asked; the mobile is verified with a code.">
        <Field label="Email"><select value={a.askEmail} onChange={(e) => set((x) => { x.askEmail = e.target.value as AuthPageConfig['askEmail']; })}><option value="optional">Optional</option><option value="required">Required</option></select></Field>
        <div className="row between"><span>Ask for company name (for GST invoices)</span><Switch on={a.askCompany} onChange={(v) => set((x) => { x.askCompany = v; })} label="Ask for company name" /></div>
      </Group>
    </>
  );
}

/* ---------- right panel: one section ---------- */

const sample = (id: string) => `${import.meta.env.BASE_URL}images/${id}.jpg`;
const SAMPLES = [{ id: 'hall', alt: 'Open desks by tall windows' }, { id: 'hot-1', alt: 'Shared desks in the main hall' }, { id: 'hot-3', alt: 'Coworking floor with plants' }, { id: 'desk-1', alt: 'A dedicated desk by the window' }, { id: 'room-1', alt: 'Meeting room with a long table' }, { id: 'lounge-1', alt: 'Quiet corner with a plant' }];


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
      {s.type === 'amenities' && <Group title="Content">{text('Heading', 'heading')}<p className="hint">The list comes from Workspaces, Facilities. {db.amenities.filter((a) => a.on).length} are on.</p></Group>}

      {s.type === 'spaces' && <Group title="Content">
        {text('Heading', 'heading')}
        <div className="row between"><span>Show "from" prices</span><Switch on={!!c.showPrices} onChange={(v) => setC({ showPrices: v })} label="Show prices" /></div>
        <div className="field" style={{ marginTop: 12 }}><label>Workspaces to show</label>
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

      {s.type === 'location' && <Group title="Content">{text('Heading', 'heading')}{text('How to get here', 'directions', { area: true })}<p className="hint">Address and hours come from Settings, This branch.</p></Group>}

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
