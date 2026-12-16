import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { Armchair, Box, DoorOpen, Eraser, Eye, Minus, MousePointer2, Redo2, Sparkles, Square, Type, Undo2, Users as UsersIcon } from 'lucide-react';
import { CELL_PX, suggestFromPlan, todayIso, update, useDb, type Cell, type CellKind, type Floor, type SeatMap } from '@cowos/proto-shared';
import { Field, Switch, useToast } from '../ui';
import { autoLabel, BlockLayer, Details, PublishCheck, Preview } from './seatmap-parts';

type Tool = 'select' | 'desk' | 'cabin' | 'room' | 'aisle' | 'wall' | 'entrance' | 'label' | 'erase';
const TOOLS: { id: Tool; label: string; icon: ReactElement; key: string; more?: boolean; hint: string }[] = [
  { id: 'select', label: 'Select and move', icon: <MousePointer2 size={20} />, key: 'V', hint: 'Tap a desk, cabin or room to set it up. Drag over several to select them, then drag them to a new spot.' },
  { id: 'desk', label: 'Desk', icon: <Armchair size={20} />, key: 'D', hint: 'Tap or drag across the grid to add desks. Each desk is one seat.' },
  { id: 'cabin', label: 'Cabin', icon: <Box size={20} />, key: 'C', hint: 'Drag a rectangle to draw a cabin at its real size.' },
  { id: 'room', label: 'Meeting room', icon: <UsersIcon size={20} />, key: 'M', hint: 'Drag a rectangle to draw a meeting room at its real size.' },
  { id: 'aisle', label: 'Aisle', icon: <Minus size={20} />, key: 'A', more: true, hint: 'Mark walkways between desks.' },
  { id: 'wall', label: 'Wall', icon: <Square size={20} />, key: 'W', more: true, hint: 'Draw walls so the map looks like your floor.' },
  { id: 'entrance', label: 'Entrance', icon: <DoorOpen size={20} />, key: 'E', more: true, hint: 'Show customers where the door is.' },
  { id: 'label', label: 'Label', icon: <Type size={20} />, key: 'T', more: true, hint: 'Write a word on the map, like Pantry.' },
  { id: 'erase', label: 'Erase', icon: <Eraser size={20} />, key: 'X', hint: 'Tap or drag to remove anything.' },
];

type Drag = { start: number; before: Cell[]; mode: 'paint' | 'move' };

export function Builder({ map, floorName, floor }: { map: SeatMap; floorName: string; floor?: Floor }) {
  const db = useDb();
  const toast = useToast();
  const cols = map.cols, rows = map.rows;
  const hasPlan = !!floor?.planImage;
  const [tool, setTool] = useState<Tool>(hasPlan ? 'select' : 'desk');
  const [moreTools, setMoreTools] = useState(false);
  const [cells, setCells] = useState<Cell[]>(map.cells);
  const [past, setPast] = useState<Cell[][]>([]);
  const [future, setFuture] = useState<Cell[][]>([]);
  const [sel, setSel] = useState<number[]>([]);
  const [showPlan, setShowPlan] = useState(false);
  const [saved, setSaved] = useState<'Saved' | 'Saving…'>('Saved');
  const [check, setCheck] = useState(false);
  const [preview, setPreview] = useState(false);
  const [labelText, setLabelText] = useState('Reception');
  const [rect, setRect] = useState<[number, number] | null>(null);
  const [ghost, setGhost] = useState<{ dr: number; dc: number } | null>(null);
  const [proposal, setProposal] = useState<Cell[] | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const drag = useRef<Drag | null>(null);
  const latest = useRef(cells);
  latest.current = cells;

  const scale = floor?.planScale ?? 1, px = floor?.planX ?? 0, py = floor?.planY ?? 0, opacity = floor?.planOpacity ?? 0.5;
  const setPlan = (patch: Partial<Floor>) => update((d) => { Object.assign(d.floors.find((f) => f.id === floor!.id)!, patch); });

  // Autosave the draft after every change ("Saved / Saving…", DR3-6A).
  useEffect(() => {
    if (cells === map.cells) return;
    setSaved('Saving…');
    const t = setTimeout(() => { update((d) => { d.maps.find((m) => m.id === map.id)!.cells = cells; }); setSaved('Saved'); }, 400);
    return () => clearTimeout(t);
  }, [cells]); // eslint-disable-line react-hooks/exhaustive-deps

  const publishedLabels = useMemo(() => new Set((map.publishedCells ?? []).filter((c) => c.label && c.kind === 'desk').map((c) => c.label!)), [map.publishedCells]);
  const bookedToday = useMemo(() => new Set(db.bookings.filter((b) => b.date === todayIso() && b.status !== 'Cancelled').map((b) => b.seatLabel)), [db.bookings]);

  const undo = () => { if (!past.length) return; setFuture((f) => [cells, ...f]); setCells(past[past.length - 1]); setPast((p) => p.slice(0, -1)); setSel([]); };
  const redo = () => { if (!future.length) return; setPast((p) => [...p, cells]); setCells(future[0]); setFuture((f) => f.slice(1)); setSel([]); };
  const commit = (next: Cell[], before: Cell[]) => { setPast((p) => [...p.slice(-60), before]); setFuture([]); setCells(autoLabel(next, cols, publishedLabels)); };

  const rectIdx = ([a, b]: [number, number]) => {
    const r1 = Math.min(Math.floor(a / cols), Math.floor(b / cols)), r2 = Math.max(Math.floor(a / cols), Math.floor(b / cols));
    const c1 = Math.min(a % cols, b % cols), c2 = Math.max(a % cols, b % cols);
    const out: number[] = [];
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) out.push(r * cols + c);
    return out;
  };
  /** A cabin or room moves as one piece: selecting any cell of a block selects the block. */
  const expand = (idx: number[]) => {
    const set = new Set(idx);
    idx.forEach((i) => { const b = cells[i]; if (b.blockId) cells.forEach((c, k) => { if (c.blockId === b.blockId && c.kind === b.kind) set.add(k); }); });
    return [...set].filter((i) => cells[i].kind !== 'empty' || idx.length > 1);
  };

  /** Where would the selection land if moved by (dr, dc)? Fails off the grid or onto another seat. */
  const planMove = (dr: number, dc: number) => {
    const selSet = new Set(sel);
    const dest: number[] = [];
    for (const i of sel) {
      const r = Math.floor(i / cols) + dr, c = (i % cols) + dc;
      if (r < 0 || r >= rows || c < 0 || c >= cols) return { ok: false, dest };
      const k = r * cols + c;
      dest.push(k);
      if (cells[k].kind !== 'empty' && !selSet.has(k)) return { ok: false, dest };
    }
    return { ok: true, dest };
  };
  function applyMove(dr: number, dc: number) {
    const m = planMove(dr, dc);
    if (!m.ok) { toast("Can't drop there: that spot is taken or off the map"); return; }
    const next = [...cells];
    sel.forEach((i) => { next[i] = { kind: 'empty' }; });
    sel.forEach((i, n) => { next[m.dest[n]] = cells[i]; });
    commit(next, cells);
    setSel(m.dest);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
      if (sel.length && !proposal && e.key.startsWith('Arrow')) {
        e.preventDefault();
        applyMove(e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0, e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0);
        return;
      }
      if (e.key === 'Escape') { setSel([]); setProposal(null); return; }
      const t = TOOLS.find((x) => x.key.toLowerCase() === k);
      if (t && !e.ctrlKey && !e.metaKey) setTool(t.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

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
    if (proposal) return;
    if (tool === 'select' && sel.includes(i) && cells[i].kind !== 'empty') {
      drag.current = { start: i, before: latest.current, mode: 'move' };
      setGhost({ dr: 0, dc: 0 });
      return;
    }
    drag.current = { start: i, before: latest.current, mode: 'paint' };
    if (rectTool) { setRect([i, i]); if (tool === 'select') setSel([]); return; }
    paintCell(i);
  }
  function enter(i: number) {
    const d = drag.current;
    if (!d) return;
    if (d.mode === 'move') { setGhost({ dr: Math.floor(i / cols) - Math.floor(d.start / cols), dc: (i % cols) - (d.start % cols) }); return; }
    if (rectTool) setRect([d.start, i]); else paintCell(i);
  }
  function up() {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.mode === 'move') {
      if (ghost && (ghost.dr || ghost.dc)) applyMove(ghost.dr, ghost.dc);
      setGhost(null);
      return;
    }
    if (rect && (tool === 'cabin' || tool === 'room')) {
      const idx = rectIdx(rect);
      const blockId = `${tool === 'cabin' ? 'Cabin' : 'Room'} ${new Set(d.before.filter((c) => c.kind === tool && c.blockId).map((c) => c.blockId)).size + 1}`;
      const next = [...d.before];
      // a starting seat count from the size drawn (about one person per square); the owner can change it
      idx.forEach((i, n) => { next[i] = { kind: tool as CellKind, blockId, label: n === 0 ? blockId : undefined, capacity: Math.max(1, idx.length), tags: [] }; });
      commit(next, d.before);
    } else if (tool === 'select' && rect) {
      setSel(expand(rectIdx(rect)));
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

  async function suggest() {
    if (!floor?.planImage) return;
    setSuggesting(true);
    try {
      const out = await suggestFromPlan(floor.planImage, { x: px, y: py, scale, aspect: floor.planAspect ?? 0.7 }, rows, cols);
      if (!out.some((c) => c.kind === 'desk')) { toast("We couldn't find a clear layout. Line the plan up with the grid and try again, or paint by hand."); return; }
      setProposal(autoLabel(out, cols, new Set()));
      setSel([]);
    } catch { toast("We couldn't read this plan. Paint by hand instead."); } finally { setSuggesting(false); }
  }

  const view = proposal ?? cells;
  const moveTarget = ghost ? planMove(ghost.dr, ghost.dc) : null;
  const ghostSet = new Set(moveTarget?.dest ?? []);
  const selCells = sel.map((i) => cells[i]).filter((c) => c.kind !== 'empty');
  const seatCount = view.filter((c) => c.kind === 'desk').length;
  const blocks = (list: Cell[], kind: string) => new Set(list.filter((c) => c.kind === kind && c.blockId).map((c) => c.blockId)).size;
  const gridW = cols * CELL_PX;

  return (
    <div onPointerUp={up} onPointerLeave={() => { if (drag.current) up(); }}>
      <div className="row between" style={{ marginBottom: 12 }}>
        <div className="row">
          <span className="savestate" aria-live="polite">{saved}</span>
          <span className="muted small">{seatCount} desks · {map.publishedAt ? `Customers see the version published on ${new Date(map.publishedAt.slice(0, 10) + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : "Draft: customers can't see it until you publish"}</span>
        </div>
        <div className="row">
          <button className="btn sm" onClick={undo} disabled={!past.length || !!proposal}><Undo2 size={18} />Undo</button>
          <button className="btn sm" onClick={redo} disabled={!future.length || !!proposal}><Redo2 size={18} />Redo</button>
          <button className="btn sm" onClick={() => setPreview(true)}><Eye size={18} />Preview as customer</button>
          <button className="btn primary sm" onClick={() => setCheck(true)} disabled={!!proposal}>Publish map</button>
        </div>
      </div>

      {proposal && (
        <div className="alert" role="status">
          <Sparkles size={18} />
          <span style={{ flex: 1 }}><b>Suggested layout from your plan:</b> {seatCount} desks, {blocks(proposal, 'cabin')} cabin, {blocks(proposal, 'room')} meeting room. Nothing is created until you accept. Accepting replaces this draft; Undo brings it back.</span>
          <button className="btn sm primary" onClick={() => { commit(proposal, cells); setProposal(null); setTool('select'); toast('Layout added. Drag anything to adjust it.'); }}>Accept layout</button>
          <button className="btn sm" onClick={() => setProposal(null)}>Discard</button>
        </div>
      )}
      {hasPlan && !proposal && cells.every((c) => c.kind === 'empty') && (
        <div className="alert"><Sparkles size={18} /><span>Your plan is behind the grid. Let Cowos suggest where desks, cabins and rooms go, then drag them into place.</span></div>
      )}

      <div className="builder">
        <div>
          <div className="tools" role="toolbar" aria-label="Tools">
            {TOOLS.filter((t) => !t.more || moreTools || tool === t.id).map((t) => (
              <button key={t.id} className={`tool ${tool === t.id ? 'on' : ''}`} aria-pressed={tool === t.id} disabled={!!proposal} onClick={() => setTool(t.id)} title={`${t.label} (key ${t.key})`}>
                {t.icon}{t.label}
              </button>
            ))}
            <button className="btn sm ghost" style={{ justifyContent: 'flex-start' }} title="Aisle, wall, entrance and label" aria-expanded={moreTools} onClick={() => setMoreTools(!moreTools)}>{moreTools ? '− Fewer shapes' : '+ More shapes'}</button>
          </div>
          <p className="hint" aria-live="polite">{TOOLS.find((t) => t.id === tool)?.hint}</p>
          {tool === 'label' && <Field label="Label text"><input type="text" value={labelText} onChange={(e) => setLabelText(e.target.value)} /></Field>}
          {floor && (
            <div className="panel" style={{ marginTop: 16, padding: 12 }}>
              <div className="row between"><span className="label">Floor plan</span>{hasPlan && <Switch on={showPlan} onChange={setShowPlan} label="Show floor plan" />}</div>
              {!hasPlan && <p className="hint">No plan yet. Upload one in <a href="#/floors">Floors and desk types</a>, then lay your seats over it.</p>}
              {hasPlan && (
                <>
                  <button className="btn sm primary" style={{ width: '100%', margin: '8px 0' }} onClick={suggest} disabled={suggesting || !!proposal}><Sparkles size={16} />{suggesting ? 'Reading your plan…' : 'Suggest layout'}</button>
                  <details><summary className="small" style={{ cursor: 'pointer', fontWeight: 600 }}>Line up the plan with the grid</summary>
                  <div className="lineup">
                    <label className="small muted">Plan size ({Math.round(scale * 100)}%)</label>
                    <input type="range" min={0.5} max={2} step={0.01} value={scale} onChange={(e) => setPlan({ planScale: +e.target.value })} style={{ width: '100%' }} />
                    <label className="small muted">Move left or right</label>
                    <input type="range" min={-300} max={300} step={2} value={px} onChange={(e) => setPlan({ planX: +e.target.value })} style={{ width: '100%' }} />
                    <label className="small muted">Move up or down</label>
                    <input type="range" min={-300} max={300} step={2} value={py} onChange={(e) => setPlan({ planY: +e.target.value })} style={{ width: '100%' }} />
                    <label className="small muted">Plan opacity</label>
                    <input type="range" min={0.1} max={0.9} step={0.1} value={opacity} onChange={(e) => setPlan({ planOpacity: +e.target.value })} style={{ width: '100%' }} />
                    <button className="btn sm ghost" onClick={() => setPlan({ planScale: 1, planX: 0, planY: 0 })}>Reset line-up</button>
                  </div>
                  </details>
                  <p className="lineup-phone hint">Line up your plan on a tablet or computer.</p>
                  <p className="hint">Customers see your drawn map, not this picture. Suggestions are a starting point; check them.</p>
                </>
              )}
            </div>
          )}
          <div className="legend" aria-label="Legend">
            <span><i className="sw" /> Desk, 1 person</span>
            <span><i className="sw cabin" /> Cabin, private, sized by seats</span>
            <span><i className="sw room" /> Meeting room</span>
            <span><i className="sw booked" /> Booked today</span>
          </div>
        </div>

        <div className="gridwrap">
          {hasPlan && showPlan && (
            <img className="planimg" src={floor!.planImage} alt="" aria-hidden draggable={false}
              style={{ left: 16 + px, top: 16 + py, width: gridW * scale, opacity }} />
          )}
          <div className="sgrid" style={{ gridTemplateColumns: `repeat(${cols}, 36px)` }} role="grid" aria-label="Seat map grid">
            <BlockLayer cells={view} cols={cols} px={36} sel={sel} booked={bookedToday} />
            {view.map((c, i) => {
              const st = db.seatTypes.find((t) => t.id === c.seatTypeId);
              const booked = c.kind === 'desk' && !!c.label && bookedToday.has(c.label);
              const moving = !!ghost && sel.includes(i);
              const cls = ['cell', c.kind, (sel.includes(i) && !c.blockId) || inRect(i) ? 'sel' : '', c.outOfService ? 'oos' : '', booked ? 'bookedseat' : '', c.kind === 'desk' && st?.partition ? `p${st.partition}` : '',
                proposal ? 'proposed' : '', moving ? 'moving' : '', ghostSet.has(i) ? (moveTarget?.ok ? 'ghost' : 'ghostbad') : '', tool === 'select' && sel.includes(i) && c.kind !== 'empty' ? 'grab' : ''].join(' ');
              return (
                <button key={i} className={cls} role="gridcell"
                  onPointerDown={(e) => { (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); down(i); }}
                  onPointerEnter={() => enter(i)}
                  aria-label={c.kind === 'empty' ? `Row ${Math.floor(i / cols) + 1} column ${(i % cols) + 1}, empty` : `${c.kind} ${c.label ?? ''}`}>
                  {['desk', 'cabin', 'room', 'label'].includes(c.kind) ? c.label : c.kind === 'entrance' ? 'IN' : ''}
                  {c.kind === 'desk' && st && <span className="dot" style={{ background: st.colour }} />}
                  {['desk', 'cabin', 'room'].includes(c.kind) && c.label && !c.productId && !proposal && <span className="dot" style={{ left: 2, right: 'auto', background: 'var(--error)' }} title="Not assigned to a workspace" />}
                </button>
              );
            })}
          </div>
        </div>

        <Details selCells={selCells} count={sel.length} edit={edit} onClear={() => setSel([])} />
      </div>
      {check && <PublishCheck map={map} cells={cells} onClose={() => setCheck(false)} onPublished={() => { setCheck(false); toast('Map is live'); }} />}
      {preview && <Preview cells={view} cols={cols} onClose={() => setPreview(false)} />}
    </div>
  );
}
