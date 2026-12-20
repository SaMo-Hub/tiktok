import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import type { V3 } from '../../three/acting';

// Objets de l'épisode 9 (Victor Lustig, 1925). Unités : mètres.

// ---------- la tour Eiffel (vraie échelle : 1 unité = 1 m ; `s` pour une maquette)
// Une coque à quatre faces dont la largeur suit le profil de la tour ; chaque face porte une texture
// ajourée (treillis des piliers, grand arc, frises des étages), transparente entre les piliers.
export const TOUR_H = 276;
const PROFIL: [number, number][] = [[0, 62], [20, 52], [40, 43], [57, 37], [85, 28], [115, 20], [150, 14], [200, 9], [240, 6], [276, 4]];
export const demiLargeur = (y: number) => {
  for (let i = 1; i < PROFIL.length; i++) {
    const [y0, w0] = PROFIL[i - 1], [y1, w1] = PROFIL[i];
    if (y <= y1) return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0);
  }
  return 4;
};
// largeur d'un pilier (m) à la hauteur y
const pilier = (y: number) => (y < 115 ? 15 - (y / 115) * 5 : 99);

let tourTexCache: THREE.CanvasTexture | null = null;
const tourTex = () => {
  if (tourTexCache) return tourTexCache;
  const W = 512, H = 2048;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const yOf = (py: number) => (1 - py / H) * TOUR_H; // py = 0 en haut de la texture
  // piliers et étages pleins
  g.fillStyle = '#ffffff';
  for (let py = 0; py < H; py += 2) {
    const y = yOf(py);
    const w = demiLargeur(y);
    const frac = Math.min(1, pilier(y) / w);
    const band = (y > 50 && y < 58) || (y > 110 && y < 117) || y > 117;
    if (band) { g.fillRect(0, py, W, 2); continue; }
    const px = frac * (W / 2);
    g.fillRect(0, py, px, 2);
    g.fillRect(W - px, py, px, 2);
  }
  // grand arc décoratif entre les piliers (sommet à 39 m)
  g.strokeStyle = '#ffffff';
  g.lineWidth = 26;
  g.beginPath();
  for (let i = 0; i <= 60; i++) {
    const a = Math.PI * (i / 60);
    const u = Math.cos(a) * 0.78; // -0,78 → 0,78 en largeur relative
    const y = 8 + Math.sin(a) * 31;
    const px = ((u + 1) / 2) * W, py = (1 - y / TOUR_H) * H;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
  // treillis : on perce des losanges dans le plein
  g.globalCompositeOperation = 'destination-out';
  const cell = 22;
  for (let py = 0; py < H; py += cell) {
    for (let px = (py / cell) % 2 ? cell / 2 : 0; px < W; px += cell) {
      g.beginPath();
      g.moveTo(px, py + 3); g.lineTo(px + cell / 2 - 4, py + cell / 2); g.lineTo(px, py + cell - 3); g.lineTo(px - cell / 2 + 4, py + cell / 2);
      g.closePath(); g.fill();
    }
  }
  // arêtes pleines (montants) par-dessus le treillis
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H);
  for (let py = 0; py < H; py += 2) {
    const y = yOf(py);
    if (y > 117) { g.fillRect(W / 2 - 4, py, 8, 2); continue; }
    const w = demiLargeur(y);
    const px = Math.min(1, pilier(y) / w) * (W / 2);
    if (!((y > 50 && y < 58) || (y > 110 && y < 117))) { g.fillRect(px - 8, py, 8, 2); g.fillRect(W - px, py, 8, 2); }
  }
  // frises des étages
  for (const [a, b] of [[50, 58], [110, 117]]) {
    const p0 = (1 - b / TOUR_H) * H, p1 = (1 - a / TOUR_H) * H;
    g.fillRect(0, p0, W, 8); g.fillRect(0, p1 - 8, W, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  tourTexCache = t;
  return t;
};

const tourGeo = () => {
  const rows = 80;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let k = 0; k < 4; k++) {
    const base = pos.length / 3;
    const a = (k * Math.PI) / 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let r = 0; r <= rows; r++) {
      const y = (r / rows) * TOUR_H;
      const w = demiLargeur(y);
      for (const u of [-1, 1]) {
        const x = u * w, z = w;
        pos.push(x * ca + z * sa, y, -x * sa + z * ca);
        uv.push((u + 1) / 2, r / rows);
      }
    }
    for (let r = 0; r < rows; r++) {
      const i = base + r * 2;
      idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

// Étage en anneau (ouvert au centre, comme les vrais étages vus d'en dessous)
const Anneau: React.FC<{ y: number; w: number; e: number; h: number; mat: THREE.Material; shadow: boolean }> = ({ y, w, e, h, mat, shadow }) => (
  <>
    {[0, 1, 2, 3].map((k) => {
      const a = (k * Math.PI) / 2;
      return (
        <mesh key={k} position={[Math.sin(a) * (w - e / 2), y, Math.cos(a) * (w - e / 2)]} rotation={[0, a, 0]} material={mat} castShadow={shadow}>
          <boxGeometry args={[w * 2, h, e]} />
        </mesh>
      );
    })}
  </>
);

export const TOUR_BRUN = '#7a5236';
export const TourEiffel: React.FC<{ at: V3; s?: number; ry?: number; color?: string; lights?: number; shadow?: boolean }> = ({ at, s = 1, ry = 0, color = TOUR_BRUN, lights = 0, shadow = true }) => {
  const geo = useMemo(tourGeo, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tourTex(), alphaTest: 0.5, side: THREE.DoubleSide, color, roughness: 0.75, metalness: 0.1, emissive: '#ffb050', emissiveIntensity: 0 }), [color]);
  mat.emissiveIntensity = lights;
  const solid = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.7 }), [color]);
  const w1 = demiLargeur(57), w2 = demiLargeur(115), w3 = demiLargeur(270);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={geo} material={mat} castShadow={shadow} />
      {/* étages */}
      <Anneau y={57} w={w1 + 3} e={12} h={3} mat={solid} shadow={shadow} />
      <Anneau y={115.5} w={w2 + 2} e={8} h={2.5} mat={solid} shadow={shadow} />
      <mesh position={[0, 272, 0]} material={solid}><boxGeometry args={[w3 * 2 + 3, 8, w3 * 2 + 3]} /></mesh>
      <mesh position={[0, 280, 0]} material={solid}><cylinderGeometry args={[2.5, 3.5, 6, 12]} /></mesh>
      <mesh position={[0, 292, 0]} material={solid}><cylinderGeometry args={[0.5, 1, 20, 8]} /></mesh>
    </group>
  );
};

// ---------- papier à en-tête du ministère (faux)
export const enteteTex = (tampon = false) => textTex(`entete-${tampon}`, 720, 1000, '#f6f1e2', [
  { text: 'RÉPUBLIQUE FRANÇAISE', size: 34, y: 70, color: '#2a2a3a', weight: 800, font: 'Georgia, serif' },
  { text: 'MINISTÈRE DES POSTES', size: 50, y: 150, color: '#1a2a5a', weight: 900, font: 'Georgia, serif' },
  { text: 'ET TÉLÉGRAPHES', size: 50, y: 210, color: '#1a2a5a', weight: 900, font: 'Georgia, serif' },
  { text: '———————————', size: 30, y: 260, color: '#8a2a2a', weight: 400 },
  { text: 'CONFIDENTIEL', size: 46, y: 340, color: '#8a2a2a', weight: 900, font: 'Georgia, serif' },
  ...[430, 490, 550, 610, 670, 730].map((y) => ({ text: '~~~~~~~~~~~~~~~~~~~~~~~~', size: 30, y, color: '#6a6a7a', weight: 400 })),
  ...(tampon ? [{ text: '✦ OFFICIEL ✦', size: 64, y: 870, color: '#b0322a', weight: 900, font: 'Georgia, serif' }] : [{ text: 'Le directeur adjoint', size: 34, y: 880, color: '#2a2a3a', weight: 700, font: 'Georgia, serif' }]),
], '#1a2a5a');

export const Lettre: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; tampon?: boolean }> = ({ at, rot = [-Math.PI / 2, 0, 0], s = 1, tampon = false }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: enteteTex(tampon), roughness: 0.85, side: THREE.DoubleSide }), [tampon]);
  return <mesh position={at} rotation={rot} scale={s} material={m} receiveShadow castShadow><planeGeometry args={[0.21, 0.29]} /></mesh>;
};

// Tampon encreur (manche bois, semelle)
export const Tampon: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.015, 0]}><boxGeometry args={[0.09, 0.03, 0.06]} /><meshStandardMaterial color="#2a2a2a" roughness={0.6} /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.012, 0.014, 0.05, 12]} /><meshStandardMaterial color="#7a4a22" roughness={0.5} /></mesh>
    <mesh position={[0, 0.09, 0]}><sphereGeometry args={[0.025, 16, 12]} /><meshStandardMaterial color="#7a4a22" roughness={0.5} /></mesh>
  </group>
);

// Valise de cuir
export const Valise: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.2, 0]} castShadow><boxGeometry args={[0.6, 0.4, 0.18]} /><meshStandardMaterial color="#7a4a26" roughness={0.6} /></mesh>
    {[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 0.2, 0]}><boxGeometry args={[0.04, 0.41, 0.185]} /><meshStandardMaterial color="#4a2a16" roughness={0.6} /></mesh>)}
    <mesh position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.06, 0.012, 8, 16, Math.PI]} /><meshStandardMaterial color="#3a2010" /></mesh>
  </group>
);

// Enveloppe kraft (le pot-de-vin), un peu gonflée
export const Enveloppe: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: textTex('enveloppe', 512, 256, '#c8a46a', [{ text: '✉', size: 120, y: 128, color: '#8a6a3a' }]), roughness: 0.8 }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={m} castShadow><boxGeometry args={[0.24, 0.025, 0.12]} /></mesh>
    </group>
  );
};

// Livre (couverture texturée)
export const LivreCouv: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({
    map: textTex('livre-johnson', 600, 900, '#c83a2a', [
      { text: 'THE MAN', size: 92, y: 150, color: '#f6f1e2', weight: 900, font: 'Georgia, serif' },
      { text: 'WHO SOLD', size: 92, y: 260, color: '#f6f1e2', weight: 900, font: 'Georgia, serif' },
      { text: 'THE EIFFEL', size: 88, y: 370, color: '#f6f1e2', weight: 900, font: 'Georgia, serif' },
      { text: 'TOWER', size: 92, y: 480, color: '#f6f1e2', weight: 900, font: 'Georgia, serif' },
      { text: 'James F. Johnson', size: 50, y: 700, color: '#1a1a1a', weight: 800, font: 'Georgia, serif' },
      { text: '1961', size: 50, y: 790, color: '#1a1a1a', weight: 800, font: 'Georgia, serif' },
    ], '#1a1a1a'), roughness: 0.6,
  }), []);
  const side = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f0e8d4', roughness: 0.9 }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={side} castShadow><boxGeometry args={[0.16, 0.24, 0.03]} /></mesh>
      <mesh position={[0, 0, 0.0152]} material={m}><planeGeometry args={[0.162, 0.242]} /></mesh>
    </group>
  );
};

// Lustre à pampilles
export const Lustre: React.FC<{ at: V3; s?: number; power?: number }> = ({ at, s = 1, power = 1 }) => {
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d8aa48', metalness: 0.9, roughness: 0.25 }), []);
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false }), []);
  const crys = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f4f8ff', metalness: 0.2, roughness: 0.05, emissive: '#ffe0a0', emissiveIntensity: 0.4 }), []);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 0.35, 0]} material={brass}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /></mesh>
      <mesh material={brass} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.45, 0.025, 8, 40]} /></mesh>
      <mesh position={[0, -0.18, 0]} material={brass} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.02, 8, 32]} /></mesh>
      <mesh position={[0, -0.3, 0]} material={crys}><sphereGeometry args={[0.08, 16, 12]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <group key={i}>
            <mesh position={[Math.cos(a) * 0.45, 0.07, Math.sin(a) * 0.45]} material={bulb}><sphereGeometry args={[0.035, 10, 8]} /></mesh>
            <mesh position={[Math.cos(a) * 0.45, -0.1, Math.sin(a) * 0.45]} material={crys}><octahedronGeometry args={[0.03]} /></mesh>
            <mesh position={[Math.cos(a + 0.3) * 0.28, -0.26, Math.sin(a + 0.3) * 0.28]} material={crys}><octahedronGeometry args={[0.025]} /></mesh>
          </group>
        );
      })}
      <pointLight position={[0, -0.15, 0]} intensity={9 * power} distance={9} decay={2} color="#ffd8a0" />
    </group>
  );
};

// Fauteuil Louis XV : bois doré, velours
export const Siege: React.FC<{ at: V3; ry?: number; velours?: string }> = ({ at, ry = 0, velours = '#8a2a2e' }) => {
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a048', metalness: 0.6, roughness: 0.35 }), []);
  const vel = useMemo(() => new THREE.MeshStandardMaterial({ color: velours, roughness: 0.9 }), [velours]);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.46, 0]} material={vel} castShadow receiveShadow><boxGeometry args={[0.5, 0.08, 0.46]} /></mesh>
      <mesh position={[0, 0.85, -0.22]} material={vel} castShadow><boxGeometry args={[0.46, 0.7, 0.06]} /></mesh>
      <mesh position={[0, 1.22, -0.22]} material={gold} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.5, 8]} /></mesh>
      {[[-0.22, 0.2], [0.22, 0.2], [-0.22, -0.2], [0.22, -0.2]].map(([x, z], i) => (
        <mesh key={i} material={gold} position={[x, 0.21, z]} castShadow><cylinderGeometry args={[0.022, 0.014, 0.42, 8]} /></mesh>
      ))}
    </group>
  );
};
