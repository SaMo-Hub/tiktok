import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 13 : la quittance du bourreau (parchemin), le livre de 1826, le manuscrit
// perdu, la couronne, la claie, les gants neufs.

const fit = (g: CanvasRenderingContext2D, text: string, max: number, size: number, weight = 900, font = 'Nunito, sans-serif') => {
  let s = size;
  g.font = `${weight} ${s}px ${font}`;
  while (g.measureText(text).width > max && s > 16) { s -= 4; g.font = `${weight} ${s}px ${font}`; }
  return s;
};

// Parchemin : texte de la quittance en « écriture » de chancellerie (lignes ondulées) avec, en clair,
// les mots que le plan met en valeur. `hl` : 0 rien, 1 « X SOUS », 2 « + GANTS NEUFS », 3 « TRUIE DU PÈRE ».
const quittanceTex = (hl: number) => canvasTex(`quittance-${hl}`, 768, 1024, (g) => {
  const gr = g.createRadialGradient(384, 512, 100, 384, 512, 640);
  gr.addColorStop(0, '#F2E2B8'); gr.addColorStop(1, '#C8A870');
  g.fillStyle = gr; g.fillRect(0, 0, 768, 1024);
  g.fillStyle = 'rgba(120,80,30,0.12)';
  for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 137) % 768, (i * 271) % 1024, 20 + (i % 5) * 14, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#3a2410';
  g.font = 'italic 700 46px Georgia, serif';
  g.fillText('Quittance', 384, 80);
  g.font = 'italic 400 30px Georgia, serif';
  g.fillText('« le IXe jour de janvier », Faloise', 384, 132);
  // lignes d'écriture
  g.strokeStyle = 'rgba(58,36,16,0.75)'; g.lineWidth = 3;
  for (let l = 0; l < 17; l++) {
    const y = 190 + l * 46;
    g.beginPath();
    for (let x = 70; x < 700; x += 4) g.lineTo(x, y + Math.sin(x * 0.5 + l) * 5 + Math.sin(x * 0.13) * 3);
    g.stroke();
  }
  const bloc = (y: number, text: string, color: string) => {
    g.fillStyle = color; g.fillRect(60, y - 36, 648, 72);
    g.fillStyle = '#1a1008'; const s = fit(g, text, 620, 58); g.font = `900 ${s}px Nunito, sans-serif`; g.fillText(text, 384, y + 2);
  };
  bloc(330, 'TRUIE DE 3 ANS', 'rgba(255,255,255,0.55)');
  if (hl >= 1) bloc(470, 'TRAÎNÉE ET PENDUE : 10 SOUS', '#FFD84A');
  if (hl >= 2) bloc(640, '+ UNE PAIRE DE GANTS NEUFS', '#FFD84A');
  if (hl === 3) bloc(800, 'À JOUVET LE MAÇON, LE PÈRE', '#FF9A7A');
  // signature et sceau
  g.font = 'italic 700 36px Georgia, serif'; g.fillStyle = '#3a2410';
  g.fillText('Nicole Morier, bourrel', 470, 930);
  g.fillStyle = '#8A1A1A'; g.beginPath(); g.arc(160, 920, 50, 0, 7); g.fill();
  g.fillStyle = '#B03A2A'; g.beginPath(); g.arc(160, 920, 34, 0, 7); g.fill();
});
export const Quittance: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; hl?: number }> = ({ at, rot = [-Math.PI / 2, 0, 0], s = 1, hl = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh><planeGeometry args={[0.3, 0.4]} /><meshStandardMaterial map={quittanceTex(hl)} roughness={0.9} side={THREE.DoubleSide} /></mesh>
  </group>
);

// Livre relié, couverture lisible (titre court et année)
const livreTex = (titre: string, annee: string) => canvasTex(`livre-${titre}-${annee}`, 512, 704, (g) => {
  g.fillStyle = '#6A2A1E'; g.fillRect(0, 0, 512, 704);
  g.strokeStyle = '#E0B040'; g.lineWidth = 12; g.strokeRect(24, 24, 464, 656);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#E0B040';
  const s = fit(g, titre, 400, 64); g.font = `900 ${s}px Georgia, serif`; g.fillText(titre, 256, 220);
  g.font = '900 150px Nunito, sans-serif'; g.fillStyle = '#FFD84A'; g.fillText(annee, 256, 450);
});
export const Livre: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; titre?: string; annee?: string }> = ({ at, rot = [-Math.PI / 2, 0, 0.2], s = 1, titre = 'FALAISE', annee = '1826' }) => {
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: '#4a1a12', roughness: 0.8 });
    const pages = new THREE.MeshStandardMaterial({ color: '#F0E6CC', roughness: 0.9 });
    const cover = new THREE.MeshStandardMaterial({ map: livreTex(titre, annee), roughness: 0.7 });
    return [pages, side, pages, pages, cover, side];
  }, [titre, annee]);
  // la couverture (face +z de la boîte) est dessus quand le livre est couché (rot x = -π/2)
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={mats} castShadow><boxGeometry args={[0.24, 0.33, 0.06]} /></mesh>
    </group>
  );
};

// Emplacement vide d'un manuscrit perdu : étiquette et point d'interrogation
const perduTex = () => canvasTex('manuscrit-perdu', 512, 512, (g) => {
  g.fillStyle = '#E8E0CC'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.setLineDash([30, 20]); g.strokeRect(20, 20, 472, 472);
  g.setLineDash([]); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#C0302A'; g.font = '900 300px Nunito, sans-serif'; g.fillText('?', 256, 230);
  g.fillStyle = '#1a1a1a'; const s = fit(g, 'MANUSCRIT PERDU', 440, 60); g.font = `900 ${s}px Nunito, sans-serif`; g.fillText('MANUSCRIT PERDU', 256, 430);
});
export const Perdu: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => (
  <mesh position={at} rotation={[0, ry, 0]} scale={s}><planeGeometry args={[0.42, 0.42]} /><meshStandardMaterial map={perduTex()} roughness={0.8} /></mesh>
);

// Couronne d'or (jeune roi, 1131)
export const Couronne: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: '#E8B830', metalness: 0.85, roughness: 0.3 }), []);
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C0202A', roughness: 0.3 }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={gold} castShadow><cylinderGeometry args={[0.12, 0.12, 0.07, 24, 1, true]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.12, 0.07, Math.sin(a) * 0.12]}>
            <mesh material={gold}><coneGeometry args={[0.03, 0.08, 4]} /></mesh>
            <mesh position={[0, 0.05, 0]} material={gold}><sphereGeometry args={[0.015, 8, 6]} /></mesh>
          </group>
        );
      })}
      {[0, 2, 4].map((i) => { const a = (i / 6) * Math.PI * 2 + 0.5; return <mesh key={i} position={[Math.cos(a) * 0.123, 0, Math.sin(a) * 0.123]} material={red}><sphereGeometry args={[0.018, 8, 6]} /></mesh>; })}
    </group>
  );
};

// Claie : treillis de branches sur lequel on traîne le condamné
export const Claie: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6a4a2a', roughness: 0.9 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {[-0.45, -0.15, 0.15, 0.45].map((x) => <mesh key={x} position={[x, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={wood} castShadow><cylinderGeometry args={[0.03, 0.03, 1.7, 6]} /></mesh>)}
      {[-0.7, -0.35, 0, 0.35, 0.7].map((z) => <mesh key={z} position={[0, 0.08, z]} rotation={[0, 0, Math.PI / 2]} material={wood}><cylinderGeometry args={[0.025, 0.025, 1.1, 6]} /></mesh>)}
    </group>
  );
};

// Paire de gants blancs (gants neufs du bourreau)
export const Gants: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; glow?: number }> = ({ at, rot = [0, 0, 0], s = 1, glow = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F7F4EC', roughness: 0.6, emissive: '#fff4d0', emissiveIntensity: glow }), [glow]);
  return (
    <group position={at} rotation={rot} scale={s}>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.09, 0, 0]} rotation={[0, 0, k * 0.15]}>
          <mesh material={m} castShadow scale={[1, 1.2, 0.45]}><sphereGeometry args={[0.06, 14, 10]} /></mesh>
          {[-0.036, -0.012, 0.012, 0.036].map((x, i) => <mesh key={x} position={[x, 0.08 + (i === 1 || i === 2 ? 0.01 : 0), 0]} material={m}><capsuleGeometry args={[0.012, 0.05, 4, 6]} /></mesh>)}
          <mesh position={[k * 0.06, 0.01, 0]} rotation={[0, 0, k * 0.9]} material={m}><capsuleGeometry args={[0.013, 0.04, 4, 6]} /></mesh>
          <mesh position={[0, -0.09, 0]} material={m}><cylinderGeometry args={[0.065, 0.058, 0.07, 14]} /></mesh>
        </group>
      ))}
    </group>
  );
};
