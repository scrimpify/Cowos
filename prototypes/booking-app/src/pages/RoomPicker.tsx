import { useState } from 'react';
import { Check, Map as MapIcon, Users } from 'lucide-react';
import { publishedMaps, useDb, unitsOf, type Cell } from '@cowos/proto-shared';
import { Scene } from '../Scene';
import { Sheet } from '../lib';

/** Pick rooms or cabins: "Any free" or one or more named ones, from cards or from the floor map. */
export function RoomPicker({ productId, value, onChange, anyLabel = 'Any free room', noun = 'room', busy }: {
  productId: string; value: string[]; onChange: (units: string[]) => void; anyLabel?: string; noun?: 'room' | 'cabin'; busy?: Set<string>;
}) {
  const db = useDb();
  const units = unitsOf(db, productId);
  const [map, setMap] = useState(false);
  const flip = (l: string) => onChange(value.includes(l) ? value.filter((x) => x !== l) : [...value, l]);
  return (
    <div>
      <div className="roomhead"><span className="label" style={{ margin: 0 }}>Choose {noun}s</span><button className="linkbtn" onClick={() => setMap(true)}><MapIcon size={14} style={{ verticalAlign: '-2px' }} /> Show on floor map</button></div>
      <p className="small muted" style={{ margin: '-4px 0 10px' }}>Tap one or more. Leave it on "{anyLabel}" if any will do.</p>
      <div className="roomlist" role="group" aria-label={`Choose ${noun}s`}>
        <button aria-pressed={value.length === 0} className="roomcard" onClick={() => onChange([])}>
          <span className="roomimg any"><Check size={20} /></span>
          <span className="roombody"><b>{anyLabel}</b><span className="small muted">{units.map((u) => u.label).join(', ')}. We assign whichever is free.</span></span>
        </button>
        {units.map((u, i) => {
          const taken = busy?.has(u.label);
          return (
            <button key={u.label} aria-pressed={value.includes(u.label)} className="roomcard" disabled={taken} onClick={() => flip(u.label)}>
              {value.includes(u.label) && <span className="roomtick" aria-hidden><Check size={14} /></span>}
              <span className="roomimg"><Scene kind={u.kind === 'cabin' ? 'cabin' : 'room'} variant={i} /></span>
              <span className="roombody">
                <b>{u.label}</b>
                <span className="small muted"><Users size={13} style={{ verticalAlign: '-2px' }} /> {u.capacity ? `Up to ${u.capacity}` : ''} · {u.floorName}</span>
                {u.tags.length > 0 && <span className="small muted">{u.tags.join(' · ')}</span>}
                {taken && <span className="small" style={{ color: 'var(--bad)' }}>Taken at this time</span>}
              </span>
            </button>
          );
        })}
      </div>
      {value.length > 1 && <p className="small" style={{ margin: '8px 0 0' }}><b>{value.length} {noun}s</b> · {value.join(', ')}</p>}
      {map && <Sheet title={`Pick ${noun}s on the map`} onClose={() => setMap(false)}>
        {publishedMaps(db).filter((m) => m.cells.some((c) => c.productId === productId && c.blockId)).map(({ map: m, cells, floor }) => (
          <div key={m.id} style={{ marginBottom: 16 }}>
            <div className="eyebrow" style={{ margin: '4px 0 8px' }}>{floor?.name ?? m.name}</div>
            <MiniMap cells={cells} cols={m.cols} productId={productId} value={value} busy={busy} onPick={flip} />
          </div>
        ))}
        <button className="btn primary block" onClick={() => setMap(false)}>{value.length ? `Done · ${value.length} picked` : 'Done'}</button>
      </Sheet>}
    </div>
  );
}

function MiniMap({ cells, cols, productId, value, busy, onPick }: { cells: Cell[]; cols: number; productId: string; value: string[]; busy?: Set<string>; onPick: (l: string) => void }) {
  const rows = cells.length / cols;
  const used = (axis: 'c' | 'r', k: number) => { const n = axis === 'c' ? rows : cols; for (let j = 0; j < n; j++) { const x = axis === 'c' ? cells[j * cols + k] : cells[k * cols + j]; if (x.kind !== 'empty' && x.kind !== 'aisle') return true; } return false; };
  const px = 'var(--mini)';
  const colT = Array.from({ length: cols }, (_, k) => (used('c', k) ? px : '8px')).join(' ');
  const rowT = Array.from({ length: rows }, (_, k) => (used('r', k) ? px : '8px')).join(' ');
  const blocks = new Map<string, { r0: number; r1: number; c0: number; c1: number; cell: Cell }>();
  cells.forEach((c, i) => { if ((c.kind === 'room' || c.kind === 'cabin') && c.blockId) { const r = Math.floor(i / cols), k = i % cols; const b = blocks.get(c.blockId); if (!b) blocks.set(c.blockId, { r0: r, r1: r, c0: k, c1: k, cell: c }); else { b.r1 = Math.max(b.r1, r); b.c1 = Math.max(b.c1, k); b.c0 = Math.min(b.c0, k); } } });
  return (
    <div className="minimap" style={{ gridTemplateColumns: colT, gridTemplateRows: rowT }} role="group" aria-label="Floor map">
      {cells.map((c, i) => c.kind === 'desk' ? <i key={i} className="mdot" style={{ gridRow: Math.floor(i / cols) + 1, gridColumn: (i % cols) + 1 }} /> : c.kind === 'entrance' ? <b key={i} className="mdoor" style={{ gridRow: Math.floor(i / cols) + 1, gridColumn: (i % cols) + 1 }}>IN</b> : null)}
      {[...blocks.entries()].map(([name, b]) => {
        const mine = b.cell.productId === productId;
        const taken = busy?.has(name);
        return (
          <button key={name} disabled={!mine || taken} aria-pressed={value.includes(name)} className={`mblock ${value.includes(name) ? 'on' : ''} ${mine ? '' : 'other'}`} aria-label={`${name}${b.cell.capacity ? `, up to ${b.cell.capacity}` : ''}${taken ? ', taken' : ''}`}
            style={{ gridRow: `${b.r0 + 1} / span ${b.r1 - b.r0 + 1}`, gridColumn: `${b.c0 + 1} / span ${b.c1 - b.c0 + 1}` }} onClick={() => onPick(name)}>
            <span>{name}</span>{b.cell.capacity ? <small>{b.cell.capacity}</small> : null}
          </button>
        );
      })}
    </div>
  );
}
