import { useState } from 'react';
import { addDays, inr, niceDate, todayIso, uid, update, useDb, type PromoCode } from '@cowos/proto-shared';
import { Dialog, Field, Page, Switch, Tag } from '../ui';

export function Promos() {
  const db = useDb();
  const [draft, setDraft] = useState<PromoCode | null>(null);
  const fresh = (): PromoCode => ({ id: uid('pr'), code: '', kind: 'percent', value: 10, validTill: addDays(todayIso(), 30), usedCount: 0, active: true });
  const dup = draft && db.promos.some((p) => p.id !== draft.id && p.code.toLowerCase() === draft.code.toLowerCase());
  const bad = !draft || !/^[A-Za-z0-9]{3,20}$/.test(draft.code) || draft.value <= 0 || (draft.kind === 'percent' && draft.value > 100) || !!dup;

  return (
    <Page title="Discount codes" help={["Codes customers type at checkout to get money off, for example 10% off a first day pass.","Limit a code to some workspaces, some dates, a number of uses, or one customer.","Cowos takes no share. Every price and discount is your choice."]} sub="Codes are yours to set. Cowos takes no share of what you charge." feat="F10 discount codes, including codes for one customer (C25)"
      actions={<button className="btn primary" onClick={() => setDraft(fresh())}>New code</button>}>
      <div className="list">
        {db.promos.map((p) => (
          <div className="lrow click" key={p.id} onClick={() => setDraft(p)}>
            <div className="grow">
              <div className="t mono">{p.code}</div>
              <div className="s">{p.kind === 'percent' ? `${p.value}% off` : `${inr(p.value)} off`} · until {niceDate(p.validTill)} · used {p.usedCount}{p.maxUses ? ` of ${p.maxUses}` : ''}</div>
            </div>
            {p.forCustomerId && <Tag kind="info">Only {db.customers.find((c) => c.id === p.forCustomerId)?.name}</Tag>}
            <span onClick={(e) => e.stopPropagation()}><Switch on={p.active} onChange={(v) => update((d) => { d.promos.find((x) => x.id === p.id)!.active = v; })} label={`${p.code} active`} /></span>
          </div>
        ))}
      </div>
      {draft && (
        <Dialog title={db.promos.some((p) => p.id === draft.id) ? draft.code : 'New discount code'} onClose={() => setDraft(null)}>
          <Field label="Code" hint="Letters and numbers, 3 to 20" error={dup ? 'You already have this code' : undefined}><input type="text" className="mono" value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })} autoFocus /></Field>
          <div className="grid2">
            <Field label="Type"><select value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as PromoCode['kind'] })}><option value="percent">Percent off</option><option value="flat">Flat amount off (₹)</option></select></Field>
            <Field label="Value" error={draft.kind === 'percent' && draft.value > 100 ? 'Up to 100' : undefined}><input type="number" value={draft.value} onChange={(e) => setDraft({ ...draft, value: +e.target.value })} /></Field>
          </div>
          <div className="grid2">
            <Field label="Valid till"><input type="date" value={draft.validTill} onChange={(e) => setDraft({ ...draft, validTill: e.target.value })} /></Field>
            <Field label="Total uses allowed" hint="Blank means no limit"><input type="number" value={draft.maxUses ?? ''} onChange={(e) => setDraft({ ...draft, maxUses: e.target.value ? +e.target.value : undefined })} /></Field>
          </div>
          <Field label="Who can use it" hint="A code for one customer only works when that customer is signed in">
            <select value={draft.forCustomerId ?? ''} onChange={(e) => setDraft({ ...draft, forCustomerId: e.target.value || undefined })}>
              <option value="">Anyone</option>
              {db.customers.map((c) => <option key={c.id} value={c.id}>Only {c.name}</option>)}
            </select>
          </Field>
          <div className="row">
            <button className="btn primary" disabled={bad} onClick={() => { update((d) => { const i = d.promos.findIndex((x) => x.id === draft.id); if (i >= 0) d.promos[i] = draft; else d.promos.push(draft); }); setDraft(null); }}>Save</button>
            {db.promos.some((p) => p.id === draft.id) && <button className="btn danger" onClick={() => { update((d) => { d.promos = d.promos.filter((x) => x.id !== draft.id); }); setDraft(null); }}>Delete</button>}
          </div>
        </Dialog>
      )}
    </Page>
  );
}
