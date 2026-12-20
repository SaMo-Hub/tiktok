import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 18 (la légende de Tetzel). Unités : mètres.

const mat = (color: string, roughness = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const BOIS = mat('#6a3e1e', 0.75);
const BOIS_D = mat('#4a2a14', 0.8);
const FER = mat('#2e2e34', 0.45, { metalness: 0.7 });
const OR = new THREE.MeshStandardMaterial({ color: '#ffcc40', emissive: '#8a5a08', emissiveIntensity: 0.5, metalness: 0.85, roughness: 0.28 });
const CIRE = mat('#B0202A', 0.4);

// ---- Coffre à indulgences (≈ 0,82 × 0,47 × 0,47 m, comme celui de Brunswick) : bois cerclé de fer,
// trois serrures devant, poignées sur les côtés. `open` 0 → 1 soulève le couvercle, `fill` 0 → 1 = pièces visibles.
export const Coffre: React.FC<{ at: V3; ry?: number; s?: number; open?: number; fill?: number; seed?: number }> = ({ at, ry = 0, s = 1, open = 0, fill = 0, seed = 3 }) => {
  const W = 0.82, H = 0.42, D = 0.47;
  const coins = useMemo(() => { const r = rand(seed); return Array.from({ length: 60 }, () => [(r() - 0.5) * (W - 0.12), r(), (r() - 0.5) * (D - 0.12), r() * 6] as const); }, [seed]);
  const level = H - 0.04;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {/* caisse (ouverte en haut) */}
      <mesh position={[0, 0.02, 0]} material={BOIS} castShadow receiveShadow><boxGeometry args={[W, 0.04, D]} /></mesh>
      <mesh position={[0, H / 2, D / 2 - 0.02]} material={BOIS} castShadow><boxGeometry args={[W, H, 0.04]} /></mesh>
      <mesh position={[0, H / 2, -D / 2 + 0.02]} material={BOIS} castShadow><boxGeometry args={[W, H, 0.04]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * (W / 2 - 0.02), H / 2, 0]} material={BOIS} castShadow><boxGeometry args={[0.04, H, D]} /></mesh>)}
      {/* fers : cercles verticaux et cornières */}
      {[-0.3, 0, 0.3].map((x) => <mesh key={x} position={[x, H / 2, 0]} material={FER}><boxGeometry args={[0.05, H + 0.01, D + 0.012]} /></mesh>)}
      {[0.03, H - 0.03].map((y) => <mesh key={y} position={[0, y, 0]} material={FER}><boxGeometry args={[W + 0.012, 0.035, D + 0.012]} /></mesh>)}
      {/* trois serrures */}
      {[-0.17, 0.15, 0.4].map((x, i) => i < 2 && (
        <group key={x} position={[x, H * 0.62, D / 2 + 0.012]}>
          <mesh material={FER}><boxGeometry args={[0.09, 0.11, 0.02]} /></mesh>
          <mesh position={[0, 0.005, 0.011]} material={mat('#0a0a0a', 0.9)}><boxGeometry args={[0.016, 0.04, 0.002]} /></mesh>
        </group>
      ))}
      <group position={[0, H * 0.3, D / 2 + 0.012]}>
        <mesh material={FER}><boxGeometry args={[0.09, 0.09, 0.02]} /></mesh>
      </group>
      {/* poignées */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * (W / 2 + 0.03), H * 0.7, 0]} rotation={[0, 0, Math.PI / 2]} material={FER}><torusGeometry args={[0.05, 0.01, 6, 14, Math.PI]} /></mesh>)}
      {/* pièces : un tas qui monte avec `fill` */}
      {fill > 0 && (
        <group>
          <mesh position={[0, 0.04 + (level - 0.06) * fill * 0.5, 0]} material={mat('#8a6a20', 0.6, { metalness: 0.5 })}><boxGeometry args={[W - 0.09, (level - 0.06) * fill, D - 0.09]} /></mesh>
          {coins.map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, 0.04 + (level - 0.06) * fill + y * 0.02, z]} rotation={[r, r * 2, 0]} material={OR}><cylinderGeometry args={[0.028, 0.028, 0.007, 14]} /></mesh>
          ))}
        </group>
      )}
      {/* couvercle à charnière arrière */}
      <group position={[0, H, -D / 2]} rotation={[-open * 1.75, 0, 0]}>
        <mesh position={[0, 0.025, D / 2]} material={BOIS} castShadow><boxGeometry args={[W + 0.02, 0.05, D + 0.02]} /></mesh>
        {[-0.3, 0, 0.3].map((x) => <mesh key={x} position={[x, 0.026, D / 2]} material={FER}><boxGeometry args={[0.05, 0.056, D + 0.03]} /></mesh>)}
      </group>
    </group>
  );
};

// ---- Pièce d'or (sou) : `spin` en radians
export const Sou: React.FC<{ at: V3; s?: number; spin?: number; flat?: boolean }> = ({ at, s = 1, spin = 0, flat = false }) => (
  <mesh position={at} rotation={flat ? [0, spin, 0] : [Math.PI / 2, 0, spin]} scale={s} material={OR} castShadow>
    <cylinderGeometry args={[0.03, 0.03, 0.007, 18]} />
  </mesh>
);

// ---- Bourse de cuir (fermée par un lacet)
export const Bourse: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => {
  const m = useMemo(() => mat('#8a5a2a', 0.85), []);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 0.06, 0]} scale={[1, 0.85, 1]} material={m} castShadow><sphereGeometry args={[0.07, 14, 10]} /></mesh>
      <mesh position={[0, 0.13, 0]} material={m}><coneGeometry args={[0.035, 0.05, 10]} /></mesh>
      <mesh position={[0, 0.115, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat('#e0c070', 0.8)}><torusGeometry args={[0.03, 0.006, 6, 14]} /></mesh>
    </group>
  );
};

// ---- Lettre d'indulgence : parchemin, texte gothique simplifié, sceau de cire rouge.
// Vu de face (plan xy) ; `stamp` 0 → 1 fait apparaître le sceau ; `barre` 0 → 1 trace une croix rouge sur « PÉCHÉ FUTUR ».
const lettreTex = (futur: boolean) => canvasTex(`tetzel-lettre2-${futur ? 'f' : 'n'}`, 512, 680, (g) => {
  g.fillStyle = '#EAD9AE'; g.fillRect(0, 0, 512, 680);
  const r = rand(5);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,80,30,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * 512, r() * 680, 4 + r() * 22, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#7a4a1a'; g.lineWidth = 8; g.strokeRect(22, 22, 468, 636);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#8A1A1A'; let fs = 64; g.font = `900 ${fs}px Georgia, serif`;
  while (g.measureText('INDULGENCE').width > 430 && fs > 30) { fs -= 2; g.font = `900 ${fs}px Georgia, serif`; }
  g.fillText('INDULGENCE', 256, 92);
  g.fillStyle = '#2a1a0a'; g.font = 'italic 700 34px Georgia, serif';
  g.fillText(futur ? 'pour un péché' : 'pardon des peines', 256, 160);
  g.fillText(futur ? 'À VENIR' : 'du purgatoire', 256, 204);
  g.strokeStyle = 'rgba(42,26,10,0.55)'; g.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const y = 262 + i * 40;
    g.beginPath(); g.moveTo(60, y); for (let x = 60; x < 452; x += 18) g.lineTo(x + 9, y + (r() - 0.5) * 7); g.stroke();
  }
  g.fillStyle = '#2a1a0a'; g.font = 'italic 700 30px Georgia, serif';
  g.fillText('Jo. Tetzel', 150, 590);
});
export const Lettre: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; stamp?: number; futur?: boolean; glow?: number }> = ({ at, rot = [0, 0, 0], s = 1, stamp = 1, futur = false, glow = 0 }) => {
  const tex = lettreTex(futur);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><planeGeometry args={[0.24, 0.32]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={glow} roughness={0.85} side={THREE.DoubleSide} /></mesh>
      {stamp > 0 && (
        <group position={[0.06, -0.12, 0.004]} scale={0.4 + 0.6 * Math.min(1, stamp)}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={CIRE}><cylinderGeometry args={[0.03, 0.032, 0.008, 18]} /></mesh>
          <mesh position={[0, -0.04, -0.001]} material={CIRE}><planeGeometry args={[0.02, 0.05]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---- Âme (petit fantôme blanc) qui s'envole
export const Ame: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#d8e8ff', emissiveIntensity: 0.6, transparent: true, opacity: 0.92, roughness: 0.5 }), []);
  const eye = useMemo(() => mat('#241726', 0.6), []);
  if (t <= 0) return null;
  const k = Math.min(1, t * 4);
  return (
    <group position={[at[0] + Math.sin(t * 9) * 0.04, at[1] + t * 1.1, at[2]]} scale={s * k}>
      <mesh material={m}><sphereGeometry args={[0.09, 18, 14]} /></mesh>
      <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, Math.sin(t * 14) * 0.2]} material={m}><coneGeometry args={[0.09, 0.2, 18, 1, true]} /></mesh>
      {[-1, 1].map((x) => <mesh key={x} position={[x * 0.032, 0.015, 0.08]} material={eye}><sphereGeometry args={[0.014, 8, 6]} /></mesh>)}
      <mesh position={[0, -0.025, 0.084]} rotation={[0, 0, Math.PI]} material={eye}><torusGeometry args={[0.02, 0.006, 6, 12, Math.PI]} /></mesh>
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.06, 0.008, 8, 24]} /><meshBasicMaterial color="#ffe070" toneMapped={false} /></mesh>
    </group>
  );
};

// ---- Pierre de Tetzel (Tetzelstein) : bloc de pierre à croix gravée, mousse
const pierreTex = () => canvasTex('tetzel-pierre', 256, 256, (g) => {
  g.fillStyle = '#8a867c'; g.fillRect(0, 0, 256, 256);
  const r = rand(9);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '40,40,36' : '220,214,200'},${0.05 + r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 3 + r() * 8, 3 + r() * 8); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(70,110,50,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(r() * 256, 200 + r() * 56, 6 + r() * 14, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#3a3830'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(128, 40); g.lineTo(128, 170); g.moveTo(84, 86); g.lineTo(172, 86); g.stroke();
});
export const Pierre: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: pierreTex(), roughness: 0.95 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.5, 0]} material={m} castShadow receiveShadow><boxGeometry args={[0.7, 1.0, 0.36]} /></mesh>
      <mesh position={[0, 1.02, 0]} rotation={[0, 0, Math.PI / 4]} material={m} castShadow><boxGeometry args={[0.49, 0.49, 0.36]} /></mesh>
    </group>
  );
};

// ---- Porte d'église en bois, avec une affiche clouée (les 95 thèses) ; `affiche` 0 → 1 la fait apparaître
const thesesTex = () => canvasTex('tetzel-theses', 512, 700, (g) => {
  g.fillStyle = '#F2EAD2'; g.fillRect(0, 0, 512, 700);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#1a1a1a'; g.font = '900 110px Nunito, sans-serif'; g.fillText('95', 256, 110);
  g.font = '900 78px Nunito, sans-serif'; g.fillText('THÈSES', 256, 210);
  const r = rand(12);
  g.strokeStyle = 'rgba(30,30,30,0.6)'; g.lineWidth = 7;
  for (let i = 0; i < 9; i++) {
    const y = 300 + i * 42;
    g.beginPath(); g.moveTo(54, y); for (let x = 54; x < 458 - r() * 80; x += 16) g.lineTo(x + 8, y + (r() - 0.5) * 5); g.stroke();
  }
});
export const Porte: React.FC<{ at: V3; ry?: number; affiche?: number }> = ({ at, ry = 0, affiche = 1 }) => {
  const planche = useMemo(() => mat('#7a4a24', 0.8), []);
  const pierre = useMemo(() => mat('#b8ac94', 0.95), []);
  const tex = thesesTex();
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {/* encadrement de pierre en arc */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 1.05, 1.5, 0]} material={pierre} castShadow><boxGeometry args={[0.4, 3.0, 0.5]} /></mesh>)}
      <mesh position={[0, 3.0, 0]} material={pierre}><torusGeometry args={[1.05, 0.2, 6, 20, Math.PI]} /></mesh>
      <mesh position={[0, 3.6, -0.05]} material={pierre}><boxGeometry args={[3.2, 1.6, 0.4]} /></mesh>
      {/* vantaux */}
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.79 + i * 0.226, 1.5, 0.02]} material={i % 2 ? planche : BOIS_D} receiveShadow><boxGeometry args={[0.22, 3.0, 0.08]} /></mesh>)}
      <mesh position={[0, 3.0, 0.02]} material={planche}><circleGeometry args={[0.9, 20, 0, Math.PI]} /></mesh>
      {[0.6, 2.4].map((y) => <mesh key={y} position={[0, y, 0.07]} material={FER}><boxGeometry args={[1.8, 0.08, 0.02]} /></mesh>)}
      {affiche > 0 && (
        <group position={[0.35, 1.75, 0.075]} scale={[1, Math.min(1, affiche), 1]}>
          <mesh><planeGeometry args={[0.62, 0.85]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
          {[[-0.27, 0.38], [0.27, 0.38]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.01]} material={FER}><sphereGeometry args={[0.014, 8, 6]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

// ---- Marteau (tenu en main)
export const Marteau: React.FC<{ at: V3; rz?: number; ry?: number }> = ({ at, rz = 0, ry = 0 }) => (
  <group position={at} rotation={[0, ry, rz]}>
    <mesh position={[0, 0.1, 0]} material={BOIS}><cylinderGeometry args={[0.014, 0.014, 0.28, 8]} /></mesh>
    <mesh position={[0, 0.25, 0]} rotation={[0, 0, Math.PI / 2]} material={FER}><boxGeometry args={[0.05, 0.14, 0.05]} /></mesh>
  </group>
);

// ---- Église en maquette qui se fend en deux (`split` 0 → 1) : nef coupée dans sa longueur,
// clocher entier sur la moitié gauche (ancienne Église), moitié droite grise.
export const EgliseMaquette: React.FC<{ at: V3; split?: number; s?: number; ry?: number }> = ({ at, split = 0, s = 1, ry = 0 }) => {
  const m = useMemo(() => ({ mur: mat('#E8DCC0', 0.85), toit: mat('#9a3a28', 0.8), mur2: mat('#C8CCD4', 0.85), toit2: mat('#4a5a6a', 0.8), verre: new THREE.MeshStandardMaterial({ color: '#6a9ae0', emissive: '#2a4a9a', emissiveIntensity: 0.5, roughness: 0.3 }), porte: mat('#5a3420', 0.8) }), []);
  const half = (side: 1 | -1) => {
    const mur = side < 0 ? m.mur : m.mur2;
    const toit = side < 0 ? m.toit : m.toit2;
    return (
      <group position={[side * split * 0.9, 0, 0]} rotation={[0, 0, side * split * 0.12]}>
        <group position={[side * 0.4, 0, 0]}>
          <mesh position={[0, 0.6, 0]} material={mur} castShadow receiveShadow><boxGeometry args={[0.8, 1.2, 2.6]} /></mesh>
          {/* pan de toit incliné */}
          <mesh position={[0, 1.42, 0]} rotation={[0, 0, -side * 0.6]} material={toit} castShadow><boxGeometry args={[0.98, 0.06, 2.75]} /></mesh>
          {/* pignon (demi-triangle) à l'avant et à l'arrière */}
          {[1.3, -1.3].map((z) => <mesh key={z} position={[-side * 0.4, 1.2, z]} rotation={[0, 0, 0]} scale={[side, 1, 1]} material={mur}><shapeGeometry args={[new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.8, 0), new THREE.Vector2(0, 0.55)])]} /></mesh>)}
          {/* fenêtres sur le côté */}
          {[-0.7, 0, 0.7].map((z) => <mesh key={z} position={[side * 0.405, 0.7, z]} rotation={[0, side * Math.PI / 2, 0]} material={m.verre}><planeGeometry args={[0.22, 0.5]} /></mesh>)}
        </group>
        {side < 0 && (
          <group position={[0, 0, 1.75]}>
            <mesh position={[0, 1.4, 0]} material={mur} castShadow><boxGeometry args={[0.8, 2.8, 0.8]} /></mesh>
            <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} material={toit} castShadow><coneGeometry args={[0.62, 0.9, 4]} /></mesh>
            <mesh position={[0, 0.45, 0.405]} material={m.porte}><planeGeometry args={[0.36, 0.9]} /></mesh>
            <mesh position={[0, 2.2, 0.405]} material={m.verre}><planeGeometry args={[0.2, 0.4]} /></mesh>
          </group>
        )}
      </group>
    );
  };
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {half(-1)}
      {half(1)}
    </group>
  );
};

// ---- Panneau « DONS » posé sur un coffre (aujourd'hui)
export const PanneauDons: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const tex = textTex('tetzel-dons-v1', 512, 300, '#F4F1EA', [
    { text: 'DONS', size: 150, y: 120, color: '#8A1A1A' },
    { text: 'pour l\'orgue', size: 64, y: 230, color: '#2a1a1a', weight: 700 },
  ], '#3a2a1a');
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.12, 0]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.36, 0.21]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
      <mesh position={[0, 0.03, -0.03]} rotation={[-0.25, 0, 0]} material={FER}><boxGeometry args={[0.02, 0.1, 0.01]} /></mesh>
    </group>
  );
};

// ---- Fente à pièces sur le couvercle (vue du dessus) : une simple plaque sombre
export const Fente: React.FC<{ at: V3 }> = ({ at }) => (
  <mesh position={at} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.12, 0.025]} /><meshStandardMaterial color="#0a0806" roughness={0.9} /></mesh>
);

// ---- Étal du moine : table drapée de rouge, croix et bannière aux clefs de saint Pierre
const banniereTex = () => canvasTex('tetzel-banniere', 256, 384, (g) => {
  g.fillStyle = '#F2D040'; g.fillRect(0, 0, 128, 384);
  g.fillStyle = '#F4F1EA'; g.fillRect(128, 0, 128, 384);
  g.strokeStyle = '#8A1A1A'; g.lineWidth = 14; g.lineCap = 'round';
  for (const k of [-1, 1]) {
    g.save(); g.translate(128, 190); g.rotate(k * 0.6);
    g.beginPath(); g.moveTo(0, -120); g.lineTo(0, 110); g.moveTo(0, 90); g.lineTo(24, 90); g.moveTo(0, 64); g.lineTo(24, 64); g.stroke();
    g.beginPath(); g.arc(0, -120, 26, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
});
export const Etal: React.FC<{ at: V3; frame: number; coffre?: boolean; fill?: number; open?: number }> = ({ at, frame, coffre = true, fill = 0.6, open = 1 }) => {
  const m = useMemo(() => ({ nappe: mat('#9A1E22', 0.9), banniere: new THREE.MeshStandardMaterial({ map: banniereTex(), roughness: 0.85, side: THREE.DoubleSide }) }), []);
  return (
    <group position={at}>
      <mesh position={[0, 0.84, 0]} material={BOIS} castShadow receiveShadow><boxGeometry args={[1.9, 0.06, 0.8]} /></mesh>
      <mesh position={[0, 0.48, 0.41]} material={m.nappe} receiveShadow><boxGeometry args={[1.94, 0.7, 0.02]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.97, 0.48, 0]} material={m.nappe}><boxGeometry args={[0.02, 0.7, 0.82]} /></mesh>)}
      {/* croix de procession */}
      <group position={[-1.15, 0, -0.35]}>
        <mesh position={[0, 1.2, 0]} material={BOIS_D}><cylinderGeometry args={[0.025, 0.025, 2.4, 8]} /></mesh>
        <mesh position={[0, 2.3, 0]} material={OR}><boxGeometry args={[0.05, 0.36, 0.04]} /></mesh>
        <mesh position={[0, 2.36, 0]} material={OR}><boxGeometry args={[0.24, 0.05, 0.04]} /></mesh>
      </group>
      {/* bannière */}
      <group position={[1.15, 0, -0.35]}>
        <mesh position={[0, 1.4, 0]} material={BOIS_D}><cylinderGeometry args={[0.025, 0.025, 2.8, 8]} /></mesh>
        <mesh position={[0, 2.7, 0]} rotation={[0, 0, Math.PI / 2]} material={BOIS_D}><cylinderGeometry args={[0.02, 0.02, 0.8, 8]} /></mesh>
        <mesh position={[0, 2.12, 0.02]} rotation={[0, Math.sin(frame / 18) * 0.12, 0]} material={m.banniere}><planeGeometry args={[0.76, 1.14]} /></mesh>
      </group>
      {/* pile de lettres et encrier */}
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.55 + i * 0.008, 0.875 + i * 0.006, 0.05]} rotation={[-Math.PI / 2, 0, 0.1 * i]}><planeGeometry args={[0.24, 0.32]} /><meshStandardMaterial color="#EAD9AE" roughness={0.9} /></mesh>)}
      <mesh position={[-0.2, 0.91, -0.15]} material={FER}><cylinderGeometry args={[0.04, 0.045, 0.08, 12]} /></mesh>
      <mesh position={[-0.19, 1.0, -0.15]} rotation={[0, 0, -0.3]} material={mat('#f4f1ea', 0.9)}><coneGeometry args={[0.012, 0.22, 6]} /></mesh>
      {coffre && <Coffre at={[0.55, 0.87, -0.02]} open={open} fill={fill} />}
    </group>
  );
};
