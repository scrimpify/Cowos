import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Lock } from 'lucide-react';
import { buyPack, inr, livePacks, packSaving, passesLeft, shortDate, todayIso, useDb } from '@cowos/proto-shared';
import { Header, Sheet, SupportLine, Tabbar, useBrand, useCustomer, useToast } from '../lib';

/**
 * C40: day-pass packs. The customer's packs with what is left and the last day to use them, then the packs the
 * space sells with the saving per day. Buying pays once through Razorpay; each pass is then used on the Pay screen.
 */
export function Packs() {
  const db = useDb();
  const me = useCustomer();
  const brand = useBrand();
  const toast = useToast();
  const [buy, setBuy] = useState<string | null>(null);
  if (!me) return null;
  const mine = db.packPurchases.filter((pp) => pp.customerId === me.id).sort((a, b) => b.bought.localeCompare(a.bought));
  const live = livePacks(db, me.id);
  const forSale = db.passPacks.filter((k) => k.active && db.products.some((p) => p.id === k.productId && p.visibility === 'Public'));
  const pk = buy ? db.passPacks.find((k) => k.id === buy) : undefined;

  return (
    <>
      <Header title="Day-pass packs" to="/payments" />
      <main className="page">
        {mine.length > 0 && (
          <>
            <h2 className="sec" style={{ marginTop: 0 }}>Your packs</h2>
            <div className="list" style={{ marginBottom: 20 }}>
              {mine.map((pp) => {
                const pack = db.passPacks.find((k) => k.id === pp.packId);
                const left = passesLeft(pp);
                const over = pp.expires < todayIso();
                return (
                  <div key={pp.id} className="lrow" style={{ display: 'block' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <b>{pack?.name ?? 'Day passes'}</b>
                      <span className={over || !left ? 'muted' : ''}><b style={{ fontSize: '1.25rem' }}>{left}</b> of {pp.passes} left</span>
                    </div>
                    <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={pp.passes} aria-valuenow={left} aria-label="Passes left" style={{ height: 8, borderRadius: 4, background: 'var(--line)', margin: '8px 0', overflow: 'hidden' }}>
                      <i style={{ display: 'block', height: '100%', width: `${(left / pp.passes) * 100}%`, background: over ? 'var(--muted)' : 'var(--accent)' }} />
                    </div>
                    <div className="small muted">{over ? `Ended ${shortDate(pp.expires)}` : !left ? 'All used' : `Use by ${shortDate(pp.expires)}`} · {db.products.find((p) => p.id === pack?.productId)?.name}</div>
                  </div>
                );
              })}
            </div>
            {live.length > 0 && <Link className="btn primary block" to="/spaces" style={{ marginBottom: 20 }}><Ticket size={18} /> Book a desk with a pass</Link>}
          </>
        )}

        <h2 className="sec" style={{ marginTop: 0 }}>{mine.length ? 'Buy another pack' : 'Save with a pack'}</h2>
        <p className="muted" style={{ marginTop: 0 }}>Pay once and use a pass each day you come in. At checkout, pick "Use 1 day pass".</p>
        {forSale.length === 0 ? <p className="muted">{brand.name} doesn't sell packs right now.</p> : (
          <div className="list">
            {forSale.map((k) => {
              const s = packSaving(db, k);
              return (
                <button key={k.id} className="lrow" style={{ textAlign: 'left' }} onClick={() => setBuy(k.id)}>
                  <Ticket size={22} />
                  <span className="grow" style={{ flex: 1 }}>
                    <b>{k.name}</b>
                    <span className="small muted" style={{ display: 'block' }}>{inr(s.perPass)} a day instead of {inr(s.dayPrice)} · use within {k.validDays} days</span>
                  </span>
                  <span style={{ textAlign: 'right' }}><b>{inr(k.price)}</b>{s.pct > 0 && <span className="tag ok" style={{ display: 'block', marginTop: 4 }}>Save {s.pct}%</span>}</span>
                </button>
              );
            })}
          </div>
        )}
        <p className="small muted" style={{ marginTop: 14 }}>A pass covers one desk for one day at {db.products.find((p) => p.id === forSale[0]?.productId)?.name.toLowerCase() ?? 'the space'}. Cancel a booking before the free-cancellation time and the pass comes back. Packs can't be refunded once bought. Prices include GST.</p>
        <SupportLine />
      </main>
      {pk && (
        <Sheet title="Razorpay Checkout" onClose={() => setBuy(null)}>
          <div className="ribbon" style={{ borderRadius: 6, marginBottom: 12 }}>Test mode · no real money moves</div>
          <p><b>{db.tenant.profile.tradeName}</b> · {pk.name} · {inr(pk.price)}</p>
          <p className="small muted">Paid once. A GST invoice goes to your email and to Profile → Invoices.</p>
          <button className="btn primary block" onClick={() => { buyPack(pk.id, me.id); setBuy(null); toast(`${pk.name} added. Use one at checkout.`); window.scrollTo(0, 0); }}><Lock size={16} /> Pay {inr(pk.price)}</button>
        </Sheet>
      )}
      <Tabbar active="payments" />
    </>
  );
}
