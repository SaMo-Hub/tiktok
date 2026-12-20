import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { glide, keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Piece } from '../hasard3/objets';
import { BUREAU_Y, BUREAU_Z, CAISSE, CLIENT, COMPTOIR_Y, Depanneur, Salle, Studio, TERM } from '../loto3/Decors';
import { ChampTickets } from '../loto3/objets';
import { Couronne } from '../truie3/objets';
import { LOOKS } from './cast';
import { Bureau, DESK, Station } from './Decors';
import { CadeauGuitare, Chips, Enveloppe, Gobelet, Ordinateur, Pancarte, Pieces3, PileTickets, TicketMorpion } from './objets';
import { TICKET_RATIO, WIN } from './ticket';

// Épisode 15 en 3D : Mohan Srivastava et le ticket « morpion » (Toronto, 2003).
// PREMIER ÉPISODE AU STYLE V2 (03/11/2026, règles mesurées du dépôt claude-animated-shorts) :
// - rendu `look: 'v2'` (trait encré, flou d'objectif sur ~1/3 des plans, étalonnage par ambiance) ;
// - caméra lib/camera2.ts : glissés de ~23 images centrés sur le mot, poussée continue, secousses sèches ;
// - marionnettes `toon2` (cast.tsx).
// Lieux : bureau de Mohan (Decors.tsx, jour / soir), station-service, studio du grand ticket (Studio de loto3),
// dépanneur et bureau de la loterie (Depanneur, Salle de loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Bu: React.FC<SceneP & { soir?: boolean; ecran?: 'carte' | 'code' }> = ({ c, f, focus, cInf, acts = [], children, soir = false, ecran }) => (
  <Scene3D cam={c} post={v2(soir ? 'nuit' : 'interieur', c, focus, cInf)} env={soir ? 0.12 : 0.3}>
    <Bureau frame={f} soir={soir} ecran={ecran} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sta: React.FC<SceneP & { soir?: boolean }> = ({ c, f, focus, cInf, acts = [], children, soir = false }) => (
  <Scene3D cam={c} post={v2(soir ? 'dore' : 'jour', c, focus, cInf)} env={0.3}>
    <Station frame={f} soir={soir} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25}>
    <Studio>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Dp: React.FC<SceneP & { ecran?: 'veille' | 'gagnant' }> = ({ c, f, focus, cInf, acts = [], children, ecran = 'veille' }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Depanneur frame={f} ecran={ecran} tele={false} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sa: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="bureau" enseigne="LOTERIE DE L'ONTARIO" dossier={null} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385; // mètres par unité de marionnette
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.857, at[2]];
// Point du panneau d'un personnage (unités de marionnette : x vers la droite de l'image, y vers le bas), vu de `c`
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const yawTo = (c: CamSpec, at: V3) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
const TIENT = { l: { x: -26, y: -236 }, r: { x: 26, y: -236 } }; // deux mains devant la poitrine (ticket tenu)

const MOHAN_B: V3 = [0, 0, -2.05]; // derrière son bureau, face à la pièce
const MOHAN_F: V3 = [-0.3, 0, -0.35]; // devant son bureau
const AMI: V3 = [0.5, 0, -0.1];
const CHEF: V3 = [0.35, 0, BUREAU_Z - 0.62];
type Ex = Act['expr'];
const mohan = (at: V3, expr: Ex, x: Partial<Act> = {}): Act => ({ who: 'mohan', at, h: H, expr, seed: 1, ...x });

// Ticket tenu à deux mains par un personnage, face à la caméra
const TicketTenu: React.FC<{ at: V3; c: CamSpec; w?: number; seed?: number; mode?: React.ComponentProps<typeof TicketMorpion>['mode']; gagnant?: boolean }> = ({ at, c, w = 0.13, seed = 1, mode, gagnant }) => (
  <TicketMorpion at={onBoard(at, c, 0, -236 + (w * TICKET_RATIO * 0.35) / K, 0.07)} rot={[0, yawTo(c, at), 0]} w={w} seed={seed} mode={mode} gagnant={gagnant} />
);

// Le grand ticket du studio (3 m de large, debout), et le point d'une case pour viser la caméra
const GW = 3;
const GT: V3 = [0, 0.15 + (GW * TICKET_RATIO) / 2, -2];
const grid = (g: number, c = 4): V3 => {
  const gx = g % 2, gy = Math.floor(g / 2);
  const px = 70 + gx * 460 + 70 + (c % 3) * 140, py = 640 + gy * 214 + 34 + Math.floor(c / 3) * 62;
  return [GT[0] + (px / 1024 - 0.5) * GW, GT[1] + (0.5 - py / 1536) * GW * TICKET_RATIO, GT[2]];
};
const PANNEAU: V3 = [GT[0], GT[1] + (0.5 - 420 / 1536) * GW * TICKET_RATIO, GT[2]];
const GrandTicket: React.FC<{ mode?: React.ComponentProps<typeof TicketMorpion>['mode']; seed?: number }> = ({ mode, seed = 1 }) => (
  <>
    <TicketMorpion at={GT} w={GW} seed={seed} mode={mode} glow={0.25} />
    <mesh position={[GT[0], 0.075, GT[2]]}><boxGeometry args={[GW + 0.3, 0.15, 0.5]} /><meshStandardMaterial color="#2a2a4a" roughness={0.5} /></mesh>
  </>
);
const MOHAN_S: V3 = [1.25, 0, -0.9]; // Mohan au pied du grand ticket

// ===== L0 — « Cet homme repérait les tickets gagnants… sans les gratter. » (accroche : le ticket d'abord)
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const at = MOHAN_B;
  const near = cam([0, 0.93, -1.6], [0, 0.9, -1.98], 38);
  const far = cam([0.18, 1.32, -0.55], [0, 1.18, -2.05], 40);
  const c = keys(f, [{ at: 0, c: near }, { at: cue(0, 'sans') + 2, c: far, dur: 24 }], 0.003);
  const sol = lin(f, 6, 30);
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} focus={f < cue(0, 'sans') ? [0, 0.9, -1.98] : head(at)} cInf={14} acts={[
        mohan(at, f < cue(0, 'sans') ? 'pense' : 'malin', { hands: TIENT, look: { x: 0, y: 6 }, tilt: -6 }),
      ]}>
        <TicketTenu at={at} c={far} w={0.14} mode={{ solitaires: sol, ligne: lin(f, cue(0, 'gagnants'), cue(0, 'gagnants') + 12) }} />
      </Bu>
    </AbsoluteFill>
  );
};

// ===== L1 — « Et son secret, il l'a envoyé à la loterie. »
const Secret: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.35, 1.45, -0.7], [0.22, DESK[1], DESK[2] + 0.18], 40);
  const c = kick(punch(c0, f, 0, d, 0.004), f, cue(1, 'loterie'), 2.5);
  const slide = glide(f, cue(1, 'envoyé'), 18);
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} soir acts={[mohan(MOHAN_B, 'sournois', { gest: 'lit', tilt: 8 })]}>
        <PileTickets at={[0.02, DESK[1], DESK[2] + 0.22]} n={10} etiquette="GAGNANTS" couleur="#2E8A4A" seed={4} />
        <PileTickets at={[0.26, DESK[1], DESK[2] + 0.24]} n={10} etiquette="PERDANTS" couleur="#C0302A" seed={5} />
        <Enveloppe at={[0.5 - slide * 0.1, DESK[1] + 0.012, DESK[2] + 0.2 + (1 - slide) * 0.25]} rot={[-Math.PI / 2, 0, -0.15]} />
      </Bu>
    </AbsoluteFill>
  );
};

// ===== L2 — « Toronto, deux mille trois. »
const Toronto: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-6, 30, 40], [10, 30, -120], 50) }, { at: 14, c: cam([-4, 9, 26], [12, 30, -120], 50), dur: 30 }], 0.002);
  return (
    <AbsoluteFill>
      <Sta c={c} f={f} />
      <Card k={pop(f, cue(2, 'toronto') + 2)} text="TORONTO" sub={f >= cue(2, 'deux') ? '2003' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Mohan est statisticien. »
const Statisticien: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.5, 1.45, 1.3], [0, 1.2, -2.05], 40);
  const c = punch(c0, f, 0, d, 0.0035);
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} acts={[mohan(MOHAN_B, 'neutre', { gest: 'explique', look: { x: -8, y: 0 }, tilt: 6, talk: f > 10 && f < 30 })]} />
      <Card k={pop(f, cue(2, 'statisticien') - 2)} text="MOHAN" sub="statisticien" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Un ami lui offre deux tickets à gratter, pour rire. »
const Ami: React.FC<ShotProps> = ({ f, cue }) => {
  const a = cam([-0.2, 1.4, 3.4], [0.05, 1.15, -0.3], 42);
  const b = cam([-0.1, 1.35, 2.6], [0.08, 1.15, -0.25], 42);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(3, 'deux'), c: b }]);
  const tend = f >= cue(3, 'offre') - 3;
  const ami = { who: 'ami', at: AMI, h: H, expr: (f >= cue(3, 'rire') - 2 ? 'rire' : 'clin') as Ex, seed: 2, tilt: -8, laugh: f >= cue(3, 'rire') - 2, hands: tend ? { l: { x: -95, y: -232 }, r: { x: 40, y: -170 } } : undefined, look: { x: -12, y: 0 } };
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} acts={[mohan(MOHAN_F, tend ? 'joie' : 'neutre', { look: { x: 12, y: 2 }, tilt: 8 }), ami]}>
        {tend && [0, 1].map((i) => (
          <TicketMorpion key={i} at={onBoard(AMI, c, -98 + i * 10, -240 + i * 6, 0.07 + i * 0.005)} rot={[0, yawTo(c, AMI), 0.15 - i * 0.3]} w={0.1} seed={2 + i} />
        ))}
      </Bu>
    </AbsoluteFill>
  );
};

// ===== L4 / L5 — « Le premier : perdu. » / « Le second : trois dollars. » (gros plan sur le bureau)
const Gratte: React.FC<ShotProps & { second?: boolean }> = ({ f, d, cue, second = false }) => {
  const L = second ? 5 : 4;
  const c0 = cam([0.02, 1.2, -0.72], [0, DESK[1], DESK[2] + 0.2], 40);
  const c = kicks(punch(c0, f, 0, d, 0.004), f, second ? [{ at: cue(5, 'dollars'), amp: 3 }] : []);
  const g = lin(f, cue(L, second ? 'second' : 'premier'), cue(L, second ? 'trois' : 'perdu') + 2);
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} focus={[0, DESK[1], DESK[2] + 0.25]} cInf={14}>
        <TicketMorpion at={[0, DESK[1] + 0.01, DESK[2] + 0.25]} rot={[-Math.PI / 2, 0, second ? 0.08 : -0.06]} w={0.16} seed={second ? 3 : 2} gagnant={false} mode={second ? { gratte: g, gain: '3 $' } : { gratte: g, perdu: true }} />
        {!second && <TicketMorpion at={[0.24, DESK[1] + 0.008, DESK[2] + 0.18]} rot={[-Math.PI / 2, 0, 0.3]} w={0.12} seed={3} gagnant={false} />}
      </Bu>
      {second && <Bam k={pop(f, cue(5, 'dollars') - 2)} text="3 $" x={540} y={560} rot={-6} />}
    </AbsoluteFill>
  );
};
const Perdu: React.FC<ShotProps> = (p) => <Gratte {...p} />;
const Trois: React.FC<ShotProps> = (p) => <Gratte {...p} second />;

// ===== L6 — « Mohan se sent le roi du monde. »
const Roi: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.4, 0.75, 1.6], [-0.3, 1.45, -0.35], 46, 6);
  const c = kick(punch(c0, f, 0, d, 0.004), f, cue(6, 'roi'), 2);
  const k = pop(f, cue(6, 'roi') - 3);
  return (
    <Bu c={c} f={f} acts={[mohan(MOHAN_F, 'joie', { gest: 'bras', tilt: 4, laugh: true })]}>
      {k > 0 && <Couronne at={[MOHAN_F[0], 1.56 + (1 - k) * 0.4, MOHAN_F[2] + 0.05]} s={1.1 * k} />}
    </Bu>
  );
};

// ===== L7 — « Et en allant l'encaisser, une question l'obsède. » (il marche sur le trottoir)
const MARCHE_A: V3 = [-4, 0.14, 7.4];
const MARCHE_B: V3 = [-0.6, 0.14, 7.4];
const Marche: React.FC<ShotProps> = ({ f, d, cue }) => {
  const t = lin(f, 0, d);
  const at: V3 = [MARCHE_A[0] + (MARCHE_B[0] - MARCHE_A[0]) * t, MARCHE_A[1], MARCHE_A[2]];
  const c = cam([at[0] + 1.6, 1.25, 11.4], [at[0] + 0.6, 1.05, 6.5], 44);
  const stop = f >= cue(7, 'question');
  return (
    <Sta c={c} f={f} acts={[mohan(at, stop ? 'pense' : 'joie', { walk: !stop, hands: { l: { x: -58, y: -170 }, r: { x: 30, y: -230 } }, tilt: stop ? 10 : 0, look: { x: 8, y: stop ? 6 : 0 } })]}>
      <TicketMorpion at={onBoard(at, c, 30, -236, 0.07)} rot={[0, yawTo(c, at), -0.2]} w={0.1} seed={3} gagnant={false} mode={{ gratte: 1, gain: '3 $' }} />
    </Sta>
  );
};

// ===== L8 — « Comment on fabrique ces tickets ? »
const Question: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [-0.6, 0.14, 7.4];
  const a = cam([0.2, 1.5, 9.4], [-0.6, 1.3, 7.4], 40, 0);
  const b = cam([-0.1, 1.45, 9.1], [-0.6, 1.33, 7.4], 40, -5);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(8, 'fabrique'), c: b, dur: 20 }]);
  return (
    <AbsoluteFill>
      <Sta c={c} f={f} focus={head(at)} cInf={12} acts={[mohan(at, 'pense', { hands: TIENT, tilt: 12, look: { x: 0, y: 8 } })]}>
        <TicketTenu at={at} c={c} w={0.11} seed={3} gagnant={false} mode={{ gratte: 1, gain: '3 $' }} />
      </Sta>
      <Bam k={pop(f, cue(8, 'tickets') - 2)} text="?" x={760} y={520} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L9 — « La loterie doit savoir combien de gagnants elle imprime. » (une rivière de tickets, quelques-uns dorés)
const Imprime: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 2.2, 5.5], [0, 1.2, -1], 44) }, { at: cue(9, 'gagnants'), c: cam([1.2, 1.6, 3.6], [0.2, 1.1, -1], 44) }]);
  const gold = f >= cue(9, 'gagnants') - 3;
  const tick = Array.from({ length: 36 }, (_, i) => i);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {tick.map((i) => {
          const x = ((i * 0.55 + f * 0.05) % 19.8) - 9.9;
          const win = gold && i % 9 === 4;
          return <TicketMorpion key={i} at={[x, 1.1 + Math.sin(i * 1.7) * 0.5 + (win ? 0.25 : 0), -1 - (i % 4) * 0.6]} rot={[0, 0, Math.sin(i + f * 0.04) * 0.2]} w={0.5} seed={10 + (i % 6)} glow={win ? 1.2 : 0.1} />;
        })}
      </St>
      <Card k={pop(f, cue(9, 'combien') - 2)} text="COMBIEN DE GAGNANTS ?" y={300} rot={-2} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Donc c'est un programme qui décide. Et un programme, ça se lit. »
const Programme: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cam([-1.2, 2.4, 6.5], [0.2, 1.7, -1.5], 44);
  const b = cam([0.9, 1.7, 4.4], [0.6, 1.5, -1.2], 44, 4);
  const c = kick(keys(f, [{ at: 0, c: a }, { at: cue(10, 'et'), c: b }]), f, cue(10, 'lit'), 2.5);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[mohan([1.05, 0, -0.6], f >= cue(10, 'et') ? 'malin' : 'pense', { gest: f >= cue(10, 'lit') - 4 ? 'doigt' : 'menton', tilt: -8, look: { x: -14, y: -4 } })]}>
        <Ordinateur at={[-0.4, 0, -2]} s={5.5} ecran="code" glow={1.3} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L11 — « Le soir, une petite voix : ce ticket a une faille. »
const Faille: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([-0.3, 1.38, -0.2], [0, 1.22, -2.05], 38);
  const c = kick(punch(c0, f, cue(11, 'faille') - 6, 35, 0.006), f, cue(11, 'faille'), 3);
  const choc = f >= cue(11, 'faille') - 2;
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} soir focus={head(MOHAN_B)} cInf={11} acts={[mohan(MOHAN_B, choc ? 'choc' : 'pense', { hands: TIENT, tilt: choc ? 0 : 10, look: { x: 0, y: choc ? 0 : 8 } })]}>
        <TicketTenu at={MOHAN_B} c={c0} w={0.13} seed={1} />
      </Bu>
      <Card k={pop(f, cue(11, 'faille') - 2)} text="UNE FAILLE" y={300} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Le jeu, c'est huit grilles de morpion, et tes numéros, cachés sous la couche à gratter. »
const Grilles: React.FC<ShotProps> = ({ f, cue }) => {
  const a = cam([0.2, grid(6)[1] + 0.3, 2.6], [0, grid(4)[1], GT[2]], 44);
  const b = cam([0, PANNEAU[1] + 0.2, 1.1], [0, PANNEAU[1], GT[2]], 44);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(12, 'numéros'), c: b, dur: 26 }]);
  return (
    <St c={c} f={f}>
      <GrandTicket />
    </St>
  );
};

// ===== L13 — « Trois numéros alignés : gagné. »
const Aligne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cam([0, PANNEAU[1] + 0.1, 1.4], [0, PANNEAU[1] - 0.2, GT[2]], 44);
  const b = cam([-0.4, grid(WIN)[1] + 0.1, 0.4], [grid(WIN)[0], grid(WIN)[1], GT[2]], 42);
  const c = kick(keys(f, [{ at: 0, c: a }, { at: cue(13, 'alignés'), c: b, dur: 20 }]), f, cue(13, 'gagné'), 3);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><GrandTicket mode={{ gratte: lin(f, 0, cue(13, 'alignés')), ligne: lin(f, cue(13, 'alignés') + 4, cue(13, 'gagné')) }} /></St>
      <Bam k={pop(f, cue(13, 'gagné') - 1)} text="GAGNÉ !" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Mohan ne gratte rien. Il compte. »
const Compte: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.25, 1.5, 0.35], [0, 1.12, -1.9], 40);
  const c = punch(c0, f, cue(14, 'compte') - 8, 35, 0.006);
  return (
    <Bu c={c} f={f} soir focus={head(MOHAN_B)} cInf={12} acts={[mohan(MOHAN_B, f >= cue(14, 'compte') - 3 ? 'malin' : 'blase', { gest: 'ecrit', tilt: -10, look: { x: 0, y: 10 } })]}>
      <TicketMorpion at={[0, DESK[1] + 0.01, DESK[2] + 0.2]} rot={[-Math.PI / 2, 0, 0.05]} w={0.16} seed={1} mode={{ compte: lin(f, cue(14, 'compte'), d + 20) }} />
      <Pieces3 at={[0.22, DESK[1] + 0.004, DESK[2] + 0.28]} />
    </Bu>
  );
};

// ===== L15 — « Combien de fois chaque nombre apparaît. »
const Combien: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.6, grid(2)[1] + 0.2, 2.2], [grid(2)[0], grid(2)[1], GT[2]], 42) }, { at: Math.round(d * 0.55), c: cam([0.5, grid(4)[1] + 0.1, 2.0], [grid(5)[0], grid(4)[1], GT[2]], 42), dur: 30 }], 0.003);
  return <St c={c} f={f}><GrandTicket mode={{ compte: lin(f, 0, d) }} /></St>;
};

// ===== L16 — « Et là, il repère les solitaires. »
const Solitaires: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([2.6, 1.75, 3.6], [0.4, 2.2, GT[2]], 46, 0);
  const c = kick(punch(c0, f, cue(16, 'solitaires') - 6, 30, 0.006), f, cue(16, 'solitaires'), 2.5);
  const s = lin(f, cue(16, 'solitaires') - 2, cue(16, 'solitaires') + 10);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[mohan(MOHAN_S, s > 0 ? 'choc' : 'pense', { gest: s > 0 ? 'tete' : 'menton', tilt: -6, look: { x: -14, y: -8 } })]}>
        <GrandTicket mode={{ compte: 1, solitaires: s }} />
      </St>
      <Card k={pop(f, cue(16, 'solitaires') - 2)} text="LES SOLITAIRES" sub="× 1" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « En fait, un nombre qui n'apparaît qu'une fois est presque toujours caché dessous : c'est un de tes numéros. »
const EnFait: React.FC<ShotProps> = ({ f, cue }) => {
  const a = cam([0.3, grid(3)[1] + 0.2, 1.9], [grid(3)[0] * 0.5, grid(3)[1], GT[2]], 44);
  const b = cam([0, PANNEAU[1] + 0.15, 1.6], [0, PANNEAU[1], GT[2]], 44);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(17, 'caché'), c: b, dur: 26 }]);
  const x = lin(f, cue(17, 'caché') - 4, cue(17, 'dessous') + 6);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><GrandTicket mode={{ solitaires: 1, transparent: x }} /></St>
      <Card k={pop(f, cue(17, 'tes') - 2)} text="= TES NUMÉROS" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Trois solitaires alignés ? Gagnant, neuf fois sur dix. »
const Neuf: React.FC<ShotProps> = ({ f, cue }) => {
  const a = cam([0.9, grid(WIN)[1] + 0.4, 2.1], [grid(WIN)[0], grid(WIN)[1], GT[2]], 42, -4);
  const b = cam([0.3, grid(WIN)[1] + 0.15, 1.05], [grid(WIN)[0], grid(WIN)[1], GT[2]], 42, 2);
  const c = kick(keys(f, [{ at: 0, c: a }, { at: cue(18, 'gagnant'), c: b, dur: 20 }]), f, cue(18, 'neuf'), 3);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><GrandTicket mode={{ solitaires: 1, ligne: lin(f, cue(18, 'alignés') - 2, cue(18, 'alignés') + 10) }} /></St>
      <Card k={pop(f, cue(18, 'neuf') - 2)} text="9 FOIS SUR 10" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Comme un cadeau : pas besoin de l'ouvrir, sa forme le trahit. »
const Cadeau: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cam([-0.9, 1.35, 3.4], [0.05, 1.1, -0.5], 44, 0);
  const b = cam([0.7, 1.3, 2.9], [0.0, 1.1, -0.5], 44, 5);
  const c = kick(keys(f, [{ at: 0, c: a }, { at: cue(19, 'forme'), c: b, dur: 26 }]), f, cue(19, 'trahit'), 1.5);
  return (
    <St c={c} f={f} acts={[mohan([-0.45, 0, -0.3], f >= cue(19, 'forme') ? 'malin' : 'clin', { gest: 'montreD', tilt: 8, look: { x: 12, y: 0 } })]}>
      <CadeauGuitare at={[0.45, 0, -0.7]} ry={0.3} s={1.15} lift={Math.max(0, Math.sin(f / 9)) * 0.03} />
    </St>
  );
};

// ===== L20 — « Pour le prouver, il trie vingt tickets sans les gratter… »
const Trie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.14, 1.25, -0.62], [0.14, DESK[1], DESK[2] + 0.2], 40);
  const c = punch(c0, f, 0, d, 0.004);
  const n = Math.min(10, Math.floor(lin(f, 0, d) * 10) + 1);
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} soir focus={[0.14, DESK[1], DESK[2] + 0.23]} cInf={11}>
        <PileTickets at={[0.02, DESK[1], DESK[2] + 0.22]} n={n} etiquette="GAGNANTS" couleur="#2E8A4A" seed={4} />
        <PileTickets at={[0.26, DESK[1], DESK[2] + 0.24]} n={Math.max(1, n - 1)} etiquette="PERDANTS" couleur="#C0302A" seed={5} />
      </Bu>
      <Card k={pop(f, cue(20, 'vingt') - 2)} text="20 TICKETS" sub="sans les gratter" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L20 (fin) — « …et envoie les deux piles à la loterie. »
const Envoi: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.4, 1.45, 1.1], [0.2, 1.0, -1.5], 44) }, { at: 22, c: cam([-0.25, 1.38, 0.75], [0.22, 0.98, -1.5], 44) }]);
  const open = lin(f, 10, d);
  return (
    <Sa c={c} f={f} acts={[{ who: 'chef', at: CHEF, h: H, expr: 'pense', seed: 3, gest: 'lit', tilt: -10, look: { x: -8, y: 10 } }]}>
      <Enveloppe at={[0.2, BUREAU_Y + 0.006, BUREAU_Z + 0.3]} rot={[-Math.PI / 2, 0, 0.2]} open={open} s={1.3} />
    </Sa>
  );
};

// ===== L21 — « Résultat : dix-neuf sur vingt. »
const Resultat: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.15, 1.45, 0.55], [0.3, 1.25, CHEF[2]], 40);
  const c = kick(punch(c0, f, cue(21, 'dix') - 6, 35, 0.006), f, cue(21, 'dix'), 3);
  const choc = f >= cue(21, 'dix') - 2;
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(CHEF)} cInf={12} acts={[{ who: 'chef', at: CHEF, h: H, expr: choc ? 'choc' : 'pense', seed: 3, hands: TIENT, tilt: choc ? 0 : -8, look: { x: 0, y: choc ? 0 : 10 } }]}>
        <TicketTenu at={CHEF} c={c0} w={0.13} seed={6} mode={{ gratte: lin(f, 0, cue(21, 'dix') - 4) }} />
      </Sa>
      <Bam k={pop(f, cue(21, 'dix') - 2)} text="19 / 20" x={540} y={470} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L22 / L23 — « Bonne nouvelle pour la loterie : il est honnête. » / « Mauvaise nouvelle : il a raison. »
const Nouvelle: React.FC<ShotProps & { bonne: boolean }> = ({ f, d, cue, bonne }) => {
  const c0 = bonne ? cam([-0.5, 1.5, 1.2], [0.3, 1.2, CHEF[2]], 42, -3) : cam([0.9, 1.25, 0.9], [0.3, 1.3, CHEF[2]], 40, 6);
  const c = punch(c0, f, 0, d, 0.0045);
  const L = bonne ? 22 : 23;
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(CHEF)} cInf={bonne ? 0 : 10} acts={[{ who: 'chef', at: CHEF, h: H, expr: bonne ? 'joie' : 'peur', seed: 3, gest: bonne ? 'leve' : 'tete', tilt: bonne ? 8 : -6, flush: bonne ? 0 : 0.5 }]} />
      <Card k={pop(f, cue(L, bonne ? 'bonne' : 'mauvaise') + 2)} text={bonne ? 'BONNE NOUVELLE' : 'MAUVAISE NOUVELLE'} sub={f >= cue(L, bonne ? 'honnête' : 'raison') - 4 ? (bonne ? 'il est honnête' : 'il a raison') : undefined} y={290} rot={bonne ? -3 : 3} />
    </AbsoluteFill>
  );
};
const Bonne: React.FC<ShotProps> = (p) => <Nouvelle {...p} bonne />;
const Mauvaise: React.FC<ShotProps> = (p) => <Nouvelle {...p} bonne={false} />;

// ===== L24 — « En quelques jours, le jeu est retiré. Une première. »
const Retire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = kick(keys(f, [{ at: 0, c: cam([-0.2, 1.55, 2.6], [0.2, 1.25, -1.6], 44) }, { at: cue(24, 'retiré'), c: cam([0.1, 1.4, 1.6], [0.2, 1.2, -1.4], 44) }]), f, cue(24, 'retiré'), 2);
  return (
    <AbsoluteFill>
      <Dp c={c} f={f} acts={[{ who: 'caissier', at: CAISSE, h: H, expr: f >= cue(24, 'retiré') ? 'blase' : 'neutre', seed: 5, gest: 'lit', tilt: -8 }]}>
        <Pancarte at={[0.15, COMPTOIR_Y + 0.22, -0.75]} ry={0} text="RETIRÉ DE LA VENTE" sub="Morpion" s={0.6 * pop(f, cue(24, 'retiré') - 3)} />
      </Dp>
      <Card k={pop(f, cue(24, 'première') - 2)} text="UNE PREMIÈRE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L25 — « Alors pourquoi ne pas devenir riche ? »
const Riche: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.3, 1.3, 3.0], [0, 1.25, -0.6], 42, -4), f, 0, d, 0.005);
  return (
    <St c={c} f={f} acts={[mohan([0, 0, -0.6], 'reve', { gest: 'bras', tilt: 6 })]}>
      {Array.from({ length: 14 }, (_, i) => (
        <Piece key={i} at={[-1.2 + (i % 7) * 0.4, 3.2 - ((f * 0.04 + i * 0.37) % 3.2), -0.9 + (i % 3) * 0.3]} t="P" r={0.09} gold spin={f * 0.2 + i} />
      ))}
    </St>
  );
};

// ===== L26 — « Il fait le calcul : quatre millions de tickets, huit gros lots. »
const Calcul: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 1.1, 2.2], [0, 0, -3.5], 46) }, { at: cue(26, 'quatre'), c: cam([0.5, 4.6, 3.4], [0, 0, -4.4], 46), dur: 30 }], 0.002);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><ChampTickets frame={f} rouge={lin(f, cue(26, 'huit'), cue(26, 'huit') + 8) * 0.04} /></St>
      <Card k={pop(f, cue(26, 'quatre') - 2)} text="4 000 000 DE TICKETS" sub={f >= cue(26, 'huit') - 3 ? '8 gros lots' : undefined} y={290} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L27 — « Son vrai travail paie mieux. »
const Travail: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([-0.6, 1.5, 1.0], [0, 1.15, -2.05], 40, 3), f, 0, d, 0.004);
  return <Bu c={c} f={f} acts={[mohan(MOHAN_B, 'joie', { gest: 'clavier', tilt: 8, look: { x: -10, y: 6 } })]} />;
};

// ===== L28 — « Le seul ticket qu'il a vraiment encaissé ? Le premier. »
const Seul: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.9, 1.5, 2.2], [0, 1.15, -1.0], 44) }, { at: cue(28, 'premier'), c: cam([-0.6, 1.35, 1.35], [-0.2, 1.15, -0.8], 44, -4), dur: 20 }]);
  return (
    <Dp c={c} f={f} ecran="gagnant" acts={[
      mohan(CLIENT, f >= cue(28, 'premier') ? 'joie' : 'neutre', { hands: { l: { x: -58, y: -170 }, r: { x: 95, y: -236 } }, tilt: 6, look: { x: 12, y: 0 } }),
      { who: 'caissier', at: CAISSE, h: H, expr: 'neutre', seed: 5, gest: 'invite', tilt: -6, look: { x: -12, y: 2 } },
    ]}>
      <TicketMorpion at={onBoard(CLIENT, c, 98, -236, 0.07)} rot={[0, yawTo(c, CLIENT), 0.2]} w={0.1} seed={3} gagnant={false} mode={{ gratte: 1, gain: '3 $' }} />
      <Pieces3 at={[TERM[0] - 0.3, COMPTOIR_Y + 0.002, TERM[2] + 0.3]} s={1.4} />
    </Dp>
  );
};

// ===== L29 — « Trois dollars. De quoi s'offrir des chips et un café. » (fin : arrêt sur le dernier mot)
const Chute: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [-0.4, 0, 3.2];
  const a = cam([-0.2, 1.4, 5.4], [-0.4, 1.25, 3.2], 42);
  const b = cam([0.6, 2.6, 8.4], [-0.3, 1.6, 2.4], 46, 3);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(29, 'chips'), c: b, dur: 34 }], 0.0015);
  return (
    <Sta c={c} f={f} acts={[mohan(at, 'joie', { hands: { l: { x: -70, y: -236 }, r: { x: 70, y: -236 } }, tilt: 6 })]}>
      <Chips at={onBoard(at, c, -78, -236, 0.07)} ry={yawTo(c, at)} s={0.8} />
      <Gobelet at={onBoard(at, c, 78, -250, 0.07)} s={0.9} />
    </Sta>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, secret: Secret, toronto: Toronto, statisticien: Statisticien, ami: Ami, perdu: Perdu, trois: Trois, roi: Roi,
  marche: Marche, question: Question, imprime: Imprime, programme: Programme, faille: Faille, grilles: Grilles, aligne: Aligne,
  compte: Compte, combien: Combien, solitaires: Solitaires, enfait: EnFait, neuf: Neuf, cadeau: Cadeau, trie: Trie, envoi: Envoi,
  resultat: Resultat, bonne: Bonne, mauvaise: Mauvaise, retire: Retire, riche: Riche, calcul: Calcul, travail: Travail, seul: Seul, chute: Chute,
};
