import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { canvasTex } from '../hasard3/Decors';
import { FumeeContinue } from '../reveil3/objets';

// Objets de l'épisode 30 (la loi du drapeau rouge, 1865-1896). Unités : mètres. Les véhicules roulent vers +x local.
// - Locomobile : locomotive routière à vapeur (traction engine) : grandes roues arrière à rayons et crampons, chaudière
//   verte cerclée de laiton, cheminée, volant d'inertie, plateforme arrière (PLATE_Y) où se tiennent les deux hommes
//   (LOCO_CONDUCTEUR, LOCO_CHAUFFEUR), toit en option, fumée `fumee`, roues qui tournent `dist`, `sifflet` (jet de vapeur).
// - Auto : voiture de 1896 (voiturette à moteur arrière) : quatre roues à rayons, caisse de bois, banquette (SIEGE_Y),
//   colonne de direction à guidon, lanternes de laiton ; `couleur`, `dist`, `panne` (fumée noire), `secousse`.
//   Le conducteur est une marionnette debout enfoncée dans la caisse (pieds à AUTO_PIEDS), la caisse cache ses jambes.
// - Velo : bicyclette de 1896 (cadre losange), de profil le long de x, roues `dist`, pédalier.
// - Trottinette d'aujourd'hui ; Loi (feuille imprimée de la loi, tampon `tampon`) ; Shilling ; DrapeauTenu (drapeau
//   rouge à la main) ; Tissu (drapeau sans hampe, déchiré en deux `dechire` 0 → 1).

const M = (color: string, roughness = 0.6, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const MAT = {
  vert: M('#2E5A3E', 0.45), vert2: M('#244A32', 0.5), noir: M('#1C1A1A', 0.5), laiton: M('#C8A040', 0.3, { metalness: 0.6 }),
  rouge: M('#A8302A', 0.5), rouge2: M('#8A2420', 0.6), acier: M('#6A6E74', 0.35, { metalness: 0.5 }), bois: M('#8A5A34', 0.6),
  bois2: M('#5E3A22', 0.7), cuir: M('#3A2418', 0.7), pneu: M('#1A1A1A', 0.85), charbon: M('#141212', 0.9), toile: M('#E8E0CC', 0.9),
};

// Roue à rayons (axe le long de z), rayon r, largeur w, n rayons, crampons optionnels, couleur des rayons
const Roue: React.FC<{ at: V3; r: number; w?: number; n?: number; rot: number; jante?: THREE.Material; rayons?: THREE.Material; crampons?: boolean; fin?: boolean }> = ({ at, r, w = 0.12, n = 12, rot, jante = MAT.noir, rayons = MAT.rouge, crampons = false, fin = false }) => (
  <group position={at} rotation={[0, 0, rot]}>
    {fin
      ? <mesh material={MAT.pneu} castShadow><torusGeometry args={[r - 0.025, 0.03, 8, 32]} /></mesh>
      : <mesh rotation={[Math.PI / 2, 0, 0]} material={jante} castShadow><cylinderGeometry args={[r, r, w, 28, 1, true]} /></mesh>}
    {!fin && <mesh material={jante}><torusGeometry args={[r - 0.02, 0.025, 6, 28]} /></mesh>}
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} rotation={[0, 0, (i * Math.PI) / n]} material={rayons}><boxGeometry args={[fin ? 0.012 : 0.05, (r - 0.04) * 2, fin ? 0.012 : 0.04]} /></mesh>
    ))}
    <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.laiton}><cylinderGeometry args={[r * 0.14, r * 0.14, w + 0.06, 12]} /></mesh>
    {crampons && Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a + 0.4]} material={MAT.acier}><boxGeometry args={[0.06, 0.05, w + 0.02]} /></mesh>;
    })}
  </group>
);

// ---------------------------------------------------------------- locomotive routière
export const PLATE_Y = 0.78;
export const LOCO_CONDUCTEUR: V3 = [-2.1, PLATE_Y, 0.3];
export const LOCO_CHAUFFEUR: V3 = [-2.1, PLATE_Y, -0.35];
export const LOCO_CHEMINEE: V3 = [1.75, 3.25, 0];
export const Locomobile: React.FC<{ at: V3; ry?: number; dist?: number; t?: number; fumee?: boolean; toit?: boolean; sifflet?: number; s?: number }> = ({ at, ry = 0, dist = 0, t = 0, fumee = true, toit = false, sifflet = 0, s = 1 }) => {
  const RA = 0.88, RF = 0.52;
  const plaque = useMemo(() => textTex('loco-plaque', 256, 96, '#1C1A1A', [{ text: 'ROAD LOCOMOTIVE', size: 26, y: 54, color: '#E8C860', weight: 900 }], '#C8A040'), []);
  const fly = dist / 0.35;
  const piston = Math.sin(fly) * 0.12;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {/* roues arrière (motrices) et avant */}
      {[-1, 1].map((k) => <Roue key={`a${k}`} at={[-1.25, RA, k * 0.98]} r={RA} w={0.42} n={10} rot={-dist / RA} crampons />)}
      {[-1, 1].map((k) => <Roue key={`f${k}`} at={[1.55, RF, k * 0.72]} r={RF} w={0.2} n={8} rot={-dist / RF} />)}
      <mesh position={[-1.25, RA, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.acier}><cylinderGeometry args={[0.07, 0.07, 1.96, 10]} /></mesh>
      <mesh position={[1.55, RF, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.acier}><cylinderGeometry args={[0.06, 0.06, 1.5, 10]} /></mesh>
      {/* chaudière horizontale, bandes de laiton */}
      <mesh position={[0.45, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.vert} castShadow><cylinderGeometry args={[0.5, 0.5, 2.5, 24]} /></mesh>
      {[-0.4, 0.3, 1.0].map((x) => <mesh key={x} position={[x, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.laiton}><cylinderGeometry args={[0.515, 0.515, 0.06, 24]} /></mesh>)}
      {/* boîte à fumée et porte avant */}
      <mesh position={[1.82, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.noir} castShadow><cylinderGeometry args={[0.52, 0.52, 0.32, 24]} /></mesh>
      <mesh position={[2.0, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.noir}><cylinderGeometry args={[0.42, 0.46, 0.06, 24]} /></mesh>
      <mesh position={[2.04, 1.35, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.laiton}><cylinderGeometry args={[0.06, 0.06, 0.04, 12]} /></mesh>
      {/* cheminée haute à couronne */}
      <mesh position={[1.75, 2.35, 0]} material={MAT.noir} castShadow><cylinderGeometry args={[0.13, 0.15, 1.7, 14]} /></mesh>
      <mesh position={[1.75, 3.22, 0]} material={MAT.laiton}><cylinderGeometry args={[0.2, 0.14, 0.14, 14]} /></mesh>
      {/* cylindre moteur sur la chaudière, bielle, volant d'inertie à gauche (z +) */}
      <mesh position={[1.0, 1.98, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.vert2} castShadow><cylinderGeometry args={[0.2, 0.2, 0.75, 16]} /></mesh>
      <mesh position={[0.3 + piston, 1.98, 0.18]} rotation={[0, 0, Math.PI / 2]} material={MAT.acier}><cylinderGeometry args={[0.03, 0.03, 0.9, 8]} /></mesh>
      <group position={[-0.35, 1.95, 0.62]} rotation={[0, 0, -fly]}>
        <mesh material={MAT.rouge2}><torusGeometry args={[0.52, 0.05, 8, 32]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 6]} material={MAT.rouge2}><boxGeometry args={[0.04, 1.0, 0.04]} /></mesh>)}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.laiton}><cylinderGeometry args={[0.08, 0.08, 0.14, 12]} /></mesh>
      </group>
      <mesh position={[-0.35, 1.95, 0.4]} rotation={[Math.PI / 2, 0, 0]} material={MAT.acier}><cylinderGeometry args={[0.05, 0.05, 0.5, 10]} /></mesh>
      {/* foyer et plateforme arrière, caisse à eau et charbon */}
      <mesh position={[-1.0, 1.25, 0]} material={MAT.vert2} castShadow><boxGeometry args={[0.7, 1.3, 1.1]} /></mesh>
      <mesh position={[-2.05, PLATE_Y - 0.05, 0]} material={MAT.bois2} castShadow receiveShadow><boxGeometry args={[1.1, 0.1, 1.6]} /></mesh>
      <mesh position={[-2.05, PLATE_Y - 0.4, 0]} material={MAT.vert2}><boxGeometry args={[1.0, 0.6, 1.3]} /></mesh>
      <mesh position={[-2.6, PLATE_Y + 0.25, 0]} material={MAT.vert2}><boxGeometry args={[0.06, 0.5, 1.6]} /></mesh>
      <mesh position={[-1.55, PLATE_Y + 0.12, -0.5]} material={MAT.charbon}><boxGeometry args={[0.3, 0.25, 0.45]} /></mesh>
      {/* plaque sur la chaudière, sifflet de laiton sur le foyer */}
      <mesh position={[0.45, 1.35, 0.505]}><planeGeometry args={[0.8, 0.3]} /><meshStandardMaterial map={plaque} /></mesh>
      <mesh position={[-0.95, 2.05, 0.2]} material={MAT.laiton}><cylinderGeometry args={[0.04, 0.05, 0.28, 10]} /></mesh>
      {sifflet > 0 && <FumeeContinue at={[-0.95, 2.25, 0.2]} t={t} s={0.25 + sifflet * 0.3} n={7} color="#f4f4f4" drift={[0.2, 2.2, 0]} />}
      {/* toit sur quatre montants */}
      {toit && (
        <group>
          {[[-2.55, -0.75], [-2.55, 0.75], [1.75, -0.6], [1.75, 0.6]].map(([x, z], i) => (
            <mesh key={i} position={[x, 2.0 + (x > 0 ? 0.6 : 0), z]} material={MAT.noir}><cylinderGeometry args={[0.03, 0.03, x > 0 ? 1.4 : 2.6, 6]} /></mesh>
          ))}
          <mesh position={[-0.4, 3.3, 0]} material={MAT.vert2} castShadow><boxGeometry args={[4.6, 0.06, 1.8]} /></mesh>
        </group>
      )}
      {fumee && <FumeeContinue at={LOCO_CHEMINEE} t={t} s={0.55} n={9} color="#5a5658" drift={[-1.4, 1.1, 0]} />}
    </group>
  );
};

// ---------------------------------------------------------------- voiture de 1896
export const SIEGE_Y = 1.0;
export const AUTO_PIEDS = 0.12; // hauteur des pieds de la marionnette « assise » (debout enfoncée dans la caisse)
export const AUTO_SIEGE_X = -0.35;
export const Auto: React.FC<{ at: V3; ry?: number; dist?: number; couleur?: string; t?: number; panne?: number; secousse?: number; s?: number }> = ({ at, ry = 0, dist = 0, couleur = '#2A4A6A', t = 0, panne = 0, secousse = 0, s = 1 }) => {
  const caisse = useMemo(() => M(couleur, 0.45), [couleur]);
  const RA = 0.5, RF = 0.36;
  const sh = secousse * (Math.sin(t * 2.1) * 0.02 + Math.sin(t * 3.7 + 1) * 0.015);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {[-1, 1].map((k) => <Roue key={`a${k}`} at={[-0.62, RA, k * 0.66]} r={RA} w={0.06} n={14} rot={-dist / RA} jante={MAT.noir} rayons={MAT.bois} />)}
      {[-1, 1].map((k) => <Roue key={`f${k}`} at={[0.72, RF, k * 0.6]} r={RF} w={0.06} n={12} rot={-dist / RF} jante={MAT.noir} rayons={MAT.bois} />)}
      <group position={[0, sh, 0]}>
        {/* châssis et caisse */}
        <mesh position={[0.05, 0.5, 0]} material={MAT.noir}><boxGeometry args={[1.9, 0.06, 1.0]} /></mesh>
        <mesh position={[-0.45, 0.78, 0]} material={caisse} castShadow><boxGeometry args={[1.0, 0.5, 1.18]} /></mesh>
        <mesh position={[-0.45, 1.04, 0]} material={MAT.laiton}><boxGeometry args={[1.02, 0.03, 1.2]} /></mesh>
        {/* avant : tablier courbe jusqu'aux pieds */}
        <mesh position={[0.35, 0.68, 0]} material={caisse} castShadow><boxGeometry args={[0.6, 0.3, 1.0]} /></mesh>
        <mesh position={[0.65, 0.88, 0]} rotation={[0, 0, 0.5]} material={caisse}><boxGeometry args={[0.06, 0.5, 1.0]} /></mesh>
        {/* banquette de cuir et dossier */}
        <mesh position={[AUTO_SIEGE_X, SIEGE_Y + 0.05, 0]} material={MAT.cuir}><boxGeometry args={[0.55, 0.1, 1.08]} /></mesh>
        <mesh position={[AUTO_SIEGE_X - 0.32, SIEGE_Y + 0.3, 0]} rotation={[0, 0, 0.12]} material={MAT.cuir} castShadow><boxGeometry args={[0.1, 0.55, 1.1]} /></mesh>
        {/* colonne de direction et guidon */}
        <mesh position={[0.2, 1.05, 0.12]} rotation={[0, 0, -0.25]} material={MAT.noir}><cylinderGeometry args={[0.02, 0.02, 0.62, 8]} /></mesh>
        <mesh position={[0.12, 1.35, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={MAT.laiton}><cylinderGeometry args={[0.018, 0.018, 0.32, 8]} /></mesh>
        {/* lanternes de laiton */}
        {[-1, 1].map((k) => (
          <group key={k} position={[0.5, 1.0, k * 0.56]}>
            <mesh material={MAT.laiton}><cylinderGeometry args={[0.07, 0.06, 0.18, 10]} /></mesh>
            <mesh position={[0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]}><circleGeometry args={[0.05, 12]} /><meshStandardMaterial color="#fff4d0" emissive="#ffe0a0" emissiveIntensity={0.4} /></mesh>
          </group>
        ))}
        {/* moteur arrière (volant et tuyau) */}
        <mesh position={[-1.0, 0.62, 0.35]} rotation={[Math.PI / 2, 0, 0]} material={MAT.acier}><cylinderGeometry args={[0.18, 0.18, 0.05, 18]} /></mesh>
        <mesh position={[-1.02, 0.55, -0.3]} rotation={[0, 0, Math.PI / 2]} material={MAT.acier}><cylinderGeometry args={[0.03, 0.03, 0.3, 8]} /></mesh>
      </group>
      {panne > 0 && <FumeeContinue at={[-1.1, 0.7, 0]} t={t} s={0.3 + panne * 0.4} n={8} color="#2a2628" drift={[-0.4, 1.2, 0]} />}
    </group>
  );
};

// ---------------------------------------------------------------- bicyclette de 1896, de profil (le long de x)
export const VELO_SELLE_Y = 0.95;
export const Velo: React.FC<{ at: V3; ry?: number; dist?: number; s?: number }> = ({ at, ry = 0, dist = 0, s = 1 }) => {
  const R = 0.36;
  const tube = (a: [number, number], b: [number, number], r = 0.018) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]} material={MAT.noir}><cylinderGeometry args={[r, r, len, 8]} /></mesh>;
  };
  const crank = dist / R * 0.6;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <Roue at={[-0.52, R, 0]} r={R} n={16} rot={-dist / R} fin rayons={MAT.acier} />
      <Roue at={[0.52, R, 0]} r={R} n={16} rot={-dist / R} fin rayons={MAT.acier} />
      {tube([-0.52, R], [-0.05, 0.36])}{tube([-0.52, R], [-0.12, 0.88])}{tube([-0.05, 0.36], [-0.12, 0.88])}
      {tube([-0.12, 0.84], [0.42, 0.86])}{tube([-0.05, 0.36], [0.42, 0.86])}{tube([0.42, 0.95], [0.52, R])}
      {tube([0.42, 0.86], [0.38, 1.05])}
      <mesh position={[0.36, 1.06, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.noir}><cylinderGeometry args={[0.016, 0.016, 0.5, 8]} /></mesh>
      <mesh position={[-0.14, VELO_SELLE_Y - 0.02, 0]} material={MAT.cuir}><boxGeometry args={[0.22, 0.05, 0.12]} /></mesh>
      <group position={[-0.05, 0.36, 0]} rotation={[0, 0, -crank]}>
        <mesh material={MAT.acier}><cylinderGeometry args={[0.08, 0.08, 0.04, 14]} /></mesh>
        <mesh position={[0, 0.08, 0.05]} material={MAT.acier}><boxGeometry args={[0.025, 0.17, 0.02]} /></mesh>
        <mesh position={[0, -0.08, -0.05]} material={MAT.acier}><boxGeometry args={[0.025, 0.17, 0.02]} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- trottinette d'aujourd'hui (le long de x)
export const Trottinette: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.1, 0]} material={M('#2A2A30', 0.4)} castShadow><boxGeometry args={[0.72, 0.04, 0.16]} /></mesh>
    {[-0.38, 0.4].map((x) => <mesh key={x} position={[x, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.pneu}><cylinderGeometry args={[0.09, 0.09, 0.05, 16]} /></mesh>)}
    <mesh position={[0.38, 0.55, 0]} rotation={[0, 0, -0.08]} material={M('#E8402A', 0.3)} castShadow><cylinderGeometry args={[0.02, 0.02, 0.95, 8]} /></mesh>
    <mesh position={[0.42, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={M('#1A1A1A', 0.5)}><cylinderGeometry args={[0.018, 0.018, 0.46, 8]} /></mesh>
  </group>
);

// ---------------------------------------------------------------- feuille de loi imprimée (debout, face +z)
export const Loi: React.FC<{ at: V3; rot?: V3; s?: number; titre?: string; annee?: string; tampon?: string; kt?: number }> = ({ at, rot = [0, 0, 0], s = 1, titre = 'LOCOMOTIVES ACT', annee = '1865', tampon, kt = 0 }) => {
  const tex = useMemo(() => canvasTex(`loco-loi-${titre}-${annee}`, 512, 700, (g) => {
    g.fillStyle = '#F2EAD2'; g.fillRect(0, 0, 512, 700);
    g.fillStyle = '#1E1A16'; g.textAlign = 'center';
    g.font = '900 34px Georgia, serif'; g.fillText('ANNO VICESIMO OCTAVO', 256, 70);
    const l1 = titre.split(' ')[0], l2 = titre.split(' ').slice(1).join(' ');
    g.font = `900 ${Math.min(64, Math.floor(440 / (l1.length * 0.74)))}px Georgia, serif`; g.fillText(l1, 256, 170);
    g.font = `900 ${Math.min(58, Math.floor(440 / (l2.length * 0.74)))}px Georgia, serif`; g.fillText(l2, 256, 236);
    g.font = '900 60px Georgia, serif'; g.fillStyle = '#9A2420'; g.fillText(annee, 256, 320);
    g.fillStyle = 'rgba(30,26,22,0.55)';
    for (let i = 0; i < 12; i++) g.fillRect(60, 370 + i * 24, 392 - (i % 3) * 40, 9);
    g.strokeStyle = '#1E1A16'; g.lineWidth = 6; g.strokeRect(14, 14, 484, 672);
  }), [titre, annee]);
  const stamp = useMemo(() => (tampon ? textTex(`loco-tampon-${tampon}`, 512, 160, 'rgba(0,0,0,0)', [{ text: tampon, size: Math.min(110, Math.floor(820 / tampon.length)), y: 92, color: '#C0242A', weight: 900 }], '#C0242A') : null), [tampon]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><planeGeometry args={[0.6, 0.82]} /><meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {stamp && kt > 0 && (
        <mesh position={[0.02, -0.12, 0.01]} rotation={[0, 0, 0.22]} scale={1 + (1 - Math.min(1, kt)) * 1.2}>
          <planeGeometry args={[0.56, 0.175]} /><meshStandardMaterial map={stamp} transparent opacity={Math.min(1, kt * 1.5)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- shilling d'argent (face +z)
export const Shilling: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const face = useMemo(() => textTex('loco-shilling', 256, 256, '#C8CCD2', [{ text: 'ONE', size: 54, y: 100, color: '#4A4E56', weight: 900 }, { text: 'SHILLING', size: 40, y: 150, color: '#4A4E56', weight: 900 }, { text: '1896', size: 34, y: 196, color: '#4A4E56', weight: 900 }]), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.02, 32, 1, true]} /><meshStandardMaterial color="#9A9EA6" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.011]}><circleGeometry args={[0.12, 32]} /><meshStandardMaterial map={face} metalness={0.5} roughness={0.35} /></mesh>
      <mesh position={[0, 0, -0.011]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.12, 32]} /><meshStandardMaterial map={face} metalness={0.5} roughness={0.35} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- tissu de drapeau rouge (sans hampe), face +z, déchirable
const tissuTex = (cote: 'g' | 'd') => canvasTex(`loco-tissu-${cote}`, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#C8262A';
  g.beginPath();
  if (cote === 'g') {
    g.moveTo(0, 0); g.lineTo(236, 0);
    for (let y = 0; y <= 256; y += 16) g.lineTo(y % 32 ? 252 : 222, y);
    g.lineTo(0, 256);
  } else {
    g.moveTo(256, 0); g.lineTo(20, 0);
    for (let y = 0; y <= 256; y += 16) g.lineTo(y % 32 ? 4 : 34, y);
    g.lineTo(256, 256);
  }
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 44 + 10, 256, 6);
});
export const Tissu: React.FC<{ at: V3; ry?: number; s?: number; dechire?: number; f?: number }> = ({ at, ry = 0, s = 1, dechire = 0, f = 0 }) => {
  const tg = useMemo(() => tissuTex('g'), []);
  const td = useMemo(() => tissuTex('d'), []);
  const wave = Math.sin(f / 5) * 0.08;
  const d = dechire;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[-0.15 - d * 0.1, -d * 0.04, 0]} rotation={[0, wave, d * 0.3]}><planeGeometry args={[0.3, 0.4]} /><meshStandardMaterial map={tg} transparent alphaTest={0.5} side={THREE.DoubleSide} roughness={0.85} /></mesh>
      <mesh position={[0.15 + d * 0.1, -d * 0.04, 0]} rotation={[0, -wave, -d * 0.3]}><planeGeometry args={[0.3, 0.4]} /><meshStandardMaterial map={td} transparent alphaTest={0.5} side={THREE.DoubleSide} roughness={0.85} /></mesh>
    </group>
  );
};
