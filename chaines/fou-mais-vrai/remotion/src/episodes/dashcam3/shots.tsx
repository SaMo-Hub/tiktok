import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, interpolate } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam as Bam0, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Studio, Salle, BANC_Y } from '../loto3/Decors';
import { Label } from '../hasard3/objets';
import { canvasTex } from '../hasard3/Decors';
import { LOOKS } from './cast';
import { Meteore, TROTTOIR, Ville, halo, metAt } from './Decors';
import { Baton, Boite, CAPOT_Y, COMPTOIR_Y, CONDUCTEUR, Comptoir, DASHCAM, Dashcam, Ecran, Garee, Lada, Liasse, POV, Piece, Reglement, Roche, Ticket, Visee } from './objets';

// Épisode 36 en 3D : « Pourquoi tous les conducteurs russes filment la route ». Style v2 (comme tickets3).
// Gabarit « les enregistrements » : un carton d'écran de dashcam (`Rec` : REC qui clignote, compteur, FICHIER 01 à 04 et
// son titre) marque chaque tournant : LE PLONGEON, LA POLICE, LE TÉMOIN, LE CIEL. Les plans en caméra subjective portent
// l'habillage d'écran de dashcam (`Hud` : coins de cadre, REC, date).
// Repères : avenue le long de z, voitures vers -z, droite du conducteur = +x ; la Lada du héros à l'origine (avant en z = -2,05).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });
const H = 1.6;
const T = TROTTOIR;
const DRV: V3 = CONDUCTEUR;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// point de vue de la dashcam elle-même (devant le pare-brise : seul le capot est dans le champ)
const DCV: V3 = [0.02, 1.3, -0.62];

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
type VP = SceneP & { flash?: number; lada?: false | { z?: number; dist?: number; secousse?: number }; toi?: Partial<Act> | false; trafic?: boolean; meteore?: number; boule?: boolean; metS?: number };
// L'avenue, avec la Lada du héros (conducteur dedans) et quelques voitures garées
const Av: React.FC<VP> = ({ c, f, focus, cInf, acts = [], children, flash = 0, lada = {}, toi = {}, trafic = true, meteore, boule = true, metS = 1 }) => {
  const lz = lada ? lada.z ?? 0 : 0;
  const all: Act[] = [...acts];
  if (lada && toi !== false) all.push({ who: 'toi', at: add(DRV, [0, 0, lz]), h: H, expr: 'neutre', seed: 1, face: 0, ...toi });
  return (
    <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
      <Ville ambiance="matin" flash={flash}>
        {lada && <Lada at={[0, 0, lz]} f={f} dist={lada.dist ?? 0} secousse={lada.secousse ?? 0} />}
        {trafic && <>
          <Garee at={[-5.6, T, -22]} couleur="#2A5A3A" />
          <Garee at={[-5.6, T, -34]} couleur="#7A2A2A" />
          <Garee at={[5.6, T, 14]} couleur="#3A4A7A" />
          <Garee at={[-5.6, T, 10]} couleur="#C8C0B0" />
        </>}
        {meteore !== undefined && <Meteore t={meteore} boule={boule} s={metS} />}
        {children}
      </Ville>
      <Cast acts={all} f={f} looks={LOOKS} />
    </Scene3D>
  );
};
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.2}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// Onomatopée : échelle réduite selon la longueur du texte
const Bam: React.FC<{ k: number; text: string; x?: number; y?: number; rot?: number }> = ({ k, text, x = 540, y = 1120, rot = -6 }) => <Bam0 k={k * Math.min(1, 8.5 / text.length)} text={text} x={x} y={y} rot={rot} />;

// ---- Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 215, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '10px 40px 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 112, lineHeight: 1.0, color: '#C8302A', letterSpacing: 3, whiteSpace: 'nowrap', WebkitTextStroke: `4px ${C.ink}` }}>LA MÉTÉORITE</div>
    <div style={{ fontWeight: 1000, fontSize: 84, lineHeight: 1.05, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>DES ARNAQUEURS</div>
  </div>
);

// ---- Habillage d'écran de dashcam (plans subjectifs) : coins de cadre, REC qui clignote, date
const Hud: React.FC<{ f: number; date?: string; heure?: number; k?: number }> = ({ f, date, heure, k = 1 }) => {
  const on = Math.floor(f / 15) % 2 === 0;
  const sec = heure !== undefined ? heure + Math.floor(f / 30) : Math.floor(f / 30);
  const hh = date ? `09:20:${String(sec).padStart(2, '0')}` : `00:00:${String(sec % 60).padStart(2, '0')}`;
  const corner = (x: number, y: number, sx: number, sy: number) => <path d={`M ${x} ${y + sy * 90} L ${x} ${y} L ${x + sx * 90} ${y}`} stroke="#F4F4F0" strokeWidth={9} fill="none" strokeLinecap="round" />;
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>{corner(60, 170, 1, 1)}{corner(1020, 170, -1, 1)}{corner(60, 1600, 1, -1)}{corner(1020, 1600, -1, -1)}</svg>
      <div style={{ position: 'absolute', left: 92, top: 1490, fontFamily: 'Menlo, monospace', fontWeight: 900, fontSize: 46, color: '#F4F4F0', textShadow: '0 3px 0 rgba(0,0,0,0.7)', whiteSpace: 'nowrap' }}>
        <span style={{ color: on ? '#FF3030' : 'rgba(255,48,48,0.25)' }}>●</span> REC {date ? `${date}  ` : ''}{hh}
      </div>
    </AbsoluteFill>
  );
};

// ---- Carton « enregistrement » (gabarit de l'épisode) : FICHIER 0n et son titre
const Rec: React.FC<{ k: number; f: number; n: number; titre: string; date?: string }> = ({ k, f, n, titre, date }) => {
  if (k <= 0) return null;
  const on = Math.floor(f / 12) % 2 === 0;
  return (
    <div style={{ position: 'absolute', left: 540, top: 200, transform: `translate(-50%, 0) rotate(-1.5deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT, width: 900 }}>
      <div style={{ background: 'rgba(16,18,24,0.92)', border: `8px solid ${C.ink}`, borderRadius: 18, boxShadow: '0 12px 0 rgba(0,0,0,0.4)', padding: '14px 30px 18px', outline: '4px solid #F4F4F0', outlineOffset: -18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Menlo, monospace', fontWeight: 900, fontSize: 40, color: '#F4F4F0', whiteSpace: 'nowrap', padding: '6px 10px 0' }}>
          <span><span style={{ color: on ? '#FF3030' : 'rgba(255,48,48,0.25)' }}>●</span> REC</span>
          <span>{date ?? `FICHIER 0${n}`}</span>
        </div>
        <div style={{ fontWeight: 1000, fontSize: titre.length > 12 ? 82 : 96, color: '#F5D33A', textAlign: 'center', whiteSpace: 'nowrap', letterSpacing: 2, WebkitTextStroke: `3px ${C.ink}`, padding: '0 10px 6px' }}>{titre}</div>
      </div>
    </div>
  );
};

// Flash blanc plein cadre (lumière du météore)
const Blanc: React.FC<{ k: number; color?: string }> = ({ k, color = '#FFFDF2' }) => (k > 0.01 ? <AbsoluteFill style={{ background: color, opacity: Math.min(1, k) }} /> : null);

// Éclats de verre au sol
const Verre: React.FC<{ at: V3; n?: number; r?: number }> = ({ at, n = 26, r = 1.6 }) => {
  const pts = useMemo(() => Array.from({ length: n }, (_, i) => { const q = (k: number) => { const x = Math.sin(i * 91.7 + k * 13.1) * 9137.3; return x - Math.floor(x); }; return { x: (q(1) - 0.5) * r * 2, z: (q(2) - 0.5) * r, a: q(3) * 6, s: 0.04 + q(4) * 0.08 }; }), [n, r]);
  return (
    <group position={at}>
      {pts.map((p, i) => <mesh key={i} position={[p.x, 0.015, p.z]} rotation={[-Math.PI / 2, 0, p.a]}><circleGeometry args={[p.s, 3]} /><meshStandardMaterial color="#D8F0FF" emissive="#A8D8F8" emissiveIntensity={0.5} roughness={0.05} /></mesh>)}
    </group>
  );
};

// écran de la vidéo virale (le faux piéton pris en flagrant délit)
const viraleTex = () => canvasTex('dash-virale', 360, 700, (g) => {
  g.fillStyle = '#B8C8DC'; g.fillRect(0, 0, 360, 700);
  g.fillStyle = '#4E525A'; g.fillRect(0, 380, 360, 320);
  g.fillStyle = '#D8DEE6'; g.fillRect(0, 360, 360, 30);
  // capot vu de l'intérieur
  g.fillStyle = '#D8CCA8'; g.beginPath(); g.moveTo(0, 700); g.lineTo(40, 560); g.lineTo(320, 560); g.lineTo(360, 700); g.fill();
  // le faux piéton qui plonge
  g.save(); g.translate(190, 500); g.rotate(-0.9);
  g.fillStyle = '#1E2A5A'; g.fillRect(-22, -10, 44, 120);
  g.fillStyle = '#F4F4F0'; g.beginPath(); g.arc(0, -40, 38, 0, 7); g.fill(); g.strokeStyle = '#241726'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#5A5A60'; g.fillRect(-36, -82, 72, 22);
  g.restore();
  g.strokeStyle = '#F5D33A'; g.lineWidth = 8; g.beginPath(); g.moveTo(110, 410); g.lineTo(150, 450); g.moveTo(260, 420); g.lineTo(230, 455); g.stroke();
  // habillage de vidéo : titre, cœurs, barre de lecture
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, 360, 110);
  g.fillStyle = '#FFF'; g.font = '900 46px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('ARNAQUE !', 180, 72);
  g.fillStyle = '#FF3A5A'; for (let i = 0; i < 4; i++) { const y = 200 + i * 70; g.beginPath(); g.arc(320, y, 16, Math.PI, 0); g.arc(344, y, 16, Math.PI, 0); g.lineTo(332, y + 30); g.closePath(); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(20, 660, 320, 10); g.fillStyle = '#FF3030'; g.fillRect(20, 660, 230, 10);
});

// ======================================================================= L0
// « Une météorite a été filmée grâce à des arnaqueurs. »
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const z = -(f / 30) * 5;
  const c = keys(f, [{ at: 0, c: cam(add(DCV, [0, 0, z]), [-3, 12, -40 + z], 58, 0) }, { at: d, c: cam(add(DCV, [0, 0, z]), [-1, 12.5, -40 + z], 58, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} lada={{ z, dist: -z }} toi={false} meteore={0.3 + (f / d) * 0.22} metS={1.6} flash={0.15} />
      <Hud f={f} />
      <Promesse />
    </AbsoluteFill>
  );
};
const Arnaqueurs: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ar = cue(0, 'arnaqueurs');
  const c = punch(keys(f, [{ at: 0, c: cam([-1.4, 1.45, -9.4], [4.8, 1.3, -9.9], 44, 4) }], 0.002), f, Math.max(0, ar), 25, 0.005);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} lada={false} focus={[4.8, 1.3, -9.9]} cInf={12} acts={[
        { who: 'pieton', at: [4.6, T, -9.9], h: H, expr: 'malin', seed: 2, gest: 'hanches', tilt: -10, look: { x: -1, y: 0 } },
        { who: 'babouchka', at: [4.9, T, -10.85], h: 1.5, expr: 'malin', seed: 3, tilt: 8, look: { x: -1, y: 0 } },
        { who: 'cuir', at: [5.0, T, -8.95], h: 1.72, expr: 'grin', seed: 5, gest: 'menton', tilt: 6 },
      ]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ======================================================================= L1
// « Pour comprendre, monte dans une voiture russe. »
const Monte: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-3.6, 1.35, -1.4], [-0.3, 1.1, 0.1], 44, 0) }, { at: d, c: cam([-3.3, 1.35, -0.9], [-0.3, 1.12, 0.1], 44, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={{ expr: 'joie', tilt: 8, look: { x: -1, y: 0 } }} />
      <Promesse />
    </AbsoluteFill>
  );
};
const Voiture: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.16, 1.3, -0.16], [0.02, 1.3, -0.44], 40, 0) }, { at: d, c: cam([-0.12, 1.31, -0.2], [0.02, 1.3, -0.44], 40, -3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={false} focus={DASHCAM} cInf={14} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ======================================================================= L2
// « Tu roules tranquille, et d'un coup, un piéton se jette sur ton capot. »
const Roule: React.FC<ShotProps> = ({ f, d }) => {
  const z = -(f / 30) * 5;
  const c = keys(f, [{ at: 0, c: cam([2.4, 1.0, z - 6.5], [0, 1.0, z], 46, -4) }, { at: d, c: cam([2.0, 1.05, z - 5.8], [0, 1.05, z], 46, -5), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} lada={{ z, dist: -z }} toi={{ expr: 'reve', tilt: 10, talk: true }} />
      <Rec k={pop(f, 3)} f={f} n={1} titre="LE PLONGEON" />
    </AbsoluteFill>
  );
};
const Jette: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ca = cue(2, 'capot');
  const j0 = ca - 10;
  const k = ease(f, j0, ca);
  const z = -Math.min(f, ca) / 30 * 3;
  const start: V3 = [1.0, 0, z - 4.2];
  const end: V3 = [-0.7, CAPOT_Y - 0.04, z - 1.5];
  const at: V3 = f < j0 ? [1.35 - (f / Math.max(1, j0)) * 0.35, 0, z - 4.2] : [start[0] + (end[0] - start[0]) * k, start[1] + (end[1] - start[1]) * k + Math.sin(k * Math.PI) * 0.6, start[2] + (end[2] - start[2]) * k];
  const c = kicks(keys(f, [{ at: 0, c: cam(add(POV, [0, 0, z]), [0.3, 1.0, z - 6], 56, 0) }]), f, [{ at: ca, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} lada={{ z, dist: -z }} toi={false} acts={[
        { who: 'pieton', at, h: H, expr: f < j0 ? 'malin' : 'grimace', seed: 2, lean: 85 * k, gest: f < j0 ? 'hanches' : 'bras', walk: f < j0 },
      ]} />
      <Hud f={f + 210} />
      <Bam k={pop(f, ca) * 0.95} text="BOUM !" y={1050} rot={-8} />
    </AbsoluteFill>
  );
};

// ======================================================================= L3
// « Il hurle, il se tient la jambe, et des témoins sortent de nulle part. »
const SUR_CAPOT: V3 = [-0.7, CAPOT_Y - 0.04, -1.5];
const Hurle: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ja = cue(3, 'jambe');
  const c = keys(f, [{ at: 0, c: cam([2.3, 1.45, -4.4], [0.2, 1.15, -1.4], 44, 0) }, { at: ja, c: cam([1.7, 1.3, -3.6], [0.2, 1.15, -1.5], 44, 4) }], 0.003);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={{ expr: 'choc', tilt: -6 }} focus={[0.2, 1.1, -1.5]} cInf={12} acts={[
        { who: 'pieton', at: SUR_CAPOT, h: H, expr: f < ja ? 'grimace' : 'peur', seed: 2, lean: 82, gest: f < ja ? 'tete' : 'ventre', talk: true },
      ]} />
      <Bam k={pop(f, 3) * 0.8} text="AÏE AÏE AÏE !" y={1060} rot={6} />
    </AbsoluteFill>
  );
};
const Temoins: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([2.4, 1.55, -5.4], [5.2, 1.3, -10.6], 44, 0) }, { at: d, c: cam([2.6, 1.55, -5.8], [5.2, 1.35, -10.6], 44, -3), dur: d }], 0.003);
  const out = (i: number) => ease(f, 2 + i * 6, 14 + i * 6);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} acts={[
        { who: 'babouchka', at: [5.7 - out(0) * 0.9, T, -12.6 + out(0) * 2.3], h: 1.5, expr: 'choc', seed: 3, gest: 'leve', tilt: 10, walk: out(0) < 1 },
        { who: 'cuir', at: [6.6 - out(1) * 2.2, T, -12.8 + out(1) * 2.0], h: 1.72, expr: 'colere', seed: 5, gest: 'doigt', tilt: -6, walk: out(1) < 1 },
        { who: 'temoin3', at: [7.4 - out(2) * 1.7, T, -12.4 + out(2) * 1.4], h: 1.65, expr: 'choc', seed: 7, gest: 'bras', tilt: 6, walk: out(2) < 1 },
      ]} />
      <Bam k={pop(f, 8) * 0.8} text="DES TÉMOINS ?!" y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L4
// « Tous jurent que c'est toi qui l'as renversé. »
const Jurent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const to = cue(4, 'toi');
  const c = punch(keys(f, [{ at: 0, c: cam([1.5, 1.55, -11.8], [0.9, 1.15, -3], 46, 3) }], 0.002), f, to, 25, 0.006);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={{ expr: f >= to ? 'peur' : 'choc', flush: 0.4 }} acts={[
        { who: 'pieton', at: SUR_CAPOT, h: H, expr: 'grimace', seed: 2, lean: 82, gest: 'tete' },
        { who: 'babouchka', at: [1.5, 0, -6.6], h: 1.5, expr: 'colere', seed: 3, gest: 'doigt', tilt: 8 },
        { who: 'cuir', at: [2.3, 0, -7.2], h: 1.72, expr: 'colere', seed: 5, gest: 'doigt', tilt: -8, talk: true },
        { who: 'temoin3', at: [0.6, 0, -7.4], h: 1.65, expr: 'colere', seed: 7, gest: 'doigt', tilt: 6, talk: true },
      ]} />
      <Bam k={pop(f, to) * 0.85} text="C'EST LUI !" y={1080} rot={6} />
    </AbsoluteFill>
  );
};

// ======================================================================= L5
// « Mais en Russie, quand un piéton est blessé, c'est presque toujours le conducteur qui paie. »
const STU_P: V3 = [-0.75, 0, 0];
const STU_T: V3 = [0.75, 0, 0];
const Loi: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 1.5, 5.6], [0, 1.4, 0], 44, 0) }, { at: d, c: cam([0.2, 1.5, 5.0], [0, 1.4, 0], 44, 3), dur: d }], 0.002);
  return (
    <St c={c} f={f} acts={[
      { who: 'pieton', at: STU_P, h: H, expr: 'malin', seed: 2, gest: 'hanches', tilt: -8 },
      { who: 'toi', at: STU_T, h: H, expr: 'inquiet', seed: 1, gest: 'ventre', tilt: 8 },
    ]}>
      <Label at={[0, 2.75, 0]} text="EN RUSSIE" s={1.1} />
    </St>
  );
};
const Blesse: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-1.2, 1.4, 3.2], [-0.75, 1.35, 0], 42, -3) }, { at: d, c: cam([-1.1, 1.4, 2.9], [-0.75, 1.35, 0], 42, -4), dur: d }], 0.003);
  return (
    <St c={c} f={f} focus={[-0.75, 1.3, 0]} cInf={12} acts={[
      { who: 'pietonB', at: STU_P, h: H, expr: 'grimace', seed: 2, gest: 'tete', tilt: -12, lean: -6 },
      { who: 'toi', at: STU_T, h: H, expr: 'inquiet', seed: 1, tilt: 8 },
    ]}>
      <Label at={[-0.75, 2.15, 0.2]} text="PIÉTON BLESSÉ" color="#FF6A5A" s={0.65} />
    </St>
  );
};
const Paie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(5, 'paie');
  const c = punch(keys(f, [{ at: 0, c: cam([1.3, 1.45, 3.0], [0.75, 1.35, 0], 42, 4) }], 0.002), f, pa, 25, 0.007);
  return (
    <St c={c} f={f} acts={[
      { who: 'toi', at: STU_T, h: H, expr: f >= pa ? 'choc' : 'inquiet', seed: 1, gest: f >= pa ? 'tete' : 'ventre', tilt: 10, flush: f >= pa ? 0.6 : 0 },
      { who: 'pietonB', at: STU_P, h: H, expr: 'malin', seed: 2, tilt: -10 },
    ]}>
      <Label at={[0.75, 2.15, 0.2]} text="CONDUCTEUR" color="#F5D33A" s={0.65} />
    </St>
  );
};
const PaieO: React.FC<ShotProps> = (p) => {
  const pa = p.cue(5, 'paie');
  return (
    <AbsoluteFill>
      <Paie {...p} />
      <Bam k={pop(p.f, pa) * 0.95} text="TU PAIES" y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// ======================================================================= L6
// « Donc tu paies, sur place, en liquide. »
const Liquide: React.FC<ShotProps> = ({ f, d, cue }) => {
  const li = cue(6, 'liquide');
  const give = ease(f, li - 14, li + 4);
  const c = keys(f, [{ at: 0, c: cam([1.3, 1.45, -6.6], [-0.6, 1.2, -2.8], 44, 0) }, { at: d, c: cam([1.1, 1.45, -6.0], [-0.6, 1.2, -2.8], 44, 3), dur: d }], 0.003);
  const billet: V3 = [-0.95 + give * 0.55, 1.05, -2.55 + give * 0.05];
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={false} focus={[-0.6, 1.2, -2.8]} cInf={11} acts={[
        { who: 'toi', at: [-1.35, 0, -2.4], h: H, expr: 'inquiet', seed: 1, gest: 'invite', tilt: 10, flush: 0.3 },
        { who: 'pietonB', at: [0.05, 0, -2.8], h: H, expr: 'grin', seed: 2, gest: 'invite', tilt: -8 },
        { who: 'babouchka', at: [1.0, 0, -4.4], h: 1.5, expr: 'malin', seed: 3, tilt: 8 },
        { who: 'cuir', at: [-0.4, 0, -4.8], h: 1.72, expr: 'grin', seed: 5, gest: 'hanches' },
      ]}>
        <Liasse at={billet} rot={[0, 0, 0.2]} s={2.2} n={6} />
      </Av>
      <Bam k={pop(f, li) * 0.85} text="EN LIQUIDE" y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L7
// « Et la police de la route ? Elle est connue pour ses pots-de-vin. »
const AGENT: V3 = [1.3, 0, -9.5];
const Police: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-1.6, 1.55, -1.0], [1.3, 1.3, -10], 44, 0) }, { at: d, c: cam([-1.4, 1.55, -1.8], [1.3, 1.35, -10], 44, -3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={{ expr: 'inquiet' }} acts={[
        { who: 'agent', at: AGENT, h: H, expr: 'malin', seed: 4, gest: 'leve', tilt: -8 },
      ]}>
        <Lada at={[2.6, 0, -15]} police gyro f={f} interieur={false} />
        <Baton at={[1.75, 1.15, -9.45]} rot={[0, 0, -0.6 + Math.sin(f / 5) * 0.25]} />
      </Av>
      <Rec k={pop(f, 2)} f={f} n={2} titre="LA POLICE" />
    </AbsoluteFill>
  );
};
const PotsDeVin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const po = cue(7, 'pots-de-vin');
  const AG: V3 = [-1.45, 0, -0.75];
  const c = keys(f, [{ at: 0, c: cam([-2.7, 1.55, -3.4], [-1.0, 1.25, -0.5], 44, 3) }, { at: d, c: cam([-2.5, 1.5, -3.0], [-1.0, 1.25, -0.5], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={{ expr: 'blase', tilt: -8 }} focus={[-1.4, 1.3, -0.75]} cInf={12} acts={[
        { who: 'agent', at: AG, h: H, expr: f >= po ? 'grin' : 'malin', seed: 4, gest: 'invite', tilt: 10, look: { x: 1, y: 0 } },
      ]}>
        <Lada at={[1.0, 0, -9]} police gyro f={f} interieur={false} />
        {f >= po && <Liasse at={[-1.05, 1.0 + Math.sin(f / 6) * 0.01, -0.62]} rot={[0, 0.3, 0.3]} s={2} n={3} />}
      </Av>
      <Bam k={pop(f, po) * 0.85} text="ON S'ARRANGE ?" y={1080} rot={5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L8
// « Au tribunal, ta parole contre la leur ne vaut rien. »
const JUGE: V3 = [0, BANC_Y + 0.35, -2.15];
const Sa: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="tribunal" dossier={null} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Tribunal: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 1.5, 3.2], [0, 1.45, -1.2], 46, 0) }, { at: d, c: cam([0.1, 1.5, 2.9], [0, 1.45, -1.2], 46, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        { who: 'juge', at: JUGE, h: H, expr: 'blase', seed: 6, gest: 'lit', tilt: -6 },
        { who: 'toi', at: [-0.6, 0, -0.1], h: H, expr: 'inquiet', seed: 1, gest: 'explique', talk: true, tilt: 8 },
        { who: 'agent', at: [0.65, 0, -0.3], h: H, expr: 'malin', seed: 4, gest: 'hanches', tilt: -6 },
      ]} />
      <Card k={pop(f, 1)} text="AU TRIBUNAL" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Rien: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ri = cue(8, 'rien');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.4, 1.45, 2.0], [-0.1, 1.5, -1.0], 42, -4) }], 0.002), f, ri, 25, 0.006);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={[-0.6, 1.3, -0.1]} cInf={11} acts={[
        { who: 'juge', at: JUGE, h: H, expr: f >= ri ? 'blase' : 'neutre', seed: 6, gest: f >= ri ? 'menton' : 'lit', tilt: 8 },
        { who: 'toi', at: [-0.6, 0, -0.1], h: H, expr: f >= ri ? 'inquiet' : 'inquiet', seed: 1, gest: 'explique', talk: f < ri, tilt: 12, flush: 0.4 },
      ]} />
      <Bam k={pop(f, ri) * 0.9} text="PAROLE = 0" y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L9
// « Alors en 2009, un règlement autorise noir sur blanc les caméras de tableau de bord. »
const Reglem: React.FC<ShotProps> = ({ f, d, cue }) => {
  const au = cue(9, 'autorise');
  const c = keys(f, [{ at: 0, c: cam([0, 1.45, 3.5], [0, 1.55, 0], 40, 0) }, { at: d, c: cam([0.15, 1.45, 3.2], [0, 1.55, 0], 40, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Reglement at={[0, 1.35 + Math.sin(f / 12) * 0.02, 0]} rot={[0, Math.sin(f / 18) * 0.12, 0.04]} s={1.6} kt={ease(f, au - 4, au + 4)} />
        <spotLight position={[0.5, 3, 2]} angle={0.5} penumbra={0.5} intensity={30} distance={6} color="#fff4dc" />
      </St>
      <Card k={pop(f, 1)} text="2009" sub="ministère de l'Intérieur" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Autorise: React.FC<ShotProps> = ({ f, d }) => {
  const c = kicks(keys(f, [{ at: 0, c: cam([0.3, 1.35, 3.4], [0, 1.4, 0], 40, -4) }], 0.003), f, [{ at: 2, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Reglement at={[0, 1.5, 0]} rot={[0, 0.1, 0.04]} s={1.6} kt={1} />
        <spotLight position={[0.5, 3, 2]} angle={0.5} penumbra={0.5} intensity={30} distance={6} color="#fff4dc" />
      </St>
      <Bam k={pop(f, 4) * 0.85} text="NOIR SUR BLANC" y={1530} rot={-4} />
    </AbsoluteFill>
  );
};
const Camera: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.2, 1.27, -0.12], [0.02, 1.3, -0.44], 40, 0) }, { at: d, c: cam([-0.16, 1.28, -0.16], [0.02, 1.3, -0.44], 40, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={false} focus={DASHCAM} cInf={14} />
      <Bam k={pop(f, 4) * 0.8} text="CLIC !" y={1080} rot={6} />
    </AbsoluteFill>
  );
};

// ======================================================================= L10
// « En 2012, il s'en vend plus d'un million et demi. »
const PILE = (n: number) => {
  const out: { at: V3; ry: number }[] = [];
  for (let i = 0; i < n; i++) {
    const col = i % 9, row = Math.floor(i / 9) % 6, lay = Math.floor(i / 54);
    out.push({ at: [-1.3 + col * 0.33, 0.1 + lay * 0.2, -0.6 - row * 0.4], ry: ((i * 37) % 10) * 0.02 });
  }
  return out;
};
const Ventes: React.FC<ShotProps> = ({ f, d }) => {
  const n = Math.floor(interpolate(f, [0, d], [8, 160], { extrapolateRight: 'clamp' }));
  const c = keys(f, [{ at: 0, c: cam([0, 1.6, 3.2], [0, 0.8, -1], 46, 0) }, { at: d, c: cam([0.3, 1.9, 3.6], [0, 0.8, -1], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'toi', at: [0.9, 0, 0.6], h: H, expr: 'joie', seed: 1, gest: 'bras', tilt: 10 }]}>
        {PILE(n).map((b, i) => <Boite key={i} at={b.at} ry={b.ry} />)}
      </St>
      <Card k={pop(f, 1)} text="2012" sub="ventes en Russie" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Million: React.FC<ShotProps> = ({ f, d }) => {
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 2.4, 4.6], [0, 0.8, -1.2], 46, 4) }]), f, [{ at: 1, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'toi', at: [0.9, 0, 0.6], h: H, expr: 'choc', seed: 1, gest: 'tete', tilt: -8 }]}>
        {PILE(270).map((b, i) => <Boite key={i} at={b.at} ry={b.ry} />)}
      </St>
      <Bam k={pop(f, 0) * 0.95} text="1 500 000" y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L11
// « En fait, ce n'est pas une caméra : c'est un témoin qui ne ment jamais. »
const EnFait: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.35, 1.4, -2.9], [-0.15, 1.22, -0.3], 44, 0) }, { at: d, c: cam([0.3, 1.4, -2.6], [-0.15, 1.22, -0.3], 44, -3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={{ expr: 'pense', tilt: 10, look: { x: 1, y: -1 }, face: undefined }} />
      <Rec k={pop(f, 2)} f={f} n={3} titre="LE TÉMOIN" />
    </AbsoluteFill>
  );
};
const Temoin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ja = cue(11, 'jamais');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.2, 1.27, -0.04], [0.02, 1.3, -0.44], 30, 4) }], 0.002), f, ja, 25, 0.006);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} toi={false} focus={DASHCAM} cInf={15} />
      <Bam k={pop(f, ja) * 0.9} text="TÉMOIN" y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// ======================================================================= L12
// « C'est comme un ticket de caisse : sans lui, impossible de prouver que tu as payé. »
const CPT: V3 = [0, 0, -0.9];
const Ticket1: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.5, 3.2], [0, 1.3, -0.4], 44, 0) }, { at: d, c: cam([0.4, 1.5, 2.8], [0, 1.3, -0.4], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'caissiere', at: [0.35, 0, -1.6], h: 1.55, expr: 'neutre', seed: 8, tilt: -6 },
        { who: 'toi', at: [-0.45, 0, 0.0], h: H, expr: 'joie', seed: 1, gest: 'leve', tilt: 8 },
      ]}>
        <Comptoir at={CPT} />
        <Ticket at={[-0.02, 1.25 + Math.sin(f / 7) * 0.01, 0.1]} rot={[0, 0, -0.1]} long={0.5} s={1.3} />
      </St>
      <Card k={pop(f, 1)} text="LE TICKET DE CAISSE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Prouver: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(12, 'payé');
  const c = keys(f, [{ at: 0, c: cam([-0.9, 1.45, 2.4], [-0.1, 1.35, -0.6], 42, -4) }, { at: d, c: cam([-0.8, 1.45, 2.1], [-0.1, 1.35, -0.6], 42, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[-0.45, 1.3, 0]} cInf={11} acts={[
        { who: 'caissiere', at: [0.35, 0, -1.6], h: 1.55, expr: 'colere', seed: 8, gest: 'doigt', tilt: 8, talk: true },
        { who: 'toi', at: [-0.45, 0, 0.0], h: H, expr: f >= pa ? 'peur' : 'gene', seed: 1, gest: 'ventre', tilt: -10, flush: 0.8 },
      ]}>
        <Comptoir at={CPT} />
      </St>
      <Bam k={pop(f, 4) * 0.8} text="PAS DE TICKET ?" y={1080} rot={5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L13
// « Et les faux piétons finissent en vedettes sur Internet. »
const Internet: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ve = cue(13, 'vedettes');
  const tex = useMemo(() => viraleTex(), []);
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.5, 4.6], [0, 1.45, 0], 44, 0) }, { at: ve, c: cam([0.2, 1.45, 4.0], [-0.1, 1.4, 0], 44, 4) }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'pieton', at: [-0.55, 0, 0.7], h: H, expr: f >= ve ? 'gene' : 'choc', seed: 2, gest: 'tete', tilt: 12, flush: f >= ve ? 0.9 : 0.3 },
      ]}>
        <Ecran at={[0.4, 1.5, -0.3]} ry={-0.12} s={1.0} tex={tex} />
      </St>
      <Bam k={pop(f, ve) * 0.85} text="EN VEDETTE" y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L14
// « Alors le 15 février 2013, quand le ciel s'allume au-dessus de Tcheliabinsk, les caméras tournent déjà. »
const Fevrier: React.FC<ShotProps> = ({ f, d }) => {
  const z = -(f / 30) * 4;
  const c = keys(f, [{ at: 0, c: cam([0.5, 6, 16 + z], [0, 2, -20 + z], 46, 0) }, { at: d, c: cam([0.5, 5.6, 14 + z], [0, 2.2, -20 + z], 46, 2), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} lada={{ z, dist: -z }} toi={{ expr: 'reve' }}>
        <Lada at={[-2, 0, -14 + z * 0.8]} couleur="#2A4A8A" f={f} dist={-z} />
        <Lada at={[2, 0, 6 - z * 1.4]} ry={Math.PI} couleur="#8A2A2A" f={f} dist={-z} />
      </Av>
      <Rec k={pop(f, 2)} f={f} n={4} titre="TCHELIABINSK" date="15.02.2013  09:20" />
    </AbsoluteFill>
  );
};
const Ciel: React.FC<ShotProps> = ({ f, d, cue }) => {
  const al = 0;
  const t = 0.1 + (f / d) * 0.32;
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.4, 8], [-19, 28, -92], 52, 0) }, { at: d, c: cam([1.2, 1.4, 7.4], [-15, 29, -92], 52, -4), dur: d }], 0.002);
  const fl = interpolate(f, [al, al + 8, d], [0, 0.3, 0.45], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Av c={c} f={f} meteore={t} metS={2.2} flash={fl} acts={[
        { who: 'habitante', at: [-0.9, 0, 4.4], h: 1.55, expr: 'choc', seed: 9, gest: 'leve', tilt: 10, look: { x: -1, y: -1 } },
      ]} />
      <Blanc k={fl * 0.12} />
      <Bam k={pop(f, 6) * 0.8} text="LE CIEL S'ALLUME" y={1080} rot={-4} />
    </AbsoluteFill>
  );
};
const Tournent: React.FC<ShotProps> = ({ f, d }) => {
  const z = -(f / 30) * 4;
  const t = 0.45 + (f / d) * 0.25;
  const c = keys(f, [{ at: 0, c: cam(add(DCV, [0, 0, z]), [1.0, 10.5, -40 + z], 58, 0) }, { at: d, c: cam(add(DCV, [0, 0, z]), [2.5, 10, -40 + z], 58, 2), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} lada={{ z, dist: -z }} toi={false} meteore={t} metS={2.2} flash={0.4} />
      <Blanc k={0.08 + Math.sin(f / 2) * 0.03} />
      <Hud f={f} date="15.02.2013" heure={31} />
    </AbsoluteFill>
  );
};

// ======================================================================= L15
// « Une pierre de vingt mètres explose à trente kilomètres de haut : trente fois Hiroshima. »
const ROCHE: V3 = [0, 200, -60];
const Pierre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(15, 'vingt');
  const p = add(ROCHE, [(f - d / 2) * 0.35, -(f - d / 2) * 0.12, 0]);
  const c = keys(f, [{ at: 0, c: cam([p[0] - 9, 206, -8], p, 46, 0) }, { at: d, c: cam([p[0] - 8, 206, -11], p, 46, 4), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('dore', c)} env={0.35}>
        <Ville ambiance="matin" flash={0.4} lampes={false}>
          <Roche at={p} s={10} f={f} />
          <Meteore t={0.5} a={add(p, [-160, 55, 0])} b={add(p, [160, -55, 0])} s={0.9} fumee={false} />
          <pointLight position={add(p, [0, 0, 16])} intensity={400} distance={60} color="#ffb060" />
        </Ville>
      </Scene3D>
      <Bam k={pop(f, vi) * 0.9} text="20 MÈTRES" y={1100} rot={-5} />
    </AbsoluteFill>
  );
};
const Explose: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ki = cue(15, 'kilomètres');
  const b = interpolate(f, [0, 4, 14, d], [0.2, 1, 0.55, 0.35], { extrapolateRight: 'clamp' });
  const c = kicks(keys(f, [{ at: 0, c: cam([0.6, 1.5, 12], [0, 26, -90], 50, 3) }]), f, [{ at: 0, amp: 4 }, { at: 6, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} meteore={0.62} flash={b} acts={[
        { who: 'habitant', at: [-5.0, T, 2.0], h: H, expr: 'choc', seed: 10, gest: 'tete', tilt: -10, look: { x: 1, y: -1 } },
      ]}>
        <sprite position={metAt(0.62)} scale={[220 * b, 220 * b, 1]}><spriteMaterial map={halo()} color="#fff6d8" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>
      </Av>
      <Blanc k={interpolate(f, [0, 3, 12], [0.9, 0.6, 0.1], { extrapolateRight: 'clamp' })} />
      <Bam k={pop(f, ki) * 0.85} text="À 30 KM" y={1080} rot={6} />
    </AbsoluteFill>
  );
};
const Hiroshima: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(keys(f, [{ at: 0, c: cam([-1.5, 1.3, 10], [2, 24, -90], 48, -4) }], 0.002), f, 2, 30, 0.006);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} meteore={0.66} boule={false} flash={0.3} />
      <Bam k={pop(f, 2) * 0.95} text="×30 HIROSHIMA" y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L16
// « Bonne nouvelle : elle explose en l'air. Mauvaise nouvelle : l'onde de choc arrive deux minutes après, et souffle les vitres. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([4.0, 1.0, 3.6], [5.0, 3.4, -6], 48, 0) }, { at: d, c: cam([3.8, 1.0, 3.2], [5.0, 3.6, -6], 48, -3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} meteore={0.75} boule={false} acts={[
        { who: 'habitante', at: [5.0, T, -0.6], h: 1.55, expr: 'joie', seed: 9, gest: 'bras', tilt: 10, look: { x: 0, y: -1 } },
        { who: 'habitant', at: [5.9, T, -1.4], h: H, expr: 'rire', laugh: true, seed: 10, tilt: -8, look: { x: -1, y: -1 } },
      ]} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const PIECE: V3 = [0, 9, -40];
const Fen: React.FC<SceneP & { casse?: number; flash?: number }> = ({ c, f, focus, cInf, acts = [], casse = 0, flash = 0 }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Ville ambiance="matin" flash={flash} lampes={false}>
      <Meteore t={0.8} boule={false} />
      <Piece at={PIECE} casse={casse} />
    </Ville>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const FEN_HAB: V3 = add(PIECE, [0.35, 0, 1.1]);
const Mauvaise: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam(add(PIECE, [0.9, 1.5, 4.4]), add(PIECE, [0.1, 1.55, 0]), 46, 0) }, { at: d, c: cam(add(PIECE, [0.8, 1.5, 4.0]), add(PIECE, [0.1, 1.55, 0]), 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Fen c={c} f={f} acts={[{ who: 'habitant', at: FEN_HAB, h: H, expr: 'reve', seed: 10, gest: 'menton', tilt: 8 }]} />
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const DeuxMin: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam(add(PIECE, [-0.6, 1.45, 3.4]), add(PIECE, [0.1, 1.5, 0]), 44, -3) }, { at: d, c: cam(add(PIECE, [-0.5, 1.45, 3.1]), add(PIECE, [0.1, 1.5, 0]), 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Fen c={c} f={f} acts={[{ who: 'habitant', at: FEN_HAB, h: H, expr: 'pense', seed: 10, gest: 'menton', tilt: -6, look: { x: -1, y: 0 } }]} />
      <Card k={pop(f, 0)} text="2 MINUTES PLUS TARD" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Souffle: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(16, 'vitres');
  const s0 = Math.max(1, vi - 8);
  const casse = interpolate(f, [s0, s0 + 18], [0, 0.98], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c = kicks(keys(f, [{ at: 0, c: cam(add(PIECE, [0.6, 1.5, 3.8]), add(PIECE, [0.1, 1.5, 0]), 46, 4) }]), f, [{ at: s0, amp: 5 }, { at: s0 + 5, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Fen c={c} f={f} casse={casse} flash={f >= s0 ? 0.2 : 0} acts={[{ who: 'habitant', at: add(FEN_HAB, [0.2 * (f >= s0 ? 1 : 0), 0, 0.4 * ease(f, s0, s0 + 8)]), h: H, expr: f >= s0 ? 'peur' : 'reve', seed: 10, gest: f >= s0 ? 'tete' : 'menton', lean: f >= s0 ? 12 : 0 }]} />
      <Bam k={pop(f, s0) * 0.95} text="CRAC !" y={1080} rot={-7} />
    </AbsoluteFill>
  );
};

// ======================================================================= L17
// « Près de mille cinq cents blessés, surtout par du verre. »
const Blesses: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ve = cue(17, 'verre');
  const c = keys(f, [{ at: 0, c: cam([2.8, 1.5, 3.8], [5.3, 1.3, -1.0], 44, 0) }, { at: ve, c: cam([3.4, 1.0, 2.2], [5.2, 0.6, -0.8], 44, 4) }], 0.002);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} meteore={0.85} boule={false} acts={[
        { who: 'blesse', at: [5.0, T, -0.8], h: H, expr: 'inquiet', seed: 10, gest: 'tete', tilt: 10 },
        { who: 'habitante', at: [5.9, T, -1.7], h: 1.55, expr: 'inquiet', seed: 9, gest: 'ventre', tilt: -8 },
      ]}>
        <Verre at={[5.0, T, -0.2]} n={34} r={1.4} />
      </Av>
      <Bam k={pop(f, 3) * 0.85} text="1 500 BLESSÉS" y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L18
// « Grâce aux vidéos des voitures, les scientifiques retracent toute sa trajectoire. »
const TA: V3 = [-1.25, 3.1, -2.6], TB: V3 = [1.25, 1.7, -2.6];
const MINIS: { at: V3; ry: number; u: number }[] = [
  { at: [-1.0, 0, -0.5], ry: 0.6, u: 0.2 }, { at: [-0.35, 0, 0.1], ry: 0.2, u: 0.42 }, { at: [0.35, 0, 0.0], ry: -0.3, u: 0.62 }, { at: [1.0, 0, -0.6], ry: -0.7, u: 0.85 },
];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const Trace: React.FC<{ k: number }> = ({ k }) => (k > 0.01 ? <Visee a={TA} b={TB} k={k} color="#FF8A30" /> : null);
const Science: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 2.2, 6.0], [0, 1.6, -1.0], 46, 0) }, { at: d, c: cam([0.3, 2.2, 5.5], [0, 1.6, -1.0], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'savant', at: [-0.7, 0, 1.7], h: H, expr: 'pense', seed: 11, gest: 'menton', tilt: 8 },
        { who: 'savante', at: [0.75, 0, 1.6], h: 1.55, expr: 'malin', seed: 12, gest: 'montreG', tilt: -8 },
      ]}>
        {MINIS.map((m, i) => (
          <group key={i}>
            <group position={m.at} rotation={[0, m.ry, 0]} scale={0.3}><Lada at={[0, 0, 0]} f={f} interieur={false} couleur={['#D8CCA8', '#2A4A8A', '#8A2A2A', '#3A6A4A'][i]} /></group>
            <Visee a={add(m.at, [0, 0.42, -0.1])} b={lerp3(TA, TB, m.u)} k={ease(f, 4 + i * 6, 20 + i * 6)} />
          </group>
        ))}
      </St>
      <Card k={pop(f, 1)} text="LES SCIENTIFIQUES" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Trajectoire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(18, 'trajectoire');
  const c = keys(f, [{ at: 0, c: cam([-0.4, 2.0, 5.2], [0, 2.0, -1.8], 46, -4) }, { at: d, c: cam([-0.3, 2.0, 4.8], [0, 2.1, -1.8], 46, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'savante', at: [0.8, 0, 1.5], h: 1.55, expr: f >= tr ? 'joie' : 'malin', seed: 12, gest: 'montreG', tilt: -8 }]}>
        {MINIS.map((m, i) => (
          <group key={i}>
            <group position={m.at} rotation={[0, m.ry, 0]} scale={0.3}><Lada at={[0, 0, 0]} f={f} interieur={false} couleur={['#D8CCA8', '#2A4A8A', '#8A2A2A', '#3A6A4A'][i]} /></group>
            <Visee a={add(m.at, [0, 0.42, -0.1])} b={lerp3(TA, TB, m.u)} k={1} />
          </group>
        ))}
        <Trace k={ease(f, tr - 16, tr + 6)} />
        <Roche at={lerp3(TA, TB, ease(f, tr - 16, tr + 6))} s={0.18} f={f} />
      </St>
      <Bam k={pop(f, tr) * 0.85} text="TRAJECTOIRE" y={1100} rot={5} />
    </AbsoluteFill>
  );
};

// ======================================================================= L19
// « Toutes ces images, on les doit aux faux piétons. »
const Chute: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fa = cue(19, 'faux');
  const c = keys(f, [{ at: 0, c: cam([2.3, 1.0, 1.6], [2.0, 6.0, -30], 50, 0) }, { at: fa, c: cam([2.5, 1.1, 0.6], [2.6, 4.2, -30], 50, 4) }], 0.003);
  return (
    <AbsoluteFill>
      <Av c={c} f={f} meteore={0.9} boule={false} lada={false} acts={[
        { who: 'pieton', at: [2.9, 0, -3.3], h: H, expr: f >= fa ? 'clin' : 'malin', seed: 2, gest: f >= fa ? 'invite' : 'hanches', tilt: f >= fa ? 14 : -6, lean: f >= fa ? 8 * ease(f, fa, fa + 8) : 0 },
      ]} />
      <Hud f={f + 900} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, arnaqueurs: Arnaqueurs, monte: Monte, voiture: Voiture, roule: Roule, jette: Jette,
  hurle: Hurle, temoins: Temoins, jurent: Jurent, loi: Loi, blesse: Blesse, paie: PaieO, liquide: Liquide,
  police: Police, potsdevin: PotsDeVin, tribunal: Tribunal, rien: Rien, reglement: Reglem, autorise: Autorise, camera: Camera,
  ventes: Ventes, million: Million, enfait: EnFait, temoin: Temoin, ticket: Ticket1, prouver: Prouver, internet: Internet,
  fevrier: Fevrier, ciel: Ciel, tournent: Tournent, pierre: Pierre, explose: Explose, hiroshima: Hiroshima,
  bonne: Bonne, mauvaise: Mauvaise, deuxmin: DeuxMin, souffle: Souffle, blesses: Blesses, science: Science, trajectoire: Trajectoire, chute: Chute,
};
// (inutilisés mais gardés pour d'autres plans) : Dashcam
void Dashcam; void lin; void THREE;
