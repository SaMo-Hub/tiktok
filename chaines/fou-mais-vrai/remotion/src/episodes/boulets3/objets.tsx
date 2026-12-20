import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';

// Objets de l'épisode 11 (boulets de canon des pirates). Unités : mètres.
// Canon (fût vers +x local), boulets (plein, ramé, enchaîné, mitraille, rouge), ferraille, tonneau,
// coffre, drapeau qui flotte, navire à voiles complet (vu de l'extérieur), feu, fumée, gerbe d'eau.

const cache = new Map<string, THREE.Texture>();
export const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};

// Planches de bois (pont, entrepont, coques)
export const plankTex = (key: string, base: [number, number, number], rep: [number, number] = [1, 1], rows = 8) => canvasTex(key, 512, 512, (g) => {
  const r = rand(key.length * 7 + 3);
  const hh = 512 / rows;
  for (let i = 0; i < rows; i++) {
    const k = 0.85 + r() * 0.3;
    g.fillStyle = `rgb(${base[0] * k},${base[1] * k},${base[2] * k})`;
    g.fillRect(0, i * hh, 512, hh);
    for (let n = 0; n < 14; n++) { g.fillStyle = `rgba(40,20,10,${0.05 + r() * 0.08})`; g.fillRect(r() * 512, i * hh + r() * hh, 40 + r() * 140, 2); }
    g.fillStyle = 'rgba(30,15,8,0.6)'; g.fillRect(0, i * hh, 512, 3);
    const cut = r() * 512;
    g.fillRect(cut, i * hh, 3, hh);
    g.fillStyle = 'rgba(30,20,10,0.5)';
    [cut - 12, cut + 14].forEach((x) => { g.beginPath(); g.arc(x, i * hh + hh / 2, 2.5, 0, Math.PI * 2); g.fill(); });
  }
}, rep);

// Toile des voiles : coutures verticales, pièces rapiécées ; `trous` : déchirures transparentes
export const sailTex = (key: string, base: string, trous = false) => canvasTex(key, 256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(80,60,30,0.25)'; g.lineWidth = 2;
  for (let x = 16; x < 256; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.fillStyle = 'rgba(120,90,50,0.18)'; g.fillRect(150, 60, 40, 36); g.fillRect(40, 170, 30, 30);
  g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
  if (trous) {
    const r = rand(91);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 6; i++) {
      const cx = 30 + r() * 196, cy = 30 + r() * 196, s = 14 + r() * 30;
      g.beginPath();
      for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, rr = s * (0.5 + r() * 0.8); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      g.fill();
    }
    // grandes déchirures en lanières
    g.beginPath(); g.moveTo(90, 256); g.lineTo(110, 120); g.lineTo(122, 256); g.fill();
    g.beginPath(); g.moveTo(180, 256); g.lineTo(196, 150); g.lineTo(206, 256); g.fill();
    g.globalCompositeOperation = 'source-over';
  }
});

// Drapeaux : pirate (tête de mort et tibias), blanc, marchand (bandes, sans pays réel)
export type FlagKind = 'pirate' | 'blanc' | 'marchand';
export const flagTex = (kind: FlagKind) => canvasTex('flag-' + kind, 384, 256, (g) => {
  if (kind === 'pirate') {
    g.fillStyle = '#121214'; g.fillRect(0, 0, 384, 256);
    g.fillStyle = '#F4F1EA'; g.strokeStyle = '#F4F1EA'; g.lineCap = 'round';
    g.lineWidth = 26;
    g.beginPath(); g.moveTo(110, 200); g.lineTo(274, 120); g.moveTo(110, 120); g.lineTo(274, 200); g.stroke();
    [[104, 196], [104, 124], [280, 124], [280, 196]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 18, 0, Math.PI * 2); g.fill(); });
    g.beginPath(); g.arc(192, 100, 58, 0, Math.PI * 2); g.fill();
    g.fillRect(162, 130, 60, 44);
    g.fillStyle = '#121214';
    g.beginPath(); g.arc(170, 96, 16, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(214, 96, 16, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(192, 112); g.lineTo(182, 130); g.lineTo(202, 130); g.fill();
    [172, 186, 200].forEach((x) => g.fillRect(x, 150, 5, 24));
  } else if (kind === 'blanc') {
    g.fillStyle = '#F6F3EA'; g.fillRect(0, 0, 384, 256);
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 4; g.strokeRect(4, 4, 376, 248);
  } else {
    // pavillon de compagnie imaginaire : vert, ancre blanche dans un cercle jaune
    g.fillStyle = '#1E6A4A'; g.fillRect(0, 0, 384, 256);
    g.strokeStyle = '#F5D33A'; g.lineWidth = 12; g.beginPath(); g.arc(192, 128, 86, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#F4F1EA'; g.fillStyle = '#F4F1EA'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(192, 74); g.lineTo(192, 186); g.moveTo(160, 96); g.lineTo(224, 96); g.stroke();
    g.beginPath(); g.arc(192, 140, 50, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.beginPath(); g.arc(192, 64, 12, 0, Math.PI * 2); g.lineWidth = 8; g.stroke();
  }
});

// ---------- matériaux partagés
const mIron = () => new THREE.MeshStandardMaterial({ color: '#2a2c30', metalness: 0.75, roughness: 0.38 });
const mWood = (c = '#7a4e2a') => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });

// Corde (cylindre fin) entre deux points
export const Corde: React.FC<{ a: V3; b: V3; r?: number; color?: string; mat?: THREE.Material }> = ({ a, b, r = 0.02, color = '#3a2a1a', mat }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { pos: va.add(vb).multiplyScalar(0.5), quat, len };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <mesh position={pos} quaternion={quat} material={mat}>
      <cylinderGeometry args={[r, r, len, 5]} />
      {!mat && <meshStandardMaterial color={color} roughness={0.9} />}
    </mesh>
  );
};

// ---------- le canon : fût en fonte sur affût de bois à quatre roues. Fût vers +x local.
// L : longueur du fût ; recul : affût reculé pour le chargement ; flash : bouche à feu (0 → 1)
const barrelGeo = (L: number) => {
  const p: [number, number][] = [
    [0, -0.2], [0.05, -0.2], [0.065, -0.16], [0.035, -0.11], [0.05, -0.07], [0.19, -0.02], [0.215, 0.04], [0.21, 0.08], [0.195, 0.1],
    [0.19, L * 0.38], [0.2, L * 0.4], [0.2, L * 0.43], [0.175, L * 0.45], [0.165, L * 0.9], [0.15, L * 0.92], [0.175, L * 0.96], [0.18, L],
    [0.07, L], [0.07, L * 0.6],
  ];
  const g = new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 28);
  g.rotateZ(-Math.PI / 2);
  return g;
};
export const Canon: React.FC<{ at: V3; ry?: number; L?: number; recul?: number; flash?: number; affut?: boolean; s?: number; rust?: boolean; tilt?: number }> = ({ at, ry = 0, L = 1.9, recul = 0, flash = 0, affut = true, s = 1, rust = false, tilt = 0 }) => {
  const geo = useMemo(() => barrelGeo(L), [L]);
  const mats = useMemo(() => ({
    iron: rust ? new THREE.MeshStandardMaterial({ color: '#5a5040', roughness: 0.95, metalness: 0.1 }) : mIron(),
    wood: mWood('#6a3e20'),
    woodD: mWood('#4a2a14'),
    bore: new THREE.MeshBasicMaterial({ color: '#050505' }),
    flash: new THREE.MeshBasicMaterial({ color: '#ffd070', transparent: true, opacity: 0.9, toneMapped: false }),
  }), [rust]);
  const H = 0.55; // hauteur de l'axe du fût sur l'affût
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <group position={[-recul, 0, 0]}>
        <group position={[-L * 0.42, affut ? H : 0, 0]} rotation={[0, 0, tilt]}>
          <mesh geometry={geo} material={mats.iron} castShadow receiveShadow />
          {/* tourillons */}
          <mesh position={[L * 0.42, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.iron}><cylinderGeometry args={[0.06, 0.06, 0.5, 12]} /></mesh>
          <mesh position={[L - 0.005, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={mats.bore}><circleGeometry args={[0.068, 20]} /></mesh>
          {flash > 0 && (
            <group position={[L + 0.1 + flash * 0.5, 0, 0]} scale={0.4 + flash * 1.6}>
              <mesh rotation={[0, 0, -Math.PI / 2]} material={mats.flash}><coneGeometry args={[0.35, 1.2, 14, 1, true]} /></mesh>
              <mesh material={mats.flash}><sphereGeometry args={[0.3, 14, 10]} /></mesh>
              <pointLight intensity={30 * flash} distance={14} decay={2} color="#ffb050" />
            </group>
          )}
        </group>
        {affut && (
          <group position={[-L * 0.2, 0, 0]}>
            {[-0.21, 0.21].map((z) => (
              <group key={z} position={[0, 0, z]}>
                <mesh position={[0.05, 0.36, 0]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[0.95, 0.34, 0.08]} /></mesh>
                <mesh position={[-0.2, 0.5, 0]} material={mats.wood} castShadow><boxGeometry args={[0.45, 0.12, 0.08]} /></mesh>
                {[-0.32, 0.38].map((x) => (
                  <mesh key={x} position={[x, 0.13, z > 0 ? 0.06 : -0.06]} rotation={[Math.PI / 2, 0, 0]} material={mats.woodD} castShadow><cylinderGeometry args={[0.13, 0.13, 0.07, 16]} /></mesh>
                ))}
              </group>
            ))}
            <mesh position={[0.05, 0.2, 0]} material={mats.wood}><boxGeometry args={[0.9, 0.06, 0.42]} /></mesh>
            {[-0.32, 0.38].map((x) => <mesh key={x} position={[x, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.woodD}><cylinderGeometry args={[0.04, 0.04, 0.6, 8]} /></mesh>)}
          </group>
        )}
      </group>
    </group>
  );
};
// Bouche du canon (pour y faire entrer un boulet) : position monde de la bouche
export const bouche = (at: V3, ry: number, L = 1.9, recul = 0, s = 1): V3 => {
  const lx = (-recul + L * 0.58) * s;
  return [at[0] + Math.cos(ry) * lx, at[1] + 0.55 * s, at[2] - Math.sin(ry) * lx];
};

// ---------- boulets
export const R_BOULET = 0.07;
export const Boulet: React.FC<{ at: V3; r?: number; rouge?: number; light?: boolean }> = ({ at, r = R_BOULET, rouge = 0, light = true }) => {
  const mat = useMemo(() => rouge > 0
    ? new THREE.MeshStandardMaterial({ color: '#ff6a20', emissive: '#ff4a10', emissiveIntensity: 1.5 + rouge * 2.5, roughness: 0.6, toneMapped: false })
    : mIron(), [rouge > 0, Math.round(rouge * 10)]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={at}>
      <mesh material={mat} castShadow><sphereGeometry args={[r, 28, 20]} /></mesh>
      {rouge > 0 && light && <pointLight intensity={1.2 * rouge} distance={2} decay={2} color="#ff7a30" />}
    </group>
  );
};

// Pile de boulets en pyramide (base n × n)
export const Pile: React.FC<{ at: V3; n?: number; r?: number }> = ({ at, n = 4, r = R_BOULET }) => {
  const pts = useMemo(() => {
    const out: V3[] = [];
    for (let lv = 0; lv < n; lv++) {
      const m = n - lv;
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) out.push([(i - (m - 1) / 2) * r * 2, r + lv * r * 1.42, (j - (m - 1) / 2) * r * 2]);
    }
    return out;
  }, [n, r]);
  const mat = useMemo(() => mIron(), []);
  return <group position={at}>{pts.map((p, i) => <mesh key={i} position={p} material={mat} castShadow><sphereGeometry args={[r, 18, 14]} /></mesh>)}</group>;
};

// Boulet ramé : deux demi-boulets reliés par une barre (le long de x)
export const BouletRame: React.FC<{ at: V3; rot?: [number, number, number]; r?: number; bar?: number }> = ({ at, rot = [0, 0, 0], r = R_BOULET, bar = 0.32 }) => {
  const mat = useMemo(() => { const m = mIron(); m.side = THREE.DoubleSide; return m; }, []);
  return (
    <group position={at} rotation={rot}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mat} castShadow><cylinderGeometry args={[r * 0.28, r * 0.28, bar, 10]} /></mesh>
      <mesh position={[bar / 2, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={mat} castShadow><sphereGeometry args={[r, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[-bar / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow><sphereGeometry args={[r, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * bar / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={mat}><circleGeometry args={[r, 24]} /></mesh>)}
    </group>
  );
};

// Boulet enchaîné : deux boulets reliés par une chaîne. ouvert : longueur de chaîne déployée (m) ;
// sag : creux de la chaîne (posée sur un tonneau, elle pend)
export const BouletEnchaine: React.FC<{ at: V3; rot?: [number, number, number]; r?: number; ouvert?: number; sag?: number; links?: number }> = ({ at, rot = [0, 0, 0], r = R_BOULET, ouvert = 0.5, sag = 0, links = 14 }) => {
  const mat = useMemo(() => mIron(), []);
  const pts = useMemo(() => Array.from({ length: links }, (_, i) => {
    const t = (i + 0.5) / links;
    return { p: [(t - 0.5) * ouvert, -Math.sin(t * Math.PI) * sag, 0] as V3, a: i % 2 ? Math.PI / 2 : 0 };
  }), [links, ouvert, sag]);
  const lk = Math.max(0.02, ouvert / links * 0.75);
  return (
    <group position={at} rotation={rot}>
      {[-1, 1].map((s) => <mesh key={s} position={[s * (ouvert / 2 + r * 0.9), 0, 0]} material={mat} castShadow><sphereGeometry args={[r, 24, 16]} /></mesh>)}
      {pts.map((l, i) => (
        <mesh key={i} position={l.p} rotation={[l.a, 0, Math.atan2(sag * Math.PI * Math.cos(((i + 0.5) / links) * Math.PI), ouvert) * -1]} material={mat}>
          <torusGeometry args={[lk * 0.5, lk * 0.14, 6, 12]} />
        </mesh>
      ))}
    </group>
  );
};

// Mitraille : balles de fer serrées dans un sac de toile ficelé, sur un plateau de bois (« grappe »)
export const Grappe: React.FC<{ at: V3; s?: number; ouvert?: number }> = ({ at, s = 1, ouvert = 0 }) => {
  const mats = useMemo(() => ({ toile: new THREE.MeshStandardMaterial({ color: '#a8987a', roughness: 1 }), wood: mWood('#6a4020'), ficelle: new THREE.MeshStandardMaterial({ color: '#5a4020', roughness: 1 }), iron: mIron() }), []);
  const balls = useMemo(() => {
    const out: V3[] = [];
    for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + lv * 0.9;
      out.push([Math.cos(a) * 0.05, 0.05 + lv * 0.07, Math.sin(a) * 0.05]);
    }
    return out;
  }, []);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 0.008, 0]} material={mats.wood} castShadow><cylinderGeometry args={[0.1, 0.1, 0.016, 20]} /></mesh>
      <mesh position={[0, 0.12, 0]} material={mats.wood}><cylinderGeometry args={[0.012, 0.012, 0.24, 8]} /></mesh>
      {balls.map((p, i) => {
        const d = ouvert * (1 + (i % 3) * 0.4);
        return <mesh key={i} position={[p[0] * (1 + d * 8), p[1] + d * 0.1, p[2] * (1 + d * 8)]} material={ouvert > 0.05 ? mats.iron : mats.toile} castShadow><sphereGeometry args={[0.042, 16, 12]} /></mesh>;
      })}
      {ouvert < 0.05 && [0.06, 0.13, 0.2].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.ficelle}><torusGeometry args={[0.086, 0.004, 6, 24]} /></mesh>)}
      {ouvert < 0.05 && <mesh position={[0, 0.25, 0]} material={mats.ficelle}><sphereGeometry args={[0.02, 8, 6]} /></mesh>}
    </group>
  );
};

// Grappe de raisin (la métaphore) : grains violets en cône renversé, tige et feuille
export const Raisin: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => {
  const mats = useMemo(() => ({ grain: new THREE.MeshStandardMaterial({ color: '#5a2a6a', roughness: 0.25, metalness: 0.05 }), tige: new THREE.MeshStandardMaterial({ color: '#5a6a2a', roughness: 0.8 }), feuille: new THREE.MeshStandardMaterial({ color: '#4a8a3a', roughness: 0.7, side: THREE.DoubleSide }) }), []);
  const grains = useMemo(() => {
    const r = rand(12);
    const out: V3[] = [];
    for (let lv = 0; lv < 5; lv++) {
      const n = 6 - lv, rad = 0.05 - lv * 0.008;
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + r(); out.push([Math.cos(a) * rad, 0.2 - lv * 0.035, Math.sin(a) * rad]); }
    }
    out.push([0, 0.03, 0]);
    return out;
  }, []);
  return (
    <group position={at} scale={s}>
      {grains.map((p, i) => <mesh key={i} position={p} material={mats.grain} castShadow><sphereGeometry args={[0.024, 14, 10]} /></mesh>)}
      <mesh position={[0, 0.25, 0]} material={mats.tige}><cylinderGeometry args={[0.005, 0.007, 0.08, 6]} /></mesh>
      <mesh position={[0.05, 0.25, 0]} rotation={[0.3, 0, -0.5]} material={mats.feuille}><circleGeometry args={[0.05, 5]} /></mesh>
    </group>
  );
};

// Ferraille de fortune : clous, éclats de verre, bouts de fer (tas posé ou en vol)
export const Ferraille: React.FC<{ at: V3; spread?: number; seed?: number; n?: number }> = ({ at, spread = 0.15, seed = 5, n = 18 }) => {
  const mats = useMemo(() => ({ iron: new THREE.MeshStandardMaterial({ color: '#4a4440', metalness: 0.6, roughness: 0.5 }), verre: new THREE.MeshStandardMaterial({ color: '#7ac08a', transparent: true, opacity: 0.7, roughness: 0.05, metalness: 0.1 }), rouille: new THREE.MeshStandardMaterial({ color: '#8a4a22', roughness: 0.9 }) }), []);
  const items = useMemo(() => {
    const r = rand(seed);
    return Array.from({ length: n }, (_, i) => ({ k: i % 3, p: [(r() - 0.5) * spread, r() * spread * 0.4, (r() - 0.5) * spread] as V3, rot: [r() * 6, r() * 6, r() * 6] as V3 }));
  }, [seed, n, spread]);
  return (
    <group position={at}>
      {items.map((it, i) => (
        <group key={i} position={it.p} rotation={it.rot}>
          {it.k === 0 && <><mesh material={mats.iron}><cylinderGeometry args={[0.004, 0.004, 0.09, 5]} /></mesh><mesh position={[0, 0.045, 0]} material={mats.iron}><cylinderGeometry args={[0.009, 0.009, 0.004, 8]} /></mesh></>}
          {it.k === 1 && <mesh material={mats.verre}><tetrahedronGeometry args={[0.03]} /></mesh>}
          {it.k === 2 && <mesh material={mats.rouille}><boxGeometry args={[0.06, 0.015, 0.02]} /></mesh>}
        </group>
      ))}
    </group>
  );
};

// Le chargement du canon C19 de Barbe Noire : un boulet et trois boulons de fer ficelés ensemble
export const Boulons: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const mats = useMemo(() => ({ iron: new THREE.MeshStandardMaterial({ color: '#5a4a3a', roughness: 0.85, metalness: 0.25 }), corde: new THREE.MeshStandardMaterial({ color: '#8a6a3a', roughness: 1 }) }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[-0.13, 0.05, 0]} material={mats.iron} castShadow><sphereGeometry args={[0.05, 24, 16]} /></mesh>
      {[[0, 0.022, -0.022], [0, 0.022, 0.022], [0, 0.058, 0]].map((p, i) => (
        <group key={i} position={[0.1, p[1], p[2]]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={mats.iron} castShadow><cylinderGeometry args={[0.014, 0.014, 0.3, 8]} /></mesh>
          <mesh position={[0, -0.15, 0]} material={mats.iron}><cylinderGeometry args={[0.03, 0.03, 0.02, 6]} /></mesh>
        </group>
      ))}
      {[0.03, 0.17].map((x) => <mesh key={x} position={[x, 0.036, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.corde}><torusGeometry args={[0.042, 0.007, 6, 18]} /></mesh>)}
    </group>
  );
};

// ---------- tonneau (POUDRE), caisse, coffre au trésor, rouleau de cordage, lanterne
const barrelLathe = (() => {
  let g: THREE.LatheGeometry | null = null;
  return () => {
    if (g) return g;
    const pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return new THREE.Vector2(0.24 + Math.sin(t * Math.PI) * 0.05, t * 0.82); });
    g = new THREE.LatheGeometry(pts, 24);
    return g;
  };
})();
export const Tonneau: React.FC<{ at: V3; label?: string; ry?: number; s?: number }> = ({ at, label, ry = 0, s = 1 }) => {
  const mats = useMemo(() => ({ wood: new THREE.MeshStandardMaterial({ map: plankTex('douelles', [140, 90, 50], [6, 1], 1), color: '#c89a6a', roughness: 0.8 }), hoop: new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: 0.5, roughness: 0.5 }), top: mWood('#7a5030') }), []);
  const lab = useMemo(() => label ? new THREE.MeshStandardMaterial({ map: textTex('tonneau-' + label, 256, 128, '#00000000', [{ text: label, size: 64, y: 70, color: '#1a1410' }]), transparent: true }) : null, [label]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={barrelLathe()} material={mats.wood} castShadow receiveShadow />
      <mesh position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.top} receiveShadow><circleGeometry args={[0.24, 24]} /></mesh>
      {[0.06, 0.24, 0.58, 0.76].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoop}><torusGeometry args={[0.24 + Math.sin((y / 0.82) * Math.PI) * 0.05 + 0.004, 0.012, 6, 28]} /></mesh>)}
      {lab && <mesh position={[0, 0.42, 0.296]} material={lab}><planeGeometry args={[0.4, 0.2]} /></mesh>}
    </group>
  );
};
export const Caisse: React.FC<{ at: V3; s?: number; ry?: number; c?: string }> = ({ at, s = 0.6, ry = 0, c = '#8a6038' }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: plankTex('caisse', [150, 105, 60], [1, 1], 5), color: c, roughness: 0.8 }), [c]);
  return <mesh position={[at[0], at[1] + s / 2, at[2]]} rotation={[0, ry, 0]} material={mat} castShadow receiveShadow><boxGeometry args={[s, s, s]} /></mesh>;
};
export const Coffre: React.FC<{ at: V3; ry?: number; s?: number; open?: number }> = ({ at, ry = 0, s = 1, open = 0.7 }) => {
  const mats = useMemo(() => ({ wood: mWood('#6a3a1a'), iron: new THREE.MeshStandardMaterial({ color: '#c89a30', metalness: 0.8, roughness: 0.3 }), or: new THREE.MeshStandardMaterial({ color: '#ffcc40', emissive: '#a07010', emissiveIntensity: 0.6, metalness: 0.9, roughness: 0.25 }) }), []);
  const coins = useMemo(() => { const r = rand(4); return Array.from({ length: 26 }, () => [(r() - 0.5) * 0.5, 0.3 + r() * 0.06, (r() - 0.5) * 0.28] as V3); }, []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.16, 0]} material={mats.wood} castShadow><boxGeometry args={[0.6, 0.32, 0.36]} /></mesh>
      {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 0.16, 0]} material={mats.iron}><boxGeometry args={[0.04, 0.33, 0.37]} /></mesh>)}
      {coins.map((p, i) => <mesh key={i} position={p} rotation={[1.2 + i, i, 0]} material={mats.or}><cylinderGeometry args={[0.03, 0.03, 0.008, 12]} /></mesh>)}
      <group position={[0, 0.32, -0.18]} rotation={[-open * 1.6, 0, 0]}>
        <mesh position={[0, 0, 0.18]} rotation={[0, 0, Math.PI / 2]} material={mats.wood}><cylinderGeometry args={[0.18, 0.18, 0.6, 16, 1, false, 0, Math.PI]} /></mesh>
      </group>
    </group>
  );
};
export const Rouleau: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#a08050', roughness: 1 }), []);
  return <group position={at} scale={s}>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.03 + i * 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat} castShadow><torusGeometry args={[0.24 - i * 0.03, 0.025, 8, 28]} /></mesh>)}</group>;
};
export const Lanterne: React.FC<{ at: V3; power?: number; color?: string }> = ({ at, power = 1, color = '#ffb860' }) => {
  const mats = useMemo(() => ({ frame: new THREE.MeshStandardMaterial({ color: '#2a2420', metalness: 0.6, roughness: 0.5 }), glow: new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: color, emissiveIntensity: 3, toneMapped: false }) }), [color]);
  return (
    <group position={at}>
      <mesh material={mats.glow}><cylinderGeometry args={[0.07, 0.07, 0.18, 10]} /></mesh>
      <mesh position={[0, 0.11, 0]} material={mats.frame}><coneGeometry args={[0.1, 0.08, 10]} /></mesh>
      <mesh position={[0, -0.1, 0]} material={mats.frame}><cylinderGeometry args={[0.09, 0.09, 0.03, 10]} /></mesh>
      <pointLight intensity={6 * power} distance={6} decay={2} color={color} castShadow={false} />
    </group>
  );
};

// ---------- drapeau qui flotte (plan découpé, ondulation calculée à chaque image)
export const Drapeau: React.FC<{ at: V3; kind: FlagKind; frame: number; w?: number; h?: number; ry?: number }> = ({ at, kind, frame, w = 1.5, h = 1.0, ry = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: flagTex(kind), side: THREE.DoubleSide, roughness: 0.9 }), [kind]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 16, 6);
    g.translate(w / 2, -h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const k = x / w;
      p.setZ(i, Math.sin(x * 3.2 - frame * 0.25) * 0.12 * k + Math.sin(x * 5 - frame * 0.4 + p.getY(i) * 2) * 0.03 * k);
      p.setY(i, p.getY(i) - k * k * 0.08);
    }
    g.computeVertexNormals();
    return g;
  }, [w, h, frame]);
  return <mesh position={at} rotation={[0, ry, 0]} geometry={geo} material={mat} castShadow />;
};

// ---------- feu (flammes qui vacillent) et fumée
export const Feu: React.FC<{ at: V3; frame: number; s?: number; light?: number; seed?: number }> = ({ at, frame, s = 1, light = 1, seed = 1 }) => {
  const mats = useMemo(() => ({
    out: new THREE.MeshBasicMaterial({ color: '#ff6a10', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }),
    mid: new THREE.MeshBasicMaterial({ color: '#ffb030', transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }),
    core: new THREE.MeshBasicMaterial({ color: '#fff0a0', toneMapped: false }),
  }), []);
  const flames = useMemo(() => { const r = rand(seed); return Array.from({ length: 6 }, () => ({ x: (r() - 0.5) * 0.6, z: (r() - 0.5) * 0.6, h: 0.6 + r() * 0.8, ph: r() * 6 })); }, [seed]);
  return (
    <group position={at} scale={s}>
      {flames.map((fl, i) => {
        const k = 1 + Math.sin(frame * 0.7 + fl.ph) * 0.18 + Math.sin(frame * 1.9 + fl.ph * 2) * 0.08;
        return (
          <group key={i} position={[fl.x, 0, fl.z]} scale={[1, k, 1]}>
            <mesh position={[0, fl.h / 2, 0]} material={mats.out}><coneGeometry args={[0.2, fl.h, 10]} /></mesh>
            <mesh position={[0, fl.h * 0.35, 0]} material={mats.mid}><coneGeometry args={[0.13, fl.h * 0.7, 10]} /></mesh>
            <mesh position={[0, fl.h * 0.18, 0]} material={mats.core}><coneGeometry args={[0.07, fl.h * 0.35, 8]} /></mesh>
          </group>
        );
      })}
      {light > 0 && <pointLight position={[0, 0.8, 0]} intensity={(18 + Math.sin(frame * 1.3) * 4) * light} distance={12} decay={2} color="#ff8a30" />}
    </group>
  );
};
export const Fumee: React.FC<{ at: V3; t: number; s?: number; color?: string; n?: number; seed?: number; drift?: V3 }> = ({ at, t, s = 1, color = '#d8d4cc', n = 7, seed = 2, drift = [0.4, 1, 0] }) => {
  const puffs = useMemo(() => { const r = rand(seed); return Array.from({ length: n }, () => ({ d: [(r() - 0.5) * 0.8, r() * 0.4, (r() - 0.5) * 0.8] as V3, sz: 0.5 + r() * 0.6, delay: r() * 0.3 })); }, [n, seed]);
  if (t <= 0) return null;
  return (
    <group position={at} scale={s}>
      {puffs.map((p, i) => {
        const tt = Math.max(0, t - p.delay);
        if (tt <= 0) return null;
        const g = 1 - Math.exp(-tt * 3);
        return (
          <mesh key={i} position={[p.d[0] * g * 2 + drift[0] * tt, p.d[1] * g + drift[1] * tt * 0.6, p.d[2] * g * 2 + drift[2] * tt]} scale={p.sz * (0.3 + g * 1.2 + tt * 0.3)}>
            <sphereGeometry args={[0.5, 12, 10]} />
            <meshStandardMaterial color={color} transparent opacity={Math.max(0, 0.85 - tt * 0.25)} roughness={1} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
// Gerbe d'eau (boulet qui tombe à la mer)
export const Gerbe: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => {
  if (t <= 0 || t > 1.6) return null;
  const k = Math.sin(Math.min(1, t / 1.2) * Math.PI);
  return (
    <group position={at} scale={[s, s * (0.3 + k * 1.4), s]}>
      <mesh position={[0, 1, 0]}><cylinderGeometry args={[0.5, 1.1, 2, 14, 1, true]} /><meshStandardMaterial color="#eaf6ff" transparent opacity={0.85 * (1 - t / 1.6)} roughness={0.3} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 2.1, 0]}><sphereGeometry args={[0.6, 12, 8]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.8 * (1 - t / 1.6)} /></mesh>
    </group>
  );
};

// ---------- le navire à voiles (vu de l'extérieur). Longueur le long de x (proue en +x), ligne de
// flottaison à y = 0, pont à y ≈ 2,5. Trois mâts. Options : drapeau, voiles déchirées, grand mât
// qui tombe (0 → 1), feu, gîte, enfoncement, trou dans la coque, couleurs pirate ou marchand.
export type NavireProps = {
  at: V3; ry?: number; frame: number; kind?: 'pirate' | 'marchand'; flag?: FlagKind | null; flagUp?: number;
  dechire?: boolean; matTombe?: number; feu?: number; gite?: number; enfonce?: number; trou?: boolean; s?: number; voiles?: boolean;
};
const hullGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const b = new THREE.BoxGeometry(28, 5, 7, 28, 6, 8);
    const p = b.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const tx = x / 14, ty = (y + 2.5) / 5;
      let w = (1 - Math.pow(Math.max(0, (tx - 0.3) / 0.7), 2) * 0.96) * (0.3 + 0.7 * Math.pow(ty, 0.55));
      if (tx < -0.8) w *= 1 - ((-0.8 - tx) / 0.2) * 0.12;
      const ny = y + ty * 0.9 * tx * tx + (1 - ty) * Math.max(0, tx - 0.55) * 2.6;
      p.setXYZ(i, x, ny, z * w);
    }
    b.computeVertexNormals();
    g = b;
    return g;
  };
})();
const hullTex = (kind: 'pirate' | 'marchand') => canvasTex('coque-' + kind, 1024, 256, (g) => {
  const base = kind === 'pirate' ? [52, 40, 34] : [120, 76, 40];
  const r = rand(kind.length);
  for (let i = 0; i < 16; i++) { const k = 0.85 + r() * 0.3; g.fillStyle = `rgb(${base[0] * k},${base[1] * k},${base[2] * k})`; g.fillRect(0, i * 16, 1024, 16); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, i * 16, 1024, 2); }
  g.fillStyle = kind === 'pirate' ? '#8a1e1e' : '#d8a840';
  g.fillRect(0, 44, 1024, 30);
  g.fillStyle = '#141010';
  for (let x = 120; x < 920; x += 80) g.fillRect(x, 48, 30, 22);
  g.fillStyle = '#2a4a3a'; g.fillRect(0, 236, 1024, 20);
});
// trou de boulet : sous la ligne de flottaison, à 3 m vers la proue
export const TROU_Y = 0.1;
export const TROU_Z = 2.8;
export const Navire: React.FC<NavireProps> = ({ at, ry = 0, frame, kind = 'marchand', flag = null, flagUp = 1, dechire = false, matTombe = 0, feu = 0, gite = 0, enfonce = 0, trou = false, s = 1, voiles = true }) => {
  const mats = useMemo(() => {
    const hull = new THREE.MeshStandardMaterial({ map: hullTex(kind), roughness: 0.7 });
    const deck = new THREE.MeshStandardMaterial({ map: plankTex('pont-loin', [170, 130, 90], [6, 1]), roughness: 0.8 });
    return {
      hull: [hull, hull, deck, hull, hull, hull],
      wood: mWood('#5a3a1e'),
      mast: mWood('#7a5430'),
      sail: new THREE.MeshStandardMaterial({ map: sailTex('voile-' + kind, kind === 'pirate' ? '#bdb29a' : '#f2ead6'), side: THREE.DoubleSide, roughness: 0.95 }),
      sailT: new THREE.MeshStandardMaterial({ map: sailTex('voile-dechiree-' + kind, kind === 'pirate' ? '#bdb29a' : '#f2ead6', true), side: THREE.DoubleSide, roughness: 0.95, alphaTest: 0.5, transparent: false }),
      win: new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffb050', emissiveIntensity: 0.8 }),
      rope: new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 1 }),
      hole: new THREE.MeshBasicMaterial({ color: '#0a0604' }),
    };
  }, [kind]);
  const sailGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 8, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos(p.getX(i) * Math.PI) * 0.18 * (0.6 + 0.4 * Math.cos(p.getY(i) * Math.PI)));
    g.computeVertexNormals();
    return g;
  }, []);
  const masts: { x: number; h: number; main?: boolean }[] = [{ x: 8, h: 17 }, { x: 0, h: 21, main: true }, { x: -8, h: 14 }];
  const swell = Math.sin(frame / 22) * 0.1;
  const mastGroup = (m: { x: number; h: number; main?: boolean }) => {
    const base = 2.5 + 0.9 * (m.x / 14) ** 2;
    const sails = [{ y: 0.3, w: 9, hh: 4.6 }, { y: 0.56, w: 7, hh: 3.8 }, { y: 0.8, w: 5, hh: 2.8 }];
    const tilt = m.main ? matTombe * 1.25 : 0;
    return (
      <group key={m.x} position={[m.x, base, 0]} rotation={[tilt, 0, 0]}>
        <mesh position={[0, m.h / 2, 0]} material={mats.mast} castShadow><cylinderGeometry args={[0.18, 0.32, m.h, 10]} /></mesh>
        {voiles && sails.map((sl, i) => {
          const y = m.h * sl.y + sl.hh / 2;
          return (
            <group key={i}>
              <mesh position={[0, y + sl.hh / 2, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.mast}><cylinderGeometry args={[0.1, 0.1, sl.w * 1.08, 8]} /></mesh>
              <mesh position={[0.12, y, 0]} rotation={[0, Math.PI / 2, 0]} scale={[sl.w, sl.hh, 1]} geometry={sailGeo} material={dechire && m.x >= 0 ? mats.sailT : mats.sail} castShadow />
            </group>
          );
        })}
        {/* haubans */}
        {[-1, 1].map((sz) => [0.2, 0.6].map((k) => (
          <Corde key={`${sz}${k}`} a={[k - 0.4, 0, sz * 3.2]} b={[0, m.h * 0.75, 0]} r={0.035} mat={mats.rope} />
        )))}
        {m.main && flag && (
          <group position={[0, m.h * (0.55 + 0.45 * flagUp), 0]}>
            <Drapeau at={[0, 0, 0]} kind={flag} frame={frame} w={3} h={2} ry={Math.PI / 2 + 0.6} />
          </group>
        )}
      </group>
    );
  };
  return (
    <group position={[at[0], at[1] + swell - enfonce, at[2]]} rotation={[gite, ry, Math.sin(frame / 30) * 0.02]} scale={s}>
      <mesh geometry={hullGeo()} material={mats.hull} castShadow receiveShadow />
      {/* château arrière, fenêtres de poupe, beaupré */}
      <mesh position={[-12, 4.0, 0]} material={mats.hull[0]} castShadow><boxGeometry args={[4.4, 2.2, 5.8]} /></mesh>
      <mesh position={[-14.25, 3.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.win}><planeGeometry args={[4, 0.7]} /></mesh>
      <mesh position={[16.5, 4.6, 0]} rotation={[0, 0, -1.2]} material={mats.mast}><cylinderGeometry args={[0.12, 0.22, 9, 8]} /></mesh>
      {trou && [-1, 1].map((side) => <mesh key={side} position={[3, TROU_Y, side * TROU_Z]} rotation={[side * 0.35, side > 0 ? 0 : Math.PI, 0]} material={mats.hole}><circleGeometry args={[0.55, 9]} /></mesh>)}
      {masts.map((m) => mastGroup(m))}
      {feu > 0 && [[-4, 0.8], [2, -1], [6, 1.2], [-9, -0.5]].slice(0, Math.ceil(feu * 4)).map(([x, z], i) => (
        <Feu key={i} at={[x, 2.6 + 0.9 * (x / 14) ** 2, z]} frame={frame} s={2.4 * Math.min(1, feu * 1.5)} seed={i + 3} light={i === 0 ? 2 : 0} />
      ))}
    </group>
  );
};
