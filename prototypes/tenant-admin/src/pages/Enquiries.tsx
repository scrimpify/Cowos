import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, MessageCircle, Phone } from 'lucide-react';
import { niceDate, update, useDb, type Enquiry } from '@cowos/proto-shared';
import { Empty, Page, Tabs, Tag, useToast } from '../ui';

const TAB_OF = (s: Enquiry['status']) => (s === 'New' ? 'Needs a reply' : s === 'Won' || s === 'Lost' ? 'Closed' : 'In progress');

/**
 * Enquiries (F08 US-7.4) are leads: people who have not booked yet. Three tabs instead of one per status:
 * what needs a reply, what is moving, and what is finished (won or lost).
 */
export function Enquiries() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Needs a reply');
  const all = [...db.enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const rows = all.filter((e) => TAB_OF(e.status) === tab);
  const counts = { 'Needs a reply': all.filter((e) => TAB_OF(e.status) === 'Needs a reply').length, 'In progress': all.filter((e) => TAB_OF(e.status) === 'In progress').length, Closed: all.filter((e) => TAB_OF(e.status) === 'Closed').length };
  const move = (e: Enquiry, s: Enquiry['status'], msg: string) => { update((d) => { d.enquiries.find((x) => x.id === e.id)!.status = s; }); toast(msg); };

  return (
    <Page title="Enquiries" help={["People who asked a question, wanted a tour, or asked to book something you approve by hand.","Reply on WhatsApp or call. Replying moves them to In progress.","When they book, press Make a booking. If they are not interested, they move to Closed."]} sub="People who asked about your space but haven't booked yet." feat="F08 Enquiries list (US-7.4)">
      <Tabs tabs={['Needs a reply', 'In progress', 'Closed']} value={tab} onChange={setTab} counts={counts} />
      <div className="list">
        {rows.length === 0 && <Empty>{tab === 'Needs a reply' ? 'All caught up. Nobody is waiting for a reply.' : tab === 'In progress' ? 'Nothing in progress.' : 'Nothing closed yet.'}</Empty>}
        {rows.map((e) => {
          const p = db.products.find((x) => x.id === e.productId);
          const wa = `https://wa.me/91${e.phone.replace(/\D/g, '')}`;
          const tour = e.when ? (e.when.slice(11) ? `${niceDate(e.when.slice(0, 10))} at ${e.when.slice(11)}` : e.when) : '';
          // one plain sentence: what they want
          const wants = e.kind === 'Tour' ? `Wants to visit${tour ? ` on ${tour}` : ''}` : e.kind === 'Request to book' ? `Asked to book${p ? ` ${p.name}` : ''}` : `Asked a question${p ? ` about ${p.name}` : ''}`;
          const stage = e.status === 'Contacted' ? 'You replied' : e.status === 'Tour booked' ? `Visit booked${tour ? ` for ${tour}` : ''}` : e.status === 'Won' ? 'Booked' : e.status === 'Lost' ? 'Not interested' : '';
          const open = e.status !== 'Won' && e.status !== 'Lost';
          return (
            <div className="enq" key={e.id}>
              <span className="avatar" style={{ background: e.status === 'Lost' ? 'var(--faint)' : 'var(--primary)' }}>{e.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
              <div className="enq-main">
                <div className="enq-top">
                  <div className="enq-who">
                    <div className="row" style={{ gap: 8 }}><b>{e.name}</b>{stage && <Tag kind={e.status === 'Won' ? 'ok' : e.status === 'Lost' ? undefined : 'info'}>{stage}</Tag>}</div>
                    <div className="small">{wants}</div>
                    <div className="small muted">{e.phone} · sent {niceDate(e.createdAt.slice(0, 10))} at {e.createdAt.slice(11, 16)}</div>
                  </div>
                  <div className="acts">
                    {open && <a className={`btn sm ${e.status === 'New' ? 'primary' : ''}`} href={wa} target="_blank" rel="noreferrer" onClick={() => e.status === 'New' && move(e, 'Contacted', 'Moved to In progress: you replied')}><MessageCircle size={15} /> WhatsApp</a>}
                    {open && <a className="btn sm" href={`tel:${e.phone.replace(/\D/g, '')}`} onClick={() => e.status === 'New' && move(e, 'Contacted', 'Moved to In progress: you replied')}><Phone size={15} /> Call</a>}
                    {(e.status === 'Contacted' || e.status === 'Tour booked') && <Link className="btn sm primary" to="/bookings/new" onClick={() => move(e, 'Won', `${e.name} marked as booked`)}><CalendarPlus size={15} /> Make a booking</Link>}
                    {!open && <button className="btn sm" onClick={() => move(e, 'Contacted', 'Moved back to In progress')}>Reopen</button>}
                  </div>
                </div>
                <p className="msg">“{e.message}”</p>
                {open && (
                  <div className="row small" style={{ gap: 14, marginTop: 8 }}>
                    {e.status === 'New' && <button className="linklike" onClick={() => move(e, 'Contacted', 'Moved to In progress')}>I replied another way</button>}
                    {e.status === 'Contacted' && <button className="linklike" onClick={() => move(e, 'Tour booked', 'Visit booked')}>They're coming to visit</button>}
                    <button className="linklike" style={{ color: 'var(--muted)' }} onClick={() => move(e, 'Lost', 'Moved to Closed: not interested')}>Not interested</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Page>
  );
}
