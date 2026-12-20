import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec } from '../../lib/rig3d';
import { C } from '../../lib/theme';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Label } from '../hasard3/objets';
import { Cheval } from '../jarre3/Route';
import { handWorld } from '../sieste3/objets';
import { LOOKS } from './cast';
import { PigExpr, Tenue, Truie } from './Cochon';
import { Archives, BERCEAU, BOX, BUREAU_Y, BUREAU_Z, Berceau, GIBET, Gibet, HUISSIER, Interieur, Rue, TABLE_TOP, TABLE_Z, Tribunal, VICOMTE } from './Decors';
import { Claie, Couronne, Gants, Livre, Perdu, Quittance } from './objets';

// Épisode 13 en 3D : la truie de Falaise (1386), jugée et pendue — la légende et le seul document.
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Lieux : tribunal du vicomte, rue de Falaise (et de Paris en 1131), maison de la famille, gibet,
// salle d'archives d'aujourd'hui. La légende (1826) est en sépia avec un tampon ; la pendaison
// n'est jamais montrée.

const TRI: PostSettings = { bloom: 0.55, bloomThreshold: 0.85, saturation: 0.18, contrast: 0.14, vignette: 1.0 };
const EXT: PostSettings = { bloom: 0.35, bloomThreshold: 0.9, saturation: 0.2, contrast: 0.1, vignette: 0.8 };
const INT: PostSettings = { bloom: 0.5, bloomThreshold: 0.85, saturation: 0.15, contrast: 0.16, vignette: 1.1 };
const ARC: PostSettings = { bloom: 0.4, bloomThreshold: 0.88, saturation: 0.1, contrast: 0.1, vignette: 0.85 };
const SEPIA: PostSettings = { saturation: -0.55, contrast: 0.18, grain: 0.08 };

type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode; range?: number; sepia?: boolean };

// Habillage « légende » : virage sépia + tampon
const Legende: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => (
  <AbsoluteFill>
    {children}
    <AbsoluteFill style={{ background: '#c89a58', mixBlendMode: 'multiply', opacity: 0.42 }} />
    <AbsoluteFill style={{ boxShadow: 'inset 0 0 220px 60px rgba(60,36,12,0.55)' }} />
    <div style={{ position: 'absolute', right: 120, top: 150, transform: `rotate(8deg) scale(${Math.min(1, pop(f, 0) * 1.0 || 1)})`, border: '10px solid #A8201C', borderRadius: 18, padding: '6px 26px', fontFamily: FONT, fontWeight: 1000, fontSize: 64, color: '#A8201C', letterSpacing: 3, background: 'rgba(244,234,210,0.75)' }}>
      LA LÉGENDE
    </div>
  </AbsoluteFill>
);

const wrap = (sepia: boolean | undefined, f: number, node: React.ReactElement) => (sepia ? <Legende f={f}>{node}</Legende> : node);

const Tr: React.FC<SceneP> = ({ c, f, focus, post, acts = [], children, range = 1.8, sepia }) => wrap(sepia, f,
  <Scene3D cam={c} post={{ ...TRI, ...(sepia ? SEPIA : {}), focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={0.2}>
    <Tribunal frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>,
);
const Ru: React.FC<SceneP & { paris?: boolean }> = ({ c, f, focus, post, acts = [], children, range = 3, paris, sepia }) => wrap(sepia, f,
  <Scene3D cam={c} post={{ ...EXT, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 3, ...post }} env={0.3}>
    <Rue frame={f} paris={paris} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>,
);
const In: React.FC<SceneP> = ({ c, f, focus, post, acts = [], children, range = 1.5 }) => (
  <Scene3D cam={c} post={{ ...INT, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={0.12}>
    <Interieur frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Gi: React.FC<SceneP & { corde?: number }> = ({ c, f, focus, post, acts = [], children, range = 3, corde }) => (
  <Scene3D cam={c} post={{ ...EXT, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 3, ...post }} env={0.3}>
    <Gibet frame={f} corde={corde} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ar: React.FC<SceneP> = ({ c, f, focus, post, acts = [], children, range = 1.2 }) => (
  <Scene3D cam={c} post={{ ...ARC, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={0.35}>
    <Archives frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const head = (at: V3, h = 1.6): V3 => [at[0], at[1] + h * 0.82, at[2]];
const yawTo = (c: CamSpec, at: V3) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
type Ex = Act['expr'];

const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// ---- distribution
const PIG: V3 = [BOX[0], 0.06, BOX[2]]; // truie dans le box, face au public (+z)
const PIG_HEAD: V3 = [PIG[0], 0.62, PIG[2] + 0.55];
const truie = (f: number, expr: PigExpr, extra: Partial<React.ComponentProps<typeof Truie>> = {}) => <Truie at={PIG} f={f} expr={expr} seed={2} {...extra} />;
const HUIS: V3 = [-0.95, 0, -1.3];
const huissier = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'huissier', at: HUIS, h: 1.6, expr, seed: 3, tilt: 6, ...extra });
const vicomte = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'vicomte', at: VICOMTE, h: 1.6, expr, seed: 5, tilt: -4, ...extra });
const AVOCAT: V3 = [0.95, 0, -0.9];
const PERE_IN: V3 = [1.1, 0, -0.5];
const HIST: V3 = [0, 0, -1.85];
const historien = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'historien', at: HIST, h: 1.6, expr, seed: 8, tilt: 6, ...extra });
const BOURREAU: V3 = [1.2, 0.14, -3.6];
const QUIT: V3 = [-0.15, BUREAU_Y + 0.005, BUREAU_Z + 0.12];

// ===== L0 — « Accusée, levez-vous. » Sauf que l'accusée… est une truie.
const Salle: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.15, 1.25, 3.6], [-0.25, 1.15, -1.6], 48, -2), cam([-0.2, 1.2, 3.1], [-0.25, 1.1, -1.6], 48, -1), ease(f, 0, d + 10));
  return (
    <Tr c={c} f={f} focus={PIG_HEAD} range={4} acts={[
      huissier('colere', { gest: 'leve', talk: f < 40, tilt: 10, look: { x: 8, y: 0 } }),
      vicomte('blase', { look: { x: 0, y: 6 } }),
    ]}>
      {truie(f, 'neutre', { look: { x: -6, y: 0 } })}
    </Tr>
  );
};
const Accusee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.08, 0.95, 2.0], [0, 0.6, -0.2], 40), cam([0.04, 0.9, 1.7], [0, 0.6, -0.2], 40), ease(f, 0, d));
  const k = cue(0, 'truie');
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} focus={PIG_HEAD} range={0.6}>{truie(f, 'innocent', { look: { x: 0, y: 4 } })}</Tr>
      <Card k={pop(f, k - 2)} text="ACCUSÉE :" sub="UNE TRUIE" y={260} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L1 — Nous sommes à Falaise, en Normandie, en 1386. Et elle est accusée de meurtre.
const Falaise: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, 1.7, 8], [0, 6, -60], 50), cam([0.1, 1.6, 5], [0, 6.5, -60], 50), ease(f, 0, d + 20));
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        { who: 'paysan1', at: walkTo([-1.4, 0, -2], [-1.0, 0, 1], f, 0, d), h: 1.6, expr: 'neutre', walk: true, seed: 1 },
        { who: 'paysan2', at: [1.5, 0, -6], h: 1.6, expr: 'neutre', seed: 2 },
      ]}>
        <Truie at={walkTo([1.2, 0, -1], [0.6, 0, 2], f, 0, d)} f={f} walk s={0.9} seed={4} expr="content" />
        <Truie at={[-1.6, 0, -9]} ry={0.8} f={f} s={0.9} seed={6} />
      </Ru>
      <Card k={pop(f, 4)} text="FALAISE, NORMANDIE" sub="1386" y={250} />
    </AbsoluteFill>
  );
};
const Vicomte: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.3, 1.35, -0.6], head(VICOMTE), 40, 3), cam([0.25, 1.38, -0.95], head(VICOMTE), 40, 4), ease(f, 0, d));
  const m = cue(1, 'meurtre');
  return (
    <AbsoluteFill>
      <Tr c={shaken(c, f, m, 0.02)} f={f} focus={head(VICOMTE)} range={0.8} acts={[vicomte('colere', { gest: 'doigt', talk: true, tilt: -10, look: { x: 0, y: 4 } })]} />
      <Bam k={pop(f, m)} text="MEURTRE !" x={540} y={560} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L2 — Elle s'est approchée d'un berceau, et elle a mangé le visage d'un bébé de trois mois.
const Porte: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.9, 0.7, 1.4], [-0.6, 0.6, -1.8], 44, 2), cam([0.85, 0.65, 1.15], [-0.5, 0.55, -1.6], 44, 2), ease(f, 0, d));
  const at = walkTo([-0.9, 0, -2.3], [-0.35, 0, -1.25], f, 0, d);
  return (
    <In c={c} f={f} focus={add(at, [0, 0.6, 0.4])} range={1.6}>
      <Truie at={at} ry={0.55} f={f} walk expr="mechant" seed={2} />
    </In>
  );
};
const BerceauPlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.3, 1.1, 0.7], [0.1, 0.55, -1.2], 44, -3), cam([1.2, 1.05, 0.5], [0.1, 0.55, -1.2], 44, -4), ease(f, 0, d));
  return (
    <In c={c} f={f} focus={add(BERCEAU, [0, 0.6, 0])} range={1}>
      <Truie at={[-0.55, 0, -1.75]} ry={0.9} f={f} expr="mechant" seed={2} look={{ x: 6, y: -4 }} />
    </In>
  );
};

// ===== L3 — L'enfant en est mort.
const Pere: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.2, 1.3, 1.6], head(PERE_IN), 40), cam([0.25, 1.28, 1.4], head(PERE_IN), 40), ease(f, 0, d));
  return <In c={c} f={f} focus={head(PERE_IN)} range={1} acts={[{ who: 'pere', at: PERE_IN, h: 1.6, expr: 'choc', gest: 'tete', tilt: 14, seed: 6, look: { x: -8, y: 6 } }]} />;
};

// ===== L4 — les cochons traînent partout dans les rues…
const RuePlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.6, 0.9, 4.5], [0.2, 0.7, -6], 46, -2), cam([-0.3, 0.95, 2.6], [0.2, 0.75, -6], 46, -2), ease(f, 0, d));
  const pigs: { a: V3; b: V3; s: number; seed: number }[] = [
    { a: [0.9, 0, -1], b: [0.2, 0, 1.2], s: 1, seed: 1 },
    { a: [-1.2, 0, -3], b: [-0.6, 0, -1.2], s: 0.9, seed: 3 },
    { a: [1.6, 0, -6], b: [0.9, 0, -4.4], s: 1, seed: 5 },
    { a: [-0.4, 0, -9], b: [-1.2, 0, -7.6], s: 0.5, seed: 7 },
    { a: [0.2, 0, -9.4], b: [-0.6, 0, -8.2], s: 0.5, seed: 9 },
    { a: [1.7, 0, -12], b: [1.0, 0, -11], s: 1, seed: 11 },
  ];
  return (
    <Ru c={c} f={f} acts={[
      { who: 'paysan3', at: [-2.0, 0, -5], h: 1.6, expr: 'blase', seed: 3, gest: 'hanches' },
      { who: 'paysan4', at: walkTo([2.2, 0, -8], [1.9, 0, -6], f, 0, d), h: 1.6, expr: 'inquiet', walk: true, seed: 4 },
    ]}>
      {pigs.map((p, i) => {
        const at = walkTo(p.a, p.b, f, 0, d);
        return <Truie key={i} at={at} ry={Math.atan2(p.b[0] - p.a[0], p.b[2] - p.a[2])} s={p.s} f={f} walk seed={p.seed} expr={i % 2 ? 'content' : 'neutre'} />;
      })}
    </Ru>
  );
};
const Mange: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.5, 1.25, 2.6], [-1.6, 0.8, -1.0], 44), cam([-0.55, 1.2, 2.3], [-1.6, 0.8, -1.0], 44), ease(f, 0, d));
  const PAY: V3 = [-1.2, 0, -1.9];
  return (
    <Ru c={c} f={f} focus={[-2.0, 0.6, -0.4]} range={2} acts={[{ who: 'paysan2', at: PAY, h: 1.6, expr: 'colere', gest: 'bras', talk: true, seed: 2, tilt: -10 }]}>
      <Truie at={[-2.0, 0, -0.6]} ry={-0.6} f={f} seed={3} expr="content" lean={Math.sin(f / 3) * 3} />
      <Truie at={[-1.5, 0, 0.0]} ry={0.4} s={0.5} f={f} seed={8} expr="content" />
    </Ru>
  );
};

// ===== L5 — Un jeune roi de France en est même mort : en plein Paris, son cheval a trébuché sur un cochon.
const Roi: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 1.4, 6], [0, 2.0, -6], 46, 2), cam([0.5, 1.3, 5.2], [0, 2.0, -6], 46, 2), ease(f, 0, d));
  const z = interpolate(f, [0, d], [-14, -2.5]);
  const bob = Math.abs(Math.sin((f / 30) * Math.PI * 2 * 2.2)) * 0.18;
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} paris focus={[0, 2, z]} range={6} acts={[
        { who: 'prince', at: [0, 1.7 + bob, z + 0.1], h: 1.6, expr: 'joie', pose: 'assis', seed: 9, face: 0, tilt: -6, gest: 'leve' },
      ]}>
        <group position={[0, 0, z]} scale={0.9}><Cheval frame={f} /></group>
      </Ru>
      <Card k={pop(f, 3)} text="PARIS" sub="1131" y={250} />
    </AbsoluteFill>
  );
};
const Trebuche: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.4, 0.5, 2.0], [0, 0.2, -0.5], 44, 4), cam([1.3, 0.45, 1.8], [0, 0.15, -0.5], 44, 5), ease(f, 0, d));
  const t = lin(f, 0, Math.min(d, 50));
  const cx = interpolate(t, [0, 1], [-0.9, 0.7]);
  const roll = t * 9;
  return (
    <AbsoluteFill>
      <Ru c={shaken(c, f, 2, 0.04)} f={f} paris focus={[0, 0.2, -0.4]} range={1.5}>
        <Couronne at={[cx, 0.12 + Math.abs(Math.sin(roll)) * 0.02, -0.4 + t * 0.3]} rot={[Math.PI / 2, 0, -roll]} s={1.1} />
        <Truie at={[-0.6, 0, -1.6]} ry={0.9} f={f} seed={5} expr="peur" />
      </Ru>
      <Bam k={pop(f, 1)} text="PATATRAS !" x={540} y={520} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L6 — Alors à Falaise, pas de pitié. La truie est traitée comme un assassin. Traînée, puis pendue au gibet.
const Sentence: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.45, 1.35, 2.7], [0, 1.1, -1.8], 46, -3), cam([-0.4, 1.32, 2.35], [0, 1.1, -1.8], 46, -3), ease(f, 0, d));
  const a = cue(6, 'assassin');
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} focus={PIG_HEAD} range={3} acts={[vicomte('colere', { gest: 'doigt', talk: true, tilt: -12 }), huissier('choc', { tilt: 12 })]}>
        {truie(f, 'peur', { ry: -0.25, look: { x: 4, y: 8 } })}
      </Tr>
      <Card k={pop(f, a)} text="ASSASSIN" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Trainee: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3.4, 1.6, 4.6], [1.0, 0.8, -0.6], 46, 2), cam([3.1, 1.55, 4.1], [0.9, 0.8, -0.8], 46, 2), ease(f, 0, d));
  const p = walkTo([1.6, 0, 1.2], [1.0, 0, -0.6], f, 0, d);
  const pull: V3 = [p[0] - 0.2, 0.12, p[2] - 0.9];
  return (
    <Gi c={c} f={f} focus={add(p, [0, 0.6, 0])} range={3} acts={[
      { who: 'bourreau', at: pull, h: 1.6, expr: 'blase', walk: true, seed: 4, hands: { r: { x: 120, y: -200 }, l: { x: 90, y: -190 } }, tilt: 6 },
      { who: 'paysan1', at: [-0.5, 0.05, -2.4], h: 1.6, expr: 'choc', seed: 1 },
      { who: 'paysan2', at: [0.3, 0.05, -3.4], h: 1.6, expr: 'inquiet', seed: 2, gest: 'tete' },
    ]}>
      <group position={[p[0], 0.03, p[2] + 0.45]}><Claie at={[0, 0, 0]} ry={-0.3} /></group>
      <Truie at={[p[0], 0.1, p[2] + 0.45]} ry={Math.PI - 0.3} f={f} seed={2} expr="peur" s={0.95} />
      {/* corde du bourreau à la claie */}
      <mesh position={[(pull[0] + p[0]) / 2 + 0.05, 0.6, (pull[2] + p[2]) / 2 - 0.1]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 1.1, 5]} /><meshStandardMaterial color="#b89a64" /></mesh>
    </Gi>
  );
};
const GibetPlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.4, 0.6, -0.5], [0.2, 3.6, -6], 50, 6), cam([1.2, 0.55, -1.0], [0.25, 3.7, -6], 50, 7), ease(f, 0, d));
  return <Gi c={c} f={f} corde={0} />;
};

// ===== L7-L10 — la légende (sépia)
const LegendePlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.9, 1.4, 4.4], [-0.3, 1.3, 1.6], 44, 2), cam([0.8, 1.35, 3.9], [-0.3, 1.3, 1.6], 44, 2), ease(f, 0, d));
  return (
    <Tr sepia c={c} f={f} focus={[-0.3, 1.3, 1.9]} range={2} acts={[
      { who: 'paysan1', at: [-0.75, 0, 1.9], h: 1.6, expr: 'malin', talk: true, seed: 1, gest: 'explique', tilt: 12 },
      { who: 'paysan2', at: [0.15, 0, 2.1], h: 1.6, expr: 'choc', seed: 2, tilt: -10 },
      { who: 'paysan4', at: [-0.2, 0, 1.2], h: 1.6, expr: 'grin', seed: 4, tilt: 8 },
    ]} />
  );
};
const Masque: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.25, 0.95, 1.9], [0, 0.62, -0.2], 40, -3), cam([0.2, 0.92, 1.65], [0, 0.62, -0.2], 40, -3), ease(f, 0, d));
  const m = cue(8, 'masque');
  const on = f >= m;
  return (
    <AbsoluteFill>
      <Tr sepia c={shaken(c, f, m, 0.015)} f={f} focus={PIG_HEAD} range={0.6}>{truie(f, on ? 'neutre' : 'peur', { tenue: { masque: on } })}</Tr>
      <Bam k={pop(f, m) * 0.68} text="MASQUE HUMAIN" x={540} y={620} rot={-5} />
    </AbsoluteFill>
  );
};
const Habillee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([1.1, 1.0, 1.4], [0, 0.6, -0.4], 42, 2), cam([0.7, 0.95, 1.6], [0, 0.6, -0.4], 42, 2), ease(f, 0, d));
  const v = cue(9, 'veste');
  const cu = cue(9, 'culotte');
  const tenue: Tenue = { masque: true, veste: f >= v, culotte: f >= cu };
  return (
    <AbsoluteFill>
      <Tr sepia c={c} f={f} focus={[0, 0.6, -0.3]} range={1.2}>{truie(f, 'neutre', { tenue, ry: 0.5 })}</Tr>
      <Card k={pop(f, v)} text={f >= cu ? 'VESTE + CULOTTE' : 'VESTE'} y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Gants1: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 0.5, 1.6], [0, 0.22, -0.15], 38, -3), cam([0.25, 0.47, 1.4], [0, 0.22, -0.15], 38, -3), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Tr sepia c={c} f={f} focus={[0, 0.15, -0.14]} range={0.6}>{truie(f, 'content', { tenue: { masque: true, veste: true, culotte: true, gants: true } })}</Tr>
      <Card k={pop(f, 2)} text="GANTS BLANCS" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Avocat: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.5, 1.25, 3.6], [0.45, 0.85, -0.7], 46, 2), cam([0.48, 1.22, 3.25], [0.45, 0.85, -0.7], 46, 2), ease(f, 0, d));
  const n = cue(10, 'neuf');
  return (
    <AbsoluteFill>
      <Tr sepia c={c} f={f} focus={head(AVOCAT)} range={2.4} acts={[{ who: 'avocat', at: AVOCAT, h: 1.6, expr: 'grin', gest: 'explique', talk: true, seed: 7, tilt: -8 }, vicomte('blase')]}>
        {truie(f, 'innocent', { tenue: { masque: true, veste: true, culotte: true, gants: true }, ry: 0.3 })}
      </Tr>
      <Card k={pop(f, n)} text="9 JOURS" sub="DE PROCÈS" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L11 — Sauf qu'un historien, Adrien Dubois, a voulu vérifier.
const Historien: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.4, 1.4, 1.6], head(HIST), 42, -2), cam([0.3, 1.38, 1.3], head(HIST), 42, -2), ease(f, 0, d));
  const n = cue(11, 'Adrien');
  return (
    <AbsoluteFill>
      <Ar c={c} f={f} focus={head(HIST)} range={1.2} acts={[historien(f < n + 20 ? 'pense' : 'malin', { gest: 'menton', tilt: 10 })]}>
        <Quittance at={QUIT} />
        <Livre at={[-0.6, BUREAU_Y + 0.03, BUREAU_Z + 0.1]} />
      </Ar>
      <NameTag k={pop(f, n)} name="ADRIEN DUBOIS" role="historien" y={200} />
    </AbsoluteFill>
  );
};

// ===== L12 — Le masque, la veste, la culotte ? Tout ça sort d'un livre écrit en 1826. Plus de quatre siècles après.
const LivrePlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const L: V3 = [-0.1, BUREAU_Y + 0.03, BUREAU_Z + 0.05];
  const c = move(cam([0.0, 1.35, -0.55], L, 40, 3), cam([0.0, 1.2, -0.7], L, 40, 4), ease(f, 0, d));
  const l = cue(12, 'livre');
  return (
    <AbsoluteFill>
      <Ar c={c} f={f} focus={L} range={0.5}>
        <Livre at={L} rot={[-Math.PI / 2, 0, 0.15]} s={1.3} />
        <Quittance at={[0.4, BUREAU_Y + 0.005, BUREAU_Z + 0.1]} rot={[-Math.PI / 2, 0, -0.3]} />
      </Ar>
      <Card k={pop(f, 4)} text="MASQUE ? VESTE ?" sub="CULOTTE ?" y={250} rot={-3} />
      <Bam k={pop(f, l + 12)} text="1826" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};
const Siecles: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.3, 1.4, 1.4], head(HIST), 42, 2), cam([-0.25, 1.38, 1.2], head(HIST), 42, 2), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Ar c={c} f={f} focus={head(HIST)} range={1.2} acts={[historien('malin', { gest: 'doigt', talk: false, tilt: -10 })]}>
        <Label at={[-0.05, 2.15, -1.6]} text="1386 → 1826" sub="+ 440 ANS" s={0.42} />
      </Ar>
    </AbsoluteFill>
  );
};

// ===== L13 — Le procès de neuf jours ? Il vient d'un manuscrit que personne n'a jamais retrouvé.
const PerduPlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const H: V3 = [1.75, 0, -0.85];
  const c = move(cam([0.3, 1.4, 1.5], [2.35, 1.15, -1.0], 44, -2), cam([0.45, 1.38, 1.3], [2.35, 1.15, -1.0], 44, -2), ease(f, 0, d));
  const r = cue(13, 'retrouvé');
  return (
    <Ar c={c} f={f} focus={[2.3, 1.15, -0.6]} range={2.5} acts={[{ who: 'historien', at: H, h: 1.6, expr: f < r ? 'pense' : 'gene', gest: f < r ? 'menton' : 'bras', seed: 8, tilt: f < r ? 8 : 16, face: -0.9 }]}>
      <Perdu at={[2.6, 1.15, -1.0]} ry={-Math.PI / 2} s={0.95} />
    </Ar>
  );
};

// ===== L14 — Le seul vrai document, c'est un reçu. Celui du bourreau.
const Recu: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.15, 1.5, -0.6], QUIT, 38, 0), cam([-0.15, 1.4, -0.66], QUIT, 38, 0), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Ar c={c} f={f} focus={QUIT} range={0.4} post={{ bloom: 0.3, bloomThreshold: 0.92 }}><Quittance at={QUIT} rot={[-Math.PI / 2, 0, 0]} /></Ar>
      <Card k={pop(f, 3)} text="LE SEUL DOCUMENT" sub="D'ÉPOQUE" y={230} rot={-3} />
    </AbsoluteFill>
  );
};
const Bourreau: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.6, 1.4, -1.6], head(BOURREAU), 42, 3), cam([1.5, 1.38, -1.9], head(BOURREAU), 42, 3), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Gi c={c} f={f} focus={head(BOURREAU)} range={1.4} acts={[{ who: 'bourreau', at: BOURREAU, h: 1.6, expr: 'blase', gest: 'hanches', seed: 4, tilt: 6 }]} />
      <NameTag k={pop(f, 2)} name="NICOLE MORIER" role="bourreau de Falaise" y={200} />
    </AbsoluteFill>
  );
};

// ===== L15 — payé dix sous. Pour avoir traîné, puis pendu, une truie de trois ans.
const DixSous: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.15, 1.45, -0.64], QUIT, 38, 0), cam([-0.15, 1.38, -0.68], QUIT, 38, -2), ease(f, 0, d));
  const s = cue(15, 'dix');
  return (
    <AbsoluteFill>
      <Ar c={c} f={f} focus={QUIT} range={0.4} post={{ bloom: 0.3, bloomThreshold: 0.92 }}><Quittance at={QUIT} hl={f >= s ? 1 : 0} /></Ar>
      <Bam k={pop(f, s)} text="10 SOUS" x={540} y={460} rot={-6} />
    </AbsoluteFill>
  );
};
const Lecture: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.35, 1.45, 1.4], head(HIST), 42, -2), cam([0.3, 1.42, 1.15], head(HIST), 42, -2), ease(f, 0, d));
  const yaw = yawTo(c, HIST);
  const R = { r: { x: 70, y: -230 }, l: { x: -70, y: -230 } };
  return (
    <Ar c={c} f={f} focus={head(HIST)} range={1.2} acts={[historien('pense', { hands: R, face: yaw, tilt: 12, look: { x: 0, y: 10 } })]}>
      <Quittance at={add(handWorld(HIST, 1.6, yaw, { x: 0, y: -235 }, 0.1), [0, 0, 0])} rot={[-0.5, yaw, 0]} s={1.1} hl={1} />
    </Ar>
  );
};
const Papier: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.2, 1.4, 0.0], head(HIST), 40, 2), cam([-0.18, 1.4, -0.15], head(HIST), 40, 2), ease(f, 0, d));
  const yaw = yawTo(c, HIST);
  const R = { r: { x: 80, y: -250 }, l: { x: -60, y: -160 } };
  return (
    <Ar c={c} f={f} focus={head(HIST)} range={0.8} acts={[historien('malin', { hands: R, face: yaw, tilt: -12, look: { x: 4, y: 0 } })]}>
      <Quittance at={handWorld(HIST, 1.6, yaw, R.r, 0.08)} rot={[-0.2, yaw, -0.2]} s={0.9} hl={1} />
    </Ar>
  );
};

// ===== L17 — La truie appartenait au père du bébé. Le même homme a perdu son fils… et sa truie.
const Proprio: React.FC<ShotProps> = ({ f, d, cue }) => {
  const P: V3 = [-0.55, 0, -1.0];
  const c = move(cam([0.15, 1.15, 3.2], [-0.1, 1.0, -1.0], 44), cam([0.1, 1.1, 2.8], [-0.1, 1.0, -1.0], 44), ease(f, 0, d));
  const p = cue(17, 'père');
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} focus={[-0.1, 1, -1]} range={2} acts={[{ who: 'pere', at: P, h: 1.6, expr: 'joie', gest: 'montreD', seed: 6, tilt: 8 }]}>
        <Truie at={[0.45, 0, -0.8]} ry={-0.5} f={f} seed={2} expr="content" />
      </Ru>
      <Card k={pop(f, p)} text="PROPRIÉTAIRE" sub="= LE PÈRE DU BÉBÉ" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Seul: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.7, 1.3, 2.1], [0.9, 0.85, -0.6], 44, -3), cam([0.72, 1.28, 1.85], [0.9, 0.85, -0.6], 44, -3), ease(f, 0, d));
  return <In c={c} f={f} focus={head(PERE_IN)} range={1.6} acts={[{ who: 'pere', at: PERE_IN, h: 1.6, expr: 'peur', gest: 'tete', tilt: 18, seed: 6, look: { x: -10, y: 8 } }]} />;
};

// ===== L18 — quatre jeunes cochons… pour la mort de trois bébés.
const Porcelets: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.2, 1.25, 1.6], [0, 0.6, -3.5], 46), cam([0.15, 1.2, 1.2], [0, 0.6, -3.5], 46), ease(f, 0, d));
  const q = cue(18, 'quatre');
  const xs = [-0.57, -0.19, 0.19, 0.57];
  return (
    <AbsoluteFill>
      <Gi c={c} f={f} focus={[0, 0.5, -3.3]} range={2}>
        {xs.map((x, i) => {
          const k = pop(f, q + i * 5);
          return k > 0 ? <Truie key={i} at={[x, 0.1, -3.3]} ry={(i - 1.5) * 0.15} s={0.5 * Math.min(1, k)} f={f} seed={i + 3} expr="peur" /> : null;
        })}
        <Label at={[0, 1.55, -3.6]} text="1383-1384" s={0.55} />
      </Gi>
      <Card k={pop(f, 3)} text="PAS UNE PREMIÈRE" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Bebes: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.1, 1.5, 2.5], [0.1, 0.7, -0.9], 44), cam([0.1, 1.45, 2.25], [0.1, 0.7, -0.9], 44), ease(f, 0, d));
  return (
    <In c={c} f={f} focus={[0.1, 0.5, -0.9]} range={1.5}>
      {[-0.55, 0.1, 0.75].map((x, i) => <Berceau key={i} at={[x, 0, -0.9 + (i === 1 ? 0.15 : 0)]} ry={0} />)}
      <Label at={[0.1, 1.1, -1.4]} text="3 ENFANTS" s={0.48} />
    </In>
  );
};

// ===== L19 — Pour la justice de l'époque, ce n'est pas une farce… Comme aujourd'hui un chien qui a mordu.
const Justice: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.35, 1.5, -0.4], head(VICOMTE), 40, -3), cam([-0.3, 1.5, -0.8], head(VICOMTE), 40, -3), ease(f, 0, d));
  return <Tr c={c} f={f} focus={head(VICOMTE)} range={0.8} acts={[vicomte('blase', { gest: 'explique', talk: true, tilt: 8 })]} />;
};
const Chien: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, 1.4, 1.5], head(HIST), 42, 2), cam([0.35, 1.4, 1.25], head(HIST), 42, 2), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Ar c={c} f={f} focus={head(HIST)} range={1.2} acts={[historien('inquiet', { gest: 'explique', talk: true, tilt: -8 })]} />
      <Card k={pop(f, 2)} text="AUJOURD'HUI :" sub="LE CHIEN QUI A MORDU" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L20 — Mais le reçu cache un dernier détail. En plus de ses dix sous, le bourreau se fait payer… des gants neufs.
const Detail: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.15, 1.45, -0.64], QUIT, 38, 0), cam([-0.15, 1.3, -0.72], add(QUIT, [0, 0, 0.06]), 38, 3), ease(f, 0, d));
  return <Ar c={c} f={f} focus={QUIT} range={0.4} post={{ bloom: 0.3, bloomThreshold: 0.92 }}><Quittance at={QUIT} hl={1} /></Ar>;
};
const GantsNeufs: React.FC<ShotProps> = ({ f, d }) => {
  const G: V3 = [0.22, BUREAU_Y + 0.02, BUREAU_Z + 0.15];
  const c = move(cam([0.0, 1.5, -0.55], [0.02, BUREAU_Y, BUREAU_Z + 0.12], 40, 2), cam([0.0, 1.42, -0.6], [0.02, BUREAU_Y, BUREAU_Z + 0.12], 40, 2), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Ar c={shaken(c, f, 1, 0.01)} f={f} focus={QUIT} range={0.5} post={{ bloom: 0.35, bloomThreshold: 0.9 }}>
        <Quittance at={QUIT} hl={2} />
        <Gants at={G} rot={[-Math.PI / 2, 0, 0.3]} s={1.0 * Math.min(1, pop(f, 2) || 0)} />
      </Ar>
      <Bam k={pop(f, 1) * 0.66} text="GANTS NEUFS !" x={540} y={480} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L21 — Les gants blancs de la truie… c'étaient peut-être ceux du bourreau.
const B2: V3 = [0.45, 0.14, -3.4];
const Chute: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.2, 1.1, 0.4], [0.1, 1.0, -3.4], 42, -2), cam([-0.15, 1.08, 0.0], [0.1, 1.0, -3.4], 42, -2), ease(f, 0, d));
  const yaw = yawTo(c, B2);
  const H = { r: { x: 70, y: -195 }, l: { x: -50, y: -190 } };
  return (
    <Gi c={c} f={f} focus={head(B2)} range={2} acts={[{ who: 'bourreau', at: B2, h: 1.6, expr: 'malin', hands: H, face: yaw, seed: 4, tilt: 10, look: { x: 0, y: 8 } }]}>
      <Gants at={handWorld(B2, 1.6, yaw, { x: 10, y: -200 }, 0.1)} rot={[0.2, yaw, 0]} s={1.3} />
      <Truie at={[-0.45, 0.12, -3.1]} ry={0.9} f={f} seed={2} expr="innocent" look={{ x: 8, y: 4 }} />
    </Gi>
  );
};
const Final: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.05, 1.05, -0.4], [0.05, 0.95, -3.3], 42, 0), cam([-0.04, 1.02, -0.7], [0.05, 0.95, -3.3], 42, 0), ease(f, 0, d));
  return (
    <Gi c={c} f={f} focus={[0, 0.9, -3.2]} range={1.4} acts={[{ who: 'bourreau', at: B2, h: 1.6, expr: f < 14 ? 'malin' : 'clin', gest: 'leve', seed: 4, tilt: -12 }]}>
      <Gants at={add(handWorld(B2, 1.6, yawTo(c, B2), { x: 88, y: -425 }, 0.08), [0, 0, 0])} rot={[0, yawTo(c, B2), 0]} s={0.9} />
      <Truie at={[-0.4, 0.12, -3.0]} ry={0.25} f={f} seed={2} expr="innocent" look={{ x: 0, y: 2 }} />
    </Gi>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  salle: Salle, accusee: Accusee, falaise: Falaise, vicomte: Vicomte, porte: Porte, berceau: BerceauPlan, pere: Pere,
  rue: RuePlan, mange: Mange, roi: Roi, trebuche: Trebuche, sentence: Sentence, trainee: Trainee, gibet: GibetPlan,
  legende: LegendePlan, masque: Masque, habillee: Habillee, gants1: Gants1, avocat: Avocat, historien: Historien,
  livre: LivrePlan, siecles: Siecles, perdu: PerduPlan, recu: Recu, bourreau: Bourreau, dixsous: DixSous, lecture: Lecture,
  papier: Papier, proprio: Proprio, seul: Seul, porcelets: Porcelets, bebes: Bebes, justice: Justice, chien: Chien,
  detail: Detail, gantsneufs: GantsNeufs, chute: Chute, final: Final,
};
// variables gardées pour les retouches de cadrage
void TABLE_TOP; void TABLE_Z; void HUISSIER; void GIBET;
