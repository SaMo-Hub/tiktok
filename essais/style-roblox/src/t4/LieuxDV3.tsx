// Décors de « La deuxième vie » partie 3 (a30, « La nuit des cendres », Anime Cube, 20/12/2026), dans le repère de `VILLAGE_FEU`
// (groupe à `VILLAGE_FEU.O`) : puits de la place (extérieur + intérieur bleu nuit), beffroi et sa cloche, charrette renversée, mur
// à colombages qui encaisse Kael (`ChocMur`), repères `DV3` (Bête, place, puits, mur, charrette, beffroi) et vues prêtes, éclairages `ECL_DV3`.
// La grenouille est une brique commune : `bibliotheque/three/objets/Grenouille.tsx` (réexportée ici).
// API, repères et pièges : episodes/a30-nuit-des-cendres/decors-dv3.md.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Lot, Maillages, boite, cylindre} from "./Archi4";
import {bois2, matJeu, matUni, pierre2, tuiles} from "./Mat4";
import {alea} from "./Tex4";
import type {Eclairage4Props} from "./Eclairage4";
import {Bouf, Bouffees, Spr, Sprites} from "./FXDeuxiemeVie";
import {Cloche} from "../../../../bibliotheque/three/objets/Horlogerie";
export {Grenouille} from "../../../../bibliotheque/three/objets/Grenouille";

type P = Partial<Eclairage4Props>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rad = THREE.MathUtils.degToRad;
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ================================================================ repères (coordonnées LOCALES du village en feu, groupe à VILLAGE_FEU.O)
// Rue principale en z (|x| < 6 entre les façades, maisons de z 26 à −38), place au sud de la rue (z 26 → 44, sol plat jusqu'à z ≈ 40),
// colline de la mine au sud (z ≈ 72). Nord = −z (ciel rouge, d'où vient la Bête).
export const PUITS_P: V3 = [-11.5, 0, 31.5];
export const DV3 = {
	/** Poses de la Bête (`p`, `lacet` de `<BeteCendres>`) : `entree` derrière la maison du bout de la rue (5a), `combat` dans la rue
	 *  (11a-16d), `chute` = où elle s'effondre (17a : effondre 0 → 1 depuis cette pose, la tête finit sur la place, vers le puits). */
	bete: {
		entree: {p: [0, 0, -60] as V3, lacet: 0},
		combat: {p: [0, 0, 0] as V3, lacet: 0},
		chute: {p: [0, 0, 7] as V3, lacet: 0},
	},
	/** Kael pendant le combat (face à la Bête, regarde −z) */
	kael: {rue: [1.5, 0, 31] as V3, lacet: 180},
	place: {c: [0, 0, 33] as V3},
	puits: {p: PUITS_P, r: 1.7, haut: 1.15, profond: 9.5},
	/** mur à colombages où Kael s'écrase (façade côté x < 0, face à la rue, normale +x) */
	mur: {p: [-5.55, 2.8, -25.2] as V3, n: [1, 0, 0] as V3},
	/** charrette renversée (14a : Kael saute de dessus) */
	charrette: {p: [2.6, 0, 18.5] as V3, ry: -0.35, dessus: [3.9, 2.45, 18.0] as V3},
	/** beffroi à l'est de la place (hors du chemin de la Bête) ; `cloche` = joug de la cloche */
	beffroi: {p: [17, 0, 37] as V3, cloche: [17, 25.55, 37] as V3},
	vues: {} as Record<string, {de: V3; vers: V3; fov: number}>,
};

// ================================================================ éclairages
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
/** Mélange de deux couleurs hexadécimales. */
const mixC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();
export const ECL_DV3 = {
	/** Rue en feu sous le ciel rouge : ciel du nord rouge-orangé (contre-jour derrière la Bête), lune absente, rebond orange, clé de face chaude
	 *  (visages teintés mais lisibles, comme `ECL_DV2.placeNuitRouge`). */
	rue: {amb: "nuit", ciel: [[0, "#05071a"], [0.5, "#160c32"], [0.8, "#521a36"], [0.93, "#b8361e"], [1, "#ff7a2a"]], brume: ["#3a1626", 90, 360], hemi: ["#9a6a9a", "#5a2410", 0.8],
		soleil: {c: "#ff7a40", i: 2.2, dir: [-10, 20, -40], ombre: 60}, face: face("#ffa478", 2.9),
		etal: {expo: 1.2, sat: 0.1, ombres: ["#3a0a14", 0.05], lumieres: ["#ffa070", 0.06]}} as P,
	/** Dans le puits : bleu nuit, lumière froide qui tombe du rond de ciel, clé de face bleutée. */
	puits: {amb: "nuit", ciel: [[0, "#020414"], [0.6, "#0a1640"], [1, "#1c3470"]], brume: ["#08122e", 18, 70], hemi: ["#6a88e0", "#0a1226", 1.0],
		soleil: {c: "#a4bcff", i: 1.5, dir: [2, 40, 3], ombre: 8}, face: face("#a8c0ff", 2.6), etal: {expo: 1.4, sat: 0.06, ombres: ["#0a1430", 0.05]}} as P,
	/** PREMIÈRE VIE : village brûlé au petit matin (`VillageEnFeu k ≈ 0,1`), aube grise sans couleur. */
	cendresMatin: {amb: "jour", ciel: [[0, "#4a525e"], [0.6, "#7e848c"], [1, "#bcb8b0"]], brume: ["#868890", 40, 240], hemi: ["#a4a8b0", "#4a4a4e", 1.3],
		soleil: {c: "#d8d4cc", i: 0.9, dir: [-20, 12, -30], ombre: 60}, face: face("#d4d2cc", 1.7), etal: {expo: 1.12, sat: -0.6, contraste: 0.03}} as P,
	/** Fin (28a-30a) : la lumière refroidit sur un visage. `aurelFroid(k)` : k = 0 → éclairage de la rue, 1 → clé bleu-blanc, couleurs éteintes. */
	aurelFroid: (k: number): P => {
		const r = ECL_DV3.rue, kk = lis(k);
		return {...r, hemi: [mixC("#9a6a9a", "#7a8ac0", kk), mixC("#5a2410", "#1a1a2a", kk), mix(0.8, 0.9, kk)] as P["hemi"],
			soleil: {...(r.soleil as object), i: mix(2.2, 1.2, kk)} as P["soleil"], face: face(mixC("#ffa478", "#c4d6ff", kk), mix(2.9, 2.5, kk)),
			etal: {expo: mix(1.2, 1.16, kk), sat: mix(0.1, -0.22, kk), ombres: [mixC("#3a0a14", "#14203a", kk), mix(0.05, 0.08, kk)], lumieres: [mixC("#ffa070", "#d8e4ff", kk), mix(0.06, 0.05, kk)]} as P["etal"]};
	},
};
// ================================================================ puits
/** Tige (corde, barre) entre deux points du repère parent. */
const Tige: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = Math.max(0.001, d.length());
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
	return <mesh material={m} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[r, r, L, 5]} /></mesh>;
};
/** Intérieur du puits : lieu à part (le sol du village bouche le puits vu d'en haut). Même puits, puits creusé, sol en anneau, rond de ciel. */
export const DV3_PUITS_O: V3 = [36000, 0, 0];
export const PUITS = {R: 2.25, r: 1.55, haut: 1.15, profond: 9.5, poteaux: 2.05, tambour: 4.3, rTambour: 0.24, rSeau: 1.05, hSeau: 1.3};
/** Point d'assise dans le seau (repère du puits) quand le fond du seau est à `seau` : Perso4 pose `assis`, pos = ce point − [0, 1,5 × taille, 0]. */
export const assiseSeau = (seau: number): V3 => [0, seau + 0.32, 0];
/** Bout de la manivelle (où poser la main de Kael), repère du puits, pour un angle `manivelle` (radians). La manivelle est côté +x. */
export const mainManivelle = (manivelle: number): V3 => [PUITS.poteaux + 0.75, PUITS.tambour + Math.sin(manivelle) * 0.75, Math.cos(manivelle) * 0.75];
const texPierreHumide = () => {
	const c = document.createElement("canvas"); c.width = 256; c.height = 512; const g = c.getContext("2d")!;
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.5, "rgba(10,30,40,0.35)"); d.addColorStop(1, "rgba(4,14,20,0.8)");
	g.fillStyle = d; g.fillRect(0, 0, 256, 512);
	const t = new THREE.CanvasTexture(c); return t;
};
// eau du fond : bleu nuit, reflet du rond de ciel, ondes en cercles autour du seau
const VS_EAU = /* glsl */ `varying vec2 vP; void main() {vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`;
const FS_EAU = /* glsl */ `
varying vec2 vP; uniform float uT, uOnde, uR, uRefl; uniform vec3 uCiel, uFond; uniform vec2 uC;
void main() {
	float r = length(vP) / uR;
	float d = length(vP - uC);
	float onde = sin(d * 9.0 - uT * 7.0) * exp(-d * 0.6) * uOnde + sin(length(vP) * 5.0 - uT * 1.3) * 0.08;
	vec2 q = vP + normalize(vP - uC + 1e-4) * onde * 0.08;
	float rr = length(q) / uR;
	float disque = 1.0 - smoothstep(0.52, 0.66, rr + onde * 0.05);
	vec3 col = mix(uFond, uCiel * uRefl, disque);
	col += vec3(0.55, 0.75, 1.0) * (0.12 + 0.45 * uOnde) * smoothstep(0.7, 1.0, onde * 1.4 + 0.5) * (1.0 - disque * 0.3);
	col *= mix(1.0, 0.55, smoothstep(0.8, 1.0, r));
	gl_FragColor = vec4(col, 1.0);
}`;
/** Puits de la place : margelle de moellons, deux poteaux et petit toit de tuiles, tambour (treuil) à manivelle côté +x, corde enroulée,
 *  grand seau de bois cerclé (Lina peut s'y asseoir). Origine = centre du puits au sol. `seau` = hauteur du fond du seau (1,35 = posé
 *  sur la margelle… −profond + 0,2 = sur l'eau), `manivelle` = angle du tambour en radians (le faire croître quand on remonte : la corde
 *  s'enroule par-dessus), `mou` 0…1 = corde molle (seau posé sur l'eau : l'anse retombe sur le côté −z du seau, la corde part du bord), `seauRy` = rotation du seau, `creuse` = puits creusé visible (lieu intérieur ; au village le trou est un disque sombre), `ondes` 0…1 = l'eau
 *  tremble en cercles autour du seau, `ciel` = couleur du rond de ciel reflété. */
export const Puits: React.FC<{p?: V3; ry?: number; t: number; seau?: number; manivelle?: number; creuse?: boolean; ondes?: number; ciel?: string; seauVisible?: boolean; seauRy?: number; mou?: number}> = ({p = [0, 0, 0], ry = 0, t, seau = PUITS.haut + 0.2, manivelle = 0, creuse = false, ondes = 0, ciel = "#ff6a3a", seauVisible = true, seauRy = 0, mou = 0}) => {
	const {R, r, haut, profond, poteaux, tambour, rTambour, rSeau, hSeau} = PUITS;
	const M = useMemo(() => ({
		pierre: matJeu("dv3-puits", pierre2("dv3-puits", ["#8a8278", "#7a7268", "#968c80", "#6e675e"], "#2a2622", 5), 2.4),
		margelle: matJeu("dv3-marg", pierre2("dv3-marg", ["#a49c90", "#9a9286", "#b0a89a"], "#3a342e", 3), 2.0),
		humide: matJeu("dv3-humide", pierre2("dv3-humide", ["#4a5662", "#3e4a56", "#56626c", "#36424c"], "#101820", 5), 2.4, {rug: 0.32, metal: 0.1}),
		bois: matJeu("dv3-bois", bois2("dv3-bois", "#6a4a2e", 3), 1.6),
		boisF: matJeu("dv3-boisF", bois2("dv3-boisF", "#4a3220", 2), 1.2),
		tuile: matJeu("dv3-tuile", tuiles("dv3", "#7a3a24"), 2.4),
		seau: matJeu("dv3-seau", bois2("dv3-seau", "#8a6a44", 8, 512, true), [2.2, 1.3]),
		fer: matUni("#2a2a30", 0.5, 0.6), corde: matUni("#b09a6a", 0.95), noir: new THREE.MeshBasicMaterial({color: "#04060c"}),
		eau: new THREE.ShaderMaterial({vertexShader: VS_EAU, fragmentShader: FS_EAU, uniforms: {uT: {value: 0}, uOnde: {value: 0}, uR: {value: r}, uRefl: {value: 1}, uCiel: {value: new THREE.Color()}, uFond: {value: new THREE.Color("#030a1c")}, uC: {value: new THREE.Vector2()}}, fog: false}),
	}), [r]);
	const lot = useMemo(() => {
		const l = new Lot(), n = 14;
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2, rm = (R + r) / 2, w = 2 * Math.PI * rm / n + 0.02;
			l.add(M.pierre, boite(w, haut - 0.22, R - r), [Math.sin(a) * rm, (haut - 0.22) / 2, Math.cos(a) * rm], [0, a, 0]);
			l.add(M.margelle, boite(w + 0.04, 0.24, R - r + 0.2), [Math.sin(a + 0.11) * rm, haut - 0.11, Math.cos(a + 0.11) * rm], [0, a + 0.11, 0]);
		}
		for (const c of [-1, 1]) {
			l.add(M.bois, boite(0.34, tambour + 1.2, 0.34), [c * poteaux, (tambour + 1.2) / 2, 0]);
			l.add(M.bois, boite(0.26, 1.2, 0.26), [c * (poteaux - 0.35), tambour + 0.55, 0], [0, 0, c * 0.6]);
		}
		// toit : deux pans de tuiles, faîtage le long de x
		const L = 2.0, pente = 0.62;
		for (const k of [-1, 1]) l.add(M.tuile, boite(2 * poteaux + 1.4, 0.16, L), [0, tambour + 1.2 + Math.sin(pente) * L / 2, k * Math.cos(pente) * L / 2], [k * pente, 0, 0]);
		l.add(M.boisF, boite(2 * poteaux + 1.6, 0.22, 0.22), [0, tambour + 1.2 + Math.sin(pente) * L + 0.05, 0]);
		l.add(M.boisF, boite(2 * poteaux + 0.6, 0.2, 0.2), [0, tambour + 1.2, 0]);
		if (creuse) {
			const nn = 16;
			for (let i = 0; i < nn; i++) {const a = (i / nn) * Math.PI * 2, w = 2 * Math.PI * r / nn + 0.04; l.add(M.humide, boite(w, profond + 0.5, 0.5), [Math.sin(a) * (r + 0.25), -profond / 2, Math.cos(a) * (r + 0.25)], [0, a, 0]);}
		}
		return l.fusion();
	}, [creuse]);
	M.eau.uniforms.uT.value = t; M.eau.uniforms.uOnde.value = ondes; M.eau.uniforms.uCiel.value.set(ciel); M.eau.uniforms.uC.value.set(0, 0);
	// corde : du dessus du tambour (côté −z, elle s'enroule par-dessus vers l'avant) à l'anse du seau
	// anse : arc haut (au-dessus de la tête de Lina) qui pivote sur ses oreilles et retombe vers −z (repère du seau) quand la corde est molle
	const A = 0.02 + 1.65 * (rSeau + 0.02), am = cl(mou) * 1.35;
	const apex: V3 = [-A * Math.sin(am) * Math.sin(seauRy), seau + hSeau + A * Math.cos(am), -A * Math.sin(am) * Math.cos(seauRy)], haut0: V3 = [0, tambour, -rTambour];
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<Maillages lot={lot} />
			{!creuse && <mesh material={M.noir} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r + 0.05, 20]} /></mesh>}
			{creuse && <mesh material={M.eau} position={[0, -profond, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r + 0.3, 32]} /></mesh>}
			{/* tambour + corde enroulée + manivelle (tournent ensemble) */}
			<group position={[0, tambour, 0]} rotation={[manivelle, 0, 0]}>
				<mesh material={M.bois} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[rTambour, rTambour, 2 * poteaux - 0.3, 8]} /></mesh>
				<mesh material={M.corde} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[rTambour + 0.09, rTambour + 0.09, 1.3, 8]} /></mesh>
				{[-0.35, -0.12, 0.12, 0.35].map((x) => <mesh key={x} material={M.boisF} position={[x * 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[rTambour + 0.12, 0.04, 4, 10]} /></mesh>)}
				<group position={[poteaux + 0.2, 0, 0]}>
					<mesh material={M.fer} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.45, 6]} /></mesh>
					<mesh material={M.fer} position={[0.24, 0.38, 0]}><boxGeometry args={[0.09, 0.78, 0.09]} /></mesh>
					<mesh material={M.boisF} position={[0.5, 0.75, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.5, 6]} /></mesh>
				</group>
			</group>
			{seauVisible && <>
				<Tige a={apex} b={haut0} r={0.045} m={M.corde} />
				<group position={[0, seau, 0]} rotation={[0, seauRy, 0]}>
					<mesh material={M.seau} position={[0, hSeau / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[rSeau, rSeau * 0.86, hSeau, 14, 1, true]} /></mesh>
					<mesh material={M.boisF} position={[0, 0.06, 0]}><cylinderGeometry args={[rSeau * 0.86, rSeau * 0.86, 0.12, 14]} /></mesh>
					{[0.2, hSeau - 0.18].map((y) => <mesh key={y} material={M.fer} position={[0, y, 0]}><cylinderGeometry args={[mix(rSeau * 0.86, rSeau, y / hSeau) + 0.03, mix(rSeau * 0.86, rSeau, y / hSeau) + 0.03, 0.12, 14, 1, true]} /></mesh>)}
					{[-1, 1].map((c) => <mesh key={c} material={M.fer} position={[c * (rSeau + 0.02), hSeau, 0]}><boxGeometry args={[0.1, 0.25, 0.1]} /></mesh>)}
					<group position={[0, hSeau, 0]} rotation={[-am, 0, 0]}><mesh material={M.fer} position={[0, 0.02, 0]} scale={[1, 1.65, 1]}><torusGeometry args={[rSeau + 0.02, 0.04, 4, 20, Math.PI]} /></mesh></group>
				</group>
			</>}
		</group>
	);
};
/** Intérieur du puits (lieu `DV3_PUITS_O`) : le même puits creusé, sol de pavés en anneau autour, rond de ciel rouge au-dessus (ou nuit),
 *  lumière froide qui tombe. Props comme `Puits` (sans `p`) ; `rouge` 0…1 = ciel rouge (1) ou ciel de nuit bleu (0). */
export const PuitsDedans: React.FC<{t: number; seau?: number; manivelle?: number; ondes?: number; rouge?: number; seauVisible?: boolean; seauRy?: number; mou?: number; reflet?: string}> = ({t, seau = -PUITS.profond + 0.25, manivelle = 0, ondes = 0, rouge = 1, seauVisible = true, seauRy = 0, mou = 0, reflet}) => {
	const sol = useMemo(() => {const g = new THREE.RingGeometry(PUITS.R - 0.05, 60, 32, 2); g.rotateX(-Math.PI / 2); return g;}, []);
	const ciel = useMemo(() => {
		const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
		const d = g.createRadialGradient(128, 128, 4, 128, 128, 128); d.addColorStop(0, "#ffb060"); d.addColorStop(0.35, "#ff5a26"); d.addColorStop(0.75, "#a01a18"); d.addColorStop(1, "#300814");
		g.fillStyle = d; g.fillRect(0, 0, 256, 256);
		const r = alea(9); for (let i = 0; i < 26; i++) {g.fillStyle = `rgba(30,8,12,${0.25 + r() * 0.35})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 18 + r() * 30, 10 + r() * 18, r() * 3, 0, 7); g.fill();}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	}, []);
	const cielC = new THREE.Color("#ff6a3a").lerp(new THREE.Color("#2a4a9a"), 1 - cl(rouge)).getStyle();
	return (<group>
		<mesh geometry={sol} receiveShadow><meshStandardMaterial color="#3a3632" roughness={1} /></mesh>
		<Puits t={t} seau={seau} manivelle={manivelle} creuse ondes={ondes} ciel={reflet ?? cielC} seauVisible={seauVisible} seauRy={seauRy} mou={mou} />
		<mesh position={[0, 70, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[60, 32]} /><meshBasicMaterial map={ciel} color={new THREE.Color(1, 1, 1).lerp(new THREE.Color("#1a2a5a"), 1 - cl(rouge))} toneMapped={false} fog={false} side={THREE.DoubleSide} /></mesh>
		<pointLight position={[0, -1.5, 0]} color="#7a9aff" intensity={6} distance={14} decay={2} />
		<mesh material={matUni("#1a1410", 0.9)} position={[0, -PUITS.profond - 0.6, 0]}><cylinderGeometry args={[PUITS.r + 0.6, PUITS.r + 0.6, 1, 16]} /></mesh>
	</group>);
};
void texPierreHumide;

// ================================================================ beffroi et cloche
/** Beffroi de pierre (base 6 × 6, 20 de haut, chambre des cloches ouverte sur 4 arcs, toit pyramidal de tuiles) avec la cloche de bronze
 *  de la bibliothèque. Origine = pied du beffroi (repère du parent) ; `balance` = angle de la cloche en radians (± 0,6 en volée) ;
 *  `lumiere` = petite lanterne dans la chambre des cloches qui accroche le bronze (16 ; 0 = aucune). */
export const Beffroi: React.FC<{p?: V3; t: number; balance?: number; lumiere?: number}> = ({p = DV3.beffroi.p, balance = 0, lumiere = 16}) => {
	const lot = useMemo(() => {
		const l = new Lot();
		const pierre = matJeu("dv3-beff", pierre2("dv3-beff", ["#7a7468", "#6c665c", "#86806e", "#625c52"], "#24201c", 6), 3);
		const pierreC = matJeu("dv3-beffc", pierre2("dv3-beffc", ["#9a9280", "#8e8676"], "#2e2a24", 3), 2);
		const bois = matJeu("dv3-beffb", bois2("dv3-beffb", "#4a3220", 3), 2);
		const tuile = matJeu("dv3-befft", tuiles("dv3b", "#6a3020"), 3);
		l.add(pierre, boite(6, 20, 6), [0, 10, 0]);
		l.add(pierreC, boite(6.8, 0.6, 6.8), [0, 20.3, 0]);
		for (const x of [-1, 1]) for (const z of [-1, 1]) l.add(pierre, boite(1.1, 6, 1.1), [x * 2.45, 23.6, z * 2.45]);
		for (const k of [-1, 1]) {l.add(pierreC, boite(6.0, 0.9, 1.1), [0, 26.4, k * 2.45]); l.add(pierreC, boite(1.1, 0.9, 6.0), [k * 2.45, 26.4, 0]);}
		for (const k of [-1, 1]) {l.add(pierreC, boite(6.0, 1.0, 0.5), [0, 21.1, k * 2.7]); l.add(pierreC, boite(0.5, 1.0, 6.0), [k * 2.7, 21.1, 0]);}
		l.add(bois, boite(5.2, 0.5, 0.5), [0, 25.8, 0]);
		l.add(pierreC, boite(6.4, 0.5, 6.4), [0, 27.05, 0]);
		const toit = new THREE.ConeGeometry(4.9, 6.5, 4, 1); toit.rotateY(Math.PI / 4);
		l.add(tuile, toit, [0, 30.5, 0]);
		l.add(matUni("#c8a040", 0.4, 0.7), boite(0.15, 1.6, 0.15), [0, 34.4, 0]);
		return l.fusion();
	}, []);
	return (<group position={p}>
		<Maillages lot={lot} />
		<group position={[0, 25.55, 0]}><Cloche h={3.1} balance={balance} /></group>
		{lumiere > 0 && <pointLight position={[1.6, 23.2, 1.6]} color="#ffa050" intensity={lumiere} distance={9} decay={2} />}
	</group>);
};

// ================================================================ charrette renversée
/** Charrette de bois couchée sur le flanc droit (caisse à ridelles ouverte vers +x, essieu vertical : une roue à plat au sol, l'autre
 *  en l'air, brancards vers l'avant, sacs et foin répandus). `p`, `ry` (radians). Dessus (où Kael prend appui) : `DV3.charrette.dessus`. */
export const CharretteRenversee: React.FC<{p?: V3; ry?: number}> = ({p = DV3.charrette.p, ry = DV3.charrette.ry}) => {
	const lot = useMemo(() => {
		// charrette construite debout (plancher à y 1,2, ridelles de 0,9, roues r 1,1 à x ±1,25), puis couchée
		const l = new Lot(), bois = matJeu("dv3-char", bois2("dv3-char", "#8a6640", 4), 1.4), boisF = matJeu("dv3-charF", bois2("dv3-charF", "#4e3622", 2), 1), fer = matUni("#2a2a30", 0.5, 0.6);
		l.add(bois, boite(2.0, 0.16, 3.6), [0, 1.2, 0]);
		for (const c of [-1, 1]) {l.add(bois, boite(0.14, 0.9, 3.6), [c * 0.97, 1.7, 0]); l.add(boisF, boite(0.2, 0.2, 3.7), [c * 0.97, 2.15, 0]);}
		l.add(bois, boite(2.0, 0.9, 0.14), [0, 1.7, -1.75]);
		for (const z of [-1.2, 0, 1.2]) for (const c of [-1, 1]) l.add(boisF, boite(0.18, 1.0, 0.18), [c * 1.06, 1.65, z]);
		for (const c of [-1, 1]) l.add(boisF, boite(0.18, 0.18, 3.4), [c * 0.7, 1.1, 3.2], [rad(-8), 0, 0]);
		l.add(fer, boite(2.9, 0.16, 0.16), [0, 1.1, 0]);
		return l.fusion();
	}, []);
	const roue = (x: number, casse = 0) => (<group position={[x, 1.1, 0]} rotation={[casse, 0, Math.PI / 2 + casse * 0.6]}>
		<mesh material={matUni("#5a3e24", 0.85)} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.05, 0.12, 5, 16]} /></mesh>
		<mesh material={matUni("#2a2a30", 0.5, 0.6)} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.12, 0.05, 4, 16]} /></mesh>
		{Array.from({length: 6}, (_, i) => <mesh key={i} material={matUni("#5a3e24", 0.85)} rotation={[0, (i * Math.PI) / 6, 0]}><boxGeometry args={[2.0, 0.1, 0.1]} /></mesh>)}
		<mesh material={matUni("#3a2a1a", 0.8)}><cylinderGeometry args={[0.2, 0.2, 0.34, 8]} /></mesh>
	</group>);
	return (<group position={p} rotation={[0, ry, 0]}>
		<group position={[0, 1.32, 0]} rotation={[0, 0, -Math.PI / 2 + 0.06]}>
			<Maillages lot={lot} />
			{roue(-1.45, 0.55)}{roue(1.3)}
		</group>
		{[[2.4, 0.35, -0.6, 0.4], [2.8, 0.3, 0.6, -0.3], [3.3, 0.25, 1.5, 0.9]].map(([x, y, z, r], i) => (
			<mesh key={i} position={[x, y, z]} rotation={[0, r, 0.1]} scale={[0.62, 0.36, 0.42]} castShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#b8a47a" roughness={0.95} flatShading /></mesh>))}
		<mesh position={[2.6, 0.04, 0.6]} rotation={[-Math.PI / 2, 0, 0.3]} scale={[1.7, 1, 1]}><circleGeometry args={[1.0, 9]} /><meshStandardMaterial color="#c8a858" roughness={1} /></mesh>
	</group>);
};

// ================================================================ décombres (PREMIÈRE VIE, village brûlé au matin)
/** Décombres du village brûlé (3b, avec `VillageEnFeu k ≈ 0,1`) : tas de cendres grises le long des façades, poutres calcinées tombées en
 *  travers de la rue, pans de toit noircis effondrés, fumerolles fines. Repère du village. `t` en s. */
export const DecombresMatin: React.FC<{t: number}> = ({t}) => {
	const {lot, fum} = useMemo(() => {
		const l = new Lot(), r = alea(303), cendre = matUni("#8a8784", 1), cendre2 = matUni("#6e6b68", 1), poutre = matUni("#141010", 0.9), noir = matUni("#1e1a18", 0.95);
		const ico = new THREE.IcosahedronGeometry(1, 1), F: V3[] = [];
		for (let z = 24; z > -36; z -= 3.2 + r() * 2.5) for (const c of [-1, 1]) {
			if (r() < 0.25) continue;
			const x = c * (4.3 + r() * 1.2), w = 1.2 + r() * 1.6;
			l.add(r() < 0.5 ? cendre : cendre2, ico, [x, 0.1, z], [0, r() * 3, 0], [w, 0.35 + r() * 0.35, w * (0.8 + r() * 0.6)]);
			if (r() < 0.55) l.add(poutre, boite(0.4, 0.4, 3 + r() * 3), [x - c * 0.6, 0.6 + r() * 0.6, z + 0.8], [r() * 0.5 - 0.25, r() * 1.2 - 0.6 + (c > 0 ? 0.4 : -0.4), c * (0.3 + r() * 0.4)]);
			if (r() < 0.3) l.add(noir, boite(3.2, 0.2, 2.6), [c * 5.2, 1.3, z - 1], [0.3, 0, c * 0.9]);
			if (r() < 0.35) F.push([x, 0.6, z]);
		}
		for (const [x, z, a] of [[-1.5, 12, 0.5], [2, -4, -0.8], [-0.5, -20, 1.2]] as [number, number, number][]) l.add(poutre, boite(0.45, 0.45, 6.5), [x, 0.3, z], [0, a, 0.08]);
		return {lot: l.fusion(), fum: F};
	}, []);
	const items: Spr[] = [];
	fum.forEach((f, i) => {for (let j = 0; j < 6; j++) {const u = ((t * 0.12 + j / 6 + i * 0.13) % 1); items.push({p: [f[0] + u * 1.5, f[1] + u * 9, f[2]], w: 0.8 + u * 3.5, h: 0.8 + u * 3.5, rot: i + j, c: [0.5, 0.5, 0.5], a: 0.4 * (1 - u), q: 0, g: i * 0.3 + j});}});
	return <group><Maillages lot={lot} /><Sprites forme="fumee" items={items} t={t} melange="alpha" /></group>;
};

// ================================================================ choc contre le mur
const texFissures = () => {
	const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!; const r = alea(41);
	g.clearRect(0, 0, 512, 512);
	const d = g.createRadialGradient(256, 256, 10, 256, 256, 150); d.addColorStop(0, "rgba(40,30,24,0.55)"); d.addColorStop(1, "rgba(40,30,24,0)"); g.fillStyle = d; g.fillRect(0, 0, 512, 512);
	g.strokeStyle = "rgba(24,16,12,0.95)"; g.lineCap = "round";
	for (let i = 0; i < 11; i++) {
		let x = 256, y = 256, a = (i / 11) * Math.PI * 2 + r() * 0.4; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y);
		for (let k = 0; k < 7; k++) {a += (r() - 0.5) * 0.7; const l = 18 + r() * 26; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); g.lineWidth = Math.max(1.5, 6 - k);} g.stroke();
	}
	g.lineWidth = 3; for (const rr of [60, 105]) {g.beginPath(); for (let k = 0; k <= 24; k++) {const a = k / 24 * Math.PI * 2, q = rr * (0.85 + r() * 0.3); k ? g.lineTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q) : g.moveTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q);} g.stroke();}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** Kael s'écrase contre un mur : plâtre étoilé de fissures (reste), bouffée de poussière, éclats de plâtre et de bois qui tombent.
 *  `p` = point d'impact sur la façade, `n` = normale du mur (vers la rue), `age` = s depuis l'impact (< 0 : rien), `s` = taille. */
export const ChocMur: React.FC<{p?: V3; n?: V3; age: number; s?: number}> = ({p = DV3.mur.p, n = DV3.mur.n, age, s = 1}) => {
	const tex = useMemo(() => texFissures(), []);
	if (age < 0) return null;
	const k = lis(age / 0.06), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize());
	const r = alea(7), bouf: Bouf[] = [], eclats: React.ReactNode[] = [];
	const tg: V3 = [-n[2], 0, n[0]];
	for (let i = 0; i < 14; i++) {
		const a = r() * Math.PI * 2, v = 1.2 + r() * 1.6, u = Math.min(age, 1.6), cote = i % 2 ? 1 : -1;
		const off: V3 = add(add([n[0] * (0.2 + u * 0.3), 0, n[2] * (0.2 + u * 0.3)], tg, cote * (0.9 + u * v * 0.8)), [0, Math.sin(a) * 1.2 + u * 0.8 + (r() - 0.3) * 1.6, 0]);
		bouf.push({p: add(p, off, s), s: s * (0.25 + u * 0.5 + r() * 0.15), c: "#b0a494", ero: lis((age - 0.4) / 1.4), rot: i * 1.3});
	}
	for (let i = 0; i < 10; i++) {
		const a = r() * Math.PI * 2, v0 = 2 + r() * 3, u = Math.min(age, 1.2);
		const x = n[0] * v0 * u + Math.cos(a) * u * 1.5 * (1 - Math.abs(n[0])), z = n[2] * v0 * u + Math.cos(a) * u * 1.5 * Math.abs(n[0]);
		const y = Math.max(-p[1] + 0.1, Math.sin(a) * 1.5 * u + 2 * u - 9.8 * u * u * 0.5);
		eclats.push(<mesh key={i} position={add(p, [x, y, z], 1)} rotation={[u * 8 + i, u * 5, i]} scale={s * (0.12 + r() * 0.16)} castShadow><boxGeometry args={[1, 0.6, 0.3]} /><meshStandardMaterial color={i % 3 ? "#e2d6be" : "#4a3220"} roughness={0.9} /></mesh>);
	}
	return (<group>
		<mesh position={add(p, n, 0.04)} quaternion={q} scale={3.8 * s * k}><planeGeometry args={[1, 1]} /><meshStandardMaterial map={tex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-4} roughness={1} /></mesh>
		<Sprites forme="fumee" t={age} melange="alpha" teintes={["#e8dcc8", "#d8c8b0", "#c8b89c", "#b8a890", "#a89880"]} items={bouf.map((b, i) => ({p: b.p, w: b.s * 2.4, h: b.s * 2.4, rot: i * 1.3, c: [0.72, 0.66, 0.58] as [number, number, number], a: 0.55 * (1 - lis((age - 0.3) / 1.5)), q: 0, g: i * 0.37}))} />
		{eclats}
	</group>);
};
void Sprites;
void add; void mix; void alea; void Bouffees; void Sprites; void useMemo; void Lot; void Maillages; void boite; void cylindre; void bois2; void matJeu; void matUni; void pierre2; void tuiles; void Cloche;
export type {Bouf, Spr};
void rad;
