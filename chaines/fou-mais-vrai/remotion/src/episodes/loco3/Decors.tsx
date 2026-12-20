import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { textTex } from '../../three/Instanced';
import { canvasTex } from '../hasard3/Decors';
import { Ciel } from '../jarre3/Ville';
import { Arbre } from '../miroir3/Decors';

// Décors de l'épisode 30 (les Locomotive Acts : la loi du drapeau rouge, Angleterre 1865-1896). Unités : mètres.
// - Route : route de campagne anglaise le long de x (chaussée de terre z ∈ [-2 ; 2], ornières), bas-côtés d'herbe,
//   haie taillée derrière la route (z = HAIE_Z, hauteur 1,3 m, avec une barrière ouverte en x = 9), prés vallonnés,
//   arbres, chaumière de pierre en CHAUMIERE, clocher de village au loin, poteau indicateur « BRIGHTON » en POTEAU.
//   Les véhicules roulent vers +x (vers la droite de l'image vue depuis +z).
//   `ambiance` : 'jour' (été), 'matin' (doré), 'hiver' (janvier gris, prés givrés), 'pluie' (gris, flaques).
// La caméra se place côté +z (aucune haie devant) : jamais derrière la haie (z < -3,6).

export const HAIE_Z = -3.0;
export const CHAUMIERE: V3 = [-13, 0, -9];
export const POTEAU: V3 = [6, 0, -2.6];
export type Ambiance = 'jour' | 'matin' | 'hiver' | 'pluie';

const solTex = (key: string, base: string, specks: string[], n = 2600) => canvasTex(key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const r = rand(key.length * 11);
  for (let i = 0; i < n; i++) {
    g.fillStyle = specks[Math.floor(r() * specks.length)];
    g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3);
  }
});
// chaussée : terre tassée, deux ornières claires
const routeTex = (amb: Ambiance) => canvasTex(`loco-route-${amb}`, 512, 256, (g) => {
  const wet = amb === 'pluie' || amb === 'hiver';
  g.fillStyle = wet ? '#7A6A58' : '#A8916E'; g.fillRect(0, 0, 512, 256);
  const r = rand(17);
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = ['#968060', '#B8A07C', '#8A7458', '#C2AC88'][Math.floor(r() * 4)];
    if (wet) g.fillStyle = ['#6A5A4A', '#84745E', '#5E5044', '#8E7E68'][Math.floor(r() * 4)];
    g.fillRect(r() * 512, r() * 256, 2 + r() * 4, 2 + r() * 3);
  }
  // ornières
  g.fillStyle = wet ? 'rgba(40,34,30,0.35)' : 'rgba(80,60,40,0.28)';
  [70, 104, 152, 186].forEach((y) => g.fillRect(0, y, 512, 12));
  if (wet) { g.fillStyle = 'rgba(150,170,190,0.55)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(r() * 512, 60 + r() * 140, 30 + r() * 40, 8 + r() * 6, 0, 0, 7); g.fill(); } }
}, [12, 1]);

const Haie: React.FC<{ x0: number; x1: number; z: number; c: string; c2: string; seed?: number }> = ({ x0, x1, z, c, c2, seed = 1 }) => {
  const r = rand(seed);
  const bosses = useMemo(() => Array.from({ length: Math.round((x1 - x0) / 1.4) }, (_, i) => ({ x: x0 + 0.7 + i * 1.4, y: 1.05 + r() * 0.25, s: 0.55 + r() * 0.2 })), [x0, x1]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, 0.55, z]} castShadow receiveShadow><boxGeometry args={[x1 - x0, 1.1, 1.1]} /><meshStandardMaterial color={c} roughness={1} /></mesh>
      {bosses.map((b, i) => <mesh key={i} position={[b.x, b.y, z + (i % 2 ? 0.12 : -0.1)]} scale={[1.3, 0.7, 1]} castShadow><icosahedronGeometry args={[b.s, 1]} /><meshStandardMaterial color={i % 3 ? c : c2} roughness={1} flatShading /></mesh>)}
    </group>
  );
};

// Chaumière de pierre à toit de chaume, porte rouge, cheminée
const Chaumiere: React.FC<{ at: V3; ry?: number; fumee?: boolean }> = ({ at, ry = 0.3 }) => {
  const pierre = useMemo(() => canvasTex('loco-pierre', 256, 256, (g) => {
    g.fillStyle = '#C8BCA2'; g.fillRect(0, 0, 256, 256);
    const r = rand(9);
    for (let y = 0; y < 256; y += 22) for (let x = -(y % 44); x < 256; x += 40) { g.fillStyle = ['#D8CCB2', '#B8AC92', '#CEC2A8'][Math.floor(r() * 3)]; g.fillRect(x + 2, y + 2, 36, 18); }
  }, [2, 1]), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow><boxGeometry args={[7, 3, 4.4]} /><meshStandardMaterial map={pierre} roughness={0.95} /></mesh>
      {/* toit de chaume : prisme */}
      {[-1, 1].map((k) => (
        <mesh key={k} position={[0, 3.75, k * 1.15]} rotation={[k * 0.72, 0, 0]} castShadow>
          <boxGeometry args={[7.6, 0.35, 3.3]} />
          <meshStandardMaterial color="#B89A5A" roughness={1} flatShading />
        </mesh>
      ))}
      <mesh position={[2.4, 4.6, 0]} castShadow><boxGeometry args={[0.6, 1.6, 0.6]} /><meshStandardMaterial color="#9A8A72" roughness={0.9} /></mesh>
      <mesh position={[0.6, 0.95, 2.21]}><planeGeometry args={[0.9, 1.9]} /><meshStandardMaterial color="#9A2A22" roughness={0.6} /></mesh>
      {[-2.1, 2.1].map((x) => (
        <group key={x} position={[x, 1.6, 2.21]}>
          <mesh><planeGeometry args={[1.0, 0.9]} /><meshStandardMaterial color="#2A3446" roughness={0.2} /></mesh>
          <mesh position={[0, 0, 0.01]}><planeGeometry args={[0.06, 0.9]} /><meshStandardMaterial color="#F0EAD8" /></mesh>
          <mesh position={[0, 0, 0.01]}><planeGeometry args={[1.0, 0.06]} /><meshStandardMaterial color="#F0EAD8" /></mesh>
        </group>
      ))}
    </group>
  );
};

// Église de village au loin : nef et tour carrée à flèche
const Eglise: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 3, 0]}><boxGeometry args={[12, 6, 6]} /><meshStandardMaterial color="#B8B0A0" roughness={0.9} /></mesh>
    <mesh position={[0, 6.6, 0]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 1]}><boxGeometry args={[4.2, 4.2, 6]} /><meshStandardMaterial color="#6A6A72" roughness={0.9} /></mesh>
    <mesh position={[-7, 6, 0]}><boxGeometry args={[4, 12, 4]} /><meshStandardMaterial color="#ACA494" roughness={0.9} /></mesh>
    <mesh position={[-7, 15, 0]}><coneGeometry args={[2.8, 7, 4]} /><meshStandardMaterial color="#5A5A64" roughness={0.9} /></mesh>
  </group>
);

// Poteau indicateur blanc à deux bras
export const Poteau: React.FC<{ at: V3; ry?: number; a?: string; b?: string }> = ({ at, ry = 0, a = 'BRIGHTON 47', b = 'LONDON 5' }) => {
  const ta = textTex(`loco-pot-${a}`, 512, 96, '#F4F0E4', [{ text: a, size: Math.min(64, Math.floor(900 / a.length)), y: 52, color: '#1E1A16', weight: 900 }], '#1E1A16');
  const tb = textTex(`loco-pot-${b}`, 512, 96, '#F4F0E4', [{ text: b, size: Math.min(64, Math.floor(900 / b.length)), y: 52, color: '#1E1A16', weight: 900 }], '#1E1A16');
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[0.1, 2.4, 0.1]} /><meshStandardMaterial color="#F0ECE0" /></mesh>
      <mesh position={[0.5, 2.05, 0.06]}><planeGeometry args={[1.0, 0.19]} /><meshStandardMaterial map={ta} /></mesh>
      <mesh position={[-0.5, 1.75, 0.06]}><planeGeometry args={[1.0, 0.19]} /><meshStandardMaterial map={tb} /></mesh>
    </group>
  );
};

export const Route: React.FC<{ ambiance?: Ambiance; poteau?: boolean; children?: React.ReactNode }> = ({ ambiance = 'jour', poteau = false, children }) => {
  const route = useMemo(() => new THREE.MeshStandardMaterial({ map: routeTex(ambiance), roughness: ambiance === 'pluie' ? 0.45 : 1 }), [ambiance]);
  const herbe = useMemo(() => {
    const hiver = ambiance === 'hiver';
    const t = solTex(`loco-herbe-${hiver ? 'h' : 'e'}`, hiver ? '#8A9A7A' : '#6A9A48', hiver ? ['#A8B49A', '#C8D0C4', '#7A8A6A', '#98A488'] : ['#5E8E3E', '#78A852', '#5A8640', '#88B05E']).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(80, 60); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  }, [ambiance]);
  const sky = ambiance === 'jour' ? ['#3a78c8', '#8ebce8', '#eef0e0']
    : ambiance === 'matin' ? ['#4a6aa8', '#e8b080', '#ffe0b0']
      : ambiance === 'hiver' ? ['#6a7a90', '#a8b4c0', '#dcdcd8'] : ['#5a6270', '#8a929c', '#b8bcc0'];
  const gris = ambiance === 'hiver' || ambiance === 'pluie';
  const trees = useMemo(() => {
    const r = rand(29);
    return Array.from({ length: 16 }, (_, i) => ({ x: -70 + i * 9 + r() * 5, z: -12 - r() * 30, s: 0.8 + r() * 0.5, seed: i + 3 }));
  }, []);
  const hedge = gris ? ['#4A6A44', '#5A7A50'] : ['#3E7A34', '#4E8C3E'];
  return (
    <group>
      <Ciel top={sky[0]} mid={sky[1]} horizon={sky[2]} id={`loco-${ambiance}`} />
      <fog attach="fog" args={[sky[2], gris ? 30 : 60, gris ? 170 : 300]} />
      <hemisphereLight args={[gris ? '#c8ccd4' : ambiance === 'matin' ? '#ffd8b0' : '#fff4e0', '#4a5a3a', gris ? 1.0 : 0.85]} />
      <directionalLight position={ambiance === 'matin' ? [-14, 7, 10] : [9, 16, 10]} intensity={gris ? 1.2 : ambiance === 'matin' ? 2.4 : 2.7} color={ambiance === 'matin' ? '#ffc890' : gris ? '#e8ecf0' : '#fff2d8'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} shadow-bias={-0.0004} />
      {/* prés, collines douces */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -40]} material={herbe} receiveShadow><planeGeometry args={[500, 300]} /></mesh>
      {[[-90, -150, 40], [-10, -170, 55], [80, -150, 45], [150, -190, 60]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, -r * 0.72, z]} scale={[2.2, 1, 1]}><sphereGeometry args={[r, 24, 12]} /><meshStandardMaterial color={gris ? '#7A8C70' : '#6E9A50'} roughness={1} /></mesh>
      ))}
      {/* chaussée (surélevée de 1 cm) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={route} receiveShadow><planeGeometry args={[240, 4]} /></mesh>
      {/* haie derrière la route, avec une barrière ouverte */}
      <Haie x0={-60} x1={8} z={HAIE_Z} c={hedge[0]} c2={hedge[1]} seed={3} />
      <Haie x0={10.6} x1={70} z={HAIE_Z} c={hedge[0]} c2={hedge[1]} seed={5} />
      <group position={[9.3, 0, HAIE_Z]}>
        {[-1.25, 1.25].map((x) => <mesh key={x} position={[x, 0.65, 0]} castShadow><boxGeometry args={[0.16, 1.3, 0.16]} /><meshStandardMaterial color="#6A4A2E" /></mesh>)}
        <group position={[-1.2, 0, 0.05]} rotation={[0, -1.1, 0]}>
          {[0.3, 0.6, 0.9, 1.15].map((y) => <mesh key={y} position={[1.1, y, 0]}><boxGeometry args={[2.2, 0.08, 0.05]} /><meshStandardMaterial color="#8A6A48" /></mesh>)}
        </group>
      </group>
      <Chaumiere at={CHAUMIERE} />
      <Eglise at={[38, 0, -90]} s={1.2} />
      {trees.map((t, i) => <Arbre key={i} at={[t.x, 0, t.z]} s={t.s} seed={t.seed} />)}
      <Arbre at={[-6, 0, -6]} s={1.1} seed={41} />
      <Arbre at={[16, 0, -7]} s={1.0} seed={43} />
      {poteau && <Poteau at={POTEAU} />}
      {children}
    </group>
  );
};
