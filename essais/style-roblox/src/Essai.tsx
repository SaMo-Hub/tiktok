// Essai de style cubique : 3 plans de 1,7 à 2,5 s, comme les vidéos analysées le 19/11/2026
// (plan large du monde à l'image 0, gros plan visage, par-dessus l'épaule), sous-titres mot par mot.
import React, {useMemo} from "react";
import {AbsoluteFill, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {loadFont} from "@remotion/fonts";
import {useFrame, useThree} from "@react-three/fiber";
import * as THREE from "three";
import {Rue} from "./Rue";
import {Cubo, Expression} from "./Cubo";

export const FPS = 30;
export const DUREE = 6;
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});

const SOL = -23;
const MILO: [number, number, number] = [-2, SOL, 22];
const KEVIN: [number, number, number] = [4, SOL, 26];
const lacetVers = (de: number[], vers: number[]) => THREE.MathUtils.radToDeg(Math.atan2(vers[0] - de[0], vers[2] - de[2]));
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

type Cam = {pos: THREE.Vector3; cible: THREE.Vector3; fov: number};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Les 3 plans : [image de début, caméra de début, caméra de fin] — léger travelling avant sur chacun. */
const PLANS: {debut: number; de: Cam; a: Cam}[] = [
  {debut: 0, de: {pos: V(26, 4, 66), cible: V(-4, -16, 12), fov: 62}, a: {pos: V(20, 0, 58), cible: V(-3, -17, 14), fov: 58}},
  {debut: 52, de: {pos: V(2.6, -17.4, 31.5), cible: V(-2, -19.0, 22), fov: 38}, a: {pos: V(2.0, -17.6, 30.2), cible: V(-2, -19.0, 22), fov: 36}},
  {debut: 104, de: {pos: V(7.6, -16.9, 31.6), cible: V(-2, -19.2, 22), fov: 44}, a: {pos: V(7.2, -17.0, 30.8), cible: V(-2, -19.2, 22), fov: 42}},
];
const planA = (f: number) => {
  let i = 0;
  for (let j = 0; j < PLANS.length; j++) if (f >= PLANS[j].debut) i = j;
  const fin = i + 1 < PLANS.length ? PLANS[i + 1].debut : DUREE * FPS;
  return {i, k: ease(k01(f, PLANS[i].debut, fin))};
};

const Ciel: React.FC = () => {
  const {scene} = useThree();
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4; c.height = 512;
    const g = c.getContext("2d")!;
    const d = g.createLinearGradient(0, 0, 0, 512);
    d.addColorStop(0, "#2f8fe8"); d.addColorStop(0.65, "#79bff3"); d.addColorStop(1, "#cfe9fb");
    g.fillStyle = d; g.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  scene.background = tex;
  return null;
};

const Camera: React.FC<{f: number}> = ({f}) => {
  const {camera} = useThree();
  useFrame(() => {
    const {i, k} = planA(f);
    const p = PLANS[i];
    const c = camera as THREE.PerspectiveCamera;
    c.position.lerpVectors(p.de.pos, p.a.pos, k);
    c.lookAt(new THREE.Vector3().lerpVectors(p.de.cible, p.a.cible, k));
    c.fov = THREE.MathUtils.lerp(p.de.fov, p.a.fov, k);
    c.near = 0.1; c.far = 900;
    c.updateProjectionMatrix();
  });
  return null;
};

const Lumieres: React.FC = () => {
  const soleil = useMemo(() => {
    const d = new THREE.DirectionalLight("#fff6e6", 2.2);
    d.position.set(-45, 70, 55);
    d.target.position.set(0, -23, 10);
    d.castShadow = true;
    d.shadow.mapSize.set(4096, 4096);
    const s = d.shadow.camera as THREE.OrthographicCamera;
    s.left = -90; s.right = 90; s.top = 90; s.bottom = -90; s.near = 1; s.far = 250;
    d.shadow.bias = -0.0004; d.shadow.normalBias = 0.04;
    return d;
  }, []);
  return (
    <>
      <primitive object={soleil} />
      <primitive object={soleil.target} />
      <hemisphereLight args={["#dff0ff", "#8aa86a", 0.9]} />
      <ambientLight intensity={0.35} />
    </>
  );
};

/** Sous-titres : 1 à 3 mots à la fois, le mot-clé en jaune. */
const MOTS: {debut: number; texte: string; cle?: string}[] = [
  {debut: 0, texte: "DANS CETTE"},
  {debut: 14, texte: "VILLE,", cle: "VILLE,"},
  {debut: 30, texte: "TOUT LE MONDE"},
  {debut: 52, texte: "FAIT LA"},
  {debut: 66, texte: "FÊTE.", cle: "FÊTE."},
  {debut: 104, texte: "SAUF"},
  {debut: 118, texte: "MOI.", cle: "MOI."},
];
const SousTitre: React.FC<{f: number}> = ({f}) => {
  let m = MOTS[0];
  for (const x of MOTS) if (f >= x.debut) m = x;
  return (
    <AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
      <div style={{fontFamily: "Outfit", fontWeight: 900, fontSize: 104, letterSpacing: 1, textAlign: "center", lineHeight: 1.05,
        WebkitTextStroke: "14px #111", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)"}}>
        {m.texte.split(" ").map((w, i) => (
          <span key={i} style={{color: w === m.cle ? "#ffd32a" : "#ffffff"}}>{(i ? " " : "") + w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Essai: React.FC = () => {
  const f = useCurrentFrame();
  const {i} = planA(f);
  const expressionMilo: Expression = i === 1 ? "sourire" : i === 2 ? "gene" : "neutre";
  const salut = i === 1 ? ease(k01(f, 54, 64)) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: "#79bff3"}}>
      <ThreeCanvas width={1080} height={1920} shadows flat dpr={1} gl={{antialias: true}}>
        <Ciel />
        <Camera f={f} />
        <Lumieres />
        <Rue />
        <Cubo pos={MILO} lacet={lacetVers(MILO, i === 1 ? [1, 0, 27] : KEVIN)} peau="#f0c29a" haut="#e2483d" bas="#2e4f9a"
          cheveux="#6b3d1f" expression={expressionMilo} salut={salut} balance={salut * 0.25 * Math.sin(f * 0.6)} />
        <Cubo pos={KEVIN} lacet={lacetVers(KEVIN, MILO)} peau="#a8714f" haut="#3fae62" bas="#2b2b2b"
          cheveux="#1e1a18" coiffure="courte" expression={i === 2 ? "rire" : "neutre"} />
      </ThreeCanvas>
      <SousTitre f={f} />
    </AbsoluteFill>
  );
};
