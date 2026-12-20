import React from 'react';
import { Bean, Expr } from '../../characters/Bean';
import { C } from '../../lib/theme';
import { Cam, Plane, V3, curvePts, onPlane, planeMatrix, planePts, project, pts } from '../../lib/camera';
import { blinking, breathe } from '../../lib/anim';
import { LOOKS, Who } from './cast';
import { AGLOE, DESK_Y, HEAD_R, MAP_H, MAP_W, WALL_Z, agloeWorld, desk, map, wall } from './world';

// Décor du bureau (General Drafting, concurrent, archives) et tout ce qui est posé dessus.
// Chaque élément reçoit la caméra : le même décor sert à tous les cadrages.

export const PlaneText: React.FC<{
  c: Cam; pl: Plane; at: [number, number]; size: number; children: string; fill?: string; weight?: number;
  anchor?: 'start' | 'middle' | 'end'; rotate?: number; spacing?: number; opacity?: number;
}> = ({ c, pl, at, size, children, fill = C.ink, weight = 800, anchor = 'start', rotate = 0, spacing = 0, opacity = 1 }) =>
  project(c, onPlane(pl, at[0], at[1])).s <= 0 ? null : (
    <g transform={planeMatrix(c, pl, at[0], at[1])} opacity={opacity}>
      <text transform={`rotate(${rotate})`} fontFamily="Nunito" fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} letterSpacing={spacing}>
        {children}
      </text>
    </g>
  );

export type WallVariant = 'gd' | 'rival' | 'archives';

const WALL_COLORS: Record<WallVariant, { top: string; wood: string; dark: string }> = {
  gd: { top: '#6F8F6A', wood: '#94552B', dark: '#6B3A1C' },
  rival: { top: '#7A4A62', wood: '#5E4A3A', dark: '#3E2E24' },
  archives: { top: '#C9B98A', wood: '#7A5A3A', dark: '#54391F' },
};

const Wall: React.FC<{ c: Cam; variant: WallVariant }> = ({ c, variant }) => {
  const col = WALL_COLORS[variant];
  const plank = [];
  for (let x = -300; x <= 300; x += 22) {
    plank.push(<polyline key={x} points={pts(c, [{ x, y: 0, z: WALL_Z }, { x, y: 110, z: WALL_Z }])} stroke={col.dark} strokeWidth={3} opacity={0.6} />);
  }
  return (
    <g>
      <polygon points={planePts(c, wall, [[-320, -330], [320, -330], [320, 0], [-320, 0]])} fill={col.top} />
      <polygon points={planePts(c, wall, [[-320, -110], [320, -110], [320, 0], [-320, 0]])} fill={col.wood} />
      {plank}
      <polygon points={planePts(c, wall, [[-320, -116], [320, -116], [320, -106], [-320, -106]])} fill={col.dark} stroke={C.ink} strokeWidth={4} />
      {variant === 'gd' && <WallGD c={c} />}
      {variant === 'rival' && <WallRival c={c} />}
      {variant === 'archives' && <WallArchives c={c} />}
    </g>
  );
};

const Clock: React.FC<{ c: Cam; at: V3; r: number }> = ({ c, at, r: rw }) => {
  const p = project(c, at);
  const r = rw * p.s;
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={r} fill="#F3EBD6" stroke={C.ink} strokeWidth={6} />
      <circle cx={p.x} cy={p.y} r={r * 0.82} fill="none" stroke="#5A3418" strokeWidth={3} />
      <line x1={p.x} y1={p.y} x2={p.x} y2={p.y - r * 0.6} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <line x1={p.x} y1={p.y} x2={p.x + r * 0.45} y2={p.y + r * 0.2} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const WallGD: React.FC<{ c: Cam }> = ({ c }) => (
  <g>
    <polygon points={planePts(c, wall, [[-118, -196], [-34, -196], [-34, -126], [-118, -126]])} fill="#5A3418" stroke={C.ink} strokeWidth={5} />
    <polygon points={planePts(c, wall, [[-113, -191], [-39, -191], [-39, -131], [-113, -131]])} fill="#E6D7AE" />
    <polyline points={curvePts(c, wall, [[-108, -140], [-94, -166], [-78, -178], [-62, -172], [-46, -182], [-42, -152], [-60, -140], [-88, -136], [-108, -140]], 6)} fill="#BFD39A" stroke="#4E6B3A" strokeWidth={3} />
    <polyline points={curvePts(c, wall, [[-100, -146], [-80, -158], [-62, -155], [-48, -166]], 6)} fill="none" stroke="#C0392B" strokeWidth={3} />
    <PlaneText c={c} pl={wall} at={[-76, -182]} size={6} anchor="middle" spacing={0.6}>NEW YORK</PlaneText>
    <polygon points={planePts(c, wall, [[28, -184], [100, -184], [100, -158], [28, -158]])} fill="#3A2214" stroke={C.ink} strokeWidth={5} />
    <PlaneText c={c} pl={wall} at={[64, -172]} size={6.6} anchor="middle" fill="#E8C35A" weight={900} spacing={0.5}>GENERAL DRAFTING</PlaneText>
    <PlaneText c={c} pl={wall} at={[64, -163]} size={4.4} anchor="middle" fill="#E8C35A" weight={800} spacing={0.5}>CO. · CARTES ROUTIÈRES</PlaneText>
    <Clock c={c} at={{ x: 84, y: 130, z: WALL_Z }} r={11} />
  </g>
);

// Bureau du concurrent : papier peint sombre, affiche « on copie tout »
const WallRival: React.FC<{ c: Cam }> = ({ c }) => (
  <g>
    {[-110, -70, -30, 10, 50, 90].map((x) => (
      <polyline key={x} points={pts(c, [{ x, y: 112, z: WALL_Z }, { x, y: 330, z: WALL_Z }])} stroke="#6A3E55" strokeWidth={10} opacity={0.6} />
    ))}
    <polygon points={planePts(c, wall, [[-64, -188], [64, -188], [64, -150], [-64, -150]])} fill="#2A1A1A" stroke={C.ink} strokeWidth={5} />
    <PlaneText c={c} pl={wall} at={[0, -172]} size={8} anchor="middle" fill="#E8C35A" weight={900} spacing={0.6}>CARTES « MAISON »</PlaneText>
    <PlaneText c={c} pl={wall} at={[0, -160]} size={4.6} anchor="middle" fill="#E8C35A" weight={800} spacing={0.6}>100 % ORIGINALES (PROMIS)</PlaneText>
    <Clock c={c} at={{ x: -88, y: 140, z: WALL_Z }} r={10} />
  </g>
);

// Archives de Rand McNally : étagères de registres
const WallArchives: React.FC<{ c: Cam }> = ({ c }) => {
  const spines = ['#7A2E2E', '#2F4F7F', '#4E6B3A', '#8A6A3A', '#5A3418', '#6B4A7A'];
  const shelves = [];
  for (let row = 0; row < 3; row++) {
    const y0 = 120 + row * 46;
    shelves.push(<polygon key={`s${row}`} points={planePts(c, wall, [[-130, -y0], [130, -y0], [130, -y0 + 4], [-130, -y0 + 4]])} fill="#54391F" stroke={C.ink} strokeWidth={4} />);
    for (let i = 0; i < 26; i++) {
      const x = -128 + i * 10;
      const h = 30 + ((i * 7 + row * 3) % 9);
      shelves.push(
        <polygon key={`b${row}-${i}`} points={planePts(c, wall, [[x, -y0 - h], [x + 9, -y0 - h], [x + 9, -y0], [x, -y0]])} fill={spines[(i + row * 2) % spines.length]} stroke={C.ink} strokeWidth={3} />,
      );
    }
  }
  return (
    <g>
      {shelves}
      <polygon points={planePts(c, wall, [[-40, -112], [40, -112], [40, -98], [-40, -98]])} fill="#2A1D17" />
    </g>
  );
};

const Desk: React.FC<{ c: Cam }> = ({ c }) => {
  const grain = [];
  for (let x = -90; x <= 90; x += 13) {
    const w = (z: number) => x + Math.sin(z / 23 + x) * 1.6;
    grain.push(
      <polyline key={x} points={pts(c, [-20, 20, 60, 100, 140, 180, 220, 228].map((z) => ({ x: w(z), y: DESK_Y, z })), false)} fill="none" stroke="#7E4A24" strokeWidth={3} opacity={0.45} />,
    );
  }
  return (
    <g>
      <polygon points={planePts(c, desk, [[-96, -232], [96, -232], [96, 20], [-96, 20]])} fill="#A9693A" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {grain}
      {c.pitch < 70 && (
        <polygon points={pts(c, [{ x: -96, y: DESK_Y, z: 232 }, { x: 96, y: DESK_Y, z: 232 }, { x: 96, y: DESK_Y - 5, z: 232 }, { x: -96, y: DESK_Y - 5, z: 232 }])} fill="#6E3D1D" stroke={C.ink} strokeWidth={5} />
      )}
    </g>
  );
};

export type MapVariant = 'gd' | 'rm';

// La carte : `reveal` écrit AGLOE lettre à lettre (0 → 1), `mark` entoure en rouge
export const MapSheet: React.FC<{ c: Cam; variant?: MapVariant; reveal?: number; mark?: number }> = ({ c, variant = 'gd', reveal = 1, mark = 0 }) => {
  const mp = (u: number, v: number) => project(c, onPlane(map, u, v));
  const rm = variant === 'rm';
  const paper = planePts(c, map, [[0, 0], [MAP_W, 0], [MAP_W, MAP_H], [0, MAP_H]]);
  const shadow = pts(c, [[0, 0], [MAP_W, 0], [MAP_W, MAP_H], [0, MAP_H]].map(([u, v]) => {
    const p = onPlane(map, u, v);
    return { x: p.x + 2.5, y: DESK_Y + 0.1, z: p.z - 1.5 };
  }));
  const trees: [number, number][] = [[12, 30], [15, 33], [10, 35], [70, 12], [74, 14], [72, 9], [86, 38], [89, 41], [36, 62], [40, 64], [8, 60], [62, 58], [65, 60]];
  const [ax, ay] = AGLOE;
  const road: [number, number][] = [[0, 47], [20, 43], [40, 37], [ax, ay], [72, 29], [96, 21]];
  const letters = 'AGLOE'.slice(0, Math.round(reveal * 5));
  const ag = mp(ax, ay);
  return (
    <g>
      <polygon points={shadow} fill="#000" opacity={0.25} />
      <polygon points={paper} fill={rm ? '#E3ECEC' : C.paper} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={planePts(c, map, [[3, 3], [MAP_W - 3, 3], [MAP_W - 3, MAP_H - 3], [3, MAP_H - 3]])} fill="none" stroke={rm ? '#3E6A9A' : '#8A6A3A'} strokeWidth={2.5} />
      {[[20, 10], [26, 8], [32, 11], [80, 26], [86, 24], [44, 50], [50, 48]].map(([u, v], i) => (
        <polyline key={`h${i}`} points={planePts(c, map, [[u - 3, v + 1.5], [u, v - 1.5], [u + 3, v + 1.5]])} fill="none" stroke="#9A7A4A" strokeWidth={3} strokeLinejoin="round" />
      ))}
      {trees.map(([u, v], i) => {
        const p = mp(u, v);
        if (p.s <= 0) return null;
        return <ellipse key={`t${i}`} cx={p.x} cy={p.y} rx={1.6 * p.s} ry={1.1 * p.s} fill="#7FA35A" stroke="#4E6B3A" strokeWidth={2} />;
      })}
      <polyline points={curvePts(c, map, [[0, 16], [16, 20], [30, 18], [44, 10], [62, 7], [80, 10], [96, 6]])} fill="none" stroke="#5B8FC7" strokeWidth={6} strokeLinecap="round" />
      <polyline points={curvePts(c, map, [[50, 0], [51, 16], [ax, ay], [57, 52], [55, 72]])} fill="none" stroke="#6B4A2A" strokeWidth={4} strokeDasharray="10 7" />
      <polyline points={curvePts(c, map, road)} fill="none" stroke={C.ink} strokeWidth={11} strokeLinecap="round" />
      <polyline points={curvePts(c, map, road)} fill="none" stroke={rm ? '#E0A030' : '#D2402F'} strokeWidth={6} strokeLinecap="round" />
      {([[22, 58, 'ROSCOE', 'start'], [80, 57, 'ROCKLAND', 'end'], [14, 26, 'BEAVERKILL', 'start']] as const).map(([u, v, name, anchor]) => {
        const p = mp(u, v);
        if (p.s <= 0) return null;
        return (
          <g key={name}>
            <circle cx={p.x} cy={p.y} r={0.9 * p.s} fill={C.ink} />
            <PlaneText c={c} pl={map} at={[anchor === 'end' ? u - 2 : u + 2, v - 1.5]} size={3.4} weight={800} fill="#3A2A1A" anchor={anchor}>{name}</PlaneText>
          </g>
        );
      })}
      {rm ? (
        <>
          <polygon points={planePts(c, map, [[6, 5], [40, 5], [40, 15], [6, 15]])} fill="#3E6A9A" stroke={C.ink} strokeWidth={2.5} />
          <PlaneText c={c} pl={map} at={[23, 10.6]} size={3.6} anchor="middle" weight={900} fill="#FFFFFF">RAND McNALLY</PlaneText>
          <PlaneText c={c} pl={map} at={[23, 13.8]} size={2.3} anchor="middle" weight={700} fill="#FFFFFF">CARTE ROUTIÈRE · NEW YORK</PlaneText>
        </>
      ) : (
        <>
          <polygon points={planePts(c, map, [[6, 6], [30, 6], [30, 15], [6, 15]])} fill="#E3D2A5" stroke="#8A6A3A" strokeWidth={2.5} />
          <PlaneText c={c} pl={map} at={[18, 10.4]} size={3.4} anchor="middle" weight={900}>NEW YORK</PlaneText>
          <PlaneText c={c} pl={map} at={[18, 13.6]} size={2.4} anchor="middle" weight={700}>CARTE ROUTIÈRE</PlaneText>
          <PlaneText c={c} pl={map} at={[90, 66]} size={3} anchor="end" weight={900} fill="#B0322A" rotate={-4}>© GENERAL DRAFTING CO.</PlaneText>
        </>
      )}
      {ag.s > 0 && <ellipse cx={ag.x} cy={ag.y} rx={2.6 * ag.s} ry={1.5 * ag.s} fill="none" stroke={C.ink} strokeWidth={5} />}
      {ag.s > 0 && <circle cx={ag.x} cy={ag.y} r={1.1 * ag.s} fill={C.ink} />}
      {letters && <PlaneText c={c} pl={map} at={[ax + 4, ay + 10]} size={7.5} weight={1000} spacing={0.6}>{letters}</PlaneText>}
      {mark > 0 && (() => {
        // cercle rouge tracé à la main autour du nom
        const ctr = mp(ax + 15, ay + 7);
        const n = 40;
        const ptsList: string[] = [];
        for (let i = 0; i <= Math.round(n * Math.min(1, mark) * 1.1); i++) {
          const a = (i / n) * Math.PI * 2 - 2.2;
          const p = mp(ax + 15 + Math.cos(a) * 19 * (1 + i / 400), ay + 6 + Math.sin(a) * 9);
          ptsList.push(`${p.x},${p.y}`);
        }
        return <polyline points={ptsList.join(' ')} fill="none" stroke="#D0201C" strokeWidth={0.9 * ctr.s} strokeLinecap="round" strokeLinejoin="round" />;
      })()}
    </g>
  );
};

// Calque de copie posé sur la carte, avec la route à moitié décalquée
const Tracing: React.FC<{ c: Cam; progress: number }> = ({ c, progress }) => {
  const [ax, ay] = AGLOE;
  const road: [number, number][] = [[0, 47], [20, 43], [40, 37], [ax, ay], [72, 29], [96, 21]];
  const n = Math.max(2, Math.round(road.length * progress));
  return (
    <g>
      <polygon points={planePts(c, map, [[-2, -3], [70, -3], [70, 70], [-2, 70]])} fill="#F4F6F2" opacity={0.55} stroke="#9AA" strokeWidth={3} />
      <polyline points={curvePts(c, map, road.slice(0, n))} fill="none" stroke="#555" strokeWidth={4} strokeLinecap="round" />
      <polyline points={curvePts(c, map, [[0, 16], [16, 20], [30, 18], [44, 10]])} fill="none" stroke="#777" strokeWidth={3} strokeDasharray="2 6" />
    </g>
  );
};

// Registre du comté ouvert sur le comptoir des archives
export const Ledger: React.FC<{ c: Cam; highlight?: number }> = ({ c, highlight = 0 }) => {
  const book: Plane = { o: { x: -40, y: DESK_Y + 0.6, z: 186 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: -1 } };
  const lines = ['ACKERLY ........ ferme', 'ADAMS ............ scierie', 'AGLOE ............ commerce', 'ALDEN ............ forge', 'ALLEN ............ moulin'];
  return (
    <g>
      <polygon points={planePts(c, book, [[-3, -2], [83, -2], [83, 52], [-3, 52]])} fill="#5A2A1A" stroke={C.ink} strokeWidth={6} />
      <polygon points={planePts(c, book, [[0, 0], [39, 1], [39, 50], [0, 49]])} fill="#F1E6C8" stroke={C.ink} strokeWidth={4} />
      <polygon points={planePts(c, book, [[41, 1], [80, 0], [80, 49], [41, 50]])} fill="#F1E6C8" stroke={C.ink} strokeWidth={4} />
      <PlaneText c={c} pl={book} at={[19.5, 7]} size={3.2} anchor="middle" weight={900}>COMTÉ DE DELAWARE</PlaneText>
      <PlaneText c={c} pl={book} at={[19.5, 11]} size={2.4} anchor="middle" weight={700}>REGISTRE DES COMMERCES</PlaneText>
      {[16, 22, 28, 34, 40].map((v) => <polyline key={v} points={planePts(c, book, [[4, v], [36, v]])} stroke="#B9A57A" strokeWidth={2} />)}
      {lines.map((l, i) => (
        <g key={l}>
          {i === 2 && highlight > 0 && (
            <polygon points={planePts(c, book, [[43, 12 + i * 6 - 3.2], [43 + 35 * highlight, 12 + i * 6 - 3.2], [43 + 35 * highlight, 12 + i * 6 + 1], [43, 12 + i * 6 + 1]])} fill="#F5D33A" opacity={0.85} />
          )}
          <PlaneText c={c} pl={book} at={[44, 12 + i * 6]} size={2.7} weight={i === 2 ? 900 : 700} fill={i === 2 ? C.ink : '#5A4A3A'}>{l}</PlaneText>
        </g>
      ))}
    </g>
  );
};

const Lamp: React.FC<{ c: Cam; shade?: string }> = ({ c, shade = '#2F6B4A' }) => {
  const p = project(c, { x: 0, y: 165, z: 250 });
  const r = 15 * p.s;
  return (
    <g>
      <line x1={p.x} y1={-10} x2={p.x} y2={p.y - r * 0.55} stroke={C.ink} strokeWidth={6} />
      <path d={`M ${p.x - r * 0.28} ${p.y - r * 0.6} L ${p.x + r * 0.28} ${p.y - r * 0.6} L ${p.x + r} ${p.y + r * 0.1} L ${p.x - r} ${p.y + r * 0.1} Z`} fill={shade} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${p.x - r * 0.2} ${p.y - r * 0.52} L ${p.x - r * 0.75} ${p.y + r * 0.02}`} stroke="#fff" strokeOpacity={0.3} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={p.x} cy={p.y + r * 0.1} rx={r} ry={r * 0.22} fill="#FFE9A8" stroke={C.ink} strokeWidth={6} />
    </g>
  );
};

const InkBottle: React.FC<{ c: Cam; at: V3 }> = ({ c, at }) => {
  const p = project(c, at);
  const s = p.s;
  const w = 7 * s;
  const h = 8 * s;
  return (
    <g>
      <ellipse cx={p.x + 2 * s} cy={p.y + 0.6 * s} rx={w * 0.7} ry={w * 0.22} fill="#000" opacity={0.3} />
      <path d={`M ${p.x - w / 2} ${p.y} L ${p.x - w / 2} ${p.y - h * 0.7} Q ${p.x - w / 2} ${p.y - h} ${p.x - w * 0.2} ${p.y - h} L ${p.x + w * 0.2} ${p.y - h} Q ${p.x + w / 2} ${p.y - h} ${p.x + w / 2} ${p.y - h * 0.7} L ${p.x + w / 2} ${p.y} Z`} fill="#1E2A44" stroke={C.ink} strokeWidth={5} />
      <rect x={p.x - w * 0.18} y={p.y - h - 2 * s} width={w * 0.36} height={2.2 * s} fill={C.ink} />
      <rect x={p.x - w * 0.36} y={p.y - h * 0.55} width={w * 0.72} height={h * 0.3} fill="#E9DDBA" stroke={C.ink} strokeWidth={3} />
      <path d={`M ${p.x - w * 0.32} ${p.y - h * 0.85} L ${p.x - w * 0.32} ${p.y - h * 0.12}`} stroke="#5B7BB8" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

const Rolls: React.FC<{ c: Cam }> = ({ c }) => {
  const rolls: V3[] = [{ x: -78, y: DESK_Y + 4, z: 200 }, { x: -70, y: DESK_Y + 4, z: 212 }, { x: -74, y: DESK_Y + 11, z: 206 }];
  return (
    <g>
      {rolls.map((r, i) => {
        const a = project(c, { ...r, x: r.x - 18 });
        const b = project(c, { ...r, x: r.x + 18 });
        const rad = 4 * a.s;
        return (
          <g key={i}>
            <rect x={a.x} y={a.y - rad} width={b.x - a.x} height={rad * 2} fill={i === 2 ? '#E9DAB2' : '#DCC797'} stroke={C.ink} strokeWidth={5} />
            <ellipse cx={b.x} cy={b.y} rx={rad * 0.55} ry={rad} fill="#C9B07A" stroke={C.ink} strokeWidth={5} />
            <ellipse cx={b.x} cy={b.y} rx={rad * 0.18} ry={rad * 0.35} fill="#8A6A3A" />
          </g>
        );
      })}
    </g>
  );
};

export type CastMember = {
  who: Who;
  hip: V3;
  rotate?: number;
  expr?: Expr;
  look?: { x: number; y: number };
  hands?: { l?: V3; r?: V3 };
  pen?: { hand: V3; tip: V3 }; // porte-plume ou crayon dans la main droite
  seed?: number;
};

const Member: React.FC<{ c: Cam; m: CastMember; frame: number; layer: 'body' | 'arms' }> = ({ c, m, frame, layer }) => {
  const p = project(c, m.hip);
  const look = LOOKS[m.who];
  // une main qui viserait un point derrière la caméra est laissée au repos
  const hand = (v?: V3) => {
    if (!v) return undefined;
    const q = project(c, v);
    return q.s > 0 && q.x > -600 && q.x < 1680 && q.y < 2600 ? q : undefined;
  };
  const r = m.pen ? hand(m.pen.hand) : hand(m.hands?.r);
  return (
    <Bean
      x={p.x}
      y={p.y}
      scale={(p.s * HEAD_R) / 100}
      rotate={m.rotate ?? 0}
      body={look.body}
      outfit={look.outfit}
      hairBack={look.hairBack}
      hair={look.hair}
      face={look.face}
      expr={m.expr ?? 'neutre'}
      look={m.look}
      layer={layer}
      bob={breathe(frame, m.seed ?? 0)}
      blink={blinking(frame, m.seed ?? 0)}
      hands={{ l: hand(m.hands?.l), r }}
    />
  );
};

const Pen: React.FC<{ c: Cam; hand: V3; tip: V3; color?: string }> = ({ c, hand, tip, color = '#B5462E' }) => {
  const h = project(c, hand);
  const t = project(c, tip);
  const k = 0.18;
  const back = { x: h.x + (h.x - t.x) * k, y: h.y + (h.y - t.y) * k };
  return (
    <g>
      <line x1={back.x} y1={back.y} x2={t.x} y2={t.y} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <line x1={back.x} y1={back.y} x2={t.x + (back.x - t.x) * 0.25} y2={t.y + (back.y - t.y) * 0.25} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// Lumière : cône de la suspension, flaque sur le point d'intérêt, halo, spot
export const Lighting: React.FC<{ c: Cam; focus: V3; spot?: number; lamp?: boolean; id: string }> = ({ c, focus, spot = 1, lamp = true, id }) => {
  const f = project(c, focus);
  const l = project(c, { x: 0, y: 165, z: 250 });
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-spot`} cx={f.x} cy={f.y - 260} r={1150} gradientUnits="userSpaceOnUse">
          <stop offset="0.25" stopColor="#120A16" stopOpacity="0" />
          <stop offset="0.72" stopColor="#120A16" stopOpacity={0.42 * spot} />
          <stop offset="1" stopColor="#120A16" stopOpacity={Math.min(0.95, 0.75 * spot)} />
        </radialGradient>
        <radialGradient id={`${id}-pool`} cx={f.x} cy={f.y - 30} r={520} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${f.x} ${f.y - 30}) scale(1 0.55) translate(${-f.x} ${-(f.y - 30)})`}>
          <stop offset="0" stopColor="#FFD98A" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFD98A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-bloom`} cx={l.x} cy={l.y + 20} r={330} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF1C4" stopOpacity="0.9" />
          <stop offset="0.25" stopColor="#FFD98A" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFB85C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cone`} x1="0" y1={l.y} x2="0" y2={f.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.28" />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {lamp && <polygon points={`${l.x - 70},${l.y + 30} ${l.x + 70},${l.y + 30} ${f.x + 420},${f.y + 120} ${f.x - 420},${f.y + 120}`} fill={`url(#${id}-cone)`} style={{ mixBlendMode: 'screen' }} />}
      <rect width={1080} height={1920} fill={`url(#${id}-pool)`} style={{ mixBlendMode: 'screen' }} />
      {lamp && <rect width={1080} height={1920} fill={`url(#${id}-bloom)`} style={{ mixBlendMode: 'screen' }} />}
      <rect width={1080} height={1920} fill={`url(#${id}-spot)`} />
    </g>
  );
};

export type DeskContent = 'map' | 'rm' | 'tracing' | 'ledger' | 'none';

export type BureauProps = {
  c: Cam;
  frame: number;
  wall?: WallVariant;
  cast?: CastMember[];
  content?: DeskContent;
  reveal?: number;
  mark?: number;
  tracing?: number;
  highlight?: number;
  spot?: number;
  focus?: V3;
  onDesk?: React.ReactNode; // posé sur le bureau, sous les bras
  front?: React.ReactNode; // au premier plan, avant la lumière
  id?: string;
};

export const Bureau: React.FC<BureauProps> = ({
  c, frame, wall: wallVariant = 'gd', cast = [], content = 'map', reveal = 1, mark = 0, tracing = 1, highlight = 0,
  spot = 1, focus = agloeWorld, onDesk, front, id = 'bureau',
}) => {
  const top = c.pitch > 70; // vue du dessus : ni mur, ni personnages, ni suspension
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <rect width={1080} height={1920} fill="#1B1410" />
      {!top && <Wall c={c} variant={wallVariant} />}
      {!top && cast.map((m) => <Member key={m.who} c={c} m={m} frame={frame} layer="body" />)}
      <Desk c={c} />
      <Rolls c={c} />
      {(content === 'map' || content === 'tracing') && <MapSheet c={c} reveal={reveal} />}
      {content === 'rm' && <MapSheet c={c} variant="rm" mark={mark} />}
      {content === 'tracing' && <Tracing c={c} progress={tracing} />}
      {content === 'ledger' && <Ledger c={c} highlight={highlight} />}
      {onDesk}
      {!top && cast.map((m) => <Member key={m.who} c={c} m={m} frame={frame} layer="arms" />)}
      {!top && cast.filter((m) => m.pen).map((m) => <Pen key={m.who} c={c} hand={m.pen!.hand} tip={m.pen!.tip} color={m.who === 'copieur' ? '#E8C35A' : undefined} />)}
      <InkBottle c={c} at={{ x: -50, y: DESK_Y, z: 194 }} />
      {!top && <Lamp c={c} shade={wallVariant === 'rival' ? '#7A2E2E' : wallVariant === 'archives' ? '#8A6A3A' : undefined} />}
      {front}
      <Lighting c={c} focus={focus} spot={spot} lamp={!top} id={id} />
    </svg>
  );
};

// Distribution par défaut : les deux cartographes penchés sur la carte d'Agloe
export const penOnAgloe = (): { hand: V3; tip: V3 } => ({
  hand: { x: agloeWorld.x - 9, y: DESK_Y + 19, z: agloeWorld.z + 12 },
  tip: { x: agloeWorld.x + 0.6, y: DESK_Y + 0.4, z: agloeWorld.z + 0.4 },
});
