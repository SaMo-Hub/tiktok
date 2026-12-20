import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import type { V3 } from '../../three/acting';

// Objets de l'épisode 7 : cercueil (entier ou en coupe), tube jusqu'à la surface (avec échelle),
// cloche sous son petit toit, boîte du comte (drapeau, couvercle), ficelles, repas de Gutsmuth,
// lanterne, pelle, oiseau, journaux, livre, bougie, tréteaux.
// Coupe : tout ce qui est en avant du plan z = 0 (repère de l'objet) est retiré.

const M = {
  wood: new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.7 }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#4a2c18', roughness: 0.75 }),
  satin: new THREE.MeshStandardMaterial({ color: '#efe4cc', roughness: 0.5 }),
  zinc: new THREE.MeshStandardMaterial({ color: '#8a9096', metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide }),
  zincIn: new THREE.MeshStandardMaterial({ color: '#5a6066', metalness: 0.5, roughness: 0.6, side: THREE.DoubleSide }),
  iron: new THREE.MeshStandardMaterial({ color: '#2e2e32', metalness: 0.6, roughness: 0.5 }),
  bronze: new THREE.MeshStandardMaterial({ color: '#d4a040', metalness: 1, roughness: 0.22, side: THREE.DoubleSide }),
  roof: new THREE.MeshStandardMaterial({ color: '#6a3a2a', roughness: 0.7, side: THREE.DoubleSide }),
  rope: new THREE.MeshStandardMaterial({ color: '#e8d8a8', roughness: 0.9, emissive: '#5a4a2a', emissiveIntensity: 0.4 }),
  flag: new THREE.MeshStandardMaterial({ color: '#d0302a', roughness: 0.7, side: THREE.DoubleSide, emissive: '#5a0a0a', emissiveIntensity: 0.3 }),
  glass: new THREE.MeshStandardMaterial({ color: '#cfe8ff', metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.75, emissive: '#5a9ae0', emissiveIntensity: 0.45 }),
  soup: new THREE.MeshStandardMaterial({ color: '#d8822a', roughness: 0.3 }),
  bowl: new THREE.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.3, side: THREE.DoubleSide }),
  sausage: new THREE.MeshStandardMaterial({ color: '#a4502a', roughness: 0.35 }),
  beer: new THREE.MeshStandardMaterial({ color: '#e8a020', roughness: 0.1, transparent: true, opacity: 0.85, emissive: '#a05a00', emissiveIntensity: 0.25 }),
  foam: new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.9 }),
  lampGlass: new THREE.MeshStandardMaterial({ color: '#ffd890', emissive: '#ffb040', emissiveIntensity: 2.2, toneMapped: false }),
  flame: new THREE.MeshBasicMaterial({ color: '#ffe8a0', toneMapped: false }),
  wax: new THREE.MeshStandardMaterial({ color: '#f4ecd8', roughness: 0.5 }),
  black: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6 }),
  beak: new THREE.MeshStandardMaterial({ color: '#e8a020', roughness: 0.6 }),
  steel: new THREE.MeshStandardMaterial({ color: '#b8bec4', metalness: 0.8, roughness: 0.3 }),
};

export const COFFIN = { L: 1.9, W: 0.6, H: 0.6 };

// Cercueil posé à `at` (milieu du fond), long selon x. `coupe` : seule la moitié arrière (z ≤ 0).
export const Cercueil: React.FC<{ at: V3; coupe?: boolean; lid?: boolean; ry?: number }> = ({ at, coupe = false, lid = true, ry = 0 }) => {
  const { L, W, H } = COFFIN;
  const t = 0.04;
  const d = coupe ? W / 2 : W; // profondeur visible
  const zc = coupe ? -W / 4 : 0;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, t / 2, zc]} material={M.wood} castShadow receiveShadow><boxGeometry args={[L, t, d]} /></mesh>
      <mesh position={[0, H / 2, -W / 2 + t / 2]} material={M.wood} castShadow receiveShadow><boxGeometry args={[L, H, t]} /></mesh>
      <mesh position={[0, H / 2, -W / 2 + t + 0.002]} material={M.satin}><planeGeometry args={[L - t * 2, H - t * 2]} /></mesh>
      {!coupe && <mesh position={[0, H / 2, W / 2 - t / 2]} material={M.wood} castShadow receiveShadow><boxGeometry args={[L, H, t]} /></mesh>}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (L / 2 - t / 2), H / 2, zc]} material={M.wood} castShadow receiveShadow><boxGeometry args={[t, H, d]} /></mesh>)}
      {/* coussin sous la tête (côté +x) */}
      <mesh position={[L / 2 - 0.25, t + 0.05, coupe ? -0.18 : 0]} material={M.satin}><boxGeometry args={[0.32, 0.1, coupe ? 0.24 : 0.44]} /></mesh>
      {lid && <mesh position={[0, H + t / 2, zc]} material={M.woodDark} castShadow><boxGeometry args={[L + 0.06, t, d + (coupe ? 0.03 : 0.06)]} /></mesh>}
      {/* moulure du bord */}
      {coupe && <mesh position={[0, H, -W / 2 + 0.02]} material={M.woodDark}><boxGeometry args={[L + 0.04, 0.05, 0.05]} /></mesh>}
    </group>
  );
};

// Couvercle seul, posé contre quelque chose (cercueil ouvert de l'accroche)
export const Couvercle: React.FC<{ at: V3; rot?: [number, number, number] }> = ({ at, rot = [0, 0, 0] }) => (
  <mesh position={at} rotation={rot} material={M.woodDark} castShadow receiveShadow><boxGeometry args={[COFFIN.L + 0.06, 0.04, COFFIN.W + 0.06]} /></mesh>
);

// Tube carré du cercueil jusqu'à la surface (centre x, z ; de y0 à y1). `coupe` : moitié arrière.
export const TUBE_W = 0.24;
export const Tube: React.FC<{ x: number; z: number; y0: number; y1: number; coupe?: boolean; ladder?: boolean }> = ({ x, z, y0, y1, coupe = false, ladder = false }) => {
  const h = y1 - y0;
  const w = TUBE_W;
  const zc = coupe ? z - w / 4 : z;
  const d = coupe ? w / 2 : w;
  const rungs = Math.floor(h / 0.22);
  return (
    <group>
      <mesh position={[x, y0 + h / 2, z - w / 2]} material={M.zincIn} receiveShadow><boxGeometry args={[w, h, 0.012]} /></mesh>
      {!coupe && <mesh position={[x, y0 + h / 2, z + w / 2]} material={M.zinc}><boxGeometry args={[w, h, 0.012]} /></mesh>}
      {[-1, 1].map((s) => <mesh key={s} position={[x + (s * w) / 2, y0 + h / 2, zc]} material={M.zinc} receiveShadow><boxGeometry args={[0.012, h, d]} /></mesh>)}
      {ladder && (
        <group position={[x, y0, z - 0.06]}>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.08, h / 2, 0]} material={M.wood}><boxGeometry args={[0.025, h, 0.025]} /></mesh>)}
          {Array.from({ length: rungs }, (_, i) => <mesh key={i} position={[0, 0.15 + i * 0.22, 0]} rotation={[0, 0, Math.PI / 2]} material={M.wood}><cylinderGeometry args={[0.012, 0.012, 0.16, 6]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

// Fil tendu entre deux points (ficelles de Taberger, corde de la cloche)
export const Fil: React.FC<{ a: V3; b: V3; r?: number; mat?: THREE.Material }> = ({ a, b, r = 0.006, mat = M.rope }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={pos} quaternion={quat} material={mat}><cylinderGeometry args={[r, r, len, 6]} /></mesh>;
};

// Cloche en bronze (lathe), suspendue par son sommet ; `swing` en radians
const bellGeo = (() => {
  const pts = [[0, 0], [0.03, 0], [0.045, -0.02], [0.05, -0.06], [0.058, -0.1], [0.075, -0.13], [0.08, -0.14], [0.078, -0.145]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 32);
})();
export const Cloche: React.FC<{ at: V3; swing?: number; s?: number }> = ({ at, swing = 0, s = 1 }) => (
  <group position={at} rotation={[0, 0, swing]} scale={s}>
    <mesh geometry={bellGeo} material={M.bronze} castShadow />
    <mesh position={[0, 0.012, 0]} material={M.bronze}><torusGeometry args={[0.014, 0.005, 6, 12]} /></mesh>
    <mesh position={[Math.sin(swing * -1.4) * 0.03, -0.13, 0]} material={M.iron}><sphereGeometry args={[0.014, 10, 8]} /></mesh>
  </group>
);

// Poteau de la cloche de Taberger sur le haut du tube : petit toit à deux pans, cloche dessous
export const POST_BELL_Y = 0.95; // hauteur d'accroche de la cloche au-dessus de `at`
export const PosteCloche: React.FC<{ at: V3; swing?: number; roof?: boolean; web?: boolean }> = ({ at, swing = 0, roof = true, web = false }) => (
  <group position={at}>
    <mesh position={[0, 0.06, 0]} material={M.zinc} castShadow><boxGeometry args={[0.3, 0.12, 0.3]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.13, 0.55, 0]} material={M.woodDark} castShadow><boxGeometry args={[0.04, 1.0, 0.04]} /></mesh>)}
    <mesh position={[0, 1.02, 0]} material={M.woodDark}><boxGeometry args={[0.34, 0.04, 0.06]} /></mesh>
    {roof && [-1, 1].map((s) => (
      <mesh key={s} position={[0, 1.1, s * 0.1]} rotation={[s * 0.75, 0, 0]} material={M.roof} castShadow><boxGeometry args={[0.46, 0.012, 0.3]} /></mesh>
    ))}
    <Cloche at={[0, POST_BELL_Y, 0]} swing={swing} s={1.15} />
    {web && <mesh position={[0.09, 0.82, 0.002]} rotation={[0, 0, 0.3]}><circleGeometry args={[0.12, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.22} wireframe /></mesh>}
  </group>
);

// Boîte du comte en surface : couvercle à charnière (open 0 → 1), drapeau qui jaillit (flag 0 → 1), cloche
export const BoiteComte: React.FC<{ at: V3; open?: number; flag?: number; swing?: number }> = ({ at, open = 0, flag = 0, swing = 0 }) => (
  <group position={at}>
    <mesh position={[0, 0.15, 0]} material={M.wood} castShadow><boxGeometry args={[0.36, 0.3, 0.36]} /></mesh>
    <group position={[0, 0.3, -0.18]} rotation={[-open * 1.9, 0, 0]}>
      <mesh position={[0, 0.015, 0.18]} material={M.woodDark} castShadow><boxGeometry args={[0.38, 0.03, 0.38]} /></mesh>
    </group>
    <group position={[0.1, 0.3 - 1.0 * (1 - flag), 0.05]}>
      <mesh position={[0, 0.5, 0]} material={M.iron}><cylinderGeometry args={[0.01, 0.01, 1.0, 6]} /></mesh>
      <mesh position={[0.16, 0.86, 0]} rotation={[0, Math.sin(flag * 9) * 0.3 * (1 - flag * 0.6), 0]} material={M.flag}><planeGeometry args={[0.3, 0.2]} /></mesh>
    </group>
    <mesh position={[-0.1, 0.55, 0]} material={M.iron}><boxGeometry args={[0.02, 0.5, 0.02]} /></mesh>
    <mesh position={[-0.1, 0.8, 0]} rotation={[0, 0, Math.PI / 2]} material={M.iron}><boxGeometry args={[0.02, 0.14, 0.02]} /></mesh>
    <Cloche at={[-0.04, 0.79, 0]} swing={swing} s={0.8} />
  </group>
);

export const BouleVerre: React.FC<{ at: V3; r?: number }> = ({ at, r = 0.07 }) => (
  <group position={at}>
    <mesh material={M.glass}><sphereGeometry args={[r, 32, 20]} /></mesh>
    <mesh position={[r * 0.35, r * 0.4, r * 0.6]}><sphereGeometry args={[r * 0.18, 10, 8]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
  </group>
);

// Repas de Gutsmuth
export const Bol: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.08, 0.02], [0.1, 0.06], [0.105, 0.065]].map(([x, y]) => new THREE.Vector2(x, y)), 32), []);
  return (
    <group position={at} scale={s}>
      <mesh geometry={geo} material={M.bowl} castShadow />
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.soup}><circleGeometry args={[0.092, 24]} /></mesh>
    </group>
  );
};
export const Saucisse: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <mesh position={at} rotation={rot} scale={s} material={M.sausage} castShadow><capsuleGeometry args={[0.028, 0.16, 6, 12]} /></mesh>
);
export const Chope: React.FC<{ at: V3; s?: number; ry?: number }> = ({ at, s = 1, ry = 0 }) => (
  <group position={at} scale={s} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.07, 0]} material={M.beer}><cylinderGeometry args={[0.05, 0.048, 0.14, 20]} /></mesh>
    <mesh position={[0, 0.148, 0]} material={M.foam}><sphereGeometry args={[0.054, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0.06, 0.07, 0]} material={M.bowl}><torusGeometry args={[0.035, 0.01, 8, 16, Math.PI]} /></mesh>
  </group>
);

export const Pelle: React.FC<{ at: V3; rot?: [number, number, number]; dirt?: boolean }> = ({ at, rot = [0, 0, 0], dirt = false }) => (
  <group position={at} rotation={rot}>
    <mesh position={[0, 0.5, 0]} material={M.wood}><cylinderGeometry args={[0.018, 0.018, 1.0, 8]} /></mesh>
    <mesh position={[0, -0.08, 0]} material={M.steel} castShadow><boxGeometry args={[0.22, 0.28, 0.02]} /></mesh>
    {dirt && <mesh position={[0, -0.06, 0.04]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color="#5a3a22" roughness={1} /></mesh>}
  </group>
);

// Lanterne du gardien (tenue par l'anse), avec sa lumière
export const Lanterne: React.FC<{ at: V3; on?: number; light?: boolean }> = ({ at, on = 1, light = true }) => (
  <group position={at}>
    <mesh position={[0, 0.06, 0]} material={M.iron}><torusGeometry args={[0.04, 0.006, 6, 12, Math.PI]} /></mesh>
    <mesh position={[0, 0.02, 0]} material={M.iron}><coneGeometry args={[0.06, 0.05, 4]} /></mesh>
    <mesh position={[0, -0.06, 0]} material={M.lampGlass}><boxGeometry args={[0.07, 0.11, 0.07]} /></mesh>
    {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a * 0.037, -0.06, b * 0.037]} material={M.iron}><boxGeometry args={[0.008, 0.12, 0.008]} /></mesh>)}
    <mesh position={[0, -0.125, 0]} material={M.iron}><boxGeometry args={[0.08, 0.015, 0.08]} /></mesh>
    {light && <pointLight position={[0, -0.06, 0.08]} intensity={2.2 * on} distance={3.5} decay={2} color="#ffb860" />}
  </group>
);

export const Oiseau: React.FC<{ at: V3; ry?: number; s?: number; flap?: number }> = ({ at, ry = 0, s = 1, flap = 0 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh material={M.black} scale={[1.3, 0.9, 0.9]}><sphereGeometry args={[0.05, 14, 10]} /></mesh>
    <mesh position={[0.055, 0.035, 0]} material={M.black}><sphereGeometry args={[0.032, 12, 8]} /></mesh>
    <mesh position={[0.09, 0.03, 0]} rotation={[0, 0, -Math.PI / 2]} material={M.beak}><coneGeometry args={[0.012, 0.035, 6]} /></mesh>
    <mesh position={[0.068, 0.045, 0.02]}><sphereGeometry args={[0.006, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>
    <mesh position={[-0.07, 0.01, 0]} rotation={[0, 0, 0.5]} material={M.black}><boxGeometry args={[0.06, 0.008, 0.04]} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[0, 0.02, sd * 0.04]} rotation={[sd * (0.3 + flap * 1.1), 0, 0]} material={M.black}><boxGeometry args={[0.07, 0.006, 0.07]} /></mesh>)}
    {[-1, 1].map((sd) => <mesh key={`p${sd}`} position={[0.005, -0.06, sd * 0.015]} material={M.beak}><cylinderGeometry args={[0.003, 0.003, 0.04, 4]} /></mesh>)}
  </group>
);

// Une de journal (texture), posée à plat ou tenue
export const Journal: React.FC<{ at: V3; rot?: [number, number, number]; name: string; titre: string; sous?: string; s?: number }> = ({ at, rot = [0, 0, 0], name, titre, sous, s = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    map: textTex(`journal-${name}-${titre}`, 512, 700, '#efe6d0', [
      { text: name, size: 54, y: 60, color: '#1a1a1a', weight: 900, font: 'Georgia, serif' },
      { text: '— — — — — — — — — — —', size: 30, y: 110, color: '#5a5048', weight: 400 },
      ...titre.split('\n').map((t, i) => ({ text: t, size: 78, y: 200 + i * 86, color: '#1a1a1a', weight: 900, font: 'Georgia, serif' })),
      ...(sous ? [{ text: sous, size: 34, y: 420, color: '#7a2a22', weight: 700, font: 'Georgia, serif' }] : []),
      ...[480, 520, 560, 600, 640].map((y) => ({ text: '▬▬▬▬▬ ▬▬▬▬ ▬▬▬▬▬▬ ▬▬▬', size: 24, y, color: '#8a8070', weight: 400 })),
    ]), roughness: 0.9, side: THREE.DoubleSide,
  }), [name, titre, sous]);
  return <mesh position={at} rotation={rot} scale={s} material={mat} castShadow><planeGeometry args={[0.36, 0.49]} /></mesh>;
};

export const Livre: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const cover = useMemo(() => new THREE.MeshStandardMaterial({
    map: textTex('livre-poe', 512, 720, '#3a1a1a', [
      { text: 'EDGAR POE', size: 52, y: 110, color: '#e8c060', weight: 900, font: 'Georgia, serif' },
      { text: 'L’ENTERREMENT', size: 58, y: 330, color: '#f4e8c8', weight: 900, font: 'Georgia, serif' },
      { text: 'PRÉMATURÉ', size: 66, y: 410, color: '#f4e8c8', weight: 900, font: 'Georgia, serif' },
      { text: '1844', size: 48, y: 620, color: '#e8c060', weight: 700, font: 'Georgia, serif' },
    ], '#e8c060'), roughness: 0.6,
  }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={M.woodDark} castShadow><boxGeometry args={[0.26, 0.36, 0.05]} /></mesh>
      <mesh position={[0, 0, 0.026]} material={cover}><planeGeometry args={[0.25, 0.35]} /></mesh>
    </group>
  );
};

export const Bougie: React.FC<{ at: V3; frame: number; light?: number }> = ({ at, frame, light = 1 }) => {
  const fl = 1 + Math.sin(frame * 0.9) * 0.08 + Math.sin(frame * 2.3) * 0.05;
  return (
    <group position={at}>
      <mesh position={[0, 0.005, 0]} material={M.bronze}><cylinderGeometry args={[0.07, 0.08, 0.01, 20]} /></mesh>
      <mesh position={[0, 0.08, 0]} material={M.wax}><cylinderGeometry args={[0.022, 0.024, 0.15, 14]} /></mesh>
      <mesh position={[0, 0.175, 0]} scale={[1, 1.8 * fl, 1]} material={M.flame}><sphereGeometry args={[0.014, 10, 8]} /></mesh>
      <pointLight position={[0, 0.25, 0.05]} intensity={2.5 * light * fl} distance={3} decay={2} color="#ffb860" />
    </group>
  );
};

export const Treteaux: React.FC<{ at: V3; h?: number }> = ({ at, h = 0.75 }) => (
  <group position={at}>
    {[-0.7, 0.7].map((x) => (
      <group key={x} position={[x, 0, 0]}>
        {[-1, 1].map((s) => <mesh key={s} position={[0, h / 2, s * 0.12]} rotation={[s * 0.25, 0, 0]} material={M.wood} castShadow><boxGeometry args={[0.05, h + 0.05, 0.05]} /></mesh>)}
        <mesh position={[0, h - 0.02, 0]} material={M.wood}><boxGeometry args={[0.08, 0.05, 0.5]} /></mesh>
      </group>
    ))}
  </group>
);

export { M as OBJ };
