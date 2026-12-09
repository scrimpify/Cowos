import { useState } from 'react';
import { Grip } from 'lucide-react';
import { rowLetter, todayIso, update, useDb, type Cell, type Db, type SeatMap } from '@cowos/proto-shared';
import { Dialog, Field, Switch, Tag, useToast } from '../ui';

/** Auto-label desks that have no label: row letter by order of rows that hold seats (FR-TA-068a). */
export function autoLabel(cells: Cell[], cols: number, taken: Set<string>): Cell[] {
  const out = cells.map((c) => ({ ...c }));
  const rows = out.length / cols;
  let letterIdx = 0;
  for (let r = 0; r < rows; r++) {
    if (!out.slice(r * cols, r * cols + cols).some((c) => c.kind === 'desk')) continue;
    let n = 0;
    for (let c = 0; c < cols; c++) {
      const cell = out[r * cols + c];
      if (cell.kind !== 'desk') continue;
      n++;
      if (!cell.label) {
        let label = `${rowLetter(letterIdx)}${n}`;
        while (taken.has(label)) label = `${rowLetter(letterIdx)}${++n}`;
        cell.label = label;
      }
    }
    letterIdx++;
  }
  return out;
}

export function Details({ selCells, count, edit, onClear }: { selCells: Cell[]; count: number; edit: (fn: (c: Cell) => Cell) => void; onClear: () => void }) {
  const db = useDb();
  const toast = useToast();
  const [tag, setTag] = useState('');
  if (count === 0 || selCells.length === 0) {
    return <div className="panel"><h3>Details</h3><p className="muted small">Pick the Select tool, then tap a seat or drag over several to set their product, type, tags and photos.</p></div>;
  }
  const single = selCells.length === 1 ? selCells[0] : null;
  const photoCells = selCells.filter((c) => ['desk', 'cabin', 'room'].includes(c.kind));
  const same = <T,>(f: (c: Cell) => T | undefined) => (selCells.every((c) => f(c) === f(selCells[0])) ? f(selCells[0]) : undefined);
  return (
    <div className="panel">
      <div className="row between"><h3 style={{ margin: 0 }}>{single ? (single.label ?? single.kind) : `${selCells.length} selected`}</h3><button className="btn ghost sm" onClick={onClear}>Clear</button></div>
      {single && single.kind === 'desk' && (
        <Field label="Seat label"><input type="text" value={single.label ?? ''} onChange={(e) => edit((c) => ({ ...c, label: e.target.value.toUpperCase() }))} /></Field>
      )}
      <Field label="Product" hint="Every seat needs a product before you can publish">
        <select value={same((c) => c.productId) ?? ''} onChange={(e) => edit((c) => ({ ...c, productId: e.target.value || undefined }))}>
          <option value="">Not assigned</option>
          {db.products.filter((p) => ['Hot desk', 'Dedicated desk', 'Private cabin', 'Meeting room'].includes(p.type)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      {selCells.some((c) => c.kind === 'desk') && (
        <Field label="Seat type">
          <select value={same((c) => c.seatTypeId) ?? ''} onChange={(e) => edit((c) => (c.kind === 'desk' ? { ...c, seatTypeId: e.target.value } : c))}>
            <option value="" disabled>Mixed</option>
            {db.seatTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
      )}
      {photoCells.length > 0 && (
        <>
          <div className="field">
            <label>Tags</label>
            <div className="row" style={{ gap: 6 }}>
              {['window', 'power', 'monitor', 'standing'].map((t) => {
                const on = photoCells.every((c) => c.tags?.includes(t));
                return <button key={t} className={`btn sm ${on ? 'primary' : ''}`} aria-pressed={on} onClick={() => edit((c) => ({ ...c, tags: on ? (c.tags ?? []).filter((x) => x !== t) : [...new Set([...(c.tags ?? []), t])] }))}>{t}</button>;
              })}
            </div>
            <div className="row" style={{ gap: 6 }}>
              <input type="text" placeholder="Custom tag" value={tag} onChange={(e) => setTag(e.target.value)} />
              <button className="btn sm" disabled={!tag} onClick={() => { edit((c) => ({ ...c, tags: [...new Set([...(c.tags ?? []), tag])] })); setTag(''); }}>Add</button>
            </div>
          </div>
          <div className="row between"><span className="label">Out of service</span><Switch on={photoCells.every((c) => c.outOfService)} onChange={(v) => edit((c) => ({ ...c, outOfService: v || undefined }))} label="Out of service" /></div>
          <PhotoField cells={photoCells} edit={edit} onLimit={() => toast('The limit is 5 photos per seat')} />
        </>
      )}
    </div>
  );
}

const SAMPLE_PHOTOS = ['window-view.jpg', 'desk-closeup.jpg', 'cabin-door.jpg', 'chair-and-monitor.jpg', 'natural-light.jpg', 'corner-seat.jpg'];

function PhotoField({ cells, edit, onLimit }: { cells: Cell[]; edit: (fn: (c: Cell) => Cell) => void; onLimit: () => void }) {
  const first = cells[0].photos ?? [];
  const [pending, setPending] = useState<string | null>(null);
  const [alt, setAlt] = useState('');
  const full = cells.some((c) => (c.photos?.length ?? 0) >= 5);
  return (
    <div className="field" style={{ marginTop: 12 }}>
      <label>Photos ({first.length}/5)</label>
      {cells.length === 1 && first.map((p, i) => (
        <div className="row small" key={i} style={{ gap: 6 }}>
          <div style={{ width: 48, height: 36, background: 'var(--sunken)', borderRadius: 3, display: 'grid', placeItems: 'center' }}><Grip size={14} /></div>
          <div style={{ flex: 1 }}><div>{p.name}</div><div className="muted">{p.alt}</div></div>
          <button className="btn sm ghost" disabled={i === 0} onClick={() => edit((c) => { const ph = [...(c.photos ?? [])]; [ph[i - 1], ph[i]] = [ph[i], ph[i - 1]]; return { ...c, photos: ph }; })}>Up</button>
          <button className="btn sm ghost" onClick={() => edit((c) => ({ ...c, photos: (c.photos ?? []).filter((_, j) => j !== i) }))}>Remove</button>
        </div>
      ))}
      {!pending && <button className="btn sm" onClick={() => { if (full) { onLimit(); return; } setPending(SAMPLE_PHOTOS[Math.floor(Math.random() * SAMPLE_PHOTOS.length)]); setAlt(''); }}>{cells.length > 1 ? `Add photos to ${cells.length} seats` : 'Add photo'}</button>}
      {pending && (
        <div className="alert">
          <div style={{ width: '100%' }}>
            <div className="small"><b>{pending}</b> chosen (simulated upload)</div>
            <Field label="Alt text" hint="Describe the photo for people using a screen reader" error={alt.trim() === '' ? 'Needed before you save' : undefined}>
              <input type="text" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Seat by the window with a lake view" />
            </Field>
            <div className="row">
              <button className="btn sm primary" disabled={!alt.trim()} onClick={() => { edit((c) => ({ ...c, photos: [...(c.photos ?? []), { name: pending, alt }].slice(0, 5) })); setPending(null); }}>Save photo</button>
              <button className="btn sm" onClick={() => setPending(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function analyse(db: Db, map: SeatMap, cells: Cell[]) {
  const unassigned = cells.filter((c) => ['desk', 'cabin', 'room'].includes(c.kind) && c.label && !c.productId);
  const labels = cells.filter((c) => c.kind === 'desk' && c.label).map((c) => c.label!);
  const dupes = [...new Set(labels.filter((l, i) => labels.indexOf(l) !== i))];
  const live = new Map((map.publishedCells ?? []).filter((c) => c.label).map((c) => [c.label!, c]));
  const now = new Map(cells.filter((c) => c.label).map((c) => [c.label!, c]));
  const future = db.bookings.filter((b) => b.date >= todayIso() && ['Confirmed', 'Pending', 'Checked in'].includes(b.status) && b.seatLabel);
  const blocked = future.filter((b) => { const was = live.get(b.seatLabel!); if (!was) return false; const n = now.get(b.seatLabel!); return !n || n.kind !== was.kind || !!n.outOfService; });
  const retyped = future.filter((b) => { const was = live.get(b.seatLabel!); const n = now.get(b.seatLabel!); return was && n && was.seatTypeId !== n.seatTypeId; });
  const hotBookings = db.bookings.filter((b) => b.productId === 'p-hot' && !b.seatLabel && b.date >= todayIso() && b.status === 'Confirmed');
  return { unassigned, dupes, blocked, retyped, hotBookings };
}

export function PublishCheck({ map, cells, onClose, onPublished }: { map: SeatMap; cells: Cell[]; onClose: () => void; onPublished: () => void }) {
  const db = useDb();
  const a = analyse(db, map, cells);
  const [moving, setMoving] = useState<string | null>(null);
  const ok = a.unassigned.length === 0 && a.dupes.length === 0 && a.blocked.length === 0;
  const cName = (id: string) => db.customers.find((c) => c.id === id)?.name;
  function publish() {
    update((d) => {
      const m = d.maps.find((x) => x.id === map.id)!;
      m.cells = cells;
      m.publishedCells = structuredClone(cells);
      m.publishedAt = new Date().toISOString().slice(0, 16);
      // hot desk capacity follows active seats (FR-TA-063)
      d.products.forEach((p) => {
        const n = cells.filter((c) => c.kind === 'desk' && c.productId === p.id && !c.outOfService).length;
        if (n > 0 && p.type === 'Hot desk') { p.capacity = n; if (p.seatChoice === 'Off') p.seatChoice = 'Optional'; }
      });
      // seats for bookings sold before the map (US-4.9)
      const taken = new Set(d.bookings.filter((b) => b.seatLabel && b.date >= todayIso()).map((b) => `${b.date}|${b.seatLabel}`));
      d.bookings.filter((b) => b.productId === 'p-hot' && !b.seatLabel && b.date >= todayIso() && b.status === 'Confirmed').forEach((b) => {
        const free = cells.find((c) => c.kind === 'desk' && c.productId === 'p-hot' && c.label && !c.outOfService && !taken.has(`${b.date}|${c.label}`));
        if (free) { b.seatLabel = free.label; taken.add(`${b.date}|${free.label}`); b.events.push({ at: new Date().toISOString().slice(0, 16), text: `Seat ${free.label} assigned at map publish; customer notified` }); }
      });
    });
    onPublished();
  }
  return (
    <Dialog title="Publish check" onClose={onClose}>
      <p className="muted">A dry run of the publish. Nothing changes until you press Publish.</p>
      {a.unassigned.length > 0 && <div className="alert bad"><span><b>{a.unassigned.length} seats aren't assigned to a product:</b> {a.unassigned.slice(0, 12).map((c) => c.label).join(', ')}{a.unassigned.length > 12 ? '…' : ''}. Assign these seats to a product.</span></div>}
      {a.dupes.length > 0 && <div className="alert bad">Duplicate labels: {a.dupes.join(', ')}</div>}
      {a.blocked.map((b) => (
        <div className="alert bad" key={b.id}>
          <span style={{ flex: 1 }}><b className="mono">{b.seatLabel}</b> has a booking on {b.date} ({cName(b.customerId)}) but is removed or out of service in this draft.</span>
          <button className="btn sm" onClick={() => setMoving(b.id)}>Move booking</button>
        </div>
      ))}
      {a.retyped.length > 0 && <div className="alert warn">Seat type changed under {a.retyped.length} future booking(s). Their price stays as paid.</div>}
      {a.hotBookings.length > 0 && <div className="alert info"><span>{a.hotBookings.length} existing hot desk booking(s) will get a seat and their customers will be told: {a.hotBookings.map((b) => `${cName(b.customerId)} (${b.date})`).join(', ')}.</span></div>}
      {ok && a.hotBookings.length === 0 && <div className="alert ok">No customers affected.</div>}
      <div className="row"><button className="btn primary" disabled={!ok} onClick={publish}>Publish</button><button className="btn" onClick={onClose}>Back to editing</button></div>
      {moving && <MoveBooking id={moving} cells={cells} onClose={() => setMoving(null)} />}
    </Dialog>
  );
}

function MoveBooking({ id, cells, onClose }: { id: string; cells: Cell[]; onClose: () => void }) {
  const db = useDb();
  const b = db.bookings.find((x) => x.id === id)!;
  const taken = new Set(db.bookings.filter((x) => x.date === b.date && x.status !== 'Cancelled').map((x) => x.seatLabel));
  const free = cells.filter((c) => c.kind === 'desk' && c.productId === b.productId && !c.outOfService && c.label && !taken.has(c.label));
  return (
    <div className="alert" style={{ marginTop: 12, display: 'block' }}>
      <b>Move {db.customers.find((c) => c.id === b.customerId)?.name} from <span className="mono">{b.seatLabel}</span></b>
      <div className="row" style={{ margin: '8px 0', gap: 6 }}>
        {free.length === 0 && <span className="muted">No free seat of the same product.</span>}
        {free.slice(0, 16).map((c) => (
          <button key={c.label} className="btn sm" onClick={() => {
            update((d) => { const x = d.bookings.find((y) => y.id === id)!; x.events.push({ at: new Date().toISOString().slice(0, 16), text: `Moved ${x.seatLabel} to ${c.label} for a map change; customer notified` }); x.seatLabel = c.label; });
            onClose();
          }}><span className="mono">{c.label}</span></button>
        ))}
      </div>
      <button className="btn sm ghost" onClick={onClose}>Cancel</button>
    </div>
  );
}

export function Preview({ cells, cols, onClose }: { cells: Cell[]; cols: number; onClose: () => void }) {
  const db = useDb();
  const booked = new Set(db.bookings.filter((b) => b.date === todayIso() && b.status !== 'Cancelled').map((b) => b.seatLabel));
  const [pick, setPick] = useState<Cell | null>(null);
  const price = (c: Cell) => { const p = db.products.find((x) => x.id === c.productId); return p ? (p.typePrices[c.seatTypeId ?? '']?.day ?? p.prices.day ?? p.prices.month ?? p.prices.hour) : undefined; };
  const isBooked = (c: Cell) => !!c.label && booked.has(c.label);
  return (
    <Dialog title="Preview as customer" onClose={onClose}>
      <p className="muted small">Today's availability with this draft, photos included. Colour shows only state; partition edges show seat type.</p>
      <div className="gridwrap" style={{ padding: 8 }}>
        <div className="sgrid" style={{ gridTemplateColumns: `repeat(${cols}, 28px)` }}>
          {cells.map((c, i) => {
            const st = db.seatTypes.find((t) => t.id === c.seatTypeId);
            return (
              <button key={i} style={{ width: 28, height: 28 }}
                className={`cell ${c.kind} ${isBooked(c) ? 'bookedseat' : ''} ${c.outOfService ? 'oos' : ''} ${c.kind === 'desk' && st?.partition ? `p${st.partition}` : ''} ${pick === c ? 'sel' : ''}`}
                onClick={() => ['desk', 'cabin', 'room'].includes(c.kind) && setPick(c)}>
                {['desk', 'cabin', 'room'].includes(c.kind) ? c.label : ''}
              </button>
            );
          })}
        </div>
      </div>
      {pick && (
        <div className="panel" style={{ marginTop: 12 }}>
          <div className="row between">
            <b className="mono">{pick.label ?? pick.blockId}</b>
            <Tag kind={isBooked(pick) ? 'bad' : pick.outOfService ? 'warn' : 'ok'}>{isBooked(pick) ? 'Booked' : pick.outOfService ? 'Out of service' : 'Free'}</Tag>
          </div>
          <p className="small muted" style={{ margin: '4px 0' }}>{db.seatTypes.find((t) => t.id === pick.seatTypeId)?.name ?? 'Standard'} · {(pick.tags ?? []).join(', ') || 'no tags'}</p>
          <p className="money" style={{ margin: 0 }}>{price(pick) ? `₹${price(pick)} + GST` : 'Price not set'}</p>
          {(pick.photos ?? []).map((p, i) => <div key={i} className="small muted">Photo {i + 1} of {pick.photos!.length}: {p.alt}</div>)}
        </div>
      )}
    </Dialog>
  );
}
