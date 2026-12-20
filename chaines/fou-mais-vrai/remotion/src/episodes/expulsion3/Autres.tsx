import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { floorTex, rand } from '../../three/textures';

// Décors secondaires de l'épisode 4 : tribunal, conférence de presse, studio de jeux vidéo
// (foule de 200 employés), journal posé sur une table.

const WOOD = new THREE.MeshStandardMaterial({ color: '#7a4a28', roughness: 0.5 });
const WOOD_D = new THREE.MeshStandardMaterial({ color: '#4a2a16', roughness: 0.55 });
const GOLD = new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 1, roughness: 0.3 });

// --- Tribunal : boiseries, estrade du juge, balance dorée, bancs du public
export const Tribunal: React.FC<{ frame: number; gavel: number }> = ({ gavel }) => {
  const panel = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#6a3e20'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#4a2a14'; g.lineWidth = 8;
    g.strokeRect(16, 16, 224, 224); g.strokeRect(40, 40, 176, 176);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 2); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 });
  }, []);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.4 }), []);
  const benches = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let r = 0; r < 4; r++) for (const x of [-2.4, 2.4]) out.push(place(x, 0.45, 2 + r * 1.3));
    return out;
  }, []);
  const benchGeo = useMemo(() => new THREE.BoxGeometry(3.4, 0.9, 0.5), []);
  const hit = Math.max(0, Math.sin(Math.min(1, Math.max(0, gavel)) * Math.PI));
  return (
    <group>
      <color attach="background" args={['#1a0e08']} />
      <fog attach="fog" args={['#2a1a10', 8, 24]} />
      <hemisphereLight args={['#ffe2b8', '#2a1408', 0.7]} />
      <spotLight position={[0, 6, 3]} angle={0.6} penumbra={0.8} intensity={70} distance={16} decay={2} color="#ffdcae" castShadow />
      <pointLight position={[0, 4, -3]} intensity={12} color="#ffc070" distance={10} decay={2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={floor} receiveShadow><planeGeometry args={[14, 16]} /></mesh>
      <mesh position={[0, 3, -5]} material={panel}><planeGeometry args={[14, 6]} /></mesh>
      {[-7, 7].map((x) => <mesh key={x} position={[x, 3, 0]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={panel}><planeGeometry args={[16, 6]} /></mesh>)}
      {/* emblème : balance */}
      <group position={[0, 4.3, -4.95]}>
        <mesh><circleGeometry args={[0.9, 48]} /><meshStandardMaterial color="#e2b450" metalness={1} roughness={0.25} /></mesh>
        <mesh position={[0, 0, 0.02]}><circleGeometry args={[0.75, 48]} /><meshStandardMaterial color="#5a2a14" /></mesh>
        <mesh position={[0, 0, 0.04]} material={GOLD}><boxGeometry args={[0.06, 0.9, 0.02]} /></mesh>
        <mesh position={[0, 0.35, 0.04]} material={GOLD}><boxGeometry args={[1.0, 0.05, 0.02]} /></mesh>
        {[-0.45, 0.45].map((x) => <mesh key={x} position={[x, 0.05, 0.05]} rotation={[0, 0, Math.PI]} material={GOLD}><coneGeometry args={[0.18, 0.15, 24, 1, true]} /></mesh>)}
      </group>
      {/* estrade du juge */}
      <mesh position={[0, 0.3, -3.6]} material={WOOD_D} receiveShadow><boxGeometry args={[6, 0.6, 2.2]} /></mesh>
      <mesh position={[0, 1.15, -2.65]} material={WOOD} castShadow><boxGeometry args={[4.4, 1.1, 0.3]} /></mesh>
      <mesh position={[0, 1.72, -2.8]} material={WOOD_D}><boxGeometry args={[4.6, 0.06, 0.7]} /></mesh>
      {/* marteau */}
      <group position={[0.9, 1.78 + hit * 0.35, -2.75]} rotation={[0, 0, -0.3 - hit * 0.6]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={WOOD_D}><cylinderGeometry args={[0.07, 0.07, 0.24, 16]} /></mesh>
        <mesh position={[0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={WOOD}><cylinderGeometry args={[0.018, 0.018, 0.34, 8]} /></mesh>
      </group>
      {/* barre et bancs */}
      <mesh position={[0, 0.5, 0.9]} material={WOOD}><boxGeometry args={[8, 1, 0.12]} /></mesh>
      <Instanced geo={benchGeo} mat={WOOD_D} mats={benches} shadow />
      {/* drapeau */}
      <mesh position={[-3.2, 1.6, -4.6]} material={WOOD_D}><cylinderGeometry args={[0.03, 0.03, 3.2, 8]} /></mesh>
      <mesh position={[-2.75, 2.7, -4.6]}><planeGeometry args={[0.9, 0.6]} /><meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} /></mesh>
      <mesh position={[-2.75, 2.7, -4.59]}><circleGeometry args={[0.15, 32]} /><meshStandardMaterial color="#c8102e" /></mesh>
    </group>
  );
};

// --- Conférence de presse : estrade, pupitre, fond logo, micros, flashs des photographes
export const Presse: React.FC<{ frame: number }> = ({ frame }) => {
  const backdrop = useMemo(() => textTex('presse-fond', 1024, 512, '#1d3b66', [{ text: 'CONFÉRENCE DE PRESSE', size: 64, y: 230, color: '#e8eef6' }, { text: '記者会見', size: 80, y: 340, color: '#9fb8d8', font: '"Hiragino Sans", sans-serif' }]), []);
  const flashes = [0, 1, 2, 3, 4].map((i) => ((frame + i * 17) % 23) < 2);
  return (
    <group>
      <color attach="background" args={['#0c1220']} />
      <hemisphereLight args={['#c8d8ff', '#1a1e28', 0.6]} />
      <spotLight position={[0, 5, 4]} angle={0.5} penumbra={0.7} intensity={70} distance={14} decay={2} color="#f4f6ff" castShadow />
      <mesh position={[0, 2, -2.5]}><planeGeometry args={[7, 4]} /><meshStandardMaterial map={backdrop} roughness={0.6} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#2a2e38" /></mesh>
      <mesh position={[0, 0.15, -1.2]} receiveShadow><boxGeometry args={[6, 0.3, 2.6]} /><meshStandardMaterial color="#3a4250" /></mesh>
      {/* pupitre et bouquet de micros */}
      <mesh position={[0, 0.85, -0.45]} castShadow><boxGeometry args={[0.9, 1.1, 0.5]} /><meshStandardMaterial color="#1d3b66" /></mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const a = -0.6 + i * 0.2;
        return (
          <group key={i} position={[Math.sin(a) * 0.15, 1.42, -0.25]} rotation={[-0.6, a, 0]}>
            <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.008, 0.008, 0.25, 6]} /><meshStandardMaterial color="#222" /></mesh>
            <mesh position={[0, 0.27, 0]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color={['#c0302a', '#222', '#2f6b9a', '#e8e6e0', '#222', '#d9a845', '#222'][i]} /></mesh>
          </group>
        );
      })}
      {/* photographes au premier plan : flashs */}
      {flashes.map((on, i) => on ? <pointLight key={i} position={[-2 + i, 1.8, 3]} intensity={60} distance={8} decay={2} color="#ffffff" /> : null)}
      {flashes.map((on, i) => (
        <mesh key={`f${i}`} position={[-2 + i, 1.8, 3]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color={on ? '#ffffff' : '#333333'} /></mesh>
      ))}
    </group>
  );
};

// --- Studio de jeux vidéo : grand plateau, rangées de postes, 200 silhouettes
// `leave` (0 → 1) : la moitié d'entre elles se lève et part vers la sortie (x > 0 → porte en z = 14)
const FIG = {
  body: new THREE.CapsuleGeometry(0.2, 0.45, 4, 10).translate(0, 0.5, 0),
  head: new THREE.SphereGeometry(0.2, 14, 10).translate(0, 1.05, 0),
};
export const Studio: React.FC<{ frame: number; leave: number; shown: number }> = ({ frame, leave, shown }) => {
  const people = useMemo(() => {
    const r = rand(31);
    return Array.from({ length: 200 }, (_, i) => {
      const row = Math.floor(i / 20), col = i % 20;
      return { x: -9.5 + col * 1.0 + (r() - 0.5) * 0.1, z: -12 + row * 1.6, goes: r() < 0.48, delay: r() * 0.4, sh: r() };
    });
  }, []);
  const mats = useMemo(() => {
    const stay: THREE.Matrix4[] = [], go: THREE.Matrix4[] = [];
    people.forEach((p, i) => {
      if (i / 200 > shown) return;
      if (p.goes) {
        const t = Math.max(0, Math.min(1, (leave - p.delay) / 0.6));
        if (t >= 1) return;
        const x = p.x + (0 - p.x) * t * 0.3, z = p.z + (14 - p.z) * t;
        go.push(place(x, Math.abs(Math.sin(frame / 3 + i)) * 0.05 * (t > 0 ? 1 : 0), z, t > 0 ? Math.PI : 0));
      } else stay.push(place(p.x, 0, p.z));
    });
    return { stay, go };
  }, [people, leave, frame, shown]);
  const desk = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let row = 0; row < 10; row++) out.push(place(0, 0.72, -12 + row * 1.6 - 0.55, 0, 21, 1, 1));
    return out;
  }, []);
  const deskGeo = useMemo(() => new THREE.BoxGeometry(1, 0.05, 0.6), []);
  const screenGeo = useMemo(() => new THREE.BoxGeometry(0.5, 0.3, 0.03), []);
  const M = useMemo(() => ({
    desk: new THREE.MeshStandardMaterial({ color: '#3a4250' }),
    screen: new THREE.MeshStandardMaterial({ color: '#0e1a28', emissive: '#7fd0ff', emissiveIntensity: 1.2 }),
    stay: new THREE.MeshStandardMaterial({ color: '#8fa6c4' }),
    go: new THREE.MeshStandardMaterial({ color: '#d8734a' }),
    head: new THREE.MeshStandardMaterial({ color: '#f1ece2' }),
  }), []);
  const screens = useMemo(() => people.map((p) => place(p.x, 1.0, p.z - 0.75)), [people]);
  const exitTex = useMemo(() => textTex('sortie', 512, 192, '#1f8a4a', [{ text: '非常口  SORTIE', size: 64, y: 100, color: '#ffffff', font: '"Hiragino Sans", Nunito, sans-serif' }]), []);
  return (
    <group>
      <color attach="background" args={['#0a0e18']} />
      <fog attach="fog" args={['#0a0e18', 10, 40]} />
      <hemisphereLight args={['#9ab0d8', '#141820', 0.7]} />
      <directionalLight position={[6, 12, 10]} intensity={1.6} color="#dfe8ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#20262f" /></mesh>
      <Instanced geo={deskGeo} mat={M.desk} mats={desk} />
      <Instanced geo={screenGeo} mat={M.screen} mats={screens} />
      <Instanced geo={FIG.body} mat={M.stay} mats={mats.stay} />
      <Instanced geo={FIG.head} mat={M.head} mats={mats.stay} />
      <Instanced geo={FIG.body} mat={M.go} mats={mats.go} />
      <Instanced geo={FIG.head} mat={M.head} mats={mats.go} />
      <mesh position={[0, 2.6, 14.5]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.6, 0.6]} /><meshStandardMaterial map={exitTex} emissiveMap={exitTex} emissive="#ffffff" emissiveIntensity={1.2} /></mesh>
      <pointLight position={[0, 2.4, 13.5]} intensity={8} color="#4fe08a" distance={8} decay={2} />
    </group>
  );
};

// --- Journal posé à plat : une, titre, photo
export const Journal: React.FC<{ titre: string[]; date: string }> = ({ titre, date }) => {
  const tex = useMemo(() => {
    const lines = [
      { text: 'LE QUOTIDIEN', size: 92, y: 90, weight: 900 },
      { text: date, size: 36, y: 160, weight: 700, color: '#555' },
      ...titre.map((t, i) => ({ text: t, size: 84, y: 290 + i * 100, color: i === 0 ? '#1a1a1a' : '#b5302a' })),
    ];
    return textTex(`journal-${titre.join('|')}`, 1024, 1400, '#f2efe6', lines);
  }, [titre, date]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow><planeGeometry args={[0.6, 0.82]} /><meshStandardMaterial map={tex} roughness={0.95} color="#c9c5bb" /></mesh>
      {/* colonnes de texte et photo */}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0.12, 0.001, 0.05 + i * 0.03]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.28, 0.008]} /><meshBasicMaterial color="#8a8780" /></mesh>)}
      <mesh position={[-0.14, 0.001, 0.17]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.24, 0.24]} /><meshStandardMaterial color="#9aa0a6" /></mesh>
    </group>
  );
};
