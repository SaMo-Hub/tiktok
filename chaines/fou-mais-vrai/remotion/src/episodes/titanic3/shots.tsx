import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam as Bam0 } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Studio } from '../loto3/Decors';
import { Label } from '../hasard3/objets';
import { Eclat } from '../miroir3/objets';
import { Explosion, Crane } from '../gage3/objets';
import { Gerbe } from '../boulets3/objets';
import { Canot } from '../huile3/Decors';
import { Bulles, JetEau } from '../huile3/objets';
import { LOOKS } from './cast';
import { AmbL, CANOT, CANOT_SOL, HUBLOTS, Large, LITS, Pont, QUILLE_Y, Salle, SousMer } from './Decors';
import { Bebe, Brosse, Croiseur, Iceberg, Livree, Mine, Paquebot } from './objets';

// Épisode 37 en 3D : « La femme qui a survécu au Titanic… et à ses deux navires jumeaux » (Violet Jessop).
// Style v2 (comme tickets3). Gabarit « les trois billets » : une fiche d'équipage (`Billet` : NAVIRE N° 1 à 3, nom,
// année, tampon rouge de la catastrophe puis tampon vert SURVIVANTE) marque chaque navire.
// Lieux : la pleine mer à l'échelle des paquebots (`Large` : port, jour, matin, nuit), le pont des embarcations
// (`Pont`), la salle de malades du Britannic (`Salle`), sous la coque (`SousMer`) et le studio (loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });
type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const GRADE: Record<AmbL, P['grade']> = { jour: 'jour', port: 'jour', matin: 'dore', nuit: 'nuit' };

const Mer: React.FC<SceneP & { amb?: AmbL; flash?: number }> = ({ c, f, focus, cInf, acts = [], children, amb = 'jour', flash = 0 }) => (
  <Scene3D cam={c} post={v2(GRADE[amb], c, focus, cInf)} env={amb === 'nuit' ? 0.15 : 0.35}>
    <Large frame={f} amb={amb} flash={flash}>{children}</Large>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Po: React.FC<SceneP & { amb?: AmbL; canot?: boolean; cheminee?: string; couvertures?: boolean }> = ({ c, f, focus, cInf, acts = [], children, amb = 'jour', canot, cheminee, couvertures }) => (
  <Scene3D cam={c} post={v2(GRADE[amb], c, focus, cInf)} env={amb === 'nuit' ? 0.15 : 0.35}>
    <Pont frame={f} amb={amb} canot={canot} cheminee={cheminee} couvertures={couvertures}>{children}</Pont>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Sa: React.FC<SceneP & { ouverts?: number; eau?: number }> = ({ c, f, focus, cInf, acts = [], children, ouverts, eau }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Salle ouverts={ouverts} eau={eau}>{children}</Salle>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.25}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Sm: React.FC<SceneP & { coqueX?: number; fond?: boolean }> = ({ c, f, focus, cInf, acts = [], children, coqueX, fond }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25}>
    <SousMer frame={f} coqueX={coqueX} fond={fond}>{children}</SousMer>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385;
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
// Point du panneau d'un personnage (unités de marionnette : x vers la droite de l'image, y vers le bas), vu de `c`
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const LL: React.FC<{ c: CamSpec; at: V3; text: string; color?: string; sub?: string; s?: number; k?: number }> = ({ c, at, k = 1, s = 1, ...rest }) =>
  k <= 0 ? null : <Label at={at} ry={faceCam(c, at)} s={s * Math.min(1, k)} {...rest} />;
const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, ...p }) => <Bam0 k={k * Math.min(1, 9 / p.text.length)} {...p} />;
const BRAS = { l: { x: -40, y: -175 }, r: { x: 40, y: -175 } }; // bras qui bercent
const BRAS_H = { l: { x: -40, y: -232 }, r: { x: 40, y: -232 } }; // bercer au-dessus du plat-bord d'un canot
const BUFF = '#D8A04A';
const CUNARD = '#C8401E';

// Canot sur la mer (Large) : origine du canot à y = 0,25 ; pieds des gens à `pied(f)`
const canotY = (f: number, s = 0) => 0.25 + Math.sin((f + s) / 18) * 0.06;
const CanotMer: React.FC<{ at: V3; f: number; ry?: number; s?: number }> = ({ at, f, ry = 0, s = 0 }) => (
  <group position={[at[0], canotY(f, s) + at[1], at[2]]} rotation={[Math.sin((f + s) / 23) * 0.03, ry, Math.sin((f + s) / 29) * 0.02]}><Canot /></group>
);
const pied = (f: number, s = 0) => canotY(f, s) - 0.2;

// ---- cartons
// Promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 215, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '10px 40px 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>ELLE A SURVÉCU</div>
    <div style={{ fontWeight: 1000, fontSize: 96, lineHeight: 1.05, color: '#C8302A', letterSpacing: 2, whiteSpace: 'nowrap', WebkitTextStroke: `4px ${C.ink}` }}>AUX 3 JUMEAUX</div>
  </div>
);
// Fiche d'équipage (gabarit de l'épisode) : un navire, son année, le tampon de la catastrophe, le tampon SURVIVANTE
const Tampon: React.FC<{ k: number; text: string; color: string; rot: number; x: number; y: number; size?: number }> = ({ k, text, color, rot, x, y, size = 64 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1 + (1 - Math.min(1, k)) * 1.2})`, opacity: Math.min(1, k * 1.5), border: `7px solid ${color}`, borderRadius: 12, padding: '2px 18px', color, fontWeight: 1000, fontSize: size, whiteSpace: 'nowrap', background: 'rgba(244,238,220,0.55)', letterSpacing: 2 }}>{text}</div>
  );
const Billet: React.FC<{ k: number; n: number; nom: string; annee: string; cata?: string; kc?: number; ks?: number }> = ({ k, n, nom, annee, cata, kc = 0, ks = 0 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 205, width: 860, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT }}>
      <div style={{ position: 'relative', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, boxShadow: '0 12px 0 rgba(0,0,0,0.4)', overflow: 'hidden' }}>
        <div style={{ background: '#1C2238', color: '#F4EEDC', fontWeight: 1000, fontSize: 40, padding: '8px 26px', display: 'flex', justifyContent: 'space-between', letterSpacing: 2 }}>
          <span>FICHE D'ÉQUIPAGE</span><span style={{ color: '#E8C048' }}>V. JESSOP</span>
        </div>
        <div style={{ padding: '6px 26px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 1000, fontSize: 40, color: '#8A6A3A', letterSpacing: 2 }}>NAVIRE N° {n}</div>
            <div style={{ fontWeight: 1000, fontSize: 112, lineHeight: 1.0, color: C.ink, whiteSpace: 'nowrap' }}>{nom}</div>
          </div>
          <div style={{ fontWeight: 1000, fontSize: 56, color: C.ink, background: '#E8C048', borderRadius: 14, padding: '4px 18px', border: `5px solid ${C.ink}` }}>{annee}</div>
        </div>
        {(cata || ks > 0) && <div style={{ height: 104 }} />}
        <div style={{ height: 14, background: 'repeating-linear-gradient(90deg, #C8302A 0 40px, #F4EEDC 40px 60px)' }} />
        {cata && <Tampon k={kc} text={cata} color="#C8302A" rot={-6} x={250} y={268} size={52} />}
        <Tampon k={ks} text="SURVIVANTE ✓" color="#2A8A3A" rot={5} x={630} y={268} size={56} />
      </div>
    </div>
  );
// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 230 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 72, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 1000, fontSize: 44, color: '#B8402A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// Plateau de service (tasses)
const Plateau: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh><boxGeometry args={[0.42, 0.02, 0.28]} /><meshStandardMaterial color="#C8C0B0" metalness={0.6} roughness={0.3} /></mesh>
    {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.045, 0]}><cylinderGeometry args={[0.045, 0.035, 0.07, 12]} /><meshStandardMaterial color="#F8F6F0" roughness={0.3} /></mesh>)}
  </group>
);
const Valise: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh castShadow><boxGeometry args={[0.5, 0.36, 0.16]} /><meshStandardMaterial color="#6A3A22" roughness={0.7} /></mesh>
    <mesh position={[0, 0.2, 0]}><torusGeometry args={[0.06, 0.012, 6, 12, Math.PI]} /><meshStandardMaterial color="#2A1A10" /></mesh>
  </group>
);

// ===== L0 — « Le Titanic n'était même pas son pire naufrage. » (nuit : le Titanic s'enfonce, elle est dans un canot)
const VJ0: V3 = [-0.3, 0, 0.05];
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.75, 4.3], [0.05, 1.45, 0], 44, -4) }, { at: d, c: cam([0.2, 1.72, 3.9], [0.05, 1.45, 0], 44, -5), dur: d }], 0.003);
  const y = pied(f);
  const at: V3 = [VJ0[0], y, VJ0[2]];
  return (
    <AbsoluteFill>
      <Mer amb="nuit" c={c} f={f} acts={[
        { who: 'violet', at, h: H, expr: 'blase', seed: 1, hands: BRAS_H, tilt: 10, look: { x: 0.4, y: 0 } },
        { who: 'passagere', at: [0.6, y, -0.45], h: H, expr: 'peur', seed: 2, hands: { l: { x: -60, y: -320 }, r: { x: 60, y: -320 } }, tilt: -6, look: { x: -0.5, y: 0.2 } },
      ]}>
        <CanotMer at={[0, 0, 0]} f={f} />
        <Bebe at={onBoard(at, c, 0, -236, 0.14)} s={1.35} rot={[0, faceCam(c, at) + Math.PI / 2 + 1.4, 0.15]} />
        <Paquebot at={[-40, 0, -330]} ry={0.9} nuit pitch={-0.16} enfonce={9} />
      </Mer>
      <Promesse />
    </AbsoluteFill>
  );
};
const Pire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pi = cue(0, 'pire');
  const c = kicks(keys(f, [{ at: 0, c: cam([300, 26, 360], [-10, 12, 0], 40, 3) }, { at: d, c: cam([270, 24, 330], [-10, 12, 0], 40, 4), dur: d }], 0.003), f, [{ at: 3, amp: 2.6 }]);
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f} flash={f < 6 ? 0.5 * (1 - f / 6) : 0}>
        <Paquebot livree="hopital" pitch={-0.02} />
        <Explosion at={[40, 0, 16]} t={(f + 4) / 40} s={26} />
        <Gerbe at={[40, 0, 16]} t={(f + 2) / 14} s={8} />
      </Mer>
      <Promesse />
      <Bam k={pop(f, Math.max(2, pi - 0))} text="BOUM !" x={540} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Cette femme a aussi survécu à ses deux navires jumeaux. » (studio : les trois maquettes)
const MAQ: { at: V3; liv: Livree; nom: string; an: string }[] = [
  { at: [-0.72, 0.95, -0.9], liv: 'olympic', nom: 'OLYMPIC', an: '1911' },
  { at: [0, 2.05, -2.6], liv: 'olympic', nom: 'TITANIC', an: '1912' },
  { at: [0.72, 0.95, -0.9], liv: 'hopital', nom: 'BRITANNIC', an: '1916' },
];
const Socle: React.FC<{ at: V3 }> = ({ at }) => <mesh position={[at[0], at[1] / 2, at[2]]}><cylinderGeometry args={[0.32, 0.38, at[1], 14]} /><meshStandardMaterial color="#2A2A3A" roughness={0.6} /></mesh>;
const Jumeaux: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ju = cue(1, 'jumeaux');
  const c = keys(f, [{ at: 0, c: cam([0, 1.75, 5.2], [0, 1.45, -1], 46, 0) }, { at: d, c: cam([0, 1.72, 4.8], [0, 1.45, -1], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'violet', at: [0, 0, 0.9], h: H, expr: f >= ju ? 'grin' : 'malin', seed: 1, gest: 'hanches', tilt: 6 }]}>
        {MAQ.map((m, i) => (
          <group key={i}>
            <Socle at={m.at} />
            <group position={[m.at[0], m.at[1] + 0.08 * 0.0085 * 12, m.at[2]]} rotation={[0, -1.25 + Math.sin(f / 40 + i) * 0.05, 0]}>
              <Paquebot livree={m.liv} s={0.0075} />
            </group>
            <LL c={c} at={[m.at[0], m.at[1] + 0.62, m.at[2]]} text={m.nom} sub={m.an} s={0.34} k={pop(f, 4 + i * 5)} color={i === 1 ? '#FF6A4A' : '#FFD84A'} />
          </group>
        ))}
      </St>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « En 1911, Violet Jessop est hôtesse sur l'Olympic, le plus grand paquebot du monde. »
const Hotesse: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(2, 'Violet');
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.6, 3.9], [0.1, 1.15, -1.2], 46, 0) }, { at: d, c: cam([0.7, 1.58, 3.5], [0.1, 1.15, -1.2], 46, 3), dur: d }], 0.003);
  const at: V3 = [-0.35, 0, -1.0];
  return (
    <AbsoluteFill>
      <Po amb="jour" c={c} f={f} cheminee={BUFF} acts={[
        { who: 'violet', at, h: H, expr: 'joie', seed: 1, hands: { l: { x: -30, y: -190 }, r: { x: 50, y: -190 } }, tilt: 8, talk: true },
        { who: 'dame', at: [0.75, 0, -1.5], h: H, expr: 'malin', seed: 3, gest: 'menton', tilt: -6 },
      ]}>
        <Plateau at={onBoard(at, c, 10, -195, 0.2)} />
      </Po>
      <NameTag k={pop(f, vi)} name="VIOLET JESSOP" role="HÔTESSE · 23 ANS" />
    </AbsoluteFill>
  );
};
const Olympic: React.FC<ShotProps> = ({ f, d, cue }) => {
  const gr = cue(2, 'grand');
  const c = punch(keys(f, [{ at: 0, c: cam([330, 22, 330], [-10, 14, 0], 40, 0) }, { at: d, c: cam([300, 26, 300], [-10, 14, 0], 40, -3), dur: d }], 0.002), f, gr, 30, 0.005);
  return (
    <AbsoluteFill>
      <Mer amb="port" c={c} f={f}>
        <Paquebot livree="olympic" />
      </Mer>
      <Billet k={pop(f, 2)} n={1} nom="OLYMPIC" annee="1911" />
    </AbsoluteFill>
  );
};

// ===== L3 — « Mais à peine sorti du port, un navire de guerre l'éperonne en plein flanc. »
const IMPACT: V3 = [-88, 0, 14.5];
const RY_H = Math.atan2(106, 60);
const hawkeAt = (t: number): V3 => {
  const L = 55; // demi-longueur du Hawke : son avant touche le flanc à t = 1
  const dx = Math.cos(RY_H), dz = -Math.sin(RY_H);
  const back = (1 - t) * 160 + L;
  return [IMPACT[0] - dx * back, 0, IMPACT[2] - dz * back];
};
const Croiseur1: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ep = cue(3, "l'éperonne");
  const t = Math.min(1, 0.25 + 0.75 * lin(f, 0, ep));
  const hp = hawkeAt(t);
  const dx = Math.cos(RY_H), dz = -Math.sin(RY_H);
  const c = cam([hp[0] - dx * 95 + 28, 16, hp[2] - dz * 95 + 10], [IMPACT[0], 8, IMPACT[2]], 42, -4);
  return (
    <AbsoluteFill>
      <Mer amb="port" c={c} f={f}>
        <Paquebot livree="olympic" />
        <Croiseur at={hawkeAt(t)} ry={RY_H} />
      </Mer>
      <Bam k={pop(f, 6)} text="HMS HAWKE" x={540} y={1180} rot={-4} />
    </AbsoluteFill>
  );
};
const Choc: React.FC<ShotProps> = ({ f, d }) => {
  const c = kicks(keys(f, [{ at: 0, c: cam([-10, 10, 120], [-100, 8, 30], 40, 5) }], 0.004), f, [{ at: 2, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Mer amb="port" c={c} f={f}>
        <Paquebot livree="olympic" trou={f > 2} />
        <Croiseur at={hawkeAt(1 - Math.max(0, f - 12) * 0.004)} ry={RY_H} />
        <Gerbe at={[IMPACT[0] + 4, 0, IMPACT[2] + 6]} t={f / 14} s={5} />
      </Mer>
      <Bam k={pop(f, 2)} text="CRAC !" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Deux compartiments inondés, et pas un seul mort. »
const Trou: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-62, 5, 62], [-88, 4, 14], 42, -3) }, { at: d, c: cam([-66, 5, 56], [-88, 4, 14], 42, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Mer amb="port" c={c} f={f}>
        <Paquebot livree="olympic" trou />
        <Croiseur at={hawkeAt(0.82)} ry={RY_H} />
      </Mer>
      <Bam k={pop(f, 4)} text="2 COMPARTIMENTS" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};
const Aucun: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(4, 'mort');
  const c = punch(keys(f, [{ at: 0, c: cam([0.3, 1.55, 4.4], [0.1, 1.15, -1.2], 46, 0) }], 0.003), f, mo, 25, 0.006);
  const ok = f >= mo;
  return (
    <AbsoluteFill>
      <Po amb="jour" c={c} f={f} cheminee={BUFF} acts={[
        { who: 'passager', at: [-0.85, 0, -1.4], h: H, expr: ok ? 'joie' : 'inquiet', seed: 2, gest: ok ? 'leve' : 'tete', tilt: -6 },
        { who: 'violet', at: [0.05, 0, -0.9], h: H, expr: ok ? 'grin' : 'pense', seed: 1, gest: ok ? 'hanches' : 'menton', tilt: 8 },
        { who: 'dame', at: [0.9, 0, -1.5], h: H, expr: ok ? 'rire' : 'peur', seed: 3, laugh: ok, tilt: 6 },
      ]} />
      <Billet k={1} n={1} nom="OLYMPIC" annee="1911" cata="COLLISION" kc={pop(f, 3)} ks={pop(f, mo)} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Donc l'année suivante, elle embarque sur son jumeau tout neuf : le Titanic. »
const Embarque: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.6, 4.4], [-0.2, 1.1, -1], 44, 4) }, { at: d, c: cam([0.7, 1.6, 4.1], [-0.2, 1.1, -1], 44, 3), dur: d }], 0.003);
  const at: V3 = [-1.7 + lin(f, 0, d) * 1.6, 0, -1.0];
  return (
    <AbsoluteFill>
      <Po amb="jour" c={c} f={f} cheminee={BUFF} acts={[
        { who: 'violet', at, h: H, expr: 'joie', seed: 1, walk: true, hands: { l: { x: -40, y: -150 }, r: { x: 70, y: -120 } }, tilt: 6 },
      ]}>
        <Valise at={onBoard(at, c, 75, -95, 0.08)} />
      </Po>
    </AbsoluteFill>
  );
};
const Titanic: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ti = cue(5, 'Titanic');
  const c = punch(keys(f, [{ at: 0, c: cam([-260, 30, 380], [10, 16, 0], 40, 3) }, { at: d, c: cam([-240, 28, 350], [10, 16, 0], 40, 4), dur: d }], 0.002), f, ti, 25, 0.006);
  return (
    <AbsoluteFill>
      <Mer amb="jour" c={c} f={f}>
        <Paquebot livree="olympic" />
      </Mer>
      <Billet k={pop(f, Math.max(0, ti - 2))} n={2} nom="TITANIC" annee="1912" />
    </AbsoluteFill>
  );
};

// ===== L6 — « La nuit de l'iceberg, on lui ordonne de monter dans le canot seize, pour montrer l'exemple. »
const IcebergP: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([200, 6, 110], [100, 14, 0], 42, -3) }, { at: d, c: cam([185, 7, 100], [100, 14, 0], 42, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Mer amb="nuit" c={c} f={f}>
        <Paquebot livree="olympic" nuit />
        <Iceberg at={[150, 0, 26]} s={1.2} nuit />
      </Mer>
    </AbsoluteFill>
  );
};
const VC: V3 = [0.4, CANOT_SOL, CANOT[2] - 0.1]; // Violet debout dans le canot
const OFF: V3 = [-0.6, 0, 1.7];                    // l'officier sur le pont
const Canot16: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ex = cue(6, "l'exemple");
  const mo = cue(6, 'monter');
  const c = keys(f, [{ at: 0, c: cam([-0.1, 2.2, -1.6], [0.1, 1.1, 4.0], 46, 0) }, { at: d, c: cam([0.0, 2.15, -1.2], [0.1, 1.1, 4.0], 46, -3), dur: d }], 0.003);
  const dedans = f >= mo;
  const at: V3 = dedans ? VC : [0.5, 0, 2.2];
  return (
    <AbsoluteFill>
      <Po amb="nuit" canot c={c} f={f} cheminee={BUFF} acts={[
        { who: 'officier', at: OFF, h: H, expr: 'colere', seed: 4, gest: 'montreD', tilt: -6, talk: f < mo + 10 },
        { who: 'violet', at, h: H, expr: f >= ex ? 'malin' : dedans ? 'inquiet' : 'peur', seed: 1, gest: f >= ex ? 'hanches' : undefined, tilt: 8 },
        { who: 'passagere', at: [1.6, 0, 1.4], h: H, expr: 'peur', seed: 2, hands: { l: { x: -50, y: -300 }, r: { x: 50, y: -300 } }, tilt: -8 },
        { who: 'passager', at: [-2.0, 0, 1.1], h: H, expr: 'inquiet', seed: 5, gest: 'tete', tilt: 6 },
      ]} />
      <Bam k={pop(f, ex)} text="L'EXEMPLE" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Et un officier lui confie un bébé. »
const BebeP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const be = cue(7, 'bébé');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.4, 1.9, -0.6], [0.0, 1.25, 3.5], 44, 3) }], 0.003), f, be, 25, 0.007);
  const off: V3 = [-0.55, 0, 2.3];
  const vat: V3 = [0.35, CANOT_SOL, CANOT[2] - 0.3];
  const t = ease(f, be - 14, be);
  const a = onBoard(off, c, 120, -230, 0.15);
  const b = onBoard(vat, c, 0, -238, 0.15);
  const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 0.15, a[2] + (b[2] - a[2]) * t];
  return (
    <AbsoluteFill>
      <Po amb="nuit" canot c={c} f={f} focus={vat} cInf={12} cheminee={BUFF} acts={[
        { who: 'officier', at: off, h: H, expr: 'inquiet', seed: 4, hands: t < 0.8 ? { l: { x: 60, y: -230 }, r: { x: 120, y: -230 } } : { l: { x: -40, y: -160 }, r: { x: 40, y: -160 } }, tilt: 8 },
        { who: 'violet', at: vat, h: H, expr: f >= be ? 'choc' : 'neutre', seed: 1, hands: f >= be - 4 ? BRAS_H : { l: { x: -60, y: -240 }, r: { x: 60, y: -240 } }, tilt: f >= be ? -10 : 4, flush: f >= be ? 0.4 : 0 },
      ]}>
        <Bebe at={p} s={1.35} rot={[0, Math.PI / 2 + 0.3, 0.1]} />
      </Po>
      <Bam k={pop(f, be + 2)} text="UN BÉBÉ ?!" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Le lendemain, une femme lui arrache l'enfant des bras, sans un mot. » (pont du Carpathia, matin)
const Arrache: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ar = cue(8, 'arrache');
  const mo = cue(8, 'mot');
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.6, 4.3], [0.1, 1.15, -1.2], 46, 0) }, { at: ar, c: cam([0.1, 1.55, 3.7], [0.15, 1.15, -1.2], 46, 3), dur: 16 }], 0.003);
  const vat: V3 = [-0.45, 0, -1.1];
  const mx = f < ar - 10 ? 2.0 - lin(f, 0, ar - 10) * 1.25 : f < mo ? 0.75 : 0.75 + (f - mo) * 0.06;
  const mat: V3 = [mx, 0, -1.3];
  const tr = ease(f, ar - 3, ar + 5);
  const a = onBoard(vat, c, 0, -178, 0.15);
  const b = onBoard(mat, c, 0, -178, 0.15);
  const p: V3 = [a[0] + (b[0] - a[0]) * tr, a[1], a[2] + (b[2] - a[2]) * tr];
  return (
    <AbsoluteFill>
      <Po amb="matin" c={c} f={f} cheminee={CUNARD} couvertures acts={[
        { who: 'violet', at: vat, h: H, expr: f >= ar ? 'choc' : 'joie', seed: 1, hands: f >= ar ? { l: { x: -60, y: -230 }, r: { x: 90, y: -200 } } : BRAS, tilt: f >= ar ? -12 : 8 },
        { who: 'mere', at: mat, h: H, expr: f >= ar ? 'colere' : 'inquiet', seed: 6, walk: f < ar - 10 || f > mo, hands: f >= ar - 3 ? BRAS : undefined, tilt: -6 },
      ]}>
        <Bebe at={p} s={1.3} rot={[0, Math.PI / 2 + 1.4, 0.1]} />
      </Po>
      <Bam k={pop(f, mo - 2)} text="…" x={540} y={1180} rot={-4} />
      <NameTag k={f < ar ? pop(f, 3) : 0} name="LE CARPATHIA" role="LE LENDEMAIN" />
    </AbsoluteFill>
  );
};

// ===== L9 — « Et ce qui lui manque le plus ensuite ? Sa brosse à dents. » (studio)
const BrosseP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const br = cue(9, 'brosse');
  const c = punch(keys(f, [{ at: 0, c: cam([0, 1.5, 4.6], [0, 1.25, 0], 44, 0) }], 0.003), f, br, 25, 0.006);
  const k = pop(f, br - 2);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'violet', at: [-0.38, 0, 0.2], h: H, expr: f >= br ? 'reve' : 'inquiet', seed: 1, hands: f >= br ? { l: { x: 40, y: -260 }, r: { x: 90, y: -280 } } : { l: { x: -40, y: -170 }, r: { x: 40, y: -170 } }, tilt: f >= br ? 14 : -6 }]}>
        {k > 0 && <Brosse at={[0.42, 1.2, 0.4]} s={5.5 * Math.min(1, k)} rot={[0.3, f * 0.03, 0.6]} c="#E85A8A" />}
        {k > 0 && <Eclat at={[0.75, 1.55, 0.4]} s={0.4} k={0.4 + 0.6 * Math.abs(Math.sin(f / 5))} rot={f / 20} />}
      </St>
      <Billet k={1} n={2} nom="TITANIC" annee="1912" cata="ICEBERG" kc={pop(f, 1)} ks={pop(f, 8)} />
    </AbsoluteFill>
  );
};

// ===== L10 — « En 1916, elle est infirmière sur le troisième jumeau, le Britannic, renforcé depuis le Titanic. »
const SalleP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const inf = cue(10, 'infirmière');
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.6, 3.4], [-0.3, 1.1, -1.4], 46, 0) }, { at: d, c: cam([0.9, 1.58, 3.0], [-0.3, 1.1, -1.4], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[
        { who: 'violetInf', at: [-0.2, 0, -0.6], h: H, expr: 'joie', seed: 1, gest: 'explique', tilt: 8, talk: true },
        { who: 'inf2', at: [-2.3, 0, -0.9], h: H, expr: 'neutre', seed: 2, gest: 'lit', tilt: -4 },
      ]} />
      <NameTag k={pop(f, inf)} name="INFIRMIÈRE" role="1916 · LA GUERRE" />
    </AbsoluteFill>
  );
};
const Britannic: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([320, 24, -300], [0, 14, 0], 40, -3) }, { at: d, c: cam([300, 26, -270], [0, 14, 0], 40, -4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f}>
        <Paquebot livree="hopital" ry={Math.PI} />
      </Mer>
      <Billet k={pop(f, 2)} n={3} nom="BRITANNIC" annee="1916" />
    </AbsoluteFill>
  );
};
const Renforce: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(10, 'renforcé');
  const c = keys(f, [{ at: 0, c: cam([1.4, 1.9, 4.6], [0, 1.15, 0], 44, 4) }, { at: d, c: cam([1.0, 1.8, 4.2], [0, 1.15, 0], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Socle at={[0, 0.8, 0]} />
        <group position={[0, 0.89, 0]} rotation={[0, -1.15 + f * 0.004, 0]}><Paquebot livree="hopital" s={0.011} /></group>
        <LL c={c} at={[-0.45, 1.75, 0.4]} text="DOUBLE COQUE" s={0.5} k={pop(f, re)} />
        <LL c={c} at={[0.45, 2.05, 0.2]} text="CANOTS POUR TOUS" s={0.5} k={pop(f, re + 8)} color="#7CF08A" />
      </St>
    </AbsoluteFill>
  );
};

// ===== L11 — « Mais en mer Égée, il heurte une mine. » (sous la coque)
const MineP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mi = cue(11, 'mine');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.5, 1.2, 9], [0, 3.6, 0], 50, -4) }], 0.003), f, [{ at: mi, amp: 3.2 }]);
  const cx = 24 - Math.min(f, mi) * 0.35;
  return (
    <AbsoluteFill>
      <Sm c={c} f={f} coqueX={cx}>
        <Mine at={[0, 3.9, 0.6]} s={1.4} chaine={10} />
        <Explosion at={[0, 3.6, 0.6]} t={(f - mi) / 30} s={5} />
        {f >= mi && <pointLight position={[0, 3.5, 2]} intensity={60 * Math.max(0, 1 - (f - mi) / 14)} distance={20} decay={2} color="#ffb040" />}
        <Bulles at={[0, 1, 0.6]} t={f} n={14} spread={3} />
      </Sm>
      <Bam k={pop(f, mi)} text="BOUM !" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L12 — « En fait, des infirmières avaient ouvert les hublots pour aérer, et l'eau entre par là. »
const Hublots: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ou = cue(12, 'ouvert');
  const ea = cue(12, "l'eau");
  const op = ease(f, ou - 6, ou + 8);
  const wet = f >= ea;
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.55, 2.6], [-0.65, 1.35, -2.4], 46, 0) }, { at: ea, c: cam([0.5, 1.7, 3.2], [-0.5, 1.0, -2.0], 46, -4), dur: 18 }], 0.003);
  const c2 = kicks(c, f, [{ at: ea, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Sa c={c2} f={f} ouverts={op} eau={wet ? Math.min(0.3, (f - ea) * 0.008) : 0} acts={[
        { who: 'inf2', at: [-1.15, 0, -1.85], h: H, expr: wet ? 'peur' : 'joie', seed: 2, hands: wet ? { l: { x: -60, y: -320 }, r: { x: 60, y: -320 } } : { l: { x: -150, y: -250 }, r: { x: 40, y: -170 } }, tilt: wet ? -12 : 6 },
        { who: 'violetInf', at: [-0.05, 0, -1.05], h: H, expr: wet ? 'choc' : 'joie', seed: 1, gest: wet ? undefined : 'ventre', hands: wet ? { l: { x: -70, y: -300 }, r: { x: 70, y: -300 } } : undefined, tilt: wet ? 10 : -4 },
      ]}>
        {wet && HUBLOTS.map((h, i) => <JetEau key={i} from={[h[0], h[1], h[2] + 0.05]} t={(f - ea + i * 3) % 40} v={[2.0, 0.6]} n={22} dir={-Math.PI / 2} />)}
      </Sa>
    </AbsoluteFill>
  );
};

// ===== L13 — « C'est comme blinder ta porte et laisser la fenêtre ouverte. » (studio : la façade)
const Facade: React.FC<{ f: number }> = ({ f }) => (
  <group position={[0, 0, -0.6]}>
    <mesh position={[0, 0, -0.08]}>
      <shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-2.2, 0); sh.lineTo(2.2, 0); sh.lineTo(2.2, 3); sh.lineTo(-2.2, 3); sh.closePath(); const p = new THREE.Path(); p.moveTo(0.35, 1.3); p.lineTo(1.65, 1.3); p.lineTo(1.65, 2.5); p.lineTo(0.35, 2.5); p.closePath(); sh.holes.push(p); return sh; })()]} />
      <meshStandardMaterial color="#E8D8B8" roughness={0.9} />
    </mesh>
    {/* porte blindée : chaînes et cadenas */}
    <mesh position={[-1.0, 1.05, -0.02]}><boxGeometry args={[1.0, 2.1, 0.12]} /><meshStandardMaterial color="#6A4A2A" roughness={0.7} /></mesh>
    {[0.5, 0.9, 1.3, 1.7].map((y, i) => (
      <group key={y}>
        <mesh position={[-1.0, y, 0.06]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.12]}><boxGeometry args={[1.1, 0.05, 0.05]} /><meshStandardMaterial color="#8A8A92" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[-0.85 + (i % 2) * 0.25, y - 0.08, 0.1]}><boxGeometry args={[0.14, 0.16, 0.06]} /><meshStandardMaterial color="#D8B040" metalness={0.8} roughness={0.3} /></mesh>
      </group>
    ))}
    {/* fenêtre ouverte : battants rabattus */}
    {[0.35, 1.65].map((x, i) => <mesh key={x} position={[x + (i ? 0.25 : -0.25), 1.9 + 1.5 - 1.5, 0.25]} rotation={[0, i ? -1.2 : 1.2, 0]}><boxGeometry args={[0.6, 1.2, 0.04]} /><meshStandardMaterial color="#5A8AB0" roughness={0.6} /></mesh>)}
    <mesh position={[1.0, 1.26, 0.06]}><boxGeometry args={[1.4, 0.06, 0.2]} /><meshStandardMaterial color="#F4F0E8" /></mesh>
    {void f}
  </group>
);
const Porte: React.FC<ShotProps> = ({ f, d, cue }) => {
  const bl = cue(13, 'blinder');
  const fe = cue(13, 'fenêtre');
  const c = punch(keys(f, [{ at: 0, c: cam([0.2, 1.65, 5.4], [0.1, 1.45, -0.6], 44, 0) }], 0.003), f, fe, 25, 0.006);
  const vy = f >= fe ? 0.55 + Math.min(0.25, (f - fe) * 0.03) : 0.3;
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'voleur', at: [1.0, vy, -1.0], h: H, expr: f >= fe ? 'grin' : 'malin', seed: 7, hands: { l: { x: -80, y: -200 }, r: { x: 80, y: -200 } }, tilt: 10, lean: -8 }]}>
        <Facade f={f} />
      </St>
      <Bam k={pop(f, bl)} text="BLINDÉE" x={300} y={1180} rot={-6} />
      <Bam k={pop(f, fe)} text="OUVERTE !" x={760} y={1320} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Il coule en cinquante-cinq minutes. »
const Coule: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mi = cue(14, 'minutes');
  const t = lin(f, 0, d);
  const c = keys(f, [{ at: 0, c: cam([260, 18, 300], [0, 10, 0], 40, 4) }, { at: d, c: cam([240, 16, 280], [0, 10, 0], 40, 5), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f}>
        <Paquebot livree="hopital" pitch={-0.08 - t * 0.06} enfonce={6 + t * 5} />
      </Mer>
      <Bam k={pop(f, mi - 4)} text="55 MINUTES" x={540} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Bonne nouvelle : son canot est déjà à l'eau. Mauvaise nouvelle : les hélices tournent encore. »
const PITCH_B = -0.12;
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.9, 4.4], [0, 1.3, 0], 44, 3) }, { at: d, c: cam([0.25, 1.85, 4.0], [0, 1.3, 0], 44, 4), dur: d }], 0.003);
  const y = pied(f, 7);
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f} acts={[
        { who: 'violetInf', at: [-0.25, y, 0.05], h: H, expr: 'joie', seed: 1, gest: 'leve', tilt: 8 },
        { who: 'inf3', at: [0.55, y, -0.4], h: H, expr: 'joie', seed: 2, gest: 'hanches', tilt: -6 },
      ]}>
        <CanotMer at={[0, 0, 0]} f={f} s={7} />
        <Paquebot livree="hopital" at={[60, 0, -120]} ry={0.4} pitch={PITCH_B} enfonce={8} />
      </Mer>
      <Bam k={pop(f, 4)} text="SAUVÉE ?" x={540} y={560} rot={-5} />
    </AbsoluteFill>
  );
};
// Poupe du Britannic qui se lève : hélices hors de l'eau
const POUPE: V3 = [0, 0, 0];
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const to = cue(15, 'tournent');
  const c = kicks(keys(f, [{ at: 0, c: cam([-186, 4, 30], [-142, 3, 0], 44, -5) }, { at: d, c: cam([-182, 4.2, 27], [-142, 3, 0], 44, -6), dur: d }], 0.003), f, [{ at: to, amp: 1.6 }]);
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f}>
        <Paquebot livree="hopital" at={POUPE} pitch={PITCH_B} enfonce={8} helices frame={f} />
      </Mer>
      <Bam k={pop(f, to)} text="VROUM VROUM" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Le canot est aspiré, elle saute, et l'eau l'entraîne sous la quille, qui lui frappe la tête. »
const Aspire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sa = cue(16, 'saute');
  const x = -156 + lin(f, 0, d) * 5;
  const c = keys(f, [{ at: 0, c: cam([x - 3.0, 2.6, 19], [x + 1.0, 2.2, 10], 46, 4) }, { at: d, c: cam([x - 2.6, 2.5, 18.2], [x + 1.0, 2.2, 10], 46, 5), dur: d }], 0.003);
  const y = pied(f, 3);
  const j = ease(f, sa, sa + 12);
  const vat: V3 = [x - 0.4 + j * 1.8, y + Math.sin(j * Math.PI) * 0.9 - (f > sa + 12 ? (f - sa - 12) * 0.12 : 0), 10.1];
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f} acts={[
        { who: 'violetInf', at: vat, h: H, expr: f >= sa ? 'peur' : 'choc', seed: 1, hands: { l: { x: -90, y: -330 }, r: { x: 90, y: -330 } }, tilt: -10, lean: j * 20 },
        { who: 'matelot', at: [x - 1.1, y, 9.8], h: H, expr: 'peur', seed: 3, hands: { l: { x: -60, y: -300 }, r: { x: 60, y: -300 } }, tilt: 8 },
      ]}>
        <CanotMer at={[x, 0, 10]} f={f} s={3} />
        <Paquebot livree="hopital" at={POUPE} pitch={PITCH_B} enfonce={8} helices frame={f} />
        {f >= sa + 12 && <Gerbe at={[x + 1.6, 0, 11.4]} t={(f - sa - 12) / 12} s={0.8} />}
      </Mer>
      <Bam k={pop(f, sa)} text="ELLE SAUTE !" x={540} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};
const Quille: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fr = cue(16, 'frappe');
  const t = ease(f, 0, fr);
  const at: V3 = [0.1, 1.9 + t * (QUILLE_Y - 1.9 - 1.6), 1.4 - t * 1.4];
  const c = kicks(keys(f, [{ at: 0, c: cam([0.7, 2.3, 5.6], [0, 3.5, 0], 50, 6) }], 0.003), f, [{ at: fr, amp: 3.4 }]);
  return (
    <AbsoluteFill>
      <Sm c={c} f={f} coqueX={-f * 0.08} acts={[
        { who: 'violetInf', at, h: H, expr: f >= fr ? 'choc' : 'peur', seed: 1, hands: { l: { x: -120, y: -320 }, r: { x: 120, y: -300 } }, tilt: f >= fr ? 20 : -10, lean: 25 + Math.sin(f / 6) * 8, shadow: false },
      ]}>
        <Bulles at={[at[0], at[1] + 1.2, at[2]]} t={f} n={16} spread={1.2} />
        {f >= fr && [0, 1, 2].map((i) => <Eclat key={i} at={[at[0] + Math.cos(f / 5 + i * 2.1) * 0.5, at[1] + 1.65, at[2] + Math.sin(f / 5 + i * 2.1) * 0.3]} s={0.3} k={1} rot={f / 10} color="#FFE060" />)}
      </Sm>
      <Bam k={pop(f, fr)} text="BONG !" x={540} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Des années plus tard, un médecin découvre qu'elle s'était fracturé le crâne. »
const Fissure: React.FC<{ at: V3; k: number }> = ({ at, k }) => (
  <group position={at}>
    {[[0, 0, -0.5], [0.05, -0.06, 0.6], [0.0, -0.12, -0.3]].slice(0, Math.ceil(k * 3)).map(([x, y, r], i) => (
      <mesh key={i} position={[x as number, y as number, 0]} rotation={[0, 0, r as number]}><boxGeometry args={[0.012, 0.09, 0.01]} /><meshBasicMaterial color="#D0202A" toneMapped={false} /></mesh>
    ))}
  </group>
);
const Medecin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fr = cue(17, 'fracturé');
  const c = punch(keys(f, [{ at: 0, c: cam([0.1, 1.55, 4.6], [0.08, 1.2, 0], 44, 0) }], 0.003), f, fr, 25, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'medecin', at: [0.62, 0, -0.3], h: H, expr: f >= fr ? 'choc' : 'pense', seed: 8, gest: f >= fr ? 'montreG' : 'menton', tilt: -6 },
        { who: 'violetV', at: [-0.42, 0, 0.1], h: H, expr: f >= fr ? 'choc' : 'gene', seed: 1, gest: 'tete', tilt: 10 },
      ]}>
        <mesh position={[0.05, 0.6, 0.1]}><cylinderGeometry args={[0.18, 0.22, 1.2, 12]} /><meshStandardMaterial color="#2A2A3A" roughness={0.6} /></mesh>
        <Crane at={[0.05, 1.22, 0.3]} s={1.8} trou={false} ry={0.2} />
        <Fissure at={[0.02, 1.56, 0.5]} k={ease(f, fr - 4, fr + 6)} />
      </St>
      <Bam k={pop(f, fr)} text="FRACTURE !" x={540} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Mais ce matin-là, elle avait sauvé l'essentiel : avant de sauter, elle avait pris sa brosse à dents. »
const Sauve: React.FC<ShotProps> = ({ f, d, cue }) => {
  const es = cue(18, "l'essentiel");
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.85, 4.6], [0, 1.3, 0], 44, -3) }, { at: d, c: cam([0.2, 1.8, 4.2], [0, 1.3, 0], 44, -4), dur: d }], 0.003);
  const y = pied(f, 11);
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f} acts={[
        { who: 'violetB', at: [-0.2, y, 0.05], h: H, expr: f >= es ? 'malin' : 'inquiet', seed: 1, hands: { l: { x: -40, y: -170 }, r: { x: 70, y: -150 } }, tilt: 8 },
        { who: 'matelot', at: [0.65, y, -0.5], h: H, expr: 'inquiet', seed: 3, gest: 'tete', tilt: -6 },
      ]}>
        <CanotMer at={[0, 0, 0]} f={f} s={11} />
      </Mer>
      <Billet k={1} n={3} nom="BRITANNIC" annee="1916" cata="MINE" kc={pop(f, 1)} ks={pop(f, es)} />
    </AbsoluteFill>
  );
};
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const br = cue(18, 'brosse');
  const c = punch(keys(f, [{ at: 0, c: cam([0.15, 1.75, 3.0], [-0.1, 1.45, 0], 42, 4) }], 0.003), f, br, 25, 0.008);
  const y = pied(f, 11);
  const at: V3 = [-0.15, y, 0.05];
  const up = ease(f, br - 10, br);
  return (
    <AbsoluteFill>
      <Mer amb="matin" c={c} f={f} focus={at} cInf={12} acts={[
        { who: 'violetB', at, h: H, expr: up > 0.5 ? 'grin' : 'malin', seed: 1, hands: { l: { x: -40, y: -170 }, r: { x: 110, y: -150 - up * 200 } }, tilt: 10 },
      ]}>
        <CanotMer at={[0, 0, 0]} f={f} s={11} />
        <Brosse at={onBoard(at, c, 110, -160 - up * 200, 0.2)} s={2.2} rot={[0.2, faceCam(c, at), 1.3]} c="#E85A8A" />
        {up > 0.8 && <Eclat at={onBoard(at, c, 110, -260 - up * 200, 0.25)} s={0.25} k={0.5 + 0.5 * Math.abs(Math.sin(f / 4))} rot={f / 15} />}
      </Mer>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, pire: Pire, jumeaux: Jumeaux, hotesse: Hotesse, olympic: Olympic, croiseur: Croiseur1, choc: Choc,
  trou: Trou, aucun: Aucun, embarque: Embarque, titanic: Titanic, iceberg: IcebergP, canot16: Canot16, bebe: BebeP,
  arrache: Arrache, brosse: BrosseP, salle: SalleP, britannic: Britannic, renforce: Renforce, mine: MineP,
  hublots: Hublots, porte: Porte, coule: Coule, bonne: Bonne, mauvaise: Mauvaise, aspire: Aspire, quille: Quille,
  medecin: Medecin, sauve: Sauve, fin: Fin,
};
void LITS;
