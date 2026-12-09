import type { ReactElement } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Armchair, Box, DoorOpen, Eraser, Eye, Minus, MousePointer2, Redo2, Square, Type, Undo2, Users as UsersIcon } from 'lucide-react';
import { blankCells, rowsOfDesks, todayIso, uid, update, useDb, type Cell, type CellKind, type SeatMap } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Switch, useToast } from '../ui';
import { autoLabel, Details, PublishCheck, Preview } from './seatmap-parts';

type Tool = 'select' | 'desk' | 'cabin' | 'room' | 'aisle' | 'wall' | 'entrance' | 'label' | 'erase';
const TOOLS: { id: Tool; label: string; icon: ReactElement; key: string }[] = [
  { id: 'select', label: 'Select', icon: <MousePointer2 size={20} />, key: 'V' },
  { id: 'desk', label: 'Desk', icon: <Armchair size={20} />, key: 'D' },
  { id: 'cabin', label: 'Cabin', icon: <Box size={20} />, key: 'C' },
  { id: 'room', label: 'Room', icon: <UsersIcon size={20} />, key: 'M' },
  { id: 'aisle', label: 'Aisle', icon: <Minus size={20} />, key: 'A' },
  { id: 'wall', label: 'Wall', icon: <Square size={20} />, key: 'W' },
  { id: 'entrance', label: 'Entrance', icon: <DoorOpen size={20} />, key: 'E' },
  { id: 'label', label: 'Label', icon: <Type size={20} />, key: 'T' },
  { id: 'erase', label: 'Erase', icon: <Eraser size={20} />, key: 'X' },
];

export function SeatMaps() {
  const db = useDb();
  const toast = useToast();
  const [mapId, setMapId] = useState(db.maps[0]?.id);
  const [creating, setCreating] = useState(false);
  const map = db.maps.find((m) => m.id === mapId) ?? db.maps[0];
  const floor = db.floors.find((f) => f.id === map?.floorId);

  return (
    <Page title="Seat maps" sub="Draw your space; customers pick a seat like a movie ticket." feat="F05 seat map builder (FR-TA-068 to 068m)"
      actions={<button className="btn primary" onClick={() => setCreating(true)} disabled={db.maps.length >= 10}>New map</button>}>
      {db.maps.length >= 10 && <div className="alert warn">You have 10 maps, the limit for a location.</div>}
      <div className="row" style={{ marginBottom: 16 }} role="tablist" aria-label="Maps">
        {db.maps.map((m) => (
          <button key={m.id} role="tab" aria-selected={m.id === map?.id} className={`btn ${m.id === map?.id ? 'primary' : ''}`} onClick={() => setMapId(m.id)}>{m.name}</button>
        ))}
      </div>
      {map
        ? <Builder key={map.id} map={map} floorName={floor?.name ?? ''} hasPlan={!!floor?.planFileName} planOpacity={floor?.planOpacity ?? 0.4} />
        : <Empty>No maps yet. Create one from a template.</Empty>}
      {creating && <NewMap onClose={() => setCreating(false)} onCreated={(id) => { setMapId(id); setCreating(false); toast('Map created as a draft'); }} />}
    </Page>
  );
}

function NewMap({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const db = useDb();
  const [name, setName] = useState('');
  const [floorId, setFloorId] = useState(db.floors[0].id);
  const [tpl, setTpl] = useState('rows');
  const [rows, setRows] = useState(8);
  const [cols, setCols] = useState(10);
  const bad = rows < 1 || cols < 1 || rows > 40 || cols > 60;
  function create() {
    const id = uid('map');
    update((d) => {
      let r = rows, c = cols;
      let cells: Cell[];
      if (tpl === 'rows') {
        r = 7; c = 6;
        cells = autoLabel(rowsOfDesks(r, c).map((x) => ({ ...x, label: undefined })), c, new Set());
      } else if (tpl === 'pods') {
        r = 6; c = 8;
        cells = blankCells(r, c);
        for (const [pr, pc] of [[0, 0], [0, 4], [3, 0], [3, 4]]) for (let dr = 0; dr < 2; dr++) for (let dc = 0; dc < 2; dc++) cells[(pr + dr) * c + pc + dc] = { kind: 'desk', seatTypeId: 'st-open', tags: [] };
        cells = autoLabel(cells, c, new Set());
      } else cells = blankCells(r, c);
      d.maps.push({ id, floorId, name: name || 'New map', rows: r, cols: c, cells });
    });
    onCreated(id);
  }
  return (
    <Dialog title="New seat map" onClose={onClose}>
      <Field label="Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="1st floor · East wing" autoFocus /></Field>
      <Field label="Floor"><select value={floorId} onChange={(e) => setFloorId(e.target.value)}>{db.floors.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></Field>
      <Field label="Start from">
        <select value={tpl} onChange={(e) => setTpl(e.target.value)}>
          <option value="rows">Rows of desks (with an aisle)</option>
          <option value="pods">Pods of 4</option>
          <option value="blank">Blank, my own size</option>
        </select>
      </Field>
      {tpl === 'blank' && (
        <div className="grid2">
          <Field label="Rows" error={rows > 40 ? 'Up to 40 rows' : undefined}><input type="number" value={rows} onChange={(e) => setRows(+e.target.value)} /></Field>
          <Field label="Columns" error={cols > 60 ? 'Up to 60 columns' : undefined}><input type="number" value={cols} onChange={(e) => setCols(+e.target.value)} /></Field>
        </div>
      )}
      <div className="row"><button className="btn primary" onClick={create} disabled={bad}>Create draft</button><button className="btn" onClick={onClose}>Cancel</button></div>
    </Dialog>
  );
}

function Builder({ map, floorName, hasPlan, planOpacity }: { map: SeatMap; floorName: string; hasPlan: boolean; planOpacity: number }) {
  const db = useDb();
  const toast = useToast();
  const cols = map.cols;
  const [tool, setTool] = useState<Tool>('desk');
  const [cells, setCells] = useState<Cell[]>(map.cells);
  const [past, setPast] = useState<Cell[][]>([]);
  const [future, setFuture] = useState<Cell[][]>([]);
  const [sel, setSel] = useState<number[]>([]);
  const [showPlan, setShowPlan] = useState(hasPlan);
  const [opacity, setOpacity] = useState(planOpacity);
  const [saved, setSaved] = useState<'Saved' | 'Saving…'>('Saved');
  const [check, setCheck] = useState(false);
  const [preview, setPreview] = useState(false);
  const [labelText, setLabelText] = useState('Reception');
  const [rect, setRect] = useState<[number, number] | null>(null);
  const drag = useRef<{ start: number; before: Cell[] } | null>(null);
  const latest = useRef(cells);
  latest.current = cells;

  // Autosave the draft after every change ("Saved / Saving…", DR3-6A).
  useEffect(() => {
    if (cells === map.cells) return;
    setSaved('Saving…');
    const t = setTimeout(() => { update((d) => { d.maps.find((m) => m.id === map.id)!.cells = cells; }); setSaved('Saved'); }, 400);
    return () => clearTimeout(t);
  }, [cells]); // eslint-disable-line react-hooks/exhaustive-deps

  const publishedLabels = useMemo(() => new Set((map.publishedCells ?? []).filter((c) => c.label && c.kind === 'desk').map((c) => c.label!)), [map.publishedCells]);
  const bookedToday = useMemo(() => new Set(db.bookings.filter((b) => b.date === todayIso() && b.status !== 'Cancelled').map((b) => b.seatLabel)), [db.bookings]);

  const undo = () => { if (!past.length) return; setFuture((f) => [cells, ...f]); setCells(past[past.length - 1]); setPast((p) => p.slice(0, -1)); };
  const redo = () => { if (!future.length) return; setPast((p) => [...p, cells]); setCells(future[0]); setFuture((f) => f.slice(1)); };
  const commit = (next: Cell[], before: Cell[]) => { setPast((p) => [...p.slice(-60), before]); setFuture([]); setCells(autoLabel(next, cols, publishedLabels)); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
      const t = TOOLS.find((x) => x.key.toLowerCase() === k);
      if (t && !e.ctrlKey && !e.metaKey) setTool(t.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const rectIdx = ([a, b]: [number, number]) => {
    const r1 = Math.min(Math.floor(a / cols), Math.floor(b / cols)), r2 = Math.max(Math.floor(a / cols), Math.floor(b / cols));
    const c1 = Math.min(a % cols, b % cols), c2 = Math.max(a % cols, b % cols);
    const out: number[] = [];
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) out.push(r * cols + c);
    return out;
  };
  const rectTool = tool === 'cabin' || tool === 'room' || tool === 'select';

  function paintCell(i: number) {
    const kind: CellKind | null = tool === 'erase' ? 'empty' : (['desk', 'aisle', 'wall', 'entrance', 'label'] as Tool[]).includes(tool) ? (tool as CellKind) : null;
    if (!kind) return;
    setCells((prev) => {
      const old = prev[i];
      if (old.kind === kind && kind !== 'label') return prev;
      const next = [...prev];
      next[i] = kind === 'desk' ? { kind, seatTypeId: 'st-open', tags: [] } : kind === 'label' ? { kind, label: labelText } : { kind };
      return next;
    });
  }
  function down(i: number) {
    drag.current = { start: i, before: latest.current };
    if (rectTool) { setRect([i, i]); if (tool === 'select') setSel([i]); return; }
    paintCell(i);
  }
  function enter(i: number) {
    if (!drag.current) return;
    if (rectTool) setRect([drag.current.start, i]); else paintCell(i);
  }
  function up() {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (rect && (tool === 'cabin' || tool === 'room')) {
      const idx = rectIdx(rect);
      const blockId = `${tool === 'cabin' ? 'Cabin' : 'Room'} ${new Set(d.before.filter((c) => c.kind === tool && c.blockId).map((c) => c.blockId)).size + 1}`;
      const next = [...d.before];
      idx.forEach((i, n) => { next[i] = { kind: tool as CellKind, blockId, label: n === 0 ? blockId : undefined, tags: [] }; });
      commit(next, d.before);
    } else if (tool === 'select' && rect) {
      setSel(rectIdx(rect));
    } else if (latest.current !== d.before) {
      setPast((p) => [...p.slice(-60), d.before]);
      setFuture([]);
      setCells((c) => autoLabel(c, cols, publishedLabels));
    }
    setRect(null);
  }
  const inRect = (i: number) => !!rect && rectTool && rectIdx(rect).includes(i);

  function edit(fn: (c: Cell) => Cell) {
    const next = [...cells];
    sel.forEach((i) => { if (next[i].kind !== 'empty') next[i] = fn({ ...next[i] }); });
    commit(next, cells);
  }

  const selCells = sel.map((i) => cells[i]).filter((c) => c.kind !== 'empty');
  const seatCount = cells.filter((c) => c.kind === 'desk').length;

  return (
    <div onPointerUp={up} onPointerLeave={() => { if (drag.current) up(); }}>
      <div className="row between" style={{ marginBottom: 12 }}>
        <div className="row">
          <span className="savestate" aria-live="polite">{saved}</span>
          <span className="muted small">{floorName} · {map.rows} × {map.cols} · {seatCount} desks · {map.publishedAt ? `Live since ${map.publishedAt.slice(0, 10)}` : 'Not published'}</span>
        </div>
        <div className="row">
          <button className="btn sm" onClick={undo} disabled={!past.length}><Undo2 size={18} />Undo</button>
          <button className="btn sm" onClick={redo} disabled={!future.length}><Redo2 size={18} />Redo</button>
          <button className="btn sm" onClick={() => setPreview(true)}><Eye size={18} />Preview as customer</button>
          <button className="btn primary sm" onClick={() => setCheck(true)}>Publish map</button>
        </div>
      </div>

      <div className="builder">
        <div>
          <div className="tools" role="toolbar" aria-label="Tools">
            {TOOLS.map((t) => (
              <button key={t.id} className={`tool ${tool === t.id ? 'on' : ''}`} aria-pressed={tool === t.id} onClick={() => setTool(t.id)} title={`${t.label} (${t.key})`}>
                {t.icon}{t.label}<span className="small" style={{ marginLeft: 'auto', opacity: 0.6 }}>{t.key}</span>
              </button>
            ))}
          </div>
          {tool === 'label' && <Field label="Label text"><input type="text" value={labelText} onChange={(e) => setLabelText(e.target.value)} /></Field>}
          {hasPlan && (
            <div className="panel" style={{ marginTop: 16, padding: 12 }}>
              <div className="row between"><span className="label">Floor plan</span><Switch on={showPlan} onChange={setShowPlan} label="Show floor plan" /></div>
              {showPlan && <><label className="small muted">Opacity</label><input type="range" min={0.1} max={0.9} step={0.1} value={opacity} onChange={(e) => setOpacity(+e.target.value)} style={{ width: '100%' }} /></>}
              <p className="hint">Line-up works on a tablet or computer. Customers see your drawn map, not this picture.</p>
            </div>
          )}
          <div className="legend" aria-label="Legend">
            <span><i className="sw" /> Desk</span>
            <span><i className="sw" style={{ background: 'var(--primary-tint)' }} /> Cabin or room</span>
            <span><i className="sw" style={{ background: 'var(--seat-booked)' }} /> Booked today</span>
          </div>
        </div>

        <div className="gridwrap">
          {hasPlan && showPlan && <div className="plan" style={{ opacity }} aria-hidden />}
          <div className="sgrid" style={{ gridTemplateColumns: `repeat(${cols}, 36px)` }} role="grid" aria-label="Seat map grid">
            {cells.map((c, i) => {
              const st = db.seatTypes.find((t) => t.id === c.seatTypeId);
              const booked = c.kind === 'desk' && !!c.label && bookedToday.has(c.label);
              const cls = ['cell', c.kind, sel.includes(i) || inRect(i) ? 'sel' : '', c.outOfService ? 'oos' : '', booked ? 'bookedseat' : '', c.kind === 'desk' && st?.partition ? `p${st.partition}` : ''].join(' ');
              return (
                <button key={i} className={cls} role="gridcell"
                  onPointerDown={(e) => { (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); down(i); }}
                  onPointerEnter={() => enter(i)}
                  aria-label={c.kind === 'empty' ? `Row ${Math.floor(i / cols) + 1} column ${(i % cols) + 1}, empty` : `${c.kind} ${c.label ?? ''}`}>
                  {['desk', 'cabin', 'room', 'label'].includes(c.kind) ? c.label : c.kind === 'entrance' ? 'IN' : ''}
                  {c.kind === 'desk' && st && <span className="dot" style={{ background: st.colour }} />}
                  {['desk', 'cabin', 'room'].includes(c.kind) && c.label && !c.productId && <span className="dot" style={{ left: 2, right: 'auto', background: 'var(--error)' }} title="Not assigned to a product" />}
                </button>
              );
            })}
          </div>
        </div>

        <Details selCells={selCells} count={sel.length} edit={edit} onClear={() => setSel([])} />
      </div>
      {check && <PublishCheck map={map} cells={cells} onClose={() => setCheck(false)} onPublished={() => { setCheck(false); toast('Map is live'); }} />}
      {preview && <Preview cells={cells} cols={cols} onClose={() => setPreview(false)} />}
    </div>
  );
}
