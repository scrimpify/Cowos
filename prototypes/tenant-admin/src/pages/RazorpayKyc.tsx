import { Fragment, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Check, CheckCircle2, Clock, FileUp, Landmark, Lock } from 'lucide-react';
import { checkGstin, checkPan, niceDate, todayIso, update, useDb } from '@cowos/proto-shared';
import { Field, Tag, useToast } from '../ui';

const STEPS = ['Business type', 'Business details', 'Owner or signatory', 'Bank account', 'Documents', 'Review and submit'] as const;
const TYPES = ['Private limited company', 'Limited liability partnership (LLP)', 'Partnership firm', 'Proprietorship', 'Public limited company', 'Trust or society'];
const IFSC: Record<string, string> = { HDFC: 'HDFC Bank', ICIC: 'ICICI Bank', SBIN: 'State Bank of India', UTIB: 'Axis Bank', KKBK: 'Kotak Mahindra Bank', YESB: 'Yes Bank' };

/**
 * Razorpay KYC for a sub-merchant (F09). The real build sends this to Razorpay's partner onboarding API
 * and shows Razorpay's status; here every field stays in the browser and approval is simulated.
 */
export function RazorpayKyc() {
  const db = useDb();
  const toast = useToast();
  const t = db.tenant;
  const inv = t.invoiceSettings;
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    type: 'Private limited company', category: 'Coworking and shared office space', monthly: '₹1 lakh to ₹5 lakh',
    legalName: t.profile.legalName, brand: t.brand.name, pan: t.profile.pan, gstin: t.gstin.value, address: t.profile.address, website: `${t.domain.slug}.sites.scrimpifysoftware.com`,
    owner: db.staff[0]?.name ?? '', ownerPan: 'ABKPK4321M', aadhaar: '', otp: '', otpSent: false, otpOk: false, role: 'Director',
    holder: t.profile.legalName, account: inv.bankAccount, account2: inv.bankAccount, ifsc: inv.ifsc,
    docs: { gst: false, cheque: false, moa: false } as Record<string, boolean>, agree: false,
  });
  const set = (patch: Partial<typeof f>) => setF({ ...f, ...patch });
  const g = f.gstin ? checkGstin(f.gstin) : null;
  const bank = IFSC[f.ifsc.slice(0, 4).toUpperCase()];
  const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifsc.toUpperCase());
  const valid = [
    !!f.type && !!f.category,
    f.legalName.trim().length > 2 && checkPan(f.pan) && (!f.gstin || !!g?.ok) && f.address.trim().length > 8,
    f.owner.trim().length > 2 && checkPan(f.ownerPan) && f.otpOk,
    f.holder.trim().length > 2 && /^\d{9,18}$/.test(f.account) && f.account === f.account2 && ifscOk,
    f.docs.gst && f.docs.cheque,
    f.agree,
  ];
  const status = t.razorpay.kyc;

  if (status !== 'Pending') {
    return (
      <>
        <Link className="back" to="/payments"><ArrowLeft size={16} />Customer payments</Link>
        <div className="kyc">
          <Side step={6} />
          <div className="kyc-body">
            <Sim />
            {status === 'Under review' ? (
              <>
                <Clock size={40} color="var(--warning)" />
                <h1 style={{ marginTop: 12 }}>Submitted. Razorpay is checking your details.</h1>
                <p className="muted">Submitted on {niceDate(t.razorpay.submittedAt ?? todayIso())}. This usually takes up to 2 working days. Bookings keep working in test mode meanwhile, and we tell you by email and WhatsApp when it is done.</p>
                <ol className="ticks" style={{ margin: '18px 0' }}>
                  <li><CheckCircle2 size={16} />Details and documents received</li>
                  <li><Clock size={16} color="var(--warning)" />Razorpay verifies PAN, GSTIN and bank account (penny drop)</li>
                  <li style={{ color: 'var(--muted)' }}><Lock size={16} color="var(--faint)" />Live payments switch on</li>
                </ol>
                <button className="btn dark" onClick={() => { update((d) => { d.tenant.razorpay = { ...d.tenant.razorpay, kyc: 'Verified', mode: 'Live', connectedVia: 'KYC', accountName: d.tenant.profile.legalName, accountId: 'acc_' + Math.random().toString(36).slice(2, 16) }; }); toast('Prototype: Razorpay approval simulated. Live payments on.'); }}>Simulate approval</button>
              </>
            ) : (
              <>
                <CheckCircle2 size={40} color="var(--success)" />
                <h1 style={{ marginTop: 12 }}>KYC verified. You are taking live payments.</h1>
                <p className="muted">Customer payments settle to {bank ?? 'your bank'} account ending {f.account.slice(-4)}, two working days after each payment (T+2). Cowos takes 0% of them.</p>
                <dl className="kv" style={{ marginTop: 18 }}><dt>Business</dt><dd>{f.legalName}</dd><dt>PAN</dt><dd className="mono">{f.pan}</dd><dt>Settlement account</dt><dd>•••• {f.account.slice(-4)} · {f.ifsc}</dd><dt>Mode</dt><dd><Tag kind="ok">Live</Tag></dd></dl>
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Link className="back" to="/payments"><ArrowLeft size={16} />Customer payments</Link>
      <div className="kyc">
        <Side step={step} onPick={(i) => { if (valid.slice(0, i).every(Boolean)) setStep(i); }} />
        <div className="kyc-body">
          <Sim />
          <div className="muted small">Step {step + 1} of {STEPS.length}</div>
          <h1 style={{ fontSize: '1.75rem' }}>{STEPS[step]}</h1>

          {step === 0 && (
            <>
              <p className="muted">Razorpay asks this to decide which documents it needs from you.</p>
              <Field label="Business type">
                <div className="opts" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))' }}>
                  {TYPES.map((x) => <button key={x} type="button" className={`opt ${f.type === x ? 'on' : ''}`} onClick={() => set({ type: x })}><span className="check">{f.type === x && <Check size={14} />}</span><span className="opt-h" style={{ fontWeight: 700 }}>{x}</span></button>)}
                </div>
              </Field>
              <div className="grid2">
                <Field label="Business category"><select value={f.category} onChange={(e) => set({ category: e.target.value })}><option>Coworking and shared office space</option><option>Real estate, rentals</option><option>Business services</option></select></Field>
                <Field label="Expected payments a month"><select value={f.monthly} onChange={(e) => set({ monthly: e.target.value })}><option>Up to ₹1 lakh</option><option>₹1 lakh to ₹5 lakh</option><option>₹5 lakh to ₹25 lakh</option><option>Over ₹25 lakh</option></select></Field>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <p className="muted">As on your PAN and GST records. We filled in what Cowos already knows.</p>
              <div className="grid2">
                <Field label="Legal name of the business"><input type="text" value={f.legalName} onChange={(e) => set({ legalName: e.target.value })} /></Field>
                <Field label="Brand name customers see" hint="Shown on UPI and card statements"><input type="text" value={f.brand} onChange={(e) => set({ brand: e.target.value })} /></Field>
                <Field label="Business PAN" error={f.pan && !checkPan(f.pan) ? 'A PAN looks like AABCB1234F' : undefined}><input type="text" className="mono" maxLength={10} value={f.pan} onChange={(e) => set({ pan: e.target.value.toUpperCase() })} /></Field>
                <Field label="GSTIN (optional)" error={f.gstin && g && !g.ok ? g.error : undefined} hint={g?.ok ? `Matches PAN ${g.pan}` : undefined}><input type="text" className="mono" maxLength={15} value={f.gstin} onChange={(e) => set({ gstin: e.target.value.toUpperCase() })} /></Field>
              </div>
              <Field label="Registered address"><input type="text" value={f.address} onChange={(e) => set({ address: e.target.value })} /></Field>
              <Field label="Website where customers pay" hint="Your Cowos booking app address"><input type="text" value={f.website} readOnly /></Field>
            </>
          )}

          {step === 2 && (
            <>
              <p className="muted">The person who signs for the business. Razorpay checks their PAN and Aadhaar.</p>
              <div className="grid2">
                <Field label="Full name, as on PAN"><input type="text" value={f.owner} onChange={(e) => set({ owner: e.target.value })} /></Field>
                <Field label="Role"><select value={f.role} onChange={(e) => set({ role: e.target.value })}><option>Director</option><option>Partner</option><option>Proprietor</option><option>Authorised signatory</option></select></Field>
                <Field label="Personal PAN" error={f.ownerPan && !checkPan(f.ownerPan) ? 'A PAN looks like ABKPK4321M' : undefined}><input type="text" className="mono" maxLength={10} value={f.ownerPan} onChange={(e) => set({ ownerPan: e.target.value.toUpperCase() })} /></Field>
                <Field label="Aadhaar number" hint="We send a one-time code to the mobile linked to it"><input type="text" inputMode="numeric" className="mono" maxLength={14} placeholder="XXXX XXXX XXXX" value={f.aadhaar} onChange={(e) => set({ aadhaar: e.target.value.replace(/[^\d ]/g, ''), otpSent: false, otpOk: false })} /></Field>
              </div>
              {!f.otpOk && (
                <div className="row" style={{ alignItems: 'flex-end' }}>
                  {!f.otpSent
                    ? <button className="btn" disabled={f.aadhaar.replace(/\s/g, '').length !== 12} onClick={() => { set({ otpSent: true }); toast('Code sent (simulated). Use 123456.'); }}>Send code</button>
                    : <><Field label="6-digit code" hint="Prototype code: 123456"><input type="text" inputMode="numeric" className="mono" maxLength={6} value={f.otp} onChange={(e) => set({ otp: e.target.value.replace(/\D/g, '') })} style={{ width: 160 }} /></Field>
                      <button className="btn dark" style={{ marginBottom: 14 }} disabled={f.otp.length !== 6} onClick={() => { if (f.otp === '123456') { set({ otpOk: true }); toast('Aadhaar verified'); } else toast('That code is not right. Try again.'); }}>Verify</button></>}
                </div>
              )}
              {f.otpOk && <div className="alert ok"><CheckCircle2 size={18} />Aadhaar ending {f.aadhaar.replace(/\s/g, '').slice(-4)} verified for {f.owner}.</div>}
            </>
          )}

          {step === 3 && (
            <>
              <p className="muted">Customer payments settle here. It must be a current account in the business's name. Razorpay sends ₹1 to check it.</p>
              <Field label="Account holder name"><input type="text" value={f.holder} onChange={(e) => set({ holder: e.target.value })} /></Field>
              <div className="grid2">
                <Field label="Account number" error={f.account && !/^\d{9,18}$/.test(f.account) ? '9 to 18 digits' : undefined}><input type="text" inputMode="numeric" className="mono" value={f.account} onChange={(e) => set({ account: e.target.value.replace(/\D/g, '') })} /></Field>
                <Field label="Re-enter account number" error={f.account2 && f.account2 !== f.account ? 'The numbers do not match' : undefined}><input type="text" inputMode="numeric" className="mono" value={f.account2} onChange={(e) => set({ account2: e.target.value.replace(/\D/g, '') })} /></Field>
                <Field label="IFSC" error={f.ifsc && !ifscOk ? 'An IFSC looks like HDFC0001234' : undefined} hint={ifscOk ? `${bank ?? 'Bank found'} · Madhapur branch` : undefined}><input type="text" className="mono" maxLength={11} value={f.ifsc} onChange={(e) => set({ ifsc: e.target.value.toUpperCase() })} /></Field>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <p className="muted">Clear photos or PDFs, up to 5 MB each. Uploads are simulated in this prototype.</p>
              <div style={{ display: 'grid', gap: 10 }}>
                <Upload done={f.docs.gst} onClick={() => set({ docs: { ...f.docs, gst: true } })} title="GST certificate or shop and establishment licence" sub="Proof that the business exists at this address" />
                <Upload done={f.docs.cheque} onClick={() => set({ docs: { ...f.docs, cheque: true } })} title="Cancelled cheque or bank statement" sub="Shows the account holder name and account number" />
                <Upload done={f.docs.moa} onClick={() => set({ docs: { ...f.docs, moa: true } })} title="Certificate of incorporation (optional)" sub="Speeds up review for companies and LLPs" />
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <p className="muted">Check everything once. You can't change it while Razorpay is reviewing.</p>
              <Review title="Business" onEdit={() => setStep(1)} rows={[['Type', f.type], ['Legal name', f.legalName], ['PAN', f.pan], ['GSTIN', f.gstin || '—'], ['Address', f.address]]} />
              <Review title="Signatory" onEdit={() => setStep(2)} rows={[['Name', `${f.owner} (${f.role})`], ['PAN', f.ownerPan], ['Aadhaar', `•••• ${f.aadhaar.replace(/\s/g, '').slice(-4)} · verified`]]} />
              <Review title="Bank account" onEdit={() => setStep(3)} rows={[['Holder', f.holder], ['Account', `•••• ${f.account.slice(-4)}`], ['IFSC', `${f.ifsc}${bank ? ` · ${bank}` : ''}`]]} />
              <Review title="Documents" onEdit={() => setStep(4)} rows={[['Uploaded', [f.docs.gst && 'GST certificate', f.docs.cheque && 'Cancelled cheque', f.docs.moa && 'Incorporation certificate'].filter(Boolean).join(', ')]]} />
              <label className="row" style={{ gap: 10, alignItems: 'flex-start', marginTop: 8 }}><input type="checkbox" checked={f.agree} onChange={(e) => set({ agree: e.target.checked })} style={{ marginTop: 3 }} />I confirm these details are correct and agree to Razorpay's terms for payment aggregation. Cowos shares them only with Razorpay.</label>
            </>
          )}

          <div className="stepfoot">
            {step > 0 && <button className="btn" onClick={() => setStep(step - 1)}>Back</button>}
            {step < STEPS.length - 1
              ? <button className="btn primary" disabled={!valid[step]} onClick={() => setStep(step + 1)}>Save and continue</button>
              : <button className="btn primary" disabled={!valid.every(Boolean)} onClick={() => { update((d) => { d.tenant.razorpay = { ...d.tenant.razorpay, kyc: 'Under review', submittedAt: todayIso() }; d.tenant.profile.pan = f.pan; }); toast('KYC submitted to Razorpay'); }}>Submit for verification</button>}
            {!valid[step] && <span className="small muted"><AlertTriangle size={14} style={{ verticalAlign: -2 }} /> Fill in the required fields to continue.</span>}
            <span style={{ flex: 1 }} />
            <span className="small muted"><Lock size={13} style={{ verticalAlign: -2 }} /> Sent only to Razorpay over an encrypted connection</span>
          </div>
        </div>
      </div>
    </>
  );
}

function Side({ step, onPick }: { step: number; onPick?: (i: number) => void }) {
  return (
    <aside className="kyc-side">
      <div className="pg"><i><Landmark size={16} /></i>Razorpay account setup</div>
      <div className="small">Activate payments for your booking app</div>
      <ol className="kyc-steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? 'done' : i === step ? 'on' : ''} onClick={() => onPick?.(i)} style={{ cursor: onPick ? 'pointer' : undefined }}>
            <span className="num">{i < step ? <Check size={13} /> : i + 1}</span>{s}
          </li>
        ))}
      </ol>
    </aside>
  );
}

const Sim = () => <div className="simnote"><AlertTriangle size={16} />Prototype: nothing is sent to Razorpay. In the real app this step is Razorpay's partner onboarding.</div>;

function Upload({ done, onClick, title, sub }: { done: boolean; onClick: () => void; title: string; sub: string }) {
  return (
    <button type="button" className={`upload ${done ? 'done' : ''}`} onClick={onClick}>
      {done ? <CheckCircle2 size={26} color="var(--success)" /> : <FileUp size={26} />}
      <span style={{ flex: 1 }}><b>{title}</b><div className="small muted">{done ? 'document.pdf · 1.2 MB · uploaded' : sub}</div></span>
      <span className="btn sm">{done ? 'Replace' : 'Upload'}</span>
    </button>
  );
}

function Review({ title, rows, onEdit }: { title: string; rows: [string, ReactNode][]; onEdit: () => void }) {
  return (
    <div className="card pad" style={{ marginBottom: 12, padding: 18 }}>
      <div className="row between" style={{ marginBottom: 8 }}><b>{title}</b><button className="linklike small" onClick={onEdit}>Edit</button></div>
      <dl className="kv">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
    </div>
  );
}
