import React from 'react';
import { Bean, Expr } from '../../characters/Bean';
import { C } from '../../lib/theme';
import { Cam, Plane, V3, planePts, project, pts } from '../../lib/camera';
import { blinking, breathe } from '../../lib/anim';
import { PlaneText } from '../agloe/Bureau';
import { LOOKS, TailBunch, Who } from './cast';
import { Rat, RatMood } from './Rat';

// Une rue du quartier français d'Hanoï, 1902, vue au ras du sol : chaussée en terre,
// façades ocre à persiennes de part et d'autre, fils du tramway, bouche d'égout neuve au premier plan.
// Monde en cm : sol en y = 0, rue le long de z, façades en x = ±STREET.

export const STREET = 150;
export const STREET_HEAD_R = 28; // les personnages debout sont un peu plus grands qu'au guichet

// Façade gauche (face à +x) : u le long de la rue, v vers le bas
const facadeL = (z0: number): Plane => ({ o: { x: -STREET, y: 0, z: z0 }, u: { x: 0, y: 0, z: 1 }, v: { x: 0, y: -1, z: 0 } });
// Façade droite (face à -x) : u vers la caméra pour que le texte se lise
const facadeR = (z1: number): Plane => ({ o: { x: STREET, y: 0, z: z1 }, u: { x: 0, y: 0, z: -1 }, v: { x: 0, y: -1, z: 0 } });
const ground: Plane = { o: { x: 0, y: 0, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: -1 } };

type Block = { z0: number; len: number; h: number; wall: string; shutter: string; sign?: string };

const LEFT: Block[] = [
  { z0: 30, len: 190, h: 640, wall: '#E3B65A', shutter: '#3F7F62' },
  { z0: 220, len: 160, h: 560, wall: '#E8C9A0', shutter: '#2F6B7A' },
  { z0: 380, len: 180, h: 700, wall: '#D9A24A', shutter: '#3F7F62', sign: 'HÔTEL' },
  { z0: 560, len: 200, h: 600, wall: '#E3B65A', shutter: '#5E7D6A' },
  { z0: 760, len: 260, h: 660, wall: '#E8C9A0', shutter: '#3F7F62' },
];
const RIGHT: Block[] = [
  { z0: 30, len: 230, h: 600, wall: '#E8C9A0', shutter: '#3F7F62' },
  { z0: 260, len: 170, h: 720, wall: '#E3B65A', shutter: '#2F6B7A' },
  { z0: 430, len: 200, h: 580, wall: '#D9A24A', shutter: '#3F7F62' },
  { z0: 630, len: 390, h: 640, wall: '#E3B65A', shutter: '#5E7D6A' },
];

const Facade: React.FC<{ c: Cam; b: Block; side: 'L' | 'R' }> = ({ c, b, side }) => {
  const pl = side === 'L' ? facadeL(b.z0) : facadeR(b.z0 + b.len);
  const q = (list: [number, number][]) => planePts(c, pl, list);
  const out: React.ReactNode[] = [];
  out.push(<polygon key="w" points={q([[0, -b.h], [b.len, -b.h], [b.len, 0], [0, 0]])} fill={b.wall} stroke={C.ink} strokeWidth={4} />);
  // soubassement et corniche
  out.push(<polygon key="s" points={q([[0, -60], [b.len, -60], [b.len, 0], [0, 0]])} fill="#8C7A5A" opacity={0.55} />);
  out.push(<polygon key="c" points={q([[0, -b.h], [b.len, -b.h], [b.len, -b.h + 22], [0, -b.h + 22]])} fill="#F4EEDD" stroke={C.ink} strokeWidth={3} />);
  out.push(<polygon key="r" points={q([[-4, -b.h - 40], [b.len + 4, -b.h - 40], [b.len + 4, -b.h], [-4, -b.h]])} fill="#A4472E" stroke={C.ink} strokeWidth={3} />);
  // fenêtres à persiennes, deux étages
  const n = Math.max(1, Math.floor(b.len / 70));
  for (let k = 0; k < n; k++) {
    const u = (b.len / n) * (k + 0.5);
    for (const [v0, v1] of [[-b.h + 70, -b.h + 210], [-b.h + 260, -b.h + 400]] as [number, number][]) {
      if (v1 > -90) continue;
      out.push(<polygon key={`f${k}${v0}`} points={q([[u - 20, v0], [u + 20, v0], [u + 20, v1], [u - 20, v1]])} fill="#2A2020" stroke={C.ink} strokeWidth={3} />);
      out.push(<polygon key={`sl${k}${v0}`} points={q([[u - 38, v0], [u - 20, v0], [u - 20, v1], [u - 38, v1]])} fill={b.shutter} stroke={C.ink} strokeWidth={3} />);
      out.push(<polygon key={`sr${k}${v0}`} points={q([[u + 20, v0], [u + 38, v0], [u + 38, v1], [u + 20, v1]])} fill={b.shutter} stroke={C.ink} strokeWidth={3} />);
      out.push(<polygon key={`b${k}${v0}`} points={q([[u - 30, v1], [u + 30, v1], [u + 30, v1 + 8], [u - 30, v1 + 8]])} fill="#F4EEDD" stroke={C.ink} strokeWidth={2} />);
    }
    // porte ou boutique au rez-de-chaussée
    out.push(<polygon key={`d${k}`} points={q([[u - 24, -170], [u + 24, -170], [u + 24, 0], [u - 24, 0]])} fill="#5A3418" stroke={C.ink} strokeWidth={3} />);
  }
  if (b.sign) {
    out.push(<polygon key="sg" points={q([[b.len / 2 - 70, -232], [b.len / 2 + 70, -232], [b.len / 2 + 70, -196], [b.len / 2 - 70, -196]])} fill="#2A1D17" stroke={C.ink} strokeWidth={3} />);
    out.push(<PlaneText key="st" c={c} pl={pl} at={[b.len / 2, -206]} size={26} anchor="middle" fill="#E8C35A" weight={900} spacing={2}>{b.sign}</PlaneText>);
  }
  return <g>{out}</g>;
};

// Avis sanitaire collé sur la façade gauche
const PestePoster: React.FC<{ c: Cam; k: number }> = ({ c, k }) => {
  const pl = facadeL(30);
  const u0 = 380;
  const v0 = -150;
  const s = Math.min(1, k);
  const q = (list: [number, number][]) => planePts(c, pl, list.map(([u, v]) => [u0 + (u - u0) * s, v0 + (v - v0) * s] as [number, number]));
  return (
    <g opacity={Math.min(1, k * 1.5)}>
      <polygon points={q([[310, -260], [450, -260], [450, -40], [310, -40]])} fill="#F4EEDD" stroke={C.ink} strokeWidth={5} />
      <polygon points={q([[318, -252], [442, -252], [442, -48], [318, -48]])} fill="none" stroke="#B5302A" strokeWidth={4} />
      {s > 0.9 && <PlaneText c={c} pl={pl} at={[u0, -186]} size={46} anchor="middle" weight={1000} fill="#B5302A" spacing={2}>PESTE</PlaneText>}
      {s > 0.9 && <PlaneText c={c} pl={pl} at={[u0, -136]} size={18} anchor="middle" weight={900}>DANGER</PlaneText>}
      {s > 0.9 && <PlaneText c={c} pl={pl} at={[u0, -96]} size={14} anchor="middle" weight={800}>tuez les rats</PlaneText>}
    </g>
  );
};

// Bouche d'égout en fonte, toute neuve
const Grate: React.FC<{ c: Cam; at: V3; r: number; eyes?: [number, number][] }> = ({ c, at, r, eyes = [] }) => {
  const ring = (rr: number, n = 40) => Array.from({ length: n }, (_, i) => ({ x: at.x + Math.cos((i / n) * Math.PI * 2) * rr, y: 0.2, z: at.z + Math.sin((i / n) * Math.PI * 2) * rr }));
  const bars = [];
  for (let k = -3; k <= 3; k++) {
    const x = at.x + (k * r) / 4.2;
    const half = Math.sqrt(Math.max(0, (r * 0.8) ** 2 - (x - at.x) ** 2));
    bars.push(<polyline key={k} points={pts(c, [{ x, y: 0.3, z: at.z - half }, { x, y: 0.3, z: at.z + half }], false)} stroke="#4A4E55" strokeWidth={10} strokeLinecap="round" />);
  }
  return (
    <g>
      <polygon points={pts(c, ring(r * 1.08))} fill="#3A3A3E" stroke={C.ink} strokeWidth={6} />
      <polygon points={pts(c, ring(r * 0.82))} fill="#0E0A0A" />
      {eyes.map(([dx, dz], i) => {
        const e = project(c, { x: at.x + dx, y: 0.4, z: at.z + dz });
        return (
          <g key={i}>
            <circle cx={e.x - 1.6 * e.s} cy={e.y} r={0.9 * e.s} fill="#FFE27A" />
            <circle cx={e.x + 1.6 * e.s} cy={e.y} r={0.9 * e.s} fill="#FFE27A" />
          </g>
        );
      })}
      {bars}
      <polygon points={pts(c, ring(r * 0.82))} fill="none" stroke="#5C6068" strokeWidth={8} />
      <PlaneText c={c} pl={ground} at={[at.x, -at.z + r * 0.95]} size={2.6} anchor="middle" fill="#8A8E96" weight={900} spacing={0.8}>ÉGOUTS · HANOÏ</PlaneText>
    </g>
  );
};

// Au premier plan : queues coupées et une pièce d'un cent tombées sur la chaussée
const Litter: React.FC<{ c: Cam }> = ({ c }) => {
  const tails: V3[][] = [
    [{ x: -8, y: 0.2, z: 24 }, { x: -6.5, y: 0.2, z: 25.5 }, { x: -5, y: 0.2, z: 24.5 }, { x: -3.5, y: 0.2, z: 25.5 }],
    [{ x: 5, y: 0.2, z: 27 }, { x: 6.5, y: 0.2, z: 25.8 }, { x: 8.5, y: 0.2, z: 26.6 }],
  ];
  const coin = project(c, { x: 1, y: 0.2, z: 20 });
  return (
    <g>
      {tails.map((list, i) => {
        const s = project(c, list[0]).s;
        const line = pts(c, list, false);
        return (
          <g key={i}>
            <polyline points={line} fill="none" stroke={C.ink} strokeWidth={0.7 * s} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={line} fill="none" stroke="#C99393" strokeWidth={0.38 * s} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      <ellipse cx={coin.x} cy={coin.y} rx={1.3 * coin.s} ry={0.5 * coin.s} fill="#B87333" stroke={C.ink} strokeWidth={4} />
      <ellipse cx={coin.x} cy={coin.y} rx={0.35 * coin.s} ry={0.13 * coin.s} fill={C.ink} />
    </g>
  );
};

const Ground: React.FC<{ c: Cam }> = ({ c }) => {
  const ruts = [-60, -25, 30, 70].map((x) => (
    <polyline key={x} points={pts(c, [5, 80, 200, 400, 700, 1100].map((z) => ({ x: x + Math.sin(z / 90) * 6, y: 0, z })), false)} stroke="#A9814E" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
  ));
  const stones = [];
  for (let i = 0; i < 40; i++) {
    const x = ((i * 53) % 260) - 130;
    const z = 20 + ((i * 97) % 520);
    const p = project(c, { x, y: 0, z });
    if (p.s <= 0) continue;
    stones.push(<ellipse key={i} cx={p.x} cy={p.y} rx={2.6 * p.s} ry={1.1 * p.s} fill="#9A7448" opacity={0.7} />);
  }
  return (
    <g>
      <polygon points={planePts(c, ground, [[-STREET, -1200], [STREET, -1200], [STREET, -2], [-STREET, -2]])} fill="#C9A26A" />
      {/* caniveau à droite */}
      <polygon points={planePts(c, ground, [[STREET - 30, -1200], [STREET - 14, -1200], [STREET - 14, -2], [STREET - 30, -2]])} fill="#6B5A44" />
      {ruts}
      {stones}
    </g>
  );
};

const Sky: React.FC<{ c: Cam; id: string }> = ({ c, id }) => {
  const v = project(c, { x: 0, y: 0, z: 100000 });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2={v.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7FB6D8" />
          <stop offset="0.7" stopColor="#F3D9A4" />
          <stop offset="1" stopColor="#FFE7B0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#${id}-sky)`} />
    </g>
  );
};

// Flamboyant en fleurs qui déborde de la gauche
const Tree: React.FC<{ c: Cam }> = ({ c }) => {
  const blobs: [number, number, number, number][] = [[-170, 640, 300, 120], [-110, 700, 260, 110], [-190, 560, 420, 130], [-60, 690, 420, 90]];
  return (
    <g>
      {blobs.map(([x, y, z, r], i) => {
        const p = project(c, { x, y, z });
        if (p.s <= 0) return null;
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={r * p.s} fill={i % 2 ? '#4E8C47' : '#3F7A3A'} stroke={C.ink} strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((k) => (
              <circle key={k} cx={p.x + Math.cos(k * 1.9 + i) * r * 0.6 * p.s} cy={p.y + Math.sin(k * 1.9 + i) * r * 0.5 * p.s} r={r * 0.12 * p.s} fill="#D9452E" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

// Fils du tramway électrique tendus d'une façade à l'autre
const Wires: React.FC<{ c: Cam }> = ({ c }) => (
  <g>
    {[300, 520, 820].map((z) => (
      <polyline key={z} points={pts(c, [-STREET, -STREET / 2, 0, STREET / 2, STREET].map((x, i) => ({ x, y: 520 - [0, 18, 24, 18, 0][i], z })), false)} fill="none" stroke={C.ink} strokeWidth={3} />
    ))}
  </g>
);

export type StreetCast = { who: Who; at: V3; rotate?: number; expr?: Expr; look?: { x: number; y: number }; hands?: { l?: V3; r?: V3 }; holdTails?: boolean; seed?: number };

export const Rue: React.FC<{
  c: Cam;
  frame: number;
  cast?: StreetCast[];
  rats?: { at: V3; tail: 'full' | 'stub' | 'none'; mood?: RatMood; flip?: boolean; size?: number }[];
  eyes?: boolean;
  night?: number; // 0 → 1 : la rue s'assombrit (menace de la peste)
  peste?: number; // pop de l'affiche « PESTE » sur la façade gauche
  id?: string;
}> = ({ c, frame, cast = [], rats = [], eyes = true, night = 0, peste = 0, id = 'rue' }) => {
  const sun = project(c, { x: 0, y: 120, z: 100000 });
  // de l'arrière vers l'avant : les rats et personnages les plus lointains d'abord
  const actors = [
    ...cast.map((m) => ({ z: m.at.z, node: <CastBean key={m.who} c={c} m={m} frame={frame} /> })),
    ...rats.map((r, i) => {
      const p = project(c, r.at);
      return { z: r.at.z, node: p.s > 0 ? <Rat key={`r${i}`} x={p.x} y={p.y} scale={p.s * (r.size ?? 0.16)} tail={r.tail} mood={r.mood} flip={r.flip} /> : null };
    }),
  ].sort((a, b) => b.z - a.z);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id={`${id}-sun`} cx={sun.x} cy={sun.y} r={900} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF1C4" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#FFD98A" stopOpacity="0.4" />
          <stop offset="1" stopColor="#FFB85C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-vig`} cx={540} cy={900} r={1250} gradientUnits="userSpaceOnUse">
          <stop offset="0.55" stopColor="#120A16" stopOpacity="0" />
          <stop offset="1" stopColor="#120A16" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <Sky c={c} id={id} />
      <rect width={1080} height={1920} fill={`url(#${id}-sun)`} />
      {[...LEFT].reverse().map((b) => <Facade key={`L${b.z0}`} c={c} b={b} side="L" />)}
      {[...RIGHT].reverse().map((b) => <Facade key={`R${b.z0}`} c={c} b={b} side="R" />)}
      {peste > 0 && <PestePoster c={c} k={peste} />}
      <Ground c={c} />
      <Wires c={c} />
      <rect width={1080} height={1920} fill={`url(#${id}-sun)`} opacity={0.35} style={{ mixBlendMode: 'screen' }} />
      <Grate c={c} at={{ x: 8, y: 0, z: 54 }} r={24} eyes={eyes ? [[-9, -3], [5, -9], [11, 3], [-3, 9]] : []} />
      <Litter c={c} />
      {actors.map((a) => a.node)}
      {night > 0 && <rect width={1080} height={1920} fill="#14204A" opacity={0.7 * night} style={{ mixBlendMode: 'multiply' }} />}
      <rect width={1080} height={1920} fill={`url(#${id}-vig)`} />
    </svg>
  );
};

const CastBean: React.FC<{ c: Cam; m: StreetCast; frame: number }> = ({ c, m, frame }) => {
  const p = project(c, m.at);
  if (p.s <= 0) return null;
  const look = LOOKS[m.who];
  const hand = (v?: V3) => (v ? project(c, v) : undefined);
  return (
    <g>
      <ellipse cx={p.x} cy={p.y} rx={34 * p.s} ry={7 * p.s} fill="#000" opacity={0.25} />
      <Bean
        x={p.x}
        y={p.y}
        scale={(p.s * STREET_HEAD_R) / 100}
        rotate={m.rotate ?? 0}
        body={look.body}
        outfit={look.outfit}
        hairBack={look.hairBack}
        hair={look.hair}
        face={look.face}
        expr={m.expr ?? 'neutre'}
        look={m.look}
        bob={breathe(frame, m.seed ?? 0)}
        blink={blinking(frame, m.seed ?? 0)}
        hands={{ l: hand(m.hands?.l), r: hand(m.hands?.r) }}
        inHandR={m.holdTails ? <TailBunch /> : undefined}
      />
    </g>
  );
};
