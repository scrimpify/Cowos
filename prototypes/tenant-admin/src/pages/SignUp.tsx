import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Mail, Smartphone } from 'lucide-react';
import { update, useDb } from '@cowos/proto-shared';
import { DEMO_CODE, setAuth, signInStaff } from '../auth';
import { AuthShell, Busy, CodeInput, Divider, FieldBox, GoogleButton, IdChip, PasswordInput, PasswordRules, emailOk, mmss, passwordOk, useBusy, useCountdown } from '../authui';

/* Owner sign-up (FR-MW-005, FR-MW-006, FR-MW-012, US-1.1). In production this form is on cowos.scrimpifysoftware.com and
   lands the new Owner in the Tenant Admin; the prototype shows it here so the whole journey can be clicked through.
   FR-MW-005 needs name, work email and mobile, verified by OTP, in short steps ("ask for the minimum, one thing per screen").
   Changed 2026-12-16 at the owner's request: business name, city and web address are no longer asked at sign-up; the onboarding
   wizard asks for them straight after (FR-MW-005, FR-TA-005 need a change record). */

type Step = 'start' | 'verifyEmail' | 'you' | 'mobile' | 'verifyMobile';
const STEPS: { label: string; steps: Step[] }[] = [
  { label: 'Your account', steps: ['start', 'verifyEmail'] },
  { label: 'About you', steps: ['you'] },
  { label: 'Mobile number', steps: ['mobile', 'verifyMobile'] },
];
const COUNTRIES = [{ code: '+91', name: 'India', len: 10 }, { code: '+971', name: 'UAE', len: 9 }, { code: '+44', name: 'UK', len: 10 }, { code: '+1', name: 'US/Canada', len: 10 }];
const CODE_TRIES = 5;

function Stepper({ at }: { at: Step }) {
  const idx = STEPS.findIndex((g) => g.steps.includes(at));
  return (
    <ol className="stepper">
      {STEPS.map((g, i) => (
        <li key={g.label} className={i < idx ? 'done' : i === idx ? 'on' : ''} aria-current={i === idx ? 'step' : undefined}>
          <span className="stepper-n">{i < idx ? <Check size={14} /> : i + 1}</span>{g.label}
        </li>
      ))}
    </ol>
  );
}

export function SignUp() {
  const db = useDb();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const ref = sp.get('ref');
  const [step, setStep] = useState<Step>('start');
  const [google, setGoogle] = useState(false);
  const [email, setEmail] = useState(sp.get('email') ?? '');
  const [name, setName] = useState(sp.get('name') ?? ''); // pre-filled from the marketing site's sign-up start (Sprint 2, P4)
  const [pw, setPw] = useState('');
  const [cc, setCc] = useState('+91');
  const [mobile, setMobile] = useState((sp.get('mobile') ?? '').replace(/\D/g, '').slice(-10));
  const [code, setCode] = useState('');
  const [tries, setTries] = useState(CODE_TRIES);
  const [viaWa, setViaWa] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [formErr, setFormErr] = useState('');
  const [busy, run] = useBusy();
  const [gBusy, runG] = useBusy();
  const [resend, setResend] = useCountdown();
  const at = STEPS.findIndex((g) => g.steps.includes(step)) + 1;
  const country = COUNTRIES.find((c) => c.code === cc)!;
  const mobileDigits = mobile.replace(/\D/g, '');
  const days = db.tenant.trial.days;

  const err = (k: string, v: string) => setErrs((e) => ({ ...e, [k]: v }));
  const go = (s: Step) => { setStep(s); setErrs({}); setFormErr(''); setCode(''); setTries(CODE_TRIES); };
  const emailTaken = (v: string) => db.staff.some((s) => s.email.toLowerCase() === v.trim().toLowerCase());
  const mobileValid = () => (cc === '+91' ? /^[6-9]\d{9}$/.test(mobileDigits) : mobileDigits.length >= 6 && mobileDigits.length <= 14);

  function startEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!emailOk(email)) return err('email', 'Enter an email like name@yourspace.in.');
    run(() => {
      if (emailTaken(email)) return setFormErr('exists');
      setGoogle(false); go('verifyEmail'); setResend(30);
    });
  }
  function startGoogle() {
    // Prototype: stands in for the Google account chooser. Google gives a verified email and the name.
    runG(() => { setGoogle(true); setEmail('ravi.menon@gmail.com'); setName('Ravi Menon'); go('you'); }, 900);
  }
  function verify(kind: 'email' | 'mobile', v: string) {
    if (tries <= 0) return;
    run(() => {
      if (v === DEMO_CODE) { if (kind === 'email') go('you'); else createAccount(); return; }
      const n = tries - 1; setTries(n); setCode('');
      err('code', n > 0 ? `That code didn't match. ${n} ${n === 1 ? 'attempt' : 'attempts'} left.` : 'Too many wrong codes. Send a new code to try again.');
    }, 500);
  }
  function submitYou(e: React.FormEvent) {
    e.preventDefault();
    const ne = name.trim().length < 2 ? 'Enter your full name.' : '';
    const pe = google ? '' : !passwordOk(pw, false) ? (pw ? 'This password does not meet the rules below yet.' : 'Choose a password.') : '';
    setErrs({ name: ne, pw: pe });
    if (!ne && !pe) run(() => go('mobile'), 300);
  }
  function submitMobile(e: React.FormEvent) {
    e.preventDefault();
    if (!mobileValid()) return err('mobile', cc === '+91' ? 'Enter a 10-digit mobile number, like 98765 43210.' : `Enter the mobile number without the country code ${cc}.`);
    run(() => { go('verifyMobile'); setResend(30); setViaWa(false); });
  }
  /** Mobile verified: the account and a trial tenant exist now; the onboarding wizard asks for the space's name, city and address. */
  function createAccount() {
    const id = 'o-' + Date.now().toString(36);
    update((d) => {
      d.tenant.brand.name = '';
      d.tenant.brand.logoText = name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      d.tenant.domain.slug = '';
      d.locations[0].city = '';
      d.tenant.status = 'Trial';
      d.tenant.trial = { ...d.tenant.trial, bookingsSoFar: 0, dayOf: 1 };
      d.tenant.onboardingDone = false;
      d.tenant.siteMode = undefined; // asked first in the checklist's Website step (OQ74)
      d.tenant.publishedSite = undefined; d.tenant.publishedBrand = undefined;
      d.staff = [{ id, name: name.trim(), email: email.trim(), role: 'Owner', locationIds: d.locations.map((l) => l.id), invited: false, active: true, phone: `${cc} ${mobileDigits}` }];
    });
    setAuth((a) => { if (google) a.google[id] = true; else a.passwords[id] = pw; a.mfa[id] = false; });
    signInStaff(id, google ? 'google' : 'password', google ? undefined : email.trim());
    nav('/', { replace: true });
  }

  const side = (
    <>
      <h2>Your free trial: {days} days, every feature.</h2>
      <p className="auth-side-p">No card needed. 0% commission on your bookings, on every plan.</p>
      <Stepper at={step} />
      <p className="auth-side-p" style={{ marginTop: 24 }}>Next, a short setup guide asks for your space's name, city and web address.</p>
    </>
  );

  return (
    <AuthShell side={side}>
      {step !== 'start' && <p className="auth-progress">Step {at} of {STEPS.length} · {STEPS[at - 1].label}</p>}
      {formErr === 'exists' && <div className="alert info" role="status">You already have a Cowos account with {email.trim()}. <Link to="/">Sign in</Link> or reset your password there.</div>}
      {formErr && formErr !== 'exists' && <div className="alert bad" role="alert">{formErr}</div>}

      {step === 'start' && (
        <form onSubmit={startEmail} noValidate>
          <h1>Start your free trial</h1>
          <p className="auth-sub">Set up your coworking space on Cowos. {days} days free, no card needed.</p>
          {ref && <p className="ref-chip">Referred by <b>{ref}</b></p>}
          <GoogleButton label="Sign up with Google" onClick={startGoogle} busy={gBusy} />
          <Divider />
          <FieldBox label="Work email" htmlFor="em" error={errs.email}>
            <input id="em" type="email" autoComplete="email" inputMode="email" value={email} autoFocus onChange={(e) => { setEmail(e.target.value); err('email', ''); setFormErr(''); }} onBlur={() => email.trim() && !emailOk(email) && err('email', 'Enter an email like name@yourspace.in.')} aria-invalid={!!errs.email} aria-describedby={errs.email ? 'em-err' : undefined} />
          </FieldBox>
          <Busy busy={busy} disabled={!email.trim()}>Continue</Busy>
          <p className="auth-legal">By continuing you agree to the Cowos <a href="#/" onClick={(e) => e.preventDefault()}>Terms of Service</a> and <a href="#/" onClick={(e) => e.preventDefault()}>Privacy Policy</a>.</p>
          <p className="auth-alt">Already on Cowos? <Link to="/">Sign in</Link></p>
        </form>
      )}

      {(step === 'verifyEmail' || step === 'verifyMobile') && (
        <div>
          <div className="auth-icon">{step === 'verifyEmail' ? <Mail size={22} /> : <Smartphone size={22} />}</div>
          <h1>{step === 'verifyEmail' ? 'Verify your email' : 'Verify your mobile'}</h1>
          <p className="auth-sub">
            Enter the 6-digit code we sent {step === 'verifyEmail' ? <>to <b>{email.trim()}</b></> : <>by {viaWa ? 'WhatsApp' : 'SMS'} to <b>{cc} {mobileDigits.replace(/(\d{5})(\d+)/, '$1 $2')}</b></>}.{' '}
            <button type="button" className="linklike" onClick={() => go(step === 'verifyEmail' ? 'start' : 'mobile')}>Edit</button>
          </p>
          <FieldBox label="Verification code" htmlFor="c0" error={errs.code}>
            <CodeInput value={code} onChange={(v) => { setCode(v); if (tries > 0) err('code', ''); }} onComplete={(v) => verify(step === 'verifyEmail' ? 'email' : 'mobile', v)} disabled={busy || tries <= 0} invalid={!!errs.code} label="Verification code" />
          </FieldBox>
          <Busy type="button" busy={busy} disabled={code.length < 6 || tries <= 0} onClick={() => verify(step === 'verifyEmail' ? 'email' : 'mobile', code)}>Verify</Busy>
          <div className="resend-row">
            {resend > 0 ? <span className="muted">Send a new code in {mmss(resend)}</span>
              : <button type="button" className="linklike" onClick={() => { setResend(30); setTries(CODE_TRIES); setCode(''); err('code', ''); }}>Send a new code</button>}
            {step === 'verifyMobile' && <button type="button" className="linklike" onClick={() => { setViaWa(!viaWa); setResend(30); setTries(CODE_TRIES); setCode(''); err('code', ''); }}>{viaWa ? 'Send by SMS instead' : 'Get the code on WhatsApp'}</button>}
          </div>
          <p className="auth-note">{step === 'verifyEmail' ? "Can't find it? Check spam or promotions. The code works for 10 minutes." : 'The code works for 10 minutes. Verifying creates your account and opens the setup guide.'}</p>
        </div>
      )}

      {step === 'you' && (
        <form onSubmit={submitYou} noValidate>
          <h1>About you</h1>
          <p className="auth-sub">You'll be the Owner of this space. You can invite your team later.</p>
          <IdChip value={email.trim()} onChange={() => go('start')} />
          {google && <p className="verified"><Check size={14} /> Email verified by Google</p>}
          <FieldBox label="Full name" htmlFor="nm" error={errs.name}>
            <input id="nm" autoComplete="name" value={name} autoFocus onChange={(e) => { setName(e.target.value); err('name', ''); }} aria-invalid={!!errs.name} aria-describedby={errs.name ? 'nm-err' : undefined} />
          </FieldBox>
          {!google && (
            <>
              <FieldBox label="Password" htmlFor="npw" error={errs.pw}>
                <PasswordInput id="npw" value={pw} onChange={(v) => { setPw(v); err('pw', ''); }} autoComplete="new-password" invalid={!!errs.pw} />
              </FieldBox>
              <PasswordRules pw={pw} mfa={false} />
            </>
          )}
          <Busy busy={busy}>Continue</Busy>
        </form>
      )}

      {step === 'mobile' && (
        <form onSubmit={submitMobile} noValidate>
          <h1>Your mobile number</h1>
          <p className="auth-sub">We text you urgent alerts about bookings and payments, and use it to help you back in if you lose access.</p>
          <FieldBox label="Mobile number" htmlFor="mob" error={errs.mobile}>
            <div className="tel">
              <select aria-label="Country code" value={cc} onChange={(e) => { setCc(e.target.value); err('mobile', ''); }}>
                {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} {c.code}</option>)}
              </select>
              <input id="mob" type="tel" inputMode="tel" autoComplete="tel-national" value={mobile} autoFocus maxLength={country.len + 4} onChange={(e) => { setMobile(e.target.value); err('mobile', ''); }} onBlur={() => mobile.trim() && !mobileValid() && err('mobile', cc === '+91' ? 'Enter a 10-digit mobile number, like 98765 43210.' : `Enter the mobile number without the country code ${cc}.`)} aria-invalid={!!errs.mobile} aria-describedby={errs.mobile ? 'mob-err' : undefined} />
            </div>
          </FieldBox>
          <Busy busy={busy} disabled={!mobile.trim()}>Send code</Busy>
        </form>
      )}

      <details className="demo">
        <summary>Prototype</summary>
        <p className="small muted">Every code is <span className="mono">{DEMO_CODE}</span>. "Sign up with Google" uses a pretend Google account. Add <span className="mono">?ref=workloft</span> to the address to see a referral. Finishing replaces the demo space with your new one; "Reset demo data" in the top-right menu brings it back.</p>
      </details>
    </AuthShell>
  );
}
