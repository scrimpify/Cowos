import { useState } from 'react';
import { inr, uid, update, useDb, type Product, type ProductType } from '@cowos/proto-shared';
import { Dialog, Field, Page, Tabs, Tag, useToast } from '../ui';

const TYPES: ProductType[] = ['Hot desk', 'Dedicated desk', 'Private cabin', 'Meeting room', 'Event space', 'Virtual office'];

function from(p: Product, seatTypes: { id: string }[]) {
  const all = [p.prices.hour, p.prices.day, p.prices.month, ...seatTypes.flatMap((t) => [p.typePrices[t.id]?.day, p.typePrices[t.id]?.month])].filter((x): x is number => !!x);
  if (!all.length) return 'No price yet';
  const unit = p.prices.day ? '/day' : p.prices.hour ? '/hour' : '/month';
  const base = p.prices.day ? [p.prices.day, ...seatTypes.map((t) => p.typePrices[t.id]?.day).filter((x): x is number => !!x)] : p.prices.hour ? [p.prices.hour] : [p.prices.month!];
  return `from ${inr(Math.min(...base))}${unit}`;
}

export function Products() {
  const db = useDb();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const seatsFor = (p: Product) => (db.maps.flatMap((m) => m.publishedCells ?? []).filter((c) => c.productId === p.id && c.label && (c.kind === 'desk' || c.blockId === c.label)).length);
  return (
    <Page title="Products and prices" sub="What customers can book, and what it costs." feat="F05 products, pricing and seat types (FR-TA-061 to 068j)"
      actions={<button className="btn primary" onClick={() => setAdding(true)}>Add product</button>}>
      <div className="list">
        {db.products.map((p) => (
          <div className="lrow click" key={p.id} onClick={() => setEditing(p.id)}>
            <div className="grow">
              <div className="t">{p.name}</div>
              <div className="s">{p.type} · {p.mode} · {seatsFor(p) ? `${seatsFor(p)} on the map` : `capacity ${p.capacity}`}</div>
            </div>
            <span className="money">{from(p, db.seatTypes)}</span>
            <Tag kind={p.visibility === 'Public' ? 'ok' : 'warn'}>{p.visibility}</Tag>
          </div>
        ))}
      </div>
      {editing && <Editor id={editing} onClose={() => setEditing(null)} />}
      {adding && <AddProduct onClose={() => setAdding(false)} onAdded={(id) => { setAdding(false); setEditing(id); }} />}
    </Page>
  );
}

function AddProduct({ onClose, onAdded }: { onClose: () => void; onAdded: (id: string) => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<ProductType>('Hot desk');
  return (
    <Dialog title="Add a product" onClose={onClose}>
      <Field label="Name" error={name.length === 1 ? 'A little longer' : undefined}><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
      <Field label="Type"><select value={type} onChange={(e) => setType(e.target.value as ProductType)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
      <div className="row"><button className="btn primary" disabled={name.trim().length < 2} onClick={() => {
        const id = uid('p');
        update((d) => { d.products.push({ id, locationId: d.locations[0].id, name, type, description: '', mode: type === 'Virtual office' ? 'Enquire' : 'Instant', visibility: 'Hidden', seatChoice: 'Off', capacity: 1, prices: {}, typePrices: {}, gstIncluded: false, gstRate: 18, policyId: d.policies[0].id }); });
        onAdded(id);
      }}>Add</button><button className="btn" onClick={onClose}>Cancel</button></div>
    </Dialog>
  );
}

function Editor({ id, onClose }: { id: string; onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const p = db.products.find((x) => x.id === id)!;
  const [tab, setTab] = useState('Details');
  const set = (fn: (p: Product) => void) => update((d) => fn(d.products.find((x) => x.id === id)!));
  const num = (v: string) => (v === '' ? undefined : Math.max(0, +v));
  const seatCount = db.maps.flatMap((m) => m.cells).filter((c) => c.kind === 'desk' && c.productId === id && !c.outOfService).length;
  const isDesk = p.type === 'Hot desk' || p.type === 'Dedicated desk';

  return (
    <Dialog title={p.name} onClose={onClose}>
      <Tabs tabs={['Details', 'Prices', ...(isDesk ? ['By seat type'] : []), 'Policy']} value={tab} onChange={setTab} />
      {tab === 'Details' && (
        <>
          <Field label="Name"><input type="text" value={p.name} onChange={(e) => set((x) => { x.name = e.target.value; })} /></Field>
          <Field label="Description"><textarea value={p.description} onChange={(e) => set((x) => { x.description = e.target.value; })} /></Field>
          <div className="grid2">
            <Field label="Booking mode" hint="Instant confirms at once; Request waits for your approval; Enquire is a lead"><select value={p.mode} onChange={(e) => set((x) => { x.mode = e.target.value as Product['mode']; })}><option>Instant</option><option>Request</option><option>Enquire</option></select></Field>
            <Field label="Visibility"><select value={p.visibility} onChange={(e) => set((x) => { x.visibility = e.target.value as Product['visibility']; })}><option>Public</option><option>Members only</option><option>Hidden</option></select></Field>
          </div>
          {p.type === 'Hot desk' && (
            <>
              <Field label="Seat choice" hint={seatCount ? 'Off is a plain pool; Optional lets customers pick; Required forces a pick' : 'Assign seats on a map to turn this on'}>
                <select value={p.seatChoice} disabled={!seatCount} onChange={(e) => set((x) => { x.seatChoice = e.target.value as Product['seatChoice']; })}><option>Off</option><option>Optional</option><option>Required</option></select>
              </Field>
              <Field label="Capacity per day" hint={seatCount ? `${seatCount} active seats on the map. Can't be typed.` : undefined}>
                <input type="number" value={seatCount || p.capacity} disabled={!!seatCount} onChange={(e) => set((x) => { x.capacity = +e.target.value; })} />
              </Field>
            </>
          )}
          {!isDesk && <Field label="Units / capacity"><input type="number" value={p.capacity} onChange={(e) => set((x) => { x.capacity = +e.target.value; })} /></Field>}
        </>
      )}
      {tab === 'Prices' && (
        <>
          <div className="grid2">
            {(['hour', 'halfDay', 'day', 'week', 'month'] as const).map((k) => (
              <Field key={k} label={`Per ${k === 'halfDay' ? 'half day' : k} (₹)`}>
                <input type="number" min={0} value={p.prices[k] ?? ''} onChange={(e) => set((x) => { x.prices[k] = num(e.target.value); })} />
              </Field>
            ))}
          </div>
          <div className="grid2">
            <Field label="GST rate (%)"><input type="number" value={p.gstRate} onChange={(e) => set((x) => { x.gstRate = +e.target.value; })} /></Field>
            <Field label="Prices include GST"><select value={p.gstIncluded ? 'in' : 'ex'} onChange={(e) => set((x) => { x.gstIncluded = e.target.value === 'in'; })}><option value="ex">No, GST is added</option><option value="in">Yes, GST included</option></select></Field>
          </div>
          <p className="hint">Customers see: <b className="money">{p.prices.day ? inr(p.prices.day) : '—'}</b> {p.gstIncluded ? 'incl. GST' : '+ GST'}. A price change applies to new bookings only; paid bookings keep their price.</p>
        </>
      )}
      {tab === 'By seat type' && (
        <>
          <p className="muted small">Price per seat type. A blank price uses the product's price (lookup order: unit, then seat type, then product).</p>
          <table>
            <thead><tr><th>Seat type</th><th className="num">Per day (₹)</th><th className="num">Per month (₹)</th></tr></thead>
            <tbody>
              {db.seatTypes.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  {(['day', 'month'] as const).map((k) => (
                    <td key={k}><input type="number" aria-label={`${t.name} per ${k}`} placeholder={String(p.prices[k] ?? '')} value={p.typePrices[t.id]?.[k] ?? ''} onChange={(e) => set((x) => { x.typePrices[t.id] = { ...x.typePrices[t.id], [k]: num(e.target.value) }; })} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {tab === 'Policy' && (
        <>
          <Field label="Cancellation policy"><select value={p.policyId} onChange={(e) => set((x) => { x.policyId = e.target.value; })}>{db.policies.map((pol) => <option key={pol.id} value={pol.id}>{pol.name}</option>)}</select></Field>
          <div className="panel">
            <h3>What customers read</h3>
            {db.policies.find((x) => x.id === p.policyId)!.tiers.map((t, i) => (
              <div key={i} className="small">{t.hoursBefore > 0 ? `${t.refundPct}% refund if you cancel at least ${t.hoursBefore >= 48 ? `${t.hoursBefore / 24} days` : `${t.hoursBefore} hours`} before` : `${t.refundPct}% refund after that`}</div>
            ))}
          </div>
        </>
      )}
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn primary" onClick={() => { toast('Saved'); onClose(); }}>Done</button>
        <button className="btn danger" onClick={() => { if (confirm(`Delete ${p.name}?`)) { update((d) => { d.products = d.products.filter((x) => x.id !== id); }); onClose(); } }}>Delete</button>
      </div>
    </Dialog>
  );
}
