import { useState } from 'react';
import { Plus } from 'lucide-react';
import { blankCells, rowsOfDesks, uid, update, useDb, type Cell } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, useToast } from '../ui';
import { autoLabel } from './seatmap-parts';
import { Builder } from './Builder';
import { floorsAt, mapsAt, useLoc } from '../loc';

export function SeatMaps() {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const maps = mapsAt(db, loc.id);
  const [mapId, setMapId] = useState(maps[0]?.id);
  const [creating, setCreating] = useState(false);
  const map = maps.find((m) => m.id === mapId) ?? maps[0];
  const floor = db.floors.find((f) => f.id === map?.floorId);

  return (
    <Page title="Seat maps" help={["Draw your floor like a cinema seat plan: desks, cabins, meeting rooms, walls and the entrance.","Click a desk, cabin or room to say which workspace it belongs to and how many people it seats.","Customers tap a free seat in the booking app. Your changes reach them when you press Publish map."]} sub={`Draw ${loc.name} once. Customers pick a desk, cabin or room from it, like a cinema seat. Cabins and rooms are drawn to their real size.`} feat="F05 seat map builder (FR-TA-068 to 068m)"
      actions={<button className="btn primary" onClick={() => setCreating(true)} disabled={maps.length >= 10}><Plus size={18} />New map</button>}>
      {maps.length >= 10 && <div className="alert warn">You have 10 maps, the limit for a branch.</div>}
      {maps.length > 0 && (
        <div className="tabs" role="tablist" aria-label="Maps">
          {maps.map((m) => <button key={m.id} role="tab" aria-selected={m.id === map?.id} className="tab" onClick={() => setMapId(m.id)}>{m.name}{!m.publishedAt && <span className="n">draft</span>}</button>)}
        </div>
      )}
      {map
        ? <Builder key={map.id} map={map} floorName={floor?.name ?? ''} floor={floor} />
        : <Empty>No seat map at {loc.name} yet. Create one from a template.</Empty>}
      {creating && <NewMap onClose={() => setCreating(false)} onCreated={(id) => { setMapId(id); setCreating(false); toast('Map created as a draft'); }} />}
    </Page>
  );
}

function NewMap({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const db = useDb();
  const loc = useLoc(db);
  const floors = floorsAt(db, loc.id);
  const [name, setName] = useState('');
  const [floorId, setFloorId] = useState(floors[0]?.id ?? '');
  const floorPlan = db.floors.find((f) => f.id === floorId)?.planAspect;
  const [tpl, setTpl] = useState(floors[0]?.planImage ? 'plan' : 'rows');
  const [rows, setRows] = useState(8);
  const [cols, setCols] = useState(10);
  const bad = rows < 1 || cols < 1 || rows > 40 || cols > 60;
  function create() {
    const id = uid('map');
    update((d) => {
      let fid = floorId;
      if (!fid) { fid = uid('fl'); d.floors.push({ id: fid, locationId: loc.id, name: 'Ground floor', planOpacity: 0.4 }); }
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
      } else if (tpl === 'plan') {
        c = 32; r = Math.max(4, Math.min(40, Math.round(c * (floorPlan ?? 0.7))));
        cells = blankCells(r, c);
      } else cells = blankCells(r, c);
      d.maps.push({ id, floorId: fid, name: name || 'New map', rows: r, cols: c, cells });
    });
    onCreated(id);
  }
  return (
    <Dialog title={`New seat map at ${loc.name}`} onClose={onClose}>
      <Field label="Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="1st floor · East wing" autoFocus /></Field>
      {floors.length > 0 && <Field label="Floor"><select value={floorId} onChange={(e) => { setFloorId(e.target.value); setTpl(db.floors.find((f) => f.id === e.target.value)?.planImage ? 'plan' : 'rows'); }}>{floors.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></Field>}
      <Field label="Start from">
        <select value={tpl} onChange={(e) => setTpl(e.target.value)}>
          {db.floors.find((f) => f.id === floorId)?.planImage && <option value="plan">My floor plan (a grid sized to the plan)</option>}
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
