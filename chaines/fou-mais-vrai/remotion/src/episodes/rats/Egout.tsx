import React from 'react';
import { C } from '../../lib/theme';
import { Cam, Plane, V3, project, pts } from '../../lib/camera';
import { PlaneText } from '../agloe/Bureau';
import { Rat, RatMood } from './Rat';

// Égout tout neuf sous le quartier français : voûte de briques, cunette d'eau au centre,
// banquettes de chaque côté. Le tunnel file le long de z ; sol en y = 0.

const W = 110; // demi-largeur du tunnel
const H = 80; // hauteur des piédroits avant la voûte
const RINGS = Array.from({ length: 22 }, (_, i) => 30 + i * 55);

// Profil du tunnel (de la banquette gauche à la droite, en passant par la voûte)
const PROFILE: [number, number][] = [
  [-W, 0], [-W, H * 0.5], [-W, H],
  ...Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI - ((i + 1) / 10) * Math.PI;
    return [Math.cos(a) * W, H + Math.sin(a) * W] as [number, number];
  }),
  [W, H], [W, H * 0.5], [W, 0],
];

const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

const wallL: Plane = { o: { x: -W, y: 0, z: 0 }, u: { x: 0, y: 0, z: 1 }, v: { x: 0, y: -1, z: 0 } };

export type EgoutRat = { at: V3; tail: 'full' | 'stub' | 'none'; mood?: RatMood; flip?: boolean; size?: number };

export const Egout: React.FC<{ c: Cam; frame: number; rats?: EgoutRat[]; hearts?: { at: V3; k: number }[]; id?: string }> = ({ c, frame, rats = [], hearts = [], id = 'egout' }) => {
  const fog = (z: number) => Math.min(1, Math.max(0, (z - 60) / 1000));
  const quads: React.ReactNode[] = [];
  for (let i = RINGS.length - 2; i >= 0; i--) {
    const z0 = RINGS[i];
    const z1 = RINGS[i + 1];
    for (let j = 0; j < PROFILE.length - 1; j++) {
      const [x0, y0] = PROFILE[j];
      const [x1, y1] = PROFILE[j + 1];
      const side = j < 3 || j >= PROFILE.length - 4;
      quads.push(
        <polygon
          key={`${i}-${j}`}
          points={pts(c, [{ x: x0, y: y0, z: z0 }, { x: x1, y: y1, z: z0 }, { x: x1, y: y1, z: z1 }, { x: x0, y: y0, z: z1 }])}
          fill={mix(side ? '#B5643A' : '#A0522D', '#0E0806', fog(z0))}
        />,
      );
    }
    // joint de briques : arc de l'anneau
    quads.push(<polyline key={`r${i}`} points={pts(c, PROFILE.map(([x, y]) => ({ x, y, z: z0 })), false)} fill="none" stroke={mix('#5A2C14', '#0E0806', fog(z0))} strokeWidth={Math.max(1.5, 6 * project(c, { x: 0, y: 0, z: z0 }).s / 4)} />);
  }
  // sol : banquettes et cunette où l'eau coule
  const floor: React.ReactNode[] = [];
  for (let i = RINGS.length - 2; i >= 0; i--) {
    const z0 = RINGS[i];
    const z1 = RINGS[i + 1];
    const t = fog(z0);
    floor.push(<polygon key={`bl${i}`} points={pts(c, [{ x: -W, y: 0, z: z0 }, { x: -36, y: 0, z: z0 }, { x: -36, y: 0, z: z1 }, { x: -W, y: 0, z: z1 }])} fill={mix('#8E6A50', '#0E0806', t)} />);
    floor.push(<polygon key={`br${i}`} points={pts(c, [{ x: 36, y: 0, z: z0 }, { x: W, y: 0, z: z0 }, { x: W, y: 0, z: z1 }, { x: 36, y: 0, z: z1 }])} fill={mix('#8E6A50', '#0E0806', t)} />);
    floor.push(<polygon key={`w${i}`} points={pts(c, [{ x: -36, y: -14, z: z0 }, { x: 36, y: -14, z: z0 }, { x: 36, y: -14, z: z1 }, { x: -36, y: -14, z: z1 }])} fill={mix('#3F6B66', '#0E0806', t)} />);
  }
  // reflets qui défilent sur l'eau
  const flow = [];
  for (let k = 0; k < 14; k++) {
    const z = 40 + ((k * 83 + frame * 6) % 1100);
    const x = ((k * 37) % 50) - 25;
    flow.push(<polyline key={k} points={pts(c, [{ x, y: -13.8, z }, { x: x + 8, y: -13.8, z: z + 22 }], false)} stroke="#9FD3C8" strokeWidth={4} opacity={0.6 * (1 - fog(z))} strokeLinecap="round" />);
  }
  const far = project(c, { x: 0, y: 70, z: RINGS[RINGS.length - 1] });
  const actors = [
    ...rats.map((r, i) => ({ z: r.at.z, node: (() => { const p = project(c, r.at); return p.s > 0 ? <Rat key={`r${i}`} x={p.x} y={p.y} scale={p.s * (r.size ?? 0.16)} tail={r.tail} mood={r.mood} flip={r.flip} /> : null; })() })),
    ...hearts.map((h, i) => ({ z: h.at.z, node: (() => { const p = project(c, h.at); if (p.s <= 0 || h.k <= 0) return null; const s = p.s * 0.09 * Math.min(1, h.k); return <path key={`h${i}`} transform={`translate(${p.x} ${p.y - h.k * 40}) scale(${s})`} d="M 0 30 C -60 -10 -30 -60 0 -30 C 30 -60 60 -10 0 30 Z" fill="#E8607A" stroke={C.ink} strokeWidth={8} opacity={Math.min(1, 2 - h.k)} />; })() })),
  ].sort((a, b) => b.z - a.z);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id={`${id}-torch`} cx={540} cy={1000} r={1100} gradientUnits="userSpaceOnUse">
          <stop offset="0.3" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.7" />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#0E0806" />
      <circle cx={far.x} cy={far.y} r={120 * far.s} fill="#050303" />
      {quads}
      {floor}
      {flow}
      <PlaneText c={c} pl={wallL} at={[420, -104]} size={6} anchor="middle" fill="#F4EEDD" weight={900} spacing={1}>ÉGOUT N° 1 · 1902</PlaneText>
      {actors.map((a) => a.node)}
      <rect width={1080} height={1920} fill={`url(#${id}-torch)`} />
    </svg>
  );
};
