// Objets d'une ville sous la pluie (kit t4, 22/12/2026, nés de « La fille qui arrête la pluie ») : parapluie, machine à laver de laverie,
// bateau de secours pneumatique, petite voiture citadine, panneau routier. Géométries, matières et textures en cache de module (aucune
// création dans un rendu). Échelle t4 : un personnage mesure 5 (1 m ≈ 3 unités). Aucune dépendance à une chaîne.
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const G = new Map<string, THREE.BufferGeometry>(), M = new Map<string, THREE.Material>(), T = new Map<string, THREE.Texture>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {let g = G.get(k); if (!g) {g = f(); G.set(k, g);} return g;};
const std = (c: string, rug = 0.6, metal = 0, o: THREE.MeshStandardMaterialParameters = {}) => {
	const k = `${c}|${rug}|${metal}|${JSON.stringify(o)}`; let m = M.get(k) as THREE.MeshStandardMaterial | undefined;
	if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, ...o}); M.set(k, m);} return m;
};
const toile = (k: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {
	let t = T.get(k); if (!t) {const cv = document.createElement("canvas"); cv.width = w; cv.height = h; f(cv.getContext("2d")!); t = new THREE.CanvasTexture(cv); (t as THREE.CanvasTexture).colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; T.set(k, t);} return t;
};
const boite = (w: number, h: number, d: number) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (r1: number, r2: number, h: number, n = 16) => geo(`c${r1},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n));
/** boîte aux arêtes arrondies (profil extrudé biseauté) */
const boiteRonde = (w: number, h: number, d: number, r: number) => geo(`br${w},${h},${d},${r}`, () => {
	const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
	s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
	s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
	const g = new THREE.ExtrudeGeometry(s, {depth: d - 2 * r * 0.6, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r * 0.6, bevelSegments: 2, curveSegments: 4});
	g.translate(0, 0, -(d - 2 * r * 0.6) / 2); g.computeVertexNormals(); return g;
});

// ================================================================ parapluie
const toileParapluie = (c: string, c2: string) => toile(`parapluie${c}${c2}`, 256, 64, (g) => {
	for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? c2 : c; g.fillRect(i * 32, 0, 32, 64);}
	g.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 4, 0, 6, 64);
	g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 58, 256, 6);
});
/** @brique objets — parapluie (8 pans tendus sur baleines, mât, poignée en crosse, embout) ; origine = poignée (bas du mât), mât vers +y (~3,4 de long × `s`) ; `ouvert` 0…1 (0 = fermé, pans repliés le long du mât), `c` et `c2` = couleurs des pans en alternance (même couleur = uni), `mouille` 0…1 = plus sombre et brillant ; à tenir par `objetD` d'un Perso4 (`angle` à régler) ou à poser seul */
export const Parapluie: React.FC<{ouvert?: number; c?: string; c2?: string; s?: number; mouille?: number}> = ({ouvert = 1, c = "#26324a", c2, s = 1, mouille = 0.6}) => {
	const o = Math.max(0, Math.min(1, ouvert)), R = 2.5, H = 3.4;
	const g = useMemo(() => geo(`para-${Math.round(o * 40)}`, () => {
		const ang = THREE.MathUtils.lerp(0.06, 1.12, o), rr = Math.sin(ang) * R, hh = Math.cos(ang) * R;
		const cone = new THREE.ConeGeometry(rr, hh, 8, 3, true); cone.translate(0, H - hh / 2, 0);
		const p = cone.getAttribute("position") as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); const a = Math.atan2(z, x), creux = 1 - 0.07 * Math.abs(Math.cos(a * 4)) * (r / (rr + 1e-6)); p.setX(i, x * creux); p.setZ(i, z * creux);}
		cone.computeVertexNormals(); return cone;
	}), [o]);
	const mat = useMemo(() => {const k = `para-m${c}${c2 ?? c}${mouille}`; let m = M.get(k); if (!m) {m = new THREE.MeshStandardMaterial({map: toileParapluie(c, c2 ?? c), roughness: 0.75 - 0.5 * mouille, side: THREE.DoubleSide, color: new THREE.Color(1, 1, 1).multiplyScalar(1 - 0.25 * mouille)}); M.set(k, m);} return m;}, [c, c2, mouille]);
	return (
		<group scale={s}>
			<mesh geometry={g} material={mat} castShadow />
			<mesh geometry={cyl(0.045, 0.045, H + 0.4, 6)} material={std("#2a2a2e", 0.4, 0.6)} position={[0, (H + 0.4) / 2, 0]} />
			<mesh geometry={cyl(0.05, 0.02, 0.4, 6)} material={std("#2a2a2e", 0.4, 0.6)} position={[0, H + 0.6, 0]} />
			<mesh geometry={geo("para-crosse", () => new THREE.TorusGeometry(0.22, 0.07, 6, 10, Math.PI))} material={std("#4a2e1e", 0.5)} position={[0.22, 0, 0]} rotation={[0, 0, Math.PI]} />
		</group>
	);
};

// ================================================================ machine à laver de laverie
const texPanneau = toile.bind(null, "laverie-panneau", 256, 128, (g: CanvasRenderingContext2D) => {
	g.fillStyle = "#e8ecef"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#1c2a2a"; g.fillRect(150, 36, 86, 44);
	g.fillStyle = "#58f0a0"; g.font = "bold 30px monospace"; g.fillText("0:27", 160, 70);
	g.fillStyle = "#c0c8cc"; for (let i = 0; i < 4; i++) {g.beginPath(); g.arc(24 + i * 30, 58, 9, 0, 7); g.fill();}
	g.fillStyle = "#e05040"; g.beginPath(); g.arc(24, 58, 9, 0, 7); g.fill();
	g.fillStyle = "#6a767c"; g.font = "bold 16px sans-serif"; g.fillText("60°  40°  30°", 10, 100);
});
const LINGE = ["#5a5e66", "#d8dde4", "#3a5a9a", "#c8463c", "#e8c84a", "#7a9a5a"];
/** @brique objets — machine à laver de laverie à hublot (carrosserie blanche aux arêtes arrondies, panneau de commande à minuterie verte, hublot chromé, vitre teintée, tambour inox où le linge tourne) ; origine au sol, face (hublot) vers +z, 2,6 × 3,3 × 2,6 ; `t` (s), `tourne` tours/s du tambour (0 = arrêté), `linge` couleurs du linge (vide = tambour vide), `porte` 0…1 (ouverte vers −x, charnière à gauche), `seche` = sèche-linge (hublot plus grand, carrosserie gris clair) */
export const MachineLaver: React.FC<{t?: number; tourne?: number; linge?: string[]; porte?: number; seche?: boolean}> = ({t = 0, tourne = 0.8, linge = LINGE.slice(0, 4), porte = 0, seche = false}) => {
	const W = 2.6, H = 3.3, D = 2.6, hy = seche ? 1.75 : 1.55, rh = seche ? 0.95 : 0.82;
	const corps = std(seche ? "#d4d8dc" : "#f2f4f5", 0.35, 0.05), chrome = std("#c8ccd2", 0.22, 0.9), inox = std("#9aa2aa", 0.35, 0.8, {side: THREE.BackSide});
	const verre = useMemo(() => std("#1a2a38", 0.05, 0.1, {transparent: true, opacity: 0.38}), []);
	const panneau = useMemo(() => {const k = "laverie-panneau-m"; let m = M.get(k); if (!m) {m = new THREE.MeshStandardMaterial({map: texPanneau(), roughness: 0.4, emissive: "#ffffff", emissiveMap: texPanneau(), emissiveIntensity: 0.25}); M.set(k, m);} return m;}, []);
	const tambour = (t * tourne * Math.PI * 2) % (Math.PI * 2);
	const pieces = useMemo(() => linge.map((c, i) => ({c, a: (i / Math.max(1, linge.length)) * Math.PI * 2, r: 0.35 + 0.2 * ((i * 7) % 3) / 2, s: [0.8 + 0.12 * (i % 2), 0.45, 0.7] as V3})), [linge.join()]);
	return (
		<group>
			<mesh geometry={boiteRonde(W, H, D - 1.6, 0.18)} material={corps} position={[0, H / 2, -0.8]} castShadow receiveShadow />
			<mesh geometry={geo(`machine-face${rh}${hy}`, () => {const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H); sh.lineTo(-W / 2, H); sh.lineTo(-W / 2, 0); const tr = new THREE.Path(); tr.absarc(0, hy, rh, 0, Math.PI * 2, true); sh.holes.push(tr); return new THREE.ExtrudeGeometry(sh, {depth: 1.6, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 32});})} material={corps} position={[0, 0, D / 2 - 1.66]} castShadow receiveShadow />
			<mesh geometry={boite(W - 0.3, 0.62, 0.04)} material={panneau} position={[0, H - 0.45, D / 2 + 0.02]} />
			<mesh geometry={geo(`hublot-anneau${rh}`, () => new THREE.TorusGeometry(rh + 0.08, 0.12, 10, 32))} material={chrome} position={[0, hy, D / 2 + 0.06]} />
			<group position={[-(rh + 0.08), hy, D / 2 + 0.1]} rotation={[0, -porte * 1.6, 0]}>
				<mesh geometry={geo(`hublot-verre${rh}`, () => new THREE.SphereGeometry(rh, 24, 8, 0, Math.PI * 2, 0, 0.5).rotateX(Math.PI / 2).scale(1, 1, 0.5))} material={verre} position={[rh + 0.08, 0, -0.02]} />
			</group>
			<mesh geometry={geo(`hublot-tambour${rh}`, () => new THREE.CylinderGeometry(rh * 1.02, rh * 1.02, 1.6, 24, 1, true).rotateX(Math.PI / 2))} material={inox} position={[0, hy, D / 2 - 0.8]} />
			<mesh geometry={geo(`hublot-fond${rh}`, () => new THREE.CircleGeometry(rh, 24))} material={std("#7a828a", 0.4, 0.7)} position={[0, hy, D / 2 - 1.55]} />
			<group position={[0, hy, D / 2 - 0.85]} rotation={[0, 0, tambour]}>
				{pieces.map((p, i) => <mesh key={i} geometry={boiteRonde(p.s[0], p.s[1], p.s[2], 0.12)} material={std(p.c, 0.95)} position={[Math.cos(p.a) * p.r, Math.sin(p.a) * p.r - 0.18, (i % 3 - 1) * 0.35]} rotation={[0.4 * i, 0.7 * i, p.a]} />)}
			</group>
			<mesh geometry={boite(W - 0.4, 0.12, 0.05)} material={std("#b8bec4", 0.5)} position={[0, 0.25, D / 2 + 0.02]} />
		</group>
	);
};

// ================================================================ bateau pneumatique de secours
const bateauGeo = (L: number, l: number) => geo(`bateau${L},${l}`, () => {
	const pts: THREE.Vector3[] = [];
	for (let i = 0; i < 40; i++) {
		const a = (i / 40) * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a);
		const x = cx > 0 ? (L / 2 - l / 2) * 1 + (l / 2) * Math.pow(cx, 0.75) * 1.05 : (L / 2 - l / 4) * Math.sign(cx) * Math.pow(Math.abs(cx), 0.18);
		pts.push(new THREE.Vector3(x - 0.3, 0, sz * l / 2 * (cx > 0 ? 1 - 0.25 * cx * cx : 1)));
	}
	return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.62, 12, true);
});
/** @brique objets — bateau de secours pneumatique orange (boudin en U à proue arrondie vers +x, plancher gris, bandes noires de frottement, cordage de mains courantes, moteur hors-bord noir à l'arrière −x) ; origine = ligne d'eau au centre, ~7,5 de long × 3,6 de large × `s` ; `t` (s) = tangage léger, `vagues` 0…1 */
export const BateauPneumatique: React.FC<{t?: number; s?: number; vagues?: number; c?: string}> = ({t = 0, s = 1, vagues = 1, c = "#f06a1c"}) => {
	const L = 7.4, l = 3.4, tg = Math.sin(t * 1.3) * 0.04 * vagues, rl = Math.sin(t * 0.9 + 1) * 0.05 * vagues;
	const orange = std(c, 0.55), noir = std("#1e2024", 0.6), gris = std("#5a6068", 0.8);
	const corde = useMemo(() => geo("bateau-corde", () => {const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) {const u = i / 24, x = -2.6 + u * 5.4; pts.push(new THREE.Vector3(x, 0.55 + 0.12 * Math.abs(Math.sin(u * Math.PI * 4)), 0));} return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.04, 4);}), []);
	return (
		<group scale={s} rotation={[rl, 0, tg]} position={[0, Math.sin(t * 1.7) * 0.08 * vagues, 0]}>
			<mesh geometry={bateauGeo(L, l)} material={orange} position={[0, 0.25, 0]} castShadow />
			<mesh geometry={bateauGeo(L, l)} material={noir} position={[0, 0.05, 0]} scale={[1.01, 0.32, 1.01]} />
			<mesh geometry={boite(L - 1.8, 0.12, l - 0.9)} material={gris} position={[-0.3, -0.25, 0]} />
			<mesh geometry={corde} material={std("#e8e4d8", 0.9)} position={[0, 0.25, l / 2 + 0.05]} />
			<mesh geometry={corde} material={std("#e8e4d8", 0.9)} position={[0, 0.25, -l / 2 - 0.05]} />
			<group position={[-L / 2 + 0.1, 0.3, 0]}>
				<mesh geometry={boite(0.9, 1.2, 0.8)} material={noir} position={[-0.2, 0.7, 0]} />
				<mesh geometry={boite(0.7, 0.3, 0.7)} material={std("#d8dce0", 0.4)} position={[-0.2, 1.4, 0]} />
				<mesh geometry={boite(0.25, 1.9, 0.25)} material={noir} position={[-0.35, -0.6, 0]} />
				<mesh geometry={boite(1.2, 0.12, 0.12)} material={noir} position={[0.5, 1.0, 0]} rotation={[0, 0, -0.3]} />
			</group>
			<mesh geometry={boite(0.4, 0.08, 1.8)} material={std("#2a5a9a", 0.6)} position={[1.6, 0.85, 0]} />
		</group>
	);
};

// ================================================================ citadine
const texCitadine = (c: string) => toile(`citadine-${c}`, 256, 128, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 256, 128);
	g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 8, 256, 10);
	g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(118, 20, 3, 100); g.fillRect(0, 112, 256, 16);
	g.fillStyle = "#cfd4d8"; g.fillRect(96, 54, 16, 5); g.fillRect(190, 54, 16, 5);
});
/** @brique objets — petite voiture citadine 5 portes (carrosserie peinte aux arêtes arrondies, vitres sombres brillantes, phares, feux, rétroviseurs, roues à jantes grises) ; origine au sol, avant vers +x, ~11 × 4,8 × 5,2 ; `c` couleur, `mouillee` 0…1 = brillante */
export const Citadine: React.FC<{c?: string; mouillee?: number}> = ({c = "#c8402e", mouillee = 0.6}) => {
	const caisse = useMemo(() => {const k = `citadine-m${c}${mouillee}`; let m = M.get(k); if (!m) {m = new THREE.MeshStandardMaterial({map: texCitadine(c), roughness: 0.45 - 0.3 * mouillee, metalness: 0.25}); M.set(k, m);} return m;}, [c, mouillee]);
	const vitre = std("#1a2430", 0.08, 0.4), pneu = std("#1a1a1c", 0.85), jante = std("#a8acb2", 0.3, 0.8);
	return (
		<group>
			<mesh geometry={boiteRonde(10.6, 2.3, 4.8, 0.55)} material={caisse} position={[0, 1.9, 0]} castShadow receiveShadow />
			<mesh geometry={boiteRonde(6.4, 2.2, 4.4, 0.6)} material={caisse} position={[-0.9, 3.9, 0]} castShadow />
			<mesh geometry={boiteRonde(6.0, 1.6, 4.5, 0.4)} material={vitre} position={[-0.9, 4.0, 0]} />
			<mesh geometry={boite(0.1, 1.5, 4.0)} material={vitre} position={[2.3, 3.95, 0]} rotation={[0, 0, -0.45]} />
			{[[3.4, 2.4], [3.4, -2.4], [-3.4, 2.4], [-3.4, -2.4]].map(([x, z], i) => <group key={i} position={[x, 1.05, z * 0.92]}>
				<mesh geometry={geo("cit-roue", () => new THREE.CylinderGeometry(1.05, 1.05, 0.8, 18).rotateX(Math.PI / 2))} material={pneu} />
				<mesh geometry={geo("cit-jante", () => new THREE.CylinderGeometry(0.6, 0.6, 0.84, 12).rotateX(Math.PI / 2))} material={jante} />
			</group>)}
			{[1.4, -1.4].map((z, i) => <mesh key={i} geometry={boite(0.1, 0.5, 0.9)} material={std("#fff6e0", 0.2, 0, {emissive: "#fff2d0", emissiveIntensity: 0.6})} position={[5.32, 2.3, z]} />)}
			{[1.5, -1.5].map((z, i) => <mesh key={"f" + i} geometry={boite(0.1, 0.5, 0.8)} material={std("#b01818", 0.3, 0, {emissive: "#a01010", emissiveIntensity: 0.5})} position={[-5.32, 2.4, z]} />)}
			{[2.5, -2.5].map((z, i) => <mesh key={"r" + i} geometry={boite(0.5, 0.35, 0.3)} material={caisse} position={[1.7, 3.2, z]} />)}
		</group>
	);
};

// ================================================================ panneau routier
const texPanneauRoute = (k: string) => toile(`panneau-route-${k}`, 128, 128, (g) => {
	if (k === "sens") {g.fillStyle = "#c81e1e"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(18, 52, 92, 24);}
	else if (k === "parking") {g.fillStyle = "#1e4aa8"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#fff"; g.font = "bold 100px sans-serif"; g.textAlign = "center"; g.fillText("P", 64, 102);}
	else {g.fillStyle = "#fff"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = "#c81e1e"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.arc(64, 64, 48, 0, 7, true); g.fill(); g.fillStyle = "#111"; g.font = "bold 54px sans-serif"; g.textAlign = "center"; g.fillText("30", 64, 84);}
});
/** @brique objets — panneau routier sur poteau gris (`type` : "sens" = sens interdit, "parking" = P bleu, "vitesse" = limitation 30) ; pied à l'origine, panneau face +z à y ≈ `h` (7) */
export const PanneauRoute: React.FC<{type?: "sens" | "parking" | "vitesse"; h?: number}> = ({type = "sens", h = 7}) => {
	const mat = useMemo(() => {const k = `panneau-route-m${type}`; let m = M.get(k); if (!m) {m = new THREE.MeshStandardMaterial({map: texPanneauRoute(type), roughness: 0.45, transparent: type !== "parking", alphaTest: 0.5}); M.set(k, m);} return m;}, [type]);
	return <group>
		<mesh geometry={cyl(0.09, 0.09, h, 8)} material={std("#8a9098", 0.4, 0.7)} position={[0, h / 2, 0]} castShadow />
		<mesh geometry={geo("panneau-plaque", () => new THREE.PlaneGeometry(1.9, 1.9))} material={mat} position={[0, h, 0.12]} />
		<mesh geometry={geo("panneau-dos", () => new THREE.CircleGeometry(0.93, 20))} material={std("#8a9098", 0.5, 0.5)} position={[0, h, 0.1]} rotation={[0, Math.PI, 0]} />
	</group>;
};
