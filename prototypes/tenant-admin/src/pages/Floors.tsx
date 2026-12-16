import { useState } from 'react';
import { Link } from 'react-router-dom';
import { inr, readPlanFile, uid, update, useDb, type SeatType } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Tabs, useToast } from '../ui';
import { useLoc } from '../loc';

const SHAPES = [
  { name: 'Open desk', about: 'No partition' },
  { name: 'Side panel desk', about: 'A panel on one side' },
  { name: 'Partition desk', about: 'Panels on two sides' },
  { name: 'Cubicle', about: 'Three sides, most privacy' },
];
const PALETTE = ['#4A8FD6', '#C9892B', '#8A5CC9', '#2E9E6B', '#D0563C'];

/** A desk seen from above: thick edges are partitions, the same way customers see them on the seat map. */
function DeskGlyph({ sides, big }: { sides: number; big?: boolean }) {
  const s = big ? 40 : 28, w = big ? 6 : 5;
  const edge = `${w}px solid var(--partition)`;
  return <span aria-hidden style={{ flex: 'none', width: s, height: s, border: '2px solid var(--seat-free)', borderTop: sides >= 1 ? edge : undefined, borderLeft: sides >= 2 ? edge : undefined, borderRight: sides >= 3 ? edge : undefined, borderRadius: 3 }} />;
}

export function Floors() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Floors');
  const [editType, setEditType] = useState<SeatType | null>(null);
  const [fname, setFname] = useState('');
  const seatsUsing = (id: string) => db.maps.reduce((n, m) => n + m.cells.filter((c) => c.kind === 'desk' && c.seatTypeId === id).length, 0);
  const deskProducts = db.products.filter((p) => p.type === 'Hot desk' || p.type === 'Dedicated desk');

  async function uploadPlan(id: string, file?: File) {
    if (!file) return;
    const ok = /\.(pdf|jpe?g|png)$/i.test(file.name);
    if (!ok) { toast("We couldn't read this file. Try a JPG or PNG."); return; }
    if (file.size > 10 * 1024 * 1024) { toast('That file is over 10 MB.'); return; }
    try {
      const { image, aspect } = await readPlanFile(file);
      update((d) => {
        const f = d.floors.find((x) => x.id === id)!;
        f.planFileName = file.name; f.planImage = image; f.planAspect = aspect; f.planScale = 1; f.planX = 0; f.planY = 0; f.planOpacity = 0.5;
      });
      toast(/\.pdf$/i.test(file.name) ? 'PDF received (a sample drawing is shown in this prototype). Open Seat maps to lay it out.' : 'Plan uploaded. Open Seat maps to lay it out.');
    } catch {
      toast("We couldn't read this file. Try a JPG or PNG.");
    }
  }

  const loc = useLoc(db);
  const floorsHere = db.floors.filter((f) => f.locationId === loc.id);
  return (
    <Page title="Floors and desk types" help={["Add each floor of this branch. Upload a photo of the floor plan if you want to draw your seat map over it.","Desk types (open desk, partition desk, cubicle) let you charge different prices for different kinds of desk."]} sub="Name your floors, upload a plan to trace over, and define the kinds of seat you sell." feat="F05 floors, floor plans and desk types (FR-TA-068g to 068k)">
      <Tabs tabs={['Floors', 'Desk types']} value={tab} onChange={setTab} />
      {tab === 'Floors' && (
        <>
          <div className="list">
            {floorsHere.length === 0 && <Empty>No floors at {loc.name} yet. Add the first one below.</Empty>}
            {floorsHere.map((f) => {
              const maps = db.maps.filter((m) => m.floorId === f.id);
              return (
                <div className="lrow" key={f.id}>
                  <div className="grow">
                    <input type="text" aria-label="Floor name" value={f.name} style={{ maxWidth: 260, minHeight: 36 }} onChange={(e) => update((d) => { d.floors.find((x) => x.id === f.id)!.name = e.target.value; })} />
                    <div className="s">{maps.length} map(s) · {f.planFileName ? `Plan: ${f.planFileName}` : 'No plan uploaded (a template is used)'}</div>
                    {f.planImage && <img src={f.planImage} alt={`Plan of ${f.name}`} style={{ height: 56, marginTop: 6, border: '1px solid var(--border)', borderRadius: 3 }} />}
                  </div>
                  <label className="btn sm" style={{ cursor: 'pointer' }}>{f.planFileName ? 'Replace plan' : 'Upload plan'}<input type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={(e) => uploadPlan(f.id, e.target.files?.[0])} /></label>
                  <button className="btn sm danger" disabled={maps.length > 0} title={maps.length ? 'Archive its maps first' : ''} onClick={() => update((d) => { d.floors = d.floors.filter((x) => x.id !== f.id); })}>Remove</button>
                </div>
              );
            })}
          </div>
          <div className="row">
            <input type="text" placeholder="2nd floor" value={fname} onChange={(e) => setFname(e.target.value)} style={{ maxWidth: 240 }} aria-label="New floor name" />
            <button className="btn" disabled={!fname.trim()} onClick={() => { update((d) => { d.floors.push({ id: uid('fl'), locationId: loc.id, name: fname.trim(), planOpacity: 0.4 }); }); toast(`${fname.trim()} added to ${loc.name}`); setFname(''); }}>Add floor</button>
          </div>
          <p className="hint">Plans: PDF, JPG or PNG up to 10 MB. Only the first page of a PDF is used. The plan is a guide for you; customers see your drawn map.</p>
        </>
      )}
      {tab === 'Desk types' && (
        <>
          <p className="muted" style={{ marginTop: 0 }}>A desk type is a kind of desk you sell, like an open desk or a cubicle. Give a type its own price if it costs more, then paint it on your seat map. Customers see the shape on the map.</p>
          <div className="list">
            {db.seatTypes.map((t) => {
              const n = seatsUsing(t.id);
              const priced = deskProducts.filter((p) => p.typePrices[t.id]?.day != null || p.typePrices[t.id]?.month != null);
              return (
                <div className="lrow click" key={t.id} onClick={() => setEditType(t)}>
                  <DeskGlyph sides={t.partition} />
                  <div className="grow">
                    <div className="t">{t.name}</div>
                    <div className="s">{t.description || SHAPES[t.partition].about} · {n ? `${n} seat${n > 1 ? 's' : ''} on your maps` : 'not on a map yet'}</div>
                    <div className="s">{priced.length ? priced.map((p) => `${p.name}: ${[p.typePrices[t.id]?.day != null ? `${inr(p.typePrices[t.id]!.day!)}/day` : '', p.typePrices[t.id]?.month != null ? `${inr(p.typePrices[t.id]!.month!)}/month` : ''].filter(Boolean).join(', ')}`).join(' · ') : 'Same price as the workspace'}</div>
                  </div>
                  <span className="btn sm">Edit</span>
                </div>
              );
            })}
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn" onClick={() => setEditType({ id: uid('st'), name: '', colour: PALETTE[db.seatTypes.length % PALETTE.length], partition: 0, description: '' })}>Add desk type</button>
            <Link className="btn ghost" to="/products">Set prices for desk types</Link>
          </div>
        </>
      )}
      {editType && (() => {
        const n = seatsUsing(editType.id);
        const isNew = !db.seatTypes.some((x) => x.id === editType.id);
        return (
          <Dialog title={isNew ? 'New desk type' : editType.name || 'Desk type'} onClose={() => setEditType(null)}>
            <span className="label" style={{ marginTop: 0 }}>Shape</span>
            <div role="radiogroup" aria-label="Shape" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 14 }}>
              {SHAPES.map((s, k) => (
                <button key={k} role="radio" aria-checked={editType.partition === k} onClick={() => setEditType({ ...editType, partition: k as SeatType['partition'], name: !editType.name || SHAPES.some((x) => x.name === editType.name) ? s.name : editType.name })}
                  style={{ display: 'grid', justifyItems: 'center', gap: 6, padding: '12px 6px', border: `1.5px solid ${editType.partition === k ? 'var(--primary)' : 'var(--border)'}`, background: editType.partition === k ? 'var(--primary-tint)' : 'var(--surface)', borderRadius: 8, cursor: 'pointer', font: 'inherit', color: 'var(--text)' }}>
                  <DeskGlyph sides={k} big /><b className="small">{s.name}</b><span className="small muted" style={{ textAlign: 'center' }}>{s.about}</span>
                </button>
              ))}
            </div>
            <Field label="Name customers see"><input type="text" value={editType.name} onChange={(e) => setEditType({ ...editType, name: e.target.value })} /></Field>
            <Field label="Short description (optional)"><input type="text" value={editType.description} placeholder={SHAPES[editType.partition].about} onChange={(e) => setEditType({ ...editType, description: e.target.value })} /></Field>
            <div className="row">
              <button className="btn primary" disabled={!editType.name.trim()} onClick={() => { update((d) => { const i = d.seatTypes.findIndex((x) => x.id === editType.id); if (i >= 0) d.seatTypes[i] = editType; else d.seatTypes.push(editType); }); setEditType(null); toast(isNew ? 'Desk type added. Set its price under Workspaces and prices, then paint it on a seat map.' : 'Saved.'); }}>Save</button>
              {!isNew && <button className="btn danger" disabled={editType.id === 'st-open' || n > 0} title={n ? `${n} seats use it. Repaint them on the seat map first.` : editType.id === 'st-open' ? 'The basic open desk stays.' : undefined} onClick={() => { update((d) => { d.seatTypes = d.seatTypes.filter((x) => x.id !== editType.id); }); setEditType(null); }}>Delete</button>}
            </div>
            {!isNew && n > 0 && <p className="hint">{n} seats use this type, so it can't be deleted.</p>}
          </Dialog>
        );
      })()}
    </Page>
  );
}
