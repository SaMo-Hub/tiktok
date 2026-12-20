import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec } from '../../lib/rig3d';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Label } from '../hasard3/objets';
import { BANC_Y, BUREAU_Z, Salle, SalleProps } from '../loto3/Decors';
import { LOOKS } from './cast';
import { ALIGN_X, Alignement, CANAPE_B, CRAWL, DOOR_A, DOOR_B, FAUTEUIL_B, GRADE, HATCH_B, Immeuble, ImmeubleProps, Lac, PIZZA_B, PV_SOL, TELE_B } from './Decors';
import { BiereSvg, Biere, BoiteChaussures, Canape, CanapeGonflable, Contravention, Lampadaire, LampePoche, Pancarte, PlancheRepasser, TableBasse, TelephoneSvg, Valise } from './objets';

// Épisode 14 en 3D : le voisin qui échangeait les meubles (Lakewood, État de Washington, 2014).
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Lieux : l'immeuble à deux logements (Decors.tsx : salons, façade, vide sanitaire en coupe),
// l'alignement des objets disparus, le lac du week-end, le poste de police et le tribunal (Salle de loto3).

const JOUR: PostSettings = { bloom: 0.45, bloomThreshold: 0.86, saturation: 0.2, contrast: 0.12, vignette: 0.85 };
const NUIT: PostSettings = { bloom: 0.7, bloomThreshold: 0.8, saturation: 0.12, contrast: 0.16, vignette: 1.05 };
const EXT: PostSettings = { bloom: 0.4, bloomThreshold: 0.88, saturation: 0.22, contrast: 0.12, vignette: 0.75 };
const SAL: PostSettings = { bloom: 0.4, bloomThreshold: 0.88, saturation: 0.16, contrast: 0.12, vignette: 0.85 };
const ALI: PostSettings = { bloom: 0.5, bloomThreshold: 0.85, saturation: 0.15, contrast: 0.18, vignette: 1.1 };
const LAC: PostSettings = { bloom: 0.8, bloomThreshold: 0.78, saturation: 0.25, contrast: 0.1, vignette: 0.8 };
const SEPIA: PostSettings = { saturation: -0.7, contrast: 0.1, vignette: 0.9, bloom: 0.5, bloomThreshold: 0.85 };

type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode; range?: number };
const Im: React.FC<SceneP & { k?: Omit<ImmeubleProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children, range = 2 }) => (
  <Scene3D cam={c} post={{ ...(k.nuit ? NUIT : c.pos[2] > 3 && !k.coupe ? EXT : JOUR), focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={k.nuit ? 0.12 : 0.3}>
    <Immeuble frame={f} {...k} />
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
const Al: React.FC<SceneP & { lit: number }> = ({ c, f, focus, post, acts = [], children, lit, range = 1.5 }) => (
  <Scene3D cam={c} post={{ ...ALI, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 3, ...post }} env={0.2}>
    <Alignement lit={lit}>
      <Lampadaire at={[ALIGN_X[0] - 0.3, 0, 0]} on={lit === 0 ? 1 : 0.2} light={false} s={0.9} />
      <Lampadaire at={[ALIGN_X[0] + 0.3, 0, 0.1]} on={lit === 0 ? 1 : 0.2} light={false} s={0.75} />
      <TableBasse at={[ALIGN_X[1] - 0.15, 0, 0]} s={0.85} />
      <TableBasse at={[ALIGN_X[1] + 0.35, 0, 0.25]} s={0.5} color="#6a4a2a" />
      <CanapeGonflable at={[ALIGN_X[2], 0, 0]} s={0.75} />
      <PlancheRepasser at={[ALIGN_X[3] + 0.05, 0, 0]} s={0.95} />
      <BoiteChaussures at={[ALIGN_X[4], 0, 0.1]} s={1.7} open={lit === 4 ? 0.6 : 0} />
      {['LAMPES', 'TABLES', 'CANAPÉ GONFLABLE', 'PLANCHE À REPASSER', 'CHAUSSURES'].map((t, i) => <Pancarte key={i} at={[ALIGN_X[i], 1.95, -0.78]} n={i + 1} text={t} lit={i === lit ? 1 : 0} />)}
    </Alignement>
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const head = (at: V3, h = 1.6): V3 => [at[0], at[1] + h * 0.82, at[2]];
type Ex = Act['expr'];
const P = (who: string, at: V3, expr: Ex, extra: Partial<Act> = {}): Act => ({ who, at, h: 1.6, expr, seed: who.length * 3, ...extra });
// mains qui portent un meuble par en dessous
const PORTE = { l: { x: -95, y: -150 }, r: { x: 95, y: -150 } };
const PV_SVG = <g transform="translate(-22 -60)"><rect x={0} y={0} width={44} height={60} rx={3} fill="#fff8d8" stroke="#2A1D17" strokeWidth={4} /><rect x={6} y={8} width={32} height={6} fill="#B0322A" /><rect x={6} y={22} width={26} height={4} fill="#888" /><rect x={6} y={32} width={30} height={4} fill="#888" /><rect x={6} y={42} width={22} height={4} fill="#888" /></g>;
const LAMPE_SVG = <g transform="translate(-10 -40)"><rect x={0} y={10} width={20} height={44} rx={4} fill="#3a3a42" stroke="#2A1D17" strokeWidth={4} /><path d="M -4 0 L 24 0 L 20 12 L 0 12 Z" fill="#C9A048" stroke="#2A1D17" strokeWidth={3} /></g>;

// ===== L0 — « Ce cambrioleur leur a laissé son fauteuil. »
const OUV_A = cam([2.75, 0.55, 0.5], [2.9, 0.85, -2.6], 50, 3);
const OUV_B = cam([2.8, 0.62, -0.25], [2.9, 0.85, -2.6], 50, 1);
const Fauteuil: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(OUV_A, OUV_B, ease(f, 0, d + 10));
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[2.9, 0.7, -2.6]} range={3} k={{ b: 'apres', pv: false }} />
      <Card k={pop(f, 6)} text="CAMBRIOLAGE À L'ENVERS" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et il est reparti avec leur canapé. »
const Emporte: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.75, 1.6, 2.8], [2.7, 0.8, -1.8], 56), cam([2.65, 1.5, 2.6], [2.6, 0.8, -1.4], 56), ease(f, 0, d));
  const sofa = walkTo([2.85, 0.28, -2.45], [2.55, 0.28, -1.15], f, 0, d);
  return (
    <Im c={c} f={f} focus={sofa} range={2.5} k={{ b: 'avant', nuit: true, sansCanape: true, porteB: 1 }} acts={[
      P('voisin', [sofa[0] - 0.9, 0, sofa[2] + 0.05], 'malin', { walk: true, hands: PORTE, tilt: 10 }),
      P('copain', [sofa[0] + 0.9, 0, sofa[2] - 0.05], 'grin', { walk: true, hands: PORTE, tilt: -8 }),
    ]}>
      <Canape at={sofa} ry={0} />
    </Im>
  );
};

// ===== L2 — « Aux États-Unis, dans l'État de Washington, un couple rentre d'un week-end. »
const Facade: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 7.5, 18], [0, 1.6, 0], 46), cam([0.4, 2.2, 12.5], [0, 1.9, 0], 46), ease(f, 0, d + 8));
  return (
    <AbsoluteFill>
      <Im c={c} f={f} k={{}} />
      <Card k={pop(f, 5)} text="LAKEWOOD" sub="État de Washington, 2014" y={230} rot={-3} />
    </AbsoluteFill>
  );
};
const Arrivee: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.6, 1.5, 11.2], [1.0, 1.0, 4.5], 44), cam([1.4, 1.45, 10.4], [1.0, 1.0, 4.0], 44), ease(f, 0, d));
  const fm = walkTo([0.72, GRADE, 8.4], [0.72, GRADE, 6.2], f, 0, d + 6);
  const hm = walkTo([1.32, GRADE, 8.7], [1.32, GRADE, 6.5], f, 0, d + 6);
  return (
    <Im c={c} f={f} focus={head(fm)} range={3} k={{}} acts={[
      P('femme', fm, 'joie', { walk: true, tilt: 8, gest: 'leve' }),
      P('homme', hm, 'joie', { walk: true, tilt: -6, hands: { l: { x: -60, y: -160 }, r: { x: 110, y: -150 } } }),
    ]}>
      <Valise at={add(hm, [0.42, 0, 0.05])} ry={0.3} />
    </Im>
  );
};

// ===== L3 — « Ils ouvrent la porte… et ce n'est plus leur salon. »
const PorteB: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.6, 1.45, 0.4], [1.0, 1.3, 3.2], 46), cam([2.4, 1.45, 0.9], [1.0, 1.3, 3.2], 46), ease(f, 0, d));
  return (
    <Im c={c} f={f} focus={[1.0, 1.3, 3.6]} range={2} k={{ b: 'apres', porteB: ease(f, 0, 10) }} acts={[
      P('femme', [0.8, 0, 3.6], 'joie', { tilt: 10 }),
      P('homme', [1.3, 0, 3.75], 'joie', { tilt: -8, gest: 'invite' }),
    ]} />
  );
};
const SalonPov: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.05, 1.55, 2.7], [2.9, 0.75, -2.4], 52), cam([1.25, 1.5, 2.2], [2.9, 0.75, -2.4], 52), ease(f, 0, d));
  return <Im c={c} f={f} focus={[2.9, 0.7, -2.6]} range={3} k={{ b: 'apres', porteB: 1 }} />;
};

// ===== L4 — « Leur canapé a disparu, et le fauteuil assorti aussi. »
const FEMME_IN: V3 = [1.05, 0, 1.75];
const HOMME_IN: V3 = [1.7, 0, 1.25];
const Choc: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.45, 1.38, -0.15], head(FEMME_IN), 44), cam([1.4, 1.36, 0.1], head(FEMME_IN), 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Im c={shaken(c, f, 2, 0.02)} f={f} focus={head(FEMME_IN)} range={1} k={{ b: 'apres', porteB: 1 }} acts={[
        P('femme', FEMME_IN, 'choc', { gest: 'tete', tilt: f < 8 ? 0 : -12, feet: f < 10 ? { l: { x: -40, y: -20 }, r: { x: 40, y: -30 } } : undefined }),
        P('homme', HOMME_IN, 'inquiet', { gest: 'ventre', tilt: 14, look: { x: -10, y: 4 } }),
      ]} />
      <Bam k={pop(f, 3) * 0.6} text="LE CANAPÉ ?!" x={540} y={430} rot={-6} />
    </AbsoluteFill>
  );
};
const Fantomes: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3.5, 2.45, 0.9], [3.55, 0.2, -2.1], 56), cam([3.4, 2.4, 0.5], [3.55, 0.2, -2.1], 56), ease(f, 0, d));
  return <Im c={c} f={f} k={{ b: 'apres', plafond: false, ghosts: 0.4 + 0.6 * ease(f, 0, 10) }} post={{ bloom: 0.55 }} />;
};

// ===== L5 — « À la place : un fauteuil inclinable qu'ils n'ont jamais vu, et un meuble télé. »
const HOMME_F: V3 = [3.7, 0, -1.75];
const InclinablePlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([3.35, 1.3, 0.9], [3.3, 0.9, -2.3], 52), cam([3.3, 1.2, 0.5], [3.3, 0.9, -2.3], 52), ease(f, 0, d));
  const t = cue(5, 'inclinable');
  const j = cue(5, 'jamais');
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[3.3, 0.8, -2.3]} range={1.6} k={{ b: 'apres', recline: ease(f, t, t + 6) }} acts={[
        P('homme', HOMME_F, f < t ? 'pense' : f < j ? 'choc' : 'blase', { gest: f < t ? 'menton' : f < j ? 'bras' : 'hanches', tilt: f < j ? 12 : -16, look: { x: -12, y: 6 } }),
      ]} />
      <Bam k={pop(f, t + 2) * 0.8} text="?!" x={300} y={520} rot={-8} />
    </AbsoluteFill>
  );
};
const MeubleTelePlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.5, 1.2, -0.5], [0.75, 0.75, -2.1], 52), cam([2.3, 1.15, -0.7], [0.75, 0.75, -2.1], 52), ease(f, 0, d));
  return (
    <Im c={c} f={f} focus={TELE_B} range={1.6} k={{ b: 'apres' }} acts={[
      P('femme', [0.6, 0, -2.85], 'blase', { gest: 'montreD', tilt: -14, look: { x: -12, y: 4 } }),
    ]} />
  );
};

// ===== L6 — « Par terre, des bouteilles de bière vides et des boîtes de pizza. »
const Sol: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3.7, 0.2, 0.7], [2.0, 0.1, -0.8], 50), cam([2.7, 0.22, 1.0], [1.6, 0.1, -0.5], 50), ease(f, 0, d));
  const roll = lin(f, 0, d);
  return (
    <Im c={c} f={f} focus={[2.3, 0.1, -0.5]} range={1.2} k={{ b: 'apres' }} acts={[
      P('homme', [2.5, 0, 1.7], 'inquiet', { tilt: 10, look: { x: 0, y: 10 } }),
    ]}>
      <Biere at={[2.6 - roll * 0.5, 0.034, 0.35]} rot={[roll * 9, 0.3, Math.PI / 2]} />
    </Im>
  );
};

// ===== L7 — « Et la liste de ce qui manque est franchement bizarre. »
const Liste: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([3.1, 1.4, 2.7], [3.0, 1.15, 0.0], 54), cam([3.05, 1.4, 2.45], [3.0, 1.15, 0.0], 54), ease(f, 0, d));
  const b = cue(7, 'bizarre');
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[3.0, 1.2, 0.7]} range={1.5} k={{ b: 'apres', porteB: 1 }} acts={[
        P('femme', [3.55, 0, 0.6], f < b ? 'pense' : 'colere', { gest: 'ecrit', tilt: 12, flush: f < b ? 0 : 0.6, look: { x: 0, y: 10 } }),
        P('homme', [2.45, 0, 0.85], 'inquiet', { gest: 'tete', tilt: -14, look: { x: 10, y: 0 } }),
      ]} />
      <Bam k={pop(f, b) * 0.9} text="?" x={540} y={470} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Des lampes, des tables, un canapé gonflable, une planche à repasser… et une boîte de chaussures de femme. »
const alignCam = (x0: number, x1: number, t: number) => move(cam([x0, 0.95, 2.7], [x0, 0.8, 0], 46), cam([x1, 0.9, 2.4], [x1, 0.8, 0], 46), t);
const Lampes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const t = cue(8, 'tables');
  return <Al c={alignCam(ALIGN_X[0], ALIGN_X[1], ease(f, t - 8, t + 4))} f={f} lit={f < t ? 0 : 1} focus={[f < t ? ALIGN_X[0] : ALIGN_X[1], 0.6, 0]} range={2} />;
};
const Gonflable: React.FC<ShotProps> = ({ f, d }) => <Al c={alignCam(ALIGN_X[2] - 0.15, ALIGN_X[2] + 0.1, ease(f, 0, d))} f={f} lit={2} focus={[ALIGN_X[2], 0.5, 0]} range={2} />;
const Planche: React.FC<ShotProps> = ({ f, d }) => <Al c={alignCam(ALIGN_X[3] - 0.1, ALIGN_X[3] + 0.15, ease(f, 0, d))} f={f} lit={3} focus={[ALIGN_X[3], 0.8, 0]} range={2} />;
const Chaussures: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([ALIGN_X[4] + 0.15, 0.95, 2.3], [ALIGN_X[4], 0.35, 0.1], 44), cam([ALIGN_X[4], 0.8, 1.8], [ALIGN_X[4], 0.3, 0.1], 44), ease(f, 0, d));
  const fe = cue(8, 'femme');
  return (
    <AbsoluteFill>
      <Al c={c} f={f} lit={4} focus={[ALIGN_X[4], 0.25, 0.1]} range={0.6} />
      <Bam k={pop(f, fe)} text="?!" x={760} y={430} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L9 — « La police arrive. Et le cambrioleur a laissé deux indices énormes. »
const Police: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.5, 1.6, 10.6], [1.0, 1.1, 4.0], 44), cam([1.35, 1.55, 9.8], [1.0, 1.1, 4.0], 44), ease(f, 0, d));
  const at = walkTo([1.25, GRADE, 7.6], [1.15, GRADE, 5.6], f, 0, d);
  return (
    <Im c={c} f={f} focus={head(at)} range={3} k={{ b: 'apres', porteB: 1, gyro: true }} acts={[
      P('policier', at, 'blase', { walk: true, tilt: -6 }),
      P('femme', [0.7, 0, 3.7], 'inquiet', { gest: 'leve', tilt: 10 }),
      P('homme', [1.35, 0, 3.8], 'inquiet', { gest: 'montreG', tilt: -10 }),
    ]} />
  );
};
const POL_IN: V3 = [2.7, 0, -0.15];
const Indices: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([3.45, 1.25, 2.75], [2.7, 0.75, -0.4], 50), cam([3.35, 1.2, 2.45], [2.7, 0.75, -0.4], 50), ease(f, 0, d));
  const deux = cue(9, 'deux');
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[2.5, 0.6, -0.3]} range={1.5} k={{ b: 'apres', porteB: 1 }} acts={[
        P('policier', POL_IN, f < deux ? 'pense' : 'malin', { gest: f < deux ? 'menton' : 'doigt', lean: f < deux ? -14 : 0, tilt: 16, look: { x: -10, y: 12 } }),
        P('femme', [3.45, 0, -1.4], 'inquiet', { tilt: -10, look: { x: -10, y: 0 } }),
      ]} />
      <Bam k={pop(f, deux) * 0.75} text="2 INDICES" x={540} y={420} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Dans une boîte de pizza, le ticket de caisse, avec un nom dessus. »
const Pizza: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [PIZZA_B[0] + 0.03, 0.06, PIZZA_B[2] + 0.02];
  const c = move(cam([2.36, 0.85, -0.25], at, 40), cam([2.34, 0.5, -0.4], at, 40), ease(f, 0, d));
  const n = cue(10, 'nom');
  return (
    <Im c={c} f={f} focus={at} range={0.3} k={{ b: 'apres', pizza: { open: ease(f, 2, 14), hl: ease(f, n, n + 8) } }} post={{ bloom: 0.35, bloomThreshold: 0.92 }} />
  );
};

// ===== L11 — « Et une contravention, oubliée là, avec un autre nom… et une adresse. »
const Pv: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [PV_SOL[0], 0.01, PV_SOL[2]];
  const c = move(cam([3.25, 0.75, -0.6], at, 40, -6), cam([3.1, 0.42, -0.85], at, 40, -3), ease(f, 0, d));
  const a = cue(11, 'adresse');
  return (
    <Im c={c} f={f} focus={at} range={0.3} k={{ b: 'apres', pv: false }} post={{ bloom: 0.35, bloomThreshold: 0.92 }}>
      <Contravention at={add(PV_SOL, [0, 0.001, 0])} rot={[-Math.PI / 2, 0, 0.4]} s={1.2} hl={ease(f, a, a + 8)} />
    </Im>
  );
};

// ===== L12 — « Cette adresse ? L'appartement juste à côté. »
const POL_MUR: V3 = [1.6, 0, 0.6];
const Regard: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.35, 1.4, 2.1], head(POL_MUR), 42), cam([2.25, 1.38, 1.85], head(POL_MUR), 42), ease(f, 0, d));
  return (
    <Im c={c} f={f} focus={head(POL_MUR)} range={1} k={{ b: 'apres', porteB: 1 }} acts={[
      P('policier', POL_MUR, f < 10 ? 'pense' : 'malin', { hands: { l: { x: -50, y: -160 }, r: { x: 70, y: -300 } }, inHandR: PV_SVG, tilt: f < 10 ? 10 : -16, look: f < 10 ? { x: 6, y: 8 } : { x: -14, y: 0 } }),
    ]} />
  );
};
const Cote: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, d - 4);
  const c = move(cam([1.3, 1.3, 6.4], [1.0, 1.25, 3.0], 46), cam([-1.0, 1.3, 6.4], [-1.0, 1.25, 3.0], 46), t);
  const at = walkTo([1.2, GRADE, 4.7], [-0.6, GRADE, 4.7], f, 0, d);
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[0, 1.2, 3.2]} range={3} k={{ b: 'apres', a: 'apres' }} acts={[P('policier', at, 'malin', { walk: true, tilt: -10, inHandR: PV_SVG, hands: { l: { x: -50, y: -160 }, r: { x: 100, y: -260 } } })]} />
      <Bam k={pop(f, 6) * 0.55} text="JUSTE À CÔTÉ" x={540} y={420} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Le cambrioleur, c'était le voisin. »
const VOISIN_PORTE: V3 = [DOOR_A, 0, 2.7];
const Voisin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.85, 1.4, 5.6], head(VOISIN_PORTE), 44), cam([-0.95, 1.38, 4.5], head(VOISIN_PORTE), 44), ease(f, 0, d));
  const v = cue(13, 'voisin');
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={head(VOISIN_PORTE)} range={2} k={{ b: 'apres', a: 'apres', porteA: ease(f, 0, 9) }} acts={[
        P('voisin', VOISIN_PORTE, f < v ? 'grin' : 'grimace', { hands: { l: { x: -60, y: -160 }, r: { x: 90, y: -230 } }, inHandR: BiereSvg, tilt: f < v ? 8 : 14, flush: f < v ? 0.2 : 0.6 }),
        P('policier', [0.05, GRADE, 4.0], 'colere', { gest: 'hanches', tilt: -10, look: { x: -14, y: 0 } }),
      ]} />
      <Bam k={pop(f, v) * 0.85} text="LE VOISIN" x={540} y={400} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Lui et son copain sont inculpés de cambriolage : jusqu'à dix ans de prison. Ils plaident non coupables. »
const POSTE = { kind: 'bureau' as const, enseigne: 'POLICE DE LAKEWOOD', dossier: 'CAMBRIOLAGE' };
const DESK_P: V3 = [0.35, 0, BUREAU_Z - 0.62];
const Inculpes: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.15, 1.45, 2.7], [0, 1.2, -1.3], 46), cam([0.05, 1.4, 2.3], [0, 1.2, -1.3], 46), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={[0, 1.3, -0.4]} range={2.5} k={POSTE} acts={[
        P('policier', DESK_P, 'blase', { gest: 'ecrit', tilt: 8, look: { x: -6, y: 8 } }),
        P('voisin', [-0.55, 0, -0.3], 'gene', { gest: 'ventre', tilt: 12, flush: 0.5 }),
        P('copain', [0.55, 0, -0.4], 'inquiet', { gest: 'tete', tilt: -12 }),
      ]} />
      <Card k={pop(f, 8)} text="INCULPÉS" sub="cambriolage" y={230} rot={-3} />
    </AbsoluteFill>
  );
};
const DixAns: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 1.38, 1.55], [0, 1.3, -0.4], 46), cam([0, 1.36, 1.3], [0, 1.3, -0.4], 46), ease(f, 0, d));
  const x = cue(14, 'dix');
  return (
    <AbsoluteFill>
      <Sa c={shaken(c, f, x, 0.03)} f={f} focus={[0, 1.3, -0.35]} range={1} k={POSTE} acts={[
        P('voisin', [-0.3, 0, -0.3], f < x ? 'inquiet' : 'peur', { gest: 'tete', tilt: 14 }),
        P('copain', [0.32, 0, -0.38], f < x ? 'inquiet' : 'peur', { gest: f < x ? 'ventre' : 'bras', tilt: -14 }),
      ]} />
      <Bam k={pop(f, x)} text="10 ANS" x={540} y={420} rot={-6} />
    </AbsoluteFill>
  );
};
const JUGE: V3 = [0, BANC_Y + 0.35, -2.15];
const ACC_V: V3 = [-0.55, 0, -0.2];
const ACC_C: V3 = [0.25, 0, -0.25];
const Tribunal: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 1.1, 3.2], [0, 1.6, -2.0], 46), cam([0.15, 1.05, 2.8], [0, 1.6, -2.0], 46), ease(f, 0, d));
  const no = Math.sin(f / 3) * 14;
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(ACC_V)} range={4} k={{ kind: 'tribunal' }} acts={[
        P('juge', JUGE, 'blase', { gest: 'lit', tilt: -6 }),
        P('voisin', ACC_V, 'gene', { tilt: no, gest: 'bras' }),
        P('copain', ACC_C, 'gene', { tilt: -no, gest: 'ventre' }),
      ]} />
      <Card k={pop(f, 4)} text="NON COUPABLES" sub="disent-ils" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Mais comment sont-ils entrés ? »
const Comment: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.2, 1.2, 4.6], [1.3, 1.05, 3.0], 42), cam([1.8, 1.1, 3.9], [1.35, 1.0, 3.0], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[1.375, 1.0, 3.05]} range={0.6} k={{ b: 'apres' }} />
      <Bam k={pop(f, 6)} text="?" x={720} y={520} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Le voisin jure que la porte était ouverte. »
const Jure: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.45, 1.42, 1.55], head(ACC_V), 42), cam([-0.5, 1.4, 1.3], head(ACC_V), 42), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head(ACC_V)} range={1} k={{ kind: 'tribunal' }} acts={[
      P('voisin', ACC_V, f < 8 ? 'grin' : 'clin', { gest: 'leve', tilt: -10 }),
    ]} />
  );
};
const Ouverte: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.0, 1.3, 5.8], [1.0, 1.1, 3.0], 44), cam([1.7, 1.25, 5.0], [1.0, 1.1, 3.0], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[1.0, 1.1, 3.0]} range={2} k={{ b: 'avant', nuit: true, porteB: 0.18 + 0.04 * Math.sin(f / 6) }} />
      <Card k={pop(f, 3)} text="SA VERSION" y={230} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « La police, elle, pense qu'ils sont passés par en dessous, par le vide sanitaire. »
const POL_T: V3 = [1.55, 0, 1.0];
const Pense: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.3, 1.55, -1.1], [1.3, 0.75, 1.4], 52), cam([2.2, 1.45, -0.8], [1.25, 0.7, 1.4], 52), ease(f, 0, d));
  return (
    <Im c={c} f={f} focus={HATCH_B} range={1.5} k={{ b: 'apres', trappes: 0.35 * ease(f, 4, 20) }} acts={[
      P('policier', POL_T, 'pense', { gest: 'montreG', tilt: 14, look: { x: -10, y: 14 } }),
    ]} />
  );
};
const LIE_H = 1.45;
const rampe = (who: string, x: number, f: number, expr: Ex, extra: Partial<Act> = {}): Act => ({
  who, at: [x, CRAWL + 0.28, 1.65], h: LIE_H, lean: 90, face: 0, shadow: false, expr, seed: who.length, tilt: Math.sin(f / 4) * 6,
  hands: { l: { x: -40 + Math.sin(f / 3) * 30, y: -300 }, r: { x: 40 - Math.sin(f / 3) * 30, y: -300 } }, ...extra,
});
const CoupePlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.1, 1.2, 8.6], [0, 0.4, 0], 56), cam([-0.4, -0.15, 5.2], [-0.4, -0.65, 1.5], 56), ease(f, 0, d - 4));
  const v = cue(17, 'vide');
  const x1 = -1.9 + lin(f, 0, d) * 1.5;
  return (
    <AbsoluteFill>
      <Im c={c} f={f} range={4} k={{ b: 'avant', a: 'avant', nuit: true, coupe: true, trappes: 1 }} acts={[
        rampe('voisin', x1, f, 'malin', { inHandR: LAMPE_SVG }),
        rampe('copain', x1 - 1.55, f, 'grin'),
      ]}>
        <LampePoche at={[x1 + LIE_H * 0.85, CRAWL + 0.35, 1.7]} target={[x1 + 4, CRAWL + 0.2, 1.4]} power={1.2} />
        <Label at={[-2.6, 2.25, 2.6]} text="VOISIN" color="#9fe08a" s={0.55} />
        <Label at={[2.6, 2.25, 2.6]} text="COUPLE" color="#ffb38a" s={0.55} />
      </Im>
      <Card k={pop(f, v)} text="VIDE SANITAIRE" sub="sous le plancher" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Un passage que le frère du voisin aurait déjà utilisé, du temps des anciens locataires. »
const Frere: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.5, -0.3, 5.0], [-1.5, -0.75, 1.6], 50), cam([-0.6, -0.35, 4.6], [-0.6, -0.78, 1.6], 50), ease(f, 0, d));
  const x = -2.4 + lin(f, 0, d) * 1.9;
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[x + 0.7, CRAWL + 0.3, 1.65]} range={1.6} post={SEPIA} k={{ b: 'avant', a: 'avant', nuit: true, coupe: true, trappes: 1 }} acts={[
        rampe('frere', x, f, 'malin', { inHandR: LAMPE_SVG }),
      ]}>
        <LampePoche at={[x + LIE_H * 0.85, CRAWL + 0.35, 1.7]} target={[x + 4, CRAWL + 0.2, 1.4]} power={1.2} />
      </Im>
      <Card k={pop(f, 5)} text="SON FRÈRE" sub="du temps des anciens locataires" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Et pourquoi échanger des meubles ? Le voisin a une explication. »
const Pourquoi: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.9, 1.25, -1.85], [2.9, 1.15, 1.0], 50), cam([2.9, 1.2, -1.5], [2.9, 1.15, 1.0], 50), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={[2.9, 1.3, 0.9]} range={1.5} k={{ b: 'apres', porteB: 1 }} acts={[
        P('femme', [2.3, 0, 0.8], 'pense', { gest: 'menton', tilt: 14 }),
        P('policier', [2.95, 0, 1.05], 'pense', { gest: 'tete', tilt: -10 }),
        P('homme', [3.55, 0, 0.75], 'pense', { gest: 'menton', tilt: 18, look: { x: -8, y: -6 } }),
      ]} />
      <Bam k={pop(f, 4) * 0.7} text="POURQUOI ?" x={540} y={420} rot={-5} />
    </AbsoluteFill>
  );
};
const Explication: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.3, 1.42, 1.5], head([-0.55, 0, -0.3]), 42), cam([-0.35, 1.4, 1.25], head([-0.55, 0, -0.3]), 42), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head([-0.55, 0, -0.3])} range={1.5} k={POSTE} acts={[
      P('voisin', [-0.55, 0, -0.3], 'malin', { gest: 'doigt', tilt: -12, talk: true }),
      P('policier', DESK_P, 'blase', { gest: 'hanches', tilt: 10 }),
    ]} />
  );
};

// ===== L20 — « Il avait bu. Il a appelé un copain pour l'aider. »
const SIEGE_A: V3 = [-2.9, 0.4, -2.45];
const Bu: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-2.4, 1.35, -0.45], [-2.9, 1.15, -2.5], 46), cam([-2.5, 1.32, -0.7], [-2.9, 1.15, -2.5], 46), ease(f, 0, d));
  return (
    <Im c={c} f={f} focus={head(SIEGE_A, 1.4)} range={1.2} k={{ a: 'avant', b: 'avant', nuit: true }} acts={[
      P('voisin', SIEGE_A, 'reve', { pose: 'assis', h: 1.4, flush: 0.9, tilt: 18, hands: { l: { x: -70, y: -150 }, r: { x: 80, y: -230 } }, inHandR: BiereSvg }),
    ]} />
  );
};
const VOISIN_TEL: V3 = [-2.4, 0, -1.6];
const Appel: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-2.0, 1.45, 0.0], head(VOISIN_TEL), 42), cam([-2.1, 1.43, -0.25], head(VOISIN_TEL), 42), ease(f, 0, d));
  return (
    <Im c={c} f={f} focus={head(VOISIN_TEL)} range={1} k={{ a: 'avant', b: 'avant', nuit: true }} acts={[
      P('voisin', VOISIN_TEL, 'grin', { hands: { l: { x: -60, y: -160 }, r: { x: 78, y: -330 } }, inHandR: TelephoneSvg, tilt: 16, talk: true, flush: 0.7 }),
    ]} />
  );
};

// ===== L21 — « Et il croyait que le couple avait déménagé, en abandonnant ses meubles. »
const VOISIN_B: V3 = [2.65, 0, 0.35];
const Croyait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([3.45, 1.45, 2.4], [2.5, 1.0, -0.4], 50), cam([3.2, 1.4, 2.1], [2.5, 1.0, -0.6], 50), ease(f, 0, d));
  const dm = cue(21, 'déménagé');
  return (
    <AbsoluteFill>
      <Im c={c} f={f} focus={head(VOISIN_B)} range={2} k={{ b: 'avant', nuit: true, porteB: 1 }} acts={[
        P('voisin', VOISIN_B, f < dm ? 'pense' : 'grin', { hands: { l: { x: -60, y: -160 }, r: { x: 110, y: -230 } }, inHandR: LAMPE_SVG, tilt: f < dm ? 14 : -10, flush: 0.7, look: { x: 12, y: 0 } }),
      ]}>
        <LampePoche at={[3.0, 1.0, 0.3]} target={[CANAPE_B[0], 0.4, CANAPE_B[2]]} power={1.4} />
      </Im>
      <Bam k={pop(f, dm) * 0.62} text="DÉMÉNAGÉS ?" x={540} y={420} rot={-5} />
    </AbsoluteFill>
  );
};
const Abandon: React.FC<ShotProps> = ({ f, d }) => {
  const sofa = walkTo([1.5, GRADE + 0.3, 4.35], [-0.5, GRADE + 0.3, 4.35], f, 0, d + 8);
  const c = cam([sofa[0], 1.4 - lin(f, 0, d) * 0.05, 10.2 - lin(f, 0, d) * 0.6], [sofa[0], 0.95, 3.8], 52);
  return (
    <Im c={c} f={f} focus={sofa} range={2.5} k={{ b: 'avant', a: 'avant', nuit: true, porteA: 1, porteB: 1, sansCanape: true }} acts={[
      P('copain', [sofa[0] - 0.95, GRADE, sofa[2] + 0.05], 'grin', { walk: true, hands: PORTE, tilt: 10 }),
      P('voisin', [sofa[0] + 0.95, GRADE, sofa[2] - 0.05], 'joie', { walk: true, hands: PORTE, tilt: -10, flush: 0.7 }),
    ]}>
      <Canape at={sofa} ry={0} />
    </Im>
  );
};

// ===== L22 — « Alors qu'ils étaient juste partis… en week-end. »
const Weekend: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 1.05, 1.7], [0, 0.95, -3], 48), cam([0, 1.0, 1.15], [0, 0.95, -3], 48), ease(f, 0, d));
  const w = cue(22, 'week-end');
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={{ ...LAC, focus: dist(c.pos, [0, 0.9, -1.55]), focusRange: 1.5, bokeh: 3 }} env={0.25}>
        <Lac frame={f} />
        <Cast f={f} looks={LOOKS} acts={[
          P('femme', [-0.5, 0.33, -1.5], 'reve', { pose: 'assis', h: 1.4, tilt: 12, flush: 0.4 }),
          P('homme', [0.5, 0.33, -1.5], f < w ? 'reve' : 'joie', { pose: 'assis', h: 1.4, tilt: -10, gest: 'leve' }),
        ]} />
      </Scene3D>
      <Bam k={pop(f, w) * 0.75} text="WEEK-END" x={540} y={420} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L23 — « Toi, tu l'aurais cru ? » (boucle : on revient au fauteuil du début)
const Final: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.8, 0.75, -0.6], [2.9, 0.95, -2.6], 50, 1), OUV_A, ease(f, 0, d));
  return (
    <Im c={c} f={f} focus={[2.9, 0.8, -2.5]} range={3} k={{ b: 'apres', pv: false }} acts={[
      P('femme', [2.3, 0, -3.15], 'blase', { gest: 'hanches', tilt: -12 }),
      P('homme', [3.5, 0, -3.15], 'blase', { gest: 'hanches', tilt: 12 }),
    ]} />
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  fauteuil: Fauteuil, emporte: Emporte, facade: Facade, arrivee: Arrivee, porte: PorteB, salon: SalonPov, choc: Choc,
  fantomes: Fantomes, inclinable: InclinablePlan, meuble: MeubleTelePlan, sol: Sol, liste: Liste, lampes: Lampes,
  gonflable: Gonflable, planche: Planche, chaussures: Chaussures, police: Police, indices: Indices, pizza: Pizza, pv: Pv,
  regard: Regard, cote: Cote, voisin: Voisin, inculpes: Inculpes, dixans: DixAns, tribunal: Tribunal, comment: Comment,
  jure: Jure, ouverte: Ouverte, pense: Pense, coupe: CoupePlan, frere: Frere, pourquoi: Pourquoi, explication: Explication,
  bu: Bu, appel: Appel, croyait: Croyait, abandon: Abandon, weekend: Weekend, final: Final,
};

// garde FAUTEUIL_B et DOOR_B référencés (positions utiles pour retoucher les plans)
export const REPERES = { FAUTEUIL_B, DOOR_B };
