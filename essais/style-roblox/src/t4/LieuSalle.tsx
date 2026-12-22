// Grande salle de l'académie (décor t4, 15/12/2026), relevée sur « The Black Orb » (out/t4/ref/decors/salle/) :
// nef de pierre brune à moellons, damier de marbre bleu et blanc, allée bleue bordée d'or jusqu'à l'estrade,
// boiserie haute derrière une rangée de trônes, barre d'or, rosace, vitraux étroits en grille, piliers ocre à bannières,
// tribunes d'élèves sur les côtés, grande porte en ogive au fond, arcs diaphragmes, plafond de bois, bougies flottantes.
// Lumière embarquée : bougies flottantes (grappes de lumières chaudes), torches des piliers, faisceaux colorés des
// vitraux, chandeliers de l'allée, orbe. Repère local : sol en y = 0, estrade vers -z, porte vers +z.
import React, {useMemo} from "react";
import * as THREE from "three";
import {Chandelier, Orbe, Rosace, V3, Vitrail} from "./Decor4";
import {Flamme} from "./Decor4";
import {Rosace4, Banniere4, cadreOgive, pointsOgive, Faisceau, Foule, Halo, Lot, Maillages, murPerce, panneauOgive, Place, Point, Poussiere, Rayon, Torche, boite, cylindre, rad} from "./Archi4";
import {bois2, damier2, enduit, matJeu, matLumi, matUni, PAL, pierre2, Symbole} from "./Mat4";
import {halo} from "./Tex4";
import {ADDITIF} from "./Archi4";
import type {Eclairage4Props} from "./Eclairage4";
import {Perso4, usePret4} from "./Perso4";
import {ELEVES} from "./Troupe4";
import type {Expr} from "./Visage4";
import {CandelabresOrbe, OrbeFissuree, VerreSombre} from "./OrbeSombre5";

/** Deux rangs d'élèves debout de chaque côté de l'allée, tournés vers elle (vrais personnages t4). */
const Eleves: React.FC<{t: number; exalte: number}> = ({t, exalte}) => {
	const pret = usePret4();
	if (!pret) return null;
	return <>{Array.from({length: 24}, (_, i) => {
		const cote = i % 2 ? 1 : -1, k = Math.floor(i / 2), rang = k % 2, z = 18 - Math.floor(k / 2) * 4.6 - rang * 1.8, x = cote * (6.0 + rang * 2.4);
		if (z < -12) return null;
		const l = exalte * (0.55 + 0.45 * Math.sin(t * 6.5 + i * 1.7));
		return <Perso4 key={i} nom={"S" + i} {...ELEVES[(i * 5) % ELEVES.length]} pos={[x, 0, z]} lacet={cote > 0 ? -82 - rang * 10 : 82 + rang * 10} t={t + i * 0.4} ampl={0.3}
			expr={(["neutre", "calme", "sourire", "neutre", "surpris", "mepris"][i % 6]) as Expr} a={{brasD: [168 * l + 6, 12], brasG: [160 * l + 4, 12]}} />;
	})}</>;
};

export const SALLE2 = {O: [3000, 0, 0] as V3, L: 56, Z0: -56, Z1: 40, H: 46, orbe: [0, 0, -22] as V3};
const {L, Z0, Z1, H} = SALLE2;
const P = Z1 - Z0, ZC = (Z0 + Z1) / 2;
const PILIERS = [-44, -32, -20, -8, 4, 16, 28];
const MAISONS: [string, Symbole][] = [["#b3202a", "flamme"], ["#23348c", "goutte"], ["#1f6a3a", "feuille"], ["#d9a320", "eclair"], ["#6a2a9a", "etoile"], ["#1e5a9a", "cle"]];

/** Bougies flottantes sous la voûte (sans ombre portée : sinon des traits noirs sur le sol). */
const BougiesFlottantes4: React.FC<{t: number; n: number; centre: V3; etendue: V3}> = ({t, n, centre, etendue}) => {
	const pts = useMemo(() => {const r = alea2(n * 7 + 1); return Array.from({length: n}, () => [r() - 0.5, r() - 0.5, r() - 0.5, r() * 9]);}, [n]);
	const cire = matUni("#f3ead0", 0.55);
	return <>{pts.map(([x, y, z, g], i) => <group key={i} position={[centre[0] + x * etendue[0], centre[1] + y * etendue[1] + Math.sin(t * 0.8 + g) * 0.35, centre[2] + z * etendue[2]]}>
		<mesh geometry={cylindre(0.11, 0.11, 0.6, 8)} material={cire} position={[0, 0.3, 0]} />
		<Flamme p={[0, 0.6, 0]} t={t} g={g} />
	</group>)}</>;
};
/** Reflet de la salle pour l'orbe éteinte (a22, v2) : panorama équirectangulaire peint en canvas — murs bruns sombres,
 * vitraux en ogive colorés sur l'horizon, rosace, rangée de bougies et torches chaudes, damier bleu en bas. */
let ENV_ORBE: THREE.Texture | null = null;
const envOrbe = () => {
	if (ENV_ORBE) return ENV_ORBE;
	const W = 1024, Hc = 512, c = document.createElement("canvas"); c.width = W; c.height = Hc;
	const g = c.getContext("2d")!;
	const fond = g.createLinearGradient(0, 0, 0, Hc);
	fond.addColorStop(0, "#0a0608"); fond.addColorStop(0.35, "#22140f"); fond.addColorStop(0.5, "#2e1c14"); fond.addColorStop(0.52, "#141a3a"); fond.addColorStop(1, "#05060f");
	g.fillStyle = fond; g.fillRect(0, 0, W, Hc);
	// damier bleu et blanc (bas), en perspective grossière
	for (let y = 270; y < Hc; y += 18) for (let x = 0; x < W; x += 36) if (((x / 36) + Math.floor((y - 270) / 18)) % 2 === 0) {g.fillStyle = `rgba(190,200,240,${0.16 * (1 - (y - 270) / 260)})`; g.fillRect(x, y, 36, 18);}
	// vitraux en ogive : bandes de couleurs vives
	const VC = ["#ff3b3b", "#3a8cff", "#ffd03a", "#3ad06a", "#b04bff", "#ff8a2a"];
	for (let i = 0; i < 14; i++) {
		const x = 20 + i * 73 + (i % 3) * 6, w = 26, y0 = 120 + (i % 2) * 10, h = 120;
		g.save(); g.beginPath(); g.moveTo(x, y0 + h); g.lineTo(x, y0 + 18); g.quadraticCurveTo(x, y0, x + w / 2, y0 - 10); g.quadraticCurveTo(x + w, y0, x + w, y0 + 18); g.lineTo(x + w, y0 + h); g.closePath(); g.clip();
		for (let k = 0; k < 8; k++) {g.fillStyle = VC[(i + k) % VC.length]; g.fillRect(x, y0 - 10 + k * 17, w, 17);}
		g.restore();
	}
	// rosace
	for (let r = 46; r > 0; r -= 9) {g.fillStyle = VC[(r / 9) % VC.length | 0]; g.beginPath(); g.arc(W * 0.5, 70, r, 0, 7); g.fill();}
	// bougies flottantes et torches : points chauds
	let a = 12345; const rd = () => {a = (a * 9301 + 49297) % 233280; return a / 233280;};
	for (let i = 0; i < 160; i++) {const x = rd() * W, y = 20 + rd() * 90, r = 1.5 + rd() * 2.5; const gr = g.createRadialGradient(x, y, 0, x, y, r * 3); gr.addColorStop(0, "#fff2c8"); gr.addColorStop(0.35, "rgba(255,170,80,0.9)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);}
	for (let i = 0; i < 10; i++) {const x = 50 + i * 102, y = 215, gr = g.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, "#fff4d0"); gr.addColorStop(0.3, "rgba(255,150,60,0.9)"); gr.addColorStop(1, "rgba(255,110,30,0)"); g.fillStyle = gr; g.fillRect(x - 22, y - 22, 44, 44);}
	// grande porte claire (jour) d'un côté
	const gp = g.createRadialGradient(W * 0.02, 230, 0, W * 0.02, 230, 60); gp.addColorStop(0, "#fff0d0"); gp.addColorStop(1, "rgba(255,230,190,0)"); g.fillStyle = gp; g.fillRect(0, 150, 80, 160);
	const T = new THREE.CanvasTexture(c); T.mapping = THREE.EquirectangularReflectionMapping; T.colorSpace = THREE.SRGBColorSpace;
	ENV_ORBE = T; return T;
};
let MAT_VERRE: THREE.MeshPhysicalMaterial | null = null;
/** Verre fumé de l'orbe éteinte : sombre, très lisse, reflète la salle (envOrbe) et les vraies lumières (bougies, torches). */
const matVerre = () => MAT_VERRE ??= new THREE.MeshPhysicalMaterial({color: "#2a2238", metalness: 0.55, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, envMap: envOrbe(), envMapIntensity: 1.35, sheen: 0.4, sheenColor: new THREE.Color("#6a5aa0"), iridescence: 0.25});
/** Étoile à 4 branches (texture) pour la lueur au cœur de l'orbe. */
let TEX_ETOILE: THREE.Texture | null = null;
const etoileTex = () => {
	if (TEX_ETOILE) return TEX_ETOILE;
	const N = 256, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d")!, m = N / 2;
	const gr = g.createRadialGradient(m, m, 0, m, m, m * 0.35); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = gr; g.fillRect(0, 0, N, N);
	for (const [w, l] of [[0.035, 1], [0.02, 0.62]] as [number, number][]) for (const rot of l === 1 ? [0, Math.PI / 2] : [Math.PI / 4, -Math.PI / 4]) {
		g.save(); g.translate(m, m); g.rotate(rot);
		const lg = g.createLinearGradient(-m * l, 0, m * l, 0); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,1)"); lg.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = lg; g.beginPath(); g.moveTo(-m * l, 0); g.lineTo(0, -N * w); g.lineTo(m * l, 0); g.lineTo(0, N * w); g.closePath(); g.fill(); g.restore();
	}
	TEX_ETOILE = new THREE.CanvasTexture(c); return TEX_ETOILE;
};
/** Lueur au cœur de l'orbe éteinte, vue à travers le verre (dessinée par-dessus : depthTest coupé, ordre 20). */
const LueurCoeur: React.FC<{l: number; t: number}> = ({l, t}) => {
	const s = 0.18 + 3.4 * l * l, pul = 1 + Math.sin(t * 13) * 0.08 * (1 - l);
	const sp = (tex: THREE.Texture, taille: number, o: number, c: string, rot = 0) => <sprite scale={[taille, taille, 1]} renderOrder={20}><spriteMaterial map={tex} color={c} rotation={rot} transparent opacity={o} depthTest={false} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>;
	return <group position={[0, 3.95, 0]}>
		{sp(halo(), s * 4.5 * pul, 0.32 + 0.4 * l, "#cfd8ff")}
		{sp(etoileTex(), s * 2.4 * pul, 1, "#ffffff", t * 0.15)}
		{sp(halo(), s * 0.9, 1, "#ffffff")}
	</group>;
};
/** Orbe de la salle (lumière v2) : vraie boule de lumière sur socle de pierre, quatre griffes d'or basses qui la tiennent,
 * cœur blanc, halo, lumière ponctuelle à ombres qui pose une flaque colorée sur le damier et les personnages proches.
 * État (16/12/2026, a22) : `k` = intensité (1 = réglage d'origine, 0 = éteinte : verre fumé sombre qui reflète la salle,
 * plus de lumière, > 1 = flash) ; `lueur` 0…1 = lueur blanche au centre d'une orbe éteinte (0,02 = minuscule point, 1 = remplit l'orbe). */
const OrbeLumineuse: React.FC<{p: V3; c: string; t: number; k?: number; lueur?: number; sombre?: number; fissure?: boolean}> = ({p, c, t, k = 1, lueur = 0, sombre = 0, fissure = false}) => {
	const pierre = matJeu("salle-gris", pierre2("estrade", ["#8a8494", "#958e9c", "#77708a", "#9c96a8"], "#2a2634", 4), 4);
	const or = matUni("#d6a437", 0.32, 0.75), pulse = 1 + Math.sin(t * 3.1) * 0.05;
	const kq = Math.round(Math.max(0, k) * 20) / 20, eteinte = kq < 0.05;
	return (
		<group position={p}>
			<mesh geometry={cylindre(1.9, 2.2, 0.6, 24)} material={pierre} position={[0, 0.3, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(0.85, 1.4, 2.0, 24)} material={pierre} position={[0, 1.6, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(1.15, 0.9, 0.25, 24)} material={or} position={[0, 2.72, 0]} castShadow />
			{Array.from({length: 4}, (_, i) => {const a = (i / 4) * Math.PI * 2 + 0.4; return <mesh key={i} geometry={boite(0.16, 1.0, 0.3)} material={or} position={[Math.cos(a) * 0.95, 3.15, Math.sin(a) * 0.95]} rotation={[0, -a, rad(-22)]} castShadow />;})}
			{eteinte ? <>
				{fissure ? <group position={[0, 3.95, 0]}><OrbeFissuree r={1.15} env={envOrbe()} t={t} /></group> : sombre > 0.005 ? <VerreSombre p={[0, 3.95, 0]} r={1.15} t={t} sombre={sombre} env={envOrbe()} /> : <mesh material={matVerre()} position={[0, 3.95, 0]} scale={1.15}><sphereGeometry args={[1, 64, 40]} /></mesh>}
				{sombre > 0.005 && <Point p={[0, 3.95, 1.6]} c="#7a3ad8" i={10 * sombre} portee={6} />}
				{lueur > 0.001 && <><LueurCoeur l={lueur} t={t} /><Point p={[0, 3.95, 0]} c="#e8ecff" i={6 + 120 * lueur * lueur} portee={12} /></>}
			</> : <>
				<mesh material={matLumi(c, 1.6 * Math.min(kq, 1.6))} position={[0, 3.95, 0]} scale={1.15}><sphereGeometry args={[1, 32, 20]} /></mesh>
				<mesh material={matLumi("#ffffff", 2.2)} position={[0, 3.95, 0]} scale={0.6 * Math.min(1, kq)}><sphereGeometry args={[1, 20, 14]} /></mesh>
				<Halo p={[0, 3.95, 0]} c={c} s={9 * pulse * Math.min(1.6, kq)} o={0.5} />
				<Halo p={[0, 3.95, 0]} c="#ffffff" s={3.2 * Math.min(1.4, kq)} o={0.5} />
			</>}
			<Point p={[0, 3.95, 0]} c={c} i={60 * pulse * kq} portee={26} ombre taille={1024} biais={-0.002} />
		</group>
	);
};
/** Moitié de vantail en ogive (cote 1 = droite, -1 = gauche) : de l'axe (x = 0) au piédroit, gond au piédroit. */
const vantail = (w: number, h: number, k: number, cote: 1 | -1) => {
	const pts = pointsOgive(0, 0, w, h, k), arc = pts.slice(3, 3 + (pts.length - 3) / 2);
	const demi = [new THREE.Vector2(0, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), ...arc, new THREE.Vector2(0, arc[arc.length - 1].y)];
	const g = new THREE.ExtrudeGeometry(new THREE.Shape(demi.map((v) => new THREE.Vector2(v.x * cote, v.y))), {depth: 0.5, bevelEnabled: false, curveSegments: 12});
	const p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
	g.translate(-cote * w / 2, 0, -0.25);
	return g;
};
/** Grande porte mobile (a22) : deux vantaux cloutés qui pivotent sur leurs gonds vers l'intérieur ; derrière, le jour (sol clair,
 * fond lumineux, lumière qui entre). `ouv` 0 = fermée, 1 = grande ouverte (90°). */
const PorteMobile: React.FC<{ouv: number; t: number}> = ({ouv, t}) => {
	const W = 11, Hh = 13, K = 1.5;
	const geos = useMemo(() => [vantail(W, Hh, K, 1), vantail(W, Hh, K, -1)], []);
	const porte = matJeu("salle-porte", bois2("porte", "#4a2614", 7), [3, 6], {rug: 0.8}), fer = matUni("#1e1b22", 0.5, 0.75);
	const a = ouv * rad(88), jour = Math.min(1, ouv * 3);
	return (
		<group>
			{[1, -1].map((c, i) => (
				<group key={c} position={[c * W / 2, 0, Z1 - 0.3]} rotation={[0, -c * a, 0]}>
					<mesh geometry={geos[i]} material={porte} castShadow receiveShadow />
					{[2.5, 6.5, 10.5].map((y) => <mesh key={y} geometry={boite(W / 2 - 0.4, 0.35, 0.12)} material={fer} position={[-c * W / 4, y, -0.3]} castShadow />)}
					<mesh geometry={cylindre(0.3, 0.3, 0.2, 10)} material={matUni("#b08a3a", 0.35, 0.7)} position={[-c * (W / 2 - 0.9), 6.2, -0.4]} rotation={[Math.PI / 2, 0, 0]} />
				</group>
			))}
			{/* dehors : parvis clair, ciel de jour, lumière qui entre par l'ouverture */}
			<mesh geometry={boite(40, 0.2, 40)} material={matUni("#c8b48a", 0.9)} position={[0, -0.1, Z1 + 21]} receiveShadow />
			<mesh position={[0, 15, Z1 + 30]}><planeGeometry args={[80, 40]} /><meshBasicMaterial color={new THREE.Color("#ffe6b8").multiplyScalar(1.6)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			<Faisceau de={[0, 9, Z1 + 14]} vers={[0, 0, Z1 - 16]} c="#fff0d0" i={1400 * jour} angle={24} portee={60} penombre={0.5} />
			<Rayon de={[0, 10, Z1 + 2]} vers={[0, 0, Z1 - 18]} c="#ffe8c0" r0={4} r1={7} o={0.6 * jour} />
			<Halo p={[0, 6, Z1 + 1]} c="#ffe8c0" s={22} o={0.25 * jour * (1 + Math.sin(t) * 0.02)} />
		</group>
	);
};
/** Trône à haut dossier en ogive : cadre d'or, velours, fleurons. Regarde vers +z. */
const Trone: React.FC<{p: V3; c: string; h?: number; ry?: number}> = ({p, c, h = 6.5, ry = 0}) => {
	const or = matUni("#d6a437", 0.32, 0.75), velours = matJeu(`velours-${c}`, enduit(`velours-${c}`, c), 2, {rug: 0.95});
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={boite(3.2, 2.2, 2.8)} material={or} position={[0, 1.1, 0]} castShadow receiveShadow />
			<mesh geometry={boite(2.8, 0.5, 2.5)} material={velours} position={[0, 2.45, 0.1]} castShadow receiveShadow />
			<mesh geometry={cadreOgive(2.6, h - 2.6, 1.4, 0.35, 0.5)} material={or} position={[0, 2.2, -1.2]} castShadow />
			<mesh geometry={panneauOgive(2.6, h - 2.6, 1.4)} material={velours} position={[0, 2.2, -1.2]} />
			<mesh geometry={boite(3.3, h, 0.4)} material={or} position={[0, h / 2, -1.5]} castShadow />
			{[-1, 1].map((k) => <React.Fragment key={k}>
				<mesh geometry={boite(0.45, 1.2, 2.6)} material={or} position={[k * 1.55, 3.0, 0]} castShadow />
				<mesh material={or} position={[k * 1.55, h + 0.5, -1.5]} castShadow><coneGeometry args={[0.28, 1.4, 6]} /></mesh>
			</React.Fragment>)}
			<mesh material={or} position={[0, h + 1.1, -1.5]} castShadow><coneGeometry args={[0.35, 2.0, 6]} /></mesh>
		</group>
	);
};

/** Tribune d'élèves le long d'un mur : gradins de bois, balustrade, figurants en uniforme des maisons. `cote` = -1 (gauche) ou 1. */
export const placesTribune = (cote: number, z0: number, z1: number, rangs = 4, seed = 1): Place[] => {
	const r = alea2(seed), pl: Place[] = [];
	for (let k = 0; k < rangs; k++) for (let z = z0 + 1; z < z1 - 0.8; z += 1.75) {
		if (r() < 0.06) continue;
		pl.push({x: cote * (20.35 + k * 2.1 + (r() - 0.5) * 0.3), y: 1.1 * (k + 1) - 0.2, z: z + (r() - 0.5) * 0.5, lacet: -cote * Math.PI / 2 + (r() - 0.5) * 0.5});
	}
	return pl;
};
const alea2 = (s: number) => {let a = s * 9301 + 49297; return () => {a = (a * 9301 + 49297) % 233280; return a / 233280;};};

/** Places des tribunes (les deux côtés) : sert aussi à remplacer une partie de la foule en blocs par de vrais personnages. */
export const PLACES_TRIBUNE = () => [...placesTribune(-1, -40, 26, 4, 3), ...placesTribune(1, -40, 26, 4, 7)];
/** `orbeK`/`orbeLueur` : état de l'orbe (voir OrbeLumineuse) ; `porte` (0…1) : grande porte mobile au lieu des vantaux fixes ;
 * `foulePlaces` : filtre des places de la foule en blocs (les places retirées sont occupées par de vrais personnages). */
export const GrandeSalle: React.FC<{t: number; bougies?: number; orbe?: string | null; foule?: boolean; eleves?: boolean; exalte?: number; orbeK?: number; orbeLueur?: number; porte?: number; foulePlaces?: (p: Place) => boolean; orbeSombre?: number; candelabres?: boolean; aspire?: number; orbeFissure?: boolean; nuit?: boolean}> = ({t, bougies = 150, orbe = "#ff9ae6", foule = true, eleves = true, exalte = 0, orbeK = 1, orbeLueur = 0, porte, foulePlaces, orbeSombre = 0, candelabres = false, aspire = 0, orbeFissure = false, nuit = false}) => {
	const mobile = porte !== undefined;
	const lots = useMemo(() => {
		const mur = matJeu("salle-mur", pierre2("salle", PAL.salle, "#2a201a", 6), 6, {relief: 1.1});
		const ocre = matJeu("salle-ocre", pierre2("ocre", PAL.ocre, "#4a3a26", 5), 5);
		const gris = matJeu("salle-gris", pierre2("estrade", ["#8a8494", "#958e9c", "#77708a", "#9c96a8"], "#2a2634", 4), 4);
		const boiserie = matJeu("salle-boiserie", bois2("boiserie", "#6a3420", 8), [4, 6], {rug: 0.7});
		const plafond = matJeu("salle-plafond", bois2("plafond", "#3a2216", 6, 512, false), 6, {rug: 0.9});
		const gradin = matJeu("salle-gradin", bois2("gradin", "#5a3420", 5, 512, false), 3, {rug: 0.8});
		const or = matUni("#d6a437", 0.32, 0.75), fer = matUni("#1e1b22", 0.5, 0.75), poutre = matUni("#2a1a10", 0.85);
		// enveloppe (murs, arcs, plafond) : ne projette pas d'ombre, sinon le plafond éteint la lumière du haut ; objets : ombres
		const l = new Lot(), env = new Lot();
		// murs : côtés, fond, entrée (épais, percés au fond pour la porte)
		for (const c of [-1, 1]) env.box(mur, [c * (L / 2 + 0.6), H / 2, ZC], [1.2, H, P]);
		env.add(mur, murPerce(L, H, 1.2), [0, 0, Z0 - 0.6]);
		env.add(mur, murPerce(L, H, 1.2, [{x: 0, y: 0, w: 11, h: 13, k: 1.5}, {x: -16, y: 9, w: 3, h: 12, k: 1.6}, {x: 16, y: 9, w: 3, h: 12, k: 1.6}]), [0, 0, Z1 + 0.6]);
		l.add(ocre, cadreOgive(11, 13, 1.5, 1.4, 1.6), [0, 0, Z1 - 0.3]);
		// piliers ocre (base, fût, chapiteau) + arcs diaphragmes brisés
		for (const z of PILIERS) for (const c of [-1, 1]) {
			const x = c * (L / 2 - 1.3);
			l.box(ocre, [x, 1.0, z], [3.4, 2, 3.4]); env.box(ocre, [x, H / 2, z], [2.6, H, 2.6]); l.box(ocre, [x, 26.5, z], [3.4, 1.2, 3.4]);
			l.box(ocre, [x, 13, z], [3.0, 0.6, 3.0]);
		}
		for (const z of PILIERS) env.add(mur, murPerce(L, H, 1.4, [{x: 0, y: 0, w: L - 6, h: 17, k: 1.02}]), [0, 0, z]);
		for (const z of PILIERS) env.add(ocre, cadreOgive(L - 6, 17, 1.02, 0.7, 1.8), [0, 0, z]);
		// plafond de bois, poutres longitudinales
		env.add(plafond, boite(L, 0.6, P), [0, H, ZC]);
		for (const x of [-18, -6, 6, 18]) env.box(poutre, [x, H - 1, ZC], [1.0, 1.4, P]);
		// sol : plinthe de pierre au pied des murs
		for (const c of [-1, 1]) l.box(gris, [c * (L / 2 - 0.4), 0.6, ZC], [0.8, 1.2, P]);
		// estrade à deux marches
		l.box(gris, [0, 0.55, Z0 + 6], [38, 1.1, 12]); l.box(gris, [0, 0.3, Z0 + 12.6], [30, 0.6, 1.6]);
		l.box(or, [0, 1.12, Z0 + 12.02], [38, 0.08, 0.15]);
		// boiserie haute derrière les trônes : lames, battants, barre d'or, corniche
		l.add(boiserie, boite(30, 13, 0.6), [0, 1.1 + 6.5, Z0 + 0.4]);
		for (let i = 0; i <= 12; i++) l.box(matUni("#3a1a10", 0.75), [-15 + i * 2.5, 7.6, Z0 + 0.8], [0.35, 13, 0.35]);
		l.box(or, [0, 14.3, Z0 + 0.9], [31.5, 0.6, 1.2]); l.box(or, [0, 1.4, Z0 + 0.9], [31.5, 0.4, 0.9]);
		// tribunes : gradins de bois + balustrade (côtés, entre z = -40 et 26)
		for (const c of [-1, 1]) {
			for (let k = 0; k < 4; k++) {const x0 = 19.3 + k * 2.1, w = L / 2 - x0; l.box(gradin, [c * (x0 + w / 2), 0.55 * (k + 1), -7], [w, 1.1 * (k + 1), 66]);}
			l.box(gradin, [c * 19.2, 1.1, -7], [0.3, 2.2, 66]);
			for (let z = -40; z <= 26; z += 2.2) l.box(or, [c * 19.2, 2.5, z], [0.25, 0.25, 0.25]);
			l.box(or, [c * 19.2, 2.3, -7], [0.35, 0.18, 66]);
		}
		// grande porte d'entrée : vantaux de bois cloutés, pentures de fer
		const porte = matJeu("salle-porte", bois2("porte", "#4a2614", 7), [3, 6], {rug: 0.8});
		// porte mobile (a22) : pas de vantaux fixes, sinon l'ouverture reste bouchée derrière les vantaux qui pivotent
		if (!mobile) {
			l.add(porte, panneauOgive(11, 13, 1.5), [0, 0, Z1 - 0.05], [0, Math.PI, 0]);
			for (const y of [2.5, 6.5, 10.5]) l.box(fer, [0, y, Z1 - 0.15], [10.6, 0.35, 0.12]);
			l.box(fer, [0, 9, Z1 - 0.15], [0.25, 17, 0.14]);
		}
		// petites portes latérales (côté estrade) dans les murs
		for (const c of [-1, 1]) {l.add(ocre, cadreOgive(5, 8, 1.5, 0.9, 1.2), [c * (L / 2 - 0.2), 0, -50], [0, Math.PI / 2, 0]); l.add(porte, panneauOgive(5, 8, 1.5), [c * (L / 2 - 0.05), 0, -50], [0, -c * Math.PI / 2, 0]);}
		return {obj: l.fusion(), env: env.fusion()};
	}, [mobile]);
	const sol = matJeu("salle-damier", damier2("salle", "#2b3fa8", "#ecebf2"), 6, {rug: 0.35, relief: 0.8});
	const tapis = matUni("#1d2a8e", 0.92);
	const or = matUni("#d6a437", 0.32, 0.75);
	const places = useMemo(() => PLACES_TRIBUNE().filter((q) => (foulePlaces ? foulePlaces(q) : true)), [foulePlaces]);
	const vac = (g: number) => 1 + Math.sin(t * 9 + g) * 0.04;
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			{/* sol de marbre, allée, cercle de l'orbe */}
			<mesh geometry={boite(L, 0.2, P)} material={sol} position={[0, -0.1, ZC]} receiveShadow />
			<mesh geometry={boite(7, 0.06, Z1 - (Z0 + 13.4))} material={tapis} position={[0, 0.03, (Z1 + Z0 + 13.4) / 2]} receiveShadow />
			{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.4, 0.07, Z1 - (Z0 + 13.4))} material={or} position={[c * 3.7, 0.035, (Z1 + Z0 + 13.4) / 2]} receiveShadow />)}
			<group position={[SALLE2.orbe[0], 0.085, SALLE2.orbe[2]]} rotation={[-Math.PI / 2, 0, 0]}>
				<mesh material={tapis} receiveShadow><circleGeometry args={[7.5, 64]} /></mesh>
				{[7.5, 5.4].map((r) => <mesh key={r} material={or} position={[0, 0, 0.01]} receiveShadow><ringGeometry args={[r - 0.2, r + 0.2, 64]} /></mesh>)}
				{["#ff3b3b", "#ffb21f", "#3ecf5a", "#27b6ff", "#8a4bff", "#ffe14a"].map((c, i) => {const a = (i / 6) * Math.PI * 2 + 0.5; return <mesh key={i} material={matUni(c, 0.45)} position={[Math.cos(a) * 6.45, Math.sin(a) * 6.45, 0.015]} receiveShadow><circleGeometry args={[0.6, 24]} /></mesh>;})}
			</group>
			{orbe && <OrbeLumineuse t={t} c={orbe} p={SALLE2.orbe} k={orbeK} lueur={orbeLueur} sombre={orbeSombre} fissure={orbeFissure} />}
			{candelabres && <CandelabresOrbe orbe={[SALLE2.orbe[0], 3.95, SALLE2.orbe[2]]} t={t} aspire={aspire} />}
				{mobile && <PorteMobile ouv={porte!} t={t} />}
			{/* trônes sur l'estrade */}
			{[-9, -4.5, 0, 4.5, 9].map((x, i) => <Trone key={x} p={[x, 1.1, Z0 + 5]} c={i === 2 ? "#3a1a6a" : "#2a2a7a"} h={i === 2 ? 8 : 6.5} />)}
			{[-1, 1].map((c) => <Trone key={c} p={[c * 12, 0, -6]} c="#9a1a22" h={6} ry={-c * rad(70)} />)}
			{/* rosace, vitraux du fond, vitraux hauts des côtés, vitraux de la porte */}
			<Rosace4 p={[0, 23.5, Z0 + 0.08]} d={14} force={1.6} cadre={matUni("#c79a3a", 0.35, 0.7)} />
			<mesh material={matUni("#c79a3a", 0.35, 0.7)} position={[0, 23.5, Z0 + 0.3]}><torusGeometry args={[7.8, 0.55, 10, 64]} /></mesh>
			{[-1, 1].map((c) => [17.6, 22.4].map((x, i) => <group key={`${c}${x}`}>
				<Vitrail p={[c * x, 3.2, Z0 + 0.1]} w={3} h={14 + i * 2} cle={`fond${c}${i}`} force={1.7} />
				<mesh geometry={cadreOgive(3, 14 + i * 2, 1.4, 0.55, 0.9)} material={matJeu("salle-ocre", pierre2("ocre", PAL.ocre, "#4a3a26", 5), 5)} position={[c * x, 3.2, Z0 + 0.3]} castShadow />
			</group>))}
			{PILIERS.slice(0, -1).map((z, i) => [-1, 1].map((c) => [-3.3, 3.3].map((dz, j) => <group key={`${z}${c}${dz}`}>
				<Vitrail p={[c * (L / 2 - 0.1), 30, z + 6 + dz]} ry={-c * Math.PI / 2} w={2.6} h={9} cle={`c${i}${c}${j}`} force={1.7} />
			</group>)))}
			{[-1, 1].map((c) => <Vitrail key={c} p={[c * 16, 9, Z1 - 0.2]} ry={Math.PI} w={3} h={12} cle={`porte${c}`} force={1.6} />)}
			{/* bannières des maisons aux piliers, grandes bannières du fond */}
			{PILIERS.map((z, i) => [-1, 1].map((c) => {const [col, sym] = MAISONS[(i + (c > 0 ? 3 : 0)) % MAISONS.length]; return <Banniere4 key={`${z}${c}`} p={[c * (L / 2 - 2.8), 25.5, z]} ry={-c * Math.PI / 2} c={col} sym={sym} w={2.6} h={8} t={t} />;}))}
			{[-1, 1].map((c) => <Banniere4 key={c} p={[c * 8.5, 21, Z0 + 1.3]} c="#23348c" sym="cle" w={3} h={7.5} t={t} />)}
			{[-1, 1].map((c) => <Banniere4 key={c} p={[c * 9.5, 22, Z1 - 1.3]} ry={Math.PI} c="#9a1a22" sym="couronne" w={3} h={8} t={t} />)}
			{/* tribunes pleines d'élèves */}
			{eleves && <Eleves t={t} exalte={exalte} />}
			{foule && <Foule places={places} t={t} exalte={exalte} seed={5} habits={["#27247a", "#27247a", "#b3202a", "#1f6a3a", "#d9a320", "#6a2a9a", "#23348c"]} echelle={0.95} />}
			{/* bougies flottantes sous la voûte : décor lumineux, presque pas de lumière (sinon toute la nef vire à l'orange) */}
			<BougiesFlottantes4 t={t} n={bougies} centre={[0, 27, -8]} etendue={[44, 14, 84]} />
			{!nuit && [[-12, -34], [12, -34], [-12, -6], [12, -6], [0, 20]].map(([x, z], i) => <Point key={i} p={[x, 26, z]} c="#ffcf9a" i={45 * vac(i)} portee={34} />)}
			{/* torches des piliers : flaques chaudes sur la pierre */}
			{!nuit && PILIERS.map((z, i) => [-1, 1].map((c) => <Torche key={`${z}${c}`} p={[c * (L / 2 - 2.6), 15.5, z]} ry={-c * Math.PI / 2} t={t} g={i * 2 + c} i={105} portee={24} />))}
			{/* vitraux : lumière du jour colorée qui entre en rayons visibles et tache le sol */}
			{!nuit && [-1, 1].map((c) => <React.Fragment key={c}>
				<Faisceau de={[c * 17.6, 14, Z0 + 1]} vers={[c * 10, 0, Z0 + 18]} c={c < 0 ? "#6a8aff" : "#ff7a5a"} i={900} angle={16} portee={50} penombre={0.45} />
				<Faisceau de={[c * 22.4, 15, Z0 + 1]} vers={[c * 16, 0, Z0 + 22]} c={c < 0 ? "#ffd04a" : "#6aff9a"} i={700} angle={15} portee={50} penombre={0.45} />
				<Rayon de={[c * 17.6, 12, Z0 + 0.5]} vers={[c * 10, 0, Z0 + 18]} c={c < 0 ? "#8aa0ff" : "#ff9a7a"} r0={1.4} r1={4.5} o={2.2} />
				<Rayon de={[c * 22.4, 14, Z0 + 0.5]} vers={[c * 16, 0, Z0 + 22]} c={c < 0 ? "#ffe07a" : "#8affb0"} r0={1.4} r1={4.5} o={2.0} />
			</React.Fragment>)}
			{/* vitraux hauts des côtés : grands rayons obliques qui traversent la nef (soleil) */}
			{!nuit && [-34, -10].map((z, i) => <Rayon key={z} de={[-L / 2 + 0.5, 32, z]} vers={[8, 0, z + 6]} c={["#ffe6c0", "#c8d0ff"][i]} r0={1.4} r1={4.5} o={0.3} />)}
			<Faisceau de={[0, 23, Z0 + 2]} vers={[0, 0, SALLE2.orbe[2]]} c={nuit ? "#9fb4ff" : "#fff0dc"} i={nuit ? 260 : 520} angle={18} portee={60} penombre={0.5} />
			<Rayon de={[0, 23, Z0 + 1]} vers={[0, 0, SALLE2.orbe[2] - 2]} c={nuit ? "#9fb4ff" : "#fff0d8"} r0={5} r1={8} o={nuit ? 0.1 : 0.8} />
			<Poussiere centre={[0, 12, -14]} etendue={[30, 20, 60]} n={420} t={t} taille={0.11} o={0.55} />
			{/* chandeliers de l'allée : chacun pose sa flaque chaude sur le damier et sur les élèves du premier rang */}
			{[-38, -8, 10, 28].map((z, i) => [-1, 1].map((c) => <group key={`${z}${c}`} scale={1.25} position={[c * 5.6, 0, z]}><Chandelier p={[0, 0, 0]} t={t} g={i + c} lumiere={0} /></group>))}
			{!nuit && [-38, -8, 10, 28].map((z, i) => [-1, 1].map((c) => <Point key={`${z}${c}`} p={[c * 5.6, 5.4, z]} c="#ffbc78" i={42 * vac(i + c)} portee={16} ombre={(i === 1 || i === 2) && c < 0} taille={1024} biais={-0.003} />))}
			{!nuit && [-38, -8, 10, 28].map((z, i) => [-1, 1].map((c) => <Halo key={`h${z}${c}`} p={[c * 5.6, 5.2, z]} c="#ffb060" s={3.2} o={0.35} />))}
			{/* torches de la grande porte */}
			{!nuit && [-1, 1].map((c) => <Torche key={c} p={[c * 8.4, 7, Z1 - 0.2]} ry={Math.PI} t={t} g={c + 9} i={130} portee={24} ombre={c > 0} />)}
			{!nuit && <><Point p={[0, 16, Z1 - 10]} c="#ffc890" i={160} portee={34} />
			<Halo p={[0, 23.5, Z0 + 1]} c="#ffd8a0" s={26} o={0.18} /></>}
		</group>
	);
};

/** Réglage de lumière de la grande salle (à étaler dans <Eclairage4 {...ECL_SALLE} …/>). */
export const ECL_SALLE: Partial<Eclairage4Props> = {
	amb: "salle", ciel: "#0c0810", brume: ["#1c1820", 70, 200], hemi: ["#c4c4f4", "#4a3a40", 0.5],
	soleil: {c: "#fff0e2", i: 2.8, dir: [-14, 22, 24], ombre: 36},
};
