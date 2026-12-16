// Owner colour -> CSS roles. A simplified stand-in for the 23A OKLCH derivation:
// it picks readable text on the primary and a tint, and falls back to ink when
// the colour is near error red or success green (DESIGN.md, risk R1).

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrast(a: string, b: string): number {
  const la = luminance(hexToRgb(a)), lb = luminance(hexToRgb(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function hue([r, g, b]: [number, number, number]): { h: number; s: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), d = max - min;
  if (d === 0) return { h: 0, s: 0 };
  let h = max === rn ? ((gn - bn) / d) % 6 : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  h = (h * 60 + 360) % 360;
  return { h, s: d / (1 - Math.abs(2 * ((max + min) / 2) - 1) || 1) };
}

export function deriveRoles(primary: string): { primary: string; onPrimary: string; tint: string; usedFallback: boolean } {
  const { h, s } = hue(hexToRgb(primary));
  const nearRed = (h <= 20 || h >= 340) && s > 0.5;
  const nearGreen = Math.abs(h - 140) <= 20 && s > 0.5;
  const usedFallback = nearRed || nearGreen;
  const p = usedFallback ? '#1A1D1F' : primary;
  const onPrimary = contrast(p, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#1A1D1F';
  const [r, g, b] = hexToRgb(p);
  const mix = (c: number) => Math.round(c + (255 - c) * 0.88);
  const tint = `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
  return { primary: p, onPrimary, tint, usedFallback };
}

/** The sample colour sets a tenant can pick in Tenant Admin, Edit website. Shared so the booking app prototype can preview them. */
export const PALETTES: { name: string; primary: string; secondary: string; accent: string; background: string }[] = [
  { name: 'Terracotta', primary: '#C0322A', secondary: '#2A1E1B', accent: '#F2B544', background: '#FFFBF7' },
  { name: 'Forest', primary: '#1F6F4A', secondary: '#13261D', accent: '#E9B949', background: '#F7FAF6' },
  { name: 'Ocean', primary: '#1658B8', secondary: '#0E1B33', accent: '#26B5A5', background: '#F6F9FD' },
  { name: 'Plum', primary: '#7A2E8E', secondary: '#24132B', accent: '#F28C6B', background: '#FBF7FC' },
  { name: 'Charcoal', primary: '#222222', secondary: '#111111', accent: '#E4572E', background: '#FFFFFF' },
  { name: 'Saffron', primary: '#B45309', secondary: '#2B1A08', accent: '#0F766E', background: '#FFFBF2' },
  { name: 'Teal', primary: '#0F766E', secondary: '#0B2624', accent: '#F59E0B', background: '#F5FBFA' },
  { name: 'Rose', primary: '#BE185D', secondary: '#2A0F1C', accent: '#6366F1', background: '#FFF7FA' },
];

export const FONT_PAIRS: Record<string, { label: string; display: string; body: string }> = {
  'loft-a': { label: 'Loft A · Big Shoulders + Barlow', display: 'Big Shoulders Display', body: 'Barlow' },
  'loft-b': { label: 'Loft B · Anek Latin', display: 'Anek Latin', body: 'Anek Latin' },
  'metro-a': { label: 'Metro A · Schibsted Grotesk + Hind', display: 'Schibsted Grotesk', body: 'Hind' },
  'pro-a': { label: 'Pro · Inter', display: 'Inter', body: 'Inter' },
  'metro-b': { label: 'Metro B · Red Hat Display + Text', display: 'Red Hat Display', body: 'Red Hat Text' },
  'courtyard-a': { label: 'Courtyard A · Alegreya Sans', display: 'Alegreya Sans', body: 'Alegreya Sans' },
  'courtyard-b': { label: 'Courtyard B · Mukta', display: 'Mukta', body: 'Mukta' },
  'campus-a': { label: 'Campus A · Bricolage Grotesque + Karla', display: 'Bricolage Grotesque', body: 'Karla' },
  'campus-b': { label: 'Campus B · Sora + Hind', display: 'Sora', body: 'Hind' },
  'suite-a': { label: 'Suite A · Libre Franklin', display: 'Libre Franklin', body: 'Libre Franklin' },
  'suite-b': { label: 'Suite B · Instrument Sans', display: 'Instrument Sans', body: 'Instrument Sans' },
};

export interface Roles { bg: string; surface: string; text: string; muted: string; border: string; primary: string; onPrimary: string; secondary: string; accent: string; onAccent: string; tint: string }

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a), [r2, g2, b2] = hexToRgb(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return '#' + m(r1, r2) + m(g1, g2) + m(b1, b2);
}

/** Every colour role a surface needs, from the owner's colours and background (23A, simplified). */
export function rolesFor(brand: { primary: string; secondary: string; accent: string; background: string; backgroundDark: string }, dark: boolean): Roles {
  const bg = dark ? brand.backgroundDark : brand.background;
  const text = contrast(bg, '#1A1D1F') >= contrast(bg, '#FFFFFF') ? '#1A1D1F' : '#FFFFFF';
  let primary = brand.primary;
  // lift lightness in dark mode when the colour would vanish into the background
  if (contrast(primary, bg) < 3) primary = mixHex(primary, text, 0.35);
  const onP = contrast(primary, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#1A1D1F';
  return {
    bg, text, muted: mixHex(text, bg, 0.38), border: mixHex(bg, text, 0.16), surface: mixHex(bg, dark ? '#FFFFFF' : '#FFFFFF', dark ? 0.05 : 0.6),
    primary, onPrimary: onP, secondary: brand.secondary, accent: brand.accent, onAccent: contrast(brand.accent, '#1A1D1F') >= 4.5 ? '#1A1D1F' : '#FFFFFF', tint: mixHex(bg, primary, 0.12),
  };
}
