import { useEffect, useState, type CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { FONT_PAIRS, rolesFor, type AuthPageConfig, type Brand } from '@cowos/proto-shared';
import { useBrandFonts } from '@cowos/proto-shared';

/** The booking app's signed-out screen as the tenant designed it, in their brand. Mirrors booking-app/src/pages/AuthScreen.tsx. */
export function AuthPreview({ brand, cfg, dark, device }: { brand: Brand; cfg: AuthPageConfig; dark: boolean; device: 'phone' | 'desktop' }) {
  useBrandFonts(brand.fontPair);
  const [tab, setTab] = useState<'in' | 'up'>('in');
  const [slide, setSlide] = useState(0);
  const imgs = cfg.images;
  useEffect(() => { setSlide(0); if (imgs.length < 2) return; const t = setInterval(() => setSlide((x) => (x + 1) % imgs.length), 4000); return () => clearInterval(t); }, [imgs.length]);
  const r = rolesFor(brand, dark);
  const f = FONT_PAIRS[brand.fontPair] ?? FONT_PAIRS['metro-a'];
  const radius = brand.buttonShape === 'pill' ? 999 : brand.buttonShape === 'square' ? 2 : 10;
  const desk = device === 'desktop';
  const display = `'${f.display}', sans-serif`;
  const layout = cfg.layout;

  const logo = brand.logoImage
    ? <img src={brand.logoImage} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', background: '#fff' }} />
    : <span style={{ width: 36, height: 36, borderRadius: 9, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', fontFamily: display, fontWeight: 700, fontSize: 14 }}>{brand.logoText}</span>;

  const intro = (onPhoto: boolean) => (
    <div style={{ position: 'relative', zIndex: 2, color: onPhoto ? '#fff' : r.text, display: 'flex', flexDirection: 'column', flex: onPhoto ? 1 : undefined, textShadow: onPhoto ? '0 1px 12px rgba(0,0,0,.35)' : undefined }}>
      <div style={{ display: 'flex', flexDirection: onPhoto ? 'row' : 'column', alignItems: onPhoto ? 'center' : 'flex-start', gap: onPhoto ? 10 : 6, marginBottom: onPhoto ? 'auto' : 14, marginTop: !onPhoto && layout === 'banner' ? -44 : 0 }}>
        <span style={{ borderRadius: 11, boxShadow: !onPhoto ? `0 0 0 4px ${r.bg}` : undefined, display: 'inline-flex' }}>{logo}</span>
        <b style={{ fontFamily: display, fontSize: 16 }}>{brand.name}</b>
      </div>
      <h1 style={{ fontFamily: display, fontWeight: 750, fontSize: desk ? (layout === 'banner' ? 34 : 42) : 28, lineHeight: 1.06, letterSpacing: '-.03em', margin: `${onPhoto ? 20 : 0}px 0 8px`, maxWidth: '16ch' }}>{cfg.headline || 'Your headline'}</h1>
      {cfg.welcome && <p style={{ margin: '0 0 12px', fontSize: desk ? 16 : 14, opacity: 0.94, maxWidth: '40ch' }}>{cfg.welcome}</p>}
      {(desk || !onPhoto) && cfg.points.filter(Boolean).length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 7 }}>
          {cfg.points.filter(Boolean).map((p) => <li key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 550, fontSize: desk ? 15 : 13 }}><span style={{ width: 20, height: 20, borderRadius: 99, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', flex: 'none' }}><Check size={13} /></span>{p}</li>)}
        </ul>
      )}
    </div>
  );

  const photo = (style: CSSProperties, withIntro: boolean) => (
    <div style={{ position: 'relative', overflow: 'hidden', background: r.secondary, display: 'flex', flexDirection: 'column', ...style }}>
      {imgs.map((im, k) => <img key={im.src + k} src={im.src} alt={im.alt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: k === slide ? 1 : 0, transition: 'opacity .8s' }} />)}
      {!imgs.length && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,.7)', fontSize: 13 }}>Add photos of your space</div>}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'linear-gradient(180deg, rgba(0,0,0,.42) 0%, rgba(0,0,0,.08) 38%, rgba(0,0,0,.72) 100%)' }} />
      {withIntro && intro(true)}
      {imgs.length > 1 && <div style={{ position: 'absolute', zIndex: 3, bottom: 14, right: 14, display: 'flex', gap: 5 }}>{imgs.map((_, k) => <i key={k} style={{ width: k === slide ? 18 : 7, height: 7, borderRadius: 9, background: k === slide ? '#fff' : 'rgba(255,255,255,.55)' }} />)}</div>}
    </div>
  );

  const field = (label: string, ph = '') => (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontWeight: 650, fontSize: 13, marginBottom: 6 }}>{label}</div>
      <div style={{ height: 42, border: `1px solid ${r.border}`, borderRadius: Math.min(radius, 12), background: r.surface, color: r.muted, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 14 }}>{ph}</div>
    </div>
  );
  const btn: CSSProperties = { height: 46, borderRadius: radius, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', fontWeight: 650, fontFamily: display, marginTop: 6 };
  const card = (
    <div style={{ width: '100%', maxWidth: 420, margin: '0 auto', background: r.surface, border: `1px solid ${r.border}`, borderRadius: 18, boxShadow: '0 18px 40px -18px rgba(16,24,32,.28)', padding: '14px 18px 18px', position: 'relative', zIndex: 2 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, padding: 4, borderRadius: 14, background: dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)', marginBottom: 16 }}>
        {(['in', 'up'] as const).map((t) => <button key={t} type="button" onClick={() => setTab(t)} style={{ minHeight: 36, border: 0, borderRadius: 10, background: tab === t ? r.surface : 'transparent', color: tab === t ? r.text : r.muted, fontWeight: 650, fontFamily: display, fontSize: 13, cursor: 'pointer', boxShadow: tab === t ? '0 1px 3px rgba(0,0,0,.12)' : undefined }}>{t === 'in' ? 'Sign in' : 'Create account'}</button>)}
      </div>
      {tab === 'in' ? (
        <>
          <div style={{ fontFamily: display, fontWeight: 750, fontSize: 19, marginBottom: 2 }}>Welcome back</div>
          <p style={{ color: r.muted, margin: '0 0 14px', fontSize: 13 }}>We'll send you a 6-digit code.</p>
          {field('Mobile number', '+91   98765 43210')}
          <div style={btn}>Get code</div>
        </>
      ) : (
        <>
          <div style={{ fontFamily: display, fontWeight: 750, fontSize: 19, marginBottom: 2 }}>Create your account</div>
          <p style={{ color: r.muted, margin: '0 0 14px', fontSize: 13 }}>We verify your mobile with a code.</p>
          {field('Full name')}
          {field('Mobile number', '+91')}
          {field(cfg.askEmail === 'required' ? 'Email' : 'Email (optional)')}
          {cfg.askCompany && field('Company (optional)')}
          <div style={{ display: 'flex', gap: 8, fontSize: 12, color: r.muted, margin: '2px 0 8px' }}><span style={{ width: 16, height: 16, border: `1.5px solid ${r.border}`, borderRadius: 4, flex: 'none' }} />Send me offers on WhatsApp</div>
          <div style={btn}>Continue</div>
        </>
      )}
    </div>
  );
  const powered = <div style={{ textAlign: 'center', fontSize: 11, color: layout === 'cover' && desk ? 'rgba(255,255,255,.85)' : r.muted, marginTop: 14, position: 'relative', zIndex: 2 }}>Powered by Cowos</div>;

  const shell: CSSProperties = { background: r.bg, color: r.text, fontFamily: `'${f.body}', sans-serif`, overflow: 'hidden' };
  if (desk) {
    if (layout === 'split') return <div style={{ ...shell, display: 'grid', gridTemplateColumns: '1.1fr 1fr', height: 720 }}>{photo({ padding: '32px 40px 40px' }, true)}<div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 40 }}>{card}{powered}</div></div>;
    if (layout === 'cover') return <div style={{ ...shell, position: 'relative', display: 'grid', gridTemplateColumns: '1fr 480px', height: 720 }}>{photo({ position: 'absolute', inset: 0, padding: '32px 44px 44px' }, true)}<div style={{ gridColumn: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '40px 44px 40px 0', position: 'relative', zIndex: 2 }}>{card}{powered}</div></div>;
    return <div style={{ ...shell, minHeight: 720 }}>{photo({ height: 260 }, false)}<div style={{ padding: '24px 40px 36px' }}><div style={{ maxWidth: 420, margin: '0 auto 18px' }}>{intro(false)}</div>{card}{powered}</div></div>;
  }
  return (
    <div style={{ ...shell, minHeight: 640 }}>
      {layout === 'banner'
        ? <>{photo({ height: 170 }, false)}<div style={{ padding: '18px 16px 22px' }}><div style={{ marginBottom: 14 }}>{intro(false)}</div>{card}{powered}</div></>
        : <>{photo({ minHeight: layout === 'cover' ? 290 : 240, padding: `16px 16px ${layout === 'cover' ? 70 : 20}px` }, true)}<div style={{ padding: '18px 14px 22px', marginTop: layout === 'cover' ? -60 : 0, position: 'relative' }}>{card}{powered}</div></>}
    </div>
  );
}
