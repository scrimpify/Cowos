import type { Cell } from './types';

/** Pixels per grid cell in the builder (36px cell + 2px gap). Plan placement is measured in these. */
export const CELL_PX = 38;

/** A drawn sample plan, used for PDFs (a real build converts page 1 of the PDF on the server). */
export function samplePlan(): { image: string; aspect: number } {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700">
<rect width="1000" height="700" fill="#fff"/>
<rect x="40" y="40" width="920" height="620" fill="none" stroke="#111" stroke-width="16"/>
<path d="M700 40 V250 H960" fill="none" stroke="#111" stroke-width="12"/>
<path d="M700 420 V660 M700 420 H960" fill="none" stroke="#111" stroke-width="12"/>
<path d="M420 660 H520" stroke="#fff" stroke-width="20"/>
<text x="780" y="150" font-family="sans-serif" font-size="28" fill="#bbb">CABIN</text>
<text x="770" y="550" font-family="sans-serif" font-size="28" fill="#bbb">BOARDROOM</text>
<text x="300" y="360" font-family="sans-serif" font-size="30" fill="#aaa">OPEN WORK AREA</text>
</svg>`;
  return { image: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), aspect: 0.7 };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('unreadable'));
    img.src = src;
  });
}

/** Read a JPG or PNG, strip it to a 1400px-wide JPEG data URL (the real pipeline also strips metadata). */
export async function readPlanFile(file: File): Promise<{ image: string; aspect: number }> {
  if (/\.pdf$/i.test(file.name)) return samplePlan();
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const w = Math.min(1400, img.naturalWidth), h = Math.round((img.naturalHeight / img.naturalWidth) * w);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.drawImage(img, 0, 0, w, h);
    return { image: c.toDataURL('image/jpeg', 0.8), aspect: h / w };
  } finally { URL.revokeObjectURL(url); }
}

export interface PlanPlacement { x: number; y: number; scale: number; aspect: number }

/**
 * Suggest a layout from the plan as it is currently lined up (FR-TA-068l, prototype).
 * Dark pixels become walls; the space enclosed by walls is filled with rows of desks and
 * aisles, and the two largest enclosed side rooms become a cabin and a meeting room.
 * Real plans will need the server-side reader; this is a heuristic to show the flow.
 */
export async function suggestFromPlan(image: string, p: PlanPlacement, rows: number, cols: number): Promise<Cell[]> {
  const S = 10; // sample pixels per cell
  const img = await loadImage(image);
  const c = document.createElement('canvas');
  c.width = cols * S; c.height = rows * S;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  const pw = (cols * CELL_PX * p.scale) * (S / CELL_PX), ph = pw * p.aspect;
  g.drawImage(img, (p.x / CELL_PX) * S, (p.y / CELL_PX) * S, pw, ph);
  const data = g.getImageData(0, 0, c.width, c.height).data;

  const wall = new Array<boolean>(rows * cols).fill(false);
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    let dark = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = ((r * S + y) * c.width + q * S + x) * 4;
      if ((data[i] + data[i + 1] + data[i + 2]) / 3 < 150) dark++;
    }
    wall[r * cols + q] = dark / (S * S) > 0.05;
  }
  // close one-cell door gaps so the inside of the hall is not counted as outside
  const raw = [...wall];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const i = r * cols + q;
    if (raw[i]) continue;
    const lr = q > 0 && q < cols - 1 && raw[i - 1] && raw[i + 1];
    const ud = r > 0 && r < rows - 1 && raw[i - cols] && raw[i + cols];
    if (lr || ud) wall[i] = true;
  }
  // doors: short gaps in the outer wall (up to 6 cells) are sealed so the hall stays inside, and drawn as entrances
  const doors = new Set<number>();
  {
    let minR = rows, maxR = -1, minC = cols, maxC = -1;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) if (wall[r * cols + q]) { minR = Math.min(minR, r); maxR = Math.max(maxR, r); minC = Math.min(minC, q); maxC = Math.max(maxC, q); }
    if (maxR > minR && maxC > minC) {
      const lines: number[][] = [
        Array.from({ length: maxC - minC + 1 }, (_, k) => minR * cols + minC + k), Array.from({ length: maxC - minC + 1 }, (_, k) => maxR * cols + minC + k),
        Array.from({ length: maxR - minR + 1 }, (_, k) => (minR + k) * cols + minC), Array.from({ length: maxR - minR + 1 }, (_, k) => (minR + k) * cols + maxC),
      ];
      for (const line of lines) {
        let run: number[] = [];
        const flush = () => { if (run.length > 0 && run.length <= 6) run.forEach((i) => doors.add(i)); run = []; };
        for (const i of line) { if (!wall[i]) run.push(i); else flush(); }
        flush();
      }
      doors.forEach((i) => { wall[i] = true; });
    }
  }
  // flood fill the outside from the border
  const outside = new Array<boolean>(rows * cols).fill(false);
  const stack: number[] = [];
  const push = (i: number) => { if (!wall[i] && !outside[i]) { outside[i] = true; stack.push(i); } };
  for (let q = 0; q < cols; q++) { push(q); push((rows - 1) * cols + q); }
  for (let r = 0; r < rows; r++) { push(r * cols); push(r * cols + cols - 1); }
  while (stack.length) {
    const i = stack.pop()!; const r = Math.floor(i / cols), q = i % cols;
    if (r > 0) push(i - cols); if (r < rows - 1) push(i + cols); if (q > 0) push(i - 1); if (q < cols - 1) push(i + 1);
  }
  const inside = (i: number) => !wall[i] && !outside[i];
  const cells: Cell[] = Array.from({ length: rows * cols }, (_, i) => (doors.has(i) ? { kind: 'entrance' } : wall[i] ? { kind: 'wall' } : { kind: 'empty' }));

  // side rooms: enclosed regions separated from the main hall by walls
  const seen = new Array<boolean>(rows * cols).fill(false);
  const regions: number[][] = [];
  for (let i = 0; i < rows * cols; i++) {
    if (!inside(i) || seen[i]) continue;
    const reg: number[] = []; const st = [i]; seen[i] = true;
    while (st.length) {
      const k = st.pop()!; reg.push(k); const r = Math.floor(k / cols), q = k % cols;
      for (const n of [r > 0 ? k - cols : -1, r < rows - 1 ? k + cols : -1, q > 0 ? k - 1 : -1, q < cols - 1 ? k + 1 : -1])
        if (n >= 0 && inside(n) && !seen[n]) { seen[n] = true; st.push(n); }
    }
    regions.push(reg);
  }
  regions.sort((a, b) => b.length - a.length);
  const hall = regions[0] ?? [];
  const sides = regions.slice(1).filter((r) => r.length >= 2).slice(0, 2);
  sides.forEach((reg, n) => {
    const kind = n === 0 ? 'cabin' : 'room';
    const blockId = `${kind === 'cabin' ? 'Cabin' : 'Room'} ${1}`;
    reg.sort((a, b) => a - b).forEach((i, k) => { cells[i] = { kind, blockId, label: k === 0 ? blockId : undefined, tags: [] }; });
  });
  // desks: rows with a walkway every third row, one cell clear of walls
  const hallSet = new Set(hall);
  const rowsUsed = [...new Set(hall.map((i) => Math.floor(i / cols)))].sort((a, b) => a - b);
  let n = 0;
  for (const r of rowsUsed) {
    n++;
    for (const i of hall) {
      if (Math.floor(i / cols) !== r) continue;
      const q = i % cols;
      const nearWall = [i - 1, i + 1, i - cols, i + cols].some((k) => k >= 0 && k < rows * cols && !hallSet.has(k));
      if (nearWall) continue;
      cells[i] = n % 3 === 0 ? { kind: 'aisle' } : { kind: 'desk', seatTypeId: 'st-open', tags: [] };
      void q;
    }
  }
  return cells;
}

/** Read a JPG, PNG or WebP photo, downscaled to maxW wide (the real pipeline also strips EXIF and builds responsive sizes). */
export async function readImageFile(file: File, maxW = 1400): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const w = Math.min(maxW, img.naturalWidth), h = Math.round((img.naturalHeight / img.naturalWidth) * w);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d')!.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}
