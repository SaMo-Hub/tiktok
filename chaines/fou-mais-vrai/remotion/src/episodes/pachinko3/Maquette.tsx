import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import type { V3 } from '../../three/acting';
import { Plaque } from './objets';

// Bureau sombre éclairé par une lampe suspendue, avec trois tables :
//  - la maquette du système (plateau rond, centre (0 ; 0,8 ; 0), rayon 1,1) : trois petits commerces
//    (la salle, le guichet, le grossiste) reliés par un anneau fléché sur lequel circule la plaque d'or ;
//  - la carte du Japon (plateau centré en (0 ; 0,8 ; -4)) où les guichets s'allument à partir d'Osaka ;
//  - le bureau du gouvernement (document centré en DOC), avec un tampon rouge.

export const TABLE_Y = 0.8;
export const RING_R = 0.72;
// angle de chaque commerce sur l'anneau (sens de circulation : salle → client → guichet → grossiste → salle)
export const SHOP_A = { salle: -Math.PI / 2, guichet: -Math.PI / 2 - (2 * Math.PI) / 3, grossiste: -Math.PI / 2 - (4 * Math.PI) / 3 };
export const ringPos = (a: number, r = RING_R, y = TABLE_Y + 0.12): V3 => [Math.cos(a) * r, y, Math.sin(a) * r];
export const MAP_C: V3 = [0, TABLE_Y, -4];
export const DOC: V3 = [4, TABLE_Y + 0.01, 0];

// --- petits commerces de la maquette (≈ 0,4 m)
const Shop: React.FC<{ a: number; label: string; color: string; roof: string; k: number; kind: 'salle' | 'guichet' | 'grossiste' }> = ({ a, label, color, roof, k, kind }) => {
  const p = ringPos(a, RING_R + 0.1, TABLE_Y);
  const sign = useMemo(() => new THREE.MeshBasicMaterial({ map: textTex(`maquette-${label}`, 512, 160, '#f4eedc', [{ text: label, size: 92, y: 84, color: '#2a1d17', weight: 1000 }], '#2a1d17'), toneMapped: false }), [label]);
  const w = kind === 'guichet' ? 0.22 : 0.42, h = kind === 'salle' ? 0.42 : 0.3;
  return (
    <group position={p} scale={k * 1.2}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, 0.3]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
      <mesh position={[0, h + 0.03, 0]} castShadow><boxGeometry args={[w + 0.06, 0.06, 0.36]} /><meshStandardMaterial color={roof} roughness={0.5} /></mesh>
      {kind === 'salle' && <mesh position={[0, h * 0.55, 0.151]}><planeGeometry args={[0.3, 0.14]} /><meshBasicMaterial color="#ff3a7a" toneMapped={false} /></mesh>}
      {kind === 'guichet' && <mesh position={[0, h * 0.55, 0.151]}><planeGeometry args={[0.08, 0.06]} /><meshBasicMaterial color="#ffe2a8" toneMapped={false} /></mesh>}
      {kind === 'grossiste' && <mesh position={[0, h * 0.35, 0.151]}><planeGeometry args={[0.22, 0.16]} /><meshStandardMaterial color="#5a5048" /></mesh>}
      <mesh position={[0, h + 0.2, 0.0]} material={sign}><planeGeometry args={[0.48, 0.15]} /></mesh>
    </group>
  );
};

// Anneau fléché
const Anneau: React.FC<{ glow: number; spin: number }> = ({ glow, spin }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f5d33a', emissive: '#f5a01a', emissiveIntensity: 0.3 + glow * 1.6, roughness: 0.4 }), [glow]);
  return (
    <group position={[0, TABLE_Y + 0.02, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat}><torusGeometry args={[RING_R, 0.018, 10, 96]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + spin;
        // flèche tangente, dans le sens des aiguilles d'une montre vu du dessus (angle décroissant)
        return (
          <group key={i} position={[Math.cos(a) * RING_R, 0.01, Math.sin(a) * RING_R]} rotation={[0, Math.PI - a, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mat}><coneGeometry args={[0.045, 0.1, 12]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// --- carte du Japon (contours simplifiés, longitude/latitude → mètres)
const ILES: [number, number][][] = [
  [[140.0, 41.5], [141.2, 41.8], [143.3, 42.0], [145.6, 43.3], [145.2, 44.2], [142.0, 45.5], [141.6, 45.2], [141.4, 43.4], [140.3, 43.3], [140.0, 42.3]],
  [[141.4, 41.4], [141.5, 40.4], [142.0, 39.5], [141.0, 38.3], [141.0, 37.0], [140.6, 36.0], [140.9, 35.7], [139.9, 35.0], [139.2, 35.2], [138.8, 34.6], [137.3, 34.7], [136.8, 34.4], [136.0, 33.5], [135.2, 33.9], [135.0, 34.6], [134.0, 34.6], [132.5, 34.3], [131.0, 34.0], [130.9, 34.3], [131.9, 34.9], [133.0, 35.5], [134.0, 35.6], [135.4, 35.6], [136.0, 36.0], [136.9, 37.1], [138.5, 37.6], [139.4, 38.5], [140.0, 39.8], [139.9, 40.6], [140.4, 41.2]],
  [[132.0, 33.2], [132.6, 32.9], [133.5, 33.4], [134.3, 33.3], [134.7, 34.1], [133.6, 34.3], [132.7, 34.0]],
  [[129.8, 33.3], [130.4, 33.9], [131.0, 33.9], [131.8, 33.0], [131.4, 31.4], [130.7, 31.0], [130.2, 31.4], [130.2, 32.4], [129.6, 32.8]],
];
const K = 0.13;
export const geo2xz = (lon: number, lat: number): [number, number] => [(lon - 137.5) * K * 0.81, -(lat - 38) * K];
export const OSAKA = geo2xz(135.5, 34.7);
const VILLES: [number, number][] = [
  [135.5, 34.7], [135.2, 34.7], [135.8, 35.0], [136.9, 35.2], [134.7, 34.8], [133.9, 34.7], [132.5, 34.4], [134.0, 35.4], [138.4, 35.0], [139.7, 35.7], [139.6, 35.4],
  [139.0, 36.4], [140.1, 35.6], [131.0, 33.9], [130.4, 33.6], [130.7, 32.8], [130.6, 31.6], [133.5, 33.6], [132.8, 33.8], [140.9, 38.3], [140.1, 39.7], [140.7, 40.8],
  [141.15, 39.7], [141.35, 43.06], [142.4, 43.8], [140.7, 41.8], [144.4, 43.0], [138.2, 36.6], [137.2, 36.7], [136.6, 36.6], [139.0, 37.9], [140.4, 37.4], [131.6, 34.2], [133.0, 35.4],
];

const Carte: React.FC<{ spread: number }> = ({ spread }) => {
  const land = useMemo(() => ILES.map((pts) => {
    const sh = new THREE.Shape(pts.map(([lo, la]) => { const [x, z] = geo2xz(lo, la); return new THREE.Vector2(x, -z); }));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2);
    return g;
  }), []);
  const landMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d8c89a', roughness: 0.8 }), []);
  const dots = VILLES.map(([lo, la]) => { const [x, z] = geo2xz(lo, la); return { x, z, d: Math.hypot(x - OSAKA[0], z - OSAKA[1]) }; });
  const reach = spread * 1.6;
  return (
    <group position={MAP_C}>
      <mesh position={[0, -0.02, 0]} receiveShadow><boxGeometry args={[2.6, 0.04, 2.6]} /><meshStandardMaterial color="#3a78a8" roughness={0.5} /></mesh>
      {land.map((g, i) => <mesh key={i} geometry={g} material={landMat} position={[0, 0.0, 0]} castShadow receiveShadow />)}
      {dots.map((p, i) => {
        const k = Math.min(1, Math.max(0, (reach - p.d) * 5));
        if (k <= 0) return null;
        const first = i === 0;
        return (
          <group key={i} position={[p.x, 0.05, p.z]} scale={k}>
            <mesh position={[0, 0.03, 0]}><boxGeometry args={[first ? 0.07 : 0.045, first ? 0.06 : 0.04, first ? 0.07 : 0.045]} /><meshStandardMaterial color={first ? '#ffd23a' : '#f4eedc'} emissive={first ? '#ffb020' : '#ffe2a8'} emissiveIntensity={first ? 2 : 1.2} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// --- document officiel (réponse écrite du gouvernement, 2015) et tampon
const docTex = () => textTex('document-2015', 512, 720, '#f6f2e6', [
  { text: '答 弁 書', size: 64, y: 70, color: '#1a1a1a', weight: 800, font: 'serif' },
  { text: '平成二十七年六月十二日', size: 30, y: 130, color: '#1a1a1a', weight: 500, font: 'serif' },
  ...Array.from({ length: 11 }, (_, i) => ({ text: '― ― ― ― ― ― ― ― ― ― ― ― ―', size: 26, y: 200 + i * 38, color: '#8a8a8a', weight: 400 })),
  { text: '直ちに … 違反となるものではない', size: 30, y: 640, color: '#1a1a1a', weight: 800, font: 'serif' },
], '#d8d0c0');
const stampTex = () => textTex('tampon', 256, 256, '#ffffff00', [{ text: '内閣', size: 110, y: 128, color: '#c8201a', weight: 900, font: 'serif' }]);

const Document: React.FC<{ stamp: number }> = ({ stamp }) => {
  const paper = useMemo(() => new THREE.MeshStandardMaterial({ map: docTex(), roughness: 0.9 }), []);
  const ink = useMemo(() => new THREE.MeshBasicMaterial({ map: stampTex(), transparent: true }), []);
  const desk = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.5 }), []);
  const lift = stamp < 1 ? (1 - stamp) * 0.25 : 0;
  return (
    <group position={DOC}>
      <mesh position={[0, -0.03, 0]} material={desk} castShadow receiveShadow><boxGeometry args={[1.8, 0.05, 1.0]} /></mesh>
      {[[-0.8, -0.42], [0.8, -0.42], [-0.8, 0.42], [0.8, 0.42]].map(([x, z], i) => <mesh key={i} position={[x, -0.43, z]} material={desk}><boxGeometry args={[0.06, 0.8, 0.06]} /></mesh>)}
      <mesh position={[0, 0.001, 0.05]} rotation={[-Math.PI / 2, 0, 0.04]} material={paper} receiveShadow><planeGeometry args={[0.42, 0.59]} /></mesh>
      {stamp >= 1 && <mesh position={[0.11, 0.003, 0.25]} rotation={[-Math.PI / 2, 0, 0.2]} material={ink}><planeGeometry args={[0.12, 0.12]} /></mesh>}
      {/* tampon (hanko) qui descend */}
      <group position={[0.11, 0.06 + lift, 0.25]}>
        <mesh position={[0, 0.05, 0]} castShadow><cylinderGeometry args={[0.04, 0.045, 0.12, 20]} /><meshStandardMaterial color="#2a1a14" roughness={0.4} /></mesh>
        <mesh position={[0, 0.13, 0]}><sphereGeometry args={[0.04, 16, 10]} /><meshStandardMaterial color="#2a1a14" roughness={0.4} /></mesh>
      </group>
      {/* lampe de bureau verte */}
      <group position={[-0.6, 0, -0.25]}>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.012, 0.012, 0.4, 8]} /><meshStandardMaterial color="#c9a23a" metalness={0.9} roughness={0.3} /></mesh>
        <mesh position={[0.08, 0.4, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.09, 0.3, 20, 1, true, 0, Math.PI]} /><meshStandardMaterial color="#1f6a3a" side={THREE.DoubleSide} /></mesh>
        <pointLight position={[0.1, 0.34, 0]} intensity={2} distance={1.6} decay={2} color="#ffe2a8" />
      </group>
    </group>
  );
};

export type MaquetteProps = { frame: number; token?: number; glow?: number; spin?: number; shops?: [number, number, number]; spread?: number; stamp?: number };

// token : angle de la plaque d'or sur l'anneau (undefined = cachée)
export const Maquette: React.FC<MaquetteProps> = ({ frame, token, glow = 0, spin = 0, shops = [1, 1, 1], spread = 0, stamp = 0 }) => {
  const mats = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 0.8 }),
    wall: new THREE.MeshStandardMaterial({ color: '#3a3a44', roughness: 0.9 }),
    wood: new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.5 }),
    felt: new THREE.MeshStandardMaterial({ color: '#2f6a4a', roughness: 0.95 }),
  }), []);
  const tp = token !== undefined ? ringPos(token, RING_R, TABLE_Y + 0.14 + Math.sin(frame / 6) * 0.01) : null;
  return (
    <group>
      <hemisphereLight args={['#c8d0ff', '#1a1410', 0.35]} />
      <spotLight position={[0, 3.6, 0.2]} angle={0.55} penumbra={0.6} intensity={30} distance={8} decay={2} color="#ffe6c0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} target-position={[0, 0, 0]} />
      <spotLight position={[0, 3.6, -3.8]} angle={0.6} penumbra={0.6} intensity={28} distance={8} decay={2} color="#ffe6c0" castShadow target-position={[0, 0, -4]} />
      <spotLight position={[4, 3.4, 0.6]} angle={0.3} penumbra={0.6} intensity={5} distance={8} decay={2} color="#ffe6c0" castShadow target-position={[4, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0, -1]} material={mats.floor} receiveShadow><planeGeometry args={[16, 16]} /></mesh>
      <mesh position={[1, 2, -7]} material={mats.wall}><planeGeometry args={[16, 6]} /></mesh>
      {/* lampes suspendues visibles */}
      {[[0, 0.2], [0, -3.8], [4, 0.2]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 3.0, z]}>
          <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.006, 0.006, 1.2, 4]} /><meshStandardMaterial color="#111" /></mesh>
          <mesh><coneGeometry args={[0.28, 0.22, 24, 1, true]} /><meshStandardMaterial color="#1f4a3a" side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, -0.06, 0]}><sphereGeometry args={[0.06, 12, 8]} /><meshBasicMaterial color="#fff2c8" toneMapped={false} /></mesh>
        </group>
      ))}
      {/* table ronde de la maquette */}
      <mesh position={[0, TABLE_Y - 0.03, 0]} material={mats.felt} castShadow receiveShadow><cylinderGeometry args={[1.2, 1.2, 0.06, 64]} /></mesh>
      <mesh position={[0, TABLE_Y - 0.07, 0]} material={mats.wood}><cylinderGeometry args={[1.24, 1.24, 0.04, 64]} /></mesh>
      <mesh position={[0, (TABLE_Y - 0.08) / 2, 0]} material={mats.wood}><cylinderGeometry args={[0.12, 0.3, TABLE_Y - 0.08, 20]} /></mesh>
      <Anneau glow={glow} spin={spin} />
      <Shop a={SHOP_A.salle} label="LA SALLE" color="#6a2a8a" roof="#ff3a7a" k={shops[0]} kind="salle" />
      <Shop a={SHOP_A.guichet} label="LE GUICHET" color="#8a8478" roof="#2a2a2e" k={shops[1]} kind="guichet" />
      <Shop a={SHOP_A.grossiste} label="LE GROSSISTE" color="#3a6a8a" roof="#f5d33a" k={shops[2]} kind="grossiste" />
      {tp && <Plaque at={tp} rot={[0, frame / 8, 0]} s={2.6} shine={0.4} />}
      {tp && <pointLight position={[tp[0], tp[1] + 0.15, tp[2]]} intensity={0.8} distance={1} decay={2} color="#ffd070" />}
      {/* table de la carte */}
      <mesh position={[MAP_C[0], TABLE_Y - 0.06, MAP_C[2]]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[2.8, 0.06, 2.8]} /></mesh>
      <mesh position={[MAP_C[0], (TABLE_Y - 0.09) / 2, MAP_C[2]]} material={mats.wood}><boxGeometry args={[0.3, TABLE_Y - 0.09, 0.3]} /></mesh>
      <Carte spread={spread} />
      <Document stamp={stamp} />
    </group>
  );
};
