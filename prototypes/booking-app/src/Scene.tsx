// Illustrated stand-ins for space photos. The prototype has no photo library, so each product type gets an
// editorial scene drawn in the tenant's own brand colours (they follow the CSS variables, so a rebrand recolours them).
import type { Product } from '@cowos/proto-shared';

export type SceneKind = 'hall' | 'room' | 'cabin' | 'desk' | 'virtual' | 'lounge';
export const sceneFor = (t: Product['type']): SceneKind => (t === 'Meeting room' ? 'room' : t === 'Private cabin' ? 'cabin' : t === 'Dedicated desk' ? 'desk' : t === 'Virtual office' ? 'virtual' : 'hall');

const WOOD = '#C9A27E', WOOD_D = '#A9835F', GLASS = '#DCEAF2', GLASS_D = '#BFD6E3', INK = '#2A1F1A', LEAF = '#5E8B5A', LEAF_D = '#3F6B45';

function Window({ x, w = 58, h = 120, y = 28 }: { x: number; w?: number; h?: number; y?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={GLASS} />
      <path d={`M${x} ${y + h} L${x + w} ${y + h * 0.35} L${x + w} ${y + h} Z`} fill={GLASS_D} opacity=".55" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#fff" strokeWidth="4" />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#fff" strokeWidth="3" />
      <line x1={x} y1={y + h * 0.45} x2={x + w} y2={y + h * 0.45} stroke="#fff" strokeWidth="3" />
    </g>
  );
}
function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-10 0 L10 0 L7 22 L-7 22 Z" fill="var(--accent)" />
      <ellipse cx="-9" cy="-12" rx="7" ry="15" fill={LEAF} transform="rotate(-24 -9 -12)" />
      <ellipse cx="9" cy="-14" rx="7" ry="16" fill={LEAF_D} transform="rotate(22 9 -14)" />
      <ellipse cx="0" cy="-20" rx="6" ry="17" fill={LEAF} />
    </g>
  );
}
function Lamp({ x, len = 30 }: { x: number; len?: number }) {
  return (<g><line x1={x} y1="0" x2={x} y2={len} stroke={INK} strokeWidth="1.5" /><path d={`M${x - 12} ${len + 12} Q${x} ${len - 6} ${x + 12} ${len + 12} Z`} fill="var(--accent)" /><ellipse cx={x} cy={len + 12} rx="12" ry="2.5" fill="#FFF4C9" /></g>);
}
function Desk({ x, y, w = 78, mon = true, chair = true }: { x: number; y: number; w?: number; mon?: boolean; chair?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="7" rx="2" fill={WOOD} />
      <rect x={x + 5} y={y + 7} width="4" height="30" fill={WOOD_D} />
      <rect x={x + w - 9} y={y + 7} width="4" height="30" fill={WOOD_D} />
      {mon && <g><rect x={x + w / 2 - 15} y={y - 25} width="30" height="20" rx="2" fill={INK} /><rect x={x + w / 2 - 12} y={y - 22} width="24" height="14" fill="var(--tint)" /><rect x={x + w / 2 - 12} y={y - 22} width="9" height="14" fill="var(--primary)" opacity=".8" /><rect x={x + w / 2 - 2} y={y - 5} width="4" height="5" fill={INK} /></g>}
      {chair && <g><rect x={x + w / 2 - 11} y={y + 8} width="22" height="14" rx="5" fill="var(--primary)" /><rect x={x + w / 2 - 2} y={y + 22} width="4" height="14" fill={INK} /><rect x={x + w / 2 - 10} y={y + 35} width="20" height="3" rx="1.5" fill={INK} /></g>}
    </g>
  );
}

export function SceneArt({ kind, variant = 0, className, style }: { kind: SceneKind; variant?: number; className?: string; style?: React.CSSProperties }) {
  const v = variant % 3;
  return (
    <svg className={className} style={style} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${kind} illustration`} width="100%" height="100%">
      <rect width="400" height="260" fill="color-mix(in srgb, var(--primary) 9%, #FBF7F0)" />
      <rect y="196" width="400" height="64" fill="color-mix(in srgb, var(--primary) 16%, #EADFD0)" />
      <rect y="192" width="400" height="5" fill="color-mix(in srgb, var(--primary) 30%, #D8C8B4)" />

      {kind === 'hall' && (<g>
        {[18, 108, 198, 288].slice(v === 1 ? 0 : 0).map((x) => <Window key={x} x={x} w={78} />)}
        <Lamp x={70} len={20} /><Lamp x={200} len={28} /><Lamp x={330} len={20} />
        <Desk x={22 + v * 6} y={168} /><Desk x={124} y={176} w={72} /><Desk x={228} y={168} /><Desk x={326} y={176} w={64} mon={false} chair={false} />
        <Plant x={372} y={170} s={1.1} /><Plant x={16} y={188} s={0.8} />
      </g>)}

      {kind === 'room' && (<g>
        <Window x={22} w={70} h={110} /><Window x={308} w={70} h={110} />
        <rect x="118" y="44" width="164" height="86" rx="3" fill={INK} /><rect x="124" y="50" width="152" height="74" fill="var(--tint)" />
        <rect x="132" y="60" width="52" height="8" rx="2" fill="var(--primary)" /><rect x="132" y="76" width="96" height="5" rx="2" fill="var(--primary)" opacity=".5" /><rect x="132" y="88" width="82" height="5" rx="2" fill="var(--primary)" opacity=".3" /><circle cx="248" cy="98" r="14" fill="var(--accent)" />
        <ellipse cx="200" cy="205" rx="130" ry="18" fill={WOOD} /><rect x="70" y="205" width="260" height="6" fill={WOOD_D} />
        {[84, 128, 172, 228, 272, 316].map((x, i) => (<g key={x}><rect x={x - 14} y={i % 2 ? 160 : 168} width="28" height="30" rx="9" fill="var(--primary)" opacity={i % 2 ? 0.8 : 1} /><rect x={x - 12} y={i % 2 ? 186 : 192} width="24" height="6" rx="3" fill={INK} opacity=".25" /></g>))}
        <rect x="190" y="196" width="22" height="6" rx="2" fill={INK} /><rect x="268" y="198" width="14" height="10" rx="2" fill="var(--accent)" />
        <Plant x={358} y={176} s={1} />
      </g>)}

      {kind === 'cabin' && (<g>
        <rect x="40" y="40" width="250" height="152" fill="#fff" opacity=".35" />
        <rect x="40" y="40" width="250" height="152" fill="none" stroke={INK} strokeWidth="3" />
        <line x1="123" y1="40" x2="123" y2="192" stroke={INK} strokeWidth="2" opacity=".6" /><line x1="206" y1="40" x2="206" y2="192" stroke={INK} strokeWidth="2" opacity=".6" />
        <rect x="206" y="64" width="52" height="128" fill="var(--primary)" opacity=".25" stroke={INK} strokeWidth="2" /><circle cx="214" cy="130" r="3.5" fill={INK} />
        <Desk x={60} y={160} w={110} /><Desk x={152} y={172} w={80} mon={false} />
        <rect x="302" y="70" width="70" height="122" fill={WOOD} /><rect x="302" y="70" width="70" height="4" fill={WOOD_D} /><line x1="302" y1="110" x2="372" y2="110" stroke={WOOD_D} strokeWidth="3" /><line x1="302" y1="150" x2="372" y2="150" stroke={WOOD_D} strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={308 + i * 16} y={86 - (i % 2) * 5} width="10" height={24 + (i % 2) * 5} fill={i % 2 ? 'var(--primary)' : 'var(--accent)'} />)}
        <Plant x={344} y={64} s={0.6} />
      </g>)}

      {kind === 'desk' && (<g>
        <Window x={26} w={64} h={110} /><Window x={310} w={64} h={110} />
        <Lamp x={200} len={22} />
        <rect x="104" y="150" width="192" height="9" rx="2" fill={WOOD} /><rect x="116" y="159" width="6" height="34" fill={WOOD_D} /><rect x="278" y="159" width="6" height="34" fill={WOOD_D} />
        <rect x="236" y="159" width="42" height="30" fill={WOOD_D} /><rect x="244" y="170" width="26" height="4" rx="2" fill={INK} opacity=".5" />
        <rect x="150" y="104" width="68" height="44" rx="3" fill={INK} /><rect x="155" y="109" width="58" height="34" fill="var(--tint)" /><rect x="160" y="114" width="26" height="6" rx="2" fill="var(--primary)" /><rect x="160" y="126" width="44" height="4" fill="var(--primary)" opacity=".4" /><rect x="180" y="148" width="8" height="2" fill={INK} />
        <rect x="248" y="128" width="26" height="22" fill="var(--accent)" rx="2" /><rect x="255" y="140" width="12" height="10" fill={INK} opacity=".3" />
        <rect x="168" y="170" width="34" height="22" rx="9" fill="var(--primary)" /><rect x="182" y="190" width="6" height="14" fill={INK} />
        <Plant x={330} y={178} s={1.2} />
      </g>)}

      {kind === 'virtual' && (<g>
        <rect x="60" y="26" width="280" height="166" fill="#EFE5D6" /><rect x="60" y="26" width="280" height="22" fill="var(--primary)" />
        <rect x="150" y="30" width="100" height="14" rx="2" fill="var(--on-accent)" opacity=".15" /><rect x="162" y="35" width="76" height="4" rx="1" fill="#fff" />
        <Window x={76} w={60} h={80} y={62} /><Window x={264} w={60} h={80} y={62} />
        <rect x="168" y="82" width="64" height="110" fill={INK} opacity=".85" /><rect x="172" y="86" width="26" height="106" fill={GLASS} /><rect x="202" y="86" width="26" height="106" fill={GLASS} /><circle cx="198" cy="140" r="2.5" fill="var(--accent)" />
        <rect x="244" y="158" width="38" height="34" fill={WOOD_D} />{[0, 1, 2].map((i) => <rect key={i} x={248 + i * 11} y="164" width="8" height="10" fill="#fff" opacity=".8" />)}
        <Plant x={110} y={178} s={1} /><Plant x={304} y={178} s={0.8} />
      </g>)}

      {kind === 'lounge' && (<g>
        <Window x={24} w={80} /><Window x={296} w={80} />
        <rect x="130" y="150" width="140" height="40" rx="10" fill="var(--primary)" /><rect x="120" y="140" width="28" height="50" rx="10" fill="var(--primary)" opacity=".85" /><rect x="252" y="140" width="28" height="50" rx="10" fill="var(--primary)" opacity=".85" />
        <rect x="160" y="196" width="80" height="6" rx="3" fill={WOOD} /><circle cx="200" cy="164" r="12" fill="var(--accent)" />
        <Lamp x={80} len={30} /><Lamp x={320} len={30} /><Plant x={46} y={182} s={1} /><Plant x={360} y={182} s={1} />
      </g>)}
    </svg>
  );
}

/** The partition glyph shown on seat type chips (FR-BA-013a): thick edges for each partitioned side. */
export function PartitionGlyph({ sides }: { sides: 0 | 1 | 2 | 3 }) {
  const t = 'var(--ink)';
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden style={{ flex: 'none' }}>
      <rect x="2" y="2" width="12" height="12" rx="1.5" fill="none" stroke={t} strokeWidth="1" />
      {sides >= 1 && <line x1="2" y1="2" x2="2" y2="14" stroke={t} strokeWidth="3.5" />}
      {sides >= 2 && <line x1="2" y1="2" x2="14" y2="2" stroke={t} strokeWidth="3.5" />}
      {sides >= 3 && <line x1="14" y1="2" x2="14" y2="14" stroke={t} strokeWidth="3.5" />}
    </svg>
  );
}

/** Sample photos (CC0, see public/images/CREDITS.md). Each kind has up to three; the variant picks one. */
const PHOTOS: Record<SceneKind, string[]> = {
  hall: ['hall', 'hot-1', 'hot-3'],
  room: ['room-1', 'room-2', 'room-3'],
  cabin: ['cabin-2', 'cabin-1', 'cabin-2'],
  desk: ['desk-1', 'desk-2', 'lounge-2'],
  virtual: ['virtual-1', 'virtual-2', 'virtual-3'],
  lounge: ['lounge-1', 'lounge-2', 'hot-2'],
};
export function Scene({ kind, variant = 0, className, style, alt }: { kind: SceneKind; variant?: number; className?: string; style?: React.CSSProperties; alt?: string }) {
  const list = PHOTOS[kind];
  const src = `${import.meta.env.BASE_URL}images/${list[variant % list.length]}.jpg`;
  return <img className={className} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', background: 'var(--tint)', ...style }} src={src} alt={alt ?? ''} loading="lazy" decoding="async" />;
}
