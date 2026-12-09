import { addDays, niceDate, todayIso, update, useDb } from '@cowos/proto-shared';
import { useState } from 'react';
import { Field, Page, Switch, Tag, useToast } from '../ui';

function QrPoster({ slug }: { slug: string }) {
  // a decorative QR-like pattern; the real one comes from the platform
  const cells = Array.from({ length: 169 }, (_, i) => ((i * 7 + (i >> 3) * 3) % 5 < 2) || [0, 1, 2, 12, 13, 14].includes(i % 13) && Math.floor(i / 13) < 3);
  return (
    <div style={{ display: 'inline-block', background: '#fff', padding: 12, border: '1px solid var(--border)', borderRadius: 6 }} aria-label={`Door poster QR for ${slug}`}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 8px)', gap: 0 }}>{cells.map((on, i) => <span key={i} style={{ width: 8, height: 8, background: on ? '#1A1D1F' : '#fff' }} />)}</div>
    </div>
  );
}

export function SettingsPage() {
  const db = useDb();
  const toast = useToast();
  const loc = db.locations[0];
  const t = db.tenant;
  const [holiday, setHoliday] = useState({ date: addDays(todayIso(), 10), name: '' });
  const set = (fn: (l: typeof loc) => void) => update((d) => fn(d.locations[0]));
  return (
    <Page title="Location and hosting" sub="Your space, check-in, plan and hosting." feat="F05 locations, F07 check-in window and self check-in (C18, C28), F13 plan, F14 dedicated hosting">
      <div className="grid2">
        <div className="panel">
          <h2>{loc.name}</h2>
          <Field label="Address"><input type="text" value={loc.address} onChange={(e) => set((l) => { l.address = e.target.value; })} /></Field>
          <div className="grid2">
            <Field label="Opening hours"><input type="text" value={loc.hours} onChange={(e) => set((l) => { l.hours = e.target.value; })} /></Field>
            <Field label="Phone / WhatsApp"><input type="tel" value={loc.phone} onChange={(e) => set((l) => { l.phone = e.target.value; })} /></Field>
          </div>
          <h3>Holidays</h3>
          {loc.holidays.map((h, i) => (
            <div className="row between small" key={i} style={{ padding: '4px 0' }}><span>{niceDate(h.date)} · {h.name}</span><button className="btn sm ghost" onClick={() => set((l) => { l.holidays.splice(i, 1); })}>Remove</button></div>
          ))}
          {db.bookings.some((b) => loc.holidays.some((h) => h.date === b.date) && b.status === 'Confirmed') && <div className="alert warn">Some bookings fall on a holiday. Handle them in Bookings.</div>}
          <div className="row" style={{ marginTop: 8 }}>
            <input type="date" value={holiday.date} onChange={(e) => setHoliday({ ...holiday, date: e.target.value })} style={{ maxWidth: 170 }} aria-label="Holiday date" />
            <input type="text" placeholder="Name" value={holiday.name} onChange={(e) => setHoliday({ ...holiday, name: e.target.value })} style={{ maxWidth: 170 }} aria-label="Holiday name" />
            <button className="btn" disabled={!holiday.name.trim()} onClick={() => { set((l) => { l.holidays.push(holiday); }); setHoliday({ ...holiday, name: '' }); }}>Add</button>
          </div>
        </div>

        <div className="panel">
          <h2>Check-in</h2>
          <Field label="Check-in window (minutes)" hint="Staff can check a booking in this long before it starts">
            <input type="number" min={0} max={240} value={loc.checkInWindowMins} onChange={(e) => set((l) => { l.checkInWindowMins = +e.target.value; })} />
          </Field>
          <div className="row between"><div><b>Customers check themselves in at the door</b><div className="small muted">Print the poster; customers scan it and their phone confirms the booking.</div></div><Switch on={loc.selfCheckIn} onChange={(v) => set((l) => { l.selfCheckIn = v; })} label="Self check-in" /></div>
          {loc.selfCheckIn && (
            <div style={{ marginTop: 16 }}>
              <QrPoster slug={t.domain.slug} />
              <div className="row" style={{ marginTop: 8 }}><button className="btn sm" onClick={() => toast('Poster PDF downloaded (simulated)')}>Download poster</button><span className="small muted">The live door screen comes after launch.</span></div>
            </div>
          )}
        </div>
      </div>

      <div className="grid2">
        <div className="panel">
          <h2>Your plan</h2>
          <p style={{ margin: 0 }}><b>{t.planName}</b> <Tag kind="info">{t.status}</Tag></p>
          <p className="small muted">At launch SSPL raises your invoice and changes your plan. Plans and invoices appear here from Phase 2. Messages above your monthly allowance are lines on the invoice.</p>
          <div className="statrow" style={{ marginBottom: 0 }}>
            <div className="stat"><div className="v">{t.trial.bookingsSoFar}/{t.trial.milestone}</div><div className="k">bookings to the trial milestone</div></div>
            <div className="stat"><div className="v">{t.trial.dayOf}/{t.trial.days}</div><div className="k">trial day</div></div>
          </div>
        </div>
        <div className="panel">
          <h2>Need your own server and database?</h2>
          <p className="small muted">A dedicated cell gives your space its own app server and database, charged as a monthly add-on that SSPL prices.</p>
          {t.dedicatedHosting === 'Off'
            ? <button className="btn" onClick={() => { update((d) => { d.tenant.dedicatedHosting = 'Requested'; }); toast('Request sent to SSPL. They will contact you with a price.'); }}>Ask SSPL about dedicated hosting</button>
            : <><Tag kind="warn">Requested</Tag> <button className="btn sm ghost" onClick={() => update((d) => { d.tenant.dedicatedHosting = 'Off'; })}>Withdraw</button></>}
        </div>
      </div>
    </Page>
  );
}
