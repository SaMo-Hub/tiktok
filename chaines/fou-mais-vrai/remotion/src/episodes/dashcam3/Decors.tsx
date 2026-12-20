import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { textTex } from '../../three/Instanced';
import { NOINK } from '../../lib/ink';
import { canvasTex } from '../hasard3/Decors';
import { Ciel } from '../jarre3/Ville';

// Décors de l'épisode 36 (pourquoi tous les conducteurs russes filment la route). Unités : mètres.
// - Ville : avenue d'une ville russe en hiver, le long de z ; les voitures roulent vers -z (droite du conducteur = +x).
//   Chaussée x ∈ [-4 ; 4] (dessus à 0,01), trottoirs enneigés au-delà (dessus à TROTTOIR = 0,12), congères le long des
//   bordures, immeubles de panneaux à cinq étages (façades en x = ±FACADE_X), bouleaux, lampadaires, passage piéton en
//   z = PASSAGE_Z, kiosque à journaux en KIOSQUE (les faux témoins s'y cachent), voiture de police en option (`police`).
//   `ambiance` : 'matin' (aube rose d'hiver, Tcheliabinsk à 9 h 20), 'jour' (gris clair). `flash` 0 → 1 : le ciel blanchit.
// - Meteore : boule de feu + traînée + sillage de fumée le long d'un chemin dans le ciel (`t` 0 → 1).

export const TROTTOIR = 0.12;
export const FACADE_X = 11;
export const PASSAGE_Z = -7;
export const KIOSQUE: V3 = [6.2, TROTTOIR, -11];
export type Ambiance = 'matin' | 'jour';

const noink = (o: THREE.Object3D) => o.layers.set(NOINK);

// façade d'immeuble de panneaux : tranche de 12 m sur 5 étages (4 fenêtres par étage, balcons, joints de panneaux)
const facadeTex = (seed: number, base: string) => canvasTex(`dash-facade-${seed}-${base}`, 512, 600, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 600);
  const r = rand(seed);
  // joints de panneaux
  g.strokeStyle = 'rgba(60,60,70,0.35)'; g.lineWidth = 3;
  for (let y = 0; y <= 600; y += 120) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 600); g.stroke(); }
  for (let fl = 0; fl < 5; fl++) {
    for (let k = 0; k < 4; k++) {
      const x = k * 128 + 34, y = fl * 120 + 26;
      const lit = r() < 0.28;
      g.fillStyle = lit ? '#F8D888' : ['#2E3A50', '#3A4660', '#28324A'][Math.floor(r() * 3)];
      g.fillRect(x, y, 60, 64);
      g.strokeStyle = '#F2F0EA'; g.lineWidth = 6; g.strokeRect(x, y, 60, 64);
      g.beginPath(); g.moveTo(x + 30, y); g.lineTo(x + 30, y + 64); g.stroke();
      if (lit) { g.fillStyle = 'rgba(200,120,80,0.5)'; g.fillRect(x + 3, y + 3, 24, 58); }
      // balcon sous une fenêtre sur deux
      if ((k + fl) % 2 === 0 && fl > 0) {
        g.fillStyle = ['#8A8A90', '#9A7A6A', '#7A8A9A'][Math.floor(r() * 3)];
        g.fillRect(x - 16, y + 68, 92, 28);
        g.strokeStyle = 'rgba(30,30,40,0.6)'; g.lineWidth = 3; g.strokeRect(x - 16, y + 68, 92, 28);
      }
    }
  }
  // traînées d'humidité
  for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(80,80,90,0.08)'; g.fillRect(r() * 512, 0, 6 + r() * 10, 600); }
}, [1, 1]);

const neigeTex = () => canvasTex('dash-neige', 512, 512, (g) => {
  g.fillStyle = '#E6ECF2'; g.fillRect(0, 0, 512, 512);
  const r = rand(4);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#F4F8FC', '#D6DEE8', '#DCE4EE', '#FFFFFF'][Math.floor(r() * 4)]; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 4); }
}, [40, 40]);

// chaussée : asphalte mouillé, neige fondue sur les bords, traces de pneus
const routeTex = () => canvasTex('dash-route', 256, 512, (g) => {
  g.fillStyle = '#4E525A'; g.fillRect(0, 0, 256, 512);
  const r = rand(12);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#585C64', '#464A52', '#5E626A', '#3E424A'][Math.floor(r() * 4)]; g.fillRect(r() * 256, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  // neige tassée sur les bords et au centre
  g.fillStyle = 'rgba(220,226,234,0.75)';
  g.fillRect(0, 0, 22, 512); g.fillRect(234, 0, 22, 512);
  for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(220,226,234,0.5)'; g.fillRect(22 + r() * 14, r() * 512, 3 + r() * 6, 4 + r() * 10); g.fillRect(220 - r() * 14, r() * 512, 3 + r() * 6, 4 + r() * 10); }
  g.fillStyle = 'rgba(200,206,214,0.45)'; g.fillRect(120, 0, 16, 512);
  // ligne médiane
  g.fillStyle = '#E8E8E0'; for (let y = 0; y < 512; y += 128) g.fillRect(126, y, 5, 64);
}, [1, 30]);

const Immeuble: React.FC<{ x: number; z0: number; z1: number; cote: 1 | -1; seed: number; base: string }> = ({ x, z0, z1, cote, seed, base }) => {
  const L = z1 - z0, H = 15;
  const mat = useMemo(() => {
    const t = facadeTex(seed, base).clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(L / 12, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  }, [seed, base, L]);
  return (
    <group>
      <mesh position={[x + cote * 6, H / 2, (z0 + z1) / 2]} castShadow receiveShadow><boxGeometry args={[12, H, L]} /><meshStandardMaterial color={base} roughness={0.95} /></mesh>
      {/* façade côté avenue */}
      <mesh position={[x - cote * 0.02, H / 2, (z0 + z1) / 2]} rotation={[0, cote > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} material={mat} receiveShadow><planeGeometry args={[L, H]} /></mesh>
      {/* neige sur le toit */}
      <mesh position={[x + cote * 6, H + 0.15, (z0 + z1) / 2]}><boxGeometry args={[12.2, 0.3, L + 0.2]} /><meshStandardMaterial color="#F0F4F8" roughness={1} /></mesh>
    </group>
  );
};

// bouleau d'hiver : tronc blanc tacheté, branches nues
const bouleauTex = () => canvasTex('dash-bouleau', 64, 256, (g) => {
  g.fillStyle = '#EEEAE0'; g.fillRect(0, 0, 64, 256);
  const r = rand(3);
  for (let i = 0; i < 26; i++) { g.fillStyle = '#2A2622'; g.fillRect(r() * 64, r() * 256, 8 + r() * 22, 2 + r() * 4); }
}, [1, 1]);
export const Bouleau: React.FC<{ at: V3; s?: number; seed?: number }> = ({ at, s = 1, seed = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: bouleauTex(), roughness: 0.9 }), []);
  const br = useMemo(() => { const r = rand(seed); return Array.from({ length: 9 }, (_, i) => ({ y: 2.6 + i * 0.45 + r() * 0.3, a: r() * 6.28, l: 1.4 + r() * 1.4, p: 0.5 + r() * 0.5 })); }, [seed]);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 3, 0]} material={mat} castShadow><cylinderGeometry args={[0.09, 0.15, 6, 8]} /></mesh>
      {br.map((b, i) => (
        <group key={i} position={[0, b.y, 0]} rotation={[0, b.a, 0]}>
          <mesh position={[b.l / 2 * Math.sin(b.p), b.l / 2 * Math.cos(b.p), 0]} rotation={[0, 0, -b.p]}><cylinderGeometry args={[0.015, 0.04, b.l, 5]} /><meshStandardMaterial color="#4A3A34" roughness={1} /></mesh>
        </group>
      ))}
      {/* neige au pied */}
      <mesh position={[0, 0.02, 0]} scale={[1, 0.25, 1]}><sphereGeometry args={[0.5, 10, 6]} /><meshStandardMaterial color="#F2F6FA" roughness={1} /></mesh>
    </group>
  );
};

const Lampadaire: React.FC<{ at: V3; cote: 1 | -1; on?: boolean }> = ({ at, cote, on = false }) => (
  <group position={at}>
    <mesh position={[0, 4, 0]} castShadow><cylinderGeometry args={[0.07, 0.12, 8, 8]} /><meshStandardMaterial color="#9A9A98" roughness={0.9} /></mesh>
    <mesh position={[-cote * 0.9, 7.9, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 1.8, 6]} /><meshStandardMaterial color="#9A9A98" /></mesh>
    <mesh position={[-cote * 1.7, 7.8, 0]}><boxGeometry args={[0.5, 0.14, 0.24]} /><meshStandardMaterial color={on ? '#FFE0A0' : '#C8C8C0'} emissive={on ? '#FFC870' : '#000000'} emissiveIntensity={on ? 1.5 : 0} /></mesh>
  </group>
);

// kiosque à journaux bleu (ГАЗЕТЫ)
export const Kiosque: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => {
  const enseigne = useMemo(() => textTex('dash-kiosque', 512, 128, '#1E4A9A', [{ text: 'ГАЗЕТЫ', size: 84, y: 66, color: '#F4F1EA', weight: 900 }], '#F4F1EA'), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow><boxGeometry args={[2.4, 2.5, 1.8]} /><meshStandardMaterial color="#3A6AB8" roughness={0.7} /></mesh>
      <mesh position={[-1.21, 1.35, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.4, 0.9]} /><meshStandardMaterial color="#F8E8B0" emissive="#F8D890" emissiveIntensity={0.35} /></mesh>
      <mesh position={[-1.22, 2.25, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.7, 0.42]} /><meshStandardMaterial map={enseigne} /></mesh>
      <mesh position={[0, 2.62, 0]}><boxGeometry args={[2.6, 0.22, 2.0]} /><meshStandardMaterial color="#F2F6FA" roughness={1} /></mesh>
    </group>
  );
};

// panneau de rue bleu
const Plaque: React.FC<{ at: V3; ry?: number; text: string }> = ({ at, ry = 0, text }) => {
  const t = useMemo(() => textTex(`dash-plaque-${text}`, 512, 128, '#1E4A9A', [{ text, size: Math.min(80, Math.floor(820 / text.length)), y: 66, color: '#F4F1EA', weight: 900 }], '#F4F1EA'), [text]);
  return <mesh position={at} rotation={[0, ry, 0]}><planeGeometry args={[2.2, 0.55]} /><meshStandardMaterial map={t} /></mesh>;
};

export const Ville: React.FC<{ ambiance?: Ambiance; flash?: number; lampes?: boolean; children?: React.ReactNode }> = ({ ambiance = 'matin', flash = 0, lampes = true, children }) => {
  const route = useMemo(() => new THREE.MeshStandardMaterial({ map: routeTex(), roughness: 0.55 }), []);
  const neige = useMemo(() => new THREE.MeshStandardMaterial({ map: neigeTex(), roughness: 1 }), []);
  const matin = ambiance === 'matin';
  const sky = matin ? ['#46568a', '#a8a8c8', '#f4c8a8'] : ['#7a8aa4', '#b4bccc', '#e0e2e6'];
  const arbres = useMemo(() => { const r = rand(9); const out: { x: number; z: number; s: number }[] = []; for (let z = 30; z > -150; z -= 9 + r() * 4) { out.push({ x: 7.6, z, s: 0.9 + r() * 0.3 }); out.push({ x: -7.6, z: z - 4, s: 0.9 + r() * 0.3 }); } return out; }, []);
  const blocs = useMemo(() => {
    const cols = ['#C8C0B0', '#B8BCC0', '#D0C4AC', '#BFC6C2'];
    const out: { cote: 1 | -1; z0: number; z1: number; seed: number; base: string }[] = [];
    let i = 0;
    for (const cote of [1, -1] as const) for (let z = 40; z > -200; z -= 64) { out.push({ cote, z0: z - 60, z1: z, seed: 3 + i, base: cols[i % 4] }); i++; }
    return out;
  }, []);
  return (
    <group>
      <Ciel top={sky[0]} mid={sky[1]} horizon={sky[2]} id={`dash-${ambiance}`} />
      <fog attach="fog" args={[sky[2], 40, 260]} />
      <hemisphereLight args={[matin ? '#d8d0e8' : '#e0e6f0', '#8a90a0', 1.0 + flash * 2.5]} />
      <directionalLight position={matin ? [-30, 9, -40] : [10, 30, 10]} intensity={(matin ? 2.2 : 1.4) + flash * 3} color={matin ? '#ffc8a0' : '#f0f2f8'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-camera-far={120} shadow-bias={-0.0004} />
      {flash > 0.01 && <ambientLight intensity={flash * 2.5} color="#fff8e8" />}
      {/* sol enneigé, chaussée, trottoirs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -60]} material={neige} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -60]} material={route} receiveShadow><planeGeometry args={[8, 240]} /></mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[s * 5.6, TROTTOIR / 2, -60]} receiveShadow><boxGeometry args={[3.2, TROTTOIR, 240]} /><meshStandardMaterial color="#D8DEE6" roughness={1} /></mesh>
          {/* congère le long de la bordure */}
          <mesh position={[s * 4.35, 0.12, -60]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]}><capsuleGeometry args={[0.35, 238, 4, 10]} /><meshStandardMaterial color="#EEF2F6" roughness={1} /></mesh>
        </group>
      ))}
      {/* passage piéton */}
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-3.2 + i * 1.07, 0.02, PASSAGE_Z]}><planeGeometry args={[0.55, 3]} /><meshStandardMaterial color="#E8E8E2" roughness={0.8} /></mesh>)}
      {blocs.map((b, i) => <Immeuble key={i} x={b.cote * FACADE_X} z0={b.z0} z1={b.z1} cote={b.cote} seed={b.seed} base={b.base} />)}
      {arbres.map((a, i) => <Bouleau key={i} at={[a.x, TROTTOIR, a.z]} s={a.s} seed={i + 2} />)}
      {[18, -12, -42, -72, -102, -132].map((z) => [1, -1].map((s) => <Lampadaire key={`${z}${s}`} at={[s * 4.6, TROTTOIR, z + (s > 0 ? 0 : 15)]} cote={s as 1 | -1} on={lampes && matin} />))}
      <Kiosque at={KIOSQUE} />
      <Plaque at={[FACADE_X - 0.05, 3.2, -24]} ry={-Math.PI / 2} text="ПР. ЛЕНИНА" />
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- le météore
export const halo = () => canvasTex('dash-halo', 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,250,220,0.9)'); gr.addColorStop(0.5, 'rgba(255,200,120,0.35)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const traineeTex = () => canvasTex('dash-trainee', 64, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,220,150,0.8)'); gr.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
});
// Chemin du météore : de A (haut, gauche) vers B (bas, droite), vu depuis l'avenue en regardant vers -z
export const MET_A: V3 = [-150, 120, -330];
export const MET_B: V3 = [120, 52, -300];
export const metAt = (t: number): V3 => [MET_A[0] + (MET_B[0] - MET_A[0]) * t, MET_A[1] + (MET_B[1] - MET_A[1]) * t, MET_A[2] + (MET_B[2] - MET_A[2]) * t];
export const Meteore: React.FC<{ t: number; s?: number; fumee?: boolean; boule?: boolean; a?: V3; b?: V3 }> = ({ t, s = 1, fumee = true, boule = true, a = MET_A, b = MET_B }) => {
  const mats = useMemo(() => ({
    halo: new THREE.SpriteMaterial({ map: halo(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    tr: new THREE.MeshBasicMaterial({ map: traineeTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
    fum: new THREE.MeshStandardMaterial({ color: '#E8E4E0', roughness: 1, transparent: true, opacity: 0.85, depthWrite: false, fog: false, emissive: '#C8B8A8', emissiveIntensity: 0.4 }),
  }), []);
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const L = dir.length();
  dir.normalize();
  const head = va.clone().lerp(vb, Math.min(1, t));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().negate());
  const tl = Math.min(70 * s, L * t);
  const puffs = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ u: i / 60, j: rand(i + 7)() })), []);
  return (
    <group>
      {boule && t > 0 && t < 1.02 && (
        <group>
          <sprite position={head} scale={[34 * s, 34 * s, 1]} material={mats.halo} onUpdate={noink} />
          <sprite position={head} scale={[12 * s, 12 * s, 1]} material={mats.halo} onUpdate={noink} />
          {/* traînée de feu derrière la tête */}
          <mesh position={head.clone().addScaledVector(dir, -tl / 2)} quaternion={q} material={mats.tr} onUpdate={noink}>
            <cylinderGeometry args={[0.2 * s, 5 * s, tl, 12, 1, true]} />
          </mesh>
        </group>
      )}
      {/* sillage de fumée : bouffées le long du chemin parcouru, qui gonflent avec l'âge */}
      {fumee && puffs.filter((p) => p.u < t - 0.02).map((p, i) => {
        const age = t - p.u;
        const pos = va.clone().lerp(vb, p.u);
        const r = (2.5 + age * 9 + p.j * 2) * s;
        return <mesh key={i} position={[pos.x, pos.y + p.j * 2, pos.z]} material={mats.fum} scale={[r, r * 0.8, r]} onUpdate={noink}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};
