// Objets génériques de « ville verticale » (kit cubique t4) : coupe de verre, échelle de bois cassée, cabine d'ascenseur vitrée.
// Faits pour « La maison la plus haute » (ville-absurde, v19, 22/12/2026), réutilisables partout. three + react seulement, aucun
// `new …Geometry/Material/Texture` dans le corps d'un rendu (tout en cache). Unités du monde t4 (un personnage de taille 1 fait ~5 de haut).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const cacheG = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.04) => {const k = `${w},${h},${d},${r}`; let g = cacheG.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const mat = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
	const k = c + JSON.stringify(o); let m = cacheM.get(k);
	if (!m) {m = new THREE.MeshPhysicalMaterial({color: c, roughness: 0.5, ...o}); cacheM.set(k, m);}
	return m;
};
const lumi = (c: string, f = 1) => {const k = `lumi${c}${f}`; let m = cacheM.get(k); if (!m) {m = new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(f), toneMapped: false}); cacheM.set(k, m);} return m;};
const VERRE = () => mat("#cfe8ff", {roughness: 0.04, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1});
const OR = () => mat("#e8b838", {metalness: 0.85, roughness: 0.28, clearcoat: 0.5});
const cacheTex = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cacheTex.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheTex.set(cle, t);}
	return t;
};
const enMain = (angle: number, roule: number, tourne: number, decal: number) => new THREE.Matrix4().makeRotationY(rad(tourne)).multiply(new THREE.Matrix4().makeRotationX(rad(90 + angle))).multiply(new THREE.Matrix4().makeRotationY(rad(roule))).multiply(new THREE.Matrix4().makeTranslation(0, decal, 0));
const Matrice: React.FC<{m: THREE.Matrix4; children: React.ReactNode}> = ({m, children}) => <group matrixAutoUpdate={false} matrix={m}>{children}</group>;

// ================================================================ coupe de verre
const geoCoupe = () => {const k = "coupe"; let g = cacheG.get(k); if (!g) {
	const pts = [[0, 0.46], [0.07, 0.5], [0.17, 0.62], [0.27, 0.8], [0.31, 0.95], [0.3, 1.02]].map(([x, y]) => new THREE.Vector2(x, y - 0.46));
	g = new THREE.LatheGeometry(pts, 20); cacheG.set(k, g);} return g as THREE.LatheGeometry;};
const geoLiquide = () => {const k = "coupe-liq"; let g = cacheG.get(k); if (!g) {
	const pts = [[0, 0.5], [0.15, 0.62], [0.25, 0.78], [0.27, 0.86]].map(([x, y]) => new THREE.Vector2(x, y - 0.46));
	g = new THREE.LatheGeometry(pts, 18); cacheG.set(k, g);} return g;};
/** @brique objets — coupe en verre sur pied (bol évasé, pied fin, base ronde) avec son liquide doré ; origine au milieu du pied, le bol vers +y, ~1,1 de haut × `s` ; `niveau` 0…1 (0 = vide, 0,8 = remplie), `cadre: "main"` (défaut, `objetD`/`objetG` d'un Perso4 : pied dans le poing, bol vers le haut quand l'avant-bras est tenu à l'horizontale ; `angle` 0 = droite, `roule`, `tourne`) ou "objet" (posée telle quelle, `p`, `r`) ; `s` = échelle (0,9 par défaut : la coupe fait la hauteur d'une main R6) ; `liquide` = couleur */
export const CoupeVerre: React.FC<{cadre?: "main" | "objet"; angle?: number; roule?: number; tourne?: number; s?: number; niveau?: number; liquide?: string; p?: V3; r?: V3}> =
({cadre = "main", angle = 0, roule = 0, tourne = 0, s = 0.9, niveau = 0.8, liquide = "#f3d36a", p = [0, 0, 0], r = [0, 0, 0]}) => {
	const verre = mat("#e8f4ff", {roughness: 0.03, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1, metalness: 0});
	const corps = (<group>
		<mesh geometry={geoCoupe()} material={verre} position={[0, 0.06, 0]} />
		{niveau > 0.02 && <mesh geometry={geoLiquide()} material={mat(liquide, {roughness: 0.1, transparent: true, opacity: 0.85, clearcoat: 1})} position={[0, 0.06, 0]} scale={[0.5 + 0.5 * cl(niveau), cl(niveau) * 0.9 + 0.1, 0.5 + 0.5 * cl(niveau)]} />}
		<mesh material={verre} position={[0, -0.18, 0]}><cylinderGeometry args={[0.025, 0.025, 0.46, 8]} /></mesh>
		<mesh material={verre} position={[0, -0.42, 0]}><cylinderGeometry args={[0.2, 0.22, 0.03, 18]} /></mesh>
		<mesh material={mat("#ffffff", {roughness: 0.2, clearcoat: 1})} position={[0.2, 0.5, 0.2]}><sphereGeometry args={[0.018, 6, 6]} /></mesh>
	</group>);
	if (cadre === "objet") return <group position={p} rotation={r} scale={s}>{corps}</group>;
	return <Matrice m={enMain(angle, roule, tourne, 0.08 * s)}><group scale={s}>{corps}</group></Matrice>;
};

// ================================================================ échelle de bois cassée
/** Hauteurs (y, depuis le pied) des barreaux d'une `EchelleCassee` et indice de celui qui manque : pour poser les mains et les pieds d'un personnage. */
export const barreauxEchelle = (h = 7, n = 9, manque = 4) => Array.from({length: n}, (_, i) => ({i, y: h * (0.09 + (i * 0.82) / (n - 1)), present: i !== manque}));
const BOIS_ECH = ["#b98a56", "#a87a48", "#c49660"];
/** @brique objets — échelle de bois cassée (deux montants clairs à nœuds, barreaux cloués, UN barreau manquant (deux clous restent), un montant fendu avec une écharde, pied de travers) ; origine au milieu du pied, montants le long de +y, face vers +z, ~1,6 de large × `h` de haut (7) ; `n` barreaux (9), `manque` = indice du barreau absent (4, −1 = aucun) ; `incline` (°) = inclinaison du sommet vers −z (mur derrière), `oscille` (radians) = balancement autour du pied (tenue au parent) */
export const EchelleCassee: React.FC<{h?: number; n?: number; manque?: number; incline?: number; oscille?: number; p?: V3; ry?: number}> = ({h = 7, n = 9, manque = 4, incline = 8, oscille = 0, p = [0, 0, 0], ry = 0}) => {
	const bar = useMemo(() => barreauxEchelle(h, n, manque), [h, n, manque]);
	const M = useMemo(() => ({bois: mat(BOIS_ECH[0], {roughness: 0.85}), bois2: mat(BOIS_ECH[1], {roughness: 0.85}), bois3: mat(BOIS_ECH[2], {roughness: 0.85}), clou: mat("#3a3a40", {metalness: 0.7, roughness: 0.4}), cassure: mat("#e8cf9a", {roughness: 0.9})}), []);
	const L = 0.8, ep = 0.2;
	const ycass = h * 0.47;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<group rotation={[rad(-incline) + oscille, 0, 0.0]}>
				{/* montant droit (de l'image : x > 0), entier */}
				<mesh geometry={rbox(ep, h, ep * 1.1, 0.03)} material={M.bois} position={[L, h / 2, 0]} castShadow />
				{/* montant gauche : fendu à ycass, le haut légèrement décalé et de travers */}
				<mesh geometry={rbox(ep, ycass - 0.12, ep * 1.1, 0.03)} material={M.bois2} position={[-L, (ycass - 0.12) / 2, 0]} castShadow />
				<group position={[-L, ycass + 0.12, 0]} rotation={[0, 0, rad(-2.5)]}>
					<mesh geometry={rbox(ep, h - ycass - 0.12, ep * 1.1, 0.03)} material={M.bois2} position={[0.04, (h - ycass - 0.12) / 2, 0.02]} castShadow />
				</group>
				{/* fente : bois clair de la cassure et écharde qui dépasse */}
				<mesh geometry={rbox(ep * 0.8, 0.26, ep * 1.14, 0.02)} material={M.cassure} position={[-L + 0.02, ycass, 0]} rotation={[0, 0, rad(10)]} />
				<mesh geometry={rbox(0.08, 0.6, 0.06, 0.01)} material={M.cassure} position={[-L - 0.14, ycass + 0.08, 0.13]} rotation={[0, 0, rad(22)]} />
				<mesh geometry={rbox(0.04, 0.3, 0.04, 0.01)} material={M.cassure} position={[-L + 0.1, ycass - 0.08, 0.13]} rotation={[0, 0, rad(-14)]} />
				{/* barreaux */}
				{bar.map((b) => b.present
					? <group key={b.i} position={[0, b.y, 0]} rotation={[0, 0, rad((b.i % 3 - 1) * 0.8)]}>
						<mesh geometry={rbox(2 * L - ep, 0.18, 0.2, 0.03)} material={b.i % 2 ? M.bois3 : M.bois} castShadow />
						{[-L, L].map((x) => <mesh key={x} material={M.clou} position={[x * 0.97, 0, 0.11]}><boxGeometry args={[0.06, 0.06, 0.03]} /></mesh>)}
					</group>
					: [-L, L].map((x) => <mesh key={x} material={M.clou} position={[x * 0.97, b.y, 0.115]}><boxGeometry args={[0.06, 0.06, 0.05]} /></mesh>))}
				{/* pied de travers : un montant reposé sur une cale */}
				<mesh geometry={rbox(0.34, 0.14, 0.3, 0.03)} material={M.bois2} position={[-L, 0.05, 0.02]} />
			</group>
		</group>
	);
};

// ================================================================ cabine d'ascenseur vitrée
const texEtage = (txt: string) => toile("asc-etage-" + txt, 256, 96, (g) => {
	g.fillStyle = "#14161c"; g.fillRect(0, 0, 256, 96); g.fillStyle = "#ffd878"; g.font = "bold 66px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 52);
});
/** @brique objets — cabine d'ascenseur vitrée à cadre doré (sol de marbre clair, plafond à plafonnier, montants d'angle, trois parois de verre, deux portes de verre coulissantes `ouvert` 0…1 qui rentrent derrière les panneaux fixes, main courante, tableau de commande doré avec bouton lumineux, afficheur d'étage) ; origine = centre du sol, façade vers +z ; ~5 de large × 4,4 de profondeur × `haut` (7,6) ; ouverture de porte 3,3 de large × 6,6 de haut (un personnage de taille 1,15 passe sans se pencher) ; `etage` = texte de l'afficheur, `bouton` 0…1 (lumineux), `lumiere` 0…1 (plafonnier) */
export const CabineAscenseur: React.FC<{ouvert?: number; haut?: number; etage?: string; bouton?: number; lumiere?: number; p?: V3; ry?: number; echelle?: number}> = ({ouvert = 0, haut = 7.6, etage = "200", bouton = 0, lumiere = 1, p = [0, 0, 0], ry = 0, echelle = 1}) => {
	const W = 5, D = 4.4, fh = 0.28, pa = 0.22, ouv = cl(ouvert);
	const marbre = useMemo(() => mat("#efe9df", {roughness: 0.25, clearcoat: 0.8}), []);
	const verre = VERRE(), or = OR();
	const hl = haut - 0.5;                           // hauteur utile (du sol au plafond)
	const lp = 3.3, lpp = (W - lp) / 2;               // porte : 3,3 ; panneau fixe de chaque côté : 0,85
	return (
		<group position={p} rotation={[0, ry, 0]} scale={echelle}>
			{/* sol et plafond */}
			<mesh geometry={rbox(W, fh, D, 0.05)} material={marbre} position={[0, fh / 2, 0]} receiveShadow castShadow />
			<mesh geometry={rbox(W + 0.1, 0.1, D + 0.1, 0.03)} material={or} position={[0, fh + 0.01, 0]} />
			<mesh geometry={rbox(W + 0.2, 0.34, D + 0.2, 0.05)} material={or} position={[0, haut - 0.17, 0]} castShadow />
			<mesh geometry={rbox(1.6, 0.06, 1.2, 0.02)} material={lumi("#fff4d8", 0.4 + 0.7 * lumiere)} position={[0, haut - 0.37, 0]} />
			{/* montants d'angle */}
			{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <mesh key={i} geometry={rbox(pa, haut - 0.4, pa, 0.04)} material={or} position={[sx * (W / 2 - pa / 2), haut / 2, sz * (D / 2 - pa / 2)]} castShadow />)}
			{/* parois de verre : fond et côtés */}
			<mesh material={verre} position={[0, fh + hl / 2 - 0.1, -D / 2 + 0.02]}><planeGeometry args={[W - pa * 2, hl - 0.3]} /></mesh>
			{[-1, 1].map((s) => <mesh key={s} material={verre} position={[s * (W / 2 - 0.02), fh + hl / 2 - 0.1, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[D - pa * 2, hl - 0.3]} /></mesh>)}
			{[-1, 1].map((s) => <mesh key={s} geometry={rbox(0.06, 0.08, D - pa * 2, 0.02)} material={or} position={[s * (W / 2 - 0.05), haut * 0.46, 0]} />)}
			{/* façade : montant central haut et bas, panneaux fixes et portes coulissantes */}
			<mesh geometry={rbox(W, 0.14, 0.2, 0.03)} material={or} position={[0, fh + 0.07 + 0.02, D / 2 - 0.1]} />
			<mesh geometry={rbox(W, 0.24, 0.24, 0.03)} material={or} position={[0, haut - 0.52, D / 2 - 0.12]} />
			{[-1, 1].map((s) => <mesh key={s} material={verre} position={[s * (lp / 2 + lpp / 2), fh + hl / 2 - 0.1, D / 2 - 0.08]}><planeGeometry args={[lpp, hl - 0.3]} /></mesh>)}
			{[-1, 1].map((s) => {
				// chaque porte (largeur lp/2) glisse vers l'extérieur et passe DERRIÈRE le panneau fixe (z plus reculé)
				const dx = s * (lp / 4 + ouv * (lp / 2 - 0.05)), dz = -0.14 * ouv;
				return (<group key={s} position={[dx, fh + (hl - 0.3) / 2 + 0.05, D / 2 - 0.1 + dz]}>
					<mesh material={verre}><planeGeometry args={[lp / 2, hl - 0.3]} /></mesh>
					<mesh geometry={rbox(0.1, hl - 0.3, 0.08, 0.02)} material={or} position={[-s * (lp / 4 - 0.05), 0, 0.01]} />
					<mesh geometry={rbox(0.1, hl - 0.3, 0.08, 0.02)} material={or} position={[s * (lp / 4 - 0.05), 0, 0.01]} />
					<mesh geometry={rbox(lp / 2, 0.08, 0.08, 0.02)} material={or} position={[0, (hl - 0.3) / 2 - 0.04, 0.01]} />
					<mesh geometry={rbox(lp / 2, 0.08, 0.08, 0.02)} material={or} position={[0, -(hl - 0.3) / 2 + 0.04, 0.01]} />
				</group>);
			})}
			{/* main courante au fond et tableau de commande dans l'angle avant droit */}
			<mesh geometry={rbox(W - 1.2, 0.1, 0.12, 0.03)} material={or} position={[0, 3.0, -D / 2 + 0.3]} />
			<group position={[W / 2 - 0.6, 3.4, D / 2 - 0.34]}>
				<mesh geometry={rbox(0.5, 1.4, 0.1, 0.03)} material={or} />
				{[0.4, 0.1, -0.2].map((y, i) => <mesh key={i} material={i === 0 ? lumi("#ffe08a", 0.35 + 1.3 * cl(bouton)) : mat("#f6f0e0", {roughness: 0.3})} position={[0, y, 0.06]}><cylinderGeometry args={[0.1, 0.1, 0.04, 14]} /></mesh>)}
			</group>
			{/* afficheur d'étage au-dessus des portes */}
			<mesh position={[0, haut - 0.95, D / 2 - 0.02]}><planeGeometry args={[1.5, 0.56]} /><meshBasicMaterial map={texEtage(etage)} toneMapped={false} /></mesh>
		</group>
	);
};
