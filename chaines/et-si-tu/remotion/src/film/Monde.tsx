// LE MONDE (15/12/2026) — un vrai quartier, à l'échelle des personnages, à la place des décors vides du premier jet.
// ÉCHELLE : un personnage mesure 3,1 unités (PX = 168 dans Scene.tsx), donc 1 unité ≈ 55 cm.
//   porte 4 × 1,9 · étage 5,6 · maison à étage 11 + toit · arbre 10 à 14 · lampadaire 9 · bus 21 × 6,3 × 5,2 · voiture 8,5 × 3.
// REPÈRE : la rue court le long de x. Vers −z (le fond) : trottoir, puis jardins et maisons, puis 2ᵉ rang, arbres, collines.
//   z = 26…21 trottoir du premier plan · 20…4 chaussée (axe z = 12) · 4…−1 trottoir du fond · < −1 terrains.
//   Le collège est à x = COLLEGE_X (200) : parvis dallé, grilles, bâtiment à trois niveaux. La rue des maisons va de x = −150 à 130.
import React from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {mat} from "../moteur/Perso";
import {rbox} from "../moteur/Ville";
import {Plaque, affiche} from "../moteur/Lieux";
import {toile} from "../moteur/Textures";

export type V3 = [number, number, number];
export const COLLEGE_X = 200;
const rad = THREE.MathUtils.degToRad;
/** Boîte simple. */
const B: React.FC<{p: V3; s: V3; c: string; r?: number; rot?: V3; ombre?: boolean; e?: number}> = ({p, s, c, r = 0.9, rot, ombre = true, e = 0}) =>
	<mesh position={p} rotation={rot} material={mat(c, r, e)} castShadow={ombre} receiveShadow><boxGeometry args={s} /></mesh>;
/** Boîte à arêtes adoucies. */
const R: React.FC<{p: V3; s: V3; c: string; a?: number; r?: number; rot?: V3}> = ({p, s, c, a = 0.15, r = 0.85, rot}) =>
	<mesh position={p} rotation={rot} geometry={rbox(s[0], s[1], s[2], a)} material={mat(c, r)} castShadow receiveShadow />;
const C: React.FC<{p: V3; r: number; h: number; c: string; rb?: number; rot?: V3; n?: number; rug?: number}> = ({p, r, h, c, rb, rot, n = 14, rug = 0.8}) =>
	<mesh position={p} rotation={rot} material={mat(c, rug)} castShadow receiveShadow><cylinderGeometry args={[r, rb ?? r, h, n]} /></mesh>;
const S: React.FC<{p: V3; r: number; c: string; s?: V3; rug?: number}> = ({p, r, c, s, rug = 1}) =>
	<mesh position={p} scale={s} material={mat(c, rug)} castShadow receiveShadow><sphereGeometry args={[r, 18, 12]} /></mesh>;
const Sol: React.FC<{p: V3; s: [number, number]; c: string; rot?: number}> = ({p, s, c, rot = 0}) =>
	<mesh position={p} rotation={[-Math.PI / 2, 0, rot]} material={mat(c, 1)} receiveShadow><planeGeometry args={s} /></mesh>;
/** Nombre pseudo-aléatoire stable (0…1) à partir d'un entier. */
const h = (i: number, k = 1) => {const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x);};

// ---------------------------------------------------------------- ciel, soleil, nuages, lointains
const cielT = () => toile("ciel-monde", 8, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#4f9df2"); d.addColorStop(0.55, "#93cbff"); d.addColorStop(1, "#dff1ff");
	g.fillStyle = d; g.fillRect(0, 0, 8, 256);
});
export const Soleil: React.FC<{cible: V3}> = ({cible}) => {
	const {scene} = useThree();
	scene.background = cielT(); scene.fog = null;
	const soleil = React.useMemo(() => {
		const d = new THREE.DirectionalLight("#fff4dc", 2.0);
		d.position.set(cible[0] - 40, 60, cible[2] + 46); d.target.position.set(...cible);
		d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const c = d.shadow.camera as THREE.OrthographicCamera; c.left = -90; c.right = 90; c.top = 80; c.bottom = -80; c.near = 1; c.far = 260;
		d.shadow.bias = -0.0004; d.shadow.normalBias = 0.05; d.shadow.radius = 4;
		return d;
	}, [cible[0], cible[2]]);
	return (<><primitive object={soleil} /><primitive object={soleil.target} /><hemisphereLight args={["#eaf4ff", "#9fd08a", 1.25]} /></>);
};
const Nuage: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
	{[[0, 0, 9], [9, -1, 7], [-9, -1.5, 7.5], [17, -2.5, 5], [-17, -3, 5], [4, 4, 6], [-5, 3.5, 5.5]].map(([x, y, r], i) =>
		<mesh key={i} position={[x, y, 0]} scale={[1.25, 0.7, 0.5]}><sphereGeometry args={[r, 16, 10]} /><meshBasicMaterial color={i > 4 ? "#ffffff" : "#f4f9ff"} /></mesh>)}
</group>);
const Lointains: React.FC<{x0: number}> = ({x0}) => (<>
	{[[-230, -420, 170, "#6cc56a"], [-60, -470, 210, "#5cb85f"], [140, -430, 180, "#72cb6e"], [330, -460, 200, "#60bd62"], [520, -430, 170, "#6cc56a"], [-420, -440, 190, "#64c065"]].map(([x, z, r, c], i) =>
		<mesh key={i} position={[x0 + (x as number), -(r as number) * 0.64, z as number]} scale={[1.8, 1, 1]} material={mat(c as string, 1)}><sphereGeometry args={[r as number, 40, 20]} /></mesh>)}
	{[[-260, 62, -300, 1.5], [-90, 84, -340, 2.1], [90, 58, -310, 1.3], [250, 92, -350, 1.9], [420, 66, -320, 1.5], [-420, 78, -330, 1.7], [10, 118, -380, 1.2], [170, 128, -360, 1.0], [-180, 122, -370, 1.4]].map(([x, y, z, s], i) => <Nuage key={i} p={[x0 + x, y, z]} s={s} />)}
	{/* rideau d'arbres et de toits au loin : c'est lui qui remplit l'horizon */}
	{Array.from({length: 44}, (_, i) => <Arbre key={i} p={[x0 - 330 + i * 15 + h(i) * 6, 0, -118 - h(i, 2) * 26]} s={1.2 + h(i, 3) * 0.7} simple />)}
	{Array.from({length: 16}, (_, i) => <MaisonLoin key={i} p={[x0 - 310 + i * 41 + h(i, 5) * 10, 0, -92 - h(i, 6) * 12]} i={i} />)}
</>);

// ---------------------------------------------------------------- végétation
const VERTS = ["#3f9f3a", "#2f8f36", "#4db045", "#379a3c"];
export const Arbre: React.FC<{p: V3; s?: number; simple?: boolean; rond?: boolean}> = ({p, s = 1, simple, rond}) => (<group position={p} scale={s}>
	<C p={[0, 3, 0]} r={0.3} rb={0.46} h={6} c="#7a4a2a" n={8} />
	{(simple ? [[0, 8, 0, 3.2], [2, 7, 0.5, 2.3], [-2.1, 7.1, -0.4, 2.4]] : rond ? [[0, 8.2, 0, 3.6], [1.6, 9.6, 0.6, 2.2], [-1.8, 9.2, -0.5, 2.3], [0.2, 6.6, 1.6, 2.2]]
		: [[0, 7.6, 0, 2.6], [2.4, 6.9, 0.4, 1.9], [-2.3, 7.0, -0.3, 2.0], [0.6, 9.6, -0.2, 1.9], [-1.3, 8.9, 0.9, 1.7], [1.8, 8.6, -1.0, 1.7], [-0.4, 6.3, 1.4, 1.6], [3.5, 8.0, -0.4, 1.3], [-3.4, 7.9, 0.3, 1.3]])
		.map(([x, y, z, r], i) => <S key={i} p={[x, y, z]} r={r} s={[1.15, 0.84, 1.1]} c={VERTS[i % 4]} />)}
</group>);
export const Buisson: React.FC<{p: V3; s?: number; fleurs?: string}> = ({p, s = 1, fleurs}) => (<group position={p} scale={s}>
	{[[0, 0.9, 0, 1.2], [1.2, 0.7, 0.2, 0.95], [-1.1, 0.75, -0.1, 1.0], [0.3, 1.5, -0.2, 0.8]].map(([x, y, z, r], i) => <S key={i} p={[x, y, z]} r={r} c={VERTS[(i + 1) % 4]} />)}
	{fleurs && [[0.5, 1.9, 0.5], [-0.8, 1.5, 0.7], [1.5, 1.2, 0.8], [-0.2, 1.0, 1.1], [0.9, 0.8, 1.0]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.2, 8, 6]} /><meshBasicMaterial color={fleurs} /></mesh>)}
</group>);
/** Haie taillée, le long de x. */
export const Haie: React.FC<{p: V3; l: number; rot?: number; hh?: number}> = ({p, l, rot = 0, hh = 2}) => (<group position={p} rotation={[0, rot, 0]}>
	<R p={[0, hh / 2, 0]} s={[l, hh, 1.5]} c="#3c9a3a" a={0.5} r={1} />
	{Array.from({length: Math.round(l / 2.4)}, (_, i) => <S key={i} p={[-l / 2 + 1.2 + i * 2.4, hh - 0.1, 0]} r={0.95} c={VERTS[i % 4]} s={[1.2, 0.6, 0.9]} />)}
</group>);
const Massif: React.FC<{p: V3; l: number; n?: number}> = ({p, l, n = Math.round(l * 1.1)}) => (<group position={p}>
	<R p={[0, 0.2, 0]} s={[l, 0.4, 1.6]} c="#7a5236" a={0.15} />
	{Array.from({length: n}, (_, i) => {const x = -l / 2 + 0.8 + i * ((l - 1.6) / (n - 1));
		return <group key={i} position={[x, 0.4, h(i, 9) * 0.6 - 0.3]}><S p={[0, 0.3, 0]} r={0.5} c={VERTS[i % 4]} s={[1.2, 0.7, 1]} />
			{[[0, 0.75, 0.1], [0.32, 0.6, 0.25], [-0.3, 0.62, 0.2]].map(([fx, fy, fz], j) => <mesh key={j} position={[fx, fy, fz]}><sphereGeometry args={[0.17, 8, 6]} /><meshBasicMaterial color={["#ff5c8a", "#ffd23a", "#ffffff", "#ff8a2a", "#b06cff"][(i + j) % 5]} /></mesh>)}</group>;})}
</group>);

// ---------------------------------------------------------------- maisons
const MURS = ["#f6e3b4", "#f3c9b0", "#dfe9f2", "#f1ecdd", "#f7d9a0", "#e3d2ec", "#d5ecd9", "#f5cfc4"];
const TOITS = ["#d9623a", "#b9523a", "#7d6f8c", "#c8553d", "#8a5a44"];
const VOLETS = ["#2f6fb8", "#3f8f5a", "#b8443a", "#4b5aa8", "#2f8f96", "#8a4f2a"];
const toits = new Map<string, THREE.BufferGeometry>();
const pignon = (l: number, hh: number, p: number) => {
	const k = `${l}-${hh}-${p}`;
	let g = toits.get(k);
	if (!g) {g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-l / 2, 0), new THREE.Vector2(l / 2, 0), new THREE.Vector2(0, hh)]), {depth: p, bevelEnabled: false}); toits.set(k, g);}
	return g;
};
const Fenetre: React.FC<{p: V3; l?: number; hh?: number; volets?: string; rideau?: string; jardiniere?: boolean}> = ({p, l = 2.2, hh = 2.8, volets, rideau = "#ffffff", jardiniere}) => (<group position={p}>
	<B p={[0, 0, 0.02]} s={[l + 0.5, hh + 0.5, 0.2]} c="#fbf7ee" ombre={false} />
	<B p={[0, 0, 0.1]} s={[l, hh, 0.14]} c="#6fb4e8" r={0.25} ombre={false} />
	<B p={[0, 0, 0.27]} s={[0.14, hh, 0.06]} c="#fbf7ee" ombre={false} /><B p={[0, 0.2, 0.27]} s={[l, 0.14, 0.06]} c="#fbf7ee" ombre={false} />
	<B p={[-l / 2 + 0.36, 0.2, 0.2]} s={[0.56, hh - 0.2, 0.03]} c={rideau} ombre={false} /><B p={[l / 2 - 0.36, 0.2, 0.2]} s={[0.56, hh - 0.2, 0.03]} c={rideau} ombre={false} />
	<B p={[0, -hh / 2 - 0.3, 0.2]} s={[l + 0.8, 0.22, 0.5]} c="#e8e2d2" />
	{volets && [-1, 1].map((c) => <group key={c} position={[c * (l / 2 + 0.72), 0, 0.12]}><B p={[0, 0, 0]} s={[1.0, hh + 0.3, 0.14]} c={volets} />
		{[-0.8, -0.3, 0.2, 0.7].map((y) => <B key={y} p={[0, y * (hh / 2), 0.08]} s={[0.8, 0.08, 0.04]} c="#00000022" ombre={false} />)}</group>)}
	{jardiniere && <group position={[0, -hh / 2 - 0.05, 0.5]}><R p={[0, 0, 0]} s={[l + 0.3, 0.5, 0.6]} c="#b0603a" a={0.1} />
		{Array.from({length: 5}, (_, i) => <mesh key={i} position={[-l / 2 + 0.3 + i * (l - 0.6) / 4, 0.45, 0]}><sphereGeometry args={[0.24, 8, 6]} /><meshBasicMaterial color={["#ff5c8a", "#ffd23a", "#ff8a2a"][i % 3]} /></mesh>)}</group>}
</group>);
const Porte: React.FC<{p: V3; c: string}> = ({p, c}) => (<group position={p}>
	<B p={[0, 2.1, 0.02]} s={[2.5, 4.4, 0.2]} c="#fbf7ee" ombre={false} />
	<R p={[0, 2.0, 0.1]} s={[1.9, 4.0, 0.2]} c={c} a={0.06} r={0.6} />
	<B p={[0, 3.0, 0.22]} s={[1.1, 1.0, 0.04]} c="#bfe2f7" r={0.3} ombre={false} /><B p={[0, 1.3, 0.22]} s={[1.3, 1.5, 0.04]} c="#00000018" ombre={false} />
	<mesh position={[0.66, 1.95, 0.3]} material={mat("#ffd23a", 0.3)}><sphereGeometry args={[0.13, 10, 8]} /></mesh>
	<R p={[0, 0.16, 0.9]} s={[3.4, 0.32, 1.8]} c="#d9d3c4" a={0.08} /><R p={[0, 0.06, 2.0]} s={[4.0, 0.14, 1.2]} c="#cfc8b8" a={0.05} />
	<B p={[0, 4.75, 0.7]} s={[3.2, 0.16, 1.5]} c="#e8e2d2" /><mesh position={[1.5, 3.5, 0.3]} material={mat("#fff2a8", 0.4, 0.5)}><sphereGeometry args={[0.2, 10, 8]} /></mesh>
</group>);
/** Maison à étage : toit débordant, cheminée, fenêtres à volets, porte à perron, gouttière, jardin (haie, boîte aux lettres, allée). Façade vers +z. */
export const Maison: React.FC<{p: V3; i: number; l?: number}> = ({p, i, l = 17}) => {
	const mur = MURS[i % 8], toit = TOITS[i % 5], vol = VOLETS[i % 6], pr = 13, hh = 10.6, xp = (i % 2 ? 1 : -1) * l * 0.24;
	return (<group position={p}>
		<B p={[0, hh / 2, 0]} s={[l, hh, pr]} c={mur} r={0.95} />
		<B p={[0, 0.5, 0.06]} s={[l + 0.2, 1.0, pr + 0.2]} c="#cfc6b4" />
		<B p={[0, 5.45, pr / 2 + 0.04]} s={[l, 0.24, 0.1]} c="#00000014" ombre={false} />
		<mesh position={[0, hh - 0.1, -(pr + 2) / 2]} material={mat(toit, 0.85)} castShadow receiveShadow geometry={pignon(l + 2.2, 5.6, pr + 2)} />
		<B p={[0, hh + 0.08, pr / 2 + 0.9]} s={[l + 2.2, 0.26, 0.3]} c="#f2efe6" />
		<group position={[l * 0.28, hh + 3.4, -1]}><B p={[0, 0, 0]} s={[1.6, 3.4, 1.6]} c="#c9a58a" /><B p={[0, 1.8, 0]} s={[2.0, 0.3, 2.0]} c="#8a6a5a" /></group>
		<C p={[-l / 2 + 0.3, hh / 2, pr / 2 + 0.2]} r={0.14} h={hh} c="#e8e2d2" n={8} />
		<Porte p={[xp, 1.0, pr / 2]} c={vol} />
		{[-1, 0, 1].filter((k) => Math.abs(k * l * 0.3 - xp) > 2.4).map((k) => <Fenetre key={k} p={[k * l * 0.3, 3.5, pr / 2]} volets={vol} rideau={k ? "#ffffff" : "#ffe9b8"} jardiniere={(i + k) % 2 === 0} />)}
		{[-1, 0, 1].map((k) => <Fenetre key={k} p={[k * l * 0.3, 8.2, pr / 2]} volets={vol} hh={2.5} rideau={(i + k) % 3 ? "#ffffff" : "#ffd6e2"} />)}
		{/* le jardin, de la façade au trottoir (10 unités) */}
		<Sol p={[xp, 0.04, pr / 2 + 6]} s={[2.4, 8]} c="#e2d8c2" />
		<Haie p={[xp < 0 ? xp + 2.4 + (l / 2 + 2 - xp - 2.4) / 2 : -l / 2 - 2 + (xp - 2.4 + l / 2 + 2) / 2, 0, pr / 2 + 10.3]} l={xp < 0 ? l / 2 + 2 - xp - 2.4 : xp - 2.4 + l / 2 + 2} hh={1.7} />
		<group position={[xp - (xp < 0 ? 1.9 : -1.9), 0, pr / 2 + 10.4]}><C p={[0, 0.9, 0]} r={0.1} h={1.8} c="#8a8f9a" n={6} /><R p={[0, 2.0, 0]} s={[0.9, 0.7, 1.2]} c={vol} a={0.12} /><B p={[0, 2.0, 0.62]} s={[0.6, 0.1, 0.04]} c="#1c1b22" ombre={false} /></group>
		<Buisson p={[-l / 2 + 1.6, 0, pr / 2 + 1.6]} fleurs={i % 2 ? "#ff5c8a" : "#ffd23a"} /><Buisson p={[l / 2 - 1.8, 0, pr / 2 + 1.4]} s={0.85} />
		{i % 3 === 0 && <Arbre p={[l / 2 + 4.5, 0, pr / 2 + 4]} s={0.9} rond />}
		{i % 3 === 1 && <group position={[-l / 2 + 3.5, 0, pr / 2 + 5.5]}><C p={[0, 0.5, 0]} r={1.0} rb={0.8} h={1.0} c="#b0603a" n={12} /><S p={[0, 1.6, 0]} r={1.1} c="#2f8f36" /></group>}
	</group>);
};
const MaisonLoin: React.FC<{p: V3; i: number}> = ({p, i}) => (<group position={p}>
	<B p={[0, 5, 0]} s={[20, 10, 12]} c={MURS[(i + 3) % 8]} ombre={false} />
	<mesh position={[0, 10, -7]} material={mat(TOITS[(i + 2) % 5], 0.9)} geometry={pignon(22, 5.5, 14)} />
	{[-6, 0, 6].map((x) => [3.4, 7.8].map((y) => <B key={`${x}${y}`} p={[x, y, 6.05]} s={[2.4, 2.6, 0.1]} c="#6fb4e8" ombre={false} />))}
</group>);

// ---------------------------------------------------------------- mobilier de rue
export const Lampadaire: React.FC<{p: V3; rot?: number}> = ({p, rot = 0}) => (<group position={p} rotation={[0, rot, 0]}>
	<C p={[0, 0.3, 0]} r={0.42} rb={0.5} h={0.6} c="#3a4152" n={10} /><C p={[0, 4.6, 0]} r={0.13} rb={0.17} h={9.2} c="#3a4152" n={8} />
	<C p={[0, 9.1, 0.9]} r={0.1} h={2.0} c="#3a4152" n={6} rot={[Math.PI / 2, 0, 0]} /><R p={[0, 8.95, 1.9]} s={[0.7, 0.32, 1.2]} c="#3a4152" a={0.12} />
	<mesh position={[0, 8.74, 1.9]} material={mat("#fff6c8", 0.4, 0.6)}><boxGeometry args={[0.5, 0.12, 0.9]} /></mesh>
</group>);
export const Banc: React.FC<{p: V3; rot?: number}> = ({p, rot = 0}) => (<group position={p} rotation={[0, rot, 0]} scale={[0.9, 0.63, 0.8]}>
	{[0, 1, 2].map((i) => <R key={i} p={[0, 1.2, -0.3 + i * 0.36]} s={[4.2, 0.14, 0.3]} c="#b9783e" a={0.05} />)}
	{[0, 1].map((i) => <R key={i} p={[0, 1.75 + i * 0.42, -0.62]} s={[4.2, 0.3, 0.12]} c="#b9783e" a={0.05} />)}
	{[-1.7, 1.7].map((x) => <group key={x}><B p={[x, 0.6, 0.05]} s={[0.16, 1.2, 0.9]} c="#3a4152" /><B p={[x, 1.6, -0.66]} s={[0.16, 1.4, 0.14]} c="#3a4152" /></group>)}
</group>);
export const Poubelle: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={0.8}><C p={[0, 0.9, 0]} r={0.6} rb={0.5} h={1.8} c="#2f8f5a" n={12} /><C p={[0, 1.86, 0]} r={0.66} h={0.14} c="#226a44" n={12} /><C p={[0, 0.2, 0]} r={0.12} h={0.4} c="#3a4152" n={6} /></group>);
export const Bouche: React.FC<{p: V3}> = ({p}) => (<group position={p}><C p={[0, 0.6, 0]} r={0.32} rb={0.38} h={1.2} c="#e8343a" n={10} /><S p={[0, 1.25, 0]} r={0.34} c="#e8343a" rug={0.6} /><C p={[0.36, 0.8, 0]} r={0.14} h={0.3} c="#c42a30" n={8} rot={[0, 0, Math.PI / 2]} /></group>);
export const Panneau: React.FC<{p: V3; type?: "stop" | "ecole" | "bus"; rot?: number}> = ({p, type = "ecole", rot = 0}) => (<group position={p} rotation={[0, rot, 0]}>
	<C p={[0, 2.6, 0]} r={0.09} h={5.2} c="#b9bdc8" n={6} />
	{type === "stop" ? <C p={[0, 5.0, 0.06]} r={0.95} h={0.08} c="#e8343a" n={8} rot={[Math.PI / 2, Math.PI / 8, 0]} />
		: type === "bus" ? <><R p={[0, 5.0, 0.06]} s={[1.5, 1.5, 0.1]} c="#1e6fe0" a={0.2} /><Plaque pos={[0, 5.0, 0.13]} l={1.2} h={0.6} tex={affiche(["BUS"], "#1e6fe0", "#ffffff", 320, 160, false)} cle="pbus" ep={0.02} /></>
		: <mesh position={[0, 5.0, 0.06]} rotation={[0, 0, 0]} material={mat("#ffd23a", 0.5)} castShadow><cylinderGeometry args={[1.1, 1.1, 0.08, 3]} /><group /></mesh>}
	{type === "stop" && <Plaque pos={[0, 5.0, 0.12]} l={1.3} h={0.5} tex={affiche(["STOP"], "#e8343a", "#ffffff", 320, 130, false)} cle="pstop" ep={0.02} />}
</group>);
export const Abribus: React.FC<{p: V3}> = ({p}) => (<group position={p}>
	{[-3.4, 3.4].map((x) => <C key={x} p={[x, 2.4, -0.9]} r={0.12} h={4.8} c="#3a4152" n={8} />)}
	<R p={[0, 4.95, -0.2]} s={[7.8, 0.26, 2.6]} c="#2f6fb8" a={0.1} /><B p={[0, 2.6, -0.95]} s={[6.8, 3.6, 0.08]} c="#bfe2f7" r={0.2} />
	<B p={[3.4, 2.6, -0.1]} s={[0.08, 3.6, 1.6]} c="#bfe2f7" r={0.2} />
	<R p={[0, 1.15, -0.5]} s={[5.2, 0.16, 0.7]} c="#b9783e" a={0.06} />{[-2.2, 2.2].map((x) => <B key={x} p={[x, 0.58, -0.5]} s={[0.14, 1.1, 0.6]} c="#3a4152" />)}
	<Plaque pos={[-1.6, 2.9, -0.88]} l={2.2} h={2.8} tex={affiche(["LIGNE 4", "COLLÈGE"], "#ffd23a", "#1c1b22", 440, 560)} cle="abri" ep={0.04} />
</group>);
export const Velo: React.FC<{p: V3; c: string; rot?: number}> = ({p, c, rot = 0}) => (<group position={p} rotation={[0, rot, 0]} scale={0.95}>
	{[-1.05, 1.05].map((x) => <group key={x} position={[x, 0.78, 0]}><mesh material={mat("#22232b", 0.7)} castShadow><torusGeometry args={[0.72, 0.09, 8, 22]} /></mesh><mesh material={mat("#c9ccd6", 0.4)}><torusGeometry args={[0.58, 0.03, 6, 18]} /></mesh></group>)}
	<C p={[-0.1, 1.2, 0]} r={0.06} h={1.5} c={c} n={6} rot={[0, 0, rad(62)]} /><C p={[0.42, 1.25, 0]} r={0.06} h={1.5} c={c} n={6} rot={[0, 0, rad(-58)]} /><C p={[0.1, 1.72, 0]} r={0.06} h={1.3} c={c} n={6} rot={[0, 0, rad(88)]} />
	<C p={[0.92, 1.5, 0]} r={0.05} h={1.5} c="#c9ccd6" n={6} rot={[0, 0, rad(14)]} /><C p={[0.76, 2.22, 0]} r={0.05} h={1.0} c="#22232b" n={6} rot={[Math.PI / 2, 0, 0]} />
	<R p={[-0.56, 1.92, 0]} s={[0.62, 0.14, 0.3]} c="#22232b" a={0.06} />
</group>);
export const Voiture: React.FC<{p: V3; c: string; rot?: number}> = ({p, c, rot = 0}) => (<group position={p} rotation={[0, rot, 0]}>
	<R p={[0, 1.25, 0]} s={[8.4, 1.5, 3.5]} c={c} a={0.5} r={0.45} /><R p={[-0.3, 2.45, 0]} s={[4.6, 1.3, 3.2]} c={c} a={0.5} r={0.45} />
	{[-1, 1].map((k) => <group key={k}><B p={[-0.3, 2.5, k * 1.61]} s={[4.0, 0.9, 0.04]} c="#a9dcf7" r={0.2} ombre={false} /><B p={[-0.3, 2.5, k * 1.62]} s={[0.14, 0.9, 0.04]} c={c} ombre={false} />
		{[-2.6, 2.5].map((x) => <group key={x} position={[x, 0.75, k * 1.62]} rotation={[Math.PI / 2, 0, 0]}><C p={[0, 0, 0]} r={0.75} h={0.6} c="#22232b" n={18} /><C p={[0, k * 0.31, 0]} r={0.36} h={0.04} c="#d9dce6" n={12} /></group>)}</group>)}
	<B p={[2.02, 2.45, 0]} s={[0.04, 0.9, 2.7]} c="#a9dcf7" r={0.2} rot={[0, 0, rad(-18)]} ombre={false} />
	{[-1, 1].map((k) => <group key={k}><mesh position={[4.2, 1.35, k * 1.2]} material={mat("#fff6c8", 0.3, 0.6)}><sphereGeometry args={[0.26, 10, 8]} /></mesh><B p={[-4.2, 1.4, k * 1.2]} s={[0.06, 0.3, 0.7]} c="#e8343a" e={0.4} ombre={false} /></group>)}
	<R p={[4.15, 0.75, 0]} s={[0.4, 0.4, 3.6]} c="#3a4152" a={0.12} /><R p={[-4.15, 0.75, 0]} s={[0.4, 0.4, 3.6]} c="#3a4152" a={0.12} />
</group>);

// ---------------------------------------------------------------- le bus scolaire (21 × 6,3 × 5,2 : deux fois la taille d'un élève)
/** Origine au sol, au centre ; l'avant vers +x. `porte` de 0 (fermée) à 1 (ouverte), côté +z. */
export const Bus: React.FC<{p: V3; rot?: V3; s?: number; porte?: number; passagers?: boolean}> = ({p, rot = [0, 0, 0], s = 1, porte = 0, passagers = true}) => (
	<group position={p} rotation={rot.map(rad) as V3} scale={s}>
		<R p={[0, 3.9, 0]} s={[21, 5.0, 5.2]} c="#ffcf2e" a={0.7} r={0.5} />
		<R p={[0, 1.95, 0]} s={[21.08, 1.5, 5.28]} c="#f5b81e" a={0.4} r={0.5} />
		{[2.75, 5.5].map((y) => <B key={y} p={[0, y, 0]} s={[20.2, 0.16, 5.3]} c="#22232b" ombre={false} />)}
		<R p={[0, 6.5, 0]} s={[19.6, 0.4, 4.6]} c="#ffe07a" a={0.2} r={0.6} /><R p={[-3, 6.8, 0]} s={[2.2, 0.3, 1.8]} c="#e8e2d2" a={0.1} />
		{[-1, 1].map((k) => (<group key={k}>
			{Array.from({length: 7}, (_, i) => {const x = -8.3 + i * 2.5; return (k === 1 && i === 6) ? null : (<group key={i} position={[x, 4.4, k * 2.62]}>
				<R p={[0, 0, 0]} s={[2.1, 1.9, 0.1]} c="#22232b" a={0.2} /><B p={[0, 0, k * 0.04]} s={[1.86, 1.66, 0.06]} c="#9ad6f7" r={0.2} ombre={false} />
				{passagers && <group position={[0, -0.12, k * 0.1]} scale={[1, 1, 0.16]}><S p={[0, 0, 0]} r={0.78} c={["#ffe0c2", "#f3c9a0", "#ffe0c2", "#d9a878"][i % 4]} s={[1.1, 1, 1]} />
					<S p={[0, 0.42, -k * 0.12]} r={0.74} c={["#8a4f2a", "#2a2238", "#c8553d", "#f0c040", "#3a2a1e"][i % 5]} s={[1.12, 0.62, 1.05]} />
					{[-0.3, 0.3].map((x2) => <group key={x2} position={[x2, 0.0, k * 0.7]}><mesh scale={[1, 1.25, 0.5]}><sphereGeometry args={[0.22, 10, 8]} /><meshBasicMaterial color="#ffffff" /></mesh><mesh position={[0.03, -0.02, k * 0.1]} scale={[1, 1.3, 0.5]}><sphereGeometry args={[0.11, 8, 6]} /><meshBasicMaterial color="#141018" /></mesh></group>)}</group>}
			</group>);})}
			{[-6.2, 9.0].map((x) => <group key={x} position={[x, 1.25, k * 2.35]} rotation={[Math.PI / 2, 0, 0]}><C p={[0, 0, 0]} r={1.25} h={0.9} c="#22232b" n={22} /><C p={[0, k * 0.46, 0]} r={0.62} h={0.06} c="#d9dce6" n={14} /><C p={[0, k * 0.5, 0]} r={0.22} h={0.06} c="#8a8f9a" n={8} /></group>)}
			{[-6.2, 9.0].map((x) => <R key={x} p={[x, 2.2, k * 2.5]} s={[2.9, 1.0, 0.5]} c="#22232b" a={0.4} />)}
			<Plaque pos={[-1.4, 2.0, k * 2.67]} rot={[0, k === 1 ? 0 : 180, 0]} l={7.5} h={0.8} tex={affiche(["TRANSPORT SCOLAIRE"], "#f5b81e", "#22232b", 1200, 130, false)} cle="busflanc" ep={0.03} />
		</group>))}
		{/* la porte (côté +z, à l'avant) : deux battants qui s'effacent */}
		<group position={[6.45, 3.4, 2.64]}><R p={[0, 0, -0.02]} s={[2.3, 4.2, 0.08]} c="#22232b" a={0.1} />
			{[-1, 1].map((k) => <group key={k} position={[k * (0.55 + porte * 0.52), 0, 0.03]} scale={[1 - porte * 0.75, 1, 1]}><B p={[0, 0, 0]} s={[1.02, 3.9, 0.06]} c="#ffcf2e" ombre={false} /><B p={[0, 0.5, 0.04]} s={[0.76, 2.3, 0.03]} c="#9ad6f7" r={0.2} ombre={false} /></group>)}</group>
		{/* l'avant : pare-brise, girouette, phares, calandre, pare-chocs, rétroviseurs */}
		<B p={[10.52, 4.5, 0]} s={[0.1, 2.2, 4.4]} c="#9ad6f7" r={0.2} ombre={false} /><B p={[10.56, 4.5, 0]} s={[0.06, 2.2, 0.14]} c="#22232b" ombre={false} />
		<Plaque pos={[10.56, 6.0, 0]} rot={[0, 90, 0]} l={3.6} h={0.62} tex={affiche(["COLLÈGE"], "#1c1b22", "#ffd23a", 900, 160, false)} cle="busgir" ep={0.04} emis={0.6} />
		{[-1, 1].map((k) => <group key={k}><mesh position={[10.55, 2.3, k * 1.8]} material={mat("#fff6c8", 0.3, 0.9)}><sphereGeometry args={[0.36, 12, 8]} /></mesh><mesh position={[10.55, 2.3, k * 1.05]} material={mat("#ff9a2e", 0.4, 0.5)}><sphereGeometry args={[0.2, 10, 8]} /></mesh>
			<C p={[10.2, 5.2, k * 2.9]} r={0.05} h={1.0} c="#22232b" n={6} rot={[Math.PI / 2, 0, 0]} /><R p={[10.3, 5.0, k * 3.4]} s={[0.16, 1.0, 0.56]} c="#22232b" a={0.1} /></group>)}
		<B p={[10.55, 1.9, 0]} s={[0.06, 0.7, 1.6]} c="#22232b" ombre={false} /><R p={[10.5, 1.0, 0]} s={[0.6, 0.6, 5.4]} c="#3a4152" a={0.2} /><R p={[-10.5, 1.0, 0]} s={[0.6, 0.6, 5.4]} c="#3a4152" a={0.2} />
		<B p={[-10.52, 4.6, 0]} s={[0.1, 1.7, 3.4]} c="#9ad6f7" r={0.2} ombre={false} />{[-1, 1].map((k) => <B key={k} p={[-10.54, 2.3, k * 2.0]} s={[0.06, 0.5, 0.7]} c="#e8343a" e={0.4} ombre={false} />)}
	</group>
);

// ---------------------------------------------------------------- la rue
const Rue: React.FC<{x0: number; l: number}> = ({x0, l}) => (<>
	<Sol p={[x0, 0.02, 12]} s={[l, 16]} c="#5a606e" />
	{Array.from({length: Math.round(l / 9)}, (_, i) => <Sol key={i} p={[x0 - l / 2 + 4.5 + i * 9, 0.04, 12]} s={[4.4, 0.36]} c="#f4f1e6" />)}
	{[4.5, 19.5].map((z) => <Sol key={z} p={[x0, 0.035, z]} s={[l, 0.3]} c="#f4f1e6" />)}
	{/* trottoirs : bordure haute + dalles jointées */}
	{[[1.5, 5], [23.5, 5]].map(([z, w]) => <group key={z}><R p={[x0, 0.16, z]} s={[l, 0.32, w]} c="#ded8ca" a={0.06} r={1} />
		{Array.from({length: Math.round(l / 5)}, (_, i) => <Sol key={i} p={[x0 - l / 2 + i * 5, 0.33, z]} s={[0.1, w - 0.4]} c="#c4bdac" />)}</group>)}
	<R p={[x0, 0.2, 4.1]} s={[l, 0.4, 0.4]} c="#b9b3a4" a={0.06} /><R p={[x0, 0.2, 20.9]} s={[l, 0.4, 0.4]} c="#b9b3a4" a={0.06} />
</>);
const Passage: React.FC<{x: number}> = ({x}) => <>{Array.from({length: 8}, (_, i) => <Sol key={i} p={[x, 0.045, 5.3 + i * 1.9]} s={[5, 1.1]} c="#ffffff" />)}</>;
const Cloture: React.FC<{p: V3; l: number; c?: string}> = ({p, l, c = "#fbf7ee"}) => (<group position={p}>
	{Array.from({length: Math.round(l / 0.9)}, (_, i) => <group key={i} position={[-l / 2 + 0.45 + i * 0.9, 0, 0]}><B p={[0, 1.0, 0]} s={[0.46, 2.0, 0.12]} c={c} /><mesh position={[0, 2.12, 0]} rotation={[0, 0, Math.PI / 4]} material={mat(c, 0.9)}><boxGeometry args={[0.33, 0.33, 0.12]} /></mesh></group>)}
	{[0.6, 1.5].map((y) => <B key={y} p={[0, y, -0.1]} s={[l, 0.2, 0.1]} c={c} />)}
</group>);

/** La rue des maisons : de x = −150 à 130. */
export const Quartier: React.FC = () => (<>
	{/* pelouses */}
	<Sol p={[0, 0, -200]} s={[1400, 500]} c="#4fb646" /><Sol p={[0, 0, 150]} s={[1400, 250]} c="#58bd4d" />
	{Array.from({length: 22}, (_, i) => <Sol key={i} p={[-300 + i * 30, 0.015, -30]} s={[15, 60]} c="#57bd4c" />)}
	<Rue x0={0} l={640} />
	<Passage x={-18} /><Passage x={150} />
	{[-132, -106, -80, -54, -28, 4, 30, 56, 82, 108].map((x, i) => <Maison key={x} p={[x, 0, -17.5]} i={i} />)}
	{/* clôtures entre les jardins, arbres d'alignement, lampadaires, mobilier */}
	{[-119, -93, -67, -41, -12, 17, 43, 69, 95].map((x, i) => i % 2 ? <Cloture key={x} p={[x, 0, -1.6]} l={5.4} /> : <Arbre key={x} p={[x, 0, -3.4]} s={1.05 + h(i) * 0.25} />)}
	{[-140, -100, -60, -20, 20, 60, 100, 140].map((x) => <Lampadaire key={x} p={[x, 0, 2.6]} />)}
	<Abribus p={[-34, 0.32, 1.4]} /><Panneau p={[-28.6, 0.32, 3.2]} type="bus" /><Poubelle p={[-39.4, 0.32, 2.4]} />
	<Banc p={[40, 0.32, 0.6]} /><Poubelle p={[44, 0.32, 0.8]} /><Bouche p={[9, 0.32, 3.2]} /><Panneau p={[-14, 0.32, 3.3]} type="ecole" /><Panneau p={[122, 0.32, 3.3]} type="stop" />
	<Voiture p={[52, 0, 6.3]} c="#e8343a" /><Voiture p={[-72, 0, 6.3]} c="#3f6fd0" /><Voiture p={[96, 0, 17.8]} c="#f4f1ea" rot={Math.PI} /><Voiture p={[-118, 0, 17.8]} c="#2fb7a6" rot={Math.PI} />
	{/* côté premier plan : pelouse, massifs et arbres épars, pour cadrer */}
	{[-150, -96, -44, 12, 66, 118].map((x, i) => <group key={x}><Arbre p={[x, 0, 36 + h(i, 4) * 8]} s={1.1} rond={i % 2 === 0} /><Massif p={[x + 20, 0, 28]} l={9} /><Buisson p={[x + 34, 0, 30]} s={1.2} fleurs={i % 2 ? "#ffffff" : "#ff8a2a"} /></group>)}
	<Lointains x0={0} />
</>);

// ---------------------------------------------------------------- le collège
const FenetreC: React.FC<{p: V3}> = ({p}) => (<group position={p}>
	<B p={[0, 0, 0.02]} s={[3.3, 3.3, 0.16]} c="#fbf7ee" ombre={false} /><B p={[0, 0, 0.08]} s={[2.9, 2.9, 0.14]} c="#74b8ea" r={0.25} ombre={false} />
	<B p={[0, 0, 0.17]} s={[0.12, 2.9, 0.05]} c="#fbf7ee" ombre={false} /><B p={[0, 0.5, 0.17]} s={[2.9, 0.12, 0.05]} c="#fbf7ee" ombre={false} />
	<B p={[0, -1.85, 0.22]} s={[3.7, 0.2, 0.5]} c="#e8e2d2" /><B p={[0.6, -0.7, 0.18]} s={[0.9, 0.6, 0.02]} c="#ffffff" ombre={false} rot={[0, 0, rad(35)]} />
</group>);
/** Collège Jules-Verne : trois niveaux, avant-corps d'entrée avec horloge et drapeau, parvis dallé, grilles, range-vélos, bancs. Façade vers +z, centré sur x = COLLEGE_X. */
export const CollegeJV: React.FC = () => {
	const X = COLLEGE_X, zf = -34, L = 118, H = 17.2;
	return (<group>
		{/* parvis dallé en damier clair, allée centrale */}
		<Sol p={[X, 0.03, -15]} s={[L + 14, 31]} c="#ece4d2" />
		{Array.from({length: 13}, (_, i) => Array.from({length: 4}, (_, j) => (i + j) % 2 ? <Sol key={`${i}${j}`} p={[X - 60 + i * 10, 0.04, -4 - j * 7.4]} s={[10, 7.4]} c="#e2d8c2" /> : null))}
		<Sol p={[X, 0.05, -14]} s={[14, 31]} c="#f5d9a8" />
		{/* le bâtiment */}
		<group position={[X, 0, zf - 9]}>
			<B p={[0, H / 2, 0]} s={[L, H, 18]} c="#f7e7c4" r={0.95} /><B p={[0, 0.7, 0.1]} s={[L + 0.4, 1.4, 18.2]} c="#c9b99a" />
			<B p={[0, H + 0.4, 0]} s={[L + 1.6, 0.8, 19.6]} c="#d9623a" /><B p={[0, H + 1.0, 0]} s={[L - 4, 0.6, 15]} c="#c8553d" />
			{[5.9, 11.5].map((y) => <B key={y} p={[0, y, 9.05]} s={[L, 0.3, 0.14]} c="#e3cfa2" ombre={false} />)}
			{[0, 1, 2].map((e) => Array.from({length: 22}, (_, i) => {const x = -L / 2 + 5 + i * 5.14; return Math.abs(x) < 9 ? null : <FenetreC key={`${e}${i}`} p={[x, 3.6 + e * 5.6, 9.02]} />;}))}
			{/* avant-corps d'entrée */}
			<group position={[0, 0, 9]}>
				<B p={[0, 10.4, 1.4]} s={[18, 20.8, 3.4]} c="#3f8fe0" r={0.8} /><B p={[0, 21.1, 1.4]} s={[19.4, 0.7, 4.4]} c="#2f6fb8" />
				<B p={[0, 2.9, 3.15]} s={[9.4, 5.8, 0.2]} c="#22395e" ombre={false} />{[-2.3, 2.3].map((x) => <group key={x}><R p={[x, 2.7, 3.26]} s={[4.2, 5.2, 0.16]} c="#bfe2f7" a={0.05} r={0.2} /><B p={[x, 2.7, 3.36]} s={[0.14, 5.2, 0.05]} c="#fbf7ee" ombre={false} /></group>)}
				<B p={[0, 6.4, 4.4]} s={[12, 0.4, 3.4]} c="#fbf7ee" />{[-5.4, 5.4].map((x) => <C key={x} p={[x, 3.2, 5.6]} r={0.22} h={6.4} c="#fbf7ee" n={10} />)}
				<Plaque pos={[0, 9.2, 3.16]} l={15.4} h={2.3} tex={affiche(["COLLÈGE JULES-VERNE"], "#3f8fe0", "#ffffff", 1400, 210, false)} cle="clgjv" ep={0.06} />
				<group position={[0, 15.3, 3.14]}><C p={[0, 0, 0]} r={2.3} h={0.2} c="#fbf7ee" n={28} rot={[Math.PI / 2, 0, 0]} /><C p={[0, 0, 0.06]} r={2.05} h={0.2} c="#ffffff" n={28} rot={[Math.PI / 2, 0, 0]} />
					<B p={[0, 0.7, 0.2]} s={[0.16, 1.5, 0.05]} c="#141018" ombre={false} /><B p={[0.55, 0.2, 0.2]} s={[1.2, 0.14, 0.05]} c="#141018" ombre={false} rot={[0, 0, rad(18)]} /></group>
				{[-6, 6].map((x) => <FenetreC key={x} p={[x, 15.0, 3.16]} />)}
				<group position={[0, 21.4, 1.4]}><C p={[0, 3, 0]} r={0.1} h={6} c="#d9dce6" n={6} />{["#3f6fd0", "#ffffff", "#e8343a"].map((c, i) => <B key={c} p={[0.55 + i * 0.9, 5.2, 0]} s={[0.9, 1.6, 0.06]} c={c} />)}</group>
				{[0, 1, 2].map((i) => <R key={i} p={[0, 0.15 + i * 0.3, 6.6 - i * 0.8]} s={[14 - i * 1.2, 0.3, 1.2]} c="#ded8ca" a={0.05} />)}
			</group>
		</group>
		{/* grilles sur muret, de part et d'autre du portail (ouvert, 16 de large) */}
		{[-1, 1].map((k) => (<group key={k} position={[X + k * 37, 0, -1.2]}>
			<R p={[0, 0.7, 0]} s={[58, 1.4, 0.9]} c="#e3d9c4" a={0.1} /><R p={[0, 1.5, 0]} s={[58.4, 0.24, 1.2]} c="#cfc6b4" a={0.06} />
			{Array.from({length: 49}, (_, i) => <C key={i} p={[-28.8 + i * 1.2, 2.9, 0]} r={0.07} h={2.8} c="#2f5a3a" n={5} />)}
			{[2.1, 4.2].map((y) => <B key={y} p={[0, y, 0]} s={[58, 0.14, 0.14]} c="#2f5a3a" />)}
			{[-29, -14.5, 0, 14.5, 29].map((x) => <group key={x}><R p={[x, 2.4, 0]} s={[1.3, 4.8, 1.3]} c="#e3d9c4" a={0.1} /><R p={[x, 4.95, 0]} s={[1.7, 0.36, 1.7]} c="#cfc6b4" a={0.08} /><S p={[x, 5.5, 0]} r={0.42} c="#cfc6b4" /></group>)}
			<Haie p={[0, 0, -2.4]} l={56} hh={2.6} />
		</group>))}
		{[-1, 1].map((k) => <group key={k} position={[X + k * 8.6, 0, -1.2]} rotation={[0, k * rad(72), 0]}>{Array.from({length: 7}, (_, i) => <C key={i} p={[k * (0.6 + i * 1.1), 2.5, 0]} r={0.08} h={5} c="#2f5a3a" n={5} />)}
			{[0.5, 4.6].map((y) => <B key={y} p={[k * 4, y, 0]} s={[7.6, 0.18, 0.16]} c="#2f5a3a" />)}</group>)}
		{/* la cour : range-vélos, bancs, arbres, massifs, lampadaires, panneau d'affichage */}
		{[-1, 1].map((k) => (<group key={k}>
			<group position={[X + k * 30, 0, -9]}>{Array.from({length: 6}, (_, i) => <group key={i} position={[-5 + i * 2, 0, 0]}><mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 2, 0]} material={mat("#8a8f9a", 0.5)} castShadow><torusGeometry args={[1.0, 0.07, 6, 14, Math.PI]} /></mesh></group>)}
				{[0, 2, 3, 5].map((i) => <Velo key={i} p={[-5 + i * 2 + 0.3, 0, 0.2]} c={["#e8343a", "#3f6fd0", "#2fb7a6", "#ffd23a", "#b06cff", "#ff8a2a"][(i + (k > 0 ? 2 : 0)) % 6]} rot={Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1)} />)}</group>
			<Arbre p={[X + k * 20, 0, -19]} s={1.25} rond /><Arbre p={[X + k * 46, 0, -17]} s={1.15} /><Arbre p={[X + k * 62, 0, -9]} s={1.0} rond />
			<Banc p={[X + k * 19.5, 0, -13.5]} /><Banc p={[X + k * 44, 0, -22]} /><Poubelle p={[X + k * 23.4, 0, -13.2]} />
			<Massif p={[X + k * 31, 0, -24.5]} l={16} n={11} /><Massif p={[X + k * 52, 0, -24.5]} l={12} n={8} /><Lampadaire p={[X + k * 11, 0, -4.4]} rot={Math.PI} />
			<Buisson p={[X + k * 12.5, 0, -25]} s={1.3} fleurs="#ff5c8a" />
		</group>))}
		<group position={[X - 13.5, 0, -6]}><C p={[-1.6, 1.6, 0]} r={0.12} h={3.2} c="#3a4152" n={6} /><C p={[1.6, 1.6, 0]} r={0.12} h={3.2} c="#3a4152" n={6} />
			<Plaque pos={[0, 2.5, 0]} l={3.8} h={2.4} tex={affiche(["RENTRÉE", "LUNDI 8 H"], "#fbf7ee", "#1c1b22", 600, 380)} cle="affclg" ep={0.14} /></group>
		{/* la rue devant le collège : arrêt de bus, passage piéton, mobilier */}
		<Rue x0={X} l={300} /><Passage x={X} />
		<Sol p={[X, 0, -200]} s={[500, 500]} c="#4fb646" /><Sol p={[X, 0, 150]} s={[500, 250]} c="#58bd4d" />
		{Array.from({length: 7}, (_, i) => <Sol key={i} p={[X + 28 + i * 3.2, 0.045, 6.2]} s={[0.5, 3]} c="#ffd23a" rot={rad(30)} />)}
		<Abribus p={[X + 52, 0.32, 1.4]} /><Panneau p={[X + 46.6, 0.32, 3.2]} type="bus" /><Panneau p={[X - 22, 0.32, 3.3]} type="ecole" /><Bouche p={[X + 24, 0.32, 3.2]} />
		{[-120, -80, -40, 40, 80, 120].map((x) => <Lampadaire key={x} p={[X + x, 0, 2.6]} />)}
		<Voiture p={[X - 44, 0, 6.3]} c="#3f6fd0" /><Voiture p={[X - 70, 0, 17.8]} c="#ffcc33" rot={Math.PI} /><Voiture p={[X + 88, 0, 6.3]} c="#f4f1ea" />
		{[-126, -74, -24, 30, 84, 132].map((x, i) => <group key={x}><Arbre p={[X + x, 0, 36 + h(i, 7) * 8]} s={1.1} rond={i % 2 === 1} /><Massif p={[X + x + 22, 0, 28]} l={9} /><Buisson p={[X + x + 10, 0, 31]} s={1.15} fleurs={i % 2 ? "#ffd23a" : "#ff5c8a"} /></group>)}
		{/* maisons voisines de part et d'autre */}
		{[-96, -122, 96, 122].map((x, i) => <Maison key={x} p={[X + x, 0, -17.5]} i={i + 3} />)}
		<Lointains x0={X} />
	</group>);
};
