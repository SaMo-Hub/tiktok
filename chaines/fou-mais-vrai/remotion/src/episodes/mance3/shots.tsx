import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, lin, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Label } from '../hasard3/objets';
import { Salle, Studio } from '../loto3/Decors';
import { Fumee } from '../boulets3/objets';
import { LOOKS } from './cast';
import { ARBRE, FEU, Meteo, Plage, PlageProps } from './Decors';
import { Berge, Fleche, Goutte, Iguane, Mancenillier, Peau, Pinceau, Piment, Pomme, Seau, SEVE_Y, TRONC_R, TRONC_Y, VerreLait, Arc } from './objets';

// Épisode 19 en 3D : le mancenillier, « Cet arbre te déteste ». Style v2 (comme tickets3).
// Lieux : la plage des Caraïbes (Decors.tsx) au soleil, sous l'averse, au soir, en 1521 (caravelle) ;
// le studio des schémas (loto3) ; le salon d'aujourd'hui (loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });
const GRADE: Record<Meteo, P['grade']> = { soleil: 'jour', pluie: 'jour', soir: 'dore' };

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Pl: React.FC<SceneP & Omit<PlageProps, 'frame'>> = ({ c, f, focus, cInf, acts = [], children, meteo = 'soleil', ...rest }) => (
  <Scene3D cam={c} post={v2(GRADE[meteo], c, focus, cInf)} env={0.3}>
    <Plage frame={f} meteo={meteo} {...rest} />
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
const Sa: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Salle frame={f} kind="salon" />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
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
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
type Ex = Act['expr'];
const BAS_G = { x: -60, y: -168 };
const BAS_D = { x: 60, y: -168 };
const BOUCHE = { x: 30, y: -300 }; // main portée à la bouche
const TRONC_FACE: V3 = [ARBRE[0], 0, ARBRE[2] + TRONC_R];

// Le touriste à l'abri sous l'arbre
const SOUS: V3 = [0.75, 0, -1.35];
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);

// ===== L0 — « Sous cet arbre, la pluie brûle. »
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const pl = cue(0, 'pluie');
  const c = keys(f, [{ at: 0, c: cam([1.9, 1.5, 2.6], [0.4, 1.7, -1.6], 50, -3) }, { at: pl + 4, c: cam([1.5, 1.45, 1.4], [0.6, 1.5, -1.4], 46, -4), dur: 18 }], 0.003);
  const t = lin(f, pl - 14, pl + 2);
  const drop: V3 = [SOUS[0] + 0.12, 2.35 - t * 0.85, SOUS[2] + 0.1];
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="pluie" acts={[{ who: 'touriste', at: SOUS, h: H, expr: f < pl ? 'joie' : 'inquiet', seed: 1, tilt: f < pl ? 6 : -8, gest: f < pl ? 'hanches' : undefined, look: { x: 0, y: -1 } }]}>
        {t < 1 && <Goutte at={drop} s={0.9} />}
      </Pl>
      <Card k={pop(f, 2)} text="SOUS CET ARBRE…" sub={f >= pl - 3 ? 'la pluie brûle' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L0b — « … brûle. » (la goutte touche : il saute)
const Brule: React.FC<ShotProps> = ({ f }) => {
  const c = kick(cam([1.15, 1.6, -0.1], [0.75, 1.5, -1.35], 44, 5), f, 2, 3.5);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="pluie" focus={head(SOUS)} cInf={14} acts={[{ who: 'touriste', at: SOUS, h: H, expr: 'peur', seed: 1, tilt: 14, flush: 0.9, gest: 'tete' }]}>
        <Fumee at={onBoard(SOUS, c, -70, -300, 0.2)} t={f / 20 + 0.2} s={0.25} color="#e8e4dc" n={5} drift={[0, 0.8, 0]} />
      </Pl>
      <Bam k={bam(f, 1, 30)} text="AÏE !" x={560} y={760} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et ce n'est que la première de ses quatre armes. » (studio : l'arbre et ses 4 armes)
const Armes: React.FC<ShotProps> = ({ f, cue }) => {
  const q = cue(1, 'quatre');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.1, 1.65, 3.4], [0, 1.45, 0], 46, 3) }, { at: q, c: cam([0.2, 1.75, 4.0], [0, 1.5, 0], 46, 3), dur: 14 }], 0.003), f, [{ at: q, amp: 2 }]);
  const lab = (i: number) => Math.min(1, i === 0 ? pop(f, cue(1, 'première') - 2) : pop(f, q + (i - 1) * 3));
  // les quatre armes en rang : la goutte (pluie), la bûche (bois), la flèche, la pomme
  const X = (i: number) => -0.6 + i * 0.4;
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <group position={[0, 0, -2.2]} scale={0.32}><Mancenillier at={[0, 0, 0]} frame={f} /></group>
        {lab(0) > 0 && <Goutte at={[X(0), 1.55, 0.6]} s={3.2 * lab(0)} />}
        {lab(1) > 0 && <mesh position={[X(1), 1.55, 0.6]} rotation={[0.3, 0.4, 0.9]} scale={1.4 * lab(1)}><cylinderGeometry args={[0.07, 0.08, 0.38, 8]} /><meshStandardMaterial color="#9a7e5e" roughness={0.9} /></mesh>}
        {lab(2) > 0 && <Fleche at={[X(2), 1.55, 0.6]} rot={[0, 0, 0.9]} s={0.7 * lab(2)} seve={1} />}
        {lab(3) > 0 && <Pomme at={[X(3), 1.55, 0.6]} s={4.2 * lab(3)} />}
        {[0, 1, 2, 3].map((i) => lab(i) > 0 && <mesh key={i} position={[X(i), 1.25, 0.6]}><boxGeometry args={[0.32, 0.04, 0.32]} /><meshStandardMaterial color={i === 0 ? '#FF5A3A' : '#5a5a8a'} emissive={i === 0 ? '#FF5A3A' : '#000000'} emissiveIntensity={0.6} /></mesh>)}
      </St>
      <Card k={pop(f, 1)} text="ARME N°1 : LA PLUIE" sub={f >= q - 3 ? 'sur 4 armes' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Voici le mancenillier, l'arbre des plages des Caraïbes. »
const Voici: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([2.5, 6.5, 10], [0, 2.4, -2.2], 50) }, { at: cue(2, 'plages') + 6, c: cam([1.8, 2.0, 5.2], [0, 2.1, -2.2], 50, -3), dur: 40 }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[{ who: 'touriste', at: walkTo([-2.4, 0, 1.6], [-1.2, 0, 0.4], f, 0, 70), h: H, expr: 'joie', seed: 1, walk: f < 70 }]} />
      <Card k={pop(f, cue(2, 'mancenillier') - 2)} text="LE MANCENILLIER" sub={f >= cue(2, 'plages') - 3 ? 'plages des Caraïbes' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « De l'ombre, du sable, et des petites pommes vertes. »
const Ombre: React.FC<ShotProps> = ({ f, cue }) => {
  const pom = cue(3, 'petites');
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.7, 3.4], [0.3, 1.6, -1.4], 48, 3) }, { at: pom, c: cam([0.9, 2.0, 1.2], [0.4, 2.45, -1.6], 42, 4), dur: 18 }], 0.003);
  const at = walkTo([-0.6, 0, 1.0], SOUS, f, 0, 30);
  const txt = f < cue(3, 'du') - 2 ? "DE L'OMBRE" : f < pom - 3 ? 'DU SABLE' : 'DES POMMES';
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[{ who: 'touriste', at, h: H, expr: 'reve', seed: 1, walk: f < 30, tilt: -8 }]} />
      <Card k={pop(f, 1)} text={txt} sub={f >= pom - 3 ? 'petites et vertes' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Le piège parfait. » (une pomme sur le sable)
const POMME_SOL: V3 = [0.35, 0.045, -0.75];
const Piege: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.6, 0.32, -0.2], [0.3, 0.12, -0.9], 40, -4), f, 0, d, 0.008);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} focus={POMME_SOL} cInf={14} acts={[{ who: 'touriste', at: SOUS, h: H, expr: 'reve', seed: 1 }]}>
        <Pomme at={POMME_SOL} s={1.2} />
      </Pl>
      <Card k={pop(f, 1)} text="LE PIÈGE" sub="parfait" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Mais son tronc est plein d'une sève laiteuse. »
const SEVE_AT: V3 = [ARBRE[0], SEVE_Y, ARBRE[2] + TRONC_R];
const Seve: React.FC<ShotProps> = ({ f, cue }) => {
  const s0 = cue(5, 'sève') - 10;
  const c = keys(f, [{ at: 0, c: cam([0.7, 1.45, 0.4], [0, 1.2, -1.95], 46, 3) }, { at: s0 + 10, c: cam([0.15, 1.1, -1.4], SEVE_AT, 40, 4), dur: 22 }], 0.004);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} focus={SEVE_AT} cInf={13} seve={lin(f, s0, s0 + 20)} />
      <Card k={pop(f, cue(5, 'tronc') - 2)} text="SON TRONC" sub={f >= cue(5, 'sève') - 3 ? 'plein de sève laiteuse' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Une goutte sur la peau, et elle se couvre de cloques. » (studio : schéma de peau)
const Cloques: React.FC<ShotProps> = ({ f, cue }) => {
  const peau = cue(6, 'peau');
  const cl = cue(6, 'couvre');
  const c = kick(keys(f, [{ at: 0, c: cam([0.2, 2.4, 2.2], [0, 0.45, 0], 44, 3) }, { at: cl, c: cam([0.15, 2.1, 1.8], [0, 0.4, 0], 42, 3), dur: 18 }], 0.004), f, peau, 2);
  const t = lin(f, peau - 12, peau);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Peau at={[0, 0.3, 0]} s={0.6} t={lin(f, cl - 6, cl + 24)} />
        {t < 1 && <Goutte at={[0, 0.36 + (1 - t) * 1.4, 0]} s={1.3} />}
        {f >= cl && <Label at={[0, 0.95, 0.25]} text="CLOQUES" color="#FF5A3A" s={0.5 * Math.min(1, pop(f, cl))} ry={faceCam(c, [0, 0, 0])} />}
      </St>
      <Card k={pop(f, 1)} text="UNE GOUTTE" sub={f >= cl - 3 ? '= des cloques' : 'sur la peau'} y={300} rot={3} />
      <Bam k={bam(f, peau)} text="PLOC !" x={760} y={1000} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L7a — « Donc quand il pleut, l'eau qui coule de ses feuilles emporte la sève… »
const Pluie: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([1.9, 0.9, 1.6], [0.2, 2.0, -1.8], 50, -4) }, { at: cue(7, 'emporte'), c: cam([1.6, 1.2, 0.9], [0.5, 1.9, -1.5], 46, -4), dur: 26 }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="pluie" acts={[{ who: 'touriste', at: SOUS, h: H, expr: 'joie', seed: 1, gest: 'hanches', tilt: 4 }]} />
      <Card k={pop(f, 1)} text="QUAND IL PLEUT…" sub={f >= cue(7, 'emporte') - 3 ? "l'eau emporte la sève" : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L7b — « … et te brûle. »
const Brule2: React.FC<ShotProps> = ({ f }) => {
  const c = kick(punch(cam([0.25, 1.55, 0.6], [0.75, 1.45, -1.35], 46, -5), f, 0, 20, 0.008), f, 3, 3);
  const at = SOUS;
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="pluie" acts={[{ who: 'touriste', at, h: H, expr: 'peur', seed: 1, tilt: -14, flush: 1, gest: 'tete' }]}>
        <Fumee at={onBoard(SOUS, c, 40, -330, 0.2)} t={f / 18 + 0.2} s={0.22} color="#e8e4dc" n={5} drift={[0, 0.8, 0]} />
      </Pl>
      <Bam k={bam(f, 3, 24)} text="PSSHHT !" x={540} y={780} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Arme numéro deux : son bois. » (le soir, le feu de camp)
const AMI_FEU: V3 = [FEU[0] - 0.5, 0, FEU[2] + 0.55];
const AMIE_FEU: V3 = [FEU[0] + 0.5, 0, FEU[2] + 0.45];
const Bois: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.9, 5.4], [0.9, 1.1, -0.4], 48, 3) }, { at: cue(8, 'bois'), c: cam([1.3, 1.7, 4.8], [1.2, 1.0, 0.4], 46, 3), dur: 20 }], 0.003);
  const hand = { x: 120, y: -220 };
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="soir" feu fumee={0} acts={[
        { who: 'touriste', at: AMI_FEU, h: H, expr: 'joie', seed: 1, hands: { r: hand, l: BAS_G }, tilt: 6 },
        { who: 'touriste2', at: AMIE_FEU, h: H, expr: 'joie', seed: 2, gest: 'hanches', tilt: -6 },
      ]}>
        <mesh position={onBoard(AMI_FEU, c, hand.x + 10, hand.y, 0.15)} rotation={[0, faceCam(c, AMI_FEU), 0.9]}><cylinderGeometry args={[0.05, 0.06, 0.9, 7]} /><meshStandardMaterial color="#76695a" roughness={0.95} /></mesh>
      </Pl>
      <Card k={pop(f, 1)} text="ARME N°2" sub={f >= cue(8, 'son') - 3 ? 'son bois' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Fais un feu avec, et la fumée peut te rendre aveugle. »
const Feu: React.FC<ShotProps> = ({ f, cue }) => {
  const fu = cue(9, 'fumée');
  const av = cue(9, 'aveugle');
  const c = kick(keys(f, [{ at: 0, c: cam([1.4, 1.6, 5.4], [1.4, 1.15, 0.9], 50, -4) }, { at: fu, c: cam([1.4, 1.6, 4.9], [1.4, 1.25, 1.0], 48, -4), dur: 18 }], 0.004), f, av, 2.5);
  const pique = f >= fu + 6;
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="soir" feu fumee={Math.max(0, (f - fu + 12) / 30)} fumeeS={0.4} acts={[
        { who: 'touriste', at: AMI_FEU, h: H, expr: pique ? 'grimace' : 'joie', seed: 1, gest: pique ? 'tete' : undefined, tilt: pique ? 12 : 4 },
        { who: 'touriste2', at: AMIE_FEU, h: H, expr: pique ? 'peur' : 'joie', seed: 2, gest: pique ? 'tete' : 'hanches', tilt: pique ? -12 : -4 },
      ]} />
      <Card k={pop(f, 1)} text="LA FUMÉE" sub={f >= av - 3 ? 'peut rendre aveugle' : 'de son bois'} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Arme numéro trois : les flèches. » (autrefois : un archer au pied de l'arbre)
const ARCHER: V3 = [0.55, 0, -1.55];
const Fleches: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([1.6, 1.6, 2.8], [0.3, 1.2, -1.9], 48, -3) }, { at: cue(10, 'flèches'), c: cam([1.3, 1.45, 1.6], [0.3, 1.15, -1.9], 46, -3), dur: 18 }], 0.003);
  const hand = { x: -120, y: -250 };
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} seve={1} fruits={false} acts={[{ who: 'archer', at: ARCHER, h: H, expr: 'sournois', seed: 5, hands: { l: hand, r: BAS_D }, tilt: -8 }]}>
        <Fleche at={onBoard(ARCHER, c, hand.x - 40, hand.y, 0.1)} rot={[0, faceCam(c, ARCHER) + Math.PI, 0.25]} s={1} seve={lin(f, 20, 34)} />
        <Arc at={onBoard(ARCHER, c, 110, -180, 0.08)} rot={[0, faceCam(c, ARCHER), 0.2]} s={0.9} />
      </Pl>
      <Card k={pop(f, 1)} text="ARME N°3" sub={f >= cue(10, 'les') - 3 ? 'les flèches' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « Les peuples des Caraïbes enduisaient leurs pointes de sa sève. »
const Pointes: React.FC<ShotProps> = ({ f, cue }) => {
  const tip: V3 = [0.12, SEVE_Y - 0.12, ARBRE[2] + TRONC_R + 0.14];
  const c = keys(f, [{ at: 0, c: cam([0.55, 1.15, -0.85], tip, 40, 4) }, { at: cue(11, 'pointes'), c: cam([0.4, 1.0, -1.2], tip, 38, 4), dur: 20 }], 0.004);
  const dip = lin(f, cue(11, 'enduisaient') - 4, cue(11, 'pointes') + 4);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} seve={1} fruits={false} focus={tip} cInf={13}>
        <Fleche at={[tip[0] + 0.42 - dip * 0.04, tip[1] - dip * 0.02, tip[2]]} rot={[0, 0, Math.PI - 0.15]} seve={dip} />
      </Pl>
      <Card k={pop(f, 1)} text="DES POINTES" sub={f >= cue(11, 'sève') - 3 ? 'enduites de sève' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L12a — « Selon la tradition, » (Floride, 1521 : Ponce de León débarque)
const PONCE: V3 = [-0.4, 0, 0.6];
const Ponce: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([-1.4, 1.5, 4.2], [-0.4, 1.3, -0.4], 48, 3) }, { at: d, c: cam([-1.2, 1.5, 3.4], [-0.4, 1.3, 0], 46, 3), dur: 30 }], 0.003);
  const at = walkTo([-0.9, 0, -1.2], PONCE, f, 0, d);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} navire fruits={false} acts={[
        { who: 'ponce', at, h: H, expr: 'malin', seed: 6, walk: true, tilt: 6 },
        { who: 'soldat', at: [at[0] + 0.8, 0, at[2] - 0.9], h: H, expr: 'neutre', seed: 7, walk: true },
      ]} />
      <Card k={pop(f, 1)} text="PONCE DE LEÓN" sub="Floride, 1521" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L12b — « … l'une d'elles a tué le conquistador Ponce de León. »
const Tue: React.FC<ShotProps> = ({ f, cue }) => {
  const hit = 6;
  const c = kick(punch(cam([0.4, 1.5, 2.6], [-0.4, 1.35, 0.6], 44, -4), f, hit, 30, 0.007), f, hit, 3.5);
  const t = lin(f, 0, hit);
  const from: V3 = [2.4, 1.7, 0.0], to: V3 = onBoard(PONCE, c, 20, -250, 0.12);
  const arrow: V3 = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t];
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} navire fruits={false} focus={head(PONCE)} cInf={11} acts={[
        { who: 'ponce', at: PONCE, h: H, expr: f < hit ? 'malin' : 'peur', seed: 6, lean: f < hit ? 0 : -8, tilt: f < hit ? 0 : 16, flush: f < hit ? 0 : 0.6, gest: f < hit ? undefined : 'ventre' },
      ]}>
        <Fleche at={arrow} rot={[0, Math.PI - 0.1, -0.12]} s={1} seve={1} />
      </Pl>
      <Card k={pop(f, 1)} text="SELON LA TRADITION" sub={f >= cue(12, 'conquistador') - 3 ? 'une flèche l\'a tué' : undefined} y={300} rot={-3} />
      <Bam k={bam(f, hit, 18)} text="TCHAK !" x={330} y={1100} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Son fruit a même un surnom espagnol. » (studio : la pomme géante)
const Surnom: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.6, 3.8], [0, 1.0, 0], 44, -3) }, { at: cue(13, 'surnom'), c: cam([0.3, 1.4, 3.0], [0, 1.0, 0], 42, -3), dur: 20 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Pomme at={[0, 1.0, 0]} s={11} ry={f * 0.03} />
        <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.5, 0.6, 0.5, 24]} /><meshStandardMaterial color="#3a3a5a" roughness={0.5} /></mesh>
      </St>
      <Card k={pop(f, 1)} text="SON FRUIT" sub={f >= cue(13, 'surnom') - 3 ? 'a un surnom espagnol' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « La petite pomme de la mort. »
const Mort: React.FC<ShotProps> = ({ f, cue }) => {
  const m = cue(14, 'mort');
  const c = kick(punch(cam([0.25, 1.5, 3.8], [0, 1.3, 0], 42, 4), f, m, 30, 0.007), f, m, 3);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Pomme at={[0, 1.0, 0]} s={11} ry={f * 0.03 + 1} />
        <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.5, 0.6, 0.5, 24]} /><meshStandardMaterial color="#3a3a5a" roughness={0.5} /></mesh>
        {pop(f, 2) > 0 && <Label at={[0, 1.78, 0.7]} text="MANZANILLA" sub="DE LA MUERTE" color="#FF5A3A" s={0.6 * Math.min(1, pop(f, 2))} ry={faceCam(c, [0, 0, 0])} />}
      </St>
      <Card k={pop(f, 1)} text="« LA PETITE POMME" sub={f >= m - 3 ? 'de la mort »' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Le livre Guinness des records en a fait l'arbre le plus dangereux du monde. »
const Guinness: React.FC<ShotProps> = ({ f, cue }) => {
  const dg = cue(15, 'dangereux');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.6, 2.2, 6.0], [0, 1.6, 0], 46, 3) }, { at: dg, c: cam([0.4, 2.0, 4.6], [0, 1.8, 0], 46, 3), dur: 22 }], 0.003), f, [{ at: dg, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <mesh position={[0, 0.3, -1.2]} castShadow><boxGeometry args={[2.0, 0.6, 1.4]} /><meshStandardMaterial color="#E8B830" metalness={0.6} roughness={0.35} /></mesh>
        <group position={[0, 0.6, -1.2]} scale={0.38}><Mancenillier at={[0, 0, 0]} frame={f} /></group>
        {f >= dg - 6 && <Label at={[0, 2.75, 0.6]} text="N°1" sub="le plus dangereux" color="#FFD84A" s={0.8 * Math.min(1, pop(f, dg - 6))} ry={faceCam(c, [0, 0, 0])} />}
      </St>
      <Card k={pop(f, 1)} text="RECORD DU MONDE" sub={f >= dg - 3 ? 'arbre le plus dangereux' : 'livre Guinness'} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L16 — « En fait, cet arbre ne te déteste pas. »
const DEVANT: V3 = [0.5, 0, 1.0];
const EnFait: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([1.3, 1.6, 4.4], [0.1, 1.7, -1.6], 46) }, { at: cue(16, 'déteste'), c: cam([1.1, 1.5, 3.6], [0.2, 1.6, -1.0], 46, -3), dur: 20 }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[{ who: 'touriste', at: DEVANT, h: H, expr: 'pense', seed: 1, gest: 'menton', tilt: 12 }]} />
      <Card k={pop(f, 1)} text="EN FAIT…" sub={f >= cue(16, 'ne') - 3 ? 'il ne te déteste pas' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Il se défend. »
const Defend: React.FC<ShotProps> = ({ f, cue }) => {
  const k = cue(17, 'défend');
  const c = kick(cam([0.9, 0.5, 1.2], [0, 2.4, -2.2], 52, 5), f, k, 3);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} vent={f >= k ? 1 : 0} />
      <Card k={pop(f, k - 3)} text="IL SE DÉFEND" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Comme un piment : il brûle pour qu'on ne le mange pas. » (salon d'aujourd'hui)
const AMI: V3 = [0, 0, -0.4];
const PimentS: React.FC<ShotProps> = ({ f, cue }) => {
  const br = cue(18, 'brûle');
  const c = kick(keys(f, [{ at: 0, c: cam([0.5, 1.5, 2.2], [0, 1.35, -0.4], 46, -3) }], 0.004), f, br, 2.5);
  const feu = f >= br;
  const hand = feu ? BAS_D : BOUCHE;
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(AMI)} cInf={12} acts={[{ who: 'ami', at: AMI, h: H, expr: feu ? 'peur' : 'joie', seed: 8, flush: feu ? 1 : 0, tilt: feu ? -14 : 6, hands: { r: hand, l: feu ? { x: -40, y: -290 } : BAS_G } }]}>
        {!feu && <Piment at={onBoard(AMI, c, hand.x + 8, hand.y + 10, 0.16)} rot={[0, faceCam(c, AMI), 1.2]} s={1.4} />}
      </Sa>
      <Card k={pop(f, 1)} text="COMME UN PIMENT" sub={f >= br - 3 ? 'il brûle pour qu\'on ne le mange pas' : undefined} y={300} rot={-3} />
      <Bam k={bam(f, br, 22)} text="FEU !" x={760} y={700} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Arme numéro quatre : le fruit. » (studio)
const Fruit: React.FC<ShotProps> = ({ f, cue }) => {
  const fr = cue(19, 'fruit');
  const c = kick(keys(f, [{ at: 0, c: cam([-0.3, 1.5, 3.2], [0, 1.1, 0], 44, 4) }, { at: fr, c: cam([-0.2, 1.3, 2.4], [0, 1.05, 0], 42, 4), dur: 14 }], 0.004), f, fr, 2);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Pomme at={[0, 1.0, 0]} s={9} ry={f * 0.04} />
        <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.5, 0.6, 0.5, 24]} /><meshStandardMaterial color="#3a3a5a" roughness={0.5} /></mesh>
        <pointLight position={[0, 2.6, 1]} intensity={8} distance={6} decay={2} color="#fff4d0" />
      </St>
      <Card k={pop(f, 1)} text="ARME N°4" sub={f >= fr - 3 ? 'le fruit' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== La radiologue sur la plage de Tobago
const NICO: V3 = [0.35, 0, -0.3];
const AMIE: V3 = [-0.55, 0, -0.9];
const Strickland: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.6, 1.8, 5.2], [0, 1.4, -1.2], 48, -3) }, { at: cue(20, 'croqué'), c: cam([0.5, 1.55, 3.4], [0, 1.3, -0.6], 46, -3), dur: 24 }], 0.003);
  const hand = { x: 110, y: -260 };
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'strickland', at: NICO, h: H, expr: 'joie', seed: 3, hands: { r: hand, l: BAS_G }, tilt: 6, talk: f > cue(20, 'croqué') },
        { who: 'amie', at: AMIE, h: H, expr: 'joie', seed: 4, gest: 'hanches', tilt: -6 },
      ]}>
        <Pomme at={onBoard(NICO, c, hand.x + 6, hand.y - 10, 0.16)} s={1.5} />
      </Pl>
      <Card k={pop(f, cue(20, 'radiologue') - 2)} text="NICOLA STRICKLAND" sub={f >= cue(20, 'sur') - 3 ? 'plage de Tobago' : 'radiologue britannique'} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L21 — « Première bouchée : sucrée. »
const Bouchee: React.FC<ShotProps> = ({ f, cue }) => {
  const b = cue(21, 'bouchée');
  const c = punch(cam([0.65, 1.6, 1.6], [0.35, 1.45, -0.3], 42, 4), f, b, 30, 0.007);
  const croque = f >= b;
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} focus={head(NICO)} cInf={14} acts={[{ who: 'strickland', at: NICO, h: H, expr: croque ? 'reve' : 'joie', seed: 3, hands: { r: BOUCHE, l: BAS_G }, tilt: croque ? 10 : 0, talk: croque && f < b + 12 }]}>
        <Pomme at={onBoard(NICO, c, BOUCHE.x + 8, BOUCHE.y + 4, 0.2)} s={1.5} croque={croque ? 1 : 0} ry={faceCam(c, NICO) - 1.2} />
      </Pl>
      <Card k={pop(f, 1)} text="1ʳᵉ BOUCHÉE" sub={f >= cue(21, 'sucrée') - 3 ? 'sucrée' : undefined} y={300} rot={-3} />
      <Bam k={bam(f, b)} text="CROC !" x={780} y={900} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L22 — « Puis ça pique, puis ça brûle, et sa gorge se serre au point de ne plus rien avaler. »
const Pique: React.FC<ShotProps> = ({ f, cue }) => {
  const p1 = cue(22, 'pique'), p2 = cue(22, 'brûle'), p3 = cue(22, 'gorge');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.3, 1.55, 2.6], [0.05, 1.35, -0.55], 46, 3) }, { at: p3, c: cam([0.45, 1.6, 1.8], [0.3, 1.45, -0.3], 42, 5), dur: 18 }], 0.004), f, [{ at: p1, amp: 1.5 }, { at: p2, amp: 2.5 }, { at: p3, amp: 2 }]);
  const stage = f < p2 ? 0 : f < p3 ? 1 : 2;
  const ex: Ex = (['inquiet', 'peur', 'grimace'] as Ex[])[stage];
  const txt = ['ÇA PIQUE', 'ÇA BRÛLE', 'GORGE SERRÉE'][stage];
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[
        { who: 'strickland', at: NICO, h: H, expr: ex, seed: 3, flush: stage * 0.5, tilt: [6, -12, 14][stage], hands: stage === 2 ? { r: { x: 30, y: -250 }, l: { x: -30, y: -250 } } : undefined, gest: stage === 1 ? 'tete' : undefined },
        { who: 'amie', at: AMIE, h: H, expr: stage === 0 ? 'neutre' : 'choc', seed: 4, tilt: -8 },
      ]} />
      <Card k={pop(f, p1 - 3)} text={txt} sub={stage === 2 && f >= cue(22, 'avaler') - 3 ? 'impossible d\'avaler' : undefined} y={300} rot={stage % 2 ? 3 : -3} />
    </AbsoluteFill>
  );
};

// ===== L23a — « Pendant des heures. » (le soir)
const Heures: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([1.6, 1.7, 4.2], [0.1, 1.2, -0.6], 48, -4), f, 0, d, 0.005);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="soir" acts={[
        { who: 'strickland', at: NICO, h: H, expr: 'gene', seed: 3, flush: 0.8, tilt: -16, hands: { r: { x: 30, y: -250 }, l: { x: -30, y: -250 } } },
        { who: 'amie', at: AMIE, h: H, expr: 'inquiet', seed: 4, tilt: 10 },
      ]} />
      <Card k={pop(f, 1)} text="PENDANT" sub="des heures" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L23b — « Ce qui la soulage le mieux : du lait. »
const Lait: React.FC<ShotProps> = ({ f, cue }) => {
  const l = cue(23, 'lait');
  const c = punch(cam([0.7, 1.55, 1.7], [0.35, 1.4, -0.3], 42, 4), f, l, 30, 0.007);
  const boit = f >= l - 4;
  const hand = boit ? BOUCHE : { x: 110, y: -230 };
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="soir" focus={head(NICO)} cInf={13} acts={[{ who: 'strickland', at: NICO, h: H, expr: boit ? 'reve' : 'gene', seed: 3, flush: 0.5, hands: { r: hand, l: BAS_G }, tilt: boit ? 12 : -6 }]}>
        <VerreLait at={onBoard(NICO, c, hand.x + 4, hand.y + 20, 0.2)} s={1.5} niveau={boit ? 0.5 : 0.85} />
      </Pl>
      <Card k={pop(f, 1)} text="LE MIEUX ?" sub={f >= l - 3 ? 'du lait' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L24 — « Bonne nouvelle : un animal le mange sans problème, l'iguane noir. »
const IGUANE: V3 = [0.25, 0, 0.1];
const Bonne: React.FC<ShotProps> = ({ f, cue }) => {
  const ig = cue(24, "l'iguane");
  const c = keys(f, [{ at: 0, c: cam([1.25, 0.7, 2.7], [0.15, 0.2, 0.0], 40, -3) }, { at: ig, c: cam([1.0, 0.55, 2.1], [0.2, 0.18, 0.05], 40, -4), dur: 18 }], 0.004);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} focus={IGUANE} cInf={12}>
        <Iguane at={IGUANE} ry={0.5} s={1} frame={f} mache />
        <Pomme at={[IGUANE[0] + 0.3, 0.04, IGUANE[2] - 0.18]} s={1} croque={1} ry={2} />
      </Pl>
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" sub={f >= ig - 3 ? "l'iguane noir en mange" : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L25 — « Mauvaise nouvelle : tu n'es pas un iguane. »
const Mauvaise: React.FC<ShotProps> = ({ f, cue }) => {
  const ig = cue(25, 'iguane');
  const c = kick(keys(f, [{ at: 0, c: cam([0.3, 1.0, 2.8], [0.45, 0.9, -0.2], 48, 4) }], 0.004), f, ig, 2);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} acts={[{ who: 'touriste', at: [0.55, 0, -0.6], h: H, expr: f >= ig ? 'gene' : 'reve', seed: 1, tilt: f >= ig ? -14 : 8, hands: f >= ig ? undefined : { r: { x: 100, y: -230 }, l: BAS_G } }]}>
        <Iguane at={IGUANE} ry={0.9} s={1} frame={f} mache />
        {f < ig && <Pomme at={onBoard([0.55, 0, -0.6], c, 106, -240, 0.16)} s={1.3} />}
      </Pl>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" sub={f >= cue(25, 'tu') - 3 ? "tu n'es pas un iguane" : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L26 — « Pourtant, on le garde. » (la plage vue de la mer)
const Garde: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([-2.5, 2.4, -11.5], [0, 2.0, -2.2], 46, 3), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} />
      <Card k={pop(f, 1)} text="POURTANT" sub="on le garde" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L27 — « Ses racines empêchent la plage de partir à la mer. » (studio : la berge en coupe)
const Racines: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.5, 5.4], [0, 0.6, 0], 44, -3) }, { at: cue(27, 'partir'), c: cam([0.35, 1.4, 4.9], [0.05, 0.55, 0], 42, -3), dur: 20 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Berge at={[0, 0, 0]} s={0.6} t={lin(f, cue(27, 'plage') - 4, cue(27, 'mer') + 4)} frame={f} />
        <Label at={[-0.54, 1.3, 0.3]} text="AVEC" color="#7CE07A" s={0.45} ry={faceCam(c, [0, 0, 0])} />
        <Label at={[0.5, 1.3, 0.3]} text="SANS" color="#FF5A3A" s={0.45} ry={faceCam(c, [0, 0, 0])} />
      </St>
      <Card k={pop(f, 1)} text="SES RACINES" sub={f >= cue(27, 'plage') - 3 ? 'retiennent la plage' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L28 — « Alors on peint une croix rouge sur son tronc. »
const GARDE: V3 = [0.62, 0, -1.6];
const Croix: React.FC<ShotProps> = ({ f, cue }) => {
  const p0 = cue(28, 'peint') - 2, p1 = cue(28, 'tronc') + 4;
  const k = lin(f, p0, p1);
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.4, 1.4], [0.15, 1.2, -1.9], 44, 3) }], 0.004);
  const brush = { x: -150 + Math.sin(f / 2) * 10, y: -260 + Math.cos(f / 2) * 14 };
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} croix={k} panneau acts={[{ who: 'garde', at: GARDE, h: H, expr: 'malin', seed: 9, hands: { l: brush, r: BAS_D }, tilt: -10 }]}>
        <Pinceau at={[TRONC_FACE[0] + 0.12 + Math.sin(f / 2) * 0.04, TRONC_Y + Math.cos(f / 2) * 0.05, TRONC_FACE[2] + 0.08]} rot={[0, 0, 1.0]} s={1.2} />
        <Seau at={[0.95, 0, -1.25]} />
      </Pl>
      <Card k={pop(f, 1)} text="UNE CROIX ROUGE" sub={f >= cue(28, 'sur') - 3 ? 'sur son tronc' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L29a — « Et si un jour il pleut sur ta plage… »
const Pleut: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([2.0, 1.6, 3.4], [0.3, 1.5, -1.4], 48, -3) }, { at: cue(29, 'plage'), c: cam([1.7, 1.5, 2.6], [0.4, 1.4, -1.2], 46, -3), dur: 20 }], 0.003);
  const at = walkTo([1.25, 0, 0.1], SOUS, f, 0, 26);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="pluie" croix={1} panneau acts={[{ who: 'touriste', at, h: H, expr: f < 26 ? 'peur' : 'choc', seed: 1, walk: f < 26, gest: 'tete', tilt: 10 }]} />
      <Card k={pop(f, 1)} text="S'IL PLEUT…" sub={f >= cue(29, 'sur') - 3 ? 'sur ta plage' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L29b — « … reste sous la pluie. »
const Reste: React.FC<ShotProps> = ({ f }) => {
  const c = punch(cam([1.6, 1.5, 2.9], [1.4, 1.35, 0.3], 46, 4), f, 0, 30, 0.006);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} meteo="pluie" croix={1} panneau acts={[{ who: 'touriste', at: [1.4, 0, 0.3], h: H, expr: 'rire', laugh: true, seed: 1, hands: { l: { x: -150, y: -380 }, r: { x: 150, y: -380 } }, tilt: 8 }]} />
      <Card k={pop(f, 1)} text="RESTE" sub="sous la pluie" y={300} rot={3} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, brule: Brule, armes: Armes, voici: Voici, ombre: Ombre, piege: Piege, seve: Seve, cloques: Cloques,
  pluie: Pluie, brule2: Brule2, bois: Bois, feu: Feu, fleches: Fleches, pointes: Pointes, ponce: Ponce, tue: Tue,
  surnom: Surnom, mort: Mort, guinness: Guinness, enfait: EnFait, defend: Defend, piment: PimentS, fruit: Fruit,
  strickland: Strickland, bouchee: Bouchee, pique: Pique, heures: Heures, lait: Lait, bonne: Bonne, mauvaise: Mauvaise,
  garde: Garde, racines: Racines, croix: Croix, pleut: Pleut, reste: Reste,
};
