import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { PartitionGlyph } from '../Scene';
import { Check, User, Image as ImageIcon, List, Map as MapIcon } from 'lucide-react';
import { inr, longDay, periodsOf, publishedMaps, seatsOf, spanFor, takenLabels, unitPrice, useDb, type Cell, type Product, type SeatType } from '@cowos/proto-shared';
import { Bar, Banner, Header, Progress, Sheet, SupportLine, flowSteps, getDraft, patchDraft } from '../lib';
import { draftQuote, sellsFor } from '../flow';

const PER: Record<string, string> = { hour: 'the hour', halfDay: 'half day', day: 'the day', week: 'the week', month: 'the month' };

const partitionOf = (t?: SeatType) => (!t || t.partition === 0 ? '' : t.partition === 1 ? 'l' : t.partition === 2 ? 'l t' : 'l t r');

/** FR-BA-013, 013a, 013b: choose your seat like a movie ticket, by floor and seat type, with a list view and a preview sheet. */
export function Seats() {
  const { id } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const draft = getDraft();
  const p = db.products.find((x) => x.id === id);
  const [floorId, setFloorId] = useState('');
  const [typeId, setTypeId] = useState<string | undefined>(draft?.seatTypeId);
  const [picked, setPicked] = useState<string[]>(draft?.seats ?? []);
  const [extras, setExtras] = useState<{ productId: string; unit: string }[]>(() => (draft?.extras ?? []).filter((e) => sellsFor(db.products.find((x) => x.id === e.productId), draft!.period)));
  const [list, setList] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [open, setOpen] = useState<{ label: string; cell: Cell; state: string; floor: string } | null>(null);
  const [lost, setLost] = useState(draft?.lost);
  const [warn, setWarn] = useState('');

  const all = p ? seatsOf(db, p.id) : [];
  const span = draft && p ? spanFor(draft.period, draft.date, draft.start, draft.hours) : undefined;
  const taken = useMemo(() => (p && draft && span ? takenLabels(db, p.id, draft.date, span.start, span.end, span.endDate) : new Set<string>()), [db, p, draft]);
  const maps = publishedMaps(db).filter((m) => all.some((s) => s.floorId === m.map.floorId));
  const fid = floorId || maps.find((m) => all.some((s) => s.floorId === m.map.floorId && !taken.has(s.cell.label!) && !s.cell.outOfService))?.map.floorId || maps[0]?.map.floorId;
  useEffect(() => { if (lost) { const t = setTimeout(() => {}, 0); return () => clearTimeout(t); } }, [lost]);
  if (!p || !draft) return <Navigate to={p ? `/p/${p.id}` : '/'} replace />;

  const qty = draft.qty;
  const required = p.seatChoice === 'Required';
  const free = (floor: string) => all.filter((s) => s.floorId === floor && !s.cell.outOfService && !taken.has(s.cell.label!)).length;
  const cur = maps.find((m) => m.map.floorId === fid);
  const typesHere = [...new Set(all.map((s) => s.cell.seatTypeId).filter(Boolean))] as string[];
  const types = typesHere.map((t) => db.seatTypes.find((x) => x.id === t)!).filter(Boolean);
  const priceOf = (t?: string) => unitPrice(p, draft.period === 'halfDay' ? 'day' : draft.period, t);
  const multi = types.length > 1;
  const stateOf = (c: Cell): 'free' | 'booked' | 'out' => (c.outOfService ? 'out' : taken.has(c.label!) ? 'booked' : 'free');

  function toggle(label: string) {
    setLost(undefined); setWarn('');
    setPicked((cur) => {
      if (cur.includes(label)) return cur.filter((x) => x !== label);
      if (cur.length >= 20) { setWarn('You can book up to 20 seats at a time. For more, send an enquiry.'); return cur; }
      return [...cur, label];
    });
  }
  // cabins and rooms on the same map can be added to the desks, if they are sold for this length
  function toggleExtra(unit: string, bp: Product | undefined) {
    setWarn('');
    if (!bp) return;
    if (extras.some((e) => e.unit === unit)) return setExtras(extras.filter((e) => e.unit !== unit));
    if (!sellsFor(bp, draft!.period)) {
      const by = periodsOf(bp).filter((k) => k !== 'halfDay').map((k) => PER[k]);
      return setWarn(`${unit} is booked by ${by.join(' or ')}, not by ${PER[draft!.period]}. Change the length to add it, or book it on its own from ${bp.name}.`);
    }
    setExtras([...extras, { productId: bp.id, unit }]);
  }
  const extraNeedsOk = extras.some((e) => db.products.find((x) => x.id === e.productId)?.mode === 'Request');
  const typeName = typeId ? db.seatTypes.find((t) => t.id === typeId)?.name : undefined;
  const pickedTypes = picked.map((l) => all.find((s) => s.cell.label === l)?.cell.seatTypeId);
  // with no desk picked, the first cabin or room is the booking (see go below), so the price has no desk in it
  const dq = !picked.length && extras.length
    ? draftQuote(db, { ...draft, productId: extras[0].productId, units: [extras[0].unit], unit: extras[0].unit, extras: extras.slice(1), seats: [], anySeat: false, qty: 1, seatTypeId: undefined })
    : draftQuote(db, { ...draft, seats: picked, anySeat: !picked.length, seatTypeId: typeId, qty: picked.length || qty, extras });
  const total = dq.q.total;

  let label = '', canGo = true;
  const plus = extras.length ? ` + ${extras.map((e) => e.unit).join(', ')}` : '';
  if (picked.length) label = (picked.length === 1 ? `Next with ${picked[0]}` : `Next with ${picked.length} seats`) + plus;
  else if (extras.length) label = `Next with ${extras.map((e) => e.unit).join(' + ')}`;
  else if (required) { label = 'Pick a seat'; canGo = false; }
  else if (multi && !typeId) { label = 'Choose a seat type above to skip'; canGo = false; }
  else { const any = qty > 1 ? `${qty} free seats` : 'any free seat'; label = typeName ? `Skip, give me ${qty > 1 ? qty : 'any'} ${typeName.toLowerCase()}${qty > 1 ? 's' : ''}` : `Skip, give me ${any}`; }

  function go() {
    // desks, cabins and rooms each book on their own: with no desk picked, the first cabin or room becomes the booking
    if (!picked.length && extras.length) {
      const [first, ...rest] = extras;
      patchDraft({ productId: first.productId, units: [first.unit], unit: first.unit, extras: rest, seats: [], anySeat: false, qty: 1, seatTypeId: undefined, lost: undefined });
      return nav('/checkout');
    }
    patchDraft({ seats: picked, extras, qty: picked.length || qty, anySeat: picked.length === 0, seatTypeId: picked.length ? undefined : typeId, lost: undefined });
    nav('/checkout');
  }

  const cell = (s: Cell | undefined, idx: number, cols: number) => {
    if (!s) return null;
    const r = Math.floor(idx / cols) + 1, c = (idx % cols) + 1;
    const pos = { gridRow: r, gridColumn: c };
    if (s.kind === 'desk' && s.label) {
      const mine = s.productId === p.id;
      if (!mine) return <div key={idx} className="seat other" style={pos} aria-label={`${s.label}, other product`}>{s.label}</div>;
      const st = stateOf(s);
      const isPicked = picked.includes(s.label);
      const t = db.seatTypes.find((x) => x.id === s.seatTypeId);
      const dim = typeId && s.seatTypeId !== typeId && !isPicked;
      const cls = `seat ${isPicked ? 'picked' : st === 'booked' ? 'booked' : st === 'out' ? 'out' : ''} ${dim ? 'dim' : ''} ${lost === s.label ? 'pulse' : ''}`;
      return (
        <button key={idx} className={cls} style={pos} data-p={partitionOf(t)} aria-pressed={isPicked}
          aria-label={`${s.label}, ${t?.name ?? 'seat'}, ${isPicked ? 'your pick' : st === 'free' ? 'free' : st === 'booked' ? 'booked' : 'not in service'}${s.tags?.length ? ', ' + s.tags.join(', ') : ''}`}
          disabled={st !== 'free' && !isPicked} onClick={() => toggle(s.label!)}>
          {isPicked ? <Check size={16} /> : st === 'booked' ? <User size={16} aria-hidden /> : st === 'out' ? <span aria-hidden>×</span> : <span className="sl">{s.label}</span>}
        </button>
      );
    }
    if (s.kind === 'entrance') return <div key={idx} style={{ ...pos, borderBottom: '4px solid var(--accent)', fontSize: '.6875rem', fontWeight: 700, display: 'grid', placeItems: 'end center' }}>IN</div>;
    if (s.kind === 'wall') return <div key={idx} style={{ ...pos, background: 'var(--ink)', borderRadius: 2 }} />;
    if (s.kind === 'label' && s.label) return <div key={idx} style={{ ...pos, fontSize: '.75rem', display: 'grid', placeItems: 'center' }}>{s.label}</div>;
    return null;
  };
  // rooms and cabins are one block spanning their cells
  const blocks = (cells: Cell[], cols: number) => {
    const seen = new Map<string, { r0: number; r1: number; c0: number; c1: number; cell: Cell }>();
    cells.forEach((c, i) => { if ((c.kind === 'room' || c.kind === 'cabin') && c.blockId) { const r = Math.floor(i / cols), k = i % cols; const b = seen.get(c.blockId); if (!b) seen.set(c.blockId, { r0: r, r1: r, c0: k, c1: k, cell: c }); else { b.r1 = Math.max(b.r1, r); b.c1 = Math.max(b.c1, k); b.c0 = Math.min(b.c0, k); } } });
    return [...seen.entries()].map(([name, b]) => {
      const t = takenLabels(db, b.cell.productId ?? '', draft.date, span!.start, span!.end, span!.endDate).has(name);
      const bp = db.products.find((x) => x.id === b.cell.productId);
      const sells = sellsFor(bp, draft.period);
      const on = extras.some((e) => e.unit === name);
      const kindName = b.cell.kind === 'room' ? 'Room' : 'Cabin';
      return (
        <button key={name} className={`sblock ${t ? 'booked' : ''} ${on ? 'picked' : ''} ${!sells && !t ? 'nosale' : ''}`} disabled={t} aria-pressed={on} onClick={() => toggleExtra(name, bp)}
          style={{ gridRow: `${b.r0 + 1} / span ${b.r1 - b.r0 + 1}`, gridColumn: `${b.c0 + 1} / span ${b.c1 - b.c0 + 1}` }}
          aria-label={`${name}, ${kindName.toLowerCase()}, ${t ? 'booked' : on ? 'added to your booking' : sells ? `free, ${inr(unitPrice(bp!, draft.period))}` : 'not sold for this length'}`}>
          <span>{on && <Check size={14} style={{ display: 'block', margin: '0 auto 2px' }} />}{name}<br /><small>{t ? `${kindName} · booked` : on ? 'Added' : sells ? `${kindName} · ${inr(unitPrice(bp!, draft.period))}` : kindName}</small></span>
        </button>
      );
    });
  };

  // a column or row holding no seat, block or label is an aisle: a narrow track
  const tracks = (cells: Cell[], cols: number, axis: 'c' | 'r') => {
    const n = axis === 'c' ? cols : cells.length / cols;
    return Array.from({ length: n }, (_, k) => {
      let used = false;
      for (let j = 0; j < (axis === 'c' ? cells.length / cols : cols) && !used; j++) {
        const x = axis === 'c' ? cells[j * cols + k] : cells[k * cols + j];
        used = x.kind === 'desk' || x.kind === 'cabin' || x.kind === 'room' || x.kind === 'label' || x.kind === 'entrance';
      }
      return used ? 'calc(var(--cell-px) * var(--cell))' : 'var(--aisle-px)';
    }).join(' ');
  };

  const rows = (() => {
    const g = new Map<string, typeof all>();
    all.filter((s) => s.floorId === fid).forEach((s) => { const k = s.cell.label!.replace(/\d+$/, ''); g.set(k, [...(g.get(k) ?? []), s]); });
    return [...g.entries()];
  })();

  return (
    <>
      <Header title={`Book ${p.name}`} />
      <main className="page wide">
        <Progress steps={flowSteps(db, p.id)} at="Seat" />
        <div className="showline"><b>{db.locations.find((l) => l.id === p.locationId)?.name}</b><span>{longDay(draft.date)}{draft.period === 'week' || draft.period === 'month' ? ` · ${draft.period === 'week' ? '1 week' : '1 month'}` : draft.period === 'day' ? ' · full day' : ''}</span><span>{picked.length || qty} {(picked.length || qty) > 1 ? 'seats' : 'seat'}</span><Link to={`/find/${encodeURIComponent(p.type)}?date=${draft.date}&period=${draft.period}`}>Change</Link></div>
        <p className="muted" style={{ margin: '0 0 14px' }}>Tap free seats to pick them; tap again to remove. You can pick several for your team, and add a cabin or room on the map to the same booking.{required ? '' : ' Or skip and we give you any free desk.'}</p>
        {extraNeedsOk && <Banner kind="info"><b>Cabins need {db.tenant.brand.name}'s OK.</b> This booking goes as a request; nothing is charged until it is approved.</Banner>}
        {lost && <Banner kind="bad"><b>{lost} was just taken.</b> Pick another seat; your date and time are kept.</Banner>}
        {warn && <Banner kind="warn" onClose={() => setWarn('')}>{warn}</Banner>}
        <div className="seatgrid">
        {maps.length > 1 && (
          <div className="floors sg-floors" role="tablist" aria-label="Floor"
            onKeyDown={(e) => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const k = maps.findIndex((m) => m.map.floorId === fid); const n = maps[(k + (e.key === 'ArrowRight' ? 1 : maps.length - 1)) % maps.length]; setFloorId(n.map.floorId); (e.currentTarget.querySelectorAll('button')[maps.indexOf(n)] as HTMLButtonElement | undefined)?.focus(); }}>
            {maps.map((m) => <button key={m.map.id} role="tab" aria-selected={fid === m.map.floorId} aria-pressed={fid === m.map.floorId} tabIndex={fid === m.map.floorId ? 0 : -1} aria-label={`${m.floor?.name}, ${free(m.map.floorId)} seats free`} onClick={() => setFloorId(m.map.floorId)}>{m.floor?.name} · {free(m.map.floorId)} free</button>)}
          </div>
        )}
        {multi && (
          <div className="chips sg-types" role="group" aria-label="Seat type" style={{ flexWrap: 'nowrap', overflowX: 'auto', marginBottom: 12 }}>
            {types.map((t) => <button key={t.id} className="chip" aria-pressed={typeId === t.id} onClick={() => setTypeId(typeId === t.id ? undefined : t.id)}><PartitionGlyph sides={Math.min(3, t.partition) as 0 | 1 | 2 | 3} /> {t.name} · {inr(priceOf(t.id))}</button>)}
          </div>
        )}
        <div className="row sg-ctl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px' }}>
          <span className="small muted">{picked.length || extras.length ? <>{picked.length + extras.length} picked: <b>{[...picked, ...extras.map((e) => e.unit)].join(', ')}</b> · <button className="linkbtn" onClick={() => { setPicked([]); setExtras([]); }}>Clear</button></> : 'Tap one or more seats'}</span>
          <span style={{ display: 'flex', gap: 6 }}>{!list && <><button className="btn sm" aria-label="Zoom out" onClick={() => setZoom(Math.max(1, zoom - 0.4))}>−</button><button className="btn sm" aria-label="Zoom in" onClick={() => setZoom(Math.min(2.2, zoom + 0.4))}>+</button></>}<button className="btn sm" onClick={() => setList(!list)}>{list ? <><MapIcon size={14} /> Map</> : <><List size={14} /> List</>}</button></span>
        </div>

        {!list && cur && (
          <div className="mapwrap sg-map">
            <div className="grid" style={{ gridTemplateColumns: tracks(cur.cells, cur.map.cols, 'c'), gridTemplateRows: tracks(cur.cells, cur.map.cols, 'r'), ['--cell' as string]: `${Math.round(zoom * 100) / 100}` }} role="group" aria-label="Seat map">
              {cur.cells.map((c, i) => cell(c, i, cur.map.cols))}
              {blocks(cur.cells, cur.map.cols)}
            </div>
                      </div>
        )}
        {list && (
          <div className="sg-map">
            {rows.map(([row, seats]) => (
              <div key={row} style={{ marginBottom: 12 }}>
                <span className="label" style={{ marginTop: 0 }}>Row {row}</span>
                <div className="seatrow">
                  {seats.map((s) => { const st = stateOf(s.cell); const t = db.seatTypes.find((x) => x.id === s.cell.seatTypeId); return (
                    <button key={s.cell.label} className="seatbtn" aria-pressed={picked.includes(s.cell.label!)} disabled={st !== 'free'} onClick={() => toggle(s.cell.label!)}
                      aria-label={`${s.cell.label}, ${s.cell.tags?.join(', ') || 'no tags'}, ${t?.name ?? ''}, ${st}`}>{s.cell.label}{st !== 'free' ? ` · ${st === 'booked' ? 'booked' : 'out'}` : ''}</button>
                  ); })}
                </div>
              </div>
            ))}
            <p className="small muted">Each seat reads its tags, type and state. Open a seat on the map for photos.</p>
          </div>
        )}

        <div className="sg-side">
        <div className="legend" aria-label="Legend"><span><i /> Free</span><span><i className="p" /> Your pick</span><span><i className="b" /> Booked</span><span><i className="o" /> Not in service</span></div>
        {types.some((t) => t.partition > 0) && <p className="small muted" style={{ margin: 0 }}>Thick edges show partitions: {types.map((t) => `${t.name} (${t.partition === 0 ? 'none' : t.partition === 1 ? 'one side' : t.partition === 2 ? 'two sides' : 'three sides'})`).join(', ')}.</p>}
        <SupportLine />
        </div>
        </div>
      </main>

      {open && (
        <Sheet title={`${open.label} · ${db.seatTypes.find((t) => t.id === open.cell.seatTypeId)?.name ?? 'Seat'}`} onClose={() => setOpen(null)}>
          {open.cell.photos?.length ? open.cell.photos.map((ph, i) => <div key={i} className="photo" role="img" aria-label={ph.alt}><span><ImageIcon size={20} /><br />{ph.alt}</span></div>) : null}
          <div className="list" style={{ marginBottom: 12 }}>
            <div className="kv"><span>Where</span><span>{open.floor} · {open.label}</span></div>
            <div className="kv"><span>Type</span><span>{db.seatTypes.find((t) => t.id === open.cell.seatTypeId)?.name} · {db.seatTypes.find((t) => t.id === open.cell.seatTypeId)?.description}</span></div>
            {open.cell.tags && open.cell.tags.length > 0 && <div className="kv"><span>Good to know</span><span>{open.cell.tags.join(', ')}</span></div>}
            <div className="kv"><span>Price</span><span>{inr(priceOf(open.cell.seatTypeId))} {p.gstIncluded ? '' : '+ GST'}</span></div>
            <div className="kv"><span>Now</span><span>{open.state === 'picked' ? 'Your pick' : open.state === 'free' ? 'Free' : open.state === 'booked' ? 'Booked' : 'Not in service'}</span></div>
          </div>
          {open.state === 'picked' ? <button className="btn block" onClick={() => { toggle(open.label); setOpen(null); }}>Remove this pick</button>
            : open.state === 'free' ? <button className="btn primary block" onClick={() => { toggle(open.label); setOpen(null); }}>Pick this seat</button>
            : <p className="muted">This seat can't be picked for your time.</p>}
        </Sheet>
      )}
      <Bar note={picked.length ? <span>{pickedTypes.every((t) => t === pickedTypes[0]) ? db.seatTypes.find((t) => t.id === pickedTypes[0])?.name : 'Mixed types'} · {draft.period === 'day' ? 'full day' : draft.period} · <button className="linkbtn" onClick={() => { const l = picked[picked.length - 1]; const c = all.find((x) => x.cell.label === l); if (c) setOpen({ label: l, cell: c.cell, state: 'picked', floor: maps.find((m) => m.map.floorId === c.floorId)?.floor?.name ?? '' }); }}>Seat details</button></span> : undefined}>
        <button className="btn primary block" disabled={!canGo} onClick={go}>{label}{canGo ? ` · ${inr(total)}` : ''}</button>
      </Bar>
    </>
  );
}
