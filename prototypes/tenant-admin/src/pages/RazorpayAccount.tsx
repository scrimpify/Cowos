import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, KeyRound, LogIn, UserPlus } from 'lucide-react';
import { PAY_METHODS, update, useDb } from '@cowos/proto-shared';
import { Dialog, Field, Switch, Tag, useToast } from '../ui';

const rid = () => 'acc_' + Math.random().toString(36).slice(2, 16).padEnd(14, '0');

/**
 * C41 (FR-TA-130, 131, 131a): the tenant's own Razorpay account. Customers pay into it directly and Cowos takes 0%.
 * Three ways in: sign in to an existing Razorpay account (OAuth), paste its API keys, or create one through the
 * KYC form. Once connected, the tenant picks which ways to pay customers see on the booking app's Pay screen.
 */
export function RazorpayAccount() {
  const db = useDb();
  const toast = useToast();
  const rp = db.tenant.razorpay;
  const connected = !!rp.connectedVia || rp.kyc === 'Verified';
  const [dlg, setDlg] = useState<null | 'signin' | 'keys' | 'disconnect'>(null);
  const [email, setEmail] = useState(db.tenant.profile.contactEmail);
  const [keyId, setKeyId] = useState('');
  const [secret, setSecret] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  function signIn() {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter the email you use for Razorpay');
    setBusy(true);
    setTimeout(() => {
      // An existing Razorpay account has passed Razorpay's own KYC, so it can take live payments straight away.
      update((d) => { d.tenant.razorpay = { kyc: 'Verified', mode: 'Live', connectedVia: 'Razorpay sign-in', accountName: d.tenant.profile.legalName, accountId: rid() }; });
      setBusy(false); setDlg(null);
      toast('Razorpay account connected. Customer payments now go straight to it.');
    }, 900);
  }

  function useKeys() {
    const k = keyId.trim();
    if (!/^rzp_(live|test)_[A-Za-z0-9]{14}$/.test(k)) return setErr('A key ID looks like rzp_live_ followed by 14 letters and numbers. Find it in Razorpay Dashboard → Account & Settings → API keys.');
    if (secret.trim().length < 20) return setErr('Paste the whole key secret. Razorpay showed it once when you made the key; if you lost it, make a new key there.');
    setBusy(true);
    setTimeout(() => {
      const live = k.startsWith('rzp_live_');
      // The secret is checked with one test call and kept encrypted on the server; it is never shown again.
      update((d) => { d.tenant.razorpay = { kyc: live ? 'Verified' : d.tenant.razorpay.kyc, mode: live ? 'Live' : 'Test', connectedVia: 'API keys', accountName: d.tenant.profile.legalName, accountId: rid(), keyId: k }; });
      setBusy(false); setDlg(null); setSecret('');
      toast(live ? 'Keys checked. Live payments are on.' : 'Test keys checked. Payments stay in test mode until you add live keys.');
    }, 900);
  }

  function disconnect() {
    update((d) => { d.tenant.razorpay = { kyc: 'Pending', mode: 'Test' }; });
    setDlg(null);
    toast('Razorpay disconnected. The booking app is back in test mode.');
  }

  const on = db.tenant.payMethods ?? PAY_METHODS.map((m) => m.key);
  function toggle(key: string, v: boolean) {
    const next = v ? PAY_METHODS.map((m) => m.key).filter((x) => x === key || on.includes(x)) : on.filter((x) => x !== key);
    if (next.length === 0) return toast('Keep at least one way to pay on.');
    update((d) => { d.tenant.payMethods = next; });
  }

  const open = (x: 'signin' | 'keys') => { setErr(''); setDlg(x); };

  return (
    <>
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        {connected ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <CheckCircle2 size={20} color="var(--ok)" aria-hidden />
              <b style={{ flex: 1 }}>Your Razorpay account is connected</b>
              <Tag kind={rp.mode === 'Live' ? 'ok' : 'warn'}>{rp.mode === 'Live' ? 'Live payments' : 'Test mode'}</Tag>
            </div>
            <div className="kvgrid small" style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '6px 16px' }}>
              <span className="muted">Account</span><span>{rp.accountName ?? db.tenant.profile.legalName}</span>
              {rp.accountId && <><span className="muted">Account ID</span><span className="mono">{rp.accountId}</span></>}
              {rp.keyId && <><span className="muted">Key ID</span><span className="mono">{rp.keyId}</span></>}
              <span className="muted">Connected by</span><span>{rp.connectedVia === 'API keys' ? 'API keys (the secret is stored encrypted and never shown)' : rp.connectedVia === 'Razorpay sign-in' ? 'Signing in to Razorpay' : 'Razorpay check (KYC) through Cowos'}</span>
            </div>
            {rp.mode === 'Test' && <p className="small" style={{ margin: '12px 0 0' }}><AlertTriangle size={14} aria-hidden /> These are test keys: customers can't pay real money yet. <button className="linkbtn" onClick={() => open('keys')}>Add live keys</button></p>}
            <p className="small muted" style={{ margin: '12px 0 0' }}>Customers pay into this account; Razorpay settles to your bank. Cowos takes 0% and never holds your money.</p>
            <div className="row" style={{ marginTop: 12 }}><button className="btn sm" onClick={() => setDlg('disconnect')}>Disconnect</button></div>
          </>
        ) : (
          <>
            <b>Get paid straight to your bank</b>
            <p className="small muted" style={{ margin: '6px 0 14px' }}>Customers pay through your own Razorpay account, so the money goes to you, not to Cowos. Until you connect one, the booking app runs in test mode and no real money moves.</p>
            {rp.kyc === 'Under review' ? (
              <div className="alert warn" style={{ alignItems: 'center', margin: 0 }}>
                <AlertTriangle size={18} />
                <span style={{ flex: 1 }}><b>Razorpay is checking your details.</b> Usually up to 2 working days. We tell you by email and WhatsApp.</span>
                <Link className="btn sm" to="/payments/kyc">See the check</Link>
              </div>
            ) : (
              <div className="grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
                <button className="card soft pad" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => open('signin')}>
                  <LogIn size={18} aria-hidden /><b style={{ display: 'block', marginTop: 6 }}>I have a Razorpay account</b>
                  <span className="small muted">Sign in to Razorpay and allow Cowos to take payments for you. Quickest: live in a minute.</span>
                </button>
                <button className="card soft pad" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => open('keys')}>
                  <KeyRound size={18} aria-hidden /><b style={{ display: 'block', marginTop: 6 }}>Use API keys</b>
                  <span className="small muted">Paste a key ID and secret from your Razorpay dashboard. For accountants or developers.</span>
                </button>
                <Link className="card soft pad" style={{ textAlign: 'left', color: 'inherit', textDecoration: 'none' }} to="/payments/kyc">
                  <UserPlus size={18} aria-hidden /><b style={{ display: 'block', marginTop: 6 }}>I don't have one</b>
                  <span className="small muted">Fill in your business and bank details here (about 10 minutes). Razorpay checks them in up to 2 working days.</span>
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <b>Ways customers can pay</b>
        <p className="small muted" style={{ margin: '6px 0 10px' }}>The booking app shows the ones that are on. Razorpay's fee differs by method; check your Razorpay pricing. Keep at least one on.</p>
        <div className="list">
          {PAY_METHODS.map((m) => (
            <div key={m.key} className="lrow">
              <div className="grow"><div className="t">{m.key}</div><div className="s">{m.hint}</div></div>
              <Switch on={on.includes(m.key)} onChange={(v) => toggle(m.key, v)} label={`Let customers pay by ${m.key}`} />
            </div>
          ))}
        </div>
      </div>

      {dlg === 'signin' && (
        <Dialog title="Sign in to Razorpay" onClose={() => setDlg(null)}>
          <p className="small muted" style={{ marginTop: 0 }}>Prototype: this stands in for Razorpay's own sign-in page. Cowos never sees your Razorpay password.</p>
          <Field label="Razorpay email" error={err}><input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} /></Field>
          <p className="small">Cowos asks to: <b>take payments and make refunds</b> for your bookings. It can't withdraw money or change your bank account.</p>
          <div className="row"><button className="btn primary" disabled={busy} onClick={signIn}>{busy ? 'Connecting…' : 'Allow and connect'}</button><button className="btn" onClick={() => setDlg(null)}>Cancel</button></div>
        </Dialog>
      )}
      {dlg === 'keys' && (
        <Dialog title="Connect with API keys" onClose={() => setDlg(null)}>
          <p className="small muted" style={{ marginTop: 0 }}>In Razorpay Dashboard, open Account &amp; Settings → API keys and make a key. Live keys take real payments; test keys don't.</p>
          <Field label="Key ID"><input className="mono" value={keyId} placeholder="rzp_live_…" onChange={(e) => { setKeyId(e.target.value); setErr(''); }} /></Field>
          <Field label="Key secret" hint="Stored encrypted. Nobody, you included, sees it again here." error={err}><input type="password" autoComplete="off" value={secret} onChange={(e) => { setSecret(e.target.value); setErr(''); }} /></Field>
          <div className="row"><button className="btn primary" disabled={busy} onClick={useKeys}>{busy ? 'Checking the keys…' : 'Check and connect'}</button><button className="btn" onClick={() => setDlg(null)}>Cancel</button></div>
        </Dialog>
      )}
      {dlg === 'disconnect' && (
        <Dialog title="Disconnect Razorpay?" onClose={() => setDlg(null)}>
          <p>Customers can't pay online until you connect an account again: the booking app goes back to test mode. Bookings already paid and money already in your bank are not affected. Refunds of past payments are made from Razorpay's dashboard meanwhile.</p>
          <div className="row"><button className="btn danger" onClick={disconnect}>Disconnect</button><button className="btn" onClick={() => setDlg(null)}>Keep it connected</button></div>
        </Dialog>
      )}
    </>
  );
}
