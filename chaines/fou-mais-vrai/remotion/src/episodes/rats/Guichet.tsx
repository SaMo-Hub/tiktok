import React from 'react';
import { Bean, Expr } from '../../characters/Bean';
import { C } from '../../lib/theme';
import { Cam, Pt, V3, planePts, project, pts } from '../../lib/camera';
import { blinking, breathe } from '../../lib/anim';
import { Lighting, PlaneText } from '../agloe/Bureau';
import { LOOKS, TailBunch, Who } from './cast';
import { Rat } from './Rat';
import { BASKET, DESK_Y, HEAD_R, LEDGER, RAT_SPOT, WALL_Z, desk, onDesk, wall } from './world';

// Bureau des primes du service d'hygiène, Hanoï 1902 : mur ocre colonial, persiennes vertes,
// affiche de la prime, guichet en teck avec registre, pièces et panier de queues.

const Wall: React.FC<{ c: Cam; annule: number }> = ({ c, annule }) => {
  const louvers = (x0: number, x1: number) => {
    const out = [];
    for (let y = 112; y <= 186; y += 6) {
      out.push(<polyline key={y} points={pts(c, [{ x: x0 + 1, y, z: WALL_Z - 0.5 }, { x: x1 - 1, y: y - 2, z: WALL_Z - 0.5 }], false)} stroke="#2C5E47" strokeWidth={3} />);
    }
    return out;
  };
  return (
    <g>
      <polygon points={planePts(c, wall, [[-320, -330], [320, -330], [320, 0], [-320, 0]])} fill="#E1B457" />
      {/* traces d'humidité, plâtre un peu fatigué */}
      {[[-90, -150, 30], [70, -120, 24], [-10, -96, 40]].map(([x, y, r]) => (
        <ellipse key={x} cx={project(c, { x, y: -y, z: WALL_Z }).x} cy={project(c, { x, y: -y, z: WALL_Z }).y} rx={r * project(c, { x, y: -y, z: WALL_Z }).s} ry={r * 0.6 * project(c, { x, y: -y, z: WALL_Z }).s} fill="#C99A43" opacity={0.25} />
      ))}
      {/* soubassement vert */}
      <polygon points={planePts(c, wall, [[-320, -96], [320, -96], [320, 0], [-320, 0]])} fill="#5E7D6A" />
      <polygon points={planePts(c, wall, [[-320, -100], [320, -100], [320, -94], [-320, -94]])} fill="#3E5A49" stroke={C.ink} strokeWidth={4} />
      {/* fenêtre à persiennes ouvertes */}
      <polygon points={planePts(c, wall, [[-150, -190], [-130, -190], [-130, -108], [-150, -108]])} fill="#3F7F62" stroke={C.ink} strokeWidth={4} />
      {louvers(-150, -130)}
      <polygon points={planePts(c, wall, [[-130, -192], [-70, -192], [-70, -106], [-130, -106]])} fill="#5A3418" stroke={C.ink} strokeWidth={5} />
      <polygon points={planePts(c, wall, [[-126, -188], [-74, -188], [-74, -110], [-126, -110]])} fill="#BFE3EC" />
      {/* feuilles de bananier dehors */}
      <polygon points={planePts(c, wall, [[-126, -128], [-112, -150], [-96, -146], [-104, -126], [-126, -112]])} fill="#5FA05A" stroke="#3B6B38" strokeWidth={3} />
      <polygon points={planePts(c, wall, [[-74, -170], [-92, -160], [-100, -138], [-86, -132], [-74, -146]])} fill="#6DB164" stroke="#3B6B38" strokeWidth={3} />
      <polyline points={planePts(c, wall, [[-100, -188], [-100, -110]], false)} stroke="#5A3418" strokeWidth={5} />
      <polyline points={planePts(c, wall, [[-126, -150], [-74, -150]], false)} stroke="#5A3418" strokeWidth={5} />
      <polygon points={planePts(c, wall, [[-70, -190], [-50, -190], [-50, -108], [-70, -108]])} fill="#3F7F62" stroke={C.ink} strokeWidth={4} />
      {louvers(-70, -50)}
      {/* l'affiche de la prime */}
      <polygon points={planePts(c, wall, [[-24, -197], [34, -197], [34, -116], [-24, -116]])} fill="#F1E6C8" stroke={C.ink} strokeWidth={5} />
      <polygon points={planePts(c, wall, [[-21, -194], [31, -194], [31, -119], [-21, -119]])} fill="none" stroke="#B5302A" strokeWidth={3} />
      <PlaneText c={c} pl={wall} at={[5, -182]} size={9.5} anchor="middle" weight={900} fill="#B5302A" spacing={1}>AVIS</PlaneText>
      <PlaneText c={c} pl={wall} at={[5, -175.5]} size={3.4} anchor="middle" weight={800} spacing={0.4}>SERVICE D’HYGIÈNE · HANOÏ</PlaneText>
      <polyline points={planePts(c, wall, [[-14, -172.5], [24, -172.5]], false)} stroke={C.ink} strokeWidth={2} />
      <PlaneText c={c} pl={wall} at={[5, -165]} size={5} anchor="middle" weight={900}>CHASSE AUX RATS</PlaneText>
      <PlaneText c={c} pl={wall} at={[5, -153]} size={7.6} anchor="middle" weight={900} fill="#B5302A">1 CENT</PlaneText>
      <PlaneText c={c} pl={wall} at={[5, -145]} size={5.6} anchor="middle" weight={900}>PAR RAT</PlaneText>
      <PlaneText c={c} pl={wall} at={[5, -137]} size={3.8} anchor="middle" weight={800}>(rapporter la queue)</PlaneText>
      <PlaneText c={c} pl={wall} at={[5, -125]} size={3} anchor="middle" weight={700} opacity={0.7}>1902</PlaneText>
      {annule > 0 && (
        <g transform={`translate(${project(c, { x: 5, y: 158, z: WALL_Z }).x} ${project(c, { x: 5, y: 158, z: WALL_Z }).y}) rotate(-14) scale(${(1 + (1 - Math.min(annule, 1)) * 0.9) * project(c, { x: 5, y: 158, z: WALL_Z }).s})`} opacity={Math.min(1, annule * 1.4)}>
          <rect x={-30} y={-8} width={60} height={16} rx={2} fill="none" stroke="#D0201C" strokeWidth={2} />
          <text y={4.6} fontFamily="Nunito" fontWeight={1000} fontSize={12} fill="#D0201C" textAnchor="middle" letterSpacing={1}>ANNULÉ</text>
        </g>
      )}
      {/* calendrier */}
      <polygon points={planePts(c, wall, [[86, -186], [116, -186], [116, -140], [86, -140]])} fill="#F4EEDD" stroke={C.ink} strokeWidth={4} />
      <polygon points={planePts(c, wall, [[86, -186], [116, -186], [116, -176], [86, -176]])} fill="#B5302A" />
      <PlaneText c={c} pl={wall} at={[101, -179]} size={4} anchor="middle" weight={900} fill="#F4EEDD">JUIN</PlaneText>
      <PlaneText c={c} pl={wall} at={[101, -155]} size={14} anchor="middle" weight={900}>21</PlaneText>
      <PlaneText c={c} pl={wall} at={[101, -145]} size={3.4} anchor="middle" weight={800}>1902</PlaneText>
    </g>
  );
};

// Salle à manger d'une maison du quartier français : papier peint rayé, tableau, horloge
const WallMaison: React.FC<{ c: Cam }> = ({ c }) => {
  const stripes = [];
  for (let x = -300; x <= 300; x += 16) {
    stripes.push(<polygon key={x} points={planePts(c, wall, [[x, -330], [x + 7, -330], [x + 7, -96], [x, -96]])} fill="#9DBFA8" opacity={0.6} />);
  }
  const clock = project(c, { x: 92, y: 160, z: WALL_Z });
  return (
    <g>
      <polygon points={planePts(c, wall, [[-320, -330], [320, -330], [320, 0], [-320, 0]])} fill="#C7DCCB" />
      {stripes}
      <polygon points={planePts(c, wall, [[-320, -96], [320, -96], [320, 0], [-320, 0]])} fill="#7A4A2A" />
      <polygon points={planePts(c, wall, [[-320, -100], [320, -100], [320, -94], [-320, -94]])} fill="#54301A" stroke={C.ink} strokeWidth={4} />
      {/* tableau : un voilier */}
      <polygon points={planePts(c, wall, [[-110, -196], [-36, -196], [-36, -130], [-110, -130]])} fill="#B8862E" stroke={C.ink} strokeWidth={5} />
      <polygon points={planePts(c, wall, [[-104, -190], [-42, -190], [-42, -136], [-104, -136]])} fill="#BFE3EC" />
      <polygon points={planePts(c, wall, [[-104, -150], [-42, -150], [-42, -136], [-104, -136]])} fill="#3F7FA6" />
      <polygon points={planePts(c, wall, [[-80, -150], [-62, -150], [-66, -144], [-76, -144]])} fill="#5A3418" />
      <polygon points={planePts(c, wall, [[-72, -184], [-72, -152], [-58, -152]])} fill="#F4EEDD" stroke={C.ink} strokeWidth={2} />
      <circle cx={clock.x} cy={clock.y} r={12 * clock.s} fill="#F3EBD6" stroke={C.ink} strokeWidth={6} />
      <line x1={clock.x} y1={clock.y} x2={clock.x} y2={clock.y - 7 * clock.s} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <line x1={clock.x} y1={clock.y} x2={clock.x + 5 * clock.s} y2={clock.y + 2 * clock.s} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

// Nappe blanche, assiette de soupe et pain
const Repas: React.FC<{ c: Cam }> = ({ c }) => {
  const plate = project(c, onDesk(-6, 150));
  const bread = project(c, onDesk(40, 160));
  return (
    <g>
      <polygon points={planePts(c, desk, [[-90, -226], [90, -226], [90, 16], [-90, 16]])} fill="#F4F1EA" stroke={C.ink} strokeWidth={5} />
      {[-60, -30, 0, 30, 60].map((x) => <polyline key={x} points={planePts(c, desk, [[x, -226], [x, 16]], false)} stroke="#D9D1C0" strokeWidth={3} />)}
      <ellipse cx={plate.x} cy={plate.y} rx={17 * plate.s} ry={8 * plate.s} fill="#FFFFFF" stroke={C.ink} strokeWidth={5} />
      <ellipse cx={plate.x} cy={plate.y} rx={11 * plate.s} ry={5 * plate.s} fill="#D9A24A" />
      <line x1={plate.x + 20 * plate.s} y1={plate.y - 2 * plate.s} x2={plate.x + 30 * plate.s} y2={plate.y + 4 * plate.s} stroke="#9A9AA0" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={bread.x} cy={bread.y} rx={14 * bread.s} ry={5 * bread.s} fill="#D49A4A" stroke={C.ink} strokeWidth={5} />
      {[-6, 0, 6].map((d) => <line key={d} x1={bread.x + (d - 2) * bread.s} y1={bread.y - 2 * bread.s} x2={bread.x + (d + 2) * bread.s} y2={bread.y + 1 * bread.s} stroke="#8A5A24" strokeWidth={3} />)}
    </g>
  );
};

// Rayon de soleil qui tombe de la fenêtre sur le guichet
const SunBeam: React.FC<{ c: Cam }> = ({ c }) => (
  <polygon
    points={pts(c, [{ x: -126, y: 188, z: WALL_Z }, { x: -74, y: 188, z: WALL_Z }, { x: 10, y: DESK_Y, z: 170 }, { x: -70, y: DESK_Y, z: 120 }])}
    fill="#FFE7A8"
    opacity={0.16}
    style={{ mixBlendMode: 'screen' }}
  />
);

const Desk: React.FC<{ c: Cam }> = ({ c }) => {
  const grain = [];
  for (let x = -90; x <= 90; x += 11) {
    const w = (z: number) => x + Math.sin(z / 19 + x) * 1.4;
    grain.push(<polyline key={x} points={pts(c, [-20, 20, 60, 100, 140, 180, 220, 228].map((z) => ({ x: w(z), y: DESK_Y, z })), false)} fill="none" stroke="#5E2F14" strokeWidth={3} opacity={0.4} />);
  }
  return (
    <g>
      <polygon points={planePts(c, desk, [[-96, -232], [96, -232], [96, 20], [-96, 20]])} fill="#8A4B26" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {grain}
      {c.pitch < 70 && <polygon points={pts(c, [{ x: -96, y: DESK_Y, z: 232 }, { x: 96, y: DESK_Y, z: 232 }, { x: 96, y: DESK_Y - 5, z: 232 }, { x: -96, y: DESK_Y - 5, z: 232 }])} fill="#5A2C12" stroke={C.ink} strokeWidth={5} />}
    </g>
  );
};

// Registre ouvert : le compte du jour record
const Ledger: React.FC<{ c: Cam; count?: string }> = ({ c, count = '20 112' }) => {
  const u0 = LEDGER.x - 27;
  const v0 = -LEDGER.z - 17;
  const page = (a: number, b: number) => planePts(c, desk, [[a, v0], [b, v0], [b, v0 + 34], [a, v0 + 34]]);
  const lines = [];
  for (let k = 0; k < 6; k++) {
    const v = v0 + 14 + k * 3.4;
    lines.push(<polyline key={`l${k}`} points={planePts(c, desk, [[u0 + 3, v], [u0 + 24, v]], false)} stroke="#8C7A5A" strokeWidth={2} />);
  }
  return (
    <g>
      <polygon points={planePts(c, desk, [[u0 - 2, v0 - 1.5], [u0 + 56, v0 - 1.5], [u0 + 56, v0 + 35.5], [u0 - 2, v0 + 35.5]])} fill="#5A1F1A" stroke={C.ink} strokeWidth={5} />
      <polygon points={page(u0, u0 + 27)} fill="#F4EEDD" stroke={C.ink} strokeWidth={3} />
      <polygon points={page(u0 + 27, u0 + 54)} fill="#EFE7D2" stroke={C.ink} strokeWidth={3} />
      <PlaneText c={c} pl={desk} at={[u0 + 13.5, v0 + 6]} size={2.6} anchor="middle" weight={900}>REGISTRE</PlaneText>
      <PlaneText c={c} pl={desk} at={[u0 + 13.5, v0 + 10]} size={2.2} anchor="middle" weight={800}>DES PRIMES</PlaneText>
      {lines}
      <PlaneText c={c} pl={desk} at={[u0 + 40.5, v0 + 8]} size={2.6} anchor="middle" weight={800}>21 juin</PlaneText>
      <PlaneText c={c} pl={desk} at={[u0 + 40.5, v0 + 17]} size={5.6} anchor="middle" weight={900} fill="#B5302A">{count}</PlaneText>
      <PlaneText c={c} pl={desk} at={[u0 + 40.5, v0 + 22.5]} size={2.6} anchor="middle" weight={800}>queues</PlaneText>
    </g>
  );
};

// Pile de pièces d'un cent (percées au centre)
const Coins: React.FC<{ c: Cam; at: V3; n?: number }> = ({ c, at, n = 5 }) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = project(c, { ...at, y: at.y + i * 0.5 });
    const r = 2.6 * p.s;
    out.push(
      <g key={i}>
        <ellipse cx={p.x} cy={p.y} rx={r} ry={r * 0.55} fill="#B87333" stroke={C.ink} strokeWidth={3} />
        {i === n - 1 && <ellipse cx={p.x} cy={p.y} rx={r * 0.3} ry={r * 0.16} fill={C.ink} />}
      </g>,
    );
  }
  return <g>{out}</g>;
};

// Enveloppe convexe de points écran (chaîne monotone)
const hull = (p: Pt[]): Pt[] => {
  const s = [...p].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lo: Pt[] = [];
  for (const q of s) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: Pt[] = [];
  for (const q of [...s].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

// Panier en osier plein de queues de rat
const Basket: React.FC<{ c: Cam; at: V3; r?: number; h?: number }> = ({ c, at, r = 13, h = 12 }) => {
  const ring = (y: number, rr: number, n = 24) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return { x: at.x + Math.cos(a) * rr, y, z: at.z + Math.sin(a) * rr };
    });
  const top = ring(at.y + h, r);
  const bottom = ring(at.y, r * 0.8);
  const body = hull([...top, ...bottom].map((p) => project(c, p)));
  const s = project(c, at).s;
  const weave = [0.25, 0.5, 0.75].map((t) => {
    const front = ring(at.y + h * t, r * (0.8 + 0.2 * t), 24).filter((p) => p.z <= at.z + 1);
    return <polyline key={t} points={pts(c, front.sort((a, b) => a.x - b.x), false)} fill="none" stroke="#7A5230" strokeWidth={3} />;
  });
  // queues qui débordent du panier et retombent en courbe sur le bord
  const smooth = (ctrl: V3[], steps = 6): V3[] => {
    const out: V3[] = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)];
      const p1 = ctrl[i];
      const p2 = ctrl[i + 1];
      const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let k = 0; k < steps; k++) {
        const u = k / steps;
        const f = (a: number, b: number, c2: number, d: number) =>
          0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
        out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y), z: f(p0.z, p1.z, p2.z, p3.z) });
      }
    }
    out.push(ctrl[ctrl.length - 1]);
    return out;
  };
  const ANGLES = [0.4, 1.6, 2.5, 3.6, 4.6, 5.5];
  const tail = (a: number, i: number) => {
    const d = { x: Math.cos(a), z: Math.sin(a) };
    const p = (k: number, dy: number, sw = 0) => ({ x: at.x + d.x * r * k - d.z * sw, y: at.y + h + dy, z: at.z + d.z * r * k + d.x * sw });
    const list = smooth([p(0.35, 1), p(0.8, 4 + (i % 2) * 2), p(1.05, 3, 1.5), p(1.15, -3, 2.5), p(1.2, -8 - (i % 3) * 2, 1)]);
    const line = pts(c, list, false);
    return (
      <g key={a}>
        <polyline points={line} fill="none" stroke={C.ink} strokeWidth={1.5 * s} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={line} fill="none" stroke="#C99393" strokeWidth={0.75 * s} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  // les queues derrière le panier d'abord, puis celles qui pendent devant
  const behind = ANGLES.filter((a) => Math.sin(a) > 0).map((a, i) => tail(a, i));
  const before = ANGLES.filter((a) => Math.sin(a) <= 0).map((a, i) => tail(a, i + 3));
  return (
    <g>
      <ellipse cx={project(c, at).x} cy={project(c, at).y + 4} rx={r * 1.1 * s} ry={r * 0.5 * s} fill="#000" opacity={0.25} />
      {behind}
      <polygon points={body.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="#C9A060" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {weave}
      <polygon points={pts(c, top)} fill="#4A3220" stroke={C.ink} strokeWidth={5} />
      {/* le tas de queues dans le panier */}
      {[0, 1, 2, 3, 4].map((k) => {
        const a = k * 1.3;
        const q = [0, 1, 2, 3].map((j) => ({ x: at.x + Math.cos(a + j * 0.7) * r * (0.2 + j * 0.18), y: at.y + h + 1.5, z: at.z + Math.sin(a + j * 0.7) * r * (0.2 + j * 0.18) }));
        const line = pts(c, q, false);
        return (
          <g key={k}>
            <polyline points={line} fill="none" stroke={C.ink} strokeWidth={1.6 * s} strokeLinecap="round" />
            <polyline points={line} fill="none" stroke="#C99393" strokeWidth={0.8 * s} strokeLinecap="round" />
          </g>
        );
      })}
      {before}
      <polygon points={pts(c, top)} fill="none" stroke="#E2C07A" strokeWidth={4} />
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
  holdTails?: boolean;
  pen?: { hand: V3; tip: V3 };
  seed?: number;
};

const Member: React.FC<{ c: Cam; m: CastMember; frame: number; layer: 'body' | 'arms' }> = ({ c, m, frame, layer }) => {
  const p = project(c, m.hip);
  const look = LOOKS[m.who];
  const hand = (v?: V3) => {
    if (!v) return undefined;
    const q = project(c, v);
    return q.s > 0 && q.x > -600 && q.x < 1680 && q.y < 2600 ? q : undefined;
  };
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
      hands={{ l: hand(m.hands?.l), r: hand(m.pen ? m.pen.hand : m.hands?.r) }}
      inHandR={m.holdTails ? <TailBunch /> : undefined}
    />
  );
};

const Pen: React.FC<{ c: Cam; hand: V3; tip: V3 }> = ({ c, hand, tip }) => {
  const h = project(c, hand);
  const t = project(c, tip);
  const back = { x: h.x + (h.x - t.x) * 0.18, y: h.y + (h.y - t.y) * 0.18 };
  return (
    <g>
      <line x1={back.x} y1={back.y} x2={t.x} y2={t.y} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <line x1={back.x} y1={back.y} x2={t.x + (back.x - t.x) * 0.25} y2={t.y + (back.y - t.y) * 0.25} stroke="#2F4F7F" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

export type GuichetProps = {
  c: Cam;
  frame: number;
  cast?: CastMember[];
  rat?: { at: V3; tail: 'full' | 'stub' | 'none'; mood?: 'neutre' | 'sournois' | 'choc'; flip?: boolean } | null;
  count?: string;
  focus?: V3;
  spot?: number;
  room?: 'bureau' | 'maison';
  annule?: number;
  props?: boolean; // registre, pièces et panier
  id?: string;
};

export const Guichet: React.FC<GuichetProps> = ({ c, frame, cast = [], rat = null, count, focus = onDesk(10, 150), spot = 0.8, room = 'bureau', annule = 0, props = true, id = 'guichet' }) => {
  const top = c.pitch > 70;
  const r = rat ? project(c, rat.at) : null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <rect width={1080} height={1920} fill="#1B1410" />
      {!top && (room === 'maison' ? <WallMaison c={c} /> : <Wall c={c} annule={annule} />)}
      {!top && cast.map((m) => <Member key={m.who} c={c} m={m} frame={frame} layer="body" />)}
      <Desk c={c} />
      {room === 'maison' && <Repas c={c} />}
      {room === 'bureau' && props && (
        <>
          <Ledger c={c} count={count} />
          <Coins c={c} at={onDesk(12, 116)} n={6} />
          <Coins c={c} at={onDesk(22, 108)} n={3} />
          <Coins c={c} at={onDesk(4, 104)} n={2} />
          <Basket c={c} at={BASKET} />
        </>
      )}
      {rat && r && r.s > 0 && <Rat x={r.x} y={r.y} scale={r.s * 0.16} tail={rat.tail} mood={rat.mood} flip={rat.flip} />}
      {!top && cast.map((m) => <Member key={m.who} c={c} m={m} frame={frame} layer="arms" />)}
      {!top && cast.filter((m) => m.pen).map((m) => <Pen key={m.who} c={c} hand={m.pen!.hand} tip={m.pen!.tip} />)}
      {!top && room === 'bureau' && <SunBeam c={c} />}
      <Lighting c={c} focus={focus} spot={spot} lamp={false} id={id} />
    </svg>
  );
};

