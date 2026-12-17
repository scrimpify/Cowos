import { useState } from 'react';
import { inr, niceDate, packSaving, passesLeft, todayIso, uid, update, useDb, type PassPack } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Switch, Tag } from '../ui';

/**
 * C40: day-pass packs. The tenant sets what a pack holds, its price and how long it lasts; customers buy them in the
 * booking app and use one pass a day at checkout. Below, every pack sold with what is left.
 */
export function Packs() {
  const db = useDb();
  const [draft, setDraft] = useState<PassPack | null>(null);
  const dayProducts = db.products.filter((p) => p.prices.day != null && p.visibility !== 'Hidden' && (p.type === 'Hot desk' || p.type === 'Dedicated desk'));
  const fresh = (): PassPack => ({ id: uid('pk'), name: '10 day passes', productId: dayProducts[0]?.id ?? '', passes: 10, price: 0, validDays: 60, active: true });
  const bad = !draft || draft.name.trim().length < 3 || draft.passes < 2 || draft.passes > 50 || draft.price <= 0 || draft.validDays < 7 || !draft.productId;
  const sold = [...db.packPurchases].sort((a, b) => b.bought.localeCompare(a.bought));
  const s = draft && draft.productId && draft.price > 0 ? packSaving(db, draft) : undefined;

  return (
    <Page title="Day-pass packs" sub="Sell day passes in a bundle for people who come in often."
      help={['A pack is a number of day passes at a lower price, used within a number of days, for example 10 passes in 60 days.', 'Customers buy a pack in the booking app and pick "Use 1 day pass" at checkout. You get the money when they buy, with one GST invoice for the pack.', 'A pass comes back if the customer cancels before the free-cancellation time. Packs are not refundable once bought.']}
      actions={<button className="btn primary" disabled={!dayProducts.length} onClick={() => setDraft(fresh())}>New pack</button>}>
      <div className="list">
        {db.passPacks.length === 0 && <Empty>No packs yet. Add one to reward your regulars.</Empty>}
        {db.passPacks.map((k) => {
          const v = packSaving(db, k);
          const n = db.packPurchases.filter((pp) => pp.packId === k.id).length;
          return (
            <div className="lrow click" key={k.id} onClick={() => setDraft(k)}>
              <div className="grow">
                <div className="t">{k.name} · {inr(k.price)}</div>
                <div className="s">{db.products.find((p) => p.id === k.productId)?.name} · {inr(v.perPass)} a pass instead of {inr(v.dayPrice)}{v.pct ? ` (${v.pct}% off)` : ''} · use within {k.validDays} days · {n} sold</div>
              </div>
              <span onClick={(e) => e.stopPropagation()}><Switch on={k.active} onChange={(on) => update((d) => { d.passPacks.find((x) => x.id === k.id)!.active = on; })} label={`${k.name} on sale`} /></span>
            </div>
          );
        })}
      </div>

      <h2 style={{ marginTop: 28 }}>Packs customers have</h2>
      <div className="list">
        {sold.length === 0 && <Empty>None sold yet.</Empty>}
        {sold.map((pp) => {
          const c = db.customers.find((x) => x.id === pp.customerId);
          const k = db.passPacks.find((x) => x.id === pp.packId);
          const left = passesLeft(pp);
          const over = pp.expires < todayIso();
          return (
            <div className="lrow" key={pp.id}>
              <div className="grow">
                <div className="t">{c?.name ?? 'Customer'}</div>
                <div className="s">{k?.name} · bought {niceDate(pp.bought)} · {over ? `ended ${niceDate(pp.expires)}` : `use by ${niceDate(pp.expires)}`}</div>
              </div>
              <Tag kind={over || !left ? undefined : left <= 2 ? 'warn' : 'ok'}>{left} of {pp.passes} left</Tag>
            </div>
          );
        })}
      </div>

      {draft && (
        <Dialog title={db.passPacks.some((k) => k.id === draft.id) ? draft.name : 'New day-pass pack'} onClose={() => setDraft(null)}>
          <Field label="Name customers see" hint="For example 10 day passes"><input type="text" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} autoFocus /></Field>
          <Field label="Passes are for">
            <select value={draft.productId} onChange={(e) => setDraft({ ...draft, productId: e.target.value })}>
              {dayProducts.map((p) => <option key={p.id} value={p.id}>{p.name} · {db.locations.find((l) => l.id === p.locationId)?.name}</option>)}
            </select>
          </Field>
          <div className="grid2">
            <Field label="Passes in the pack" error={draft.passes < 2 || draft.passes > 50 ? '2 to 50' : undefined}><input type="number" min={2} max={50} value={draft.passes} onChange={(e) => setDraft({ ...draft, passes: +e.target.value })} /></Field>
            <Field label="Use within (days)" error={draft.validDays < 7 ? 'At least 7 days' : undefined}><input type="number" min={7} value={draft.validDays} onChange={(e) => setDraft({ ...draft, validDays: +e.target.value })} /></Field>
          </div>
          <Field label="Price, including GST (₹)" hint={s ? `${inr(s.perPass)} a pass. A day pass on its own is ${inr(s.dayPrice)}${s.pct ? `, so customers save ${s.pct}%` : ''}.` : 'What the customer pays for the whole pack'}>
            <input type="number" min={1} value={draft.price || ''} onChange={(e) => setDraft({ ...draft, price: +e.target.value })} />
          </Field>
          <p className="hint">A price change applies to new packs only. Packs already bought keep their passes and end date.</p>
          <div className="row">
            <button className="btn primary" disabled={bad} onClick={() => { update((d) => { const i = d.passPacks.findIndex((x) => x.id === draft.id); if (i >= 0) d.passPacks[i] = draft; else d.passPacks.push(draft); }); setDraft(null); }}>Save</button>
            {db.passPacks.some((k) => k.id === draft.id) && !db.packPurchases.some((pp) => pp.packId === draft.id) && <button className="btn danger" onClick={() => { update((d) => { d.passPacks = d.passPacks.filter((x) => x.id !== draft.id); }); setDraft(null); }}>Delete</button>}
          </div>
        </Dialog>
      )}
    </Page>
  );
}
