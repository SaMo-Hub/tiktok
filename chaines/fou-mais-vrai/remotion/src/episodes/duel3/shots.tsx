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
import { Label } from '../hasard3/objets';
import { BUREAU_Y, BUREAU_Z, Salle, Studio } from '../loto3/Decors';
import { LOOKS } from './cast';
import { Cinema, DUEL_D, DUEL_G, SIEGE, Western } from './Decors';
import { Barre, Boitier, Eclair, Feu, Fumee, PopCorn, Revolver, Voiture } from './objets';

// Épisode 17 en 3D : Niels Bohr et les duels de western (étude de Birmingham, 2010). Style v2 (comme tickets3).
// Lieux : grand-rue de western à midi (Decors.tsx), cinéma des années 1930 (Decors.tsx), institut de Bohr
// (Salle « labo » de loto3 : tableau noir), laboratoire de Birmingham (Salle « bureau » de loto3), studio des schémas.

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const We: React.FC<SceneP & { bus?: number | null; vire?: number | null }> = ({ c, f, focus, cInf, acts = [], children, bus = null, vire = null }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.3}>
    <Western frame={f} bus={bus} virevoltant={vire} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ci: React.FC<SceneP & { film?: number }> = ({ c, f, focus, cInf, acts = [], children, film = 0 }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.1}>
    <Cinema frame={f} film={film} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Inst: React.FC<SceneP & { tableau?: string[] }> = ({ c, f, focus, cInf, acts = [], children, tableau = VIDE }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Salle frame={f} kind="labo" tableau={tableau} tableauColor="#F5D33A" />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Bir: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Salle frame={f} kind="bureau" enseigne="UNIVERSITÉ DE BIRMINGHAM" dossier={null} />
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

// Tableaux noirs (tableaux constants : la texture et les matériaux de la salle sont mis en cache par identité)
const VIDE: string[] = [];
const T_DECIDER = ['DÉCIDER = LENT'];
const T_DEUX = ['DÉCIDER = LENT', 'RÉAGIR = RAPIDE'];

// ---- repères
const H = 1.6;
const K = H / 385; // mètres par unité de marionnette
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.857, at[2]];
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
// Lacet qui oriente le canon d'un revolver vers la droite (ou la gauche) de l'image
const yawEcran = (c: CamSpec, droite: boolean) => {
  const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2];
  const r: [number, number] = [-fz, fx]; // vecteur droite (x, z)
  const y = Math.atan2(-r[1], r[0]);
  return droite ? y : y + Math.PI;
};
type Ex = Act['expr'];

// Mains : à l'étui, bras tendu (tir)
const ETUI_D = { x: 64, y: -150 };
const ETUI_G = { x: -64, y: -150 };
const TIR_D = { x: 150, y: -262 };
const TIR_G = { x: -150, y: -262 };
const BAS_G = { x: -60, y: -168 };
const BAS_D = { x: 60, y: -168 };

// Un tireur : `side` = 1 tire vers la droite de l'image (main droite), -1 vers la gauche ; `draw` 0 → 1 (étui → bras tendu)
type Tireur = { who: string; at: V3; side: 1 | -1; draw: number; expr: Ex; seed?: number; fall?: number; tilt?: number; jouet?: boolean; fire?: number };
const tireurActs = (ts: Tireur[]): Act[] => ts.map((t) => {
  const from = t.side === 1 ? ETUI_D : ETUI_G;
  const to = t.side === 1 ? TIR_D : TIR_G;
  const hand = { x: from.x + (to.x - from.x) * t.draw, y: from.y + (to.y - from.y) * t.draw };
  const other = t.side === 1 ? BAS_G : BAS_D;
  return {
    who: t.who, at: t.at, h: H, expr: t.expr, seed: t.seed ?? 1, tilt: t.tilt ?? 0,
    lean: (t.fall ?? 0) * -t.side * 84, shadow: (t.fall ?? 0) < 0.5,
    hands: t.side === 1 ? { r: hand, l: other } : { l: hand, r: other },
  } as Act;
});
// Les revolvers (et l'éclair, la fumée) des tireurs debout
const Armes: React.FC<{ ts: Tireur[]; c: CamSpec; f: number }> = ({ ts, c, f }) => (
  <>
    {ts.filter((t) => (t.fall ?? 0) < 0.15).map((t, i) => {
      const from = t.side === 1 ? ETUI_D : ETUI_G;
      const to = t.side === 1 ? TIR_D : TIR_G;
      const hx = from.x + (to.x - from.x) * t.draw, hy = from.y + (to.y - from.y) * t.draw;
      const p = onBoard(t.at, c, hx, hy, 0.1);
      const yaw = yawEcran(c, t.side === 1);
      const pitch = (1 - t.draw) * -1.3;
      const muzzle = onBoard(t.at, c, hx + t.side * 52, hy - 6, 0.1);
      const sinceFire = t.fire !== undefined ? f - t.fire : -1;
      return (
        <group key={i}>
          <Revolver at={p} yaw={yaw} pitch={pitch} s={1.25} jouet={t.jouet} />
          <Eclair at={muzzle} on={sinceFire >= 0 && sinceFire < 3} ry={Math.atan2(c.pos[0] - muzzle[0], c.pos[2] - muzzle[2])} s={1.6} />
          <Fumee at={muzzle} t={sinceFire / 24} />
        </group>
      );
    })}
  </>
);
const drawAt = (f: number, at: number, len = 4) => lin(f, at, at + len);

// Plan large du duel, de face (rue au fond)
const DUEL_LARGE = cam([0, 1.5, 5.4], [0, 1.15, 0.6], 62);

// ===== L0 — « Dans un western, celui qui dégaine en premier meurt. »
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const dg = cue(0, 'dégaine') - 2;
  const fire = cue(0, 'premier');
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.6, 1.35, 3.6], [-1.0, 1.2, 0.6], 56, -3) }, { at: fire - 4, c: DUEL_LARGE, dur: 14 }], 0.003), f, [{ at: fire, amp: 3 }]);
  const ts: Tireur[] = [
    { who: 'mechant', at: DUEL_G, side: 1, draw: drawAt(f, dg), expr: f >= fire + 2 ? 'choc' : 'colere', seed: 2, fall: lin(f, fire + 3, fire + 14), tilt: -6 },
    { who: 'heros', at: DUEL_D, side: -1, draw: drawAt(f, fire - 4, 3), expr: f >= fire ? 'malin' : 'neutre', seed: 5, fire, tilt: 4 },
  ];
  return (
    <AbsoluteFill>
      <We c={c} f={f} acts={tireurActs(ts)} vire={-6 + f * 0.06}><Armes ts={ts} c={c} f={f} /></We>
      <Card k={pop(f, 3)} text="TIRER EN 1ER" sub={f >= cue(0, 'meurt') - 3 ? '= MOURIR' : undefined} y={300} rot={-3} />
      <Bam k={pop(f, fire) * (f < fire + 18 ? 1 : 0)} text="PAN !" x={720} y={700} rot={8} />
    </AbsoluteFill>
  );
};

// ===== Cinéma : Bohr au 2e rang
const BOHR_CINE = SIEGE(1, 0.3, -0.12);
const SPECT: Act[] = [
  { who: 'spect1', at: SIEGE(1, -0.9, -0.15), h: H, expr: 'joie', seed: 7, tilt: 6 },
  { who: 'spect2', at: SIEGE(2, 1.5, -0.12), h: H, expr: 'choc', seed: 8, tilt: -4 },
  { who: 'eleve', at: SIEGE(3, -0.3, -0.1), h: H, expr: 'neutre', seed: 9 },
  { who: 'eleve2', at: SIEGE(3, 2.1, -0.1), h: H, expr: 'joie', seed: 10 },
];
const POP_HAND = { x: 66, y: -300 };

// ===== L1 — « Et un prix Nobel de physique a voulu savoir pourquoi. »
const Nobel: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0.45, 1.3, -3.0], [0.3, 1.12, -1.0], 40, 3), f, cue(1, 'nobel'), 40, 0.005);
  const q = f >= cue(1, 'pourquoi') - 4;
  return (
    <AbsoluteFill>
      <Ci c={c} f={f} film={2} focus={head(BOHR_CINE)} cInf={13} acts={[
        { who: 'bohr', at: BOHR_CINE, h: H, expr: q ? 'pense' : 'choc', seed: 3, tilt: q ? 12 : -4, hands: q ? { r: { x: 18, y: -284 }, l: POP_HAND } : { l: { x: -66, y: -300 }, r: POP_HAND }, look: { x: 0, y: -6 } },
      ]}>
        <PopCorn at={onBoard(BOHR_CINE, c, q ? -66 : 66, -300, 0.12)} s={1.1} />
      </Ci>
      <Card k={pop(f, cue(1, 'prix') - 2)} text="PRIX NOBEL" sub={f >= cue(1, 'physique') - 3 ? 'de physique' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L2a — « Copenhague. » (la salle de cinéma, vue depuis l'écran)
const Copenhague: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([2.6, 2.7, -5.6], [0.2, 0.9, 0.6], 52) }, { at: 22, c: cam([1.6, 2.1, -4.8], [0.2, 0.95, 0.2], 52, -3), dur: 30 }], 0.002);
  return (
    <AbsoluteFill>
      <Ci c={c} f={f} film={1} acts={[{ who: 'bohr', at: BOHR_CINE, h: H, expr: 'joie', seed: 3, hands: { l: { x: -66, y: -300 }, r: POP_HAND } }, ...SPECT]}>
        <PopCorn at={onBoard(BOHR_CINE, c, 66, -300, 0.12)} s={1.1} />
      </Ci>
      <Card k={pop(f, cue(2) - 2)} text="COPENHAGUE" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L2b — « Le physicien Niels Bohr est fou de westerns. »
const BohrFou: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0.05, 1.32, -2.75], [0.3, 1.18, -1.0], 40, -4), f, cue(2, 'fou'), 30, 0.006);
  const fou = f >= cue(2, 'fou') - 2;
  return (
    <AbsoluteFill>
      <Ci c={c} f={f} film={fou ? 2 : 0} focus={head(BOHR_CINE)} cInf={14} acts={[
        { who: 'bohr', at: BOHR_CINE, h: H, expr: fou ? 'rire' : 'joie', laugh: fou, seed: 3, tilt: -8, hands: { l: { x: -66, y: -300 }, r: POP_HAND }, flush: fou ? 0.6 : 0 },
      ]}>
        <PopCorn at={onBoard(BOHR_CINE, c, 66, -300, 0.12)} s={1.1} />
      </Ci>
      <Card k={pop(f, cue(2, 'niels') - 2)} text="NIELS BOHR" sub={fou ? 'fou de westerns' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3a — « Mais une scène l'obsède : » (le méchant, la main au-dessus de l'étui)
const Scene: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([-0.4, 1.25, 2.8], [-1.15, 1.2, 0.6], 42, 4), f, 0, d, 0.005);
  const ts: Tireur[] = [{ who: 'mechant', at: DUEL_G, side: 1, draw: 0, expr: 'sournois', seed: 2, tilt: -10 }];
  return (
    <AbsoluteFill>
      <We c={c} f={f} focus={head(DUEL_G)} cInf={13} acts={tireurActs(ts)} vire={-3 + f * 0.05}><Armes ts={ts} c={c} f={f} /></We>
      <Card k={pop(f, 2)} text="LA SCÈNE" sub="qui l'obsède" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L3b — « le méchant tire toujours en premier, »
const Tire: React.FC<ShotProps> = ({ f, cue }) => {
  const fire = cue(3, 'tire') + 2;
  const c = kick(keys(f, [{ at: 0, c: cam([0.3, 1.5, 5.4], [0, 1.2, 0.4], 60) }], 0.003), f, fire, 2.5);
  const ts: Tireur[] = [
    { who: 'mechant', at: DUEL_G, side: 1, draw: drawAt(f, fire - 5), expr: 'colere', seed: 2, fire, tilt: -6 },
    { who: 'heros', at: DUEL_D, side: -1, draw: drawAt(f, fire + 2, 4), expr: f >= fire ? 'malin' : 'neutre', seed: 5, tilt: 4 },
  ];
  return (
    <AbsoluteFill>
      <We c={c} f={f} acts={tireurActs(ts)}><Armes ts={ts} c={c} f={f} /></We>
      <Card k={pop(f, cue(3, 'méchant') - 2)} text="LE MÉCHANT" sub={f >= cue(3, 'toujours') - 3 ? 'tire en premier' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3c — « et c'est lui qui tombe. » (le héros, plus rapide)
const Tombe: React.FC<ShotProps> = ({ f, cue }) => {
  const fire = 2;
  const fall = cue(3, 'tombe') - 4;
  const c = kicks(keys(f, [{ at: 0, c: cam([1.2, 1.2, 3.2], [0.4, 1.15, 0.4], 50, -4) }, { at: fall, c: cam([-1.0, 1.2, 3.8], [-1.9, 0.6, 0.6], 54, 3), dur: 16 }]), f, [{ at: fire, amp: 2.5 }, { at: fall + 8, amp: 1.5 }]);
  const ts: Tireur[] = [
    { who: 'mechant', at: DUEL_G, side: 1, draw: 1, expr: f > fire + 2 ? 'choc' : 'colere', seed: 2, fall: lin(f, fall, fall + 10), tilt: -6 },
    { who: 'heros', at: DUEL_D, side: -1, draw: 1, expr: 'malin', seed: 5, fire, tilt: 6 },
  ];
  return (
    <AbsoluteFill>
      <We c={c} f={f} acts={tireurActs(ts)}><Armes ts={ts} c={c} f={f} /></We>
      <Bam k={pop(f, fire) * (f < fire + 16 ? 1 : 0)} text="PAN !" x={380} y={640} rot={-8} />
      <Card k={pop(f, fall - 2)} text="C'EST LUI" sub="qui tombe" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== Institut de Bohr : tableau noir
const BOHR_T: V3 = [0.75, 0, -2.0];
const CAM_T = cam([0.25, 1.75, 2.6], [0.25, 1.75, -2.9], 46);

// ===== L4a — « Sa théorie : décider, c'est lent. »
const Theorie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(CAM_T, f, cue(4, 'décider'), 35, 0.005);
  const ecrit = f >= cue(4, 'décider') - 2;
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={ecrit ? T_DECIDER : VIDE} acts={[
        { who: 'bohr', at: BOHR_T, h: H, expr: ecrit ? 'malin' : 'pense', seed: 3, gest: ecrit ? 'doigt' : 'menton', tilt: ecrit ? 8 : -6 },
      ]} />
      <Card k={pop(f, cue(4, 'théorie') - 2)} text="SA THÉORIE" y={260} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L4b — « Réagir, c'est rapide. »
const Reagir: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0.4, 1.6, 0.9], [0.35, 1.8, -2.9], 46, 4), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} focus={head(BOHR_T)} cInf={11} acts={[
        { who: 'bohr', at: BOHR_T, h: H, expr: f >= cue(4, 'rapide') - 3 ? 'joie' : 'malin', seed: 3, gest: 'explique', tilt: 10 },
      ]} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Le méchant doit choisir son moment ; le héros n'a qu'à suivre. » (studio)
const Choisir: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0, 1.55, 3.7], [0, 1.3, 0], 60, -3), f, 0, d, 0.003);
  const her = cue(5, 'héros');
  const G: V3 = [-0.7, 0, 0], D: V3 = [0.7, 0, 0];
  const ts: Tireur[] = [
    { who: 'mechant', at: G, side: 1, draw: f >= her ? 0.3 : 0, expr: f < her ? 'inquiet' : 'pense', seed: 2, tilt: f < her ? -10 + Math.sin(f / 5) * 4 : -4 },
    { who: 'heros', at: D, side: -1, draw: 0, expr: f >= her ? 'malin' : 'blase', seed: 5, tilt: 6 },
  ];
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={tireurActs(ts)}>
        <Armes ts={ts} c={c} f={f} />
        {f >= cue(5, 'choisir') - 3 && <Label at={[-0.42, 2.35, 0.1]} text="CHOISIR" sub="quand ?" s={0.45} />}
        {f >= cue(5, 'suivre') - 4 && <Label at={[0.42, 2.35, 0.1]} text="SUIVRE" color="#7AE0A0" s={0.45} />}
      </St>
    </AbsoluteFill>
  );
};

// ===== L6 — « Le jeune George Gamow n'y croit pas. »
const GAMOW: V3 = [-0.8, 0, -1.4];
const Gamow: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([-0.4, 1.6, 2.4], [-0.3, 1.3, -1.6], 44, 3), f, cue(6, 'croit'), 30, 0.005);
  const non = f >= cue(6, 'croit') - 4;
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} focus={head(GAMOW)} cInf={12} acts={[
        { who: 'gamow', at: GAMOW, h: 1.68, expr: non ? 'blase' : 'neutre', seed: 6, hands: non ? { l: { x: 30, y: -210 }, r: { x: -30, y: -200 } } : undefined, gest: non ? undefined : 'hanches', tilt: non ? -12 : 0 },
        { who: 'bohr', at: [0.75, 0, -2.3], h: H, expr: non ? 'choc' : 'joie', seed: 3, gest: 'explique', tilt: 6 },
      ]} />
      <Card k={pop(f, cue(6, 'george') - 2)} text="GEORGE GAMOW" sub={non ? "n'y croit pas" : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Donc il achète deux pistolets jouets, avec leurs étuis de cow-boy. »
const Jouets: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [-0.2, 0, -1.2];
  const up = lin(f, cue(7, 'deux') - 4, cue(7, 'deux') + 4);
  const c = kick(punch(cam([-0.1, 1.45, 1.6], [-0.15, 1.25, -1.2], 46, -4), f, 0, d, 0.004), f, cue(7, 'pistolets'), 2);
  const hl = { x: -70 - up * 80, y: -170 - up * 150 }, hr = { x: 70 + up * 80, y: -170 - up * 150 };
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} focus={head(at, 1.68)} cInf={0} acts={[
        { who: 'gamow', at, h: 1.68, expr: up > 0.5 ? 'grin' : 'malin', seed: 6, hands: { l: hl, r: hr }, tilt: up > 0.5 ? 8 : 0 },
      ]}>
        <Revolver at={onBoard(at, c, hl.x, hl.y, 0.12)} yaw={yawEcran(c, false)} pitch={0.5 * up} s={1.3} jouet />
        <Revolver at={onBoard(at, c, hr.x, hr.y, 0.12)} yaw={yawEcran(c, true)} pitch={0.5 * up} s={1.3} jouet />
      </Inst>
      <Card k={pop(f, cue(7, 'pistolets') - 2)} text="PISTOLETS JOUETS" sub={f >= cue(7, 'étuis') - 3 ? '+ étuis de cow-boy' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L8a — « Duel à l'institut : les élèves dégainent, Bohr riposte… »
const ELEVE: V3 = [-0.85, 0, -1.0];
const BOHR_D: V3 = [0.85, 0, -1.0];
const DuelInst: React.FC<ShotProps> = ({ f, cue }) => {
  const dg = cue(8, 'dégainent') - 2;
  const fire = cue(8, 'riposte');
  const c = kick(keys(f, [{ at: 0, c: cam([0, 1.5, 3.15], [0, 1.2, -1.0], 62) }, { at: fire, c: cam([0.3, 1.45, 3.05], [0.15, 1.2, -1.0], 62, -4), dur: 14 }], 0.003), f, fire, 2);
  const ts: Tireur[] = [
    { who: 'eleve', at: ELEVE, side: 1, draw: drawAt(f, dg), expr: f >= fire + 2 ? 'choc' : 'colere', seed: 9, jouet: true, fall: lin(f, fire + 4, fire + 12), tilt: -4 },
    { who: 'bohr', at: BOHR_D, side: -1, draw: drawAt(f, fire - 3, 3), expr: f >= fire ? 'grin' : 'malin', seed: 3, jouet: true, fire, tilt: 6 },
  ];
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} acts={[...tireurActs(ts), { who: 'gamow', at: [-0.1, 0, -2.4], h: 1.68, expr: f >= fire + 2 ? 'choc' : 'malin', seed: 6, gest: 'hanches' }]}>
        <Armes ts={ts} c={c} f={f} />
      </Inst>
      <Card k={pop(f, 2)} text="DUEL À L'INSTITUT" y={260} rot={-3} />
      <Bam k={pop(f, fire) * (f < fire + 16 ? 1 : 0)} text="PAN !" x={680} y={720} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L8b — « et il les « tue » tous. »
const Tous: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0.1, 1.9, 3.0], [0.0, 0.85, -1.2], 56, 4), f, 0, d, 0.004);
  const morts: Act[] = [
    { who: 'eleve', at: [-1.3, 0.02, 0.3], h: H, expr: 'grimace', seed: 9, lean: 90, face: 0, shadow: false },
    { who: 'gamow', at: [-1.6, 0.02, -1.9], h: 1.68, expr: 'grimace', seed: 6, lean: 90, face: 0, shadow: false },
  ];
  const at: V3 = [0.45, 0, -0.9];
  const hand = { x: -90, y: -300 };
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} acts={[...morts, { who: 'bohr', at, h: H, expr: 'grin', seed: 3, hands: { l: hand, r: { x: 64, y: -176 } }, tilt: -10 }]}>
        <Revolver at={onBoard(at, c, hand.x, hand.y, 0.12)} yaw={yawEcran(c, false)} pitch={-1.2} s={1.3} jouet />
        <Fumee at={onBoard(at, c, hand.x + 8, hand.y - 60, 0.12)} t={((f % 30) / 30)} s={0.8} />
      </Inst>
      <Bam k={pop(f, cue(8, 'tue') - 1)} text="PAN PAN PAN" x={540} y={560} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== Birmingham, 2010 : le bureau-laboratoire, deux volontaires de part et d'autre du bureau
const V1: V3 = [-1.0, 0, BUREAU_Z - 0.15];
const V2: V3 = [1.0, 0, BUREAU_Z - 0.15];
const BOX1: V3 = [-0.5, BUREAU_Y + 0.002, BUREAU_Z + 0.25];
const BOX2: V3 = [0.5, BUREAU_Y + 0.002, BUREAU_Z + 0.25];
const CHERCH: V3 = [0.15, 0, -2.4];
const appuie = (f: number, t0: number, step = 5) => (f < t0 ? -1 : Math.floor((f - t0) / step) % 4 === 3 ? -1 : Math.floor((f - t0) / step) % 4);
const volActs = (e1: Ex, e2: Ex, h1: { x: number; y: number } = { x: 150, y: -170 }, h2: { x: number; y: number } = { x: -150, y: -170 }): Act[] => [
  { who: 'vol1', at: V1, h: H, expr: e1, seed: 11, hands: { r: h1, l: BAS_G }, tilt: 4 },
  { who: 'vol2', at: V2, h: H, expr: e2, seed: 12, hands: { l: h2, r: BAS_D }, tilt: -4 },
];

// ===== L9 — « Il faut attendre deux mille dix, à Birmingham, pour une vraie preuve. »
const Birmingham: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([2.6, 2.3, 3.2], [0.1, 1.3, -1.6], 54) }, { at: cue(9, 'birmingham'), c: cam([1.6, 1.9, 2.6], [0.1, 1.3, -1.6], 54, -3), dur: 26 }], 0.002);
  return (
    <AbsoluteFill>
      <Bir c={c} f={f} acts={[...volActs('neutre', 'joie'), { who: 'cherch', at: CHERCH, h: H, expr: 'malin', seed: 13, gest: 'lit' }]}>
        <Boitier at={BOX1} couleur="#E8762A" ry={0} />
        <Boitier at={BOX2} couleur="#2E7AC0" ry={0} />
      </Bir>
      <Card k={pop(f, cue(9, 'deux') - 2)} text="2010" sub={f >= cue(9, 'birmingham') - 3 ? 'Birmingham' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10a — « Des volontaires s'affrontent face à face : »
const Face: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0, 1.5, 2.3], [0, 1.15, -1.4], 64, 3), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Bir c={c} f={f} acts={volActs('colere', 'colere')}>
        <Boitier at={BOX1} couleur="#E8762A" />
        <Boitier at={BOX2} couleur="#2E7AC0" />
      </Bir>
      <Card k={pop(f, cue(10, 'face') - 2)} text="FACE À FACE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10b — « trois boutons à frapper, » (gros plan du boîtier)
const Boutons: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([-0.15, 1.6, 0.35], [-0.6, 0.95, BUREAU_Z + 0.1], 40, -4), f, 0, d, 0.004);
  const t0 = cue(10, 'trois');
  const lit = appuie(f, t0, 6);
  const hx = lit < 0 ? 120 : 110 + lit * 30;
  return (
    <AbsoluteFill>
      <Bir c={c} f={f} focus={BOX1} cInf={14} acts={volActs('colere', 'colere', { x: hx, y: lit >= 0 ? -190 : -220 })}>
        <Boitier at={BOX1} couleur="#E8762A" lit={lit} />
        <Boitier at={BOX2} couleur="#2E7AC0" />
      </Bir>
      <Card k={pop(f, t0 - 2)} text="3 BOUTONS" sub={f >= cue(10, 'frapper') - 3 ? 'le plus vite possible' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L10c — « sans signal de départ. »
const Signal: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0.6, 1.5, 1.8], [0.9, 1.25, -1.4], 46, -3), f, 0, d, 0.005);
  return (
    <AbsoluteFill>
      <Bir c={c} f={f} focus={head(V2)} cInf={12} acts={volActs('inquiet', 'inquiet', { x: 150, y: -200 }, { x: -150, y: -200 })}>
        <Boitier at={BOX1} couleur="#E8762A" />
        <Boitier at={BOX2} couleur="#2E7AC0" />
      </Bir>
      <Card k={pop(f, cue(10, 'sans') - 2)} text="AUCUN SIGNAL" sub="de départ" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L11a — « Résultat : celui qui réagit a un turbo. »
const Turbo: React.FC<ShotProps> = ({ f, d, cue }) => {
  const go1 = 4;
  const go2 = cue(11, 'réagit');
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.5, 2.6], [0, 1.15, -1.4], 62) }, { at: go2, c: cam([0.7, 1.4, 1.6], [0.8, 1.15, -1.4], 52, 4), dur: 12 }], 0.003), f, [{ at: go2 + 2, amp: 2 }, { at: cue(11, 'turbo'), amp: 3 }]);
  const l1 = appuie(f, go1, 8);
  const l2 = appuie(f, go2, 4);
  return (
    <AbsoluteFill>
      <Bir c={c} f={f} acts={volActs('colere', f >= go2 ? 'grin' : 'inquiet', { x: l1 < 0 ? 120 : 110 + l1 * 30, y: -190 }, { x: l2 < 0 ? -150 : -110 - (2 - l2) * 30, y: -190 })}>
        <Boitier at={BOX1} couleur="#E8762A" lit={l1} />
        <Boitier at={BOX2} couleur="#2E7AC0" lit={l2} />
      </Bir>
      <Card k={pop(f, go2 - 2)} text="CELUI QUI RÉAGIT" y={260} rot={-3} />
      <Bam k={pop(f, cue(11, 'turbo') - 1)} text="TURBO !" x={560} y={760} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== Studio : chronogramme (deux couloirs), 100 ms = 0,65 m
const M = 0.0055; // m par ms
const X0 = -0.9;
const LANE_A: V3 = [X0, 0.32, -0.9]; // celui qui décide
const LANE_B: V3 = [X0, 0.32, 0.9]; // celui qui réagit
const CAM_CHRONO = cam([-0.2, 2.5, 4.4], [-0.2, 0.5, 0], 62);
const grow = (f: number, a: number, ms: number) => lin(f, a, a + ms * 0.12); // 100 ms → 12 images
const Chrono: React.FC<{ f: number; t0: number; wait: boolean }> = ({ f, t0, wait }) => {
  const a = grow(f, t0, 210);
  const w = wait ? grow(f, t0, 207) : 1;
  const b = wait ? grow(f, t0 + 25, 189) : grow(f, t0, 189);
  const wLen = wait ? 207 * M : 0;
  return (
    <group>
      <Barre at={LANE_A} len={210 * M * a} color="#2E9A5A" texte="BOUGER" />
      {wait && <Barre at={LANE_B} len={wLen * w} color="#C0302A" texte="VOIR" />}
      <Barre at={[LANE_B[0] + wLen, LANE_B[1], LANE_B[2]]} len={189 * M * b} color="#2E9A5A" texte="BOUGER" />
      {/* lignes d'arrivée */}
      <mesh position={[X0 + 210 * M, 0.02, -0.9]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.04, 0.9]} /><meshBasicMaterial color="#F4F1EA" /></mesh>
      <mesh position={[X0 + wLen + 189 * M, 0.02, 0.9]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.04, 0.9]} /><meshBasicMaterial color="#F4F1EA" /></mesh>
    </group>
  );
};
const chronoCast = (eA: Ex, eB: Ex): Act[] => [
  { who: 'mechant', at: [X0 - 0.45, 0, -0.9], h: 1.2, expr: eA, seed: 2, gest: 'hanches' },
  { who: 'heros', at: [X0 - 0.45, 0, 0.9], h: 1.2, expr: eB, seed: 5, gest: 'hanches' },
];

// ===== L11b — « Il bouge dix pour cent plus vite. »
const Dix: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(CAM_CHRONO, f, 0, d, 0.003);
  const lab = cue(11, 'dix');
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={chronoCast('choc', f >= lab ? 'joie' : 'malin')}>
        <Chrono f={f} t0={3} wait={false} />
        {f >= lab - 3 && <Label at={[X0 + 189 * M - 0.1, 0.85, 1.55]} text="−10 %" color="#7AE0A0" s={0.6} />}
      </St>
    </AbsoluteFill>
  );
};

// ===== L12 — « Bohr avait raison ? »
const Raison: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.6, 1.6, 1.0], [0.75, 1.4, -2.0], 44, -4), f, 0, d, 0.006);
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} focus={head(BOHR_T)} cInf={13} acts={[{ who: 'bohr', at: BOHR_T, h: H, expr: 'joie', seed: 3, gest: 'bras', tilt: 8 }]} />
      <Card k={pop(f, 1)} text="BOHR A RAISON ?" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « En fait, pas vraiment. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pas = cue(13, 'pas');
  const c = kick(punch(cam([0.65, 1.55, 1.2], [0.75, 1.42, -2.0], 44, 0), f, 0, d, 0.004), f, pas, 3);
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} focus={head(BOHR_T)} cInf={13} acts={[{ who: 'bohr', at: BOHR_T, h: H, expr: f >= pas ? 'choc' : 'joie', seed: 3, gest: f >= pas ? 'tete' : 'bras', tilt: f >= pas ? -12 : 8 }]} />
      <Card k={pop(f, 1)} text="EN FAIT…" sub={f >= pas - 2 ? 'pas vraiment' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Avant de bouger, ton cerveau doit d'abord voir l'autre bouger : deux dixièmes de seconde. »
const Cerveau: React.FC<ShotProps> = ({ f, d, cue }) => {
  const t0 = cue(14, 'voir') - 4;
  const deux = cue(14, 'deux');
  const c = kick(keys(f, [{ at: 0, c: CAM_CHRONO }, { at: deux, c: cam([-0.4, 2.2, 3.8], [-0.4, 0.5, 0.5], 58, 4), dur: 22 }], 0.003), f, deux, 2);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={chronoCast(f >= t0 ? 'grin' : 'malin', f >= t0 + 10 ? 'peur' : 'neutre')}>
        <Chrono f={f} t0={t0} wait />
        {f >= deux - 3 && <Label at={[X0 + 207 * M / 2 + 0.1, 0.85, 1.55]} text="0,2 s" sub="pour réagir" color="#FF8A7A" s={0.6} />}
      </St>
      <Card k={pop(f, cue(14, 'cerveau') - 2)} text="TON CERVEAU" sub={f >= cue(14, 'voir') - 3 ? "doit d'abord voir" : undefined} y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Comme au feu vert : tu démarres plus fort, mais l'autre a déjà traversé. »
const FeuVert: React.FC<ShotProps> = ({ f, d, cue }) => {
  const dem = cue(15, 'démarres');
  const c = kick(punch(cam([0.2, 2.6, 6.6], [0.2, 0.7, 0], 60, -3), f, 0, d, 0.003), f, dem, 2);
  const tA = Math.max(0, f + 20) / 30; // l'autre est parti avant le plan
  const xA = 0.5 + 0.6 * tA + 0.3 * tA * tA;
  const tB = Math.max(0, f - dem) / 30;
  const xB = -1.1 + 1.3 * tB * tB;
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0.01, 0]}><planeGeometry args={[30, 3.2]} /><meshStandardMaterial color="#2A2E3A" roughness={0.9} /></mesh>
        {[-6, -4, -2, 0, 2, 4, 6, 8, 10].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 0]}><planeGeometry args={[1.0, 0.1]} /><meshBasicMaterial color="#F4F1EA" /></mesh>)}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.02, 0]}><planeGeometry args={[0.2, 3.2]} /><meshBasicMaterial color="#F4F1EA" /></mesh>
        <Feu at={[-1.5, 0, -1.9]} etat="vert" s={0.75} />
        <Voiture at={[xA, 0, -0.75]} color="#C0302A" s={0.8} />
        <Voiture at={[xB, 0, 0.75]} color="#F0B830" s={0.8} />
        <Label at={[Math.min(xA, 1.6), 1.45, -0.75]} text="L'AUTRE" color="#FF8A7A" s={0.5} />
        {f >= dem - 2 && <Label at={[Math.min(xB, 1.6), 1.45, 0.75]} text="TOI" s={0.5} />}
      </St>
      <Card k={pop(f, cue(15, 'feu') - 2)} text="AU FEU VERT" y={300} rot={-3} />
      <Bam k={pop(f, cue(15, 'traversé') - 2)} text="TROP TARD" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Le turbo fait gagner vingt et un millièmes. Le retard en coûte deux cents. »
const Gain: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ret = cue(16, 'retard');
  const c = kick(keys(f, [{ at: 0, c: cam([0.3, 2.3, 4.0], [0.3, 0.5, 0.5], 60, 3) }, { at: ret, c: cam([-0.4, 2.3, 4.0], [-0.4, 0.5, 0.5], 60, -3), dur: 18 }], 0.003), f, cue(16, 'deux'), 2.5);
  const g = cue(16, 'vingt');
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={chronoCast('grin', f >= ret ? 'choc' : 'joie')}>
        <Chrono f={f} t0={-80} wait />
        {/* le gain de 21 ms : ruban vert entre les deux lignes d'arrivée de « bouger » */}
        {f >= g - 3 && <Label at={[X0 + 207 * M + 140 * M, 0.95, 0.2]} text="+21 ms" color="#7AE0A0" s={0.5} />}
        {f >= ret - 3 && <Label at={[X0 + 207 * M / 2 + 0.1, 0.85, 1.55]} text="−200 ms" color="#FF8A7A" s={0.6} />}
      </St>
      <Card k={pop(f, 2)} text="LE TURBO" sub={f >= g - 3 ? '21 millièmes' : undefined} y={260} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Bonne nouvelle : tes réflexes vont plus vite que tes décisions. »
const Bonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([1.0, 1.5, 1.7], [1.15, 1.25, -1.4], 46, 4), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Bir c={c} f={f} focus={head(V2)} cInf={12} acts={[
        { who: 'vol1', at: V1, h: H, expr: 'blase', seed: 11, gest: 'hanches' },
        { who: 'vol2', at: V2, h: H, expr: 'joie', seed: 12, gest: 'leve', tilt: 10 },
      ]}>
        <Boitier at={BOX2} couleur="#2E7AC0" lit={1} />
      </Bir>
      <Card k={pop(f, 2)} text="BONNE NOUVELLE" sub={f >= cue(17, 'réflexes') - 3 ? 'tes réflexes > tes décisions' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Mauvaise nouvelle : dans un vrai duel, tu es mort quand même. » (le héros réagit… trop tard)
const Mauvaise: React.FC<ShotProps> = ({ f, cue }) => {
  const fire = cue(18, 'duel');
  const mort = cue(18, 'mort') - 2;
  const c = kicks(keys(f, [{ at: 0, c: DUEL_LARGE }, { at: mort, c: cam([1.0, 1.2, 3.8], [1.9, 0.6, 0.6], 54, -4), dur: 14 }], 0.003), f, [{ at: fire, amp: 3 }]);
  const ts: Tireur[] = [
    { who: 'mechant', at: DUEL_G, side: 1, draw: drawAt(f, fire - 5), expr: f >= fire ? 'grin' : 'colere', seed: 2, fire, tilt: -6 },
    { who: 'heros', at: DUEL_D, side: -1, draw: drawAt(f, fire + 1, 6) * 0.8, expr: f >= fire + 2 ? 'choc' : 'neutre', seed: 5, fall: lin(f, mort, mort + 10), tilt: 4 },
  ];
  return (
    <AbsoluteFill>
      <We c={c} f={f} acts={tireurActs(ts)}><Armes ts={ts} c={c} f={f} /></We>
      <Card k={pop(f, 2)} text="MAUVAISE NOUVELLE" y={300} rot={-3} />
      <Bam k={pop(f, fire) * (f < fire + 16 ? 1 : 0)} text="PAN !" x={360} y={700} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Ce turbo sert à esquiver un bus, pas une balle. »
const BusP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const esq = cue(19, 'esquiver');
  const busX = Math.min(3.5, -20 + (f / (esq + 8)) * 22);
  const saut = lin(f, esq - 6, esq + 4);
  const at: V3 = [2.0, Math.sin(saut * Math.PI) * 0.4, 1.0 + saut * 2.0];
  const c = kick(punch(cam([8.5, 1.5, 4.6], [-1.0, 1.6, 1.4], 52, 3), f, 0, d, 0.003), f, esq, 3);
  return (
    <AbsoluteFill>
      <We c={c} f={f} bus={busX} acts={[{ who: 'heros', at, h: H, expr: f >= esq - 8 ? 'peur' : 'neutre', seed: 5, gest: f >= esq - 8 ? 'bras' : 'hanches', lean: saut * 25 }]} />
      <Card k={pop(f, esq - 2)} text="ESQUIVER UN BUS" sub={f >= cue(19, 'balle') - 3 ? 'pas une balle' : undefined} y={300} rot={3} />
      <Bam k={pop(f, esq) * (f < esq + 18 ? 1 : 0)} text="POUET !" x={460} y={780} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Alors comment Bohr gagnait-il à chaque fois ? »
const Comment: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0.5, 1.5, 1.4], [0.85, 1.3, -1.4], 44, -4), f, 0, d, 0.005);
  const at: V3 = [0.9, 0, -1.3];
  const hand = { x: 70, y: -230 };
  return (
    <AbsoluteFill>
      <Inst c={c} f={f} tableau={T_DEUX} focus={head(at)} cInf={13} acts={[
        { who: 'gamow', at: [-0.8, 0.02, -2.3], h: 1.68, expr: 'grimace', seed: 6, lean: 90, face: 0, shadow: false },
        { who: 'bohr', at, h: H, expr: 'malin', seed: 3, hands: { r: hand, l: { x: -56, y: -168 } }, tilt: 10 },
      ]}>
        <Revolver at={onBoard(at, c, hand.x, hand.y, 0.12)} yaw={yawEcran(c, true)} pitch={1.1} s={1.3} jouet />
      </Inst>
      <Card k={pop(f, cue(20, 'comment') - 2)} text="ALORS COMMENT ?" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L21a — « Selon les chercheurs, le prix Nobel était aussi… »
const Chercheurs: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([0.0, 1.55, 1.2], [0.1, 1.3, -2.4], 44, 3), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Bir c={c} f={f} focus={head(CHERCH)} cInf={12} acts={[
        { who: 'cherch', at: CHERCH, h: H, expr: f >= cue(21, 'nobel') ? 'malin' : 'pense', seed: 13, gest: f >= cue(21, 'nobel') ? 'doigt' : 'lit', tilt: 8 },
      ]}>
        <Boitier at={BOX1} couleur="#E8762A" />
        <Boitier at={BOX2} couleur="#2E7AC0" />
      </Bir>
      <Card k={pop(f, cue(21, 'chercheurs') - 2)} text="LES CHERCHEURS" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L21b — « une fine gâchette. » (Bohr en cow-boy dans la grand-rue)
const Gachette: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at: V3 = [0.2, 0, 0.8];
  const c = punch(cam([0.15, 1.4, 4.0], [0.2, 1.3, 0.8], 46, -4), f, 0, d, 0.007);
  const hand = { x: 110, y: -300 };
  const spin = f * 0.9;
  return (
    <AbsoluteFill>
      <We c={c} f={f} focus={head(at)} cInf={11} acts={[{ who: 'bohrcow', at, h: H, expr: 'grin', seed: 3, hands: { r: hand, l: { x: -64, y: -176 } }, tilt: -10, flush: 0.3 }]}>
        <group position={onBoard(at, c, hand.x, hand.y, 0.12)} rotation={[0, yawEcran(c, true), 0]}>
          <group rotation={[0, 0, spin]}><Revolver at={[0.03, 0, 0]} s={1.3} /></group>
        </group>
      </We>
      <Card k={pop(f, cue(21, 'fine') - 1)} text="UNE FINE GÂCHETTE" y={300} rot={-4} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, nobel: Nobel, copenhague: Copenhague, bohr: BohrFou, scene: Scene, tire: Tire, tombe: Tombe,
  theorie: Theorie, reagir: Reagir, choisir: Choisir, gamow: Gamow, jouets: Jouets, duel: DuelInst, tous: Tous,
  birmingham: Birmingham, face: Face, boutons: Boutons, signal: Signal, turbo: Turbo, dix: Dix, raison: Raison,
  enfait: EnFait, cerveau: Cerveau, feu: FeuVert, gain: Gain, bonne: Bonne, mauvaise: Mauvaise, bus: BusP,
  comment: Comment, chercheurs: Chercheurs, gachette: Gachette,
};
