import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { BANC_Y, Salle, Studio } from '../loto3/Decors';
import { Piece } from '../lustig3/Decors';
import { Chambre } from '../reveil3/Decors';
import { Journal } from '../reveil3/objets';
import { Eclat } from '../miroir3/objets';
import { LOOKS } from './cast';
import { Escalier, FouleZone, Galerie, GalerieProps, JOC } from './Decors';
import { Joconde, Malle, Telephone } from './objets';

// Épisode 25 en 3D : « Le voleur qui a rendu la Joconde célèbre » (Louvre, 1911-1914). Style v2 (comme tickets3).
// Gabarit « le montage alterné » : au Louvre, le vide attire les foules ; pendant ce temps, le tableau dort dans une
// malle. Lieux : le Salon Carré (Galerie, en 1911, vide, rouvert, en 1914 et aujourd'hui), l'escalier de service,
// la chambre de Peruggia (Chambre de reveil3 + Malle), une chambre d'hôtel à Florence (Piece de lustig3), le tribunal
// (Salle de loto3) et le studio des schémas (Studio de loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ga: React.FC<SceneP & Omit<GalerieProps, 'frame'>> = ({ c, f, focus, cInf, acts = [], children, ...r }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Galerie frame={f} {...r} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Es: React.FC<SceneP & { porte?: number; cadre?: boolean }> = ({ c, f, focus, cInf, acts = [], children, porte, cadre }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Escalier frame={f} porte={porte} cadre={cadre} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ch: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.2}>
    <Chambre frame={f} bougie={1} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Pc: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Piece frame={f} kind="crillon" tour={false} table={false} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sa: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="tribunal" />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25}>
    <Studio light={light}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385; // mètres par unité de marionnette
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.82, at[2]];
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const TIENT = { r: { x: 78, y: -205 }, l: { x: -78, y: -205 } }; // deux mains sur les bords d'un tableau tenu devant soi

// Joconde tenue devant la poitrine (sans cadre), tournée vers la caméra
const JocondeTenue: React.FC<{ c: CamSpec; at: V3; s?: number }> = ({ c, at, s = 0.42 }) => {
  const p = onBoard(at, c, 0, -205, 0.13);
  return <Joconde at={p} rot={[0, faceCam(c, p), 0]} s={s} cadre={false} />;
};
// Le tableau enveloppé dans la blouse : un paquet blanc
const Paquet: React.FC<{ c: CamSpec; at: V3 }> = ({ c, at }) => {
  const p = onBoard(at, c, 0, -200, 0.14);
  return (
    <group position={p} rotation={[0, faceCam(c, p), 0.08]}>
      <mesh castShadow><boxGeometry args={[0.42, 0.6, 0.08]} /><meshStandardMaterial color="#F2F0EA" roughness={0.95} /></mesh>
      <mesh position={[0, 0.05, 0.045]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.5, 0.05, 0.01]} /><meshStandardMaterial color="#D8D4CC" /></mesh>
    </group>
  );
};

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 108, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>UN VOL L'A</div>
    <div style={{ fontWeight: 1000, fontSize: 92, lineHeight: 1.05, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>RENDUE CÉLÈBRE</div>
  </div>
);

// Foules du Salon Carré
const FOULE_1911: FouleZone = { z: [-3.0, 1.2], x: [-3.4, 3.4], seed: 3 };
const FOULE_GRANDE: FouleZone = { z: [-3.0, 7.5], x: [-6.4, 6.4], seed: 5 };
const FOULE_AUJ: FouleZone = { z: [-2.3, 7.5], x: [-6.4, 6.4], seed: 9, moderne: true };
const JOC_V: V3 = [JOC[0], JOC[1], JOC[2]];

// ===== L0 — « Ils faisaient la queue pour regarder un mur vide. »
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const vi = cue(0, 'vide');
  const c = keys(f, [{ at: 0, c: cam([0.45, 2.45, 3.4], [0, 1.85, -4.5], 42, -3) }, { at: vi + 4, c: cam([0.25, 2.35, 2.6], [0, 1.95, -4.5], 40, -4), dur: 26 }], 0.003);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="vide" trace foules={[FOULE_1911]} acts={[{ who: 'gardien', at: [1.55, 0, -3.7], h: H, expr: 'blase', seed: 3, gest: 'hanches', tilt: 6 }]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et ce mur vide a rendu la Joconde célèbre dans le monde entier. »
const PromesseShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([4.2, 4.2, 4.6], [-0.3, 1.5, -3.4], 44, 3) }, { at: d, c: cam([3.4, 3.8, 3.6], [-0.2, 1.6, -3.6], 42, 4), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="vide" trace foules={[FOULE_GRANDE]} />
      <Promesse />
    </AbsoluteFill>
  );
};
const FLASHS: { at: V3; t: number }[] = [
  { at: [-1.4, 2.2, 0.6], t: 3 }, { at: [1.3, 1.1, 0.4], t: 9 }, { at: [-1.1, 0.9, 0.9], t: 15 }, { at: [1.5, 2.4, 0.2], t: 21 }, { at: [0.2, 2.9, 0.5], t: 27 }, { at: [-1.6, 1.6, 0.3], t: 33 },
];
const Star: React.FC<ShotProps> = ({ f, cue }) => {
  const ce = cue(1, 'célèbre');
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 1.7, 3.6], [0, 1.6, 0], 40, 2) }], 0.003), f, ce, 30, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={0.7}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.55, 0.9, 24]} /><meshStandardMaterial color="#E8E0D0" roughness={0.6} /></mesh>
        <Joconde at={[0, 1.62, 0]} rot={[0, 0, 0]} s={1.15} glow={0.1} />
        <spotLight position={[0.6, 4, 2.5]} angle={0.4} penumbra={0.5} intensity={60} distance={9} color="#fff4dc" />
        {FLASHS.map((x, i) => {
          const t = (f - x.t) % 36;
          const k = t >= 0 && t < 5 ? 1 - t / 5 : 0;
          return k > 0 ? <Eclat key={i} at={x.at} s={0.9 * k} k={k} /> : null;
        })}
      </St>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Le 21 août 1911, jour de fermeture, le Louvre est vide. »
const Louvre: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-2.4, 1.8, 5.8], [0, 2.0, -4.5], 44, 0) }, { at: d, c: cam([-1.6, 1.75, 4.6], [0, 2.0, -4.5], 42, 0), dur: 60 }], 0.002);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="mur" />
      <Card k={pop(f, 2)} text="LE LOUVRE" sub="lundi 21 août 1911" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Un vitrier italien, Vincenzo Peruggia, entre en blouse blanche. »
const PE: V3 = [-0.95, 0, -2.6];
const Entre: React.FC<ShotProps> = ({ f, d }) => {
  const at = walkTo([-2.1, 0, -2.0], PE, f, 0, Math.min(d - 6, 60));
  const marche = f < Math.min(d - 6, 60);
  const c = keys(f, [{ at: 0, c: cam([-1.5, 1.55, 1.6], [-1.6, 1.3, -2.4], 42, 3) }, { at: d, c: cam([-1.0, 1.5, 1.3], [-1.0, 1.3, -2.6], 42, 4), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="mur" acts={[{ who: 'peruggia', at, h: H, expr: 'malin', seed: 2, walk: marche, gest: marche ? undefined : 'hanches', look: { x: 1, y: 0 }, tilt: 4 }]} />
      <Card k={pop(f, 3)} text="VINCENZO PERUGGIA" sub="vitrier italien" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Blouse: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.65, 1.5, -0.25], [-0.95, 1.3, -2.6], 40, -3) }, { at: d, c: cam([-0.7, 1.48, -0.45], [-0.95, 1.32, -2.6], 40, -4), dur: 40 }], 0.003);
  return (
    <Ga c={c} f={f} joconde="mur" focus={head(PE)} cInf={13} acts={[{ who: 'peruggia', at: PE, h: H, expr: f > 10 ? 'sournois' : 'malin', seed: 2, gest: 'doigt', look: { x: 1, y: -0.2 }, tilt: -6 }]} />
  );
};

// ===== L4 — « Il décroche la Joconde de ses quatre crochets. »
const PD: V3 = [-0.6, 0, -3.5];
const Decroche: React.FC<ShotProps> = ({ f, cue }) => {
  const de = cue(4, 'décroche');
  const qu = cue(4, 'quatre');
  const dc = ease(f, de, de + 30);
  const c = kicks(keys(f, [{ at: 0, c: cam([0.35, 1.85, 0.9], [-0.3, 1.7, -4.4], 42, 4) }, { at: qu + 6, c: cam([0.25, 1.9, 0.3], [-0.28, 1.8, -4.4], 40, 5), dur: 22 }], 0.003), f, [{ at: qu, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="mur" decroche={dc} acts={[{ who: 'peruggia', at: PD, h: H, expr: dc > 0.5 ? 'grin' : 'sournois', seed: 2, hands: { r: { x: 110, y: -300 }, l: { x: 70, y: -250 } }, look: { x: 1, y: -0.3 }, tilt: 8 }]} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Dans un escalier, il retire le cadre, l'enveloppe dans sa blouse, et ressort. »
const PS: V3 = [0.25, 0, -0.5];
const EscalierShot: React.FC<ShotProps> = ({ f, cue }) => {
  const ca = cue(5, 'cadre');
  const en = cue(5, "l'enveloppe");
  const c = punch(keys(f, [{ at: 0, c: cam([0.4, 1.55, 2.6], [0.0, 1.15, -1.2], 46, 0) }, { at: en + 4, c: cam([0.35, 1.5, 2.1], [0.1, 1.2, -1.0], 44, -3), dur: 22 }], 0.003), f, ca, 20, 0.005);
  const wrapped = f >= en + 4;
  return (
    <AbsoluteFill>
      <Es c={c} f={f} acts={[{ who: 'peruggia', at: PS, h: H, expr: wrapped ? 'malin' : 'sournois', seed: 2, hands: TIENT, tilt: wrapped ? -6 : 6 }]}>
        {wrapped ? <Paquet c={c} at={PS} /> : <JocondeTenue c={c} at={PS} />}
      </Es>
      <Card k={pop(f, 2)} text="ESCALIER DE SERVICE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Sortie: React.FC<ShotProps> = ({ f, d }) => {
  const at = walkTo([0.25, 0, -0.3], [1.55, 0, 0.75], f, 0, d);
  const c = keys(f, [{ at: 0, c: cam([-0.9, 1.5, 2.3], [1.0, 1.15, 0.2], 44, 0) }, { at: d, c: cam([-0.7, 1.5, 2.2], [1.4, 1.2, 0.5], 44, -2), dur: 40 }], 0.002);
  return (
    <Es c={c} f={f} porte={ease(f, 0, 14)} cadre acts={[{ who: 'peruggia', at, h: H, expr: 'grin', seed: 2, walk: true, hands: TIENT, look: { x: 1, y: 0 } }]}>
      <Paquet c={c} at={at} />
    </Es>
  );
};

// ===== L6 — « À l'époque, c'est un beau portrait, connu des amateurs, pas du grand public. »
const Amateurs: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pu = cue(6, 'public');
  const vis = walkTo([1.6, 0, -1.6], [-1.6, 0, -1.6], f, pu - 26, d);
  const c = keys(f, [{ at: 0, c: cam([0.35, 1.75, 1.9], [0, 1.65, -4.4], 42, 0) }, { at: d, c: cam([0.25, 1.7, 1.4], [0, 1.7, -4.4], 42, 2), dur: 60 }], 0.002);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="mur" acts={[
        { who: 'amateur', at: [-0.62, 0, -3.0], h: H, expr: 'reve', seed: 4, gest: 'menton', look: { x: 1, y: -0.4 }, tilt: 8 },
        { who: 'amateur2', at: [0.66, 0, -2.8], h: H, expr: 'joie', seed: 6, gest: 'ventre', look: { x: -1, y: -0.4 }, tilt: -6 },
        ...(f >= pu - 26 ? [{ who: 'visiteur', at: vis, h: H, expr: 'blase' as const, seed: 9, walk: true, look: { x: -1, y: 0 } }] : []),
      ]} />
      <Card k={pop(f, 2)} text="EN 1911" sub="connue… des connaisseurs" y={250} rot={3} />
      <Bam k={bam(f, pu, d) * 0.8} text="BOF." x={560} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Mais le vol fait la une de tous les journaux. »
const UNES = [
  { titre: 'LE PETIT JOURNAL', une: 'LA JOCONDE A DISPARU !', at: [-0.3, 2.05, 0.1] as V3, r: 0.1, t: 0 },
  { titre: 'LE MATIN', une: 'VOLÉE AU LOUVRE !', at: [0.3, 1.45, 0.25] as V3, r: -0.09, t: 8 },
  { titre: 'DAILY NEWS', une: 'MONA LISA STOLEN !', at: [-0.22, 0.85, 0.4] as V3, r: 0.07, t: 16 },
];
const Journaux: React.FC<ShotProps> = ({ f }) => {
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.5, 3.7], [0, 1.45, 0], 42, -3) }], 0.003), f, UNES.map((u) => ({ at: u.t + 6, amp: 1.5 })));
  return (
    <St c={c} f={f}>
      {UNES.map((u, i) => {
        const k = ease(f, u.t, u.t + 7);
        if (k <= 0) return null;
        return <Journal key={i} at={[u.at[0], u.at[1] + (1 - k) * 2, u.at[2]]} rot={[0, 0, u.r + (1 - k) * 2]} s={0.95} titre={u.titre} date="23 AOÛT 1911" une={u.une} />;
      })}
    </St>
  );
};

// ===== L8 — « Le Louvre rouvre, et la foule se presse devant les quatre crochets. »
const Foule: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-3.0, 3.4, 2.8], [0.3, 1.6, -3.6], 42, -4) }, { at: d, c: cam([-2.4, 3.1, 2.0], [0.3, 1.7, -3.8], 42, -5), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="vide" trace foules={[{ ...FOULE_GRANDE, z: [-2.9, 7.5], trou: [0.3, 1.6] }]} acts={[
        { who: 'gardien', at: [0.95, 0, -3.5], h: H, expr: 'inquiet', seed: 3, gest: 'bras', tilt: -8 },
      ]} />
      <Card k={pop(f, 2)} text="LE LOUVRE ROUVRE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Crochets: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.3, 2.0, -0.9], [0, 1.95, -4.5], 40, 4), f, 0, d, 0.005);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="vide" trace />
      <Bam k={pop(f, 4) * 0.75} text="4 CROCHETS" x={540} y={1560} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Même Franz Kafka vient regarder le vide. »
const KA: V3 = [-0.3, 0, -2.95];
const Kafka: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.65, 0.1], [-0.15, 1.55, -3.6], 40, -3) }, { at: d, c: cam([0.8, 1.6, -0.25], [-0.15, 1.55, -3.6], 40, -4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="vide" trace focus={head(KA)} cInf={11} acts={[
        { who: 'kafka', at: KA, h: H, expr: 'pense', seed: 5, gest: 'menton', look: { x: -1, y: -0.4 }, tilt: 10 },
        { who: 'brod', at: [0.32, 0, -2.6], h: H, expr: 'inquiet', seed: 8, gest: 'hanches', look: { x: -1, y: -0.3 }, tilt: -6 },
      ]} />
      <Card k={pop(f, 2)} text="FRANZ KAFKA" sub="écrivain, de passage à Paris" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Pendant ce temps, la Joconde dort dans une malle, chez Peruggia. »
const MALLE: V3 = [-0.35, 0, 0.15];
const MalleShot: React.FC<ShotProps> = ({ f, cue }) => {
  const dor = cue(10, 'dort');
  const c = keys(f, [{ at: 0, c: cam([0.35, 2.35, 1.9], [-0.35, 0.15, 0.05], 50, 3) }, { at: dor + 10, c: cam([0.2, 2.2, 1.4], [-0.35, 0.12, 0.1], 46, 5), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} focus={[MALLE[0], 0.2, MALLE[2]]} cInf={12}>
        <Malle at={MALLE} open={0.75 * ease(f, dor - 10, dor + 14)} />
        <pointLight position={[MALLE[0] + 0.3, 1.5, MALLE[2] + 0.8]} intensity={5} distance={4} decay={2} color="#ffc890" />
      </Ch>
      <Card k={pop(f, 2)} text="PENDANT CE TEMPS…" sub="chez Peruggia, à Paris" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « La police vient l'interroger chez lui, et repart les mains vides. »
const Police: React.FC<ShotProps> = ({ f, cue }) => {
  const vi = cue(11, 'vides');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.1, 1.45, 2.45], [0.0, 1.15, -0.2], 54, 0) }, { at: vi, c: cam([0.08, 1.42, 2.35], [0.0, 1.18, -0.2], 52, -3), dur: 20 }], 0.003), f, [{ at: vi, amp: 1.5 }]);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'peruggia', at: [-0.36, 0, -0.45], h: H, expr: f >= vi ? 'malin' : 'grin', seed: 2, gest: 'hanches', look: { x: 1, y: 0 }, tilt: f >= vi ? -8 : 6 },
        { who: 'inspecteur', at: [0.36, 0, 0.3], h: H, expr: f >= vi ? 'blase' : 'pense', seed: 7, gest: f >= vi ? 'tete' : 'lit', look: { x: -1, y: 0 }, tilt: 6 },
      ]}>
        <Malle at={MALLE} open={0} dedans={false} />
      </Ch>
      <Bam k={bam(f, vi, 40) * 0.85} text="RIEN !" x={560} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L12 — « En fait, le tableau n'a jamais été autant regardé que depuis qu'il a disparu. »
const Regarde: React.FC<ShotProps> = ({ f, cue, d }) => {
  const di = cue(12, 'disparu');
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 4.6, 7.6], [0, 1.6, -4.5], 44, 0) }, { at: d, c: cam([0.1, 3.8, 5.2], [0, 1.8, -4.5], 42, 0), dur: 70 }], 0.002), f, di, 25, 0.005);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="vide" trace foules={[FOULE_GRANDE]} />
      <Card k={pop(f, 3)} text="EN FAIT…" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « C'est comme un téléphone perdu : tant qu'il était là, tu n'y pensais pas. »
const MO: V3 = [-0.35, 0, 0];
const Perdu: React.FC<ShotProps> = ({ f, cue }) => {
  const la = cue(13, 'là');
  const k = ease(f, la - 6, la + 4);
  const c = keys(f, [{ at: 0, c: cam([0.15, 1.5, 3.0], [0.05, 1.25, 0], 42, 3) }, { at: la, c: cam([0.1, 1.45, 2.6], [0.05, 1.3, 0], 42, 5), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'moderne', at: MO, h: H, expr: k > 0.5 ? 'joie' : 'peur', seed: 4, gest: k > 0.5 ? 'leve' : 'ventre', tilt: k > 0.5 ? 8 : -10 }]}>
        <Telephone at={[0.32, 1.6 + Math.sin(f / 10) * 0.04, 0.3]} rot={[0, -0.3 + Math.sin(f / 14) * 0.2, 0.15]} s={3.2} />
        {k > 0 && <Eclat at={[0.32, 1.6, 0.4]} s={0.8 * k} k={k} />}
      </St>
      <Card k={pop(f, 2)} text="LE TÉLÉPHONE PERDU" y={250} rot={-3} />
      <Bam k={(1 - k) * pop(f, 4) * 0.8} text="OÙ ?!" x={300} y={1150} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Deux ans plus tard, Peruggia propose la Joconde à un marchand de Florence. »
const PF: V3 = [-0.36, 0, -1.2];
const MF: V3 = [0.4, 0, -0.95];
const Florence: React.FC<ShotProps> = ({ f, cue }) => {
  const ma = cue(14, 'marchand');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.55, 2.6], [0.0, 1.3, -1.1], 46, 0) }, { at: ma, c: cam([0.05, 1.5, 2.2], [0.0, 1.3, -1.1], 46, -3), dur: 26 }], 0.003);
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} acts={[
        { who: 'peruggia2', at: PF, h: H, expr: 'grin', seed: 2, hands: TIENT, tilt: 6 },
        { who: 'marchand', at: MF, h: H, expr: f >= ma ? 'choc' : 'pense', seed: 6, gest: 'menton', look: { x: -1, y: 0 }, tilt: -8 },
      ]}>
        <JocondeTenue c={c} at={PF} />
      </Pc>
      <Card k={pop(f, 2)} text="FLORENCE" sub="décembre 1913" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Le directeur des Offices la reconnaît, et appelle la police. »
const Directeur: React.FC<ShotProps> = ({ f, cue }) => {
  const re = cue(15, 'reconnaît');
  const po = cue(15, 'police');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.5, 1.8], [0.02, 1.3, -1.1], 44, 4) }, { at: po, c: cam([0.15, 1.48, 1.6], [0.0, 1.3, -1.1], 44, 6), dur: 20 }], 0.003), f, [{ at: re, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} focus={head(MF)} cInf={12} acts={[
        { who: 'peruggia2', at: PF, h: H, expr: f >= po ? 'peur' : 'grin', seed: 2, hands: TIENT, tilt: f >= po ? -10 : 6 },
        { who: 'directeur', at: MF, h: H, expr: f >= re ? 'choc' : 'pense', seed: 8, gest: f >= po ? 'doigt' : 'menton', look: { x: -1, y: 0.2 }, tilt: -10 },
      ]}>
        <JocondeTenue c={c} at={PF} />
      </Pc>
      <Card k={pop(f, 2)} text="LE DIRECTEUR DES OFFICES" y={250} rot={3} />
      <Bam k={bam(f, re, 26) * 0.75} text="C'EST ELLE !" x={540} y={1180} rot={-6} />
      <Bam k={bam(f, po, 40) * 0.8} text="POLICE !" x={540} y={1180} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Peruggia jure qu'il voulait rendre à l'Italie un tableau volé par Napoléon. »
const JUGE: V3 = [0, BANC_Y + 0.35, -2.15];
const ACCUSE: V3 = [-0.32, 0, -0.2];
const Proces: React.FC<ShotProps> = ({ f, cue, d }) => {
  const na = cue(16, 'napoléon');
  const c = keys(f, [{ at: 0, c: cam([0.75, 1.15, 3.0], [-0.05, 1.6, -1.8], 46, 0) }, { at: d, c: cam([0.65, 1.1, 2.6], [-0.1, 1.6, -1.8], 46, 3), dur: 60 }], 0.002);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        { who: 'juge', at: JUGE, h: H, expr: f >= na ? 'blase' : 'pense', seed: 6, gest: 'lit', tilt: -6 },
        { who: 'peruggia2', at: ACCUSE, h: H, expr: 'reve', seed: 2, gest: 'ventre', tilt: 12 },
      ]} />
      <Card k={pop(f, 2)} text="LE PROCÈS" sub="Florence, 1914" y={250} rot={-3} />
      <Bam k={bam(f, na, d) * 0.6} text="POUR L'ITALIE !" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Problème : c'est Léonard de Vinci lui-même qui l'avait emporté en France. »
const LE: V3 = [-0.1, 0, 0];
const Leonard: React.FC<ShotProps> = ({ f, cue }) => {
  const fr = cue(17, 'france');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.5, 2.9], [0, 1.3, 0], 44, -4) }, { at: fr, c: cam([0.15, 1.45, 2.5], [0, 1.3, 0], 44, -6), dur: 24 }], 0.003), f, [{ at: 2, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'leonard', at: LE, h: H, expr: f >= fr ? 'malin' : 'neutre', seed: 3, hands: TIENT, tilt: f >= fr ? -8 : 4 }]}>
        <JocondeTenue c={c} at={LE} s={0.46} />
      </St>
      <Card k={pop(f, 1)} text="LÉONARD DE VINCI" sub="l'apporte en France vers 1516" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Bonne nouvelle : la Joconde revient au Louvre. »
const Retour: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.7, 1.8], [0, 1.75, -4.5], 42, 0) }, { at: d, c: cam([0.2, 1.75, 1.1], [0, 1.8, -4.5], 42, 3), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="mur" acts={[
        { who: 'gardien', at: [-0.95, 0, -3.3], h: H, expr: 'joie', seed: 3, gest: 'leve', tilt: 8 },
        { who: 'gardien2', at: [0.95, 0, -3.3], h: H, expr: 'joie', seed: 5, gest: 'bras', tilt: -8 },
      ]} />
      <Card k={pop(f, 2)} text="JANVIER 1914" sub="retour au Louvre" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Mauvaise nouvelle, pour les gardiens : la foule aussi. »
const Ruee: React.FC<ShotProps> = ({ f, cue, d }) => {
  const fo = cue(19, 'foule');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.15, 1.85, -4.1], [0.2, 1.4, 2.0], 52, 3) }, { at: d, c: cam([0.1, 1.8, -3.9], [0.2, 1.4, 2.0], 52, 5), dur: 40 }], 0.003), f, [{ at: fo, amp: 2.5 }]);
  const dz = 3.2 * (1 - ease(f, fo - 14, fo + 18));
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="mur" foules={[{ z: [-0.3 + dz, 7.5 + dz], x: [-6.4, 6.4], seed: 14 }]} acts={[
        { who: 'gardien', at: [0.15, 0, -1.1], h: H, expr: f >= fo ? 'peur' : 'inquiet', seed: 3, gest: 'bras', tilt: f >= fo ? 12 : -4 },
      ]} />
      <Bam k={bam(f, fo + 2, d) * 0.6} text="AU SECOURS !" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Un siècle plus tard, la file d'attente est toujours là. »
const Aujourdhui: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.5, 2.7, 4.6], [0, 1.9, -4.5], 40, 0) }, { at: d, c: cam([0.4, 2.6, 3.6], [0, 1.95, -4.5], 40, -3), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Ga c={c} f={f} joconde="vitre" cordon foules={[FOULE_AUJ]} />
      <Card k={pop(f, 2)} text="AUJOURD'HUI" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Telephones: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.6, 2.35, 0.9], [0, 1.95, -4.5], 40, 4) }, { at: d, c: cam([0.5, 2.3, 0.3], [0, 1.95, -4.5], 40, 5), dur: 40 }], 0.003);
  return <Ga c={c} f={f} joconde="vitre" cordon focus={JOC_V} cInf={11} foules={[{ z: [-2.3, -0.4], x: [-1.8, 1.8], seed: 21, moderne: true, pas: 0.55 }]} />;
};

// ===== L21 — « Elle a commencé devant un mur vide. »
const Fin: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.95, 1.6], [0, 1.95, -4.5], 42, 0) }, { at: d, c: cam([0.05, 1.95, -1.4], [0, 1.95, -4.5], 40, 0), dur: d }], 0.002);
  return <Ga c={c} f={f} joconde="vide" trace />;
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, star: Star, louvre: Louvre, entre: Entre, blouse: Blouse, decroche: Decroche,
  escalier: EscalierShot, sortie: Sortie, amateurs: Amateurs, journaux: Journaux, foule: Foule, crochets: Crochets, kafka: Kafka,
  malle: MalleShot, police: Police, regarde: Regarde, perdu: Perdu, florence: Florence, directeur: Directeur, proces: Proces,
  leonard: Leonard, retour: Retour, ruee: Ruee, aujourdhui: Aujourdhui, telephones: Telephones, fin: Fin,
};
