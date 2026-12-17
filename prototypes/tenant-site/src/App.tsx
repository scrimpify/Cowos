import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { MessageCircle, Phone } from 'lucide-react';
import {
  appUrl, applyTheme, FONT_PAIRS, rolesFor, SitePreview, THEMES, uid, update, useBrandFonts, useDb, usePlatform,
  type Brand, type Device, type LiveActions, type SiteConfig, type ThemeKey,
} from '@cowos/proto-shared';

/*
 * The tenant website (Sprint 2, P3): what a visitor sees at lakeside.sites.scrimpifysoftware.com.
 * It renders the same SitePreview component the Tenant Admin website builder shows, from the
 * published version, so the live site is exactly the sample the owner saw in the builder (owner, 2026-12-17).
 */

const THEME_KEYS = Object.keys(THEMES) as ThemeKey[];

function useDevice(): Device {
  const get = (): Device => (window.innerWidth < 640 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop');
  const [d, setD] = useState<Device>(get);
  useEffect(() => { const on = () => setD(get()); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on); }, []);
  return d;
}

function useDark(mode: Brand['mode']): boolean {
  const q = '(prefers-color-scheme: dark)';
  const [sys, setSys] = useState(() => matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q); const on = () => setSys(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  return mode === 'dark' || (mode === 'auto' && sys);
}

/** The published brand and site, or the draft when the prototype bar asks for it. */
function useSiteData(view: 'published' | 'draft') {
  const db = useDb();
  const t = db.tenant;
  const published = !!t.publishedSite;
  const brand = view === 'draft' || !t.publishedBrand ? t.brand : t.publishedBrand;
  const site = view === 'draft' || !t.publishedSite ? t.site : t.publishedSite;
  return { db, brand, site, published };
}

/** Title, description and LocalBusiness data for search engines (FR-TW-007). */
function useSeo(brand: Brand, site: SiteConfig, address: string, phone: string) {
  useEffect(() => {
    document.title = site.seoTitle || brand.name;
    let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = site.seoDescription;
    let ld = document.getElementById('ld-business');
    if (!ld) { ld = document.createElement('script'); ld.id = 'ld-business'; ld.setAttribute('type', 'application/ld+json'); document.head.appendChild(ld); }
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CoworkingSpace', name: brand.name, description: site.seoDescription, address, telephone: phone });
  }, [brand.name, site.seoTitle, site.seoDescription, address, phone]);
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Website />} />
      <Route path="/themes" element={<CompareThemes />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function Website() {
  const [params, setParams] = useSearchParams();
  const theme = params.get('theme') as ThemeKey | null;
  const view = params.get('view') === 'draft' ? 'draft' : 'published';
  const { db, brand, site, published } = useSiteData(view);
  const platform = usePlatform();
  const device = useDevice();
  const dark = useDark(brand.mode);
  const loc = db.locations[0];
  useSeo(brand, site, `${loc.address}, ${loc.city}`, loc.phone);

  const shown = theme && THEMES[theme] ? applyTheme(site, theme) : site;
  const state = String(db.tenant.status);
  const opsState = platform.tenants.find((x) => x.id === 'lakeside')?.state;
  const suspended = state === 'Suspended' || opsState === 'Suspended';
  const restricted = state === 'Restricted' || opsState === 'Restricted';

  const live: LiveActions = {
    book: (productId) => { window.location.href = appUrl('booking', productId ? `#/p/${productId}` : '#/'); },
    tour: () => { window.location.href = appUrl('booking', '#/tour'); },
    contact: (v) => update((d) => {
      d.enquiries.unshift({
        id: uid('e'), kind: 'Enquiry', name: (v.name ?? '').trim() || 'Website visitor', phone: (v.phone ?? '').trim(),
        productId: d.products.find((p) => p.name === v.interest)?.id,
        message: [v.message?.trim(), v.email && `Email: ${v.email}`, v.company && `Company: ${v.company}`, 'Sent from the website contact form.'].filter(Boolean).join(' '),
        status: 'New', createdAt: new Date().toISOString().slice(0, 16),
      });
    }),
    cowosHome: appUrl('marketing', '?ref=' + db.tenant.domain.slug),
    restrictedLabel: restricted ? 'Call / WhatsApp to book' : undefined,
  };

  const setParam = (k: string, v: string | null) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };

  let body: ReactNode;
  if (db.tenant.siteMode === 'bookingOnly') body = <BookingOnly brand={brand} dark={dark} />;
  else if (suspended) body = <Suspended brand={brand} dark={dark} site={site} />;
  else if (!published && view === 'published') body = <NotYet brand={brand} dark={dark} />;
  else body = <SitePreview brand={brand} site={shown} dark={dark} device={device} products={db.products} amenities={db.amenities} location={loc} locations={db.locations} live={live} />;

  return (
    <>
      <ProtoBar>
        <label>Theme
          <select value={theme ?? ''} onChange={(e) => setParam('theme', e.target.value || null)}>
            <option value="">{THEMES[site.theme].name} (published)</option>
            {THEME_KEYS.filter((k) => k !== site.theme).map((k) => <option key={k} value={k}>{THEMES[k].name}</option>)}
          </select>
        </label>
        <label>Show
          <select value={view} onChange={(e) => setParam('view', e.target.value === 'draft' ? 'draft' : null)}>
            <option value="published">What is published</option>
            <option value="draft">The builder draft</option>
          </select>
        </label>
        <Link to="/themes">Compare all five themes</Link>
        <a href={appUrl('admin', '#/site')}>Edit in Tenant Admin</a>
        {(suspended || restricted) && <b className="pb-state">{suspended ? 'Tenant suspended in Super Admin' : 'Tenant restricted in Super Admin'}</b>}
      </ProtoBar>
      {body}
    </>
  );
}

/** Prototype controls. Not part of the tenant's website; the real site has no such bar. */
function ProtoBar({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(() => sessionStorage.getItem('pb-closed') !== '1');
  if (!open) return <button className="pb-reopen" onClick={() => { sessionStorage.removeItem('pb-closed'); setOpen(true); }}>Prototype controls</button>;
  return (
    <div className="pb" role="region" aria-label="Prototype controls">
      <span className="pb-tag">Prototype</span>
      <span className="pb-host">lakeside.sites.scrimpifysoftware.com</span>
      {children}
      <button className="pb-close" onClick={() => { sessionStorage.setItem('pb-closed', '1'); setOpen(false); }} aria-label="Hide prototype controls">Hide</button>
    </div>
  );
}

/** Renders a page at a fixed width and scales it down to fit its box, like the builder's preview stage. */
function Scaled({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.3);
  useEffect(() => {
    const calc = () => setK((box.current?.clientWidth ?? width) / width);
    calc();
    const ro = new ResizeObserver(calc);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={box} className="scaled" style={{ height: height * k }}>
      <div style={{ width, height, transform: `scale(${k})`, transformOrigin: 'top left', pointerEvents: 'none' }} aria-hidden>{children}</div>
    </div>
  );
}

/** The five themes side by side, each with the same content and brand (P3 sign-off view). */
function CompareThemes() {
  const { db, brand, site } = useSiteData('published');
  const dark = useDark(brand.mode);
  const nav = useNavigate();
  useEffect(() => { document.title = `${brand.name} in five themes · prototype`; }, [brand.name]);
  return (
    <>
      <ProtoBar><Link to="/">Back to the website</Link><a href={appUrl('admin', '#/site')}>Edit in Tenant Admin</a></ProtoBar>
      <main className="cmp">
        <h1>{brand.name} in each theme</h1>
        <p>Same words, photos, products and brand colours; only the theme changes. Each theme is made for one kind of coworking business (D18). The published theme is <b>{THEMES[site.theme].name}</b>. Change the brand in Tenant Admin, publish, and every theme here follows.</p>
        <div className="cmp-grid">
          {THEME_KEYS.map((k) => (
            <article key={k} className="cmp-card">
              <button className="cmp-shot" onClick={() => nav(`/?theme=${k}`)} aria-label={`Open the website in the ${THEMES[k].name} theme`}>
                <Scaled width={1280} height={1500}>
                  <SitePreview brand={brand} site={applyTheme(site, k)} dark={dark} device="desktop" products={db.products} amenities={db.amenities} location={db.locations[0]} locations={db.locations} />
                </Scaled>
              </button>
              <div className="cmp-meta">
                <h2>{THEMES[k].name}{k === site.theme && <span className="cmp-pub">Published</span>}</h2>
                <p>{THEMES[k].madeFor}</p>
                <p className="cmp-facts">{THEMES[k].hero === 'overlay' ? 'Photo behind the headline' : 'Photo beside the headline'} · spaces as {THEMES[k].spaces} · {THEMES[k].density} spacing · main action “{THEMES[k].primaryAction}”</p>
                <Link to={`/?theme=${k}`}>Open the full site in {THEMES[k].name}</Link>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}

/** A plain page in the tenant's brand, used for the suspended page, 404 and the not-yet-published page. */
function BrandPage({ brand, dark, children }: { brand: Brand; dark: boolean; children: ReactNode }) {
  useBrandFonts(brand.fontPair);
  const r = rolesFor(brand, dark);
  const f = FONT_PAIRS[brand.fontPair] ?? FONT_PAIRS['pro-a'];
  const radius = brand.buttonShape === 'pill' ? 999 : brand.buttonShape === 'square' ? 0 : 8;
  return (
    <div className="bp" style={{ background: r.bg, color: r.text, fontFamily: `'${f.body}', system-ui, sans-serif`, ['--p' as string]: r.primary, ['--op' as string]: r.onPrimary, ['--muted' as string]: r.muted, ['--border' as string]: r.border, ['--radius' as string]: `${radius}px`, ['--display' as string]: `'${f.display}', system-ui, sans-serif` }}>
      <header className="bp-head" style={{ borderColor: r.border }}>
        {brand.logoImage ? <img src={brand.logoImage} alt="" height={36} /> : <span className="bp-logo" style={{ background: r.primary, color: r.onPrimary }}>{brand.logoText}</span>}
        <b>{brand.name}</b>
      </header>
      <main className="bp-main">{children}</main>
      <footer className="bp-foot" style={{ background: dark ? '#0D0F10' : brand.secondary }}>
        <a href={appUrl('marketing')}>Powered by Cowos</a>
      </footer>
    </div>
  );
}

/** FR-TW-012: the site is replaced by this page while SSPL has the tenant suspended. */
function Suspended({ brand, dark, site }: { brand: Brand; dark: boolean; site: SiteConfig }) {
  const db = useDb();
  const foot = site.sections.find((s) => s.type === 'footer')?.content ?? {};
  const wa = String(foot.whatsapp ?? '').replace(/\D/g, '');
  return (
    <BrandPage brand={brand} dark={dark}>
      <h1>Online booking is temporarily unavailable</h1>
      <p className="bp-lead">You can still reach {brand.name} directly.</p>
      {db.locations.map((l) => <p key={l.id}><b>{l.name}</b><br />{l.address}, {l.city}<br />{l.hours}</p>)}
      <div className="bp-actions">
        <a className="bp-btn" href={`tel:${db.locations[0].phone.replace(/\s/g, '')}`}><Phone size={18} /> Call {db.locations[0].phone}</a>
        {wa && <a className="bp-btn ghost" href={`https://wa.me/91${wa.slice(-10)}`} target="_blank" rel="noopener"><MessageCircle size={18} /> WhatsApp</a>}
      </div>
    </BrandPage>
  );
}

function NotYet({ brand, dark }: { brand: Brand; dark: boolean }) {
  return (
    <BrandPage brand={brand} dark={dark}>
      <h1>Our website is on its way</h1>
      <p className="bp-lead">You can already book a desk or a room online.</p>
      <div className="bp-actions"><a className="bp-btn" href={appUrl('booking')}>Book now</a></div>
    </BrandPage>
  );
}

/** OQ74: the owner chose "booking app only", so Cowos hosts no website for this space. */
function BookingOnly({ brand, dark }: { brand: Brand; dark: boolean }) {
  return (
    <BrandPage brand={brand} dark={dark}>
      <h1>Book {brand.name} online</h1>
      <p className="bp-lead">Pick a desk, cabin or meeting room and pay by UPI.</p>
      <div className="bp-actions"><a className="bp-btn" href={appUrl('booking')}>Open the booking app</a></div>
      <p className="bp-note">Prototype note: the owner chose “Booking app only” in Tenant Admin, so this address has no website. Switch to “Website and booking app” on the Tenant Admin Home checklist to see the site.</p>
    </BrandPage>
  );
}

/** FR-TW-013: a 404 page in the tenant's brand. */
function NotFound() {
  const { brand } = useSiteData('published');
  const dark = useDark(brand.mode);
  return (
    <BrandPage brand={brand} dark={dark}>
      <h1>We could not find that page</h1>
      <p className="bp-lead">The link may be old. Everything is on our home page.</p>
      <div className="bp-actions"><Link className="bp-btn" to="/">Go to the home page</Link><a className="bp-btn ghost" href={appUrl('booking')}>Book now</a></div>
    </BrandPage>
  );
}
