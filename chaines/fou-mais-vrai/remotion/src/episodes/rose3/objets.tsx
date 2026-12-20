import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../hasard3/Decors';
import { ROSE } from './Decors';

// Objets de l'épisode 32 (la cellule rose). Unités : mètres.
// - Pot : pot de peinture à étiquette, couvercle ôté, peinture `color` visible ; `etiquette` : texte de l'étiquette.
// - Rouleau : rouleau à peindre (manche vers -y depuis `at`, rouleau en haut), `rot` en radians.
// - Carte : carte rose de 46 × 61 cm (18 × 24 pouces) à bord blanc, tenue face à +z.
// - Chrono : chronomètre à aiguille (`t` : fraction de tour), face à +z.
// - Rapport : feuille « U.S. NAVY » avec « INCIDENTS : 0 » et tampon (`kt` 0 → 1).
// - TableBras : petite table carrée pour le bras de fer (dessus à TABLE_BRAS_Y).

export const Pot: React.FC<{ at: V3; color: string; etiquette?: string; s?: number; ry?: number }> = ({ at, color, etiquette = 'BLANC', s = 1, ry = 0 }) => {
  const tex = useMemo(() => canvasTex(`rose-pot-${etiquette}-${color}`, 512, 160, (g) => {
    g.fillStyle = '#F4F1EA'; g.fillRect(0, 0, 512, 160);
    g.fillStyle = color; g.fillRect(0, 0, 512, 34); g.fillRect(0, 126, 512, 34);
    g.fillStyle = '#241726'; g.textAlign = 'center';
    g.font = `900 ${Math.min(76, Math.floor(700 / Math.max(4, etiquette.length)))}px sans-serif`;
    g.fillText(etiquette, 256, 106);
  }), [etiquette, color]);
  return (
    <group position={at} scale={[s, s, s]} rotation={[0, ry + Math.PI, 0]}>
      <mesh position={[0, 0.11, 0]} castShadow><cylinderGeometry args={[0.12, 0.12, 0.22, 24, 1, true]} /><meshStandardMaterial map={tex} metalness={0.3} roughness={0.5} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.005, 0]}><cylinderGeometry args={[0.12, 0.12, 0.01, 24]} /><meshStandardMaterial color="#9AA0A8" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.115, 24]} /><meshStandardMaterial color={color} roughness={0.3} /></mesh>
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.12, 0.008, 6, 24]} /><meshStandardMaterial color="#B8BEC6" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[0, 0.27, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.11, 0.005, 6, 20, Math.PI]} /><meshStandardMaterial color="#8A9098" metalness={0.8} /></mesh>
    </group>
  );
};

export const Rouleau: React.FC<{ at: V3; rot?: V3; s?: number; color?: string }> = ({ at, rot = [0, 0, 0], s = 1, color = ROSE }) => (
  <group position={at} rotation={rot} scale={[s, s, s]}>
    <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.018, 0.018, 0.3, 8]} /><meshStandardMaterial color="#C8A060" roughness={0.6} /></mesh>
    <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.006, 0.006, 0.12, 6]} /><meshStandardMaterial color="#B8BEC6" metalness={0.8} /></mesh>
    <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.24, 14]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
  </group>
);

export const Carte: React.FC<{ at: V3; rot?: V3; s?: number; color?: string }> = ({ at, rot = [0, 0, 0], s = 1, color = ROSE }) => (
  <group position={at} rotation={rot} scale={[s, s, s]}>
    <mesh castShadow><boxGeometry args={[0.46, 0.61, 0.006]} /><meshStandardMaterial color="#F6F4EE" roughness={0.8} /></mesh>
    <mesh position={[0, 0, 0.0045]}><planeGeometry args={[0.4, 0.55]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
  </group>
);

export const Chrono: React.FC<{ at: V3; rot?: V3; s?: number; t?: number }> = ({ at, rot = [0, 0, 0], s = 1, t = 0 }) => {
  const face = useMemo(() => canvasTex('rose-chrono', 256, 256, (g) => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#241726';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2; g.lineWidth = i % 5 ? 3 : 8;
      const r0 = i % 5 ? 104 : 94;
      g.beginPath(); g.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); g.lineTo(128 + Math.sin(a) * 118, 128 - Math.cos(a) * 118); g.stroke();
    }
    g.fillStyle = '#241726'; g.font = '900 34px sans-serif'; g.textAlign = 'center';
    g.fillText('60', 128, 70); g.fillText('15', 196, 140); g.fillText('30', 128, 212); g.fillText('45', 60, 140);
  }), []);
  const a = t * Math.PI * 2;
  return (
    <group position={at} rotation={rot} scale={[s, s, s]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.025, 28]} /><meshStandardMaterial color="#B8BEC6" metalness={0.85} roughness={0.2} /></mesh>
      <mesh position={[0, 0, 0.0135]}><circleGeometry args={[0.062, 28]} /><meshStandardMaterial map={face} roughness={0.4} /></mesh>
      <mesh position={[Math.sin(a) * 0.025, Math.cos(a) * 0.025, 0.016]} rotation={[0, 0, -a]}><boxGeometry args={[0.005, 0.055, 0.002]} /><meshStandardMaterial color="#C8262A" /></mesh>
      <mesh position={[0, 0.085, 0]}><cylinderGeometry args={[0.012, 0.012, 0.025, 10]} /><meshStandardMaterial color="#B8BEC6" metalness={0.85} roughness={0.2} /></mesh>
      <mesh position={[0, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.018, 0.005, 6, 14]} /><meshStandardMaterial color="#B8BEC6" metalness={0.85} /></mesh>
    </group>
  );
};

export const Rapport: React.FC<{ at: V3; rot?: V3; s?: number; kt?: number }> = ({ at, rot = [0, 0, 0], s = 1, kt = 0 }) => {
  const tex = useMemo(() => canvasTex('rose-rapport', 512, 700, (g) => {
    g.fillStyle = '#F4F1E6'; g.fillRect(0, 0, 512, 700);
    g.fillStyle = '#1E2A4A'; g.textAlign = 'center';
    g.font = '900 44px sans-serif'; g.fillText('U.S. NAVY', 256, 80);
    g.font = '700 28px sans-serif'; g.fillText('CORRECTIONAL CENTER — SEATTLE', 256, 124);
    g.fillRect(40, 146, 432, 4);
    g.font = '800 34px sans-serif'; g.fillText('RAPPORT — 1979', 256, 200);
    g.fillStyle = 'rgba(30,42,74,0.35)';
    for (let y = 250; y < 380; y += 30) g.fillRect(50, y, 300 + ((y * 7) % 110), 8);
    g.fillStyle = '#1E2A4A'; g.font = '900 64px sans-serif'; g.fillText('INCIDENTS : 0', 256, 470);
    g.fillStyle = 'rgba(30,42,74,0.35)';
    for (let y = 530; y < 650; y += 30) g.fillRect(50, y, 260 + ((y * 13) % 140), 8);
  }), []);
  const tampon = useMemo(() => canvasTex('rose-tampon', 400, 160, (g) => {
    g.strokeStyle = '#C8262A'; g.lineWidth = 12; g.strokeRect(10, 10, 380, 140);
    g.fillStyle = '#C8262A'; g.font = '900 64px sans-serif'; g.textAlign = 'center';
    const t = 'APPROUVÉ'; const w = g.measureText(t).width; const k = Math.min(1, 340 / w);
    g.save(); g.translate(200, 104); g.scale(k, 1); g.fillText(t, 0, 0); g.restore();
  }), []);
  return (
    <group position={at} rotation={rot} scale={[s, s, s]}>
      <mesh castShadow><boxGeometry args={[0.21, 0.29, 0.002]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
      {kt > 0 && (
        <mesh position={[0.03, -0.1, 0.002]} rotation={[0, 0, 0.25]} scale={[1 + (1 - kt) * 0.6, 1 + (1 - kt) * 0.6, 1]}>
          <planeGeometry args={[0.15, 0.06]} />
          <meshBasicMaterial map={tampon} transparent opacity={0.9 * kt} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

export const TABLE_BRAS_Y = 0.95;
export const TableBras: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, TABLE_BRAS_Y - 0.03, 0]} castShadow receiveShadow><boxGeometry args={[0.8, 0.06, 0.8]} /><meshStandardMaterial color="#7A5232" roughness={0.55} /></mesh>
    <mesh position={[0, (TABLE_BRAS_Y - 0.06) / 2, 0]}><cylinderGeometry args={[0.06, 0.06, TABLE_BRAS_Y - 0.06, 10]} /><meshStandardMaterial color="#3A3A40" metalness={0.6} /></mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.3, 0.3, 0.04, 20]} /><meshStandardMaterial color="#3A3A40" metalness={0.6} /></mesh>
  </group>
);

// Tablette d'aujourd'hui (chercheurs de 2014) : écran clair face à +z
export const Tablette: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const tex = useMemo(() => canvasTex('rose-tablette', 256, 340, (g) => {
    g.fillStyle = '#F4F6FA'; g.fillRect(0, 0, 256, 340);
    g.fillStyle = '#2A3A5A'; g.font = '800 26px sans-serif'; g.fillText('AGRESSIVITÉ', 20, 40);
    const vals = [[0.8, 0.79], [0.55, 0.56], [0.35, 0.34]];
    vals.forEach(([a, b], i) => {
      g.fillStyle = ROSE; g.fillRect(30 + i * 75, 300 - a * 230, 28, a * 230);
      g.fillStyle = '#B8B6B2'; g.fillRect(60 + i * 75, 300 - b * 230, 28, b * 230);
    });
  }), []);
  return (
    <group position={at} rotation={rot} scale={[s, s, s]}>
      <mesh><boxGeometry args={[0.19, 0.25, 0.01]} /><meshStandardMaterial color="#2A2A30" roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.0055]}><planeGeometry args={[0.17, 0.225]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};
