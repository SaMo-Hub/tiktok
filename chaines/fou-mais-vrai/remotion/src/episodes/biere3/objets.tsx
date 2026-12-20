import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 31 (la vague de bière de Londres, 1814).
// - Mot : le petit mot de l'employé (feuille manuscrite, face vers +z). `hl` 0 → 1 surligne « À réparer plus tard » ;
//   `tampon` 0 → 1 : tampon rouge « ACTE DE DIEU » qui s'abat.
// - Chope : chope d'étain ; Gravats : tas de briques et de poutres ; EnseignePub : enseigne pendue (TAVISTOCK ARMS) ;
//   Vitre : fenêtre à petits carreaux sur pied qui se brise (`casse` 0 → 1) ; Ballon de foot ; Tasse.

export const Mot: React.FC<{ at: V3; rot?: V3; s?: number; hl?: number; tampon?: number }> = ({ at, rot = [0, 0, 0], s = 1, hl = 0, tampon = 0 }) => {
  const q = Math.round(hl * 10) / 10;
  const tex = useMemo(() => canvasTex(`biere-mot-${q}`, 640, 800, (g) => {
    g.fillStyle = '#EFE4C8'; g.fillRect(0, 0, 640, 800);
    const r = rand(3);
    g.fillStyle = 'rgba(150,120,70,0.15)';
    for (let i = 0; i < 40; i++) g.fillRect(r() * 640, r() * 800, 30 + r() * 60, 3);
    g.strokeStyle = 'rgba(120,140,180,0.35)'; g.lineWidth = 2;
    for (let y = 150; y < 760; y += 70) { g.beginPath(); g.moveTo(40, y); g.lineTo(600, y); g.stroke(); }
    if (q > 0) { g.fillStyle = 'rgba(255,220,60,0.75)'; g.fillRect(40, 410, 540 * q, 76); }
    g.fillStyle = '#1e2a4a'; g.textAlign = 'left';
    g.font = 'italic 700 58px Georgia, serif';
    g.fillText('Monsieur Young,', 50, 130);
    g.fillText('un cerceau', 50, 270);
    g.fillText('de la cuve a glissé.', 50, 340);
    g.font = 'italic 900 64px Georgia, serif';
    g.fillText('À réparer plus tard.', 46, 470);
    g.font = 'italic 700 54px Georgia, serif';
    g.fillText('— G. Crick', 300, 640);
  }), [q]);
  const stamp = useMemo(() => canvasTex('biere-tampon-dieu2', 512, 200, (g) => {
    g.clearRect(0, 0, 512, 200);
    g.strokeStyle = '#C8262A'; g.lineWidth = 14; g.strokeRect(14, 14, 484, 172);
    g.fillStyle = '#C8262A'; g.textAlign = 'center';
    let fs = 86; g.font = `900 ${fs}px sans-serif`;
    while (fs > 30 && g.measureText('ACTE DE DIEU').width > 430) { fs -= 2; g.font = `900 ${fs}px sans-serif`; }
    g.fillText('ACTE DE DIEU', 256, 100 + fs * 0.36);
  }), []);
  const ts = tampon > 0 ? 1 + (1 - Math.min(1, tampon)) * 1.5 : 0;
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><planeGeometry args={[0.32, 0.4]} /><meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {tampon > 0 && (
        <mesh position={[0.0, -0.125, 0.004]} rotation={[0, 0, 0.12]} scale={ts}>
          <planeGeometry args={[0.27, 0.105]} />
          <meshBasicMaterial map={stamp} transparent opacity={Math.min(1, tampon * 1.5)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

export const Chope: React.FC<{ at: V3; rot?: V3; s?: number; pleine?: boolean }> = ({ at, rot = [0, 0, 0], s = 1, pleine = false }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.07, 0]} castShadow><cylinderGeometry args={[0.05, 0.055, 0.14, 16, 1, true]} /><meshStandardMaterial color="#9a9ea4" metalness={0.7} roughness={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.003, 0]}><cylinderGeometry args={[0.055, 0.055, 0.006, 16]} /><meshStandardMaterial color="#8a8e94" metalness={0.7} roughness={0.35} /></mesh>
    <mesh position={[0.065, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.035, 0.01, 6, 12, Math.PI]} /><meshStandardMaterial color="#9a9ea4" metalness={0.7} roughness={0.35} /></mesh>
    {pleine && <mesh position={[0, 0.135, 0]}><cylinderGeometry args={[0.048, 0.048, 0.02, 16]} /><meshStandardMaterial color="#efe2c0" roughness={0.9} /></mesh>}
  </group>
);

export const Gravats: React.FC<{ at: V3; s?: number; seed?: number; n?: number }> = ({ at, s = 1, seed = 5, n = 40 }) => {
  const items = useMemo(() => {
    const r = rand(seed);
    return Array.from({ length: n }, () => {
      const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * 1.6;
      return { p: [Math.cos(a) * d, Math.max(0.08, (1.6 - d) * 0.55 * r() + 0.1), Math.sin(a) * d] as V3, rot: [r() * 3, r() * 3, r() * 3] as V3, poutre: r() < 0.15, c: r() };
    });
  }, [seed, n]);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 0.2, 0]} scale={[1.8, 0.45, 1.5]} castShadow receiveShadow><sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#6a4a3a" roughness={1} flatShading /></mesh>
      {items.map((it, i) => (
        <mesh key={i} position={it.p} rotation={it.rot} castShadow>
          {it.poutre ? <boxGeometry args={[1.6, 0.14, 0.14]} /> : <boxGeometry args={[0.24, 0.08, 0.12]} />}
          <meshStandardMaterial color={it.poutre ? '#4a3220' : it.c < 0.5 ? '#9a4a32' : '#7a3a2a'} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

export const EnseignePub: React.FC<{ at: V3; ry?: number; f?: number; text?: string }> = ({ at, ry = 0, f = 0, text = 'TAVISTOCK ARMS' }) => {
  const tex = useMemo(() => canvasTex(`biere-pub-${text}`, 512, 384, (g) => {
    g.fillStyle = '#1e3a2a'; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = '#C8A048'; g.lineWidth = 16; g.strokeRect(12, 12, 488, 360);
    g.fillStyle = '#E8D8A8'; g.textAlign = 'center';
    const words = text.split(' ');
    g.font = '900 84px serif';
    words.forEach((w, k) => g.fillText(w, 256, 170 + k * 110 - (words.length - 1) * 30));
  }), [text]);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.05, 0.6]}><boxGeometry args={[0.06, 0.06, 1.3]} /><meshStandardMaterial color="#1a1a1e" metalness={0.6} /></mesh>
      <group position={[0, 0, 1.0]} rotation={[0.08 * Math.sin(f / 18), 0, 0]}>
        <mesh position={[0, -0.55, 0]} rotation={[0, Math.PI / 2, 0]} castShadow><boxGeometry args={[0.9, 0.7, 0.05]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
      </group>
    </group>
  );
};

// Fenêtre à petits carreaux sur pied (analogie du ballon) : face vers +z ; `casse` 0 → 1 : le carreau central éclate
export const Vitre: React.FC<{ at: V3; ry?: number; casse?: number }> = ({ at, ry = 0, casse = 0 }) => {
  const shards = useMemo(() => { const r = rand(8); return Array.from({ length: 14 }, () => ({ v: [(r() - 0.5) * 2, r() * 1.2, -0.5 - r()] as V3, rot: r() * 6, s: 0.06 + r() * 0.08 })); }, []);
  const bois = '#F2EEE6';
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {/* mur de brique autour */}
      <mesh position={[0, 1.3, -0.06]} castShadow receiveShadow><boxGeometry args={[2.0, 2.6, 0.1]} /><meshStandardMaterial color="#a8583e" roughness={0.9} /></mesh>
      <mesh position={[0, 1.45, -0.005]}><planeGeometry args={[1.0, 1.2]} /><meshStandardMaterial color="#1e2a3a" roughness={0.6} /></mesh>
      {[0, 1, 2, 3].map((k) => {
        const x = k % 2 ? 0.24 : -0.24, y = 1.45 + (k < 2 ? 0.29 : -0.29);
        const broken = k === 1 && casse > 0;
        return !broken ? <mesh key={k} position={[x, y, 0.01]}><planeGeometry args={[0.44, 0.54]} /><meshStandardMaterial color="#bfe0f4" roughness={0.05} metalness={0.3} transparent opacity={0.7} /></mesh> : null;
      })}
      {[[0, 1.45, 1.04, 0.06], [0, 1.45, 0.06, 1.24], [-0.5, 1.45, 0.06, 1.24], [0.5, 1.45, 0.06, 1.24], [0, 2.06, 1.04, 0.06], [0, 0.84, 1.04, 0.06]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.03]}><boxGeometry args={[w, h, 0.05]} /><meshStandardMaterial color={bois} roughness={0.6} /></mesh>
      ))}
      {casse > 0 && casse < 1 && shards.map((s, i) => (
        <mesh key={i} position={[0.24 + s.v[0] * casse * 0.8, 1.74 + s.v[1] * casse * 0.6 - casse * casse * 1.6, 0.05 - s.v[2] * casse * 0.9]} rotation={[s.rot * casse * 3, s.rot, s.rot * casse * 2]}>
          <circleGeometry args={[s.s, 3]} /><meshStandardMaterial color="#d8f0ff" side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
};

export const Ballon: React.FC<{ at: V3; r?: number; spin?: number }> = ({ at, r = 0.11, spin = 0 }) => {
  const tex = useMemo(() => canvasTex('biere-ballon', 256, 128, (g) => {
    g.fillStyle = '#F4F2EE'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#1e1e22';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { g.beginPath(); const x = i * 44 + (j % 2) * 22 + 10, y = j * 44 + 20; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); } g.fill(); }
  }), []);
  return <mesh position={at} rotation={[spin, spin * 0.7, 0]} castShadow><sphereGeometry args={[r, 24, 16]} /><meshStandardMaterial map={tex} roughness={0.5} /></mesh>;
};

export const Tasse: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.045, 0.035, 0.07, 16, 1, true]} /><meshStandardMaterial color="#f4f0ea" roughness={0.3} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.05, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.02, 0.006, 6, 10]} /><meshStandardMaterial color="#f4f0ea" /></mesh>
    <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.03, 0.075, 20]} /><meshStandardMaterial color="#f4f0ea" side={THREE.DoubleSide} /></mesh>
  </group>
);
