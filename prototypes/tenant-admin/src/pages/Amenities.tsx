import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { uid, update, useDb } from '@cowos/proto-shared';
import { Page, Switch } from '../ui';

export function Amenities() {
  const db = useDb();
  const [name, setName] = useState('');
  const move = (i: number, dir: -1 | 1) => update((d) => { const a = d.amenities; const j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; });
  return (
    <Page title="Facilities" help={["Switch on what your space offers, like Wi-Fi, parking or coffee.","They show with icons on your website and in the booking app."]} sub="Switch on what your space offers. Customers see these with icons within a minute." feat="F05 facilities (FR-TA-072)">
      <div className="list">
        {db.amenities.map((a, i) => (
          <div className="lrow" key={a.id}>
            <Switch on={a.on} onChange={(v) => update((d) => { d.amenities.find((x) => x.id === a.id)!.on = v; })} label={`Show ${a.name}`} />
            <div className="grow">
              <div className="t">{a.name}</div>
              {a.on && (
                <div className="row" style={{ gap: 8, marginTop: 4 }}>
                  <select aria-label={`${a.name} included or paid`} value={a.paid ? 'paid' : 'inc'} style={{ maxWidth: 140, minHeight: 36 }} onChange={(e) => update((d) => { d.amenities.find((x) => x.id === a.id)!.paid = e.target.value === 'paid'; })}><option value="inc">Included</option><option value="paid">Paid</option></select>
                  <input type="text" aria-label={`${a.name} note`} placeholder="Note, e.g. Free coffee till 6 PM" value={a.note} style={{ maxWidth: 300, minHeight: 36 }} onChange={(e) => update((d) => { d.amenities.find((x) => x.id === a.id)!.note = e.target.value; })} />
                </div>
              )}
            </div>
            {a.on && <span className="s small muted">{a.paid ? `Paid${a.note ? ` · ${a.note}` : ''}` : a.note}</span>}
            <button className="btn sm ghost" aria-label={`Move ${a.name} up`} onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp size={18} /></button>
            <button className="btn sm ghost" aria-label={`Move ${a.name} down`} onClick={() => move(i, 1)} disabled={i === db.amenities.length - 1}><ArrowDown size={18} /></button>
          </div>
        ))}
      </div>
      <div className="row">
        <input type="text" placeholder="Terrace seating" value={name} onChange={(e) => setName(e.target.value)} style={{ maxWidth: 260 }} aria-label="New facility name" />
        <button className="btn" disabled={!name.trim()} onClick={() => { update((d) => { d.amenities.push({ id: uid('am'), name, icon: 'sparkles', on: true, paid: false, note: '' }); }); setName(''); }}>Add your own</button>
      </div>
    </Page>
  );
}
