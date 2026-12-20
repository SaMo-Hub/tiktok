import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 25 (le vol de la Joconde).
// - Joconde : le portrait (version cartoon peinte en code, œuvre du domaine public) dans son cadre doré ;
//   `cadre` false : le panneau seul ; `s` : échelle. Centre du tableau à `at`, face vers +z (avant rotation).
// - Tableau : grand tableau inventé (paysage, scène, portrait) d'après une graine, dans un cadre doré.
// - Malle : malle de bois cerclée de fer, couvercle qui s'ouvre (`open` 0 → 1), Joconde couchée dedans (`dedans`).
// - Telephone : téléphone d'aujourd'hui (écran allumé), pour l'analogie et la foule d'aujourd'hui.

const W = 512, H = 750;
export const jocondeTex = () => canvasTex('joconde-cartoon', W, H, (g) => {
  // fond : paysage brumeux bleu-vert en haut, brun en bas
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#9AB0A0'); sky.addColorStop(0.35, '#7E9478'); sky.addColorStop(0.6, '#6A6A44'); sky.addColorStop(1, '#3A3020');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // montagnes lointaines
  g.fillStyle = '#7A9AA0';
  g.beginPath(); g.moveTo(0, 200); g.lineTo(40, 150); g.lineTo(90, 175); g.lineTo(130, 120); g.lineTo(170, 190); g.lineTo(170, 330); g.lineTo(0, 330); g.fill();
  g.beginPath(); g.moveTo(340, 190); g.lineTo(390, 130); g.lineTo(430, 160); g.lineTo(470, 110); g.lineTo(512, 150); g.lineTo(512, 330); g.lineTo(340, 330); g.fill();
  // lac et chemin sinueux
  g.fillStyle = '#A8BCB0'; g.beginPath(); g.ellipse(70, 250, 70, 18, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#B08A50'; g.lineWidth = 9; g.beginPath(); g.moveTo(10, 380); g.bezierCurveTo(60, 340, 20, 310, 90, 290); g.stroke();
  g.beginPath(); g.moveTo(500, 360); g.bezierCurveTo(440, 330, 480, 300, 420, 280); g.stroke();
  // pont à droite
  g.strokeStyle = '#8A6A40'; g.lineWidth = 7; g.beginPath(); g.arc(455, 330, 26, Math.PI, 0); g.stroke();
  // cheveux (derrière le visage)
  g.fillStyle = '#2A1C12';
  g.beginPath(); g.moveTo(256, 92); g.bezierCurveTo(160, 92, 140, 200, 150, 360); g.lineTo(190, 380); g.lineTo(196, 200); g.lineTo(316, 200); g.lineTo(322, 380); g.lineTo(362, 360); g.bezierCurveTo(372, 200, 352, 92, 256, 92); g.fill();
  // robe sombre, épaules larges
  g.fillStyle = '#2E2618';
  g.beginPath(); g.moveTo(120, H); g.bezierCurveTo(100, 520, 150, 400, 200, 380); g.lineTo(312, 380); g.bezierCurveTo(362, 400, 412, 520, 392, H); g.fill();
  g.fillStyle = '#4A3A1E';
  g.beginPath(); g.moveTo(150, 470); g.bezierCurveTo(200, 430, 312, 430, 362, 470); g.lineTo(380, 520); g.bezierCurveTo(300, 480, 210, 480, 132, 520); g.fill();
  // cou et décolleté
  g.fillStyle = '#D8AE70';
  g.beginPath(); g.moveTo(220, 330); g.lineTo(292, 330); g.lineTo(306, 400); g.bezierCurveTo(280, 430, 232, 430, 206, 400); g.fill();
  g.strokeStyle = '#6A4A20'; g.lineWidth = 3; g.beginPath(); g.moveTo(200, 402); g.bezierCurveTo(232, 436, 280, 436, 312, 402); g.stroke();
  // visage
  const face = g.createRadialGradient(250, 230, 10, 256, 240, 90);
  face.addColorStop(0, '#F0CC8C'); face.addColorStop(1, '#C8985A');
  g.fillStyle = face; g.beginPath(); g.ellipse(256, 240, 62, 86, 0, 0, Math.PI * 2); g.fill();
  // voile transparent sur les cheveux
  g.strokeStyle = 'rgba(20,14,8,0.6)'; g.lineWidth = 4; g.beginPath(); g.ellipse(256, 210, 72, 100, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  // yeux (sans sourcils), nez, sourire
  g.fillStyle = '#3A2410';
  g.beginPath(); g.ellipse(232, 228, 11, 6, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(282, 228, 11, 6, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(120,70,30,0.6)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(258, 236); g.lineTo(254, 268); g.lineTo(264, 272); g.stroke();
  g.strokeStyle = '#7A3A20'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(236, 292); g.bezierCurveTo(250, 300, 266, 300, 282, 289); g.stroke();
  g.strokeStyle = 'rgba(122,58,32,0.6)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(232, 288); g.lineTo(237, 293); g.moveTo(286, 286); g.lineTo(281, 290); g.stroke();
  // mains croisées
  g.fillStyle = '#E2B878'; g.strokeStyle = '#8A5A28'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(230, 640, 70, 34, -0.15, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(296, 618, 72, 32, 0.12, 0, Math.PI * 2); g.fill(); g.stroke();
  // manche
  g.fillStyle = '#6A4A1E'; g.beginPath(); g.ellipse(150, 640, 60, 70, 0.3, 0, Math.PI * 2); g.fill();
  // vernis jauni et craquelures légères
  g.fillStyle = 'rgba(160,120,30,0.18)'; g.fillRect(0, 0, W, H);
  const r = rand(19);
  g.strokeStyle = 'rgba(40,28,10,0.12)'; g.lineWidth = 1;
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 24, y + (r() - 0.5) * 24); g.stroke(); }
  const vig = g.createRadialGradient(W / 2, H / 2, 150, W / 2, H / 2, 470);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(20,14,4,0.55)');
  g.fillStyle = vig; g.fillRect(0, 0, W, H);
});

export const JW = 0.86, JH = 1.26;
const or = () => new THREE.MeshStandardMaterial({ color: '#C8A048', metalness: 0.7, roughness: 0.35 });
const Cadre: React.FC<{ w: number; h: number; e?: number; mat: THREE.Material }> = ({ w, h, e = 0.12, mat }) => (
  <group>
    {[[0, h / 2 + e / 2, w + 2 * e, e], [0, -h / 2 - e / 2, w + 2 * e, e], [-w / 2 - e / 2, 0, e, h], [w / 2 + e / 2, 0, e, h]].map(([x, y, ww, hh], i) => (
      <mesh key={i} position={[x, y, 0.03]} material={mat} castShadow><boxGeometry args={[ww, hh, 0.08]} /></mesh>
    ))}
  </group>
);

export const Joconde: React.FC<{ at: V3; rot?: V3; s?: number; cadre?: boolean; glow?: number }> = ({ at, rot = [0, 0, 0], s = 1, cadre = true, glow = 0 }) => {
  const m = useMemo(() => ({ or: or(), tex: jocondeTex() }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><boxGeometry args={[JW, JH, 0.03]} /><meshStandardMaterial color="#5a4428" roughness={0.8} /></mesh>
      <mesh position={[0, 0, 0.016]}><planeGeometry args={[JW, JH]} /><meshStandardMaterial map={m.tex} roughness={0.55} emissive="#ffffff" emissiveMap={m.tex} emissiveIntensity={0.12 + glow} /></mesh>
      {cadre && <Cadre w={JW} h={JH} mat={m.or} />}
    </group>
  );
};

// Tableaux inventés : paysage, scène de groupe ou portrait, palette selon la graine
const tableauTex = (seed: number) => canvasTex(`tableau-${seed}`, 256, 256, (g) => {
  const r = rand(seed * 7 + 1);
  const kind = seed % 3;
  const pal = [['#5A6A4A', '#8AA0A8', '#3A3020'], ['#3A2A1E', '#B08A50', '#7A2A20'], ['#2A3A4A', '#C8B890', '#5A4A2A']][Math.floor(r() * 3)];
  const sky = g.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, pal[1]); sky.addColorStop(1, pal[0]);
  g.fillStyle = sky; g.fillRect(0, 0, 256, 256);
  if (kind === 0) {
    for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(40,60,30,${0.4 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 256, 150 + r() * 60, 40 + r() * 50, 30 + r() * 30, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = pal[2]; g.fillRect(0, 210, 256, 46);
  } else if (kind === 1) {
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 40 + r() * 10, y = 130 + r() * 30;
      g.fillStyle = ['#7A2A20', '#2A3A6A', '#C8A060', '#4A5A3A', '#E8D8C0'][Math.floor(r() * 5)];
      g.beginPath(); g.ellipse(x, y + 50, 18, 50, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#D8B080'; g.beginPath(); g.arc(x, y - 8, 12, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(255,230,160,0.35)'; g.beginPath(); g.arc(128, 50, 40, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = pal[2]; g.beginPath(); g.ellipse(128, 220, 80, 90, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#D8B080'; g.beginPath(); g.ellipse(128, 100, 34, 44, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2A1C12'; g.beginPath(); g.ellipse(128, 70, 38, 24, 0, Math.PI, 0); g.fill();
  }
  g.fillStyle = 'rgba(150,110,30,0.2)'; g.fillRect(0, 0, 256, 256);
});
export const Tableau: React.FC<{ at: V3; w: number; h: number; seed: number; ry?: number }> = ({ at, w, h, seed, ry = 0 }) => {
  const m = useMemo(() => ({ or: or(), tex: tableauTex(seed) }), [seed]);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0, 0.01]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={m.tex} roughness={0.6} /></mesh>
      <Cadre w={w} h={h} e={0.14} mat={m.or} />
    </group>
  );
};

// Malle de bois cerclée de fer, couvercle à charnière à l'arrière
export const Malle: React.FC<{ at: V3; ry?: number; open?: number; dedans?: boolean }> = ({ at, ry = 0, open = 0, dedans = true }) => {
  const m = useMemo(() => ({
    bois: new THREE.MeshStandardMaterial({ color: '#7A5232', roughness: 0.8 }),
    fer: new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.6, roughness: 0.5 }),
    tissu: new THREE.MeshStandardMaterial({ color: '#8A2A2A', roughness: 0.95 }),
  }), []);
  const L = 1.15, P = 0.62, Hc = 0.5;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {/* caisse ouverte : fond + 4 parois */}
      <mesh position={[0, 0.03, 0]} material={m.bois} receiveShadow><boxGeometry args={[L, 0.06, P]} /></mesh>
      <mesh position={[0, Hc / 2, P / 2 - 0.02]} material={m.bois} castShadow><boxGeometry args={[L, Hc, 0.04]} /></mesh>
      <mesh position={[0, Hc / 2, -P / 2 + 0.02]} material={m.bois} castShadow><boxGeometry args={[L, Hc, 0.04]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (L / 2 - 0.02), Hc / 2, 0]} material={m.bois} castShadow><boxGeometry args={[0.04, Hc, P]} /></mesh>)}
      <mesh position={[0, 0.07, 0]} material={m.tissu}><boxGeometry args={[L - 0.08, 0.02, P - 0.08]} /></mesh>
      {[-0.35, 0.35].map((x) => <mesh key={x} position={[x, Hc / 2, P / 2 + 0.002]} material={m.fer}><boxGeometry args={[0.06, Hc + 0.01, 0.01]} /></mesh>)}
      <mesh position={[0, Hc - 0.08, P / 2 + 0.01]} material={m.fer}><boxGeometry args={[0.1, 0.12, 0.02]} /></mesh>
      {dedans && <Joconde at={[0, 0.12, 0]} rot={[-Math.PI / 2, 0, Math.PI / 2]} s={0.42} cadre={false} />}
      {/* couvercle bombé, charnière en z = -P/2 */}
      <group position={[0, Hc, -P / 2]} rotation={[-open * 1.9, 0, 0]}>
        <mesh position={[0, 0.04, P / 2]} material={m.bois} castShadow><boxGeometry args={[L + 0.02, 0.08, P + 0.02]} /></mesh>
        <mesh position={[0, 0.08, P / 2]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]} material={m.bois} castShadow><cylinderGeometry args={[P / 2 + 0.01, P / 2 + 0.01, L + 0.02, 20, 1, false, 0, Math.PI]} /></mesh>
        {[-0.35, 0.35].map((x) => <mesh key={x} position={[x, 0.09, P / 2]} rotation={[0, 0, Math.PI / 2]} material={m.fer}><cylinderGeometry args={[P / 2 + 0.02, P / 2 + 0.02, 0.06, 20, 1, false, 0, Math.PI]} /></mesh>)}
      </group>
    </group>
  );
};

// Téléphone d'aujourd'hui, écran clair
export const Telephone: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh><boxGeometry args={[0.075, 0.155, 0.009]} /><meshStandardMaterial color="#1a1a22" metalness={0.4} roughness={0.3} /></mesh>
    <mesh position={[0, 0, 0.0052]}><planeGeometry args={[0.066, 0.143]} /><meshStandardMaterial color="#1a1a22" emissive="#9cc8ff" emissiveIntensity={1.1} /></mesh>
  </group>
);
