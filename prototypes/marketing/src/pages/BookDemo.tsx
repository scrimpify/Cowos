import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, Check, MessageCircle, Server } from 'lucide-react';
import { addDemoRequest, getPlatform, updatePlatform } from '@cowos/proto-shared';
import { FeatRef } from '../App';

/* Book a demo (FR-MW-008, C30). Saved to Super Admin's Demo requests (FR-SA-057) before sales is emailed.
   A repeat from the same phone within 24 hours updates the existing request. */

type F = { name: string; phone: string; email: string; business: string; city: string; seats: string; when: string; message: string; dedicated: boolean; website: string };
const SEATS = ['Under 20', '20–40', '40–80', '80–200', '200+'];
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function BookDemo() {
  const [sp] = useSearchParams();
  const [f, setF] = useState<F>({ name: '', phone: '', email: '', business: '', city: '', seats: '', when: '', message: '', dedicated: sp.get('dedicated') === '1', website: '' });
  const [errs, setErrs] = useState<Partial<Record<keyof F, string>>>({});
  const [done, setDone] = useState<null | { updated: boolean }>(null);
  const set = (k: keyof F, v: string | boolean) => setF({ ...f, [k]: v });
  const digits = f.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

  function submit(e: FormEvent) {
    e.preventDefault();
    const er: typeof errs = {};
    if (!f.name.trim()) er.name = 'Please add your name.';
    if (!/^[6-9]\d{9}$/.test(digits)) er.phone = 'Enter a 10-digit Indian mobile number, like 98480 12345.';
    if (!emailOk(f.email)) er.email = 'Enter an email like name@yourspace.in.';
    if (!f.business.trim()) er.business = 'Please add the name of your space.';
    if (!f.city.trim()) er.city = 'Please add your city.';
    if (f.message.length > 2000) er.message = `Please keep this under 2,000 characters (now ${f.message.length}).`;
    setErrs(er);
    if (Object.keys(er).length) { document.querySelector<HTMLElement>('[data-err] input, [data-err] textarea')?.focus(); return; }
    if (f.website) { setDone({ updated: false }); return; } // honeypot: a bot filled the hidden field; look successful, save nothing
    const phone = `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    const dayAgo = new Date(Date.now() - 864e5).toISOString().slice(0, 16);
    const repeat = getPlatform().demos.find((d) => d.phone.replace(/\D/g, '').endsWith(digits) && d.createdAt >= dayAgo);
    const data = { name: f.name.trim(), business: f.business.trim(), city: f.city.trim(), phone, email: f.email.trim(), seats: f.seats, when: f.when.trim(), message: f.message.trim(), dedicatedHosting: f.dedicated };
    if (repeat) updatePlatform((p) => { Object.assign(p.demos.find((d) => d.id === repeat.id)!, data); });
    else addDemoRequest(data);
    setDone({ updated: !!repeat });
  }

  const field = (k: keyof F, label: string, input: React.ReactNode, opt?: boolean, full?: boolean) => (
    <label className={`field${full ? ' full' : ''}`} data-err={errs[k] ? '' : undefined}>
      <span>{label}{opt && <em> (optional)</em>}</span>
      {input}
      {errs[k] && <span className="err" id={`e-${k}`}>{errs[k]}</span>}
    </label>
  );
  const inp = (k: keyof F, type = 'text', extra: Record<string, string> = {}) => (
    <input type={type} value={f[k] as string} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errs[k]} aria-describedby={errs[k] ? `e-${k}` : undefined} {...extra} />
  );

  return (
    <>
      <div className="wrap formpage">
        <div>
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Book a demo</h1>
          <p className="lead" style={{ marginTop: 14 }}>See Cowos set up for a space like yours. 30 minutes on a video call, in English, Hindi or Telugu.</p>
          <ul className="aside-list">
            <li><CalendarCheck size={20} aria-hidden /><span><b>We call within one working day</b><br /><span className="muted">to pick a time that suits you.</span></span></li>
            <li><MessageCircle size={20} aria-hidden /><span><b>Bring your questions</b><br /><span className="muted">pricing, your domain, Razorpay, moving your members over.</span></span></li>
            <li><Server size={20} aria-hidden /><span><b>Bigger operator?</b><br /><span className="muted">Ask about your own server and database for your spaces.</span></span></li>
          </ul>
          <p className="muted" style={{ marginTop: 28 }}>Rather try it yourself? <Link to="/start">Start a free trial</Link>. No card needed.</p>
        </div>

        <div className="panel">
          {done ? (
            <div role="status">
              <div className="alert"><Check size={22} aria-hidden /><div><b>Thanks, {f.name.split(' ')[0] || 'we have it'}. Your request is in.</b><p>{done.updated ? 'You asked earlier today, so we updated that request instead of making a new one.' : `We will call you on +91 ${digits.slice(0, 5)} ${digits.slice(5)} within one working day.`}</p></div></div>
              {f.dedicated && <p className="muted" style={{ marginTop: 14 }}>You asked about dedicated hosting. We will bring someone from our technical team to the call.</p>}
              <div className="row" style={{ marginTop: 20 }}><Link to="/" className="btn">Back to home</Link><Link to="/themes" className="btn primary">Try a demo site meanwhile</Link></div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="formgrid">
                {field('name', 'Your name', inp('name', 'text', { autoComplete: 'name' }))}
                {field('phone', 'Mobile number', <div className="prefix"><b aria-hidden>+91</b>{inp('phone', 'tel', { inputMode: 'numeric', autoComplete: 'tel-national', 'aria-label': 'Mobile number, India +91' })}</div>)}
                {field('email', 'Work email', inp('email', 'email', { autoComplete: 'email' }), false, true)}
                {field('business', 'Name of your space', inp('business', 'text', { autoComplete: 'organization' }))}
                {field('city', 'City', inp('city', 'text', { autoComplete: 'address-level2' }))}
                {field('seats', 'How many seats', <select value={f.seats} onChange={(e) => set('seats', e.target.value)}><option value="">Choose one</option>{SEATS.map((s) => <option key={s}>{s}</option>)}</select>, true)}
                {field('when', 'Best time to call', inp('when', 'text', { placeholder: 'e.g. weekday mornings' }), true)}
                {field('message', 'Anything we should know', <textarea value={f.message} maxLength={2100} onChange={(e) => set('message', e.target.value)} aria-invalid={!!errs.message} placeholder="How you take bookings today, how many locations…" />, true, true)}
                <label className="check full"><input type="checkbox" checked={f.dedicated} onChange={(e) => set('dedicated', e.target.checked)} /><span><b>We need dedicated hosting</b><br /><span className="muted small">Your own server and database, for larger operators. We will discuss price on the call.</span></span></label>
                <div className="honey" aria-hidden><label>Website <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website', e.target.value)} /></label></div>
                <div className="full row" style={{ justifyContent: 'space-between' }}>
                  <span className="muted small">We use these details only to contact you about Cowos. <Link to="/legal/privacy">Privacy</Link></span>
                  <button type="submit" className="btn primary lg">Request a demo</button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
      <FeatRef>F01 · FR-MW-008, FR-MW-013 (C30) · shows in Super Admin, Demo requests (FR-SA-057)</FeatRef>
    </>
  );
}
