import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarCheck, Globe, IndianRupee, KeyRound, ShieldCheck, Smartphone } from 'lucide-react';
import { update, useDb, type Staff } from '@cowos/proto-shared';
import { DEMO_CODE, DEMO_PASSWORD, DEMO_RECOVERY, passwordOf, recordFail, setAuth, signInStaff, useAuth } from '../auth';
import { AuthShell, Busy, CodeInput, Divider, FieldBox, GoogleButton, IdChip, PasswordInput, PasswordRules, emailOk, mmss, mobileOk, passwordOk, useBusy, useCountdown } from '../authui';

type Step = 'id' | 'password' | 'code' | 'mfa' | 'forgot' | 'reset';
const CODE_TRIES = 5;

function SignInSide() {
  return (
    <>
      <h2>Run your coworking space from one place.</h2>
      <ul className="auth-points">
        <li><CalendarCheck size={18} /><span><b>Bookings and check-ins</b>Desks, cabins and rooms, live from the front desk.</span></li>
        <li><Globe size={18} /><span><b>Your website and booking app</b>In your brand, on your own address.</span></li>
        <li><IndianRupee size={18} /><span><b>0% commission</b>What your customers pay is yours.</span></li>
      </ul>
    </>
  );
}

/** Tenant Admin sign-in (FR-TA-007, FR-TA-172, US-1.6). Identifier first: Google, or email/mobile, then password or a code. */
export function SignIn() {
  const db = useDb();
  const auth = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState<Step>('id');
  const [ident, setIdent] = useState(auth.lastMethod !== 'google' ? auth.lastId ?? '' : '');
  const [identErr, setIdentErr] = useState('');
  const [pw, setPw] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [tries, setTries] = useState(CODE_TRIES);
  const [formErr, setFormErr] = useState('');
  const [info, setInfo] = useState('');
  const [who, setWho] = useState<Staff | null>(null);
  const [trust, setTrust] = useState(false);
  const [useRecovery, setUseRecovery] = useState(false);
  const [busy, run] = useBusy();
  const [gBusy, runG] = useBusy();
  const [resend, setResend] = useCountdown();
  const [now, setNow] = useState(Date.now());
  const wait = auth.waitUntil && auth.waitUntil > now ? Math.ceil((auth.waitUntil - now) / 1000) : 0;
  useEffect(() => { if (!wait) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [wait > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const find = (v: string) => {
    const s = v.trim().toLowerCase();
    const digits = s.replace(/\D/g, '').slice(-10);
    return db.staff.find((x) => x.email.toLowerCase() === s || (!s.includes('@') && digits.length === 10 && (x.phone ?? '').replace(/\D/g, '').endsWith(digits))) ?? null;
  };
  const go = (s: Step) => { setStep(s); setFormErr(''); setPwErr(''); setCodeErr(''); setCode(''); setInfo(''); };
  const identError = (v: string) => (v.includes('@') ? (emailOk(v) ? '' : 'Enter an email like name@company.com.') : mobileOk(v) ? '' : 'Enter an email like name@company.com, or a 10-digit mobile number like 98765 43210.');
  const isEmail = ident.includes('@');

  function afterFirstFactor(s: Staff, method: 'google' | 'password' | 'code') {
    if (!s.active) { setFormErr(`This account was deactivated. Ask the Owner of ${db.tenant.brand.name} to reactivate it.`); return; }
    if (auth.mfa[s.id] && !auth.trustedDevice) { setWho(s); go('mfa'); setAuth((a) => { a.lastMethod = method; }); return; }
    signInStaff(s.id, method, method === 'google' ? undefined : ident.trim());
  }

  function continueId(e: React.FormEvent) {
    e.preventDefault();
    const er = identError(ident);
    setIdentErr(er);
    if (er) return;
    run(() => { setWho(find(ident)); go('password'); });
  }
  function google() {
    // Prototype: stands in for the Google account chooser. The demo Google account is the Owner's.
    runG(() => { const s = db.staff.find((x) => auth.google[x.id]); if (s) afterFirstFactor(s, 'google'); else setFormErr('No Cowos account uses that Google account. Sign in with your email, or start a free trial.'); }, 900);
  }
  function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    if (wait) return;
    if (!pw) { setPwErr('Enter your password.'); return; }
    setPwErr(''); setFormErr('');
    run(() => {
      if (who && pw === passwordOf(auth, who.id)) {
        if (who.invited) { setFormErr('You have not accepted your invitation yet. Open the link in the invitation email to set your password.'); return; }
        afterFirstFactor(who, 'password');
      } else { recordFail(); setFormErr(`${isEmail ? 'Email' : 'Mobile number'} or password is incorrect.`); }
    });
  }
  function sendCode() {
    run(() => { go('code'); setTries(CODE_TRIES); setResend(30); setInfo(''); });
  }
  function verifyCode(v: string) {
    if (tries <= 0) return;
    run(() => {
      if (who && who.active && !who.invited && v === DEMO_CODE) { afterFirstFactor(who, 'code'); return; }
      const n = tries - 1; setTries(n); setCode('');
      setCodeErr(n > 0 ? `That code didn't match. ${n} ${n === 1 ? 'attempt' : 'attempts'} left.` : 'Too many wrong codes. Send a new code to try again.');
    }, 500);
  }
  function verifyMfa(v: string) {
    run(() => {
      const ok = useRecovery ? v.trim().toUpperCase() === DEMO_RECOVERY : v === DEMO_CODE;
      if (ok && who) { signInStaff(who.id, auth.lastMethod ?? 'password', auth.lastMethod === 'google' ? undefined : ident.trim(), trust); return; }
      recordFail(); setCode('');
      setCodeErr(useRecovery ? 'That recovery code is not right. Each recovery code works once.' : "That code didn't match. Codes change every 30 seconds, so use the newest one.");
    }, 500);
  }
  function submitForgot(e: React.FormEvent) {
    e.preventDefault();
    const er = identError(ident);
    setIdentErr(er);
    if (er) return;
    run(() => { setWho(find(ident)); go('reset'); setResend(30); setTries(CODE_TRIES); });
  }
  function submitReset(e: React.FormEvent) {
    e.preventDefault();
    const mfa = !!(who && auth.mfa[who.id]);
    if (code.length < 6) { setCodeErr('Enter the 6-digit code from the email.'); return; }
    if (!passwordOk(pw, mfa)) { setPwErr(pw.length === 0 ? 'Choose a new password.' : 'This password does not meet the rules below yet.'); return; }
    setCodeErr(''); setPwErr('');
    run(() => {
      // Same answer whether or not the account exists: an unknown address simply never gets a code that matches.
      if (!who || code !== DEMO_CODE) { const n = tries - 1; setTries(n); setCodeErr(n > 0 ? `That code didn't match. ${n} ${n === 1 ? 'attempt' : 'attempts'} left.` : 'Too many wrong codes. Send a new code.'); return; }
      setAuth((a) => { a.passwords[who.id] = pw; a.fails = 0; a.waitUntil = undefined; });
      go('password'); setPw('');
      setInfo('Password changed, and every other device is signed out. Sign in with your new password.');
    });
  }

  const throttle = wait > 0 && <div className="alert warn" role="status">Too many tries. You can try again in <b>{mmss(wait)}</b>. Forgot your password? Reset it below.</div>;

  return (
    <AuthShell side={<SignInSide />}>
      {info && <div className="alert ok" role="status">{info}</div>}
      {formErr && <div className="alert bad" role="alert">{formErr}</div>}

      {step === 'id' && (
        <form onSubmit={continueId} noValidate>
          <h1>Sign in to Cowos</h1>
          <p className="auth-sub">For owners and staff of coworking spaces.</p>
          <GoogleButton last={auth.lastMethod === 'google'} onClick={google} busy={gBusy} />
          <Divider />
          <FieldBox label="Work email or mobile number" htmlFor="ident" error={identErr}>
            <input id="ident" type="text" inputMode={/^\d/.test(ident) ? 'tel' : 'email'} autoComplete="username" value={ident} autoFocus
              onChange={(e) => { setIdent(e.target.value); if (identErr) setIdentErr(''); }}
              onBlur={() => ident.trim() && setIdentErr(identError(ident))} aria-invalid={!!identErr} aria-describedby={identErr ? 'ident-err' : undefined} />
          </FieldBox>
          <Busy busy={busy} disabled={!ident.trim()}>Continue</Busy>
          <p className="auth-alt">New to Cowos? <Link to={`/signup${ident.includes('@') && emailOk(ident) ? `?email=${encodeURIComponent(ident.trim())}` : ''}`}>Start a free trial</Link></p>
          <p className="auth-note">Staff of a space: your Owner sends you an invitation by email. Open its link to set up your account.</p>
        </form>
      )}

      {step === 'password' && (
        <form onSubmit={submitPassword} noValidate>
          <h1>Enter your password</h1>
          <IdChip value={ident.trim()} onChange={() => { go('id'); setPw(''); }} />
          {throttle}
          <FieldBox label="Password" htmlFor="pw" error={pwErr} aside={<button type="button" className="linklike small" onClick={() => go('forgot')}>Forgot password?</button>}>
            <PasswordInput id="pw" value={pw} onChange={(v) => { setPw(v); if (pwErr) setPwErr(''); }} autoComplete="current-password" autoFocus invalid={!!pwErr} />
          </FieldBox>
          <Busy busy={busy} disabled={wait > 0}>Sign in</Busy>
          <Divider />
          <button type="button" className="btn block lg" onClick={sendCode} disabled={busy}>
            {isEmail ? 'Email me a sign-in code instead' : 'Text me a sign-in code instead'}
          </button>
        </form>
      )}

      {step === 'code' && (
        <div>
          <div className="auth-icon">{isEmail ? <KeyRound size={22} /> : <Smartphone size={22} />}</div>
          <h1>{isEmail ? 'Check your email' : 'Check your phone'}</h1>
          <p className="auth-sub">If <b>{ident.trim()}</b> has a Cowos account, we sent it a 6-digit code. It works for 10 minutes. <button type="button" className="linklike" onClick={() => go('id')}>Change</button></p>
          <FieldBox label="Sign-in code" htmlFor="c0" error={codeErr}>
            <CodeInput value={code} onChange={(v) => { setCode(v); if (codeErr && tries > 0) setCodeErr(''); }} onComplete={verifyCode} disabled={busy || tries <= 0} invalid={!!codeErr} />
          </FieldBox>
          <Busy type="button" busy={busy} disabled={code.length < 6 || tries <= 0} onClick={() => verifyCode(code)}>Sign in</Busy>
          <div className="resend-row">
            {resend > 0 ? <span className="muted">Send a new code in {mmss(resend)}</span>
              : <button type="button" className="linklike" onClick={() => { setResend(30); setTries(CODE_TRIES); setCode(''); setCodeErr(''); setInfo('We sent a new code. The old one no longer works.'); }}>Send a new code</button>}
            <button type="button" className="linklike" onClick={() => go('password')}>Use my password</button>
          </div>
        </div>
      )}

      {step === 'mfa' && (
        <div>
          <div className="auth-icon"><ShieldCheck size={22} /></div>
          <h1>Two-step verification</h1>
          {!useRecovery ? (
            <>
              <p className="auth-sub">Open your authenticator app and enter the 6-digit code for <b>Cowos</b>.</p>
              <FieldBox label="Authenticator code" htmlFor="c0" error={codeErr}>
                <CodeInput value={code} onChange={(v) => { setCode(v); setCodeErr(''); }} onComplete={verifyMfa} disabled={busy || wait > 0} invalid={!!codeErr} label="Authenticator code" />
              </FieldBox>
            </>
          ) : (
            <>
              <p className="auth-sub">Enter one of the recovery codes you saved when you turned on two-step verification.</p>
              <FieldBox label="Recovery code" htmlFor="rc" error={codeErr}>
                <input id="rc" className="mono" autoComplete="off" value={code} onChange={(e) => { setCode(e.target.value); setCodeErr(''); }} autoFocus placeholder="XXXX-XXXX" aria-invalid={!!codeErr} />
              </FieldBox>
            </>
          )}
          {throttle}
          <label className="check"><input type="checkbox" checked={trust} onChange={(e) => setTrust(e.target.checked)} /> Don't ask again on this device for 30 days</label>
          <Busy type="button" busy={busy} disabled={wait > 0 || (useRecovery ? !code.trim() : code.length < 6)} onClick={() => verifyMfa(code)}>Verify</Busy>
          <div className="resend-row">
            <button type="button" className="linklike" onClick={() => { setUseRecovery(!useRecovery); setCode(''); setCodeErr(''); }}>{useRecovery ? 'Use my authenticator app' : 'Use a recovery code'}</button>
            <button type="button" className="linklike" onClick={() => { go('id'); setUseRecovery(false); }}>Cancel</button>
          </div>
        </div>
      )}

      {step === 'forgot' && (
        <form onSubmit={submitForgot} noValidate>
          <h1>Reset your password</h1>
          <p className="auth-sub">We'll send you a 6-digit code. Changing your password signs you out on every other device.</p>
          <FieldBox label="Work email or mobile number" htmlFor="fident" error={identErr}>
            <input id="fident" type="text" autoComplete="username" value={ident} autoFocus onChange={(e) => { setIdent(e.target.value); setIdentErr(''); }} onBlur={() => ident.trim() && setIdentErr(identError(ident))} aria-invalid={!!identErr} aria-describedby={identErr ? 'fident-err' : undefined} />
          </FieldBox>
          <Busy busy={busy} disabled={!ident.trim()}>Send reset code</Busy>
          <p className="auth-alt"><button type="button" className="linklike" onClick={() => go(ident.trim() ? 'password' : 'id')}>Back to sign in</button></p>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={submitReset} noValidate>
          <h1>Choose a new password</h1>
          <p className="auth-sub">If <b>{ident.trim()}</b> has a Cowos account, we sent it a 6-digit code. It works for 10 minutes. <button type="button" className="linklike" onClick={() => go('forgot')}>Change</button></p>
          <FieldBox label="Reset code" htmlFor="c0" error={codeErr}>
            <CodeInput value={code} onChange={(v) => { setCode(v); if (tries > 0) setCodeErr(''); }} disabled={tries <= 0} invalid={!!codeErr} label="Reset code" />
          </FieldBox>
          <div className="resend-row" style={{ marginTop: -6, marginBottom: 14 }}>
            {resend > 0 ? <span className="muted">Send a new code in {mmss(resend)}</span> : <button type="button" className="linklike" onClick={() => { setResend(30); setTries(CODE_TRIES); setCode(''); setCodeErr(''); }}>Send a new code</button>}
          </div>
          <FieldBox label="New password" htmlFor="npw" error={pwErr}>
            <PasswordInput id="npw" value={pw} onChange={(v) => { setPw(v); setPwErr(''); }} autoComplete="new-password" invalid={!!pwErr} />
          </FieldBox>
          <PasswordRules pw={pw} mfa={!!(who && auth.mfa[who.id])} />
          <Busy busy={busy} disabled={tries <= 0}>Change password</Busy>
        </form>
      )}

      <Demo onFill={(s) => { go('password'); setIdent(s.email); setWho(s); setPw(passwordOf(auth, s.id)); }} onInvite={(id) => nav(`/invite/${id}`)} />
    </AuthShell>
  );
}

function Demo({ onFill, onInvite }: { onFill: (s: Staff) => void; onInvite: (id: string) => void }) {
  const db = useDb();
  const auth = useAuth();
  return (
    <details className="demo">
      <summary>Prototype: demo accounts</summary>
      <p className="small muted">Password <span className="mono">{DEMO_PASSWORD}</span>. Every emailed, texted or authenticator code is <span className="mono">{DEMO_CODE}</span>; recovery code <span className="mono">{DEMO_RECOVERY}</span>. "Continue with Google" signs in as the Owner, who has two-step verification on. Wrong passwords slow sign-in down (3 tries: 30 s, 5: 2 min, 8: 5 min) and never lock the account.</p>
      <div className="demo-btns">
        {db.staff.map((s) => (
          <button key={s.id} type="button" className="btn sm" onClick={() => onFill(s)}>{s.name} · {!s.active ? 'deactivated' : s.invited ? 'invited' : s.role}</button>
        ))}
        <button type="button" className="btn sm" onClick={() => {
          update((d) => { if (!d.staff.some((x) => x.id === 's-sneha')) d.staff.push({ id: 's-sneha', name: 'Sneha R', email: 'sneha@lakeside.example', role: 'Front desk', locationIds: [d.locations[0].id], invited: true, active: true }); });
          onInvite('s-sneha');
        }}>Open an invitation link (Sneha)</button>
        {(auth.waitUntil || auth.trustedDevice) && <button type="button" className="btn sm" onClick={() => setAuth((a) => { a.fails = 0; a.waitUntil = undefined; a.trustedDevice = false; })}>Clear slow-down and trusted device</button>}
      </div>
    </details>
  );
}

/** A staff invitation link (FR-TA-172, US for staff invites in F12): accept with Google or set a password. */
export function Invite() {
  const { id = '' } = useParams();
  const db = useDb();
  const auth = useAuth();
  const s = db.staff.find((x) => x.id === id);
  const owner = db.staff.find((x) => x.role === 'Owner');
  const [name, setName] = useState(s?.name ?? '');
  const [nameErr, setNameErr] = useState('');
  const [pw, setPw] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [busy, run] = useBusy();
  const [gBusy, runG] = useBusy();

  if (!s || !s.invited || !s.active) {
    return (
      <AuthShell side={<SignInSide />}>
        <h1>This invitation can't be used</h1>
        <p className="auth-sub">It has expired, was already used, or was withdrawn. Ask the Owner of your space to send a new one. Invitations work for 7 days.</p>
        <Link className="btn primary block lg" to="/">Go to sign in</Link>
      </AuthShell>
    );
  }
  const where = s.locationIds.map((l) => db.locations.find((x) => x.id === l)?.name).filter(Boolean).join(', ');
  const accept = (method: 'google' | 'password') => {
    update((d) => { const x = d.staff.find((y) => y.id === s.id)!; x.invited = false; x.name = name.trim(); });
    if (method === 'password') setAuth((a) => { a.passwords[s.id] = pw; });
    else setAuth((a) => { a.google[s.id] = true; });
    signInStaff(s.id, method, s.email);
  };
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const ne = name.trim().length < 2 ? 'Enter your name as your team will see it.' : '';
    const pe = !passwordOk(pw, !!auth.mfa[s!.id]) ? (pw ? 'This password does not meet the rules below yet.' : 'Choose a password.') : '';
    setNameErr(ne); setPwErr(pe);
    if (!ne && !pe) run(() => accept('password'));
  }

  return (
    <AuthShell side={<SignInSide />}>
      <form onSubmit={submit} noValidate>
        <p className="eyebrow">Invitation</p>
        <h1>Join {db.tenant.brand.name} on Cowos</h1>
        <p className="auth-sub">{owner?.name ?? 'The Owner'} invited you as <b>{s.role}</b>{where ? <> for <b>{where}</b></> : null}.</p>
        <div className="id-chip"><span className="id-chip-v">{s.email}</span><span className="small muted">from the invitation</span></div>
        <GoogleButton label="Accept with Google" onClick={() => { if (name.trim().length < 2) { setNameErr('Enter your name as your team will see it.'); return; } runG(() => accept('google'), 900); }} busy={gBusy} />
        <Divider>or set a password</Divider>
        <FieldBox label="Your name" htmlFor="nm" error={nameErr}>
          <input id="nm" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setNameErr(''); }} aria-invalid={!!nameErr} />
        </FieldBox>
        <FieldBox label="Password" htmlFor="ipw" error={pwErr}>
          <PasswordInput id="ipw" value={pw} onChange={(v) => { setPw(v); setPwErr(''); }} autoComplete="new-password" invalid={!!pwErr} />
        </FieldBox>
        <PasswordRules pw={pw} mfa={!!auth.mfa[s.id]} />
        <Busy busy={busy}>Accept invitation</Busy>
        <p className="auth-note">Not you? Ignore the email; nothing happens unless you accept.</p>
      </form>
    </AuthShell>
  );
}
