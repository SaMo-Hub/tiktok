import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam as Bam0, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Salle, Studio } from '../loto3/Decors';
import { Banquet, TABLE_Y, TABLE_Z } from '../coupe3/Decors';
import { Rue, RUE_Z } from '../reveil3/Decors';
import { ChevalCourse, Drapeau } from '../miroir3/objets';
import { Label } from '../hasard3/objets';
import { Pancarte } from '../tickets3/objets';
import { pt } from '../danse3/objets';
import { LOOKS } from './cast';
import { Ambiance, Route } from './Decors';
import { AUTO_PIEDS, AUTO_SIEGE_X, Auto, LOCO_CHAUFFEUR, LOCO_CONDUCTEUR, Locomobile, Loi, Shilling, Tissu, Trottinette, Velo } from './objets';

// Épisode 30 en 3D : « La loi qui obligeait quelqu'un à marcher devant chaque voiture » (Locomotive Acts, 1865-1896).
// Style v2 (comme tickets3). Gabarit « le compteur de vitesse » : un carton compteur (`Compteur` : cadran, aiguille,
// limite légale en rouge) revient à chaque étape de la loi (6 km/h, 3 km/h en ville, 13 km/h contre 3, puis × 3).
// Lieux : la route de campagne anglaise (Route : jour, matin, hiver, pluie), la rue de briques (Rue de reveil3, le soir),
// le studio des schémas (Studio de loto3), le tribunal (Salle de loto3), la salle du petit déjeuner (Banquet de coupe3).
// Sur la route, les véhicules roulent vers +x ; la caméra se place en avant d'eux, côté +z, et regarde la route qui
// s'enfonce : en vertical, le piéton au premier plan et le véhicule derrière lui tiennent dans le même cadre.

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ro: React.FC<SceneP & { amb?: Ambiance; poteau?: boolean }> = ({ c, f, focus, cInf, acts = [], children, amb = 'jour', poteau }) => (
  <Scene3D cam={c} post={v2(amb === 'matin' ? 'dore' : 'jour', c, focus, cInf)} env={0.35}>
    <Route ambiance={amb} poteau={poteau} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Vi: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('dore', c, focus, cInf)} env={0.3}>
    <Rue frame={f} amb="soir" lumGaz={[]} />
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
const Tr: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="tribunal" dossier={null} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Bq: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Banquet banniere="LONDON → BRIGHTON · 1896" murs={['#2E4A3E', '#C8A048']} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// Onomatopée : échelle réduite selon la longueur du texte (150 px par lettre ≈ 90 px de large)
const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, ...p }) => <Bam0 k={k * Math.min(1, 10 / p.text.length)} {...p} />;

// ---- repères et jeu
const H = 1.6;
const yawTo = (at: V3, c: CamSpec) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
const MAIN_DRAPEAU = { x: 96, y: -300 };
// Homme au drapeau : marionnette orientée vers la caméra + drapeau rouge dans la main droite, qui oscille
const porteur = (who: string, at: V3, f: number, c: CamSpec, extra: Partial<Act> = {}, agite = 1) => {
  const face = yawTo(at, c);
  const sw = Math.sin(f / 5) * 0.35 * agite;
  const hand = { x: MAIN_DRAPEAU.x + Math.round(sw * 30), y: MAIN_DRAPEAU.y };
  const act: Act = { who, at, h: H, face, seed: 1, expr: 'neutre', hands: { r: hand, l: { x: -60, y: -166 } }, ...extra };
  const p = pt(at, H, hand, 0.06, face);
  return { act, obj: <Drapeau key={`d${who}`} at={[p[0], p[1] - 0.12, p[2]]} ry={face - Math.PI / 2 + 0.6} color="#C8262A" f={f} tilt={-0.2 + sw * 0.6} s={1.15} /> };
};
// Marionnette « assise » dans une voiture (debout, enfoncée dans la caisse)
const auVolant = (who: string, car: V3, extra: Partial<Act> = {}): Act =>
  ({ who, at: [car[0] + AUTO_SIEGE_X, car[1] + AUTO_PIEDS, car[2]], h: H, seed: 2, expr: 'neutre', hands: { l: { x: 70, y: -200 }, r: { x: 110, y: -214 } }, ...extra });
const surLoco = (who: string, loco: V3, p: V3, extra: Partial<Act> = {}): Act =>
  ({ who, at: [loco[0] + p[0], loco[1] + p[1], loco[2] + p[2]], h: H, seed: 4, expr: 'neutre', ...extra });
const xAt = (x0: number, v: number, f: number) => x0 + (v * f) / 30;

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 230, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 96, lineHeight: 1.0, color: '#C8262A', letterSpacing: 2, whiteSpace: 'nowrap' }}>UN PIÉTON</div>
    <div style={{ fontWeight: 1000, fontSize: 62, lineHeight: 1.1, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>DEVANT CHAQUE VOITURE</div>
  </div>
);

// Compteur de vitesse (gabarit de l'épisode) : cadran de 0 à 25 km/h, zone rouge au-delà de la limite, aiguille,
// valeur en gros et légende. `v` : valeur affichée par l'aiguille ; `limite` : début de la zone rouge.
const MAXV = 25;
const Compteur: React.FC<{ k: number; v: number; limite: number; valeur: string; legende: string; rot?: number }> = ({ k, v, limite, valeur, legende, rot = -2 }) => {
  if (k <= 0) return null;
  const a = (x: number) => Math.PI * (1 - Math.min(MAXV, Math.max(0, x)) / MAXV); // 0 → gauche, MAXV → droite
  const R = 190, cx = 260, cy = 230;
  const P = (x: number, r: number) => [cx + Math.cos(a(x)) * r, cy - Math.sin(a(x)) * r];
  const arc = (x0: number, x1: number, r: number) => { const [ax, ay] = P(x0, r), [bx, by] = P(x1, r); return `M ${ax} ${ay} A ${r} ${r} 0 0 1 ${bx} ${by}`; };
  const [nx, ny] = P(v, R - 30);
  const rouge = v > limite + 0.3;
  return (
    <div style={{ position: 'absolute', left: 540, top: 220, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT }}>
      <div style={{ background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 22, padding: '10px 26px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', width: 560 }}>
        <svg width={520} height={250} viewBox="0 0 520 250">
          <path d={arc(0, MAXV, R)} stroke="#2A2A30" strokeWidth={34} fill="none" />
          <path d={arc(0, limite, R)} stroke="#3E8A4A" strokeWidth={26} fill="none" />
          <path d={arc(limite, MAXV, R)} stroke="#C8262A" strokeWidth={26} fill="none" />
          {Array.from({ length: 6 }, (_, i) => i * 5).map((x) => {
            const [ax, ay] = P(x, R - 26), [bx, by] = P(x, R + 16), [tx, ty] = P(x, R - 58);
            return <g key={x}><line x1={ax} y1={ay} x2={bx} y2={by} stroke={C.ink} strokeWidth={6} /><text x={tx} y={ty + 12} fontSize={34} fontWeight={900} fill={C.ink} textAnchor="middle">{x}</text></g>;
          })}
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={rouge ? '#C8262A' : C.ink} strokeWidth={12} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={20} fill={C.ink} />
          <text x={cx} y={cy - 70} fontSize={28} fontWeight={900} fill="#6A6058" textAnchor="middle">km/h</text>
        </svg>
        <div style={{ fontWeight: 1000, fontSize: Math.min(92, Math.floor(1100 / valeur.length)), lineHeight: 1.0, color: rouge ? '#C8262A' : C.ink, whiteSpace: 'nowrap', marginTop: -6 }}>{valeur}</div>
        <div style={{ fontWeight: 900, fontSize: 36, color: '#6A6058', letterSpacing: 2, whiteSpace: 'nowrap', marginTop: 4 }}>{legende}</div>
      </div>
    </div>
  );
};

// ===== L0 — « En Angleterre, les voitures devaient suivre un piéton. »
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const fx = xAt(0, 1.1, f);
  const c = keys(f, [{ at: 0, c: cam([fx + 6.2, 1.5, 2.3], [fx - 3, 1.15, 0], 44, -4) }, { at: d, c: cam([fx + 5.8, 1.5, 2.2], [fx - 3, 1.17, 0], 44, -5), dur: d }], 0.002);
  const fl = porteur('flag', [fx, 0, 0.35], f, c, { walk: true, expr: 'blase', tilt: 6 });
  const car: V3 = [fx - 5.5, 0, -0.3];
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[fl.act, auVolant('auto1', car, { expr: 'gene', tilt: -10 })]}>
        {fl.obj}
        <Auto at={car} dist={fx} couleur="#2A4A6A" t={f} secousse={1} />
      </Ro>
      <Promesse />
    </AbsoluteFill>
  );
};
const Pieton: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pi = cue(0, 'piéton');
  const fx = xAt(0.9, 1.1, f + 20);
  const c = punch(keys(f, [{ at: 0, c: cam([fx + 3.0, 1.55, 1.6], [fx, 1.4, 0.3], 42, 3) }, { at: d, c: cam([fx + 2.7, 1.55, 1.55], [fx, 1.42, 0.3], 42, 4), dur: d }], 0.003), f, pi, 30, 0.005);
  const fl = porteur('flag', [fx, 0, 0.35], f, c, { walk: true, expr: 'blase', tilt: 8 });
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} focus={[fx, 1.4, 0.35]} cInf={13} acts={[fl.act]}>
        {fl.obj}
        <Auto at={[fx - 5.5, 0, -0.3]} dist={fx} t={f} secousse={1} />
      </Ro>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Un homme à pied, un drapeau rouge à la main : c'était la loi. »
const Homme: React.FC<ShotProps> = ({ f, d }) => {
  const fx = xAt(1.8, 1.1, f + 40);
  const c = keys(f, [{ at: 0, c: cam([fx + 2.4, 0.75, 2.6], [fx, 1.6, 0.3], 46, 5) }, { at: d, c: cam([fx + 2.0, 0.75, 2.4], [fx, 1.62, 0.3], 46, 6), dur: d }], 0.003);
  const fl = porteur('flag', [fx, 0, 0.35], f, c, { walk: true, expr: 'neutre', tilt: -6, look: { x: 1, y: 0.2 } }, 1.6);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[fl.act]}>{fl.obj}<Auto at={[fx - 5.5, 0, -0.3]} dist={fx} t={f} secousse={1} /></Ro>
      <Promesse />
    </AbsoluteFill>
  );
};
const LaLoi: React.FC<ShotProps> = ({ f, d, cue }) => {
  const lo = cue(1, 'loi');
  const fx = xAt(3.4, 1.1, f + 90);
  const car: V3 = [fx - 5.5, 0, -0.3];
  const c = kicks(keys(f, [{ at: 0, c: cam([car[0] + 2.6, 1.75, 2.4], [car[0] - 0.2, 1.4, 0], 42, -4) }, { at: d, c: cam([car[0] + 2.4, 1.75, 2.2], [car[0] - 0.2, 1.42, 0], 42, -5), dur: d }], 0.003), f, [{ at: lo, amp: 1.5 }]);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} focus={[car[0] - 0.3, 1.45, 0]} cInf={12} acts={[auVolant('auto1', car, { expr: f >= lo ? 'colere' : 'blase', tilt: f >= lo ? 12 : -8, flush: f >= lo ? 0.6 : 0, hands: f >= lo ? { l: { x: -80, y: -170 }, r: { x: 120, y: -230 } } : undefined })]}>
        <Auto at={car} dist={fx} couleur="#2A4A6A" t={f} secousse={1} />
      </Ro>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Tout commence en 1865, avec les locomotives routières, des machines à vapeur de plusieurs tonnes. »
const Vapeur: React.FC<ShotProps> = ({ f, d }) => {
  const lx = xAt(-6, 1.0, f);
  const c = keys(f, [{ at: 0, c: cam([lx + 9, 1.7, 3.4], [lx, 1.6, 0], 44, 0) }, { at: d, c: cam([lx + 8.2, 1.7, 3.2], [lx, 1.6, 0], 44, 2), dur: d }], 0.002);
  const lo: V3 = [lx, 0, 0];
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="matin" acts={[surLoco('meca', lo, LOCO_CONDUCTEUR, { expr: 'joie', tilt: 6, gest: 'hanches' }), surLoco('chauffe', lo, LOCO_CHAUFFEUR, { expr: 'neutre', seed: 6 })]}>
        <Locomobile at={lo} dist={lx} t={f / 30} />
      </Ro>
      <Card k={pop(f, 3)} text="ANGLETERRE" sub="1865" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Machines: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ma = cue(2, 'machines');
  const lx = xAt(-1.2, 1.0, f);
  const c = punch(keys(f, [{ at: 0, c: cam([lx + 3.6, 0.45, 2.3], [lx + 0.2, 1.7, 0.2], 46, 5) }, { at: d, c: cam([lx + 3.3, 0.45, 2.1], [lx + 0.2, 1.75, 0.2], 46, 6), dur: d }], 0.003), f, ma, 30, 0.005);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="matin"><Locomobile at={[lx, 0, 0]} dist={lx} t={f / 30} /></Ro>
      <Bam k={pop(f, ma + 6) * 0.8} text="PLUSIEURS TONNES" x={540} y={1110} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Mais sur la route, elles font peur aux chevaux. »
const Chevaux: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pe = cue(3, 'peur');
  const t = Math.max(0, f - pe + 6);
  const hx = 1.2 + t * 0.09;
  const c = kicks(keys(f, [{ at: 0, c: cam([6.5, 1.7, 7.0], [0.2, 1.2, 0.2], 44, -3) }, { at: d, c: cam([7.0, 1.7, 6.6], [1.2, 1.2, 0.2], 44, -4), dur: d }], 0.003), f, [{ at: pe, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="matin" acts={[{ who: 'fermier', at: [0.2, 0, 2.0], h: H, expr: f >= pe ? 'peur' : 'inquiet', seed: 3, gest: f >= pe ? 'tete' : 'ventre', tilt: f >= pe ? -12 : 4, look: { x: 1, y: 0 } }]}>
        <Locomobile at={[xAt(-9, 1.0, f), 0, -0.3]} dist={f / 30} t={f / 30} />
        <ChevalCourse at={[hx, 0, 1.0]} ry={f >= pe - 6 ? Math.PI / 2 - 0.3 : Math.PI / 2} f={f} m={{ robe: 'bai', soie: '#fff', soie2: '#fff', n: '' }} nu galop={f >= pe - 6 ? 1 : 0.05} speed={1.2} />
      </Ro>
      <Bam k={pop(f, pe) * 0.75} text="HIIIII !" x={720} y={1080} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Donc le Parlement vote une loi : six kilomètres à l'heure à la campagne, trois en ville. »
const Parlement: React.FC<ShotProps> = ({ f, d, cue }) => {
  const lo = cue(4, 'loi');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.5, 3.4], [0, 1.45, 0], 44, 3) }, { at: d, c: cam([0.1, 1.5, 3.0], [0, 1.47, 0], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'depute', at: [-0.75, 0, -0.4], h: H, expr: 'malin', seed: 2, gest: 'doigt', tilt: -8 },
        { who: 'depute2', at: [0.75, 0, -0.4], h: H, expr: f >= lo ? 'joie' : 'pense', seed: 5, gest: f >= lo ? 'leve' : 'menton', tilt: 8 },
      ]}>
        <Loi at={[0, 1.55 + Math.sin(f / 12) * 0.02, 0.4]} rot={[0, 0, -0.04]} s={1.25} titre="LOCOMOTIVES ACT" annee="1865" tampon="VOTÉ" kt={ease(f, lo - 2, lo + 6)} />
      </St>
      <Card k={pop(f, 2)} text="LE PARLEMENT" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Six: React.FC<ShotProps> = ({ f, d, cue }) => {
  const si = cue(4, 'six');
  const lx = xAt(-2, 0.6, f);
  const c = keys(f, [{ at: 0, c: cam([lx + 8.5, 1.9, 3.6], [lx, 1.5, 0], 44, 0) }, { at: d, c: cam([lx + 7.8, 1.9, 3.4], [lx, 1.5, 0], 44, 2), dur: d }], 0.002);
  const lo: V3 = [lx, 0, 0];
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[surLoco('meca', lo, LOCO_CONDUCTEUR, { expr: 'blase', tilt: -6 })]}><Locomobile at={lo} dist={lx} t={f / 30} /></Ro>
      <Compteur k={pop(f, si - 4)} v={6 * ease(f, si - 4, si + 8)} limite={6.4} valeur="6 KM/H" legende="À LA CAMPAGNE" />
    </AbsoluteFill>
  );
};
const Ville: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(4, 'trois');
  const lx = xAt(-3.5, 0.35, f);
  const lo: V3 = [lx, 0, RUE_Z];
  const c = keys(f, [{ at: 0, c: cam([lx + 7.5, 1.8, RUE_Z + 2.4], [lx, 1.6, RUE_Z - 0.4], 44, 4) }, { at: d, c: cam([lx + 7.0, 1.8, RUE_Z + 2.3], [lx, 1.6, RUE_Z - 0.4], 44, 5), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Vi c={c} f={f} acts={[surLoco('meca', lo, LOCO_CONDUCTEUR, { expr: 'endormi', tilt: 12 })]}><Locomobile at={lo} dist={lx} t={f / 30} /></Vi>
      <Compteur k={pop(f, tr - 4)} v={3.2 * ease(f, tr - 4, tr + 8)} limite={3.2} valeur="3 KM/H" legende="EN VILLE" rot={2} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Et trois hommes pour conduire : deux à bord, et un à pied, cinquante-cinq mètres devant, avec un drapeau rouge. »
const Equipage: React.FC<ShotProps> = ({ f, d, cue }) => {
  const de = cue(5, 'deux');
  const lx = xAt(0, 0.5, f);
  const lo: V3 = [lx, 0, 0];
  const c = keys(f, [{ at: 0, c: cam([lx - 5.2, 2.5, 3.4], [lx - 1.9, 1.8, 0], 42, -3) }, { at: d, c: cam([lx - 4.8, 2.5, 3.1], [lx - 1.9, 1.8, 0], 42, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[
        surLoco('meca', lo, LOCO_CONDUCTEUR, { expr: f >= de ? 'joie' : 'neutre', gest: f >= de ? 'leve' : 'hanches', tilt: 8 }),
        surLoco('chauffe', lo, LOCO_CHAUFFEUR, { expr: f >= de + 6 ? 'grin' : 'neutre', seed: 6, gest: f >= de + 6 ? 'leve' : undefined, tilt: -6 }),
      ]}>
        <Locomobile at={lo} dist={lx} t={f / 30} />
      </Ro>
      <Card k={pop(f, 2)} text="3 HOMMES" sub="pour une seule machine" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const APied: React.FC<ShotProps> = ({ f, d }) => {
  const fx = xAt(4, 0.9, f);
  const c = keys(f, [{ at: 0, c: cam([fx + 4.4, 1.55, 2.0], [fx - 2.5, 1.4, 0], 44, 0) }, { at: d, c: cam([fx + 4.0, 1.55, 1.9], [fx - 2.5, 1.42, 0], 44, 2), dur: d }], 0.003);
  const fl = porteur('flag', [fx, 0, 0.3], f, c, { walk: true, expr: 'neutre', tilt: 6 });
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[fl.act]}>{fl.obj}<Locomobile at={[fx - 12, 0, -0.2]} dist={fx} t={f / 30} /></Ro>
    </AbsoluteFill>
  );
};
const Metres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const me = cue(5, 'cinquante');
  const lx = xAt(0, 0.6, f);
  const fx = lx + 55;
  const c = keys(f, [{ at: 0, c: cam([lx - 9.5, 4.6, 0.6], [lx + 20, 0.6, 0], 40, 0) }, { at: d, c: cam([lx - 9.0, 4.9, 0.6], [lx + 20, 0.4, 0], 40, 0), dur: d }], 0.002);
  const fl = porteur('flag', [fx, 0, 0.2], f, c, { walk: true, h: H }, 1.3);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[{ ...fl.act, h: 2.4 }]}>
        <Drapeau at={[fx + 0.3, 1.9, 0.2]} ry={-0.3} color="#C8262A" f={f} s={2.4} />
        <Locomobile at={[lx, 0, 0]} dist={lx} t={f / 30} />
      </Ro>
      <Bam k={pop(f, me) * 0.85} text="55 MÈTRES DEVANT" x={540} y={760} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Interdit même de siffler, pour ne pas effrayer les chevaux. »
const Siffler: React.FC<ShotProps> = ({ f, d, cue }) => {
  const si = cue(6, 'siffler');
  const lo: V3 = [0, 0, 0];
  const c = kicks(keys(f, [{ at: 0, c: cam([-4.6, 2.3, 2.7], [-1.6, 1.85, 0.1], 42, 4) }, { at: d, c: cam([-4.3, 2.3, 2.5], [-1.6, 1.87, 0.1], 42, 5), dur: d }], 0.003), f, [{ at: si + 4, amp: 2 }]);
  const tire = f < si + 4;
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} focus={[-2.0, 1.9, 0.3]} cInf={12} acts={[surLoco('meca', lo, LOCO_CONDUCTEUR, { expr: tire ? 'malin' : 'choc', tilt: tire ? 8 : -12, hands: tire ? { r: { x: 190, y: -360 }, l: { x: -60, y: -170 } } : { l: { x: -70, y: -334 }, r: { x: 70, y: -334 } } })]}>
        <Locomobile at={lo} dist={0} t={f / 30} sifflet={tire ? 0 : Math.max(0, 1 - (f - si - 4) / 10)} />
      </Ro>
      <Bam k={pop(f, si + 2) * 0.85} text="INTERDIT !" x={540} y={1100} rot={-6} />
    </AbsoluteFill>
  );
};
const Effrayer: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([3.0, 1.6, 6.2], [0.2, 1.25, 1.6], 44, -3) }, { at: d, c: cam([2.7, 1.6, 5.8], [0.2, 1.27, 1.6], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[{ who: 'fermier', at: [1.55, 0, 2.7], h: H, expr: 'joie', seed: 3, gest: 'hanches', tilt: 8, look: { x: -1, y: 0 } }]}>
        <ChevalCourse at={[-0.7, 0, 1.3]} ry={Math.PI / 2} f={f} m={{ robe: 'alezan', soie: '#fff', soie2: '#fff', n: '' }} nu galop={0.03} speed={0.3} />
        <Locomobile at={[xAt(-12, 0.5, f), 0, -0.6]} dist={f / 60} t={f / 30} fumee={false} />
      </Ro>
    </AbsoluteFill>
  );
};

// ===== L7 — « En 1878, bonne nouvelle : le drapeau n'est plus obligatoire. »
const An1878: React.FC<ShotProps> = ({ f, d }) => {
  const fx = 0.2;
  const c = keys(f, [{ at: 0, c: cam([fx + 2.6, 1.6, 3.2], [fx, 1.4, 0.3], 44, 0) }, { at: d, c: cam([fx + 2.3, 1.6, 2.9], [fx, 1.42, 0.3], 44, 2), dur: d }], 0.003);
  const fl = porteur('flag', [fx, 0, 0.3], f, c, { expr: 'pense', tilt: -8, gest: undefined }, 0.4);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[fl.act]}>{fl.obj}<Locomobile at={[-9, 0, -0.3]} dist={0} t={f / 30} /></Ro>
      <Card k={pop(f, 2)} text="1878" sub="la loi change" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Bonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const dr = cue(7, 'drapeau');
  const fx = 0.2;
  const c = keys(f, [{ at: 0, c: cam([fx + 2.2, 1.45, 3.6], [fx, 1.6, 0.3], 44, 4) }, { at: d, c: cam([fx + 2.0, 1.45, 3.3], [fx, 1.65, 0.3], 44, 5), dur: d }], 0.003);
  const t = Math.max(0, f - dr);
  const face = yawTo([fx, 0, 0.3], c);
  const p0 = pt([fx, 0, 0.3], H, { x: 96, y: -380 }, 0.06, face);
  const fly: V3 = [p0[0] + t * 0.05, p0[1] + t * 0.09 - t * t * 0.0022, p0[2] - t * 0.03];
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[{ who: 'flag', at: [fx, 0, 0.3], h: H, face, seed: 1, expr: f >= dr ? 'joie' : 'grin', gest: 'bras', tilt: 10 }]}>
        <Drapeau at={fly} ry={face - Math.PI / 2} color="#C8262A" f={f} tilt={t * 0.12} s={1.15} />
      </Ro>
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Mauvaise nouvelle : le piéton, lui, marche toujours devant. »
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ma = cue(8, 'marche');
  const fx = xAt(0.5, 1.0, f);
  const c = keys(f, [{ at: 0, c: cam([fx + 4.4, 1.55, 2.2], [fx - 3, 1.35, 0], 44, 3) }, { at: d, c: cam([fx + 4.0, 1.55, 2.1], [fx - 3, 1.37, 0], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[
        { who: 'flag', at: [fx, 0, 0.35], h: H, seed: 1, expr: f >= ma ? 'blase' : 'gene', walk: true, gest: 'ventre', tilt: -10 },
        surLoco('meca', [fx - 9, 0, -0.2], LOCO_CONDUCTEUR, { expr: 'rire', laugh: true }),
      ]}>
        <Locomobile at={[fx - 9, 0, -0.2]} dist={fx} t={f / 30} />
      </Ro>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Sauf que dans les années 1890, arrivent les premières voitures à essence. »
const Essence: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vo = cue(9, 'voitures');
  const cx = xAt(-4, 1.6, f);
  const car: V3 = [cx, 0, 0];
  const c = keys(f, [{ at: 0, c: cam([cx + 4.2, 1.5, 3.4], [cx, 1.15, 0], 44, 0) }, { at: d, c: cam([cx + 3.8, 1.5, 3.1], [cx, 1.17, 0], 44, -3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[auVolant('auto1', car, { expr: f >= vo ? 'joie' : 'grin', tilt: 8 })]}>
        <Auto at={car} dist={cx} couleur="#8A2A2A" t={f} secousse={1} />
      </Ro>
      <Card k={pop(f, 3)} text="ANNÉES 1890" sub="les premières voitures" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « En fait, pour la loi, une petite voiture est une locomotive comme les autres. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const lo = cue(10, 'locomotive');
  const c = keys(f, [{ at: 0, c: cam([1.6, 2.3, 8.2], [0, 1.6, -0.8], 44, 0) }, { at: d, c: cam([1.4, 2.3, 7.6], [0, 1.6, -0.8], 44, 2), dur: d }], 0.003);
  const k = ease(f, lo - 4, lo + 6);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[auVolant('auto1', [0.3, 0, 1.6], { expr: f >= lo ? 'choc' : 'joie', tilt: f >= lo ? -10 : 6 })]}>
        <Locomobile at={[-0.4, 0, -3.0]} ry={0.5} dist={0} t={f / 30} />
        <Auto at={[0.3, 0, 1.6]} ry={0.5} t={f} couleur="#8A2A2A" />
        {k > 0 && <Label at={[0.1, 2.25, 1.4]} text="LOCOMOTIVE" color="#FFD84A" s={0.85 * k} />}
        <Label at={[-0.3, 4.1, -3.0]} text="LOCOMOTIVE" color="#FFD84A" s={1.4} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L11 — « C'est comme exiger le permis poids lourd pour une trottinette. »
const Trotti: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(11, 'trottinette');
  const c = punch(keys(f, [{ at: 0, c: cam([0.1, 1.5, 4.9], [0.05, 1.2, 0], 44, 4) }], 0.003), f, tr, 30, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'ado', at: [-0.5, 0.12, 0.2], h: H, expr: f >= tr ? 'choc' : 'gene', seed: 2, hands: { l: { x: 80, y: -250 }, r: { x: 110, y: -260 } }, tilt: f >= tr ? -12 : 6 },
        { who: 'bobby', at: [0.6, 0, -0.1], h: H, expr: 'colere', seed: 5, hands: { l: { x: -120, y: -230 }, r: { x: -40, y: -230 } }, tilt: -6 },
      ]}>
        <Trottinette at={[-0.55, 0, 0.25]} ry={0} />
        <Pancarte at={[0.38, 1.45, 0.25]} ry={-0.15} text="PERMIS" sub="POIDS LOURD" s={1.1} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L12 — « Janvier 1896, dans le Kent : Walter Arnold roule à treize kilomètres à l'heure, sans personne devant. »
const Kent: React.FC<ShotProps> = ({ f, d }) => {
  const cx = xAt(-8, 3.6, f);
  const car: V3 = [cx, 0, 0];
  const c = keys(f, [{ at: 0, c: cam([cx + 6.5, 1.6, 3.6], [cx, 1.2, 0], 44, -4) }, { at: d, c: cam([cx + 5.8, 1.6, 3.3], [cx, 1.22, 0], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="hiver" acts={[auVolant('arnold', car, { expr: 'joie', tilt: 10 })]}>
        <Auto at={car} dist={cx} couleur="#2E4A2E" t={f} secousse={2} />
      </Ro>
      <Card k={pop(f, 3)} text="KENT" sub="janvier 1896" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Treize: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(12, 'treize');
  const cx = xAt(0, 3.6, f);
  const car: V3 = [cx, 0, 0];
  const c = keys(f, [{ at: 0, c: cam([cx + 2.3, 1.95, 2.0], [cx - 0.3, 1.85, 0], 42, 5) }, { at: d, c: cam([cx + 2.1, 1.95, 1.9], [cx - 0.3, 1.87, 0], 42, 6), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="hiver" focus={[cx - 0.35, 1.5, 0]} cInf={13} acts={[auVolant('arnold', car, { expr: f >= tr ? 'malin' : 'joie', tilt: f >= tr ? -8 : 8 })]}>
        <Auto at={car} dist={cx} couleur="#2E4A2E" t={f} secousse={2} />
      </Ro>
      <Compteur k={pop(f, tr - 4)} v={13 * ease(f, tr - 4, tr + 10)} limite={3.2} valeur="13 KM/H" legende="LIMITE : 3 KM/H" />
    </AbsoluteFill>
  );
};
const Personne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pe = cue(12, 'personne');
  const cx = xAt(-6, 3.6, f);
  const c = keys(f, [{ at: 0, c: cam([cx + 14, 1.4, 1.4], [cx, 1.1, 0], 44, 3) }, { at: d, c: cam([cx + 13, 1.4, 1.3], [cx, 1.1, 0], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="hiver" acts={[auVolant('arnold', [cx, 0, 0], { expr: 'rire', laugh: true })]}>
        <Auto at={[cx, 0, 0]} dist={cx} couleur="#2E4A2E" t={f} secousse={2} />
      </Ro>
      <Bam k={pop(f, pe) * 0.8} text="PERSONNE DEVANT" x={540} y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Un policier le poursuit à vélo pendant huit kilomètres, et finit par le rattraper. »
const VeloShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ve = cue(13, 'vélo');
  const bx = xAt(0, 3.0, f);
  const ped = Math.sin(f / 3);
  const c = kicks(keys(f, [{ at: 0, c: cam([bx + 1.6, 1.35, 3.6], [bx, 1.15, 0], 44, -4) }, { at: d, c: cam([bx + 1.5, 1.35, 3.3], [bx, 1.17, 0], 44, -5), dur: d }], 0.003), f, [{ at: ve, amp: 1.2 }]);
  const q = (v: number) => Math.round(v / 4) * 4;
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="hiver" acts={[{
        who: 'bobby', at: [bx - 0.12, 0.4 + Math.abs(ped) * 0.03, 0.05], h: H, face: 0, seed: 3, expr: 'colere', flush: 0.7, tilt: -6 + ped * 4, lean: 8,
        hands: { l: { x: 112, y: -150 }, r: { x: 128, y: -158 } }, feet: { l: { x: -20, y: q(-10 - Math.max(0, ped) * 40) }, r: { x: 24, y: q(-10 - Math.max(0, -ped) * 40) } },
      }]}>
        <Velo at={[bx, 0, -0.05]} dist={bx} />
      </Ro>
      <Card k={pop(f, 2)} text="8 KM À VÉLO" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Rattraper: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ra = cue(13, 'rattraper');
  const car: V3 = [0, 0, 0];
  const c = kicks(keys(f, [{ at: 0, c: cam([2.6, 1.6, 3.4], [0.15, 1.4, 0.4], 44, 3) }, { at: d, c: cam([2.4, 1.6, 3.1], [0.15, 1.42, 0.4], 44, 4), dur: d }], 0.003), f, [{ at: ra, amp: 1.5 }]);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="hiver" acts={[
        auVolant('arnold', car, { expr: f >= ra ? 'gene' : 'inquiet', tilt: -10, gest: 'tete', hands: undefined }),
        { who: 'bobby', at: [0.75, 0, 0.95], h: H, seed: 3, expr: 'colere', gest: 'doigt', tilt: 8, flush: 0.5, look: { x: -1, y: 0 } },
      ]}>
        <Auto at={car} couleur="#2E4A2E" t={f} />
        <Velo at={[1.7, 0, 1.4]} ry={-0.4} />
      </Ro>
    </AbsoluteFill>
  );
};

// ===== L14 — « Amende pour excès de vitesse : un shilling. »
const JUGE: V3 = [0, 0.45 + 0.35, -2.15];
const Amende: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sh = cue(14, 'shilling');
  const k = ease(f, sh - 3, sh + 5);
  const c = kicks(keys(f, [{ at: 0, c: cam([0.5, 1.3, 2.8], [-0.05, 1.6, -1.6], 46, 0) }, { at: d, c: cam([0.45, 1.25, 2.4], [-0.05, 1.62, -1.6], 46, 3), dur: d }], 0.002), f, [{ at: sh, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} acts={[
        { who: 'juge', at: JUGE, h: H, expr: 'colere', seed: 6, gest: 'doigt', tilt: 6 },
        { who: 'arnold', at: [-0.35, 0, -0.2], h: H, expr: f >= sh ? 'grin' : 'inquiet', seed: 3, gest: 'ventre', tilt: f >= sh ? 10 : -8 },
      ]}>
        {k > 0 && <Shilling at={[0.45, 1.75, -0.1]} rot={[0, -0.25 + Math.sin(f / 8) * 0.2, 0]} s={1.6 * k} />}
      </Tr>
      <Card k={pop(f, 2)} text="LE TRIBUNAL" sub="excès de vitesse" y={250} rot={-3} />
      <Bam k={pop(f, sh) * 0.85} text="1 SHILLING" x={540} y={1130} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Mais les constructeurs font pression, et en novembre, la loi change enfin. »
const Pression: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.6, 4.9], [0, 1.3, 0], 44, -4) }, { at: d, c: cam([0.1, 1.6, 4.5], [0, 1.42, 0], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'constructeur', at: [-0.5, 0, 0.2], h: H, expr: 'colere', seed: 2, gest: 'explique', talk: true, tilt: -8 },
        { who: 'depute', at: [0.55, 0, -0.3], h: H, expr: 'inquiet', seed: 4, gest: 'ventre', tilt: 10, look: { x: -1, y: 0 } },
      ]}>
        <Auto at={[-0.4, 0, -1.6]} ry={0.4} t={f} couleur="#8A2A2A" />
      </St>
    </AbsoluteFill>
  );
};
const Change: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ch = cue(15, 'change');
  const c = punch(keys(f, [{ at: 0, c: cam([0.05, 1.55, 2.5], [0, 1.5, 0], 42, 3) }], 0.003), f, ch, 30, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Loi at={[0, 1.5 + Math.sin(f / 12) * 0.02, 0.2]} rot={[0, 0, 0.04]} s={1.3} titre="LOCOMOTIVES ON HIGHWAYS ACT" annee="1896" tampon="14 NOV. 1896" kt={ease(f, ch - 2, ch + 6)} />
      </St>
      <Card k={pop(f, 1)} text="NOUVELLE LOI" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Plus de piéton, et la vitesse limite plus que triplée. »
const PlusPieton: React.FC<ShotProps> = ({ f, d }) => {
  const cx = xAt(-7, 3.0, f);
  const c = keys(f, [{ at: 0, c: cam([2.6, 1.6, 4.4], [-0.6, 1.3, 0.6], 44, 0) }, { at: d, c: cam([2.4, 1.6, 4.0], [-0.6, 1.32, 0.6], 44, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[
        { who: 'flag', at: [0.3, 0, 2.6], h: H, seed: 1, expr: 'joie', gest: 'invite', tilt: 10, look: { x: -1, y: 0 } },
        auVolant('auto1', [cx, 0, -0.2], { expr: 'joie', tilt: 6 }),
      ]}>
        <Auto at={[cx, 0, -0.2]} dist={cx} couleur="#8A2A2A" t={f} secousse={2} />
      </Ro>
      <Bam k={pop(f, 2) * 0.8} text="PLUS DE PIÉTON" x={540} y={1080} rot={-5} />
    </AbsoluteFill>
  );
};
const Triplee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(16, 'triplée');
  const cx = xAt(-6, 5.5, f);
  const car: V3 = [cx, 0, 0];
  const c = kicks(keys(f, [{ at: 0, c: cam([cx + 5.5, 1.4, 3.0], [cx, 1.15, 0], 44, -5) }, { at: d, c: cam([cx + 5.0, 1.4, 2.8], [cx, 1.17, 0], 44, -6), dur: d }], 0.003), f, [{ at: tr, amp: 1.5 }]);
  const v = interpolate(f, [tr - 14, tr + 4], [6, 21], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} acts={[auVolant('auto1', car, { expr: 'rire', laugh: true, tilt: 8 })]}>
        <Auto at={car} dist={cx} couleur="#8A2A2A" t={f} secousse={2} />
      </Ro>
      <Compteur k={pop(f, 0)} v={v} limite={v < 7 ? 6.4 : 21} valeur={f >= tr - 2 ? 'LIMITE × 3' : '6 KM/H'} legende="1896" />
    </AbsoluteFill>
  );
};

// ===== L17 — « Pour fêter ça, trente-trois automobilistes partent de Londres pour Brighton. »
const COUL = ['#8A2A2A', '#2A4A6A', '#2E4A2E', '#6A4A1E', '#3A2A4A'];
const Brighton: React.FC<ShotProps> = ({ f, d }) => {
  const x0 = xAt(-4, 1.8, f);
  const cars = [0, 1, 2, 3, 4].map((i) => ({ at: [x0 - i * 4.2, 0, i % 2 ? 0.55 : -0.5] as V3, who: ['auto1', 'dame', 'auto2', 'arnold', 'constructeur'][i] }));
  const c = keys(f, [{ at: 0, c: cam([x0 + 6.5, 1.9, 3.4], [x0 - 4, 1.2, 0], 44, 0) }, { at: d, c: cam([x0 + 6.0, 1.9, 3.2], [x0 - 4, 1.22, 0], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="pluie" poteau acts={cars.map((k, i) => auVolant(k.who, k.at, { expr: i === 0 ? 'joie' : 'grin', seed: i, tilt: i % 2 ? -6 : 6 }))}>
        {cars.map((k, i) => <Auto key={i} at={k.at} dist={x0} couleur={COUL[i]} t={f + i * 7} secousse={1} />)}
      </Ro>
      <Card k={pop(f, 3)} text="LONDRES → BRIGHTON" sub="14 novembre 1896" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Seulement dix-sept arrivent au bout. »
const DixSept: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(18, 'dix');
  const car: V3 = [0, 0, 0];
  const c = kicks(keys(f, [{ at: 0, c: cam([2.4, 1.6, 4.4], [0.1, 1.2, 0.5], 44, 4) }, { at: d, c: cam([2.2, 1.6, 4.1], [0.1, 1.22, 0.5], 44, 5), dur: d }], 0.003), f, [{ at: di, amp: 1.5 }]);
  return (
    <AbsoluteFill>
      <Ro c={c} f={f} amb="pluie" acts={[
        auVolant('dame', car, { expr: 'colere', tilt: -10, gest: 'hanches', hands: undefined }),
        { who: 'auto2', at: [0.95, 0, 1.15], h: H, seed: 4, expr: 'grimace', gest: 'tete', tilt: 10, look: { x: -1, y: 0 } },
      ]}>
        <Auto at={car} couleur="#3A2A4A" t={f} panne={1} />
      </Ro>
      <Bam k={pop(f, di) * 0.85} text="17 SUR 33" x={540} y={880} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Mais avant le départ, un lord avait pris un drapeau rouge, et l'avait déchiré en deux. »
const LORD: V3 = [0, 0, TABLE_Z - 0.8];
const Lord: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.15, 1.75, 0.9], [0, 1.4, TABLE_Z - 0.6], 44, 3) }, { at: d, c: cam([0.12, 1.75, 0.6], [0, 1.42, TABLE_Z - 0.6], 44, 4), dur: d }], 0.003);
  const face = yawTo(LORD, c);
  return (
    <AbsoluteFill>
      <Bq c={c} f={f} acts={[
        { who: 'lord', at: LORD, h: H, face, seed: 2, expr: 'malin', hands: { l: { x: -60, y: -215 }, r: { x: 60, y: -215 } }, tilt: -6 },
        { who: 'auto1', at: [-1.3, 0, TABLE_Z - 0.75], h: H, seed: 4, expr: 'joie', gest: 'ventre', tilt: 6, look: { x: 1, y: 0 } },
        { who: 'dame', at: [1.3, 0, TABLE_Z - 0.75], h: H, seed: 6, expr: 'pense', gest: 'menton', tilt: -6, look: { x: -1, y: 0 } },
      ]}>
        <Tissu at={pt(LORD, H, { x: 0, y: -215 }, 0.12, face)} ry={face} s={1.2} f={f} />
      </Bq>
      <Card k={pop(f, 3)} text="AVANT LE DÉPART" sub="Londres, 14 novembre 1896" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Dechire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const de = cue(19, 'déchiré');
  const k = ease(f, de - 3, de + 5);
  const c = kicks(punch(keys(f, [{ at: 0, c: cam([0.1, 1.5, TABLE_Z + 2.1], [0, 1.25, LORD[2]], 42, -4) }], 0.003), f, de, 30, 0.006), f, [{ at: de, amp: 2.5 }]);
  const face = yawTo(LORD, c);
  const sep = Math.round(k * 45);
  return (
    <AbsoluteFill>
      <Bq c={c} f={f} focus={[0, 1.2, LORD[2]]} cInf={13} acts={[
        { who: 'lord', at: LORD, h: H, face, seed: 2, expr: k > 0.5 ? 'rire' : 'colere', laugh: k > 0.5, flush: 0.6, hands: { l: { x: -60 - sep, y: -215 }, r: { x: 60 + sep, y: -215 } }, tilt: k > 0.5 ? 10 : -10 },
      ]}>
        <Tissu at={pt(LORD, H, { x: 0, y: -215 }, 0.12, face)} ry={face} s={1.2} f={f} dechire={k} />
      </Bq>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, pieton: Pieton, homme: Homme, laloi: LaLoi, vapeur: Vapeur, machines: Machines, chevaux: Chevaux,
  parlement: Parlement, six: Six, ville: Ville, equipage: Equipage, apied: APied, metres: Metres, siffler: Siffler,
  effrayer: Effrayer, an1878: An1878, bonne: Bonne, mauvaise: Mauvaise, essence: Essence, enfait: EnFait, trotti: Trotti,
  kent: Kent, treize: Treize, personne: Personne, velo: VeloShot, rattraper: Rattraper, amende: Amende, pression: Pression,
  change: Change, pluspieton: PlusPieton, triplee: Triplee, brighton: Brighton, dixsept: DixSept, lord: Lord, dechire: Dechire,
};
