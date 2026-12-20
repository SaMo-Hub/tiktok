import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec } from '../../lib/rig3d';
import { C } from '../../lib/theme';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { BANC_Y, BUREAU_Z, Salle, SalleProps, Studio } from '../loto3/Decors';
import { Feuille } from '../loto3/objets';
import { handWorld } from '../sieste3/objets';
import { LOOKS } from './cast';
import { COMPTOIR_Y, COMPTOIR_Z, FORAINE, Foire, HUGO, NUM_BOARD } from './Decors';
import { Billet, Carte, ChequeAZ, Colonne, Grille100, Label, MONTANTS, Piece, Pieces, Pions } from './objets';

// Épisode 12 en 3D : pourquoi on ne sait pas choisir un nombre au hasard.
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Lieux : le stand forain (Decors.tsx), la salle de Yale, l'amphithéâtre de Hill, le bureau et le
// tribunal de l'Arizona (Salle de loto3), le studio des graphiques (Studio de loto3).

const FOI: PostSettings = { bloom: 0.75, bloomThreshold: 0.8, saturation: 0.22, contrast: 0.14, vignette: 0.95 };
const SAL: PostSettings = { bloom: 0.4, bloomThreshold: 0.88, saturation: 0.16, contrast: 0.12, vignette: 0.85 };
const STU: PostSettings = { bloom: 0.7, bloomThreshold: 0.8, saturation: 0.25, contrast: 0.16, vignette: 0.9 };

type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode; range?: number };
const Fo: React.FC<SceneP & { lit?: number | null }> = ({ c, f, focus, post, acts = [], children, lit = null, range = 1.8 }) => (
  <Scene3D cam={c} post={{ ...FOI, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={0.12}>
    <Foire frame={f} lit={lit} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sa: React.FC<SceneP & { k: Omit<SalleProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k, children, range = 1.8 }) => (
  <Scene3D cam={c} post={{ ...SAL, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={0.35}>
    <Salle frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, post, acts = [], children, light, range = 3 }) => (
  <Scene3D cam={c} post={{ ...STU, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 3, ...post }} env={0.25}>
    <Studio light={light}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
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

// ---- distribution du stand
const hugo = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'hugo', at: HUGO, h: 1.6, expr, seed: 1, look: { x: 10, y: -2 }, tilt: 6, ...extra });
const foraine = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'foraine', at: FORAINE, h: 1.6, expr, seed: 4, look: { x: -10, y: 2 }, tilt: -6, ...extra });
const BILLET: V3 = [-0.22, COMPTOIR_Y + 0.034, COMPTOIR_Z + 0.05];
// main droite de Hugo qui plaque le billet (en haut → sur le comptoir)
const plaque = (t: number) => ({ r: { x: 150, y: -330 + 90 * t }, l: { x: -50, y: -150 } });
// main droite de la foraine qui tient la carte à hauteur du visage
const TIENT = { r: { x: -120, y: -300 }, l: { x: 40, y: -160 } };

// ===== L0 — « Hugo parie dix euros que personne ne devinera le nombre qu'il a en tête, entre 1 et 10. »
const OUV_A = cam([0.35, 1.15, 2.5], [-0.05, 1.45, -1.2], 48, -3);
const OUV_B = cam([0.25, 1.2, 2.05], [-0.05, 1.45, -1.2], 48, -2);
const Ouverture: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(OUV_A, OUV_B, ease(f, 0, d + 15));
  const t = ease(f, 2, 9);
  return (
    <Fo c={c} f={f} focus={head(HUGO)} range={3} acts={[
      hugo(f < 10 ? 'malin' : 'grin', { hands: plaque(t), face: yawTo(c, HUGO), tilt: 10 }),
      foraine(f < 12 ? 'neutre' : 'malin', { gest: 'hanches', tilt: -10 }),
    ]}>
      {t > 0.8 && <Billet at={BILLET} rot={[-Math.PI / 2, 0, 0.3]} />}
    </Fo>
  );
};
const Personne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.12, 1.42, 1.65], head(HUGO), 40), cam([-0.18, 1.4, 1.45], head(HUGO), 40), ease(f, 0, d));
  const wink = cue(0, 'devinera');
  return (
    <Fo c={c} f={f} focus={head(HUGO)} range={0.8} acts={[
      hugo(f < wink ? 'malin' : 'clin', { gest: 'tete', tilt: f < wink ? 16 : -10, look: { x: 6, y: 0 }, talk: f < wink }),
    ]} />
  );
};
const Tableau: React.FC<ShotProps> = ({ f, d }) => {
  const look: V3 = [0, NUM_BOARD.y, NUM_BOARD.z];
  const c = move(cam([0.55, 1.95, -0.2], add(look, [0.2, 0, 0]), 42), cam([-0.35, 1.9, -0.35], add(look, [-0.2, 0, 0]), 42), ease(f, 0, d));
  return <Fo c={c} f={f} focus={look} range={1} acts={[foraine('pense', { look: { x: -8, y: -12 }, tilt: 12 })]} />;
};

// ===== L1 — « La foraine retourne sa carte : 7. Hugo a perdu… et ce n'est pas de la magie. »
const ForainePlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.55, 1.4, 0.15], head(FORAINE), 40), cam([0.5, 1.38, -0.05], head(FORAINE), 40), ease(f, 0, d));
  const yaw = yawTo(c, FORAINE);
  return (
    <Fo c={c} f={f} focus={head(FORAINE)} range={0.8} acts={[foraine('malin', { hands: TIENT, face: yaw, tilt: -14, look: { x: 4, y: 0 } })]}>
      <Carte at={handWorld(FORAINE, 1.6, yaw, TIENT.r, 0.06)} n="7" flip={0} ry={yaw} />
    </Fo>
  );
};
const CARTE_AT: V3 = [0.15, 1.28, -1.2];
const CartePlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.17, 1.3, -0.72], CARTE_AT, 40), cam([0.16, 1.29, -0.8], CARTE_AT, 40), ease(f, 0, d));
  const flip = ease(f, 0, 7);
  return (
    <Fo c={shaken(c, f, 7, 0.006)} f={f} focus={CARTE_AT} range={0.3} post={{ bloom: 0.45, bloomThreshold: 0.88 }}>
      <Carte at={CARTE_AT} n="7" flip={flip} ry={0.05} glow={flip > 0.9 ? 0.25 : 0} />
    </Fo>
  );
};
const Perdu: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.3, 1.42, 1.5], head(HUGO), 40), cam([-0.32, 1.4, 1.3], head(HUGO), 40), ease(f, 0, d));
  const p = cue(1, 'perdu');
  return (
    <AbsoluteFill>
      <Fo c={shaken(c, f, 2, 0.03)} f={f} focus={head(HUGO)} range={0.8} acts={[
        hugo(f < p ? 'choc' : 'inquiet', { gest: f < p ? 'bras' : 'tete', tilt: f < p ? 0 : 14, feet: f < 10 ? { l: { x: -40, y: -20 }, r: { x: 40, y: -30 } } : undefined }),
      ]} />
      <Bam k={pop(f, 1)} text="QUOI ?!" x={560} y={560} rot={-6} />
    </AbsoluteFill>
  );
};
const Magie: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.9, 0.95, 1.7], [0.15, 1.55, -1.6], 50, 4), cam([-0.75, 0.9, 1.45], [0.15, 1.6, -1.6], 50, 3), ease(f, 0, d));
  const yaw = yawTo(c, FORAINE);
  const up = { r: { x: -110, y: -420 }, l: { x: 40, y: -160 } };
  return (
    <Fo c={c} f={f} focus={head(FORAINE)} range={2.4} lit={7} acts={[
      foraine(f < 15 ? 'grin' : 'clin', { hands: up, face: yaw, tilt: -12 }),
      hugo('inquiet', { gest: 'tete', tilt: 18, look: { x: 12, y: -4 } }),
    ]}>
      <Carte at={handWorld(FORAINE, 1.6, yaw, up.r, 0.06)} n="7" ry={yaw} glow={0.2} />
    </Fo>
  );
};

// ===== L2 — « Car le 7, c'est le nombre que presque tout le monde choisit. »
const FOULE: { who: string; at: V3; seed: number }[] = [
  { who: 'sonde1', at: [-0.8, 0, 0.2], seed: 1 }, { who: 'sonde2', at: [0.05, 0, 0.5], seed: 2 }, { who: 'sonde3', at: [0.85, 0, 0.15], seed: 3 },
  { who: 'sonde4', at: [-1.2, 0, -1.2], seed: 4 }, { who: 'etudiant1', at: [-0.4, 0, -1.0], seed: 5 }, { who: 'sonde5', at: [0.45, 0, -1.1], seed: 6 },
  { who: 'etudiant3', at: [1.2, 0, -1.3], seed: 7 }, { who: 'etudiant2', at: [-0.75, 0, -2.4], seed: 8 }, { who: 'hugo', at: [0.75, 0, -2.5], seed: 9 },
];
const Monde: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 1.7, 4.4], [0, 1.45, -1], 46), cam([0, 2.1, 5.0], [0, 1.35, -1], 46), ease(f, 0, d));
  return (
    <St c={c} f={f} acts={FOULE.map((p, i) => ({ who: p.who, at: p.at, expr: (['pense', 'malin', 'joie'] as Ex[])[i % 3], seed: p.seed, tilt: ((i % 3) - 1) * 12, gest: (['menton', 'doigt', 'leve'] as const)[i % 3] }))}>
      {FOULE.map((p, i) => pop(f, 3 + i * 3) > 0 && <Label key={i} at={add(p.at, [0, 2.05 + Math.floor(i / 3) * 0.5, 0])} text="7" color="#FFD84A" s={0.75 * Math.min(1.15, pop(f, 3 + i * 3))} />)}
    </St>
  );
};

// ===== L3 — « En 1976, des chercheurs de l'université Yale demandent à 558 personnes de choisir un chiffre, de 0 à 9. »
const DESK_P: V3 = [0.35, 0, BUREAU_Z - 0.62];
const SONDE: V3 = [-0.45, 0, -0.4];
const YALE = { kind: 'bureau' as const, enseigne: 'UNIVERSITÉ YALE', dossier: null };
const Yale: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.6, 1.5, 1.7], [0.1, 1.25, -1.6], 44), cam([-0.45, 1.48, 1.45], [0.1, 1.25, -1.6], 44), ease(f, 0, d));
  const q = cue(3, 'demandent');
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(DESK_P)} range={2.5} k={YALE} acts={[
        { who: 'chercheur', at: DESK_P, expr: f < q ? 'pense' : 'malin', seed: 2, tilt: 8, gest: f < q ? 'ecrit' : 'explique', talk: f >= q, look: { x: -6, y: 4 } },
        { who: 'sonde1', at: SONDE, expr: f < q ? 'neutre' : 'pense', seed: 1, tilt: -8, gest: f < q ? undefined : 'menton', look: { x: 12, y: -2 } },
      ]} />
      <Card k={pop(f, 4)} text="YALE" sub="États-Unis, 1976" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Sondes: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 1.1, 7.5], [0, 0.4, 0], 44), cam([0, 7.5, 8.5], [0, 0, -0.5], 44), ease(f, 0, d + 10));
  return (
    <St c={c} f={f}>
      <Pions />
      <Label at={[0, 2.6, 3.2]} text="558" color="#FFD84A" sub="PERSONNES" s={1.1 * Math.min(1, pop(f, 6))} rx={-0.35} />
    </St>
  );
};
const Chiffre: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.3, 1.42, 1.25], head(SONDE), 40), cam([-0.35, 1.4, 1.1], head(SONDE), 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(SONDE)} range={0.8} k={YALE} acts={[{ who: 'sonde1', at: SONDE, expr: f < 20 ? 'pense' : 'malin', seed: 1, tilt: 16, gest: 'menton', look: { x: 8, y: -10 } }]} />
      <Bam k={pop(f, 10)} text="0 À 9 ?" x={540} y={420} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Au hasard, chaque chiffre devrait sortir une fois sur dix. Le 7, lui, sort plus d'une fois sur quatre. »
// graphique : 1 % = 5 cm ; 10 colonnes de 0 à 9
const COL_X = (i: number) => (i - 4.5) * 0.32;
const PCT = 0.05;
const Dix: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 1.1, 6.6], [0, 0.6, 0], 42), cam([0.15, 1.2, 6.0], [0.1, 0.65, 0], 42), ease(f, 0, d));
  const g = ease(f, 2, 18);
  const lbl = cue(4, 'une');
  return (
    <St c={c} f={f}>
      {Array.from({ length: 10 }, (_, i) => <Colonne key={i} at={[COL_X(i), 0, 0]} h={10 * PCT * g} color="#4A8AE8" label={i} w={0.26} />)}
      {f >= lbl && <Label at={[0, 1.35, 0.3]} text="1 SUR 10" color="#9AD0FF" sub="chacun, si c'était le hasard" s={0.85 * Math.min(1, pop(f, lbl))} />}
    </St>
  );
};
const Quatre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.1, 1.2, 6.0], [0.3, 0.8, 0], 42), cam([0.9, 1.5, 4.2], [0.75, 1.1, 0], 42), ease(f, 0, d));
  const g = ease(f, 3, 16);
  const q = cue(4, 'quatre');
  return (
    <St c={shaken(c, f, 10, 0.04)} f={f}>
      {Array.from({ length: 10 }, (_, i) => <Colonne key={i} at={[COL_X(i), 0, 0]} h={(i === 7 ? 10 + 18.4 * g : 10) * PCT} color={i === 7 ? '#F5B83A' : '#4A8AE8'} glow={i === 7 ? 0.35 : 0} label={i} w={0.26} />)}
      {g > 0.9 && <Label at={[COL_X(7), 28.4 * PCT + 0.45, 0.2]} text="28 %" color="#FFD84A" sub={f >= q ? 'plus d’1 sur 4 !' : undefined} s={0.6} />}
    </St>
  );
};

// ===== L5 — « Une explication : le 7 a l'air plus « au hasard » que les autres. Pas pair, pas rond, pas au bord. »
const ROS: V3 = [0.45, 0, -2.3];
const MED = (z = 0.4, x = 0.45): CamSpec => cam([x, 1.75, z], [0.05, 1.72, -2.9], 40);
const tab = (lines: string[], color?: string) => ({ kind: 'labo' as const, tableau: lines, tableauColor: color });
const Explication: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(MED(1.7, 0.2), MED(1.4, 0.15), ease(f, 0, d));
  return <Sa c={c} f={f} focus={head(ROS)} range={2.4} k={tab(['0 1 2 … 9', 'HASARD ?'], '#F5D33A')} acts={[{ who: 'chercheur', at: ROS, expr: f < 40 ? 'pense' : 'malin', seed: 2, tilt: 14, gest: f < 40 ? 'menton' : 'montreG', look: { x: -12, y: -6 } }]} />;
};
const Pair: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(MED(1.4, 0.15), MED(1.15, 0.1), ease(f, 0, d));
  const r = cue(5, 'rond');
  const b = cue(5, 'bord');
  const lines = f < r ? ['1 3 5 7 9'] : f < b ? ['1 3 7 9'] : ['3 7'];
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(ROS)} range={2.4} k={tab(lines, '#F5D33A')} acts={[{ who: 'chercheur', at: ROS, expr: f < b ? 'malin' : 'grin', seed: 2, tilt: f < b ? -8 : 10, gest: f < b ? 'doigt' : 'leve', talk: f < b }]} />
      <Bam k={f < r ? pop(f, 0) : 0} text="PAS PAIR" x={540} y={1520} rot={-5} />
      <Bam k={f >= r && f < b ? pop(f, r) : 0} text="PAS ROND" x={540} y={1520} rot={5} />
      <Bam k={f >= b ? pop(f, b) : 0} text="PAS AU BORD" x={540} y={1520} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Hugo veut sa revanche : entre 1 et 100, cette fois. Et il choisit… 37. »
const Revanche: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.75, 1.5, 1.75], [0.05, 1.2, -1.0], 44), cam([-0.62, 1.48, 1.5], [0.05, 1.2, -1.0], 44), ease(f, 0, d));
  const t = ease(f, 2, 8);
  const cent = cue(6, '100');
  return (
    <AbsoluteFill>
      <Fo c={shaken(c, f, 8, 0.015)} f={f} focus={head(HUGO)} range={2.4} acts={[
        hugo(f < cent ? 'colere' : 'malin', { hands: f < 20 ? plaque(t) : undefined, gest: f < 20 ? undefined : 'doigt', face: yawTo(c, HUGO), flush: f < cent ? 0.6 : 0, tilt: 8, talk: true }),
        foraine('malin', { gest: 'hanches', tilt: -12 }),
      ]}>
        {t > 0.8 && <><Billet at={BILLET} rot={[-Math.PI / 2, 0, 0.3]} /><Billet at={add(BILLET, [0.06, 0.002, 0.03])} rot={[-Math.PI / 2, 0, -0.2]} /></>}
      </Fo>
      <Bam k={pop(f, cent)} text="1 À 100 !" x={540} y={520} rot={-5} />
    </AbsoluteFill>
  );
};
const Choisit: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.25, 1.48, 1.55], add(head(HUGO), [0, 0.12, 0]), 40), cam([-0.3, 1.46, 1.35], add(head(HUGO), [0, 0.12, 0]), 40), ease(f, 0, d));
  const n = cue(6, '37');
  return (
    <Fo c={c} f={f} focus={head(HUGO)} range={0.8} acts={[hugo(f < n ? 'pense' : 'grin', { gest: f < n ? 'menton' : 'leve', tilt: f < n ? 16 : -8, look: f < n ? { x: 8, y: -12 } : { x: 0, y: 0 } })]}>
      {f >= n && <Label at={add(head(HUGO), [0.02, 0.55, 0.1])} text="37" color="#FFD84A" s={0.32 * Math.min(1.1, pop(f, n))} />}
    </Fo>
  );
};

// ===== L7 — « Raté encore : quand un vidéaste scientifique a sondé deux cent mille personnes, 37, 73 et 77 étaient parmi les plus choisis. »
const Rate: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.7, 1.5, 0.9], [0.2, 1.3, -1.4], 44), cam([-0.62, 1.48, 0.7], [0.2, 1.3, -1.4], 44), ease(f, 0, d));
  const yaw = yawTo(c, FORAINE);
  const up = { r: { x: -110, y: -400 }, l: { x: 40, y: -160 } };
  const flip = ease(f, 2, 9);
  return (
    <Fo c={c} f={f} focus={head(FORAINE)} range={1.4} acts={[
      foraine(flip < 1 ? 'malin' : 'rire', { hands: up, face: yaw, tilt: -10, laugh: flip >= 1 }),
      hugo('choc', { gest: 'bras', tilt: 4, look: { x: 12, y: -4 } }),
    ]}>
      <Carte at={handWorld(FORAINE, 1.6, yaw, up.r, 0.06)} n="37" flip={flip} ry={yaw} glow={0.2} />
    </Fo>
  );
};
const Sondage: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 9.5, 2.5], [0, 0, -0.4], 44), cam([0, 6.5, 5.5], [0, 0, -0.6], 44), ease(f, 0, d + 10));
  return (
    <AbsoluteFill>
      <St c={c} f={f}><Grille100 /></St>
      <Card k={pop(f, 8)} text="200 000" sub="réponses au sondage" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Favoris: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cue(7, '37'), b = cue(7, '73'), e = cue(7, '77');
  const h = (k: number) => 1.6 * ease(f, k, k + 10);
  const c = move(cam([-2.4, 3.4, 8.2], [-0.3, 1.0, 0], 44), cam([-0.9, 3.1, 8.7], [-0.3, 1.0, 0], 44), ease(f, 0, d));
  const lab = (n: number, k: number, at: V3) => f >= k + 6 && <Label key={n} at={at} text={String(n)} color="#FFD84A" s={1.0 * Math.min(1, pop(f, k + 6))} />;
  return (
    <St c={c} f={f}>
      <Grille100 hauts={{ 37: h(a), 73: h(b), 77: h(e), 7: h(a) }} />
      {lab(37, a, [0.93, 2.45, -0.93])}
      {lab(73, b, [-1.55, 2.45, 1.55])}
      {lab(77, e, [0.93, 2.45, 1.55])}
    </St>
  );
};

// ===== L8 — « Alors Hugo change de jeu : il invente une suite de pile ou face. Pile, face, face, pile, face… »
const Invente: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.55, 1.75, 2.2], [-0.05, 1.15, -0.9], 44), cam([0.45, 1.7, 1.9], [-0.05, 1.15, -0.9], 44), ease(f, 0, d));
  return (
    <Fo c={c} f={f} focus={head(HUGO)} range={2} acts={[
      hugo(f < 25 ? 'pense' : 'malin', { gest: 'ecrit', tilt: 12, look: { x: 4, y: 10 } }),
      foraine('blase', { gest: 'hanches', tilt: 14 }),
    ]}>
      <Pieces seq="PFFPF" at={[-0.45, COMPTOIR_Y + 0.075, COMPTOIR_Z + 0.05]} step={0.1} r={0.04} shown={2} />
    </Fo>
  );
};
const PiecesPlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const base = cue(8, 'pile');
  const times = [33, 48, 66, 84, 99].map((x) => base + x);
  const x0 = -0.45;
  const mid = x0 + 0.2;
  const P: V3 = [mid, COMPTOIR_Y + 0.05, COMPTOIR_Z + 0.05];
  const c = move(cam([mid - 0.15, COMPTOIR_Y + 0.14, COMPTOIR_Z + 1.4], add(P, [0, 0.03, 0]), 40), cam([mid + 0.1, COMPTOIR_Y + 0.13, COMPTOIR_Z + 1.25], add(P, [0, 0.03, 0]), 40), ease(f, 0, d));
  return (
    <Fo c={c} f={f} focus={P} range={0.5} acts={[foraine('blase', { gest: 'hanches', tilt: 14 })]}>
      <Pieces seq="PFFPF" at={[x0, COMPTOIR_Y + 0.075, COMPTOIR_Z + 0.05]} step={0.1} r={0.04} times={times} f={f} />
    </Fo>
  );
};

// ===== L9 — « Mauvaise idée. Aux États-Unis, le professeur de maths Theodore Hill donnait ce devoir à ses étudiants. »
const Mauvaise: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, 1.42, 0.2], head(FORAINE), 40), cam([0.38, 1.4, 0.0], head(FORAINE), 40), ease(f, 0, d));
  return <Fo c={c} f={f} focus={head(FORAINE)} range={0.8} acts={[foraine('malin', { gest: 'doigt', tilt: -16, talk: true, look: { x: -6, y: 0 } })]} />;
};
const HILL: V3 = ROS;
const E1: V3 = [-0.75, 0, -0.2];
const E2: V3 = [0.85, 0, 0.0];
const E3: V3 = [-1.5, 0, -1.3];
const hill = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'hill', at: HILL, h: 1.6, expr, seed: 3, tilt: 8, ...extra });
const Hill: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.05, 1.65, 2.9], [0.05, 1.55, -2.5], 44), cam([0.0, 1.65, 2.5], [0.1, 1.55, -2.5], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(HILL)} range={2.2} k={tab(['PILE OU FACE', '× 200'], '#F5D33A')} acts={[
        hill('malin', { gest: 'explique', talk: true, tilt: -8 }),
        { who: 'etudiant1', at: E1, expr: 'neutre', seed: 5, tilt: 10, look: { x: 10, y: -6 } },
        { who: 'etudiant2', at: E2, expr: 'pense', seed: 6, tilt: -10, gest: 'menton', look: { x: -10, y: -6 } },
        { who: 'etudiant3', at: E3, expr: 'blase', seed: 7, tilt: 6 },
      ]} />
      <NameTag k={pop(f, 6)} name="THEODORE HILL" role="prof de maths, États-Unis" />
    </AbsoluteFill>
  );
};

// ===== L10 — « Lancer une vraie pièce deux cents fois… ou faire semblant, et tout inventer. »
const Lancer: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.5, 1.5, 1.9], add(head(E1), [0.1, 0.15, 0]), 42), cam([-0.55, 1.48, 1.7], add(head(E1), [0.1, 0.15, 0]), 42), ease(f, 0, d));
  const yaw = yawTo(c, E1);
  const hand = { r: { x: 70, y: -250 }, l: { x: -50, y: -150 } };
  const hw = handWorld(E1, 1.6, yaw, hand.r, 0.08);
  const T = 26; const t = (f % T) / T;
  const y = hw[1] + 0.05 + 0.5 * 4 * t * (1 - t);
  return (
    <Sa c={c} f={f} focus={head(E1)} range={1} k={tab(['PILE OU FACE', '× 200'], '#F5D33A')} acts={[{ who: 'etudiant1', at: E1, expr: t > 0.3 && t < 0.7 ? 'choc' : 'pense', seed: 5, hands: hand, face: yaw, tilt: 10, look: { x: 6, y: -12 } }]}>
      <Piece at={[hw[0], y, hw[2]]} t="P" r={0.06} spin={f * 0.7} gold />
    </Sa>
  );
};
const Semblant: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.8, 1.45, 1.55], head(E2), 40), cam([0.82, 1.43, 1.35], head(E2), 40), ease(f, 0, d));
  const yaw = yawTo(c, E2);
  const w = cue(10, 'inventer');
  return (
    <Sa c={c} f={f} focus={head(E2)} range={1} k={tab(['PILE OU FACE', '× 200'], '#F5D33A')} acts={[{ who: 'etudiant2', at: E2, expr: f < w ? 'malin' : 'clin', seed: 6, gest: 'ecrit', face: yaw, tilt: f < w ? 12 : -10, look: { x: 4, y: 10 } }]}>
      <Feuille at={handWorld(E2, 1.6, yaw, { x: 0, y: -200 }, 0.18)} rot={[-1.0, yaw, 0]} s={1.1} titre={'P F P F\nF P F P'} sous="« au hasard »" lignes={4} />
    </Sa>
  );
};

// ===== L11 — « Le lendemain, il démasquait la plupart des tricheurs d'un seul coup d'œil. »
const Lendemain: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.55, 1.65, 0.9], head(HILL), 40), cam([0.5, 1.63, 0.6], head(HILL), 40), ease(f, 0, d));
  const yaw = yawTo(c, HILL);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(HILL)} range={1.2} k={tab(['VRAI ?', 'TRICHÉ ?'], '#ff7a6a')} acts={[hill(f < 25 ? 'pense' : 'malin', { gest: 'lit', face: yaw, tilt: 12, look: { x: 0, y: 12 } })]}>
        <Feuille at={handWorld(HILL, 1.6, yaw, { x: 0, y: -215 }, 0.2)} rot={[-1.1, yaw, 0]} s={1.2} titre={'COPIE N° 12'} sous="P F P F P F…" lignes={5} />
      </Sa>
      <Card k={pop(f, 3)} text="LE LENDEMAIN" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Demasque: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.05, 1.45, 1.6], [0.75, 1.35, -0.3], 40), cam([1.0, 1.43, 1.4], [0.75, 1.35, -0.3], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={shaken(c, f, 4, 0.02)} f={f} focus={head(E2)} range={1} k={tab(['VRAI ?', 'TRICHÉ ?'], '#ff7a6a')} acts={[
        { who: 'etudiant2', at: E2, expr: f < 4 ? 'choc' : 'gene', seed: 6, flush: f < 4 ? 0 : 0.8, gest: 'tete', tilt: 14 },
        hill('malin', { gest: 'doigt', tilt: -10 }),
      ]} />
      <Bam k={pop(f, 4)} text="TRICHÉ !" x={560} y={520} rot={-7} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Son astuce : en deux cents vrais lancers, huit fois sur dix, il y a six piles ou six faces d'affilée. »
// une vraie suite (avec une série de six piles) et une fausse (qui alterne trop)
export const VRAIE = 'FPPFFPFPPPPPPFFPFFPPFPFFFPFPPFPFFPPFFF';
const RUN = { from: 7, len: 6 };
export const FAUSSE = 'PFPFFPFPPFPFPFFPFPFPPFPFPFFPFPFPFFPFPF';
const RANG_X0 = -3.6;
const RANG_DX = 0.2;
const Astuce: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tx = -2.4 + 1.6 * lin(f, 0, d);
  const c = cam([tx - 0.3, 0.75, 1.9], [tx + 0.5, 0.25, 0], 42);
  const h = cue(12, 'huit');
  return (
    <St c={c} f={f} focus={[tx + 0.4, 0.2, 0]} range={1.5}>
      <Pieces seq={VRAIE} at={[RANG_X0, 0.16, 0]} step={RANG_DX} r={0.08} />
      {f >= h && <Label at={[tx + 0.5, 0.72, 0.1]} text="8 FOIS SUR 10" color="#FFD84A" sub="sur 200 vrais lancers" s={0.55 * Math.min(1, pop(f, h))} />}
    </St>
  );
};
const Six: React.FC<ShotProps> = ({ f, d }) => {
  const mid = RANG_X0 + (RUN.from + RUN.len / 2 - 0.5) * RANG_DX;
  const c = move(cam([mid - 0.6, 0.65, 1.7], [mid, 0.3, 0], 42), cam([mid - 0.2, 0.7, 1.45], [mid, 0.32, 0], 42), ease(f, 0, d));
  const g = ease(f, 2, 12);
  return (
    <St c={c} f={f} focus={[mid, 0.3, 0]} range={1}>
      <Pieces seq={VRAIE} at={[RANG_X0, 0.16, 0]} step={RANG_DX} r={0.08} run={RUN} lift={g} />
      {g > 0.8 && <Label at={[mid, 0.62, 0.15]} text="6 D'AFFILÉE" color="#FFD84A" s={0.3 * Math.min(1, pop(f, 12))} />}
    </St>
  );
};

// ===== L13 — « Les tricheurs n'osent jamais : six fois pareil, ça n'a pas l'air du hasard. Alors ils alternent. »
const Osent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.95, 1.5, 1.9], [0.75, 1.3, -0.4], 42), cam([0.9, 1.47, 1.55], [0.75, 1.3, -0.4], 42), ease(f, 0, d));
  const yaw = yawTo(c, E2);
  const p = cue(13, 'six');
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(E2)} range={1.2} k={tab(['P F P F F P F P'], '#F4F1EA')} acts={[{ who: 'etudiant2', at: E2, expr: f < p ? 'pense' : 'inquiet', seed: 6, gest: 'ecrit', face: yaw, tilt: f < p ? 10 : 16, look: { x: 4, y: 8 } }]}>
        <Feuille at={handWorld(E2, 1.6, yaw, { x: 0, y: -200 }, 0.18)} rot={[-1.0, yaw, 0]} s={1.1} titre={'P P P P P P ?'} sous="non…" lignes={3} />
      </Sa>
      <Bam k={pop(f, p)} text="6 FOIS ?!" x={560} y={480} rot={6} />
    </AbsoluteFill>
  );
};
const Alternent: React.FC<ShotProps> = ({ f, d }) => {
  const tx = -2.0 + 1.2 * lin(f, 0, d);
  const c = cam([tx - 0.3, 0.8, 1.9], [tx + 0.5, 0.25, 0], 42);
  return (
    <St c={c} f={f} focus={[tx + 0.4, 0.2, 0]} range={1.5} light={0.8}>
      <Pieces seq={FAUSSE} at={[RANG_X0, 0.16, 0]} step={RANG_DX} r={0.08} silver />
      <Label at={[tx + 0.5, 0.72, 0.1]} text="TROP RÉGULIER" color="#ff8a7a" s={0.5 * Math.min(1, pop(f, 8))} />
    </St>
  );
};

// ===== L14 — « Et les enquêteurs anti-fraude connaissent très bien ce piège. »
const Enqueteurs: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.4, 1.55, 1.3], [0.25, 1.25, -1.9], 42), cam([-0.25, 1.5, 0.9], [0.3, 1.25, -1.9], 42), ease(f, 0, d));
  const p = cue(14, 'piège');
  return (
    <Sa c={c} f={f} focus={head(DESK_P)} range={1.6} k={{ kind: 'bureau', enseigne: 'ENQUÊTES ANTI-FRAUDE', dossier: 'FRAUDE ?' }} acts={[
      { who: 'enqueteur', at: DESK_P, expr: f < p ? 'malin' : 'clin', seed: 8, gest: f < p ? 'lit' : 'doigt', tilt: f < p ? 10 : -12 },
    ]} />
  );
};

// ===== L15 — « En 1993, en Arizona, un responsable des finances de l'État est condamné pour avoir détourné près de deux millions de dollars. »
const JUGE: V3 = [0, BANC_Y + 0.35, -2.15];
const ACCUSE: V3 = [-0.5, 0, -0.2];
const Arizona: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 1.05, 3.1], [0, 1.65, -2.0], 46), cam([0.2, 1.0, 2.7], [0, 1.7, -2.0], 46), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(JUGE)} range={4} k={{ kind: 'tribunal' }} acts={[
        { who: 'juge', at: JUGE, expr: f < 60 ? 'blase' : 'colere', seed: 6, tilt: -6, gest: f < 60 ? 'lit' : 'doigt' },
        { who: 'nelson', at: ACCUSE, expr: 'inquiet', seed: 1, tilt: 10, gest: 'ventre', look: { x: 8, y: -8 } },
        { who: 'enqueteur', at: [0.55, 0, -0.2], expr: 'malin', seed: 8, tilt: -8, gest: 'hanches', look: { x: -10, y: 0 } },
      ]} />
      <Card k={pop(f, 4)} text="ARIZONA" sub="États-Unis, 1993" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Condamne: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.35, 1.45, 1.55], head(ACCUSE), 40), cam([-0.38, 1.43, 1.35], head(ACCUSE), 40), ease(f, 0, d));
  return (
    <Sa c={shaken(c, f, 2, 0.02)} f={f} focus={head(ACCUSE)} range={1} k={{ kind: 'tribunal' }} acts={[
      { who: 'nelson', at: ACCUSE, expr: f < 6 ? 'choc' : 'gene', seed: 1, flush: 0.7, tilt: 16, gest: 'tete' },
    ]} />
  );
};
const Millions: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 1.3, 5.0], [0, 1.0, 0], 44), cam([0.3, 1.6, 4.3], [0, 1.2, 0], 44), ease(f, 0, d));
  const g = ease(f, 0, 18);
  return (
    <St c={c} f={f}>
      {[-1.0, -0.5, 0, 0.5, 1.0].map((x, i) => <Colonne key={i} at={[x, 0, -0.3 * Math.abs(x)]} h={(1.2 + (i % 2) * 0.25) * g} color="#3AA05A" w={0.42} />)}
      {g > 0.7 && <Label at={[0, 2.1, 0.2]} text="≈ 2 MILLIONS $" color="#7ae08a" s={0.9} />}
    </St>
  );
};

// ===== L16 — « L'argent était parti en 23 chèques vers une fausse entreprise, avec des montants bien « au hasard » : rien de rond, des centimes partout. »
const AZ = { kind: 'bureau' as const, enseigne: "ÉTAT D'ARIZONA — FINANCES", dossier: null };
const DESK_TOP = 0.765;
const Cheques: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.85, 1.55, 1.2], [0.2, 1.15, -1.6], 42), cam([0.7, 1.5, 0.95], [0.25, 1.15, -1.6], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(DESK_P)} range={1.6} k={AZ} acts={[{ who: 'nelson', at: DESK_P, expr: 'malin', seed: 1, gest: 'ecrit', tilt: 10, look: { x: -4, y: 10 } }]}>
        <ChequeAZ at={[0.2, DESK_TOP + 0.012, BUREAU_Z + 0.15]} rot={[-Math.PI / 2, 0, 0.1]} montant={MONTANTS[0]} />
      </Sa>
      <Card k={pop(f, 3)} text="1992" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const CHQ = Array.from({ length: 23 }, (_, i) => ({ x: ((i % 5) - 2) * 0.27 + ((i * 37) % 7) * 0.006, z: (Math.floor(i / 5) - 2) * 0.13, r: (((i * 53) % 11) - 5) * 0.04, m: MONTANTS[i % MONTANTS.length] }));
// ordre d'apparition : du centre vers les bords (pas d'image vide au début du plan)
const CHQ_VUE = [...CHQ].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
const VingtTrois: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, DESK_TOP + 1.25, BUREAU_Z + 0.25], [0, DESK_TOP, BUREAU_Z], 44), cam([0.05, DESK_TOP + 1.0, BUREAU_Z + 0.2], [0.05, DESK_TOP, BUREAU_Z], 44), ease(f, 0, d));
  const n = Math.min(23, Math.floor(f / 1.5) + 8);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={[0, DESK_TOP, BUREAU_Z]} range={1} k={AZ}>
        {CHQ_VUE.slice(0, n).map((q, i) => <ChequeAZ key={i} at={[q.x, DESK_TOP + 0.004 + i * 0.0015, BUREAU_Z + q.z]} rot={[-Math.PI / 2, 0, q.r]} montant={q.m} />)}
      </Sa>
      <Card k={pop(f, 6)} text="23 CHÈQUES" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Centimes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [0.2, DESK_TOP + 0.012, BUREAU_Z + 0.15];
  const c = move(cam([0.05, DESK_TOP + 0.35, BUREAU_Z + 0.42], at, 40), cam([0.12, DESK_TOP + 0.3, BUREAU_Z + 0.35], add(at, [0.04, 0, 0]), 40), ease(f, 0, d));
  const r = cue(16, 'rien');
  const ct = cue(16, 'centimes');
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={at} range={0.3} k={AZ}>
        <ChequeAZ at={at} rot={[-Math.PI / 2, 0, 0.1]} montant={MONTANTS[0]} />
      </Sa>
      <Bam k={pop(f, r)} text="PAS ROND !" x={540} y={420} rot={-5} />
      <Bam k={pop(f, ct)} text=",42 !" x={600} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Mais presque tous juste en dessous de 100 000 dollars… et plus de neuf sur dix commençaient par 7, 8 ou 9. »
const HAUT = (m: string) => (parseFloat(m.replace(/\s/g, '').replace(',', '.')) / 100000) * 2.0;
const Seuil: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.6, 1.4, 6.0], [0, 1.4, 0], 44), cam([-0.6, 2.1, 5.2], [0, 1.7, 0], 44), ease(f, 0, d));
  const g = ease(f, 0, 20);
  const bar = ease(f, 18, 30);
  return (
    <St c={c} f={f}>
      {CHQ.map((q, i) => <Colonne key={i} at={[(i - 11) * 0.16, 0, 0]} h={HAUT(q.m) * g} color="#3AA05A" w={0.12} />)}
      {bar > 0 && <mesh position={[0, 2.0, 0.05]} scale={[bar, 1, 1]}><boxGeometry args={[4.2, 0.04, 0.12]} /><meshStandardMaterial color="#ff4a3a" emissive="#ff3a2a" emissiveIntensity={1.4} toneMapped={false} /></mesh>}
      {bar > 0.9 && <Label at={[0, 2.45, 0.2]} text="100 000 $" color="#ff8a7a" sub="la limite" s={0.7} />}
    </St>
  );
};
const Premiers: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [0, DESK_TOP, BUREAU_Z];
  const c = move(cam([0, DESK_TOP + 0.6, BUREAU_Z + 0.45], at, 40), cam([0.03, DESK_TOP + 0.52, BUREAU_Z + 0.38], at, 40), ease(f, 0, d));
  const trio = ['78 290,61', '89 461,07', '97 328,42'];
  return (
    <Sa c={c} f={f} focus={at} range={0.5} k={AZ}>
      {trio.map((m, i) => <ChequeAZ key={m} at={[0, DESK_TOP + 0.005 + i * 0.002, BUREAU_Z - 0.15 + i * 0.15]} rot={[-Math.PI / 2, 0, (i - 1) * 0.06]} montant={m} mark={f >= 4 + i * 8} />)}
    </Sa>
  );
};

// ===== L18 — « Or dans de vrais comptes, près d'un montant sur trois commence par un 1. C'est la loi de Benford. »
const BENFORD = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];
const BX = (i: number) => (i - 4) * 0.34;
const Benford: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.6, 1.0, 5.8], [0, 0.8, 0], 42), cam([-0.5, 1.3, 5.3], [-0.6, 1.0, 0], 42), ease(f, 0, d));
  const t = cue(18, 'trois');
  return (
    <St c={c} f={f}>
      {BENFORD.map((p, i) => <Colonne key={i} at={[BX(i), 0, 0]} h={p * PCT * ease(f, i * 2, i * 2 + 14)} color={i === 0 ? '#F5B83A' : '#4A8AE8'} glow={i === 0 ? 0.3 : 0} label={i + 1} w={0.28} />)}
      {f >= t && <Label at={[BX(0) + 0.45, 30.1 * PCT + 0.4, 0.2]} text="30 %" color="#FFD84A" sub="commencent par 1" s={0.6 * Math.min(1, pop(f, t))} />}
    </St>
  );
};
const Loi: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 1.4, 4.4], [0, 1.1, 0], 44), cam([0, 1.6, 5.4], [0, 1.2, 0], 44), ease(f, 0, d));
  const red = ease(f, 6, 20);
  return (
    <St c={c} f={f}>
      {BENFORD.map((p, i) => <Colonne key={i} at={[BX(i), 0, 0]} h={p * PCT} color={i === 0 ? '#F5B83A' : '#4A8AE8'} label={i + 1} w={0.28} />)}
      {[6, 7, 8].map((i) => <Colonne key={`r${i}`} at={[BX(i), 0, 0.3]} h={[0.6, 0.85, 1.25][i - 6] * red} color="#D8342A" glow={0.2} w={0.2} />)}
      <Label at={[0, 2.25, 0.3]} text="LOI DE BENFORD" color="#FFD84A" sub={red > 0.5 ? 'en rouge : les faux chèques' : undefined} s={0.95 * Math.min(1, pop(f, 2))} />
    </St>
  );
};

// ===== L19 — « Le vrai hasard a l'air bizarre. Le faux a l'air… trop parfait. »
const Bizarre: React.FC<ShotProps> = ({ f, d }) => {
  const mid = RANG_X0 + (RUN.from + 3) * RANG_DX;
  const c = move(cam([mid - 1.0, 0.75, 1.9], [mid, 0.25, 0], 42), cam([mid - 0.3, 0.8, 1.8], [mid + 0.3, 0.25, 0], 42), ease(f, 0, d));
  return (
    <St c={c} f={f} focus={[mid, 0.25, 0]} range={1.5}>
      <Pieces seq={VRAIE} at={[RANG_X0, 0.16, 0]} step={RANG_DX} r={0.08} run={RUN} lift={1} />
      <Label at={[mid, 0.72, 0.1]} text="VRAI" color="#FFD84A" sub="bizarre…" s={0.45} />
    </St>
  );
};
const Parfait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-1.0, 0.6, 2.9], [-0.5, 0.58, -0.3], 44), cam([-0.85, 0.62, 2.6], [-0.45, 0.6, -0.3], 44), ease(f, 0, d));
  const p = cue(19, 'parfait');
  return (
    <St c={c} f={f} focus={[-0.3, 0.8, -0.5]} range={2} light={0.85} acts={[{ who: 'enqueteur', at: [-0.05, 0, -0.9], expr: f < p ? 'malin' : 'grin', seed: 8, gest: 'montreG', tilt: -10, look: { x: -12, y: 6 } }]}>
      <Pieces seq={FAUSSE} at={[RANG_X0, 0.62, 0]} step={RANG_DX} r={0.08} silver />
      {f >= p && <Label at={[-0.75, 1.05, 0.15]} text="TROP PARFAIT" color="#ff8a7a" s={0.45 * Math.min(1, pop(f, p))} />}
    </St>
  );
};

// ===== L20 — « Alors si un jour, à la fête foraine, on te parie qu'on devinera ton nombre… ne fais pas comme Hugo. »
const Fete: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.5, 7.5, 14], [0, 2.2, -3], 46), cam([0.3, 2.4, 7.5], [0, 1.9, -2], 46), ease(f, 0, d + 10));
  const at = walkTo([-0.6, 0, 3.0], [-0.4, 0, 1.0], f, 0, d);
  return (
    <Fo c={c} f={f} acts={[
      hugo('malin', { at, walk: true, tilt: 8 }),
      foraine('malin', { gest: 'invite', tilt: -10 }),
    ]} />
  );
};
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, 1.12, 2.7], [-0.05, 1.45, -1.2], 48, -3), OUV_A, ease(f, 0, d));
  const at = walkTo([-0.5, 0, 1.0], HUGO, f, 0, Math.max(8, d - 6));
  const there = f >= d - 6;
  return (
    <Fo c={c} f={f} focus={head(HUGO)} range={3} acts={[
      hugo('malin', { at, walk: !there, hands: plaque(0), tilt: 10 }),
      foraine('neutre', { gest: 'hanches', tilt: -10 }),
    ]} />
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, personne: Personne, tableau: Tableau, foraine: ForainePlan, carte: CartePlan, perdu: Perdu, magie: Magie,
  monde: Monde, yale: Yale, sondes: Sondes, chiffre: Chiffre, dix: Dix, quatre: Quatre, explication: Explication, pair: Pair,
  revanche: Revanche, choisit: Choisit, rate: Rate, sondage: Sondage, favoris: Favoris, invente: Invente, pieces: PiecesPlan,
  mauvaise: Mauvaise, hill: Hill, lancer: Lancer, semblant: Semblant, lendemain: Lendemain, demasque: Demasque,
  astuce: Astuce, six: Six, osent: Osent, alternent: Alternent, enqueteurs: Enqueteurs, arizona: Arizona, condamne: Condamne,
  millions: Millions, cheques: Cheques, vingttrois: VingtTrois, centimes: Centimes, seuil: Seuil, premiers: Premiers,
  benford: Benford, loi: Loi, bizarre: Bizarre, parfait: Parfait, fete: Fete, boucle: Boucle,
};
