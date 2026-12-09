import { useState } from 'react';
import { update, useDb, type Enquiry } from '@cowos/proto-shared';
import { Empty, Page, Tabs, Tag } from '../ui';

const STATUSES: Enquiry['status'][] = ['New', 'Contacted', 'Tour booked', 'Won', 'Lost'];

export function Enquiries() {
  const db = useDb();
  const [tab, setTab] = useState('All');
  const rows = db.enquiries.filter((e) => tab === 'All' || e.status === tab).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <Page title="Enquiries" sub="Tours, requests to book and questions from your website and booking app." feat="F08 Enquiries list (US-7.4)">
      <Tabs tabs={['All', ...STATUSES]} value={tab} onChange={setTab} />
      <div className="list">
        {rows.length === 0 && <Empty>Nothing here.</Empty>}
        {rows.map((e) => (
          <div className="lrow" key={e.id}>
            <div className="grow">
              <div className="t">{e.name} <Tag>{e.kind}</Tag></div>
              <div className="s">{e.phone}{e.when ? ` · ${e.when}` : ''}{e.productId ? ` · ${db.products.find((p) => p.id === e.productId)?.name}` : ''}</div>
              <div className="s">{e.message}</div>
            </div>
            <select aria-label={`Status for ${e.name}`} value={e.status} style={{ width: 150, minHeight: 36 }} onChange={(ev) => update((d) => { d.enquiries.find((x) => x.id === e.id)!.status = ev.target.value as Enquiry['status']; })}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <a className="btn sm" href={`https://wa.me/91${e.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        ))}
      </div>
    </Page>
  );
}
