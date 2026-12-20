// Accessoires de la ville pour l'ouverture de « La flamme blanche » v6 (16/12/2026) : chacun montre un pouvoir utilisé comme
// un métier, comme l'ouverture de « The Black Orb » (Dg6Gv4eRhix 2-12 s : la terre bâtit les châteaux, l'air pousse les
// voiles, la nature arrose les carottes du roi). Tout se pose dans le repère du village (`LieuVillage`, rue x ∈ [-8,5 ; 8,5]).
// `Forge` (foyer de pierre, braises, hotte, enclume ; `feu` 0…1 = foyer qui s'embrase), `Puits` + `Seau` (`niveau` 0…1),
// `FiletEau` (jet d'eau en arc de la main au seau, `k` = avancement), `MurMonte` (pierres qui jaillissent du sol et
// s'empilent en mur, `k` 0…1), `TraineeFoudre` (sillage violet derrière le livreur), `LanterneRue5` (`on` 0…1),
// `Champs` (sillons, pousses, clôture, meules, hors de la porte de ville), `Houe` (outil à tenir), `Colis`.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Flamme} from "./Decor4";
import {boite, cylindre, Point} from "./Archi4";
import {bois2, matJeu, matLumi, matUni, pierre2} from "./Mat4";
import {alea, halo} from "./Tex4";
import {ADDITIF} from "./Archi4";
import type {Eclairage4Props} from "./Eclairage4";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => k * k * (3 - 2 * k);
const dos = (a: number, d = 1.7) => {const x = a - 1; return 1 + (d + 1) * x * x * x + d * x * x;};

// ---------------------------------------------------------------- forge
/** Forge adossée (regarde vers +x local du groupe : poser `ry`) : foyer de pierre à hauteur de taille, lit de braises,
 *  hotte et conduit, enclume sur billot, seau d'eau, outils. `feu` 0…1 : flammes qui montent du foyer (0 = braises). */
export const Forge: React.FC<{p: V3; ry?: number; t: number; feu?: number}> = ({p, ry = 0, t, feu = 0}) => {
	const pierre = matJeu("forge-pierre", pierre2("forge", ["#7a6e62", "#8a7e70", "#6a5e52", "#958a7c"], "#2a221c", 3), 2);
	const fer = matUni("#26232a", 0.45, 0.8), bois = matJeu("forge-bois", bois2("forge-bois", "#5a3a22", 4), 2);
	const braise = matLumi("#ff5a1a", 1.4 + 1.6 * feu + 0.2 * Math.sin(t * 7));
	const flam = useMemo(() => {const r = alea(17); return Array.from({length: 9}, () => [(r() - 0.5) * 1.6, (r() - 0.5) * 1.0, r() * 9, 0.7 + r() * 0.6]);}, []);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={boite(2.2, 2.6, 3.2)} material={pierre} position={[-0.6, 1.3, 0]} castShadow receiveShadow />
			<mesh geometry={boite(1.7, 0.2, 2.6)} material={braise} position={[-0.45, 2.62, 0]} />
			{/* hotte et conduit */}
			<mesh geometry={boite(2.6, 0.5, 3.6)} material={pierre} position={[-0.7, 5.6, 0]} castShadow />
			<mesh geometry={cylindre(1.25, 1.75, 2.2, 4)} material={pierre} position={[-0.7, 6.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow />
			<mesh geometry={boite(1.3, 4, 1.3)} material={pierre} position={[-0.9, 9.6, 0]} castShadow />
			{[-1.5, 1.5].map((z) => <mesh key={z} geometry={boite(0.4, 2.9, 0.4)} material={pierre} position={[-1.5, 4.0, z]} castShadow />)}
			{/* flammes du foyer : petites au repos, hautes quand il s'embrase */}
			{flam.map(([x, z, g, s], i) => <Flamme key={i} p={[-0.45 + x * 0.6, 2.7, z]} s={(0.9 + 3.2 * feu) * s} t={t} g={g} couleur={i % 3 ? "#ff8a2a" : "#ffb347"} />)}
			<Point p={[0.2, 3.6, 0]} c="#ff8a3a" i={30 + 90 * feu} portee={12} />
			{/* enclume sur billot */}
			<mesh geometry={cylindre(0.55, 0.62, 1.3, 10)} material={bois} position={[2.1, 0.65, 1.3]} castShadow />
			<mesh geometry={boite(1.3, 0.35, 0.55)} material={fer} position={[2.1, 1.48, 1.3]} castShadow />
			<mesh geometry={boite(0.5, 0.3, 0.4)} material={fer} position={[2.1, 1.2, 1.3]} castShadow />
			<mesh geometry={cylindre(0.08, 0.45, 0.35, 8)} material={fer} position={[2.9, 1.48, 1.3]} rotation={[0, 0, Math.PI / 2]} castShadow />
			{/* seau d'eau et pinces */}
			<mesh geometry={cylindre(0.45, 0.38, 0.8, 12)} material={bois} position={[1.0, 0.4, -1.6]} castShadow />
			<mesh geometry={cylindre(0.4, 0.4, 0.05, 12)} material={matUni("#2a4a6a", 0.1, 0.3)} position={[1.0, 0.72, -1.6]} />
			<mesh geometry={boite(0.08, 1.4, 0.08)} material={fer} position={[0.5, 0.75, 1.8]} rotation={[0, 0, 0.2]} castShadow />
		</group>
	);
};

// ---------------------------------------------------------------- puits, seau, jet d'eau
export const Puits: React.FC<{p: V3}> = ({p}) => {
	const pierre = matJeu("puits-pierre", pierre2("puits", ["#9a9286", "#aaa294", "#8a8276"], "#3a342c", 3), 2);
	const bois = matJeu("forge-bois", bois2("forge-bois", "#5a3a22", 4), 2), tuile = matUni("#8a3a24", 0.8);
	return (
		<group position={p}>
			<mesh geometry={cylindre(1.5, 1.6, 1.6, 16)} material={pierre} position={[0, 0.8, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(1.2, 1.2, 0.05, 16)} material={matUni("#0a1420", 0.1, 0.2)} position={[0, 1.55, 0]} />
			{[-1.3, 1.3].map((x) => <mesh key={x} geometry={boite(0.22, 3.2, 0.22)} material={bois} position={[x, 2.8, 0]} castShadow />)}
			<mesh geometry={cylindre(0.12, 0.12, 2.8, 8)} material={bois} position={[0, 3.7, 0]} rotation={[0, 0, Math.PI / 2]} castShadow />
			{[-1, 1].map((c) => <mesh key={c} geometry={boite(3.4, 0.12, 1.6)} material={tuile} position={[0, 4.65, c * 0.62]} rotation={[c * 0.6, 0, 0]} castShadow />)}
		</group>
	);
};
/** Seau de bois cerclé de fer, `niveau` 0…1 d'eau (surface claire qui ondule). */
export const Seau: React.FC<{p: V3; niveau?: number; t: number}> = ({p, niveau = 0, t}) => {
	const bois = matJeu("seau-bois", bois2("seau-bois", "#7a5230", 6), 1), fer = matUni("#2a262c", 0.45, 0.8);
	const y = 0.08 + 0.78 * cl(niveau);
	return (
		<group position={p}>
			<mesh geometry={cylindre(0.62, 0.5, 1.0, 14, true)} material={bois} position={[0, 0.5, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(0.5, 0.5, 0.06, 14)} material={bois} position={[0, 0.03, 0]} />
			{[0.2, 0.85].map((h) => <mesh key={h} geometry={cylindre(0.5 + h * 0.12 + 0.02, 0.5 + h * 0.12 + 0.02, 0.07, 14, true)} material={fer} position={[0, h, 0]} />)}
			{niveau > 0.01 && <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5 + 0.12 * (y / 1), 20]} /><meshStandardMaterial color="#5ab4f0" emissive="#1a6ab0" emissiveIntensity={0.5 + 0.15 * Math.sin(t * 9)} roughness={0.1} metalness={0.1} /></mesh>}
			<mesh position={[0, 1.15, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.55, 0.03, 6, 16, Math.PI]} /><meshStandardMaterial color="#2a262c" metalness={0.8} roughness={0.4} /></mesh>
		</group>
	);
};
/** Jet d'eau en arc (de `de` à `vers`), qui naît à la main et s'allonge (`k` 0…1), ondule ; tube clair à cœur blanc. */
export const FiletEau: React.FC<{de: V3; vers: V3; k: number; t: number; epais?: number}> = ({de, vers, k, t, epais = 0.13}) => {
	const geo = useMemo(() => {
		if (k <= 0.01) return null;
		const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), n = 22, pts: THREE.Vector3[] = [];
		for (let i = 0; i <= n; i++) {const u = (i / n) * k, p = a.clone().lerp(b, u); p.y += Math.sin(u * Math.PI) * 1.1 - u * u * 0.2; p.x += Math.sin(t * 11 + u * 9) * 0.04; p.z += Math.cos(t * 9 + u * 7) * 0.04; pts.push(p);}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, epais, 8, false);
	}, [de.join(), vers.join(), Math.round(k * 60), Math.round(t * 30)]);
	React.useEffect(() => () => geo?.dispose(), [geo]);
	if (!geo) return null;
	return <>
		<mesh geometry={geo}><meshStandardMaterial color="#3a9ae8" emissive="#1a5ab8" emissiveIntensity={0.7} roughness={0.05} metalness={0.1} transparent opacity={0.85} /></mesh>
		<mesh geometry={geo} scale={1}><meshBasicMaterial color={new THREE.Color(0.9, 1.5, 2.2)} transparent opacity={0.18} depthWrite={false} toneMapped={false} /></mesh>
	</>;
};

// ---------------------------------------------------------------- mur qui monte (maçon)
/** Mur de pierres de taille qui jaillit du sol : chaque pierre part d'un point au sol devant le mur, monte en arc en
 *  tournant, se pose à sa place avec un petit rebond ; ordre de bas en haut, en vague depuis le centre. `k` = avancement
 *  0…1 (0 : pierres au sol, éparpillées ; 1 : mur fini). Repère : mur dans le plan x (largeur `w`), face vers +z. */
export const MurMonte: React.FC<{p: V3; ry?: number; k: number; w?: number; rangs?: number; t: number}> = ({p, ry = 0, k, w = 7, rangs = 5, t}) => {
	const pierre = matJeu("mur-pierre", pierre2("mur-maçon", ["#a89a86", "#b8aa94", "#988a78", "#c4b49c"], "#4a4034", 2), 1);
	const blocs = useMemo(() => {
		const r = alea(41), out: {x: number; y: number; l: number; sx: number; sz: number; ox: number; oz: number; rot: number; d: number}[] = [];
		const H = 0.62;
		for (let j = 0; j < rangs; j++) {
			let x = -w / 2 + (j % 2 ? 0.55 : 0);
			while (x < w / 2 - 0.3) {
				const l = Math.min(0.9 + r() * 0.7, w / 2 - x);
				const cx = x + l / 2;
				out.push({x: cx, y: H / 2 + j * H, l: l - 0.05, sx: cx * 1.3 + (r() - 0.5) * 3, sz: 1.5 + r() * 3.5, ox: (r() - 0.5) * 6, oz: (r() - 0.5) * 6, rot: (r() - 0.5) * 6, d: j * 0.13 + Math.abs(cx) / w * 0.25 + r() * 0.06});
				x += l;
			}
		}
		return out;
	}, [w, rangs]);
	const dMax = Math.max(...blocs.map((b) => b.d)) + 0.35;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{blocs.map((b, i) => {
				const u = cl((k * dMax - b.d) / 0.35);
				if (u <= 0) return <mesh key={i} geometry={boite(b.l, 0.6, 0.85)} material={pierre} position={[b.sx, 0.3, b.sz]} rotation={[b.ox * 0.05, b.rot, b.oz * 0.05]} castShadow receiveShadow />;
				const e = u < 1 ? u : 1, arc = Math.sin(e * Math.PI) * 2.2, rb = u >= 1 ? 0 : 0;
				const pos: V3 = [b.sx + (b.x - b.sx) * lis(e), 0.3 + (b.y - 0.3) * dos(e, 0.8) + arc + rb, b.sz + (0 - b.sz) * lis(e)];
				const rot = (1 - lis(e)) * b.rot;
				return <mesh key={i} geometry={boite(b.l, 0.6, 0.85)} material={pierre} position={pos} rotation={[rot * 0.4, rot, rot * 0.3]} castShadow receiveShadow />;
			})}
			{/* poussière de chantier qui brille un peu au soleil */}
			<mesh geometry={boite(w + 0.6, 0.12, 1.2)} material={pierre} position={[0, 0.06, 0]} receiveShadow />
			{void t}
		</group>
	);
};

// ---------------------------------------------------------------- foudre du livreur
/** Sillage de foudre : ruban violet lumineux qui suit les positions passées (`trace(t)` = position au temps t), zigzag
 *  qui change toutes les 2 images, s'efface vers la queue. */
export const TraineeFoudre: React.FC<{trace: (t: number) => V3; t: number; long?: number}> = ({trace, t, long = 0.35}) => {
	const pas = Math.floor(t * 15);
	const geo = useMemo(() => {
		const r = alea(pas * 7 + 3), pts: THREE.Vector3[] = [];
		for (let i = 0; i <= 14; i++) {const u = t - (i / 14) * long, q = trace(u); pts.push(new THREE.Vector3(q[0] + (r() - 0.5) * 0.5 * (i / 14), q[1] + (r() - 0.5) * 0.6, q[2] + (r() - 0.5) * 0.5 * (i / 14)));}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.09, 6, false);
	}, [pas, Math.round(t * 30)]);
	React.useEffect(() => () => geo.dispose(), [geo]);
	return <>
		<mesh geometry={geo} renderOrder={6}><meshBasicMaterial color={new THREE.Color(3.2, 2.6, 4)} toneMapped={false} /></mesh>
		<mesh geometry={geo} scale={1} renderOrder={5}><meshBasicMaterial color={new THREE.Color(1.6, 0.4, 3)} transparent opacity={0.35} depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>
	</>;
};

// ---------------------------------------------------------------- lanterne de rue, champs, outils
/** Lanterne de rue en fer forgé : poteau, potence, cage vitrée ; `on` 0…1 (flamme, vitres qui s'éclairent, lumière). */
export const LanterneRue5: React.FC<{p: V3; ry?: number; on: number; t: number; g?: number}> = ({p, ry = 0, on, t, g = 0}) => {
	const fer = matUni("#1e1b22", 0.5, 0.7);
	const fl = 1 + 0.06 * Math.sin(t * 9 + g);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={cylindre(0.12, 0.16, 6.6, 8)} material={fer} position={[0, 3.3, 0]} castShadow />
			<mesh geometry={boite(1.3, 0.12, 0.12)} material={fer} position={[0.6, 6.5, 0]} castShadow />
			<group position={[1.1, 5.7, 0]}>
				<mesh geometry={cylindre(0.05, 0.42, 0.4, 4)} material={fer} position={[0, 0.75, 0]} rotation={[0, Math.PI / 4, 0]} />
				<mesh geometry={boite(0.62, 0.9, 0.62)}><meshStandardMaterial color="#3a3440" emissive="#ffc070" emissiveIntensity={on * 2.6 * fl} roughness={0.25} transparent opacity={0.55 + 0.4 * on} toneMapped={false} /></mesh>
				{[[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]].map(([x, z], i) => <mesh key={i} geometry={boite(0.06, 0.95, 0.06)} material={fer} position={[x, 0, z]} />)}
				<mesh geometry={boite(0.7, 0.08, 0.7)} material={fer} position={[0, -0.49, 0]} />
				{on > 0.05 && <Flamme p={[0, -0.25, 0]} s={0.9 * on} t={t} g={g} />}
				{on > 0.02 && <sprite scale={[3.4 * on, 3.4 * on, 1]}><spriteMaterial map={halo()} color="#ffbf70" transparent opacity={0.4 * on} depthWrite={false} {...ADDITIF} toneMapped={false} /></sprite>}
				{on > 0.02 && <pointLight color="#ffc070" intensity={40 * on * fl} distance={14} decay={1.5} />}
			</group>
		</group>
	);
};
/** Champs hors de la ville : sillons de terre brune, rangs de pousses, clôture, meules, un arbre. Repère : origine au bord
 *  du champ, sillons le long de z. `w` × `l`. */
export const Champs: React.FC<{p: V3; w?: number; l?: number}> = ({p, w = 40, l = 50}) => {
	const terre = matUni("#6a4a2a", 0.95), terre2 = matUni("#56391f", 0.95), pousse = matUni("#5aa83a", 0.8), foin = matUni("#d8b44a", 0.9), bois = matUni("#6a4a2e", 0.9);
	const sillons = Math.floor(w / 1.6);
	const pousses = useMemo(() => {const r = alea(9), out: V3[] = []; for (let i = 0; i < sillons; i++) for (let z = 1; z < l - 1; z += 1.6) if (r() < 0.8) out.push([-w / 2 + i * 1.6 + 0.8, 0.5, z + r() * 0.4]); return out;}, [w, l]);
	const geoP = useMemo(() => new THREE.ConeGeometry(0.22, 0.6, 5), []);
	const inst = useMemo(() => {const m = new THREE.InstancedMesh(geoP, pousse, pousses.length); const o = new THREE.Object3D(); pousses.forEach((q, i) => {o.position.set(...q); o.rotation.set(0, i, 0); o.scale.setScalar(0.8 + (i % 5) * 0.12); o.updateMatrix(); m.setMatrixAt(i, o.matrix);}); m.castShadow = true; return m;}, [pousses]);
	return (
		<group position={p}>
			<mesh geometry={boite(w + 2, 0.2, l)} material={terre2} position={[0, 0.0, l / 2]} receiveShadow />
			{Array.from({length: sillons}, (_, i) => <mesh key={i} geometry={boite(0.9, 0.35, l - 1)} material={terre} position={[-w / 2 + i * 1.6 + 0.8, 0.17, l / 2]} receiveShadow castShadow />)}
			<primitive object={inst} />
			{Array.from({length: Math.floor(l / 3)}, (_, i) => [-1, 1].map((c) => <mesh key={`${i}${c}`} geometry={boite(0.18, 1.3, 0.18)} material={bois} position={[c * (w / 2 + 1), 0.65, i * 3 + 0.5]} castShadow />))}
			{[-1, 1].map((c) => [0.6, 1.05].map((y) => <mesh key={`${c}${y}`} geometry={boite(0.1, 0.12, l)} material={bois} position={[c * (w / 2 + 1), y, l / 2]} castShadow />))}
			{[[w / 2 + 5, 14], [w / 2 + 6, 30], [-w / 2 - 6, 22]].map(([x, z], i) => <mesh key={i} geometry={cylindre(1.4, 1.8, 2.4, 10)} material={foin} position={[x, 1.2, z]} castShadow receiveShadow />)}
		</group>
	);
};
/** Houe (à poser en `objetD` : manche le long de l'avant-bras). */
export const Houe: React.FC = () => <group rotation={[Math.PI * 0.75, 0, 0]} position={[0, 0.1, 0]}>
	<mesh geometry={cylindre(0.07, 0.07, 4.2, 6)} material={matUni("#7a5530", 0.85)} position={[0, 1.2, 0]} castShadow />
	<mesh geometry={boite(0.9, 0.08, 0.45)} material={matUni("#3a3640", 0.45, 0.7)} position={[0, 3.25, 0.2]} rotation={[0.5, 0, 0]} castShadow />
</group>;
/** Colis ficelé (le livreur). */
export const Colis: React.FC = () => <group position={[0, -0.25, 0.45]}>
	<mesh geometry={boite(0.9, 0.7, 0.7)} material={matUni("#b08a5a", 0.9)} castShadow />
	<mesh geometry={boite(0.94, 0.08, 0.74)} material={matUni("#6a3a20", 0.8)} />
	<mesh geometry={boite(0.08, 0.74, 0.74)} material={matUni("#6a3a20", 0.8)} />
</group>;
/** Fin de journée sur le village (l'allumeur) : soleil bas orangé, ciel qui bleuit, ombres longues. */
export const ECL_VILLAGE_SOIR: Partial<Eclairage4Props> = {
	amb: "crepuscule", ciel: [[0, "#1a2a6a"], [0.5, "#5a6ab0"], [0.85, "#e8a07a"], [1, "#ffcf8a"]], brume: ["#c89a8a", 120, 520], hemi: ["#8a96e0", "#7a5a48", 1.3],
	soleil: {c: "#ff9a52", i: 3.2, dir: [-30, 8, 14], ombre: 45},
};
