import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Server } from 'lucide-react';
import { inr, useDb, usePlatform, type Plan } from '@cowos/proto-shared';
import { FeatRef } from '../App';

/* Pricing (FR-MW-002, 003, 004, 013). Plans come from SSPL's plan catalogue: Public and Active only, in catalogue order.
   A Usage plan shows only while usage_plan_enabled is on, and only in plain words: never units, slabs or per-unit prices (D21). */

const INCLUDED = ['Your website in any of 5 designs', 'Your booking app with seat maps', 'Tenant Admin for you and your staff', 'Hosting, SSL and daily backups', 'Your own domain, or a free Cowos address', 'GST invoices and Razorpay payments', 'Promo codes, enquiries and reports', 'New features as we release them', 'Help by WhatsApp and email'];

const n = (x: number) => x.toLocaleString('en-IN');

function planLine(p: Plan): string {
  if (p.type === 'Usage') return p.blurb;
  const a = p.allowance;
  return `Unlimited website and booking-app traffic${a ? ` · includes ${n(a.whatsapp)} WhatsApp, ${n(a.sms)} SMS and ${n(a.email)} emails a month` : ''}. ${p.blurb}`;
}

export function Pricing() {
  const db = useDb();
  const s = usePlatform().settings;
  const plans = db.billing.plans.filter((p) => p.active && p.visibility === 'Public' && (p.type === 'Fixed fee' || db.billing.usagePlanEnabled));
  const [calc, setCalc] = useState({ bookings: '100', value: '500', rate: '25' });
  const num = (v: string) => Math.max(0, Number(v.replace(/[^\d.]/g, '')) || 0);
  const lost = Math.round(num(calc.bookings) * num(calc.value) * (Math.min(100, num(calc.rate)) / 100));

  return (
    <>
      <section className="hero" style={{ paddingBottom: 48 }}>
        <div className="wrap" style={{ gridTemplateColumns: '1fr' }}>
          <div>
            <h1 style={{ maxWidth: 820 }}>0% commission on your bookings. One simple plan fee.</h1>
            <p className="lead" style={{ maxWidth: 640 }}>Pick a plan that fits your space. Every plan has every feature. Free for your first {s.trialBookingMilestone} bookings or {s.trialDays} days, whichever comes first.</p>
            <div className="row" style={{ marginTop: 24 }}><Link to="/start" className="btn primary lg">Start free trial <ArrowRight size={18} aria-hidden /></Link></div>
          </div>
        </div>
      </section>

      <section className="sec white" style={{ paddingTop: 48 }} aria-labelledby="plans">
        <div className="wrap">
          <h2 id="plans" style={{ marginBottom: 20 }}>Plans</h2>
          <div className="plans">
            {plans.map((p) => (
              <div key={p.id} className="plan">
                <div>
                  <h3>{p.name}</h3>
                  {p.type === 'Fixed fee'
                    ? <div className="price" style={{ marginTop: 6 }}>{inr(p.fee ?? 0)}<small> a month + GST</small></div>
                    : <div className="muted" style={{ marginTop: 6 }}>No monthly fee. You pay for what your space uses, billed monthly + GST.</div>}
                </div>
                <p style={{ margin: 0 }}>{planLine(p)}</p>
                <Link to="/start" className="btn primary">Start free trial</Link>
              </div>
            ))}
            {plans.length === 0 && <p className="muted" style={{ padding: '24px 0' }}>Plans are being updated. Book a demo and we will tell you the price.</p>}
          </div>
          <p className="muted small" style={{ marginTop: 14 }}>Messages above your monthly allowance are added to your next invoice; nothing is ever switched off. Change plans any time; the new plan starts on the 1st of next month.</p>

          <div className="dedicated">
            <span className="row" style={{ gap: 12 }}><Server size={22} aria-hidden style={{ color: 'var(--primary)' }} /><b>Need your own server and database?</b></span>
            <Link to="/demo?dedicated=1" className="btn">Talk to us <ArrowRight size={16} aria-hidden /></Link>
          </div>

          <h2 style={{ margin: '64px 0 20px' }}>Every plan includes</h2>
          <ul className="incl">{INCLUDED.map((i) => <li key={i}><Check size={18} strokeWidth={2.4} aria-hidden />{i}</li>)}</ul>
        </div>
      </section>

      <section className="sec" aria-labelledby="calc">
        <div className="wrap">
          <div className="sec-h"><h2 id="calc">What commission costs you now</h2><p>Put in your own numbers. This stays on your screen; we do not save it.</p></div>
          <div className="panel calc">
            <div className="fields">
              <label className="field"><span>Bookings a month through booking sites</span><input inputMode="numeric" value={calc.bookings} onChange={(e) => setCalc({ ...calc, bookings: e.target.value })} /></label>
              <label className="field"><span>Average booking value (₹)</span><input inputMode="numeric" value={calc.value} onChange={(e) => setCalc({ ...calc, value: e.target.value })} /></label>
              <label className="field"><span>Commission they charge (%)</span><input inputMode="decimal" value={calc.rate} onChange={(e) => setCalc({ ...calc, rate: e.target.value })} /></label>
            </div>
            <div className="out" aria-live="polite">
              <span>You pay in commission</span>
              <div className="num">{inr(lost)}<span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--on-ink-muted)' }}> a month</span></div>
              <p style={{ margin: 0 }}>That is <b>{inr(lost * 12)} a year</b>. With Cowos, commission is <b>₹0</b> and you pay only your plan.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec white tight" aria-labelledby="pfaq">
        <div className="wrap">
          <h2 id="pfaq" style={{ marginBottom: 12 }}>Questions about price</h2>
          {[
            ['Do you take a share of my bookings?', 'No. Customers pay you directly through your own Razorpay account. Cowos never takes a commission.'],
            ['What happens when the free trial ends?', 'We tell you a few days before. Choose a plan to stay live. If you do not, your website pauses after a short grace period and your data is kept.'],
            ['Do I need to give a card to start?', 'No. You add a payment method when you choose a plan.'],
            ['Can I set my own prices and promo codes?', 'Yes. What you charge your customers is your decision, including fees and discounts.'],
          ].map(([q, a]) => <details key={q} className="article"><summary>{q}<ChevronDown size={20} aria-hidden /></summary><div className="body">{a}</div></details>)}
        </div>
      </section>
      <FeatRef>F01 · FR-MW-002, FR-MW-003, FR-MW-004, FR-MW-013 · D1, D20, D21, D24</FeatRef>
    </>
  );
}
