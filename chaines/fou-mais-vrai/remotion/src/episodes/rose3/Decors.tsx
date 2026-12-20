import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';

// Décors de l'épisode 32 (la cellule rose, rose Baker-Miller, 1979). Unités : mètres, y en haut.
// - Cellule : cellule de prison en parpaings peints, intérieur x ∈ ±CW, z de FOND à AVANT, plafond à HAUT.
//   `teinte` 0 → 1 : du blanc cassé au rose Baker-Miller (murs, plafond, banc) ; `blanc` : version témoin blanche
//   à sol gris (étude suisse de 2014) ; `peint` (0 → 1) : seul le mur du fond est en train d'être peint de gauche
//   à droite (rose sur gris) ; `ecaille` (0 → 1) : plaques de peinture arrachées sur le mur du fond ; banc de béton
//   le long du mur gauche (dessus à BANC_Y), toilette d'acier au fond à droite, soupirail à barreaux, plafonnier
//   grillagé. `devant` : mur avant à porte de barreaux (x ∈ ±PORTE), avec couloir derrière (z jusqu'à AVANT + 2,6)
//   pour filmer à travers les barreaux. `at` : décalage de toute la cellule (deux cellules côte à côte).
// - Vestiaire : vestiaire des visiteurs entièrement rose (Iowa) : casiers le long du mur du fond (z = -2,6), banc
//   au milieu, urinoirs roses sur le mur de droite (x = VX) en URINOIRS.

export const ROSE = '#F48FB0';
export const BLANC = '#E4E1DA';
export const CW = 1.6;
export const FOND = -2.2;
export const AVANT = 1.8;
export const HAUT = 2.7;
export const PORTE = 0.5;
export const BANC_Y = 0.45;
export const BANC_X = -CW + 0.3; // milieu du banc
export const SOUPIRAIL: V3 = [0.55, 2.15, FOND + 0.01];

const mix = (a: string, b: string, t: number) => {
  const c = new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));
  return `#${c.getHexString()}`;
};

// Parpaings blancs à joints gris : la couleur du matériau les teinte (1 motif = 1 m × 1 m)
const blocs = (key: string, rep: [number, number]) => canvasTex(`rose-blocs-${key}`, 256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  const r = rand(7);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.03})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 6); }
  g.fillStyle = 'rgba(60,50,60,0.32)';
  for (let row = 0; row < 5; row++) {
    const y = row * 51.2;
    g.fillRect(0, y, 256, 4);
    const off = row % 2 ? 51.2 : 0;
    for (let x = off; x < 256 + 102; x += 102.4) g.fillRect(x % 256, y, 4, 51.2);
  }
}, rep);

const beton = (key: string, rep: [number, number]) => canvasTex(`rose-beton-${key}`, 256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  const r = rand(11);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4); }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(r() * 256, r() * 256); g.lineTo(r() * 256, r() * 256); g.stroke(); }
}, rep);

// Plaques arrachées : formes irrégulières grises posées 6 mm devant le mur du fond
const plaques = (n: number) => {
  const r = rand(23);
  return Array.from({ length: n }, () => {
    const cx = -1.2 + r() * 2.4, cy = 0.6 + r() * 1.3, s = 0.12 + r() * 0.2;
    const sh = new THREE.Shape();
    const k = 9;
    for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2, rr = s * (0.6 + r() * 0.6);
      const x = cx + Math.cos(a) * rr * 1.3, y = cy + Math.sin(a) * rr;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    return new THREE.ShapeGeometry(sh);
  });
};
const PLAQUES = 14;

export const Cellule: React.FC<{
  teinte?: number; blanc?: boolean; peint?: number; ecaille?: number; devant?: boolean; at?: V3; lum?: number; children?: React.ReactNode;
}> = ({ teinte = 1, blanc = false, peint, ecaille = 0, devant = true, at = [0, 0, 0], lum = 1, children }) => {
  const mur = blanc ? '#ECEAE4' : mix(BLANC, ROSE, teinte);
  const solC = blanc ? '#8A8C90' : mix('#9A9690', '#C77A92', teinte * 0.7);
  const D = AVANT - FOND;
  const tex = useMemo(() => ({
    fond: blocs('fond', [CW * 2, HAUT]),
    cote: blocs('cote', [D, HAUT]),
    plaf: beton('plaf', [CW * 2, D]),
    sol: beton('sol', [CW * 2 + 6, D + 3]),
    couloir: blocs('couloir', [10, HAUT]),
  }), [D]);
  const geoPlaques = useMemo(() => plaques(PLAQUES), []);
  const nPl = Math.round(ecaille * PLAQUES);
  const fondCouleur = peint !== undefined ? '#A8A6A2' : mur;
  const barreaux = useMemo(() => plain('#3A3A40', { metalness: 0.7, roughness: 0.35 }), []);
  const acier = useMemo(() => plain('#B8BCC4', { metalness: 0.8, roughness: 0.25 }), []);
  return (
    <group position={at}>
      {/* sol (déborde dans le couloir) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (FOND + AVANT + 2.6) / 2]} receiveShadow>
        <planeGeometry args={[devant ? CW * 2 + 6 : CW * 2, D + 2.6]} />
        <meshStandardMaterial map={tex.sol} color={solC} roughness={0.9} />
      </mesh>
      {/* mur du fond */}
      <mesh position={[0, HAUT / 2, FOND]} receiveShadow>
        <planeGeometry args={[CW * 2, HAUT]} />
        <meshStandardMaterial map={tex.fond} color={fondCouleur} roughness={0.85} />
      </mesh>
      {peint !== undefined && peint > 0.001 && (
        <mesh position={[-CW + (CW * 2 * peint) / 2, HAUT / 2, FOND + 0.004]}>
          <planeGeometry args={[CW * 2 * peint, HAUT]} />
          <meshStandardMaterial map={tex.fond} color={ROSE} roughness={0.6} />
        </mesh>
      )}
      {geoPlaques.slice(0, nPl).map((g, i) => (
        <mesh key={i} geometry={g} position={[0, 0, FOND + 0.008]}><meshStandardMaterial color="#8E8C88" roughness={0.95} /></mesh>
      ))}
      {/* murs latéraux */}
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * CW, HAUT / 2, (FOND + AVANT) / 2]} rotation={[0, -k * Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[D, HAUT]} />
          <meshStandardMaterial map={tex.cote} color={peint !== undefined ? '#A8A6A2' : mur} roughness={0.85} />
        </mesh>
      ))}
      {/* plafond */}
      <mesh position={[0, HAUT, (FOND + AVANT) / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[CW * 2, D]} />
        <meshStandardMaterial map={tex.plaf} color={peint !== undefined ? '#B8B6B2' : mur} roughness={0.9} />
      </mesh>
      {/* banc de béton le long du mur gauche */}
      <mesh position={[BANC_X, BANC_Y / 2, FOND + 1.15]} castShadow receiveShadow>
        <boxGeometry args={[0.6, BANC_Y, 2.2]} />
        <meshStandardMaterial map={tex.plaf} color={peint !== undefined ? '#A8A6A2' : mur} roughness={0.8} />
      </mesh>
      {/* toilette d'acier au fond à droite */}
      <group position={[CW - 0.35, 0, FOND + 0.35]}>
        <mesh position={[0, 0.2, 0]} material={acier} castShadow><cylinderGeometry args={[0.2, 0.15, 0.4, 16]} /></mesh>
        <mesh position={[0, 0.41, 0]} material={acier}><torusGeometry args={[0.17, 0.035, 8, 20]} /></mesh>
        <mesh position={[0, 0.405, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.15, 16]} /><meshStandardMaterial color="#5a6a7a" roughness={0.2} /></mesh>
        <mesh position={[0, 0.65, -0.2]} material={acier}><boxGeometry args={[0.42, 0.5, 0.14]} /></mesh>
      </group>
      {/* soupirail à barreaux */}
      <group position={SOUPIRAIL}>
        <mesh><planeGeometry args={[0.7, 0.32]} /><meshBasicMaterial color="#cfe2ff" toneMapped={false} /></mesh>
        {[-0.24, -0.08, 0.08, 0.24].map((x) => <mesh key={x} position={[x, 0, 0.03]} material={barreaux}><boxGeometry args={[0.03, 0.32, 0.03]} /></mesh>)}
      </group>
      {/* plafonnier grillagé */}
      <group position={[0, HAUT - 0.06, -0.3]}>
        <mesh><boxGeometry args={[0.5, 0.08, 0.25]} /><meshStandardMaterial color="#fff8ec" emissive="#fff4dc" emissiveIntensity={1.2} /></mesh>
        {[-0.18, -0.06, 0.06, 0.18].map((x) => <mesh key={x} position={[x, -0.05, 0]} material={barreaux}><boxGeometry args={[0.015, 0.02, 0.27]} /></mesh>)}
        <pointLight position={[0, -0.25, 0.2]} intensity={7 * lum} distance={7} decay={1.6} color="#fff2e0" castShadow shadow-mapSize={[1024, 1024]} />
      </group>
      <hemisphereLight args={['#ffffff', '#6a5a60', 0.55 * lum]} />
      {/* mur avant à porte de barreaux, et couloir */}
      {devant && (
        <group>
          {[-1, 1].map((k) => (
            <mesh key={k} position={[k * (PORTE + (CW + 3 - PORTE) / 2), HAUT / 2, AVANT]} receiveShadow castShadow>
              <boxGeometry args={[CW + 3 - PORTE, HAUT, 0.2]} />
              <meshStandardMaterial map={tex.couloir} color="#C8C4BC" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, (HAUT + 2.1) / 2, AVANT]}><boxGeometry args={[PORTE * 2, HAUT - 2.1, 0.2]} /><meshStandardMaterial color="#C8C4BC" roughness={0.9} /></mesh>
          {/* porte à barreaux (fermée) */}
          {Array.from({ length: 8 }, (_, i) => -PORTE + 0.06 + i * ((PORTE * 2 - 0.12) / 7)).map((x) => (
            <mesh key={x} position={[x, 1.05, AVANT]} material={barreaux} castShadow><cylinderGeometry args={[0.016, 0.016, 2.1, 8]} /></mesh>
          ))}
          {[0.08, 1.0, 2.04].map((y) => <mesh key={y} position={[0, y, AVANT]} material={barreaux}><boxGeometry args={[PORTE * 2, 0.06, 0.05]} /></mesh>)}
          <mesh position={[PORTE - 0.12, 1.0, AVANT + 0.06]} material={barreaux}><boxGeometry args={[0.14, 0.2, 0.08]} /></mesh>
          {/* couloir : mur d'en face et plafond bas */}
          <mesh position={[0, HAUT / 2, AVANT + 2.6]} rotation={[0, Math.PI, 0]}><planeGeometry args={[CW * 2 + 6, HAUT]} /><meshStandardMaterial map={tex.couloir} color="#B8B4AC" roughness={0.9} /></mesh>
          <mesh position={[0, HAUT, AVANT + 1.3]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[CW * 2 + 6, 2.6]} /><meshStandardMaterial color="#A8A49C" roughness={0.9} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} position={[k * (CW + 3), HAUT / 2, AVANT + 1.3]} rotation={[0, -k * Math.PI / 2, 0]}><planeGeometry args={[2.6, HAUT]} /><meshStandardMaterial color="#B8B4AC" roughness={0.9} /></mesh>)}
          <mesh position={[0, 0.6, AVANT + 2.58]} rotation={[0, Math.PI, 0]}><planeGeometry args={[CW * 2 + 6, 1.2]} /><meshStandardMaterial color="#5A6A7A" roughness={0.8} /></mesh>
          <pointLight position={[0, HAUT - 0.3, AVANT + 1.3]} intensity={4 * lum} distance={6} decay={1.6} color="#e8f0ff" />
        </group>
      )}
      {children}
    </group>
  );
};

const plain = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });

// ===== Vestiaire des visiteurs (entièrement rose)
export const VX = 2.6; // mur des urinoirs
export const URINOIRS: V3[] = [[VX - 0.2, 0, -1.6], [VX - 0.2, 0, -0.6], [VX - 0.2, 0, 0.4]];
export const BANC_V: V3 = [0, 0.45, -0.6];
export const Vestiaire: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const tex = useMemo(() => ({ mur: blocs('vest', [6, 3]), sol: beton('vest-sol', [6, 6]), cot: blocs('vest-c', [6, 3]) }), []);
  const casier = useMemo(() => plain('#F07CA4', { metalness: 0.35, roughness: 0.45 }), []);
  const fente = useMemo(() => plain('#B04A70'), []);
  const porc = useMemo(() => plain('#F7A6C2', { roughness: 0.2 }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><meshStandardMaterial map={tex.sol} color="#E890AE" roughness={0.6} /></mesh>
      <mesh position={[0, 1.5, -2.9]} receiveShadow><planeGeometry args={[6, 3]} /><meshStandardMaterial map={tex.mur} color={ROSE} roughness={0.8} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * (k > 0 ? VX : 3), 1.5, 0]} rotation={[0, -k * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[6, 3]} /><meshStandardMaterial map={tex.cot} color={ROSE} roughness={0.8} /></mesh>)}
      <mesh position={[0, 3, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[6, 6]} /><meshStandardMaterial color="#F6B4C8" /></mesh>
      {/* casiers */}
      {Array.from({ length: 9 }, (_, i) => -2.6 + i * 0.6 + 0.3).filter((x) => x < VX - 0.5).map((x) => (
        <group key={x} position={[x, 0, -2.62]}>
          <mesh position={[0, 1.05, 0]} material={casier} castShadow receiveShadow><boxGeometry args={[0.56, 2.1, 0.5]} /></mesh>
          {[1.75, 1.62, 1.49].map((y) => <mesh key={y} position={[0, y, 0.255]} material={fente}><boxGeometry args={[0.3, 0.03, 0.01]} /></mesh>)}
          <mesh position={[0.2, 1.1, 0.26]} material={fente}><boxGeometry args={[0.04, 0.16, 0.02]} /></mesh>
          <mesh position={[0, 0.48, 0.3]} material={casier}><boxGeometry args={[0.56, 0.04, 0.12]} /></mesh>
        </group>
      ))}
      {/* banc */}
      <mesh position={[BANC_V[0], BANC_V[1] - 0.03, BANC_V[2]]} material={casier} castShadow receiveShadow><boxGeometry args={[3.2, 0.06, 0.4]} /></mesh>
      {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 0.21, BANC_V[2]]} material={fente}><boxGeometry args={[0.06, 0.42, 0.3]} /></mesh>)}
      {/* urinoirs roses */}
      {URINOIRS.map((u, i) => (
        <group key={i} position={u} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0.85, 0.02]} material={porc} castShadow><capsuleGeometry args={[0.2, 0.45, 6, 16]} /></mesh>
          <mesh position={[0, 0.72, 0.12]}><sphereGeometry args={[0.15, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#D86A90" side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 1.35, -0.1]}><cylinderGeometry args={[0.02, 0.02, 0.3, 8]} /><meshStandardMaterial color="#c0c4cc" metalness={0.8} roughness={0.2} /></mesh>
          {i < URINOIRS.length - 1 && <mesh position={[0.5, 1.0, 0.2]} material={casier}><boxGeometry args={[0.04, 0.9, 0.5]} /></mesh>}
        </group>
      ))}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 1.2, 2.94, -0.8]}>
          <mesh><boxGeometry args={[1.2, 0.05, 0.2]} /><meshStandardMaterial color="#fff" emissive="#fff4ea" emissiveIntensity={1} /></mesh>
        </group>
      ))}
      <pointLight position={[0, 2.6, 0]} intensity={9} distance={9} decay={1.6} color="#fff2ea" castShadow shadow-mapSize={[1024, 1024]} />
      <hemisphereLight args={['#ffffff', '#a05a70', 0.6]} />
      {children}
    </group>
  );
};

// ===== Petites cellules en maquette (1 sur 5 en Suisse), posées sur le studio
export const MiniCellule: React.FC<{ at: V3; rose?: boolean; s?: number; k?: number }> = ({ at, rose = false, s = 1, k = 1 }) => {
  const c = rose ? ROSE : '#D8D6D2';
  if (k <= 0) return null;
  return (
    <group position={at} scale={[s * k, s * k, s * k]}>
      <mesh position={[0, 0.35, -0.4]} castShadow receiveShadow><boxGeometry args={[0.9, 0.7, 0.04]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>
      {[-1, 1].map((q) => <mesh key={q} position={[q * 0.45, 0.35, 0]} castShadow receiveShadow><boxGeometry args={[0.04, 0.7, 0.8]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>)}
      <mesh position={[0, 0.01, 0]} receiveShadow><boxGeometry args={[0.9, 0.02, 0.8]} /><meshStandardMaterial color={rose ? '#D47A96' : '#9A9894'} /></mesh>
      <mesh position={[0, 0.72, 0]}><boxGeometry args={[0.94, 0.04, 0.84]} /><meshStandardMaterial color="#7A7A80" /></mesh>
      {[-0.3, -0.15, 0, 0.15, 0.3].map((x) => <mesh key={x} position={[x, 0.35, 0.4]}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /><meshStandardMaterial color="#2A2A30" metalness={0.6} /></mesh>)}
      <mesh position={[-0.28, 0.1, -0.15]}><boxGeometry args={[0.25, 0.12, 0.45]} /><meshStandardMaterial color={c} /></mesh>
    </group>
  );
};
