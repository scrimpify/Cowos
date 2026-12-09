import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, PartyPopper } from 'lucide-react';
import { inr, todayIso, useDb } from '@cowos/proto-shared';
import { Page, Tag } from '../ui';

type Step = { id: string; title: string; why: string; to: string; done: boolean; cta: string };

/** Home: the "Finish setting up" checklist (F01/F02 go-live gates) and a business snapshot. */
export function Home() {
  const db = useDb();
  const t = db.tenant;
  const loc = db.locations[0];
  const live = db.maps.some((m) => m.publishedAt);
  const sitePublished = !!t.publishedSite && JSON.stringify(t.site) === JSON.stringify(t.publishedSite) && t.versions.length > 0;

  const steps: Step[] = [
    { id: 'loc', title: 'Add your location', why: 'Address, opening hours, holidays and the check-in window.', to: '/settings', done: !!loc.address && !!loc.hours, cta: 'Open location' },
    { id: 'seat', title: 'Build and publish a seat map', why: 'Customers pick a seat from the published map.', to: '/seat-maps', done: live, cta: 'Open seat maps' },
    { id: 'prod', title: 'Set products and prices', why: 'Hot desks, cabins and rooms, by hour, day or month.', to: '/products', done: db.products.length > 0 && db.products.every((p) => Object.keys(p.prices).length > 0), cta: 'Open products' },
    { id: 'pol', title: 'Choose cancellation policies', why: 'Refund tiers each product points to.', to: '/policies', done: db.policies.length > 0, cta: 'Review policies' },
    { id: 'site', title: 'Publish your website and booking app', why: 'One publish updates both apps.', to: '/site', done: sitePublished, cta: 'Open builder' },
    { id: 'gst', title: 'Verify your GSTIN', why: 'Needed on every invoice you issue.', to: '/payments', done: t.gstin.status === 'Verified', cta: 'Open payments' },
    { id: 'rzp', title: 'Finish Razorpay KYC', why: 'Customer payments settle to your account. Test mode works until then.', to: '/payments', done: t.razorpay.kyc === 'Verified', cta: 'Open payments' },
    { id: 'terms', title: 'Accept the terms', why: 'Required before you go live.', to: '/settings', done: t.termsAccepted, cta: 'Review terms' },
  ];
  const done = steps.filter((s) => s.done).length;
  const next = steps.find((s) => !s.done);
  const pct = Math.round((done / steps.length) * 100);

  const today = todayIso();
  const month = today.slice(0, 7);
  const revenue = db.bookings.filter((b) => b.date.startsWith(month) && b.status !== 'Cancelled').reduce((n, b) => n + b.amount, 0);
  const pending = db.bookings.filter((b) => b.status === 'Pending').length;
  const unpaid = db.invoices.filter((i) => !i.paid && i.kind === 'Invoice').length;
  const newEnq = db.enquiries.filter((e) => e.status === 'New').length;

  return (
    <Page title={`Welcome back, ${db.staff[0]?.name.split(' ')[0] ?? 'there'}`} sub={`${t.brand.name} · ${loc.name}`} feat="F01 go-live checklist, F02 trial, F11 reports">
      <div className="setup card">
        <div className="setup-head">
          <div>
            <h3>{done === steps.length ? 'You are live' : 'Finish setting up'}</h3>
            <p className="muted">{done === steps.length ? 'Every step is done. Customers can book now.' : `${done} of ${steps.length} done. ${next ? `Next: ${next.title}.` : ''}`}</p>
          </div>
          <div className="setup-ring" aria-label={`${pct}% done`}><b>{pct}%</b></div>
        </div>
        <div className="progress" style={{ width: '100%', maxWidth: 'none' }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${pct}%` }} />
        </div>
        <ul className="checklist">
          {steps.map((s) => (
            <li key={s.id} className={s.done ? 'done' : s === next ? 'next' : ''}>
              {s.done ? <CheckCircle2 size={22} className="ok" /> : <Circle size={22} />}
              <div><b>{s.title}</b><span className="muted">{s.why}</span></div>
              {s.done ? <Tag kind="ok">Done</Tag> : <Link className={`btn ${s === next ? 'primary' : ''}`} to={s.to}>{s.cta} <ArrowRight size={16} /></Link>}
            </li>
          ))}
        </ul>
        {done === steps.length && <p className="ok-note"><PartyPopper size={18} /> Nothing left to set up.</p>}
      </div>

      <div className="stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
        <div className="stat"><div className="v">{inr(revenue)}</div><div className="k">booked this month, before GST</div></div>
        <div className="stat"><div className="v">{pending}</div><div className="k">{pending === 1 ? 'booking waiting' : 'bookings waiting'} for approval</div></div>
        <div className="stat"><div className="v">{unpaid}</div><div className="k">unpaid {unpaid === 1 ? 'invoice' : 'invoices'}</div></div>
        <div className="stat"><div className="v">{newEnq}</div><div className="k">new {newEnq === 1 ? 'enquiry' : 'enquiries'}</div></div>
      </div>

      {t.status === 'Trial' && (
        <div className="card trialcard">
          <h3>Free trial</h3>
          <p className="muted">Full product until {t.trial.milestone} bookings or day {t.trial.days}, whichever comes first.</p>
          <div className="progress" style={{ width: '100%', maxWidth: 'none' }}><i style={{ width: `${Math.min(100, (t.trial.bookingsSoFar / t.trial.milestone) * 100)}%` }} /></div>
          <p className="muted">{t.trial.bookingsSoFar} of {t.trial.milestone} bookings · day {t.trial.dayOf} of {t.trial.days}</p>
        </div>
      )}
    </Page>
  );
}
