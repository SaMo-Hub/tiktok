import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { BeanLook } from '../../characters/BeanBoard';
import { pop, prog } from '../../lib/anim';
import type { CamSpec } from '../../lib/rig3d';
import type { PostSettings } from '../../lib/post3d';
import { C } from '../../lib/theme';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { LOOKS as BASE } from '../expulsion/cast';
import { Journal, Presse, Studio, Tribunal } from './Autres';
import { Heure, ROOM_DESK, Siege, SiegeProps } from './Siege';

// Épisode 4 en 3D : la chambre d'expulsion. Grammaire : references/grammaire-ricksclips.md.
// Repères : couloir x ∈ [-12 ; -10], porte de la pièce en (-12 ; -2), bureau de la pièce en (-14,4 ; -2),
// open space x ∈ [-10 ; 12], îlots en x ∈ {-6 ; -1,5 ; 3 ; 7,5}, z ∈ {-12 ; -8 ; -4 ; 0}.

const LOOKS = BASE as unknown as Record<string, BeanLook>;
const OFFICE: PostSettings = { bloom: 0.8, bloomThreshold: 0.8, saturation: 0.22, contrast: 0.2, vignette: 0.8, focusRange: 2.5, bokeh: 4 };

// Objets tenus en main (unités de la marionnette, centrés sur la main droite)
const Enveloppe = () => (
  <g transform="translate(10 -10) rotate(-10)">
    <rect x={-70} y={-45} width={140} height={90} rx={6} fill="#f4f1ea" stroke={C.ink} strokeWidth={6} />
    <path d="M -70 -45 L 0 8 L 70 -45" fill="none" stroke={C.ink} strokeWidth={5} />
    <rect x={-40} y={18} width={80} height={14} fill="#b5302a" />
  </g>
);
const JournalMain = () => (
  <g transform="translate(-75 -60)">
    <rect x={-90} y={-70} width={180} height={140} fill="#f2efe6" stroke={C.ink} strokeWidth={6} />
    <line x1={0} y1={-70} x2={0} y2={70} stroke={C.ink} strokeWidth={3} />
    {[-40, -20, 0, 20, 40].map((y) => <g key={y}><line x1={-80} y1={y} x2={-10} y2={y} stroke="#8a8780" strokeWidth={6} /><line x1={10} y1={y} x2={80} y2={y} stroke="#8a8780" strokeWidth={6} /></g>)}
    <rect x={-80} y={-62} width={70} height={14} fill="#1a1a1a" />
  </g>
);
const Livre = () => (
  <g transform="translate(-75 -40)">
    <path d="M -80 -50 Q 0 -30 80 -50 L 80 40 Q 0 60 -80 40 Z" fill="#f4f1ea" stroke={C.ink} strokeWidth={6} />
    <line x1={0} y1={-38} x2={0} y2={52} stroke={C.ink} strokeWidth={4} />
    <rect x={-84} y={-54} width={168} height={100} fill="none" stroke="#2f6b4a" strokeWidth={8} />
  </g>
);
const Carton = () => (
  <g transform="translate(-60 30) scale(0.85)">
    <rect x={-90} y={-70} width={180} height={120} fill="#b8925a" stroke={C.ink} strokeWidth={6} />
    <line x1={-90} y1={-40} x2={90} y2={-40} stroke={C.ink} strokeWidth={4} />
    <rect x={-60} y={-110} width={50} height={60} fill="#e8e6e0" stroke={C.ink} strokeWidth={4} />
    <circle cx={40} cy={-80} r={24} fill="#3f8a44" stroke={C.ink} strokeWidth={4} />
  </g>
);

// Une scène dans le siège
const Office: React.FC<{ c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode } & Omit<SiegeProps, 'frame'>> = ({ c, f, focus, post, acts = [], children, ...siege }) => (
  <Scene3D cam={c} post={{ ...OFFICE, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={siege.heure === 'nuit' ? 0.12 : 0.35}>
    <Siege frame={f} {...siege} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// Employés à leurs postes (derrière leur bureau, vus depuis z > 0)
const EMPLOYES = (f: number, sauf: string[] = [], expr: Act['expr'] = 'neutre', look?: { x: number; y: number }): Act[] => {
  const out: Act[] = [];
  const who = ['collegue', 'collegue2', 'collegue', 'collegue2'];
  let k = 0;
  for (const cx of [-6, -1.5, 3, 7.5]) for (const cz of [-12, -8, -4, 0]) for (const dx of [-0.72, 0.72]) {
    const id = `${cx}:${cz}:${dx}`;
    k++;
    if (sauf.includes(id) || k % 3 === 0) continue;
    out.push({ who: who[k % 4], at: [cx + dx, 0, cz - 1.07], h: 1.5, expr, seed: k, gest: k % 2 ? 'clavier' : undefined, look });
  }
  void f;
  return out;
};
const TANI_DESK = '-1.5:0:-0.72';
const TANI_OS: V3 = [-2.22, 0, -1.07];
const TANI_ROOM: V3 = [-16.85, 0, -2];
const TANI_FOCUS: V3 = [-16.85, 1.1, -2];

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// Tampon rouge (2D, par-dessus l'image)
const Tampon: React.FC<{ k: number; text: string }> = ({ k, text }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 760, transform: `translate(-50%, -50%) rotate(-12deg) scale(${1 + (1 - Math.min(1, k)) * 0.8})`, opacity: Math.min(1, k * 1.5), border: '14px solid #D0201C', borderRadius: 18, padding: '18px 40px', fontFamily: FONT, fontWeight: 1000, fontSize: 92, color: '#D0201C', whiteSpace: 'nowrap', letterSpacing: 4 }}>
      {text}
    </div>
  );

// ===== L0 — Accroche : le patron conduit Tani dans le couloir jusqu'à la pièce vide
const COULOIR_A = cam([-10.7, 1.55, 3.2], [-11.2, 1.35, -3], 46);
const COULOIR_B = cam([-10.75, 1.5, 1.4], [-11.4, 1.35, -4], 44);
const Couloir: React.FC<ShotProps> = ({ f, d }) => {
  const p = walkTo([-11.45, 0, -7.5], [-11.45, 0, -2.6], f, 0, d);
  const t = walkTo([-10.6, 0, -6.8], [-10.6, 0, -1.9], f, 0, d);
  return <Office c={move(COULOIR_A, COULOIR_B, ease(f, 0, d))} f={f} focus={t} acts={[
    { who: 'patron', at: p, h: 1.7, expr: 'joie', walk: true, seed: 4, gest: 'montreG', talk: true },
    { who: 'tani', at: t, expr: 'neutre', walk: true, seed: 1, look: { x: -8, y: 0 } },
  ]} />;
};

// « une petite pièce vide » : depuis la pièce, la porte s'ouvre sur eux deux
const Porte: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-17.4, 1.5, -3.2], [-12, 1.25, -2], 44), cam([-17.0, 1.5, -3.0], [-12, 1.3, -2], 42), ease(f, 0, d));
  return <Office c={c} f={f} door={ease(f, 0, 10)} focus={[-12.2, 1.2, -2]} roomItems={[]} acts={[
    { who: 'patron', at: [-12.75, 0, -1.75], h: 1.7, expr: 'joie', seed: 4, gest: 'invite' },
    { who: 'tani', at: [-11.75, 0, -2.25], expr: 'gene', seed: 1, look: { x: -10, y: 0 } },
  ]} />;
};

// « et lui annonce » : le patron, grand sourire, vu par Tani
const Annonce: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-12.3, 1.5, -3.4], [-14.2, 1.3, -1.7], 42), cam([-12.5, 1.5, -3.2], [-14.2, 1.32, -1.7], 38), ease(f, 0, d));
  return <Office c={c} f={f} door={1} focus={[-14.2, 1.2, -1.7]} acts={[{ who: 'patron', at: [-14.2, 0, -1.7], h: 1.7, expr: 'joie', seed: 4, gest: 'invite', talk: true }]} />;
};

// « Ta nouvelle mission… c'est de ne rien faire » : Tani, interloqué
const Mission: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-15.6, 1.45, -1.4], [-13.0, 1.3, -2.3], 40), cam([-15.3, 1.45, -1.5], [-13.0, 1.32, -2.3], 36), ease(f, 0, d));
  return <Office c={shaken(c, f, cue(0, 'rien'), 0.03, 10)} f={f} door={1} focus={[-13.0, 1.2, -2.3]} acts={[{ who: 'tani', at: [-13.0, 0, -2.3], expr: f >= cue(0, 'rien') ? 'choc' : 'gene', seed: 1, look: { x: 8, y: 0 } }]} />;
};

// ===== L1 — « Payé à ne rien faire ? On dirait un rêve. » : Tani se détend
const Reve: React.FC<ShotProps> = ({ f, d }) => {
  const a = 0.5 + ease(f, 0, d) * 0.7;
  const c = cam([ROOM_DESK[0] + Math.cos(a) * 3.2, 1.55, ROOM_DESK[2] + Math.sin(a) * 2.3], [-16.7, 1.15, -2], 46);
  return <Office c={c} f={f} focus={TANI_FOCUS} roomItems={['tasse']} acts={[{ who: 'tani', at: TANI_ROOM, expr: 'joie', seed: 1, gest: 'tete', lean: -6 }]} />;
};

// « Sauf que personne n'en veut » : dans le couloir, des collègues passent et se moquent
const Moquerie: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-10.3, 1.55, 4.6], [-11.5, 1.3, -2.4], 46, 5), cam([-10.35, 1.55, 3.9], [-11.5, 1.3, -2.4], 44, 7), ease(f, 0, d));
  return <Office c={c} f={f} focus={[-10.9, 1.2, -0.6]} acts={[
    { who: 'collegue', at: walkTo([-10.75, 0, -4], [-10.75, 0, -1.2], f, 0, d), expr: 'rire', walk: true, laugh: true, seed: 6, gest: 'montreG' },
    { who: 'collegue2', at: walkTo([-10.35, 0, -3.4], [-10.35, 0, -0.5], f, 0, d), expr: 'rire', walk: true, laugh: true, seed: 7, gest: 'ventre' },
  ]} />;
};

// ===== L2 — Shusaku Tani, ingénieur chez Sony, 32 ans de maison : l'open space
const Ingenieur: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.2, 1.75, 4.2], [-2.0, 1.2, -1.2], 46), cam([0.6, 1.6, 2.6], [-2.2, 1.25, -1.1], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Office c={c} f={f} focus={TANI_OS} acts={[...EMPLOYES(f, [TANI_DESK]), { who: 'tani', at: TANI_OS, h: 1.5, expr: 'joie', seed: 1, gest: 'clavier' }]} />
      <NameTag k={pop(f, 4)} name="SHUSAKU TANI" role="ingénieur chez Sony · 32 ans" />
    </AbsoluteFill>
  );
};

// ===== L3 — « son poste est supprimé » : tampon, les collègues se retournent
const Supprime: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(3, 'supprimé');
  const c = shaken(move(cam([-0.6, 1.5, 1.6], [-2.2, 1.2, -1.1], 40), cam([-0.9, 1.45, 1.3], [-2.2, 1.2, -1.1], 36), ease(f, 0, d)), f, at + 2, 0.04, 10);
  return (
    <AbsoluteFill>
      <Office c={c} f={f} focus={TANI_OS} acts={[...EMPLOYES(f, [TANI_DESK], f >= at ? 'choc' : 'neutre', { x: -10, y: 0 }), { who: 'tani', at: TANI_OS, h: 1.5, expr: f >= at ? 'peur' : 'neutre', seed: 1 }]} />
      <Tampon k={pop(f, at)} text="POSTE SUPPRIMÉ" />
    </AbsoluteFill>
  );
};

// « On lui propose une retraite anticipée » : le patron tend l'enveloppe
const Retraite: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.5, 1.55, 5.6], [0.1, 1.25, 1.6], 42), cam([0.4, 1.55, 5.1], [0.1, 1.3, 1.6], 40), ease(f, 0, d));
  return <Office c={c} f={f} focus={[0, 1.2, 1.6]} acts={[
    ...EMPLOYES(f, [TANI_DESK]),
    { who: 'patron', at: [0.75, 0, 1.6], h: 1.7, expr: 'joie', seed: 4, hands: { r: { x: -200, y: -200 } }, inHandR: <Enveloppe />, talk: true },
    { who: 'tani', at: [-0.6, 0, 1.6], expr: 'neutre', seed: 1, look: { x: 10, y: 0 } },
  ]} />;
};

// « Il refuse. »
const Refuse: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(3, 'refuse');
  const c = move(cam([-0.1, 1.45, 4.1], [-0.6, 1.3, 1.6], 36), cam([-0.2, 1.45, 3.8], [-0.6, 1.32, 1.6], 34), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Office c={shaken(c, f, at, 0.03, 8)} f={f} focus={[-0.6, 1.2, 1.6]} acts={[{ who: 'tani', at: [-0.6, 0, 1.6], expr: f >= at ? 'colere' : 'neutre', seed: 1, hands: { l: { x: 40, y: -160 }, r: { x: -40, y: -175 } } }]} />
      <Bam k={pop(f, at)} text="NON." x={760} y={560} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Alors on l'envoie dans cette pièce » : Tani emporte son carton dans le couloir
const Envoie: React.FC<ShotProps> = ({ f, d }) => {
  const t = walkTo([-11.0, 0, 2.5], [-11.0, 0, -1.2], f, 0, d);
  const c = move(cam([-10.6, 1.7, 5.4], [-11.2, 1.2, -2], 46), cam([-10.7, 1.65, 3.2], [-11.4, 1.2, -2.5], 44), ease(f, 0, d));
  return <Office c={c} f={f} door={1} focus={t} acts={[{ who: 'tani', at: t, expr: 'blase', walk: true, seed: 1, hands: { l: { x: -60, y: -95 }, r: { x: 60, y: -95 } }, inHandR: <Carton /> }]} />;
};

// « Pas de mission » : la pièce vide, en plongée
const Vide: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-12.4, 2.5, 0.3], [-16.6, 0.8, -2.4], 52), cam([-12.6, 2.45, 0.0], [-16.6, 0.9, -2.3], 48), ease(f, 0, d));
  return <Office c={c} f={f} focus={TANI_FOCUS} roomItems={['carton']} acts={[{ who: 'tani', at: TANI_ROOM, expr: 'blase', seed: 1 }]} />;
};

// « Pas de collègues » : dans l'open space, tout le monde travaille ; son bureau est vide
const Collegues: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-9.2, 1.9, 4.5], [0, 1.1, -5], 50), cam([-8.6, 1.8, 3.8], [0.5, 1.1, -5], 48), ease(f, 0, d));
  return <Office c={c} f={f} focus={[-2, 1, -1]} post={{ focusRange: 6 }} acts={EMPLOYES(f, [TANI_DESK])} />;
};

// « Rien à faire » : vue du dessus, l'horloge tourne
const Rien: React.FC<ShotProps> = ({ f, d }) => {
  const a = ease(f, 0, d) * 0.6;
  const c = cam([ROOM_DESK[0] + 0.9 + Math.sin(a) * 0.3, 2.65, ROOM_DESK[2] + Math.cos(a) * 0.3 + 0.01], [ROOM_DESK[0] - 0.2, 0, ROOM_DESK[2]], 78);
  return <Office c={c} f={f} focus={ROOM_DESK} post={{ focusRange: 4 }} roomItems={['tasse']} acts={[{ who: 'tani', at: TANI_ROOM, expr: 'blase', seed: 1 }]} />;
};

// ===== L5 — Ses journées : le journal, internet, les manuels
const ROOM_CAM_A = cam([-13.0, 1.5, -0.4], [-16.8, 1.15, -2.1], 42);
const ROOM_CAM_B = cam([-13.3, 1.48, -0.7], [-16.8, 1.15, -2.1], 38);
const Journee: React.FC<ShotProps & { kind: 'journal' | 'pc' | 'livre' }> = ({ f, d, kind }) => {
  const c = move(kind === 'pc' ? cam([-13.6, 1.4, -3.9], [-16.8, 1.15, -2.0], 40) : ROOM_CAM_A, kind === 'pc' ? cam([-13.9, 1.4, -3.7], [-16.8, 1.18, -2.0], 36) : ROOM_CAM_B, ease(f, 0, d));
  const tani: Act =
    kind === 'journal' ? { who: 'tani', at: TANI_ROOM, expr: 'blase', seed: 1, gest: 'lit', inHandR: <JournalMain /> }
    : kind === 'pc' ? { who: 'tani', at: TANI_ROOM, expr: 'neutre', seed: 1, gest: 'clavier' }
    : { who: 'tani', at: TANI_ROOM, expr: Math.floor(f / 20) % 2 ? 'endormi' : 'blase', seed: 1, gest: 'lit', inHandR: <Livre />, lean: Math.min(14, f * 0.4) };
  return <Office c={c} f={f} focus={TANI_FOCUS} clockSpeed={6} roomItems={kind === 'pc' ? ['pc', 'tasse'] : ['tasse']} acts={[tani]} />;
};
const Journal1: React.FC<ShotProps> = (p) => <Journee {...p} kind="journal" />;
const Internet: React.FC<ShotProps> = (p) => <Journee {...p} kind="pc" />;
const Manuels: React.FC<ShotProps> = (p) => <Journee {...p} kind="livre" />;

// ===== L6 — Le soir, le rapport
const Soir: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-13.6, 1.15, -0.8], [-16.8, 1.0, -2.1], 40), cam([-13.9, 1.1, -1.1], [-16.8, 1.0, -2.1], 36), ease(f, 0, d));
  return <Office c={c} f={f} heure="soir" lightsOff focus={TANI_FOCUS} roomItems={['rapport', 'tasse']} acts={[{ who: 'tani', at: TANI_ROOM, expr: 'gene', seed: 1, gest: 'ecrit' }]} />;
};
const LIGNES = ['9 h : lu le journal', '11 h : internet', '15 h : révisé un manuel', '18 h : rédigé ce rapport'];
const Rapport: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = cam([ROOM_DESK[0] + 0.05, 1.7, ROOM_DESK[2] - 0.15 + ease(f, 0, d) * 0.05], [ROOM_DESK[0] + 0.05, 0.75, ROOM_DESK[2] - 0.2], 40);
  const k = pop(f, 2);
  return (
    <AbsoluteFill>
      <Office c={c} f={f} heure="soir" lightsOff focus={[ROOM_DESK[0], 0.76, ROOM_DESK[2]]} roomItems={['rapport', 'tasse']} />
      {k > 0 && (
        <div style={{ position: 'absolute', left: 540, top: 420, transform: `translate(-50%, 0) rotate(-3deg) scale(${k * 0.9})`, background: '#F4F1EA', border: `8px solid ${C.ink}`, borderRadius: 10, padding: '30px 50px', width: 720, fontFamily: FONT, boxShadow: '0 14px 0 rgba(0,0,0,0.35)' }}>
          <div style={{ fontWeight: 1000, fontSize: 56, textAlign: 'center', color: C.ink, borderBottom: `4px solid ${C.ink}`, paddingBottom: 12, marginBottom: 18 }}>RAPPORT DU JOUR</div>
          {LIGNES.map((l, i) => {
            const t = lin(f, cue(6, 'sur') + i * 8, cue(6, 'sur') + i * 8 + 10);
            return <div key={l} style={{ fontWeight: 800, fontSize: 44, color: '#2F4F7F', height: 64 }}>{l.slice(0, Math.round(l.length * t))}</div>;
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ===== L7 — « Ça dure plus de deux ans » : le temps défile (jour, soir, nuit), le calendrier s'effeuille
const MOIS = ['JANV.', 'FÉVR.', 'MARS', 'AVR.', 'MAI', 'JUIN', 'JUIL.', 'AOÛT', 'SEPT.', 'OCT.', 'NOV.', 'DÉC.'];
const DeuxAns: React.FC<ShotProps> = ({ f, d }) => {
  const months = Math.min(27, Math.floor(lin(f, 0, d - 4) * 27));
  const m = (10 + months) % 12;
  const y = 2010 + Math.floor((10 + months) / 12);
  const h: Heure = (['jour', 'soir', 'nuit'] as Heure[])[Math.floor(f / 4) % 3];
  const poses: Act[] = [
    { who: 'tani', at: TANI_ROOM, expr: 'blase', seed: 1, gest: 'lit', inHandR: <JournalMain /> },
    { who: 'tani', at: TANI_ROOM, expr: 'endormi', seed: 1, lean: 12 },
    { who: 'tani', at: TANI_ROOM, expr: 'neutre', seed: 1, gest: 'clavier' },
    { who: 'tani', at: TANI_ROOM, expr: 'gene', seed: 1, gest: 'menton' },
  ];
  const c = move(cam([-12.6, 1.7, 0.1], [-16.8, 1.2, -2.2], 48), cam([-12.8, 1.65, -0.2], [-16.8, 1.2, -2.2], 46), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Office c={c} f={f} heure={h} lightsOff={h === 'soir'} clockSpeed={2400} cal={[MOIS[m], String(y)]} focus={TANI_FOCUS} roomItems={['tasse', ...(months % 3 === 0 ? ['pc' as const] : [])]} acts={[poses[Math.floor(f / 6) % 4]]} />
      <Card k={months >= 26 ? pop(f, d - 12) : 0} text="+ 2 ANS" y={220} />
    </AbsoluteFill>
  );
};

// ===== L8 — Le nom : 追い出し部屋, la « chambre d'expulsion »
const Nom: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-10.4, 1.6, 0.4], [-12, 1.5, -2.6], 44), cam([-11.0, 1.58, -1.7], [-12, 1.55, -2.95], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Office c={c} f={f} plate="oidashi" focus={[-12, 1.55, -2.95]} post={{ focusRange: 1.2 }} />
      <Card k={pop(f, cue(8, 'l’oid') - 3)} text="OIDASHI-BEYA" sub="« chambre d’expulsion »" y={190} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Parce qu'au Japon… » : Tokyo vu du ciel, puis le tribunal
const Japon: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-30, 150, 80], [220, -20, -30], 52), cam([-10, 140, 60], [240, -20, -50], 50), ease(f, 0, d));
  return <Scene3D cam={c} env={0.2} post={{ bloom: 1.1, bloomThreshold: 0.6, saturation: 0.2, contrast: 0.12 }}><Siege frame={f} heure="soir" /></Scene3D>;
};
const TribunalShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const g = lin(f, cue(9, 'juges') - 6, cue(9, 'juges') + 2);
  const c = shaken(move(cam([0.5, 1.9, 5.6], [0, 1.6, -3], 44), cam([0.3, 1.85, 4.6], [0, 1.7, -3], 40), ease(f, 0, d)), f, cue(9, 'juges') + 2, 0.04, 10);
  return (
    <Scene3D cam={c} env={0.3} post={{ bloom: 0.8, bloomThreshold: 0.8, saturation: 0.1, contrast: 0.1, focus: dist(c.pos, [0, 1.6, -3.4]), focusRange: 5, bokeh: 3 }}>
      <Tribunal frame={f} gavel={g < 1 ? g : 0} />
      <Cast f={f} looks={LOOKS} acts={[
        { who: 'juge', at: [0, 0.95, -3.5], h: 1.85, expr: 'colere', seed: 5, hands: { r: { x: 150, y: -220 + (g < 1 ? -80 * Math.sin(g * Math.PI) : 0) } } },
        { who: 'patron', at: [0.55, 0, 0.6], h: 1.7, expr: f >= cue(9, 'juges') ? 'peur' : 'gene', seed: 4, look: { x: -6, y: -8 } },
        { who: 'porteparole', at: [-0.75, 0, 0.7], h: 1.65, expr: 'gene', seed: 8 },
      ]} />
    </Scene3D>
  );
};

// ===== L10 — « elles retirent tout… et elles attendent »
const Retirent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const r = cue(10, 'retirent');
  const step = f < r ? 0 : f < r + 6 ? 1 : f < r + 12 ? 2 : 3;
  const items = (['pc', 'livre', 'tasse'] as const).slice(step);
  const c = move(ROOM_CAM_A, ROOM_CAM_B, ease(f, 0, d));
  return <Office c={c} f={f} focus={TANI_FOCUS} roomItems={[...items]} acts={[{ who: 'tani', at: TANI_ROOM, expr: step > 0 ? 'peur' : 'neutre', seed: 1, gest: step > 0 ? 'tete' : undefined }]} />;
};
const Attendent: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-13.9, 1.48, -2.25], [-12, 1.48, -2.02], 34), cam([-13.6, 1.48, -2.15], [-12, 1.48, -2.02], 30), ease(f, 0, d));
  return <Office c={c} f={f} focus={[-11.6, 1.45, -2.02]} post={{ focusRange: 0.8 }} acts={[{ who: 'patron', at: [-11.55, 0, -2.02], h: 1.9, expr: 'sournois', seed: 4, face: -Math.PI / 2 }]} />;
};

// ===== L11 — 2013 : la presse révèle l'enquête, Tokyo de nuit
const Presse2013: React.FC<ShotProps> = ({ f, d }) => {
  const at: V3 = [3.72, 0.762, -3.58];
  const c = move(cam([3.72, 2.75, -3.35], at, 40), cam([3.72, 2.5, -3.5], [3.72, 0.76, -3.58], 38), ease(f, 0, d));
  return (
    <Office c={c} f={f} focus={at} post={{ focusRange: 0.4 }}>
      <group position={at} rotation={[0, 0.06, 0]}><Journal titre={['ENQUÊTE SUR LES', '« CHAMBRES', 'D’EXPULSION »']} date="janvier 2013" /></group>
    </Office>
  );
};
const Geants: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([60, 18, 40], [160, 30, -40], 50), cam([90, 14, 10], [190, 34, -60], 50), ease(f, 0, d));
  return <Scene3D cam={c} env={0.15} post={{ bloom: 1.3, bloomThreshold: 0.55, saturation: 0.25, contrast: 0.15 }}><Siege frame={f} heure="nuit" /></Scene3D>;
};

// ===== L12 — 2024 : 200 employés d'un studio de jeux vidéo, la moitié s'en va
const StudioShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 12, 18], [0, 0, -4], 50), cam([0, 9, 15], [0, 0, -3], 48), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Scene3D cam={c} env={0.25} post={{ bloom: 1, bloomThreshold: 0.7, saturation: 0.1 }}><Studio frame={f} leave={0} shown={lin(f, cue(12, '200') - 6, cue(12, '200') + 14)} /></Scene3D>
      <Card k={pop(f, 3)} text="2024" sub="≈ 200 employés envoyés" y={170} />
    </AbsoluteFill>
  );
};
const Moitie: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([3, 2.6, 16], [0, 0.8, 0], 50), cam([2, 2.2, 15], [0, 0.8, 4], 46), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Scene3D cam={c} env={0.25} post={{ bloom: 1, bloomThreshold: 0.7, saturation: 0.1, focus: 10, focusRange: 8, bokeh: 3 }}><Studio frame={f} leave={lin(f, 0, d)} shown={1} /></Scene3D>
      <Card k={pop(f, 6)} text="≈ LA MOITIÉ PART" y={170} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L13 — L'entreprise dément : conférence de presse
const Dement: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 2.0, 5.0], [0, 1.6, -0.9], 40), cam([0.2, 2.0, 4.4], [0, 1.65, -0.9], 36), ease(f, 0, d));
  return (
    <Scene3D cam={c} env={0.2} post={{ bloom: 1.2, bloomThreshold: 0.7, focus: dist(c.pos, [0, 1.5, -0.75]), focusRange: 1.5, bokeh: 5 }}>
      <Presse frame={f} />
      <Cast f={f} looks={LOOKS} acts={[
        { who: 'porteparole', at: [0, 0.55, -1.05], h: 2.0, expr: 'blase', seed: 8, talk: true },
        { who: 'collegue', at: [-1.1, 0, 2.6], h: 1.6, expr: 'neutre', seed: 9, gest: 'leve' },
        { who: 'collegue2', at: [1.2, 0, 2.4], h: 1.6, expr: 'neutre', seed: 10 },
      ]} />
    </Scene3D>
  );
};

// ===== L14 — Le nom officiel : la plaque change
const PLAQUE_A = cam([-10.6, 1.6, -1.2], [-12, 1.55, -2.95], 40);
const PLAQUE_B = cam([-11.15, 1.57, -2.2], [-12, 1.55, -2.95], 36);
const Plaque: React.FC<ShotProps> = ({ f, d }) => (
  <Office c={move(PLAQUE_A, PLAQUE_B, ease(f, 0, d))} f={f} plate="salle" focus={[-12, 1.55, -2.95]} post={{ focusRange: 1 }} />
);
const Carriere: React.FC<ShotProps> = ({ f, d }) => {
  const c = shaken(move(PLAQUE_B, cam([-10.8, 1.6, -1.0], [-12, 1.5, -2.6], 44), ease(f, 10, d)), f, 1, 0.03, 8);
  return <Office c={c} f={f} plate="carriere" focus={[-12, 1.55, -2.95]} post={{ focusRange: 1.4 }} acts={[{ who: 'collegue', at: walkTo([-10.6, 0, -5], [-10.6, 0, -3.4], f, 0, d), expr: 'rire', laugh: true, walk: true, seed: 6, gest: 'montreG' }]} />;
};

// ===== L15 — « si un jour ton patron te conduit, avec un grand sourire… » : il s'adresse à nous
const Sourire: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-10.65, 1.5, 1.4], [-11.2, 1.35, -1.6], 40, -6), cam([-10.7, 1.5, 1.0], [-11.2, 1.37, -1.6], 36, -8), ease(f, 0, d));
  return <Office c={c} f={f} focus={[-11.2, 1.3, -1.6]} acts={[{ who: 'patron', at: [-11.2, 0, -1.6], h: 1.7, expr: 'joie', seed: 4, gest: 'invite', talk: true }]} />;
};
// « vers une petite pièce vide… méfie-toi » : retour exact au plan d'ouverture (boucle)
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-10.75, 1.5, 0.6], [-11.4, 1.35, -4], 44), COULOIR_A, ease(f, 0, d - 1));
  return <Office c={c} f={f} focus={[-10.6, 1.2, -6.8]} acts={[
    { who: 'patron', at: [-11.45, 0, -7.5], h: 1.7, expr: 'joie', seed: 4, gest: 'montreG' },
    { who: 'tani', at: [-10.6, 0, -6.8], expr: 'neutre', seed: 1 },
  ]} />;
};

void prog;

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  couloir: Couloir, porte: Porte, annonce: Annonce, mission: Mission, reve: Reve, moquerie: Moquerie, ingenieur: Ingenieur,
  supprime: Supprime, retraite: Retraite, refuse: Refuse, envoie: Envoie, vide: Vide, collegues: Collegues, rien: Rien,
  journal: Journal1, internet: Internet, manuels: Manuels, soir: Soir, rapport: Rapport, deuxans: DeuxAns, nom: Nom,
  japon: Japon, tribunal: TribunalShot, retirent: Retirent, attendent: Attendent, presse: Presse2013, geants: Geants,
  studio: StudioShot, moitie: Moitie, dement: Dement, plaque: Plaque, carriere: Carriere, sourire: Sourire, boucle: Boucle,
};
