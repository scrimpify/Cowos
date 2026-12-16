import { useState } from 'react';
import { Check, Minus, ShieldCheck } from 'lucide-react';
import { audit, niceDate, uid, update, useDb, type Staff } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Switch, Tabs, Tag, useToast } from '../ui';
import { useLocationId } from '../loc';

const ROLES: Staff['role'][] = ['Owner', 'Manager', 'Front desk'];

/** What each role can do (F12 US-1.6, F07 US-8.x). Owner always has everything. */
const MATRIX: { what: string; owner: boolean; manager: boolean; desk: boolean }[] = [
  { what: 'See Today, check people in, take walk-ins', owner: true, manager: true, desk: true },
  { what: 'Create and cancel bookings for customers', owner: true, manager: true, desk: true },
  { what: 'Mark a booking complimentary (with a reason)', owner: true, manager: true, desk: false },
  { what: 'Change workspaces, prices, seat maps and rules', owner: true, manager: true, desk: false },
  { what: 'Issue refunds and credit notes', owner: true, manager: true, desk: false },
  { what: 'Edit and publish the website and booking app', owner: true, manager: true, desk: false },
  { what: 'See reports and payments', owner: true, manager: true, desk: false },
  { what: 'Invite, change or deactivate staff', owner: true, manager: false, desk: false },
  { what: 'Change the Owner or transfer ownership', owner: true, manager: false, desk: false },
  { what: 'Let Cowos support look at your account', owner: true, manager: false, desk: false },
];

function Mark({ on }: { on: boolean }) {
  return on ? <Check size={18} color="var(--success)" aria-label="Allowed" /> : <Minus size={18} color="var(--muted)" aria-label="Not allowed" />;
}

export function Team() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Staff');
  const [inv, setInv] = useState(false);
  const [xfer, setXfer] = useState(false);
  const [xTo, setXTo] = useState('');
  const [xCode, setXCode] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Staff['role']>('Front desk');
  const here = useLocationId();
  const [locs, setLocs] = useState<string[]>([here]);
  const okEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const owner = db.staff.find((s) => s.role === 'Owner');
  const candidates = db.staff.filter((s) => s.role !== 'Owner' && s.active && !s.invited);

  function invite() {
    update((d) => {
      d.staff.push({ id: uid('s'), name, email, phone: phone || undefined, role, locationIds: locs, invited: true, active: true });
      audit(d, 'Staff', `Invited ${name} as ${role}`);
    });
    setInv(false); setName(''); setEmail(''); setPhone(''); setLocs([here]);
    toast('Invite sent. It expires in 7 days.');
  }
  function setRoleOf(s: Staff, r: Staff['role']) {
    update((d) => { d.staff.find((x) => x.id === s.id)!.role = r; audit(d, 'Staff', `Changed role for ${s.name}`, s.role, r); });
  }
  function toggleLoc(s: Staff, id: string) {
    update((d) => {
      const x = d.staff.find((y) => y.id === s.id)!;
      const next = x.locationIds.includes(id) ? x.locationIds.filter((l) => l !== id) : [...x.locationIds, id];
      if (next.length) x.locationIds = next;
    });
  }
  function setActive(s: Staff, active: boolean) {
    update((d) => { d.staff.find((x) => x.id === s.id)!.active = active; audit(d, 'Staff', `${active ? 'Reactivated' : 'Deactivated'} ${s.name}`); });
    toast(active ? `${s.name} can sign in again.` : `${s.name} is signed out and cannot sign in.`);
  }
  function transfer() {
    const to = db.staff.find((s) => s.id === xTo)!;
    update((d) => {
      d.staff.forEach((s) => { if (s.id === to.id) s.role = 'Owner'; else if (s.role === 'Owner') s.role = 'Manager'; });
      audit(d, 'Staff', `Transferred ownership to ${to.name}`, owner?.name, to.name);
    });
    setXfer(false); setXTo(''); setXCode('');
    toast(`${to.name} is now the Owner. There is exactly one Owner.`);
  }

  return (
    <Page title="Team" help={["Add the people who work with you and choose what each one can do: Owner, Manager or Front desk.","Choose which messages customers and staff get, and when.","The activity log shows who changed what, and when."]} sub="Who can do what, what customers and staff are told, and what changed." feat="F12 staff, roles and audit log (US-1.6, FR-TA-172, FR-TA-178), F11 notification settings (US-8.8)"
      actions={tab === 'Staff' ? <><button className="btn" onClick={() => setXfer(true)} disabled={!candidates.length}>Transfer ownership</button><button className="btn primary" onClick={() => setInv(true)}>Invite staff</button></> : undefined}>
      <Tabs tabs={['Staff', 'Roles and access', 'Audit log', 'Notifications']} value={tab} onChange={setTab} />

      {tab === 'Staff' && (
        <>
          <div className="list">
            {db.staff.map((s) => (
              <div className="lrow" key={s.id} style={{ flexWrap: 'wrap', opacity: s.active ? 1 : 0.6 }}>
                <div className="grow" style={{ minWidth: 200 }}>
                  <div className="t">{s.name} {!s.active ? <Tag kind="bad">Deactivated</Tag> : s.invited ? <Tag kind="warn">Invite sent</Tag> : <Tag kind="ok">Active</Tag>}</div>
                  <div className="s">{s.email}{s.phone ? ` · ${s.phone}` : ''}</div>
                </div>
                <div className="row small" style={{ gap: 10 }} aria-label={`Locations for ${s.name}`}>
                  {db.locations.map((l) => (
                    <label key={l.id} className="row" style={{ gap: 6 }}>
                      <input type="checkbox" checked={s.locationIds.includes(l.id)} disabled={s.role === 'Owner'} onChange={() => toggleLoc(s, l.id)} /> {l.name}
                    </label>
                  ))}
                </div>
                {s.role === 'Owner' ? <Tag>Owner</Tag> : (
                  <select aria-label={`Role for ${s.name}`} value={s.role} style={{ width: 150, minHeight: 36 }} onChange={(e) => setRoleOf(s, e.target.value as Staff['role'])}>
                    <option>Manager</option><option>Front desk</option>
                  </select>
                )}
                {s.role !== 'Owner' && (
                  <>
                    {s.invited && <button className="btn sm" onClick={() => toast(`New invite sent to ${s.email}. The old link no longer works.`)}>Resend invite</button>}
                    {s.active
                      ? <button className="btn sm danger" onClick={() => setActive(s, false)}>Deactivate</button>
                      : <button className="btn sm" onClick={() => setActive(s, true)}>Reactivate</button>}
                  </>
                )}
              </div>
            ))}
          </div>
          <p className="hint">An invitation lasts 7 days and works once. A deactivated person is signed out and cannot sign in, and their history stays. Managers cannot change the Owner or transfer ownership.</p>
        </>
      )}

      {tab === 'Roles and access' && (
        <div className="list">
          <div className="lrow"><div className="grow label">What they can do</div><span style={{ width: 80, textAlign: 'center' }} className="label">Owner</span><span style={{ width: 80, textAlign: 'center' }} className="label">Manager</span><span style={{ width: 90, textAlign: 'center' }} className="label">Front desk</span></div>
          {MATRIX.map((m) => (
            <div className="lrow" key={m.what}>
              <div className="grow t">{m.what}</div>
              <span style={{ width: 80, display: 'grid', placeItems: 'center' }}><Mark on={m.owner} /></span>
              <span style={{ width: 80, display: 'grid', placeItems: 'center' }}><Mark on={m.manager} /></span>
              <span style={{ width: 90, display: 'grid', placeItems: 'center' }}><Mark on={m.desk} /></span>
            </div>
          ))}
          <p className="hint" style={{ margin: 12 }}><ShieldCheck size={14} style={{ verticalAlign: -2 }} /> There is always exactly one Owner. Roles are fixed at launch. Custom roles are not planned.</p>
        </div>
      )}

      {tab === 'Audit log' && (
        db.audit.length === 0 ? <Empty>Nothing has changed yet.</Empty> : (
          <div className="list">
            {db.audit.map((a) => (
              <div className="lrow" key={a.id}>
                <div className="grow">
                  <div className="t">{a.text}</div>
                  <div className="s">{a.actor} · {niceDate(a.at.slice(0, 10))} {a.at.slice(11)}{a.before || a.after ? <> · {a.before && <s>{a.before}</s>}{a.before && a.after ? ' → ' : ''}{a.after}</> : null}</div>
                </div>
                <Tag>{a.area}</Tag>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'Notifications' && (
        <>
          <div className="list">
            <div className="lrow"><div className="grow label">Event</div><span style={{ width: 70 }} className="label">Email</span><span style={{ width: 70 }} className="label">WhatsApp</span><span style={{ width: 70 }} className="label">SMS</span></div>
            {db.notifications.map((n) => (
              <div className="lrow" key={n.id}>
                <div className="grow t">{n.event}</div>
                {(['email', 'whatsapp', 'sms'] as const).map((k) => (
                  <span key={k} style={{ width: 70 }}><Switch on={n[k]} label={`${n.event} by ${k}`} onChange={(v) => { update((d) => { d.notifications.find((x) => x.id === n.id)![k] = v; }); }} /></span>
                ))}
              </div>
            ))}
          </div>
          <p className="hint">WhatsApp and SMS beyond what your plan includes each month are billed as lines on your Cowos invoice.</p>
        </>
      )}

      {inv && (
        <Dialog title="Invite staff" onClose={() => setInv(false)}>
          <Field label="Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
          <Field label="Email" error={email && !okEmail ? 'Enter a valid email' : undefined}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Phone (optional)" hint="Used to send the invite on WhatsApp too."><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Field label="Role" hint="Front desk checks people in and takes walk-ins. Managers also change inventory and publish."><select value={role} onChange={(e) => setRole(e.target.value as Staff['role'])}><option>Front desk</option><option>Manager</option></select></Field>
          <Field label="Locations they can see">
            {db.locations.map((l) => (
              <label key={l.id} className="row" style={{ gap: 8 }}>
                <input type="checkbox" checked={locs.includes(l.id)} onChange={() => setLocs((c) => c.includes(l.id) ? (c.length > 1 ? c.filter((x) => x !== l.id) : c) : [...c, l.id])} /> {l.name}
              </label>
            ))}
          </Field>
          <button className="btn primary" disabled={!okEmail || !name.trim()} onClick={invite}>Send invite</button>
        </Dialog>
      )}

      {xfer && (
        <Dialog title="Transfer ownership" onClose={() => setXfer(false)}>
          <p className="muted">There is exactly one Owner. {owner?.name} becomes a Manager. The new Owner must pass re-verification first.</p>
          <Field label="New Owner"><select value={xTo} onChange={(e) => setXTo(e.target.value)}><option value="">Choose someone</option>{candidates.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}</select></Field>
          <Field label="Verification code" hint="Prototype: a code is sent to the new Owner. Enter 123456."><input inputMode="numeric" maxLength={6} value={xCode} onChange={(e) => setXCode(e.target.value.replace(/\D/g, ''))} /></Field>
          <button className="btn primary" disabled={!xTo || xCode !== '123456'} onClick={transfer}>Transfer ownership</button>
        </Dialog>
      )}
    </Page>
  );
}
