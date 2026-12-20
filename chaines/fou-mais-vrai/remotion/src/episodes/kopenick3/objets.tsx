import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';

// Objets de l'épisode 26 (le capitaine de Köpenick). Unités : mètres.

const BRONZE = () => new THREE.MeshStandardMaterial({ color: '#7a5a34', metalness: 0.75, roughness: 0.38 });

// Statue de bronze du capitaine (volumes simples) : bottes, manteau, bras le long du corps, casquette, sabre ; pieds en `at`
export const Statue: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const m = useMemo(BRONZE, []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {[-0.11, 0.11].map((x) => <mesh key={x} position={[x, 0.3, 0]} material={m} castShadow><cylinderGeometry args={[0.08, 0.09, 0.6, 10]} /></mesh>)}
      <mesh position={[0, 0.95, 0]} material={m} castShadow><cylinderGeometry args={[0.2, 0.3, 0.9, 14]} /></mesh>
      <mesh position={[0, 1.42, 0]} material={m} castShadow><sphereGeometry args={[0.22, 16, 12]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.25, 1.05, 0.02]} rotation={[0, 0, k * 0.12]} material={m} castShadow><capsuleGeometry args={[0.06, 0.5, 4, 8]} /></mesh>)}
      <mesh position={[0, 1.66, 0]} material={m} castShadow><sphereGeometry args={[0.17, 16, 12]} /></mesh>
      <mesh position={[0, 1.79, 0]} material={m} castShadow><cylinderGeometry args={[0.19, 0.17, 0.1, 16]} /></mesh>
      <mesh position={[0, 1.75, 0.15]} rotation={[0.35, 0, 0]} material={m}><boxGeometry args={[0.22, 0.02, 0.1]} /></mesh>
      <mesh position={[0, 1.6, 0.16]} material={m}><boxGeometry args={[0.2, 0.05, 0.04]} /></mesh>
      <mesh position={[0.3, 0.6, 0.05]} rotation={[0, 0, -0.15]} material={m} castShadow><cylinderGeometry args={[0.02, 0.02, 0.8, 6]} /></mesh>
    </group>
  );
};

// Feuille de papier (reçu, passeport, avis) : texture de texte sur un plan
export const Feuille: React.FC<{ at: V3; rot?: V3; s?: number; kind: 'recu' | 'passeport' | 'grace' }> = ({ at, rot = [0, 0, 0], s = 1, kind }) => {
  const map = useMemo(() => {
    if (kind === 'recu') return textTex('recu-malzahn', 512, 640, '#f4ecd4', [
      { text: 'QUITTUNG', size: 64, y: 80, color: '#2a1a14', weight: 900, font: 'Georgia, serif' },
      { text: 'reçu', size: 34, y: 130, color: '#5a4a3a', weight: 600 },
      { text: '4 000 M', size: 96, y: 260, color: '#1a1a1a', weight: 900 },
      { text: '~~~~~~~~~~~~~~', size: 30, y: 340, color: '#7a6a5a', weight: 400 },
      { text: 'signé :', size: 34, y: 440, color: '#5a4a3a', weight: 600 },
      { text: 'von Malzahn', size: 62, y: 520, color: '#1a2a6a', weight: 700, font: 'Georgia, serif' },
    ], '#7a5a3a');
    if (kind === 'passeport') return textTex('passeport-1906', 512, 640, '#7a2a2a', [
      { text: 'REISEPASS', size: 70, y: 120, color: '#e8c860', weight: 900, font: 'Georgia, serif' },
      { text: '✠', size: 200, y: 360, color: '#e8c860', weight: 900 },
      { text: 'passeport', size: 44, y: 560, color: '#e8c860', weight: 700 },
    ], '#e8c860');
    return textTex('grace-1908', 512, 640, '#f4ecd4', [
      { text: 'GRÂCE', size: 100, y: 120, color: '#7a1a1a', weight: 900, font: 'Georgia, serif' },
      { text: 'impériale', size: 50, y: 200, color: '#3a2a1a', weight: 700 },
      { text: '16 août 1908', size: 48, y: 330, color: '#1a1a1a', weight: 700 },
      { text: 'Wilhelm II', size: 64, y: 520, color: '#1a2a6a', weight: 700, font: 'Georgia, serif' },
    ], '#7a1a1a');
  }, [kind]);
  return (
    <mesh position={at} rotation={rot} scale={s} castShadow>
      <planeGeometry args={[0.32, 0.4]} />
      <meshStandardMaterial map={map} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
};

// Pièces d'uniforme d'occasion (casquette, vareuse, sabre), avec étiquette de prix
const Prix: React.FC<{ at: V3; text: string }> = ({ at, text }) => {
  const map = useMemo(() => textTex(`prix-${text}`, 256, 128, '#f4ecd4', [{ text, size: 64, y: 70, color: '#7a1a1a', weight: 900 }], '#3a2a1a'), [text]);
  return <mesh position={at}><planeGeometry args={[0.3, 0.15]} /><meshStandardMaterial map={map} roughness={0.8} side={THREE.DoubleSide} /></mesh>;
};
export const Kepi: React.FC<{ at: V3; rot?: V3; s?: number; prix?: string }> = ({ at, rot = [0, 0, 0], s = 1, prix }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh castShadow><cylinderGeometry args={[0.15, 0.13, 0.1, 20]} /><meshStandardMaterial color="#1E2A4A" roughness={0.7} /></mesh>
    <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.132, 0.132, 0.04, 20]} /><meshStandardMaterial color="#B02424" roughness={0.7} /></mesh>
    <mesh position={[0, -0.05, 0.13]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.2, 0.015, 0.09]} /><meshStandardMaterial color="#141414" roughness={0.3} /></mesh>
    {prix && <Prix at={[0.2, 0.05, 0.05]} text={prix} />}
  </group>
);
export const Vareuse: React.FC<{ at: V3; rot?: V3; s?: number; prix?: string; plie?: boolean }> = ({ at, rot = [0, 0, 0], s = 1, prix, plie = false }) => (
  <group position={at} rotation={rot} scale={s}>
    {plie ? (
      <mesh castShadow><boxGeometry args={[0.6, 0.12, 0.45]} /><meshStandardMaterial color="#1E2A4A" roughness={0.8} /></mesh>
    ) : (
      <group>
        <mesh castShadow><boxGeometry args={[0.46, 0.62, 0.12]} /><meshStandardMaterial color="#1E2A4A" roughness={0.8} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} position={[k * 0.3, 0.05, 0]} rotation={[0, 0, k * 0.35]} castShadow><boxGeometry args={[0.13, 0.55, 0.11]} /><meshStandardMaterial color="#1E2A4A" roughness={0.8} /></mesh>)}
        <mesh position={[0, 0.29, 0.065]}><boxGeometry args={[0.46, 0.06, 0.01]} /><meshStandardMaterial color="#B02424" /></mesh>
        {[0.15, 0.03, -0.09].flatMap((y) => [-0.07, 0.07].map((x) => <mesh key={`${x}${y}`} position={[x, y, 0.07]}><sphereGeometry args={[0.018, 8, 6]} /><meshStandardMaterial color="#E0C050" metalness={0.8} roughness={0.3} /></mesh>))}
      </group>
    )}
    {prix && <Prix at={[0.32, 0.2, 0.08]} text={prix} />}
  </group>
);
export const Sabre: React.FC<{ at: V3; rot?: V3; s?: number; prix?: string }> = ({ at, rot = [0, 0, 0], s = 1, prix }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh castShadow><boxGeometry args={[0.035, 0.85, 0.012]} /><meshStandardMaterial color="#C8C8D0" metalness={0.9} roughness={0.2} /></mesh>
    <mesh position={[0, 0.47, 0]}><cylinderGeometry args={[0.02, 0.02, 0.14, 8]} /><meshStandardMaterial color="#2a1a10" /></mesh>
    <mesh position={[0, 0.41, 0]}><boxGeometry args={[0.14, 0.025, 0.04]} /><meshStandardMaterial color="#E0C050" metalness={0.8} roughness={0.3} /></mesh>
    {prix && <Prix at={[0.18, 0.3, 0.02]} text={prix} />}
  </group>
);

// Liasse de billets (marks)
export const Liasse: React.FC<{ at: V3; ry?: number; n?: number }> = ({ at, ry = 0, n = 6 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} position={[(i % 2) * 0.01, 0.012 + i * 0.012, 0]} rotation={[0, i * 0.08, 0]} castShadow>
        <boxGeometry args={[0.24, 0.01, 0.12]} /><meshStandardMaterial color={i % 2 ? '#9ab07a' : '#b8c494'} roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, 0.012 + n * 0.006, 0]}><boxGeometry args={[0.05, n * 0.013, 0.125]} /><meshStandardMaterial color="#e8dcc0" /></mesh>
  </group>
);

// Serviette de bain pliée sur le bras / tenue en main, canard
export const Serviette: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot = [0, 0, 0] }) => (
  <group position={at} rotation={rot}>
    <mesh castShadow><boxGeometry args={[0.36, 0.5, 0.06]} /><meshStandardMaterial color="#f4f4f4" roughness={1} /></mesh>
    {[-0.18, 0.18].map((y) => <mesh key={y} position={[0, y, 0.032]}><boxGeometry args={[0.36, 0.04, 0.005]} /><meshStandardMaterial color="#3a6ac8" /></mesh>)}
  </group>
);
export const Canard: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh castShadow><sphereGeometry args={[0.07, 14, 10]} /><meshStandardMaterial color="#F5D020" roughness={0.5} /></mesh>
    <mesh position={[0, 0.07, 0.03]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color="#F5D020" roughness={0.5} /></mesh>
    <mesh position={[0, 0.065, 0.08]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.02, 0.04, 8]} /><meshStandardMaterial color="#E07020" /></mesh>
  </group>
);
