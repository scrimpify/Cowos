import { useState } from 'react';
import { inr, niceDate, update, useDb } from '@cowos/proto-shared';
import { Empty, Page, Sheet, Tag } from '../ui';

export function Customers() {
  const db = useDb();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const rows = db.customers.filter((c) => !q || [c.name, c.phone, c.email, c.company ?? ''].some((v) => v.toLowerCase().includes(q.toLowerCase())));
  const c = db.customers.find((x) => x.id === open);
  const spent = (id: string) => db.bookings.filter((b) => b.customerId === id && b.status !== 'Cancelled').reduce((s, b) => s + b.amount + b.gst, 0);
  return (
    <Page title="Customers" sub="Everyone who has booked or enquired." feat="F07 customers">
      <div className="field" style={{ maxWidth: 360 }}><input type="search" placeholder="Search name, phone, email or company" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" /></div>
      <div className="list">
        {rows.length === 0 && <Empty>No customers match.</Empty>}
        {rows.map((x) => (
          <div className="lrow click" key={x.id} onClick={() => setOpen(x.id)}>
            <div className="grow"><div className="t">{x.name}</div><div className="s">{x.company ? `${x.company} · ` : ''}{x.phone}</div></div>
            <span className="small muted">{db.bookings.filter((b) => b.customerId === x.id).length} bookings</span>
            <span className="money">{inr(spent(x.id))}</span>
          </div>
        ))}
      </div>
      {c && (
        <Sheet title={c.name} onClose={() => setOpen(null)}>
          <p className="muted" style={{ margin: 0 }}>{c.phone} · {c.email || 'no email'}</p>
          <p className="muted small">Customer since {niceDate(c.joined)}{c.company ? ` · ${c.company}` : ''}</p>
          <div className="field"><label>Notes (staff only)</label><textarea value={c.notes} onChange={(e) => update((d) => { d.customers.find((x) => x.id === c.id)!.notes = e.target.value; })} /></div>
          <h3>Bookings</h3>
          {db.bookings.filter((b) => b.customerId === c.id).map((b) => (
            <div key={b.id} className="row between small" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span>{niceDate(b.date)} · {db.products.find((p) => p.id === b.productId)?.name}</span><Tag kind={b.status === 'Cancelled' ? 'bad' : 'info'}>{b.status}</Tag>
            </div>
          ))}
          <h3 style={{ marginTop: 16 }}>Promo codes for this customer</h3>
          {db.promos.filter((p) => p.forCustomerId === c.id).map((p) => <div key={p.id} className="small"><span className="mono">{p.code}</span> · {p.kind === 'percent' ? `${p.value}%` : inr(p.value)} off</div>)}
          {!db.promos.some((p) => p.forCustomerId === c.id) && <p className="muted small">None. Create one in Promo codes.</p>}
        </Sheet>
      )}
    </Page>
  );
}
