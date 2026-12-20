// AILLEURS (15/12/2026) — six décors loin du quartier, à l'échelle des personnages (3,1 unités de haut, 1 unité ≈ 55 cm) :
// station de ski, route coupée par une coulée, salon du chalet, immeuble Pichon, pont de pierre, zoo, + camion-poubelle.
// Chaque décor porte son éclairage (composant `Jour`) et se pose à son origine : SKI_X, ROUTE_X, SALON_X, PICHON_X, PONT_X, ZOO_X.
// Repère comme Monde.tsx : la caméra regarde vers −z, la façade ou le fond est à z < 0, le premier plan à z > 0.
import React from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {useCurrentFrame} from "remotion";
import {mat} from "../../moteur/Perso";
import {rbox} from "../../moteur/Ville";
import {Plaque, affiche, matT} from "../../moteur/Lieux";
import {plusFonce, toile} from "../../moteur/Textures";
import {Bouche, Pose, Tenue, Yeux} from "../../plat/Heros";
import {ENZO2, LINA2, MAMAN2, PAPA2, PAPY2, TOI2} from "../../plat/Troupe2D";
import {Acteur} from "../Scene";
import {ImageEssai, PlanEssai} from "../Essai";
import {Arbre, Banc, Buisson, Bus, Lampadaire, Poubelle, Velo, Voiture} from "../Monde";
import {eleve} from "../Univers";

// Échelle (15/12/2026) : le corps du personnage (hanches 0,9, épaules 1,75, yeux 2,3) règle le mobilier, pas sa hauteur totale (3,1).
/** Banc de Monde.tsx ramené à une assise de 0,75. */
const BancP: React.FC<{p: V3; rot?: number}> = ({p, rot = 0}) => <group position={p} scale={[1, 0.6, 1]}><Banc p={[0, 0, 0]} rot={rot} /></group>;
/** Vélo de Monde.tsx réduit à 0,75 (selle à 1,4). */
const VeloP: React.FC<{p: V3; c: string; rot?: number}> = ({p, c, rot = 0}) => <group position={p} scale={0.75}><Velo p={[0, 0, 0]} c={c} rot={rot} /></group>;
/** Voiture de Monde.tsx ramenée à 2,7 de haut × 8 de long. */
const VoitureP: React.FC<{p: V3; c: string; rot?: number}> = ({p, c, rot = 0}) => <group position={p} scale={[0.95, 0.87, 0.95]}><Voiture p={[0, 0, 0]} c={c} rot={rot} /></group>;

type V3 = [number, number, number];
export const SKI_X = 3000, ROUTE_X = 3300, SALON_X = 3600, PICHON_X = 3900, PONT_X = 4200, ZOO_X = 4500;
const rad = THREE.MathUtils.degToRad;
const B: React.FC<{p: V3; s: V3; c: string; r?: number; rot?: V3; ombre?: boolean; e?: number}> = ({p, s, c, r = 0.9, rot, ombre = true, e = 0}) =>
	<mesh position={p} rotation={rot} material={mat(c, r, e)} castShadow={ombre} receiveShadow><boxGeometry args={s} /></mesh>;
const R: React.FC<{p: V3; s: V3; c: string; a?: number; r?: number; rot?: V3; ombre?: boolean}> = ({p, s, c, a = 0.15, r = 0.85, rot, ombre = true}) =>
	<mesh position={p} rotation={rot} geometry={rbox(s[0], s[1], s[2], a)} material={mat(c, r)} castShadow={ombre} receiveShadow />;
const C: React.FC<{p: V3; r: number; h: number; c: string; rb?: number; rot?: V3; n?: number; rug?: number; e?: number; ombre?: boolean}> = ({p, r, h, c, rb, rot, n = 14, rug = 0.8, e = 0, ombre = true}) =>
	<mesh position={p} rotation={rot} material={mat(c, rug, e)} castShadow={ombre} receiveShadow><cylinderGeometry args={[r, rb ?? r, h, n]} /></mesh>;
const S: React.FC<{p: V3; r: number; c: string; s?: V3; rug?: number; e?: number; ombre?: boolean; rot?: V3}> = ({p, r, c, s, rug = 1, e = 0, ombre = true, rot}) =>
	<mesh position={p} scale={s} rotation={rot} material={mat(c, rug, e)} castShadow={ombre} receiveShadow><sphereGeometry args={[r, 18, 12]} /></mesh>;
const Sol: React.FC<{p: V3; s: [number, number]; c: string; rot?: number; r?: number}> = ({p, s, c, rot = 0, r = 1}) =>
	<mesh position={p} rotation={[-Math.PI / 2, 0, rot]} material={mat(c, r)} receiveShadow><planeGeometry args={s} /></mesh>;
/** Nombre pseudo-aléatoire stable (0…1). */
const h = (i: number, k = 1) => {const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x);};

// ---------------------------------------------------------------- éclairage et ciel
const degrade = (a: string, b: string, c: string) => toile(`ciel-ailleurs-${a}${b}${c}`, 8, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, a); d.addColorStop(0.55, b); d.addColorStop(1, c);
	g.fillStyle = d; g.fillRect(0, 0, 8, 256);
});
/** Ciel, brume, soleil (avec ombres) et lumière du ciel d'un décor. `ciel` = haut, milieu, horizon. */
const Jour: React.FC<{cible: V3; ciel: [string, string, string]; soleil?: string; force?: number; dir?: V3; hemi?: [string, string, number]; brume?: [string, number, number]; zone?: number}> =
	({cible, ciel, soleil = "#fff4dc", force = 2.0, dir = [-40, 60, 46], hemi = ["#eaf4ff", "#9fd08a", 1.25], brume, zone = 90}) => {
	const {scene} = useThree();
	scene.background = degrade(...ciel); scene.fog = brume ? new THREE.Fog(brume[0], brume[1], brume[2]) : null;
	const lum = React.useMemo(() => {
		const d = new THREE.DirectionalLight(soleil, force);
		d.position.set(cible[0] + dir[0], dir[1], cible[2] + dir[2]); d.target.position.set(...cible);
		d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const c = d.shadow.camera as THREE.OrthographicCamera; c.left = -zone; c.right = zone; c.top = zone * 0.9; c.bottom = -zone * 0.9; c.near = 1; c.far = 300;
		d.shadow.bias = -0.0004; d.shadow.normalBias = 0.05; d.shadow.radius = 4;
		return d;
	}, [cible[0], cible[2], soleil, force, zone]);
	return (<><primitive object={lum} /><primitive object={lum.target} /><hemisphereLight args={[hemi[0], hemi[1], hemi[2]]} /></>);
};
const Nuage: React.FC<{p: V3; s?: number; c?: string}> = ({p, s = 1, c = "#ffffff"}) => (<group position={p} scale={s}>
	{[[0, 0, 9], [9, -1, 7], [-9, -1.5, 7.5], [17, -2.5, 5], [-17, -3, 5], [4, 4, 6], [-5, 3.5, 5.5]].map(([x, y, r], i) =>
		<mesh key={i} position={[x, y, 0]} scale={[1.25, 0.7, 0.5]}><sphereGeometry args={[r, 16, 10]} /><meshBasicMaterial color={i > 4 ? c : "#f4f9ff"} fog={false} /></mesh>)}
</group>);
/** Collines vertes arrondies et nuages, comme `Lointains` de Monde.tsx. */
const Collines: React.FC<{x0: number; vert?: string[]; z?: number}> = ({x0, vert = ["#6cc56a", "#5cb85f", "#72cb6e", "#60bd62"], z = -420}) => (<>
	{[[-230, 0, 170], [-60, -50, 210], [140, -10, 180], [330, -40, 200], [520, -10, 170], [-420, -20, 190]].map(([x, dz, r], i) =>
		<mesh key={i} position={[x0 + x, -r * 0.64, z + dz]} scale={[1.8, 1, 1]} material={mat(vert[i % vert.length], 1)}><sphereGeometry args={[r, 40, 20]} /></mesh>)}
	{[[-260, 62, -300, 1.5], [-90, 84, -340, 2.1], [90, 58, -310, 1.3], [250, 92, -350, 1.9], [420, 66, -320, 1.5], [-420, 78, -330, 1.7], [10, 118, -380, 1.2], [170, 128, -360, 1.0]].map(([x, y, zz, s], i) => <Nuage key={i} p={[x0 + x, y, zz]} s={s} />)}
</>);

// ---------------------------------------------------------------- briques communes
const prismes = new Map<string, THREE.BufferGeometry>();
/** Prisme : `profil` (x = distance vers l'arrière, y = hauteur) extrudé sur la longueur `l` le long de x, centré en p. */
const Prisme: React.FC<{p: V3; profil: [number, number][]; l: number; c: string; rug?: number}> = ({p, profil, l, c, rug = 0.85}) => {
	const k = `${l}-${profil.join(",")}`;
	let g = prismes.get(k);
	if (!g) {g = new THREE.ExtrudeGeometry(new THREE.Shape(profil.map(([x, y]) => new THREE.Vector2(x, y))), {depth: l, bevelEnabled: false}); prismes.set(k, g);}
	return <mesh position={[p[0] - l / 2, p[1], p[2]]} rotation={[0, Math.PI / 2, 0]} geometry={g} material={mat(c, rug)} castShadow receiveShadow />;
};
const Arc: React.FC<{p: V3; l: number; hh: number; ep?: number; c: string; rug?: number}> = ({p, l, hh, ep = 0.2, c, rug = 0.7}) => {
	const k = `arc-${l}-${hh}-${ep}`;
	let g = prismes.get(k);
	if (!g) {
		const s = new THREE.Shape(); s.moveTo(-l / 2, 0); s.lineTo(l / 2, 0); s.lineTo(l / 2, hh - l / 2); s.absarc(0, hh - l / 2, l / 2, 0, Math.PI, false); s.lineTo(-l / 2, 0);
		g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: false}); prismes.set(k, g);
	}
	return <mesh position={p} geometry={g} material={mat(c, rug)} castShadow receiveShadow />;
};
const Sapin: React.FC<{p: V3; s?: number; neige?: boolean; rot?: V3}> = ({p, s = 1, neige = true, rot}) => (<group position={p} scale={s} rotation={rot}>
	<C p={[0, 1, 0]} r={0.3} rb={0.45} h={2} c="#6a4326" n={7} />
	{[0, 1, 2, 3, 4].map((i) => {const r = 4.6 - i * 0.85, hh = 4.2 - i * 0.2, y = 1.8 + i * 2.3 + hh / 2; return (<group key={i}>
		<C p={[0, y, 0]} r={0} rb={r} h={hh} c={i % 2 ? "#1f6b47" : "#25784f"} n={9} />
		{neige && <C p={[0, y + 0.15 - hh * 0.05, 0]} r={0} rb={r * 0.86} h={hh * 0.9} c="#f1f6ff" n={9} rug={1} />}</group>);})}
</group>);
const Montagne: React.FC<{p: V3; r: number; hh: number; c?: string; neige?: string}> = ({p, r, hh, c = "#8ea4c8", neige = "#f4f8ff"}) => (<group position={p}>
	<C p={[0, hh / 2, 0]} r={0} rb={r} h={hh} c={c} n={7} rug={1} />
	<C p={[0, hh * 0.69, 0]} r={0} rb={r * 0.645} h={hh * 0.62} c={neige} n={7} rug={1} />
	<C p={[r * 0.18, hh * 0.22, r * 0.12]} r={0} rb={r * 0.34} h={hh * 0.44} c="#e2ecf8" n={6} rug={1} rot={[0, 0.6, 0]} />
</group>);
const Roche: React.FC<{p: V3; s?: V3; c?: string; rot?: V3}> = ({p, s = [3, 2, 2.5], c = "#8b8f98", rot = [0.3, 0.8, 0.1]}) =>
	<mesh position={p} scale={s} rotation={rot} material={mat(c, 1)} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]} /></mesh>;
/** Plaque de texte posée sur un poteau ou un mur. */
const Pancarte: React.FC<{p: V3; l: number; hh: number; lignes: string[]; fond: string; encre: string; rot?: V3; cle: string; emis?: number}> = ({p, l, hh, lignes, fond, encre, rot, cle, emis}) =>
	<Plaque pos={p} rot={rot} l={l} h={hh} tex={affiche(lignes, fond, encre, 640, Math.round(640 * hh / l), false)} cle={cle} ep={0.1} emis={emis} />;

// ================================================================ 1. LA STATION DE SKI
const Rondins: React.FC<{p: V3; l: number; n: number; axe: "x" | "z"; r?: number}> = ({p, l, n, axe, r = 0.29}) => (<group position={p}>
	{Array.from({length: n}, (_, i) => <C key={i} p={[0, i * 0.56, 0]} r={r} h={l} c={["#9a5a30", "#b0703e", "#a8683a"][i % 3]} n={8} rot={axe === "x" ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]} />)}
</group>);
const FenC: React.FC<{p: V3; l?: number; hh?: number; volet?: string; fleurs?: boolean}> = ({p, l = 2.8, hh = 3.4, volet = "#b8443a", fleurs}) => (<group position={p}>
	<B p={[0, 0, 0.05]} s={[l + 0.7, hh + 0.7, 0.3]} c="#f2e6cf" ombre={false} />
	<B p={[0, 0, 0.17]} s={[l, hh, 0.1]} c="#ffcf7a" e={0.4} ombre={false} />
	<B p={[0, 0, 0.26]} s={[0.12, hh, 0.08]} c="#f2e6cf" ombre={false} /><B p={[0, 0.3, 0.26]} s={[l, 0.12, 0.08]} c="#f2e6cf" ombre={false} />
	<B p={[-l / 2 + 0.45, 0.25, 0.3]} s={[0.9, hh - 0.3, 0.05]} c="#e8d9b8" ombre={false} /><B p={[l / 2 - 0.45, 0.25, 0.3]} s={[0.9, hh - 0.3, 0.05]} c="#e8d9b8" ombre={false} />
	{[-1, 1].map((k) => <group key={k} position={[k * (l / 2 + 0.78), 0, 0.2]}><B p={[0, 0, 0]} s={[1.2, hh + 0.4, 0.16]} c={volet} />
		{[-1, 0, 1].map((y) => <B key={y} p={[0, y * hh * 0.3, 0.1]} s={[0.7, 0.07, 0.04]} c="#f2e6cf" ombre={false} />)}</group>)}
	<B p={[0, -hh / 2 - 0.4, 0.5]} s={[l + 0.9, 0.2, 0.8]} c="#7a4a2a" />
	{fleurs && <group position={[0, -hh / 2 - 0.1, 0.62]}><R p={[0, 0, 0]} s={[l + 0.5, 0.6, 0.6]} c="#8a4f2a" a={0.08} />
		{Array.from({length: 7}, (_, i) => <S key={i} p={[-l / 2 - 0.1 + i * (l + 0.2) / 6, 0.5, 0]} r={0.3} c={["#e8343a", "#ff6a5a"][i % 2]} />)}</group>}
</group>);
const Bonhomme: React.FC<{p: V3; s?: number; echarpe?: string; chapeau?: boolean}> = ({p, s = 0.5, echarpe = "#e8343a", chapeau = true}) => (<group position={p} scale={s}>
	<S p={[0, 1.0, 0]} r={1.0} c="#eef4fc" /><S p={[0, 2.4, 0]} r={0.74} c="#eef4fc" /><S p={[0, 3.5, 0]} r={0.54} c="#f4f8ff" />
	<C p={[0, 3.6, 0.78]} r={0} rb={0.1} h={0.75} c="#ff7a1a" n={8} rot={[Math.PI / 2, 0, 0]} />
	{[-0.2, 0.2].map((x) => <S key={x} p={[x, 3.75, 0.5]} r={0.07} c="#141018" />)}
	{[-0.3, -0.1, 0.1, 0.3].map((x, i) => <S key={x} p={[x, 3.3 - Math.abs(x) * 0.5, 0.5]} r={0.05} c="#141018" />)}
	{[0.0, -0.4, -0.8].map((y) => <S key={y} p={[0, 2.4 + y, 0.72 - y * 0.05]} r={0.09} c="#141018" />)}
	<mesh position={[0, 3.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat(echarpe, 0.9)} castShadow><torusGeometry args={[0.55, 0.14, 8, 18]} /></mesh>
	<B p={[0.2, 2.6, 0.3]} s={[0.12, 0.5, 0.08]} c={echarpe} />
	{[-1, 1].map((k) => <C key={k} p={[k * 1.25, 2.9, 0]} r={0.05} h={1.7} c="#6a4326" n={5} rot={[0, 0, k * rad(-55)]} />)}
	{chapeau && <><C p={[0, 4.1, 0]} r={0.62} h={0.07} c="#1c1b22" n={14} /><C p={[0, 4.5, 0]} r={0.4} h={0.8} c="#1c1b22" n={14} /><C p={[0, 4.15, 0]} r={0.41} h={0.18} c="#e8343a" n={14} /></>}
</group>);
const Skis: React.FC<{p: V3; rot?: V3; c?: string[]}> = ({p, rot = [0, 0, 0], c = ["#e8343a", "#ffffff"]}) => (<group position={p} rotation={rot}>
	{[-0.32, 0.32].map((x, i) => <group key={x} position={[x, 1.65, 0]}><B p={[0, 0, 0]} s={[0.26, 3.3, 0.07]} c={c[i % c.length]} r={0.4} />
		<B p={[0, 0.2, 0.04]} s={[0.26, 0.4, 0.03]} c="#141018" /><B p={[0, 1.7, -0.1]} s={[0.26, 0.4, 0.07]} c={c[i % c.length]} r={0.4} rot={[0.5, 0, 0]} /><B p={[0, -0.25, 0.08]} s={[0.2, 0.5, 0.16]} c="#2b2b33" /></group>)}
	{[-0.85, 0.85].map((x) => <group key={x} position={[x, 1.55, 0.05]}><C p={[0, 0, 0]} r={0.035} h={3.1} c="#22232b" n={5} /><C p={[0, -1.3, 0]} r={0.2} h={0.03} c="#22232b" n={8} /><C p={[0, 1.2, 0]} r={0.07} h={0.5} c="#e8343a" n={6} /></group>)}
</group>);
const Luge: React.FC<{p: V3; rot?: V3; c?: string}> = ({p, rot = [0, 0, 0], c = "#c8553d"}) => (<group position={p} rotation={rot}><group scale={[0.8, 0.65, 0.8]}>
	{Array.from({length: 7}, (_, i) => <B key={i} p={[0, 0.7, -1.2 + i * 0.4]} s={[1.5, 0.08, 0.32]} c={i % 2 ? "#b9783e" : c} />)}
	{[-0.6, 0.6].map((x) => <group key={x}><B p={[x, 0.18, 0]} s={[0.1, 0.12, 3.2]} c="#6a4326" /><B p={[x, 0.55, 1.8]} s={[0.1, 0.12, 0.7]} c="#6a4326" rot={[-0.9, 0, 0]} />
		<B p={[x, 0.45, 0.9]} s={[0.1, 0.55, 0.1]} c="#6a4326" /><B p={[x, 0.45, -0.9]} s={[0.1, 0.55, 0.1]} c="#6a4326" /></group>)}
	<C p={[0, 0.9, 1.9]} r={0.02} h={2.2} c="#e8343a" n={4} rot={[0, 0, Math.PI / 2]} />
</group></group>);
const Congeres: React.FC<{x0: number; z0: number; z1: number; l: number; n: number; seed?: number; hmax?: number; c?: string}> = ({x0, z0, z1, l, n, seed = 1, hmax = 1.4, c = "#f1f6fc"}) => (<>
	{Array.from({length: n}, (_, i) => <S key={i} p={[x0 + (h(i, seed) - 0.5) * l, 0, z0 + h(i, seed + 7) * (z1 - z0)]} r={1} c={c} s={[2.5 + h(i, seed + 3) * 7, 0.35 + h(i, seed + 5) * hmax, 1.6 + h(i, seed + 9) * 4]} rot={[0, h(i, seed + 11) * 3, 0]} />)}
</>);
const Chalet: React.FC<{p: V3}> = ({p}) => {
	const L = 33.6, D = 17.6, Y0 = 1.2, a = rad(28), W = 11 / Math.cos(a), zf = D / 2;
	return (<group position={p}>
		<B p={[0, 0.6, 0]} s={[L + 1, 1.2, D + 1]} c="#7d8696" r={1} />
		{Array.from({length: 18}, (_, i) => <B key={i} p={[-L / 2 - 0.1 + h(i, 4) * (L + 0.2), 0.6, zf + 0.52]} s={[1.6 + h(i, 5), 0.5 + h(i, 6) * 0.5, 0.1]} c={h(i, 7) > 0.5 ? "#6d7686" : "#8d95a5"} ombre={false} />)}
		<B p={[0, Y0 + 5.6, 0]} s={[L, 11.2, D]} c="#8a5430" />
		{[0, 1].map((e) => <React.Fragment key={e}>
			<Rondins p={[0, Y0 + 0.28 + e * 5.6, zf + 0.12]} l={L + 1.4} n={10} axe="x" />
			{[-1, 1].map((k) => <Rondins key={k} p={[k * (L / 2 + 0.12), Y0 + 0.56 + e * 5.6, 0]} l={D + 1.4} n={10} axe="z" />)}
		</React.Fragment>)}
		{/* toit à deux pans, neige épaisse, glaçons, cheminée */}
		{[1, -1].map((k) => <group key={k} position={[0, 11.53 + Math.sin(a) * W / 2, k * 5.5]} rotation={[k * a, 0, 0]}>
			<B p={[0, 0, 0]} s={[38, 0.6, W]} c="#5e3a22" /><R p={[0, 0.62, 0]} s={[38.4, 1.0, W + 0.1]} c="#f6f9ff" a={0.35} r={1} /></group>)}
		<R p={[0, 17.9, 0]} s={[38.4, 0.8, 1.8]} c="#f6f9ff" a={0.3} r={1} />
		{[-1, 1].map((k) => <Prisme key={k} p={[k * (L / 2 - 0.25), Y0 + 11.2, zf]} profil={[[0, 0], [D / 2, 4.68], [D, 0]]} l={0.5} c="#8a5430" />)}
		{Array.from({length: 38}, (_, i) => <C key={i} p={[-17 + i * 0.92 + h(i, 2) * 0.3, 11.1 - h(i, 3) * 0.3, 11.0]} r={0.12} rb={0} h={0.5 + h(i, 1) * 0.9} c="#e6f1ff" n={5} rug={0.2} ombre={false} />)}
		<group position={[9.5, 17, -2]}><B p={[0, 0, 0]} s={[2.6, 5, 2.6]} c="#7d8696" /><R p={[0, 2.7, 0]} s={[3.0, 0.7, 3.0]} c="#f6f9ff" a={0.2} r={1} /></group>
		{[0, 1, 2, 3].map((i) => <S key={i} p={[9.5 + i * 0.9, 21.5 + i * 2.2, -2]} r={0.9 + i * 0.45} c="#e9eef7" rug={1} e={0} ombre={false} />)}
		<group position={[0, -1.1, 0]}>{/* balcon de l'étage */}
		<R p={[0, 6.72, zf + 1.8]} s={[22, 0.36, 3.6]} c="#a8683a" a={0.06} /><R p={[0, 7.0, zf + 1.8]} s={[21.6, 0.2, 3.3]} c="#f6f9ff" a={0.1} r={1} />
		{[-10.4, 10.4].map((x) => <C key={x} p={[x, 3.4, zf + 3.3]} r={0.3} h={6.6} c="#6a3b22" n={8} />)}
		{[-10.4, 10.4].map((x) => <B key={x} p={[x, 6.1, zf + 2.0]} s={[0.25, 0.25, 3.2]} c="#6a3b22" />)}
		{Array.from({length: 17}, (_, i) => <C key={i} p={[-10.4 + i * 1.3, 7.85, zf + 3.4]} r={0.09} h={1.7} c="#8a4f2a" n={6} />)}
		<B p={[0, 8.8, zf + 3.4]} s={[22, 0.22, 0.34]} c="#6a3b22" /><B p={[0, 7.4, zf + 3.4]} s={[22, 0.14, 0.2]} c="#6a3b22" />
		{[-1, 1].map((k) => <group key={k}>{Array.from({length: 3}, (_, i) => <C key={i} p={[k * 10.9, 7.85, zf + 0.6 + i * 1.3]} r={0.09} h={1.7} c="#8a4f2a" n={6} />)}<B p={[k * 10.9, 8.8, zf + 1.8]} s={[0.3, 0.22, 3.4]} c="#6a3b22" /></group>)}
		<Skis p={[-6, 6.9, zf + 3.1]} rot={[-0.12, 0.1, 0.45]} c={["#2f8fe0", "#ffffff"]} /><Luge p={[7.6, 7.0, zf + 2.5]} rot={[0, 0.3, 0]} c="#2f6fb8" />
		</group>
		{/* ouvertures du rez-de-chaussée et de l'étage */}
		{[-12.4, -6.6, 6.6, 12.4].map((x, i) => <FenC key={x} p={[x, 3.9, zf + 0.42]} volet={i % 2 ? "#3f8f5a" : "#b8443a"} fleurs />)}
		{[-12.4, -6.6, 6.6, 12.4].map((x, i) => <FenC key={x} p={[x, 9.7, zf + 0.42]} volet={i % 2 ? "#b8443a" : "#3f8f5a"} />)}
		<group position={[0, 0, zf + 0.42]}>
			<B p={[0, 3.25, 0.05]} s={[4.4, 4.5, 0.3]} c="#f2e6cf" ombre={false} />
			{[-1, 1].map((k) => <group key={k}><B p={[k * 0.95, 3.1, 0.2]} s={[1.8, 3.9, 0.18]} c="#7a4a2a" r={0.6} /><B p={[k * 0.95, 3.95, 0.3]} s={[1.3, 1.4, 0.06]} c="#ffcf7a" e={0.45} ombre={false} /><B p={[k * 0.95, 2.1, 0.3]} s={[1.3, 1.3, 0.05]} c="#5e3a22" ombre={false} /></group>)}
			<S p={[0.4, 3.0, 0.4]} r={0.12} c="#ffd23a" rug={0.3} /><S p={[-0.4, 3.0, 0.4]} r={0.12} c="#ffd23a" rug={0.3} />
			{[0, 1, 2].map((i) => <R key={i} p={[0, 0.2 + i * 0.22, 1.4 - i * 0.6]} s={[6.4 - i * 0.2, 0.4, 1.4]} c={i % 2 ? "#aab1bf" : "#9aa2b2"} a={0.08} />)}
			<B p={[3.2, 4.6, 0.35]} s={[0.1, 0.7, 0.1]} c="#2b2b33" /><S p={[3.2, 4.1, 0.4]} r={0.35} c="#fff2a8" e={0.9} ombre={false} />
		</group>
		<Pancarte p={[0, 10.6, zf + 3.55]} l={5.6} hh={1.1} lignes={["CHALET DES CIMES"]} fond="#6a3b22" encre="#ffd9a0" cle="ch-nom" rot={[0, 0, 0]} />
		<B p={[0, 10.0, zf + 3.5]} s={[5.8, 0.18, 0.18]} c="#4a2a14" ombre={false} />
		{/* remise à bois contre le pignon droit */}
		<group position={[L / 2 + 4.6, 0, 1.5]}>
			<B p={[0, 2.2, 0]} s={[8, 4.4, 10]} c="#7a4a2a" /><Prisme p={[0, 4.4, 5.6]} profil={[[0, 0.2], [5.6, 1.5], [11.2, 0.2]]} l={9} c="#5e3a22" />
			<R p={[0, 4.95, 0]} s={[9, 0.8, 11.4]} c="#f6f9ff" a={0.3} r={1} rot={[0, 0, 0]} />
			{Array.from({length: 4}, (_, r) => Array.from({length: 7}, (_, i) => <C key={`${r}${i}`} p={[-3.0 + i * 1.0, 0.5 + r * 0.9, 5.2]} r={0.42} h={2.2} c={["#b9783e", "#a8683a", "#c98a50"][(r + i) % 3]} n={8} rot={[Math.PI / 2, 0, 0]} />))}
		</group>
	</group>);
};
const Remontee: React.FC<{x0: number}> = ({x0}) => (<group position={[x0, 0, 0]}>
	{[[-95, 22, -170], [-30, 36, -176], [35, 50, -182], [100, 64, -188]].map(([x, y, z], i) => <group key={i} position={[x, 0, z]}>
		<B p={[0, y / 2, 0]} s={[0.9, y, 0.9]} c="#3a4152" /><B p={[0, y, 0]} s={[5, 0.5, 0.5]} c="#3a4152" /></group>)}
	{[0, 1, 2].map((i) => {const [x0a, y0a, z0a] = [[-95, 22, -170], [-30, 36, -176], [35, 50, -182]][i], [x1, y1, z1] = [[-30, 36, -176], [35, 50, -182], [100, 64, -188]][i];
		const L = Math.hypot(x1 - x0a, y1 - y0a, z1 - z0a); return <mesh key={i} position={[(x0a + x1) / 2, (y0a + y1) / 2 + 0.2, (z0a + z1) / 2]} rotation={[0, -Math.atan2(z1 - z0a, x1 - x0a), Math.atan2(y1 - y0a, Math.hypot(x1 - x0a, z1 - z0a))]} material={mat("#22232b", 0.6)}><boxGeometry args={[L, 0.12, 0.12]} /></mesh>;})}
	{[[-62, 29, -173, "#e8343a"], [3, 43, -179, "#2f8fe0"], [68, 57, -185, "#ffd23a"]].map(([x, y, z, c], i) => <group key={i} position={[x as number, (y as number) - 2.2, z as number]}><B p={[0, 0, 0]} s={[1.6, 0.25, 1.0]} c={c as string} /><B p={[0, 0.8, -0.4]} s={[1.6, 1.4, 0.2]} c={c as string} /><C p={[0, 1.7, 0]} r={0.03} h={3.4} c="#22232b" n={4} /></group>)}
</group>);
export const StationDeSki: React.FC = () => {
	const x0 = SKI_X;
	return (<group>
		<Jour cible={[x0, 0, -4]} ciel={["#3f86e0", "#8fc2f5", "#e3f0ff"]} soleil="#fff0d6" force={2.1} hemi={["#e2eeff", "#a9bde0", 1.25]} brume={["#dcebfb", 260, 820]} />
		<Sol p={[x0, 0, -150]} s={[1600, 700]} c="#e6eefa" /><Sol p={[x0, 0, 170]} s={[1600, 300]} c="#eaf1fb" />
		<Congeres x0={x0} z0={-90} z1={-14} l={170} n={46} seed={2} /><Congeres x0={x0} z0={-8} z1={-2} l={160} n={14} seed={5} hmax={0.6} />
		<Congeres x0={x0} z0={18} z1={44} l={160} n={34} seed={9} hmax={0.9} />
		{/* route de la station : neige tassée, traces de roues, bourrelets */}
		<Sol p={[x0, 0.03, 9]} s={[420, 11]} c="#bccadd" />{[6.8, 11.2].map((z) => <Sol key={z} p={[x0, 0.05, z]} s={[420, 0.9]} c="#98a9c2" />)}
		{Array.from({length: 24}, (_, i) => <Sol key={i} p={[x0 - 105 + i * 9, 0.05, 9]} s={[3.2, 0.2]} c="#d8c978" />)}
		<S p={[x0 - 40, 0, 3.6]} r={1} c="#e6eef9" s={[130, 0.9, 1.5]} /><S p={[x0 + 60, 0, 14.8]} r={1} c="#e6eef9" s={[120, 1.2, 1.7]} />
		{/* sentier piétiné jusqu'au chalet et marches */}
		<Sol p={[x0, 0.04, -5]} s={[6.5, 18]} c="#c3d2e6" /><Sol p={[x0 - 1.3, 0.05, -5]} s={[0.5, 17]} c="#a9bbd3" /><Sol p={[x0 + 1.3, 0.05, -5]} s={[0.5, 17]} c="#a9bbd3" />
		<Chalet p={[x0, 0, -20]} />
		<Bonhomme p={[x0 - 22, 0, -6]} s={0.52} /><Bonhomme p={[x0 - 25, 0, -8]} s={0.42} echarpe="#2f8fe0" /><Bonhomme p={[x0 + 29, 0, -3]} s={0.48} echarpe="#58b84a" />
		<Skis p={[x0 - 15.7, 0, -11.4]} rot={[-0.1, 0, 0.06]} /><Skis p={[x0 - 14.4, 0, -11.4]} rot={[-0.12, 0, -0.05]} c={["#ffd23a", "#141018"]} /><Skis p={[x0 - 16.9, 0, -11.2]} rot={[-0.1, 0, 0.1]} c={["#2f8fe0", "#ffffff"]} />
		<Luge p={[x0 + 16, 0.1, -7.5]} rot={[0, 0.7, 0]} /><Luge p={[x0 + 19, 0.1, -9]} rot={[0, 0.2, 0]} c="#2f8fe0" /><Luge p={[x0 + 14.2, 1.2, -11.2]} rot={[-1.2, 0, 0]} c="#58b84a" />
		<Pancarte p={[x0 - 9, 2.95, 3]} l={4.6} hh={1.5} lignes={["ÉCOLE DE SKI"]} fond="#2f6fb8" encre="#ffffff" cle="p-ecole" /><C p={[x0 - 9, 1.7, 2.9]} r={0.14} h={3.4} c="#6a3b22" n={6} />
		<Pancarte p={[x0 + 11, 3.9, 4]} l={4.4} hh={1.2} lignes={["PISTES  ➜"]} fond="#d94f3a" encre="#ffffff" cle="p-pistes" /><Pancarte p={[x0 + 11, 2.65, 4]} l={4.4} hh={1.2} lignes={["RESTAURANT"]} fond="#3f8f5a" encre="#ffffff" cle="p-resto" /><C p={[x0 + 11, 2.2, 3.9]} r={0.14} h={4.4} c="#6a3b22" n={6} />
		<Bus p={[x0 + 22, 0.2, 9.2]} passagers={false} />
		<R p={[x0 + 22, 6.95, 9.2]} s={[19, 0.5, 4.6]} c="#f6f9ff" a={0.25} r={1} />
		{/* sapins enneigés : devant, de chaque côté, puis une forêt dense au fond */}
		<Bonhomme p={[x0 + 14, 0, 27]} s={0.56} chapeau={false} echarpe="#ffd23a" /><Luge p={[x0 - 20, 0.1, 26]} rot={[0, 1.2, 0]} c="#e8343a" />{[[-44, 20, 1.15], [-37, 24, 0.9], [-50, 14, 1.0], [46, 21, 1.1], [54, 17, 0.95], [60, 24, 1.2], [-62, 18, 1.05], [-30, 30, 1.0], [36, 32, 0.95]].map(([x, z, s], i) => <Sapin key={i} p={[x0 + x, 0, z]} s={s} />)}
		{Array.from({length: 54}, (_, i) => <Sapin key={i} p={[x0 - 125 + i * 4.7 + h(i, 2) * 3, 0, -48 - h(i, 3) * 20 - (i % 3) * 7]} s={0.85 + h(i, 4) * 0.75} />)}
		{Array.from({length: 24}, (_, i) => <Sapin key={i} p={[x0 - 130 + i * 11 + h(i, 6) * 4, 0, -4 - h(i, 7) * 6]} s={0.7 + h(i, 8) * 0.5} />).filter((_, i) => Math.abs(-130 + i * 11) > 34)}
		<Lampadaire p={[x0 - 26, 0, 3.2]} /><Lampadaire p={[x0 + 38, 0, 3.2]} />
		<Remontee x0={x0} />
		{/* montagnes : trois plans, du plus proche au plus lointain, de plus en plus bleutés */}
		{[[-170, -150, 62, 70, "#7d94ba"], [160, -165, 70, 82, "#7d94ba"], [10, -170, 92, 105, "#8aa0c4"]].map(([x, z, r, hh, c], i) => <Montagne key={i} p={[x0 + (x as number), 0, z as number]} r={r as number} hh={hh as number} c={c as string} />)}
		{[[-300, -300, 130, 165, "#98aed0"], [-90, -320, 150, 215, "#9fb4d4"], [140, -330, 140, 190, "#98aed0"], [330, -310, 130, 150, "#9fb4d4"], [-480, -330, 150, 160, "#a8bcdb"], [520, -340, 150, 175, "#a8bcdb"]].map(([x, z, r, hh, c], i) => <Montagne key={i} p={[x0 + (x as number), 0, z as number]} r={r as number} hh={hh as number} c={c as string} />)}
		{[[-100, -460, 210, 330, "#b2c4e0"], [210, -470, 230, 290, "#b2c4e0"], [-420, -470, 220, 250, "#bccbe4"], [520, -470, 200, 240, "#bccbe4"]].map(([x, z, r, hh, c], i) => <Montagne key={i} p={[x0 + (x as number), 0, z as number]} r={r as number} hh={hh as number} c={c as string} />)}
		{[[-260, 112, -340, 1.5], [-60, 128, -380, 2.1], [140, 118, -360, 1.4], [330, 135, -390, 1.9], [-440, 125, -380, 1.7]].map(([x, y, z, s], i) => <Nuage key={i} p={[x0 + x, y, z]} s={s} />)}
	</group>);
};

// ================================================================ 2. LA ROUTE COUPÉE PAR UNE COULÉE
const ALPHA = rad(32);
const Piquet: React.FC<{p: V3}> = ({p}) => (<group position={p}><C p={[0, 2.2, 0]} r={0.1} h={4.4} c="#f4f1ea" n={6} />{[0, 1].map((i) => <C key={i} p={[0, 3.6 - i * 0.9, 0]} r={0.105} h={0.5} c="#e8343a" n={6} />)}<B p={[0, 3.0, 0.11]} s={[0.1, 0.3, 0.02]} c="#ffd23a" e={0.4} ombre={false} /></group>);
const Barriere: React.FC<{p: V3; rot?: number; l?: number}> = ({p, rot = 0, l = 5.4}) => (<group position={p} rotation={[0, rot, 0]}><group scale={[1, 0.9, 1]}>
	{[-1, 1].map((k) => <B key={k} p={[k * (l / 2 - 0.3), 1.0, 0]} s={[0.22, 2.0, 0.5]} c="#6a6f7a" />)}
	{[1.6, 0.8].map((y) => <group key={y} position={[0, y, 0.14]}>{Array.from({length: 6}, (_, i) => <B key={i} p={[-l / 2 + 0.45 + i * (l - 0.9) / 5, 0, 0]} s={[(l - 0.9) / 5, 0.55, 0.1]} c={i % 2 ? "#ffffff" : "#e8343a"} />)}</group>)}
	<Pancarte p={[0, 2.7, 0.2]} l={3.6} hh={1.0} lignes={["ROUTE BARRÉE"]} fond="#ffd23a" encre="#c4261e" cle="barree" />
	<B p={[0, 2.1, 0.12]} s={[0.12, 0.35, 0.1]} c="#6a6f7a" ombre={false} />
</group></group>);
const Panneau3: React.FC<{p: V3; rot?: number; t: string[]; c?: string}> = ({p, rot = 0, t, c = "#ffd23a"}) => (<group position={p} rotation={[0, rot, 0]} scale={0.62}>
	<C p={[0, 2.6, 0]} r={0.09} h={5.2} c="#b9bdc8" n={6} />
	<mesh position={[0, 5.6, 0]} rotation={[0, 0, Math.PI / 2]} material={mat("#e8343a", 0.5)} castShadow><cylinderGeometry args={[1.5, 1.5, 0.1, 3]} /></mesh>
	<mesh position={[0, 5.55, 0.07]} rotation={[0, 0, Math.PI / 2]} material={mat(c, 0.5)}><cylinderGeometry args={[1.18, 1.18, 0.1, 3]} /></mesh>
	<Pancarte p={[0, 5.5, 0.16]} l={1.7} hh={1.2} lignes={t} fond={c} encre="#141018" cle={`p3-${t.join("")}`} />
</group>);
export const RouteCoulee: React.FC<{coulee?: number}> = ({coulee = 0}) => {
	const x0 = ROUTE_X, c = Math.max(0, Math.min(1, coulee));
	// la coulée : un dôme de neige + des blocs, qui grandit de 0 à 1 ; le bus (x0 + 8) ne dépasse presque plus à 1
	const blocs = Array.from({length: 70}, (_, i) => {
		const u = (h(i, 1) - 0.5) * 2, v = (h(i, 2) - 0.5) * 2, d = Math.hypot(u, v);
		if (d > 0.98) return null;
		const x = 8 + u * 27, z = 6 + v * 18, y = 6.4 * Math.sqrt(Math.max(0, 1 - d * d)) + 0.3;
		if (Math.abs(x - 8) < 12 && Math.abs(z - 6) < 4.2 && y > 4) return null;
		return {x, z, y: y - 0.4, s: 1.6 + h(i, 3) * 3.2, i};
	}).filter(Boolean) as {x: number; z: number; y: number; s: number; i: number}[];
	return (<group>
		<Jour cible={[x0, 0, -20]} ciel={["#4a86d8", "#9cc6f0", "#e6f1ff"]} soleil="#fff0d6" force={2.1} hemi={["#e2eeff", "#a9bde0", 1.25]} brume={["#dcebfb", 280, 800]} zone={110} />
		<Sol p={[x0, -0.01, 120]} s={[1600, 260]} c="#eaf1fb" /><Sol p={[x0, 0, -4]} s={[1600, 24]} c="#ecf3fb" />
		{/* route */}
		<Sol p={[x0, 0.03, 6]} s={[900, 13]} c="#b3c2d6" />{[0.9, 11.1].map((z) => <Sol key={z} p={[x0, 0.05, z]} s={[900, 0.5]} c="#f4f6fa" />)}
		{[3.6, 8.4].map((z) => <Sol key={z} p={[x0, 0.05, z]} s={[900, 0.7]} c="#8c9db5" />)}
		{Array.from({length: 60}, (_, i) => <Sol key={i} p={[x0 - 270 + i * 9, 0.06, 6]} s={[3.2, 0.2]} c="#d8c978" />)}
		<S p={[x0, 0, -1]} r={1} c="#eaf1fa" s={[400, 0.9, 1.6]} />
		<Congeres x0={x0} z0={19} z1={64} l={190} n={46} seed={4} hmax={1.1} />
		{[[-70, "#e8343a"], [-62, "#2f8fe0"], [-52, "#f4f1ea"]].map(([x, c], i) => <Voiture key={i} p={[x0 + (x as number), 0.1, 8.7]} c={c as string} rot={Math.PI} />)}
		{[-70, -62, -52].map((x) => <R key={x} p={[x0 + x, 2.95, 8.7]} s={[4.4, 0.3, 3.2]} c="#f6f9ff" a={0.1} r={1} />)}
		{Array.from({length: 44}, (_, i) => <Piquet key={i} p={[x0 - 258 + i * 12, 0, -0.2]} />)}
		{/* glissière côté vallée */}
		{Array.from({length: 40}, (_, i) => (x0 - 240 + i * 12 > x0 - 50 && x0 - 240 + i * 12 < x0 - 6) ? null : <B key={i} p={[x0 - 240 + i * 12, 0.9, 14.6]} s={[0.25, 1.8, 0.25]} c="#8a8f9a" />)}
		<B p={[x0 - 145, 1.3, 14.4]} s={[190, 0.6, 0.12]} c="#c9ccd6" /><B p={[x0 - 145, 0.7, 14.4]} s={[190, 0.5, 0.1]} c="#b8bcc8" /><B p={[x0 + 130, 1.3, 14.4]} s={[250, 0.6, 0.12]} c="#c9ccd6" /><B p={[x0 + 130, 0.7, 14.4]} s={[250, 0.5, 0.1]} c="#b8bcc8" />
		{/* poteaux téléphoniques */}
		{Array.from({length: 16}, (_, i) => <group key={i} position={[x0 - 225 + i * 30, 0, 16.5]}><C p={[0, 7, 0]} r={0.2} h={14} c="#6a4326" n={6} /><B p={[0, 13.2, 0]} s={[0.3, 0.3, 3.6]} c="#6a4326" /></group>)}
		{[-1.4, 1.4].map((z) => <B key={z} p={[x0, 13.0, 16.5 + z]} s={[480, 0.05, 0.05]} c="#22232b" ombre={false} />)}
		{/* la montagne : un versant incliné de 32°, sapins debout, rochers, cicatrice de la coulée */}
		<group position={[x0, 0, -8]} rotation={[ALPHA, 0, 0]}>
			<mesh position={[0, 0, -90]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#eaf1fb", 1)} receiveShadow><planeGeometry args={[1400, 180]} /></mesh>
			<mesh position={[8, 0.06, -75]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#c4d3e8", 1)} receiveShadow><planeGeometry args={[30, 150]} /></mesh>
			{Array.from({length: 40}, (_, i) => <S key={i} p={[8 + (h(i, 1) - 0.5) * 26, 0.2, -h(i, 2) * 120 - 4]} r={1} c={h(i, 3) > 0.5 ? "#e6eef9" : "#cddbec"} s={[2 + h(i, 4) * 4, 0.5, 2 + h(i, 5) * 5]} />)}
			{Array.from({length: 46}, (_, i) => {const x = -150 + i * 6.8 + h(i, 4) * 4, z = -10 - h(i, 5) * 150; if (Math.abs(x - 8) < 20) return null;
				return <group key={i} position={[x, 0, z]} rotation={[-ALPHA, 0, 0]}><Sapin p={[0, 0, 0]} s={0.9 + h(i, 6) * 0.9} /></group>;})}
			{Array.from({length: 18}, (_, i) => <Roche key={i} p={[(h(i, 7) - 0.5) * 300, 0.5, -20 - h(i, 8) * 140]} s={[2 + h(i, 9) * 4, 1.6 + h(i, 10) * 2.5, 2 + h(i, 11) * 3]} c="#6f7a8e" rot={[h(i, 1), h(i, 2) * 3, 0]} />)}
			{[-17, 33].map((x) => <B key={x} p={[x, 1.2, -6]} s={[0.1, 2.4, 0.1]} c="#2b2b33" />)}
		</group>
		{/* collines de neige du fond */}
		{[[-260, -280, 160, 110, "#a7bbd8"], [-60, -300, 190, 150, "#9fb4d4"], [180, -290, 170, 120, "#a7bbd8"], [400, -300, 150, 100, "#b2c4e0"]].map(([x, z, r, hh, cc], i) => <Montagne key={i} p={[x0 + (x as number), 0, z as number]} r={r as number} hh={hh as number} c={cc as string} />)}
		{[[-100, -460, 230, 300, "#b2c4e0"], [300, -470, 210, 260, "#bccbe4"]].map(([x, z, r, hh, cc], i) => <Montagne key={i} p={[x0 + (x as number), 0, z as number]} r={r as number} hh={hh as number} c={cc as string} />)}
		{[[-260, 112, -340, 1.5], [-60, 128, -380, 2.1], [140, 118, -360, 1.4], [330, 135, -390, 1.9]].map(([x, y, z, s], i) => <Nuage key={i} p={[x0 + x, y, z]} s={s} />)}
		{/* la coulée */}
		<group position={[x0, 0, -8]} scale={[1, Math.max(c, 0.001), 0.3 + 0.7 * c]}>
			<group position={[0, 0, 14]}>
				<S p={[8, 0, 0]} r={1} c="#e9f0fa" s={[27, 6.4, 18]} />
				<S p={[-6, 0, -9]} r={1} c="#dde8f6" s={[14, 5, 12]} /><S p={[24, 0, -6]} r={1} c="#dde8f6" s={[10, 3.6, 9]} />
				{blocs.map((b) => <B key={b.i} p={[b.x, b.y, b.z - 6]} s={[b.s, b.s * 0.8, b.s * 0.9]} c={["#cfdcee", "#b4c6de", "#e4edf8", "#9fb3cf", "#8e8f96"][b.i % 5]} r={1} rot={[h(b.i, 4), h(b.i, 5) * 3, h(b.i, 6)]} />)}
				{[[-4, 5.2, -3, 0.5, 11], [14, 4.0, 4, -0.4, 13], [20, 3.2, -8, 1.2, 9], [-14, 3.0, -4, -0.8, 10]].map(([x, y, z, ry, s], i) => <Sapin key={i} p={[x, y, z]} s={(s as number) / 14} rot={[1.4, ry as number, 0.3 * (i % 2 ? 1 : -1)]} />)}
				{[[-10, 4.6, -3, "#5a4a3a"], [4, 4.8, 6, "#6a5a48"], [14, 4.4, -2, "#4a4a52"], [-18, 3.2, 4, "#5a4a3a"], [26, 3.0, 4, "#6a5a48"], [8, 5.6, -10, "#4a4a52"]].map(([x, y, z, cc], i) => <Roche key={i} p={[x as number, y as number, z as number]} s={[0.9 + h(i, 1), 0.7 + h(i, 2) * 0.6, 0.9 + h(i, 3)]} c={cc as string} />)}{Array.from({length: 22}, (_, i) => <C key={i} p={[-14 + h(i, 1) * 44, 4.6 + h(i, 2) * 1.6, -9 + h(i, 3) * 16]} r={0.06} h={1.6 + h(i, 4) * 2.4} c="#5a3a22" n={5} rot={[h(i, 5) * 2, 0, h(i, 6) * 2]} />)}<Roche p={[0, 5.2, -8]} s={[1.6, 1.2, 1.4]} c="#6f7a8e" /><Roche p={[18, 4.0, 3]} s={[1.2, 1.0, 1.1]} c="#6f7a8e" />
			</group>
		</group>
		<Bus p={[x0 + 8, 0.2, 6]} rot={[0, 0, -c * 3]} passagers={false} />
		<R p={[x0 + 8, 6.95 - c * 0.0, 6]} s={[19, 0.4, 4.6]} c="#f6f9ff" a={0.2} r={1} />
		{/* barrières de chaque côté, panneau de danger, sapins couchés au bord */}
		<Barriere p={[x0 - 36, 0, 6]} rot={Math.PI / 2 - 0.1} l={11} /><Barriere p={[x0 + 52, 0, 6]} rot={Math.PI / 2 + 0.1} l={11} />
		<Barriere p={[x0 - 38, 0, 4]} rot={0.1} /><Barriere p={[x0 + 54, 0, 8.4]} rot={-0.1} />
		<Panneau3 p={[x0 - 28, 0, 1.8]} t={["!"]} /><Panneau3 p={[x0 + 46, 0, 1.8]} t={["!"]} />
		{[[44, 12.6, -1.9], [50, 13.5, 0.3]].map(([x, z, rr], i) => <Sapin key={i} p={[x0 + x, 0.9, z]} s={0.55} rot={[0.1, rr as number, 1.52]} />)}
		{[[-62, 36, 1.2], [-48, 44, 1.0], [-74, 30, 1.0], [70, 38, 1.15], [58, 46, 0.95], [82, 30, 1.0], [-36, 34, 0.8], [46, 30, 0.8]].map(([x, z, s], i) => <Sapin key={`f${i}`} p={[x0 + (x as number), 0, z as number]} s={s as number} />)}
		<Roche p={[x0 - 20, 0.6, 40]} s={[3, 1.6, 2.4]} c="#6f7a8e" /><Roche p={[x0 + 26, 0.5, 36]} s={[2.4, 1.3, 2]} c="#7a8498" />
		{Array.from({length: 22}, (_, i) => (Math.abs(i * 19 - 200) < 60) ? null : <Sapin key={i} p={[x0 - 200 + i * 19 + h(i, 4) * 6, 0, 24 + h(i, 5) * 10]} s={0.8 + h(i, 6) * 0.5} />)}
		
	</group>);
};

// ================================================================ 3. LE SALON DU CHALET (intérieur)
const rondinsT = (rep: [number, number]) => toile("rondins-int", 512, 512, (g) => {
	for (let i = 0; i < 6; i++) {
		const y = i * 85;
		g.fillStyle = ["#a8683a", "#b57842", "#9c5f33"][i % 3]; g.fillRect(0, y, 512, 85);
		g.fillStyle = "rgba(255,210,150,0.28)"; g.fillRect(0, y + 6, 512, 8);
		g.fillStyle = "rgba(60,28,10,0.55)"; g.fillRect(0, y + 76, 512, 9);
		for (let k = 0; k < 7; k++) {g.fillStyle = "rgba(70,34,12,0.16)"; g.fillRect(h(i * 9 + k, 1) * 512, y + 14 + h(i * 9 + k, 2) * 50, 40 + h(i * 9 + k, 3) * 90, 3);}
		if (i % 2 === 0) {g.fillStyle = "rgba(60,28,10,0.5)"; g.beginPath(); g.ellipse(80 + h(i, 5) * 360, y + 44, 12, 9, 0, 0, 7); g.fill();}
	}
}, rep);
const plancheT = (rep: [number, number]) => toile("planches-chalet", 512, 512, (g) => {
	for (let i = 0; i < 12; i++) {
		g.fillStyle = ["#a86d3e", "#b57a46", "#9a6034", "#ae7340"][i % 4]; g.fillRect(i * 42.6, 0, 43, 512);
		g.fillStyle = "rgba(50,24,8,0.55)"; g.fillRect(i * 42.6 + 40, 0, 3, 512);
		for (let k = 0; k < 5; k++) {g.fillStyle = "rgba(60,30,10,0.18)"; g.fillRect(i * 42.6 + 6 + h(i * 7 + k, 1) * 28, h(i * 7 + k, 2) * 480, 2, 30 + h(i * 7 + k, 3) * 90);}
		g.fillStyle = "rgba(50,24,8,0.4)"; g.fillRect(i * 42.6, ((i * 197) % 512), 43, 3);
	}
}, rep);
const pierreT = (rep: [number, number]) => toile("pierre-chem", 512, 512, (g) => {
	g.fillStyle = "#5a5d68"; g.fillRect(0, 0, 512, 512);
	for (let r = 0; r < 8; r++) { let x = -((r * 53) % 90);
		while (x < 512) {const w = 70 + h(r * 31 + x, 3) * 80; g.fillStyle = ["#9a9aa4", "#8a8c98", "#a8a6a0", "#7d8290", "#b0a89a"][Math.floor(h(r * 17 + x, 4) * 5)]; g.beginPath(); g.roundRect(x + 3, r * 64 + 3, w - 6, 58, 10); g.fill(); x += w;}}
}, rep);
const vueDehors = () => toile("vue-dehors", 512, 384, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 384); d.addColorStop(0, "#5aa0ec"); d.addColorStop(0.6, "#bcdcfa"); d.addColorStop(1, "#eef6ff"); g.fillStyle = d; g.fillRect(0, 0, 512, 384);
	g.fillStyle = "#9fb6d8"; g.beginPath(); g.moveTo(0, 250); g.lineTo(90, 110); g.lineTo(170, 220); g.lineTo(260, 60); g.lineTo(360, 230); g.lineTo(450, 130); g.lineTo(512, 240); g.lineTo(512, 384); g.lineTo(0, 384); g.fill();
	g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(260, 60); g.lineTo(215, 140); g.lineTo(260, 120); g.lineTo(300, 150); g.fill(); g.beginPath(); g.moveTo(90, 110); g.lineTo(60, 160); g.lineTo(100, 150); g.lineTo(130, 170); g.fill();
	g.fillStyle = "#eaf1fb"; g.fillRect(0, 290, 512, 94);
	for (let i = 0; i < 9; i++) {const x = 20 + i * 58 + h(i, 1) * 20, y = 270 + h(i, 2) * 40; g.fillStyle = "#1f6b47"; g.beginPath(); g.moveTo(x, y - 70); g.lineTo(x - 26, y + 6); g.lineTo(x + 26, y + 6); g.fill(); g.fillStyle = "#f1f6ff"; g.beginPath(); g.moveTo(x, y - 70); g.lineTo(x - 16, y - 28); g.lineTo(x + 16, y - 28); g.fill();}
	for (let i = 0; i < 60; i++) {g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(h(i, 3) * 512, h(i, 4) * 384, 2 + h(i, 5) * 2, 0, 7); g.fill();}
});
const MurB: React.FC<{p: V3; s: V3; rep: [number, number]; ombre?: boolean}> = ({p, s, rep, ombre = false}) =>
	<mesh position={p} material={matT(`mur-${rep.join("x")}`, rondinsT(rep), 0.9)} castShadow={ombre} receiveShadow><boxGeometry args={s} /></mesh>;
const Fenetre3: React.FC<{p: V3; rot?: number; l?: number; hh?: number}> = ({p, rot = 0, l = 6, hh = 6}) => (<group position={p} rotation={[0, rot, 0]}>
	<mesh position={[0, 0, 0.05]}><planeGeometry args={[l, hh]} /><meshBasicMaterial map={vueDehors()} /></mesh>
	{[[0, hh / 2 + 0.2, l + 0.9, 0.4], [0, -hh / 2 - 0.2, l + 0.9, 0.4]].map(([x, y, w, t], i) => <B key={i} p={[x, y, 0.2]} s={[w, t, 0.5]} c="#f2e6cf" ombre={false} />)}
	{[-l / 2 - 0.2, l / 2 + 0.2].map((x) => <B key={x} p={[x, 0, 0.2]} s={[0.4, hh + 0.8, 0.5]} c="#f2e6cf" ombre={false} />)}
	<B p={[0, 0, 0.2]} s={[0.22, hh, 0.2]} c="#f2e6cf" ombre={false} /><B p={[0, 0.5, 0.2]} s={[l, 0.22, 0.2]} c="#f2e6cf" ombre={false} />
	<B p={[0, -hh / 2 - 0.5, 0.5]} s={[l + 1.3, 0.3, 1.0]} c="#7a4a2a" />
	{[-1, 1].map((k) => <group key={k}><B p={[k * (l / 2 + 0.9), 0.4, 0.45]} s={[1.5, hh + 0.4, 0.3]} c="#c8423a" r={1} />{[0, 1, 2, 3].map((i) => <B key={i} p={[k * (l / 2 + 0.9), -2.4 + i * 1.6, 0.62]} s={[1.5, 0.12, 0.05]} c="#f4efe2" ombre={false} />)}</group>)}
</group>);
const Piano: React.FC<{p: V3; rot?: number; c?: string}> = ({p, rot = 0, c = "#3a2418"}) => (<group position={p} rotation={[0, rot, 0]}>
	<R p={[0, 1.15, 0]} s={[2.7, 2.3, 1.2]} c={c} a={0.06} r={0.3} />
	<R p={[0, 1.2, 0.8]} s={[2.5, 0.16, 0.7]} c={c} a={0.04} r={0.3} />
	<B p={[0, 1.34, 0.85]} s={[2.3, 0.06, 0.5]} c="#f6f2e6" r={0.4} ombre={false} />
	{Array.from({length: 17}, (_, i) => <B key={i} p={[-1.05 + i * 0.13, 1.4, 0.95]} s={[0.07, 0.07, 0.3]} c="#141018" ombre={false} />)}
	<B p={[0, 1.8, 0.45]} s={[2.3, 0.6, 0.2]} c="#2a1810" ombre={false} /><B p={[0, 1.8, 0.58]} s={[1.5, 0.45, 0.05]} c="#fbf7ee" ombre={false} />
	{[-1.2, 1.2].map((x) => <B key={x} p={[x, 0.45, 0.8]} s={[0.12, 0.9, 0.12]} c={c} />)}
	{[-0.2, 0.2].map((x) => <B key={x} p={[x, 0.18, 0.7]} s={[0.16, 0.06, 0.3]} c="#e0b050" r={0.3} ombre={false} />)}
	<R p={[0, 0.7, 1.9]} s={[1.5, 0.22, 0.8]} c="#2a1810" a={0.05} /><B p={[-0.5, 0.35, 1.9]} s={[0.12, 0.7, 0.12]} c="#2a1810" /><B p={[0.5, 0.35, 1.9]} s={[0.12, 0.7, 0.12]} c="#2a1810" />
	<B p={[-0.9, 2.35, -0.1]} s={[0.35, 0.3, 0.12]} c="#e8343a" ombre={false} /><C p={[0.8, 2.5, 0]} r={0.12} h={0.5} c="#f4f1e6" n={8} /><S p={[0.8, 2.82, 0]} r={0.07} c="#ffb000" e={0.9} />
</group>);
const Canape: React.FC<{p: V3; rot?: number; c: string; l?: number}> = ({p, rot = 0, c, l = 6.4}) => (<group position={p} rotation={[0, rot, 0]}><group scale={[0.82, 0.52, 0.82]}>
	<R p={[0, 0.55, 0]} s={[l, 1.1, 2.3]} c={plusFonce(c, 0.8)} a={0.2} /><R p={[0, 1.8, -0.9]} s={[l, 1.9, 0.7]} c={c} a={0.3} />
	{[-1, 0, 1].map((i) => <R key={i} p={[i * (l - 1.8) / 3, 1.3, 0.25]} s={[(l - 1.8) / 3 - 0.1, 0.5, 1.7]} c={c} a={0.22} />)}
	{[-1, 1].map((k) => <R key={k} p={[k * (l / 2 - 0.4), 1.4, 0]} s={[0.9, 1.7, 2.3]} c={plusFonce(c, 0.9)} a={0.3} />)}
	<R p={[-l / 2 + 1.5, 1.9, 0.1]} s={[1.0, 1.0, 0.35]} c="#ffd23a" a={0.2} rot={[0.2, 0.3, 0.2]} /><R p={[l / 2 - 1.7, 1.9, 0.1]} s={[1.0, 1.0, 0.35]} c="#f4efe2" a={0.2} rot={[0.2, -0.3, -0.15]} />
</group></group>);
const Fauteuil: React.FC<{p: V3; rot?: number; c: string}> = ({p, rot = 0, c}) => (<group position={p} rotation={[0, rot, 0]}><group scale={[0.8, 0.54, 0.8]}>
	<R p={[0, 0.5, 0]} s={[2.6, 1.0, 2.2]} c={plusFonce(c, 0.85)} a={0.2} /><R p={[0, 1.8, -0.9]} s={[2.6, 2.0, 0.6]} c={c} a={0.3} /><R p={[0, 1.2, 0.2]} s={[1.8, 0.45, 1.6]} c={c} a={0.2} />
	{[-1, 1].map((k) => <R key={k} p={[k * 1.15, 1.3, 0]} s={[0.5, 1.2, 2.2]} c={plusFonce(c, 0.92)} a={0.2} />)}
</group></group>);
const Valise: React.FC<{p: V3; c: string; s?: V3; rot?: V3}> = ({p, c, s = [2.2, 1.4, 1.0], rot}) => (<group position={p} rotation={rot}>
	<R p={[0, s[1] / 2, 0]} s={s} c={c} a={0.14} r={0.55} />
	{[-0.3, 0.3].map((x) => <B key={x} p={[x * s[0], s[1] / 2, s[2] / 2 + 0.03]} s={[0.12, s[1] + 0.02, 0.05]} c="#3a2a1e" ombre={false} />)}
	<B p={[0, s[1] + 0.05, 0]} s={[0.7, 0.1, 0.12]} c="#22232b" /><B p={[0, s[1] / 2, s[2] / 2 + 0.05]} s={[0.16, 0.16, 0.05]} c="#e0b050" r={0.3} ombre={false} />
	{[-1, 1].map((k) => <B key={k} p={[k * (s[0] / 2 - 0.1), s[1] - 0.1, s[2] / 2 + 0.03]} s={[0.2, 0.2, 0.05]} c="#e0b050" r={0.4} ombre={false} />)}
</group>);
const Flamme: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
	<C p={[0, 0.9, 0]} r={0} rb={0.6} h={1.9} c="#ff7a1a" e={1.0} n={7} ombre={false} /><C p={[0.6, 0.6, 0.2]} r={0} rb={0.4} h={1.3} c="#ffb02a" e={1.0} n={6} ombre={false} />
	<C p={[-0.55, 0.55, 0.1]} r={0} rb={0.4} h={1.2} c="#ff6a1a" e={1.0} n={6} ombre={false} /><C p={[0, 0.5, 0.15]} r={0} rb={0.3} h={1.0} c="#ffe36a" e={1.0} n={6} ombre={false} />
</group>);
const LitSuperpose: React.FC<{p: V3; rot?: number; c1: string; c2: string}> = ({p, rot = 0, c1, c2}) => (<group position={p} rotation={[0, rot, 0]}><group scale={[0.9, 0.7, 0.9]}>
	{[-1, 1].map((x) => [-1, 1].map((z) => <B key={`${x}${z}`} p={[x * 1.7, 3.1, z * 3.8]} s={[0.3, 6.2, 0.3]} c="#8a5430" />))}
	{[1.0, 4.4].map((y, i) => <group key={y}><B p={[0, y, 0]} s={[3.5, 0.3, 7.8]} c="#8a5430" /><R p={[0, y + 0.35, 0]} s={[3.2, 0.5, 7.2]} c="#f4efe2" a={0.2} /><R p={[0, y + 0.62, 1.2]} s={[3.3, 0.35, 5.0]} c={i ? c2 : c1} a={0.15} /><R p={[0, y + 0.7, -3.0]} s={[2.2, 0.5, 1.2]} c="#ffffff" a={0.25} /></group>)}
	<B p={[0, 5.7, 3.9]} s={[3.5, 0.5, 0.15]} c="#8a5430" /><B p={[0, 5.7, -3.9]} s={[3.5, 0.5, 0.15]} c="#8a5430" />
	{[0, 1, 2, 3, 4].map((i) => <B key={i} p={[1.9, 0.6 + i * 0.85, -2.0]} s={[0.12, 0.12, 0.8]} c="#a8683a" />)}
</group></group>);
export const SalonChalet: React.FC = () => {
	const x0 = SALON_X, W = 52, D = 36, H = 18, hw = W / 2, hd = D / 2;
	return (<group position={[x0, 0, 0]}>
		<Jour cible={[0, 0, 0]} ciel={["#3a2a1e", "#3a2a1e", "#3a2a1e"]} soleil="#e6eeff" force={1.35} dir={[-50, 70, 60]} hemi={["#fff0dd", "#7a5230", 1.35]} zone={50} />
		<pointLight position={[-3, 3.2, -14]} color="#ff8a3a" intensity={260} distance={50} decay={2} />
		<pointLight position={[0, 10, 4]} color="#ffd9a0" intensity={420} distance={70} decay={2} />
		<pointLight position={[-15, 6, -27]} color="#ffd9a0" intensity={150} distance={40} decay={2} />
		<mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={matT("plancher-chalet", plancheT([5, 3]), 0.7)} receiveShadow><planeGeometry args={[W, D]} /></mesh>
		<mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat("#7a4a28", 0.9)} receiveShadow><planeGeometry args={[W, D]} /></mesh>
		{/* murs : droit et gauche, fond avec la porte du dortoir (x = −17) */}
		<MurB p={[hw + 0.4, H / 2, 0]} s={[0.8, H, D]} rep={[3, 2.2]} /><MurB p={[-hw - 0.4, H / 2, 0]} s={[0.8, H, D]} rep={[3, 2.2]} />
		<MurB p={[-22.75, H / 2, -hd - 0.4]} s={[6.5, H, 0.8]} rep={[0.6, 2.2]} /><MurB p={[4.25, H / 2, -hd - 0.4]} s={[41.5, H, 0.8]} rep={[4, 2.2]} />
		<MurB p={[-17, 9.0, -hd - 0.4]} s={[5, 8.0, 0.8]} rep={[0.5, 1.4]} />
		<B p={[-19.7, 2.5, -hd + 0.05]} s={[0.5, 5.0, 0.5]} c="#5e3a22" /><B p={[-14.3, 2.5, -hd + 0.05]} s={[0.5, 5.0, 0.5]} c="#5e3a22" /><B p={[-17, 5.2, -hd + 0.05]} s={[5.8, 0.5, 0.5]} c="#5e3a22" />
		{/* poutres du plafond, lustre en roue de bois */}
		{Array.from({length: 9}, (_, i) => <B key={i} p={[-24 + i * 6, H - 0.6, 0]} s={[0.9, 1.1, D]} c="#5a3216" ombre={false} />)}
		{[-8, 9].map((z) => <B key={z} p={[0, H - 1.2, z]} s={[W, 1.0, 0.9]} c="#4a2a14" ombre={false} />)}
		<group position={[0, 4.6, 3]}><C p={[0, (H - 4.6) / 2, 0]} r={0.05} h={H - 4.6} c="#22232b" n={5} ombre={false} />
			<mesh rotation={[Math.PI / 2, 0, 0]} material={mat("#3a2a1e", 0.7)}><torusGeometry args={[2.0, 0.16, 8, 24]} /></mesh>
			{Array.from({length: 8}, (_, i) => <group key={i} position={[Math.cos(i * 0.785) * 2.0, 0.2, Math.sin(i * 0.785) * 2.0]}><C p={[0, 0.2, 0]} r={0.1} h={0.5} c="#f4f1e6" n={6} ombre={false} /><S p={[0, 0.55, 0]} r={0.12} c="#ffb000" e={1} ombre={false} /></group>)}</group>
		{/* cheminée de pierre au fond, feu allumé, skis croisés au-dessus */}
		<group position={[-3, 0, -hd + 0.9]}>
			<mesh position={[0, H / 2, 0]} material={matT("pierre-chem-m", pierreT([2.4, 2.8]), 0.95)} castShadow receiveShadow><boxGeometry args={[12.5, H, 1.8]} /></mesh>
			<B p={[0, 1.85, 0.95]} s={[6.0, 2.7, 0.2]} c="#1a1210" ombre={false} /><B p={[0, 1.8, 0.9]} s={[5.4, 2.2, 0.3]} c="#0e0a08" ombre={false} />
			<R p={[0, 0.3, 1.8]} s={[9.4, 0.6, 2.4]} c="#8a8c98" a={0.1} /><B p={[0, 3.0, 1.2]} s={[13.2, 0.45, 2.4]} c="#6a3b22" />
			<C p={[-0.5, 0.95, 0.5]} r={0.3} h={3.6} c="#6a3b22" n={8} rot={[0, 0, Math.PI / 2]} /><C p={[0.9, 1.45, 0.4]} r={0.28} h={3.0} c="#7a4a2a" n={8} rot={[0, 0.3, Math.PI / 2]} />
			<C p={[0.2, 0.85, 0.5]} r={0.3} h={3.3} c="#5a3216" n={8} rot={[0, -0.2, Math.PI / 2]} />
			<Flamme p={[-1.4, 0.9, 0.45]} s={0.8} /><Flamme p={[0.8, 1.0, 0.4]} s={0.95} /><Flamme p={[2.0, 0.9, 0.5]} s={0.7} />
			<C p={[-0.7, 0.95, 0.4]} r={0.9} h={0.2} c="#ff9a2a" e={0.9} n={10} ombre={false} />
			<Skis p={[0, 5.9, 1.0]} rot={[0, 0, 0.5]} c={["#e8343a", "#ffffff"]} /><Skis p={[0, 5.9, 1.15]} rot={[0, 0, -0.5]} c={["#2f8fe0", "#ffffff"]} />
			{[-4.6, -3.4, 4.2].map((x, i) => <group key={x} position={[x, 3.25, 1.7]}><C p={[0, 0.45, 0]} r={0.16} h={0.9} c={["#f4f1e6", "#e8343a", "#ffd23a"][i]} n={8} /><S p={[0, 1.0, 0]} r={0.1} c="#ffb000" e={1} ombre={false} /></group>)}
			<group position={[3.6, 4.8, 1.2]}><C p={[0, 0, 0]} r={0.6} h={0.2} c="#f4f1e6" n={20} rot={[Math.PI / 2, 0, 0]} /><B p={[0, 0.3, 0.12]} s={[0.1, 0.6, 0.04]} c="#141018" ombre={false} /><B p={[0.2, 0, 0.12]} s={[0.4, 0.08, 0.04]} c="#141018" ombre={false} /></group>
		</group>
		{/* piano droit (2,7 × 2,3) et tabouret, contre le fond */}
		<Piano p={[9, 0, -hd + 1.0]} />
		{/* fenêtres : neige dehors ; deux à gauche, une à droite */}
		<Fenetre3 p={[-hw + 0.1, 6.5, -4]} rot={Math.PI / 2} /><Fenetre3 p={[-hw + 0.1, 6.5, 9]} rot={Math.PI / 2} /><Fenetre3 p={[hw - 0.1, 6.5, 8]} rot={-Math.PI / 2} />
		{/* mur des skis (à droite) : trois étagères de skis et de bâtons, casques */}
		{[0, 1, 2].map((r) => <group key={r}><B p={[hw - 0.5, 3.0 + r * 1.9, -7]} s={[0.4, 0.15, 7.6]} c="#4a2a14" />
			{Array.from({length: 4}, (_, i) => <B key={i} p={[hw - 0.55, 3.4 + r * 1.9, -9.7 + i * 1.8]} s={[0.1, 0.22, 3.4]} c={["#e8343a", "#2f8fe0", "#ffd23a", "#58b84a", "#ffffff", "#ff8a1f"][(i + r * 2) % 6]} r={0.4} rot={[0, 0.06 * (i % 2 ? 1 : -1), 0]} />)}</group>)}
		{[-9.5, -4.5].map((z, i) => <S key={z} p={[hw - 0.8, 1.2, z]} r={0.5} c={["#e8343a", "#2f8fe0"][i]} s={[1, 0.9, 1]} />)}
		{/* tapis, canapés, fauteuil, table basse (coin gauche) */}
		<Sol p={[-11, 0.04, 4]} s={[17, 12]} c="#b8333a" /><Sol p={[-11, 0.05, 4]} s={[15.4, 10.4]} c="#f1e7d0" /><Sol p={[-11, 0.06, 4]} s={[14, 9]} c="#b8333a" />
		{[-3, -1.5, 0, 1.5, 3].map((d, i) => <Sol key={i} p={[-11 + d * 2.2, 0.07, 4]} s={[0.9, 6.6]} c={i % 2 ? "#2f6fb8" : "#f1e7d0"} />)}
		<Canape p={[-11, 0, -1.2]} c="#2f6fb8" /><Canape p={[-19.3, 0, 4.5]} rot={Math.PI / 2} c="#c8423a" l={6.8} /><Fauteuil p={[-3.8, 0, 4.2]} rot={-1.2} c="#3f8f5a" />
		<group position={[-11, 0, 5.2]} scale={[1, 0.62, 1]}><R p={[0, 0.95, 0]} s={[4.4, 0.2, 2.4]} c="#a8683a" a={0.05} />{[-1, 1].map((x) => [-1, 1].map((z) => <B key={`${x}${z}`} p={[x * 1.9, 0.45, z * 0.95]} s={[0.2, 0.9, 0.2]} c="#6a3b22" />))}
			<C p={[-1, 1.25, 0]} r={0.33} h={0.5} c="#f4f1e6" n={10} /><C p={[0.2, 1.1, 0.3]} r={0.18} rb={0.13} h={0.3} c="#e8343a" n={8} /><C p={[1.2, 1.1, -0.3]} r={0.18} rb={0.13} h={0.3} c="#2f8fe0" n={8} /></group>
		{/* grande table, bancs, vaisselle (à droite) */}
		<group position={[12, 0, 7]} scale={[1, 0.84, 1]}>
			<R p={[0, 1.45, 0]} s={[11.4, 0.2, 3.6]} c="#b0703e" a={0.05} />{[-4.6, 4.6].map((x) => <R key={x} p={[x, 0.72, 0]} s={[0.4, 1.45, 3.0]} c="#8a5430" a={0.05} />)}
			<B p={[0, 0.5, 0]} s={[9.4, 0.18, 0.3]} c="#8a5430" />
			{[-2.6, 2.6].map((z) => <group key={z} scale={[1, 0.82, 1]}><R p={[0, 0.85, z]} s={[10.4, 0.2, 1.0]} c="#a8683a" a={0.05} />{[-4.4, 0, 4.4].map((x) => <B key={x} p={[x, 0.42, z]} s={[0.3, 0.85, 0.8]} c="#8a5430" />)}</group>)}
			{Array.from({length: 6}, (_, i) => [-1, 1].map((k) => <group key={`${i}${k}`} position={[-4.4 + i * 1.75, 1.57, k * 1.05]}><C p={[0, 0, 0]} r={0.42} h={0.05} c="#f4f1e6" n={14} /><C p={[0.5, 0.22, k * -0.15]} r={0.17} h={0.4} c={["#e8343a", "#2f8fe0", "#ffd23a"][i % 3]} n={8} /></group>))}
			{[-3, 0, 3].map((x) => <group key={x} position={[x, 1.55, 0]}><C p={[0, 0.3, 0]} r={0.1} h={0.6} c="#f4f1e6" n={8} /><S p={[0, 0.7, 0]} r={0.09} c="#ffb000" e={1} ombre={false} /></group>)}
			<C p={[1.5, 1.85, 0]} r={0.6} rb={0.45} h={0.7} c="#e0b050" n={12} /><R p={[-1.5, 1.7, 0]} s={[1.3, 0.4, 0.9]} c="#c98a50" a={0.1} />{[0, 1, 2].map((i) => <C key={i} p={[-1.8 + i * 0.35, 2.0, 0]} r={0.09} h={1.1} c="#d99a4a" n={6} rot={[0, 0, 1.1]} />)}
		</group>
		{/* escalier en bois et galerie le long du mur de gauche (étage à 6,8) */}
		{Array.from({length: 14}, (_, i) => <group key={i}><B p={[-hw + 2.4, 0.25 + i * 0.5, 15.5 - i * 1.4]} s={[4.2, 0.28, 1.4]} c="#a8683a" /><B p={[-hw + 2.4, (0.25 + i * 0.5) / 2, 15.5 - i * 1.4]} s={[4.0, 0.25 + i * 0.5, 0.2]} c="#6a3b22" /></group>)}
		{Array.from({length: 7}, (_, i) => <C key={i} p={[-hw + 4.4, 1.2 + i * 1.0 + 0.5, 14.8 - i * 2.8]} r={0.09} h={2.0} c="#6a3b22" n={6} />)}
		<B p={[-hw + 2.5, 7.0, -12.8]} s={[5.0, 0.35, 10]} c="#a8683a" /><B p={[-hw + 4.9, 7.9, -12.8]} s={[0.2, 0.2, 10]} c="#6a3b22" />
		{Array.from({length: 10}, (_, i) => <C key={i} p={[-hw + 4.9, 7.65, -17.4 + i * 1.1]} r={0.08} h={1.4} c="#6a3b22" n={6} />)}
		{/* la pile de 40 valises dans le coin du fond à droite : 8 colonnes × 5 rangs, 1,1 × 0,8 × 0,45 chacune */}
		{Array.from({length: 40}, (_, i) => {const col = i % 8, row = Math.floor(i / 8);
			return <Valise key={i} p={[14.3 + col * 1.22 + (row % 2) * 0.35 + h(i, 1) * 0.1, row * 0.84, -hd + 0.45 + (row % 2) * 0.05]} c={["#e8343a", "#2f6fb8", "#c98a50", "#3f8f5a", "#7a4a2a", "#ffcf2e", "#6b3a8a", "#2fb7a6"][(i * 3) % 8]}
				s={[1.1 + h(i, 2) * 0.12, 0.8, 0.45]} rot={[0, (h(i, 4) - 0.5) * 0.2, (h(i, 5) - 0.5) * 0.05]} />;})}
		<B p={[3.6, 2.2, -hd + 0.5]} s={[1.0, 4.4, 0.3]} c="#8a5430" ombre={false} />
		{/* tableaux et trophée */}
		<B p={[3.5, 6.2, -hd + 0.15]} s={[2.4, 3.0, 0.15]} c="#4a2a14" ombre={false} /><B p={[3.5, 6.2, -hd + 0.25]} s={[2.0, 2.6, 0.05]} c="#8fc2f5" ombre={false} /><B p={[3.5, 5.7, -hd + 0.3]} s={[2.0, 1.2, 0.05]} c="#f4f8ff" ombre={false} />
		<B p={[14, 8.5, -hd + 0.15]} s={[3.4, 2.4, 0.15]} c="#4a2a14" ombre={false} /><B p={[14, 8.5, -hd + 0.25]} s={[3.0, 2.0, 0.05]} c="#d9b06a" ombre={false} />
		{/* le dortoir derrière la porte : trois lits superposés, fenêtre, plancher */}
		<mesh position={[-15, 0, -26.5]} rotation={[-Math.PI / 2, 0, 0]} material={matT("plancher-chalet", plancheT([5, 3]), 0.7)} receiveShadow><planeGeometry args={[20, 17]} /></mesh>
		<MurB p={[-25.4, 5, -26.5]} s={[0.8, 10, 17]} rep={[2, 1.6]} /><MurB p={[-4.6, 5, -26.5]} s={[0.8, 10, 17]} rep={[2, 1.6]} /><MurB p={[-15, 5, -35.4]} s={[20, 10, 0.8]} rep={[3, 1.6]} />
		<mesh position={[-15, 10, -26.5]} rotation={[Math.PI / 2, 0, 0]} material={mat("#6a3b22", 0.9)}><planeGeometry args={[20, 17]} /></mesh>
		<Fenetre3 p={[-15, 5.6, -34.9]} l={4.5} hh={4.5} />
		<LitSuperpose p={[-22, 0, -27]} c1="#2f6fb8" c2="#e8343a" /><LitSuperpose p={[-7.6, 0, -27]} rot={Math.PI} c1="#3f8f5a" c2="#ffd23a" /><LitSuperpose p={[-15, 0, -31]} rot={Math.PI / 2} c1="#b06cff" c2="#2fb7a6" />
	</group>);
};

// ================================================================ 4. L'IMMEUBLE PICHON (rue de ville) + 7. LE CAMION-POUBELLE
const REZ = 6.5, ET = 5.6;
const MURS_P = ["#efe0bd", "#f2c4b0", "#cfe6d4", "#f3d98a", "#e3d2ec", "#f5cfc4", "#d9e6f2"];
const VOLETS_P = ["#2f5a8a", "#3f7a5a", "#8a3a3a", "#4a5a6a", "#b0703e"];
const Pot: React.FC<{p: V3; s?: number; fleur?: string}> = ({p, s = 1, fleur = "#ff5c8a"}) => (<group position={p} scale={s}>
	<C p={[0, 0.3, 0]} r={0.36} rb={0.26} h={0.6} c="#b0603a" n={10} />
	{[[0, 0.85, 0, 0.42], [0.3, 0.7, 0.1, 0.3], [-0.3, 0.72, -0.1, 0.32], [0.05, 1.15, 0.05, 0.28]].map(([x, y, z, r], i) => <S key={i} p={[x, y, z]} r={r} c={["#3f9f3a", "#2f8f36", "#4db045", "#379a3c"][i]} />)}
	{[[0.2, 1.3, 0.3], [-0.3, 1.0, 0.3], [0.4, 0.9, 0.2]].map(([x, y, z], i) => <S key={i} p={[x, y, z]} r={0.13} c={fleur} rug={0.5} />)}
</group>);
const FerForge: React.FC<{p: V3; l: number; prof?: number; hh?: number; plantes?: boolean; fond?: string}> = ({p, l, prof = 2.2, hh = 1.9, plantes = true, fond = "#d8c9a0"}) => {
	const nb = Math.round(l / 0.5), nz = Math.round(prof / 0.5);
	return (<group position={p}>
		<R p={[0, 0, prof / 2]} s={[l, 0.3, prof]} c={fond} a={0.08} /><R p={[0, -0.35, prof - 0.4]} s={[l, 0.5, 0.8]} c="#e8dcb8" a={0.08} />
		{Array.from({length: nb + 1}, (_, i) => <C key={i} p={[-l / 2 + 0.1 + i * (l - 0.2) / nb, 0.15 + hh / 2, prof - 0.12]} r={0.035} h={hh} c="#1f1f28" n={5} ombre={false} />)}
		{Array.from({length: Math.floor(nb / 2)}, (_, i) => <mesh key={i} position={[-l / 2 + 0.35 + i * 2 * (l - 0.2) / nb, 0.15 + hh * 0.5, prof - 0.12]} material={mat("#1f1f28", 0.5)}><torusGeometry args={[0.3, 0.03, 6, 14]} /></mesh>)}
		<B p={[0, 0.15 + hh, prof - 0.12]} s={[l, 0.1, 0.14]} c="#1f1f28" ombre={false} /><B p={[0, 0.5, prof - 0.12]} s={[l, 0.07, 0.07]} c="#1f1f28" ombre={false} /><B p={[0, 0.15 + hh * 0.72, prof - 0.12]} s={[l, 0.05, 0.05]} c="#1f1f28" ombre={false} />
		{[-1, 1].map((k) => <group key={k}>{Array.from({length: nz}, (_, i) => <C key={i} p={[k * (l / 2 - 0.1), 0.15 + hh / 2, 0.2 + i * (prof - 0.4) / nz]} r={0.035} h={hh} c="#1f1f28" n={5} ombre={false} />)}<B p={[k * (l / 2 - 0.1), 0.15 + hh, prof / 2]} s={[0.1, 0.1, prof]} c="#1f1f28" ombre={false} /></group>)}
		{plantes && Array.from({length: Math.max(2, Math.floor(l / 4.2))}, (_, i) => <Pot key={i} p={[-l / 2 + 1.4 + i * 4.2, 0.15, prof - 0.55]} s={0.9} fleur={["#ff5c8a", "#ffd23a", "#ff8a2a", "#ffffff"][i % 4]} />)}
	</group>);
};
const PorteFen: React.FC<{p: V3; volet: string; ouvert?: boolean; rideau?: string; petit?: boolean}> = ({p, volet, ouvert = true, rideau = "#fffaf0", petit}) => (<group position={p}>
	<B p={[0, 0, 0.05]} s={[2.9, 4.8, 0.3]} c="#f7eed6" ombre={false} /><B p={[0, 2.55, 0.15]} s={[3.5, 0.5, 0.5]} c="#f7eed6" /><B p={[0, 0, 0.14]} s={[2.5, 4.4, 0.1]} c="#79b2de" r={0.15} ombre={false} />
	<B p={[0, 0, 0.22]} s={[0.1, 4.4, 0.06]} c="#f7eed6" ombre={false} /><B p={[0, 0.7, 0.22]} s={[2.5, 0.1, 0.06]} c="#f7eed6" ombre={false} /><B p={[0, -0.9, 0.22]} s={[2.5, 0.1, 0.06]} c="#f7eed6" ombre={false} />
	<B p={[-0.75, 0.3, 0.2]} s={[0.9, 3.4, 0.04]} c={rideau} ombre={false} /><B p={[0.75, 0.3, 0.2]} s={[0.9, 3.4, 0.04]} c={rideau} ombre={false} />
	{ouvert && [-1, 1].map((k) => <group key={k} position={[k * 2.05, 0, 0.2]}><B p={[0, 0, 0]} s={[1.15, 4.7, 0.16]} c={volet} />{[-1.6, -0.8, 0, 0.8, 1.6].map((y) => <B key={y} p={[0, y, 0.1]} s={[0.8, 0.07, 0.04]} c="#00000030" ombre={false} />)}</group>)}
</group>);
const Auvent: React.FC<{p: V3; l: number; c1: string; c2: string; prof?: number}> = ({p, l, c1, c2, prof = 2.6}) => (<group position={p} rotation={[0.28, 0, 0]}>
	{Array.from({length: Math.round(l)}, (_, i) => <group key={i} position={[-l / 2 + 0.5 + i * (l / Math.round(l)), 0, prof / 2]}><B p={[0, 0, 0]} s={[l / Math.round(l), 0.12, prof]} c={i % 2 ? c2 : c1} r={0.8} /><B p={[0, -0.35, prof / 2]} s={[l / Math.round(l), 0.6, 0.08]} c={i % 2 ? c2 : c1} r={0.8} /></group>)}
</group>);
const RezBoutique: React.FC<{l: number; c: string; awn: [string, string]}> = ({l, c, awn}) => (<group>
	<B p={[0, 2.3, 0.05]} s={[l - 5.4, 4.2, 0.2]} c="#f7eed6" ombre={false} />
	<B p={[0, 2.3, 0.18]} s={[l - 6.2, 3.6, 0.05]} c="#2c4a6a" r={0.12} ombre={false} /><B p={[0, 1.6, 0.14]} s={[l - 6.4, 1.2, 0.05]} c="#c98a4a" e={0.35} ombre={false} />{[-1, 0, 1].map((k) => <B key={k} p={[k * (l - 6) / 3 * 0.5, 2.3, 0.24]} s={[0.12, 3.6, 0.06]} c="#f7eed6" ombre={false} />)}
	<Pancarte p={[0, 5.55, 0.4]} l={l - 5} hh={1.2} lignes={[["CAFÉ", "FLEURS", "TABAC", "PRESSE"][Math.floor(l) % 4]]} fond={c} encre="#ffffff" cle={`rez-${l}-${c}`} />
	<Auvent p={[0, 4.9, 0.5]} l={Math.round(l - 5)} c1={awn[0]} c2={awn[1]} prof={2.2} />
</group>);
const Immeuble: React.FC<{p: V3; l: number; n: number; mur: string; volet: string; toit?: string; i?: number; balcons?: number[]; petits?: number[]; rez?: React.ReactNode; piano?: boolean; trou?: [number, number]}> =
	({p, l, n, mur, volet, toit = "#5f6d86", i = 0, balcons = [1], petits = [0, 2], rez, piano, trou}) => {
	const H = REZ + n * ET, cols = Math.max(2, Math.round(l / 6.5)), sp = l / cols;
	const xs = Array.from({length: cols}, (_, k) => -l / 2 + sp * (k + 0.5));
	return (<group position={p}>
		<B p={[0, (trou ? REZ + H : H) / 2, -8]} s={[l, trou ? H - REZ : H, 16]} c={mur} r={0.95} />
		{trou ? (() => {const wl = trou[0] + l / 2, wr = l / 2 - trou[1]; return (<>
			<B p={[-l / 2 + wl / 2, REZ / 2, -8]} s={[wl, REZ, 16.05]} c="#dccaa0" r={0.95} /><B p={[trou[1] + wr / 2, REZ / 2, -8]} s={[wr, REZ, 16.05]} c="#dccaa0" r={0.95} />
			<B p={[(trou[0] + trou[1]) / 2, 5.8, -8]} s={[trou[1] - trou[0], 1.4, 16.05]} c="#dccaa0" r={0.95} />
			{Array.from({length: 8}, (_, k) => <React.Fragment key={k}><B p={[-l / 2 + wl / 2, 0.8 + k * 0.8, 0.03]} s={[wl, 0.06, 0.05]} c="#b5a47c" ombre={false} /><B p={[trou[1] + wr / 2, 0.8 + k * 0.8, 0.03]} s={[wr, 0.06, 0.05]} c="#b5a47c" ombre={false} /></React.Fragment>)}</>);})() : (<>
			<B p={[0, REZ / 2, -8]} s={[l + 0.05, REZ, 16.05]} c="#dccaa0" r={0.95} />
			{Array.from({length: 8}, (_, k) => <B key={k} p={[0, 0.8 + k * 0.8, 0.03]} s={[l, 0.06, 0.05]} c="#b5a47c" ombre={false} />)}</>)}
		{Array.from({length: n + 1}, (_, f) => <B key={f} p={[0, REZ + f * ET - 0.05, 0.3]} s={[l + 0.4, 0.45, 0.8]} c="#f7eed6" />)}
		<B p={[0, H + 0.2, 0.55]} s={[l + 1.2, 0.9, 1.5]} c="#f7eed6" /><B p={[0, H - 0.35, 0.25]} s={[l + 0.6, 0.3, 0.6]} c="#e8d8b4" />
		{[-1, 1].map((k) => <group key={k}>{Array.from({length: Math.floor(H / 1.4)}, (_, j) => <B key={j} p={[k * (l / 2 - 0.1), 0.7 + j * 1.4, 0.2]} s={[j % 2 ? 1.1 : 0.8, 1.3, 0.5]} c={j % 2 ? "#f7eed6" : "#e8d8b4"} ombre={false} />)}<C p={[k * (l / 2 + 0.15), H / 2, 0.45]} r={0.14} h={H} c="#6a6f7a" n={8} /></group>)}
		{Array.from({length: n}, (_, f) => {const y0 = REZ + f * ET, gr = balcons.includes(f), pt = petits.includes(f), prof = piano && f === 3 ? 3.2 : 2.2;
			return (<group key={f}>
				{xs.map((x, k) => <PorteFen key={k} p={[x, y0 + 2.9, 0]} volet={volet} rideau={(k + f + i) % 3 ? "#fffaf0" : "#ffd6e2"} />)}
				{gr && <FerForge p={[0, y0 + 0.1, 0.1]} l={l - 1.2} prof={prof} />}
				{pt && !gr && xs.map((x, k) => <FerForge key={k} p={[x, y0 + 0.1, 0.1]} l={3.6} prof={1.0} hh={1.5} plantes={k % 2 === 0} />)}
			</group>);})}
		{rez ?? <RezBoutique l={l} c={["#2f6fb8", "#3f8f5a", "#b8443a", "#7a4aa0"][i % 4]} awn={[["#e8343a", "#f7eed6"], ["#2f8fe0", "#f7eed6"], ["#3f8f5a", "#f7eed6"], ["#ffd23a", "#f7eed6"]][i % 4] as [string, string]} />}
		{/* toit mansardé en zinc, lucarnes, cheminées */}
		<Prisme p={[0, H + 0.6, 0]} profil={[[0, 0], [2.4, 5], [13.6, 5], [16, 0]]} l={l + 0.6} c={toit} rug={0.55} />
		<B p={[0, H + 0.62, 0.1]} s={[l + 0.6, 0.3, 0.3]} c="#4a5568" ombre={false} />
		{xs.map((x, k) => <group key={k} position={[x, H + 2.0, -0.6]}><B p={[0, 0, 0]} s={[2.4, 2.6, 1.8]} c={mur} /><B p={[0, 0, 0.92]} s={[1.6, 1.8, 0.1]} c="#79b2de" r={0.2} ombre={false} /><B p={[0, 0, 0.98]} s={[0.1, 1.8, 0.05]} c="#f7eed6" ombre={false} />
			<B p={[0, 1.5, 0.2]} s={[3.0, 0.2, 2.4]} c={toit} rot={[0.22, 0, 0]} /></group>)}
		{[-0.32, 0.12, 0.38].map((u, k) => <group key={k} position={[u * l, H + 5.7, -9]}><B p={[0, 1.0, 0]} s={[1.8, 4.2, 1.8]} c="#a5523a" /><B p={[0, 3.2, 0]} s={[2.2, 0.3, 2.2]} c="#7a4a3a" /><C p={[-0.4, 3.7, 0]} r={0.28} h={0.8} c="#c0764a" n={8} /><C p={[0.4, 3.6, 0]} r={0.28} h={0.7} c="#c0764a" n={8} /></group>)}
		{piano && (() => {const fy = REZ + 3 * ET; return (<group>
			<group position={[0, fy + 0.45, 0.45]} rotation={[0, 0.06, 0]}><Piano p={[0, 0, 0]} c="#7a4428" /></group>
			<B p={[0, H + 6.0, -0.4]} s={[0.4, 0.4, 7.2]} c="#6a4326" /><B p={[0, H + 4.9, -1.9]} s={[0.35, 2.4, 0.35]} c="#6a4326" rot={[0.5, 0, 0]} />
			<C p={[0, H + 6.0, 3.2]} r={0.4} h={0.3} c="#2b2e38" n={14} rot={[0, 0, Math.PI / 2]} />
			<C p={[0, (H + 6.0 + fy + 2.9) / 2, 3.2]} r={0.06} h={H + 6.0 - fy - 2.9} c="#c9a56a" n={5} />
			<S p={[0, fy + 3.0, 3.2]} r={0.18} c="#2b2e38" />
			{[-1, 1].map((k) => <B key={k} p={[k * 0.6, fy + 2.9, 2.0]} s={[0.05, 0.05, 2.5]} c="#c9a56a" rot={[0.45, 0, 0]} />)}
		</group>);})()}
	</group>);
};
const Pichon: React.FC<{piano: boolean}> = ({piano}) => {
	const L = 26;
	const rez = (<group>
		{/* porte cochère (x = −9,6) */}
		<Arc p={[-9.6, 0, 0.1]} l={5.4} hh={5.6} ep={0.3} c="#f0e3c4" /><Arc p={[-9.6, 0, 0.3]} l={4.4} hh={5.0} ep={0.2} c="#2f4a6a" rug={0.5} />
		{[-1, 1].map((k) => <B key={k} p={[-9.6 + k * 1.05, 2.2, 0.55]} s={[1.7, 3.2, 0.05]} c="#223a58" ombre={false} />)}
		{Array.from({length: 6}, (_, k) => <S key={k} p={[-10.5 + (k % 3) * 0.7 + 0.3, 1.2 + Math.floor(k / 3) * 2.2, 0.6]} r={0.08} c="#d9b060" rug={0.3} />)}
		<B p={[-9.6, 2.4, 0.55]} s={[0.1, 0.5, 0.05]} c="#d9b060" ombre={false} /><S p={[-9.0, 2.3, 0.65]} r={0.14} c="#d9b060" rug={0.3} />
		<R p={[-9.6, 0.1, 0.8]} s={[5.6, 0.2, 1.2]} c="#cfc8b8" a={0.04} />
		<B p={[-6.6, 3.0, 0.2]} s={[0.5, 0.9, 0.1]} c="#2b2b33" ombre={false} />{[0, 1, 2].map((k) => <S key={k} p={[-6.6, 3.2 - k * 0.25, 0.3]} r={0.07} c="#ffd23a" e={0.5} ombre={false} />)}
		<Pancarte p={[-9.6, 6.3, 0.5]} l={0.9} hh={0.6} lignes={["12"]} fond="#2f6fb8" encre="#ffffff" cle="n12" />
		{/* pilier et petite fenêtre */}
		<B p={[-5.4, 3.2, 0.12]} s={[2.4, 2.0, 0.2]} c="#f7eed6" ombre={false} /><B p={[-5.4, 3.2, 0.2]} s={[1.9, 1.5, 0.1]} c="#79b2de" ombre={false} /><B p={[-5.4, 3.2, 0.26]} s={[0.08, 1.5, 0.05]} c="#f7eed6" ombre={false} />
		{/* la boulangerie : x de −3,8 à 11,8 */}
		<group position={[4, 0, 0]}>
			<B p={[0, 2.55, -7.3]} s={[15.6, 5.1, 0.3]} c="#d9b06a" ombre={false} /><B p={[0, 0.02, -3.7]} s={[15.6, 0.04, 7.2]} c="#b57a46" ombre={false} />
			<B p={[-7.7, 2.55, -3.7]} s={[0.2, 5.1, 7.2]} c="#c99a5a" ombre={false} /><B p={[7.7, 2.55, -3.7]} s={[0.2, 5.1, 7.2]} c="#c99a5a" ombre={false} /><B p={[0, 5.05, -3.7]} s={[15.6, 0.2, 7.2]} c="#f7eed6" ombre={false} />
			<B p={[0, 4.9, -1.0]} s={[14.4, 0.12, 0.5]} c="#fff6c8" e={1.0} ombre={false} /><B p={[0, 4.9, -5.0]} s={[14.4, 0.12, 0.5]} c="#fff6c8" e={1.0} ombre={false} />
			<R p={[-1.5, 0.75, -4.2]} s={[10.5, 1.5, 1.5]} c="#f1e2c4" a={0.1} /><B p={[-1.5, 1.8, -4.2]} s={[10.5, 0.6, 1.3]} c="#b9dcf5" r={0.1} ombre={false} />
			<B p={[-1.5, 3.1, -7.0]} s={[10.5, 0.1, 0.7]} c="#a8683a" ombre={false} /><B p={[-1.5, 4.4, -7.0]} s={[10.5, 0.1, 0.7]} c="#a8683a" ombre={false} />
			{Array.from({length: 22}, (_, k) => <C key={k} p={[-6.4 + k * 0.5, 3.4 + (k % 3 === 0 ? 1.35 : 0), -7.0]} r={0.14} rb={0.12} h={1.6} c="#d99a4a" n={6} rot={[0, 0, 0.1 * (k % 2 ? 1 : -1)]} ombre={false} />)}
			{[0, 1, 2, 3].map((k) => <group key={k} position={[-6.2 + k * 4.1, 0, -2.0]}><R p={[0, 1.0, 0]} s={[1.6, 2.0, 1.1]} c="#b98a4a" a={0.1} />{Array.from({length: 7}, (_, j) => <C key={j} p={[-0.55 + j * 0.18, 2.6, (j % 2) * 0.12 - 0.05]} r={0.13} h={2.3} c={["#d99a4a", "#c98a3a", "#e0a85a"][j % 3]} n={6} rot={[0.04 * (j - 3), 0, 0.07 * (j - 3)]} />)}</group>)}
			{/* étagères de vitrine : miches, croissants, tartes, gâteaux */}
			{[1.9, 3.1].map((y) => <B key={y} p={[0, y, -0.9]} s={[15, 0.1, 1.2]} c="#a8683a" ombre={false} />)}
			{Array.from({length: 26}, (_, k) => {const row = k % 2, x = -7.0 + (k / 2 | 0) * 1.05 + h(k, 2) * 0.3, y = row ? 3.2 : 2.0, t = k % 5;
				return t === 0 ? <S key={k} p={[x, y + 0.3, -0.9]} r={0.5} c={["#d08a3a", "#c47a2a", "#e0a45a"][k % 3]} s={[1.0, 0.7, 0.8]} />
					: t === 1 ? <S key={k} p={[x, y + 0.15, -0.9]} r={0.4} c="#e0a040" s={[1.1, 0.5, 0.6]} rot={[0, 0.5 * k, 0]} />
					: t === 2 ? <group key={k} position={[x, y, -0.9]}><C p={[0, 0.07, 0]} r={0.5} h={0.14} c="#f0d090" n={14} /><C p={[0, 0.17, 0]} r={0.4} h={0.06} c={["#d43a4a", "#7a3aa0", "#f2a22a"][k % 3]} n={14} /></group>
					: t === 3 ? <group key={k} position={[x, y, -0.9]}><C p={[0, 0.3, 0]} r={0.45} h={0.6} c={["#f7e4c8", "#e89ab0", "#7a4a2a"][k % 3]} n={12} /><S p={[0, 0.7, 0]} r={0.12} c="#d4343a" /></group>
					: <group key={k} position={[x, y, -0.9]}>{[0, 1, 2, 3].map((j) => <S key={j} p={[(j - 1.5) * 0.22, 0.1, 0]} r={0.11} c={["#ff9ac0", "#ffe08a", "#9ad6b0", "#c0a0f0"][j]} s={[1, 0.6, 1]} />)}</group>;})}
			{/* verre, montants, soubassement */}
			<mesh position={[-1.9, 3.0, 0.1]}><boxGeometry args={[11.4, 4.0, 0.04]} /><meshStandardMaterial color="#b9dcf5" transparent opacity={0.16} roughness={0.1} /></mesh>
			<mesh position={[6.7, 3.0, 0.1]}><boxGeometry args={[2.0, 4.8, 0.04]} /><meshStandardMaterial color="#b9dcf5" transparent opacity={0.16} roughness={0.1} /></mesh>
			<B p={[-1.9, 0.5, 0.14]} s={[11.6, 1.0, 0.35]} c="#7a1f26" /><B p={[-1.9, 4.95, 0.14]} s={[11.6, 0.3, 0.35]} c="#7a1f26" />
			{[-7.6, -4.7, -1.8, 1.1, 3.9].map((x) => <B key={x} p={[x, 3.0, 0.14]} s={[0.3, 4.2, 0.35]} c="#7a1f26" />)}
			{[-7.2, -4.0, -0.8, 2.4].map((x) => <B key={x} p={[x + 0.6, 0.5, 0.33]} s={[2.4, 0.7, 0.05]} c="#5a1218" ombre={false} />)}
			{[5.7, 7.7].map((x) => <B key={x} p={[x, 3.0, 0.14]} s={[0.3, 4.8, 0.35]} c="#7a1f26" />)}<B p={[6.7, 0.5, 0.14]} s={[2.4, 0.5, 0.2]} c="#7a1f26" /><S p={[7.3, 2.8, 0.3]} r={0.1} c="#d9b060" rug={0.3} />
			<Pancarte p={[6.7, 4.8, 0.2]} l={1.2} hh={0.5} lignes={["OUVERT"]} fond="#3f8f5a" encre="#ffffff" cle="ouvert" />
			<Pancarte p={[0, 5.85, 0.45]} l={15.4} hh={1.5} lignes={["BOULANGERIE"]} fond="#7a1f26" encre="#ffd23a" cle="boul" />
			<B p={[0, 5.0, 0.4]} s={[15.8, 0.2, 0.6]} c="#d9b060" />
			<Auvent p={[-1.9, 4.95, 0.45]} l={12} c1="#c4343a" c2="#f7eed6" prof={2.4} />
			<group position={[8.3, 4.2, 1.2]}><B p={[0, 0, 0]} s={[0.1, 0.1, 2.0]} c="#2b2b33" /><B p={[0, -0.8, 1.0]} s={[0.12, 1.8, 1.6]} c="#ffd23a" /><C p={[0.1, -0.8, 1.0]} r={0.12} h={1.4} c="#d99a4a" n={6} rot={[0, 0, 0.9]} /></group>
		</group>
		{/* devant la boutique : panneau en A, caisses de pains */}
		<group position={[1.2, 0, 3.2]} scale={0.62}>{[-1, 1].map((k) => <B key={k} p={[k * 0.5, 1.5, 0]} s={[1.9, 2.9, 0.12]} c="#2b2e38" rot={[0, 0, k * 0.17]} />)}
			<Pancarte p={[-0.5, 1.6, 0.1]} l={1.6} hh={2.4} lignes={["PAIN", "CHAUD", "1 €"]} fond="#2b3a2b" encre="#f7eed6" cle="aframe" rot={[0, 0, 10]} /></group>
		{[0, 1].map((k) => <group key={k} position={[11.5 + k * 1.8, 0, 2.6]}><R p={[0, 0.5, 0]} s={[1.6, 1.0, 1.1]} c="#a8683a" a={0.06} />{[0, 1, 2, 3].map((j) => <C key={j} p={[-0.45 + j * 0.3, 1.2, 0]} r={0.13} h={1.6} c="#d99a4a" n={6} rot={[0, 0, 0.2 * (j - 1.5)]} />)}</group>)}
	</group>);
	return <Immeuble p={[0, 0, 0]} l={L} n={4} mur="#efe0bd" volet="#2f5a8a" balcons={[1, 3]} petits={[0, 2]} i={0} rez={rez} piano={piano} trou={[-3.8, 11.8]} />;
};
const Skyline: React.FC<{x0: number}> = ({x0}) => (<>
	{Array.from({length: 30}, (_, i) => {const l = 18 + h(i, 1) * 22, hh = 34 + h(i, 2) * 40, x = x0 - 330 + i * 24 + h(i, 3) * 8, z = -95 - h(i, 4) * 40 - (i % 3) * 22;
		return <group key={i} position={[x, 0, z]}><B p={[0, hh / 2, 0]} s={[l, hh, 14]} c={MURS_P[i % 7]} ombre={false} />
			{Array.from({length: Math.floor(hh / 5.6)}, (_, f) => <B key={f} p={[0, 3 + f * 5.6, 7.05]} s={[l - 2, 2.6, 0.1]} c="#79a8d4" ombre={false} />)}
			<Prisme p={[0, hh, 7]} profil={[[0, 0], [2, 4], [12, 4], [14, 0]]} l={l + 1} c="#5f6d86" /></group>;})}
</>);
export const ImmeublePichon: React.FC<{piano?: boolean}> = ({piano = true}) => {
	const x0 = PICHON_X;
	return (<group position={[x0, 0, 0]}>
		<Jour cible={[0, 10, 0]} ciel={["#4f9df2", "#93cbff", "#e6f3ff"]} force={2.0} brume={["#d3e4f4", 160, 620]} hemi={["#eaf4ff", "#b8b0a0", 1.2]} zone={110} />
		<Sol p={[0, -0.02, 20]} s={[1000, 200]} c="#5b6070" />
		<R p={[0, 0.15, 3.5]} s={[500, 0.3, 7]} c="#d3ccbc" a={0.05} r={1} />{Array.from({length: 100}, (_, i) => <Sol key={i} p={[-248 + i * 5, 0.31, 3.5]} s={[0.1, 6.6]} c="#b5ae9c" />)}
		<R p={[0, 0.2, 7.2]} s={[500, 0.4, 0.5]} c="#aaa498" a={0.05} /><R p={[0, 0.15, 33]} s={[500, 0.3, 8]} c="#d3ccbc" a={0.05} r={1} />
		{Array.from({length: 40}, (_, i) => <Sol key={i} p={[-195 + i * 9, 0.03, 17.4]} s={[4.4, 0.3]} c="#f4f1e6" />)}
		{[11.2].map((z) => <group key={z}>{Array.from({length: 24}, (_, i) => <Sol key={i} p={[-200 + i * 17.5, 0.03, z]} s={[0.16, 5.2]} c="#e8e4d8" />)}</group>)}
		{Array.from({length: 8}, (_, i) => <Sol key={i} p={[30, 0.04, 8.5 + i * 1.9]} s={[4.6, 1.0]} c="#ffffff" />)}
		<Pichon piano={piano} />
		<Immeuble p={[-24, 0, 0]} l={22} n={5} mur="#f2c4b0" volet="#3f7a5a" i={1} balcons={[2]} petits={[0, 3]} />
		<Immeuble p={[24, 0, 0]} l={22} n={4} mur="#f3d98a" volet="#8a3a3a" i={2} balcons={[1]} petits={[0, 2]} />
		<Immeuble p={[-46, 0, 0]} l={22} n={4} mur="#cfe6d4" volet="#b0703e" i={3} balcons={[3]} petits={[1]} />
		<Immeuble p={[46, 0, 0]} l={22} n={6} mur="#e3d2ec" volet="#4a5a6a" i={4} balcons={[1, 4]} petits={[2]} />
		<Immeuble p={[-68, 0, 0]} l={22} n={5} mur="#d9e6f2" volet="#2f5a8a" i={5} balcons={[2]} petits={[0]} />
		<Immeuble p={[68, 0, 0]} l={22} n={4} mur="#f5cfc4" volet="#3f7a5a" i={6} balcons={[1]} petits={[3]} />
		<Immeuble p={[-90, 0, 0]} l={22} n={6} mur="#efe0bd" volet="#8a3a3a" i={7} balcons={[2, 4]} petits={[]} />
		<Immeuble p={[90, 0, 0]} l={22} n={5} mur="#cfe6d4" volet="#b0703e" i={8} balcons={[2]} petits={[0]} />
		<Skyline x0={0} />
		{[-18, 16, 38, -40, 60, -64].map((x, i) => <group key={x}><Arbre p={[x, 0.3, 5.6]} s={1.05 + h(i, 3) * 0.2} /><C p={[x, 0.33, 5.6]} r={0.9} h={0.05} c="#2b2e38" n={10} /></group>)}
		{[-30, 17, 31, 58, -52].map((x) => <Lampadaire key={x} p={[x, 0.3, 6.2]} rot={Math.PI} />)}
		<BancP p={[20, 0.3, 5.4]} rot={Math.PI} /><BancP p={[-35, 0.3, 5.4]} rot={Math.PI} /><Poubelle p={[14, 0.3, 6.1]} /><Poubelle p={[-3, 0.3, 6.1]} />
		<VeloP p={[-12.8, 0.3, 2.2]} c="#e8343a" rot={0.1} /><VeloP p={[-11.2, 0.3, 2.4]} c="#2f8fe0" rot={-0.15} /><VeloP p={[-48, 0.3, 3]} c="#ffd23a" rot={0.05} />
		<VoitureP p={[-30, 0, 9.8]} c="#e8343a" /><VoitureP p={[-8, 0, 9.8]} c="#f4f1ea" /><VoitureP p={[36, 0, 9.8]} c="#2f8fe0" /><VoitureP p={[62, 0, 9.8]} c="#2fb7a6" />
		<VoitureP p={[-70, 0, 9.8]} c="#ffcc33" /><VoitureP p={[-44, 0, 24.4]} c="#3a4152" rot={Math.PI} />
		{[-14, 46, -60, 80].map((x, i) => <Arbre key={x} p={[x, 0.3, 36]} s={1.2} rond={i % 2 === 0} />)}
		{Array.from({length: 14}, (_, i) => <Sapin key={i} p={[-200 + i * 30, 0, -190 + h(i, 1) * 30]} s={2.4} neige={false} />)}
	</group>);
};

export const CamionPoubelle: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => (
	<group position={p} rotation={rot.map(rad) as V3} scale={s}>
		<B p={[0, 1.55, 0]} s={[13.6, 0.7, 4.2]} c="#2b2e38" />
		<R p={[-1.4, 3.9, 0]} s={[10.0, 4.2, 5.0]} c="#2fa34a" a={0.55} r={0.5} />
		<R p={[-1.4, 6.0, 0]} s={[9.2, 0.35, 4.4]} c="#25833b" a={0.15} r={0.5} />
		<R p={[-6.6, 3.6, 0]} s={[2.4, 3.4, 4.9]} c="#25833b" a={0.4} r={0.5} /><B p={[-7.85, 4.4, 0]} s={[0.1, 1.6, 3.6]} c="#3a3f4a" ombre={false} />
		{[2.5, 3.9, 5.3].map((y) => <B key={y} p={[-1.4, y, 2.55]} s={[9.6, 0.08, 0.04]} c="#1b6a2c" ombre={false} />)}
		{[-1, 1].map((k) => <Pancarte key={k} p={[-1.8, 4.3, k * 2.56]} l={5.2} hh={1.5} lignes={["PROPRETÉ", "VILLE"]} fond="#f4f1ea" encre="#1b6a2c" cle="camion-nom" rot={[0, k > 0 ? 0 : 180, 0]} />)}
		<R p={[5.4, 3.5, 0]} s={[3.9, 4.6, 4.6]} c="#f4f1ea" a={0.45} r={0.45} /><R p={[6.1, 1.7, 0]} s={[2.6, 1.0, 4.7]} c="#2fa34a" a={0.3} />
		<B p={[7.36, 4.5, 0]} s={[0.1, 2.0, 4.0]} c="#8fd0f2" r={0.15} ombre={false} /><B p={[7.42, 4.5, 0]} s={[0.06, 2.0, 0.14]} c="#22232b" ombre={false} />
		{[-1, 1].map((k) => <group key={k}><B p={[5.6, 4.6, k * 2.33]} s={[2.4, 1.6, 0.08]} c="#8fd0f2" r={0.15} ombre={false} /><B p={[5.6, 3.1, k * 2.33]} s={[2.5, 0.06, 0.06]} c="#22232b" ombre={false} /><B p={[6.6, 2.7, k * 2.36]} s={[0.12, 0.12, 0.35]} c="#22232b" ombre={false} />
			<R p={[7.1, 5.0, k * 2.9]} s={[0.2, 1.0, 0.5]} c="#22232b" a={0.08} /><C p={[7.0, 4.8, k * 2.55]} r={0.04} h={0.6} c="#22232b" n={5} rot={[Math.PI / 2, 0, 0]} />
			<S p={[7.38, 2.5, k * 1.6]} r={0.35} c="#fff6c8" e={0.8} ombre={false} /><S p={[7.38, 2.5, k * 0.95]} r={0.2} c="#ff9a2e" e={0.5} ombre={false} /></group>)}
		<B p={[7.4, 2.4, 0]} s={[0.1, 1.2, 1.8]} c="#22232b" ombre={false} />{[1.9, 2.4, 2.9].map((y) => <B key={y} p={[7.45, y, 0]} s={[0.05, 0.08, 1.6]} c="#8a8f9a" ombre={false} />)}
		<R p={[7.3, 1.1, 0]} s={[0.7, 0.7, 5.0]} c="#3a4152" a={0.2} />
		<C p={[3.5, 4.3, 2.6]} r={0.14} h={4.6} c="#22232b" n={8} /><C p={[3.5, 6.7, 2.6]} r={0.18} h={0.2} c="#22232b" n={8} />
		{/* gyrophare */}
		<C p={[5.2, 5.95, 0]} r={0.55} h={0.3} c="#22232b" n={12} /><S p={[5.2, 6.35, 0]} r={0.5} c="#ffb000" e={1.2} s={[1, 0.85, 1]} ombre={false} /><S p={[-7.5, 6.3, 1.7]} r={0.3} c="#ffb000" e={1.2} ombre={false} /><S p={[-7.5, 6.3, -1.7]} r={0.3} c="#ffb000" e={1.2} ombre={false} />
		{/* roues et garde-boue */}
		{[5.6, -1.4, -4.6].map((x) => [-1, 1].map((k) => <group key={`${x}${k}`}><group position={[x, 1.25, k * 2.15]} rotation={[Math.PI / 2, 0, 0]}><C p={[0, 0, 0]} r={1.25} h={0.95} c="#22232b" n={22} /><C p={[0, k * 0.49, 0]} r={0.66} h={0.06} c="#d9dce6" n={14} /><C p={[0, k * 0.52, 0]} r={0.22} h={0.06} c="#8a8f9a" n={8} /></group>
			<R p={[x, 2.65, k * 2.2]} s={[3.2, 0.3, 1.1]} c="#22232b" a={0.12} /></group>))}
		{/* arrière : plateforme des ripeurs, barre de lève-conteneur, deux bacs accrochés, bandes de sécurité */}
		<B p={[-8.1, 0.95, 0]} s={[0.9, 0.12, 4.4]} c="#6a6f7a" /><B p={[-8.3, 1.9, 0]} s={[0.25, 0.3, 4.6]} c="#8a8f9a" />{[-2.3, 2.3].map((z) => <B key={z} p={[-8.2, 1.4, z]} s={[0.25, 2.2, 0.2]} c="#6a6f7a" />)}
		{Array.from({length: 10}, (_, i) => <B key={i} p={[-7.98, 0.65 + 0.001, -2.25 + i * 0.5]} s={[0.05, 0.5, 0.5]} c={i % 2 ? "#141018" : "#ffd23a"} ombre={false} />)}
		{[-1, 1].map((k) => <B key={k} p={[-7.9, 1.25, k * 2.2]} s={[0.08, 0.2, 0.5]} c="#e8343a" e={0.8} ombre={false} />)}
		{[[-1.2, "#3b4a63", "#ffd23a"], [1.2, "#2f8f4a", "#1f6b30"]].map(([z, c1, c2], i) => <group key={i} position={[-9.1, 0, z as number]} scale={0.82}>
			<R p={[0, 1.25, 0]} s={[1.3, 2.1, 1.1]} c={c1 as string} a={0.12} /><R p={[-0.05, 2.35, 0]} s={[1.4, 0.2, 1.2]} c={c2 as string} a={0.08} /><B p={[0.7, 1.4, 0]} s={[0.1, 0.15, 0.8]} c="#22232b" ombre={false} />
			{[-0.35, 0.35].map((zz) => <C key={zz} p={[-0.55, 0.3, zz]} r={0.3} h={0.15} c="#22232b" n={10} rot={[Math.PI / 2, 0, 0]} />)}</group>)}
	</group>
);

// ================================================================ 5. LE PONT DE PIERRE SUR LA RIVIÈRE
const pierreP = () => toile("pierre-pont", 512, 512, (g) => {
	g.fillStyle = "#7a7062"; g.fillRect(0, 0, 512, 512);
	for (let r = 0; r < 8; r++) { let x = -((r * 71) % 100);
		while (x < 512) {const w = 80 + h(r * 31 + x, 3) * 90; g.fillStyle = ["#c9bda0", "#bdb094", "#d2c6aa", "#b3a68a", "#c4b89c"][Math.floor(h(r * 17 + x, 4) * 5)]; g.beginPath(); g.roundRect(x + 3, r * 64 + 3, w - 6, 58, 7); g.fill();
			if (h(r * 5 + x, 9) > 0.8) {g.fillStyle = "rgba(90,130,60,0.45)"; g.fillRect(x + 6, r * 64 + 40, w - 12, 18);} x += w;}}
}, [0.1, 0.16]);
const pontGeom = () => {
	let g = prismes.get("pont-corps");
	if (!g) {
		const s = new THREE.Shape(); s.moveTo(-20, -1.5); s.lineTo(20, -1.5); s.lineTo(20, 5); s.lineTo(-20, 5); s.closePath();
		for (const cx of [-11, 0, 11]) {const p = new THREE.Path(); p.moveTo(cx - 4.2, -1.5); p.lineTo(cx - 4.2, 0); p.absellipse(cx, 0, 4.2, 3.6, Math.PI, 0, true); p.lineTo(cx + 4.2, -1.5); p.closePath(); s.holes.push(p);}
		g = new THREE.ExtrudeGeometry(s, {depth: 9, bevelEnabled: false}); prismes.set("pont-corps", g);
	}
	return g;
};
const Cone: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={0.75}><C p={[0, 0.06, 0]} r={0.5} h={0.12} c="#22232b" n={4} /><C p={[0, 0.65, 0]} r={0.06} rb={0.34} h={1.1} c="#ff7a1a" n={10} /><C p={[0, 0.7, 0]} r={0.2} rb={0.24} h={0.22} c="#ffffff" n={10} /></group>);
const Chaumiere: React.FC<{p: V3; i: number; s?: number}> = ({p, i, s = 1}) => (<group position={p} scale={s}>
	<B p={[0, 2.8, 0]} s={[9, 5.6, 7]} c={MURS_P[i % 7]} ombre={false} />
	<Prisme p={[0, 5.6, 3.9]} profil={[[0, 0], [3.9, 3.2], [7.8, 0]]} l={10.4} c={["#d9623a", "#b9523a", "#8a5a44"][i % 3]} />
	{[-2.6, 2.6].map((x) => <B key={x} p={[x, 3.4, 3.55]} s={[1.5, 1.8, 0.1]} c="#79b2de" ombre={false} />)}<B p={[0, 1.6, 3.55]} s={[1.5, 3.2, 0.1]} c="#7a4a2a" ombre={false} />
	<B p={[2.6, 6.6, -1.5]} s={[1.0, 2.6, 1.0]} c="#a5523a" />
</group>);
const Eglise: React.FC<{p: V3}> = ({p}) => (<group position={p}>
	<B p={[0, 4.5, 0]} s={[11, 9, 20]} c="#e8dcc0" ombre={false} /><Prisme p={[0, 9, 10.5]} profil={[[0, 0], [5.5, 4.6], [11, 0]]} l={21} c="#8a5a44" />
	<B p={[0, 9, 12]} s={[6.4, 18, 6.4]} c="#e8dcc0" ombre={false} /><C p={[0, 22.5, 12]} r={0} rb={4.6} h={9} c="#5f6d86" n={4} rot={[0, Math.PI / 4, 0]} />
	<B p={[0, 14, 15.25]} s={[2.6, 2.6, 0.1]} c="#f4f1e6" ombre={false} /><B p={[0, 14, 15.32]} s={[0.12, 1.0, 0.05]} c="#141018" ombre={false} /><B p={[0, 9.5, 15.25]} s={[1.6, 3.2, 0.1]} c="#79b2de" ombre={false} />
	<B p={[0, 27.5, 12]} s={[0.25, 2.4, 0.25]} c="#d9b060" /><B p={[0, 27.9, 12]} s={[1.4, 0.25, 0.25]} c="#d9b060" />
</group>);
export const PontRiviere: React.FC<{retourne?: boolean}> = ({retourne = false}) => {
	const x0 = PONT_X;
	const berge = (k: number) => {
		const pts: [number, number][] = [[15, -3], [15, 0], [21, 5], [300, 5], [300, -3]], key = `berge${k}`;
		let g = prismes.get(key);
		if (!g) {g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * k, y))), {depth: 700, bevelEnabled: false}); prismes.set(key, g);}
		return <mesh key={k} position={[0, 0, -450]} geometry={g} material={mat("#5fbf4a", 1)} receiveShadow castShadow />;
	};
	return (<group position={[x0, 0, 0]}>
		<Jour cible={[0, 3, 0]} ciel={["#4f9df2", "#93cbff", "#e2f2ff"]} force={2.0} brume={["#d7e8f7", 260, 900]} zone={95} />
		{[1, -1].map(berge)}
		{/* champs et haies de part et d'autre */}
		{Array.from({length: 18}, (_, i) => <Sol key={i} p={[(i % 2 ? 1 : -1) * (40 + (i >> 1) * 28), 5.02, -60 - (i % 3) * 40]} s={[26, 30]} c={["#78c850", "#e8c84a", "#5fbf4a", "#a0d060"][i % 4]} />)}
		{/* eau : bleu franc, courants clairs, écume au pied des piles */}
		<mesh position={[0, 0.05, -100]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#3a9bea", 0.12)} receiveShadow><planeGeometry args={[34, 700]} /></mesh>
		{Array.from({length: 60}, (_, i) => <Sol key={i} p={[(h(i, 1) - 0.5) * 30, 0.09, -80 + h(i, 2) * 160]} s={[0.25 + h(i, 3) * 0.3, 4 + h(i, 4) * 14]} c={h(i, 5) > 0.5 ? "#8fcff5" : "#5ab0ee"} />)}
		{[-5.5, 5.5, -16.5, 16.5].map((x) => [-4.9, 4.9].map((z) => <S key={`${x}${z}`} p={[x, 0.1, z]} r={1} c="#eef9ff" s={[1.4, 0.15, 1.6]} />))}
		{/* le pont : trois arches, tablier à 5 au-dessus de l'eau, parapets, route */}
		<group position={[0, retourne ? 7 : 0, 0]} rotation={[0, 0, retourne ? Math.PI : 0]}>
			<mesh position={[0, 0, -4.5]} geometry={pontGeom()} material={matT("pont-pierre", pierreP(), 0.95)} castShadow receiveShadow />
			<B p={[0, 5.05, 0]} s={[40, 0.1, 7.4]} c="#5a606e" />{Array.from({length: 8}, (_, i) => <Sol key={i} p={[-17.5 + i * 5, 5.12, 0]} s={[2.4, 0.2]} c="#e8c84a" />)}
			{[-1, 1].map((k) => <group key={k}><B p={[0, 5.85, k * 4.1]} s={[40, 1.6, 0.8]} c="#c9bda0" /><R p={[0, 6.8, k * 4.1]} s={[40.6, 0.32, 1.2]} c="#e0d6bc" a={0.06} />
				{[-19.5, -13, -6.5, 0, 6.5, 13, 19.5].map((x) => <R key={x} p={[x, 6.05, k * 4.1]} s={[0.9, 2.1, 1.3]} c="#d2c6aa" a={0.1} />)}
				{Array.from({length: 9}, (_, i) => <S key={i} p={[-18 + i * 4.4 + h(i, k + 4) * 1.5, 7.15, k * 4.1]} r={0.5 + h(i, 8) * 0.3} c={["#4db045", "#3f9f3a"][i % 2]} s={[1.3, 0.7, 1]} />)}</group>)}
			{[-1, 1].map((k) => <C key={k} p={[k * 19.2, 6.0, 0]} r={0.14} h={0.4} c="#22232b" n={6} />)}
			{Array.from({length: 8}, (_, i) => <S key={i} p={[-17 + h(i, 1) * 34, 5.2 - h(i, 2) * 1.0, 4.55]} r={1} c={["#6a8a44", "#7a9a50"][i % 2]} s={[0.5 + h(i, 3) * 0.6, 0.18, 0.08]} />)}
			{[-1, 1].map((k) => [-11, 0, 11].map((x) => <B key={`${k}${x}`} p={[x, 4.1, k * 4.55]} s={[1.0, 0.5, 0.15]} c="#e0d6bc" ombre={false} />))}
		</group>
		{/* route qui rejoint le pont, barrières, panneaux, cônes */}
		<B p={[160, 5.04, 0]} s={[280, 0.08, 7.4]} c="#5a606e" /><B p={[-160, 5.04, 0]} s={[280, 0.08, 7.4]} c="#5a606e" />
		{[-1, 1].map((k) => <group key={k}><Sol p={[k * 160, 5.06, 3.1]} s={[280, 0.3]} c="#f4f1e6" /><Sol p={[k * 160, 5.06, -3.1]} s={[280, 0.3]} c="#f4f1e6" /><B p={[k * 160, 5.04, 5.6]} s={[280, 0.06, 3.4]} c="#cfc8b8" /><B p={[k * 160, 5.04, -5.6]} s={[280, 0.06, 3.4]} c="#cfc8b8" /></group>)}
		<Barriere p={[18.6, 5.05, 0]} rot={Math.PI / 2} l={8} /><Barriere p={[-18.6, 5.05, 0]} rot={-Math.PI / 2} l={8} />
		<Panneau3 p={[21, 5.05, -4.8]} rot={0.3} t={["!"]} /><Panneau3 p={[-21, 5.05, 4.8]} rot={-0.3} t={["!"]} />
		{[-2.4, 2.4].map((z) => <Cone key={z} p={[22, 5.05, z]} />)}{[-2.4, 2.4].map((z) => <Cone key={z} p={[-22, 5.05, z]} />)}
		{/* roseaux, buissons, arbres, saules sur les berges */}
		{Array.from({length: 90}, (_, i) => {const k = i % 2 ? 1 : -1, x = k * (14.2 + h(i, 1) * 3.4), z = -70 + h(i, 2) * 120, y = Math.max(0, (Math.abs(x) - 15) * 0.83) - 0.1;
			return <group key={i} position={[x, y, z]}>{[0, 1, 2, 3].map((j) => <C key={j} p={[(j - 1.5) * 0.25, 1.4, (h(i, j + 5) - 0.5) * 0.4]} r={0.02} rb={0.1} h={2.4 + h(i * 4 + j, 7) * 1.4} c={j % 2 ? "#6a9a3a" : "#8aa84a"} n={4} rot={[(h(i, j + 9) - 0.5) * 0.3, 0, (h(i, j + 2) - 0.5) * 0.4]} />)}
				{i % 3 === 0 && <C p={[0.1, 2.9, 0]} r={0.12} h={0.7} c="#6a4326" n={6} />}</group>;})}
		{Array.from({length: 22}, (_, i) => <Buisson key={i} p={[(i % 2 ? 1 : -1) * (31 + h(i, 1) * 12), 5, -40 + h(i, 2) * 80]} s={1 + h(i, 3) * 0.8} fleurs={i % 3 === 0 ? "#ffffff" : undefined} />)}
		{Array.from({length: 26}, (_, i) => <Arbre key={i} p={[(i % 2 ? 1 : -1) * (26 + h(i, 1) * 60), 5, -50 + h(i, 2) * 90 - (i % 3) * 18]} s={1.0 + h(i, 4) * 0.9} rond={i % 3 === 0} />)}
		{Array.from({length: 40}, (_, i) => <Arbre key={i} p={[-300 + i * 15 + h(i, 6) * 6, 5, -150 - h(i, 7) * 40]} s={1.3 + h(i, 8) * 0.8} simple />)}
		{/* le village au loin : maisons, église */}
		{Array.from({length: 14}, (_, i) => <Chaumiere key={i} p={[-120 + i * 18 + h(i, 1) * 8, 5, -118 - h(i, 2) * 26]} i={i} s={1.1 + h(i, 3) * 0.5} />)}
		<Eglise p={[30, 5, -140]} />
		<group position={[0, 5, 0]}><Collines x0={0} z={-380} vert={["#6cc56a", "#5cb85f", "#78c070", "#60bd62"]} /></group>
	</group>);
};

// ================================================================ 6. LE ZOO ET L'ÉLÉPHANT
const Grille: React.FC<{p: V3; l: number; hh?: number; c?: string; rot?: number}> = ({p, l, hh = 2.0, c = "#2f5a3a", rot = 0}) => (<group position={p} rotation={[0, rot, 0]}>
	{Array.from({length: Math.round(l / 0.75) + 1}, (_, i) => <C key={i} p={[-l / 2 + i * l / Math.round(l / 0.75), hh / 2, 0]} r={0.05} h={hh} c={c} n={5} ombre={false} />)}
	{[0.3, hh - 0.2].map((y) => <B key={y} p={[0, y, 0]} s={[l, 0.14, 0.14]} c={c} ombre={false} />)}
	{Array.from({length: Math.round(l / 4) + 1}, (_, i) => <B key={i} p={[-l / 2 + i * l / Math.round(l / 4), (hh + 0.5) / 2, 0]} s={[0.3, hh + 0.5, 0.3]} c="#22232b" />)}
</group>);
const Palmier: React.FC<{p: V3; s?: number; hh?: number; inc?: number}> = ({p, s = 1, hh = 9, inc = 0.1}) => (<group position={p} scale={s}>
	<group rotation={[0, 0, inc]}>
		<C p={[0, hh / 2, 0]} r={0.36} rb={0.58} h={hh} c="#a37548" n={9} />
		{Array.from({length: Math.floor(hh / 0.9)}, (_, i) => <mesh key={i} position={[0, 0.6 + i * 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat("#7a5430", 0.9)}><torusGeometry args={[0.55 - i * 0.02, 0.07, 5, 10]} /></mesh>)}
		<group position={[0, hh, 0]}>
			{Array.from({length: 9}, (_, i) => <group key={i} rotation={[0, i * 0.7, 0]}><S p={[2.9, 0.1, 0]} r={1} c={i % 2 ? "#2f9d44" : "#3ab04f"} s={[3.2, 0.1, 0.8]} rot={[0, 0, -0.18]} /><S p={[6.2, -0.9, 0]} r={1} c={i % 2 ? "#2f9d44" : "#3ab04f"} s={[2.2, 0.1, 0.6]} rot={[0, 0, -0.7]} /></group>)}
			{[[0.5, -0.5, 0.2], [-0.4, -0.6, 0.3], [0.1, -0.7, -0.4]].map(([x, y, z], i) => <S key={i} p={[x, y, z]} r={0.35} c="#6a4326" />)}
		</group>
	</group>
</group>);
const trompe = (() => {const pts: [number, number, number][] = []; let x = 6.4, y = 4.3, ang = -100;
	for (let i = 0; i < 14; i++) {const t = i / 13; pts.push([x, y, 1.0 - 0.6 * t]); const a = rad(ang); x += Math.cos(a) * 0.6; y += Math.sin(a) * 0.6; ang += i < 4 ? 4 : 13;} return pts;})();
const defense = (k: number) => Array.from({length: 9}, (_, i) => {const t = i / 8; return [6.0 + 2.2 * t, 3.4 - 2.0 * t + 1.7 * t * t, k * (0.95 + 0.3 * t), 0.34 - 0.2 * t] as [number, number, number, number];});
export const Elephant: React.FC<{p: V3; rot?: number; s?: number}> = ({p, rot = 0, s = 1}) => (<group position={p} rotation={[0, rad(rot), 0]} scale={s}>
	<S p={[0, 3.6, 0]} r={1} c="#8b95a3" s={[4.6, 2.4, 2.3]} rug={0.95} />
	<S p={[-0.4, 3.9, 0]} r={1} c="#939dab" s={[3.6, 2.0, 2.2]} rug={0.95} />
	{[[2.5, 1.4], [2.5, -1.4], [-2.6, 1.4], [-2.6, -1.4]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
		<C p={[0, 1.4, 0]} r={0.95} rb={0.85} h={2.8} c={i % 2 ? "#858f9d" : "#8b95a3"} n={14} rug={0.95} /><C p={[0, 0.16, 0.05]} r={0.92} h={0.34} c="#7a8492" n={14} rug={0.95} />
		{[-0.45, 0, 0.45].map((d) => <S key={d} p={[0.78, 0.2, d * 0.9]} r={0.2} c="#e8e0cc" s={[0.6, 0.8, 1]} />)}</group>)}
	<S p={[5.0, 4.6, 0]} r={1} c="#8b95a3" s={[2.1, 2.3, 1.9]} rug={0.95} /><S p={[5.2, 5.9, 0]} r={1.2} c="#939dab" s={[1.1, 0.9, 1.4]} rug={0.95} />
	{[1, -1].map((k) => <group key={k}>
		<group position={[3.2, 5.2, k * 2.0]} rotation={[0, k * 0.45, 0]}><S p={[0, 0, 0]} r={1} c="#98a3b2" s={[2.2, 2.5, 0.18]} rug={0.95} /><S p={[0.1, -0.1, k * 0.12]} r={1} c="#d9a9a8" s={[1.7, 2.0, 0.1]} rug={0.95} /></group>
		<S p={[6.0, 5.3, k * 1.55]} r={0.22} c="#ffffff" rug={0.4} /><S p={[6.12, 5.3, k * 1.7]} r={0.12} c="#141018" rug={0.3} /><S p={[6.1, 5.62, k * 1.58]} r={0.25} c="#7a8492" s={[1.3, 0.35, 0.8]} />
		{defense(k).map(([x, y, z, r], i) => <S key={i} p={[x, y, z]} r={r} c="#f6efdc" rug={0.5} />)}</group>)}
	{trompe.map(([x, y, r], i) => <S key={i} p={[x, y, 0]} r={r} c={i % 2 ? "#8b95a3" : "#858f9d"} s={[1, 1, 0.95]} rug={0.95} />)}
	<S p={[trompe[13][0] + 0.2, trompe[13][1] + 0.05, 0]} r={0.28} c="#7a8492" s={[1.2, 0.8, 0.8]} />
	<C p={[-4.5, 3.4, 0]} r={0.12} rb={0.2} h={3.0} c="#7a8492" n={6} rot={[0, 0, 0.18]} /><S p={[-4.8, 1.8, 0]} r={0.3} c="#5a626e" s={[0.8, 1.2, 0.8]} />
	{[[-3, 4.0], [1, 5.9], [-1.4, 1.6], [3.2, 2.2]].map(([x, y], i) => [1, -1].map((k) => <S key={`${i}${k}`} p={[x, y, k * 2.1]} r={0.7} c="#7a8492" s={[1, 0.8, 0.3]} rug={1} />))}
</group>);
const Giraffe: React.FC<{p: V3; rot?: number; s?: number}> = ({p, rot = 0, s = 1}) => (<group position={p} rotation={[0, rad(rot), 0]} scale={s}>
	{[[1.7, 0.6], [1.7, -0.6], [-1.6, 0.6], [-1.6, -0.6]].map(([x, z], i) => <C key={i} p={[x, 2.6, z]} r={0.22} rb={0.17} h={5.2} c="#e8b04a" n={8} />)}
	<S p={[0, 5.9, 0]} r={1} c="#e8b04a" s={[2.7, 1.5, 1.05]} />
	<C p={[3.1, 8.6, 0]} r={0.35} rb={0.6} h={5.6} c="#e8b04a" n={9} rot={[0, 0, -0.42]} />
	<S p={[4.45, 11.3, 0]} r={1} c="#e8b04a" s={[0.9, 0.6, 0.55]} rot={[0, 0, -0.2]} /><S p={[5.1, 11.1, 0]} r={0.35} c="#d9a040" s={[1.0, 0.8, 1.0]} />
	{[-0.2, 0.2].map((z) => <group key={z}><C p={[4.1, 12.0, z]} r={0.05} h={0.6} c="#6a4326" n={5} /><S p={[4.1, 12.4, z]} r={0.1} c="#6a4326" /></group>)}
	{[-1, 1].map((k) => <S key={k} p={[4.2, 11.7, k * 0.5]} r={0.2} c="#e8b04a" s={[1.2, 0.5, 0.6]} />)}
	<C p={[-2.7, 5.3, 0]} r={0.05} h={2.4} c="#6a4326" n={4} rot={[0, 0, 0.2]} />
	{Array.from({length: 26}, (_, i) => {const a = h(i, 1) * 6.28, on = i < 14; return on ? <S key={i} p={[Math.cos(a) * 2.2, 5.9 + Math.sin(a) * 1.0, (h(i, 2) > 0.5 ? 1 : -1) * 0.95]} r={0.32} c="#a5622a" s={[1, 1, 0.2]} />
		: <S key={i} p={[3.0 + (i - 14) * 0.2, 7.2 + (i - 14) * 0.4, (i % 2 ? 1 : -1) * 0.5]} r={0.22} c="#a5622a" s={[1, 1, 0.2]} rot={[0, 0, -0.42]} />;})}
</group>);
const Flamant: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
	<C p={[0, 1.5, 0]} r={0.03} h={3} c="#ff8aa8" n={4} /><S p={[0, 3.3, 0]} r={0.7} c="#ff9ab8" s={[1.2, 0.8, 0.7]} /><C p={[0.6, 4.1, 0]} r={0.05} h={1.4} c="#ff9ab8" n={5} rot={[0, 0, -0.3]} /><S p={[0.95, 4.8, 0]} r={0.2} c="#ff9ab8" /><B p={[1.25, 4.75, 0]} s={[0.4, 0.1, 0.1]} c="#222" ombre={false} />
</group>);
const Kiosque: React.FC<{p: V3}> = ({p}) => (<group position={p}>
	<R p={[0, 2.0, 0]} s={[7, 4.0, 4.4]} c="#f7eed6" a={0.1} /><B p={[0, 2.6, 2.3]} s={[5.4, 1.8, 0.1]} c="#2b2e38" ombre={false} /><R p={[0, 1.35, 2.45]} s={[5.8, 0.25, 0.9]} c="#d9b060" a={0.05} />
	<Auvent p={[0, 4.4, 2.2]} l={7} c1="#ff7a9a" c2="#f7eed6" prof={2.4} />
	<Pancarte p={[0, 4.9, 2.4]} l={5} hh={1.1} lignes={["GLACES"]} fond="#d94f8a" encre="#ffffff" cle="glaces" />
	<C p={[0, 6.4, 0.6]} r={0.5} rb={0} h={1.6} c="#e0a85a" n={10} rot={[Math.PI, 0, 0]} /><S p={[0, 7.4, 0.6]} r={0.6} c="#ff9ac0" /><S p={[0, 8.0, 0.6]} r={0.45} c="#f7eed6" />
</group>);
export const Zoo: React.FC<{elephantPos?: V3; elephantY?: number; elephantRot?: number}> = ({elephantPos = [ZOO_X + 6, 0, -8], elephantY = 0, elephantRot = 0}) => {
	const x0 = ZOO_X;
	return (<group>
		<Jour cible={[x0, 0, -6]} ciel={["#4f9df2", "#93cbff", "#dff1ff"]} force={2.0} brume={["#d3e8f6", 220, 760]} zone={100} />
		<Sol p={[x0, 0, -150]} s={[1300, 700]} c="#6cc56a" /><Sol p={[x0, 0, 150]} s={[1300, 220]} c="#78cc6a" />
		{Array.from({length: 18}, (_, i) => <Sol key={i} p={[x0 - 240 + i * 28, 0.015, -70 - (i % 3) * 30]} s={[18, 40]} c={i % 2 ? "#62bb60" : "#76ca6e"} />)}
		{/* enclos : sable, bassin, rochers, mur de roche au fond */}
		<Sol p={[x0, 0.03, -16]} s={[88, 40]} c="#e0c58a" />{Array.from({length: 24}, (_, i) => <Sol key={i} p={[x0 - 36 + (i % 8) * 10 + h(i, 1) * 4, 0.05, -4 - Math.floor(i / 8) * 12 - h(i, 2) * 4]} s={[5 + h(i, 3) * 6, 2 + h(i, 4) * 4]} c={["#d4b678", "#e8d29c", "#c9a968"][i % 3]} rot={h(i, 5)} />)}
		<C p={[x0 - 24, 0.12, -14]} r={8.5} h={0.25} c="#4aa8ee" n={32} rug={0.12} ombre={false} /><C p={[x0 - 24, 0.2, -14]} r={9.6} rb={9.6} h={0.1} c="#9a8a6a" n={32} />
		{Array.from({length: 18}, (_, i) => <Roche key={i} p={[x0 - 24 + Math.cos(i * 0.35) * 9.5, 0.6, -14 + Math.sin(i * 0.35) * 9.5]} s={[1.4 + h(i, 1) * 1.1, 0.9 + h(i, 2) * 0.8, 1.2 + h(i, 3) * 0.9]} c={["#8f8a80", "#a49a88", "#7d7a74"][i % 3]} rot={[h(i, 4), h(i, 5) * 3, 0]} />)}
		{Array.from({length: 16}, (_, i) => <Roche key={i} p={[x0 - 48 + i * 6.6 + h(i, 1) * 2, 3 + h(i, 2) * 3, -35 - h(i, 3) * 4]} s={[5 + h(i, 4) * 5, 5 + h(i, 5) * 6, 4 + h(i, 6) * 3]} c={["#8f8a80", "#a49a88", "#7d7a74", "#9a9084"][i % 4]} rot={[h(i, 7) * 0.4, h(i, 8) * 3, 0]} />)}
		{[[32, -26, 5.2, 4], [38, -18, 3.4, 2.6], [28, -14, 2.4, 1.8], [-6, -25, 3.6, 2.4]].map(([x, z, a, b], i) => <Roche key={i} p={[x0 + (x as number), b as number * 0.7, z as number]} s={[a as number, b as number, (a as number) * 0.8]} c={["#8f8a80", "#a49a88"][i % 2]} rot={[0.2, i, 0]} />)}
		{[[-38, -22, 1.1], [-12, -27, 1.3], [20, -28, 1.2], [42, -12, 1.0], [-44, -6, 0.9], [-30, -30, 1.15]].map(([x, z, s], i) => <Palmier key={i} p={[x0 + (x as number), 0, z as number]} s={s as number} hh={8 + h(i, 1) * 3} inc={(h(i, 2) - 0.5) * 0.3} />)}
		{/* l'éléphant */}
		<Elephant p={[elephantPos[0], elephantPos[1] + elephantY, elephantPos[2]]} rot={elephantRot} />
		<S p={[elephantPos[0] + 1, 0.02, elephantPos[2] + 4.6]} r={1} c="#c9a968" s={[8, 0.02, 3]} />
		{/* clôture de l'enclos, muret, barrière des visiteurs */}
		<Grille p={[x0, 0, 4]} l={88} /><R p={[x0, 0.25, 4.5]} s={[88, 0.5, 0.8]} c="#9a9aa4" a={0.08} />
		{Array.from({length: 23}, (_, i) => <C key={i} p={[x0 - 44 + i * 4, 0.8, 9.4]} r={0.16} h={1.6} c="#6a4326" n={6} />)}
		<B p={[x0, 1.5, 9.4]} s={[88, 0.22, 0.3]} c="#8a5430" /><B p={[x0, 0.95, 9.4]} s={[88, 0.2, 0.2]} c="#8a5430" />
		<Grille p={[x0 - 44, 0, -16]} l={40} rot={Math.PI / 2} /><Grille p={[x0 + 44, 0, -16]} l={40} rot={Math.PI / 2} />
		<C p={[x0 - 10, 2.1, 7.7]} r={0.14} h={4.2} c="#6a4326" n={6} /><C p={[x0 - 17, 2.1, 7.7]} r={0.14} h={4.2} c="#6a4326" n={6} /><Pancarte p={[x0 - 13.5, 3.5, 7.8]} l={6.4} hh={3.2} lignes={["ÉLÉPHANT", "D'AFRIQUE", "Loxodonta africana"]} fond="#2f5a3a" encre="#ffffff" cle="zoo-sign" />
		{/* camion de transport, ouvert à l'arrière (portes rabattues, rampe, paille) */}
		<group position={[x0 - 30, 0, -12]} rotation={[0, rad(-28), 0]}>
			<B p={[1.5, 1.65, 0]} s={[18, 0.7, 4.4]} c="#2b2e38" />
			<B p={[2, 2.45, 0]} s={[12.2, 0.3, 5.2]} c="#8a8f9a" /><B p={[2, 2.8, 0]} s={[11.4, 0.5, 4.6]} c="#e0c060" ombre={false} />
			<B p={[2, 5.2, -2.62]} s={[12.2, 5.4, 0.25]} c="#f4f1ea" /><B p={[2, 5.2, 2.62]} s={[12.2, 5.4, 0.25]} c="#f4f1ea" /><B p={[2, 7.95, 0]} s={[12.2, 0.3, 5.4]} c="#e8e2d2" />
			<B p={[-3.95, 5.2, 0]} s={[0.3, 5.4, 5.0]} c="#c9a56a" /><B p={[1.5, 5.2, -2.46]} s={[11.2, 5.0, 0.06]} c="#8a6a3a" ombre={false} /><B p={[1.5, 5.2, 2.46]} s={[11.2, 5.0, 0.06]} c="#8a6a3a" ombre={false} />
			{[-3, -1.8].map((x, i) => <R key={i} p={[x, 3.7, i ? 1.4 : -1.2]} s={[1.5, 1.4, 1.6]} c="#d9b050" a={0.08} />)}
			{[-1, 1].map((k) => <group key={k} position={[8.2, 5.2, k * 2.75]} rotation={[0, rad(k * -100), 0]}><B p={[0, 0, k * -1.3]} s={[0.16, 5.2, 2.6]} c="#e8e2d2" /><B p={[0.1, 0, k * -1.3]} s={[0.08, 4.6, 2.2]} c="#c9d2de" ombre={false} /></group>)}
			<B p={[11.2, 1.15, 0]} s={[6.4, 0.22, 4.0]} c="#8a8f9a" rot={[0, 0, -0.38]} />{Array.from({length: 7}, (_, i) => <B key={i} p={[8.9 + i * 0.85, 2.3 - i * 0.32, 0]} s={[0.12, 0.14, 3.8]} c="#4a4e5a" rot={[0, 0, -0.38]} ombre={false} />)}
			{[-1, 1].map((k) => <Pancarte key={k} p={[2.0, 5.5, k * 2.78]} l={8.6} hh={1.9} lignes={["TRANSPORT", "D'ANIMAUX"]} fond="#2f6fb8" encre="#ffffff" cle="transp" rot={[0, k > 0 ? 0 : 180, 0]} />)}
			<R p={[-7.2, 3.6, 0]} s={[4.6, 4.9, 4.8]} c="#2f6fb8" a={0.4} r={0.45} /><B p={[-9.52, 4.6, 0]} s={[0.1, 2.0, 4.1]} c="#8fd0f2" r={0.15} ombre={false} />
			{[-1, 1].map((k) => <group key={k}><B p={[-7.4, 4.6, k * 2.43]} s={[2.5, 1.7, 0.08]} c="#8fd0f2" r={0.15} ombre={false} /><S p={[-9.55, 2.5, k * 1.7]} r={0.35} c="#fff6c8" e={0.8} ombre={false} /></group>)}
			<R p={[-9.6, 1.2, 0]} s={[0.7, 0.7, 5.0]} c="#3a4152" a={0.2} />
			{[-7.0, 1.6, 5.2].map((x) => [-1, 1].map((k) => <group key={`${x}${k}`} position={[x, 1.25, k * 2.15]} rotation={[Math.PI / 2, 0, 0]}><C p={[0, 0, 0]} r={1.25} h={0.95} c="#22232b" n={20} /><C p={[0, k * 0.49, 0]} r={0.66} h={0.06} c="#d9dce6" n={12} /></group>))}
		</group>
		{/* au fond : l'enclos des girafes, les flamants, arbres */}
		<Grille p={[x0 + 10, 0, -64]} l={70} /><Sol p={[x0 + 10, 0.03, -78]} s={[70, 28]} c="#d9c080" />
		<Giraffe p={[x0 + 2, 0, -72]} s={1.0} rot={10} /><Giraffe p={[x0 + 22, 0, -70]} s={0.85} rot={170} /><Giraffe p={[x0 + 34, 0, -76]} s={0.7} rot={-20} />
		<Sol p={[x0 - 64, 0.04, -48]} s={[30, 20]} c="#4aa8ee" r={0.2} />{Array.from({length: 9}, (_, i) => <Flamant key={i} p={[x0 - 72 + (i % 5) * 3.4 + h(i, 1), 0.1, -52 + Math.floor(i / 5) * 3 + h(i, 2)]} s={0.9 + h(i, 3) * 0.3} />)}
		{Array.from({length: 44}, (_, i) => <Arbre key={i} p={[x0 - 330 + i * 15 + h(i, 4) * 6, 0, -110 - h(i, 5) * 40]} s={1.4 + h(i, 6) * 0.9} simple={i % 2 === 0} rond={i % 3 === 0} />)}
		{[-70, 70, 96].map((x, i) => <Arbre key={x} p={[x0 + x, 0, -30 - i * 4]} s={1.6} rond />)}
		{/* allée des visiteurs : gravier, bordures, mobilier, ballons, kiosque */}
		<Sol p={[x0, 0.04, 17]} s={[300, 14]} c="#d9cdb0" />{Array.from({length: 30}, (_, i) => <Sol key={i} p={[x0 - 140 + i * 10, 0.05, 17]} s={[0.3, 13]} c="#c9bd9c" />)}
		<R p={[x0, 0.2, 10.3]} s={[300, 0.4, 0.5]} c="#b9b3a4" a={0.05} /><R p={[x0, 0.2, 23.7]} s={[300, 0.4, 0.5]} c="#b9b3a4" a={0.05} />
		<Kiosque p={[x0 + 38, 0, 29]} />
		{[-28, 2, 24, 52].map((x) => <Lampadaire key={x} p={[x0 + x, 0, 24.6]} rot={Math.PI} />)}
		<BancP p={[x0 + 14, 0, 24.4]} rot={Math.PI} /><BancP p={[x0 - 40, 0, 24.4]} rot={Math.PI} /><Poubelle p={[x0 + 18.4, 0, 24.4]} /><Poubelle p={[x0 - 8, 0, 24.4]} />
		{[[30, 12.5, "#e8343a"], [31.2, 13.4, "#2f8fe0"], [29.2, 13.0, "#ffd23a"]].map(([x, y, c], i) => <group key={i}><S p={[x0 + (x as number), y as number, 14]} r={0.9} c={c as string} s={[1, 1.15, 1]} rug={0.3} /><C p={[x0 + (x as number) - (i - 1) * 0.3, (y as number) / 2 - 0.9, 14]} r={0.012} h={(y as number) - 1.6} c="#ffffff" n={3} /></group>)}
		{Array.from({length: 20}, (_, i) => <Arbre key={i} p={[x0 - 150 + i * 16 + h(i, 1) * 5, 0, 38 + h(i, 2) * 8]} s={1.1 + h(i, 3) * 0.5} rond={i % 2 === 0} />)}
		<Collines x0={x0} z={-440} />
	</group>);
};

// ================================================================ banc d'essai : deux cadrages par décor
const PEAU = "#ffe0c2";
const CROISES: Pose = {brasDevant: [-22, 84], brasFond: [22, -84]}, HANCHES: Pose = {brasDevant: [-42, 58], brasFond: [40, -50]};
const A = (nom: string, base: Tenue & {s: number}, pos: V3, tour: number, gauche: boolean, yeux: Yeux, bouche: Bouche, pose?: Pose): Acteur => ({nom, ...base, peau: base.peau ?? PEAU, pos, tour, gauche, yeux, bouche, pose});
const groupe = (x0: number, y: number, z: number, t: number): Acteur[] => [
	A("a", ENZO2, [x0 - 3.2, y, z + 0.3], 0.3, false, "colere", "dents", CROISES), A("b", TOI2, [x0 - 0.4, y, z], 0.2, false, "surpris", "o", {...HANCHES, tete: Math.sin(t * 2) * 2}),
	A("c", LINA2, [x0 + 2.2, y, z + 0.6], 0.3, true, "content", "sourire"), A("d", PAPY2, [x0 + 4.6, y, z - 0.2], 0.4, true, "blase", "ligne", CROISES),
];
const cadre = (c: Omit<PlanEssai, "decor"> & {decor: PlanEssai["decor"]}): PlanEssai => c;
export const PLANS_AILLEURS: PlanEssai[] = [
	cadre({cam: {pos: [SKI_X + 3, 7, 46], vise: [SKI_X + 1, 9, -20], fov: 36, avance: 0.04}, decor: () => <StationDeSki />,
		acteurs: (t) => [A("a", eleve(3), [SKI_X - 10, 0, 19], 0.3, false, "content", "sourire"), A("b", TOI2, [SKI_X - 6, 0, 20.5], 0.3, false, "surpris", "o"), A("c", LINA2, [SKI_X - 2.4, 0, 18.5], 0.2, true, "content", "sourire"),
			A("d", ENZO2, [SKI_X + 1.8, 0, 19.8], 0.3, true, "colere", "dents", CROISES), A("e", eleve(6), [SKI_X + 6, 0, 18.2], 0.3, true, "ouvert", "sourire", {brasDevant: [-150 + Math.sin(t * 6) * 12, -168]})]}),
	cadre({cam: {pos: [SKI_X - 6, 2.6, 12], vise: [SKI_X - 2, 5.2, -12], fov: 40, avance: 0.04}, decor: () => <StationDeSki />,
		acteurs: (t) => [A("a", LINA2, [SKI_X - 6.4, 0, -2.6], 0.3, false, "content", "sourire"), A("b", TOI2, [SKI_X - 3.6, 0, -1.2], 0.2, false, "surpris", "o", {...HANCHES, tete: Math.sin(t * 2) * 2}),
			A("c", ENZO2, [SKI_X - 0.6, 0, -2.4], 0.25, true, "colere", "dents", CROISES), A("d", MAMAN2, [SKI_X + 2.6, 0, -3.6], 0.3, true, "ouvert", "sourire"), A("e", PAPY2, [SKI_X + 5.4, 0, -2.6], 0.4, true, "blase", "ligne")]}),
	cadre({cam: {pos: [ROUTE_X + 8, 5, 68], vise: [ROUTE_X + 8, 17, -10], fov: 40, avance: 0.04}, decor: () => <RouteCoulee coulee={1} />,
		acteurs: () => [A("a", TOI2, [ROUTE_X - 30, 0, 7.2], 0.9, false, "surpris", "o"), A("b", ENZO2, [ROUTE_X - 27.8, 0, 8.4], 0.9, false, "colere", "dents", CROISES), A("c", LINA2, [ROUTE_X - 32.2, 0, 8.8], 0.9, false, "triste", "triste")]}),
	cadre({cam: {pos: [ROUTE_X - 42, 2.6, 17], vise: [ROUTE_X - 12, 4.4, 5], fov: 40, avance: 0.04}, decor: () => <RouteCoulee coulee={1} />,
		acteurs: (t) => [A("a", TOI2, [ROUTE_X - 31, 0, 8.6], 0.85, false, "surpris", "o", {...HANCHES}), A("b", ENZO2, [ROUTE_X - 28.2, 0, 9.6], 0.85, false, "colere", "dents", CROISES), A("c", LINA2, [ROUTE_X - 33.6, 0, 9.4], 0.85, false, "triste", "triste"),
			A("d", PAPY2, [ROUTE_X - 25.4, 0, 8.4], 0.9, false, "blase", "ligne", {brasDevant: [-150 + Math.sin(t * 5) * 8, -170]})]}),
	cadre({cam: {pos: [SALON_X + 2, 3.6, 31], vise: [SALON_X - 1, 6, -8], fov: 38, avance: 0.03}, decor: () => <SalonChalet />,
		acteurs: () => [A("a", LINA2, [SALON_X - 14.5, 0, 9.5], 0.3, false, "content", "sourire"), A("b", TOI2, [SALON_X - 11, 0, 10.5], 0.2, false, "surpris", "o", HANCHES), A("c", ENZO2, [SALON_X - 6.8, 0, 10], 0.3, true, "colere", "dents", CROISES),
			A("d", PAPY2, [SALON_X + 1.2, 0, 12.4], 0.4, true, "blase", "ligne"), A("e", eleve(4), [SALON_X + 9, 0, 11.5], 0.3, true, "ouvert", "sourire")]}),
	cadre({cam: {pos: [SALON_X + 5, 2.4, 17], vise: [SALON_X + 5, 4.0, -6], fov: 38, avance: 0.03}, decor: () => <SalonChalet />,
		acteurs: (t) => [A("a", LINA2, [SALON_X + 4.2, 0, 4.2], 0.25, true, "content", "sourire"), A("b", TOI2, [SALON_X + 7.2, 0, 3.6], 0.25, false, "surpris", "o", {...HANCHES, tete: Math.sin(t * 2) * 2}), A("c", ENZO2, [SALON_X + 11.2, 0, 4.6], 0.3, false, "colere", "dents", CROISES),
			A("d", PAPY2, [SALON_X + 1.4, 0, 5.6], 0.4, true, "blase", "ligne")]}),
	cadre({cam: {pos: [PICHON_X + 6, 6, 60], vise: [PICHON_X, 18, 0], fov: 44, avance: 0.03}, decor: () => <ImmeublePichon />,
		acteurs: () => [A("a", TOI2, [PICHON_X + 3, 0.3, 5], 0.2, false, "surpris", "o"), A("b", LINA2, [PICHON_X + 5.2, 0.3, 5.4], 0.3, true, "content", "sourire"), A("c", ENZO2, [PICHON_X + 7.4, 0.3, 4.8], 0.3, true, "colere", "dents", CROISES)]}),
	cadre({cam: {pos: [PICHON_X + 9, 2.6, 17], vise: [PICHON_X + 4, 4.2, 0], fov: 40, avance: 0.03}, decor: () => <ImmeublePichon />,
		acteurs: (t) => [A("a", LINA2, [PICHON_X + 0.4, 0.3, 4.6], 0.3, false, "content", "sourire"), A("b", TOI2, [PICHON_X + 3, 0.3, 4.0], 0.2, false, "surpris", "o", {...HANCHES, tete: Math.sin(t * 2) * 2}), A("c", ENZO2, [PICHON_X + 6.0, 0.3, 4.6], 0.3, true, "colere", "dents", CROISES), A("d", PAPY2, [PICHON_X + 8.6, 0.3, 4.2], 0.4, true, "blase", "ligne")]}),
	cadre({cam: {pos: [PONT_X + 10, 8, 46], vise: [PONT_X - 2, 4.5, 0], fov: 34, avance: 0.03}, decor: () => <PontRiviere />,
		acteurs: () => [A("a", TOI2, [PONT_X - 5, 5.1, 0.6], 0.5, false, "surpris", "o"), A("b", LINA2, [PONT_X - 3, 5.1, 1.2], 0.5, false, "content", "sourire"), A("c", ENZO2, [PONT_X - 0.6, 5.1, 0.4], 0.5, true, "colere", "dents", CROISES)]}),
	cadre({cam: {pos: [PONT_X + 27, 7.0, 13], vise: [PONT_X + 20, 7.4, 0], fov: 38, avance: 0.03}, decor: () => <PontRiviere />,
		acteurs: (t) => [A("a", LINA2, [PONT_X + 22.4, 5.1, 1.6], 0.8, true, "triste", "triste"), A("b", TOI2, [PONT_X + 24.8, 5.1, 1.0], 0.75, true, "surpris", "o", {...HANCHES, tete: Math.sin(t * 2) * 2}), A("c", ENZO2, [PONT_X + 27.4, 5.1, 1.8], 0.8, true, "colere", "dents", CROISES)]}),
	cadre({cam: {pos: [PONT_X + 10, 9, 46], vise: [PONT_X - 2, 4.5, 0], fov: 34, avance: 0.03}, decor: () => <PontRiviere retourne />,
		acteurs: () => [A("a", TOI2, [PONT_X + 24, 5.1, 6], 0.5, true, "surpris", "o"), A("b", LINA2, [PONT_X + 26, 5.1, 6.4], 0.5, true, "content", "sourire")]}),
	cadre({cam: {pos: [ZOO_X + 8, 5, 29], vise: [ZOO_X + 6, 4.5, -10], fov: 34, avance: 0.03}, decor: () => <Zoo />,
		acteurs: () => [A("a", LINA2, [ZOO_X - 0.4, 0, 13.6], 0.3, false, "content", "sourire"), A("b", TOI2, [ZOO_X + 2.2, 0, 14.6], 0.3, false, "surpris", "o"), A("c", ENZO2, [ZOO_X + 3.4, 0, 13.8], 0.3, false, "colere", "dents", CROISES), A("d", eleve(5), [ZOO_X + 6.2, 0, 14.8], 0.3, true, "ouvert", "sourire"), A("e", PAPY2, [ZOO_X + 9.2, 0, 13.9], 0.4, true, "blase", "ligne")]}),
	cadre({cam: {pos: [ZOO_X + 1, 2.2, 21], vise: [ZOO_X + 6, 4.0, -6], fov: 38, avance: 0.03}, decor: () => <Zoo />,
		acteurs: (t) => [A("a", LINA2, [ZOO_X - 2.8, 0, 11.8], 0.4, false, "content", "sourire"), A("b", TOI2, [ZOO_X - 0.4, 0, 12.4], 0.3, false, "surpris", "o", {...HANCHES, tete: Math.sin(t * 2) * 2}), A("c", ENZO2, [ZOO_X + 1.9, 0, 11.8], 0.4, false, "colere", "dents", CROISES)]}),
	cadre({cam: {pos: [PICHON_X + 14, 3.2, 40], vise: [PICHON_X - 4, 3.5, 10], fov: 36, avance: 0.03}, decor: () => <><ImmeublePichon piano={false} /><CamionPoubelle p={[PICHON_X - 6, 0, 16.5]} /></>,
		acteurs: () => [A("a", TOI2, [PICHON_X + 8, 0.3, 4.6], 0.4, true, "surpris", "o"), A("b", LINA2, [PICHON_X + 10.2, 0.3, 5.0], 0.4, true, "content", "sourire")]}),
	cadre({cam: {pos: [PICHON_X - 22, 2.2, 28], vise: [PICHON_X - 8, 3.4, 15], fov: 38, avance: 0.03}, decor: () => <><ImmeublePichon piano={false} /><CamionPoubelle p={[PICHON_X - 6, 0, 16.5]} /></>,
		acteurs: () => [A("a", ENZO2, [PICHON_X - 16, 0, 22], 0.6, false, "colere", "dents", CROISES), A("b", TOI2, [PICHON_X - 13.2, 0, 23], 0.5, false, "surpris", "o")]}),
];
export const EssaiAilleurs: React.FC = () => <ImageEssai plan={PLANS_AILLEURS[useCurrentFrame()]} t={1.3} />;
