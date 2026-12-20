import React from 'react';
import { C } from '../../lib/theme';
import { Cam, Plane, V3, planeMatrix, planePts, project, pts } from '../../lib/camera';

// Le vrai croisement dans les Catskills : deux chemins de terre, des collines,
// rien d'autre. Variante `lodge` : le pavillon de pêche « Agloe Lodge ».
// Monde en cm, sol à y = 0, croisement centré en (0, 0, 2000).

const X0 = 0;
const Z0 = 2000;
const ROAD = 220; // demi-largeur des chemins

const ground: Plane = { o: { x: 0, y: 0, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: -1 } };

const Pine: React.FC<{ c: Cam; at: V3; h: number }> = ({ c, at, h }) => {
  const b = project(c, at);
  if (b.s <= 0) return null;
  const H = h * b.s;
  const W = H * 0.42;
  return (
    <g>
      <ellipse cx={b.x} cy={b.y} rx={W * 0.6} ry={W * 0.12} fill="#000" opacity={0.18} />
      <rect x={b.x - W * 0.07} y={b.y - H * 0.22} width={W * 0.14} height={H * 0.22} fill="#5A3418" stroke={C.ink} strokeWidth={Math.max(1.5, H * 0.012)} />
      {[0, 1, 2].map((i) => {
        const y0 = b.y - H * (0.15 + i * 0.24);
        const w = W * (1 - i * 0.24);
        return <path key={i} d={`M ${b.x - w / 2} ${y0} L ${b.x} ${y0 - H * 0.42} L ${b.x + w / 2} ${y0} Z`} fill={i % 2 ? '#3E7A4A' : '#356B40'} stroke={C.ink} strokeWidth={Math.max(1.5, H * 0.012)} strokeLinejoin="round" />;
      })}
    </g>
  );
};

const Post: React.FC<{ c: Cam; at: V3; crow?: boolean; frame: number }> = ({ c, at, crow, frame }) => {
  const b = project(c, at);
  const t = project(c, { ...at, y: 120 });
  const w = 9 * b.s;
  return (
    <g>
      <rect x={b.x - w / 2} y={t.y} width={w} height={b.y - t.y} fill="#7A5A3A" stroke={C.ink} strokeWidth={4} />
      {crow && (
        <g transform={`translate(${t.x} ${t.y}) scale(${b.s * 0.9}) rotate(${Math.sin(frame / 9) > 0.92 ? -14 : 0})`}>
          <ellipse cx={0} cy={-12} rx={16} ry={11} fill="#1E1A22" stroke={C.ink} strokeWidth={3} />
          <circle cx={13} cy={-24} r={8} fill="#1E1A22" stroke={C.ink} strokeWidth={3} />
          <path d="M 20 -25 L 31 -22 L 20 -20 Z" fill="#E8B23A" stroke={C.ink} strokeWidth={2} />
          <circle cx={15} cy={-26} r={2.2} fill="#fff" />
          <path d="M -14 -10 L -30 -4 L -14 -4 Z" fill="#1E1A22" stroke={C.ink} strokeWidth={3} />
          <line x1={-2} y1={-2} x2={-2} y2={2} stroke="#E8B23A" strokeWidth={3} />
          <line x1={4} y1={-2} x2={4} y2={2} stroke="#E8B23A" strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// Pavillon de pêche en rondins, pignon face à la route
const Lodge: React.FC<{ c: Cam; k: number }> = ({ c, k }) => {
  const x1 = 360;
  const x2 = 960;
  const z1 = 2300;
  const z2 = 2900;
  const hw = 300 * k;
  const ridge = 470 * k;
  const xm = (x1 + x2) / 2;
  if (k <= 0) return null;
  const front: Plane = { o: { x: x1, y: 0, z: z1 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: -1, z: 0 } };
  const logs = [];
  for (let y = 30; y < hw; y += 34) {
    logs.push(<polyline key={`f${y}`} points={pts(c, [{ x: x1, y, z: z1 }, { x: x2, y, z: z1 }], false)} stroke="#5A3418" strokeWidth={3} />);
    logs.push(<polyline key={`s${y}`} points={pts(c, [{ x: x1, y, z: z1 }, { x: x1, y, z: z2 }], false)} stroke="#5A3418" strokeWidth={3} />);
  }
  return (
    <g>
      {/* côté gauche */}
      <polygon points={pts(c, [{ x: x1, y: 0, z: z1 }, { x: x1, y: 0, z: z2 }, { x: x1, y: hw, z: z2 }, { x: x1, y: hw, z: z1 }])} fill="#8A5A30" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {/* toit, pan gauche */}
      <polygon points={pts(c, [{ x: x1 - 40, y: hw - 10, z: z1 - 40 }, { x: x1 - 40, y: hw - 10, z: z2 + 40 }, { x: xm, y: ridge, z: z2 + 40 }, { x: xm, y: ridge, z: z1 - 40 }])} fill="#7A2E2E" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {/* façade à pignon */}
      <polygon points={pts(c, [{ x: x1, y: 0, z: z1 }, { x: x2, y: 0, z: z1 }, { x: x2, y: hw, z: z1 }, { x: xm, y: ridge, z: z1 }, { x: x1, y: hw, z: z1 }])} fill="#A06A3A" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {logs}
      <polygon points={pts(c, [{ x: x1 - 40, y: hw - 10, z: z1 - 40 }, { x: xm, y: ridge + 8, z: z1 - 40 }, { x: x2 + 40, y: hw - 10, z: z1 - 40 }, { x: x2 + 40, y: hw + 6, z: z1 - 40 }, { x: xm, y: ridge + 24, z: z1 - 40 }, { x: x1 - 40, y: hw + 6, z: z1 - 40 }])} fill="#7A2E2E" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {/* porte et fenêtres */}
      <polygon points={planePts(c, front, [[250, -190], [350, -190], [350, 0], [250, 0]])} fill="#4A2A16" stroke={C.ink} strokeWidth={5} />
      {[[80, -200], [440, -200]].map(([u, v]) => (
        <g key={u}>
          <polygon points={planePts(c, front, [[u, v], [u + 90, v], [u + 90, v + 80], [u, v + 80]])} fill="#F5D98A" stroke={C.ink} strokeWidth={5} />
          <polyline points={planePts(c, front, [[u + 45, v], [u + 45, v + 80]], false)} stroke={C.ink} strokeWidth={4} />
        </g>
      ))}
      {/* enseigne */}
      <polygon points={planePts(c, front, [[150, -296], [450, -296], [450, -226], [150, -226]])} fill="#3A2214" stroke={C.ink} strokeWidth={5} />
      <g transform={planeMatrix(c, front, 300, -250)}>
        <text fontFamily="Nunito" fontWeight={1000} fontSize={44} fill="#F5D33A" textAnchor="middle" letterSpacing={3}>AGLOE LODGE</text>
      </g>
      {/* cannes à pêche appuyées */}
      {[0, 1].map((i) => (
        <polyline key={i} points={pts(c, [{ x: x2 - 60 + i * 30, y: 0, z: z1 - 20 }, { x: x2 + 60 + i * 50, y: 330, z: z1 - 20 }], false)} stroke={C.ink} strokeWidth={4} />
      ))}
    </g>
  );
};

// Panneau d'entrée d'un village minuscule (pour la chute)
const VillageSign: React.FC<{ c: Cam; k: number }> = ({ c, k }) => {
  if (k <= 0) return null;
  const at = { x: -330, y: 0, z: 1500 };
  const b = project(c, at);
  const t = project(c, { ...at, y: 170 * k });
  const face: Plane = { o: { x: -420, y: 170 * k, z: 1500 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: -1, z: 0 } };
  return (
    <g>
      <rect x={b.x - 5 * b.s} y={t.y} width={10 * b.s} height={b.y - t.y} fill="#7A5A3A" stroke={C.ink} strokeWidth={4} />
      <polygon points={planePts(c, face, [[0, -10], [180, -10], [180, 60], [0, 60]])} fill="#F4EEDC" stroke={C.ink} strokeWidth={5} />
      <g transform={planeMatrix(c, face, 90, 22)}>
        <text fontFamily="Nunito" fontWeight={1000} fontSize={30} fill={C.ink} textAnchor="middle">PETIT-TROU</text>
      </g>
      <g transform={planeMatrix(c, face, 90, 48)}>
        <text fontFamily="Nunito" fontWeight={800} fontSize={20} fill="#B0322A" textAnchor="middle">3 HABITANTS</text>
      </g>
    </g>
  );
};

export const Catskills: React.FC<{ c: Cam; frame: number; lodge?: number; sign?: number }> = ({ c, frame, lodge = 0, sign = 0 }) => {
  const far = 60000;
  const hills = (z: number, amp: number, base: number, col: string, seed: number) => {
    const list: V3[] = [{ x: -90000, y: -2000, z }];
    for (let i = 0; i <= 30; i++) {
      const x = -90000 + i * 6000;
      list.push({ x, y: base + amp * (0.6 + 0.4 * Math.sin(i * 1.3 + seed) * Math.cos(i * 0.7 + seed * 2)), z });
    }
    list.push({ x: 90000, y: -2000, z });
    return <polygon points={pts(c, list)} fill={col} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />;
  };
  const trees: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    const z = 400 + i * 230;
    if (Math.abs(z - Z0) < 500) continue;
    trees.push([side * (520 + ((i * 137) % 900)), z, 380 + ((i * 53) % 260)]);
  }
  for (let i = 0; i < 18; i++) {
    const x = -5000 + i * 600;
    if (Math.abs(x) < 700) continue;
    trees.push([x, Z0 + 700 + ((i * 97) % 600), 420 + ((i * 31) % 200)]);
  }
  trees.sort((a, b) => b[1] - a[1]);
  const cloudX = (frame * 0.6) % 400;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4FA3E0" />
          <stop offset="0.55" stopColor="#A9D8F0" />
          <stop offset="1" stopColor="#FCE9C2" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF6D6" />
          <stop offset="0.4" stopColor="#FFE9A0" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FFE9A0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#sky)" />
      <circle cx={820} cy={300} r={220} fill="url(#sun)" />
      {[[120, 260, 1], [620, 160, 0.8], [360, 420, 0.6]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${((x + cloudX * (0.5 + i * 0.2)) % 1300) - 110} ${y}) scale(${s})`} fill="#FFFFFF" stroke={C.ink} strokeWidth={4}>
          <ellipse cx={0} cy={0} rx={90} ry={34} />
          <ellipse cx={-50} cy={6} rx={50} ry={28} />
          <ellipse cx={50} cy={-12} rx={55} ry={36} />
        </g>
      ))}
      {hills(far, 9000, 2000, '#7FA6C9', 1)}
      {hills(far * 0.55, 5200, 600, '#6E9A7A', 3)}
      {hills(far * 0.3, 2600, 100, '#5E8F55', 5)}
      {/* prairie et chemins */}
      <polygon points={planePts(c, ground, [[-60000, -(far * 0.3)], [60000, -(far * 0.3)], [60000, 300], [-60000, 300]])} fill="#86B24E" stroke={C.ink} strokeWidth={4} />
      <polygon points={planePts(c, ground, [[X0 - ROAD, -12000], [X0 + ROAD, -12000], [X0 + ROAD, 300], [X0 - ROAD, 300]])} fill="#C9A26A" stroke={C.ink} strokeWidth={4} />
      <polygon points={planePts(c, ground, [[-12000, -(Z0 + ROAD)], [12000, -(Z0 + ROAD)], [12000, -(Z0 - ROAD)], [-12000, -(Z0 - ROAD)]])} fill="#C9A26A" stroke={C.ink} strokeWidth={4} />
      {[-90, 90].map((d) => (
        <polyline key={d} points={planePts(c, ground, [[X0 + d, -12000], [X0 + d, 300]], false)} stroke="#A9824A" strokeWidth={5} strokeDasharray="30 40" />
      ))}
      {trees.filter(([, z]) => z > Z0 + 200).map(([x, z, h], i) => <Pine key={`a${i}`} c={c} at={{ x, y: 0, z }} h={h} />)}
      <Lodge c={c} k={lodge} />
      <Post c={c} at={{ x: -300, y: 0, z: Z0 - 320 }} crow={lodge === 0} frame={frame} />
      <Post c={c} at={{ x: -600, y: 0, z: Z0 - 320 }} frame={frame} />
      <polyline points={pts(c, [{ x: -900, y: 95, z: Z0 - 320 }, { x: -300, y: 95, z: Z0 - 320 }], false)} stroke={C.ink} strokeWidth={4} />
      {trees.filter(([, z]) => z <= Z0 + 200).map(([x, z, h], i) => <Pine key={`b${i}`} c={c} at={{ x, y: 0, z }} h={h} />)}
      <VillageSign c={c} k={sign} />
      <rect width={1080} height={1920} fill="#FFB060" opacity={0.06} />
    </svg>
  );
};
