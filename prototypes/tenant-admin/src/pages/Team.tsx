import { useState } from 'react';
import { uid, update, useDb, type Staff } from '@cowos/proto-shared';
import { Dialog, Field, Page, Switch, Tabs, Tag, useToast } from '../ui';

export function Team() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Staff');
  const [inv, setInv] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Staff['role']>('Front desk');
  const okEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  return (
    <Page title="Staff and notifications" sub="Who can do what, and what customers and staff are told." feat="F12 staff (US-1.6), F11 notification settings (US-8.8)"
      actions={tab === 'Staff' ? <button className="btn primary" onClick={() => setInv(true)}>Invite staff</button> : undefined}>
      <Tabs tabs={['Staff', 'Notifications']} value={tab} onChange={setTab} />
      {tab === 'Staff' && (
        <div className="list">
          {db.staff.map((s) => (
            <div className="lrow" key={s.id}>
              <div className="grow"><div className="t">{s.name}</div><div className="s">{s.email}{s.invited ? ' · invite sent' : ''}</div></div>
              {s.role === 'Owner' ? <Tag>Owner</Tag> : (
                <select aria-label={`Role for ${s.name}`} value={s.role} style={{ width: 150, minHeight: 36 }} onChange={(e) => update((d) => { d.staff.find((x) => x.id === s.id)!.role = e.target.value as Staff['role']; })}><option>Manager</option><option>Front desk</option></select>
              )}
              {s.role !== 'Owner' && <button className="btn sm danger" onClick={() => update((d) => { d.staff = d.staff.filter((x) => x.id !== s.id); })}>Remove</button>}
            </div>
          ))}
        </div>
      )}
      {tab === 'Notifications' && (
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
      )}
      {tab === 'Notifications' && <p className="hint">WhatsApp and SMS beyond your monthly allowance are billed as lines on your SSPL invoice.</p>}
      {inv && (
        <Dialog title="Invite staff" onClose={() => setInv(false)}>
          <Field label="Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
          <Field label="Email" error={email && !okEmail ? 'Enter a valid email' : undefined}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Role" hint="Front desk can check people in and take walk-ins. Managers also change inventory."><select value={role} onChange={(e) => setRole(e.target.value as Staff['role'])}><option>Front desk</option><option>Manager</option></select></Field>
          <button className="btn primary" disabled={!okEmail || !name.trim()} onClick={() => { update((d) => { d.staff.push({ id: uid('s'), name, email, role, locationIds: [d.locations[0].id], invited: true }); }); setInv(false); setName(''); setEmail(''); toast('Invite sent'); }}>Send invite</button>
        </Dialog>
      )}
    </Page>
  );
}
