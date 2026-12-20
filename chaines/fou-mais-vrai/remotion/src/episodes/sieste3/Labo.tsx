import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { floorTex, rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ampoule, Chaise } from './objets';

// Le laboratoire d'Edison (atelier en bois des années 1880) : fauteuil au centre, étagères de flacons,
// établi couvert d'ampoules, fenêtres à gauche d'où entre un soleil d'après-midi, porte à droite.
// Unités : mètres. Sol en y = 0, plafond en y = 3,4.
//   pièce : x ∈ [-5 ; 5], z ∈ [-4 ; 6] ; fauteuil en (0 ; 0) tourné vers +z
//   fenêtres dans le mur x = -5 (z = -1,5 et z = 2,5), porte dans le mur du fond (x = 1, z = -4) :
//   vue de face, elle s'ouvre juste derrière l'épaule d'Edison (les assistants y passent la tête)

export const CHAIR: V3 = [0, 0, 0];
export const DOOR: V3 = [1, 0, -4];

// Planches verticales des murs
const planches = (key: string, base: [number, number, number]) => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d')!;
  const r = rand(key.length * 13);
  for (let i = 0; i < 8; i++) {
    const t = 0.85 + r() * 0.25;
    g.fillStyle = `rgb(${base[0] * t},${base[1] * t},${base[2] * t})`;
    g.fillRect(i * 64, 0, 64, 512);
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.fillRect(i * 64, 0, 4, 512);
    for (let k = 0; k < 6; k++) {
      g.strokeStyle = `rgba(50,25,10,${0.08 + r() * 0.1})`;
      g.lineWidth = 2;
      const x = i * 64 + 8 + r() * 48;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 5, 170, x - 5, 340, x + 2, 512); g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Flacons de chimie sur les étagères (trois teintes de verre)
const Flacons: React.FC = () => {
  const { geo, sets } = useMemo(() => {
    const r = rand(29);
    const sets: THREE.Matrix4[][] = [[], [], []];
    for (const y of [1.32, 1.82, 2.32]) for (let x = -4.4; x < 4.4; x += 0.16 + r() * 0.12) {
      if (r() < 0.18 || (x > 0.3 && x < 1.9)) continue;
      const h = 0.14 + r() * 0.2;
      sets[Math.floor(r() * 3)].push(place(x, y + h / 2, -3.8 + r() * 0.12, 0, 0.05 + r() * 0.04, h, 0.05 + r() * 0.04));
    }
    return { geo: new THREE.CylinderGeometry(1, 1, 1, 12), sets };
  }, []);
  const mats = useMemo(() => ['#c27a2a', '#4f8a5a', '#8fb4d0'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.12 })), []);
  return <>{sets.map((m, i) => <Instanced key={i} geo={geo} mat={mats[i]} mats={m} />)}</>;
};

// Poussière dans le rayon de soleil
const Poussiere: React.FC<{ frame: number }> = ({ frame }) => {
  const pts = useMemo(() => {
    const r = rand(41);
    return Array.from({ length: 160 }, () => ({ x: -4.5 + r() * 6, y: 0.3 + r() * 2.6, z: -2.5 + r() * 6, p: r() * 6.28 }));
  }, []);
  const geo = useMemo(() => new THREE.SphereGeometry(0.008, 6, 4), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fff2cc', transparent: true, opacity: 0.7 }), []);
  const mats = useMemo(() => pts.map((p) => place(p.x + Math.sin(frame / 50 + p.p) * 0.08, p.y + Math.sin(frame / 70 + p.p * 2) * 0.05, p.z)), [pts, frame]);
  return <Instanced geo={geo} mat={mat} mats={mats} />;
};

// Rayon de lumière (volume additif très léger)
const Rayon: React.FC<{ from: V3; to: V3; w: number; k?: number }> = ({ from, to, w, k = 1 }) => {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const d = b.clone().sub(a);
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() };
  }, [from, to]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[w * 0.7, w, len, 4, 1, true]} />
      <meshBasicMaterial color="#ffd9a0" transparent opacity={0.07 * k} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

export type LaboProps = { frame: number; soir?: boolean; door?: number; chair?: boolean; bulbs?: number };


export const Labo: React.FC<LaboProps> = ({ frame, soir = false, door = 0.8, chair = true, bulbs = 1 }) => {
  const mats = useMemo(() => {
    const f = floorTex().clone(); f.needsUpdate = true; f.repeat.set(10, 10);
    const w = planches('mur', [150, 104, 66]); w.repeat.set(4, 1);
    const ceil = planches('plafond', [120, 84, 54]); ceil.repeat.set(6, 1);
    return {
      floor: new THREE.MeshStandardMaterial({ map: f, roughness: 0.7 }),
      wall: new THREE.MeshStandardMaterial({ map: w, roughness: 0.85, side: THREE.DoubleSide }),
      ceil: new THREE.MeshStandardMaterial({ map: ceil, roughness: 0.9, side: THREE.DoubleSide }),
      wood: new THREE.MeshStandardMaterial({ color: '#6b4428', roughness: 0.6 }),
      dark: new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 0.6 }),
      brass: new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 0.9, roughness: 0.3 }),
      copper: new THREE.MeshStandardMaterial({ color: '#b8633a', metalness: 0.85, roughness: 0.35 }),
      sky: new THREE.MeshBasicMaterial({ color: soir ? '#ffb070' : '#fff1d0' }),
      board: new THREE.MeshStandardMaterial({ map: textTex('tableau-edison', 1024, 512, '#2a332c', [
        { text: 'R = V / I', size: 90, y: 120, color: '#e8e6dc', weight: 700, font: 'Georgia, serif' },
        { text: 'MENLO PARK', size: 84, y: 260, color: '#e8e6dc', weight: 700, font: 'Georgia, serif' },
        { text: 'filament : carbone', size: 64, y: 390, color: '#f0d890', weight: 700, font: 'Georgia, serif' },
      ]), roughness: 0.9 }),
    };
  }, [soir]);
  const sun = soir ? '#ff9a50' : '#ffd9a0';
  return (
    <group>
      <hemisphereLight args={['#ffe8c8', '#3a2414', soir ? 0.35 : 0.55]} />
      <directionalLight position={[-12, 6.5, 2]} intensity={soir ? 2.6 : 3.2} color={sun} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0005} />
      {/* sol, plafond et poutres */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} material={mats.floor} receiveShadow><planeGeometry args={[10, 10]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.4, 1]} material={mats.ceil}><planeGeometry args={[10, 10]} /></mesh>
      {[-2.5, 0, 2.5, 5].map((z) => <mesh key={z} position={[0, 3.28, z]} material={mats.dark}><boxGeometry args={[10, 0.24, 0.2]} /></mesh>)}
      {/* tapis sous le fauteuil */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.3]} receiveShadow><circleGeometry args={[1.5, 48]} /><meshStandardMaterial color="#7a3a2a" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.3]}><ringGeometry args={[1.25, 1.35, 48]} /><meshStandardMaterial color="#d9a24a" roughness={1} /></mesh>

      {/* mur du fond (z = -4) percé de la porte (x ∈ [0,45 ; 1,55]) : établi, étagères de flacons, ampoules en essai */}
      <mesh position={[-2.275, 1.7, -4]} material={mats.wall}><planeGeometry args={[5.45, 3.4]} /></mesh>
      <mesh position={[3.275, 1.7, -4]} material={mats.wall}><planeGeometry args={[3.45, 3.4]} /></mesh>
      <mesh position={[1, 2.8, -4]} material={mats.wall}><planeGeometry args={[1.1, 1.2]} /></mesh>
      {[0.42, 1.58].map((x) => <mesh key={x} position={[x, 1.1, -3.97]} material={mats.dark}><boxGeometry args={[0.07, 2.2, 0.08]} /></mesh>)}
      <mesh position={[1, 2.22, -3.97]} material={mats.dark}><boxGeometry args={[1.23, 0.07, 0.08]} /></mesh>
      <group position={[0.45, 0, -4]} rotation={[0, door * 1.2, 0]}>
        <mesh position={[0.55, 1.1, 0.03]} material={mats.wood} castShadow><boxGeometry args={[1.1, 2.2, 0.05]} /></mesh>
        <mesh position={[0.95, 1.05, 0.07]} material={mats.brass}><sphereGeometry args={[0.04, 12, 8]} /></mesh>
      </group>
      {/* couloir derrière la porte */}
      <mesh position={[1, 1.7, -6.5]}><planeGeometry args={[4, 3.4]} /><meshStandardMaterial color="#6a4a32" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.002, -5.2]}><planeGeometry args={[4, 2.6]} /><meshStandardMaterial color="#4a3020" /></mesh>
      <pointLight position={[1, 2.4, -5.4]} intensity={2.2} distance={4} decay={2} color="#ffd9a0" />
      {[[-2.4, 3.9], [3.2, 2.6]].map(([x, w]) => (
        <group key={x}>
          <mesh position={[x, 0.88, -3.6]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[w, 0.08, 0.8]} /></mesh>
          {[x - w / 2 + 0.1, x + w / 2 - 0.1].map((lx) => <mesh key={lx} position={[lx, 0.42, -3.6]} material={mats.wood}><boxGeometry args={[0.1, 0.84, 0.7]} /></mesh>)}
          {[1.3, 1.8, 2.3].map((y) => <mesh key={y} position={[x, y, -3.78]} material={mats.wood}><boxGeometry args={[w, 0.04, 0.34]} /></mesh>)}
        </group>
      ))}
      <Flacons />
      {[-3.4, -2.6, -1.8, 2.4, 3.1].map((x, i) => <Ampoule key={x} at={[x, 1.02, -3.45]} on={bulbs * (i % 2 ? 1 : 0.6)} s={1.3} />)}
      {/* bobines de cuivre et appareils sur l'établi */}
      {[-1.2, -0.6, 3.8].map((x) => <mesh key={x} position={[x, 1.06, -3.5]} rotation={[0, 0, Math.PI / 2]} material={mats.copper} castShadow><cylinderGeometry args={[0.12, 0.12, 0.3, 24]} /></mesh>)}
      <mesh position={[4.1, 1.04, -3.3]} material={mats.dark} castShadow><boxGeometry args={[0.4, 0.28, 0.4]} /></mesh>
      {bulbs > 0 && <pointLight position={[-2.5, 1.3, -3.2]} intensity={2.2 * bulbs} distance={4} decay={2} color="#ffbe6a" />}

      {/* mur de gauche (x = -5) : deux fenêtres, le soleil entre en biais */}
      {[
        [-3.4, 2.2], [0.5, 1.2], [4.4, 3.2],
      ].map(([zc, w]) => <mesh key={zc} position={[-5, 1.7, zc]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[w, 3.4]} /></mesh>)}
      {[-1.5, 2.5].map((z) => (
        <group key={z}>
          <mesh position={[-5, 0.5, z]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[1.6, 1]} /></mesh>
          <mesh position={[-5, 3.0, z]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[1.6, 0.8]} /></mesh>
          <mesh position={[-5.25, 1.8, z]} rotation={[0, Math.PI / 2, 0]} material={mats.sky}><planeGeometry args={[1.6, 1.6]} /></mesh>
          {[-0.78, 0, 0.78].map((d) => <mesh key={d} position={[-5, 1.8, z + d]} material={mats.dark}><boxGeometry args={[0.08, 1.6, 0.06]} /></mesh>)}
          {[1.0, 1.8, 2.6].map((y) => <mesh key={y} position={[-5, y, z]} material={mats.dark}><boxGeometry args={[0.08, 0.06, 1.6]} /></mesh>)}
          <Rayon from={[-5, 1.8, z]} to={[0.8, 0, z + 1.2]} w={0.9} k={soir ? 1.3 : 1} />
        </group>
      ))}

      {/* mur de droite (x = 5) */}
      <mesh position={[5, 1.7, 1]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[10, 3.4]} /></mesh>

      {/* mur de devant (z = 6) : tableau noir et armoire */}
      <mesh position={[0, 1.7, 6]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[10, 3.4]} /></mesh>
      <mesh position={[-1, 1.8, 5.97]} rotation={[0, Math.PI, 0]} material={mats.board}><planeGeometry args={[2.4, 1.2]} /></mesh>
      <mesh position={[2.8, 1.1, 5.7]} material={mats.wood} castShadow><boxGeometry args={[1.4, 2.2, 0.5]} /></mesh>

      {/* ampoules suspendues */}
      {[[-2, 1.5], [2, 1.5], [-2, -1.6], [2, -1.6]].map(([x, z]) => (
        <group key={`${x}${z}`}>
          <mesh position={[x, 3.0, z]}><cylinderGeometry args={[0.005, 0.005, 0.8, 4]} /><meshStandardMaterial color="#111" /></mesh>
          <Ampoule at={[x, 2.55, z]} on={bulbs} s={1.4} />
        </group>
      ))}
      {bulbs > 0 && [[-2, 1.5], [2, 1.5]].map(([x, z]) => <pointLight key={`b${x}`} position={[x, 2.4, z]} intensity={2.4 * bulbs} distance={6} decay={2} color="#ffc070" />)}

      {/* guéridon et phonographe à droite du fauteuil */}
      <group position={[1.25, 0, 0.1]}>
        <mesh position={[0, 0.62, 0]} material={mats.wood} castShadow><cylinderGeometry args={[0.32, 0.32, 0.04, 24]} /></mesh>
        <mesh position={[0, 0.31, 0]} material={mats.wood}><cylinderGeometry args={[0.04, 0.06, 0.62, 10]} /></mesh>
        <mesh position={[0, 0.72, 0]} material={mats.dark} castShadow><boxGeometry args={[0.32, 0.16, 0.26]} /></mesh>
        <mesh position={[0.12, 1.0, -0.1]} rotation={[0.5, 0, -0.6]} material={mats.brass} castShadow><coneGeometry args={[0.2, 0.42, 24, 1, true]} /></mesh>
      </group>
      {chair && <Chaise at={CHAIR} />}
      <Poussiere frame={frame} />
    </group>
  );
};
