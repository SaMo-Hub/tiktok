// Île low-poly : sable, herbe, palmiers, buissons, mer turquoise transparente, nuages pixel,
// coupe de l'eau à z = 8 (vue « aquarium » du dernier plan). Tout est fonction du temps t.
import React, {useLayoutEffect, useMemo} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {algue, cernes, ciel, corde, ecorce, eauCoupe, eauSurface, feuillage, fleche, herbe, ligneEau, nuage, palme, rng, roche, sable, tronc} from "./tex";

export const COUPE_Z = 5.6;
export const RAYON_BUCHE = 0.18;
/** Plan de coupe du dernier plan : on ne garde du sol et de la mer que z ≤ COUPE_Z. */
const COUPE = [new THREE.Plane(new THREE.Vector3(0, 0, -1), COUPE_Z)];

/** Hauteur du sol : plage plate puis pente sous l'eau jusqu'à −2,5 m. */
export const sol = (x: number, z: number) => {
  const r = Math.hypot(x * 0.75, z + 7);
  return 0.08 - 2.58 * THREE.MathUtils.smoothstep(r, 7.6, 12);
};

const G = (() => {
  const terrain = new THREE.PlaneGeometry(64, 50, 64, 50);
  terrain.rotateX(-Math.PI / 2);
  terrain.translate(0, 0, -13);
  const p = terrain.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, sol(p.getX(i), p.getZ(i)));
  terrain.computeVertexNormals();

  // pelouse au milieu de l'île, bord dentelé
  const r = rng(3);
  const pts = Array.from({length: 26}, (_, i) => {
    const a = (i / 26) * Math.PI * 2, d = 4.6 + r() * 0.7;
    return new THREE.Vector2(Math.cos(a) * d * 1.25, Math.sin(a) * d);
  });
  const pelouse = new THREE.ShapeGeometry(new THREE.Shape(pts));
  pelouse.rotateX(-Math.PI / 2);
  const surface = new THREE.PlaneGeometry(200, 120);
  surface.rotateX(-Math.PI / 2);
  surface.translate(0, 0, -40);
  return {
    terrain, pelouse, surface,
    coupe: new THREE.PlaneGeometry(200, 2.65),
    ligne: new THREE.PlaneGeometry(200, 0.07),
    buche: new THREE.CylinderGeometry(RAYON_BUCHE, RAYON_BUCHE, 1.7, 7),
    lien: new THREE.BoxGeometry(1.22, 0.035, 0.08),
    troncSeg: new THREE.CylinderGeometry(0.11, 0.14, 1, 6),
    palme: new THREE.PlaneGeometry(1.9, 0.7),
    noix: new THREE.IcosahedronGeometry(0.09, 0),
    buisson: new THREE.IcosahedronGeometry(0.5, 0),
    rocher: new THREE.DodecahedronGeometry(0.45, 0),
    nuage: new THREE.PlaneGeometry(16, 6),
    algue: new THREE.PlaneGeometry(0.25, 1),
    fleche: new THREE.PlaneGeometry(0.34, 0.34),
    eclabousse: new THREE.BoxGeometry(0.07, 0.07, 0.07),
  };
})();

let M: ReturnType<typeof makeMats> | null = null;
const makeMats = () => {
  const l = (map: THREE.Texture, o: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({map, flatShading: true, ...o});
  return {
    sable: l(sable([64, 50])),
    herbe: l(herbe([6, 6]), {polygonOffset: true, polygonOffsetFactor: -2}),
    buche: [l(ecorce), l(cernes), l(cernes)],
    corde: l(corde),
    tronc: l(tronc),
    palme: new THREE.MeshLambertMaterial({map: palme, alphaTest: 0.5, side: THREE.DoubleSide}),
    noix: l(ecorce),
    feuillage: l(feuillage),
    roche: l(roche),
    surface: new THREE.MeshBasicMaterial({map: eauSurface, transparent: true, opacity: 0.8, depthWrite: false}),
    coupe: new THREE.MeshBasicMaterial({map: eauCoupe, transparent: true, depthWrite: false}),
    ligne: new THREE.MeshBasicMaterial({map: ligneEau, transparent: true, alphaTest: 0.5}),
    nuages: [0, 1, 2].map((i) => new THREE.MeshBasicMaterial({map: nuage(i), transparent: true, alphaTest: 0.5, fog: false})),
    algue: new THREE.MeshLambertMaterial({map: algue, alphaTest: 0.5, side: THREE.DoubleSide}),
    fleche: new THREE.MeshBasicMaterial({map: fleche, transparent: true, alphaTest: 0.5}),
    blanc: new THREE.MeshBasicMaterial({color: "#ffffff"}),
  };
};
const mats = () => (M ??= makeMats());

// ------------------------------------------------------------------ caméra, lumière, ciel
export type Cam = {pos: [number, number, number]; cible: [number, number, number]; fov: number};

export const Ambiance: React.FC<{cam: Cam}> = ({cam}) => {
  const {scene, camera, gl} = useThree();
  scene.background = ciel;
  gl.localClippingEnabled = true;
  useFrame(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...cam.pos);
    c.lookAt(...cam.cible);
    c.fov = cam.fov;
    c.near = 0.05;
    c.far = 400;
    c.updateProjectionMatrix();
  });
  const soleil = useMemo(() => {
    const l = new THREE.DirectionalLight("#fff4dc", 1.9);
    l.position.set(5, 11, 9);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    Object.assign(l.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40});
    l.shadow.radius = 6;
    l.shadow.blurSamples = 12;
    l.shadow.bias = -0.0005;
    return l;
  }, []);
  useLayoutEffect(() => {
    scene.add(soleil.target);
    return () => void scene.remove(soleil.target);
  }, [scene, soleil]);
  soleil.target.position.set(cam.cible[0], 0, cam.cible[2]);
  soleil.position.set(cam.cible[0] + 5, 11, cam.cible[2] + 9);
  return (
    <>
      <primitive object={soleil} />
      <hemisphereLight args={["#cfe9ff", "#e9d9a6", 1.85]} />
    </>
  );
};

// ------------------------------------------------------------------ décor fixe
const PALMIERS: [number, number, number, number][] = [
  [-3.4, -2.6, 4.4, 0.3], [2.9, -2.1, 3.9, -0.4], [-1.1, -6.2, 5.2, 0.1], [4.6, -5.8, 4.8, -0.2],
  [-5.8, -6.8, 4.5, 0.5], [0.9, -10, 5.4, 0], [6.6, -9.2, 4.6, -0.5], [-7.6, -4.2, 3.8, 0.6], [-3, -11, 5, 0.2],
];

const Palmier: React.FC<{x: number; z: number; h: number; pen: number; t: number}> = ({x, z, h, pen, t}) => {
  const m = mats();
  const n = 5, seg = h / n;
  // tronc courbe : chaque segment s'incline un peu plus que le précédent
  const parts: React.ReactNode[] = [];
  let px = 0, py = 0, ang = 0;
  for (let i = 0; i < n; i++) {
    ang += pen * 0.09;
    const cx = px + (Math.sin(ang) * seg) / 2, cy = py + (Math.cos(ang) * seg) / 2;
    parts.push(<mesh key={i} geometry={G.troncSeg} material={m.tronc} position={[cx, cy, 0]} rotation={[0, 0, -ang]} scale={[1 - i * 0.08, seg, 1 - i * 0.08]} castShadow />);
    px += Math.sin(ang) * seg;
    py += Math.cos(ang) * seg;
  }
  const vent = Math.sin(t * 1.3 + x) * 0.05;
  return (
    <group position={[x, sol(x, z), z]}>
      {parts}
      <group position={[px, py, 0]}>
        {Array.from({length: 7}, (_, i) => (
          <group key={i} rotation={[0, (i / 7) * Math.PI * 2 + x, 0]}>
            <mesh geometry={G.palme} material={m.palme} position={[0.85, -0.22, 0]} rotation={[0, 0, -0.42 - vent]} castShadow />
          </group>
        ))}
        {[0, 2.1, 4.2].map((a) => <mesh key={a} geometry={G.noix} material={m.noix} position={[Math.cos(a) * 0.1, -0.12, Math.sin(a) * 0.1]} />)}
      </group>
    </group>
  );
};

const BUISSONS: [number, number, number][] = [[-2.2, -1.8, 0.8], [1.8, -3.4, 1], [-4.6, -4.2, 1.1], [3.8, -1.5, 0.7], [-0.4, -4.6, 0.9], [5.5, -3.8, 1.2]];
const ROCHERS: [number, number, number][] = [[-5.2, -0.4, 0.9], [4.9, 0.2, 0.7], [-6.5, 1.2, 1.2]];

export const Decor: React.FC<{t: number}> = ({t}) => {
  const m = mats();
  return (
    <>
      <mesh geometry={G.terrain} material={m.sable} receiveShadow />
      <mesh geometry={G.pelouse} material={m.herbe} position={[0, 0.1, -9.5]} receiveShadow />
      {PALMIERS.map(([x, z, h, p]) => <Palmier key={`${x}${z}`} x={x} z={z} h={h} pen={p} t={t} />)}
      {BUISSONS.map(([x, z, s]) => (
        <group key={`${x}${z}`} position={[x, sol(x, z) + 0.2 * s, z]}>
          <mesh geometry={G.buisson} material={m.feuillage} scale={[s, s * 0.7, s]} castShadow receiveShadow />
          <mesh geometry={G.buisson} material={m.feuillage} position={[0.4 * s, -0.05, 0.1]} scale={[s * 0.6, s * 0.5, s * 0.6]} castShadow />
        </group>
      ))}
      {ROCHERS.map(([x, z, s]) => <mesh key={`${x}${z}`} geometry={G.rocher} material={m.roche} position={[x, sol(x, z) + 0.1, z]} scale={[s, s * 0.6, s]} rotation={[0, x, 0.2]} castShadow receiveShadow />)}
      {[[-22, 24, -90, 0], [8, 30, -110, 1], [26, 20, -85, 2], [-6, 17, -70, 1], [18, 13, -60, 0]].map(([x, y, z, i]) => (
        <mesh key={x} geometry={G.nuage} material={m.nuages[i]} position={[x + t * 0.25, y, z]} scale={1.3} />
      ))}
      {Array.from({length: 14}, (_, i) => {
        const r = rng(40 + i);
        const x = -3.5 + r() * 7, z = 2.4 + r() * 2.9;
        return <mesh key={i} geometry={G.algue} material={m.algue} position={[x, sol(x, z) + 0.45, z]} rotation={[0, 0, Math.sin(t * 1.6 + i) * 0.12]} scale={[1, 0.7 + r() * 0.8, 1]} />;
      })}
    </>
  );
};

/** Mer : surface transparente animée, coupe teintée et ligne d'eau à z = COUPE_Z. */
export const Mer: React.FC<{t: number; coupe: boolean}> = ({t, coupe}) => {
  const m = mats();
  m.surface.map!.offset.set(t * 0.035, t * 0.012);
  m.surface.clippingPlanes = m.sable.clippingPlanes = coupe ? COUPE : [];
  return (
    <>
      <mesh geometry={G.surface} material={m.surface} renderOrder={1} />
      {coupe && (
        <>
          <mesh geometry={G.coupe} material={m.coupe} position={[0, -1.325, COUPE_Z]} renderOrder={2} />
          <mesh geometry={G.ligne} material={m.ligne} position={[0, 0, COUPE_Z + 0.002]} renderOrder={3} />
        </>
      )}
    </>
  );
};

// ------------------------------------------------------------------ objets animés
export const Buche: React.FC<{pos: [number, number, number]; rot: [number, number, number]}> = ({pos, rot}) => (
  <mesh geometry={G.buche} material={mats().buche} position={pos} rotation={rot} castShadow receiveShadow />
);

/** Radeau de quatre bûches dans l'axe z (les sections face à la caméra), deux liens de corde. */
export const Radeau: React.FC<{pos: [number, number, number]; roulis: number}> = ({pos, roulis}) => {
  const m = mats();
  return (
    <group position={pos} rotation={[0, 0, roulis]}>
      {[-0.54, -0.18, 0.18, 0.54].map((x, i) => (
        <mesh key={x} geometry={G.buche} material={m.buche} position={[x, 0, i % 2 ? -0.06 : 0]} rotation={[Math.PI / 2, x * 2, 0]} castShadow receiveShadow />
      ))}
      {[-0.5, 0.45].map((z) => <mesh key={z} geometry={G.lien} material={m.corde} position={[0, RAYON_BUCHE + 0.005, z]} />)}
    </group>
  );
};

/** Flèches de poussée sous le radeau : elles apparaissent une à une puis montent et descendent. */
export const Fleches: React.FC<{t: number; t0: number; pos: [number, number, number]}> = ({t, t0, pos}) => {
  const m = mats();
  return (
    <group position={pos}>
      {[-0.54, -0.18, 0.18, 0.54].map((x, i) => {
        const k = THREE.MathUtils.clamp((t - t0 - i * 0.12) / 0.25, 0, 1);
        if (k <= 0) return null;
        const pop = k < 1 ? 1.25 * Math.sin((k * Math.PI) / 2) : 1;
        const y = -0.62 + 0.07 * Math.sin((t - t0) * 6 - i * 0.8);
        return <mesh key={x} geometry={G.fleche} material={m.fleche} position={[x, y, 0]} scale={pop} renderOrder={4} />;
      })}
    </group>
  );
};

/** Éclaboussure : petits cubes blancs en cloche. */
export const Eclabousse: React.FC<{t: number; t0: number; pos: [number, number, number]}> = ({t, t0, pos}) => {
  const dt = t - t0;
  if (dt < 0 || dt > 0.9) return null;
  const m = mats();
  return (
    <group position={pos}>
      {Array.from({length: 12}, (_, i) => {
        const r = rng(90 + i);
        const a = r() * Math.PI * 2, v = 0.9 + r() * 1.3, up = 2.6 + r() * 1.6;
        return (
          <mesh key={i} geometry={G.eclabousse} material={m.blanc}
            position={[Math.cos(a) * v * dt, up * dt - 4.9 * dt * dt, Math.sin(a) * v * dt]} scale={1 - dt} />
        );
      })}
    </group>
  );
};
