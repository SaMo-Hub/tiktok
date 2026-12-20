import React, { useMemo } from 'react';
import * as THREE from 'three';
import { beamTex, carpetTex, floorTex, lacquerTex, silkTex } from '../../three/textures';

// Grande salle du trône des Han : 40 m de profondeur. La jarre est au centre (origine),
// le trône au fond (z = -16), l'entrée derrière la caméra (z = +14).
// `mood` : 'jour' (bougies et claustras dorées), 'nuit' (lune bleue, une seule lampe), 'abandon' (poussière, rayons).

export type Mood = 'jour' | 'nuit' | 'abandon';

const GOLD = new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 1, roughness: 0.3 });
const DARKWOOD = new THREE.MeshStandardMaterial({ color: '#2b140c', roughness: 0.6 });
const STONE = new THREE.MeshStandardMaterial({ color: '#8f8577', roughness: 0.85 });
const FLAME = new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffb347', emissiveIntensity: 8 });
const LANTERN = new THREE.MeshStandardMaterial({ color: '#c8281c', emissive: '#ff4a1c', emissiveIntensity: 2.6, roughness: 0.7 });
const LANTERN_OFF = new THREE.MeshStandardMaterial({ color: '#5a1a14', roughness: 0.8 });

// Mur laqué à panneaux encadrés d'or
const panelTex = () => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#3a1410';
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 256) for (let x = 0; x < 512; x += 128) {
    g.fillStyle = '#4e1d15';
    g.fillRect(x + 12, y + 14, 104, 228);
    g.strokeStyle = '#9c7a3a'; g.lineWidth = 5;
    g.strokeRect(x + 12, y + 14, 104, 228);
    g.lineWidth = 2;
    g.strokeRect(x + 26, y + 30, 76, 196);
    g.beginPath(); g.arc(x + 64, y + 128, 22, 0, Math.PI * 2); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 2);
  return t;
};

// Écran de claustra (papier lumineux derrière un treillis de bois)
const latticeTex = () => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 384;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ffe2a8';
  g.fillRect(0, 0, 256, 384);
  g.strokeStyle = '#3a1a0c';
  g.lineWidth = 9;
  for (let x = 0; x <= 256; x += 42) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 0; y <= 384; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.lineWidth = 6;
  for (let y = 21; y < 384; y += 84) for (let x = 21; x < 256; x += 84) g.strokeRect(x, y, 42, 42);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Paravent : nuages dorés sur laque noire
const screenTex = () => {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1c0d08';
  g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = '#d9a845';
  g.fillStyle = 'rgba(217,168,69,0.18)';
  g.lineWidth = 7;
  for (let i = 0; i < 14; i++) {
    const x = 60 + (i * 137) % 940, y = 70 + (i * 89) % 380, r = 30 + (i % 4) * 10;
    g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.arc(x + r * 1.4, y, r * 0.6, Math.PI, 0); g.arc(x + r * 2.4, y, r * 0.4, Math.PI, Math.PI * 2.2); g.fill(); g.stroke();
  }
  g.lineWidth = 16; g.strokeStyle = '#c99a3a';
  g.strokeRect(8, 8, 1008, 496);
  for (const x of [341, 682]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  // dragon stylisé au centre
  g.lineWidth = 10; g.strokeStyle = '#e8bf5a';
  g.beginPath(); g.moveTo(400, 300); g.bezierCurveTo(470, 180, 560, 360, 620, 230); g.bezierCurveTo(650, 170, 700, 200, 690, 250); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Rayon de lumière (volume additif dégradé) d'une fenêtre vers le sol
const shaftTex = () => {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,230,170,0.9)');
  gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 256);
  const side = g.createLinearGradient(0, 0, 64, 0);
  side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(0.3, 'rgba(0,0,0,0)'); side.addColorStop(0.7, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = side;
  g.fillRect(0, 0, 64, 256);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};
let SHAFT_TEX: THREE.Texture | null = null;
const Shaft: React.FC<{ from: V3; to: V3; w: number; opacity?: number }> = ({ from, to, w, opacity = 0.18 }) => {
  if (!SHAFT_TEX) SHAFT_TEX = shaftTex();
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  return (
    <group position={mid} quaternion={q}>
      {[0, Math.PI / 3, -Math.PI / 3].map((r) => (
        <mesh key={r} rotation={[0, r, 0]}><planeGeometry args={[w, len]} /><meshBasicMaterial map={SHAFT_TEX!} transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} opacity={opacity} fog={false} /></mesh>
      ))}
    </group>
  );
};
type V3 = [number, number, number];

const Pillar: React.FC<{ x: number; z: number; lacquer: THREE.Material }> = ({ x, z, lacquer }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.2, 0]} material={STONE} receiveShadow><cylinderGeometry args={[0.75, 0.85, 0.4, 24]} /></mesh>
    <mesh position={[0, 4.2, 0]} material={lacquer} castShadow receiveShadow><cylinderGeometry args={[0.45, 0.48, 7.6, 32]} /></mesh>
    {[0.6, 1.0, 7.4].map((y) => <mesh key={y} position={[0, y, 0]} material={GOLD}><cylinderGeometry args={[0.5, 0.5, y === 7.4 ? 0.5 : 0.12, 32]} /></mesh>)}
    {/* chapiteau à consoles */}
    <mesh position={[0, 8.1, 0]} material={DARKWOOD}><boxGeometry args={[1.6, 0.4, 1.6]} /></mesh>
    <mesh position={[0, 8.45, 0]} material={GOLD}><boxGeometry args={[1.9, 0.12, 1.9]} /></mesh>
  </group>
);

const Lantern: React.FC<{ x: number; y: number; z: number; on: boolean; light?: boolean }> = ({ x, y, z, on, light = false }) => (
  <group position={[x, y, z]}>
    <mesh position={[0, 1.4, 0]} material={DARKWOOD}><cylinderGeometry args={[0.012, 0.012, 2.8, 6]} /></mesh>
    <mesh scale={[1, 1.25, 1]} material={on ? LANTERN : LANTERN_OFF}><sphereGeometry args={[0.42, 24, 18]} /></mesh>
    {[-0.5, 0.5].map((dy) => <mesh key={dy} position={[0, dy, 0]} material={GOLD}><cylinderGeometry args={[0.2, 0.2, 0.08, 20]} /></mesh>)}
    <mesh position={[0, -0.8, 0]} material={on ? LANTERN : LANTERN_OFF}><cylinderGeometry args={[0.04, 0.12, 0.5, 8]} /></mesh>
    {on && light && <pointLight color="#ff8a4a" intensity={14} distance={12} decay={2} />}
  </group>
);

// Candélabre de bronze à trois bougies
const Candles: React.FC<{ x: number; z: number; on: boolean; light?: boolean }> = ({ x, z, on, light = false }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.9, 0]} material={GOLD}><cylinderGeometry args={[0.05, 0.12, 1.8, 12]} /></mesh>
    <mesh position={[0, 0.06, 0]} material={GOLD}><cylinderGeometry args={[0.35, 0.4, 0.12, 16]} /></mesh>
    <mesh position={[0, 1.8, 0]} rotation={[0, 0, Math.PI / 2]} material={GOLD}><cylinderGeometry args={[0.03, 0.03, 0.9, 8]} /></mesh>
    {[-0.42, 0, 0.42].map((dx) => (
      <group key={dx} position={[dx, 1.85, 0]}>
        <mesh position={[0, 0.12, 0]} material={new THREE.MeshStandardMaterial({ color: '#f2e6c8', roughness: 0.6 })}><cylinderGeometry args={[0.05, 0.05, 0.24, 10]} /></mesh>
        {on && <mesh position={[0, 0.3, 0]} scale={[1, 1.9, 1]} material={FLAME}><sphereGeometry args={[0.045, 10, 8]} /></mesh>}
      </group>
    ))}
    {on && light && <pointLight position={[0, 2.3, 0]} color="#ffb04a" intensity={10} distance={9} decay={2} />}
  </group>
);

// Brûle-parfum tripode (fumée en volutes = sphères translucides)
const Burner: React.FC<{ x: number; z: number; frame: number }> = ({ x, z, frame }) => (
  <group position={[x, 0, z]}>
    {[0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2;
      return <mesh key={i} position={[Math.sin(a) * 0.35, 0.3, Math.cos(a) * 0.35]} material={GOLD}><cylinderGeometry args={[0.05, 0.08, 0.6, 8]} /></mesh>;
    })}
    <mesh position={[0, 0.85, 0]} material={GOLD}><sphereGeometry args={[0.55, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0, 0.85, 0]} rotation={[Math.PI, 0, 0]} material={GOLD}><sphereGeometry args={[0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4]} /></mesh>
    {[0, 1, 2, 3].map((i) => {
      const t = ((frame / 90 + i / 4) % 1);
      return (
        <mesh key={`s${i}`} position={[Math.sin(t * 6 + i) * 0.15, 1.5 + t * 2.2, 0]} scale={0.25 + t * 0.5}>
          <sphereGeometry args={[0.5, 12, 10]} />
          <meshStandardMaterial color="#d8d0c8" transparent opacity={0.22 * (1 - t)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

export const Salle: React.FC<{ mood?: Mood; frame: number; throne?: boolean; ceiling?: boolean }> = ({ mood = 'jour', frame, throne = true, ceiling = true }) => {
  const mats = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.22, metalness: 0.08 }),
    carpet: new THREE.MeshStandardMaterial({ map: carpetTex(), roughness: 0.95 }),
    lacquer: new THREE.MeshStandardMaterial({ map: lacquerTex(), roughness: 0.32 }),
    beam: new THREE.MeshStandardMaterial({ map: beamTex(), roughness: 0.6 }),
    silk: new THREE.MeshStandardMaterial({ map: silkTex(), roughness: 0.75, side: THREE.DoubleSide }),
    wall: new THREE.MeshStandardMaterial({ map: panelTex(), roughness: 0.45, metalness: 0.1 }),
    lattice: new THREE.MeshStandardMaterial({ map: latticeTex(), emissiveMap: latticeTex(), emissive: '#ffcf80', emissiveIntensity: 1.4 }),
    latticeNight: new THREE.MeshStandardMaterial({ map: latticeTex(), emissiveMap: latticeTex(), emissive: '#7f9cff', emissiveIntensity: 1.2 }),
    screen: new THREE.MeshStandardMaterial({ map: screenTex(), roughness: 0.4, metalness: 0.3 }),
  }), []);
  const lit = mood === 'jour';
  const pillarsZ = [8, 4, 0, -4, -8, -12];
  return (
    <group>
      {/* ambiance */}
      <color attach="background" args={[mood === 'nuit' ? '#04060f' : mood === 'abandon' ? '#120c08' : '#140806']} />
      <fog attach="fog" args={[mood === 'nuit' ? '#0a1430' : mood === 'abandon' ? '#3a2e22' : '#4a2a14', 6, 36]} />
      <hemisphereLight args={[mood === 'nuit' ? '#3a4a9a' : '#ffd9a8', '#2a120a', mood === 'nuit' ? 0.35 : lit ? 0.45 : 0.25]} />
      {/* sol, tapis, murs, plafond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={mats.floor} receiveShadow><planeGeometry args={[26, 44]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={mats.carpet} receiveShadow><planeGeometry args={[3.4, 30]} /></mesh>
      <mesh position={[0, 5, -18.5]} material={mats.wall}><planeGeometry args={[26, 12]} /></mesh>
      {[-11, 11].map((x) => <mesh key={x} position={[x, 5, -4]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[44, 12]} /></mesh>)}
      {ceiling && <mesh position={[0, 10.6, -4]} rotation={[Math.PI / 2, 0, 0]} material={DARKWOOD}><planeGeometry args={[26, 44]} /></mesh>}
      {/* claustras lumineuses entre les piliers, sur les murs latéraux */}
      {[-10.9, 10.9].map((x) => pillarsZ.slice(0, 5).map((z) => (
        <mesh key={`${x}${z}`} position={[x, 3.6, z - 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={mood === 'nuit' ? mats.latticeNight : lit ? mats.lattice : mats.wall}>
          <planeGeometry args={[2.6, 4]} />
        </mesh>
      )))}
      {mood !== 'nuit' && [-8, -4, 0, 4].map((z) => <Shaft key={`s${z}`} from={[-10.6, 4.6, z]} to={[-3.5, 0, z + 2.2]} w={2.6} opacity={mood === 'abandon' ? 0.28 : 0.16} />)}
      {mood === 'nuit' && [-4, 0].map((z) => <Shaft key={`n${z}`} from={[-10.6, 4.6, z]} to={[-2.5, 0, z + 2]} w={2.4} opacity={0.12} />)}
      {/* piliers et poutres */}
      {[-5, 5].map((x) => pillarsZ.map((z) => <Pillar key={`${x}${z}`} x={x} z={z} lacquer={mats.lacquer} />))}
      {ceiling && pillarsZ.map((z) => <mesh key={`b${z}`} position={[0, 8.8, z]} material={mats.beam}><boxGeometry args={[22, 0.6, 0.5]} /></mesh>)}
      {[-5, 5].map((x) => <mesh key={`l${x}`} position={[x, 8.8, -2]} rotation={[0, Math.PI / 2, 0]} material={mats.beam}><boxGeometry args={[24, 0.6, 0.5]} /></mesh>)}
      {/* tentures de soie entre les piliers */}
      {[-5, 5].map((x) => pillarsZ.slice(1).map((z) => (
        <mesh key={`t${x}${z}`} position={[x * 1.0, 6.4, z + 2]} rotation={[0, Math.PI / 2, 0]} material={mats.silk}>
          <planeGeometry args={[3.4, 3]} />
        </mesh>
      )))}
      {/* estrade, trône, paravent */}
      {throne && (
        <group position={[0, 0, -15]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.2 + i * 0.4, -i * 0.7]} material={DARKWOOD} receiveShadow castShadow><boxGeometry args={[9 - i * 1.6, 0.4, 3.4 - i * 0.6]} /></mesh>
          ))}
          {[0, 1, 2].map((i) => <mesh key={`r${i}`} position={[0, 0.41 + i * 0.4, 1.7 - i * 0.7]} material={GOLD}><boxGeometry args={[9 - i * 1.6, 0.04, 0.06]} /></mesh>)}
          <mesh position={[0, 3.6, -2.4]} material={mats.screen}><boxGeometry args={[7, 4.6, 0.2]} /></mesh>
          <mesh position={[0, 6, -2.4]} material={GOLD}><boxGeometry args={[7.4, 0.25, 0.3]} /></mesh>
          {/* trône */}
          <group position={[0, 1.2, -1.1]}>
            <mesh position={[0, 0.55, 0]} material={mats.lacquer} castShadow><boxGeometry args={[2.2, 1.1, 1.3]} /></mesh>
            <mesh position={[0, 1.6, -0.55]} material={mats.lacquer} castShadow><boxGeometry args={[2.4, 2.2, 0.25]} /></mesh>
            <mesh position={[0, 2.75, -0.55]} material={GOLD}><boxGeometry args={[2.7, 0.18, 0.35]} /></mesh>
            {[-1.15, 1.15].map((x) => <mesh key={x} position={[x, 1.25, 0]} material={GOLD}><boxGeometry args={[0.18, 0.5, 1.3]} /></mesh>)}
            <mesh position={[0, 1.15, 0.05]} material={new THREE.MeshStandardMaterial({ color: '#d9a845', roughness: 0.8 })}><boxGeometry args={[1.9, 0.15, 1.1]} /></mesh>
          </group>
        </group>
      )}
      {/* mobilier : brûle-parfums, candélabres, lanternes */}
      <Burner x={-3.2} z={-12.5} frame={frame} />
      <Burner x={3.2} z={-12.5} frame={frame} />
      {[[-3.5, 6], [3.5, 6], [-3.5, -2], [3.5, -2], [-3.5, -10], [3.5, -10]].map(([x, z], i) => <Candles key={i} x={x} z={z} on={mood !== 'abandon' && (lit || i === 2)} light={i === 2 || i === 3 || (lit && i >= 4)} />)}
      {ceiling && [[-2.6, 6.2, 4], [2.6, 6.4, 1], [-2.6, 6.2, -3], [2.6, 6.4, -7], [-2.6, 6.2, -11], [2.6, 6.4, 7]].map(([x, y, z], i) => (
        <Lantern key={i} x={x} y={y} z={z} on={lit} light={lit && (i === 1 || i === 3)} />
      ))}
      {/* lumières principales selon l'ambiance */}
      {lit && <spotLight position={[3, 9, 6]} angle={0.55} penumbra={0.9} intensity={160} color="#ffd59a" distance={30} decay={2} castShadow shadow-mapSize={[2048, 2048]} />}
      {lit && <pointLight position={[0, 4, -12]} color="#ffb060" intensity={40} distance={18} decay={2} />}
      {mood === 'nuit' && <>
        <directionalLight position={[-10, 8, 2]} intensity={2.4} color="#8fa8ff" castShadow shadow-mapSize={[2048, 2048]} />
        <spotLight position={[-6, 9, 4]} angle={0.4} penumbra={1} intensity={120} color="#a8bcff" distance={28} decay={2} />
      </>}
      {mood === 'abandon' && <>
        <spotLight position={[-9, 9, 0]} angle={0.35} penumbra={0.7} intensity={260} color="#ffe2b0" distance={30} decay={2} castShadow />
        <pointLight position={[0, 6, 4]} intensity={12} color="#8a90a8" distance={20} decay={2} />
      </>}
    </group>
  );
};

// Grand vase de porcelaine bleu et blanc sur son socle (il ne bouge pas d'un millimètre)
const vaseTex = () => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#1f3f8a'; g.fillStyle = '#2a4fa0'; g.lineWidth = 6;
  for (const y of [60, 440]) { g.fillRect(0, y, 512, 18); }
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 85;
    g.beginPath(); g.moveTo(x, 380); g.bezierCurveTo(x + 30, 300, x - 20, 220, x + 20, 140); g.stroke();
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 12 + (k % 2) * 16, 300 - k * 45, 14, 7, 0.6, 0, Math.PI * 2); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
};

export const Vase: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.22, 0], [0.26, 0.08], [0.42, 0.45], [0.46, 0.75], [0.36, 1.05], [0.16, 1.25], [0.15, 1.45], [0.22, 1.55], [0.18, 1.58]].map(([r, y]) => new THREE.Vector2(r, y)), 64), []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ map: vaseTex(), roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 }), []);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.45, 0]} material={DARKWOOD} castShadow><cylinderGeometry args={[0.45, 0.5, 0.9, 8]} /></mesh>
      <mesh position={[0, 0.92, 0]} material={GOLD}><cylinderGeometry args={[0.5, 0.5, 0.05, 8]} /></mesh>
      <mesh geometry={geo} material={mat} position={[0, 0.95, 0]} castShadow />
    </group>
  );
};

// Rose des vents au sol autour de la jarre (vue du dessus) : huit branches, celle de l'ouest s'allume
export const Rose: React.FC<{ west: number }> = ({ west }) => (
  <group position={[0, 0.03, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[3.0, 3.12, 96]} /><meshStandardMaterial color="#e1b350" metalness={1} roughness={0.3} /></mesh>
    {Array.from({ length: 8 }, (_, k) => {
      const a = (k / 8) * Math.PI * 2;
      const on = k === 6 ? west : 0;
      return (
        <mesh key={k} position={[Math.sin(a) * 3.6, 0.01, Math.cos(a) * 3.6]} rotation={[-Math.PI / 2, 0, -a]}>
          <coneGeometry args={[0.28, 0.9 + on * 1.6, 3]} />
          <meshStandardMaterial color={on > 0 ? '#ff5a2a' : '#e1b350'} emissive={on > 0 ? '#ff3a10' : '#000000'} emissiveIntensity={on * 3} metalness={on > 0 ? 0 : 1} roughness={0.3} />
        </mesh>
      );
    })}
  </group>
);
