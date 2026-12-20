import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Studio } from '../loto3/Decors';
import { LOOKS } from './cast';
import { Amb, COUCHE, Chambre, ChambreProps, ETAGE, FEN_C, FEN_CH, FEND, FENG, Lit, PORTE, Rue, RueProps, TROTTOIR, USINE_X } from './Decors';
import { Baton, Journal, Lanterne, Pain, Penny, Perche, Pois, Reveil, SacPois, poisAt } from './objets';

// Épisode 16 en 3D : les knocker-ups, réveilleurs de la Grande-Bretagne industrielle. Style v2 (comme tickets3).
// Lieux : rue ouvrière de briques (Decors.tsx : nuit, aube), filature au bout de la rue, chambre (nuit, jour),
// studio des schémas (Studio de loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ru: React.FC<SceneP & Omit<RueProps, 'frame' | 'children'>> = ({ c, f, focus, cInf, acts = [], children, amb = 'nuit', ...r }) => (
  <Scene3D cam={c} post={v2(amb === 'nuit' ? 'nuit' : 'dore', c, focus, cInf)} env={amb === 'nuit' ? 0.12 : 0.25}>
    <Rue frame={f} amb={amb} {...r} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ch: React.FC<SceneP & Omit<ChambreProps, 'frame' | 'children'>> = ({ c, f, focus, cInf, acts = [], children, ...r }) => (
  <Scene3D cam={c} post={v2(r.jour ? 'interieur' : 'nuit', c, focus, cInf)} env={r.jour ? 0.3 : 0.12}>
    <Chambre frame={f} {...r} />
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

// ---- repères
const H = 1.6;
const K = H / 385; // mètres par unité de marionnette
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.857, at[2]];
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
type Ex = Act['expr'];

const T0: V3 = [-2.1, TROTTOIR, 1.05]; // le réveilleur, sur le trottoir devant la maison 0
const WIN0: V3 = [FENG(0), FEN_C - 0.1, 0.06]; // vitre de la fenêtre gauche de l'étage, maison 0
const MARY0: V3 = [-3.4, 0, 2.4];
const M2: V3 = [8.4, 0, 3.2]; // Mary dans la rue, devant la maison 2
const WIN2: V3 = [FEND(2), FEN_C - 0.1, 0.06];
const BOB: V3 = [-9.75, TROTTOIR, 0.85];
const WILL: V3 = [16.4, TROTTOIR, 1.05];
const WIN4: V3 = [FENG(4), FEN_C - 0.1, 0.06];
const DANS_CHAMBRE = (x: number): V3 => [x, ETAGE, -0.4]; // personnage à la fenêtre de l'étage

const POLE_HANDS = { l: { x: 14, y: -170 }, r: { x: 40, y: -214 } };
// Perche tenue par un personnage (mains POLE_HANDS) jusqu'à la vitre ; `gap` : distance de la pointe à la vitre
const PercheTenue: React.FC<{ at: V3; c: CamSpec; tip: V3; gap?: number }> = ({ at, c, tip, gap = 0 }) => {
  const hand = onBoard(at, c, 40, -214, 0.09);
  const u = norm(sub(tip, hand));
  const t = add(tip, u, -gap);
  const butt = add(hand, u, -0.55);
  return <Perche a={butt} b={t} />;
};
// Coups frappés : 0 au contact, ~1 entre les coups
const tap = (f: number, hits: number[]) => Math.min(1, ...hits.map((h) => Math.abs(f - h) / 4));
const taps = (f: number, from: number, every = 9) => (f < from ? 1 : Math.min(1, ((f - from) % every) / 4, (every - ((f - from) % every)) / 4));

// Sarbacane tenue à la bouche, pointée vers `target` ; renvoie la bouche et l'embout
const sarb = (at: V3, c: CamSpec, target: V3, len = 0.75) => {
  const mouth = onBoard(at, c, 4, -284, 0.12);
  const end = add(mouth, norm(sub(target, mouth)), len);
  return { mouth, end };
};
// Sarbacane orientée dans l'image (vers le haut et à gauche de l'écran si `gauche`), quelle que soit la fenêtre
const sarbEcran = (at: V3, c: CamSpec, gauche = true, len = 0.75) => {
  const mouth = onBoard(at, c, 4, -284, 0.12);
  const f = norm(sub(c.look, c.pos));
  const right: V3 = norm([-f[2], 0, f[0]]);
  const dir = norm(add([0, 0.45, 0], right, gauche ? -1 : 1));
  return { mouth, end: add(mouth, dir, len) };
};
const SARB_HANDS = { l: { x: 40, y: -290 }, r: { x: 90, y: -310 } };
const Sarbacane: React.FC<{ s: { mouth: V3; end: V3 } }> = ({ s }) => <Baton a={s.mouth} b={s.end} r={0.016} color="#3a3236" />;

// ===== L0 — « Ton réveil était une dame armée d'une sarbacane. » (vitre de nuit, un pois la frappe ; on recule sur Mary)
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const near = cam([-0.9, 4.05, 3.7], [WIN0[0], WIN0[1] + 0.05, 0], 18);
  const far = cam([-7.2, 1.35, 3.4], [-3.0, 1.55, 1.9], 48);
  const hit = cue(0, 'réveil') + 1;
  const c = kick(keys(f, [{ at: 0, c: near }, { at: cue(0, 'dame') + 2, c: far, dur: 22 }], 0.003), f, hit, 2.5);
  const s = sarbEcran(MARY0, c);
  const shots = [hit, cue(0, 'sarbacane') + 4];
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} focus={f < cue(0, 'dame') ? WIN0 : undefined} cInf={12} acts={[
        { who: 'mary', at: MARY0, h: H, expr: f < cue(0, 'sarbacane') ? 'malin' : 'grin', seed: 4, hands: { l: { x: -95, y: -300 }, r: { x: -45, y: -292 } }, tilt: -8, look: { x: -10, y: -8 } },
      ]}>
        <Sarbacane s={s} />
        {shots.map((h, k) => { const t = lin(f, h - 8, h); return t > 0 && t < 1 ? <Pois key={k} at={poisAt(s.end, WIN0, t)} r={0.02} /> : null; })}
        {f >= hit && f < hit + 14 && <Pois at={[WIN0[0] + 0.1, WIN0[1] - 0.2 - (f - hit) * 0.05, 0.12]} r={0.02} />}
      </Ru>
      <Bam k={pop(f, hit - 1) * (f < hit + 16 ? 1 : 0)} text="TIC !" x={700} y={620} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et son métier cachait une énigme : qui réveille le réveilleur ? »
const Enigme: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([MARY0[0] - 1.6, 1.45, MARY0[2] + 2.2], [MARY0[0], 1.3, MARY0[2]], 40, -4);
  const c = punch(c0, f, 0, d, 0.0045);
  const q = f >= cue(1, 'qui') - 3;
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} focus={head(MARY0)} cInf={12} acts={[
        { who: 'mary', at: MARY0, h: H, expr: q ? 'pense' : 'sournois', seed: 4, gest: q ? 'menton' : undefined, hands: q ? undefined : { l: { x: -40, y: -170 }, r: { x: 60, y: -200 } }, tilt: q ? 12 : -4, look: { x: -6, y: q ? -6 : 0 } },
      ]} />
      <Card k={pop(f, cue(1, 'qui') - 2)} text="QUI RÉVEILLE" sub="le réveilleur ?" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Angleterre, au temps des usines. » (la rue jusqu'à la filature, à l'aube)
const LIT_AUBE: Record<string, number> = Object.fromEntries(Array.from({ length: 13 }, (_, i) => i - 5).flatMap((i) => (i % 2 ? [[`${i}g`, 1], [`${i}r`, 1]] : [[`${i}d`, 1]])));
const Angleterre: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-14, 2.2, 5.2], [36, 9, 4.5], 40) }, { at: 20, c: cam([-9, 3.4, 5.0], [36, 9.5, 4.5], 40), dur: 30 }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} amb="aube" lit={LIT_AUBE} litB={3} heure={[5, 40]} lumGaz={[]} />
      <Card k={pop(f, cue(2, 'angleterre') + 2)} text="ANGLETERRE" sub={f >= cue(2, 'usines') - 6 ? "l'ère des usines" : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « L'usine ouvre à l'aube, et le retard se paie. » (la grille se ferme sous l'horloge, un ouvrier court)
const Usine: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([21, 1.5, 7.4], [35.5, 5.8, 4.5], 50);
  const c = kick(punch(c0, f, 0, d, 0.003), f, cue(3, 'paie'), 2.5);
  const g = 1 - lin(f, cue(3, 'retard') - 6, cue(3, 'paie'));
  const run: V3 = [27.5 + lin(f, 0, d) * 3.2, 0, 5.4];
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} amb="aube" lit={LIT_AUBE} litB={3} heure={[6, 0]} grille={0.9 * g} lumGaz={[]} acts={[
        { who: 'ouvrier', at: run, h: H, expr: f >= cue(3, 'paie') - 2 ? 'choc' : 'peur', seed: 6, walk: f < cue(3, 'paie'), tilt: 6, look: { x: 10, y: -4 } },
      ]} />
      <Card k={pop(f, cue(3, 'retard') - 2)} text="EN RETARD ?" sub={f >= cue(3, 'paie') - 4 ? 'ça se paie' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Mais un réveil coûte cher, et il tombe en panne. » (studio : un réveil géant)
const Cher: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.35, 1.3, 6.0], [0.2, 0.7, -0.6], 42, 3);
  const c = kick(punch(c0, f, 0, d, 0.004), f, cue(4, 'panne'), 3);
  const panne = lin(f, cue(4, 'panne') - 4, cue(4, 'panne') + 3);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'ouvrier', at: [1.0, 0, -0.1], h: H, expr: panne > 0 ? 'blase' : 'choc', seed: 6, gest: panne > 0 ? 'hanches' : 'tete', tilt: -8, look: { x: -12, y: 0 } }]}>
        <group position={[-0.3, 0, -0.7]} rotation={[0, 0, panne * 0.35]}>
          <Reveil at={[0, 0, 0]} s={8} ry={0.15} ring={panne > 0 ? 0 : 0.15} f={f} h={7} m={10} prix={f >= cue(4, 'cher') - 3 ? 'TROP CHER' : undefined} />
        </group>
      </St>
      <Bam k={pop(f, cue(4, 'panne') - 1)} text="CLONK !" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Donc on paie quelqu'un pour taper à ta fenêtre. » (la chambre : il dort, la perche tape dehors)
const DORMEUR = (expr: Ex, x: Partial<Act> = {}): Act => ({ who: 'dormeur', at: COUCHE, h: H, lean: 90, face: 0, shadow: false, expr, seed: 3, hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } }, ...x });
const PercheDehors: React.FC<{ gap: number }> = ({ gap }) => (
  <Perche a={[FEN_CH + 0.9, -0.2, -2.3]} b={[FEN_CH + 0.15, 1.75 + gap * 0.06, -1.86 - gap * 0.1]} />
);
const Paie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.4, 1.55, 2.5], [0.35, 1.1, -1.3], 50);
  const c = punch(c0, f, 0, d, 0.004);
  const hits = [cue(5, 'taper') + 2, cue(5, 'taper') + 9, cue(5, 'fenêtre'), cue(5, 'fenêtre') + 7];
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} bougie={0} acts={[DORMEUR('endormi', { tilt: Math.sin(f / 10) * 4 })]}>
        <PercheDehors gap={tap(f, hits)} />
      </Ch>
      <Card k={pop(f, cue(5, 'paie') - 2)} text="ON PAIE QUELQU'UN" y={300} rot={-3} />
      <Bam k={pop(f, hits[0] - 1)} text="TOC TOC" x={760} y={760} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Le knocker-up. Quelques sous par semaine. » (le réveilleur se présente, la perche sur l'épaule)
const Knocker: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cam([-1.0, 1.75, 4.8], [-2.0, 1.45, 1.05], 42, 0);
  const b = cam([-1.4, 1.55, 3.9], [-2.05, 1.35, 1.05], 42, -4);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(6, 'quelques'), c: b, dur: 20 }]);
  const sous = cue(6, 'quelques');
  const palm = onBoard(T0, c, -70, -200, 0.12);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} focus={head(T0)} cInf={0} acts={[
        { who: 'toqueur', at: T0, h: H, expr: f >= sous ? 'joie' : 'malin', seed: 2, hands: { l: { x: -70, y: -200 }, r: POLE_HANDS.r }, tilt: 8, look: { x: 0, y: 0 } },
      ]}>
        <PercheTenue at={T0} c={c} tip={[-1.2, 3.9, 0.35]} gap={0} />
        {[0, 1, 2].map((k) => {
          const t = lin(f, sous + k * 4, sous + k * 4 + 8);
          return t > 0 ? <Penny key={k} at={[palm[0] + (k - 1) * 0.03, palm[1] + 0.02 + (1 - t) * 1.2 + k * 0.006, palm[2]]} rot={[0.3 + t * 6, 0, 0.2 * k]} r={0.035} /> : null;
        })}
      </Ru>
      <Card k={pop(f, cue(6, 'knocker-up') - 2)} text="KNOCKER-UP" sub={f >= sous - 3 ? 'quelques sous / semaine' : 'le réveilleur'} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Son arme : une longue perche, avec du fil de fer au bout. » (on remonte la perche jusqu'à la vitre)
const PercheP: React.FC<ShotProps> = ({ f, cue }) => {
  const a = cam([-1.0, 1.5, 3.0], [-1.9, 1.3, 1.05], 40);
  const b = cam([-0.35, 3.75, 1.6], [WIN0[0] - 0.05, WIN0[1] - 0.05, 0.1], 40, 4);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(7, 'fil') - 2, c: b, dur: 30 }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} focus={f > cue(7, 'fil') ? WIN0 : head(T0)} cInf={11} acts={[
        { who: 'toqueur', at: T0, h: H, expr: 'malin', seed: 2, hands: POLE_HANDS, tilt: -10, look: { x: 8, y: -12 } },
      ]}>
        <PercheTenue at={T0} c={c} tip={WIN0} gap={0.12} />
      </Ru>
      <Card k={pop(f, cue(7, 'perche') - 2)} text="UNE LONGUE PERCHE" sub={f >= cue(7, 'fil') - 3 ? '+ fil de fer' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Tic, tic, tic, jusqu'au premier étage. »
const Tic: React.FC<ShotProps> = ({ f, cue }) => {
  const t0 = cue(8);
  const hits = [t0, t0 + 11, t0 + 21]; // les trois « tic » (18,04 / 18,40 / 18,74 s)
  const c0 = cam([-3.0, 0.75, 3.9], [-1.5, 2.9, 0.4], 50, 4);
  const c = kicks(keys(f, [{ at: 0, c: c0 }, { at: cue(8, 'premier'), c: cam([-2.6, 1.0, 3.5], [-1.35, 3.2, 0.3], 50, 2), dur: 20 }]), f, hits.map((at) => ({ at, amp: 1.6 })));
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} acts={[{ who: 'toqueur', at: T0, h: H, expr: 'grin', seed: 2, hands: POLE_HANDS, tilt: -12, look: { x: 8, y: -14 } }]}>
        <PercheTenue at={T0} c={c} tip={WIN0} gap={0.14 * tap(f, hits)} />
      </Ru>
      {hits.map((h, k) => <Bam key={k} k={pop(f, h - 1) * (f < h + 10 ? 1 : 0)} text="TIC" x={[640, 760, 560][k]} y={[420, 560, 340][k]} rot={[-8, 6, -4][k]} />)}
      <Card k={pop(f, cue(8, 'premier') - 2)} text="1ER ÉTAGE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L9a — « Toi qui dis « encore cinq minutes » ? »
const Cinq: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.15, 1.45, 1.5], [0.12, 1.0, -1.3], 46, -4);
  const c = punch(c0, f, 0, d, 0.005);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} focus={[-0.1, 0.9, -1.2]} cInf={12} acts={[DORMEUR('blase', { tilt: -8, look: { x: 10, y: 0 }, talk: f > cue(9, 'encore') && f < cue(9, 'minutes') + 6 })]}>
        <PercheDehors gap={taps(f, 0, 8)} />
      </Ch>
      <Card k={pop(f, cue(9, 'encore') - 2)} text="ENCORE 5 MINUTES…" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9b — « Certains ne partaient pas avant d'avoir vu ta tête. » (la fenêtre s'allume, le dormeur apparaît)
const Tete: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([-2.5, 1.2, 5.6], [-1.55, 3.0, 0.5], 46);
  const c = kick(punch(c0, f, 0, d, 0.004), f, cue(9, 'tête'), 2);
  const vu = f >= cue(9, 'tête') - 4;
  const on = lin(f, cue(9, 'vu') - 4, cue(9, 'vu') + 2);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} lit={{ '0g': on }} acts={[
        { who: 'toqueur', at: T0, h: H, expr: vu ? 'joie' : 'colere', seed: 2, hands: POLE_HANDS, tilt: vu ? 8 : -10, look: { x: 8, y: -14 } },
        ...(on > 0.5 ? [{ who: 'dormeur', at: DANS_CHAMBRE(FENG(0)), h: H, expr: (vu ? 'grimace' : 'endormi') as Ex, seed: 3, tilt: -6, look: { x: -6, y: 8 } }] : []),
      ]}>
        <PercheTenue at={T0} c={c} tip={WIN0} gap={vu ? 0.6 : 0.14 * taps(f, 0, 8)} />
      </Ru>
      <Card k={pop(f, cue(9, 'certains') - 2)} text="IL RESTE" sub={vu ? "jusqu'à voir ta tête" : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « À Londres, Mary Smith a trouvé mieux. »
const Londres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [M2[0] - 2 + lin(f, 0, d) * 2, 0, M2[2]];
  const c = keys(f, [{ at: 0, c: cam([at[0] + 1.6, 1.6, 7.4], [at[0], 1.35, 3.2], 42) }, { at: cue(10, 'mary'), c: cam([at[0] + 1.0, 1.5, 6.1], [at[0], 1.35, 3.2], 42, 3), dur: 20 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[2]} litB={2} acts={[
        { who: 'mary', at, h: H, expr: f >= cue(10, 'mieux') - 4 ? 'malin' : 'neutre', seed: 4, walk: f < cue(10, 'mieux'), hands: { l: { x: -60, y: -170 }, r: { x: 60, y: -170 } }, tilt: 4 },
      ]}>
        <SacPois at={onBoard(at, c, -64, -150, 0.1)} s={0.9} />
      </Ru>
      <Card k={pop(f, cue(10, 'londres') - 2)} text="LONDRES" sub={f >= cue(10, 'mary') - 3 ? 'Mary Smith' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L11a — « Une sarbacane, et des pois secs… »
const SarbacaneP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([12.0, 1.3, 4.9], [8.5, 1.2, 2.9], 40, -3);
  const c = punch(c0, f, 0, d, 0.0045);
  const s = sarb(M2, c, WIN2, 0.8);
  const shot = cue(11, 'pois');
  const t = lin(f, shot, shot + 9);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[2]} litB={2} focus={head(M2)} cInf={13} acts={[
        { who: 'mary', at: M2, h: H, expr: f >= shot ? 'grin' : 'malin', seed: 4, hands: SARB_HANDS, tilt: -10, look: { x: 10, y: -12 } },
      ]}>
        <Sarbacane s={s} />
        {t > 0 && t < 1 && <Pois at={poisAt(s.end, WIN2, t)} r={0.02} />}
      </Ru>
      <Card k={pop(f, cue(11, 'sarbacane') - 2)} text="UNE SARBACANE" sub={f >= cue(11, 'pois') - 3 ? '+ des pois secs' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L11b — « …tirés dans les vitres. » (gros plan sur la vitre)
const Vitre: React.FC<ShotProps> = ({ f, cue }) => {
  const c0 = cam([10.9, 3.75, 1.7], [WIN2[0], WIN2[1], 0], 40, 5);
  const hits = [cue(11, 'tirés') + 4, cue(11, 'vitres') + 2];
  const c = kicks(c0, f, hits.map((at) => ({ at, amp: 2.2 })));
  const src: V3 = [8.3, 1.5, 3.2];
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[2]} litB={2} lit={{ '2d': f >= hits[1] + 4 ? 1 : 0 }}>
        {hits.map((h, k) => {
          const t = lin(f, h - 7, h);
          return t > 0 && t < 1 ? <Pois key={k} at={poisAt(src, [WIN2[0] + (k - 0.5) * 0.2, WIN2[1] + (k ? 0.15 : -0.1), 0.05], t)} r={0.022} />
            : f >= h && f < h + 12 ? <Pois key={k} at={[WIN2[0] + (k - 0.5) * 0.2, WIN2[1] - (f - h) * 0.06, 0.12 + (f - h) * 0.01]} r={0.022} /> : null;
        })}
      </Ru>
      {hits.map((h, k) => <Bam key={k} k={pop(f, h - 1) * (f < h + 12 ? 1 : 0)} text="TAC !" x={[600, 480][k]} y={[700, 560][k]} rot={[-8, 6][k]} />)}
    </AbsoluteFill>
  );
};

// ===== L12 — « Six pence par semaine, et toute la rue debout avant le jour. » (les fenêtres s'allument une à une)
const RueDebout: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([16.5, 2.2, 7.6], [3, 3.2, 0.5], 44) }, { at: cue(12, 'toute'), c: cam([17.5, 3.4, 8.2], [2, 3.4, 0.3], 44, -3), dur: 26 }], 0.002);
  const t0 = cue(12, 'toute');
  const lit: Record<string, number> = {};
  [5, 4, 3, 2, 1, 0, -1, -2, -3].forEach((i, k) => { const on = f >= t0 + k * 3 ? 1 : 0; lit[`${i}g`] = on; lit[`${i}d`] = f >= t0 + k * 3 + 2 ? 1 : 0; lit[`${i}r`] = on; });
  const at: V3 = [12.6 - lin(f, 0, d) * 1.2, 0, 3.4];
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[3]} litB={1} lit={lit} acts={[{ who: 'mary', at, h: H, expr: 'joie', seed: 4, walk: true, hands: { l: { x: -60, y: -170 }, r: { x: 60, y: -170 } } }]} />
      <Card k={pop(f, cue(12, 'six') - 2)} text="6 PENCE" sub="par semaine" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Même des policiers s'y mettent, pendant leur ronde, pour arrondir la paie. »
const Police: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cam([-8.0, 1.6, 4.6], [-9.9, 1.35, 0.8], 42);
  const b = cam([-8.6, 1.45, 3.4], [-10.0, 1.3, 0.6], 42, 4);
  const knock = [cue(13, 'ronde') + 2, cue(13, 'ronde') + 9, cue(13, 'arrondir'), cue(13, 'arrondir') + 7];
  const c = kicks(keys(f, [{ at: 0, c: a }, { at: cue(13, 'ronde'), c: b, dur: 20 }]), f, knock.map((at) => ({ at, amp: 1.2 })));
  const k = tap(f, knock);
  const hand = onBoard(BOB, c, -80, -230, 0.1);
  const door: V3 = [PORTE(-2) + 0.25, 1.5, 0.06];
  const tip = add(door, norm(sub(hand, door)), 0.02 + k * 0.18);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[0]} acts={[{ who: 'bobby', at: BOB, h: H, expr: f >= cue(13, 'arrondir') - 3 ? 'malin' : 'neutre', seed: 7, hands: { l: { x: -80, y: -230 }, r: { x: 60, y: -150 } }, tilt: -6, look: { x: -12, y: 0 } }]}>
        <Baton a={hand} b={tip} r={0.022} color="#1a1418" />
        <Lanterne at={onBoard(BOB, c, 64, -140, 0.1)} />
      </Ru>
      <Card k={pop(f, cue(13, 'policiers') - 2)} text="MÊME LA POLICE" sub={f >= cue(13, 'arrondir') - 3 ? '+ quelques sous' : undefined} y={300} rot={3} />
      <Bam k={pop(f, knock[0] - 1)} text="TOC TOC" x={380} y={760} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Mais alors, qui réveille le réveilleur ? »
const QuiReveille: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([-1.55, 1.55, 3.55], [-2.1, 1.38, 1.05], 40, 5);
  const c = punch(c0, f, 0, d, 0.006);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} focus={head(T0)} cInf={13} acts={[
        { who: 'toqueur', at: T0, h: H, expr: f >= cue(14, 'réveilleur') - 4 ? 'inquiet' : 'pense', seed: 2, gest: 'menton', tilt: 14, look: { x: 0, y: -6 } },
      ]} />
      <Card k={pop(f, cue(14, 'qui') - 2)} text="QUI LE RÉVEILLE ?" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « En fait, beaucoup ne dormaient pas la nuit. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [-4.6 + lin(f, 0, d) * 2.2, TROTTOIR, 1.05];
  const c = keys(f, [{ at: 0, c: cam([-7.0, 0.9, 7.0], [-1.5, 3.0, 0.8], 46) }, { at: cue(15, 'nuit'), c: cam([-6.0, 1.1, 6.2], [-1.8, 2.8, 0.8], 46, -3), dur: 20 }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[1]} acts={[{ who: 'toqueur', at, h: H, expr: f >= cue(15, 'nuit') - 4 ? 'clin' : 'malin', seed: 2, walk: true, hands: POLE_HANDS, tilt: 6 }]}>
        <PercheTenue at={at} c={c} tip={[at[0] + 0.9, 3.4, 0.6]} />
      </Ru>
      <Card k={pop(f, cue(15, 'dormaient') - 2)} text="DES OISEAUX DE NUIT" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L16a — « Ils faisaient leur tournée, »
const Tournee: React.FC<ShotProps> = ({ f, d }) => {
  const x = 3.2 + lin(f, 0, d) * 3.4;
  const at: V3 = [x, TROTTOIR, 1.05];
  const c = cam([x + 0.8, 1.55, 5.8], [x + 0.2, 2.3, 0.5], 46, 3);
  const win: V3 = [FEND(1) + (x > 5.6 ? 4.6 : 0) - 0.2, FEN_C - 0.1, 0.06];
  return (
    <Ru c={creepC(c, f)} f={f} lumGaz={[2]} acts={[{ who: 'toqueur', at, h: H, expr: 'grin', seed: 2, walk: true, hands: POLE_HANDS, tilt: -8, look: { x: 8, y: -12 } }]}>
      <PercheTenue at={at} c={c} tip={win} gap={0.12 * taps(f, 2, 7)} />
    </Ru>
  );
};
const creepC = (c: CamSpec, f: number) => punch(c, f, 0, 60, 0.002);

// ===== L16b — « …puis se couchaient quand la ville partait travailler. » (au lit en plein jour)
const Couche: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.4, 1.6, 2.4], [0.2, 1.05, -1.3], 48, -3);
  const c = punch(c0, f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} jour acts={[{ who: 'toqueur', at: COUCHE, h: H, lean: 90, face: 0, shadow: false, expr: 'endormi', seed: 2, hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } }, tilt: Math.sin(f / 12) * 3 }]} />
      <Bam k={pop(f, cue(16, 'couchaient') + 4)} text="ZZZ" x={420} y={720} rot={-10} />
      <Card k={pop(f, cue(16, 'ville') - 2)} text="DODO… À 7 H" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Comme le boulanger : quand tu manges son pain, lui, il dort. » (studio)
const Boulanger: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cam([-0.4, 1.4, 4.4], [-0.35, 1.0, -0.6], 44, 0);
  const b = cam([0.2, 1.25, 3.5], [0.1, 0.9, -0.8], 44, 4);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(17, 'lui'), c: b, dur: 22 }]);
  const mange = f >= cue(17, 'manges') - 2;
  const OUV: V3 = [-1.0, 0, -0.3];
  const LIT: V3 = [0.35, 0, 0.4];
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'ouvrier', at: OUV, h: H, expr: mange ? 'joie' : 'neutre', seed: 6, hands: { l: { x: -40, y: -280 }, r: { x: 40, y: -280 } }, talk: mange && f % 10 < 5, tilt: 6 },
        { who: 'boulanger', at: [LIT[0] + COUCHE[0], COUCHE[1], LIT[2] + COUCHE[2]], h: H, lean: 90, face: 0, shadow: false, expr: 'endormi', seed: 8, hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } } },
      ]}>
        <Pain at={onBoard(OUV, c, 0, -285, 0.12)} rot={[0, 0, 0.15]} s={1} />
        <Lit at={LIT} drap="#E8D0A0" />
      </St>
      <Card k={pop(f, cue(17, 'boulanger') - 2)} text="LE BOULANGER" y={300} rot={-3} />
      <Bam k={pop(f, cue(17, 'dort') - 2)} text="ZZZ" x={780} y={760} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Sauf qu'un ennemi arrive d'Amérique : le réveil pas cher. » (un réveil tombe du ciel du studio)
const Amerique: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.4, 1.45, 4.6], [0, 1.2, -0.6], 44, -3);
  const land = cue(18, 'arrive') + 4;
  const c = kick(punch(c0, f, 0, d, 0.004), f, land, 3.2);
  const y = 4 * (1 - lin(f, cue(18, 'ennemi') - 2, land)) ** 2;
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'toqueur', at: [1.3, 0, -0.1], h: H, expr: f >= land ? 'peur' : 'pense', seed: 2, gest: f >= land ? 'tete' : 'menton', tilt: -10, look: { x: -14, y: f >= land ? 0 : -8 } }]}>
        <Reveil at={[-0.3, y, -0.7]} s={8} ry={0.2} ring={f >= land ? 0.25 : 0} f={f} h={6} m={0} prix={f >= cue(18, 'cher') - 3 ? 'PAS CHER' : undefined} />
      </St>
      <Bam k={pop(f, land - 1) * (f < land + 14 ? 1 : 0)} text="BOUM !" x={540} y={560} rot={-6} />
      <Card k={pop(f, cue(18, "d'amérique") - 2)} text="MADE IN USA" sub={f >= cue(18, 'cher') - 4 ? 'et pas cher' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L19a — « En 1914, un journal anglais s'en lamente… » (le journal tourne et se pose)
const JournalP: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 1.5, 3.0], [0, 1.5, 0], 40) }, { at: cue(19, 'journal'), c: cam([0, 1.45, 2.6], [0, 1.52, 0], 40, -2), dur: 22 }], 0.002);
  const t = lin(f, 0, cue(19, 'quatorze') + 2);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Journal at={[0, 1.38, 0]} rot={[0, 0, (1 - t) * Math.PI * 4]} s={0.3 + t * 0.95} titre="THE GUARDIAN" date="1914" une="LE RÉVEIL AMÉRICAIN TUE LE MÉTIER" />
      </St>
      <Card k={pop(f, cue(19, 'quatorze') - 2)} text="1914" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L19b — « …il tue le métier. » (Mary lit le journal)
const Tue: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([7.6, 1.5, 5.4], [8.4, 1.3, 3.2], 40, 4);
  const c = kick(punch(c0, f, 0, d, 0.006), f, cue(19, 'tue'), 2.5);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} amb="aube" lit={LIT_AUBE} litB={3} lumGaz={[]} focus={head(M2)} cInf={12} acts={[
        { who: 'mary', at: M2, h: H, expr: f >= cue(19, 'tue') - 2 ? 'peur' : 'pense', seed: 4, hands: { l: { x: -40, y: -236 }, r: { x: 40, y: -236 } }, tilt: -6, look: { x: 0, y: 8 }, flush: f >= cue(19, 'tue') ? 0.4 : 0 },
      ]}>
        <Journal at={onBoard(M2, c, 0, -230, 0.1)} rot={[0, Math.atan2(c.pos[0] - M2[0], c.pos[2] - M2[2]), 0]} s={0.5} titre="THE GUARDIAN" date="1914" une="LE RÉVEIL AMÉRICAIN TUE LE MÉTIER" />
      </Ru>
    </AbsoluteFill>
  );
};

// ===== L20 — « Bonne nouvelle pour les ouvriers : plus de pois dans les vitres. » (son propre réveil le réveille)
const Bonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.3, 1.5, 2.1], [0.2, 0.95, -1.3], 48, 3);
  const c = punch(c0, f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} jour reveil={{ ring: f < cue(20, 'plus') ? 1 : 0, h: 6, m: 0 }} acts={[DORMEUR(f < cue(20, 'nouvelle') ? 'choc' : 'joie', { tilt: 8, hands: f >= cue(20, 'nouvelle') ? { l: { x: -60, y: -330 }, r: { x: 60, y: -330 } } : undefined })]} />
      <Card k={pop(f, cue(20, 'bonne') + 2)} text="BONNE NOUVELLE" sub={f >= cue(20, 'plus') - 4 ? 'plus de pois !' : undefined} y={290} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L21 — « Mauvaise nouvelle pour Mary : plus de clients. »
const LIT_TOUT: Record<string, number> = Object.fromEntries(Array.from({ length: 13 }, (_, i) => i - 5).flatMap((i) => [[`${i}g`, 1], [`${i}d`, 1], [`${i}r`, 1]]));
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([9.1, 1.3, 5.6], [8.45, 1.15, 3.2], 42, -5);
  const c = punch(c0, f, 0, d, 0.0045);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} amb="aube" lit={LIT_TOUT} litB={5} lumGaz={[]} acts={[
        { who: 'mary', at: M2, h: H, expr: f >= cue(21, 'clients') - 3 ? 'inquiet' : 'gene', seed: 4, gest: 'tete', tilt: -10, flush: 0.5, look: { x: 0, y: -6 } },
      ]}>
        <Baton a={onBoard(M2, c, 70, -170, 0.08)} b={onBoard(M2, c, 90, -40, 0.08)} r={0.016} color="#3a3236" />
      </Ru>
      <Card k={pop(f, cue(21, 'mauvaise') + 2)} text="MAUVAISE NOUVELLE" sub={f >= cue(21, 'clients') - 4 ? 'plus de clients' : undefined} y={290} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L22 — « Le métier s'éteint, rue après rue, jusqu'aux années soixante-dix. » (les réverbères s'éteignent un à un)
const Eteint: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-16, 4.5, 8.0], [10, 2.0, 2.0], 44) }, { at: cue(22, 'rue') + 10, c: cam([-18, 9, 9.5], [12, 1.0, 2.5], 44, 3), dur: 40 }], 0.0015);
  const t0 = cue(22, "s'éteint");
  const gaz = [0, 1, 2, 3, 4].map((k) => (f >= t0 + k * 8 ? 0 : 1));
  const lit: Record<string, number> = {};
  Array.from({ length: 13 }, (_, i) => i - 5).forEach((i, k) => { const on = f < t0 + k * 4 ? 1 : 0; lit[`${i}g`] = on; lit[`${i}r`] = on * (i % 2 ? 1 : 0); });
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lit={lit} gaz={gaz} litB={f < t0 + 20 ? 3 : 0} lumGaz={[]} />
      <Card k={pop(f, cue(22, 'soixante-dix') - 4)} text="ANNÉES 1970" sub="les derniers" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L23 — « À Bolton, le doyen, William, soixante-douze ans, tient encore. »
const Bolton: React.FC<ShotProps> = ({ f, cue }) => {
  const a = cam([18.2, 1.7, 5.4], [16.6, 1.6, 1.0], 42);
  const b = cam([17.2, 1.5, 3.9], [16.45, 1.4, 1.05], 42, -4);
  const c = keys(f, [{ at: 0, c: a }, { at: cue(23, 'william'), c: b, dur: 22 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} lumGaz={[3]} litB={1} focus={head(WILL)} cInf={f > cue(23, 'william') ? 12 : 0} acts={[
        { who: 'william', at: WILL, h: H, expr: f >= cue(23, 'tient') - 3 ? 'malin' : 'neutre', seed: 9, hands: POLE_HANDS, tilt: 6, look: { x: 6, y: -6 } },
      ]}>
        <PercheTenue at={WILL} c={c} tip={WIN4} gap={0.14 * taps(f, 6, 9)} />
      </Ru>
      <Card k={pop(f, cue(23, 'bolton') - 2)} text="BOLTON" sub={f >= cue(23, 'william') - 3 ? 'William, 72 ans' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L24 — « Debout chaque nuit à quatre heures moins le quart. » (l'horloge de la filature)
const Debout: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([28.0, 9.6, 6.6], [USINE_X - 0.5, 10.75, 4.5], 40, 3);
  const c = kick(punch(c0, f, 0, d, 0.005), f, cue(24, 'quart'), 2.5);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} heure={[3, 45]} lumGaz={[]} />
      <Card k={pop(f, cue(24, 'quatre') - 2)} text="3 H 45" sub="chaque nuit" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L25 — « Et qui le réveille, lui ? » (William dort)
const QuiLui: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.15, 1.35, 1.2], [-0.15, 0.95, -1.25], 42, -3);
  const c = punch(c0, f, 0, d, 0.007);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} focus={[-0.1, 0.9, -1.25]} cInf={12} acts={[{ who: 'william', at: COUCHE, h: H, lean: 90, face: 0, shadow: false, expr: 'endormi', seed: 9, hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } }, tilt: Math.sin(f / 10) * 3 }]} />
      <Bam k={pop(f, cue(25, 'lui') - 2)} text="?" x={800} y={600} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L26 — « Un réveil. » (le réveil sonne sur la table de nuit ; arrêt sur le dernier mot)
const Chute: React.FC<ShotProps> = ({ f }) => {
  const c0 = cam([0.72, 0.9, -0.45], [1.0, 0.7, -1.38], 40, 5);
  const c = kick(c0, f, 2, 3);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} bougie={0} reveil={{ ring: 1, h: 3, m: 45, s: 1.7 }} acts={[{ who: 'william', at: COUCHE, h: H, lean: 90, face: 0, shadow: false, expr: 'choc', seed: 9, hands: { l: { x: -60, y: -330 }, r: { x: 60, y: -330 } } }]} />
      <Bam k={pop(f, 0)} text="DRIIING !" x={540} y={440} rot={-6} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, enigme: Enigme, angleterre: Angleterre, usine: Usine, cher: Cher, paie: Paie, knocker: Knocker, perche: PercheP,
  tic: Tic, cinq: Cinq, tete: Tete, londres: Londres, sarbacane: SarbacaneP, vitre: Vitre, debout_rue: RueDebout, police: Police,
  qui: QuiReveille, enfait: EnFait, tournee: Tournee, couche: Couche, boulanger: Boulanger, amerique: Amerique, journal: JournalP,
  tue: Tue, bonne: Bonne, mauvaise: Mauvaise, eteint: Eteint, bolton: Bolton, debout: Debout, quilui: QuiLui, chute: Chute,
};

export type { Amb };
