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
import { Studio } from '../loto3/Decors';
import { Eglise } from '../tetzel3/Decors';
import { Bourse } from '../tetzel3/objets';
import { Bougie } from '../truie3/Decors';
import { LOOKS } from './cast';
import { Affiche, ESTRADE, ESTRADE_Y, FouleDanse, Salle, Strasbourg, TABLE_Y, TABLE_Z } from './Decors';
import { Coussin, Croix, Fifre, Soulier, Tambour, Thermometre, Viele, danse, pt } from './objets';

// Épisode 29 en 3D : « L'été où Strasbourg n'arrivait plus à s'arrêter de danser » (1518).
// Style v2 (comme tickets3). Gabarit « le dossier médical » : l'épidémie racontée comme le dossier d'un patient
// (`Fiche` : SYMPTÔME, DIAGNOSTIC, TRAITEMENT, EFFET SECONDAIRE, NOUVEAU TRAITEMENT, ÉTAT) qui se remplit plan après plan.
// Lieux : la rue à colombages de Strasbourg avec la cathédrale au bout et l'estrade du marché aux chevaux (Strasbourg),
// la salle de corporation (Salle, de jour, de nuit, avec la table du conseil), le sanctuaire de saint Guy à Saverne
// (Eglise de tetzel3), le studio des schémas (Studio de loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ru: React.FC<SceneP & { estrade?: boolean }> = ({ c, f, focus, cInf, acts = [], children, estrade = false }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Strasbourg frame={f} estrade={estrade} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sa: React.FC<SceneP & { nuit?: boolean; table?: boolean }> = ({ c, f, focus, cInf, acts = [], children, nuit = false, table = false }) => (
  <Scene3D cam={c} post={v2(nuit ? 'nuit' : 'interieur', c, focus, cInf)} env={nuit ? 0.15 : 0.3}>
    <Salle frame={f} nuit={nuit} table={table} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Eg: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Eglise frame={f} dons={false} coffre={false} />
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

// ---- repères et jeu
const H = 1.6;
const ESTY = ESTRADE_Y;
const EZ = ESTRADE[2];
// Danseur : marionnette qui danse (intensité k), saut ajouté à la hauteur
const D = (who: string, at: V3, f: number, seed: number, k = 1, extra: Partial<Act> = {}): Act => {
  const d = danse(f, seed, k);
  return { who, at: [at[0], at[1] + d.hop, at[2]], h: H, hands: d.hands, feet: d.feet, tilt: d.tilt, lean: d.lean, seed, expr: 'joie', ...extra };
};
const MAINS_JOINTES = { l: { x: -14, y: -236 }, r: { x: 14, y: -236 } };

// Musiciens : marionnette (face fixe vers +z) + instrument 3D placé au bon endroit
const tambourin = (who: string, at: V3, f: number, seed: number, joue = true, extra: Partial<Act> = {}) => {
  const fr = joue ? (Math.sin((f + seed * 3) / 2.2) + 1) / 2 : 0.5;
  const q = (v: number) => Math.round(v / 4) * 4;
  const act: Act = { who, at, h: H, face: 0, seed, expr: 'joie', tilt: joue ? Math.sin(f / 5) * 6 : 0, hands: { l: { x: -44, y: q(-176 - 34 * fr) }, r: { x: 44, y: q(-176 - 34 * (1 - fr)) } }, ...extra };
  return { act, obj: <Tambour key={`t${who}`} at={pt(at, H, { x: 0, y: -122 }, 0.24)} frappe={fr} /> };
};
const fifreur = (who: string, at: V3, f: number, seed: number, extra: Partial<Act> = {}) => {
  const act: Act = { who, at, h: H, face: 0, seed, expr: 'neutre', tilt: Math.sin(f / 7) * 8, hands: { l: { x: 24, y: -292 }, r: { x: 104, y: -286 } }, ...extra };
  return { act, obj: <Fifre key={`f${who}`} at={pt(at, H, { x: 66, y: -294 }, 0.16)} rz={-0.06} /> };
};
const vieleux = (who: string, at: V3, f: number, seed: number, joue = true, extra: Partial<Act> = {}) => {
  const b = joue ? 0.5 + 0.5 * Math.sin((f + seed) / 6) : 0.5;
  const act: Act = { who, at, h: H, face: 0, seed, expr: 'joie', tilt: -8 + Math.sin(f / 9) * 5, hands: { l: { x: -84, y: -284 }, r: { x: Math.round(20 + 50 * b), y: -206 } }, ...extra };
  return { act, obj: <Viele key={`v${who}`} at={pt(at, H, { x: -36, y: -214 }, 0.18)} rz={0.75} bow={b} /> };
};

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 240, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 100, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>SOIGNÉS</div>
    <div style={{ fontWeight: 1000, fontSize: 84, lineHeight: 1.08, color: '#B0242A', letterSpacing: 2, whiteSpace: 'nowrap' }}>PAR UN ORCHESTRE</div>
  </div>
);

// Fiche du dossier médical (gabarit de l'épisode) : en-tête, champ en rouge, valeur en gros, tampon en option
const Fiche: React.FC<{ k: number; champ: string; valeur: string; tampon?: string; kt?: number }> = ({ k, champ, valeur, tampon, kt = 0 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 230, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT }}>
      <div style={{ background: '#F2E8CE', border: `7px solid ${C.ink}`, borderRadius: 14, padding: '0 0 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', minWidth: 640 }}>
        <div style={{ background: C.ink, color: '#F2E8CE', fontWeight: 900, fontSize: 32, letterSpacing: 3, padding: '6px 24px', borderRadius: '6px 6px 0 0' }}>DOSSIER MÉDICAL · STRASBOURG 1518</div>
        <div style={{ fontWeight: 1000, fontSize: 44, color: '#B0242A', letterSpacing: 3, marginTop: 10 }}>{champ}</div>
        <div style={{ fontWeight: 1000, fontSize: Math.min(80, Math.floor(1500 / valeur.length)), color: C.ink, lineHeight: 1.05, whiteSpace: 'nowrap', padding: '0 30px' }}>{valeur}</div>
      </div>
      {tampon && kt > 0 && (
        <div style={{ position: 'absolute', right: -30, bottom: -46, transform: `rotate(-14deg) scale(${1 + (1 - Math.min(1, kt)) * 1.5})`, opacity: Math.min(1, kt * 1.4), border: '8px solid #C0242A', borderRadius: 12, padding: '4px 18px', color: '#C0242A', fontWeight: 1000, fontSize: 54, letterSpacing: 3, background: 'rgba(242,232,206,0.85)' }}>{tampon}</div>
      )}
    </div>
  );

// ===== L0 — « Pour arrêter une épidémie, Strasbourg a payé des musiciens. »
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.4, 6.2], [0, 1.25, 0.4], 44, -4) }, { at: d, c: cam([0.08, 1.4, 5.8], [0, 1.27, 0.4], 44, -5), dur: d }], 0.003);
  const tb = tambourin('musicien', [-0.85, 0, -0.1], f, 2);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        D('troffea', [0.05, 0, 0.9], f, 0, 1, { expr: 'grimace' }),
        tb.act,
        { who: 'medecin', at: [0.85, 0, 0.1], h: H, expr: 'pense', seed: 4, gest: 'ecrit', tilt: -8, look: { x: -1, y: 0.2 } },
      ]}>
        {tb.obj}
        <FouleDanse frame={f} n={14} x={[-2.4, 2.4]} z={[-9, -3]} seed={3} />
      </Ru>
      <Promesse />
    </AbsoluteFill>
  );
};
const Musiciens: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mu = cue(0, 'musiciens');
  const c = punch(keys(f, [{ at: 0, c: cam([0.3, 2.15, EZ + 4.2], [0, 2.1, EZ - 0.6], 42, 4) }], 0.003), f, mu, 30, 0.005);
  const z = EZ - 0.6;
  const a = tambourin('musicien', [-0.8, ESTY, z], f, 1);
  const b = fifreur('musicien2', [0, ESTY, z - 0.1], f, 3);
  const v = vieleux('musicien3', [0.8, ESTY, z], f, 5);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} estrade acts={[a.act, b.act, v.act]}>
        {a.obj}{b.obj}{v.obj}
      </Ru>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Parce que les malades n'arrivaient plus à s'arrêter de danser. »
const Malades: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.4, 1.55, 5.8], [0, 1.35, 0], 44, 0) }, { at: d, c: cam([-0.3, 1.55, 5.2], [0, 1.37, 0], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        D('danse1', [-0.95, 0, 0.2], f, 1, 1, { expr: 'peur' }),
        D('troffea', [0, 0, 0.8], f, 0, 1, { expr: 'grimace' }),
        D('danse2', [0.95, 0, 0.1], f, 2, 0.9, { expr: 'gene' }),
      ]}>
        <FouleDanse frame={f} n={18} x={[-2.4, 2.4]} z={[-8, -2]} seed={5} />
      </Ru>
      <Promesse />
    </AbsoluteFill>
  );
};
const Arreter: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [0, 0, 0.5];
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.62, 2.75], [0, 1.5, 0.5], 42, 5) }, { at: d, c: cam([0.2, 1.62, 2.5], [0, 1.52, 0.5], 42, 6), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} focus={[0, 1.6, 0.5]} cInf={13} acts={[D('troffea', at, f, 0, 1, { expr: 'peur', flush: 0.6 })]}>
        <FouleDanse frame={f} n={10} x={[-2, 2]} z={[-6, -2]} seed={9} />
      </Ru>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Juillet 1518 : une femme, Frau Troffea, se met à danser seule dans sa rue, sans musique. »
const Juillet: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.45, 7.2], [-0.4, 3.3, -12], 44, 0) }, { at: d, c: cam([1.0, 1.45, 6.4], [-0.4, 3.2, -12], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        { who: 'troffea', at: [-0.7, 0, 1.4], h: H, expr: 'neutre', seed: 0, gest: 'ventre', tilt: 4, look: { x: 1, y: 0 } },
        { who: 'danse4', at: [1.3, 0, -3.5], h: H, expr: 'neutre', seed: 6, walk: true, tilt: -4 },
      ]} />
      <Card k={pop(f, 3)} text="STRASBOURG" sub="juillet 1518" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Troffea: React.FC<ShotProps> = ({ f, d, cue }) => {
  const da = cue(2, 'danser');
  const k = ease(f, da - 6, da + 10);
  const c = keys(f, [{ at: 0, c: cam([0.35, 1.55, 4.0], [0, 1.35, 0.8], 42, 3) }, { at: d, c: cam([0.3, 1.55, 3.6], [0, 1.37, 0.8], 42, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[k > 0.02 ? D('troffea', [0, 0, 0.8], f, 0, k, { expr: k > 0.5 ? 'joie' : 'pense' }) : { who: 'troffea', at: [0, 0, 0.8], h: H, expr: 'pense', seed: 0, gest: 'ventre', tilt: 6 }]} />
      <Card k={pop(f, 2)} text="FRAU TROFFEA" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Seule: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sa = cue(2, 'sans');
  const c = keys(f, [{ at: 0, c: cam([-0.4, 1.5, 4.6], [0, 1.3, 0.3], 44, -4) }, { at: d, c: cam([-0.35, 1.5, 4.2], [0, 1.32, 0.3], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        D('troffea', [0, 0, 0.5], f, 0, 1),
        { who: 'danse2', at: [-0.9, 0, -0.2], h: H, expr: f >= sa ? 'choc' : 'blase', seed: 2, gest: 'menton', tilt: 8, look: { x: 1, y: 0 } },
        { who: 'danse3', at: [0.92, 0, -0.3], h: H, expr: 'gene', seed: 3, gest: 'tete', tilt: -10, look: { x: -1, y: 0 } },
      ]} />
      <Bam k={pop(f, sa) * 0.7} text="SANS MUSIQUE" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Son mari la supplie d'arrêter : elle danse au moins quatre jours. »
const Mari: React.FC<ShotProps> = ({ f, d, cue }) => {
  const su = cue(3, 'supplie');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.05, 1.5, 5.0], [0, 1.35, 0.5], 44, 3) }, { at: d, c: cam([0.0, 1.5, 4.6], [0, 1.37, 0.5], 44, 4), dur: d }], 0.003), f, [{ at: su, amp: 1.5 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        { who: 'mari', at: [-0.55, 0, 0.7], h: H, expr: f >= su ? 'peur' : 'inquiet', seed: 1, hands: MAINS_JOINTES, tilt: 10, look: { x: 1, y: 0.2 }, lean: f >= su ? 8 : 0 },
        D('troffea', [0.55, 0, 0.45], f, 0, 1, { expr: 'joie' }),
      ]} />
    </AbsoluteFill>
  );
};
const Jours: React.FC<ShotProps> = ({ f, d, cue }) => {
  const qu = cue(3, 'quatre');
  const n = Math.min(4, 1 + Math.floor(Math.max(0, f - 2) / Math.max(6, (qu + 12) / 4)));
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.5, 3.3], [0, 1.2, 0], 44, -4) }, { at: d, c: cam([0.0, 1.45, 2.9], [0, 1.22, 0], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[D('troffea', [0, 0, 0], f, 0, 1, { expr: n >= 3 ? 'grimace' : 'joie', flush: n / 6 })]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 40]} /><meshStandardMaterial color="#C0242A" roughness={0.6} /></mesh>
        <spotLight position={[0, 3.4, 1.6]} angle={0.6} penumbra={0.5} intensity={30} distance={7} color="#fff4dc" />
      </St>
      <Fiche k={pop(f, 1)} champ="SYMPTÔME" valeur="DANSE SANS S'ARRÊTER" />
      <Bam k={0.85} text={`JOUR ${n}`} x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Mais en quelques jours, ils sont plus de trente à danser avec elle. »
const Trente: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(4, 'trente');
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 2.2, 7.4], [0, 1.2, -1.0], 44, 0) }], 0.003), f, tr, 30, 0.005);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        D('danse1', [-1.2, 0, 0.6], f, 1), D('troffea', [0, 0, 1.2], f, 0), D('danse2', [1.15, 0, 0.5], f, 2),
        D('danse3', [-0.6, 0, -0.9], f, 3), D('danse4', [0.6, 0, -0.8], f, 4), D('danse6', [1.6, 0, -1.6], f, 6),
      ]}>
        <FouleDanse frame={f} n={24} x={[-2.5, 2.5]} z={[-8, -2.2]} seed={11} />
      </Ru>
      <Bam k={pop(f, tr) * 0.85} text="+ DE 30" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};
const Avec: React.FC<ShotProps> = ({ f, d, cue }) => {
  const av = cue(4, 'avec');
  const k = ease(f, 2, 16);
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.3, 1.55, 3.4], [0, 1.4, 0.3], 42, -4) }, { at: d, c: cam([-0.25, 1.55, 3.0], [0, 1.42, 0.3], 42, -5), dur: d }], 0.003), f, [{ at: av, amp: 1.5 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        D('danse5', [-0.35, 0, 0.3], f, 5, k, { expr: k > 0.4 ? 'choc' : 'blase' }),
        D('troffea', [0.55, 0, -0.4], f, 0, 1, { expr: 'joie' }),
      ]}>
        <FouleDanse frame={f} n={14} x={[-2.4, 2.4]} z={[-7, -2]} seed={13} />
      </Ru>
    </AbsoluteFill>
  );
};

// ===== L5 — « Donc le conseil de la ville appelle les médecins. »
const Conseil: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.55, 1.9], [0, 1.4, TABLE_Z - 0.6], 44, 0) }, { at: d, c: cam([0.2, 1.55, 1.5], [0, 1.4, TABLE_Z - 0.6], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} table acts={[
        { who: 'conseil', at: [-0.55, 0, TABLE_Z - 0.6], h: H, expr: 'inquiet', seed: 1, gest: 'menton', tilt: -8 },
        { who: 'conseil2', at: [0.55, 0, TABLE_Z - 0.55], h: H, expr: 'pense', seed: 3, gest: 'tete', tilt: 8 },
      ]} />
      <Card k={pop(f, 3)} text="LE CONSEIL DE LA VILLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Medecins: React.FC<ShotProps> = ({ f, d }) => {
  const a = walkTo([2.0, 0, -0.4], [0.15, 0, -0.9], f, 0, 26);
  const b = walkTo([2.8, 0, -0.6], [0.85, 0, -1.4], f, 0, 30);
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.55, 3.9], [0.15, 1.35, -1.4], 44, 4) }, { at: d, c: cam([0.2, 1.55, 3.5], [0.15, 1.37, -1.4], 44, 5), dur: d }], 0.003);
  return (
    <Sa c={c} f={f} table acts={[
      { who: 'conseil', at: [-0.55, 0, TABLE_Z - 0.6], h: H, expr: 'joie', seed: 1, gest: 'invite', tilt: 6, look: { x: 1, y: 0 } },
      { who: 'medecin', at: a, h: H, expr: 'malin', seed: 4, walk: f < 26, gest: 'ventre', tilt: -4 },
      { who: 'medecin2', at: b, h: H, expr: 'sournois', seed: 5, walk: f < 30, gest: 'hanches', tilt: 4 },
    ]} />
  );
};

// ===== L6 — « Leur diagnostic : une maladie naturelle, le sang trop chaud. »
const Diagnostic: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sa = cue(6, 'sang');
  const c = keys(f, [{ at: 0, c: cam([-0.15, 1.6, 1.85], [0.3, 1.45, -0.9], 42, -3) }, { at: d, c: cam([-0.1, 1.6, 1.6], [0.3, 1.47, -0.9], 42, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} table focus={[0.3, 1.6, -0.9]} cInf={12} acts={[
        { who: 'medecin', at: [0.3, 0, -0.9], h: H, expr: f >= sa ? 'malin' : 'pense', seed: 4, gest: f >= sa ? 'doigt' : 'explique', talk: true, tilt: -6 },
      ]} />
      <Fiche k={pop(f, sa - 4)} champ="DIAGNOSTIC" valeur="SANG TROP CHAUD" />
    </AbsoluteFill>
  );
};
const Chaud: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ch = cue(6, 'chaud');
  const lv = 0.25 + 0.7 * ease(f, 0, ch + 8);
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 1.3, 3.1], [0, 1.05, 0], 44, 4) }], 0.003), f, ch, 28, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'medecin2', at: [0.38, 0, -0.3], h: H, expr: 'malin', seed: 5, gest: 'montreG', tilt: 8, look: { x: -1, y: 0.3 } }]}>
        <Thermometre at={[-0.35, 0, 0.1]} level={lv} />
        <spotLight position={[0, 3, 2]} angle={0.6} penumbra={0.5} intensity={25} distance={7} color="#fff4dc" />
      </St>
      <Fiche k={1} champ="DIAGNOSTIC" valeur="SANG TROP CHAUD" />
      <Bam k={pop(f, ch) * 0.8} text="TROP CHAUD !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Et leur remède : danser encore plus, jour et nuit, jusqu'à ce que ça passe. »
const Remede: React.FC<ShotProps> = ({ f, d, cue }) => {
  const da = cue(7, 'danser');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.55, 2.6], [0.05, 1.4, -1.5], 44, 4) }, { at: d, c: cam([0.15, 1.55, 2.2], [0.05, 1.42, -1.5], 44, 5), dur: d }], 0.003), f, [{ at: da, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} table acts={[
        { who: 'conseil', at: [-0.65, 0, TABLE_Z - 0.6], h: H, expr: f >= da ? 'choc' : 'pense', seed: 1, gest: f >= da ? 'tete' : 'menton', tilt: 8 },
        f >= da ? D('medecin2', [0.45, 0, -1.2], f, 5, 0.7, { expr: 'malin' }) : { who: 'medecin2', at: [0.45, 0, -1.2], h: H, expr: 'malin', seed: 5, gest: 'doigt', tilt: -6 },
      ]} />
      <Fiche k={pop(f, da - 4)} champ="TRAITEMENT" valeur="DANSER ENCORE PLUS" />
    </AbsoluteFill>
  );
};
const Nuit: React.FC<ShotProps> = ({ f, d, cue }) => {
  const nu = cue(7, 'nuit');
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.6, 3.6], [0, 1.3, -0.5], 44, -4) }, { at: d, c: cam([0.25, 1.6, 3.2], [0, 1.32, -0.5], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} nuit acts={[
        D('danse3', [-0.75, 0, -0.6], f, 3, 0.55, { expr: 'endormi' }),
        D('troffea', [0, 0, 0.2], f, 0, 0.6, { expr: 'blase' }),
        D('danse5', [0.8, 0, -0.7], f, 5, 0.5, { expr: 'endormi' }),
      ]} />
      <Bam k={pop(f, nu) * 0.75} text="JOUR ET NUIT" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Alors la ville transforme deux salles en pistes de danse, monte une estrade au marché aux chevaux, et paie des musiciens. »
const Salles: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.4, 2.3, 4.6], [0, 1.2, -1.5], 44, 0) }, { at: d, c: cam([0.3, 2.2, 4.0], [0, 1.2, -1.5], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        D('danse1', [-0.85, 0, 0.4], f, 1), D('danse4', [0.85, 0, 0.3], f, 4), D('troffea', [0, 0, -0.6], f, 0),
      ]}>
        <FouleDanse frame={f} n={20} x={[-3.8, 3.8]} z={[-5.2, -1.8]} seed={17} />
      </Sa>
      <Card k={pop(f, 2)} text="PISTES DE DANSE" sub="dans les salles des corporations" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const EstradeShot: React.FC<ShotProps> = ({ f, d }) => {
  const z = EZ - 0.75;
  const a = tambourin('musicien', [-0.7, ESTY, z], f, 1);
  const v = vieleux('musicien3', [0.7, ESTY, z], f, 5);
  const c = keys(f, [{ at: 0, c: cam([-0.6, 1.9, EZ + 6.2], [0, 1.6, EZ], 44, 3) }, { at: d, c: cam([-0.5, 1.9, EZ + 5.5], [0, 1.62, EZ], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} estrade acts={[
        a.act, v.act,
        D('danse2', [-0.5, ESTY, EZ + 0.45], f, 2), D('danse6', [0.55, ESTY, EZ + 0.5], f, 6),
      ]}>
        {a.obj}{v.obj}
        <FouleDanse frame={f} n={9} x={[-2.4, 2.4]} z={[EZ + 1.7, EZ + 2.3]} seed={19} s={0.9} />
      </Ru>
      <Card k={pop(f, 2)} text="MARCHÉ AUX CHEVAUX" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Paie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(8, 'paie');
  const k = ease(f, pa - 4, pa + 10);
  const at: V3 = [0.45, 0, 0.3];
  const b = fifreur('musicien2', at, f, 3, { expr: 'grin' });
  const bourse = [-0.08 + k * 0.3, 0.98, 0.55] as V3;
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 1.5, 3.9], [0.0, 1.3, 0.3], 42, -4) }], 0.003), f, pa, 28, 0.005);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} focus={[0.05, 1.3, 0.3]} cInf={12} acts={[
        { who: 'conseil', at: [-0.45, 0, 0.3], h: H, expr: 'gene', seed: 1, face: 0, hands: { r: { x: Math.round(100 + k * 40), y: -170 } }, tilt: 6 },
        f >= pa ? { ...b.act, hands: { l: { x: -110, y: -170 }, r: { x: 60, y: -170 } }, expr: 'grin' } : b.act,
      ]}>
        {f < pa && b.obj}
        <Bourse at={bourse} s={1.4} />
      </Ru>
      <Bam k={pop(f, pa) * 0.85} text="PAYÉS !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Elle engage même des costauds pour tenir debout ceux qui s'écroulent. »
const Costauds: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(9, 'costauds');
  const dd = danse(f, 3, 0.55);
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.5, 4.0], [0, 1.3, 0.3], 44, 4) }, { at: d, c: cam([0.15, 1.5, 3.6], [0, 1.32, 0.3], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        { who: 'costaud', at: [-0.6, 0, 0.2], h: H * 1.06, expr: 'colere', seed: 2, hands: { r: { x: 118, y: -236 }, l: { x: -60, y: -176 } }, tilt: 6, look: { x: 1, y: 0 } },
        { who: 'costaud2', at: [0.6, 0, 0.2], h: H * 1.06, expr: 'neutre', seed: 4, hands: { l: { x: -118, y: -236 }, r: { x: 60, y: -176 } }, tilt: -6, look: { x: -1, y: 0 } },
        { who: 'danse3', at: [0, 0.04 + dd.hop * 0.4, 0.35], h: H, expr: 'endormi', seed: 3, hands: { l: { x: -112, y: -250 }, r: { x: 112, y: -250 } }, feet: dd.feet, tilt: 14 + dd.tilt * 0.4 },
      ]} />
      <Bam k={pop(f, co) * 0.75} text="LES COSTAUDS" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};
const Ecroulent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ec = cue(9, "s'écroulent");
  const fall = ease(f, ec - 6, ec + 6) - ease(f, ec + 10, ec + 20) * 0.8;
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.3, 1.45, 3.5], [0, 1.15, 0.2], 42, -5) }, { at: d, c: cam([-0.25, 1.45, 3.1], [0, 1.17, 0.2], 42, -6), dur: d }], 0.003), f, [{ at: ec + 2, amp: 2.5 }]);
  const catchIt = f >= ec + 8;
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        fall < 0.05 ? D('danse4', [0.1, 0, 0.3], f, 4, 0.6, { expr: 'endormi' }) : { who: 'danse4', at: [0.1, 0, 0.3], h: H, expr: catchIt ? 'gene' : 'choc', seed: 4, lean: -42 * fall, hands: { l: { x: -120, y: -260 }, r: { x: 120, y: -120 } }, tilt: -12 },
        { who: 'costaud', at: [catchIt ? -0.55 : -1.1, 0, 0.1], h: H * 1.06, expr: catchIt ? 'colere' : 'choc', seed: 2, walk: !catchIt && f > ec - 4, hands: catchIt ? { l: { x: 40, y: -230 }, r: { x: 130, y: -210 } } : undefined, gest: catchIt ? undefined : 'hanches', tilt: 8, look: { x: 1, y: 0 } },
      ]} />
      <Bam k={pop(f, ec + 2) * 0.8} text="OUPS" x={700} y={1150} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L10 — « En fait, la musique et le spectacle attiraient de nouveaux danseurs. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const no = cue(10, 'nouveaux');
  const k = ease(f, no - 6, no + 8);
  const z = EZ - 0.75;
  const a = tambourin('musicien', [-0.7, ESTY, z], f, 1);
  const b = fifreur('musicien2', [0.7, ESTY, z], f, 3);
  const c = kicks(keys(f, [{ at: 0, c: cam([0.3, 1.6, EZ + 7.6], [0, 1.4, EZ + 1.4], 44, 0) }, { at: no, c: cam([0.25, 1.6, EZ + 6.8], [0, 1.42, EZ + 1.4], 44, 3) }]), f, [{ at: no, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} estrade acts={[
        a.act, b.act,
        D('danse1', [-0.5, ESTY, EZ + 0.5], f, 1), D('troffea', [0.5, ESTY, EZ + 0.45], f, 0),
        k > 0.05 ? D('danse5', [-0.75, 0, EZ + 2.9], f, 5, k, { expr: 'choc' }) : { who: 'danse5', at: [-0.75, 0, EZ + 2.9], h: H, expr: 'grin', seed: 5, gest: 'ventre', tilt: 6 },
        k > 0.05 ? D('danse4', [0.8, 0, EZ + 3.0], f, 4, k, { expr: 'joie' }) : { who: 'danse4', at: [0.8, 0, EZ + 3.0], h: H, expr: 'joie', seed: 4, gest: 'hanches', tilt: -6 },
      ]}>
        {a.obj}{b.obj}
        <FouleDanse frame={f} n={16} x={[-2.5, 2.5]} z={[EZ + 1.7, EZ + 2.4]} seed={23} />
      </Ru>
      <Fiche k={pop(f, 2)} champ="EFFET SECONDAIRE" valeur="ENCORE PLUS DE DANSEURS" />
    </AbsoluteFill>
  );
};

// ===== L11 — « C'est comme vouloir arrêter un fou rire en racontant d'autres blagues. »
const FouRire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const bl = cue(11, 'blagues');
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 1.5, 4.8], [0, 1.25, 0], 44, 4) }], 0.003), f, bl, 28, 0.005);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'danse2', at: [-0.65, 0, -0.1], h: H, expr: 'rire', laugh: true, seed: 2, gest: 'ventre', tilt: -8 },
        { who: 'mari', at: [0, 0, 0.25], h: H, expr: 'grin', seed: 1, gest: 'explique', talk: true, tilt: 6 },
        { who: 'danse6', at: [0.65, 0, -0.1], h: H, expr: 'rire', laugh: true, seed: 6, gest: 'tete', tilt: 8 },
      ]}>
        <spotLight position={[0, 3.2, 2]} angle={0.7} penumbra={0.5} intensity={25} distance={7} color="#fff4dc" />
      </St>
      <Bam k={pop(f, bl) * 0.85} text="HA HA HA !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Un mois plus tard, une chronique compte quatre cents danseurs. »
const Chronique: React.FC<ShotProps> = ({ f, d, cue }) => {
  const qu = cue(12, 'quatre');
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 5.2, 10.5], [0, 0.9, -5], 46, 0) }], 0.003), f, qu, 30, 0.004);
  const z = EZ - 0.75;
  const a = tambourin('musicien', [-0.7, ESTY, z], f, 1);
  const v = vieleux('musicien3', [0.7, ESTY, z], f, 5);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} estrade acts={[a.act, v.act, D('troffea', [0, ESTY, EZ + 0.5], f, 0)]}>
        {a.obj}{v.obj}
        <FouleDanse frame={f} n={260} x={[-2.6, 2.6]} z={[-22, 3]} seed={29} exclude={(x, z2) => Math.abs(z2 - EZ) < 1.8 && Math.abs(x) < 2.4} />
      </Ru>
      <Card k={pop(f, 2)} text="UN MOIS PLUS TARD" sub="selon une chronique" y={250} rot={-3} />
      <Bam k={pop(f, qu) * 0.95} text="400" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Le conseil fait demi-tour : musique et danse interdites dans toute la ville. »
const DemiTour: React.FC<ShotProps> = ({ f, d, cue }) => {
  const de = cue(13, 'demi');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.55, 1.7], [0, 1.4, TABLE_Z - 0.6], 42, -3) }, { at: d, c: cam([0.15, 1.55, 1.35], [0, 1.42, TABLE_Z - 0.6], 42, -4), dur: d }], 0.003), f, [{ at: de, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} table acts={[
        { who: 'conseil', at: [-0.5, 0, TABLE_Z - 0.6], h: H, expr: 'colere', seed: 1, gest: 'doigt', tilt: -8 },
        { who: 'conseil2', at: [0.55, 0, TABLE_Z - 0.55], h: H, expr: 'colere', seed: 3, gest: 'hanches', tilt: 8 },
      ]} />
      <Fiche k={pop(f, 2)} champ="NOUVEAU TRAITEMENT" valeur="MUSIQUE INTERDITE" />
    </AbsoluteFill>
  );
};
const Interdites: React.FC<ShotProps> = ({ f, d, cue }) => {
  const it = cue(13, 'interdites');
  const a = tambourin('musicien', [-0.45, 0, 0.4], f, 1, f < it, { expr: f >= it ? 'gene' : 'joie' });
  const c = kicks(keys(f, [{ at: 0, c: cam([0.3, 1.55, 3.9], [0.1, 1.4, 0.0], 44, 4) }, { at: d, c: cam([0.25, 1.55, 3.5], [0.1, 1.42, 0.0], 44, 5), dur: d }], 0.003), f, [{ at: it, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        a.act,
        { who: 'costaud', at: [0.55, 0, 0.1], h: H * 1.06, expr: 'colere', seed: 2, gest: f >= it ? 'doigt' : 'hanches', tilt: -6, look: { x: -1, y: 0 } },
      ]}>
        {a.obj}
        <group position={[0.05, 0, -1.0]}>
          <mesh position={[0, 0.9, -0.03]} castShadow><boxGeometry args={[0.08, 1.8, 0.06]} /><meshStandardMaterial color="#5a3a22" roughness={0.9} /></mesh>
          <Affiche at={[0, 1.95, 0.01]} lines={['ORDONNANCE', 'MUSIQUE', 'ET DANSE', 'INTERDITES']} w={0.9} h={1.0} id="interdit" />
        </group>
      </Ru>
      <Bam k={pop(f, it) * 0.85} text="INTERDIT !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Bonne nouvelle pour les mariés : ils ont encore le droit de danser. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.55, 3.6], [0, 1.35, 0], 44, -3) }, { at: d, c: cam([0.15, 1.55, 3.2], [0, 1.37, 0], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        D('danse1', [-0.42, 0, 0.1], f, 1, 0.8, { expr: 'joie', flush: 0.5 }),
        D('danse5', [0.42, 0, 0.0], f, 5, 0.8, { expr: 'grin' }),
      ]} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" sub="pour les mariés" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Mauvaise nouvelle : pas de tambour, seulement des instruments à cordes. »
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ta = cue(15, 'tambour');
  const a = tambourin('musicien', [0.45, 0, -0.1], f, 1, f < ta, { expr: f >= ta ? 'peur' : 'joie' });
  const c = kicks(keys(f, [{ at: 0, c: cam([0.0, 1.55, 3.5], [0, 1.35, 0], 44, 4) }, { at: d, c: cam([0.0, 1.55, 3.1], [0, 1.37, 0], 44, 5), dur: d }], 0.003), f, [{ at: ta, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        a.act,
        { who: 'conseil2', at: [-0.5, 0, 0.1], h: H, expr: 'colere', seed: 3, gest: 'doigt', tilt: 8, look: { x: 1, y: 0 } },
      ]}>
        {a.obj}
      </Sa>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Bam k={pop(f, ta) * 0.62} text="PAS DE TAMBOUR" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};
const Cordes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(15, 'cordes');
  const v = vieleux('musicien3', [0.5, 0, -0.4], f, 5);
  const c = punch(keys(f, [{ at: 0, c: cam([-0.2, 1.55, 3.0], [0.05, 1.35, -0.2], 42, -5) }], 0.003), f, co, 28, 0.005);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={[0.5, 1.4, -0.4]} cInf={11} acts={[
        v.act,
        D('danse1', [-0.45, 0, 0.0], f, 1, 0.35, { expr: 'blase' }),
      ]}>
        {v.obj}
      </Sa>
      <Bam k={pop(f, co) * 0.75} text="CORDES SEULEMENT" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Les danseurs sont emmenés à Saverne, au sanctuaire de saint Guy. »
const Saverne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.4, 2.0, 3.6], [0, 1.4, -4.0], 44, 0) }, { at: d, c: cam([0.3, 1.95, 3.0], [0, 1.4, -4.0], 44, 3), dur: d }], 0.003);
  const w = (z0: number, z1: number) => walkTo([0, 0, z0], [0, 0, z1], f, 0, d + 20);
  return (
    <AbsoluteFill>
      <Eg c={c} f={f} acts={[
        { who: 'pretre', at: [0.05, 0, -5.4], h: H, expr: 'neutre', seed: 7, gest: 'invite', tilt: 4 },
        { who: 'troffea', at: [w(-1.4, -3.4)[0] - 0.25, 0, w(-1.4, -3.4)[2]], h: H, expr: 'blase', seed: 0, walk: true, tilt: -6 },
        { who: 'danse3', at: [0.3, 0, w(-2.0, -4.0)[2]], h: H, expr: 'endormi', seed: 3, walk: true, tilt: 6 },
        { who: 'danse5', at: [-0.1, 0, w(-0.9, -2.7)[2]], h: H, expr: 'gene', seed: 5, walk: true, tilt: -4 },
      ]} />
      <Card k={pop(f, 3)} text="SAVERNE" sub="sanctuaire de saint Guy" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « On leur met une petite croix dans les mains et des souliers rouges aux pieds. »
const CroixShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const cr = cue(17, 'croix');
  const at: V3 = [-0.3, 0, -2.0];
  const has = f >= cr - 2;
  const c = keys(f, [{ at: 0, c: cam([0.05, 1.55, 0.6], [0, 1.4, -2.0], 42, 4) }, { at: d, c: cam([0.05, 1.55, 0.25], [0, 1.42, -2.0], 42, 5), dur: d }], 0.003);
  return (
    <Eg c={c} f={f} focus={[-0.3, 1.4, -2.0]} cInf={12} acts={[
      { who: 'danse3', at, h: H, expr: has ? 'joie' : 'blase', seed: 3, face: 0, hands: has ? { l: { x: -6, y: -232 }, r: { x: 22, y: -228 } } : { l: { x: -60, y: -168 }, r: { x: 60, y: -168 } }, tilt: has ? -8 : 6 },
      { who: 'pretre', at: [0.5, 0, -2.3], h: H, expr: 'joie', seed: 7, face: 0, hands: { l: { x: -120, y: -230 }, r: { x: 60, y: -170 } }, tilt: -6, look: { x: -1, y: 0 } },
    ]}>
      <Croix at={has ? pt(at, H, { x: 8, y: -258 }, 0.12) : pt([0.5, 0, -2.3], H, { x: -128, y: -258 }, 0.12)} s={1.3} />
    </Eg>
  );
};
const Souliers: React.FC<ShotProps> = ({ f, d, cue }) => {
  const so = cue(17, 'souliers');
  const c = punch(keys(f, [{ at: 0, c: cam([0.45, 1.0, 1.35], [0, 0.4, 0], 40, -4) }], 0.003), f, so, 30, 0.005);
  return (
    <AbsoluteFill>
      <Eg c={c} f={f} focus={[0, 0.42, 0]} cInf={14}>
        <Coussin at={[0, 0.34, 0]} s={1.0} />
        <Soulier at={[-0.1, 0.4, 0.02]} ry={0.25} s={1.25} />
        <Soulier at={[0.12, 0.4, -0.02]} ry={0.1} s={1.25} />
        <Croix at={[0, 0.78, -0.25]} s={1.6} or />
        <spotLight position={[0.5, 2.6, 1.2]} angle={0.45} penumbra={0.5} intensity={18} distance={5} color="#fff0d0" />
      </Eg>
      <Bam k={pop(f, so) * 0.75} text="SOULIERS ROUGES" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L18 — « À la fin de l'été, la danse s'arrête enfin. »
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ar = cue(18, "s'arrête");
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.8, EZ + 7.0], [0, 1.4, EZ + 1.6], 44, 0) }, { at: d, c: cam([0.25, 1.75, EZ + 6.3], [0, 1.4, EZ + 1.6], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} estrade acts={[
        { who: 'troffea', at: [-0.4, 0, EZ + 3.4], h: H, expr: f >= ar ? 'blase' : 'endormi', seed: 0, gest: 'ventre', tilt: -12 },
        { who: 'mari', at: [0.45, 0, EZ + 3.2], h: H, expr: 'joie', seed: 1, hands: { l: { x: -120, y: -230 }, r: { x: 40, y: -180 } }, tilt: 8, look: { x: -1, y: 0 } },
      ]} />
      <Fiche k={pop(f, 2)} champ="ÉTAT DU PATIENT" valeur="GUÉRIS" tampon="FIN DE L'ÉTÉ" kt={ease(f, ar - 2, ar + 6)} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Quant à Frau Troffea, un médecin célèbre écrira qu'elle avait commencé pour énerver son mari. »
const Paracelse: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.5, -0.2], [0, 1.3, TABLE_Z - 0.6], 42, 4) }, { at: d, c: cam([0.25, 1.5, -0.5], [0, 1.32, TABLE_Z - 0.6], 42, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} nuit table acts={[{ who: 'medecin', at: [0, 0, TABLE_Z - 0.6], h: H, expr: 'malin', seed: 4, gest: 'ecrit', tilt: -8 }]}>
        <Bougie at={[0.75, TABLE_Y, TABLE_Z - 0.05]} f={f} light={0.9} />
      </Sa>
      <Card k={pop(f, 2)} text="PARACELSE" sub="médecin célèbre" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Enerver: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ma = cue(19, 'mari');
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 1.55, 4.3], [0, 1.4, 0.5], 44, 4) }], 0.003), f, ma - 6, 30, 0.006);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        D('troffea', [0.45, 0, 0.6], f, 0, 1, { expr: f >= ma - 8 ? 'clin' : 'malin' }),
        { who: 'mari', at: [-0.5, 0, 0.55], h: H, expr: 'colere', seed: 1, gest: 'hanches', tilt: -12, look: { x: 1, y: 0 }, flush: 0.8 },
      ]} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, musiciens: Musiciens, malades: Malades, arreter: Arreter, juillet: Juillet, troffea: Troffea, seule: Seule,
  mari: Mari, jours: Jours, trente: Trente, avec: Avec, conseil: Conseil, medecins: Medecins, diagnostic: Diagnostic, chaud: Chaud,
  remede: Remede, nuit: Nuit, salles: Salles, estrade: EstradeShot, paie: Paie, costauds: Costauds, ecroulent: Ecroulent,
  enfait: EnFait, fourire: FouRire, chronique: Chronique, demitour: DemiTour, interdites: Interdites, bonne: Bonne,
  mauvaise: Mauvaise, cordes: Cordes, saverne: Saverne, croix: CroixShot, souliers: Souliers, fin: Fin, paracelse: Paracelse,
  enerver: Enerver,
};
