import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { inr, usePlatform } from '@cowos/proto-shared';
import { FeatRef } from '../App';
import { AdminGlimpse, SeatGlimpse, SiteGlimpse, ThemeStrip, Tick } from '../parts';

/* Home (FR-MW-001). Asymmetric first screen: 0% commission headline, one line, Start free trial; one sample figure, labelled. */
export function Home() {
  const s = usePlatform().settings;
  const month = 300000, rate = 0.2;
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Your bookings. <span className="hl">0% commission.</span></h1>
            <p className="lead">Cowos gives your coworking space its own website and booking app. Customers pick a desk on your seat map and pay you directly by UPI.</p>
            <div className="row" style={{ marginTop: 28 }}>
              <Link to="/start" className="btn primary lg">Start free trial <ArrowRight size={18} aria-hidden /></Link>
              <Link to="/demo" className="btn lg">Book a demo</Link>
            </div>
            <div className="proof">
              <span><Check size={16} aria-hidden />{s.trialDays} days free, no card needed</span>
              <span><Check size={16} aria-hidden />Every feature on every plan</span>
              <span><Check size={16} aria-hidden />Payments go straight to you</span>
            </div>
          </div>
          <div className="herofig">
            <img src="images/hot-2.jpg" alt="Members working at shared desks in a coworking space" />
            <div className="card" aria-label="Sample figure">
              <small>Sample: a space taking {inr(month)} a month in bookings</small>
              <div className="big">{inr(month * rate)}</div>
              <div className="small">a month lost to a booking site charging {rate * 100}% commission. <b>With Cowos you keep all of it.</b></div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec white" aria-labelledby="how">
        <div className="wrap">
          <div className="sec-h"><h2 id="how">Live in an afternoon, in four steps</h2><p>No developer, no designer. If you can fill a form, you can set up Cowos.</p></div>
          <ol className="steps">
            <li><h3>Sign up</h3><p>Your email, your name and your mobile. That is all we ask to start.</p></li>
            <li><h3>Tell us about your space</h3><p>Business name, city and your web address. Add desks, cabins and rooms with prices.</p></li>
            <li><h3>Pick a look and publish</h3><p>Choose one of five website designs and add your logo and colours. One click publishes your website and booking app.</p></li>
            <li><h3>Take bookings</h3><p>Customers book and pay online. Money lands in your own Razorpay account, with a GST invoice for every booking.</p></li>
          </ol>
          <div className="row" style={{ marginTop: 36 }}><Link to="/start" className="btn primary">Start free trial</Link><span className="muted small">Takes about 2 minutes. You can stop and come back.</span></div>
        </div>
      </section>

      <section className="sec" aria-labelledby="get">
        <div className="wrap">
          <div className="sec-h"><h2 id="get">Three things you get, working together</h2><p>Change a price once in your admin and it is right on your website and in your booking app straight away.</p></div>

          <div className="split">
            <div>
              <p className="who">For your visitors</p>
              <h3 style={{ fontSize: '1.5rem' }}>A website that looks like your own brand</h3>
              <ul>
                <Tick>Five designs, each made for a kind of space: creative loft, business district, boutique, startup hub or managed offices.</Tick>
                <Tick>Your logo, your colours and your fonts. Change them any time, even after you go live.</Tick>
                <Tick>On your own address, like www.yourspace.in, or a free Cowos address.</Tick>
              </ul>
            </div>
            <SiteGlimpse />
          </div>

          <div className="split flip">
            <div>
              <p className="who">For your customers</p>
              <h3 style={{ fontSize: '1.5rem' }}>A booking app where they pick their seat</h3>
              <ul>
                <Tick>Customers choose a desk, cabin or room on your floor map, like a movie ticket, and see photos of each seat.</Tick>
                <Tick>They pay by UPI or card and get a desk pass with a QR code.</Tick>
                <Tick>They renew, reschedule and check in at the door on their own.</Tick>
              </ul>
            </div>
            <SeatGlimpse />
          </div>

          <div className="split">
            <div>
              <p className="who">For you and your front desk</p>
              <h3 style={{ fontSize: '1.5rem' }}>One admin for the whole day</h3>
              <ul>
                <Tick>See today's bookings, check people in by QR or code and add walk-ins.</Tick>
                <Tick>Build your seat map over your floor plan. Set prices by seat type.</Tick>
                <Tick>Enquiries, promo codes, GST invoices, staff and reports in one place.</Tick>
              </ul>
              <p style={{ marginTop: 20 }}><Link to="/features">See every feature</Link></p>
            </div>
            <AdminGlimpse />
          </div>
        </div>
      </section>

      <section className="sec ink" aria-labelledby="money">
        <div className="wrap">
          <div className="sec-h"><h2 id="money">We never take a share of your bookings</h2><p>Booking sites keep part of every booking. Cowos charges your space a plan fee, the same whether you take ten bookings or ten thousand.</p></div>
          <div className="compare">
            <div><span>A booking site at {rate * 100}% commission, on the sample month</span><div className="num">{inr(month * rate)}</div><span>goes to the booking site, every month</span></div>
            <div><span>Cowos, on the same month</span><div className="num zero">₹0</div><span>commission. You pay only your plan. <Link to="/pricing" style={{ color: '#fff' }}>See pricing</Link></span></div>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="themes">
        <div className="wrap">
          <div className="sec-h"><h2 id="themes">Try a demo site</h2><p>The same sample space in each of the five designs. Click through it and make a test booking.</p></div>
          <ThemeStrip />
        </div>
      </section>

      <section className="sec white tight">
        <div className="wrap row" style={{ justifyContent: 'space-between', gap: 24 }}>
          <div><h2>Try it free for {s.trialDays} days</h2><p className="muted" style={{ margin: '8px 0 0' }}>Every feature is on. No card needed to start.</p></div>
          <div className="row"><Link to="/start" className="btn primary lg">Start free trial</Link><Link to="/demo" className="btn lg">Book a demo</Link></div>
        </div>
      </section>
      <FeatRef>F01 · FR-MW-001, FR-MW-007 · DESIGN.md Marketing first screen</FeatRef>
    </>
  );
}
