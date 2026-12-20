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
import { Label } from '../hasard3/objets';
import { Tirelire } from '../bouton3/objets';
import { Voiture } from '../duel3/objets';
import { LOOKS } from './cast';
import { ARCHE_Z, Epoque, Parc } from './Decors';
import { Balance, Bretelle, CAR_GAP, Forme, Goutte, Osculateur, Path, Planche, Train, TubeForme, Volant, Wagon, bretellePts, loop2d, makePath, riderAct, runS, sample } from './objets';

// Épisode 34 en 3D : « La forme qui a sauvé les montagnes russes » (Flip Flap 1895, Loop the Loop 1901, Revolution 1976).
// Style v2 (comme tickets3). Gabarit « le banc d'essai » : un carton de plan d'ingénieur (`Essai` : ESSAI N° 1 à 3,
// dessin de la boucle, deux mesures, tampon REFUSÉ / PAS RENTABLE / VALIDÉ) marque chaque prototype.
// Lieux : Coney Island en 1895 et 1901 (Parc), le studio des schémas (Studio de loto3), le bureau de l'ingénieur
// (Salle de loto3), la Californie en 1976 (Parc moderne).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

// ---- les trois tracés
const PC = makePath({ forme: 'cercle', H: 7.6, Hd: 10.5 });
const PO = makePath({ forme: 'ovale', H: 8.4, Hd: 11.2 });
const PK = makePath({ forme: 'clotho', H: 9, Hd: 13, drift: 1.6 });
const sLoop = (p: Path, u: number) => p.loopS0 + u * (p.loopS1 - p.loopS0);
const ENS: Record<Epoque, string> = { 1895: 'FLIP FLAP RAILWAY', 1901: 'LOOP THE LOOP', 1976: 'REVOLUTION' };
const PATHS: Record<Epoque, Path> = { 1895: PC, 1901: PO, 1976: PK };

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Pk: React.FC<SceneP & { ep: Epoque; ferme?: boolean }> = ({ ep, ferme, c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Parc epoque={ep} path={PATHS[ep]} f={f} enseigne={ENS[ep]} ferme={ferme}>{children}</Parc>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.25}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// Onomatopée : échelle réduite selon la longueur du texte
const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, ...p }) => <Bam0 k={k * Math.min(1, 9 / p.text.length)} {...p} />;

const H = 1.6;
const HR = 1.5; // passagers
const SCREAM = { l: { x: -78, y: -330 }, r: { x: 78, y: -330 } };
const HOLD = { l: { x: -60, y: -215 }, r: { x: 60, y: -215 } };

// Passagers d'un wagon : `who` dans l'ordre (avant, arrière ; puis 2e rang côté fond)
const passagers = (path: Path, s: number, who: string[], expr: Act['expr'], hands: Act['hands'] = SCREAM, extra: Partial<Act> = {}): Act[] =>
  who.map((w, i) => {
    const along = who.length <= 2 ? (i === 0 ? 0.38 : -0.42) : [0.42, -0.4, 0.62, -0.2][i];
    const side = who.length <= 2 ? (i === 0 ? 0.08 : -0.12) : i < 2 ? 0.2 : -0.24;
    const r = riderAct(path, s, along, side);
    return { who: w, at: r.at, lean: r.lean, h: HR, face: 0, shadow: false, expr, seed: i + 2, hands, tilt: (i % 2 ? -8 : 8), ...extra };
  });
const passagersTrain = (s: number, who: string[], expr: Act['expr'], hands: Act['hands'] = SCREAM): Act[] =>
  who.map((w, i) => {
    const r = riderAct(PK, s - i * CAR_GAP, -0.05, 0.05);
    return { who: w, at: r.at, lean: r.lean, h: HR, face: 0, shadow: false, expr, seed: i + 5, hands, tilt: i % 2 ? -10 : 10 };
  });

// ---- Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 215, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '10px 40px 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 138, lineHeight: 1.0, color: '#E8402A', letterSpacing: 4, whiteSpace: 'nowrap', WebkitTextStroke: `5px ${C.ink}` }}>CE CERCLE</div>
    <div style={{ fontWeight: 1000, fontSize: 76, lineHeight: 1.05, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>CASSAIT LES COUS</div>
  </div>
);

// ---- Carton « banc d'essai » (gabarit de l'épisode) : plan d'ingénieur, dessin de la boucle, mesures, tampon
const shapePath = (forme: Forme) => {
  const lp = loop2d(forme, 1);
  const xs = lp.map((p) => p.x);
  const xmin = Math.min(...xs) - 0.42, xmax = Math.max(...xs) + 0.42;
  const sc = 220 / Math.max(xmax - xmin, 1.05);
  const X = (x: number) => 130 + x * sc, Y = (y: number) => 248 - y * sc;
  let d = `M ${X(lp[0].x - 0.42)} ${Y(0)} L ${X(lp[0].x)} ${Y(0)}`;
  lp.forEach((p) => { d += ` L ${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`; });
  d += ` L ${X(lp[lp.length - 1].x + 0.42)} ${Y(0)}`;
  return d;
};
type Row = [string, string, string];
const Essai: React.FC<{ k: number; n: number; annee: string; nom: string; forme: Forme; rows: Row[]; tampon?: string; tk?: number; vert?: boolean; rot?: number }> = ({ k, n, annee, nom, forme, rows, tampon, tk = 0, vert = false, rot = -2 }) => {
  if (k <= 0) return null;
  const st = tk > 0 ? 1 + (1 - Math.min(1, tk)) * 1.6 : 0;
  return (
    <div style={{ position: 'absolute', left: 540, top: 200, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT, width: 990 }}>
      <div style={{ position: 'relative', background: '#1F4E8C', backgroundImage: 'linear-gradient(rgba(255,255,255,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.12) 2px, transparent 2px)', backgroundSize: '40px 40px', border: `8px solid ${C.ink}`, borderRadius: 20, padding: '16px 26px 18px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', display: 'flex', gap: 22, alignItems: 'center' }}>
        <svg width={260} height={270} viewBox="0 0 260 270" style={{ flexShrink: 0 }}>
          <rect x={4} y={4} width={252} height={262} rx={14} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.5)" strokeWidth={3} strokeDasharray="10 8" />
          <path d={shapePath(forme)} fill="none" stroke="#F4F1EA" strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 1000, fontSize: 40, color: '#BFD6F6', letterSpacing: 2, whiteSpace: 'nowrap' }}>ESSAI N° {n} · {annee}</div>
          <div style={{ fontWeight: 1000, fontSize: 72, color: '#F4F1EA', lineHeight: 1.05, whiteSpace: 'nowrap' }}>{nom}</div>
          {rows.map(([lab, val, col]) => (
            <div key={lab} style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 6, whiteSpace: 'nowrap' }}>
              <div style={{ fontWeight: 1000, fontSize: 34, color: '#BFD6F6' }}>{lab} :</div>
              <div style={{ fontWeight: 1000, fontSize: 42, color: col }}>{val}</div>
            </div>
          ))}
        </div>
        {tampon && st > 0 && (
          <div style={{ position: 'absolute', right: 30, bottom: 26, transform: `rotate(-12deg) scale(${st})`, opacity: Math.min(1, tk * 2), border: `8px solid ${vert ? '#4CD86A' : '#FF4A3A'}`, borderRadius: 14, padding: '2px 18px', fontWeight: 1000, fontSize: 64, color: vert ? '#4CD86A' : '#FF4A3A', background: 'rgba(20,30,50,0.55)', whiteSpace: 'nowrap', letterSpacing: 3 }}>{tampon}</div>
        )}
      </div>
    </div>
  );
};
const ROUGE = '#FF6A4A', ORANGE = '#FFB03A', VERT = '#5AE07A';
const E1: Row[] = [['FORCE EN BAS', '6 G ET PLUS', ROUGE], ['VIRAGE', "D'UN SEUL COUP", ROUGE]];
const E2: Row[] = [['VIRAGE', 'UN PEU PLUS DOUX', ORANGE], ['DÉBIT', '1 WAGON, 4 PLACES', ROUGE]];
const E3: Row[] = [['FORCE EN BAS', '4,9 G', VERT], ['VIRAGE', 'PROGRESSIF', VERT]];
const Essai1: React.FC<{ k: number; tk?: number }> = ({ k, tk }) => <Essai k={k} n={1} annee="1895" nom="LE CERCLE" forme="cercle" rows={E1} tampon="REFUSÉ" tk={tk} />;
const Essai2: React.FC<{ k: number; tk?: number }> = ({ k, tk }) => <Essai k={k} n={2} annee="1901" nom="L'OVALE" forme="ovale" rows={E2} tampon="PAS RENTABLE" tk={tk} rot={2} />;
const Essai3: React.FC<{ k: number; tk?: number }> = ({ k, tk }) => <Essai k={k} n={3} annee="1976" nom="LA CLOTHOÏDE" forme="clotho" rows={E3} tampon="VALIDÉ" tk={tk} vert />;
const stamp = (f: number, at: number) => (f < at ? 0 : Math.min(1, (f - at) / 6));

// ===== L0 — « Un cercle parfait a failli tuer les montagnes russes. »
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PC, f, sLoop(PC, 0.42), 2.2, 0.35);
  const c = keys(f, [{ at: 0, c: cam([2.4, 4.4, 7.8], [0.6, 6.7, -0.2], 48, -4) }, { at: d, c: cam([2.2, 4.4, 7.2], [0.6, 6.75, -0.2], 48, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={passagers(PC, s, ['rider1', 'rider2'], 'peur')}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Promesse />
    </AbsoluteFill>
  );
};
const TeteEnBas: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tu = cue(0, 'tuer');
  const s = runS(PC, f, sLoop(PC, 0.47), 2.0, 0.3);
  const q = sample(PC, s).p;
  const c = punch(keys(f, [{ at: 0, c: cam([q.x + 1.4, q.y - 1.6, q.z + 4.6], [q.x, q.y - 0.7, q.z], 44, 5) }], 0.0), f, tu, 25, 0.006);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} focus={[q.x, q.y - 0.6, q.z]} cInf={12} acts={passagers(PC, s, ['rider1', 'rider2'], f >= tu ? 'choc' : 'peur')}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et la forme qui les a sauvées, tu l'as déjà vue cent fois. »
const Forme0: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.0, 2.3, 10.2], [0, 2.4, 0], 46, 3) }, { at: d, c: cam([0.0, 2.3, 9.4], [0, 2.45, 0], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={0.55}>
        <TubeForme forme="clotho" at={[0, 0.15, 0]} H={4.2} color="#4A5A8A" glow={0.15} draw={ease(f, 0, 30)} />
        <Label at={[0, 2.05, 0.6]} text="?" s={1.6} />
      </St>
      <Promesse />
    </AbsoluteFill>
  );
};
const CentFois: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ce = cue(1, 'cent');
  const s = runS(PK, f, sLoop(PK, 0.05), 15, 1);
  const c = keys(f, [{ at: 0, c: cam([7, 3.0, 24], [0, 5.6, 0], 46, 0) }, { at: d, c: cam([6.4, 3.0, 22.5], [0, 5.7, 0], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f} acts={passagersTrain(s, ['r70a', 'r70b', 'r70c'], 'joie')}>
        <Train path={PK} s={s} />
      </Pk>
      <Promesse />
      <Bam k={pop(f, ce) * 0.85} text="× 100" x={560} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Coney Island, 1895 : voici le Flip Flap, un des premiers loopings d'Amérique. »
const Coney: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PC, f, 0.5, 0.5, 1);
  const c = keys(f, [{ at: 0, c: cam([12, 8.5, 30], [-3.5, 4.6, -4], 48, 0) }, { at: d, c: cam([10.5, 8.0, 27.5], [-3.5, 4.6, -4], 48, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={[
        { who: 'prom1', at: [3.5, 0, 6.2], h: H, expr: 'joie', seed: 3, walk: true, gest: 'montreG', tilt: 6 },
        { who: 'prom2', at: [5.0, 0, 5.6], h: H, expr: 'joie', seed: 4, walk: true, tilt: -4 },
        { who: 'prom3', at: [-6, 0, 6.4], h: H, expr: 'neutre', seed: 5, walk: true },
        ...passagers(PC, s, ['rider1', 'rider2'], 'joie', HOLD),
      ]}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Card k={pop(f, 2)} text="CONEY ISLAND, 1895" sub="New York" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const XT = PC.pts[0].p.x - 2.0; // tour de la gare
const FlipFlap: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fl = cue(2, 'flip');
  const c = keys(f, [{ at: 0, c: cam([XT + 1.6, 1.8, ARCHE_Z + 14.5], [XT + 0.3, 3.0, ARCHE_Z], 46, 3) }, { at: d, c: cam([XT + 1.5, 1.8, ARCHE_Z + 13.6], [XT + 0.3, 3.2, ARCHE_Z], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={[
        { who: 'employe', at: [XT + 1.8, 0, ARCHE_Z + 0.6], h: H, expr: f >= fl ? 'grin' : 'joie', seed: 2, gest: 'invite', tilt: 8, look: { x: 1, y: 0 } },
        { who: 'prom1', at: [XT + 3.3, 0, ARCHE_Z + 2.2], h: H, expr: 'choc', seed: 3, hands: { l: { x: -40, y: -290 }, r: { x: 80, y: -330 } }, tilt: -10, look: { x: -0.6, y: 0.6 } },
        { who: 'prom2', at: [XT + 4.4, 0, ARCHE_Z + 1.6], h: H, expr: 'peur', seed: 4, gest: 'ventre', tilt: 12, look: { x: -0.6, y: 0.6 } },
      ]} />
    </AbsoluteFill>
  );
};
const Premiers: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pr = cue(2, 'premiers');
  const s = runS(PC, f, PC.loopS0 - 6, 12, 1);
  const c = keys(f, [{ at: 0, c: cam([2.4, 3.4, 22], [0, 4.4, 0], 48, -3) }, { at: d, c: cam([2.2, 3.4, 20.8], [0, 4.5, 0], 48, -4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={[
        ...passagers(PC, s, ['rider1', 'rider2'], 'peur'),
        { who: 'prom3', at: [3.6, 0, 3.8], h: H, expr: 'choc', seed: 5, hands: { l: { x: -40, y: -300 }, r: { x: 40, y: -300 } }, tilt: -8, look: { x: -1, y: 0.6 } },
      ]}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Bam k={pop(f, pr) * 0.8} text="1895" x={560} y={1170} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Une boucle parfaitement ronde, de presque huit mètres. »
const Ronde: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 3.6, 20.5], [0, 5.6, 0], 46, 0) }, { at: d, c: cam([0, 3.6, 19.4], [0, 5.6, 0], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={[{ who: 'employe', at: [2.8, 0, 2.2], h: H, expr: 'joie', seed: 2, gest: 'montreG', tilt: 6 }]}>
        <Wagon path={PC} s={2} />
      </Pk>
      <Essai1 k={pop(f, 3)} />
    </AbsoluteFill>
  );
};
const Huit: React.FC<ShotProps> = ({ f, d, cue }) => {
  const hu = cue(3, 'huit');
  const c = keys(f, [{ at: 0, c: cam([3.0, 1.0, 8.5], [1.0, 1.6, 0.6], 46, 4) }, { at: hu, c: cam([3.6, 1.2, 11.5], [0.2, 4.6, 0], 50, 5) }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={[{ who: 'employe', at: [1.7, 0, 1.3], h: H, expr: f >= hu ? 'choc' : 'neutre', seed: 2, hands: f >= hu ? { l: { x: -30, y: -290 }, r: { x: 60, y: -330 } } : undefined, gest: f >= hu ? undefined : 'hanches', tilt: f >= hu ? -12 : 4, look: { x: -0.4, y: 1 } }]} />
      <Bam k={pop(f, hu) * 0.85} text="7,6 M" x={560} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Mais pour ne pas tomber en haut, le wagon doit arriver très vite en bas. »
const Haut: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ha = cue(4, 'haut');
  const s = runS(PC, f, sLoop(PC, 0.38), 3.2, 0.32);
  const q = sample(PC, s).p;
  const c = cam([q.x + 1.0, q.y - 1.6, q.z + 7.0 - f * 0.01], [q.x, q.y - 0.7, q.z], 44, 4);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} focus={[q.x, q.y - 0.5, q.z]} cInf={11} acts={passagers(PC, s, ['rider1', 'rider2'], 'peur', { l: { x: -60, y: -250 }, r: { x: 60, y: -250 } })}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Bam k={pop(f, ha) * 0.85} text="EN HAUT" x={560} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};
const Vite: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(4, 'vite');
  const s = runS(PC, f, 1.2, 1.5, 1);
  const q = sample(PC, s).p;
  const c = kicks(cam([q.x + 4.2, q.y + 0.6, 6.8], [q.x + 0.6, q.y + 0.4, 0], 46, -6), f, [{ at: vi, amp: 2.4 }]);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={passagers(PC, s, ['rider1', 'rider2'], f >= vi ? 'choc' : 'peur')}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Bam k={pop(f, vi) * 0.85} text="TRÈS VITE" x={540} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Donc, en bas, le virage le plus serré lui tombe dessus d'un seul coup. »
const Bas: React.FC<ShotProps> = ({ f, d }) => {
  const s = PC.loopS0 - ((d + 4 - f) * 7) / 30;
  const q = sample(PC, s).p;
  const c = cam([q.x + 3.4, q.y + 1.3, 6.4], [q.x + 1.0, q.y + 1.0, -0.6], 46, 3);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={passagers(PC, s, ['rider1', 'rider2'], 'peur')}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Bam k={pop(f, 6) * 0.75} text="VIRAGE SERRÉ" x={540} y={1170} rot={5} />
    </AbsoluteFill>
  );
};
const Clac: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(5, 'coup');
  const s = runS(PC, f, PC.loopS0 - 0.4, 12, 0.22);
  const q = sample(PC, s).p;
  const squash = f >= co - 8 ? 1 : 0;
  const c = kicks(keys(f, [{ at: 0, c: cam([q.x + 1.8, 1.9, q.z + 6.2], [q.x, 1.3, q.z], 42, -5) }], 0.0), f, [{ at: co - 8, amp: 3.2 }, { at: co, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={passagers(PC, s, ['rider1', 'rider2'], squash ? 'grimace' : 'peur', { l: { x: -60, y: -150 }, r: { x: 60, y: -150 } }, { h: squash ? HR * 0.86 : HR, tilt: squash ? 18 : 6 })}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Bam k={pop(f, co - 8) * 0.95} text="CLAC !" x={540} y={760} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Bonne nouvelle : personne ne tombe. Mauvaise nouvelle : tu pèses soudain six fois ton poids. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PC, f, sLoop(PC, 0.36), 4, 0.5);
  const q = sample(PC, s).p;
  const c = cam([q.x * 0.6 - 1.2, q.y - 2.4, q.z + 9.5 - f * 0.012], [q.x * 0.8, q.y - 1.2, q.z], 46, -3);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} acts={passagers(PC, s, ['rider1', 'rider2'], 'grin', HOLD)}>
        <Wagon path={PC} s={s} />
      </Pk>
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const si = cue(6, 'six');
  const v = f < si ? 1 : 1 + 5 * ease(f, si, si + 8) + Math.sin((f - si) / 1.5) * 0.15 * Math.max(0, 1 - (f - si) / 20);
  const c = kicks(keys(f, [{ at: 0, c: cam([0.6, 1.5, 5.0], [0.45, 1.15, 0], 44, 3) }, { at: d, c: cam([0.6, 1.5, 4.6], [0.45, 1.15, 0], 44, 4), dur: d }], 0.003), f, [{ at: si, amp: 2.6 }]);
  const lourd = f >= si;
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'rider1', at: [0, 0.19, -0.1], h: lourd ? H * 0.88 : H, expr: lourd ? 'grimace' : 'inquiet', seed: 2, hands: lourd ? { l: { x: -70, y: -150 }, r: { x: 70, y: -150 } } : undefined, gest: lourd ? undefined : 'ventre', tilt: lourd ? 14 : 4, flush: lourd ? 1 : 0, face: 0 }]}>
        <Balance at={[0, 0, 0]} v={v} />
      </St>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Bam k={pop(f, si) * 0.9} text="× 6" x={560} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Les passagers sortent avec le coup du lapin, et en 1902, le manège ferme. »
const XS = 11.5; // quai de sortie
const NECK = { l: { x: -36, y: -268 }, r: { x: 40, y: -262 } };
const Lapin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const la = cue(7, 'lapin');
  const c = keys(f, [{ at: 0, c: cam([XS - 2.6, 1.55, 6.4], [XS + 0.2, 1.35, 1.0], 44, -4) }, { at: d, c: cam([XS - 2.3, 1.55, 5.8], [XS + 0.2, 1.38, 1.0], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pk ep={1895} c={c} f={f} focus={[XS, 1.3, 1.4]} cInf={11} acts={[
        { who: 'rider1', at: [XS - 0.55 + f * 0.006, 0, 1.6], h: H, expr: f >= la ? 'grimace' : 'gene', seed: 2, hands: NECK, tilt: 24, walk: true },
        { who: 'rider2', at: [XS + 0.55 + f * 0.006, 0, 1.0], h: H, expr: 'grimace', seed: 3, hands: { l: { x: -40, y: -262 }, r: { x: 34, y: -268 } }, tilt: -22, walk: true },
      ]}>
        <Wagon path={PC} s={PC.L - 3} />
      </Pk>
      <Bam k={pop(f, la) * 0.9} text="AÏE !" x={560} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};
const Ferme: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fe = cue(7, 'ferme');
  const c = keys(f, [{ at: 0, c: cam([XT + 0.4, 2.0, ARCHE_Z + 14.0], [XT + 0.1, 2.6, ARCHE_Z], 46, 3) }, { at: d, c: cam([XT + 0.4, 2.0, ARCHE_Z + 13.2], [XT + 0.1, 2.7, ARCHE_Z], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pk ep={1895} ferme={f >= fe - 2} c={c} f={f} acts={[{ who: 'employe', at: [XT + 2.4, 0, ARCHE_Z + 1.2], h: H, expr: f >= fe ? 'gene' : 'inquiet', seed: 2, gest: f >= fe ? 'ventre' : 'menton', tilt: 14 }]} />
      <Essai1 k={1} tk={stamp(f, fe)} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Mais dès 1901, le Loop the Loop essaie une boucle étirée, plus haute que large. »
const L1901: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PO, f, PO.loopS0 - 3, 13, 1);
  const c = keys(f, [{ at: 0, c: cam([-9, 7.5, 26], [-2.5, 4.8, -2], 48, 0) }, { at: d, c: cam([-8.2, 7.2, 24], [-2.5, 4.8, -2], 48, -2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1901} c={c} f={f} acts={[
        ...passagers(PO, s, ['rider3', 'rider4', 'prom1', 'prom2'], 'peur'),
        { who: 'prom3', at: [-3.5, 0, 6.2], h: H, expr: 'joie', seed: 5, walk: true },
      ]}>
        <Wagon path={PO} s={s} places={4} color="#2A5AA8" />
      </Pk>
      <Card k={pop(f, 2)} text="CONEY ISLAND, 1901" sub="Le Loop the Loop" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Etiree: React.FC<ShotProps> = ({ f, d, cue }) => {
  const et = cue(8, 'étirée');
  const c = keys(f, [{ at: 0, c: cam([0, 3.8, 21.5], [0, 5.8, 0], 46, 0) }, { at: d, c: cam([0, 3.8, 20.3], [0, 5.8, 0], 46, -2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1901} c={c} f={f} acts={[{ who: 'patron', at: [2.6, 0, 2.6], h: H, expr: f >= et ? 'grin' : 'joie', seed: 6, gest: 'montreG', tilt: 8 }]}>
        <Wagon path={PO} s={2} places={4} color="#2A5AA8" />
      </Pk>
      <Essai2 k={pop(f, 2)} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Plus doux… mais un seul wagon de quatre à la fois : pas rentable. »
const Doux: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PO, f, sLoop(PO, 0.3), 6, 0.5);
  const q = sample(PO, s).p;
  const c = cam([q.x * 0.7 + 1.0, q.y - 1.5, q.z + 8.5 - f * 0.01], [q.x * 0.85, q.y - 0.6, q.z], 46, 4);
  return (
    <AbsoluteFill>
      <Pk ep={1901} c={c} f={f} acts={passagers(PO, s, ['rider3', 'rider4', 'prom1', 'prom2'], 'joie', HOLD)}>
        <Wagon path={PO} s={s} places={4} color="#2A5AA8" />
      </Pk>
      <Bam k={pop(f, 2) * 0.8} text="PLUS DOUX" x={540} y={1170} rot={5} />
    </AbsoluteFill>
  );
};
const XT2 = PO.pts[0].p.x - 2.0;
const QUEUE = ['prom1', 'prom2', 'prom3', 'rider3', 'rider4', 'prom1', 'prom2', 'prom3'];
const Queue: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(9, 'seul');
  const c = keys(f, [{ at: 0, c: cam([XT2 + 11.5, 2.4, ARCHE_Z + 7.5], [XT2 + 2.2, 2.4, ARCHE_Z + 0.6], 44, -3) }, { at: d, c: cam([XT2 + 11.0, 2.4, ARCHE_Z + 7.0], [XT2 + 2.2, 2.5, ARCHE_Z + 0.6], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pk ep={1901} c={c} f={f} acts={QUEUE.map((w, i) => ({ who: w, at: [XT2 + 1.4 + i * 0.95, 0, ARCHE_Z + 1.1 + (i % 2) * 0.35] as V3, h: H, expr: (i % 3 === 0 ? 'blase' : i % 3 === 1 ? 'gene' : 'endormi') as Act['expr'], seed: i + 1, gest: (i % 2 ? 'hanches' : 'menton') as Act['gest'], tilt: i % 2 ? 10 : -8 }))}>
        <Wagon path={PO} s={PO.pts[0].s + 1.2} places={4} color="#2A5AA8" />
      </Pk>
      <Bam k={pop(f, se) * 0.85} text="1 SEUL WAGON" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};
const Rentable: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(9, 'rentable');
  const c = punch(keys(f, [{ at: 0, c: cam([XT2 + 2.6, 1.6, ARCHE_Z + 4.4], [XT2 + 1.6, 1.4, ARCHE_Z + 1.0], 44, 4) }], 0.003), f, re, 25, 0.006);
  const tir = [XT2 + 1.55 + 80 * (H / 385), 0.62, ARCHE_Z + 1.2] as V3;
  return (
    <AbsoluteFill>
      <Pk ep={1901} c={c} f={f} focus={[XT2 + 1.6, 1.4, ARCHE_Z + 1.0]} cInf={11} acts={[{ who: 'patron', at: [XT2 + 1.55, 0, ARCHE_Z + 1.0], h: H, expr: f >= re ? 'gene' : 'inquiet', seed: 6, hands: { l: { x: -40, y: -170 }, r: { x: 80, y: -180 } }, tilt: 14, face: 0 }]}>
        <Tirelire at={tir} s={0.32} rz={f >= re ? Math.PI * 0.9 : 0} />
      </Pk>
      <Essai2 k={1} tk={stamp(f, re)} />
    </AbsoluteFill>
  );
};

// ===== L10 — « En fait, le problème n'a jamais été la boucle : c'était le cercle. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const bo = cue(10, 'boucle');
  const c = keys(f, [{ at: 0, c: cam([0.4, 2.3, 11.2], [0, 2.3, 0], 46, -3) }, { at: d, c: cam([0.4, 2.3, 10.4], [0, 2.35, 0], 46, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <TubeForme forme="cercle" at={[0, 0.2, 0]} H={4} color="#5AD8FF" />
      </St>
      <Bam k={pop(f, bo) * 0.8} text="LA BOUCLE ?" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};
const Cercle: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ce = cue(10, 'cercle');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.3, 2.2, 10.4], [0, 2.25, 0], 46, 3) }], 0.003), f, ce, 25, 0.007);
  const rouge = f >= ce;
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <TubeForme forme="cercle" at={[0, 0.2, 0]} H={4} color={rouge ? '#FF4A3A' : '#5AD8FF'} glow={rouge ? 1.2 : 0.8} />
        {rouge && <Osculateur forme="cercle" at={[0, 0.2, 0]} H={4} u={0.0} color="#FFD84A" />}
      </St>
      <Bam k={pop(f, ce) * 0.9} text="LE CERCLE !" x={540} y={1170} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L11 — « C'est comme braquer ton volant à fond d'un seul coup, en pleine ligne droite. »
const KU = H / 385;
const VOL_Y = 205; // centre du volant (unités de marionnette)
const RV = 0.36 / KU;
const VolantShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const br = cue(11, 'braquer'), fo = cue(11, 'fond');
  const rot = -2.6 * ease(f, fo - 4, fo + 3);
  const at: V3 = [0, 0, 0];
  const hand = (a0: number) => ({ x: RV * Math.sin(a0 - rot), y: -VOL_Y - RV * Math.cos(a0 - rot) });
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.6, 3.6], [0, 1.25, 0], 44, 3) }, { at: d, c: cam([0.2, 1.6, 3.2], [0, 1.27, 0], 44, 4), dur: d }], 0.003), f, [{ at: fo, amp: 2.6 }]);
  const wild = f >= fo;
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[0, 1.2, 0.3]} cInf={11} acts={[{ who: 'moderne', at, h: H, expr: wild ? 'choc' : f >= br ? 'malin' : 'neutre', seed: 3, face: 0, hands: { l: hand(-1.1), r: hand(1.1) }, tilt: wild ? -16 : 4, flush: wild ? 0.6 : 0 }]}>
        <Volant at={[0, VOL_Y * KU, 0.26]} rot={rot} />
      </St>
      <Bam k={pop(f, fo) * 0.85} text="D'UN COUP !" x={540} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};
const Ligne: React.FC<ShotProps> = ({ f, d }) => {
  const t0 = Math.max(0, d - 22);
  const x = -6 + Math.min(f, t0) * 0.22 + Math.max(0, f - t0) * 0.08;
  const yaw = f > t0 ? -(f - t0) * 0.32 : 0;
  const c = keys(f, [{ at: 0, c: cam([x - 3.6, 5.4, 8.0], [x + 1.6, 0.3, 0], 46, -4) }], 0.0);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 2.2]} /><meshStandardMaterial color="#4A4A52" roughness={0.9} /></mesh>
        {Array.from({ length: 20 }, (_, i) => <mesh key={i} position={[-30 + i * 3, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 0.1]} /><meshStandardMaterial color="#F4F1EA" /></mesh>)}
        <group position={[x, 0.02, 0]} rotation={[0, yaw, 0]}><Voiture at={[0, 0, 0]} color="#E8402A" s={0.8} /></group>
      </St>
      <Bam k={pop(f, t0) * 0.85} text="ZIOUUU !" x={540} y={1170} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Donc en 1976, l'Allemand Werner Stengel dessine la boucle de la Revolution, en Californie. »
const SAL_C: V3 = [0, 0, -1.2];
const Bureau: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="labo" tableau={['ADIEU', 'LE CERCLE']} tableauColor="#FFD84A" dossier={null} />
    {children}
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Stengel: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.6, 1.75, 3.0], [0, 1.45, -1.2], 48, 0) }, { at: d, c: cam([0.5, 1.75, 2.7], [0, 1.47, -1.2], 48, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Bureau c={c} f={f} acts={[{ who: 'stengel', at: [-0.55, 0, -0.5], h: H, expr: 'pense', seed: 4, gest: 'menton', tilt: 8, look: { x: 0.8, y: 0.6 } }]}>
        <Planche at={[0.45, 0, -0.75]} ry={-0.35} />
      </Bureau>
      <Card k={pop(f, 2)} text="1976" sub="Werner Stengel, ingénieur" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Dessine: React.FC<ShotProps> = ({ f, d, cue }) => {
  const de = cue(12, 'dessine');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.7, 2.8, 2.45], [0.45, 1.0, -0.75], 40, -4) }], 0.003), f, de, 25, 0.005);
  return (
    <AbsoluteFill>
      <Bureau c={c} f={f} focus={[0.45, 1.0, -0.75]} cInf={12}>
        <Planche at={[0.45, 0, -0.75]} ry={-0.35} />
      </Bureau>
      <Bam k={pop(f, de + 2) * 0.75} text="SCRITCH" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};
const Cali: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PK, f, PK.loopS0 - 4, 15, 1);
  const c = keys(f, [{ at: 0, c: cam([10, 6, 28], [-1, 5.5, -2], 48, 0) }, { at: d, c: cam([9, 5.6, 26], [-1, 5.6, -2], 48, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f} acts={passagersTrain(s, ['r70a', 'r70b', 'r70c'], 'joie')}>
        <Train path={PK} s={s} />
      </Pk>
      <Card k={pop(f, 2)} text="CALIFORNIE, 1976" sub="La Revolution" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Une clothoïde, la courbe des bretelles d'autoroute : large en bas, elle se resserre petit à petit vers le haut. »
const Clotho: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 3.9, 23.5], [0, 6.4, 0], 46, 0) }, { at: d, c: cam([0, 3.9, 22.3], [0, 6.4, 0], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f}>
        <Train path={PK} s={PK.pts[0].s + 5} />
      </Pk>
      <Essai3 k={pop(f, 2)} />
    </AbsoluteFill>
  );
};
const BRET = bretellePts();
const BretelleShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const br = cue(13, 'bretelles');
  const t = ease(f, 4, d - 2);
  const i = Math.min(BRET.length - 1, Math.floor(t * (BRET.length - 1)));
  const [bx, bz, th] = BRET[i];
  const c = keys(f, [{ at: 0, c: cam([2.5, 9.5, 7.5], [3.2, 0, -2.0], 46, 0) }, { at: d, c: cam([2.5, 9.0, 7.0], [3.2, 0, -2.2], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Bretelle at={[0, 0, 0]} draw={1} />
        <group position={[bx, 0.04, bz]} rotation={[0, th, 0]}><Voiture at={[0, 0, 0]} color="#2A9AD0" s={0.45} /></group>
        <Voiture at={[-6 + f * 0.12, 0.03, 1.4]} color="#F0B030" s={0.45} />
      </St>
      <Bam k={pop(f, br) * 0.8} text="AUTOROUTE" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};
const Large: React.FC<ShotProps> = ({ f, d, cue }) => {
  const la = cue(13, 'large'), re = cue(13, 'resserre');
  const u = interpolate(f, [la, d - 6], [0.08, 0.5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c = keys(f, [{ at: 0, c: cam([0.3, 2.7, 12.2], [0, 2.7, 0], 46, -3) }, { at: d, c: cam([0.3, 2.7, 11.4], [0, 2.75, 0], 46, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <TubeForme forme="clotho" at={[0, 0.2, 0]} H={4.4} color="#5AE07A" />
        <Osculateur forme="clotho" at={[0, 0.2, 0]} H={4.4} u={u} color="#FFD84A" />
      </St>
      <Bam k={pop(f, la) * (f < re ? 0.85 : 0)} text="LARGE" x={540} y={1170} rot={-5} />
      <Bam k={pop(f, re) * 0.85} text="SERRÉ" x={540} y={1170} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Le virage arrive en douceur, et ton cou a le temps de suivre. »
const Douceur: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PK, f, PK.loopS0 - 1.5, 14, 0.5);
  const q = sample(PK, s).p;
  const c = cam([q.x + 3.6, q.y + 2.0, 9.6], [q.x + 0.6, q.y + 1.5, 0], 46, 3);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f} acts={passagersTrain(s, ['r70a', 'r70b', 'r70c'], 'joie')}>
        <Train path={PK} s={s} />
      </Pk>
      <Bam k={pop(f, 4) * 0.8} text="EN DOUCEUR" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};
const Cou: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(14, 'cou');
  const s = runS(PK, f, sLoop(PK, 0.32), 9, 0.35);
  const q = sample(PK, s).p;
  const c = punch(cam([q.x + 1.4, q.y + 0.3, q.z + 6.6], [q.x - 0.5, q.y + 0.2, q.z], 42, 5), f, co, 25, 0.005);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f} focus={[q.x, q.y, q.z]} cInf={12} acts={passagersTrain(s, ['r70a', 'r70b'], f >= co ? 'grin' : 'joie')}>
        <Train path={PK} s={s} n={2} />
      </Pk>
      <Bam k={pop(f, co) * 0.85} text="TRANQUILLE" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Le looping revient, et aujourd'hui, c'est la forme de la plupart des boucles. »
const Revient: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(15, 'revient');
  const s = runS(PK, f, PK.loopS0 - 2, 15, 0.8);
  const c = keys(f, [{ at: 0, c: cam([-6, 2.6, 21], [0, 6.0, 0], 46, -3) }, { at: d, c: cam([-5.5, 2.6, 19.6], [0, 6.1, 0], 46, -4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f} acts={passagersTrain(s, ['r70a', 'r70b', 'r70c'], 'joie')}>
        <Train path={PK} s={s} />
      </Pk>
      <Essai3 k={1} tk={stamp(f, re)} />
    </AbsoluteFill>
  );
};
const COULS = ['#5AE07A', '#5AD8FF', '#FF8A3A', '#E86AD8', '#FFD84A'];
const Plupart: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pl = cue(15, 'plupart');
  const c = keys(f, [{ at: 0, c: cam([6.5, 3.4, 9.5], [-1, 2.0, -4], 46, 4) }, { at: d, c: cam([6.0, 3.3, 8.7], [-1, 2.0, -4], 46, 5), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {COULS.map((col, i) => <TubeForme key={i} forme="clotho" at={[-i * 1.4, 0.1, -i * 3.2]} H={3.2} color={col} draw={0.35 + 0.65 * ease(f, i * 3, i * 3 + 14)} />)}
      </St>
      <Bam k={pop(f, pl) * 0.85} text="PARTOUT" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Alors regarde bien le prochain looping : ce n'est pas un cercle. »
const Regarde: React.FC<ShotProps> = ({ f, d }) => {
  const s = runS(PK, f, PK.loopS0 - 3, 15, 0.9);
  const c = keys(f, [{ at: 0, c: cam([-0.4, 1.3, 14.2], [0.4, 4.4, 0], 50, 3) }, { at: d, c: cam([-0.4, 1.3, 13.6], [0.4, 4.6, 0], 50, 4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f} acts={[
        { who: 'visiteuse', at: [0.35, 0, 9.6], h: H, expr: 'pense', seed: 3, gest: 'menton', tilt: 10, look: { x: -0.4, y: 1 } },
        ...passagersTrain(s, ['r70a', 'r70b', 'r70c'], 'joie'),
      ]}>
        <Train path={PK} s={s} />
      </Pk>
      <Card k={pop(f, 2)} text="AUJOURD'HUI" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const PasCercle: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ce = cue(16, 'cercle');
  const c = keys(f, [{ at: 0, c: cam([0, 3.9, 22.4], [0, 5.8, 0], 46, 0) }, { at: d, c: cam([0, 3.9, 21.6], [0, 5.8, 0], 46, 1), dur: d }], 0.002);
  const k = ease(f, 2, 12);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f}>
        <Train path={PK} s={PK.pts[0].s + 5} />
        {k > 0 && <mesh position={[0, 4.5, 2.4]} scale={k}><torusGeometry args={[4.5, 0.16, 8, 120]} /><meshBasicMaterial color="#FFE84A" toneMapped={false} /></mesh>}
      </Pk>
      <Bam k={pop(f, ce) * 0.85} text="PAS UN CERCLE" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L17 — « C'est une goutte d'eau. »
const GoutteShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const go = cue(17, 'goutte');
  const c = punch(keys(f, [{ at: 0, c: cam([0, 3.9, 21.6], [0, 5.8, 0], 46, 1) }], 0.002), f, go, 30, 0.004);
  return (
    <AbsoluteFill>
      <Pk ep={1976} c={c} f={f}>
        <Train path={PK} s={PK.pts[0].s + 5} />
        <TubeForme forme="clotho" at={[0, 0, 1.4]} H={9} color="#4AB8FF" draw={ease(f, 0, Math.max(6, go - 2))} r={0.12} />
        <Goutte at={[0, 0.6, 0.6]} h={6.6} k={pop(f, go)} opacity={0.55} />
      </Pk>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, teteenbas: TeteEnBas, forme: Forme0, centfois: CentFois, coney: Coney, flipflap: FlipFlap, premiers: Premiers,
  ronde: Ronde, huit: Huit, haut: Haut, vite: Vite, bas: Bas, clac: Clac, bonne: Bonne, mauvaise: Mauvaise, lapin: Lapin, ferme: Ferme,
  l1901: L1901, etiree: Etiree, doux: Doux, queue: Queue, rentable: Rentable, enfait: EnFait, cercle: Cercle, volant: VolantShot, ligne: Ligne,
  stengel: Stengel, dessine: Dessine, cali: Cali, clotho: Clotho, bretelle: BretelleShot, large: Large, douceur: Douceur, cou: Cou,
  revient: Revient, plupart: Plupart, regarde: Regarde, pascercle: PasCercle, goutte: GoutteShot,
};

export const _REPERES = { SAL_C };
