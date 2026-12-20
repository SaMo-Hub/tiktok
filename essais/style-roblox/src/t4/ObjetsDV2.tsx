// Objets et figurant de « La deuxième vie » partie 2 (a29, Anime Cube, 19/12/2026) : le Fermier (troupe), `EpeeFermier` (servira aussi
// en parties 3 et 6), `Louche`, `DessinMural` (le dessin au charbon de Lina, `entier` / `lave`) + `SeauChiffon`.
// Le `Chaudron` est dans LieuxDV2.tsx (il appartient à la cuisine). API et pièges : episodes/a29-deuxieme-vie-p2/decors-dv2.md.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Halo} from "./Archi4";
import {alea, toile} from "./Tex4";
import type {Tenue4} from "./Perso4";
import {matUni} from "./Mat4";
import {Barbe} from "./AccessoiresVille";
import {DV2} from "./LieuxDV2";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const toileLibre = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {
	const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const envMetal = () => {
	const T = toile("dv2-env-acier", 512, 256, (g) => {
		const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#9ab0d8"); d.addColorStop(0.45, "#f4f0e8"); d.addColorStop(0.5, "#d8c8a8"); d.addColorStop(0.62, "#4a3c30"); d.addColorStop(1, "#201810");
		g.fillStyle = d; g.fillRect(0, 0, 512, 256); const r = alea(4);
		for (let i = 0; i < 16; i++) {g.fillStyle = `rgba(255,250,235,${0.5 + r() * 0.4})`; g.fillRect(r() * 512, 20 + r() * 110, 6 + r() * 40, 3 + r() * 14);}
	});
	T.mapping = THREE.EquirectangularReflectionMapping; T.colorSpace = THREE.SRGBColorSpace; return T;
};

// ================================================================ Fermier
const tete = (nom: string, yeuxY: number) => ({visageImage: nom, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const PAILLE = () => toileLibre(256, 128, (g) => {
	g.fillStyle = "#d8b860"; g.fillRect(0, 0, 256, 128); const r = alea(8);
	for (let y = 0; y < 128; y += 5) {g.fillStyle = `rgba(110,80,30,${0.18 + r() * 0.2})`; g.fillRect(0, y, 256, 2);}
	for (let i = 0; i < 260; i++) {g.fillStyle = r() < 0.5 ? "rgba(255,236,160,0.5)" : "rgba(120,86,30,0.45)"; g.fillRect(r() * 256, r() * 128, 2 + r() * 14, 1.5);}
	for (let x = 0; x < 256; x += 11) {g.fillStyle = "rgba(100,70,24,0.22)"; g.fillRect(x + (x % 2) * 3, 0, 2, 128);}
});
/** Chapeau de paille à large bord, ruban de toile, brins qui dépassent (repère `extraTete` : centre de la tête, dessus à y +0,6). */
export const ChapeauPaille: React.FC<{ruban?: string}> = ({ruban = "#7a3a24"}) => {
	const map = useMemo(() => PAILLE(), []);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map, roughness: 0.95, flatShading: true}), [map]);
	const brins = useMemo(() => {const r = alea(60); return Array.from({length: 11}, () => ({a: r() * 6.28, l: 0.25 + r() * 0.3, y: (r() - 0.5) * 0.03}));}, []);
	return (
		<group position={[0, 0.5, -0.04]} rotation={[rad(-7), 0, rad(4)]}>
			<mesh material={m} geometry={useMemo(() => new THREE.CylinderGeometry(1.12, 1.26, 0.075, 18), [])} castShadow />
			<mesh material={m} geometry={useMemo(() => new THREE.CylinderGeometry(0.58, 0.68, 0.46, 14), [])} position={[0, 0.25, 0]} castShadow />
			<mesh material={m} geometry={useMemo(() => new THREE.CylinderGeometry(0.52, 0.58, 0.05, 14), [])} position={[0, 0.49, 0]} />
			<mesh material={matUni(ruban, 0.9)} geometry={useMemo(() => new THREE.CylinderGeometry(0.685, 0.695, 0.13, 14, 1, true), [])} position={[0, 0.1, 0]} />
			{brins.map((b, i) => <mesh key={i} material={m} position={[Math.cos(b.a) * (1.22 + b.l * 0.35), b.y, Math.sin(b.a) * (1.22 + b.l * 0.35)]} rotation={[0, -b.a, 0]} scale={[b.l, 0.03, 0.05]}><boxGeometry args={[1, 1, 1]} /></mesh>)}
		</group>
	);
};
/** Tablier de toile (repère `extraBuste` : poitrine y ≈ 1,15) : plastron, bretelles, poche rapiécée, taches de soupe. */
const TablierHaut: React.FC = () => {
	const tab = useMemo(() => matUni("#cbb994", 0.95), []), tache = useMemo(() => matUni("#8a9a3a", 0.9), []);
	return (<group>
		<mesh material={tab} position={[0, 0.95, 0.54]}><boxGeometry args={[1.32, 1.7, 0.06]} /></mesh>
		{[-1, 1].map((c) => <mesh key={c} material={tab} position={[c * 0.52, 1.82, 0.0]} rotation={[0.0, 0, c * -0.12]}><boxGeometry args={[0.2, 0.15, 1.06]} /></mesh>)}
		<mesh material={matUni("#a8966e", 0.95)} position={[0.0, 0.42, 0.58]}><boxGeometry args={[0.8, 0.42, 0.04]} /></mesh>
		<mesh material={matUni("#8a7a58", 0.95)} position={[-0.38, 1.3, 0.575]} rotation={[0, 0, 0.1]}><boxGeometry args={[0.3, 0.3, 0.02]} /></mesh>
		<mesh material={tache} position={[0.28, 0.9, 0.575]} scale={[0.2, 0.12, 0.02]}><sphereGeometry args={[1, 7, 5]} /></mesh>
		<mesh material={tache} position={[-0.1, 0.7, 0.575]} scale={[0.1, 0.16, 0.02]}><sphereGeometry args={[1, 7, 5]} /></mesh>
		<mesh material={matUni("#6a5a3c", 0.9)} position={[0, 0.1, 0.1]}><boxGeometry args={[1.78, 0.12, 1.08]} /></mesh>
	</group>);
};
/** Jupe du tablier (repère `extraBassin`, pieds à y 0) : deux pans qui s'écartent un peu pour laisser marcher. */
const TablierBas: React.FC = () => {
	const tab = useMemo(() => matUni("#cbb994", 0.95), []);
	return (<group>
		{[-1, 1].map((c) => <mesh key={c} material={tab} position={[c * 0.42, 1.45, 0.5]} rotation={[0, c * 0.12, 0]}><boxGeometry args={[0.84, 1.6, 0.05]} /></mesh>)}
		<mesh material={matUni("#8a7a58", 0.95)} position={[0.35, 1.0, 0.54]} rotation={[0, 0, -0.08]}><boxGeometry args={[0.4, 0.4, 0.02]} /></mesh>
		<mesh material={matUni("#a8966e", 0.95)} position={[0, 0.7, 0.53]}><boxGeometry args={[1.5, 0.12, 0.03]} /></mesh>
	</group>);
};
/** Le fermier du marais : vieux, jovial, peau burinée, chemise rapiécée, tablier de toile, chapeau de paille, barbe courte grise.
 *  Œil de figurant (têtes `tete-fig3-2`, aucune nouvelle tête). Expressions à utiliser : `joie`, `sourire`, `surpris`, `fermes`. */
export const FERMIER: Tenue4 = {...tete("tete-fig3-2", -0.082), peau: "#c4825a", iris: "#6a4a2a", cheveux: "#c4c0b8", cheveux2: "#9a968e", coiffure: "court", taille: 1.0,
	habit: {type: "tunique", c1: "#7c8a5e", chemise: "#d2c4a0", pantalon: "#5a4a34", graine: 3}, joues: true,
	extraTete: React.createElement(React.Fragment, null, React.createElement(ChapeauPaille, {}), React.createElement(Barbe, {c: "#d4d0c8", c2: "#9a968e", longueur: 0.55})),
	extraBuste: React.createElement(TablierHaut), extraBassin: React.createElement(TablierBas)};
export const TROUPE_DV2: [string, string, Tenue4][] = [["Fermier", "marais · vieux, jovial", FERMIER]];

// ================================================================ épée du fermier
const LAME = {L: 4.35, w: 0.21, th: 0.05};
/** Lame ancienne : section en losange (arête centrale), ébréchures sur le tranchant droit et une à gauche, pointe un peu émoussée.
 *  Repère : garde en y = 0, pointe en y = L, plat vers ±z, tranchants vers ±x. UV : u ∈ [0, 1] en travers, v ∈ [0, 1] sur la longueur. */
const geoLame = (grosse = 1) => {
	const {L, w, th} = LAME, n = 64, st: {y: number; wl: number; wr: number; th: number}[] = [];
	const dip = (s: number, s0: number, d: number, l = 0.1) => d * Math.max(0, 1 - Math.abs(s - s0) / l);
	for (let i = 0; i <= n; i++) {
		const s = (i / n) * L, k = s / L, taper = k < 0.72 ? 1 - 0.1 * k : 1 - 0.1 * 0.72 - (k - 0.72) / 0.28 * (0.93 - 0.072);
		const base = w * Math.max(0.0, taper) * (k > 0.97 ? Math.max(0, 1 - (k - 0.97) * 33) : 1) + (k > 0.985 ? 0.01 : 0);
		st.push({y: s, wl: Math.max(0, base - dip(s, 3.05, 0.06, 0.08)), wr: Math.max(0, base - dip(s, 1.45, 0.07, 0.09) - dip(s, 2.15, 0.05, 0.08) - dip(s, 2.5, 0.09, 0.11)), th: th * grosse * (k > 0.8 ? 1 - (k - 0.8) / 0.2 * 0.9 : 1)});
	}
	const pos: number[] = [], uv: number[] = [];
	const P = (i: number, c: 0 | 1 | 2 | 3): [number, number, number, number, number] => {const s = st[i]; const x = c === 0 ? -s.wl : c === 2 ? s.wr : 0, z = c === 1 ? s.th : c === 3 ? -s.th : 0; return [x, s.y, z, (x + w) / (2 * w), s.y / L];};
	const tri = (a: number[], b: number[], c: number[]) => {
		const ab = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ac = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), nn = ab.cross(ac);
		const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3, ext = nn.x * cx + nn.z * cz;
		const T = ext < 0 ? [a, c, b] : [a, b, c];
		for (const v of T) {pos.push(v[0], v[1], v[2]); uv.push(v[3], v[4]);}
	};
	for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) {
		const c2 = ((c + 1) % 4) as 0 | 1 | 2 | 3, a = P(i, c as 0 | 1 | 2 | 3), b = P(i, c2), a2 = P(i + 1, c as 0 | 1 | 2 | 3), b2 = P(i + 1, c2);
		tri(a, b, b2); tri(a, b2, a2);
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
	return g;
};
const SOUPE_TEX = () => toileLibre(128, 512, (g) => {
	g.clearRect(0, 0, 128, 512); const r = alea(21);
	for (let i = 0; i < 26; i++) {
		const x = 14 + r() * 100, y0 = 60 + r() * 440, l = 40 + r() * 170, w = 6 + r() * 14, c = ["rgba(130,160,40,0.92)", "rgba(100,128,34,0.92)", "rgba(150,170,60,0.9)", "rgba(170,150,50,0.9)"][Math.floor(r() * 4)];
		g.fillStyle = c; g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x + w / 2, y0); g.quadraticCurveTo(x + w / 2 + (r() - 0.5) * 4, y0 + l * 0.6, x + (r() - 0.5) * 6, y0 + l); g.quadraticCurveTo(x - w / 2, y0 + l * 0.6, x - w / 2, y0); g.fill();
		g.beginPath(); g.arc(x, y0 + l, w * 0.6, 0, 7); g.fill();
	}
	for (let i = 0; i < 20; i++) {g.fillStyle = "rgba(120,150,36,0.95)"; g.beginPath(); g.ellipse(r() * 128, 280 + r() * 230, 3 + r() * 6, 2 + r() * 4, 0, 0, 7); g.fill();}
});
/** Épée longue ancienne du fermier : lame un peu ébréchée mais nette (acier), garde droite en fer aux bouts recourbés, poignée de cuir usé
 *  à spires, pommeau rond. `cadre="main"` (défaut, `objetD`/`objetG` d'un Perso4) : repère de la main, poignée dans le poing, `angle` en degrés
 *  (0 = lame perpendiculaire à l'avant-bras, vers l'avant ; 90 = dans le prolongement du bras), `roule` (autour de la lame), `tourne` (autour
 *  de l'avant-bras) ; `cadre="lame"` : origine à la garde, lame vers +y (épée posée, qui tourne, lancée). `soupe` 0…1 : traînées de soupe
 *  verte sur la lame, gouttes au bout (`t` = temps pour les gouttes qui tombent). `long` = échelle. */
export const EpeeFermier: React.FC<{cadre?: "main" | "lame"; angle?: number; roule?: number; tourne?: number; soupe?: number; t?: number; long?: number}> = ({cadre = "main", angle = 25, roule = 0, tourne = 0, soupe = 0, t = 0, long = 1}) => {
	const M = useMemo(() => {
		const env = envMetal();
		const acier = new THREE.MeshStandardMaterial({color: "#c0c8d0", roughness: 0.28, metalness: 0.85, envMap: env, envMapIntensity: 1.1, flatShading: true, side: THREE.DoubleSide});
		const fer = new THREE.MeshStandardMaterial({color: "#4a4a54", roughness: 0.5, metalness: 0.7, envMap: env, envMapIntensity: 0.8, flatShading: true});
		const cuir = matUni("#4a2c1a", 0.9), cuir2 = matUni("#2e1a10", 0.9);
		const soupeM = new THREE.MeshStandardMaterial({map: SOUPE_TEX(), transparent: true, roughness: 0.3, emissive: "#3a5a10", emissiveIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false, side: THREE.DoubleSide});
		return {acier, fer, cuir, cuir2, soupeM, lame: geoLame(1), lameS: geoLame(1.5)};
	}, []);
	const s = cl(soupe), goutte = (t * 0.9) % 1;
	const corps = (
		<group scale={long}>
			<mesh geometry={M.lame} material={M.acier} castShadow />
			{s > 0.01 && <mesh geometry={M.lameS} material={M.soupeM} renderOrder={3} scale={[1.02, 1, 1.0]} />}
			{/* ricasso et garde droite en fer, bouts recourbés vers la lame */}
			<mesh material={M.fer} position={[0, 0.16, 0]} castShadow><boxGeometry args={[0.36, 0.34, 0.14]} /></mesh>
			<mesh material={M.fer} position={[0, -0.04, 0]} castShadow><boxGeometry args={[1.62, 0.15, 0.2]} /></mesh>
			{[-1, 1].map((c) => <mesh key={c} material={M.fer} position={[c * 0.84, 0.1, 0]} rotation={[0, 0, c * -0.32]} castShadow><boxGeometry args={[0.15, 0.4, 0.17]} /></mesh>)}
			{/* poignée de cuir à spires, collier, pommeau rond */}
			<mesh material={M.cuir} position={[0, -0.67, 0]} castShadow><cylinderGeometry args={[0.095, 0.105, 1.1, 8]} /></mesh>
			{Array.from({length: 7}, (_, i) => <mesh key={i} material={M.cuir2} position={[0, -0.2 - i * 0.145, 0]}><cylinderGeometry args={[0.117, 0.117, 0.05, 8]} /></mesh>)}
			<mesh material={M.fer} position={[0, -1.26, 0]}><cylinderGeometry args={[0.15, 0.12, 0.1, 8]} /></mesh>
			<mesh material={M.fer} position={[0, -1.43, 0]} castShadow><sphereGeometry args={[0.2, 8, 6]} /></mesh>
			{s > 0.01 && <>
				{[0.5, 1.4, 2.2, 3.1].map((y, i) => <mesh key={i} position={[(i % 2 ? 1 : -1) * 0.11, y, 0.075]} scale={[0.07, 0.1 + 0.05 * i % 3, 0.05]}><sphereGeometry args={[1, 6, 5]} /><meshStandardMaterial color="#9ab43a" roughness={0.2} transparent opacity={s} /></mesh>)}
				<mesh position={[0, LAME.L - 0.05 - goutte * 1.4 * 0, 0]} scale={[0.07, 0.11, 0.07]}><sphereGeometry args={[1, 6, 5]} /><meshStandardMaterial color="#9ab43a" roughness={0.2} transparent opacity={s} /></mesh>
				<mesh position={[0.02, LAME.L - 0.2 - goutte * 3.4, 0.03]} scale={[0.06, 0.1 * (1 - goutte * 0.4), 0.06]}><sphereGeometry args={[1, 6, 5]} /><meshStandardMaterial color="#9ab43a" roughness={0.2} transparent opacity={s * (1 - goutte * goutte)} /></mesh>
			</>}
		</group>
	);
	if (cadre === "lame") return corps;
	return <group rotation={[0, rad(tourne), 0]}><group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}><group position={[0, 0.67 * long, 0]}>{corps}</group></group></group></group>;
};

// ================================================================ louche
/** Louche : manche de bois, cuilleron de fer bombé (l'ouverture regarde vers +z du repère de l'objet), trou de suspension. `cadre="main"` :
 *  `tenue="manche"` (la main tient le manche, cuilleron vers l'avant) ou `tenue="bol"` (la main tient le cuilleron, manche vers l'avant : on la
 *  tend) ; `angle`, `roule`, `tourne` comme `EpeeFermier` ; `soupe` = cuilleron plein de soupe (et traînée), `cadre="libre"` : origine au milieu
 *  du manche, cuilleron vers +y. */
export const Louche: React.FC<{cadre?: "main" | "libre"; tenue?: "manche" | "bol"; angle?: number; roule?: number; tourne?: number; soupe?: boolean; neuve?: boolean; long?: number}> = ({cadre = "main", tenue = "manche", angle = 25, roule = 0, tourne = 0, soupe = false, neuve = false, long = 1}) => {
	const M = useMemo(() => ({bois: new THREE.MeshStandardMaterial({color: neuve ? "#c8924e" : "#7a5230", roughness: 0.8, flatShading: true}),
		fer: new THREE.MeshStandardMaterial({color: neuve ? "#d0d4d8" : "#8a8e94", roughness: 0.32, metalness: 0.8, envMap: envMetal(), envMapIntensity: 1.0, flatShading: true, side: THREE.DoubleSide}),
		bol: new THREE.SphereGeometry(0.62, 9, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)}), [neuve]);
	const corps = (
		<group scale={long}>
			<mesh material={M.bois} position={[0, -0.25, 0]} castShadow><cylinderGeometry args={[0.075, 0.095, 3.4, 6]} /></mesh>
			<mesh material={M.bois} position={[0, -1.98, 0]}><sphereGeometry args={[0.13, 6, 5]} /></mesh>
			<mesh material={M.fer} position={[0, 1.55, 0]}><cylinderGeometry args={[0.12, 0.08, 0.3, 6]} /></mesh>
			<group position={[0, 2.05, 0.28]} rotation={[rad(-62), 0, 0]} scale={[1, 1, 0.85]}>
				<mesh geometry={M.bol} material={M.fer} rotation={[Math.PI, 0, 0]} castShadow />
				{soupe && <mesh material={matUni("#7a9230", 0.25)} position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.58, 9]} /></mesh>}
			</group>
		</group>
	);
	if (cadre === "libre") return corps;
	const dec = tenue === "manche" ? 0 : -2.1 * long;
	return (
		<group rotation={[0, rad(tourne), 0]}><group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}>
			{tenue === "manche" ? <group position={[0, 0.2 * long, 0]}>{corps}</group> : <group position={[0, -dec - 0.05, 0]}>{corps}</group>}
		</group></group></group>
	);
};

// ================================================================ dessin mural
/** Dessin de Lina : trait d'enfant au charbon. Espace de dessin 1000 × 667, ordre de tracé = ordre du tableau. */
type Op = {k: "trait"; pts: [number, number][]; w: number; a?: number} | {k: "bavure"; x: number; y: number; r: number; a: number; sx?: number; sy?: number; rot?: number; claire?: boolean};
const cercle = (cx: number, cy: number, r: number, n = 22, a0 = -0.4, tours = 1.08): [number, number][] => Array.from({length: n + 1}, (_, i) => {const a = a0 + (i / n) * Math.PI * 2 * tours; return [cx + Math.cos(a) * r * (1 + Math.sin(i * 1.7) * 0.025), cy + Math.sin(a) * r * 0.97];});
const OPS: Op[] = (() => {
	const o: Op[] = [], T = (pts: [number, number][], w = 9, a = 1) => o.push({k: "trait", pts, w, a});
	// trône : dossier haut arrondi, accoudoirs, siège, pieds ; couronne sculptée au sommet
	T([[96, 600], [96, 250], [120, 200], [170, 175], [230, 175], [282, 200], [306, 250], [306, 600]], 9);
	T([[96, 470], [60, 470], [60, 420], [96, 420]], 8); T([[306, 470], [346, 470], [346, 420], [306, 420]], 8); T([[60, 470], [60, 600]], 8); T([[346, 470], [346, 600]], 8);
	T([[96, 470], [306, 470]], 8); T([[130, 260], [130, 440], [272, 440], [272, 260]], 5, 0.7);
	T([[160, 168], [160, 128], [182, 150], [201, 112], [220, 150], [242, 128], [242, 168]], 7);
	// baldaquin : montants, ciel de lit à franges, rideaux qui tombent
	T([[40, 600], [40, 56]], 8); T([[370, 600], [370, 56]], 8);
	T([[20, 56], [200, 28], [390, 56], [350, 100], [60, 100], [20, 56]], 8);
	for (let i = 0; i < 9; i++) T([[62 + i * 36, 100], [62 + i * 36 + 6, 126], [62 + i * 36 + 14, 100]], 5);
	T([[40, 100], [18, 220], [38, 340], [18, 450]], 6, 0.8); T([[370, 100], [392, 220], [372, 340], [392, 450]], 6, 0.8);
	// Kael couronné, debout au centre (devant le trône)
	const kx = 500;
	T(cercle(kx, 262, 40, 24), 9);
	T([[kx - 38, 232], [kx - 52, 196], [kx - 24, 214], [kx - 8, 168], [kx + 14, 214], [kx + 34, 172], [kx + 40, 222]], 8); // cheveux en pointes
	T([[kx - 44, 226], [kx - 44, 192], [kx - 22, 208], [kx, 176], [kx + 22, 208], [kx + 44, 192], [kx + 44, 226], [kx - 44, 226]], 8); // couronne
	T([[kx - 16, 262], [kx - 16, 270]], 10); T([[kx + 16, 262], [kx + 16, 270]], 10); T([[kx - 14, 286], [kx, 294], [kx + 14, 286]], 6);
	T([[kx - 46, 312], [kx + 46, 312], [kx + 62, 470], [kx - 62, 470], [kx - 46, 312]], 9);
	T([[kx - 46, 330], [kx - 96, 420], [kx - 86, 440]], 8); T([[kx + 46, 330], [kx + 80, 400], [kx + 70, 430]], 8);
	T([[kx - 30, 470], [kx - 36, 600], [kx - 56, 604]], 8); T([[kx + 30, 470], [kx + 36, 600], [kx + 58, 604]], 8);
	T([[kx - 64, 372], [kx + 64, 372]], 6, 0.8);
	// Aurel juste derrière Kael, un peu plus grand, qui le chevauche : épée levée à deux mains au-dessus de la tête de Kael (menace)
	const ax = kx + 82;
	T(cercle(ax, 226, 38, 22), 8);
	T([[ax - 40, 214], [ax - 60, 270], [ax - 54, 330]], 6); T([[ax + 38, 214], [ax + 56, 270], [ax + 64, 320]], 6); T([[ax - 34, 194], [ax - 10, 184], [ax + 16, 190], [ax + 36, 200]], 6);
	T([[ax - 14, 226], [ax - 14, 232]], 9); T([[ax + 14, 226], [ax + 14, 232]], 9); T([[ax - 10, 250], [ax + 8, 254]], 5);
	T([[ax - 44, 280], [ax + 44, 280], [ax + 56, 480], [ax - 56, 480], [ax - 44, 280]], 8); T([[ax - 66, 286], [ax - 44, 280]], 8); T([[ax + 44, 280], [ax + 70, 290]], 8); // épaules
	T([[ax - 22, 480], [ax - 26, 606], [ax - 46, 608]], 7); T([[ax + 22, 480], [ax + 26, 606], [ax + 46, 608]], 7);
	T([[ax - 40, 296], [ax - 90, 224], [ax - 56, 140], [ax - 22, 106]], 8); T([[ax + 40, 296], [ax + 92, 224], [ax + 58, 140], [ax + 2, 108]], 8); // les deux bras levés
	T([[ax - 22, 100], [ax + 6, 108]], 12); // les deux mains sur la poignée
	T([[ax - 12, 100], [kx + 10, 50], [kx - 28, 6]], 10); T([[ax - 6, 82], [ax - 44, 112]], 10); T([[ax - 12, 100], [ax - 12, 118]], 8); // épée levée en diagonale au-dessus de la tête de Kael, garde
	// derrière Aurel : silhouette sombre, plus haute, estompée au charbon (rien de net)
	const sil: [number, number, number, number, number, number][] = [[800, 120, 90, 0.34, 0.7, 1.0], [810, 260, 120, 0.38, 0.65, 1.5], [800, 420, 130, 0.38, 0.6, 1.5], [800, 560, 120, 0.34, 0.7, 1.3], [770, 60, 70, 0.3, 0.8, 0.9], [850, 330, 100, 0.3, 0.6, 1.4]];
	for (const [x, y, r, a, sx, sy] of sil) o.push({k: "bavure", x, y, r, a, sx, sy, rot: (x + y) * 0.01});
	T([[780, 90], [760, 50], [750, 20]], 20, 0.14); T([[840, 100], [880, 60], [890, 24]], 20, 0.12);
	// la main aux longs doigts posée sur l'épaule d'Aurel (seule chose nette) : de la taille de sa tête
	const mx = ax + 70, my = 290, i0 = o.length;
	T([[mx + 150, my - 6], [mx + 100, my - 10]], 9, 0.45); T([[mx + 150, my + 30], [mx + 100, my + 28]], 9, 0.45);
	T([[mx + 40, my - 22], [mx + 4, my - 26], [mx - 14, my - 6], [mx - 12, my + 20], [mx + 8, my + 34], [mx + 40, my + 32]], 7);
	const doigts: [number, number][][] = [
		[[mx - 14, my - 8], [mx - 40, my - 4], [mx - 66, my + 12], [mx - 82, my + 34]],
		[[mx - 14, my + 4], [mx - 44, my + 14], [mx - 70, my + 32], [mx - 86, my + 56]],
		[[mx - 12, my + 16], [mx - 40, my + 30], [mx - 62, my + 50], [mx - 72, my + 76]],
		[[mx - 4, my + 28], [mx - 28, my + 46], [mx - 44, my + 68], [mx - 50, my + 92]],
	];
	for (const d of doigts) {T(d, 5); T([d[1], [d[1][0] + 2, d[1][1] - 6]], 4, 0.8); T([d[2], [d[2][0] + 2, d[2][1] - 5]], 4, 0.8);}
	T([[mx + 16, my - 22], [mx - 6, my - 46], [mx - 28, my - 62], [mx - 44, my - 66]], 5);
	for (let i = i0; i < o.length; i++) {const q = o[i]; if (q.k === "trait") {q.pts = q.pts.map(([x, y]) => [mx + (x - mx) * 0.66, my + (y - my) * 0.66] as [number, number]); q.w *= 0.85;}}
	return o;
})();
const LONG_OP = OPS.map((p) => p.k === "trait" ? p.pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p.pts[i][0], q[1] - p.pts[i][1]), 0) : 150);
const LONG_TOT = LONG_OP.reduce((a, b) => a + b, 0);
const CW = 2160, CH = 1440, SC = CW / 1000;
const encre = (a: number, c = "14,12,14") => `rgba(${c},${a})`;
const traitCharbon = (g: CanvasRenderingContext2D, pts: [number, number][], w: number, a: number, seed: number) => {
	const r = alea(seed * 53 + 9); g.lineCap = "round"; g.lineJoin = "round";
	for (const [k, al, j] of [[2.1, 0.22, 4], [1.25, 0.5, 2], [1, 0.95, 0], [0.45, 1, -1.5]] as [number, number, number][]) {
		g.strokeStyle = encre(al * a); g.lineWidth = w * SC * k; g.beginPath();
		pts.forEach(([x, y], i) => {const dx = (r() - 0.5) * j * SC * 0.6, dy = (r() - 0.5) * j * SC * 0.6; (i ? g.lineTo(x * SC + dx, y * SC + dy) : g.moveTo(x * SC + dx, y * SC + dy));}); g.stroke();
	}
	for (let i = 0; i < Math.ceil(pts.length * 9); i++) {const q = pts[Math.floor(r() * pts.length)]; g.fillStyle = encre(0.35 * a); g.fillRect(q[0] * SC + (r() - 0.5) * w * SC * 1.5, q[1] * SC + (r() - 0.5) * w * SC * 1.5, 3 + r() * 4, 3 + r() * 3);}
};
const coupe = (pts: [number, number][], frac: number): {pts: [number, number][]; tip: [number, number]} => {
	if (frac >= 1) return {pts, tip: pts[pts.length - 1]};
	const tot = pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0); let reste = frac * tot; const out: [number, number][] = [pts[0]];
	for (let i = 1; i < pts.length; i++) {const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (reste >= d) {out.push(pts[i]); reste -= d;} else {const k = d ? reste / d : 0; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); break;}}
	return {pts: out, tip: out[out.length - 1]};
};
/** Pointe du charbon (coordonnées 0…1 du dessin) à l'avancement `trace` 0…1 : où poser la main de Lina. */
const pointeDessin = (trace: number): [number, number] => {
	let cible = cl(trace) * LONG_TOT, tip: [number, number] = [0.12, 0.9];
	for (let i = 0; i < OPS.length; i++) {const op = OPS[i]; if (cible <= 0) break; if (op.k === "trait") {const f = cl(cible / LONG_OP[i]); tip = coupe(op.pts, f).tip;} else tip = [op.x, op.y]; cible -= LONG_OP[i];}
	return [tip[0] / 1000, tip[1] / 667];
};
const dessiner = (g: CanvasRenderingContext2D, etat: "entier" | "lave", trace: number) => {
	g.clearRect(0, 0, CW, CH);
	// enduit
	g.fillStyle = etat === "lave" ? "#d0cec6" : "#9a9aa4"; g.fillRect(0, 0, CW, CH);
	const r = alea(5);
	for (let i = 0; i < 1400; i++) {g.fillStyle = r() < 0.5 ? "rgba(255,250,240,0.10)" : "rgba(80,70,60,0.07)"; g.fillRect(r() * CW, r() * CH, 6 + r() * 38, 4 + r() * 20);}
	if (etat === "entier") {
		let cible = cl(trace) * LONG_TOT;
		OPS.forEach((op, i) => {
			if (cible <= 0) return;
			const f = cl(cible / LONG_OP[i]);
			if (op.k === "trait") traitCharbon(g, coupe(op.pts, f).pts, op.w, op.a ?? 1, i);
			else {
				g.save(); g.translate(op.x * SC, op.y * SC); g.rotate(op.rot ?? 0); g.scale(op.sx ?? 1, op.sy ?? 1);
				for (let k = 0; k < 3; k++) {const R = op.r * SC * (1 - k * 0.22), d = g.createRadialGradient(0, 0, R * 0.1, 0, 0, R); const cc = op.claire ? "214,208,194" : "14,12,14"; d.addColorStop(0, encre(op.a * f * (0.7 + k * 0.22), cc)); d.addColorStop(0.6, encre(op.a * f * 0.45 * (1 + k * 0.2), cc)); d.addColorStop(1, encre(0, cc)); g.fillStyle = d; g.fillRect(-R, -R, 2 * R, 2 * R);}
				g.restore();
			}
			cible -= LONG_OP[i];
		});
	} else {
		// lavé : traces grises de chiffon en grands arcs, voile humide plus clair, restes à peine visibles, coulure, bas détrempé
		const rr = alea(31);
		for (let i = 0; i < 16; i++) {const x = 140 + rr() * 1800, y = 150 + rr() * 1100, R = 220 + rr() * 280; g.save(); g.translate(x, y); g.rotate(rr() * 3); g.scale(1, 0.38); const d = g.createRadialGradient(0, 0, R * 0.2, 0, 0, R); d.addColorStop(0, "rgba(255,255,255,0.20)"); d.addColorStop(0.7, "rgba(150,150,156,0.18)"); d.addColorStop(1, "rgba(120,120,130,0)"); g.fillStyle = d; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();}
		g.lineCap = "round";
		for (let i = 0; i < 22; i++) {const y0 = 120 + rr() * 1200, x0 = 80 + rr() * 500; g.strokeStyle = `rgba(86,88,98,${0.26 + rr() * 0.22})`; g.lineWidth = 40 + rr() * 80; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 500, y0 - 150 + rr() * 300, x0 + 1000, y0 + rr() * 200, x0 + 1300 + rr() * 600, y0 + (rr() - 0.5) * 300); g.stroke();}
		g.globalAlpha = 0.08; OPS.forEach((op, i) => {if (op.k === "trait" && i % 3 === 0) traitCharbon(g, op.pts, op.w * 0.8, 0.5, i);}); g.globalAlpha = 1;
		const bas = g.createLinearGradient(0, CH * 0.62, 0, CH); bas.addColorStop(0, "rgba(90,90,100,0)"); bas.addColorStop(1, "rgba(80,82,92,0.32)"); g.fillStyle = bas; g.fillRect(0, CH * 0.62, CW, CH * 0.38);
		g.strokeStyle = "rgba(96,100,112,0.55)"; g.lineWidth = 7; g.beginPath(); g.moveTo(1480, 420); g.lineTo(1478, 760); g.stroke(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(1485, 430); g.lineTo(1483, 740); g.stroke();
	}
	// bords fondus (le mur voisin reste visible autour)
	g.globalCompositeOperation = "destination-out";
	const f = 50; for (const [x0, y0, x1, y1, w, h] of [[0, 0, f, 0, f, CH], [CW, 0, CW - f, 0, f, CH], [0, 0, 0, f, CW, f], [0, CH, 0, CH - f, CW, f]] as number[][]) {
		const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, "rgba(0,0,0,1)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(x1 < x0 ? CW - f : 0, y1 < y0 ? CH - f : 0, w, h);
	}
	g.globalCompositeOperation = "source-over";
};
/** Position monde-locale (repère de dvChambre) du point (u, v) ∈ [0, 1]² du dessin (u vers +z = la droite du spectateur, v vers le bas). */
export const pointMural = (u: number, v: number): V3 => {const {c, larg, haut} = DV2.chambre.mural; return [c[0] - 0.02, c[1] + (0.5 - v) * haut, c[2] + (u - 0.5) * larg];};
/** Où poser la main de Lina qui trace (repère de dvChambre, sur le mur) à l'avancement `trace` 0…1. */
export const tracePointe = (trace: number): V3 => {const [u, v] = pointeDessin(trace); return pointMural(u, v);};
/** Grand dessin au charbon de Lina sur le mur x = 7 de `dvChambre` (à poser dans le groupe du lieu, il se place seul). `etat="entier"` : le
 *  trône sous baldaquin, Kael couronné devant, Aurel derrière lui l'épée levée, la silhouette noire effacée et sa main aux longs doigts sur
 *  l'épaule d'Aurel ; `trace` 0…1 = dessin en cours de tracé (l'ordre : trône, baldaquin, Kael, Aurel, ombre, main) ; `etat="lave"` : enduit
 *  humide, traînées grises de chiffon, restes à peine visibles, une coulure et sa goutte qui descend (`t`). `seau` : seau et chiffon au pied du mur. */
export const DessinMural: React.FC<{etat?: "entier" | "lave"; t?: number; trace?: number; seau?: boolean}> = ({etat = "entier", t = 0, trace = 1, seau = true}) => {
	const {c, larg, haut} = DV2.chambre.mural;
	const cv = useMemo(() => {const el = document.createElement("canvas"); el.width = CW; el.height = CH; const tex = new THREE.CanvasTexture(el); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return {el, tex, cle: ""};}, []);
	const cle = etat + ":" + (etat === "entier" ? Math.round(cl(trace) * 600) : 0);
	if (cv.cle !== cle) {dessiner(cv.el.getContext("2d")!, etat, trace); cv.tex.needsUpdate = true; cv.cle = cle;}
	const lave = etat === "lave", k = (t * 0.16) % 1;
	return (
		<group>
			<mesh position={[c[0] - 0.02, c[1], c[2]]} rotation={[0, -Math.PI / 2, 0]} renderOrder={2}>
				<planeGeometry args={[larg, haut]} />
				<meshPhysicalMaterial map={cv.tex} transparent roughness={lave ? 0.5 : 0.97} clearcoat={lave ? 0.5 : 0} clearcoatRoughness={0.3} emissive="#9aa8d8" emissiveMap={cv.tex} emissiveIntensity={lave ? 0.1 : 0} polygonOffset polygonOffsetFactor={-4} depthWrite={false} />
			</mesh>
			{lave && <mesh position={[c[0] - 0.05, c[1] + (0.5 - (0.29 + 0.24 * k)) * haut, c[2] + (1480 / 2160 - 0.5) * larg]} scale={[0.05, 0.1 + 0.03 * Math.sin(t * 3), 0.05]}><sphereGeometry args={[1, 8, 6]} /><meshPhysicalMaterial color="#d8e4f0" roughness={0.04} clearcoat={1} transparent opacity={0.9} /></mesh>}
			{lave && seau && <SeauChiffon p={DV2.chambre.seau} />}
		</group>
	);
};
/** Seau de bois cerclé de fer (eau grise, anse de corde) et chiffon essoré posé en tas, flaque au sol. `p` = pied du seau (repère du lieu). */
export const SeauChiffon: React.FC<{p?: V3; ry?: number}> = ({p = [6.1, 0, 1.7], ry = 0}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<mesh position={[0, 0.62, 0]} castShadow receiveShadow><cylinderGeometry args={[0.52, 0.4, 1.24, 10]} /><meshStandardMaterial color="#8a6a44" roughness={0.9} flatShading /></mesh>
		{[0.25, 0.95].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[y < 0.5 ? 0.43 : 0.5, y < 0.5 ? 0.43 : 0.5, 0.07, 10, 1, true]} /><meshStandardMaterial color="#2a2a30" metalness={0.7} roughness={0.5} /></mesh>)}
		<mesh position={[0, 1.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.47, 10]} /><meshStandardMaterial color="#6a707a" roughness={0.15} metalness={0.2} /></mesh>
		<mesh position={[0, 1.45, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.5, 0.035, 4, 10, Math.PI]} /><meshStandardMaterial color="#a89868" roughness={0.95} /></mesh>
		<mesh position={[0.95, 0.07, 0.35]} scale={[0.62, 0.14, 0.42]} rotation={[0, 0.5, 0]} castShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#8e8a82" roughness={0.95} flatShading /></mesh>
		<mesh position={[0.78, 0.2, 0.5]} scale={[0.4, 0.1, 0.22]} rotation={[0, -0.4, 0.2]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#7a7770" roughness={0.95} flatShading /></mesh>
		<mesh position={[0.3, 0.015, 0.25]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.7, 1.1, 1]}><circleGeometry args={[0.8, 10]} /><meshStandardMaterial color="#3a4048" roughness={0.1} metalness={0.2} transparent opacity={0.65} /></mesh>
	</group>
);
void Halo; void useLayoutEffect; void useRef;
