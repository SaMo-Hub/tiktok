import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec } from '../../lib/rig3d';
import { C } from '../../lib/theme';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { handWorld } from '../sieste3/objets';
import { Cabinet, CabinetProps, DESK, DESK_TOP } from './Cabinet';
import { LOOKS } from './cast';
import { Cimetiere, CimetiereProps, GRAVE_Y, TUBE_X } from './Cimetiere';
import { BoiteComte, BouleVerre, Bol, Cercueil, Chope, COFFIN, Couvercle, Fil, Journal, Lanterne, Livre, Oiseau, Pelle, POST_BELL_Y, PosteCloche, Saucisse, Tube } from './objets';
import { BELL, Ring, RING_Y, TABLE } from './Ring';

// Épisode 7 en 3D : la cloche des tombes (cercueils de sécurité, et l'origine de « sauvé par le gong »).
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Trois décors : le cimetière (Cimetiere.tsx : de jour en 1822, de nuit, et en coupe pour voir sous terre),
// le cabinet de l'inventeur (Cabinet.tsx, aussi la salle de Paris en 1897), le ring de 1893 (Ring.tsx).

const NUIT: PostSettings = { bloom: 1.0, bloomThreshold: 0.75, saturation: 0.3, contrast: 0.18, vignette: 1.0, focusRange: 2.2, bokeh: 4 };
const JOUR: PostSettings = { bloom: 0.5, bloomThreshold: 0.85, saturation: 0.1, contrast: 0.15, vignette: 0.8, focusRange: 2.5, bokeh: 4, grain: 0.04 };
const CAB: PostSettings = { bloom: 0.8, bloomThreshold: 0.78, saturation: 0.25, contrast: 0.18, vignette: 1.0, focusRange: 1.4, bokeh: 5 };
const BOXE: PostSettings = { bloom: 1.1, bloomThreshold: 0.72, saturation: 0.2, contrast: 0.22, vignette: 1.1, focusRange: 2, bokeh: 4, grain: 0.06 };

// ---- scènes
type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode };
const Cim: React.FC<SceneP & { k?: Omit<CimetiereProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children }) => (
  <Scene3D cam={c} post={{ ...(k.jour ? JOUR : NUIT), focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={k.jour ? 0.35 : 0.15}>
    <Cimetiere frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Cab: React.FC<SceneP & { k?: Omit<CabinetProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children }) => (
  <Scene3D cam={c} post={{ ...CAB, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.3}>
    <Cabinet frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Boxe: React.FC<SceneP & { bell?: number }> = ({ c, f, focus, post, acts = [], bell = 0, children }) => (
  <Scene3D cam={c} post={{ ...BOXE, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.25}>
    <Ring frame={f} bellSwing={bell} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

const yawTo = (c: CamSpec, at: V3) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
const ring = (f: number, at: number, amp = 0.45, len = 30) => (f < at || f > at + len ? 0 : Math.sin((f - at) / 2.2) * amp * (1 - (f - at) / len));

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// ---- le personnage couché dans le cercueil, vu en coupe (panneau basculé de 90° : tête vers +x)
const LH = 1.3;
const LK = LH / 385;
const LIE: V3 = [-0.5, GRAVE_Y + 0.3, -0.05];
// point local de la marionnette (origine aux pieds, y vers le bas) → monde, pour un panneau face à +z
const lp = (x: number, y: number, dz = 0.02): V3 => [LIE[0] - y * LK, LIE[1] - x * LK, LIE[2] + dz];
const HEAD = lp(0, -317);
const couche = (who: string, expr: Act['expr'], extra: Partial<Act> = {}): Act => ({ who, at: LIE, h: LH, lean: 90, face: 0, shadow: false, expr, seed: 3, hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } }, ...extra });
const TUBE_BOT = GRAVE_Y + COFFIN.H + 0.04;
const Enterre: React.FC<{ lid?: boolean; tube?: boolean; ladder?: boolean; top?: number }> = ({ lid = true, tube = true, ladder = false, top = 0.25 }) => (
  <>
    <Cercueil at={[0, GRAVE_Y, 0]} coupe lid={lid} />
    {tube && <Tube x={TUBE_X} z={0} y0={TUBE_BOT} y1={top} coupe ladder={ladder} />}
    <pointLight position={[0.1, GRAVE_Y + 0.35, 0.6]} intensity={0.9} distance={2.2} decay={2} color="#ffd9a0" />
  </>
);
// Le monde vu en coupe : caméra en face de la tranche (z > 0)
const COUPE_WIDE = (y = -0.85) => cam([0.1, y + 0.1, 4.3], [0.1, y, 0], 50);

// ---- 1822 : Gutsmuth dans son cercueil ouvert, au bord de la fosse
const OPEN: V3 = [0.2, 0, 1.35];
const GUTS: V3 = [0.45, -0.22, 1.35];
const GUTS_UP = { l: { x: -64, y: -150 }, r: { x: 88, y: -425 } };
const FOSS: V3 = [-0.45, 0, -0.75];
const Accroche: React.FC<{ f: number; c: CamSpec; expr: Act['expr']; crowd?: Partial<Record<'badaude' | 'badaud' | 'fossoyeur', Act['expr']>> }> = ({ f, c, expr, crowd = {} }) => (
  <Cim c={c} f={f} k={{ jour: true, fosse: true }} focus={[GUTS[0], 1.0, GUTS[2]]} post={{ focusRange: 2 }} acts={[
    { who: 'gutsmuth', at: GUTS, h: 1.6, pose: 'assis', expr, seed: 2, hands: GUTS_UP, tilt: 10 },
    { who: 'fossoyeur', at: FOSS, h: 1.62, expr: crowd.fossoyeur ?? 'blase', seed: 5, gest: 'hanches', tilt: -10 },
    { who: 'badaude', at: [1.3, 0, 0.35], h: 1.5, expr: crowd.badaude ?? 'choc', seed: 7, gest: 'tete', tilt: 12, look: { x: -12, y: 0 } },
    { who: 'badaud', at: [0.95, 0, -1.1], h: 1.65, expr: crowd.badaud ?? 'peur', seed: 8, gest: 'ventre', tilt: -8, look: { x: -12, y: 0 } },
  ]}>
    <Cercueil at={OPEN} lid={false} />
    <Couvercle at={[OPEN[0] - 0.1, 0.35, OPEN[2] - 0.6]} rot={[1.15, 0, 0.05]} />
    <Pelle at={[FOSS[0] - 0.35, 0.5, FOSS[2] + 0.1]} rot={[0, 0, 0.15]} />
  </Cim>
);

// ===== L0 — « En 1822, le docteur Gutsmuth se fait enterrer vivant… exprès. »
const OUV_A = cam([0.45, 1.55, 5.6], [0.4, 0.95, 0.4], 44);
const OUV_B = cam([0.42, 1.45, 4.9], [0.42, 0.98, 0.5], 42);
const Ouverture: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Accroche f={f} c={move(OUV_A, OUV_B, ease(f, 0, d + 20))} expr={f < 10 ? 'malin' : 'grin'} />
    <NameTag k={pop(f, 8)} name="DR GUTSMUTH" role="Allemagne, 1822" />
  </AbsoluteFill>
);

// « enterrer vivant » : la coupe du sol ; au-dessus, le fossoyeur rebouche, les badauds regardent
const DIRT_Y = 0.45;
const Pelletees: React.FC<{ f: number; from: V3 }> = ({ f, from }) => (
  <>
    {[0, 1, 2, 3].map((i) => {
      const t = (f % 22) / 22;
      const dx = [0, 0.08, -0.06, 0.12][i], dy = [0, 0.06, -0.04, -0.02][i];
      return <mesh key={i} position={[from[0] + t * (1.0 + dx), from[1] + dy + t * 0.6 - t * t * 1.1, from[2] + (i - 1.5) * 0.06]}><sphereGeometry args={[0.04 + (i % 2) * 0.02, 8, 6]} /><meshStandardMaterial color="#5a3a22" roughness={1} /></mesh>;
    })}
  </>
);
const Pelle1: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.0, -0.5, 3.3], [0.05, -0.9, 0], 46), COUPE_WIDE(-0.8), ease(f, 0, d));
  const fp: V3 = [-1.1, 0, -0.6];
  const sw = Math.sin(f / 3.5) * 0.5;
  return (
    <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={[0, -1.1, 0]} post={{ focusRange: 3 }} acts={[
      couche('gutsmuth', 'joie', { hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } } }),
      { who: 'fossoyeur', at: fp, h: 1.62, expr: 'blase', seed: 5, hands: { l: { x: 40, y: -230 }, r: { x: 90, y: -190 } }, tilt: -12 },
      { who: 'badaude', at: [1.4, 0, -1.4], h: 1.5, expr: 'choc', seed: 7, gest: 'tete', tilt: 14 },
    ]}>
      <Enterre />
      <Pelle at={[fp[0] + 0.35, 0.55, fp[2] + 0.1]} rot={[0, 0, -0.9 + sw]} dirt />
      <Pelletees f={f} from={[fp[0] + 0.6, DIRT_Y, -0.3]} />
    </Cim>
  );
};

// « exprès » : gros plan, il est très content d'être là
const Expres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(0, 'exprès');
  const c = move(cam([HEAD[0] - 0.05, HEAD[1] + 0.05, 1.35], HEAD, 40), cam([HEAD[0] - 0.02, HEAD[1] + 0.04, 1.1], HEAD, 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={HEAD} post={{ focusRange: 0.6 }} acts={[couche('gutsmuth', f < at + 2 ? 'malin' : 'clin', { hands: { l: { x: -30, y: -190 }, r: { x: 60, y: -330 } }, tilt: -10 })]}>
        <Enterre />
      </Cim>
      <Card k={pop(f, at)} text="EXPRÈS !" y={240} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et sous terre, par un tuyau, on lui sert à manger… »
const IN_TUBE = (y: number): V3 => [TUBE_X, y, -0.06];
const Repas: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([TUBE_X - 0.1, 0.5, 2.9], [TUBE_X, 0.1, 0], 48), cam([0.2, -0.5, 3.6], [0.25, -0.95, 0], 48), ease(f, 0, d));
  const y = 0.9 - ease(f, 0, d) * (0.9 - (TUBE_BOT - 0.05));
  return (
    <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={[TUBE_X, -0.6, 0]} post={{ focusRange: 3 }} acts={[
      couche('gutsmuth', 'pense', { tilt: -16, look: { x: 0, y: -14 } }),
      { who: 'badaude', at: [TUBE_X + 0.55, 0, -0.55], h: 1.5, expr: 'malin', seed: 7, hands: { l: { x: -60, y: -330 }, r: { x: -40, y: -300 } }, tilt: 16 },
      { who: 'badaud', at: [-1.2, 0, -1.4], h: 1.65, expr: 'choc', seed: 8, gest: 'ventre', tilt: -10 },
    ]}>
      <Enterre />
      <Fil a={IN_TUBE(y + 0.08)} b={[TUBE_X, 1.1, -0.06]} r={0.004} />
      <Bol at={IN_TUBE(y)} s={0.9} />
    </Cim>
  );
};
// « de la soupe » : le bol arrive sous son nez
const BOWL: V3 = [HEAD[0] - 0.05, TUBE_BOT - 0.12, 0.0];
const Soupe: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([HEAD[0] - 0.35, HEAD[1] + 0.12, 1.25], [HEAD[0] - 0.1, HEAD[1] + 0.02, 0], 40), cam([HEAD[0] - 0.3, HEAD[1] + 0.1, 1.05], [HEAD[0] - 0.1, HEAD[1] + 0.02, 0], 38), ease(f, 0, d));
  return (
    <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={HEAD} post={{ focusRange: 0.6 }} acts={[couche('gutsmuth', 'joie', { tilt: -8, hands: { l: { x: -60, y: -240 }, r: { x: 30, y: -190 } } })]}>
      <Enterre />
      <Bol at={BOWL} s={1.1} />
      <Fil a={[BOWL[0], BOWL[1] + 0.08, BOWL[2]]} b={[TUBE_X, TUBE_BOT + 0.4, -0.06]} r={0.003} />
    </Cim>
  );
};
// « des saucisses… » : il croque
const HAND_UP = { l: { x: -64, y: -300 }, r: { x: 30, y: -190 } };
const Saucisses: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([HEAD[0] - 0.2, HEAD[1] - 0.05, 1.15], [HEAD[0] - 0.12, HEAD[1], 0], 40), cam([HEAD[0] - 0.15, HEAD[1] - 0.04, 0.95], [HEAD[0] - 0.12, HEAD[1], 0], 38), ease(f, 0, d));
  const h = lp(HAND_UP.l.x, HAND_UP.l.y, 0.06);
  return (
    <AbsoluteFill>
      <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={HEAD} post={{ focusRange: 0.6 }} acts={[couche('gutsmuth', f % 12 < 6 ? 'grin' : 'joie', { hands: HAND_UP, tilt: 6 })]}>
        <Enterre />
        <Saucisse at={h} rot={[0, 0, 0.5]} s={1.3} />
      </Cim>
      <Bam k={pop(f, 6)} text="CROC !" x={760} y={560} rot={-8} />
    </AbsoluteFill>
  );
};
// « et de la bière » : il trinque, à la santé des badauds
const Biere: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([HEAD[0] - 0.55, HEAD[1] + 0.1, 1.6], [HEAD[0] - 0.25, HEAD[1], 0], 42), cam([HEAD[0] - 0.5, HEAD[1] + 0.08, 1.35], [HEAD[0] - 0.25, HEAD[1], 0], 40), ease(f, 0, d));
  const h = lp(HAND_UP.l.x, HAND_UP.l.y, 0.06);
  return (
    <AbsoluteFill>
      <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={HEAD} post={{ focusRange: 0.7 }} acts={[couche('gutsmuth', 'rire', { hands: HAND_UP, tilt: 12, laugh: true })]}>
        <Enterre />
        <Chope at={[h[0], h[1] - 0.05, h[2]]} s={1.2} ry={-0.4} />
      </Cim>
      <Bam k={pop(f, 4)} text="SANTÉ !" x={540} y={560} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Il reste là plusieurs heures… » : en surface, les badauds attendent ; le soleil tourne
const Heures: React.FC<ShotProps> = ({ f, d }) => {
  const a = 0.5 - ease(f, 0, d) * 0.9;
  const c = cam([TUBE_X + Math.sin(a) * 3.6, 1.6, Math.cos(a) * 3.6], [TUBE_X - 0.1, 0.6, -0.2], 46);
  const late = f > d * 0.5;
  return (
    <AbsoluteFill>
      <Cim c={c} f={f} k={{ jour: true }} focus={[TUBE_X, 0.6, 0]} post={{ focusRange: 2.5 }} acts={[
        { who: 'badaude', at: [TUBE_X + 0.75, 0, 0.5], h: 1.5, expr: late ? 'endormi' : 'blase', seed: 7, gest: 'lit', tilt: late ? 24 : 8 },
        { who: 'fossoyeur', at: [-0.9, 0, 0.8], h: 1.62, expr: late ? 'endormi' : 'blase', seed: 5, gest: 'hanches', tilt: late ? -22 : -6 },
        { who: 'badaud', at: [TUBE_X - 0.3, 0, -1.0], h: 1.65, expr: 'pense', seed: 8, gest: 'menton', tilt: 12 },
      ]}>
        <Tube x={TUBE_X} z={0} y0={-0.3} y1={0.3} />
        <Pelle at={[-0.55, 0.45, 0.9]} rot={[0.1, 0, 0.2]} />
      </Cim>
      <Card k={pop(f, 4)} text="PLUSIEURS HEURES" y={230} rot={2} />
    </AbsoluteFill>
  );
};
// « un cercueil de sécurité » : la coupe en entier, Gutsmuth triomphe
const Invention: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(2, 'cercueil');
  const c = move(cam([0.15, -0.6, 3.2], [0.1, -0.85, 0], 48), COUPE_WIDE(-0.75), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={[0, -1.1, 0]} post={{ focusRange: 3 }} acts={[couche('gutsmuth', 'grin', { hands: { l: { x: -125, y: -405 }, r: { x: 125, y: -405 } }, tilt: 8 })]}>
        <Enterre />
      </Cim>
      <Card k={pop(f, at - 2)} text="CERCUEIL" sub="de sécurité" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Car au XIXe siècle, une peur hante l'Europe et l'Amérique… » : le cimetière la nuit, la grue descend
const Peur: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, 7.5, 9], [-0.4, 0.6, -4], 50), cam([0.1, 1.5, 5.6], [-0.3, 1.1, 0.5], 46), ease(f, 0, d));
  const g: V3 = [-0.75 + lin(f, 0, d) * 0.5, 0, 1.9];
  const hand = { x: 92, y: -300 };
  return (
    <Cim c={c} f={f} focus={[-0.5, 1, -1]} post={{ focusRange: 6 }} acts={[{ who: 'gardien', at: g, h: 1.62, expr: 'inquiet', walk: true, seed: 4, hands: { l: { x: -62, y: -150 }, r: hand }, tilt: 10 }]}>
      <Lanterne at={handWorld(g, 1.62, yawTo(c, g), hand, 0.08)} />
      <PosteCloche at={[TUBE_X, 0, 0]} />
    </Cim>
  );
};
// « être enterré vivant » : sous terre, quelqu'un se réveille dans le noir
const Vivant: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(3, 'vivant');
  const c = move(cam([0.15, -0.9, 3.2], [0.15, -1.25, 0], 46), cam([0.2, -1.0, 2.7], [0.2, -1.3, 0], 44), ease(f, 0, d));
  const push = f >= at ? { l: { x: -130, y: -260 + Math.sin(f / 2) * 10 }, r: { x: -110, y: -150 + Math.cos(f / 2) * 10 } } : { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } };
  return (
    <Cim c={shaken(c, f, at, 0.03, 16)} f={f} k={{ coupe: true }} focus={HEAD} post={{ focusRange: 1, vignette: 1.4 }} acts={[couche('dormeur', f < at - 6 ? 'endormi' : 'peur', { hands: push, tilt: f < at ? 0 : -12, glow: 0.25 })]}>
      <Cercueil at={[0, GRAVE_Y, 0]} coupe />
      <pointLight position={[0.2, GRAVE_Y + 0.35, 0.7]} intensity={0.5} distance={2} decay={2} color="#9ab0ff" />
    </Cim>
  );
};

// ===== L4 — « Des récits terrifiants circulent… » : les journaux sur le bureau, à la bougie
const PAPERS: { at: V3; r: number; name: string; titre: string; sous: string }[] = [
  { at: [-0.45, DESK_TOP + 0.003, -1.45], r: 0.2, name: 'LA GAZETTE', titre: 'ENTERRÉ\nVIVANT !', sous: 'On l’a entendu frapper' },
  { at: [0.0, DESK_TOP + 0.006, -1.35], r: -0.12, name: 'LE MESSAGER', titre: 'LE CERCUEIL\nROUVERT', sous: 'Horreur au cimetière' },
  { at: [0.45, DESK_TOP + 0.009, -1.5], r: 0.1, name: 'THE HERALD', titre: 'BURIED\nALIVE !', sous: 'A terrible discovery' },
];
const Recits: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.35, 1.75, -0.7], [-0.3, DESK_TOP, -1.45], 42), cam([0.35, 1.75, -0.7], [0.3, DESK_TOP, -1.45], 42), ease(f, 0, d));
  return (
    <Cab c={c} f={f} k={{ nuit: true, plan: 'NOTES' }} focus={[0, DESK_TOP, -1.45]} post={{ focusRange: 1.2, bloom: 0.4, bloomThreshold: 0.9 }}>
      {PAPERS.map((p) => <Journal key={p.name} at={p.at} rot={[-Math.PI / 2, 0, p.r]} name={p.name} titre={p.titre} sous={p.sous} />)}
    </Cab>
  );
};
// « Edgar Poe en tire même une nouvelle » : Poe écrit à la bougie
const POE: V3 = [-0.1, 0, -2.15];
const Poe: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 1.45, 0.2], [-0.1, 1.3, -2.1], 40), cam([0.45, 1.42, -0.15], [-0.1, 1.32, -2.1], 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cab c={c} f={f} k={{ nuit: true, plan: 'NOTES' }} focus={[POE[0], 1.3, POE[2]]} post={{ focusRange: 1.2 }} acts={[{ who: 'poe', at: POE, h: 1.62, expr: f < d * 0.45 ? 'pense' : 'sournois', seed: 6, gest: f < d * 0.45 ? 'menton' : 'ecrit', tilt: f < d * 0.45 ? 14 : -10 }]}>
        {PAPERS.slice(0, 2).map((p) => <Journal key={p.name} at={p.at} rot={[-Math.PI / 2, 0, p.r]} name={p.name} titre={p.titre} sous={p.sous} />)}
      </Cab>
      <NameTag k={pop(f, 4)} name="EDGAR POE" role="écrivain, 1844" />
    </AbsoluteFill>
  );
};
// « L'Enterrement prématuré » : macro sur le livre
const BOOK: V3 = [0.15, DESK_TOP + 0.03, -1.3];
const LivreShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.22, 1.25, -0.95], BOOK, 36), cam([0.18, 1.12, -1.02], BOOK, 34), ease(f, 0, d));
  return (
    <Cab c={c} f={f} k={{ nuit: true, plan: 'NOTES' }} focus={BOOK} post={{ focusRange: 0.3, bloom: 0.4, bloomThreshold: 0.9 }}>
      <Livre at={BOOK} rot={[-Math.PI / 2 + 0.12, 0, 0.05]} />
    </Cab>
  );
};

// ===== L5 — « Alors les inventeurs s'en mêlent. » : trois inventeurs se penchent sur les plans
const Inventeurs: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.0, 1.9, 0.9], [0, 1.0, -1.7], 44), cam([0.0, 1.75, 0.4], [0, 1.05, -1.7], 42), ease(f, 0, d));
  return (
    <Cab c={c} f={f} k={{ plan: 'BREVET' }} focus={[0, 1.1, -1.9]} post={{ focusRange: 1.6 }} acts={[
      { who: 'taberger', at: [-0.65, 0, -2.15], h: 1.6, expr: 'grin', seed: 1, gest: 'montreD', tilt: 12, lean: 8 },
      { who: 'medecin2', at: [0.1, 0, -2.3], h: 1.66, expr: 'malin', seed: 4, gest: 'explique', tilt: -8 },
      { who: 'medecin3', at: [0.8, 0, -2.1], h: 1.6, expr: 'pense', seed: 9, gest: 'menton', tilt: 16, lean: -6 },
    ]} />
  );
};

// ===== L6 — 1829, Taberger et ses ficelles
const TAB: V3 = [0.05, 0, -2.1];
const Taberger: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.5, 1.45, 0.1], [0.05, 1.3, -2.1], 40), cam([-0.4, 1.42, -0.3], [0.05, 1.32, -2.1], 38), ease(f, 0, d));
  const hand = { x: 88, y: -425 };
  const h = handWorld(TAB, 1.6, yawTo(c, TAB), hand, 0.06);
  return (
    <AbsoluteFill>
      <Cab c={c} f={f} k={{ plan: 'BREVET' }} focus={[TAB[0], 1.3, TAB[2]]} post={{ focusRange: 1.2 }} acts={[{ who: 'taberger', at: TAB, h: 1.6, expr: f < 12 ? 'neutre' : 'malin', seed: 1, hands: { l: { x: -64, y: -150 }, r: hand }, tilt: -12 }]}>
        <Fil a={h} b={[h[0] + 0.02, DESK_TOP + 0.01, DESK[2] + 0.2]} r={0.004} />
      </Cab>
      <NameTag k={pop(f, 4)} name="DR TABERGER" role="1829" />
    </AbsoluteFill>
  );
};
// Les ficelles, des mains, des pieds et de la tête, jusqu'au bas du tube
const ANCHOR: V3 = [TUBE_X, TUBE_BOT + 0.02, -0.06];
const BELL_LOW: V3 = [TUBE_X, POST_BELL_Y - 0.17, -0.06];
const ATTACH = { mains: [lp(-30, -190), lp(30, -190)], pieds: [lp(-10, -6)], tete: [lp(0, -380)] };
const Ficelles: React.FC<{ show: { mains: boolean; pieds: boolean; tete: boolean; up?: boolean } }> = ({ show }) => (
  <>
    {(['mains', 'pieds', 'tete'] as const).flatMap((k) => (show[k] ? ATTACH[k].map((p, i) => <Fil key={`${k}${i}`} a={p} b={ANCHOR} />) : []))}
    {show.up && <Fil a={ANCHOR} b={BELL_LOW} />}
  </>
);
const FicellesShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mains = f >= cue(6, 'mains') - 2, pieds = f >= cue(6, 'pieds') - 2, tete = f >= cue(6, 'tête') - 2;
  const c = move(cam([-0.25, -1.1, 2.0], [-0.2, -1.35, 0], 44), cam([0.45, -1.05, 2.0], [0.4, -1.3, 0], 44), ease(f, 0, d));
  return (
    <Cim c={c} f={f} k={{ coupe: true }} focus={[0.1, -1.4, 0]} post={{ focusRange: 1.2 }} acts={[couche('dormeur', 'endormi', { glow: 0.3 })]}>
      <Enterre top={0.15} />
      <Ficelles show={{ mains, pieds, tete }} />
    </Cim>
  );
};
// « reliées à une cloche » : la grue remonte le long du tube jusqu'à la cloche
const CloRelie: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, d);
  const c = cam([TUBE_X - 0.2, -1.0 + t * 1.9, 2.3 + t * 0.6], [TUBE_X, -1.2 + t * 1.95, 0], 46);
  return (
    <Cim c={c} f={f} k={{ coupe: true }} focus={[TUBE_X, -1.2 + t * 1.9, 0]} post={{ focusRange: 1.5 }} acts={[couche('dormeur', 'endormi', { glow: 0.3 })]}>
      <Enterre top={0.0} />
      <Ficelles show={{ mains: true, pieds: true, tete: true, up: true }} />
      <PosteCloche at={[TUBE_X, 0, -0.06]} />
    </Cim>
  );
};
// « sur la tombe » : la cloche sous la lune, contre-plongée
const BELLP: V3 = [TUBE_X, 0, 0];
const BELLW: V3 = [TUBE_X, POST_BELL_Y, 0];
const Tombe: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([TUBE_X + 0.9, 0.35, 1.5], [TUBE_X, 0.95, 0], 42), cam([TUBE_X + 0.6, 0.4, 1.2], [TUBE_X, 1.0, 0], 40), ease(f, 0, d));
  return (
    <Cim c={c} f={f} focus={BELLW} post={{ focusRange: 1.2 }}>
      <PosteCloche at={BELLP} />
    </Cim>
  );
};

// ===== L7 — « Au moindre mouvement : ding ! »
const Bouge: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(7, 'mouvement');
  const hp = lp(30, -190);
  const twitch = f >= at ? Math.sin(f * 1.3) * 18 : 0;
  const mid: V3 = [(hp[0] + HEAD[0]) / 2, HEAD[1], 0];
  const c = move(cam([mid[0] - 0.1, mid[1] + 0.1, 1.9], mid, 40), cam([mid[0] - 0.05, mid[1] + 0.08, 1.6], mid, 38), ease(f, 0, d));
  return (
    <Cim c={c} f={f} k={{ coupe: true }} focus={mid} post={{ focusRange: 0.8 }} acts={[couche('dormeur', f < at ? 'endormi' : 'inquiet', { glow: 0.3, hands: { l: { x: -30, y: -190 }, r: { x: 30 + twitch, y: -190 - Math.abs(twitch) } } })]}>
      <Enterre top={0.15} />
      <Ficelles show={{ mains: true, pieds: true, tete: true }} />
    </Cim>
  );
};
const Ding: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(7, 'ding') - 2;
  const c = move(cam([TUBE_X + 0.5, 0.9, 1.0], BELLW, 40), cam([TUBE_X + 0.38, 0.92, 0.8], BELLW, 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cim c={shaken(c, f, at, 0.04, 14)} f={f} focus={BELLW} post={{ focusRange: 0.8 }}>
        <PosteCloche at={BELLP} swing={ring(f, at, 0.6, 40)} />
      </Cim>
      <Bam k={pop(f, at)} text="DING !" x={560} y={560} rot={-10} />
    </AbsoluteFill>
  );
};
// « Le gardien de nuit est prévenu. » : il accourt avec sa lanterne
const Gardien: React.FC<ShotProps> = ({ f, d }) => {
  const g: V3 = [-1.3 + lin(f, 0, d) * 0.3, 0, -3.8 + lin(f, 0, d) * 2.0];
  const c = move(cam([-0.9, 1.0, 1.9], [-1.25, 1.2, -3.0], 44), cam([-0.95, 1.0, 1.7], [-1.15, 1.2, -2.2], 42), ease(f, 0, d));
  const hand = { x: 125, y: -405 };
  return (
    <Cim c={c} f={f} focus={[g[0], 1.2, g[2]]} post={{ focusRange: 1.8 }} acts={[{ who: 'gardien', at: g, h: 1.62, expr: 'choc', walk: true, seed: 4, hands: { l: { x: -125, y: -330 }, r: hand }, tilt: -8, lean: -6 }]}>
      <Lanterne at={handWorld(g, 1.62, yawTo(c, g), hand, 0.08)} />
      <PosteCloche at={BELLP} swing={Math.sin(f / 2.2) * 0.35} />
    </Cim>
  );
};

// ===== L8 — « Il y a même un petit toit… » : orbite autour de la cloche
const Toit: React.FC<ShotProps> = ({ f, d }) => {
  const a = -0.6 + ease(f, 0, d) * 1.1;
  const c = cam([TUBE_X + Math.sin(a) * 1.15, 0.7, Math.cos(a) * 1.15], [TUBE_X, 1.0, 0], 42);
  return (
    <Cim c={c} f={f} focus={[TUBE_X, 1.05, 0]} post={{ focusRange: 0.8 }}>
      <PosteCloche at={BELLP} />
    </Cim>
  );
};
// « …le vent ou un oiseau ne la fasse pas sonner pour rien » : un oiseau se pose, la cloche ne bouge pas
const OiseauShot: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, 14);
  const bird: V3 = [TUBE_X - 0.3 + t * 0.3, 1.2 + (1 - t) * 0.6, 0.05];
  const c = move(cam([TUBE_X + 0.7, 1.05, 1.35], [TUBE_X, 1.05, 0], 40), cam([TUBE_X + 0.6, 1.05, 1.2], [TUBE_X, 1.05, 0], 38), ease(f, 0, d));
  return (
    <Cim c={c} f={f} focus={[TUBE_X, 1.1, 0]} post={{ focusRange: 1 }} acts={[{ who: 'gardien', at: [-0.6, 0, -1.6], h: 1.62, expr: f < 20 ? 'inquiet' : 'blase', seed: 4, gest: 'hanches', tilt: 14 }]}>
      <PosteCloche at={BELLP} />
      <Oiseau at={bird} ry={-0.4} s={1.3} flap={t < 1 ? Math.abs(Math.sin(f / 1.5)) : 0} />
    </Cim>
  );
};

// ===== L9 — 1868, en Amérique : Franz Vester, son tube et son échelle
const VES: V3 = [-0.05, 0, -2.15];
const Vester: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.55, 1.6, 0.1], [0.0, 1.15, -1.9], 42), cam([0.45, 1.55, -0.2], [0.0, 1.2, -1.9], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cab c={c} f={f} k={{ plan: 'BREVET 1868', candles: 0 }} focus={[VES[0], 1.3, VES[2]]} post={{ focusRange: 1.4 }} acts={[{ who: 'vester', at: VES, h: 1.66, expr: f < d * 0.4 ? 'malin' : 'grin', seed: 2, gest: 'explique', tilt: 10 }]} />
      <NameTag k={pop(f, 4)} name="FRANZ VESTER" role="Amérique, 1868" />
    </AbsoluteFill>
  );
};
const TubeShot: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, d);
  const c = cam([TUBE_X - 0.35, -1.05 + t * 1.5, 2.6], [TUBE_X, -1.15 + t * 1.5, 0], 46);
  return (
    <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={[TUBE_X, -1 + t * 1.4, 0]} post={{ focusRange: 2 }} acts={[couche('dormeur', 'endormi', { glow: 0.15 })]}>
      <Enterre ladder top={0.3} />
    </Cim>
  );
};
// « avec une échelle à l'intérieur » : le (pas si) défunt remonte tout seul
const Echelle: React.FC<ShotProps> = ({ f, d }) => {
  const y = TUBE_BOT - 0.6 + ease(f, 0, d) * 0.75;
  const p: V3 = [TUBE_X, y, -0.02];
  const c = move(cam([0.25, -0.45, 3.1], [0.35, -0.75, 0], 48), cam([0.3, -0.25, 2.9], [0.4, -0.55, 0], 46), ease(f, 0, d));
  const climb = Math.round(Math.sin(f / 3) * 2) / 2;
  return (
    <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={[TUBE_X, y + 0.8, 0]} post={{ focusRange: 2 }} acts={[{ who: 'dormeur', at: p, h: LH, expr: 'grin', seed: 3, shadow: false, face: 0, hands: { l: { x: -60, y: -420 + climb * 30 }, r: { x: 60, y: -420 - climb * 30 } }, feet: { l: { x: -30, y: -20 + climb * 20 }, r: { x: 30, y: -20 - climb * 20 } }, tilt: 8 }]}>
      <Enterre ladder lid={false} top={0.3} />
    </Cim>
  );
};

// ===== L10 — Paris, 1897 : le comte présente son cercueil devant des médecins
const COMTE: V3 = [0.75, 0, -0.35];
const DOCS: Act[] = [
  { who: 'medecin', at: [-0.6, 0, 1.75], h: 1.66, expr: 'blase', seed: 2, gest: 'hanches', tilt: 10 },
  { who: 'medecin2', at: [-0.85, 0, -1.0], h: 1.62, expr: 'pense', seed: 5, gest: 'menton', tilt: -12 },
  { who: 'medecin3', at: [1.2, 0, 0.7], h: 1.6, expr: 'malin', seed: 8, gest: 'ecrit', tilt: 14 },
];
const DOCS_B: Act[] = [
  { who: 'medecin', at: [-0.45, 0, 1.7], h: 1.66, expr: 'blase', seed: 2, gest: 'hanches', tilt: 10 },
  { who: 'medecin2', at: [0.05, 0, 2.15], h: 1.62, expr: 'sournois', seed: 5, gest: 'menton', tilt: -12 },
  { who: 'medecin3', at: [0.55, 0, 1.8], h: 1.6, expr: 'inquiet', seed: 8, gest: 'ecrit', tilt: 14 },
];
const Paris: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tag = cue(10, 'un');
  const c = move(cam([0.0, 1.75, 3.75], [0.25, 1.05, -0.6], 46), cam([0.1, 1.65, 3.45], [0.3, 1.1, -0.6], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cab c={c} f={f} k={{ paris: true, desk: false }} focus={[COMTE[0], 1.2, COMTE[2]]} post={{ focusRange: 2 }} acts={[
        { who: 'comte', at: COMTE, h: 1.66, expr: f < tag ? 'malin' : 'grin', seed: 6, gest: 'montreG', tilt: -10 },
        ...DOCS,
      ]} />
      {f < tag ? <Card k={pop(f, 4)} text="PARIS · 1897" y={230} rot={-3} /> : <NameTag k={pop(f, tag)} name="UN COMTE" role="au service du tsar" y={210} />}
    </AbsoluteFill>
  );
};
// « devant des médecins » : contrechamp, les médecins sceptiques
const Medecins: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.15, 1.5, -1.0], [0.05, 1.3, 1.9], 42), cam([0.12, 1.48, -0.8], [0.05, 1.32, 1.9], 40), ease(f, 0, d));
  return <Cab c={c} f={f} k={{ paris: true, desk: false }} focus={[0.05, 1.3, 1.85]} post={{ focusRange: 1.5 }} acts={DOCS_B} />;
};

// ===== L11 — le mécanisme : boule de verre, tube d'air, drapeau, cloche
const BALL: V3 = [lp(0, -205)[0], LIE[1] + 0.03, 0.07];
const Boule: React.FC<{ f: number; c: CamSpec; expr: Act['expr']; wob?: number; focus?: V3; range?: number }> = ({ f, c, expr, wob = 0, focus = BALL, range = 0.5 }) => (
  <Cim c={c} f={f} k={{ jour: true, coupe: true }} focus={focus} post={{ focusRange: range, bloom: 0.6, bloomThreshold: 0.85 }} acts={[couche('dormeur', expr, { glow: 0.15 })]}>
    <Enterre top={0.0} />
    <Fil a={[BALL[0], BALL[1] + 0.06, BALL[2]]} b={[BALL[0], TUBE_BOT - 0.02, BALL[2]]} r={0.005} />
    <BouleVerre at={[BALL[0] + wob * 0.03, BALL[1] + Math.abs(wob) * 0.01, BALL[2]]} />
  </Cim>
);
const BouleShot: React.FC<ShotProps> = ({ f, d }) => (
  <Boule f={f} c={move(cam([BALL[0] + 0.3, BALL[1] + 0.15, 1.7], [BALL[0] + 0.15, BALL[1], 0], 40), cam([BALL[0] + 0.2, BALL[1] + 0.1, 1.4], [BALL[0] + 0.15, BALL[1], 0], 38), ease(f, 0, d))} expr="endormi" range={0.8} />
);
const BougeShot: React.FC<ShotProps> = ({ f, d }) => (
  <Boule f={f} c={move(cam([BALL[0] - 0.1, BALL[1] + 0.12, 2.0], [BALL[0] + 0.3, BALL[1], 0], 42), cam([BALL[0] - 0.08, BALL[1] + 0.1, 1.75], [BALL[0] + 0.3, BALL[1], 0], 40), ease(f, 0, d))}
    expr={f < 6 ? 'endormi' : 'choc'} wob={Math.sin(f / 1.6) * (f < 6 ? 0 : 1)} focus={[BALL[0] + 0.3, BALL[1], 0]} range={0.9} />
);
// En surface (de jour) : la boîte, entourée des médecins et du comte
const BOX: V3 = [TUBE_X, 0, 0];
const Surface: React.FC<{ f: number; c: CamSpec; open: number; flag: number; swing?: number; exprs: Act['expr'][] }> = ({ f, c, open, flag, swing = 0, exprs }) => (
  <Cim c={c} f={f} k={{ jour: true }} focus={[BOX[0], 0.6, BOX[2]]} post={{ focusRange: 1.8 }} acts={[
    { who: 'comte', at: [TUBE_X + 0.9, 0, -0.6], h: 1.66, expr: exprs[0], seed: 6, gest: flag > 0.5 ? 'bras' : 'montreG', tilt: -10 },
    { who: 'medecin', at: [TUBE_X - 0.9, 0, -0.7], h: 1.66, expr: exprs[1], seed: 2, gest: flag > 0.5 ? 'tete' : 'hanches', tilt: 12 },
    { who: 'medecin3', at: [TUBE_X - 0.2, 0, -1.4], h: 1.6, expr: exprs[2], seed: 8, gest: 'ecrit', tilt: -8 },
  ]}>
    <BoiteComte at={BOX} open={open} flag={flag} swing={swing} />
  </Cim>
);
const Air: React.FC<ShotProps> = ({ f, d }) => (
  <Surface f={f} c={move(cam([TUBE_X + 0.2, 1.1, 2.6], [TUBE_X, 0.55, -0.3], 44), cam([TUBE_X + 0.15, 1.0, 2.3], [TUBE_X, 0.5, -0.3], 42), ease(f, 0, d))} open={ease(f, 2, 10)} flag={0} exprs={['malin', 'choc', 'inquiet']} />
);
const Drapeau: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Surface f={f} c={move(cam([TUBE_X + 0.4, 0.6, 2.0], [TUBE_X, 0.8, 0], 44), cam([TUBE_X + 0.35, 0.5, 1.9], [TUBE_X, 1.05, 0], 44), ease(f, 0, d))} open={1} flag={ease(f, 0, 7)} exprs={['grin', 'choc', 'choc']} />
    <Bam k={pop(f, 4)} text="HOP !" x={760} y={520} rot={8} />
  </AbsoluteFill>
);
const Sonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([TUBE_X - 0.2, 1.4, 3.2], [TUBE_X + 0.1, 0.9, -0.5], 46), cam([TUBE_X - 0.2, 1.5, 3.6], [TUBE_X + 0.1, 0.9, -0.5], 48), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Surface f={f} c={shaken(c, f, 3, 0.03, 12)} open={1} flag={1} swing={ring(f, 2, 0.6, 50)} exprs={['grin', 'choc', 'grin']} />
      <Bam k={pop(f, 3)} text="DING !" x={430} y={540} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Alors… combien de gens ces cloches ont-elles sauvés ? » : des cloches sur des centaines de tombes
const Combien: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 1.6, 3.2], [0, 1.0, -3], 46), cam([1.4, 6.5, 6.5], [0, 0.4, -7], 52), ease(f, 0, d));
  return (
    <Cim c={c} f={f} k={{ cloches: true }} focus={[0, 1, -3]} post={{ focusRange: 8 }} acts={[{ who: 'gardien', at: [-0.4, 0, 0.9], h: 1.62, expr: 'pense', seed: 4, gest: 'menton', tilt: 16, look: { x: -8, y: -12 } }]}>
      <PosteCloche at={BELLP} />
    </Cim>
  );
};

// ===== L13 — « Aucun. » : le gardien s'est endormi, des toiles d'araignée sur les cloches
const GARD_S: V3 = [-0.35, 0, 0.55];
const Aucun: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.25, 1.3, 3.3], [0.1, 0.95, -0.1], 44), cam([0.2, 1.25, 2.9], [0.1, 0.95, -0.1], 42), ease(f, 0, d));
  const hand = { x: 88, y: -200 };
  return (
    <AbsoluteFill>
      <Cim c={c} f={f} k={{ cloches: true, webs: true }} focus={[0, 1, 0.2]} post={{ focusRange: 1.6 }} acts={[{ who: 'gardien', at: GARD_S, h: 1.62, expr: 'endormi', seed: 4, hands: { l: { x: -62, y: -150 }, r: hand }, tilt: 26, lean: 6 }]}>
        <PosteCloche at={BELLP} web />
        <Lanterne at={handWorld(GARD_S, 1.62, yawTo(c, GARD_S), hand, 0.08)} on={0.6} />
      </Cim>
      <Card k={pop(f, 2)} text="AUCUN" y={230} rot={-3} />
      <Card k={pop(f, cue(13, 'cas') - 2)} text="0 cas documenté" y={420} rot={2} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Et l'expression « sauvé par le gong »… ? »
const Gong: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(14, 'sauvé');
  const c = move(cam([0.0, 1.3, 2.5], [0.15, 1.05, -0.2], 42), cam([0.02, 1.27, 2.2], [0.15, 1.05, -0.2], 40), ease(f, 0, d));
  const g: V3 = [TUBE_X - 0.75, 0, -0.35];
  return (
    <AbsoluteFill>
      <Cim c={c} f={f} focus={[TUBE_X - 0.4, 1.1, 0]} post={{ focusRange: 1.2 }} acts={[{ who: 'gardien', at: g, h: 1.62, expr: f < at ? 'pense' : 'malin', seed: 4, gest: f < at ? 'menton' : 'montreD', tilt: f < at ? 14 : -10 }]}>
        <PosteCloche at={BELLP} web />
      </Cim>
      <Card k={pop(f, at - 2)} text="« SAUVÉ PAR LE GONG »" y={230} rot={-2} />
    </AbsoluteFill>
  );
};
// « Elle ne vient pas des cimetières… » : non du doigt
const Pas: React.FC<ShotProps> = ({ f, d }) => {
  const g: V3 = [TUBE_X - 0.75, 0, -0.35];
  const c = move(cam([g[0] + 0.15, 1.45, 1.1], [g[0], 1.35, g[2]], 40), cam([g[0] + 0.12, 1.43, 0.9], [g[0], 1.36, g[2]], 38), ease(f, 0, d));
  return (
    <Cim c={c} f={f} focus={[g[0], 1.35, g[2]]} post={{ focusRange: 0.8 }} acts={[{ who: 'gardien', at: g, h: 1.62, expr: 'blase', seed: 4, gest: 'doigt', tilt: Math.sin(f / 3) * 14 }]}>
      <PosteCloche at={BELLP} web />
    </Cim>
  );
};

// ===== L15 — 1893, la boxe
const BOX1: V3 = [0.6, RING_Y, 0.2];
const RIV: V3 = [-0.55, RING_Y, -0.3];
const ARB: V3 = [0.1, RING_Y, -1.2];
const CHRONO: V3 = [3.85, 0, 0.8];
const Boxe0: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.5, 4.8, 7.5], [0, 1.2, 0], 50), cam([1.0, 2.4, 5.0], [0, 1.5, 0], 46), ease(f, 0, d));
  const ph = Math.round(Math.sin(f / 3) * 2) / 2;
  return (
    <AbsoluteFill>
      <Boxe c={c} f={f} focus={[0, 1.6, 0]} post={{ focusRange: 4 }} acts={[
        { who: 'boxeur', at: BOX1, h: 1.66, expr: 'inquiet', seed: 1, hands: { l: { x: -40, y: -330 }, r: { x: 40, y: -300 } }, tilt: 10, lean: 4 },
        { who: 'rival', at: RIV, h: 1.7, expr: 'colere', seed: 2, hands: { l: { x: -40, y: -300 }, r: { x: 120 + ph * 40, y: -330 } }, tilt: -8, lean: -4 + ph * 4 },
        { who: 'arbitre', at: ARB, h: 1.62, expr: 'neutre', seed: 3, gest: 'hanches', tilt: 6 },
      ]} />
      <Card k={pop(f, 4)} text="LA BOXE" sub="Amérique, 1893" y={230} rot={-3} />
    </AbsoluteFill>
  );
};
// « un journal américain raconte… » : le journal sur la table du chronométreur
const NEWS: V3 = [TABLE[0] - 0.1, 0.775, TABLE[2] + 0.2];
const JournalBoxe: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([NEWS[0] + 0.25, 1.3, NEWS[2] + 0.45], NEWS, 38), cam([NEWS[0] + 0.15, 1.2, NEWS[2] + 0.38], NEWS, 36), ease(f, 0, d));
  return (
    <Boxe c={c} f={f} focus={NEWS} post={{ focusRange: 0.4, bloom: 0.5, bloomThreshold: 0.88 }}>
      <Journal at={NEWS} rot={[-Math.PI / 2, 0, -0.3]} name="DAILY SENTINEL" titre={'SAVED\nBY THE BELL'} sous="février 1893" />
    </Boxe>
  );
};
// « qu'un boxeur… » : il titube dans les cordes, l'arbitre compte
const ROPES: V3 = [1.9, RING_Y, 0.9];
const Ko: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.1, 2.4, 4.0], [1.75, 1.8, 0.75], 42), cam([1.2, 2.35, 3.6], [1.75, 1.8, 0.75], 40), ease(f, 0, d));
  return (
    <Boxe c={c} f={f} focus={[ROPES[0], 1.9, ROPES[2]]} post={{ focusRange: 1.6 }} acts={[
      { who: 'boxeur', at: ROPES, h: 1.66, expr: 'grimace', seed: 1, hands: { l: { x: -150, y: -250 }, r: { x: 150, y: -250 } }, tilt: 20 + Math.sin(f / 4) * 8, lean: 10 + Math.sin(f / 5) * 6 },
      { who: 'arbitre', at: [1.35, RING_Y, 0.15], h: 1.62, expr: 'blase', seed: 3, gest: 'doigt', tilt: -10 },
      { who: 'rival', at: [0.9, RING_Y, -0.9], h: 1.7, expr: 'grin', seed: 2, gest: 'hanches', tilt: 10 },
    ]} />
  );
};
// « sauvé par la cloche » : le chronométreur frappe la cloche
const DingBoxe: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([BELL[0] - 0.9, 1.6, BELL[2] + 1.4], [BELL[0], 1.45, BELL[2]], 40), cam([BELL[0] - 0.75, 1.58, BELL[2] + 1.2], [BELL[0], 1.45, BELL[2]], 38), ease(f, 0, d));
  const hand = { x: -125, y: -405 + (f > 4 && f < 9 ? 60 : 0) };
  const h = handWorld(CHRONO, 1.6, yawTo(c, CHRONO), hand, 0.04);
  return (
    <AbsoluteFill>
      <Boxe c={shaken(c, f, 6, 0.04, 12)} f={f} bell={ring(f, 6, 0.4, 40)} focus={BELL} post={{ focusRange: 1 }} acts={[{ who: 'chrono', at: CHRONO, h: 1.6, expr: f < 6 ? 'neutre' : 'grin', seed: 5, hands: { l: hand, r: { x: 62, y: -165 } }, tilt: 10 }]}>
        <mesh position={h} rotation={[0, 0, 1.2]}><cylinderGeometry args={[0.012, 0.012, 0.3, 6]} /><meshStandardMaterial color="#5a3420" /></mesh>
      </Boxe>
      <Bam k={pop(f, 6)} text="DING !" x={560} y={560} rot={-8} />
    </AbsoluteFill>
  );
};
// « de fin de round » : il est sauvé, il file dans son coin ; le rival fulmine
const Sauve: React.FC<ShotProps> = ({ f, d }) => {
  const p: V3 = [1.0 + lin(f, 0, d) * 0.5, RING_Y, 0.4 + lin(f, 0, d) * 0.5];
  const lk: V3 = [p[0] * 0.62 + 0.2 * 0.38, 1.75, p[2] * 0.62 - 0.4 * 0.38];
  const c = cam([lk[0] - 0.3, 2.45, lk[2] + 4.0], lk, 44);
  return (
    <Boxe c={c} f={f} focus={lk} post={{ focusRange: 2 }} acts={[
      { who: 'boxeur', at: p, h: 1.66, expr: 'joie', walk: true, seed: 1, gest: 'bras', tilt: 12 },
      { who: 'rival', at: [0.2, RING_Y, -0.4], h: 1.7, expr: 'colere', seed: 2, gest: 'tete', tilt: -14, flush: 0.9 },
      { who: 'arbitre', at: [0.75, RING_Y, -1.3], h: 1.62, expr: 'gene', seed: 3, gest: 'invite', tilt: 10 },
    ]} />
  );
};
// « une demi-douzaine de fois » : clin d'œil, ×6
const Six: React.FC<ShotProps> = ({ f, d }) => {
  const p: V3 = [2.1, RING_Y, 1.5];
  const c = move(cam([p[0] - 0.2, 2.35, p[2] + 1.3], [p[0], 2.2, p[2]], 40), cam([p[0] - 0.15, 2.33, p[2] + 1.05], [p[0], 2.2, p[2]], 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Boxe c={c} f={f} focus={[p[0], 2.2, p[2]]} post={{ focusRange: 1 }} acts={[{ who: 'boxeur', at: p, h: 1.66, expr: f < 8 ? 'grin' : 'clin', seed: 1, gest: 'leve', tilt: -12 }]} />
      <Bam k={pop(f, 6)} text="× 6" x={780} y={520} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Alors si on te dit que « sauvé par le gong » vient des cercueils… »
const Cercueils: React.FC<ShotProps> = ({ f, d }) => {
  const g: V3 = [TUBE_X - 0.75, 0, -0.35];
  const c = move(cam([TUBE_X + 1.4, 1.3, 2.6], [TUBE_X - 0.2, 1.0, -0.2], 44), cam([TUBE_X + 1.0, 1.25, 2.0], [TUBE_X - 0.2, 1.05, -0.2], 42), ease(f, 0, d));
  return (
    <Cim c={c} f={f} focus={[TUBE_X - 0.3, 1.0, -0.2]} post={{ focusRange: 1.5 }} acts={[{ who: 'gardien', at: g, h: 1.62, expr: f < d * 0.5 ? 'blase' : 'clin', seed: 4, gest: 'hanches', tilt: -14 }]}>
      <PosteCloche at={BELLP} web />
    </Cim>
  );
};
// « …raconte plutôt l'histoire du docteur Gutsmuth. » : retour au cadrage de l'accroche (boucle)
const Fin: React.FC<ShotProps> = ({ f, d }) => <Accroche f={f} c={move(cam([0.55, 1.2, 5.8], [0.4, 0.95, 0.9], 46), OUV_A, ease(f, 0, d))} expr={f < d * 0.5 ? 'joie' : 'clin'} crowd={{ badaude: 'choc', badaud: 'peur' }} />;

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, pelle: Pelle1, expres: Expres, repas: Repas, soupe: Soupe, saucisses: Saucisses, biere: Biere,
  heures: Heures, invention: Invention, peur: Peur, vivant: Vivant, recits: Recits, poe: Poe, livre: LivreShot,
  inventeurs: Inventeurs, taberger: Taberger, ficelles: FicellesShot, cloche: CloRelie, tombe: Tombe, bouge: Bouge, ding: Ding,
  gardien: Gardien, toit: Toit, oiseau: OiseauShot, vester: Vester, tube: TubeShot, echelle: Echelle, paris: Paris,
  medecins: Medecins, boule: BouleShot, bougeboule: BougeShot, air: Air, drapeau: Drapeau, sonne: Sonne, combien: Combien,
  aucun: Aucun, gong: Gong, pas: Pas, boxe: Boxe0, journal: JournalBoxe, ko: Ko, dingboxe: DingBoxe, sauve: Sauve, six: Six,
  cercueils: Cercueils, fin: Fin,
};

