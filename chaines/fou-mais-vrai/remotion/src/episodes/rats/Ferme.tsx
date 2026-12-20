import React from 'react';
import { Bean, Expr } from '../../characters/Bean';
import { C } from '../../lib/theme';
import { Cam, project, pts } from '../../lib/camera';
import { blinking, breathe } from '../../lib/anim';
import { LOOKS } from './cast';

// À la sortie de la ville : rizières, paillote, et derrière, des rangées de cages à rats.
// `reveal` (0 → 1) fait surgir les cages, `inspect` donne l'expression de l'inspecteur.

type Box = { x: number; z: number; level: number };

const CAGES: Box[] = [];
for (const z of [300, 360]) {
  for (const x of [-30, 25, 80, 135]) {
    for (let level = 0; level < (z === 360 ? 3 : 2); level++) CAGES.push({ x, z, level });
  }
}
const BW = 50;
const BH = 40;
const BD = 40;

const Cage: React.FC<{ c: Cam; b: Box; k: number; frame: number; i: number }> = ({ c, b, k, frame, i }) => {
  if (k <= 0) return null;
  const y0 = b.level * BH;
  const h = BH * Math.min(1, k);
  const P = (x: number, y: number, z: number) => ({ x: b.x + x, y: y0 + y, z: b.z + z });
  const front = [P(-BW / 2, 0, -BD / 2), P(BW / 2, 0, -BD / 2), P(BW / 2, h, -BD / 2), P(-BW / 2, h, -BD / 2)];
  const top = [P(-BW / 2, h, -BD / 2), P(BW / 2, h, -BD / 2), P(BW / 2, h, BD / 2), P(-BW / 2, h, BD / 2)];
  const sx = b.x > c.x ? -BW / 2 : BW / 2;
  const side = [P(sx, 0, -BD / 2), P(sx, 0, BD / 2), P(sx, h, BD / 2), P(sx, h, -BD / 2)];
  const bars = [];
  for (let t = 1; t < 6; t++) {
    const x = -BW / 2 + (BW / 6) * t;
    bars.push(<polyline key={t} points={pts(c, [P(x, 3, -BD / 2 - 0.5), P(x, h - 3, -BD / 2 - 0.5)], false)} stroke="#4A3220" strokeWidth={5} />);
  }
  // deux rats qui s'agitent derrière les barreaux
  const faces = k >= 1 ? [-12, 11].map((dx, j) => {
    const p = project(c, P(dx, BH * 0.42 + Math.sin(frame / 4 + i * 1.7 + j) * 2, -BD / 2 + 4));
    const s = p.s * 0.09;
    return (
      <g key={j} transform={`translate(${p.x} ${p.y}) scale(${s})`}>
        <circle cx={-30} cy={-28} r={18} fill="#8E8A94" stroke={C.ink} strokeWidth={6} />
        <circle cx={30} cy={-28} r={18} fill="#8E8A94" stroke={C.ink} strokeWidth={6} />
        <circle r={36} fill="#8E8A94" stroke={C.ink} strokeWidth={6} />
        <circle cx={-12} cy={-6} r={6} fill={C.ink} />
        <circle cx={12} cy={-6} r={6} fill={C.ink} />
        <ellipse cx={0} cy={14} rx={7} ry={5} fill="#E9A3A8" />
      </g>
    );
  }) : null;
  return (
    <g>
      <polygon points={pts(c, side)} fill="#8A5A2C" stroke={C.ink} strokeWidth={4} />
      <polygon points={pts(c, top)} fill="#C9934E" stroke={C.ink} strokeWidth={4} />
      <polygon points={pts(c, front)} fill="#2A1A10" stroke={C.ink} strokeWidth={4} />
      {faces}
      {bars}
      <polygon points={pts(c, front)} fill="none" stroke="#B07A3E" strokeWidth={7} />
    </g>
  );
};

const Hut: React.FC<{ c: Cam }> = ({ c }) => {
  const x0 = -260;
  const x1 = -110;
  const z0 = 520;
  const z1 = 640;
  const wall = [{ x: x0, y: 0, z: z0 }, { x: x1, y: 0, z: z0 }, { x: x1, y: 150, z: z0 }, { x: x0, y: 150, z: z0 }];
  const roof = [{ x: x0 - 30, y: 150, z: z0 - 30 }, { x: x1 + 30, y: 150, z: z0 - 30 }, { x: x1 + 10, y: 260, z: (z0 + z1) / 2 }, { x: x0 - 10, y: 260, z: (z0 + z1) / 2 }];
  return (
    <g>
      <polygon points={pts(c, wall)} fill="#C9A060" stroke={C.ink} strokeWidth={5} />
      {[0.2, 0.4, 0.6, 0.8].map((t) => (
        <polyline key={t} points={pts(c, [{ x: x0 + (x1 - x0) * t, y: 0, z: z0 - 0.5 }, { x: x0 + (x1 - x0) * t, y: 150, z: z0 - 0.5 }], false)} stroke="#8A6A3A" strokeWidth={4} />
      ))}
      <polygon points={pts(c, [{ x: -200, y: 0, z: z0 - 1 }, { x: -160, y: 0, z: z0 - 1 }, { x: -160, y: 100, z: z0 - 1 }, { x: -200, y: 100, z: z0 - 1 }])} fill="#2A1A10" />
      <polygon points={pts(c, roof)} fill="#D9B45A" stroke={C.ink} strokeWidth={5} />
      {[0.15, 0.35, 0.55, 0.75].map((t) => (
        <polyline key={t} points={pts(c, [{ x: x0 - 30 + (x1 - x0 + 60) * t, y: 150, z: z0 - 30 }, { x: x0 - 10 + (x1 - x0 + 20) * t, y: 260, z: (z0 + z1) / 2 }], false)} stroke="#A9803A" strokeWidth={4} />
      ))}
    </g>
  );
};

export const Ferme: React.FC<{ c: Cam; frame: number; reveal: number; inspect: Expr }> = ({ c, frame, reveal, inspect }) => {
  const horizon = project(c, { x: 0, y: 0, z: 100000 });
  const paddies = [];
  for (let i = 0; i < 9; i++) {
    const z = 700 + i * 260;
    paddies.push(<polyline key={i} points={pts(c, [{ x: -3000, y: 0, z }, { x: 3000, y: 0, z }], false)} stroke="#9FD3C8" strokeWidth={3} opacity={0.7} />);
  }
  const insp = project(c, { x: -62, y: 0, z: 170 });
  const look = LOOKS.fonctionnaire;
  const sorted = [...CAGES].sort((a, b) => b.z - a.z || a.level - b.level);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="ferme-sky" x1="0" y1="0" x2="0" y2={horizon.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8EC3DE" />
          <stop offset="1" stopColor="#F6E4B8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#ferme-sky)" />
      {/* collines lointaines */}
      <path d={`M 0 ${horizon.y} Q 200 ${horizon.y - 160} 420 ${horizon.y - 40} Q 640 ${horizon.y - 220} 860 ${horizon.y - 60} Q 980 ${horizon.y - 120} 1080 ${horizon.y - 30} L 1080 ${horizon.y} Z`} fill="#7FA37A" stroke={C.ink} strokeWidth={4} />
      <rect x={0} y={horizon.y} width={1080} height={1920 - horizon.y} fill="#7CB36A" />
      {paddies}
      {/* chemin de terre vers les cages */}
      <polygon points={pts(c, [{ x: -40, y: 0, z: -20 }, { x: 60, y: 0, z: -20 }, { x: 40, y: 0, z: 420 }, { x: 0, y: 0, z: 420 }])} fill="#C9A26A" />
      <Hut c={c} />
      {sorted.map((b, i) => <Cage key={`${b.x}-${b.z}-${b.level}`} c={c} b={b} k={Math.min(1, Math.max(0, reveal * 2.2 - (i / sorted.length) * 1.2))} frame={frame} i={i} />)}
      {/* l'inspecteur, à moitié caché derrière un buisson */}
      <Bean x={insp.x} y={insp.y} scale={(insp.s * 28) / 100} rotate={8} body={look.body} outfit={look.outfit} hair={look.hair} face={look.face} expr={inspect} look={{ x: 10, y: 0 }} bob={breathe(frame, 2)} blink={blinking(frame, 2)} />
      {[[-104, 150], [-24, 160]].map(([x, z], i) => {
        const p = project(c, { x, y: 30, z: z as number });
        return <circle key={i} cx={p.x} cy={p.y + 40 * p.s} r={22 * p.s} fill={i % 2 ? '#4E8C47' : '#3F7A3A'} stroke={C.ink} strokeWidth={5} />;
      })}
    </svg>
  );
};

export const FERME_CAM: Cam = { x: 0, y: 130, z: -60, pitch: 8, f: 1050 };
