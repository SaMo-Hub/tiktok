import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 14 (le voisin qui échangeait les meubles, Lakewood, 2014). Unités : mètres.
// Tous les meubles sont posés au sol en `at`, ouverts vers +z (là où l'on s'assoit), tournés de `ry`.

type P = { at: V3; ry?: number; s?: number };
const std = (color: string, rough = 0.6, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });

// ---- Canapé deux places (le « love seat » du couple) : tissu rouille, deux coussins, accoudoirs ronds
export const TISSU = '#C2603A';
export const Canape: React.FC<P & { color?: string; ghost?: number }> = ({ at, ry = 0, s = 1, color = TISSU, ghost = 0 }) => {
  const m = useMemo(() => (ghost ? new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.6 * ghost, depthWrite: false, toneMapped: false }) : std(color, 0.75)), [color, ghost]);
  const d = useMemo(() => (ghost ? m : std(new THREE.Color(color).multiplyScalar(0.72).getStyle(), 0.8)), [color, ghost, m]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh material={m} position={[0, 0.22, 0]} castShadow={!ghost} receiveShadow><boxGeometry args={[1.5, 0.3, 0.85]} /></mesh>
      {[-0.34, 0.34].map((x) => <mesh key={x} material={d} position={[x, 0.44, 0.06]} castShadow={!ghost}><boxGeometry args={[0.66, 0.14, 0.7]} /></mesh>)}
      <mesh material={m} position={[0, 0.66, -0.34]} castShadow={!ghost}><boxGeometry args={[1.5, 0.6, 0.2]} /></mesh>
      {[-0.34, 0.34].map((x) => <mesh key={x} material={d} position={[x, 0.68, -0.22]} rotation={[-0.15, 0, 0]}><boxGeometry args={[0.64, 0.46, 0.1]} /></mesh>)}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.72, 0, 0]}>
          <mesh material={m} position={[0, 0.36, 0]} castShadow={!ghost}><boxGeometry args={[0.16, 0.42, 0.85]} /></mesh>
          <mesh material={m} position={[0, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.85, 14]} /></mesh>
        </group>
      ))}
      {!ghost && [[-0.66, 0.32], [0.66, 0.32], [-0.66, -0.32], [0.66, -0.32]].map(([x, z], i) => <mesh key={i} position={[x, 0.035, z]}><cylinderGeometry args={[0.03, 0.022, 0.07, 8]} /><meshStandardMaterial color="#3a2414" /></mesh>)}
    </group>
  );
};

// ---- Fauteuil assorti au canapé
export const FauteuilAssorti: React.FC<P & { ghost?: number }> = ({ at, ry = 0, s = 1, ghost = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <group position={[0, 0, 0]} scale={[0.6, 1, 1]}><Canape at={[0, 0, 0]} s={s} ghost={ghost} /></group>
  </group>
);

// ---- Fauteuil inclinable (« recliner ») en simili-cuir brun, repose-pieds qui sort (`pop` 0 → 1)
export const Inclinable: React.FC<P & { pop?: number; glow?: number }> = ({ at, ry = 0, s = 1, pop = 0, glow = 0 }) => {
  const cuir = useMemo(() => std('#5a3420', 0.38, { metalness: 0.05, emissive: '#ffb060', emissiveIntensity: glow * 0.25 }), [glow]);
  const fonce = useMemo(() => std('#3a2012', 0.45), []);
  const back = -0.15 - 0.35 * pop;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh material={cuir} position={[0, 0.24, 0]} castShadow receiveShadow><boxGeometry args={[0.9, 0.36, 0.86]} /></mesh>
      <mesh material={fonce} position={[0, 0.46, 0.05]}><boxGeometry args={[0.62, 0.12, 0.74]} /></mesh>
      {/* dossier rembourré en trois boudins */}
      <group position={[0, 0.42, -0.36]} rotation={[back, 0, 0]}>
        <mesh material={fonce} position={[0, 0.45, -0.06]} castShadow><boxGeometry args={[0.74, 0.9, 0.14]} /></mesh>
        {[0.14, 0.42, 0.7].map((y) => <mesh key={y} material={cuir} position={[0, y, 0.04]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.115, 0.46, 6, 16]} /></mesh>)}
        <mesh material={cuir} position={[0, 0.86, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 0.72, 16]} /></mesh>
      </group>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.43, 0, 0]}>
          <mesh material={cuir} position={[0, 0.4, 0]} castShadow><boxGeometry args={[0.18, 0.42, 0.86]} /></mesh>
          <mesh material={cuir} position={[0, 0.62, 0.02]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.86, 14]} /></mesh>
        </group>
      ))}
      {/* repose-pieds */}
      <group position={[0, 0.3, 0.43]} rotation={[-Math.PI / 2 * pop * 0.95, 0, 0]}>
        <mesh material={cuir} position={[0, -0.12, 0.05]}><boxGeometry args={[0.6, 0.26, 0.1]} /></mesh>
      </group>
      {/* levier */}
      <mesh material={fonce} position={[0.53, 0.42, 0.2]} rotation={[0.3 - pop * 0.8, 0, 0]}><boxGeometry args={[0.03, 0.18, 0.04]} /></mesh>
    </group>
  );
};

// ---- Meuble télé bas en bois clair, deux niches
export const MeubleTele: React.FC<P & { tv?: boolean }> = ({ at, ry = 0, s = 1, tv = false }) => {
  const bois = useMemo(() => std('#b07a44', 0.55), []);
  const fond = useMemo(() => std('#4a2e18', 0.8), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh material={bois} position={[0, 0.52, 0]} castShadow receiveShadow><boxGeometry args={[1.3, 0.04, 0.45]} /></mesh>
      <mesh material={bois} position={[0, 0.06, 0]} castShadow><boxGeometry args={[1.3, 0.04, 0.45]} /></mesh>
      <mesh material={bois} position={[0, 0.29, 0]}><boxGeometry args={[1.3, 0.03, 0.43]} /></mesh>
      {[-0.63, 0, 0.63].map((x) => <mesh key={x} material={bois} position={[x, 0.29, 0]} castShadow><boxGeometry args={[0.04, 0.5, 0.45]} /></mesh>)}
      <mesh material={fond} position={[0, 0.29, -0.21]}><boxGeometry args={[1.26, 0.46, 0.02]} /></mesh>
      {tv && (
        <group position={[0, 0.54, 0]}>
          <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.9, 0.55, 0.06]} /><meshStandardMaterial color="#1a1a1e" roughness={0.3} /></mesh>
          <mesh position={[0, 0.3, 0.032]}><planeGeometry args={[0.84, 0.48]} /><meshStandardMaterial color="#1a2a4a" emissive="#4a7ad8" emissiveIntensity={0.6} /></mesh>
          <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.3, 0.03, 0.2]} /><meshStandardMaterial color="#1a1a1e" /></mesh>
        </group>
      )}
    </group>
  );
};

// ---- Table basse
export const TableBasse: React.FC<P & { ghost?: number; color?: string }> = ({ at, ry = 0, s = 1, ghost = 0, color = '#8a5a2e' }) => {
  const m = useMemo(() => (ghost ? new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.35 * ghost, wireframe: true, depthWrite: false }) : std(color, 0.45)), [ghost, color]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh material={m} position={[0, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[1.0, 0.05, 0.55]} /></mesh>
      {[[-0.44, 0.22], [0.44, 0.22], [-0.44, -0.22], [0.44, -0.22]].map(([x, z], i) => <mesh key={i} material={m} position={[x, 0.2, z]} castShadow><boxGeometry args={[0.05, 0.4, 0.05]} /></mesh>)}
    </group>
  );
};

// ---- Lampadaire à abat-jour (allumé : `on`)
export const Lampadaire: React.FC<P & { on?: number; light?: boolean }> = ({ at, s = 1, on = 1, light = true }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.16, 0.18, 0.04, 20]} /><meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.015, 0.015, 1.5, 8]} /><meshStandardMaterial color="#C9A048" metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0, 1.55, 0]}><cylinderGeometry args={[0.14, 0.24, 0.3, 20, 1, true]} /><meshStandardMaterial color="#f4e8c8" emissive="#ffc870" emissiveIntensity={0.15 + on * 1.1} side={THREE.DoubleSide} /></mesh>
    {light && on > 0 && <pointLight position={[0, 1.45, 0]} intensity={2.2 * on} distance={4} decay={2} color="#ffbe70" />}
  </group>
);

// ---- Fauteuil papasan : coupe ronde en rotin sur un socle, coussin
export const Papasan: React.FC<P> = ({ at, ry = 0, s = 1 }) => {
  const rotin = useMemo(() => std('#c8944a', 0.7, { side: THREE.DoubleSide }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh material={rotin} position={[0, 0.15, 0]}><cylinderGeometry args={[0.28, 0.32, 0.3, 20, 1, true]} /></mesh>
      <group position={[0, 0.62, 0]} rotation={[-0.45, 0, 0]}>
        <mesh material={rotin} rotation={[Math.PI, 0, 0]} castShadow><sphereGeometry args={[0.62, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2.6]} /></mesh>
        <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5, 28]} /><meshStandardMaterial color="#3a6a8a" roughness={0.9} /></mesh>
      </group>
    </group>
  );
};

// ---- Planche à repasser dépliée
export const PlancheRepasser: React.FC<P> = ({ at, ry = 0, s = 1 }) => {
  const shape = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.6, -0.17); sh.lineTo(0.35, -0.17); sh.quadraticCurveTo(0.68, -0.12, 0.7, 0); sh.quadraticCurveTo(0.68, 0.12, 0.35, 0.17); sh.lineTo(-0.6, 0.17); sh.lineTo(-0.6, -0.17);
    return new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false });
  }, []);
  const housse = useMemo(() => new THREE.MeshStandardMaterial({ map: canvasTex('housse-repasser', 256, 128, (g) => {
    g.fillStyle = '#d8e8f4'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#5a8ac8'; for (let x = 0; x < 256; x += 32) for (let y = 0; y < 128; y += 32) { g.beginPath(); g.arc(x + 16 + ((y / 32) % 2) * 8, y + 16, 6, 0, Math.PI * 2); g.fill(); }
  }, [3, 2]), roughness: 0.9 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={shape} material={housse} position={[0, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow />
      {[-1, 1].map((k) => <mesh key={k} position={[-0.1, 0.44, 0]} rotation={[0, 0, k * 0.42]}><boxGeometry args={[0.025, 0.96, 0.025]} /><meshStandardMaterial color="#9aa0a8" metalness={0.7} roughness={0.3} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={k} position={[-0.1 + k * 0.2, 0.01, 0]}><boxGeometry args={[0.03, 0.02, 0.36]} /><meshStandardMaterial color="#2a2a2a" /></mesh>)}
    </group>
  );
};

// ---- Canapé gonflable : boudins bleus brillants, translucides
export const CanapeGonflable: React.FC<P> = ({ at, ry = 0, s = 1 }) => {
  const pvc = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#3a8ae8', roughness: 0.15, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.85 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {[-0.2, 0.2].map((z) => <mesh key={z} material={pvc} position={[0, 0.2, z]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.2, 1.0, 8, 16]} /></mesh>)}
      <mesh material={pvc} position={[0, 0.62, -0.38]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.22, 1.0, 8, 16]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} material={pvc} position={[k * 0.72, 0.42, -0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.17, 0.5, 8, 16]} /></mesh>)}
    </group>
  );
};

// ---- Boîte à chaussures (couvercle soulevé de `open`), escarpin rose
export const BoiteChaussures: React.FC<P & { open?: number }> = ({ at, ry = 0, s = 1, open = 0 }) => {
  const carton = useMemo(() => new THREE.MeshStandardMaterial({ map: textTex('boite-chaussures', 512, 200, '#f2a0b8', [{ text: 'SHOES', size: 110, y: 104, color: '#ffffff', weight: 900 }]), roughness: 0.8 }), []);
  const rose = useMemo(() => std('#e8407a', 0.3), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh material={carton} position={[0, 0.07, 0]} castShadow receiveShadow><boxGeometry args={[0.36, 0.14, 0.22]} /></mesh>
      <group position={[0, 0.145, -0.11]} rotation={[-open * 1.9, 0, 0]}>
        <mesh material={carton} position={[0, 0.012, 0.11]}><boxGeometry args={[0.38, 0.025, 0.235]} /></mesh>
      </group>
      {/* escarpin : semelle inclinée, talon aiguille */}
      <group position={[0.02, 0.16, 0]} rotation={[0, 0.3, -0.25]}>
        <mesh material={rose} position={[0, 0, 0]}><boxGeometry args={[0.2, 0.025, 0.08]} /></mesh>
        <mesh material={rose} position={[-0.08, -0.06, 0]}><cylinderGeometry args={[0.008, 0.012, 0.12, 8]} /></mesh>
        <mesh material={rose} position={[0.03, 0.03, 0]} rotation={[0, 0, 0.2]}><sphereGeometry args={[0.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      </group>
    </group>
  );
};

// ---- Bouteille de bière (verre brun, étiquette)
export const Biere: React.FC<{ at: V3; rot?: [number, number, number] }> = ({ at, rot = [0, 0, 0] }) => (
  <group position={at} rotation={rot}>
    <mesh position={[0, 0.09, 0]} castShadow><cylinderGeometry args={[0.032, 0.032, 0.18, 14]} /><meshStandardMaterial color="#5a2e0a" roughness={0.1} transparent opacity={0.92} /></mesh>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.013, 0.03, 0.06, 12]} /><meshStandardMaterial color="#5a2e0a" roughness={0.1} /></mesh>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.012, 0.012, 0.04, 12]} /><meshStandardMaterial color="#5a2e0a" roughness={0.1} /></mesh>
    <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.0335, 0.0335, 0.07, 14, 1, true]} /><meshStandardMaterial color="#e8c83a" roughness={0.6} /></mesh>
  </group>
);

// ---- Boîte de pizza (couvercle ouvert de `open`), avec le ticket de caisse à l'intérieur
const pizzaTex = () => textTex('pizza-couvercle', 512, 512, '#f0e4cc', [
  { text: 'PIZZA', size: 120, y: 210, color: '#C0302A', weight: 900 },
  { text: '★ HOT ★', size: 64, y: 320, color: '#2E7A4E', weight: 900 },
], '#C0302A');
export const recuTex = (nom = true) => textTex(`recu-${nom}`, 320, 640, '#fbfaf5', [
  { text: 'PIZZA ★ HOT', size: 40, y: 50, color: '#1a1a1a', weight: 900 },
  { text: '1 x LARGE ....... 14,99', size: 22, y: 130, color: '#333', weight: 700, font: 'Menlo, monospace' },
  { text: '1 x LARGE ....... 14,99', size: 22, y: 170, color: '#333', weight: 700, font: 'Menlo, monospace' },
  { text: 'TOTAL ........... 29,98', size: 22, y: 230, color: '#1a1a1a', weight: 900, font: 'Menlo, monospace' },
  { text: 'CLIENT :', size: 34, y: 330, color: '#1a1a1a', weight: 900 },
  { text: nom ? '█████████' : '', size: 46, y: 390, color: '#1a1a1a', weight: 900 },
  { text: 'MERCI !', size: 34, y: 560, color: '#1a1a1a', weight: 800 },
]);
export const BoitePizza: React.FC<P & { open?: number; recu?: boolean; hl?: number }> = ({ at, ry = 0, s = 1, open = 0, recu = false, hl = 0 }) => {
  const carton = useMemo(() => std('#d8b886', 0.85), []);
  const lid = useMemo(() => new THREE.MeshStandardMaterial({ map: pizzaTex(), roughness: 0.85 }), []);
  const fond = useMemo(() => std('#c8a070', 0.9), []);
  const rm = useMemo(() => new THREE.MeshStandardMaterial({ map: recuTex(), roughness: 0.9, emissive: '#ffffff', emissiveIntensity: hl * 0.15 }), [hl]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh material={carton} position={[0, 0.025, 0]} castShadow receiveShadow><boxGeometry args={[0.42, 0.05, 0.42]} /></mesh>
      <mesh material={fond} position={[0, 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.4, 0.4]} /></mesh>
      {recu && <mesh material={rm} position={[0.04, 0.056, 0.02]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.1, 0.2]} /></mesh>}
      {recu && hl > 0 && <mesh position={[0.04 + Math.sin(0.2) * 0.012, 0.058, 0.02 + 0.012]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.085 * hl, 0.022]} /><meshBasicMaterial color="#FFE14A" transparent opacity={0.45} depthWrite={false} /></mesh>}
      <group position={[0, 0.05, -0.21]} rotation={[-open * 1.75, 0, 0]}>
        <mesh material={carton} position={[0, 0.006, 0.21]}><boxGeometry args={[0.42, 0.012, 0.42]} /></mesh>
        <mesh material={lid} position={[0, 0.0125, 0.21]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.4, 0.4]} /></mesh>
      </group>
    </group>
  );
};

// ---- Contravention (avis de contravention routière), adresse surlignée de `hl`
export const pvTex = () => textTex('pv-lakewood', 600, 860, '#fff8d8', [
  { text: 'AVIS DE', size: 54, y: 70, color: '#1a1a1a', weight: 900 },
  { text: 'CONTRAVENTION', size: 54, y: 130, color: '#B0322A', weight: 900 },
  { text: 'NOM :', size: 40, y: 260, color: '#1a1a1a', weight: 900 },
  { text: '██████████', size: 52, y: 320, color: '#1a1a1a', weight: 900 },
  { text: 'ADRESSE :', size: 40, y: 450, color: '#1a1a1a', weight: 900 },
  { text: 'APPARTEMENT A', size: 54, y: 515, color: '#1a1a1a', weight: 900 },
  { text: 'EXCÈS DE VITESSE', size: 34, y: 660, color: '#555', weight: 800 },
  { text: 'AMENDE : 124 $', size: 34, y: 720, color: '#555', weight: 800 },
], '#1a1a1a');
export const Contravention: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; hl?: number }> = ({ at, rot = [-Math.PI / 2, 0, 0], s = 1, hl = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: pvTex(), roughness: 0.9, side: THREE.DoubleSide }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={m} castShadow><planeGeometry args={[0.15, 0.215]} /></mesh>
      {hl > 0 && <mesh position={[0, -0.215 * (515 / 860 - 0.5), 0.001]}><planeGeometry args={[0.135 * hl, 0.022]} /><meshBasicMaterial color="#FFE14A" transparent opacity={0.5} depthWrite={false} /></mesh>}
    </group>
  );
};

// ---- Valise à roulettes
export const Valise: React.FC<P & { color?: string }> = ({ at, ry = 0, s = 1, color = '#2E6AA8' }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.34, 0]} castShadow><boxGeometry args={[0.42, 0.6, 0.24]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
    {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 0.34, 0.125]}><boxGeometry args={[0.03, 0.56, 0.01]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
    <mesh position={[0, 0.78, -0.08]}><boxGeometry args={[0.2, 0.3, 0.02]} /><meshStandardMaterial color="#888" metalness={0.7} roughness={0.3} /></mesh>
    {[-0.16, 0.16].map((x) => <mesh key={x} position={[x, 0.03, -0.08]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.03, 10]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
  </group>
);

// ---- Pancarte numérotée (alignement des objets disparus)
export const Pancarte: React.FC<{ at: V3; n: number; text: string; lit?: number; ry?: number }> = ({ at, n, text, lit = 0, ry = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({
    map: textTex(`pancarte-${n}-${text}`, 512, 300, '#1a1a1e', [
      { text: String(n), size: 120, y: 105, color: '#FFD84A', weight: 900 },
      { text, size: Math.min(70, Math.floor(900 / Math.max(6, text.length))), y: 235, color: '#F4F1EA', weight: 900 },
    ], '#F4F1EA'),
    emissive: '#ffffff', emissiveIntensity: 0.05 + lit * 0.25, roughness: 0.6,
  }), [n, text, lit]);
  return <mesh position={at} rotation={[0, ry, 0]} material={m}><planeGeometry args={[0.85, 0.5]} /></mesh>;
};

// ---- Lampe de poche (tenue dans le vide sanitaire) : cône de lumière
export const LampePoche: React.FC<{ at: V3; target: V3; power?: number }> = ({ at, target, power = 1 }) => {
  const light = useMemo(() => {
    const l = new THREE.SpotLight('#fff2c8', 6 * power, 6, 0.5, 0.5, 1.5);
    return l;
  }, [power]);
  return (
    <group>
      <primitive object={light} position={at} />
      <primitive object={light.target} position={target} />
      <mesh position={at}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#fff" emissive="#fff2c8" emissiveIntensity={3} /></mesh>
    </group>
  );
};

// ---- Téléphone (SVG, dans la main de la marionnette)
export const TelephoneSvg = (
  <g transform="translate(-14 -40)">
    <rect x={0} y={0} width={28} height={52} rx={6} fill="#1a1a1e" stroke="#2A1D17" strokeWidth={4} />
    <rect x={4} y={6} width={20} height={34} rx={2} fill="#7ab0f0" />
  </g>
);
// ---- Bouteille de bière (SVG, dans la main)
export const BiereSvg = (
  <g transform="translate(-10 -62)">
    <path d="M 6 0 L 14 0 L 14 14 Q 20 22 20 30 L 20 70 Q 20 74 16 74 L 4 74 Q 0 74 0 70 L 0 30 Q 0 22 6 14 Z" fill="#7a3e10" stroke="#2A1D17" strokeWidth={4} />
    <rect x={2} y={40} width={16} height={16} fill="#E8C83A" />
  </g>
);
