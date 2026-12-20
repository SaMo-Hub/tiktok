import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';

// Objets de l'épisode 20 (la lance et le bouclier, le Han Feizi). Unités : mètres.
// - Bouclier : grand bouclier de bois laqué de la Chine des Royaumes combattants (noir à motifs rouges,
//   bord à épaulements), face avant vers +z. `hole` (0 → 1) : la lance l'a traversé (éclats autour du trou) ;
//   `glow` : halo doré (« parfait ») ; `gris` : terni (« pas parfait »).
// - Lance : hampe laquée rouge et noire le long de +y, fer de bronze en feuille au bout (pointe en y = L),
//   pompon rouge. `casse` (0 → 1) : la hampe se brise sous le fer, qui s'envole. `glow` / `gris` comme le bouclier.
// - Lattes : livre de lattes de bambou liées (rouleau ouvert), colonnes de caractères. `n` lattes écrites.
// - Telephone, Coque : téléphone d'aujourd'hui et sa coque ; Boite : emballage « INCASSABLE ».

const shieldTex = (gris: boolean) => canvasTex('lance-bouclier' + (gris ? '-gris' : ''), 512, 768, (g) => {
  g.fillStyle = gris ? '#4a4a4e' : '#1e1412'; g.fillRect(0, 0, 512, 768);
  const red = gris ? '#8a8a8a' : '#C8302A';
  const gold = gris ? '#a0a0a0' : '#E0B040';
  g.strokeStyle = red; g.lineWidth = 18; g.strokeRect(30, 30, 452, 708);
  g.lineWidth = 10; g.strokeStyle = gold; g.strokeRect(62, 62, 388, 644);
  // motifs de nuages enroulés
  const spiral = (x: number, y: number, r: number, s: number) => {
    g.beginPath();
    for (let a = 0; a < Math.PI * 3.2; a += 0.15) { const rr = r * (1 - a / (Math.PI * 3.6)); g.lineTo(x + Math.cos(a * s) * rr, y + Math.sin(a * s) * rr); }
    g.stroke();
  };
  g.strokeStyle = red; g.lineWidth = 12;
  [[160, 200, 1], [352, 200, -1], [256, 384, 1], [160, 570, -1], [352, 570, 1]].forEach(([x, y, s]) => spiral(x, y, 70, s));
  g.fillStyle = gold; g.beginPath(); g.arc(256, 384, 26, 0, Math.PI * 2); g.fill();
});
const crackTex = () => canvasTex('lance-eclats', 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const r = rand(4);
  g.fillStyle = '#0a0606'; g.beginPath(); g.arc(128, 128, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#E8D8B0'; g.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + r() * 0.3;
    g.lineWidth = 6 + r() * 6;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 28, 128 + Math.sin(a) * 28);
    let x = 128 + Math.cos(a) * 28, y = 128 + Math.sin(a) * 28;
    for (let k = 0; k < 3; k++) { const aa = a + (r() - 0.5) * 0.6; x += Math.cos(aa) * (22 + r() * 18); y += Math.sin(aa) * (22 + r() * 18); g.lineTo(x, y); }
    g.stroke();
  }
});

// Contour du bouclier : épaulements en haut (forme de la Chine ancienne), bas arrondi
const shieldShape = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.28, -0.5);
  s.quadraticCurveTo(-0.3, -0.56, -0.2, -0.56);
  s.lineTo(0.2, -0.56);
  s.quadraticCurveTo(0.3, -0.56, 0.28, -0.5);
  s.lineTo(0.3, 0.3);
  s.lineTo(0.22, 0.36);
  s.lineTo(0.24, 0.46);
  s.quadraticCurveTo(0.12, 0.58, 0, 0.6);
  s.quadraticCurveTo(-0.12, 0.58, -0.24, 0.46);
  s.lineTo(-0.22, 0.36);
  s.lineTo(-0.3, 0.3);
  s.closePath();
  return s;
};

export const Bouclier: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; hole?: number; glow?: number; gris?: boolean }> = ({ at, rot = [0, 0, 0], s = 1, hole = 0, glow = 0, gris = false }) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shieldShape(), { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
    // coordonnées de texture : x ∈ ±0,3 → 0..1, y ∈ -0,56..0,6 → 0..1
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.3) / 0.6, (pos.getY(i) + 0.56) / 1.16);
    return g;
  }, []);
  const mats = useMemo(() => [
    new THREE.MeshStandardMaterial({ map: shieldTex(gris), roughness: 0.45, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: gris ? '#5a5a5a' : '#6a2a1a', roughness: 0.6 }),
  ], [gris]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh geometry={geo} material={mats} position={[0, 0, -0.02]} castShadow />
      {/* poignée au dos */}
      <mesh position={[0, 0, -0.06]}><boxGeometry args={[0.05, 0.22, 0.04]} /><meshStandardMaterial color="#3a2414" /></mesh>
      {hole > 0 && (
        <mesh position={[0, 0.02, 0.045]} scale={0.2 + hole * 0.25} renderOrder={2}>
          <planeGeometry args={[1, 1]} /><meshBasicMaterial map={crackTex()} transparent alphaTest={0.3} depthWrite={false} />
        </mesh>
      )}
      {glow > 0 && <pointLight position={[0, 0, 0.5]} intensity={glow * 4} distance={2.5} color="#ffd060" />}
    </group>
  );
};

const BRONZE = new THREE.MeshStandardMaterial({ color: '#c8963a', metalness: 0.85, roughness: 0.3 });
const BRONZE_GRIS = new THREE.MeshStandardMaterial({ color: '#8a8a8a', metalness: 0.5, roughness: 0.6 });
const HAMPE = new THREE.MeshStandardMaterial({ color: '#7a2418', roughness: 0.5 });
const HAMPE_GRIS = new THREE.MeshStandardMaterial({ color: '#5a5552', roughness: 0.7 });
const NOIR = new THREE.MeshStandardMaterial({ color: '#1a1210', roughness: 0.5 });
const POMPON = new THREE.MeshStandardMaterial({ color: '#d8261c', roughness: 0.9 });

// fer de lance en feuille (losange allongé, aplati)
const bladeGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(0.075, 0.12, 0.05, 0.22); s.lineTo(0, 0.36); s.lineTo(-0.05, 0.22); s.quadraticCurveTo(-0.075, 0.12, 0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 });
  g.translate(0, 0, -0.007);
  return g;
})();

export const Lance: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; L?: number; casse?: number; glow?: number; gris?: boolean; frame?: number }> = ({ at, rot = [0, 0, 0], s = 1, L = 2.3, casse = 0, glow = 0, gris = false, frame = 0 }) => {
  const shaft = L - 0.42;
  const hm = gris ? HAMPE_GRIS : HAMPE;
  const bm = gris ? BRONZE_GRIS : BRONZE;
  const sway = Math.sin(frame / 9) * 0.06;
  // morceau du bout (fer + 0,5 m de hampe) qui s'envole quand la lance casse
  const tip = (
    <group>
      <mesh position={[0, -0.25, 0]} material={hm} castShadow><cylinderGeometry args={[0.018, 0.018, 0.5, 8]} /></mesh>
      <mesh position={[0, 0.02, 0]} material={bm}><cylinderGeometry args={[0.022, 0.028, 0.1, 8]} /></mesh>
      <mesh geometry={bladeGeo} material={bm} position={[0, 0.06, 0]} castShadow />
      <group position={[0, -0.02, 0]} rotation={[0, 0, sway]}>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.02, -0.09, Math.sin(i * 1.3) * 0.02]} material={POMPON}><coneGeometry args={[0.03, 0.18, 5]} /></mesh>)}
      </group>
    </group>
  );
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh position={[0, (shaft - 0.5) / 2, 0]} material={hm} castShadow><cylinderGeometry args={[0.018, 0.02, shaft - 0.5, 8]} /></mesh>
      {[0.2, 0.6, 1.0].filter((y) => y < shaft - 0.5).map((y) => <mesh key={y} position={[0, y, 0]} material={NOIR}><cylinderGeometry args={[0.021, 0.021, 0.05, 8]} /></mesh>)}
      <mesh position={[0, -0.03, 0]} material={bm}><coneGeometry args={[0.022, 0.08, 8]} /></mesh>
      <group position={[casse * 0.25, shaft + casse * 0.35, 0]} rotation={[0, 0, -casse * 2.2]}>{tip}</group>
      {casse > 0 && <mesh position={[0, shaft - 0.5 + 0.02, 0]} material={hm}><coneGeometry args={[0.02, 0.06, 5]} /></mesh>}
      {glow > 0 && <pointLight position={[0, L - 0.2, 0.4]} intensity={glow * 4} distance={2.5} color="#ffd060" />}
    </group>
  );
};

// Livre de lattes de bambou (ouvert, posé à plat), colonnes de caractères à l'encre
const lattesTex = () => canvasTex('lance-lattes', 1024, 512, (g) => {
  g.fillStyle = '#d8c08a'; g.fillRect(0, 0, 1024, 512);
  const r = rand(8);
  const cols = 22;
  const chars = '楚人有鬻楯與矛者譽之曰吾楯之堅莫能陷也又譽其矛曰吾矛之利於物無不陷也或曰以子之矛陷子之楯何如其人弗能應也';
  let k = 0;
  for (let i = 0; i < cols; i++) {
    const x = i * (1024 / cols);
    g.fillStyle = `rgba(${150 + r() * 30},${120 + r() * 20},60,0.35)`; g.fillRect(x, 0, 3, 512);
    g.fillStyle = '#1a120c'; g.font = '900 30px "PingFang SC", "Hiragino Sans GB", serif'; g.textAlign = 'center';
    for (let j = 0; j < 12; j++) { g.fillText(chars[k % chars.length], x + 1024 / cols / 2, 50 + j * 38); k++; }
  }
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 5;
  for (const y of [22, 490]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
});
export const Lattes: React.FC<{ at: V3; ry?: number; s?: number; n?: number }> = ({ at, ry = 0, s = 1, n = 1 }) => {
  const tex = useMemo(() => {
    const t = lattesTex().clone();
    t.repeat.set(Math.max(0.05, n), 1);
    t.needsUpdate = true;
    return t;
  }, [n]);
  const w = 0.6 * Math.max(0.05, n);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[-0.3 + w / 2, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, 0.3]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
      {/* le reste du rouleau, encore vierge et roulé */}
      <mesh position={[-0.3 + w + 0.04, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.3, 12]} /><meshStandardMaterial color="#c8b07a" roughness={0.8} /></mesh>
    </group>
  );
};

// Pinceau d'écriture
export const Pinceau: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.008, 0.008, 0.2, 8]} /><meshStandardMaterial color="#5a3a1a" /></mesh>
    <mesh position={[0, -0.015, 0]}><coneGeometry args={[0.012, 0.04, 8]} /><meshStandardMaterial color="#111" /></mesh>
  </group>
);

// Téléphone d'aujourd'hui (écran allumé vers +z), coque orange qui vient l'entourer, boîte « INCASSABLE »
const ecranTex = () => canvasTex('lance-ecran', 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3a6ad8'); gr.addColorStop(1, '#8a4ad8');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#ffffff'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('12:00', 128, 150);
  for (let i = 0; i < 8; i++) { g.fillStyle = ['#ffd84a', '#5ad87a', '#ff6a5a', '#ffffff'][i % 4]; g.beginPath(); g.roundRect(30 + (i % 4) * 52, 300 + Math.floor(i / 4) * 70, 40, 40, 10); g.fill(); }
});
export const Telephone: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; coque?: number }> = ({ at, rot = [0, 0, 0], s = 1, coque = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh><boxGeometry args={[0.075, 0.155, 0.009]} /><meshStandardMaterial color="#1a1a22" metalness={0.4} roughness={0.3} /></mesh>
    <mesh position={[0, 0, 0.0052]}><planeGeometry args={[0.068, 0.145]} /><meshBasicMaterial map={ecranTex()} toneMapped={false} /></mesh>
    {coque > 0 && (
      <group position={[0, 0, -0.004 - (1 - coque) * 0.25]}>
        <mesh position={[0, 0, -0.004]}><boxGeometry args={[0.088, 0.168, 0.006]} /><meshStandardMaterial color="#F07A2A" roughness={0.6} /></mesh>
        {[-1, 1].map((x) => <mesh key={x} position={[x * 0.042, 0, 0.004]}><boxGeometry args={[0.006, 0.168, 0.016]} /><meshStandardMaterial color="#F07A2A" roughness={0.6} /></mesh>)}
        {[-1, 1].map((y) => <mesh key={y} position={[0, y * 0.082, 0.004]}><boxGeometry args={[0.088, 0.006, 0.016]} /><meshStandardMaterial color="#F07A2A" roughness={0.6} /></mesh>)}
      </group>
    )}
  </group>
);
const boiteTex = (txt: string, c: string) => canvasTex('lance-boite-' + txt, 512, 512, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 110; g.font = `900 ${size}px Nunito, sans-serif`;
  while (g.measureText(txt).width > 440 && size > 30) { size -= 6; g.font = `900 ${size}px Nunito, sans-serif`; }
  g.fillText(txt, 256, 256);
  g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(24, 24, 464, 464);
});
export const Boite: React.FC<{ at: V3; ry?: number; s?: number; texte: string; c?: string; w?: number; h?: number }> = ({ at, ry = 0, s = 1, texte, c = '#2A3A8A', w = 0.24, h = 0.24 }) => {
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 });
    const face = new THREE.MeshStandardMaterial({ map: boiteTex(texte, c), roughness: 0.5 });
    return [side, side, side, side, face, side];
  }, [texte, c]);
  return <mesh position={[at[0], at[1] + (h * s) / 2, at[2]]} rotation={[0, ry, 0]} scale={s} material={mats} castShadow><boxGeometry args={[w, h, 0.08]} /></mesh>;
};
