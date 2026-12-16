import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { addDays, inr, todayIso, useDb } from '@cowos/proto-shared';
import { Page, Tabs, useToast } from '../ui';

/** Reports (F11): revenue, occupancy, sources, GST. Computed live from the mock bookings. */
export function Reports() {
  const db = useDb();
  const toast = useToast();
  const [range, setRange] = useState('Last 30 days');
  const days = range === 'Last 7 days' ? 7 : range === 'Last 90 days' ? 90 : 30;

  const r = useMemo(() => {
    const from = addDays(todayIso(), -days);
    const bs = db.bookings.filter((b) => b.date >= from && b.status !== 'Cancelled');
    const revenue = bs.reduce((n, b) => n + b.amount, 0);
    const gst = bs.reduce((n, b) => n + b.gst, 0);
    const byProduct = db.products.map((p) => {
      const x = bs.filter((b) => b.productId === p.id);
      return { name: p.name, count: x.length, revenue: x.reduce((n, b) => n + b.amount, 0) };
    }).sort((a, b) => b.revenue - a.revenue);
    const bySource = ['Booking app', 'Walk-in', 'Phone'].map((s) => ({ s, n: bs.filter((b) => b.source === s).length }));
    const noShow = db.bookings.filter((b) => b.date >= from && b.status === 'No-show').length;
    const maxRev = Math.max(1, ...byProduct.map((p) => p.revenue));
    const maxSrc = Math.max(1, ...bySource.map((s) => s.n));
    return { bs, revenue, gst, byProduct, bySource, noShow, maxRev, maxSrc };
  }, [db.bookings, db.products, days]);

  function exportCsv() {
    const rows = [['Ref', 'Date', 'Workspace', 'Amount', 'GST', 'Status', 'Source'],
      ...r.bs.map((b) => [b.ref, b.date, db.products.find((p) => p.id === b.productId)?.name ?? '', b.amount, b.gst, b.status, b.source])];
    const url = URL.createObjectURL(new Blob([rows.map((x) => x.join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'cowos-report.csv'; a.click(); URL.revokeObjectURL(url);
    toast('Report downloaded.');
  }

  return (
    <Page title="Reports" help={["How your business is doing: income, busy days, which workspaces sell, and how many enquiries become bookings.","Download any report as a spreadsheet."]} sub="How your business is doing, worked out from your bookings." feat="F11 reports and exports"
      actions={<button className="btn" onClick={exportCsv}><Download size={16} /> Export CSV</button>}>
      <Tabs tabs={['Last 7 days', 'Last 30 days', 'Last 90 days']} value={range} onChange={setRange} />
      <div className="statrow">
        <div className="stat"><div className="v money">{inr(r.revenue)}</div><div className="k">booked, before GST</div></div>
        <div className="stat"><div className="v money">{inr(r.gst)}</div><div className="k">GST collected</div></div>
        <div className="stat"><div className="v">{r.bs.length}</div><div className="k">bookings</div></div>
        <div className="stat"><div className="v">{r.noShow}</div><div className="k">no-shows</div></div>
      </div>
      <div className="grid2">
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Revenue by workspace</h3>
          {r.byProduct.map((p) => (
            <div key={p.name} style={{ margin: '10px 0' }}>
              <div className="row" style={{ justifyContent: 'space-between' }}><span>{p.name}</span><span className="money">{inr(p.revenue)} · {p.count}</span></div>
              <div className="progress" style={{ display: 'block', width: '100%' }}><i style={{ width: `${(p.revenue / r.maxRev) * 100}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Where bookings come from</h3>
          {r.bySource.map((s) => (
            <div key={s.s} style={{ margin: '10px 0' }}>
              <div className="row" style={{ justifyContent: 'space-between' }}><span>{s.s}</span><span>{s.n}</span></div>
              <div className="progress" style={{ display: 'block', width: '100%' }}><i style={{ width: `${(s.n / r.maxSrc) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}
