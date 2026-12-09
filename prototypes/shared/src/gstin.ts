const CH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const STATES: Record<string, string> = { '07': 'Delhi', '19': 'West Bengal', '24': 'Gujarat', '27': 'Maharashtra', '29': 'Karnataka', '32': 'Kerala', '33': 'Tamil Nadu', '36': 'Telangana', '37': 'Andhra Pradesh' };

/** Check character of the first 14 characters (GSTIN mod-36 checksum). */
export function gstinCheck(body14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const v = CH.indexOf(body14[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(v / 36) + (v % 36);
  }
  return CH[(36 - (sum % 36)) % 36];
}

export interface GstinResult { ok: boolean; error?: string; state?: string; pan?: string }

/** FR-TA-003: format and checksum, with state and PAN derived. */
export function checkGstin(raw: string): GstinResult {
  const g = raw.trim().toUpperCase();
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return { ok: false, error: 'A GSTIN has 15 characters, like 36AABCB1234F1Z5.' };
  if (gstinCheck(g.slice(0, 14)) !== g[14]) return { ok: false, error: 'The last character does not match. Check for a typing mistake.' };
  return { ok: true, state: STATES[g.slice(0, 2)] ?? `State code ${g.slice(0, 2)}`, pan: g.slice(2, 12) };
}
export const checkPan = (p: string) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(p.trim().toUpperCase());
export const validIndianPhone = (p: string) => /^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(p.trim());
