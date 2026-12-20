import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 28 (le chien qui a retrouvé la Coupe du monde volée, Londres, 1966). Unités : mètres, y en haut.
// - Chien : colley cartoon noir et blanc en volume (Pickles), pattes à `at`, tourné vers +z (ry pour l'orienter).
//   ~0,62 m au garrot, tête cartoon grosse. `t` : image ; `walk` 0 → 1 : marche (pattes, corps qui rebondit) ;
//   `sniff` 0 → 1 : museau au sol ; `sit` 0 → 1 : assis ; `wag` 0 → 1 : queue qui frétille ; `yaw` : tête tournée (rad) ;
//   `tongue` 0 → 1 : langue qui lèche ; `regard` : 'neutre' | 'fier' | 'surpris' | 'malin' (sourcils) ; `s` : échelle.
// - Coupe : la Coupe Jules-Rimet stylisée (socle octogonal bleu, femme ailée dorée qui tient une coupe octogonale),
//   origine au bas du socle, hauteur 0,35 m × s. `glow` : petite lumière dorée.
// - Paquet : paquet de papier journal ficelé (0,2 × 0,38 × 0,2), `open` 0 → 1 : le papier s'écarte et montre la Coupe.
// - Vitrine : vitrine de verre sur socle (dessus du socle à VITRINE_Y), `coupe` dedans ou non, `forcee` : dos arraché.
// - PupitreTimbres : vitrine-pupitre de timbres ; Assiette, Medaille, PiedDeBiche, LettreRancon, Portefeuille, Billet.

const mat = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const M = {
  noir: mat('#2B2A33', { roughness: 0.95, flatShading: true }),
  blanc: mat('#F2EEE6', { roughness: 0.9, flatShading: true }),
  fauve: mat('#B87A40', { roughness: 0.9, flatShading: true }),
  truffe: mat('#141014', { roughness: 0.3 }),
  oeil: mat('#FBF8F0', { roughness: 0.4 }),
  pupille: mat('#141010', { roughness: 0.3 }),
  sourcil: mat('#F2EEE6', { roughness: 0.8 }),
  langue: mat('#E0607A', { roughness: 0.5 }),
  collier: mat('#B0322A', { roughness: 0.6 }),
  or: mat('#E8B848', { metalness: 0.85, roughness: 0.28, emissive: '#5a3a08', emissiveIntensity: 0.25 }),
  lapis: mat('#2A4AA8', { roughness: 0.35, metalness: 0.1 }),
  verre: new THREE.MeshStandardMaterial({ color: '#cfe6f0', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false }),
  bois: mat('#5A3A24', { roughness: 0.6 }),
  laiton: mat('#C8A048', { metalness: 0.8, roughness: 0.3 }),
  fer: mat('#4A4E56', { metalness: 0.7, roughness: 0.4 }),
  ficelle: mat('#C8B07A'),
};

// ---- Pickles, colley noir et blanc
const Patte: React.FC<{ p: V3; a: number; len: number; blanc?: boolean }> = ({ p, a, len, blanc = true }) => (
  <group position={p} rotation={[a, 0, 0]}>
    <mesh position={[0, -len * 0.3, 0]} material={M.noir} castShadow><cylinderGeometry args={[0.05, 0.042, len * 0.6, 7]} /></mesh>
    <mesh position={[0, -len * 0.78, 0]} material={blanc ? M.blanc : M.noir} castShadow><cylinderGeometry args={[0.042, 0.04, len * 0.44, 7]} /></mesh>
    <mesh position={[0, -len + 0.025, 0.03]} scale={[1, 0.6, 1.4]} material={blanc ? M.blanc : M.noir} castShadow><sphereGeometry args={[0.048, 8, 6]} /></mesh>
  </group>
);

export type Regard = 'neutre' | 'fier' | 'surpris' | 'malin';
export const Chien: React.FC<{ at: V3; ry?: number; t?: number; walk?: number; sniff?: number; sit?: number; wag?: number; yaw?: number; pitch?: number; tongue?: number; regard?: Regard; s?: number; seed?: number; collier?: boolean }> = ({ at, ry = 0, t = 0, walk = 0, sniff = 0, sit = 0, wag = 0.4, yaw = 0, pitch = 0, tongue = 0, regard = 'neutre', s = 1, seed = 0, collier = true }) => {
  const ph = (t + seed * 7) / 3.4;
  const leg = Math.sin(ph) * 0.55 * walk;
  const bob = Math.abs(Math.cos(ph)) * 0.025 * walk + Math.sin((t + seed * 11) / 13) * 0.005;
  const tail = Math.sin((t + seed * 3) * (0.55 + wag * 0.4)) * (0.15 + wag * 0.55);
  const brow = regard === 'fier' ? -0.15 : regard === 'surpris' ? -0.35 : regard === 'malin' ? 0.3 : 0;
  const browY = regard === 'surpris' ? 0.1 : 0.082;
  const eyeR = regard === 'surpris' ? 0.05 : 0.044;
  // assis : arrière-train abaissé, corps redressé autour des hanches
  const bodyPitch = -0.55 * sit;
  const sniffA = 0.85 * sniff + Math.sin((t + seed) / 2.2) * 0.04 * sniff;
  const lick = tongue > 0 ? 0.03 + Math.abs(Math.sin((t + seed) / 2.5)) * 0.06 * tongue : 0;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <group position={[0, bob - sit * 0.16, 0]}>
        {/* pattes arrière (pliées quand il est assis) */}
        <Patte p={[-0.1, 0.42 - sit * 0.02, -0.25]} a={-leg - sit * 1.2} len={0.42 - sit * 0.1} />
        <Patte p={[0.1, 0.42 - sit * 0.02, -0.25]} a={leg - sit * 1.2} len={0.42 - sit * 0.1} />
        <group position={[0, 0.44, -0.25]} rotation={[bodyPitch, 0, 0]}>
          {/* corps */}
          <group position={[0, 0.02, 0.25]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.92]} material={M.noir} castShadow><capsuleGeometry args={[0.15, 0.36, 6, 10]} /></mesh>
            {/* poitrail et collerette blancs */}
            <mesh position={[0, -0.02, 0.24]} scale={[1.15, 1.2, 0.9]} material={M.blanc} castShadow><icosahedronGeometry args={[0.15, 1]} /></mesh>
            <mesh position={[0, -0.1, 0.05]} scale={[0.75, 0.4, 1.6]} material={M.blanc} castShadow><sphereGeometry args={[0.12, 8, 6]} /></mesh>
            {/* pattes avant (droites, même assis) */}
            <group rotation={[-bodyPitch, 0, 0]}>
              <Patte p={[-0.09, 0.0, 0.28 - sit * 0.05]} a={leg} len={0.44 + sit * 0.12} />
              <Patte p={[0.09, 0.0, 0.28 - sit * 0.05]} a={-leg} len={0.44 + sit * 0.12} />
            </group>
            {/* queue en panache */}
            <group position={[0, 0.06, -0.3]} rotation={[-0.9 + sit * 0.9, tail, 0]}>
              <mesh position={[0, 0, -0.16]} rotation={[-Math.PI / 2, 0, 0]} material={M.noir} castShadow><coneGeometry args={[0.07, 0.34, 7]} /></mesh>
              <mesh position={[0, 0, -0.33]} material={M.blanc} castShadow><sphereGeometry args={[0.045, 7, 5]} /></mesh>
            </group>
            {collier && <mesh position={[0, 0.06, 0.3]} rotation={[Math.PI / 2 - 0.5, 0, 0]} material={M.collier}><torusGeometry args={[0.105, 0.018, 6, 14]} /></mesh>}
            {/* cou et tête */}
            <group position={[0, 0.08, 0.32]} rotation={[sniffA - bodyPitch * 0.9 + pitch, yaw * 0.4, 0]}>
              <mesh position={[0, 0.1, 0.03]} rotation={[0.35, 0, 0]} material={M.noir} castShadow><cylinderGeometry args={[0.09, 0.12, 0.24, 8]} /></mesh>
              <group position={[0, 0.25, 0.08]} rotation={[-sniffA * 0.35, yaw * 0.6, 0]}>
                {/* crâne */}
                <mesh scale={[1.05, 0.95, 1]} material={M.noir} castShadow><icosahedronGeometry args={[0.15, 1]} /></mesh>
                {/* liseré blanc au milieu du front */}
                <mesh position={[0, 0.04, 0.12]} scale={[0.35, 1, 0.5]} material={M.blanc}><sphereGeometry args={[0.08, 8, 6]} /></mesh>
                {/* museau long et blanc */}
                <mesh position={[0, -0.04, 0.2]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]} material={M.blanc} castShadow><cylinderGeometry args={[0.045, 0.085, 0.2, 8]} /></mesh>
                <mesh position={[0, -0.03, 0.31]} material={M.truffe}><sphereGeometry args={[0.032, 8, 6]} /></mesh>
                {/* langue */}
                {lick > 0 && <mesh position={[0, -0.1 - lick * 0.5, 0.27]} rotation={[0.4, 0, 0]} scale={[1, 1 + lick * 6, 0.4]} material={M.langue}><sphereGeometry args={[0.03, 8, 6]} /></mesh>}
                {/* joues fauves */}
                {[-1, 1].map((k) => <mesh key={`j${k}`} position={[0.09 * k, -0.06, 0.07]} scale={[0.6, 0.6, 0.9]} material={M.fauve}><sphereGeometry args={[0.07, 7, 5]} /></mesh>)}
                {/* oreilles mi-dressées, pointes cassées */}
                {[-1, 1].map((k) => (
                  <group key={`o${k}`} position={[0.08 * k, 0.12, -0.02]} rotation={[0.1, 0, -k * 0.35]}>
                    <mesh position={[0, 0.06, 0]} scale={[1, 1, 0.45]} material={M.noir} castShadow><coneGeometry args={[0.055, 0.13, 4]} /></mesh>
                    <mesh position={[0, 0.13, 0.025]} rotation={[1.2, 0, 0]} scale={[1, 1, 0.45]} material={M.noir}><coneGeometry args={[0.03, 0.06, 4]} /></mesh>
                  </group>
                ))}
                {/* yeux et sourcils */}
                {[-1, 1].map((k) => (
                  <group key={`y${k}`} position={[0.062 * k, 0.03, 0.12]}>
                    <mesh material={M.oeil}><sphereGeometry args={[eyeR, 12, 10]} /></mesh>
                    <mesh position={[0.004 * k, -0.004, eyeR * 0.72]} material={M.pupille}><sphereGeometry args={[eyeR * 0.52, 10, 8]} /></mesh>
                    <mesh position={[0, browY - 0.03, 0.025]} rotation={[0, 0, -k * brow]} material={M.sourcil}><boxGeometry args={[0.07, 0.016, 0.02]} /></mesh>
                  </group>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// ---- La Coupe Jules-Rimet (stylisée)
export const COUPE_H = 0.35;
export const Coupe: React.FC<{ at: V3; s?: number; ry?: number; glow?: number; rx?: number; rz?: number }> = ({ at, s = 1, ry = 0, glow = 0, rx = 0, rz = 0 }) => {
  const corps = useMemo(() => {
    const pts = [[0.0, 0.0], [0.05, 0.0], [0.048, 0.03], [0.036, 0.08], [0.03, 0.13], [0.034, 0.16], [0.028, 0.19], [0.022, 0.2], [0.0, 0.21]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 10);
  }, []);
  const aile = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.quadraticCurveTo(0.06, 0.04, 0.075, 0.13); sh.quadraticCurveTo(0.04, 0.1, 0.0, 0.06); sh.lineTo(0, 0);
    return new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false });
  }, []);
  return (
    <group position={at} rotation={[rx, ry, rz]} scale={s}>
      {/* socle octogonal bleu à plaque dorée */}
      <mesh position={[0, 0.035, 0]} material={M.lapis} castShadow><cylinderGeometry args={[0.062, 0.075, 0.07, 8]} /></mesh>
      <mesh position={[0, 0.073, 0]} material={M.or} castShadow><cylinderGeometry args={[0.058, 0.062, 0.008, 8]} /></mesh>
      {/* la victoire ailée */}
      <group position={[0, 0.077, 0]}>
        <mesh geometry={corps} material={M.or} castShadow />
        {[-1, 1].map((k) => (
          <mesh key={k} geometry={aile} position={[0.012 * k, 0.1, -0.025]} rotation={[0, k < 0 ? Math.PI : 0, 0]} scale={[1, 1, 1]} material={M.or} castShadow />
        ))}
        {/* bras levés */}
        {[-1, 1].map((k) => <mesh key={`b${k}`} position={[0.022 * k, 0.215, 0.006]} rotation={[0, 0, k * 0.35]} material={M.or}><cylinderGeometry args={[0.007, 0.008, 0.06, 6]} /></mesh>)}
        <mesh position={[0, 0.215, 0.012]} material={M.or}><sphereGeometry args={[0.018, 8, 6]} /></mesh>
        {/* coupe octogonale au-dessus de la tête */}
        <mesh position={[0, 0.25, 0]} material={M.or} castShadow><cylinderGeometry args={[0.06, 0.03, 0.04, 8, 1]} /></mesh>
        <mesh position={[0, 0.272, 0]} material={M.or}><cylinderGeometry args={[0.061, 0.061, 0.006, 8]} /></mesh>
      </group>
      {glow > 0 && <pointLight position={[0, 0.25, 0.25]} intensity={0.6 * glow} distance={1.2} color="#ffd890" />}
    </group>
  );
};

// ---- Paquet de papier journal ficelé
const journalTex = () => canvasTex('coupe-journal', 256, 256, (g) => {
  g.fillStyle = '#E2DCCB'; g.fillRect(0, 0, 256, 256);
  const r = rand(9);
  g.fillStyle = '#2a2a2a'; g.fillRect(14, 12, 228, 22);
  for (let c = 0; c < 4; c++) for (let y = 46; y < 246; y += 9) { if (r() < 0.93) { g.fillStyle = `rgba(40,40,40,${0.35 + r() * 0.3})`; g.fillRect(14 + c * 59, y, 50 - r() * 12, 4); } }
  g.fillStyle = 'rgba(60,60,60,0.5)'; g.fillRect(80, 120, 90, 70);
});
export const Paquet: React.FC<{ at: V3; ry?: number; open?: number; s?: number; glow?: number; vide?: boolean }> = ({ at, ry = 0, open = 0, s = 1, glow = 0, vide = false }) => {
  const papier = useMemo(() => new THREE.MeshStandardMaterial({ map: journalTex(), roughness: 1, side: THREE.DoubleSide }), []);
  if (open <= 0) {
    return (
      <group position={at} rotation={[0, ry, 0]} scale={s}>
        <mesh position={[0, 0.19, 0]} rotation={[0.02, 0.1, 0.04]} material={papier} castShadow receiveShadow><boxGeometry args={[0.2, 0.38, 0.2]} /></mesh>
        <mesh position={[0, 0.27, 0]} rotation={[0.03, 0.1, 0]} scale={[1, 0.6, 1]} material={papier} castShadow><icosahedronGeometry args={[0.13, 0]} /></mesh>
        {[0.12, 0.26].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0.1]} material={M.ficelle}><torusGeometry args={[0.143, 0.005, 4, 4]} /></mesh>)}
      </group>
    );
  }
  // ouvert : quatre pans qui s'abattent autour de la Coupe
  const a = Math.min(1, open) * 1.35;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} material={papier} receiveShadow><planeGeometry args={[0.22, 0.22]} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
          <group position={[0, 0.006, 0.11]} rotation={[Math.PI / 2 - a, 0, 0]}>
            <mesh position={[0, -0.17, 0]} rotation={[0, 0, 0]} material={papier} castShadow receiveShadow><planeGeometry args={[0.22, 0.34]} /></mesh>
          </group>
        </group>
      ))}
      {!vide && <Coupe at={[0, 0.008, 0]} glow={glow} />}
    </group>
  );
};

// ---- Vitrine de verre sur socle
export const VITRINE_Y = 1.05;
export const Vitrine: React.FC<{ at: V3; coupe?: boolean; forcee?: boolean; ry?: number; s?: number; glow?: number }> = ({ at, coupe = true, forcee = false, ry = 0, s = 1, glow = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, VITRINE_Y / 2, 0]} material={M.bois} castShadow receiveShadow><boxGeometry args={[0.6, VITRINE_Y, 0.6]} /></mesh>
    <mesh position={[0, VITRINE_Y - 0.012, 0]} material={M.laiton}><boxGeometry args={[0.64, 0.04, 0.64]} /></mesh>
    {/* cage de verre à montants de laiton */}
    <group position={[0, VITRINE_Y, 0]}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x * 0.28, 0.3, z * 0.28]} material={M.laiton}><boxGeometry args={[0.025, 0.6, 0.025]} /></mesh>)}
      <mesh position={[0, 0.61, 0]} material={M.laiton}><boxGeometry args={[0.6, 0.025, 0.6]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[[0, -0.28, 0.28][i], 0.3, [0.28, 0, 0][i]]} rotation={[0, i ? Math.PI / 2 : 0, 0]} material={M.verre} renderOrder={2}><planeGeometry args={[0.56, 0.58]} /></mesh>)}
      {forcee
        ? <mesh position={[0.2, 0.3, -0.5]} rotation={[0.2, 0.9, -0.15]} material={M.bois} castShadow><boxGeometry args={[0.56, 0.58, 0.02]} /></mesh>
        : <mesh position={[0, 0.3, -0.28]} material={M.bois}><boxGeometry args={[0.56, 0.58, 0.02]} /></mesh>}
      {coupe && <Coupe at={[0, 0.009, 0]} s={1.3 * s} glow={glow} />}
      {!coupe && <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.1, 8]} /><meshStandardMaterial color="#3a2618" roughness={1} /></mesh>}
    </group>
  </group>
);

// ---- Vitrine-pupitre de timbres
const timbresTex = () => canvasTex('coupe-timbres', 512, 256, (g) => {
  g.fillStyle = '#1E2A44'; g.fillRect(0, 0, 512, 256);
  const r = rand(4);
  const cols = ['#C83A3A', '#3A7AC8', '#E8B848', '#4AA86A', '#B05AA8', '#E87A3A', '#5AC8C8'];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) {
    const px = 18 + x * 54, py = 20 + y * 58;
    g.fillStyle = '#F4EEDC'; g.fillRect(px, py, 42, 48);
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(px + 5, py + 5, 32, 38);
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(px + 21, py + 22, 8, 0, 7); g.fill();
  }
});
export const PupitreTimbres: React.FC<{ at: V3; ry?: number; w?: number }> = ({ at, ry = 0, w = 1.6 }) => {
  const tex = useMemo(() => new THREE.MeshStandardMaterial({ map: timbresTex(), roughness: 0.5 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {[-1, 1].map((k) => <mesh key={k} position={[k * (w / 2 - 0.06), 0.42, 0]} material={M.bois} castShadow><boxGeometry args={[0.06, 0.84, 0.5]} /></mesh>)}
      <group position={[0, 0.92, 0]} rotation={[0.35, 0, 0]}>
        <mesh material={M.bois} castShadow receiveShadow><boxGeometry args={[w, 0.06, 0.62]} /></mesh>
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tex}><planeGeometry args={[w - 0.08, 0.54]} /></mesh>
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.verre} renderOrder={2}><planeGeometry args={[w - 0.04, 0.58]} /></mesh>
      </group>
    </group>
  );
};

// ---- Petits objets
export const Assiette: React.FC<{ at: V3; s?: number; rx?: number; restes?: number }> = ({ at, s = 1, rx = 0, restes = 1 }) => (
  <group position={at} rotation={[rx, 0, 0]} scale={s}>
    <mesh position={[0, 0.01, 0]} material={M.blanc} castShadow receiveShadow><cylinderGeometry args={[0.13, 0.09, 0.02, 20]} /></mesh>
    <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.1, 0.12, 24]} /><meshStandardMaterial color="#C8A048" metalness={0.6} roughness={0.3} /></mesh>
    {restes > 0 && <mesh position={[0.02, 0.025, 0.01]} scale={[restes, 0.25, restes * 0.8]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#8A4A2A" roughness={0.7} /></mesh>}
  </group>
);
export const Medaille: React.FC<{ at: V3; s?: number; ry?: number }> = ({ at, s = 1, ry = 0 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.07, 0]} material={M.collier}><boxGeometry args={[0.05, 0.1, 0.006]} /></mesh>
    <mesh position={[0, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.008, 20]} /><meshStandardMaterial color="#D8D8E0" metalness={0.9} roughness={0.2} /></mesh>
  </group>
);
export const PiedDeBiche: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.3, 0]} material={M.fer}><cylinderGeometry args={[0.016, 0.016, 0.6, 6]} /></mesh>
    <mesh position={[0.03, 0.62, 0]} rotation={[0, 0, -1.0]} material={M.fer}><cylinderGeometry args={[0.014, 0.012, 0.09, 6]} /></mesh>
    <mesh position={[0.025, -0.02, 0]} rotation={[0, 0, 0.6]} material={M.fer}><cylinderGeometry args={[0.014, 0.01, 0.07, 6]} /></mesh>
  </group>
);
// Lettre de rançon (lettres découpées dans des journaux)
export const LettreRancon: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const tex = useMemo(() => canvasTex('coupe-rancon', 600, 800, (g) => {
    g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 600, 800);
    const r = rand(12);
    const lignes = ['15 000', 'LIVRES', 'OU LA', 'COUPE', 'FOND'];
    lignes.forEach((l, j) => {
      let x = 50 + r() * 30;
      for (const ch of l) {
        if (ch === ' ') { x += 40; continue; }
        const sz = 70 + r() * 40;
        g.fillStyle = ['#FFFFFF', '#F4E05A', '#E8E2D2', '#F0A0A0', '#A8D0F0'][Math.floor(r() * 5)];
        g.save(); g.translate(x, 110 + j * 145); g.rotate((r() - 0.5) * 0.25);
        g.fillRect(-6, -sz * 0.85, sz * 0.75, sz + 6);
        g.fillStyle = '#141414'; g.font = `900 ${sz}px ${r() < 0.5 ? 'Georgia, serif' : 'Nunito, sans-serif'}`; g.textBaseline = 'alphabetic';
        g.fillText(ch, 0, 0); g.restore();
        x += sz * 0.8;
      }
    });
  }), []);
  return <mesh position={at} rotation={rot} scale={s}><planeGeometry args={[0.42, 0.56]} /><meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} /></mesh>;
};
export const Portefeuille: React.FC<{ at: V3; rot?: V3; s?: number; open?: number }> = ({ at, rot = [0, 0, 0], s = 1, open = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[-0.06, 0, 0]} material={M.bois} castShadow><boxGeometry args={[0.12, 0.09, 0.012]} /></mesh>
    <group position={[0, 0, 0]} rotation={[0, -open * 2.6, 0]}>
      <mesh position={[0.06, 0, 0]} material={M.bois} castShadow><boxGeometry args={[0.12, 0.09, 0.012]} /></mesh>
    </group>
  </group>
);

// Caméra de cinéma des années 1960 sur trépied (le film de Pickles)
export const CameraCine: React.FC<{ at: V3; ry?: number; t?: number }> = ({ at, ry = 0, t = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <mesh key={a} position={[Math.sin(a) * 0.22, 0.6, Math.cos(a) * 0.22]} rotation={[Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]} material={M.bois}><cylinderGeometry args={[0.02, 0.025, 1.25, 6]} /></mesh>)}
    <group position={[0, 1.32, 0]}>
      <mesh material={M.fer} castShadow><boxGeometry args={[0.22, 0.26, 0.42]} /></mesh>
      <mesh position={[0, 0.0, 0.29]} rotation={[Math.PI / 2, 0, 0]} material={M.truffe}><cylinderGeometry args={[0.06, 0.07, 0.16, 12]} /></mesh>
      {[-0.1, 0.14].map((z, i) => <mesh key={z} position={[0, 0.25, z]} rotation={[t * 0.15 * (i ? 1 : -1), 0, Math.PI / 2]} material={M.fer} castShadow><cylinderGeometry args={[0.13, 0.13, 0.05, 16]} /></mesh>)}
    </group>
  </group>
);
// Clap de cinéma
export const Clap: React.FC<{ at: V3; ry?: number; open?: number; s?: number }> = ({ at, ry = 0, open = 0, s = 1 }) => {
  const tex = useMemo(() => canvasTex('coupe-clap', 512, 384, (g) => {
    g.fillStyle = '#1A1A1E'; g.fillRect(0, 0, 512, 384);
    g.fillStyle = '#F4F0E8'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center';
    g.fillText('PICKLES', 256, 150); g.font = '900 44px Nunito, sans-serif'; g.fillText('SCÈNE 1 · PRISE 1', 256, 260);
    g.strokeStyle = '#F4F0E8'; g.lineWidth = 6; g.strokeRect(20, 190, 472, 2);
  }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh><boxGeometry args={[0.4, 0.3, 0.02]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
      <group position={[-0.2, 0.16, 0]} rotation={[0, 0, open * 0.6]}>
        <mesh position={[0.2, 0.025, 0]}><boxGeometry args={[0.4, 0.05, 0.02]} /><meshStandardMaterial color="#F4F0E8" /></mesh>
      </group>
    </group>
  );
};
