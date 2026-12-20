import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Piece } from '../hasard3/objets';
import { Studio } from '../loto3/Decors';
import { Mer } from '../lustig3/Decors';
import { Horloge } from '../reveil3/objets';
import { COUCHE, Chambre } from '../reveil3/Decors';
import { vagues } from '../huile3/Decors';
import { LOOKS } from './cast';
import { Atelier, AtelierKind, BERGE_Z, Fleuve, FleuveProps, Fond, GUE_Y, PLATEAU, SCIE_Z } from './Decors';
import { Barque, Barre, Bouton, HOLE_RADIUS, Moule, N_HOLES, Nuage, PLASTIQUES, Tirelire, Valve, holeAt } from './objets';

// Épisode 24 en 3D : « La ville construite autour d'un bouton » (Muscatine, Iowa ; John Boepple). Style v2 (comme tickets3).
// Gabarit « la ruée et la facture » : une fortune qui monte au compteur, puis l'addition (le fleuve vidé, le plastique),
// payée à la fin par le fondateur lui-même. Lieux : le fond du fleuve, le Mississippi et la rive de Muscatine (sauvage,
// avec la cabane de 1891, puis la ville des usines), l'atelier (Hambourg, 1891, usine, station fédérale), l'océan de
// nuit (lustig3), la chambre (reveil3) et le studio des schémas (loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const W_FL = vagues({ swell: 0.05, chop: 0.04, lamSwell: [8, 16], lamChop: [1.5, 4], dir: 0.3, seed: 3, ecume: 0.15, vitesse: 0.6 });
const Fl: React.FC<SceneP & Omit<FleuveProps, 'frame' | 'W'>> = ({ c, f, focus, cInf, acts = [], children, ...r }) => (
  <Scene3D cam={c} post={v2(r.soir ? 'dore' : 'jour', c, focus, cInf)} env={0.3}>
    <Fleuve frame={f} W={W_FL} center={[c.pos[0], c.pos[2] - 20]} {...r} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Fd: React.FC<SceneP & { densite?: number; vides?: number }> = ({ c, f, focus, cInf, acts = [], children, densite, vides }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.2}>
    <Fond frame={f} densite={densite} vides={vides}>{children}</Fond>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const At: React.FC<SceneP & { kind: AtelierKind; scie?: number }> = ({ c, f, focus, cInf, acts = [], children, kind, scie }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.25}>
    <Atelier frame={f} kind={kind} scie={scie} />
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
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const MAIN = { x: 70, y: -250 }; // main droite tendue devant la poitrine (objet montré)

// Valve tenue dans la main droite d'un personnage, tournée vers la caméra (creux visible)
const ValveTenue: React.FC<{ c: CamSpec; at: V3; s?: number; trous?: number; hand?: { x: number; y: number } }> = ({ c, at, s = 0.3, trous = 0, hand = MAIN }) => {
  const p = onBoard(at, c, hand.x, hand.y - 20, 0.14);
  return <Valve at={p} rot={[1.1, faceCam(c, p), 0]} s={s} trous={trous} />;
};

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 108, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>DES BOUTONS</div>
    <div style={{ fontWeight: 1000, fontSize: 84, lineHeight: 1.05, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>ONT VIDÉ UN FLEUVE</div>
  </div>
);
// Grand compteur (plan du milliard et demi)
const Compteur: React.FC<{ n: number; k: number }> = ({ n, k }) => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '14px 36px 10px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.0, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ')}</div>
    <div style={{ fontWeight: 900, fontSize: 46, color: '#B0322A' }}>boutons par an</div>
  </div>
);

// La coquille percée du début et de la fin (fond du fleuve)
const HV: V3 = [0, 0.075, -1.6];
const HeroValve: React.FC = () => (
  <group>
    <Valve at={HV} rot={[0.12, 0.35, -0.05]} s={0.7} trous={N_HOLES} />
    <Bouton at={[0.42, 0.02, -1.25]} rot={[0.05, 0, 0.1]} r={0.045} />
    <Bouton at={[-0.38, 0.02, -1.05]} rot={[-0.1, 0, 0.05]} r={0.045} />
    <Bouton at={[0.2, 0.02, -0.95]} rot={[0, 0, -0.08]} r={0.045} />
  </group>
);

// ===== L0 — « Des boutons de chemise ont vidé le Mississippi. »
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const vi = cue(0, 'vidé');
  const c = keys(f, [{ at: 0, c: cam([0.45, 0.95, 0.15], [0.02, 0.05, -1.55], 38, -3) }, { at: vi + 6, c: cam([0.2, 0.8, -0.35], [0, 0.05, -1.6], 36, -4), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <Fd c={c} f={f} densite={0} vides={12} focus={HV} cInf={11}><HeroValve /></Fd>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Une ville entière s'est bâtie autour, et son fondateur l'a payé cher. »
const BATEAUX: V3[] = [[-7, 0, 1], [6, 0, -2.5], [14, 0, 4]];
const PromesseShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-3, 2.4, 16], [0, 8.5, -25], 48, 2) }, { at: d, c: cam([-1.5, 2.8, 12.5], [0, 8.5, -25], 46, 3), dur: 60 }], 0.002);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={2} bateaux={BATEAUX} />
      <Promesse />
    </AbsoluteFill>
  );
};
const BQ: V3 = [1.6, 1.0, BERGE_Z - 1.4];
const Fondateur: React.FC<ShotProps> = ({ f, cue }) => {
  const ch = cue(1, 'cher');
  const c = kicks(keys(f, [{ at: 0, c: cam([2.1, 2.05, BQ[2] + 4.6], [1.6, 2.0, BQ[2]], 40, -3) }, { at: ch + 4, c: cam([1.9, 2.0, BQ[2] + 3.9], [1.6, 2.05, BQ[2]], 38, -5), dur: 22 }], 0.003), f, [{ at: ch, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={2} focus={BQ} cInf={12} acts={[{ who: 'boepple', at: BQ, h: H, expr: f >= ch ? 'inquiet' : 'pense', seed: 2, gest: 'menton', tilt: f >= ch ? 8 : -4 }]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Près de Hambourg, John Boepple fabrique des boutons en nacre, jusqu'à ce qu'une taxe le ruine. »
const BH: V3 = [-1.3, 0, -0.75];
const Hambourg: React.FC<ShotProps> = ({ f, cue, d }) => {
  const na = cue(2, 'nacre');
  const c = keys(f, [{ at: 0, c: cam([-0.2, 1.55, 2.6], [-1.55, 1.15, -1.1], 40, 0) }, { at: d, c: cam([-0.5, 1.5, 2.1], [-1.6, 1.15, -1.1], 40, 0), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="hambourg" acts={[{ who: 'boepple', at: BH, h: H, expr: f >= na ? 'joie' : 'pense', seed: 2, hands: { r: MAIN, l: { x: -60, y: -166 } }, tilt: 4 }]}>
        <ValveTenue c={c} at={BH} s={0.32} />
      </At>
      <Card k={pop(f, 2)} text="HAMBOURG" sub="années 1880" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Taxe: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ru = cue(2, 'ruine');
  const c = kicks(punch(cam([-0.6, 1.55, 2.6], [-1.0, 1.3, -0.6], 42, 4), f, 0, d, 0.005), f, [{ at: ru, amp: 3 }]);
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="hambourg" acts={[
        { who: 'boepple', at: BH, h: H, expr: f >= ru ? 'peur' : 'choc', seed: 2, gest: 'tete', tilt: -8 },
        { who: 'douanier', at: [-0.6, 0, -0.2], h: H, expr: 'malin', seed: 7, gest: 'doigt', tilt: 6 },
      ]} />
      <Card k={pop(f, 2)} text="TAXE SUR LA NACRE" y={250} rot={3} />
      <Bam k={bam(f, ru, d)} text="RUINÉ !" x={520} y={1100} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Il part en Amérique avec un seul indice : un coquillage venu d'une rivière, à l'ouest de Chicago. »
const Part: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-40, 9, 22], [0, 9, -60], 40, 0) }, { at: d, c: cam([-30, 8, 14], [0, 9, -60], 38, 3), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('nuit', c)} env={0.15}>
        <Mer frame={f} navire />
      </Scene3D>
      <Card k={pop(f, 2)} text="CAP SUR L'AMÉRIQUE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const SOCLE: V3 = [0.32, 0, -0.2];
const Socle: React.FC<{ glow?: number }> = () => (
  <group>
    <mesh position={[SOCLE[0], 0.5, SOCLE[2]]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.24, 1.0, 20]} /><meshStandardMaterial color="#E8E0D0" roughness={0.6} /></mesh>
    <Valve at={[SOCLE[0], 1.0 + 0.05, SOCLE[2]]} rot={[0.5, 0.2, 0]} s={0.36} />
    <spotLight position={[SOCLE[0] + 0.4, 3.2, SOCLE[2] + 1.2]} angle={0.35} penumbra={0.6} intensity={30} distance={8} color="#fff0d8" />
  </group>
);
const BI: V3 = [-0.22, 0, -0.45];
const Indice: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ch = cue(3, 'chicago');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.45, 2.7], [0.05, 1.15, -0.3], 40, -3) }, { at: d, c: cam([0.12, 1.4, 2.3], [0.06, 1.12, -0.3], 40, -4), dur: 60 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'boepple2', at: BI, h: H, expr: f >= ch ? 'malin' : 'pense', seed: 4, gest: 'menton', look: { x: 1, y: 0.3 }, tilt: 6 }]}><Socle /></St>
      <Card k={pop(f, 1)} text="UN SEUL INDICE" y={250} rot={-3} />
      <Card k={pop(f, ch - 4) * 0.9} text="UNE RIVIÈRE" sub="à l'ouest de Chicago" y={1030} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Pendant des années, il fouille les rivières. »
const BG: V3 = [0.3, GUE_Y, -5.2];
const Fouille: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.4, 1.25, -1.2], [0.3, 0.85, -5.4], 40, 3) }, { at: d, c: cam([1.0, 1.2, -1.9], [0.3, 0.85, -5.4], 38, 5), dur: 50 }], 0.003);
  const plonge = Math.sin(f / 9) > 0.3;
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={0} acts={[{ who: 'boepple2', at: BG, h: H, expr: plonge ? 'pense' : 'inquiet', seed: 4, lean: plonge ? 14 : 4, hands: plonge ? { r: { x: 60, y: -60 }, l: { x: -50, y: -70 } } : { r: { x: 70, y: -160 }, l: { x: -60, y: -166 } }, look: { x: 0, y: 1 } }]} />
      <Card k={pop(f, 2)} text="DES ANNÉES" sub="de rivière en rivière" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Jusqu'à Muscatine, dans l'Iowa : le fond du Mississippi y est tapissé de moules. »
const Muscatine: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-4, 2.0, 12], [2, 5, -30], 44, 0) }, { at: d, c: cam([-2.5, 2.2, 9.5], [2, 5, -30], 42, 0), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={0} soir />
      <Card k={pop(f, 2)} text="MUSCATINE" sub="Iowa" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Banc: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mo = cue(5, 'moules');
  const c = keys(f, [{ at: 0, c: cam([-1.2, 1.1, 2.0], [0, 0.0, -4], 40, 3) }, { at: d, c: cam([0.6, 0.75, -0.2], [0, 0.0, -4.5], 40, -3), dur: 70 }], 0.002);
  return (
    <AbsoluteFill>
      <Fd c={c} f={f} densite={1} />
      <Card k={pop(f, mo - 4)} text="TAPISSÉ DE MOULES" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L6 — « En 1891, il ouvre un atelier d'une seule pièce. »
const Cabane: React.FC<ShotProps> = ({ f, d }) => {
  const cb = BERGE_Z - 5;
  const c = keys(f, [{ at: 0, c: cam([3.4, 2.4, -0.5], [1.5, 2.6, cb], 40, 0) }, { at: d, c: cam([2.6, 2.4, -2.0], [1.5, 2.6, cb], 40, 0), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={1} />
      <Card k={pop(f, 2)} text="1891" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const BA: V3 = [-0.85, 0, -0.85];
const AtelierShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const se = cue(6, 'seule');
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.6, 2.7], [-0.35, 1.3, -1.3], 40, 0) }, { at: se + 4, c: cam([0.2, 1.55, 2.2], [-0.4, 1.3, -1.3], 40, 4), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="atelier" scie={(Math.sin(f / 5) + 1) / 2} acts={[{ who: 'boepple', at: BA, h: H, expr: f >= se ? 'grin' : 'joie', seed: 2, gest: 'hanches', tilt: f >= se ? -8 : 2 }]} />
      <Card k={pop(f, se - 4)} text="UNE SEULE PIÈCE" y={250} rot={3} />
      {d > 0 && null}
    </AbsoluteFill>
  );
};

// ===== L7 — « Une scie découpe des petits ronds dans les coquilles, puis on les perce. »
const SAW: V3 = [0, PLATEAU, SCIE_Z + 0.04];
const VS = 0.6;
const CYC = 16;
const ScieShot: React.FC<ShotProps> = ({ f, cue }) => {
  const ro = cue(7, 'ronds');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.5, 1.32, SCIE_Z + 0.95], [0, 0.98, SCIE_Z + 0.02], 38, 4) }, { at: ro + 4, c: cam([0.38, 1.25, SCIE_Z + 0.75], [0, 0.97, SCIE_Z + 0.02], 36, 5), dur: 24 }], 0.003), f, [{ at: ro, amp: 1 }]);
  const k = Math.min(N_HOLES - 1, Math.floor(f / CYC)); // trou en cours
  const ph = (f % CYC) / CYC; // 0 → 1 : descente, coupe, remontée
  const t = ph < 0.45 ? ph / 0.45 : ph < 0.6 ? 1 : 1 - (ph - 0.6) / 0.4;
  const done = k + (ph >= 0.6 ? 1 : 0); // trous déjà percés
  // la valve glisse pour mettre le trou k sous la scie
  const h = holeAt(k);
  const prev = holeAt(Math.max(0, k - 1));
  const slide = ph < 0.2 && k > 0 ? ph / 0.2 : 1;
  const hx = prev[0] + (h[0] - prev[0]) * slide, hz = prev[2] + (h[2] - prev[2]) * slide;
  const vp: V3 = [SAW[0] - hx * VS, PLATEAU + 0.11 * VS + 0.012, SAW[2] - hz * VS];
  // rond qui saute vers le bac
  const r = HOLE_RADIUS * VS;
  const pj = ph >= 0.6 ? (ph - 0.6) / 0.4 : -1;
  const rond: V3 = mix([SAW[0], PLATEAU + 0.06, SAW[2]], [0.32, PLATEAU + 0.14, SCIE_Z + 0.12], Math.max(0, pj));
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="atelier" scie={t} focus={SAW} cInf={13}>
        <Valve at={vp} s={VS} trous={done} cut={ph >= 0.35 && ph < 0.6} />
        {pj >= 0 && <Bouton at={[rond[0], rond[1] + Math.sin(pj * Math.PI) * 0.12, rond[2]]} rot={[pj * 4, 0, pj * 2]} r={r} trous={false} />}
      </At>
      <Card k={pop(f, ro - 3)} text="DES PETITS RONDS" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Perce: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pe = cue(7, 'perce');
  const c = kicks(punch(cam([0, 1.15, 1.5], [0, 1.1, 0], 40, -4), f, 0, d, 0.006), f, [{ at: pe, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <group position={[0, 1.1, 0]} rotation={[0, Math.sin(f / 14) * 0.5, 0]}>
          <Bouton at={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} r={0.36} trous={f >= pe} />
        </group>
        <spotLight position={[1, 3, 3]} angle={0.4} penumbra={0.6} intensity={30} distance={8} color="#fff0d8" />
      </St>
      <Bam k={bam(f, pe, d)} text="+ 4 TROUS" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Dix ans plus tard, Muscatine est la capitale mondiale du bouton de nacre. »
const Ville: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([6, 3.0, 18], [-2, 9, -25], 46, -3) }, { at: d, c: cam([3, 3.2, 14], [-2, 9, -25], 44, -4), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={2} bateaux={BATEAUX} />
      <Card k={pop(f, 2)} text="DIX ANS PLUS TARD" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Usine: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.9, 5.4], [0, 1.25, -1.3], 44, 0) }, { at: d, c: cam([0.1, 1.85, 4.6], [0, 1.25, -1.3], 42, 3), dur: 50 }], 0.003);
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="usine" acts={[
        { who: 'ouvrier', at: [-1.55, 0, -0.95], h: H, expr: 'neutre', seed: 3, gest: 'clavier' },
        { who: 'ouvriere', at: [0.62, 0, -0.95], h: H, expr: 'joie', seed: 5, gest: 'clavier' },
        { who: 'ouvriere2', at: [2.85, 0, -0.95], h: H, expr: 'pense', seed: 6, gest: 'clavier' },
      ]} />
      <Card k={pop(f, 1)} text="CAPITALE MONDIALE" sub="du bouton de nacre" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Au sommet, un milliard et demi de boutons par an. »
const BTN = Array.from({ length: 70 }, (_, i) => ({ x: Math.sin(i * 12.9898) * 1.1, z: Math.cos(i * 78.233) * 0.5 - 0.2, t: i * 0.9, ry: i * 1.7 }));
const CompteurShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const de = cue(9, 'demi');
  const n = 1.5e9 * Math.min(1, Math.pow(lin(f, 2, de + 4), 0.6));
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.6, 3.6], [0, 0.9, -0.2], 42, 3) }, { at: d, c: cam([0.2, 1.45, 2.9], [0, 0.8, -0.2], 40, 5), dur: 50 }], 0.003), f, [{ at: de, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {BTN.map((b, i) => {
          if (f < b.t) return null;
          const tt = (f - b.t) / 30;
          const y = Math.max(0.03 + (i % 5) * 0.02, 2.6 - 4.9 * tt * tt);
          return <Bouton key={i} at={[b.x, y, b.z]} rot={[y > 0.15 ? tt * 6 : 0, b.ry, y > 0.15 ? tt * 3 : 0]} r={0.07} />;
        })}
        <spotLight position={[0.5, 4, 2.5]} angle={0.5} penumbra={0.6} intensity={30} distance={10} color="#fff0d8" />
      </St>
      <Compteur n={n} k={pop(f, 0)} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Mais chaque bouton se paie en moules. »
const BARQUE: V3 = [0, 0, -3.2];
const MoulesShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mo = cue(10, 'moules');
  const c = kicks(keys(f, [{ at: 0, c: cam([1.4, 1.7, 1.4], [-0.5, 1.4, -3.2], 42, -4) }, { at: d, c: cam([1.1, 1.65, 0.9], [-0.5, 1.4, -3.2], 40, -5), dur: 40 }], 0.003), f, [{ at: mo, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={2} tas={false} acts={[{ who: 'pecheur', at: [-0.9, 0.34, -3.2], h: H, expr: f >= mo ? 'grin' : 'joie', seed: 8, gest: 'bras' }]}>
        <Barque at={BARQUE} f={f} prises={0.85} />
      </Fl>
      <Card k={pop(f, mo - 4)} text="1 BOUTON = DES MOULES" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « Vers 1900, autour de la ville, le fleuve est presque vide. »
const Vide: React.FC<ShotProps> = ({ f, cue, d }) => {
  const vi = cue(11, 'vide');
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.4, 1.0, 1.4], [0, 0.15, -3], 40, 3) }, { at: d, c: cam([-0.1, 0.85, 0.7], [0, 0.15, -3], 38, 4), dur: 60 }], 0.003), f, [{ at: vi, amp: 2 }]);
  const bx = -3.5 + f * 0.05;
  return (
    <AbsoluteFill>
      <Fd c={c} f={f} densite={0.03} vides={14}>
        <Barre at={[bx, 1.05, -2.6]} L={3.4} lignes={11} prises={0} drop={0.85} f={f} />
      </Fd>
      <Card k={pop(f, 2)} text="VERS 1900" y={250} rot={-3} />
      <Bam k={bam(f, vi, d)} text="VIDE." x={540} y={1100} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L12 — « En fait, on pêchait les moules plus vite qu'elles ne grandissaient. »
const EnFait: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pl = cue(12, 'plus'), gr = cue(12, 'grandissaient');
  const c = keys(f, [{ at: 0, c: cam([0, 1.5, 4.0], [0, 1.05, -0.2], 42, 0) }, { at: d, c: cam([0.1, 1.45, 3.4], [0, 1.05, -0.2], 40, 3), dur: 50 }], 0.003);
  const reste = Math.max(0, 10 - Math.floor(lin(f, pl - 6, pl + 18) * 10));
  const grow = 0.25 + 0.35 * lin(f, 0, d);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'pecheur2', at: [-0.45, 0, -0.7], h: H, expr: f >= pl ? 'grin' : 'malin', seed: 9, gest: 'bras' }]}>
        {Array.from({ length: reste }, (_, i) => <Moule key={i} at={[-0.1 + (i % 4) * 0.1, 0.05 + Math.floor(i / 4) * 0.08, 0.25]} rot={[0, i, 0.2]} s={0.55} />)}
        <mesh position={[0.45, 0.45, 0.1]} castShadow><cylinderGeometry args={[0.16, 0.2, 0.9, 20]} /><meshStandardMaterial color="#E8E0D0" roughness={0.6} /></mesh>
        <Moule at={[0.45, 0.92, 0.1]} rot={[0, 0.5, 0.25]} s={grow * 1.2} />
        <Horloge at={[0.45, 1.75, -0.4]} r={0.28} h={(f / 3) % 12} m={(f * 4) % 60} on={0} />
        <spotLight position={[0.5, 4, 2.5]} angle={0.5} penumbra={0.6} intensity={30} distance={10} color="#fff0d8" />
      </St>
      <Card k={pop(f, 1)} text="EN FAIT…" y={250} rot={-3} />
      <Card k={pop(f, gr - 4) * 0.9} text="PÊCHE > POUSSE" y={1010} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « C'est comme vider sa tirelire tous les jours, sans rien y remettre. »
const TirelireShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const re = cue(13, 'remettre');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.3, 3.4], [0, 0.95, 0], 40, 3) }, { at: d, c: cam([0.15, 1.25, 2.9], [0, 0.95, 0], 40, 5), dur: 50 }], 0.003);
  const shake = Math.sin(f / 1.6) * 0.12;
  const coins = Array.from({ length: 9 }, (_, i) => ({ t0: 4 + i * 6, x: (i % 3 - 1) * 0.15 }));
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Tirelire at={[0, 1.4, 0]} rz={Math.PI + shake} s={0.9} />
        {coins.map((p, i) => {
          if (f < p.t0) return null;
          const tt = (f - p.t0) / 30;
          const y = Math.max(0.04 + i * 0.012, 1.1 - 4.9 * tt * tt);
          return <Piece key={i} at={[p.x + Math.sin(i * 3) * 0.1, y, Math.cos(i * 2) * 0.1]} t="P" r={0.07} gold spin={y > 0.1 ? tt * 8 : 0} />;
        })}
        <spotLight position={[0.5, 4, 2.5]} angle={0.5} penumbra={0.6} intensity={30} distance={10} color="#fff0d8" />
      </St>
      <Card k={pop(f, 1)} text="TOUS LES JOURS" y={250} rot={-3} />
      <Bam k={bam(f, re, d)} text="0 €" x={560} y={1120} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Puis le plastique arrive : moins cher, et inépuisable. »
const PL = Array.from({ length: 90 }, (_, i) => ({ x: Math.sin(i * 12.9898) * 1.0, z: Math.cos(i * 78.233) * 0.5, t: i * 0.6, ry: i * 1.3, c: PLASTIQUES[i % PLASTIQUES.length] }));
const Plastique: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pl = cue(14, 'plastique'), mo = cue(14, 'moins');
  const c = kicks(punch(cam([0, 1.3, 2.6], [0, 0.55, 0], 42, -4), f, 0, d, 0.005), f, [{ at: pl, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Bouton at={[0, 0.05, 0.2]} r={0.16} />
        {PL.map((b, i) => {
          if (f < pl - 6 + b.t) return null;
          const tt = (f - (pl - 6 + b.t)) / 30;
          const y = Math.max(0.05 + (i % 6) * 0.025, 2.4 - 4.9 * tt * tt);
          return <Bouton key={i} at={[b.x, y, b.z]} rot={[y > 0.2 ? tt * 5 : 0.1, b.ry, y > 0.2 ? tt * 3 : 0]} r={0.1} couleur={b.c} />;
        })}
        <spotLight position={[0.5, 4, 2.5]} angle={0.5} penumbra={0.6} intensity={30} distance={10} color="#fff0d8" />
      </St>
      <Bam k={bam(f, pl, 20)} text="PLASTIQUE !" x={540} y={1080} rot={-5} />
      <Card k={pop(f, mo - 3)} text="MOINS CHER" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Fermees: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([2, 3.0, 15], [-2, 8, -25], 46, 0) }, { at: d, c: cam([1, 3.0, 12], [-2, 8, -25], 44, 0), dur: 50 }], 0.002);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={2} eteinte soir />
      <Card k={pop(f, 2)} text="FIN DE LA NACRE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Et Boepple ? »
const EtBoepple: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([-0.6, 1.55, 1.2], [-0.85, 1.4, -0.85], 42, 4), f, 0, d, 0.008);
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="atelier" focus={BA} cInf={13} acts={[{ who: 'boepple', at: BA, h: H, expr: 'inquiet', seed: 2, tilt: 10, look: { x: 0.4, y: 0 } }]} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Chassé de son usine par ses associés, il finit par aider l'État à repeupler les moules. »
const B0: V3 = [0.0, 0, 0.0];
const B1: V3 = [-1.9, 0, 0.4];
const Chasse: React.FC<ShotProps> = ({ f, cue, d }) => {
  const as = cue(16, 'associés');
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.65, 5.4], [-0.2, 1.3, -0.5], 44, 0) }, { at: d, c: cam([-0.2, 1.6, 4.9], [-0.5, 1.3, -0.5], 44, -3), dur: 40 }], 0.003);
  const at = mix(B0, B1, lin(f, as, d + 10));
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="usine" acts={[
        { who: 'boepple', at, h: H, expr: f >= as ? 'gene' : 'choc', seed: 2, walk: f >= as, tilt: -6 },
        { who: 'associe', at: [0.85, 0, -0.7], h: H, expr: 'colere', seed: 11, gest: 'montreG', tilt: 5 },
        { who: 'associe2', at: [1.3, 0, -1.4], h: H, expr: 'malin', seed: 12, gest: 'hanches' },
      ]} />
      <Card k={pop(f, 2)} text="CHASSÉ !" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const BS: V3 = [-1.05, 0, -0.75];
const Station: React.FC<ShotProps> = ({ f, cue, d }) => {
  const re = cue(16, 'repeupler');
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.7, 3.0], [-0.6, 1.25, -1.4], 42, 0) }, { at: d, c: cam([0.2, 1.65, 2.4], [-0.6, 1.25, -1.4], 40, 3), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="station" acts={[{ who: 'boepple3', at: BS, h: H, expr: 'pense', seed: 3, gest: 'explique', tilt: 4 }]} />
      <Card k={pop(f, re - 3)} text="REPEUPLER LES MOULES" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Bonne nouvelle : personne ne les connaît mieux que lui. »
const Bonne: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mi = cue(17, 'mieux');
  const c = kicks(punch(cam([-0.75, 1.55, 1.15], [-1.0, 1.35, -0.75], 42, -4), f, 0, d, 0.005), f, [{ at: mi, amp: 1 }]);
  return (
    <AbsoluteFill>
      <At c={c} f={f} kind="station" focus={BS} cInf={13} acts={[{ who: 'boepple3', at: BS, h: H, expr: f >= mi ? 'grin' : 'joie', seed: 3, hands: { r: MAIN, l: { x: -60, y: -166 } }, tilt: -6 }]}>
        <ValveTenue c={c} at={BS} s={0.3} />
      </At>
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Mauvaise nouvelle : en 1911, dans une rivière, il marche sur une coquille et se coupe le pied. »
const BM0: V3 = [-0.6, GUE_Y, -5.6];
const BM1: V3 = [0.4, GUE_Y, -4.9];
const Mauvaise: React.FC<ShotProps> = ({ f, cue, d }) => {
  const an = cue(18, '1911');
  const c = keys(f, [{ at: 0, c: cam([1.4, 1.3, -1.4], [0.0, 0.9, -5.4], 40, -3) }, { at: d, c: cam([1.1, 1.25, -2.0], [0.2, 0.9, -5.2], 40, -4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={0} acts={[{ who: 'boepple3', at: mix(BM0, BM1, lin(f, 0, d)), h: H, expr: 'neutre', seed: 3, walk: true, look: { x: 0.3, y: 0.6 } }]} />
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Card k={pop(f, an - 3) * 0.9} text="INDIANA, 1911" y={460} rot={-3} />
    </AbsoluteFill>
  );
};
const PV: V3 = [0.05, 0.06, -1.5];
const Pied: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.35, 0.6, -0.55], [0.02, 0.08, -1.5], 40, 4), f, 0, d, 0.007);
  return (
    <AbsoluteFill>
      <Fd c={c} f={f} densite={0.25} focus={PV} cInf={12}>
        <Valve at={PV} rot={[0.35, 0.8, 0.15]} s={0.55} trous={4} />
        <Nuage at={[PV[0] + 0.05, PV[1] + 0.12, PV[2]]} k={lin(f, d * 0.4, d)} />
      </Fd>
    </AbsoluteFill>
  );
};
const Aie: React.FC<ShotProps> = ({ f, cue, d }) => {
  const co = cue(18, 'coupe');
  const c = kicks(punch(cam([0.8, 1.15, -2.7], [0.4, 1.05, -4.9], 40, -5), f, 0, d, 0.006), f, [{ at: co + 2, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Fl c={c} f={f} ville={0} focus={BM1} cInf={11} acts={[{ who: 'boepple3', at: BM1, h: H, expr: 'choc', seed: 3, gest: 'leve', tilt: 10, lean: -6 }]} />
      <Bam k={bam(f, co, d)} text="AÏE !" x={540} y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L19 — « L'infection l'emporte quelques mois plus tard. »
const Infection: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.05, 1.6, 2.3], [-0.4, 0.95, -1.3], 48, -3), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('interieur', c)} env={0.3}>
        <Chambre frame={f} jour />
        <Cast acts={[{ who: 'boepple4', at: COUCHE, h: H, lean: 90, face: 0, shadow: false, expr: 'endormi', seed: 2, hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } }, tilt: Math.sin(f / 14) * 2 }]} f={f} looks={LOOKS} />
      </Scene3D>
      <Card k={pop(f, 2)} text="JANVIER 1912" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Il avait traversé l'océan pour un coquillage. »
const Ocean: React.FC<ShotProps> = ({ f, cue, d }) => {
  const co = cue(20, 'coquillage');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.4, 2.5], [0.05, 1.15, -0.3], 40, -4) }, { at: co + 4, c: cam([0.15, 1.3, 1.9], [0.12, 1.1, -0.3], 38, -5), dur: 26 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[SOCLE[0], 1.05, SOCLE[2]]} cInf={12} acts={[{ who: 'boepple2', at: BI, h: H, expr: 'reve', seed: 4, look: { x: 1, y: 0.3 }, tilt: 8 }]}><Socle /></St>
      <Card k={pop(f, co - 3)} text="POUR UN COQUILLAGE" y={250} rot={-3} />
      {d > 0 && null}
    </AbsoluteFill>
  );
};

// ===== L21 — « C'est un coquillage qui l'a tué. »
const Fin: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.2, 0.8, -0.35], [0, 0.05, -1.6], 36, -4), f, 0, d, 0.009);
  return (
    <AbsoluteFill>
      <Fd c={c} f={f} densite={0} vides={12} focus={HV} cInf={11}><HeroValve /></Fd>
      <AbsoluteFill style={{ background: '#000', opacity: interpolate(f, [d - 8, d], [0, 0.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, fondateur: Fondateur, hambourg: Hambourg, taxe: Taxe, part: Part, indice: Indice,
  fouille: Fouille, muscatine: Muscatine, banc: Banc, cabane: Cabane, atelier: AtelierShot, scie: ScieShot, perce: Perce,
  ville: Ville, usine: Usine, compteur: CompteurShot, moules: MoulesShot, vide: Vide, enfait: EnFait, tirelire: TirelireShot,
  plastique: Plastique, fermees: Fermees, etboepple: EtBoepple, chasse: Chasse, station: Station, bonne: Bonne,
  mauvaise: Mauvaise, pied: Pied, aie: Aie, infection: Infection, ocean: Ocean, fin: Fin,
};
