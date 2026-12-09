import { useEffect, useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { update, useDb, type Staff } from '@cowos/proto-shared';
import { DEMO_CODE, DEMO_PASSWORD, passwordOf, setAuth, useAuth } from '../auth';

type Step = 'credentials' | 'otp' | 'mfa' | 'forgot' | 'reset' | 'invite';
const MAX_FAILS = 5;
const strong = (p: string) => p.length >= 8 && /\d/.test(p) && /[A-Za-z]/.test(p);

/** Tenant Admin sign-in (F02 FR-TA-007, US-1.6): password or one-time code, MFA for the Owner, reset, invitations, lockout. */
export function SignIn() {
  const db = useDb();
  const auth = useAuth();
  const [step, setStep] = useState<Step>('credentials');
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [code, setCode] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [who, setWho] = useState<Staff | null>(null);
  const [now, setNow] = useState(Date.now());
  const locked = !!auth.lockedUntil && auth.lockedUntil > now;
  useEffect(() => { if (!locked) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [locked]);

  const find = (v: string) => {
    const s = v.trim().toLowerCase().replace(/\s/g, '');
    return db.staff.find((x) => x.email.toLowerCase() === s || (x.phone ?? '').replace(/\s/g, '') === s);
  };
  const fail = (msg: string) => {
    setAuth((a) => { a.fails += 1; if (a.fails >= MAX_FAILS) { a.lockedUntil = Date.now() + 5 * 60 * 1000; a.fails = 0; } });
    setErr(msg);
  };
  const finish = (s: Staff) => { setAuth((a) => { a.staffId = s.id; a.fails = 0; a.lockedUntil = undefined; }); };
  const checkStatus = (s: Staff | undefined): s is Staff => {
    if (!s) { fail('We could not sign you in with those details.'); return false; }
    if (!s.active) { setErr('This account is deactivated. Ask your Owner to reactivate it.'); return false; }
    return true;
  };
  const afterFirstFactor = (s: Staff) => { setWho(s); setCode(''); setErr(''); if (auth.mfa[s.id]) setStep('mfa'); else finish(s); };
  const go = (s: Step) => { setStep(s); setErr(''); setInfo(''); setCode(''); setPw(''); setPw2(''); };

  function submitPassword(e: React.FormEvent) {
    e.preventDefault(); if (locked) return;
    const s = find(id);
    if (!checkStatus(s)) return;
    if (s.invited) { setWho(s); go('invite'); setInfo(`Welcome, ${s.name.split(' ')[0]}. Set a password to open your invitation.`); return; }
    if (pw !== passwordOf(auth, s.id)) return fail('We could not sign you in with those details.');
    afterFirstFactor(s);
  }
  function sendCode(e: React.FormEvent) {
    e.preventDefault(); if (locked) return;
    const s = find(id);
    if (!checkStatus(s)) return;
    setWho(s); setStep('otp'); setErr(''); setInfo(`We sent a 6-digit code to ${s.phone ?? s.email}. It works for 10 minutes.`);
  }
  function submitOtp(e: React.FormEvent) { e.preventDefault(); if (locked || !who) return; code === DEMO_CODE ? afterFirstFactor(who) : fail('That code is not right.'); }
  function submitMfa(e: React.FormEvent) { e.preventDefault(); if (locked || !who) return; code === DEMO_CODE ? finish(who) : fail('That code is not right. Check your authenticator app.'); }
  function submitForgot(e: React.FormEvent) {
    e.preventDefault();
    const s = find(id);
    // Same message whether or not the account exists, so the form does not reveal who has one.
    setWho(s && s.active ? s : null); setStep('reset'); setErr(''); setInfo('If that account exists, we sent a 6-digit code to it.');
  }
  function submitReset(e: React.FormEvent) {
    e.preventDefault();
    if (code !== DEMO_CODE || !who) return setErr('That code is not right.');
    if (!strong(pw)) return setErr('Use at least 8 characters with a letter and a number.');
    if (pw !== pw2) return setErr('The two passwords are different.');
    setAuth((a) => { a.passwords[who.id] = pw; });
    go('credentials'); setInfo('Password changed. Sign in with the new one.');
  }
  function submitInvite(e: React.FormEvent) {
    e.preventDefault(); if (!who) return;
    if (!strong(pw)) return setErr('Use at least 8 characters with a letter and a number.');
    if (pw !== pw2) return setErr('The two passwords are different.');
    setAuth((a) => { a.passwords[who.id] = pw; });
    update((d) => { d.staff.find((x) => x.id === who.id)!.invited = false; });
    finish({ ...who, invited: false });
  }

  const Back = () => <button type="button" className="linklike" onClick={() => go('credentials')}><ArrowLeft size={14} style={{ verticalAlign: -2 }} /> Back to sign in</button>;
  const mins = locked ? Math.ceil((auth.lockedUntil! - now) / 1000) : 0;

  return (
    <div className="signin">
      <div className="signin-card">
        <div className="signin-brand"><span className="logo">LC</span><div><b>{db.tenant.brand.name}</b><span>Tenant Admin</span></div></div>
        {locked && <div className="alert bad" role="alert">Too many wrong tries. Sign-in is paused for {Math.floor(mins / 60)}:{String(mins % 60).padStart(2, '0')}.</div>}
        {info && <div className="alert info" role="status">{info}</div>}
        {err && <div className="alert bad" role="alert">{err}</div>}

        {step === 'credentials' && (
          <form onSubmit={submitPassword}>
            <h1>Sign in</h1>
            <label className="field"><span className="label">Email or mobile</span><input type="text" autoComplete="username" value={id} onChange={(e) => setId(e.target.value)} autoFocus /></label>
            <label className="field"><span className="label">Password</span><input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
            <button className="btn primary block" disabled={locked || !id.trim() || !pw}>Sign in</button>
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 12 }}>
              <button type="button" className="linklike" disabled={!id.trim()} onClick={sendCode}>Email me a code instead</button>
              <button type="button" className="linklike" onClick={() => go('forgot')}>Forgot password?</button>
            </div>
            <div className="or"><span>or</span></div>
            <button type="button" className="btn block" onClick={() => { const s = db.staff[0]; afterFirstFactor(s); }}>Continue with Google (simulated)</button>
            <p className="hint" style={{ textAlign: 'center' }}>New here? Owners create a space on the Cowos website. Staff get an invitation by email.</p>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={submitOtp}>
            <h1>Enter your code</h1>
            <label className="field"><span className="label">6-digit code</span><input type="text" inputMode="numeric" maxLength={6} autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus /></label>
            <button className="btn primary block" disabled={locked || code.length !== 6}>Sign in</button>
            <p style={{ marginTop: 12 }}><Back /></p>
          </form>
        )}

        {step === 'mfa' && (
          <form onSubmit={submitMfa}>
            <h1><ShieldCheck size={22} style={{ verticalAlign: -3 }} /> Second step</h1>
            <p className="muted">Open your authenticator app and enter the 6-digit code for Cowos.</p>
            <label className="field"><span className="label">Authenticator code</span><input type="text" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus /></label>
            <button className="btn primary block" disabled={locked || code.length !== 6}>Verify</button>
            <p style={{ marginTop: 12 }}><Back /></p>
          </form>
        )}

        {step === 'forgot' && (
          <form onSubmit={submitForgot}>
            <h1>Reset your password</h1>
            <label className="field"><span className="label">Email or mobile</span><input type="text" value={id} onChange={(e) => setId(e.target.value)} autoFocus /></label>
            <button className="btn primary block" disabled={!id.trim()}>Send code</button>
            <p style={{ marginTop: 12 }}><Back /></p>
          </form>
        )}

        {(step === 'reset' || step === 'invite') && (
          <form onSubmit={step === 'reset' ? submitReset : submitInvite}>
            <h1>{step === 'reset' ? 'Choose a new password' : 'Set your password'}</h1>
            {step === 'reset' && <label className="field"><span className="label">6-digit code</span><input type="text" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus /></label>}
            <label className="field"><span className="label">New password</span><input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus={step === 'invite'} /></label>
            <label className="field"><span className="label">Repeat it</span><input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
            <button className="btn primary block">{step === 'reset' ? 'Change password' : 'Open my account'}</button>
            <p style={{ marginTop: 12 }}><Back /></p>
          </form>
        )}

        <details className="demo">
          <summary>Prototype: demo accounts</summary>
          <p className="small muted">Password <span className="mono">{DEMO_PASSWORD}</span>. Every code is <span className="mono">{DEMO_CODE}</span>. The Owner has the second step turned on. Five wrong tries pause sign-in for 5 minutes.</p>
          {db.staff.map((s) => (
            <button key={s.id} type="button" className="btn sm" style={{ margin: '0 6px 6px 0' }} onClick={() => { go('credentials'); setId(s.email); setPw(passwordOf(auth, s.id)); }}>
              {s.name} · {!s.active ? 'deactivated' : s.invited ? 'invited' : s.role}
            </button>
          ))}
          <button type="button" className="btn sm" onClick={() => { update((d) => { if (!d.staff.some((x) => x.email === 'sneha@lakeside.example')) d.staff.push({ id: 's-sneha', name: 'Sneha R', email: 'sneha@lakeside.example', role: 'Front desk', locationIds: [d.locations[0].id], invited: true, active: true }); }); go('credentials'); setId('sneha@lakeside.example'); setPw('x'); }}>Try a new invitation</button>
        </details>
      </div>
    </div>
  );
}
