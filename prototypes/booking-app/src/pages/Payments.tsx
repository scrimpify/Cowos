import { Link } from 'react-router-dom';
import { ChevronRight, Download, Ticket } from 'lucide-react';
import { addDays, inr, livePacks, passesLeft, payMethodsFor, shortDate, todayIso, useDb } from '@cowos/proto-shared';
import { Header, SupportLine, Tabbar, download, useBrand, useCustomer } from '../lib';
import { invoiceHtml } from './Confirmed';

/**
 * C41: the Payments tab. Everything about money in one place, so the customer never hunts for it:
 * what is still to pay, refunds and where they are, day passes left, and every payment with its invoice.
 * Money is paid through the tenant's own Razorpay account; the list of ways to pay is the tenant's choice.
 */
export function Payments() {
  const db = useDb();
  const me = useCustomer();
  const brand = useBrand();
  if (!me) {
    return (
      <>
        <Header title="Payments" back={false} />
        <main className="page"><div className="card" style={{ padding: 16 }}><p style={{ marginTop: 0 }}>Sign in to see your payments, refunds and invoices.</p><Link className="btn primary block" to="/signin?next=%2Fpayments">Sign in with mobile</Link></div></main>
      </>
    );
  }
  const company = me.companyId ? db.companies.find((c) => c.id === me.companyId) : undefined;
  const now = Date.now();
  const today = todayIso();
  const product = (id: string) => db.products.find((p) => p.id === id);

  // To pay: a booking holding its slot, or one the space confirmed and is waiting on payment for (no hold).
  const due = db.bookings.filter((b) => b.customerId === me.id && b.status === 'Awaiting payment' && (b.holdUntil == null || b.holdUntil > now));

  const invoices = db.invoices.filter((i) => i.customerId === me.id).sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
  const refunds = invoices.filter((i) => i.kind === 'Credit note');
  const history = invoices.filter((i) => i.kind === 'Invoice');
  const what = (i: (typeof invoices)[number]) => {
    const pp = i.packPurchaseId && db.packPurchases.find((x) => x.id === i.packPurchaseId);
    if (pp) return db.passPacks.find((k) => k.id === pp.packId)?.name ?? 'Day-pass pack';
    const b = db.bookings.find((x) => x.id === i.bookingId);
    return `${product(b?.productId ?? '')?.name ?? 'Booking'}${b?.seatLabel ? ' ' + b.seatLabel : ''}`;
  };
  const methodOf = (bookingId?: string) => db.bookings.find((b) => b.id === bookingId)?.payMethod ?? 'UPI';
  const save = (i: (typeof invoices)[number]) => download(`${i.number.replace(/\//g, '-')}.html`, invoiceHtml(db, i, company?.name ?? me.name, company?.gstin ?? me.gstin), 'text/html');

  const packs = livePacks(db, me.id);
  const passes = packs.reduce((n, x) => n + passesLeft(x.pp), 0);
  const sellsPacks = db.passPacks.some((k) => k.active);
  const ways = payMethodsFor(db);

  return (
    <>
      <Header title="Payments" back={false} />
      <main className="page">
        {due.length > 0 && (
          <>
            <h2 className="sec" style={{ marginTop: 0 }}>To pay <small>{due.length}</small></h2>
            <div className="list">
              {due.map((b) => (
                <Link key={b.id} className="lrow" to={`/checkout/${b.ref}`}>
                  <span className="grow" style={{ flex: 1 }}>
                    <span className="t" style={{ display: 'block' }}>{product(b.productId)?.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}</span>
                    <span className="s">{shortDate(b.date)} · {b.holdUntil ? `held for you until ${new Date(b.holdUntil).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}` : `${brand.name} confirmed it; pay to keep it`}</span>
                  </span>
                  <b>{inr(b.amount + b.gst)}</b>
                  <span className="btn primary sm">Pay</span>
                </Link>
              ))}
            </div>
          </>
        )}

        {refunds.length > 0 && (
          <>
            <h2 className="sec" style={due.length ? undefined : { marginTop: 0 }}>Refunds</h2>
            <div className="list">
              {refunds.map((cn) => {
                const by = addDays(cn.date, 9);
                const done = by <= today;
                return (
                  <div key={cn.id} className="lrow">
                    <span className="grow" style={{ flex: 1 }}>
                      <span className="t" style={{ display: 'block' }}>{inr(cn.amount + cn.gst)} · {what(cn)}</span>
                      <span className="s">{done ? `Back in your ${methodOf(cn.bookingId)} account` : `Started ${shortDate(cn.date)}; reaches your ${methodOf(cn.bookingId)} account by ${shortDate(by)}`}</span>
                    </span>
                    <span className={`tag${done ? ' ok' : ''}`}>{done ? 'Refunded' : 'On its way'}</span>
                    <button className="iconbtn" aria-label={`Download credit note ${cn.number}`} onClick={() => save(cn)}><Download size={20} /></button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {(sellsPacks || packs.length > 0) && (
          <>
            <h2 className="sec" style={due.length || refunds.length ? undefined : { marginTop: 0 }}>Day passes</h2>
            <div className="list">
              <Link className="lrow" to="/packs">
                <Ticket size={20} />
                <span className="grow" style={{ flex: 1 }}>
                  <span className="t" style={{ display: 'block' }}>{passes ? `${passes} ${passes === 1 ? 'pass' : 'passes'} left` : 'Buy a pack of day passes'}</span>
                  <span className="s">{packs.length ? `Use by ${shortDate(packs[0].pp.expires)}` : 'Pay once, save on every day you come in'}</span>
                </span>
                <ChevronRight size={18} />
              </Link>
            </div>
          </>
        )}

        <h2 className="sec">Payment history {history.length > 0 && <small>{history.length}</small>}</h2>
        {history.length === 0 ? <p className="muted">Your payments and their invoices appear here after you pay for a booking.</p> : (
          <div className="list">
            {history.map((i) => (
              <div key={i.id} className="lrow">
                <span className="grow" style={{ flex: 1 }}>
                  <span className="t" style={{ display: 'block' }}>{what(i)}</span>
                  <span className="s">{shortDate(i.date)} · {i.packPurchaseId ? 'Card' : methodOf(i.bookingId)} · <span className="mono">{i.number}</span></span>
                </span>
                <b>{inr(i.amount + i.gst)}</b>
                <button className="iconbtn" aria-label={`Download invoice ${i.number}`} onClick={() => save(i)}><Download size={20} /></button>
              </div>
            ))}
          </div>
        )}
        <p className="small muted" style={{ marginTop: 14 }}>
          Invoices go to {company ? `${company.name}${company.gstin ? ` · GSTIN ${company.gstin}` : ''}` : me.name}. <Link to="/profile">Change</Link>
          {invoices.length > 0 && <> · <Link to="/invoices">All invoices and credit notes</Link></>}
        </p>

        <h2 className="sec">Ways to pay</h2>
        <div className="chips">{ways.map((m) => <span key={m.key} className="chip" title={m.hint}>{m.key}</span>)}</div>
        <p className="small muted">You pay {brand.name} directly, through their own Razorpay account. Refunds go back to the account you paid from.</p>

        <SupportLine />
      </main>
      <Tabbar active="payments" />
    </>
  );
}
