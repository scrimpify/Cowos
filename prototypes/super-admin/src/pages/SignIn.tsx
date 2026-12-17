import { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { Field } from '../ui';
import { OPS_USERS, signIn, type OpsUser } from '../data';

/** SSPL staff sign in with Google Workspace and a second factor (FR-SA-001). Simulated: any account below, code 123456. */
export function SignIn() {
  const [step, setStep] = useState<'pick' | 'mfa'>('pick');
  const [user, setUser] = useState<OpsUser | null>(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  function sso(u?: OpsUser) {
    const found = u ?? OPS_USERS.find((x) => x.email === email.trim().toLowerCase());
    if (!found) {
      if (!email.includes('@')) return setErr('Enter your work email.');
      if (!email.trim().toLowerCase().endsWith('@scrimpifysoftware.com')) return setErr('Only scrimpifysoftware.com accounts can sign in here.');
      return setErr('This account has no Super Admin access. Ask the platform lead to add you.');
    }
    setUser(found); setStep('mfa'); setErr(''); setCode('');
  }
  function verify() {
    if (!/^\d{6}$/.test(code)) return setErr('Enter the 6-digit code from your authenticator app.');
    if (code !== '123456') return setErr('That code is not right. Codes change every 30 seconds; try the newest one.');
    signIn(user);
  }

  return (
    <div className="auth">
      <div className="authbox">
        <div className="brand"><span className="mark" aria-hidden>C</span><div><b>Cowos Super Admin</b><small>SSPL staff only · ops.cowos.scrimpifysoftware.com</small></div></div>
        {step === 'pick' ? (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); sso(); }} noValidate>
            <Field label="Work email" error={err}>
              <input type="email" autoComplete="username" value={email} aria-invalid={!!err} onChange={(e) => { setEmail(e.target.value); setErr(''); }} placeholder="name@scrimpifysoftware.com" />
            </Field>
            <button className="btn primary sso" type="submit"><KeyRound size={16} />Continue with Google Workspace</button>
            <p className="small muted" style={{ margin: 0 }}>Access works only from the SSPL office network or VPN. FR-SA-001.</p>
          </form>
        ) : (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); verify(); }} noValidate>
            <p style={{ margin: 0 }}><ShieldCheck size={16} style={{ verticalAlign: -3, color: 'var(--success)' }} /> Signed in to Google as <b>{user!.email}</b>.</p>
            <Field label="Authenticator code" error={err} hint="Six digits from your authenticator app.">
              <input className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} aria-invalid={!!err} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setErr(''); }} />
            </Field>
            <button className="btn primary sso" type="submit">Verify and sign in</button>
            <button type="button" className="linklike small" onClick={() => setStep('pick')}>Use another account</button>
          </form>
        )}
        <div className="demo">
          <b>Demo accounts</b> <span className="muted">(prototype; code 123456)</span>
          {OPS_USERS.map((u) => <button key={u.id} type="button" onClick={() => sso(u)}><span className="grow"><b>{u.name}</b> · {u.role}</span><span className="muted">{u.email}</span></button>)}
        </div>
      </div>
    </div>
  );
}
