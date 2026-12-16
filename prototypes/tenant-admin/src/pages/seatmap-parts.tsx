import { useState } from 'react';
import { DoorClosed, Grip, Users } from 'lucide-react';
import { rowLetter, todayIso, update, useDb, type Cell, type Db, type SeatMap } from '@cowos/proto-shared';
import { Dialog, Field, Switch, Tag, useToast } from '../ui';

export interface Block { id: string; kind: 'cabin' | 'room'; r1: number; c1: number; r2: number; c2: number; label: string; capacity?: number; idx: number[]; outOfService: boolean }

/** Cabins and rooms span several grid squares; group them so each draws as one shape, sized by its footprint. */
export function blocksOf(cells: Cell[], cols: number): Block[] {
  const map = new Map<string, Block>();
  cells.forEach((c, i) => {
    if ((c.kind !== 'cabin' && c.kind !== 'room') || !c.blockId) return;
    const r = Math.floor(i / cols), col = i % cols, key = `${c.kind}:${c.blockId}`;
    const b = map.get(key);
    if (!b) map.set(key, { id: key, kind: c.kind, r1: r, c1: col, r2: r, c2: col, label: c.blockId, capacity: c.capacity, idx: [i], outOfService: !!c.outOfService });
    else { b.r1 = Math.min(b.r1, r); b.c1 = Math.min(b.c1, col); b.r2 = Math.max(b.r2, r); b.c2 = Math.max(b.c2, col); b.idx.push(i); b.capacity ??= c.capacity; b.outOfService ||= !!c.outOfService; }
  });
  return [...map.values()];
}

/** The drawn shapes for cabins and rooms, laid over the grid. Pointer events pass through to the squares below. */
export function BlockLayer({ cells, cols, px, gap = 2, sel = [], booked }: { cells: Cell[]; cols: number; px: number; gap?: number; sel?: number[]; booked?: Set<string | undefined> }) {
  const step = px + gap;
  return (
    <>
      {blocksOf(cells, cols).map((b) => {
        const w = (b.c2 - b.c1 + 1) * step - gap, h = (b.r2 - b.r1 + 1) * step - gap;
        const isSel = b.idx.some((i) => sel.includes(i));
        const isBooked = booked?.has(b.label);
        const small = w < 80 || h < 70;
        return (
          <div key={b.id} className={`blk ${b.kind} ${isSel ? 'sel' : ''} ${isBooked ? 'booked' : ''} ${b.outOfService ? 'oosb' : ''}`} style={{ left: b.c1 * step, top: b.r1 * step, width: w, height: h }} aria-hidden>
            {!small && (b.kind === 'cabin' ? <DoorClosed size={16} /> : <Users size={16} />)}
            <b>{b.label}</b>
            {b.capacity != null && <small>{small ? b.capacity : `${b.capacity} seats`}</small>}
            {!small && b.capacity != null && <span className="seats">{Array.from({ length: Math.min(b.capacity, 16) }, (_, i) => <i key={i} />)}</span>}
          </div>
        );
      })}
    </>
  );
}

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
    return <div className="panel"><h3>Details</h3><p className="muted small">Choose Select and move, then tap a desk, cabin or room to set which workspace it belongs to, its seats, tags and photos.</p></div>;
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
      <Field label="Workspace" hint="Every seat needs a workspace before you can publish">
        <select value={same((c) => c.productId) ?? ''} onChange={(e) => edit((c) => ({ ...c, productId: e.target.value || undefined }))}>
          <option value="">Not assigned</option>
          {db.products.filter((p) => ['Hot desk', 'Dedicated desk', 'Private cabin', 'Meeting room'].includes(p.type)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      {selCells.every((c) => c.kind === 'cabin' || c.kind === 'room') && new Set(selCells.map((c) => c.blockId)).size === 1 && (
        <>
          <Field label={selCells[0].kind === 'cabin' ? 'Cabin name' : 'Room name'}>
            <input type="text" value={selCells[0].blockId ?? ''} onChange={(e) => { const v = e.target.value; edit((c) => ({ ...c, blockId: v, label: c.label !== undefined ? v : undefined })); }} />
          </Field>
          <Field label="Seats (people it holds)" hint={`Takes ${selCells.length} squares on the map. Customers see the seats and the size, so a 10-seat room should look bigger than a 4-seat one: about 1 square for every 1 to 2 people.`}>
            <input type="number" min={1} max={60} value={selCells[0].capacity ?? ''} onChange={(e) => { const n = Math.max(1, +e.target.value || 1); edit((c) => ({ ...c, capacity: n })); }} />
          </Field>
          {selCells[0].capacity != null && selCells.length < selCells[0].capacity / 2 && <div className="alert warn small">This looks small for {selCells[0].capacity} people. Drag a bigger rectangle with the {selCells[0].kind === 'cabin' ? 'Cabin' : 'Room'} tool to resize it.</div>}
        </>
      )}
      {selCells.some((c) => c.kind === 'desk') && (
        <Field label="Desk type">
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
      {a.unassigned.length > 0 && <div className="alert bad"><span><b>{a.unassigned.length} seats aren't assigned to a workspace:</b> {a.unassigned.slice(0, 12).map((c) => c.label).join(', ')}{a.unassigned.length > 12 ? '…' : ''}. Assign these seats to a workspace.</span></div>}
      {a.dupes.length > 0 && <div className="alert bad">Duplicate labels: {a.dupes.join(', ')}</div>}
      {a.blocked.map((b) => (
        <div className="alert bad" key={b.id}>
          <span style={{ flex: 1 }}><b className="mono">{b.seatLabel}</b> has a booking on {b.date} ({cName(b.customerId)}) but is removed or out of service in this draft.</span>
          <button className="btn sm" onClick={() => setMoving(b.id)}>Move booking</button>
        </div>
      ))}
      {a.retyped.length > 0 && <div className="alert warn">Desk type changed under {a.retyped.length} future booking(s). Their price stays as paid.</div>}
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
        {free.length === 0 && <span className="muted">No free seat of the same workspace.</span>}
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
    <Dialog title="Preview as customer" onClose={onClose} wide>
      <p className="muted small">Today's availability with this draft, photos included. Colour shows only state; partition edges show desk type.</p>
      <div className="gridwrap" style={{ padding: 8 }}>
        <div className="sgrid" style={{ gridTemplateColumns: `repeat(${cols}, 28px)` }}>
          <BlockLayer cells={cells} cols={cols} px={28} booked={booked} />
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
