import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, Mail, MessageCircle, Smartphone } from 'lucide-react';
import { getDb, phoneKey, uid, update, useDb, type Customer } from '@cowos/proto-shared';
import { Logo, Sheet, useBrand } from '../lib';

/* The code-based sign-in used at checkout (FR-BA-001, 002, 003, US-6.2), and the pieces the signed-out screen (AuthScreen.tsx)
   shares: six code boxes that accept paste and submit on the sixth digit, the busy button and the privacy notice. */

export const DEMO_CODE = '123456';
const TRIES = 5;
const COUNTRIES = [{ code: '+91', name: 'India' }, { code: '+971', name: 'UAE' }, { code: '+44', name: 'UK' }, { code: '+1', name: 'US/Canada' }];
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

function useCountdown(): [number, (s: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  return [left, setLeft];
}

export function CodeBoxes({ value, onChange, onComplete, disabled, invalid }: { value: string; onChange: (v: string) => void; onComplete: (v: string) => void; disabled?: boolean; invalid?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');
  useEffect(() => { if (!disabled) refs.current[Math.min(value.length, 5)]?.focus(); }, [disabled]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (i: number, raw: string) => {
    const c = raw.replace(/\D/g, '');
    let next: string;
    if (c.length > 1) next = (value.slice(0, i) + c).slice(0, 6);
    else { const a = [...digits]; a[i] = c; next = a.join('').slice(0, 6); }
    onChange(next);
    refs.current[Math.min(c ? i + c.length : i, 5)]?.focus();
    if (next.length === 6 && c) onComplete(next);
  };
  return (
    <div className={`otp ${invalid ? 'invalid' : ''}`} role="group" aria-label="6-digit code">
      {digits.map((d, i) => (
        <input key={i} id={i === 0 ? 'otp0' : undefined} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6} value={d} disabled={disabled} aria-label={`Digit ${i + 1}`} aria-invalid={invalid}
          onChange={(e) => set(i, e.target.value)} onFocus={(e) => e.target.select()}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) { refs.current[i - 1]?.focus(); onChange(value.slice(0, i - 1)); e.preventDefault(); } }} />
      ))}
    </div>
  );
}

export function Busy({ busy, disabled, children, onClick, type = 'submit' }: { busy: boolean; disabled?: boolean; children: ReactNode; onClick?: () => void; type?: 'submit' | 'button' }) {
  return <button type={type} className="btn primary block" disabled={busy || disabled} aria-busy={busy} onClick={onClick}>{busy ? <><Loader2 size={18} className="spin" /> Please wait…</> : children}</button>;
}

/** The privacy notice (FR-BA-003): the tenant is the Data Fiduciary; purposes, rights and the grievance contact. */
export function PrivacySheet({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const brand = useBrand();
  const p = db.tenant.profile;
  return (
    <Sheet title="Privacy notice" onClose={onClose}>
      <p><b>{p.legalName}</b> ({brand.name}) decides how your details are used and is responsible for them (the Data Fiduciary under India's DPDP Act). Cowos runs this app for {brand.name}.</p>
      <p><b>What we use and why.</b> Your mobile number or email to sign you in and send booking confirmations, passes and reminders. Your name on passes and GST invoices. Offers only if you tick the box for them.</p>
      <p><b>Your rights.</b> See, correct or delete your details from Profile, and withdraw consent for offers at any time.</p>
      <p><b>Questions or complaints:</b> <a href={`mailto:${p.contactEmail}`}>{p.contactEmail}</a></p>
      <p className="small muted">Notice version 2026-12. Prototype text.</p>
    </Sheet>
  );
}

export interface AuthFlowProps {
  mode: 'signin' | 'signup' | 'checkout';
  onDone: (c: Customer, isNew: boolean) => void;
  /** shown under the first step, e.g. "nothing is held yet" at checkout */
  idExtra?: ReactNode;
  codeExtra?: ReactNode;
  demoExtra?: ReactNode;
}

export function AuthFlow({ mode, onDone, idExtra, codeExtra, demoExtra }: AuthFlowProps) {
  const db = useDb();
  const brand = useBrand();
  const [sp] = useSearchParams();
  const [step, setStep] = useState<'id' | 'code' | 'profile'>('id');
  const [via, setVia] = useState<'mobile' | 'email'>('mobile');
  const [cc, setCc] = useState('+91');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [idErr, setIdErr] = useState('');
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [tries, setTries] = useState(TRIES);
  const [expired, setExpired] = useState(false);
  const [chan, setChan] = useState<'SMS' | 'WhatsApp'>('SMS');
  const [name, setName] = useState('');
  const [extra, setExtra] = useState('');
  const [consent, setConsent] = useState(false);
  const [errs, setErrs] = useState<{ name?: string; extra?: string }>({});
  const [notice, setNotice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resend, setResend] = useCountdown();
  const digits = phone.replace(/\D/g, '');
  const local = cc === '+91' ? digits.replace(/^(91|0)(?=\d{10}$)/, '') : digits;
  const run = (fn: () => void, ms = 650) => { setBusy(true); setTimeout(() => { setBusy(false); fn(); }, ms); };

  const phoneErr = () => (cc === '+91' ? (/^[6-9]\d{9}$/.test(local) ? '' : 'Enter a 10-digit mobile number, like 98765 43210.') : local.length >= 6 && local.length <= 14 ? '' : `Enter your number without ${cc}.`);
  const where = via === 'mobile' ? `${cc} ${local.slice(0, 5)} ${local.slice(5)}` : email.trim();
  const findExisting = () => (via === 'mobile'
    ? getDb().customers.find((c) => cc === '+91' && phoneKey(c.phone) === local && !c.erased)
    : getDb().customers.find((c) => c.email.toLowerCase() === email.trim().toLowerCase() && !c.erased));

  function send(e?: React.FormEvent) {
    e?.preventDefault();
    const er = via === 'mobile' ? phoneErr() : emailOk(email) ? '' : 'Enter an email like name@example.com.';
    setIdErr(er);
    if (er) return;
    run(() => { setStep('code'); setCode(''); setCodeErr(''); setTries(TRIES); setExpired(false); setResend(30); });
  }
  function resendCode(newChan?: 'SMS' | 'WhatsApp') {
    if (newChan) setChan(newChan);
    setCode(''); setCodeErr(''); setTries(TRIES); setExpired(false); setResend(30);
  }
  function verify(v: string) {
    if (tries <= 0 || expired) return;
    run(() => {
      if (v !== DEMO_CODE) {
        const n = tries - 1; setTries(n); setCode('');
        setCodeErr(n > 0 ? `That code didn't match. ${n} ${n === 1 ? 'attempt' : 'attempts'} left.` : 'Too many wrong tries. Send a new code to try again.');
        if (n <= 0) setResend(0);
        return;
      }
      const ex = findExisting();
      if (ex) return onDone(ex, false);
      setStep('profile');
    }, 500);
  }
  function create(e: React.FormEvent) {
    e.preventDefault();
    const ne = name.trim().length < 2 ? 'Enter your name as it should appear on your pass and invoice.' : '';
    const xe = !extra.trim() ? '' : via === 'mobile' ? (emailOk(extra) ? '' : 'Enter an email like name@example.com, or leave it empty.') : (/^[6-9]\d{9}$/.test(extra.replace(/\D/g, '').slice(-10)) ? '' : 'Enter a 10-digit mobile number, or leave it empty.');
    setErrs({ name: ne, extra: xe });
    if (ne || xe) return;
    run(() => {
      const today = new Date().toISOString().slice(0, 10);
      const ph = via === 'mobile' ? (cc === '+91' ? local.replace(/(\d{5})(\d{5})/, '$1 $2') : `${cc} ${local}`) : extra.replace(/\D/g, '').slice(-10).replace(/(\d{5})(\d{5})/, '$1 $2');
      const c: Customer = { id: uid('c'), name: name.trim(), phone: ph, email: via === 'email' ? email.trim() : extra.trim(), joined: today, notes: '', emailReceipts: true,
        consent: { marketing: consent, whatsapp: true, at: today, via: 'Booking app' } }; // booking updates are service messages; offers need the unticked box
      update((d) => { d.customers.push(c); });
      onDone(c, true);
    });
  }

  const other = sp.get('next') ? `?next=${encodeURIComponent(sp.get('next')!)}` : '';
  const title = mode === 'signin' ? `Sign in to ${brand.name}` : mode === 'signup' ? `Create your ${brand.name} account` : 'Confirm it’s you';
  const sub = mode === 'signin' ? 'We’ll send you a 6-digit code. No password to remember.'
    : mode === 'signup' ? 'Book desks, cabins and rooms, and keep your passes and invoices in one place.'
      : 'We send a code to confirm your number. Your pass and invoice come here too.';

  return (
    <div className="authcard">
      {step === 'id' && (
        <form onSubmit={send} noValidate>
          {mode !== 'checkout' && <div className="authbrand"><Logo size={44} /></div>}
          <h1 className="big">{title}</h1>
          <p className="muted authsub">{sub}</p>
          <div className="seg" role="tablist" aria-label="Get the code by">
            <button type="button" role="tab" aria-selected={via === 'mobile'} className={via === 'mobile' ? 'on' : ''} onClick={() => { setVia('mobile'); setIdErr(''); }}><Smartphone size={16} /> Mobile</button>
            <button type="button" role="tab" aria-selected={via === 'email'} className={via === 'email' ? 'on' : ''} onClick={() => { setVia('email'); setIdErr(''); }}><Mail size={16} /> Email</button>
          </div>
          {via === 'mobile' ? (
            <>
              <label className="label" htmlFor="ph">Mobile number</label>
              <div className={`phone2 ${idErr ? 'invalid' : ''}`}>
                <select aria-label="Country code" value={cc} onChange={(e) => { setCc(e.target.value); setIdErr(''); }}>
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
                </select>
                <input id="ph" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={14} placeholder="98765 43210" value={phone} autoFocus
                  onChange={(e) => { setPhone(e.target.value); if (idErr) setIdErr(''); }} onBlur={() => phone.trim() && setIdErr(phoneErr())} aria-invalid={!!idErr} aria-describedby={idErr ? 'id-err' : undefined} />
              </div>
            </>
          ) : (
            <>
              <label className="label" htmlFor="em">Email</label>
              <input id="em" type="email" inputMode="email" autoComplete="email" value={email} autoFocus onChange={(e) => { setEmail(e.target.value); if (idErr) setIdErr(''); }} onBlur={() => email.trim() && setIdErr(emailOk(email) ? '' : 'Enter an email like name@example.com.')} aria-invalid={!!idErr} aria-describedby={idErr ? 'id-err' : undefined} />
            </>
          )}
          {idErr && <div className="err" id="id-err" role="alert">{idErr}</div>}
          <div style={{ marginTop: 18 }}><Busy busy={busy} disabled={via === 'mobile' ? !phone.trim() : !email.trim()}>Get code</Busy></div>
          <p className="legal">By continuing you agree to {brand.name}’s <button type="button" className="linkbtn" onClick={() => setNotice(true)}>privacy notice</button>.</p>
          {idExtra}
          {mode === 'signin' && <p className="authalt">New to {brand.name}? <Link to={`/signup${other}`}>Create an account</Link></p>}
          {mode === 'signup' && <p className="authalt">Already have an account? <Link to={`/signin${other}`}>Sign in</Link></p>}
          <details className="demo"><summary>Prototype</summary>Existing customer: mobile 98480 11223 or email ananya@pixelforge.in (Ananya Rao). Anything else creates a new account. The code is <b>{DEMO_CODE}</b>.{demoExtra}</details>
        </form>
      )}

      {step === 'code' && (
        <div>
          <div className="authicon">{via === 'mobile' ? (chan === 'WhatsApp' ? <MessageCircle size={22} /> : <Smartphone size={22} />) : <Mail size={22} />}</div>
          <h1 className="big">Enter the code</h1>
          <p className="muted authsub">We sent a 6-digit code {via === 'mobile' ? <>by {chan} to</> : <>to</>} <b className={via === 'mobile' ? 'strong nowrap' : 'strong'}>{where}</b>. <button type="button" className="linkbtn" onClick={() => { setStep('id'); setCodeErr(''); }}>Edit</button></p>
          <label className="label" htmlFor="otp0">6-digit code</label>
          <CodeBoxes value={code} onChange={(v) => { setCode(v); if (codeErr && tries > 0 && !expired) setCodeErr(''); }} onComplete={verify} disabled={busy || tries <= 0 || expired} invalid={!!codeErr} />
          {codeErr && <div className="err" role="alert">{codeErr}</div>}
          <div className="resendrow">
            {resend > 0 ? <span className="muted">Resend code in 0:{String(resend).padStart(2, '0')}</span> : <button type="button" className="linkbtn" onClick={() => resendCode()}>Send a new code</button>}
            {via === 'mobile' && <button type="button" className="linkbtn" onClick={() => resendCode(chan === 'SMS' ? 'WhatsApp' : 'SMS')}>{chan === 'SMS' ? 'Get it on WhatsApp instead' : 'Send by SMS instead'}</button>}
          </div>
          {via === 'email' && <p className="small muted" style={{ marginTop: 10 }}>Or open the email on this phone and tap <b>Sign in</b>. Can’t find it? Check spam or promotions.</p>}
          <div style={{ marginTop: 18 }}><Busy type="button" busy={busy} disabled={code.length < 6 || tries <= 0 || expired} onClick={() => verify(code)}>{mode === 'checkout' ? 'Verify and continue' : 'Verify'}</Busy></div>
          {codeExtra}
          <details className="demo"><summary>Prototype</summary>The code is <b>{DEMO_CODE}</b>. It works for 10 minutes.
            <div className="btnrow" style={{ marginTop: 8 }}>
              <button type="button" className="btn sm" onClick={() => { setExpired(true); setCode(''); setResend(0); setCodeErr('This code has expired. Send a new one.'); }}>Simulate: code expired</button>
              {via === 'email' && <button type="button" className="btn sm" onClick={() => verify(DEMO_CODE)}>Simulate: tap the link in the email</button>}
              {demoExtra}
            </div>
          </details>
        </div>
      )}

      {step === 'profile' && (
        <form onSubmit={create} noValidate>
          <h1 className="big">What should we call you?</h1>
          <p className="muted authsub">{via === 'mobile' ? 'Your number is verified.' : 'Your email is verified.'} One more thing for your pass and invoice.</p>
          <label className="label" htmlFor="nm">Your name</label>
          <input id="nm" autoComplete="name" value={name} autoFocus onChange={(e) => { setName(e.target.value); setErrs({ ...errs, name: '' }); }} aria-invalid={!!errs.name} aria-describedby={errs.name ? 'nm-err' : undefined} />
          {errs.name && <div className="err" id="nm-err" role="alert">{errs.name}</div>}
          {via === 'mobile' ? (
            <><label className="label" htmlFor="x">Email <span className="muted" style={{ fontWeight: 400 }}>(optional, for invoices)</span></label>
              <input id="x" type="email" inputMode="email" autoComplete="email" value={extra} onChange={(e) => { setExtra(e.target.value); setErrs({ ...errs, extra: '' }); }} aria-invalid={!!errs.extra} /></>
          ) : (
            <><label className="label" htmlFor="x">Mobile number <span className="muted" style={{ fontWeight: 400 }}>(optional, for booking reminders)</span></label>
              <input id="x" type="tel" inputMode="tel" autoComplete="tel-national" value={extra} onChange={(e) => { setExtra(e.target.value); setErrs({ ...errs, extra: '' }); }} aria-invalid={!!errs.extra} /></>
          )}
          {errs.extra && <div className="err" role="alert">{errs.extra}</div>}
          <label className="consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Send me offers from {brand.name} on WhatsApp. You can stop any time.</span></label>
          <p className="legal" style={{ marginTop: 0 }}>{db.tenant.profile.legalName} uses your details to confirm bookings and send invoices. <button type="button" className="linkbtn" onClick={() => setNotice(true)}>Privacy notice</button></p>
          <div style={{ marginTop: 8 }}><Busy busy={busy}>{mode === 'checkout' ? 'Continue and hold' : 'Create account'}</Busy></div>
        </form>
      )}
      {notice && <PrivacySheet onClose={() => setNotice(false)} />}
    </div>
  );
}

