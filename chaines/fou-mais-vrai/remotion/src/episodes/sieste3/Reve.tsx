import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { Ciel } from '../jarre3/Ville';
import { Fauteuil } from './objets';

// L'hypnagogie : le fauteuil d'Edison flotte dans un ciel violet, entouré d'idées en vrac
// (ampoules, engrenages, horloges, chiffres, clés) qui tournent autour de lui. `swirl` accélère
// le tourbillon (« les pensées partent dans tous les sens »), `images` fait apparaître des tableaux.
// Centre : fauteuil en (0 ; 0 ; 0), tourné vers +z.

type Obj = { kind: number; r: number; a: number; y: number; s: number; spin: number; tilt: number };

const KINDS = 5; // ampoule, engrenage, horloge, clé, étoile

// Petits tableaux qui surgissent (« des images arrivent toutes seules »)
const tableau = (i: number) => {
  const key = `reve-img-${i}`;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 320;
  const g = c.getContext('2d')!;
  const sky = ['#7ec8e8', '#2a2a6a', '#f2b36a', '#a8e0c0'][i];
  g.fillStyle = sky; g.fillRect(0, 0, 256, 320);
  g.fillStyle = ['#f5d33a', '#f4f1ea', '#c0302a', '#3f8a44'][i];
  if (i === 0) { g.beginPath(); g.arc(180, 80, 40, 0, 7); g.fill(); g.fillStyle = '#3f6fa8'; g.fillRect(0, 220, 256, 100); }
  if (i === 1) { g.beginPath(); g.arc(128, 120, 60, 0, 7); g.fill(); g.fillStyle = '#2a2a6a'; g.beginPath(); g.arc(150, 100, 56, 0, 7); g.fill(); }
  if (i === 2) { g.beginPath(); g.moveTo(40, 300); g.lineTo(128, 60); g.lineTo(216, 300); g.fill(); }
  if (i === 3) { for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(60 + k * 34, 250 - k * 30, 26, 14, 0.4, 0, 7); g.fill(); } }
  g.strokeStyle = '#c99a3a'; g.lineWidth = 22; g.strokeRect(11, 11, 234, 298);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  void key;
  return t;
};

export const Reve: React.FC<{ frame: number; swirl?: number; images?: number; dark?: number; chair?: boolean }> = ({ frame, swirl = 1, images = 0, dark = 0, chair = true }) => {
  const objs = useMemo(() => {
    const r = rand(77);
    return Array.from({ length: 90 }, (): Obj => ({ kind: Math.floor(r() * KINDS), r: 1.3 + r() * 3.2, a: r() * Math.PI * 2, y: -1.2 + r() * 3.8, s: 0.6 + r() * 0.8, spin: (r() - 0.5) * 0.12, tilt: r() * 3 }));
  }, []);
  const geos = useMemo(() => {
    const gear = new THREE.CylinderGeometry(0.12, 0.12, 0.04, 10);
    return [
      new THREE.SphereGeometry(0.09, 16, 12),
      gear,
      new THREE.CylinderGeometry(0.13, 0.13, 0.03, 24),
      new THREE.TorusGeometry(0.07, 0.02, 8, 16),
      new THREE.OctahedronGeometry(0.08),
    ];
  }, []);
  const mats = useMemo(() => [
    new THREE.MeshStandardMaterial({ color: '#fff3c8', emissive: '#ffcc55', emissiveIntensity: 2.4 }),
    new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 0.9, roughness: 0.3, emissive: '#5a3a10', emissiveIntensity: 0.4 }),
    new THREE.MeshStandardMaterial({ color: '#f4f1ea', emissive: '#a0a8ff', emissiveIntensity: 0.4 }),
    new THREE.MeshStandardMaterial({ color: '#e0b84a', metalness: 0.9, roughness: 0.25, emissive: '#6a4a10', emissiveIntensity: 0.4 }),
    new THREE.MeshStandardMaterial({ color: '#b8f0ff', emissive: '#7ad8ff', emissiveIntensity: 2 }),
  ], []);
  const t = frame / 30;
  const sets = useMemo(() => {
    const out: THREE.Matrix4[][] = Array.from({ length: KINDS }, () => []);
    for (const o of objs) {
      const a = o.a + t * (0.12 + 0.5 / o.r) * swirl;
      const p = new THREE.Vector3(Math.cos(a) * o.r, o.y + Math.sin(t * 0.8 + o.a) * 0.15, Math.sin(a) * o.r);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.tilt + t * o.spin * 10 * swirl, a, o.tilt * 0.5));
      out[o.kind].push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(o.s, o.s, o.s)));
    }
    return out;
  }, [objs, t, swirl]);
  // chiffres et lettres flottants
  const glyphs = useMemo(() => ['7', '3', '?', '9', '1', '!', 'E', '4'].map((g, i) => ({ g, tex: textTex(`reve-g-${g}`, 128, 128, 'rgba(0,0,0,0)', [{ text: g, size: 110, y: 68, color: '#f4f1ea' }]), a: i * 0.8, r: 1.8 + (i % 3) * 0.7, y: 0.4 + (i % 4) * 0.6 })), []);
  const imgs = useMemo(() => [0, 1, 2, 3].map(tableau), []);
  const bg = dark > 0 ? ['#05030f', '#0c0824', '#140c30'] : ['#1a0f3a', '#3a1f6a', '#6a3a8a'];
  return (
    <group>
      <Ciel top={bg[0]} mid={bg[1]} horizon={bg[2]} id={`reve-${dark > 0 ? 'n' : 'j'}`} />
      <fog attach="fog" args={[bg[1], 6, 18]} />
      <hemisphereLight args={['#b8a0ff', '#2a1050', 0.6 * (1 - dark * 0.6)]} />
      <pointLight position={[2, 2.5, 2]} intensity={6 * (1 - dark * 0.7)} distance={10} decay={2} color="#ffd88a" />
      <pointLight position={[-2.5, 1, -1]} intensity={5} distance={10} decay={2} color="#7a6aff" />
      {geos.map((g, i) => <Instanced key={i} geo={g} mat={mats[i]} mats={sets[i]} />)}
      {glyphs.map((g, i) => {
        const a = g.a - t * 0.35 * swirl;
        return (
          <mesh key={i} position={[Math.cos(a) * g.r, g.y + Math.sin(t + i) * 0.1, Math.sin(a) * g.r]} rotation={[0, -a + Math.PI / 2, 0]}>
            <planeGeometry args={[0.45, 0.45]} />
            <meshBasicMaterial map={g.tex} transparent depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      {imgs.map((tex, i) => {
        const k = Math.max(0, Math.min(1, images * 4 - i));
        if (k <= 0) return null;
        const pos: [number, number, number][] = [[-1.05, 1.85, 0.9], [1.1, 1.7, 0.7], [-0.9, 0.55, 1.3], [1.0, 0.45, 1.25]];
        return (
          <mesh key={i} position={pos[i]} rotation={[0, (i % 2 ? -0.35 : 0.35), (i % 2 ? 0.08 : -0.08)]} scale={k * (1 + Math.sin(t * 2 + i) * 0.03)}>
            <planeGeometry args={[0.42, 0.52]} />
            <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      {chair && <group position={[0, Math.sin(t * 0.9) * 0.05, 0]}><Fauteuil at={[0, 0, 0]} /></group>}
      {/* nuage sous le fauteuil */}
      {chair && [[-0.5, 0], [0.4, 0.1], [0, 0.4], [0.2, -0.4], [-0.3, -0.3]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.15, z]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.45, 18, 12]} /><meshStandardMaterial color="#e8e0ff" emissive="#8a7aff" emissiveIntensity={0.35} roughness={1} /></mesh>
      ))}
    </group>
  );
};
