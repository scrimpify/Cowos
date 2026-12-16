import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Mail, MessageCircle, Smartphone, UserPlus } from 'lucide-react';
import { authPageOf, getDb, phoneKey, uid, update, useDb, type AuthPageConfig, type Customer } from '@cowos/proto-shared';
import { Logo, SupportLine, signInAs, useBrand, useCustomer, useToast } from '../lib';
import { Busy, CodeBoxes, DEMO_CODE, PrivacySheet } from './Auth';

/* What a signed-out customer sees (owner request 2026-12-16): only sign-in and create-account, on a screen with the tenant's own
   photos and words. The tenant designs it in Tenant Admin > Website > Sign-in page; colours and fonts come from the brand.
   Sign in: mobile or email, then a code. Create account: name, mobile, email (and company if the tenant asks), consent,
   then one code. A number with no account at sign-in is offered "create one", already verified. */

const TRIES = 5;
const COUNTRIES = ['+91', '+971', '+44', '+1'];
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const indianOk = (d: string) => /^[6-9]\d{9}$/.test(d);
const localOf = (cc: string, v: string) => { const d = v.replace(/\D/g, ''); return cc === '+91' ? d.replace(/^(91|0)(?=\d{10}$)/, '') : d; };
const phoneOk = (cc: string, v: string) => (cc === '+91' ? indianOk(localOf(cc, v)) : localOf(cc, v).length >= 6 && localOf(cc, v).length <= 14);
const phoneMsg = (cc: string) => (cc === '+91' ? 'Enter a 10-digit mobile number, like 98765 43210.' : `Enter your number without ${cc}.`);
const pretty = (cc: string, v: string) => { const l = localOf(cc, v); return `${cc} ${l.slice(0, 5)} ${l.slice(5)}`; };

/** Published sign-in page settings (the draft shows only in the builder preview until the owner publishes). */
export function useSignInPage(): AuthPageConfig {
  const db = useDb();
  return authPageOf(db.tenant.publishedSite ?? db.tenant.site);
}

function useCountdown(): [number, (s: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  return [left, setLeft];
}

/** Photos one after another, cross-fading. Still for anyone who prefers reduced motion. */
function Slides({ images }: { images: AuthPageConfig['images'] }) {
  const [i, setI] = useState(0);
  const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { if (still || images.length < 2) return; const t = setInterval(() => setI((x) => (x + 1) % images.length), 5000); return () => clearInterval(t); }, [images.length, still]);
  if (!images.length) return <div className="authslides empty" />;
  return (
    <div className="authslides">
      {images.map((im, k) => <img key={im.src + k} src={im.src} alt={k === i ? im.alt : ''} aria-hidden={k !== i} className={k === i ? 'on' : ''} />)}
      {images.length > 1 && <div className="authdots" role="tablist" aria-label="Photos">{images.map((im, k) => <button key={k} role="tab" aria-selected={k === i} aria-label={`Photo ${k + 1}: ${im.alt}`} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}</div>}
    </div>
  );
}

function Intro({ cfg, onPhoto }: { cfg: AuthPageConfig; onPhoto?: boolean }) {
  const brand = useBrand();
  return (
    <div className={`authintro ${onPhoto ? 'onphoto' : ''}`}>
      <div className="authlogo"><Logo size={40} /><b>{brand.name}</b></div>
      <h1>{cfg.headline}</h1>
      {cfg.welcome && <p className="authwelcome">{cfg.welcome}</p>}
      {cfg.points.filter(Boolean).length > 0 && <ul className="authpoints">{cfg.points.filter(Boolean).map((p) => <li key={p}><Check size={16} />{p}</li>)}</ul>}
    </div>
  );
}

type Prefill = { via: 'mobile' | 'email'; cc: string; phone: string; email: string; verified: boolean };

export function AuthScreen({ mode }: { mode: 'signin' | 'signup' }) {
  const me = useCustomer();
  const nav = useNavigate();
  const toast = useToast();
  const brand = useBrand();
  const cfg = useSignInPage();
  const [sp] = useSearchParams();
  const done = useRef(false);
  const prefill = (useLocation().state as { prefill?: Prefill } | null)?.prefill ?? null;
  const next = sp.get('next') && sp.get('next') !== '/' ? sp.get('next')! : '/spaces';
  const q = sp.get('next') ? `?next=${encodeURIComponent(sp.get('next')!)}` : '';
  if (me && !done.current) return <Navigate to={next} replace />;

  const finish = (c: Customer, isNew: boolean) => {
    done.current = true;
    signInAs(c.id);
    const first = c.name.split(' ')[0];
    toast(isNew ? `Welcome to ${brand.name}, ${first}` : `Welcome back, ${first}`);
    nav(next, { replace: true });
  };

  const card = (
    <div className="authbox">
      <div className="seg authtabs" role="tablist" aria-label="Sign in or create an account">
        <Link role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'on' : ''} to={`/signin${q}`} replace>Sign in</Link>
        <Link role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'on' : ''} to={`/signup${q}`} replace>Create account</Link>
      </div>
      {mode === 'signin'
        ? <SignInForm key="in" onDone={finish} onNoAccount={(p) => nav(`/signup${q}`, { replace: true, state: { prefill: p } })} />
        : <SignUpForm key="up" cfg={cfg} prefill={prefill} onDone={finish} />}
    </div>
  );

  return (
    <main className={`authscreen layout-${cfg.layout}`}>
      <section className="authphoto" aria-label={`Photos of ${brand.name}`}>
        <Slides images={cfg.images} />
        <div className="authshade" />
        {cfg.layout !== 'banner' && <Intro cfg={cfg} onPhoto />}
      </section>
      <section className="authside">
        {cfg.layout === 'banner' && <Intro cfg={cfg} />}
        {card}
        <SupportLine />
        <div className="powered"><i /> Powered by Cowos</div>
      </section>
    </main>
  );
}

/* ---------- Sign in: mobile or email, then a code ---------- */

function SignInForm({ onDone, onNoAccount }: { onDone: (c: Customer, isNew: boolean) => void; onNoAccount: (p: Prefill) => void }) {
  const [step, setStep] = useState<'id' | 'code' | 'none'>('id');
  const [via, setVia] = useState<'mobile' | 'email'>('mobile');
  const [cc, setCc] = useState('+91');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [tries, setTries] = useState(TRIES);
  const [chan, setChan] = useState<'SMS' | 'WhatsApp'>('SMS');
  const [busy, setBusy] = useState(false);
  const [resend, setResend] = useCountdown();
  const run = (fn: () => void, ms = 600) => { setBusy(true); setTimeout(() => { setBusy(false); fn(); }, ms); };
  const where = via === 'mobile' ? pretty(cc, phone) : email.trim();

  function send(e: React.FormEvent) {
    e.preventDefault();
    const er = via === 'mobile' ? (phoneOk(cc, phone) ? '' : phoneMsg(cc)) : emailOk(email) ? '' : 'Enter an email like name@example.com.';
    setErr(er);
    if (!er) run(() => { setStep('code'); setCode(''); setCodeErr(''); setTries(TRIES); setResend(30); });
  }
  function verify(v: string) {
    if (tries <= 0) return;
    run(() => {
      if (v !== DEMO_CODE) { const n = tries - 1; setTries(n); setCode(''); setCodeErr(n > 0 ? `That code didn't match. ${n} ${n === 1 ? 'attempt' : 'attempts'} left.` : 'Too many wrong tries. Send a new code.'); if (n <= 0) setResend(0); return; }
      const db = getDb();
      const c = via === 'mobile' ? db.customers.find((x) => cc === '+91' && phoneKey(x.phone) === localOf(cc, phone) && !x.erased) : db.customers.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && !x.erased);
      if (c) onDone(c, false); else setStep('none');
    }, 450);
  }

  if (step === 'none') return (
    <div className="authstep">
      <div className="authicon"><UserPlus size={22} /></div>
      <h2>No account yet</h2>
      <p className="muted">There's no account for <b className="strong nowrap">{where}</b> here yet. It's verified, so creating one takes a few seconds.</p>
      <button className="btn primary block" onClick={() => onNoAccount({ via, cc, phone, email, verified: true })}>Create my account</button>
      <p className="authalt"><button className="linkbtn" onClick={() => { setStep('id'); setErr(''); }}>Use a different {via === 'mobile' ? 'number' : 'email'}</button></p>
    </div>
  );

  if (step === 'code') return (
    <div className="authstep">
      <div className="authicon">{via === 'email' ? <Mail size={22} /> : chan === 'WhatsApp' ? <MessageCircle size={22} /> : <Smartphone size={22} />}</div>
      <h2>Enter the code</h2>
      <p className="muted">Sent {via === 'mobile' ? `by ${chan} ` : ''}to <b className={via === 'mobile' ? 'strong nowrap' : 'strong'}>{where}</b>. <button className="linkbtn" onClick={() => setStep('id')}>Edit</button></p>
      <label className="label" htmlFor="otp0">6-digit code</label>
      <CodeBoxes value={code} onChange={(v) => { setCode(v); if (tries > 0) setCodeErr(''); }} onComplete={verify} disabled={busy || tries <= 0} invalid={!!codeErr} />
      {codeErr && <div className="err" role="alert">{codeErr}</div>}
      <div className="resendrow">
        {resend > 0 ? <span className="muted">Resend code in 0:{String(resend).padStart(2, '0')}</span> : <button className="linkbtn" onClick={() => { setResend(30); setTries(TRIES); setCode(''); setCodeErr(''); }}>Send a new code</button>}
        {via === 'mobile' && <button className="linkbtn" onClick={() => { setChan(chan === 'SMS' ? 'WhatsApp' : 'SMS'); setResend(30); setTries(TRIES); setCode(''); setCodeErr(''); }}>{chan === 'SMS' ? 'Get it on WhatsApp instead' : 'Send by SMS instead'}</button>}
      </div>
      {via === 'email' && <p className="small muted">Or open the email on this phone and tap <b>Sign in</b>.</p>}
      <div style={{ marginTop: 16 }}><Busy type="button" busy={busy} disabled={code.length < 6 || tries <= 0} onClick={() => verify(code)}>Sign in</Busy></div>
      <details className="demo"><summary>Prototype</summary>The code is <b>{DEMO_CODE}</b>.</details>
    </div>
  );

  return (
    <form className="authstep" onSubmit={send} noValidate>
      <h2>Welcome back</h2>
      <p className="muted">We'll send you a 6-digit code. No password to remember.</p>
      <div className="seg viaseg" role="radiogroup" aria-label="Sign in with">
        <button type="button" role="radio" aria-checked={via === 'mobile'} className={via === 'mobile' ? 'on' : ''} onClick={() => { setVia('mobile'); setErr(''); }}><Smartphone size={16} /> Mobile</button>
        <button type="button" role="radio" aria-checked={via === 'email'} className={via === 'email' ? 'on' : ''} onClick={() => { setVia('email'); setErr(''); }}><Mail size={16} /> Email</button>
      </div>
      {via === 'mobile' ? (
        <>
          <label className="label" htmlFor="ph">Mobile number</label>
          <PhoneInput cc={cc} setCc={setCc} value={phone} setValue={(v) => { setPhone(v); setErr(''); }} invalid={!!err} onBlur={() => phone.trim() && setErr(phoneOk(cc, phone) ? '' : phoneMsg(cc))} autoFocus />
        </>
      ) : (
        <>
          <label className="label" htmlFor="em">Email</label>
          <input id="em" type="email" inputMode="email" autoComplete="email" value={email} autoFocus onChange={(e) => { setEmail(e.target.value); setErr(''); }} onBlur={() => email.trim() && setErr(emailOk(email) ? '' : 'Enter an email like name@example.com.')} aria-invalid={!!err} />
        </>
      )}
      {err && <div className="err" role="alert">{err}</div>}
      <div style={{ marginTop: 16 }}><Busy busy={busy} disabled={via === 'mobile' ? !phone.trim() : !email.trim()}>Get code</Busy></div>
      <details className="demo"><summary>Prototype</summary>Existing customer: 98480 11223 or ananya@pixelforge.in (Ananya Rao). Code <b>{DEMO_CODE}</b>. Any other number shows "No account yet".</details>
    </form>
  );
}

function PhoneInput({ cc, setCc, value, setValue, invalid, onBlur, autoFocus, id = 'ph' }: { cc: string; setCc: (v: string) => void; value: string; setValue: (v: string) => void; invalid?: boolean; onBlur?: () => void; autoFocus?: boolean; id?: string }) {
  return (
    <div className={`phone2 ${invalid ? 'invalid' : ''}`}>
      <select aria-label="Country code" value={cc} onChange={(e) => setCc(e.target.value)}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select>
      <input id={id} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={14} placeholder="98765 43210" value={value} autoFocus={autoFocus} onChange={(e) => setValue(e.target.value)} onBlur={onBlur} aria-invalid={invalid} />
    </div>
  );
}

/* ---------- Create account: the details first, then one code to verify the mobile ---------- */

function SignUpForm({ cfg, prefill, onDone }: { cfg: AuthPageConfig; prefill: Prefill | null; onDone: (c: Customer, isNew: boolean) => void }) {
  const db = useDb();
  const brand = useBrand();
  const [sp] = useSearchParams();
  const [step, setStep] = useState<'form' | 'code'>('form');
  const [name, setName] = useState('');
  const [cc, setCc] = useState(prefill?.cc ?? '+91');
  const [phone, setPhone] = useState(prefill?.via === 'mobile' ? prefill.phone : '');
  const [email, setEmail] = useState(prefill?.via === 'email' ? prefill.email : '');
  const [company, setCompany] = useState('');
  const [consent, setConsent] = useState(false);
  const [errs, setErrs] = useState<Record<string, ReactNode>>({});
  const [notice, setNotice] = useState(false);
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [tries, setTries] = useState(TRIES);
  const [busy, setBusy] = useState(false);
  const [resend, setResend] = useCountdown();
  const run = (fn: () => void, ms = 600) => { setBusy(true); setTimeout(() => { setBusy(false); fn(); }, ms); };
  const phoneVerified = prefill?.verified && prefill.via === 'mobile' && localOf(prefill.cc, prefill.phone) === localOf(cc, phone);
  const emailVerified = prefill?.verified && prefill.via === 'email' && prefill.email.trim().toLowerCase() === email.trim().toLowerCase();
  const q = sp.get('next') ? `?next=${encodeURIComponent(sp.get('next')!)}` : '';

  function create() {
    const today = new Date().toISOString().slice(0, 10);
    const l = localOf(cc, phone);
    const c: Customer = { id: uid('c'), name: name.trim(), phone: cc === '+91' ? l.replace(/(\d{5})(\d{5})/, '$1 $2') : `${cc} ${l}`, email: email.trim(), company: company.trim() || undefined, joined: today, notes: '', emailReceipts: true,
      consent: { marketing: consent, whatsapp: consent, at: today, via: 'Booking app' } };
    update((d) => { d.customers.push(c); });
    onDone(c, true);
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, ReactNode> = {};
    if (name.trim().length < 2) er.name = 'Enter your full name, as it should appear on your pass and invoice.';
    if (!phoneOk(cc, phone)) er.phone = phoneMsg(cc);
    else if (db.customers.some((x) => cc === '+91' && phoneKey(x.phone) === localOf(cc, phone) && !x.erased)) er.phone = <>You already have an account with this number. <Link to={`/signin${q}`} replace>Sign in instead</Link></>;
    if (cfg.askEmail === 'required' && !email.trim()) er.email = 'Enter your email. We send your invoices there.';
    else if (email.trim() && !emailOk(email)) er.email = 'Enter an email like name@example.com.';
    setErrs(er);
    if (Object.keys(er).length) return;
    if (phoneVerified) return run(create);
    run(() => { setStep('code'); setCode(''); setCodeErr(''); setTries(TRIES); setResend(30); });
  }
  function verify(v: string) {
    if (tries <= 0) return;
    run(() => {
      if (v === DEMO_CODE) return create();
      const n = tries - 1; setTries(n); setCode('');
      setCodeErr(n > 0 ? `That code didn't match. ${n} ${n === 1 ? 'attempt' : 'attempts'} left.` : 'Too many wrong tries. Send a new code.');
      if (n <= 0) setResend(0);
    }, 450);
  }

  if (step === 'code') return (
    <div className="authstep">
      <div className="authicon"><Smartphone size={22} /></div>
      <h2>Verify your mobile</h2>
      <p className="muted">Sent by SMS to <b className="strong nowrap">{pretty(cc, phone)}</b>. <button className="linkbtn" onClick={() => setStep('form')}>Edit</button></p>
      <label className="label" htmlFor="otp0">6-digit code</label>
      <CodeBoxes value={code} onChange={(v) => { setCode(v); if (tries > 0) setCodeErr(''); }} onComplete={verify} disabled={busy || tries <= 0} invalid={!!codeErr} />
      {codeErr && <div className="err" role="alert">{codeErr}</div>}
      <div className="resendrow">
        {resend > 0 ? <span className="muted">Resend code in 0:{String(resend).padStart(2, '0')}</span> : <button className="linkbtn" onClick={() => { setResend(30); setTries(TRIES); setCode(''); setCodeErr(''); }}>Send a new code</button>}
        <button className="linkbtn" onClick={() => { setResend(30); setTries(TRIES); setCode(''); setCodeErr(''); }}>Get it on WhatsApp instead</button>
      </div>
      <div style={{ marginTop: 16 }}><Busy type="button" busy={busy} disabled={code.length < 6 || tries <= 0} onClick={() => verify(code)}>Create account</Busy></div>
      <details className="demo"><summary>Prototype</summary>The code is <b>{DEMO_CODE}</b>.</details>
    </div>
  );

  return (
    <form className="authstep" onSubmit={submit} noValidate>
      <h2>Create your account</h2>
      <p className="muted">Takes a minute. We verify your mobile with a code.</p>
      {prefill?.verified && <p className="verifiedline"><Check size={15} /> {prefill.via === 'mobile' ? pretty(prefill.cc, prefill.phone) : prefill.email} is verified</p>}

      <label className="label" htmlFor="su-name">Full name</label>
      <input id="su-name" autoComplete="name" value={name} autoFocus onChange={(e) => { setName(e.target.value); setErrs({ ...errs, name: '' }); }} aria-invalid={!!errs.name} />
      {errs.name && <div className="err" role="alert">{errs.name}</div>}

      <label className="label" htmlFor="su-ph">Mobile number</label>
      <PhoneInput id="su-ph" cc={cc} setCc={setCc} value={phone} setValue={(v) => { setPhone(v); setErrs({ ...errs, phone: '' }); }} invalid={!!errs.phone} onBlur={() => phone.trim() && !phoneOk(cc, phone) && setErrs({ ...errs, phone: phoneMsg(cc) })} />
      {errs.phone && <div className="err" role="alert">{errs.phone}</div>}
      {phoneVerified && <p className="verifiedline small"><Check size={14} /> Verified</p>}

      <label className="label" htmlFor="su-em">Email {cfg.askEmail === 'optional' && <span className="opt">(optional, for invoices)</span>}</label>
      <input id="su-em" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrs({ ...errs, email: '' }); }} onBlur={() => email.trim() && !emailOk(email) && setErrs({ ...errs, email: 'Enter an email like name@example.com.' })} aria-invalid={!!errs.email} />
      {errs.email && <div className="err" role="alert">{errs.email}</div>}
      {emailVerified && <p className="verifiedline small"><Check size={14} /> Verified</p>}

      {cfg.askCompany && <>
        <label className="label" htmlFor="su-co">Company <span className="opt">(optional, for GST invoices)</span></label>
        <input id="su-co" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
      </>}

      <label className="consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Send me offers from {brand.name} on WhatsApp. You can stop any time.</span></label>
      <Busy busy={busy}>{phoneVerified ? 'Create account' : 'Continue'}</Busy>
      <p className="legal">By creating an account you agree to {brand.name}'s <button type="button" className="linkbtn" onClick={() => setNotice(true)}>privacy notice</button>.</p>
      <details className="demo"><summary>Prototype</summary>98480 11223 already has an account. Any other number works; the code is <b>{DEMO_CODE}</b>.</details>
      {notice && <PrivacySheet onClose={() => setNotice(false)} />}
    </form>
  );
}
