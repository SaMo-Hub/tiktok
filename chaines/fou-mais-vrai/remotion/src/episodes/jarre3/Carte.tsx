import React, { useMemo } from 'react';
import * as THREE from 'three';
import { floorTex, rand } from '../../three/textures';

// Carte en relief de la Chine des Han, posée sur une table : montagnes à l'ouest, plaine à l'est,
// fleuve Jaune, deux villes (Luoyang, la capitale ; Longxi, à l'ouest). Le séisme fait onduler
// des anneaux autour de Longxi ; une ligne relie les deux villes. Unités : mètres (table de 3 m).

export const LUOYANG: [number, number, number] = [0.7, 0.06, 0.15];
export const LONGXI: [number, number, number] = [-0.85, 0.12, -0.05];

const W = 3.2;
const D = 2.2;

// Relief : chaînes de montagnes à l'ouest (x < 0) et au nord, plaine à l'est
const height = (x: number, z: number) => {
  const west = Math.max(0, -x / (W / 2)) ** 1.4;
  const ridge = Math.sin(x * 7.3 + z * 4.1) * Math.sin(z * 6.7 - x * 2.3) * 0.5 + 0.5;
  const north = Math.max(0, -z / (D / 2) - 0.3) * 0.6;
  const noise = Math.sin(x * 23 + Math.cos(z * 19)) * 0.012 + Math.sin(z * 31 + x * 3) * 0.008;
  return 0.02 + west * ridge * 0.28 + north * ridge * 0.12 + noise;
};

const colorAt = (h: number, river: number) => {
  if (river < 0.035) return new THREE.Color('#5aa7c8');
  if (h > 0.22) return new THREE.Color('#f2f2ee');
  if (h > 0.12) return new THREE.Color('#8a7a5e');
  if (h > 0.06) return new THREE.Color('#7c9a52');
  return new THREE.Color('#9cbf62');
};

// Le fleuve Jaune : une courbe de l'ouest vers l'est (distance au fleuve calculée sur sa polyligne)
const RIVER = [[-1.6, -0.55], [-1.1, -0.2], [-0.6, -0.45], [-0.1, -0.15], [0.35, 0.05], [0.8, -0.1], [1.6, 0.2]];
const riverDist = (x: number, z: number) => {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, az] = RIVER[i];
    const [bx, bz] = RIVER[i + 1];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t));
  }
  return best;
};

export const heightAt = (x: number, z: number) => (riverDist(x, z) < 0.035 ? 0.015 : height(x, z));

const Ville: React.FC<{ at: [number, number, number]; s?: number; capital?: boolean }> = ({ at, s = 1, capital = false }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.12, 0.06, 0.12]} /><meshStandardMaterial color="#e8dcc4" /></mesh>
    <mesh position={[0, 0.085, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.1, 0.06, 4]} /><meshStandardMaterial color={capital ? '#b5302a' : '#2f4f6a'} /></mesh>
    {capital && <mesh position={[0, 0.14, 0]}><cylinderGeometry args={[0.004, 0.004, 0.12, 6]} /><meshStandardMaterial color="#2a1a12" /></mesh>}
  </group>
);

export const Carte: React.FC<{ frame: number; quake: number; line: number }> = ({ frame, quake, line }) => {
  const terrain = useMemo(() => {
    const g = new THREE.PlaneGeometry(W, D, 220, 150);
    g.rotateX(-Math.PI / 2);
    const pos = g.getAttribute('position');
    const colors: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const rd = riverDist(x, z);
      const h = rd < 0.035 ? 0.015 : height(x, z);
      pos.setY(i, h);
      const c = colorAt(h, rd);
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const table = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.35 }), []);
  const trees = useMemo(() => {
    const r = rand(12);
    return Array.from({ length: 120 }, () => {
      const x = (r() - 0.3) * W * 0.9, z = (r() - 0.5) * D * 0.9;
      return [x, heightAt(x, z), z] as [number, number, number];
    }).filter((p) => p[1] < 0.1 && p[1] > 0.02);
  }, []);
  // ligne pointillée de Luoyang vers Longxi (dessinée progressivement)
  const dashes = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = LUOYANG[0] + (LONGXI[0] - LUOYANG[0]) * t;
      const z = LUOYANG[2] + (LONGXI[2] - LUOYANG[2]) * t;
      out.push([x, heightAt(x, z) + 0.04 + Math.sin(t * Math.PI) * 0.12, z]);
    }
    return out;
  }, []);
  return (
    <group>
      <color attach="background" args={['#1a0e08']} />
      <hemisphereLight args={['#ffe0b0', '#2a1408', 0.5]} />
      <directionalLight position={[-2, 3, 1.5]} intensity={2.5} color="#ffe6c0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
      <pointLight position={[1.8, 0.8, -1.3]} intensity={3} color="#ffb04a" distance={5} decay={2} />
      <mesh position={[0, -0.06, 0]} material={table} receiveShadow><boxGeometry args={[W + 0.8, 0.1, D + 0.8]} /></mesh>
      <mesh geometry={terrain} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.85} flatShading /></mesh>
      {/* cadre de bois autour de la carte */}
      {[[0, D / 2 + 0.05, W + 0.2, 0.1], [0, -D / 2 - 0.05, W + 0.2, 0.1]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.03, z]}><boxGeometry args={[w, 0.08, d]} /><meshStandardMaterial color="#5a3418" /></mesh>)}
      {[[W / 2 + 0.05, 0], [-W / 2 - 0.05, 0]].map(([x, z], i) => <mesh key={`v${i}`} position={[x, 0.03, z]}><boxGeometry args={[0.1, 0.08, D + 0.2]} /><meshStandardMaterial color="#5a3418" /></mesh>)}
      {trees.map((p, i) => <mesh key={i} position={[p[0], p[1] + 0.02, p[2]]}><coneGeometry args={[0.018, 0.05, 6]} /><meshStandardMaterial color="#3f6a34" /></mesh>)}
      <Ville at={[LUOYANG[0], heightAt(LUOYANG[0], LUOYANG[2]), LUOYANG[2]]} s={1.3} capital />
      <Ville at={[LONGXI[0], heightAt(LONGXI[0], LONGXI[2]), LONGXI[2]]} />
      {/* séisme : anneaux qui s'élargissent autour de Longxi */}
      {quake > 0 && [0, 1, 2].map((i) => {
        const t = ((frame / 30 + i / 3) % 1);
        return (
          <mesh key={i} position={[LONGXI[0], heightAt(LONGXI[0], LONGXI[2]) + 0.05, LONGXI[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.05 + t * 0.4, 0.07 + t * 0.4, 48]} />
            <meshBasicMaterial color="#ff3a1a" transparent opacity={(1 - t) * Math.min(1, quake)} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        );
      })}
      {line > 0 && dashes.slice(0, Math.floor(dashes.length * Math.min(1, line))).map((p, i) => i % 2 ? null : <mesh key={`d${i}`} position={p}><sphereGeometry args={[0.014, 8, 6]} /><meshBasicMaterial color="#2a1408" /></mesh>)}
      {/* bougie et pinceau sur la table */}
      <group position={[1.85, 0, -1.3]}>
        <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.05, 0.05, 0.24, 12]} /><meshStandardMaterial color="#f2e6c8" /></mesh>
        <mesh position={[0, 0.3, 0]} scale={[1, 1.8, 1]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#fff0c0" emissive="#ffb347" emissiveIntensity={8} /></mesh>
      </group>
      <mesh position={[-1.9, 0.02, 1.25]} rotation={[0, 0.5, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.5, 8]} /><meshStandardMaterial color="#5a3418" /></mesh>
    </group>
  );
};
