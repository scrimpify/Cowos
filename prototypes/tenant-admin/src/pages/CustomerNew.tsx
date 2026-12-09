import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { audit, todayIso, uid, update, useDb, validIndianPhone } from '@cowos/proto-shared';
import { Field, Page, useToast } from '../ui';

/** Add or edit a customer (FR-TA-110). Same form for both: /customers/new and the Edit button on the profile. */
export function CustomerForm({ editId }: { editId?: string }) {
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const cur = db.customers.find((c) => c.id === editId);
  const [name, setName] = useState(cur?.name ?? '');
  const [phone, setPhone] = useState(cur?.phone ?? '');
  const [email, setEmail] = useState(cur?.email ?? '');
  const [companyId, setCompanyId] = useState(cur?.companyId ?? '');
  const [notes, setNotes] = useState(cur?.notes ?? '');
  const [marketing, setMarketing] = useState(cur?.consent.marketing ?? false);
  const [whatsapp, setWhatsapp] = useState(cur?.consent.whatsapp ?? true);
  const [touched, setTouched] = useState(false);

  const tail = (p: string) => p.replace(/\D/g, '').slice(-10);
  const dup = phone.replace(/\D/g, '').length >= 10 ? db.customers.find((c) => c.id !== editId && !c.erased && tail(c.phone) === tail(phone)) : undefined;
  const emailOk = !email || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const errs = {
    name: name.trim().length < 2 ? 'Enter their name.' : '',
    phone: !validIndianPhone(phone) ? 'Enter a 10-digit Indian mobile number.' : dup ? 'A customer with this number exists.' : '',
    email: emailOk ? '' : 'Enter a valid email.',
  };
  const ok = !errs.name && !errs.phone && !errs.email;

  function save() {
    setTouched(true);
    if (!ok) return;
    const company = db.companies.find((c) => c.id === companyId);
    const id = editId ?? uid('c');
    update((d) => {
      if (editId) {
        const c = d.customers.find((x) => x.id === editId)!;
        Object.assign(c, { name: name.trim(), phone: phone.trim(), email: email.trim(), companyId: companyId || undefined, company: company?.name, notes });
        if (c.consent.marketing !== marketing || c.consent.whatsapp !== whatsapp) c.consent = { marketing, whatsapp, at: todayIso(), via: 'Changed by staff' };
        audit(d, 'Staff', `Edited customer ${c.name}`);
      } else {
        d.customers.push({ id, name: name.trim(), phone: phone.trim(), email: email.trim(), companyId: companyId || undefined, company: company?.name, joined: todayIso(), notes, consent: { marketing, whatsapp, at: todayIso(), via: 'Added by staff' } });
        audit(d, 'Staff', `Added customer ${name.trim()}`);
      }
    });
    toast(editId ? 'Details saved.' : `${name.trim()} added.`);
    nav(`/customers/${id}`);
  }

  return (
    <Page title={editId ? 'Edit customer' : 'Add customer'} sub={editId ? cur?.name : 'For someone who has not booked online yet.'} feat="F08 customer record and consent (FR-TA-110)"
      actions={<Link className="btn" to={editId ? `/customers/${editId}` : '/customers'}>Cancel</Link>}>
      <div className="card" style={{ padding: 20, maxWidth: 640 }}>
        <Field label="Full name" error={touched ? errs.name : undefined}><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
        <Field label="Mobile number" hint="Used for the desk pass and WhatsApp" error={touched || phone ? errs.phone : undefined}><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        {dup && <p className="small" style={{ marginTop: -8 }}>That is <Link to={`/customers/${dup.id}`}>{dup.name}</Link>. Open their profile instead.</p>}
        <Field label="Email (optional)" error={touched ? errs.email : undefined}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Company (optional)" hint="Their bookings can bill to the company."><select value={companyId} onChange={(e) => setCompanyId(e.target.value)}><option value="">No company</option>{db.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Notes (staff only)"><textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        <h3 style={{ margin: '16px 0 8px' }}>Consent</h3>
        <label className="row" style={{ gap: 8, marginBottom: 6 }}><input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} /> OK to send booking messages on WhatsApp</label>
        <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> Asked and agreed to offers and news</label>
        <p className="hint">Only tick these if the customer said yes. The date and who recorded it are kept.</p>
        <div className="row" style={{ marginTop: 16 }}><button className="btn primary" onClick={save}>{editId ? 'Save changes' : 'Add customer'}</button></div>
      </div>
    </Page>
  );
}

export function CustomerNew() { return <CustomerForm />; }
export function CustomerEdit() { const { id } = useParams(); return <CustomerForm editId={id} />; }
