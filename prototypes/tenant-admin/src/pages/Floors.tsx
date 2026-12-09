import { useState } from 'react';
import { readPlanFile, uid, update, useDb, type SeatType } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Tabs, useToast } from '../ui';

export function Floors() {
  const db = useDb();
  const toast = useToast();
  const [tab, setTab] = useState('Floors');
  const [editType, setEditType] = useState<SeatType | null>(null);
  const [fname, setFname] = useState('');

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

  return (
    <Page title="Floors and seat types" sub="Name your floors, upload a plan to trace over, and define the kinds of seat you sell." feat="F05 floors, floor plans and seat types (FR-TA-068g to 068k)">
      <Tabs tabs={['Floors', 'Seat types']} value={tab} onChange={setTab} />
      {tab === 'Floors' && (
        <>
          <div className="list">
            {db.floors.length === 0 && <Empty>No floors yet.</Empty>}
            {db.floors.map((f) => {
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
            <button className="btn" disabled={!fname.trim()} onClick={() => { update((d) => { d.floors.push({ id: uid('fl'), locationId: d.locations[0].id, name: fname, planOpacity: 0.4 }); }); setFname(''); }}>Add floor</button>
          </div>
          <p className="hint">Plans: PDF, JPG or PNG up to 10 MB. Only the first page of a PDF is used. The plan is a guide for you; customers see your drawn map.</p>
        </>
      )}
      {tab === 'Seat types' && (
        <>
          <div className="list">
            {db.seatTypes.map((t) => (
              <div className="lrow click" key={t.id} onClick={() => setEditType(t)}>
                <span style={{ width: 28, height: 28, border: `2px solid var(--seat-free)`, borderTop: t.partition >= 1 ? '5px solid var(--partition)' : undefined, borderLeft: t.partition >= 2 ? '5px solid var(--partition)' : undefined, borderRight: t.partition >= 3 ? '5px solid var(--partition)' : undefined, borderRadius: 3 }} />
                <div className="grow"><div className="t">{t.name}</div><div className="s">{t.description} · {t.partition === 0 ? 'no partition' : `partition on ${t.partition} side${t.partition > 1 ? 's' : ''}`}</div></div>
                <span style={{ width: 16, height: 16, background: t.colour, borderRadius: 3 }} title="Colour shown in Tenant Admin only" />
              </div>
            ))}
          </div>
          <button className="btn" onClick={() => setEditType({ id: uid('st'), name: '', colour: '#4A8FD6', partition: 0, description: '' })}>Add seat type</button>
          <p className="hint">The colour appears only here. Customers see partition edges and the label; colour in the booking app means seat state.</p>
        </>
      )}
      {editType && (
        <Dialog title={editType.name || 'New seat type'} onClose={() => setEditType(null)}>
          <Field label="Name"><input type="text" value={editType.name} onChange={(e) => setEditType({ ...editType, name: e.target.value })} autoFocus /></Field>
          <Field label="Shape"><select value={editType.partition} onChange={(e) => setEditType({ ...editType, partition: +e.target.value as SeatType['partition'] })}><option value={0}>No partition</option><option value={1}>Partition on 1 side</option><option value={2}>Partition on 2 sides</option><option value={3}>Cubicle (3 sides)</option></select></Field>
          <Field label="Colour (admin only)"><input type="color" value={editType.colour} onChange={(e) => setEditType({ ...editType, colour: e.target.value })} /></Field>
          <Field label="Short description"><input type="text" value={editType.description} onChange={(e) => setEditType({ ...editType, description: e.target.value })} /></Field>
          <div className="row">
            <button className="btn primary" disabled={!editType.name.trim()} onClick={() => { update((d) => { const i = d.seatTypes.findIndex((x) => x.id === editType.id); if (i >= 0) d.seatTypes[i] = editType; else d.seatTypes.push(editType); }); setEditType(null); }}>Save</button>
            <button className="btn danger" disabled={editType.id === 'st-open'} onClick={() => { update((d) => { d.seatTypes = d.seatTypes.filter((x) => x.id !== editType.id); }); setEditType(null); }}>Delete</button>
          </div>
        </Dialog>
      )}
    </Page>
  );
}
