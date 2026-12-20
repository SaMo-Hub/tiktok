import React, { useMemo } from 'react';
import * as THREE from 'three';
import { place } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { InstancedSync } from '../loto3/objets';
import { canvasTex, numTex } from './Decors';

// Objets de l'épisode 12. Unités : mètres.

// ---- Carte de la foraine : dos violet à étoiles, face avec le nombre. flip 0 → dos, 1 → face.
const dosTex = () => canvasTex('carte-dos', 256, 360, (g) => {
  g.fillStyle = '#F4ECD8'; g.fillRect(0, 0, 256, 360);
  g.fillStyle = '#5A2A8A'; g.fillRect(14, 14, 228, 332);
  g.fillStyle = '#E8B83A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px Nunito, sans-serif';
  for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) g.fillText('★', 44 + x * 56 + (y % 2) * 28 - 14, 46 + y * 54);
  g.font = '900 110px Nunito, sans-serif'; g.fillStyle = '#FFD84A'; g.fillText('?', 128, 186);
});
const faceTex = (n: string) => canvasTex(`carte-face-${n}`, 256, 360, (g) => {
  g.fillStyle = '#FBF7EC'; g.fillRect(0, 0, 256, 360);
  g.strokeStyle = '#C8202A'; g.lineWidth = 10; g.strokeRect(12, 12, 232, 336);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#C8202A';
  g.font = `900 ${n.length > 1 ? 150 : 210}px Nunito, sans-serif`; g.fillText(n, 128, 190);
  g.font = '900 40px Nunito, sans-serif'; g.fillText(n, 40, 44); g.fillText('★', 216, 316);
});
export const Carte: React.FC<{ at: V3; n: string; flip?: number; ry?: number; rx?: number; s?: number; glow?: number }> = ({ at, n, flip = 1, ry = 0, rx = 0, s = 1, glow = 0 }) => {
  const front = useMemo(() => new THREE.MeshStandardMaterial({ map: faceTex(n), emissive: '#ffffff', emissiveMap: faceTex(n), emissiveIntensity: glow, roughness: 0.5 }), [n, glow]);
  const back = useMemo(() => new THREE.MeshStandardMaterial({ map: dosTex(), roughness: 0.5 }), []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F4ECD8' }), []);
  return (
    <group position={at} rotation={[rx, ry + Math.PI * (1 - flip), 0]} scale={s}>
      <mesh castShadow material={[edge, edge, edge, edge, front, back]}><boxGeometry args={[0.18, 0.25, 0.004]} /></mesh>
    </group>
  );
};

// ---- Billet de 10 €
const billetTex = () => canvasTex('billet10', 512, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, '#E8907A'); gr.addColorStop(1, '#D86A5A');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 6; g.strokeRect(14, 14, 484, 228);
  g.beginPath(); g.arc(150, 128, 70, 0, Math.PI * 2); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7A2A22';
  g.font = '900 130px Nunito, sans-serif'; g.fillText('10', 360, 120);
  g.font = '900 50px Nunito, sans-serif'; g.fillText('EURO', 360, 200);
});
export const Billet: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [-Math.PI / 2, 0, 0], s = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: billetTex(), roughness: 0.8, side: THREE.DoubleSide }), []);
  return <mesh position={at} rotation={rot} scale={s} material={mat} castShadow><planeGeometry args={[0.24, 0.12]} /></mesh>;
};

// ---- Pièce : P (pile) ou F (face). Debout face caméra par défaut (axe z).
const pieceTex = (t: string, gold: boolean) => canvasTex(`piece-${t}-${gold}`, 256, 256, (g) => {
  const gr = g.createRadialGradient(100, 90, 20, 128, 128, 128);
  gr.addColorStop(0, gold ? '#FFE9A0' : '#F4F4F8'); gr.addColorStop(1, gold ? '#C8901A' : '#9AA0AE');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = gold ? '#8A5A10' : '#5A606E'; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = gold ? '#7A4A08' : '#3A404E';
  g.font = '900 150px Nunito, sans-serif'; g.fillText(t, 128, 140);
});
export const Piece: React.FC<{ at: V3; t: 'P' | 'F'; r?: number; gold?: boolean; spin?: number; glow?: number }> = ({ at, t, r = 0.12, gold = false, spin = 0, glow = 0 }) => {
  const mats = useMemo(() => ({
    side: new THREE.MeshStandardMaterial({ color: gold ? '#C8901A' : '#8A909E', metalness: 0.7, roughness: 0.3 }),
    front: new THREE.MeshStandardMaterial({ map: pieceTex(t, gold), metalness: 0.3, roughness: 0.4, emissive: '#ffffff', emissiveMap: pieceTex(t, gold), emissiveIntensity: 0.12 + glow }),
    back: new THREE.MeshStandardMaterial({ map: pieceTex(t === 'P' ? 'F' : 'P', gold), metalness: 0.3, roughness: 0.4 }),
  }), [t, gold, glow]);
  const e = r * 0.16;
  // pièce debout, face vers +z ; `spin` la fait tourner autour de l'axe x
  return (
    <group position={at} rotation={[spin, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.side} castShadow><cylinderGeometry args={[r, r, e, 40, 1, true]} /></mesh>
      <mesh position={[0, 0, e / 2]} material={mats.front}><circleGeometry args={[r, 40]} /></mesh>
      <mesh position={[0, 0, -e / 2]} rotation={[0, Math.PI, 0]} material={mats.back}><circleGeometry args={[r, 40]} /></mesh>
    </group>
  );
};

// ---- Colonne de graphique : boîte colorée, étiquette (chiffre) au pied
export const Colonne: React.FC<{ at: V3; h: number; color: string; label?: string | number; w?: number; glow?: number }> = ({ at, h, color, label, w = 0.5, glow = 0 }) => {
  const hh = Math.max(0.002, h);
  return (
    <group position={at}>
      <mesh position={[0, hh / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, hh, w * 0.7]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.45} /></mesh>
      {label !== undefined && (
        <mesh position={[0, 0.02, w * 0.35 + 0.22]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w * 0.8, w]} /><meshStandardMaterial map={numTex(label)} roughness={0.7} /></mesh>
      )}
    </group>
  );
};

// ---- Grille des nombres de 1 à 100 (10 × 10 dalles), certaines montent en colonnes
export const Grille100: React.FC<{ hauts?: Record<number, number>; dx?: number }> = ({ hauts = {}, dx = 0.62 }) => (
  <group>
    {Array.from({ length: 100 }, (_, i) => {
      const n = i + 1;
      const x = ((i % 10) - 4.5) * dx;
      const z = (Math.floor(i / 10) - 4.5) * dx;
      const h = hauts[n] ?? 0;
      const on = h > 0;
      return (
        <group key={n} position={[x, 0, z]}>
          <mesh position={[0, 0.03 + h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[dx * 0.86, 0.06 + h, dx * 0.86]} />
            <meshStandardMaterial color={on ? '#E8B83A' : '#2A2A5A'} emissive={on ? '#E8902A' : '#000000'} emissiveIntensity={on ? 0.35 : 0} />
          </mesh>
          <mesh position={[0, 0.062 + h, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[dx * 0.7, dx * 0.8]} />
            <meshStandardMaterial map={numTex(n, on)} roughness={0.7} />
          </mesh>
        </group>
      );
    })}
  </group>
);

// ---- Foule de sondés (558 petites silhouettes répétées)
export const Pions: React.FC<{ n?: number; cols?: number; d?: number; at?: V3 }> = ({ n = 558, cols = 31, d = 0.42, at = [0, 0, 0] }) => {
  const { mats, geoB, geoH } = useMemo(() => {
    const r = rand(9);
    const pal = ['#E84A5A', '#3A8AE8', '#F5C83A', '#4AC88A', '#9A5AE8', '#F08A3A'];
    const mats = pal.map(() => ({ b: [] as THREE.Matrix4[], h: [] as THREE.Matrix4[] }));
    const rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const x = ((i % cols) - (cols - 1) / 2) * d + (r() - 0.5) * 0.08;
      const z = (Math.floor(i / cols) - (rows - 1) / 2) * d + (r() - 0.5) * 0.08;
      const k = Math.floor(r() * pal.length);
      mats[k].b.push(place(x, 0.2, z, 0, 1));
      mats[k].h.push(place(x, 0.5, z, 0, 1));
    }
    return { mats: mats.map((m, i) => ({ ...m, mat: new THREE.MeshStandardMaterial({ color: pal[i], roughness: 0.5 }) })), geoB: new THREE.CapsuleGeometry(0.09, 0.2, 4, 8), geoH: new THREE.SphereGeometry(0.11, 12, 10) };
  }, [n, cols, d]);
  const head = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F4F1EC', roughness: 0.6 }), []);
  return (
    <group position={at}>
      {mats.map((m, i) => <InstancedSync key={i} geo={geoB} mat={m.mat} mats={m.b} shadow />)}
      {mats.map((m, i) => <InstancedSync key={`h${i}`} geo={geoH} mat={head} mats={m.h} shadow />)}
    </group>
  );
};

// ---- Chèque de l'État d'Arizona (montant d'illustration ; le 1er chiffre peut être surligné)
const chequeTex = (montant: string, mark: boolean) => canvasTex(`cheque-az-${montant}-${mark}`, 1024, 440, (g) => {
  g.fillStyle = '#E8F0E0'; g.fillRect(0, 0, 1024, 440);
  g.strokeStyle = '#2A6A4A'; g.lineWidth = 12; g.strokeRect(6, 6, 1012, 428);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#2A6A4A';
  g.font = '900 46px Nunito, sans-serif'; g.fillText("ÉTAT D'ARIZONA", 40, 60);
  g.font = '700 38px Nunito, sans-serif'; g.fillStyle = '#3a3a3a'; g.fillText('Payez à : FOURNISSEUR ???', 40, 150);
  g.fillStyle = '#FBFBF4'; g.fillRect(380, 210, 600, 130); g.strokeStyle = '#2A6A4A'; g.lineWidth = 4; g.strokeRect(380, 210, 600, 130);
  g.font = '900 96px Nunito, sans-serif'; g.textAlign = 'center';
  const first = montant[0];
  const rest = montant.slice(1);
  const wf = g.measureText(first).width; const wr = g.measureText(rest).width;
  const x0 = 680 - (wf + wr) / 2;
  g.textAlign = 'left';
  if (mark) { g.fillStyle = 'rgba(232,74,58,0.35)'; g.beginPath(); g.arc(x0 + wf / 2, 278, 62, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = mark ? '#C8202A' : '#1a1a1a'; g.fillText(first, x0, 280);
  g.fillStyle = '#1a1a1a'; g.fillText(rest, x0 + wf, 280);
  g.font = '700 30px Nunito, sans-serif'; g.fillStyle = '#6a6a6a'; g.fillText('$', 390, 236);
  g.strokeStyle = '#3a3a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 400); g.quadraticCurveTo(140, 360, 260, 396); g.stroke();
});
export const ChequeAZ: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; montant: string; mark?: boolean }> = ({ at, rot = [-Math.PI / 2, 0, 0], s = 1, montant, mark = false }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: chequeTex(montant, mark), roughness: 0.8, side: THREE.DoubleSide }), [montant, mark]);
  return <mesh position={at} rotation={rot} scale={s} material={mat} castShadow><planeGeometry args={[0.3, 0.13]} /></mesh>;
};
// Montants d'illustration : sans chiffres ronds, avec centimes, juste sous 100 000 $, surtout en 7, 8, 9
export const MONTANTS = ['97 328,42', '89 461,07', '94 813,26', '78 290,61', '96 742,18', '87 106,93', '99 431,55', '92 874,39', '83 667,14', '98 215,80', '76 548,03', '93 389,47'];

// ---- Grand texte dans la scène, taille de police ajustée à la largeur (pas de texte HTML par-dessus)
const labelTex = (text: string, color: string, sub?: string) => canvasTex(`label-${text}-${color}-${sub}`, 1024, sub ? 400 : 300, (g) => {
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let size = 200;
  g.font = `900 ${size}px Nunito, sans-serif`;
  while (g.measureText(text).width > 940 && size > 40) { size -= 8; g.font = `900 ${size}px Nunito, sans-serif`; }
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillText(text, 512, 166);
  g.strokeStyle = '#1a1a1a'; g.lineWidth = Math.max(14, size * 0.17); g.strokeText(text, 512, 150);
  g.fillStyle = color; g.fillText(text, 512, 150);
  if (sub) {
    let s2 = 86;
    g.font = `900 ${s2}px Nunito, sans-serif`;
    while (g.measureText(sub).width > 940 && s2 > 30) { s2 -= 6; g.font = `900 ${s2}px Nunito, sans-serif`; }
    g.lineWidth = 20; g.strokeText(sub, 512, 320);
    g.fillStyle = '#F4F1EA'; g.fillText(sub, 512, 320);
  }
});
export const Label: React.FC<{ at: V3; text: string; color?: string; sub?: string; s?: number; ry?: number; rx?: number }> = ({ at, text, color = '#FFD84A', sub, s = 1, ry = 0, rx = 0 }) => (
  <mesh position={at} rotation={[rx, ry, 0]} scale={[s, s, 1]} renderOrder={3}>
    <planeGeometry args={[1.6, sub ? 0.625 : 0.47]} />
    <meshBasicMaterial map={labelTex(text, color, sub)} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);

// ---- Rangée de pièces debout (suite de pile ou face). `times` : image d'arrivée de chaque pièce (chute) ;
// `shown` : n'affiche que les premières ; `run` : série mise en valeur (dorée, soulevée de `lift`).
export const Pieces: React.FC<{ seq: string; at: V3; step: number; r: number; times?: number[]; f?: number; shown?: number; run?: { from: number; len: number }; lift?: number; silver?: boolean }> = ({ seq, at, step, r, times, f = 0, shown, run, lift = 0, silver = false }) => (
  <group>
    {seq.split('').map((ch, i) => {
      if (shown !== undefined && i >= shown) return null;
      let dy = 0;
      if (times) {
        const t0 = times[i] ?? Infinity;
        if (f < t0 - 4) return null;
        const k = Math.min(1, (f - (t0 - 4)) / 5);
        dy = (1 - k * k) * 0.3;
      }
      const inRun = run && i >= run.from && i < run.from + run.len;
      return (
        <Piece key={i} at={[at[0] + i * step, at[1] + dy + (inRun ? 0.14 * lift : 0), at[2]]} t={ch === 'P' ? 'P' : 'F'} r={r} gold={!silver || !!inRun} glow={inRun ? 0.5 * lift : 0} />
      );
    })}
  </group>
);
