import { useState, type CSSProperties } from 'react';
import { Check, User } from 'lucide-react';
import { FONT_PAIRS, inr, rolesFor, type Brand, type Product, type SeatType } from '@cowos/proto-shared';
import { fromPrice, useBrandFonts } from './SitePreview';

type Screen = 'Home' | 'Seats' | 'Checkout';

/** The one booking app structure for every tenant, wearing the tenant's branding (D19). Seat colours are fixed. */
export function BookingPreview({ brand, dark, products, seatTypes, width = 390 }: { brand: Brand; dark: boolean; products: Product[]; seatTypes: SeatType[]; width?: number }) {
  useBrandFonts(brand.fontPair);
  const [screen, setScreen] = useState<Screen>('Home');
  const [picked, setPicked] = useState('B3');
  const r = rolesFor(brand, dark);
  const f = FONT_PAIRS[brand.fontPair] ?? FONT_PAIRS['metro-a'];
  const radius = brand.buttonShape === 'pill' ? 999 : brand.buttonShape === 'square' ? 0 : 8;
  const scale = brand.headingScale / 100;
  const money: CSSProperties = { fontFamily: "'Public Sans', sans-serif", fontWeight: 600, fontVariantNumeric: 'tabular-nums' };
  const h: CSSProperties = { fontFamily: `'${f.display}', sans-serif`, fontWeight: 700, margin: '0 0 8px', fontSize: `${1.5 * scale}rem`, lineHeight: 1.15 };
  const btn: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: radius, background: r.primary, color: r.onPrimary, fontWeight: 600, fontFamily: 'inherit', width: '100%', border: 0 };
  const seat = dark ? { free: '#A9B3BC', picked: '#E7EAE8', onPicked: '#121416', booked: '#727A82', bg: '#1A1D20' } : { free: '#4A545E', picked: '#1A1D1F', onPicked: '#fff', booked: '#858C93', bg: '#fff' };
  const rows = ['A', 'B', 'C'];
  const bookedSeats = ['A2', 'B1', 'C4'];
  const typeOf = (row: string) => (row === 'C' ? seatTypes[2] : row === 'B' ? seatTypes[1] : seatTypes[0]);
  const hot = products.find((p) => p.type === 'Hot desk');
  const price = (hot && fromPrice(hot)?.amount) || 400;

  return (
    <div style={{ width, maxWidth: '100%', margin: '0 auto' }}>
      <div className="row" style={{ justifyContent: 'center', marginBottom: 8 }} role="tablist" aria-label="Booking app screens">
        {(['Home', 'Seats', 'Checkout'] as Screen[]).map((s) => <button key={s} role="tab" aria-selected={screen === s} className={`btn sm ${screen === s ? 'primary' : ''}`} onClick={() => setScreen(s)}>{s}</button>)}
      </div>
      <div style={{ border: '8px solid #1A1D1F', borderRadius: 32, overflow: 'hidden', background: r.bg, color: r.text, fontFamily: `'${f.body}', sans-serif`, fontSize: brand.baseFontPx, minHeight: 640, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '14px 16px', borderBottom: `1px solid ${r.border}`, display: 'flex', alignItems: 'center', gap: 10 }}>
          {brand.logoImage ? <img src={brand.logoImage} alt={brand.name} style={{ height: 30 }} /> : <span style={{ width: 30, height: 30, borderRadius: radius ? 6 : 0, background: r.primary, color: r.onPrimary, display: 'grid', placeItems: 'center', fontFamily: `'${f.display}'`, fontWeight: 700, fontSize: 12 }}>{brand.logoText}</span>}
          <b style={{ fontFamily: `'${f.display}'` }}>{brand.name}</b><span style={{ flex: 1 }} /><User size={20} />
        </div>

        <div style={{ flex: 1, padding: 16, overflow: 'auto' }}>
          {screen === 'Home' && (
            <>
              <h2 style={h}>{brand.tagline}</h2>
              <p style={{ color: r.muted, margin: '0 0 16px' }}>Pick a day, pick a seat, pay by UPI.</p>
              {products.filter((p) => p.visibility === 'Public').map((p) => {
                const fp = fromPrice(p);
                return (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 0', borderBottom: `1px solid ${r.border}` }}>
                    <div style={{ flex: 1 }}><b>{p.name}</b><div style={{ color: r.muted, fontSize: '0.85em' }}>{p.type} · {p.mode === 'Instant' ? 'Instant confirm' : p.mode === 'Request' ? 'On request' : 'Book a tour'}</div></div>
                    {fp && <div style={{ ...money, textAlign: 'right', fontSize: '0.9em' }}>from {inr(fp.amount)}<div style={{ fontWeight: 400, color: r.muted, fontSize: '0.8em' }}>/{fp.unit} + GST</div></div>}
                  </div>
                );
              })}
            </>
          )}
          {screen === 'Seats' && (
            <>
              <h2 style={h}>Pick your seat</h2>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                {seatTypes.map((t) => <span key={t.id} style={{ border: `1px solid ${r.border}`, borderRadius: 3, padding: '0 8px', minHeight: 40, display: 'inline-flex', alignItems: 'center', fontSize: '0.8em', background: r.surface }}>{t.name}</span>)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                {rows.flatMap((row) => Array.from({ length: 6 }, (_, i) => `${row}${i + 1}`)).map((id) => {
                  const booked = bookedSeats.includes(id), isPicked = picked === id, t = typeOf(id[0]);
                  const edge = (t?.partition ?? 0);
                  return (
                    <button key={id} disabled={booked} onClick={() => setPicked(id)} aria-pressed={isPicked} aria-label={`${id}${booked ? ', booked' : isPicked ? ', picked' : ', free'}`}
                      style={{ height: 44, borderRadius: 3, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, cursor: booked ? 'not-allowed' : 'pointer', background: booked ? seat.booked : isPicked ? seat.picked : seat.bg, color: booked ? '#fff' : isPicked ? seat.onPicked : r.text,
                        border: `2px solid ${booked ? seat.booked : isPicked ? seat.picked : seat.free}`, borderTop: edge >= 1 ? `5px solid ${dark ? '#E7EAE8' : '#1A1D1F'}` : undefined, borderLeft: edge >= 2 ? `5px solid ${dark ? '#E7EAE8' : '#1A1D1F'}` : undefined, borderRight: edge >= 3 ? `5px solid ${dark ? '#E7EAE8' : '#1A1D1F'}` : undefined }}>
                      {booked ? <User size={14} /> : isPicked ? <><Check size={12} /> {id}</> : id}
                    </button>
                  );
                })}
              </div>
              <p style={{ fontSize: '0.75em', color: r.muted }}>Seat colours show only free, picked and booked. Partition edges show the type.</p>
            </>
          )}
          {screen === 'Checkout' && (
            <>
              <h2 style={h}>Confirm and pay</h2>
              {[['Hot desk day pass · ' + picked, price], ['GST 18%', Math.round(price * 0.18)]].map(([k, v]) => <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${r.border}` }}><span>{k}</span><span style={money}>{inr(v as number)}</span></div>)}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontWeight: 700 }}><span>Total</span><span style={money}>{inr(price + Math.round(price * 0.18))}</span></div>
              <div style={{ height: 44, border: `1px solid ${r.border}`, borderRadius: radius ? 8 : 0, background: r.surface, padding: '0 12px', display: 'flex', alignItems: 'center', color: r.muted }}>Promo code</div>
            </>
          )}
        </div>

        {screen !== 'Home' && (
          <div style={{ padding: 12, borderTop: `1px solid ${r.border}`, background: r.bg }}>
            <button style={btn} onClick={() => setScreen(screen === 'Seats' ? 'Checkout' : 'Home')}>{screen === 'Seats' ? `Continue with ${picked} · ` : 'Pay by UPI · '}<span style={money}>{inr(price + (screen === 'Checkout' ? Math.round(price * 0.18) : 0))}</span></button>
          </div>
        )}
        {screen === 'Home' && <div style={{ padding: 12, borderTop: `1px solid ${r.border}` }}><button style={btn} onClick={() => setScreen('Seats')}>Book a desk</button></div>}
      </div>
    </div>
  );
}
