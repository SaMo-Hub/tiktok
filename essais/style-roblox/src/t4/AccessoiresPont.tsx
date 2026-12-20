// Accessoires de « Le pont d'une seule fois » (v08, ville-absurde, 19/12/2026).
// Repères : un accessoire « de tête » (`extraTete`) est dans le repère du centre de la tête (face vers +z, yeux y +0,17, bouche
// −0,36, menton −0,6, rayon 0,6) ; « de buste » (`extraBuste`) : torse de y 0 à 2, cou à y 2, devant z +0,5 ; « de main »
// (`objetD`/`objetG`) : origine dans la main, −y vers le bout des doigts ; « de pied » (`extraPiedD/G`) : semelle y 0, pointe +z.
// Les objets « du monde » (panneau, fleurs, étal, valise, écharpe pendue, effets) sont en unités du monde (Léo = 5,2).
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import type {V3} from "./Decor4";
import {ADDITIF} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {matUni, normale} from "./Mat4";

const rad = THREE.MathUtils.degToRad;
const cacheM = new Map<string, THREE.Material>();
export const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
const sat = (x: number) => Math.max(0, Math.min(1, x));
const sm = (a: number, b: number, x: number) => {const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k);};

// ================================================================ laine : mailles en V, torsades
/** Mailles de tricot (jersey) : colonnes de petits V, couleur + relief. `cle` unique par dessin. */
const dessinMailles = (g: CanvasRenderingContext2D, hg: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, c: string, r: () => number, pas = 12) => {
	g.fillStyle = c; g.fillRect(x0, y0, w, h); hg.fillStyle = "#808080"; hg.fillRect(x0, y0, w, h);
	for (let x = x0; x < x0 + w; x += pas) for (let y = y0; y < y0 + h; y += pas * 0.75) for (const s of [-1, 1]) {
		const cx = x + pas / 2 + s * pas * 0.22, cy = y + pas * 0.38;
		g.fillStyle = nuance(c, 0.88 + r() * 0.2); g.beginPath(); g.ellipse(cx, cy, pas * 0.26, pas * 0.42, s * 0.55, 0, 7); g.fill();
		hg.fillStyle = "#cfcfcf"; hg.beginPath(); hg.ellipse(cx, cy, pas * 0.22, pas * 0.38, s * 0.55, 0, 7); hg.fill();
	}
	for (let x = x0; x < x0 + w; x += pas) {g.fillStyle = nuance(c, 0.66); g.fillRect(x, y0, 1.5, h); hg.fillStyle = "#3a3a3a"; hg.fillRect(x, y0, 1.5, h);}
};
type MatTricot = {c: string; rep: [number, number]; pas?: number; cle?: string; torsade?: boolean};
/** Matière de laine tricotée (mailles visibles) ; `torsade` = grosses torsades (bonnet de Lou). */
export const matTricot = ({c, rep, pas = 12, torsade = false}: MatTricot) => memoM(`tricot-${c}-${rep}-${pas}-${torsade}`, () => {
	const S = 128, r = alea(c.length * 17 + pas);
	const h = document.createElement("canvas"); h.width = h.height = S; const hg = h.getContext("2d")!;
	const col = toile(`tricot-${c}-${pas}-${torsade}`, S, S, (g) => {
		dessinMailles(g, hg, 0, 0, S, S, c, r, pas);
		if (torsade) for (const x0 of [0, 64]) {
			// une torsade : deux cordons qui se croisent, relief fort
			for (let y = -32; y < S + 32; y += 32) for (const [s, k] of [[1, 1.16], [-1, 0.84]] as [number, number][]) {
				g.strokeStyle = nuance(c, k); g.lineWidth = 11; g.lineCap = "round"; hg.strokeStyle = k > 1 ? "#f0f0f0" : "#909090"; hg.lineWidth = 11; hg.lineCap = "round";
				for (const ctx of [g, hg]) {ctx.beginPath(); ctx.moveTo(x0 + 32 - s * 12, y); ctx.bezierCurveTo(x0 + 32 - s * 12, y + 13, x0 + 32 + s * 12, y + 19, x0 + 32 + s * 12, y + 32); ctx.stroke();}
			}
			for (const ctx of [g, hg]) {ctx.fillStyle = ctx === g ? nuance(c, 0.7) : "#303030"; ctx.fillRect(x0 + 12, 0, 3, S); ctx.fillRect(x0 + 49, 0, 3, S);}
		}
	});
	col.wrapS = col.wrapT = THREE.RepeatWrapping; col.repeat.set(...rep);
	const n = new THREE.CanvasTexture(normale(h, torsade ? 3 : 2.4)); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(...rep);
	return new THREE.MeshStandardMaterial({map: col, normalMap: n, roughness: 0.96});
});
export const POMPON = (() => {
	// sphère de laine douce : légères bosses régulières (pas de facettes déchiquetées), le relief vient de la matière
	const g = new THREE.SphereGeometry(1, 32, 24), p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 1 + 0.045 * Math.sin(v.x * 9) * Math.sin(v.y * 8 + 1) * Math.sin(v.z * 9 + 2); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z);}
	g.computeVertexNormals(); return g;
})();

// ================================================================ Lou : bonnet à torsades, cache-oreilles, tresses
/** @brique persos — bonnet de laine épais à grosses torsades, revers, pompon et cache-oreilles qui descendent sur les côtés (oreilles couvertes) ; repère de la tête. `c`, `pompon`, `bas` (bas du revers, 0,26 = au-dessus des sourcils), `r` (rayon de la calotte) */
export const BonnetTorsade: React.FC<{c?: string; pompon?: string; bas?: number; r?: number; oreilles?: boolean}> = ({c = "#efe6d2", pompon = "#c8262a", bas = 0.26, r = 0.75, oreilles = true}) => {
	const m = matTricot({c, rep: [6, 2], torsade: true}), mr = matTricot({c: nuance(c, 0.92).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, a, b, d) => "#" + [a, b, d].map((v) => (+v).toString(16).padStart(2, "0")).join("")), rep: [14, 1]});
	return (<group>
		<mesh material={m} position={[0, bas + 0.08, -0.015]} scale={[r, 0.5, r * 1.05]} castShadow receiveShadow><sphereGeometry args={[1, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		<mesh material={mr} position={[0, bas + 0.1, -0.015]} scale={[1, 1, 1.05]} castShadow receiveShadow><cylinderGeometry args={[r + 0.035, r + 0.045, 0.24, 40, 1, true]} /></mesh>
		<mesh material={mr} position={[0, bas + 0.22, -0.015]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.05, 1]}><torusGeometry args={[r + 0.02, 0.03, 6, 40]} /></mesh>
		<mesh material={mr} position={[0, bas - 0.02, -0.015]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.05, 1]}><torusGeometry args={[r + 0.035, 0.028, 6, 40]} /></mesh>
		<mesh geometry={POMPON} material={matTricot({c: pompon, rep: [3, 3]})} position={[0, bas + 0.08 + 0.5 + 0.1, -0.03]} scale={0.2} castShadow />
		{oreilles && [-1, 1].map((s) => (<group key={s}>
			{/* cache-oreille : rabat épais qui descend du revers et couvre l'oreille, bord arrondi */}
			<mesh material={mr} position={[s * 0.64, bas - 0.25, -0.04]} rotation={[0, 0, s * rad(-4)]} scale={[0.14, 0.36, 0.3]} castShadow receiveShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
			{/* cordon tressé qui pend */}
			<mesh material={matTricot({c: pompon, rep: [1, 3]})} position={[s * 0.68, bas - 0.78, -0.06]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.42, 6]} /></mesh>
			<mesh geometry={POMPON} material={matTricot({c: pompon, rep: [2, 2]})} position={[s * 0.68, bas - 1.0, -0.06]} scale={0.07} />
		</group>))}
	</group>);
};
const matCheveuxMeche = (c: string, c2: string) => memoM(`tresse-${c}-${c2}`, () => {
	const t = toile(`tresse-${c}-${c2}`, 64, 128, (g) => {g.fillStyle = c; g.fillRect(0, 0, 64, 128); const r = alea(c.length * 7); for (let i = 0; i < 60; i++) {g.strokeStyle = r() < 0.5 ? c2 : nuance(c, 0.78); g.lineWidth = 1 + r() * 2; const x = r() * 64; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + (r() - 0.5) * 20, 64, x + (r() - 0.5) * 10, 128); g.stroke();}});
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.65});
});
/** @brique persos — deux tresses épaisses (lobes qui se chevauchent en chevrons) qui sortent de sous un bonnet, passent devant les épaules, nouées d'un ruban ; repère de la tête. `c`, `c2` (reflets), `lien`, `long` (longueur), `ecart` */
export const Tresses: React.FC<{c: string; c2: string; lien?: string; long?: number; ecart?: number; y0?: number}> = ({c, c2, lien = "#c8262a", long = 1.35, ecart = 0.6, y0 = -0.42}) => {
	const m = matCheveuxMeche(c, c2), ml = matUni(lien, 0.8);
	const n = 9;
	return (<group>{[-1, 1].map((s) => {
		const courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(s * ecart, y0 + 0.2, -0.3), new THREE.Vector3(s * (ecart + 0.12), y0 - 0.22, -0.2), new THREE.Vector3(s * (ecart + 0.2), y0 - long * 0.55, 0.05), new THREE.Vector3(s * (ecart + 0.16), y0 - long, 0.3)]);
		return (<group key={s}>
			{Array.from({length: n}, (_, i) => {
				const u = i / (n - 1), p = courbe.getPoint(u * 0.94), tg = courbe.getTangent(u * 0.94), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg.clone().negate());
				const rot = new THREE.Euler().setFromQuaternion(q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (i % 2 ? 1 : -1) * 0.5)));
				const w = 0.2 * (1 - u * 0.3);
				return <mesh key={i} material={m} position={p} rotation={rot} scale={[w, 0.17, w * 0.85]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>;
			})}
			{(() => {const p = courbe.getPoint(0.97); return (<>
				<mesh material={ml} position={p} scale={[0.1, 0.06, 0.09]}><sphereGeometry args={[1, 10, 8]} /></mesh>
				<mesh material={m} position={[p.x, p.y - 0.14, p.z + 0.02]} scale={[0.08, 0.13, 0.07]} castShadow><coneGeometry args={[1, 1.4, 8]} /></mesh>
			</>);})()}
		</group>);
	})}</group>);
};

// ================================================================ rougeurs (froid / coup de soleil), sueur
const texRougeurs = (nez: number, joues: number, pele: number, c: string) => toile(`rougeurs2-${nez}-${joues}-${pele}-${c}`, 512, 256, (g) => {
	g.clearRect(0, 0, 512, 256);
	const tache = (x: number, y: number, rx: number, ry: number, a: number) => {
		const d = g.createRadialGradient(x, y, 2, x, y, rx); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(0.55, `rgba(${c},${a * 0.6})`); d.addColorStop(1, `rgba(${c},0)`);
		g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = d; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore();
	};
	if (joues > 0) for (const s of [-1, 1]) tache(256 + s * 150, 150, 62, 46, 0.6 * joues);
	if (nez > 0) tache(256, 118, 30, 30, 0.85 * nez);
	if (pele > 0) {const r = alea(7); for (let i = 0; i < 22; i++) {g.fillStyle = `rgba(255,236,220,${0.75 * pele})`; const x = 256 + (r() - 0.5) * 44, y = 112 + (r() - 0.5) * 30; g.beginPath(); g.ellipse(x, y, 2 + r() * 3.5, 1.5 + r() * 2, r() * 3, 0, 7); g.fill();}
		for (const s of [-1, 1]) for (let i = 0; i < 10; i++) {g.fillStyle = `rgba(255,236,220,${0.5 * pele})`; g.beginPath(); g.ellipse(256 + s * (130 + r() * 40), 140 + r() * 26, 2 + r() * 3, 1.5, r() * 3, 0, 7); g.fill();}}
});
/** Rayon du crâne t4 (profil de `Perso4` : cylindre r 0,6 entre y ±0,3, arrondi de rayon 0,3 au-dessus et au-dessous) en y. */
const rayonTete = (y: number) => {const a = Math.abs(y); return a <= 0.3 ? 0.6 : 0.3 + Math.sqrt(Math.max(0, 0.09 - (a - 0.3) ** 2));};
const geoRougeurs = (() => {let g: THREE.BufferGeometry | null = null; return () => {
	if (g) return g;
	g = new THREE.CylinderGeometry(1, 1, 0.3, 40, 8, true, -rad(70), rad(140));
	const p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const y = p.getY(i) - 0.24, r = rayonTete(y) + 0.004; const k = r / Math.hypot(p.getX(i), p.getZ(i)); p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k);}
	g.computeVertexNormals(); return g;
};})();
/** Nez (et joues) rouges peints sur le visage (froid : `nez` 1 ; coup de soleil : `pele` = peau qui pèle), repère de la tête.
 *  Calque qui épouse le crâne (y −0,39 à −0,09 : nez vers −0,24, sous les yeux), sans écrire la profondeur. Les joues des personnages
 *  principaux viennent plutôt de `VISAGE_PERSO` (VisagesPont.ts) ; `joues` ici = figurants. */
export const Rougeurs: React.FC<{nez?: number; joues?: number; pele?: number; c?: string}> = ({nez = 1, joues = 0, pele = 0, c = "226,64,72"}) => {
	const mat = useMemo(() => new THREE.MeshStandardMaterial({map: texRougeurs(nez, joues, pele, c), transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6}), [nez, joues, pele, c]);
	return <mesh geometry={geoRougeurs()} material={mat} renderOrder={2} />;
};
/** Gouttes de sueur qui glissent sur les tempes et le haut du front, jamais devant les yeux (repère de la tête) ; `n`, `taille`, `t`. */
export const Sueur: React.FC<{n?: number; taille?: number; t?: number; graine?: number}> = ({n = 4, taille = 1, t = 0, graine = 3}) => {
	const mat = memoM("sueur2", () => new THREE.MeshStandardMaterial({color: "#cfeaff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75, emissive: "#6ab0e0", emissiveIntensity: 0.2}));
	const r = alea(graine), L = Array.from({length: n}, (_, i) => ({a: (i % 2 ? -1 : 1) * (1.12 + r() * 0.3), y: 0.2 + r() * 0.08, v: 0.06 + r() * 0.08, ph: r()}));
	return (<group>{L.map((d, i) => {
		const u = (t * d.v + d.ph) % 1, y = d.y - u * 0.2, rr = rayonTete(y) + 0.012;
		return <mesh key={i} material={mat} position={[Math.sin(d.a) * rr, y, Math.cos(d.a) * rr]} scale={[0.028 * taille, 0.045 * taille, 0.022 * taille]}><sphereGeometry args={[1, 10, 8]} /></mesh>;
	})}</group>);
};

// ================================================================ l'écharpe rayée rouge et blanc (l'indice)
export const ECHARPE = {rouge: "#c8242c", blanc: "#f2ece0", periode: 0.44, larg: 0.36};
/** Toile des rayures tricotées : u = le long de l'écharpe (une période = une rayure rouge + une blanche), v = en travers. */
const texRayeeTricot = () => {
	const S = 256;
	const h = document.createElement("canvas"); h.width = h.height = S; const hg = h.getContext("2d")!;
	const col = toile("echarpe-rayee", S, S, (g) => {
		const r = alea(77);
		// la toile est tournée : x = le long (deux rayures), y = en travers ; les mailles en V sont dessinées dans le sens du tricot
		g.save(); hg.save();
		for (const ctx of [g, hg]) {ctx.translate(S, 0); ctx.rotate(Math.PI / 2);}
		dessinMailles(g, hg, 0, 0, S, S / 2, ECHARPE.rouge, r, 16);
		dessinMailles(g, hg, 0, S / 2, S, S / 2, ECHARPE.blanc, r, 16);
		g.restore(); hg.restore();
	});
	col.wrapS = col.wrapT = THREE.RepeatWrapping;
	return {col, rel: (() => {const n = new THREE.CanvasTexture(normale(h, 2.4)); n.wrapS = n.wrapT = THREE.RepeatWrapping; return n;})()};
};
export const matRayee = () => memoM("mat-echarpe-rayee", () => {const {col, rel} = texRayeeTricot(); return new THREE.MeshStandardMaterial({map: col, normalMap: rel, roughness: 0.95, side: THREE.DoubleSide});});
/** Bout brûlé : la dernière rayure noircit vers le bord, bord dentelé (alpha), liseré orange éteint, quelques mailles qui pendent. */
export const matBrule = () => memoM("mat-echarpe-brulee", () => {
	const t = toile("echarpe-brulee", 256, 256, (g) => {
		// x = le long (0 → 1 = vers le bord brûlé), y = en travers
		const r = alea(31);
		const S = 256;
		const hc = document.createElement("canvas"); hc.width = hc.height = S; const hg = hc.getContext("2d")!;
		dessinMailles(g, hg, 0, 0, S, S, ECHARPE.blanc, r, 16);
		// rayure rouge au début
		g.globalAlpha = 1; const rouge = g.createLinearGradient(0, 0, S, 0); rouge.addColorStop(0, "rgba(200,36,44,0.0)"); g.fillStyle = rouge;
		// carbonisation : du roussi au noir
		const d = g.createLinearGradient(0, 0, S, 0); d.addColorStop(0, "rgba(40,20,10,0)"); d.addColorStop(0.35, "rgba(120,70,30,0.55)"); d.addColorStop(0.6, "rgba(40,22,14,0.92)"); d.addColorStop(1, "rgba(18,12,10,1)");
		g.fillStyle = d; g.fillRect(0, 0, S, S);
		// bord dentelé : alpha coupé au-delà d'une ligne en dents irrégulières, liseré orange sombre éteint
		const bord: number[] = []; for (let y = 0; y <= S; y += 8) bord.push(S * 0.82 + (r() - 0.5) * 40 + (r() < 0.25 ? -30 * r() : 0));
		g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(S, 0);
		bord.forEach((x, i) => g.lineTo(x, i * 8)); g.lineTo(S, S); g.closePath(); g.fill();
		g.globalCompositeOperation = "source-over";
		g.strokeStyle = "rgba(150,62,24,0.95)"; g.lineWidth = 4; g.beginPath(); bord.forEach((x, i) => (i ? g.lineTo(x - 3, i * 8) : g.moveTo(x - 3, 0))); g.stroke();
		g.strokeStyle = "rgba(60,30,18,1)"; g.lineWidth = 3; g.beginPath(); bord.forEach((x, i) => (i ? g.lineTo(x - 9, i * 8) : g.moveTo(x - 9, 0))); g.stroke();
		// mailles qui pendent
		for (let i = 0; i < 7; i++) {const y = 20 + r() * 216, x0 = bord[Math.round(y / 8)] - 4; g.strokeStyle = r() < 0.5 ? "rgba(40,24,16,1)" : "rgba(210,200,186,1)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + 14, y + 6, x0 + 22 + r() * 14, y + (r() - 0.5) * 20); g.stroke();}
	});
	return new THREE.MeshStandardMaterial({map: t, roughness: 1, transparent: false, alphaTest: 0.4, side: THREE.DoubleSide});
});
/** Ruban épais à UV (u = longueur cumulée / période, v = 0…1 en travers) le long d'une courbe ; `fin` = largeur relative au bout. */
export const rubanUV = (pts: THREE.Vector3[], larg: number, ep: number, face: THREE.Vector3, n = 24, periode = ECHARPE.periode, fin = 1, u0 = 0) => {
	const c = new THREE.CatmullRomCurve3(pts);
	const pos: number[] = [], uv: number[] = [], idx: number[] = [];
	const L = c.getLength();
	for (let i = 0; i <= n; i++) {
		const t = i / n, p = c.getPoint(t), tan = c.getTangent(t).normalize();
		const cote = new THREE.Vector3().crossVectors(tan, face).normalize(), nrm = new THREE.Vector3().crossVectors(cote, tan).normalize();
		const w = (larg * (1 - (1 - fin) * t)) / 2, e = ep / 2, u = u0 + (t * L) / periode;
		for (const [a, b, v] of [[-1, -1, 0], [1, -1, 1], [1, 1, 1], [-1, 1, 0]]) {const q = p.clone().addScaledVector(cote, a * w).addScaledVector(nrm, b * e); pos.push(q.x, q.y, q.z); uv.push(u, v);}
	}
	for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {const a = i * 4 + j, b = i * 4 + ((j + 1) % 4), d = (i + 1) * 4 + j, f = (i + 1) * 4 + ((j + 1) % 4); idx.push(a, b, d, b, f, d);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	return {g, L};
};
/** Tube à UV le long (tours de cou) : u = longueur / période. */
export const tourUV = (rx: number, rz: number, y: number, inc: number, ph: number, r: number) => {
	const pts = Array.from({length: 16}, (_, i) => {const a = (i / 16) * Math.PI * 2; return new THREE.Vector3(Math.sin(a) * rx, y + Math.sin(a + ph) * inc + Math.cos(a) * 0.03, Math.cos(a) * rz);});
	const curve = new THREE.CatmullRomCurve3(pts, true), t = new THREE.TubeGeometry(curve, 64, r, 10, true), L = curve.getLength();
	const uv = t.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * L) / ECHARPE.periode);
	// l'écharpe est plate et serrée : on écrase un peu le tube vers le cou
	return t;
};
/** Bout brûlé (dernier morceau de ruban) : uv u 0…1 sur sa longueur. */
const BoutBrule: React.FC<{p0: THREE.Vector3; dir: THREE.Vector3; face: THREE.Vector3; long?: number; larg?: number; ep?: number}> = ({p0, dir, face, long = 0.26, larg = ECHARPE.larg, ep = 0.07}) => {
	const g = useMemo(() => rubanUV([p0, p0.clone().addScaledVector(dir, long * 0.5), p0.clone().addScaledVector(dir, long)], larg, ep, face, 6, long, 0.96).g, [p0.x, p0.y, p0.z, dir.x, dir.y, dir.z, long, larg, ep]);
	return <mesh geometry={g} material={matBrule()} castShadow />;
};
/** @brique persos — écharpe longue tricotée à rayures rouge et blanc portée au cou (repère du buste) : deux tours qui serrent le cou, nœud, un pan qui tombe devant ; `brule` = le bout du pan est calciné (noir, dentelé, mailles qui pendent) ; `remonte` 0…1 = pan relevé par la main vers le menton */
export const EcharpeRayeeCou: React.FC<{brule?: boolean; long?: number; remonte?: number}> = ({brule = true, long = 1.0, remonte = 0}) => {
	const {tours, pan, bout} = useMemo(() => {
		const tours = [tourUV(0.78, 0.66, 1.84, 0.025, 0, 0.11), tourUV(0.74, 0.64, 1.93, -0.025, 1.7, 0.09)];
		const yb = 1.86 - long + remonte * 0.4, zb = 0.6 + remonte * 0.12;
		const pts = [new THREE.Vector3(0.34, 1.86, 0.68), new THREE.Vector3(0.4, 1.7, 0.63), new THREE.Vector3(0.46, (1.86 + yb) / 2, zb), new THREE.Vector3(0.5, yb, zb + 0.005)];
		const {g} = rubanUV(pts, ECHARPE.larg, 0.07, new THREE.Vector3(0, 0, 1), 20, ECHARPE.periode, 0.94);
		const c = new THREE.CatmullRomCurve3(pts), fin = c.getPoint(1), dir = c.getTangent(1).normalize();
		return {tours, pan: g, bout: {p0: fin, dir}};
	}, [long, remonte]);
	const m = matRayee();
	return (<group>
		{tours.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}
		<mesh material={m} position={[0.34, 1.86, 0.66]} scale={[0.16, 0.13, 0.11]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
		<mesh geometry={pan} material={m} castShadow />
		{brule ? <BoutBrule p0={bout.p0} dir={bout.dir} face={new THREE.Vector3(0, 0, 1)} /> : null}
	</group>);
};
/** @brique objets — écharpe tricotée à rayures rouge et blanc nouée à une barre (parapet) et qui pend au vent : nœud, un long pan (`long`) au bout calciné (`brule`), un pan court ; repère : nœud à l'origine, la barre suit x, l'écharpe pend vers −y du côté +z ; `t` (vent), `vent` 0…1 */
export const EcharpePendue: React.FC<{t: number; long?: number; brule?: boolean; vent?: number; noeud?: boolean}> = ({t, long = 1.25, brule = true, vent = 0.6, noeud = true}) => {
	const geos = useMemo(() => {
		const panneau = (L: number, dx: number, ph: number) => {
			const n = 6, pts: THREE.Vector3[] = [];
			for (let i = 0; i <= n; i++) {const u = i / n, ondule = Math.sin(t * 2.3 + ph - u * 3) * 0.12 * vent * u + Math.sin(t * 4.1 + ph * 2 - u * 5) * 0.04 * vent * u;
				pts.push(new THREE.Vector3(dx + ondule * 0.6, -0.06 - u * L, 0.2 + u * u * 0.1 * vent + ondule));}
			return pts;
		};
		const p1 = panneau(long, 0.08, 0), p2 = panneau(long * 0.42, -0.1, 1.3);
		const a = rubanUV(p1, ECHARPE.larg, 0.07, new THREE.Vector3(0, 0, 1), 18), b = rubanUV(p2, ECHARPE.larg * 0.95, 0.07, new THREE.Vector3(0, 0, 1), 10, ECHARPE.periode, 1, 0.5);
		const c = new THREE.CatmullRomCurve3(p1);
		// le tour autour de la barre (anneau aplati)
		const anneau = new THREE.TorusGeometry(0.2, 0.09, 8, 20); anneau.scale(1, 1.25, 1); anneau.rotateY(Math.PI / 2);
		return {a: a.g, b: b.g, anneau, fin: c.getPoint(1), dir: c.getTangent(1).normalize()};
	}, [t, long, vent]);
	const m = matRayee();
	return (<group>
		{noeud && <mesh geometry={geos.anneau} material={m} position={[0, 0.02, 0.05]} castShadow />}
		{noeud && <mesh material={m} position={[0, -0.04, 0.22]} scale={[0.2, 0.16, 0.14]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>}
		<mesh geometry={geos.a} material={m} castShadow receiveShadow />
		<mesh geometry={geos.b} material={m} castShadow receiveShadow />
		{brule && <BoutBrule p0={geos.fin} dir={geos.dir} face={new THREE.Vector3(0, 0, 1)} />}
	</group>);
};
/** L'écharpe du parapet tenue à la main (plan 20b) : pan qui pend de la main, bout brûlé en bas ; repère de la main. */
export const EcharpeEnMain: React.FC<{t: number; long?: number}> = ({t, long = 1.1}) => (
	<group position={[0, -0.3, 0.2]} rotation={[0, Math.PI / 2, 0]}><EcharpePendue t={t} long={long} vent={0.25} /></group>
);

// ================================================================ autres pièces de tenue
/** Col roulé épais (gros pull), repère du buste. */
export const ColRoule: React.FC<{c: string}> = ({c}) => {
	const m = matTricot({c, rep: [16, 2], pas: 10});
	return (<group>
		<mesh material={m} position={[0, 1.9, -0.02]} scale={[1, 1, 0.9]} castShadow receiveShadow><cylinderGeometry args={[0.66, 0.74, 0.22, 32, 1, true]} /></mesh>
		<mesh material={m} position={[0, 2.0, -0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.9, 1]} castShadow><torusGeometry args={[0.66, 0.06, 8, 32]} /></mesh>
		<mesh material={m} position={[0, 1.79, -0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.9, 1]} castShadow><torusGeometry args={[0.74, 0.07, 8, 32]} /></mesh>
	</group>);
};
/** @brique objets — sac à dos de randonnée (toile, rabat, sangles, tapis de sol roulé) ; `porte` = sur le dos (repère du buste), sinon posé (unités du monde, ~1,2 de haut) ; `c`, `ouvert` 0…1 */
export const SacRando: React.FC<{c?: string; porte?: boolean; ouvert?: number; p?: V3; ry?: number; s?: number}> = ({c = "#c8582a", porte = false, ouvert = 0, p = [0, 0, 0], ry = 0, s = 1}) => {
	const toileM = matUni(c, 0.85), fonce = matUni(nuance(c, 0.7), 0.85), sangle = matUni("#2a2a30", 0.7), tapis = matUni("#3a6a4a", 0.8);
	const corps = (<group>
		<mesh material={toileM} position={[0, 0.75, 0]} castShadow receiveShadow><boxGeometry args={[1.0, 1.4, 0.6]} /></mesh>
		<mesh material={toileM} position={[0, 1.45, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.3, 1, 0.6]} castShadow><cylinderGeometry args={[1, 1, 1.0, 14]} /></mesh>
		<group position={[0, 1.6, 0.3]} rotation={[-ouvert * 1.9, 0, 0]}><mesh material={fonce} position={[0, 0, -0.32]} castShadow><boxGeometry args={[1.04, 0.1, 0.7]} /></mesh></group>
		<mesh material={fonce} position={[0, 0.5, 0.33]} castShadow><boxGeometry args={[0.7, 0.5, 0.12]} /></mesh>
		{[-0.32, 0.32].map((x) => <mesh key={x} material={sangle} position={[x, 0.8, 0.31]}><boxGeometry args={[0.08, 1.3, 0.04]} /></mesh>)}
		<mesh material={tapis} position={[0, -0.12, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.22, 0.22, 1.2, 14]} /></mesh>
		{ouvert > 0.3 && <mesh material={matTricot({c: "#2f5a3a", rep: [2, 2]})} position={[0, 1.55, 0]} scale={[0.4, 0.14, 0.22]}><sphereGeometry args={[1, 12, 8]} /></mesh>}
	</group>);
	if (porte) return <group position={[0, 0.12, -0.55]} rotation={[0, Math.PI, 0]} scale={0.95}>{corps}{[-0.32, 0.32].map((x) => <mesh key={x} material={sangle} position={[x, 1.1, -0.7]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.09, 1.5, 0.05]} /></mesh>)}</group>;
	return <group position={p} rotation={[0, rad(ry), 0]} scale={s}>{corps}</group>;
};
/** Courbe une géométrie plane (x, y, z) autour de l'axe y pour qu'elle épouse le front du bonnet : x → R·sin(x/R), z += R·(cos(x/R) − 1). */
const courbe = (g: THREE.BufferGeometry, R: number) => {const p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) {const x = p.getX(i), a = x / R; p.setX(i, R * Math.sin(a)); p.setZ(i, p.getZ(i) + R * (Math.cos(a) - 1));} g.computeVertexNormals(); return g;};
const rectArrondi = (w: number, h: number, r: number, s = new THREE.Shape()) => {s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s;};
const geoCadreMasque = memoG("masque-cadre", () => {
	const s = rectArrondi(1.02, 0.44, 0.17); const trou = new THREE.Path(); rectArrondi(0.86, 0.3, 0.12, trou as unknown as THREE.Shape); s.holes.push(trou);
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.08, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3, curveSegments: 10}); g.translate(0, 0, -0.04); return courbe(g, 0.84);
});
const geoVerreMasque = memoG("masque-verre", () => {
	const g = new THREE.ExtrudeGeometry(rectArrondi(0.9, 0.34, 0.14), {depth: 0.03, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.04, bevelSegments: 6, curveSegments: 10}); g.translate(0, 0, -0.01); return courbe(g, 0.84);
});
/** Bonnet de ski (repère de la tête) et masque de ski remonté sur le front : cadre arrondi en plastique, verre miroir orangé bombé, sangle noire plate qui fait le tour du bonnet. */
export const MasqueSki: React.FC<{bonnet?: string; pompon?: string; verre?: string; cadre?: string}> = ({bonnet = "#2ad0c8", pompon = "#ff3aa0", verre = "#ff9a3a", cadre = "#ff3aa0"}) => {
	const mb = matTricot({c: bonnet, rep: [10, 2]}), mp = matTricot({c: pompon, rep: [3, 3]});
	const lentille = memoM(`masque-${verre}`, () => new THREE.MeshStandardMaterial({color: verre, roughness: 0.06, metalness: 0.85, emissive: verre, emissiveIntensity: 0.55}));
	const plastique = matUni(cadre, 0.35, 0.05);
	return (<group>
		<mesh material={mb} position={[0, 0.34, -0.015]} scale={[0.74, 0.7, 0.78]} castShadow receiveShadow><sphereGeometry args={[1, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		<mesh material={matTricot({c: "#ff3aa0", rep: [14, 1]})} position={[0, 0.3, -0.015]} scale={[1, 1, 1.05]} castShadow><cylinderGeometry args={[0.77, 0.78, 0.16, 36, 1, true]} /></mesh>
		<mesh geometry={POMPON} material={mp} position={[0, 1.13, -0.03]} scale={0.2} castShadow />
		{/* sangle élastique noire, plate, autour du bonnet (le cadre du masque est posé dessus) */}
		<mesh material={matUni("#16141c", 0.7)} position={[0, 0.44, -0.015]} scale={[1, 1, 1.06]}><cylinderGeometry args={[0.802, 0.812, 0.15, 48, 1, true]} /></mesh>
		{/* le masque, relevé sur le front : cadre courbé contre le bonnet, verre miroir bombé */}
		<group position={[0, 0.44, 0.86]} rotation={[-0.1, 0, 0]}>
			<mesh geometry={geoCadreMasque} material={plastique} castShadow />
			<mesh geometry={geoVerreMasque} material={lentille} position={[0, 0, 0.0]} />
		</group>
	</group>);
};
/** Ski (repère du pied : semelle y 0, pointe +z) : planche fluo à spatule relevée, fixation. */
export const Ski: React.FC<{c?: string}> = ({c = "#ff3aa0"}) => {
	const m = matUni(c, 0.4), blanc = matUni("#f4f4f8", 0.5), noir = matUni("#1c1a24", 0.6);
	return (<group position={[0, -0.04, 0]}>
		<mesh material={m} position={[0, 0, 0.6]} castShadow receiveShadow><boxGeometry args={[0.42, 0.07, 4.4]} /></mesh>
		<mesh material={blanc} position={[0, 0.04, 0.6]}><boxGeometry args={[0.12, 0.02, 4.3]} /></mesh>
		<mesh material={m} position={[0, 0.18, 2.95]} rotation={[-0.55, 0, 0]} castShadow><boxGeometry args={[0.42, 0.07, 0.6]} /></mesh>
		<mesh material={noir} position={[0, 0.1, 0.1]} castShadow><boxGeometry args={[0.46, 0.14, 1.0]} /></mesh>
	</group>);
};
/** Bâton de ski tenu (repère de la main) : tige, rondelle près de la pointe, dragonne. */
export const BatonSki: React.FC = () => (
	<group position={[0, 0, 0.12]}>
		<mesh material={matUni("#c8ccd4", 0.3, 0.7)} position={[0, -1.6, 0]} castShadow><cylinderGeometry args={[0.04, 0.035, 3.6, 8]} /></mesh>
		<mesh material={matUni("#1c1a24", 0.6)} position={[0, 0.05, 0]} castShadow><cylinderGeometry args={[0.08, 0.07, 0.4, 10]} /></mesh>
		<mesh material={matUni("#ff3aa0", 0.6)} position={[0, -3.0, 0]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.24, 0.24, 0.03, 14]} /></mesh>
	</group>
);
/** @brique persos — chapeau de paille à large bord et ruban (repère de la tête) ; `ruban` */
export const ChapeauPaille: React.FC<{ruban?: string}> = ({ruban = "#c8302a"}) => {
	const m = memoM("paille", () => {const t = toile("paille", 128, 128, (g) => {g.fillStyle = "#e8cc7a"; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 6) for (let x = 0; x < 128; x += 12) {g.fillStyle = (x / 12 + y / 6) % 2 ? "#d8b860" : "#f2dc96"; g.fillRect(x + ((y / 6) % 2) * 6, y, 10, 5);}}, [8, 2]); return new THREE.MeshStandardMaterial({map: t, roughness: 0.95, side: THREE.DoubleSide});});
	return (<group position={[0, 0.5, -0.03]} rotation={[rad(-6), 0, 0]}>
		<mesh material={m} castShadow receiveShadow><cylinderGeometry args={[1.25, 1.3, 0.05, 32]} /></mesh>
		<mesh material={m} position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.6, 0.68, 0.5, 28]} /></mesh>
		<mesh material={matUni(ruban, 0.7)} position={[0, 0.1, 0]}><cylinderGeometry args={[0.69, 0.69, 0.14, 28, 1, true]} /></mesh>
	</group>);
};
/** Lunettes de soleil remontées sur la tête (repère de la tête). */
export const LunettesSoleilTete: React.FC<{c?: string}> = ({c = "#2a1e1a"}) => {
	const m = matUni(c, 0.35, 0.2), v = matUni("#3a2a20", 0.08, 0.6);
	return (<group position={[0, 0.86, 0.34]} rotation={[-1.2, 0, 0]}>
		{[-0.21, 0.21].map((x) => <group key={x} position={[x, 0, 0]}><mesh material={m}><torusGeometry args={[0.16, 0.03, 6, 20]} /></mesh><mesh material={v}><circleGeometry args={[0.16, 18]} /></mesh></group>)}
		<mesh material={m} position={[0, 0.03, 0]}><boxGeometry args={[0.1, 0.03, 0.03]} /></mesh>
	</group>);
};

// ================================================================ panneau « UNE FOIS. / PAS DE RETOUR. »
const texPanneau = () => toile("panneau-une-fois", 1024, 640, (g) => {
	g.fillStyle = "#b81e24"; g.fillRect(0, 0, 1024, 640);
	const r = alea(19); for (let i = 0; i < 3000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,220,200" : "60,0,0"},${0.06 * r()})`; g.fillRect(r() * 1024, r() * 640, 3, 2);}
	for (let y = 0; y < 640; y += 128) {g.fillStyle = "rgba(60,0,0,0.25)"; g.fillRect(0, y, 1024, 4);} // joints des planches
	g.strokeStyle = "#f4ece0"; g.lineWidth = 16; g.strokeRect(30, 30, 964, 580);
	g.fillStyle = "#f8f2e8"; g.textAlign = "center"; g.textBaseline = "middle";
	const fit = (txt: string, px: number, y: number, maxW: number) => {g.font = `900 ${px}px "Arial Black", Impact, sans-serif`; const w = g.measureText(txt).width; if (w > maxW) g.font = `900 ${Math.floor(px * maxW / w)}px "Arial Black", Impact, sans-serif`; g.fillText(txt, 512, y);};
	fit("UNE FOIS.", 170, 235, 700); fit("PAS DE RETOUR.", 100, 435, 700);
	// écaillures de peinture
	for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(150,110,70,${0.3 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 1024, r() * 640, 4 + r() * 14, 2 + r() * 6, r() * 3, 0, 7); g.fill();}
});
/** @brique objets — panneau de bois peint sur poteau, « UNE FOIS. / PAS DE RETOUR. » en blanc sur rouge (face vers +z) ; `neige` = coussin de neige sur le dessus ; `lanterne` 0…1 = petite lanterne accrochée allumée ; ~2,6 × 1,6, haut à 5,8 */
export const PanneauUneFois: React.FC<{p?: V3; ry?: number; neige?: boolean; lanterne?: number}> = ({p = [0, 0, 0], ry = 0, neige = false, lanterne = 0}) => {
	const bois = matUni("#5a3a22", 0.9), face = memoM("panneau-face", () => new THREE.MeshStandardMaterial({map: texPanneau(), roughness: 0.75}));
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		{[-1.1, 1.1].map((x) => <mesh key={x} material={bois} position={[x, 2.4, -0.12]} castShadow><boxGeometry args={[0.22, 4.8, 0.22]} /></mesh>)}
		<mesh material={bois} position={[0, 4.95, -0.02]} castShadow receiveShadow><boxGeometry args={[2.9, 1.8, 0.14]} /></mesh>
		<mesh material={face} position={[0, 4.95, 0.055]}><planeGeometry args={[2.7, 1.62]} /></mesh>
		{neige && <mesh material={matUni("#eef3f8", 0.9)} position={[0, 5.92, -0.02]} scale={[1.5, 0.2, 0.22]} castShadow><sphereGeometry args={[1, 18, 8]} /></mesh>}
		{lanterne > 0 && <group position={[1.4, 5.9, 0.2]}>
			<mesh material={matUni("#3a2a1a", 0.5, 0.5)} position={[0, 0.45, 0]}><coneGeometry args={[0.22, 0.2, 4]} /></mesh>
			<mesh material={new THREE.MeshBasicMaterial({color: new THREE.Color("#ffc060").multiplyScalar(1 + lanterne * 1.6), toneMapped: false})}><boxGeometry args={[0.26, 0.4, 0.26]} /></mesh>
			<pointLight color="#ffb050" intensity={22 * lanterne} distance={9} decay={2} />
		</group>}
	</group>);
};

// ================================================================ fleurs : en laine, vraies, parterre
const geoPetale = memoG("petale", () => {const g = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(0.5, 0.18, 1); g.translate(0, 0, 0.75); return g;});
/** @brique objets — fleur tricotée (tige en laine verte, feuilles, pétales en mailles bien visibles, cœur en bouton) ; `c` pétales, `coeur`, `n` pétales, `h` hauteur de la tige, `s` échelle (1 ≈ 1,3 de haut), `penche` */
export const FleurLaine: React.FC<{p?: V3; c?: string; coeur?: string; n?: number; h?: number; s?: number; ry?: number; penche?: number}> = ({p = [0, 0, 0], c = "#e8423a", coeur = "#f2c636", n = 6, h = 1, s = 1, ry = 0, penche = 0.15}) => {
	const mt = matTricot({c: "#3a8a3a", rep: [1, 4], pas: 14}), mp = matTricot({c, rep: [1, 1], pas: 10}), mc = matTricot({c: coeur, rep: [2, 2], pas: 8});
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		<group rotation={[penche, 0, penche * 0.5]}>
			<mesh material={mt} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.045, 0.055, h, 8]} /></mesh>
			{[0.35, 0.6].map((y, i) => <mesh key={y} material={mt} geometry={geoPetale} position={[0, y * h, 0]} rotation={[0.6, i * 2.6, 0]} scale={[0.5, 0.8, 0.35]} castShadow />)}
			<group position={[0, h, 0]} rotation={[0.5, 0, 0]}>
				{Array.from({length: n}, (_, i) => <mesh key={i} material={mp} geometry={geoPetale} rotation={[0.12, (i / n) * Math.PI * 2, 0]} scale={0.34} castShadow />)}
				<mesh material={mc} position={[0, 0.06, 0]} scale={[0.13, 0.08, 0.13]} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
			</group>
		</group>
	</group>);
};
const geoPetaleVrai = memoG("petale-vrai", () => {const g = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42); g.scale(0.62, 0.55, 1); g.rotateX(Math.PI / 2); g.translate(0, 0.2, 0.45); return g;});
/** @brique objets — vraie fleur (coquelicot / hibiscus) : pétales soyeux en coupe, cœur sombre à étamines, tige, feuille ; `c`, `coeur`, `n`, `h`, `s` (1 ≈ 1,2 de haut), `givre` 0…1 (pointes blanchies, parterre dans la neige), `ouvre` 0…1 */
export const Fleur: React.FC<{p?: V3; c?: string; coeur?: string; n?: number; h?: number; s?: number; ry?: number; rx?: number; givre?: number; ouvre?: number}> = ({p = [0, 0, 0], c = "#d8201e", coeur = "#1c1410", n = 5, h = 1, s = 1, ry = 0, rx = 0, givre = 0, ouvre = 1}) => {
	const mp = memoM(`petale-${c}-${givre}`, () => {
		const t = toile(`petale-tx-${c}-${givre}`, 64, 128, (g) => {const d = g.createLinearGradient(0, 128, 0, 0); d.addColorStop(0, nuance(c, 0.6)); d.addColorStop(0.35, c); d.addColorStop(1, givre > 0 ? "#f4f6fb" : nuance(c, 1.15)); g.fillStyle = d; g.fillRect(0, 0, 64, 128); g.strokeStyle = "rgba(0,0,0,0.12)"; for (let x = 4; x < 64; x += 7) {g.beginPath(); g.moveTo(32, 128); g.lineTo(x, 0); g.stroke();}});
		return new THREE.MeshStandardMaterial({map: t, roughness: 0.55, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.06});
	});
	const tige = matUni("#3a7a2a", 0.7), mc = matUni(coeur, 0.6);
	return (<group position={p} rotation={[rad(rx), rad(ry), 0]} scale={s}>
		<mesh material={tige} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.03, 0.04, h, 6]} /></mesh>
		<mesh material={tige} geometry={geoPetale} position={[0, h * 0.4, 0]} rotation={[0.8, 1.2, 0]} scale={[0.35, 0.6, 0.45]} castShadow />
		<group position={[0, h, 0]}>
			{Array.from({length: n}, (_, i) => <mesh key={i} material={mp} geometry={geoPetaleVrai} rotation={[-(0.25 + 0.5 * (1 - ouvre)) , (i / n) * Math.PI * 2, 0]} scale={0.42} castShadow />)}
			<mesh material={mc} position={[0, 0.08, 0]} scale={[0.11, 0.07, 0.11]}><sphereGeometry args={[1, 10, 8]} /></mesh>
			{Array.from({length: 8}, (_, i) => {const a = (i / 8) * Math.PI * 2; return <mesh key={i} material={matUni("#2a1a10", 0.7)} position={[Math.cos(a) * 0.12, 0.12, Math.sin(a) * 0.12]}><sphereGeometry args={[0.025, 5, 4]} /></mesh>;})}
		</group>
	</group>);
};
const COULEURS_LAINE = ["#e8423a", "#f2c636", "#3a7ad8", "#e86ab8", "#8a4ac8", "#f28a2a", "#2ab8a8", "#ffffff"];
/** @brique objets — jardin de fleurs tricotées plantées dans la neige (rangs irréguliers) ; `n`, `larg`, `prof`, `graine` */
export const JardinLaine: React.FC<{p?: V3; ry?: number; n?: number; larg?: number; prof?: number; graine?: number}> = ({p = [0, 0, 0], ry = 0, n = 26, larg = 8, prof = 5, graine = 3}) => {
	const L = useMemo(() => {const r = alea(graine); return Array.from({length: n}, (_, i) => ({p: [(r() - 0.5) * larg, -0.1, (r() - 0.5) * prof] as V3, c: COULEURS_LAINE[i % COULEURS_LAINE.length], coeur: ["#f2c636", "#c8262a", "#ffffff", "#2a2a2a"][Math.floor(r() * 4)], n: 5 + Math.floor(r() * 3), h: 0.8 + r() * 0.7, s: 0.9 + r() * 0.5, ry: r() * 360, penche: (r() - 0.5) * 0.4}));}, [n, larg, prof, graine]);
	return <group position={p} rotation={[0, rad(ry), 0]}>{L.map((f, i) => <FleurLaine key={i} {...f} />)}</group>;
};
const COULEURS_VRAIES = ["#d8201e", "#f2a01e", "#e8509a", "#f4f0e4", "#8a3ac8", "#f2d22a", "#d8201e"];
/** @brique objets — parterre de vraies fleurs piquées dans la neige en rangs, légèrement givrées ; `n` (≈ 20), `rangs`, `pas` */
export const ParterreNeige: React.FC<{p?: V3; ry?: number; n?: number; rangs?: number; pas?: number; graine?: number}> = ({p = [0, 0, 0], ry = 0, n = 20, rangs = 3, pas = 0.85, graine = 5}) => {
	const L = useMemo(() => {const r = alea(graine), parRang = Math.ceil(n / rangs); return Array.from({length: n}, (_, i) => {const rg = Math.floor(i / parRang), k = i % parRang; return {p: [(k - (parRang - 1) / 2) * pas + (r() - 0.5) * 0.2, -0.15, rg * pas * 1.1 + (r() - 0.5) * 0.15] as V3, c: COULEURS_VRAIES[i % COULEURS_VRAIES.length], h: 0.7 + r() * 0.35, ry: r() * 360, rx: (r() - 0.5) * 14};});}, [n, rangs, pas, graine]);
	return <group position={p} rotation={[0, rad(ry), 0]}>{L.map((f, i) => <Fleur key={i} {...f} givre={0.6} s={0.85} />)}
		{/* petits monticules de neige au pied de chaque rang */}
		{Array.from({length: rangs}, (_, i) => <mesh key={`m${i}`} material={matUni("#eef2f8", 0.9)} position={[0, -0.05, i * pas * 1.1]} scale={[Math.ceil(n / rangs) * pas * 0.55, 0.18, 0.32]} receiveShadow><sphereGeometry args={[1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
	</group>;
};

// ================================================================ glace pilée : le flocon, la pince, l'étal
const geoFlocon = memoG("flocon-glace", () => {
	const parts: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2, bras = new THREE.BoxGeometry(0.035, 0.42, 0.02); bras.translate(0, 0.21, 0); bras.rotateZ(a); parts.push(bras);
		for (const [d, l] of [[0.2, 0.11], [0.31, 0.07]]) for (const s of [-1, 1]) {const b = new THREE.BoxGeometry(0.025, l, 0.018); b.translate(0, l / 2, 0); b.rotateZ(s * 0.9); b.translate(0, d, 0); b.rotateZ(a); parts.push(b);}
	}
	const c = new THREE.CylinderGeometry(0.06, 0.06, 0.025, 6); c.rotateX(Math.PI / 2); parts.push(c);
	const n = parts.map((g) => {const k = g.toNonIndexed(); k.deleteAttribute("uv"); return k;});
	const pos: number[] = []; for (const g of n) pos.push(...(g.getAttribute("position").array as Float32Array));
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
/** @brique objets — flocon de glace à 6 branches (cristal bleu pâle qui brille, ~0,8 de large × `s`) ; `eclat` 0…1 = scintillement, `t` */
export const FloconGlace: React.FC<{p?: V3; s?: number; r?: V3; eclat?: number; t?: number}> = ({p = [0, 0, 0], s = 1, r = [0, 0, 0], eclat = 1, t = 0}) => {
	const m = memoM("flocon", () => new THREE.MeshStandardMaterial({color: "#cfe8ff", roughness: 0.05, metalness: 0.3, emissive: "#9ad0ff", emissiveIntensity: 0.55}));
	const brille = memoM("flocon-brille", () => new THREE.MeshBasicMaterial({color: new THREE.Color("#eaf6ff").multiplyScalar(2.2), toneMapped: false, transparent: true, ...ADDITIF, depthWrite: false}));
	const k = eclat * (0.6 + 0.4 * Math.sin(t * 7));
	return (<group position={p} rotation={r.map(rad) as V3} scale={s}>
		<mesh geometry={geoFlocon} material={m} />
		{eclat > 0 && <mesh material={brille} position={[0.12, 0.2, 0.03]} scale={[0.12 * k, 0.012, 1]}><planeGeometry /></mesh>}
		{eclat > 0 && <mesh material={brille} position={[0.12, 0.2, 0.03]} scale={[0.012, 0.12 * k, 1]}><planeGeometry /></mesh>}
	</group>);
};
/** @brique objets — pince à sucre dorée (repère de la main : tenue à la verticale, pointes vers −y) ; `flocon` = tient un flocon de glace au bout ; `t` */
export const PinceSucre: React.FC<{flocon?: boolean; t?: number}> = ({flocon = true, t = 0}) => {
	const or = matUni("#e2b443", 0.25, 0.85);
	return (<group position={[0, -0.1, 0.25]} rotation={[0.35, 0, 0]}>
		{[-1, 1].map((s) => <mesh key={s} material={or} position={[s * 0.06, -0.45, 0]} rotation={[0, 0, s * 0.07]} castShadow><boxGeometry args={[0.05, 0.95, 0.03]} /></mesh>)}
		<mesh material={or} position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.07, 0.025, 6, 10, Math.PI]} /></mesh>
		{[-1, 1].map((s) => <mesh key={`g${s}`} material={or} position={[s * 0.09, -0.92, 0]} scale={[0.05, 0.06, 0.05]}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
		{flocon && <FloconGlace p={[0, -1.24, 0.02]} s={0.75} t={t} />}
	</group>);
};
const texArdoise = () => toile("ardoise-glace", 768, 512, (g) => {
	g.fillStyle = "#24282c"; g.fillRect(0, 0, 768, 512); const r = alea(5); for (let i = 0; i < 600; i++) {g.fillStyle = `rgba(255,255,255,${0.03 * r()})`; g.fillRect(r() * 768, r() * 512, 20 * r(), 2);}
	g.strokeStyle = "#8a5a30"; g.lineWidth = 26; g.strokeRect(0, 0, 768, 512);
	g.fillStyle = "#f4f2ec"; g.textAlign = "center"; g.font = 'bold 96px "Chalkboard SE", "Marker Felt", sans-serif'; g.fillText("GLACE PILÉE", 384, 170);
	g.font = 'bold 80px "Chalkboard SE", "Marker Felt", sans-serif'; g.fillStyle = "#ffe07a"; g.fillText("3 € LE FLOCON", 384, 320);
	// petit flocon dessiné
	g.strokeStyle = "#9ad8ff"; g.lineWidth = 6; for (let i = 0; i < 6; i++) {const a = (i / 6) * Math.PI * 2; g.beginPath(); g.moveTo(384, 420); g.lineTo(384 + Math.cos(a) * 46, 420 + Math.sin(a) * 46); g.stroke();}
});
/** @brique objets — étal de glace pilée (comptoir de bois, bac de glace sous verre, parasol rayé, ardoise « GLACE PILÉE — 3 € LE FLOCON ») ; face +z, ~4,4 de large ; `t` */
export const EtalGlace: React.FC<{p?: V3; ry?: number; t?: number}> = ({p = [0, 0, 0], ry = 0, t = 0}) => {
	const bois = matUni("#a8743a", 0.85), boisF = matUni("#7a5028", 0.85), glace = matUni("#e8f4ff", 0.3, 0, 0.1);
	const ard = memoM("ardoise-glace", () => new THREE.MeshStandardMaterial({map: texArdoise(), roughness: 0.9}));
	const toileM = memoM("toile-parasol-pont", () => {const tx = toile("parasol-rayures-pont", 256, 64, (g) => {for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? "#f4ecd8" : "#2a8ac8"; g.fillRect(i * 32, 0, 32, 64);}}); return new THREE.MeshStandardMaterial({map: tx, roughness: 0.8, side: THREE.DoubleSide});});
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={bois} position={[0, 1.6, 0]} castShadow receiveShadow><boxGeometry args={[4.4, 3.2, 1.8]} /></mesh>
		{[-1.6, -0.55, 0.55, 1.6].map((x) => <mesh key={x} material={boisF} position={[x, 1.6, 0.91]}><boxGeometry args={[0.08, 3.1, 0.04]} /></mesh>)}
		<mesh material={boisF} position={[0, 3.25, 0.1]} castShadow><boxGeometry args={[4.6, 0.12, 2.1]} /></mesh>
		{/* bac de glace pilée sous une cloche de verre */}
		<mesh material={matUni("#9aa8b4", 0.3, 0.6)} position={[-0.9, 3.45, 0.1]}><boxGeometry args={[1.6, 0.3, 1.1]} /></mesh>
		<mesh material={glace} position={[-0.9, 3.6, 0.1]} scale={[0.75, 0.18, 0.5]}><sphereGeometry args={[1, 16, 8]} /></mesh>
		<mesh material={memoM("cloche-verre", () => new THREE.MeshPhysicalMaterial({color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false}))} position={[-0.9, 3.6, 0.1]}><sphereGeometry args={[0.85, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		<FloconGlace p={[-0.9, 3.95, 0.1]} s={0.5} t={t} />
		{/* ardoise posée devant */}
		<mesh material={ard} position={[1.55, 4.3, 0.6]} rotation={[-0.15, -0.35, 0]}><planeGeometry args={[1.8, 1.2]} /></mesh>
		<mesh material={boisF} position={[1.55, 4.3, 0.57]} rotation={[-0.15, -0.35, 0]}><boxGeometry args={[1.9, 1.3, 0.04]} /></mesh>
		{/* parasol */}
		<mesh material={matUni("#e8e2d8", 0.6)} position={[-1.9, 4.0, -0.9]}><cylinderGeometry args={[0.06, 0.06, 5.6, 8]} /></mesh>
		<mesh material={toileM} position={[-1.9, 6.9, -0.9]}><coneGeometry args={[3.2, 1.2, 16, 1, true]} /></mesh>
	</group>);
};

// ================================================================ la boule de neige qui fond en vol
/** @brique effets — boule de neige lancée qui fond en vol : `k` 0…1 (0 = boule de neige pleine, 0,5 = mi-fondue translucide qui goutte, 1 = paquet d'eau) ; `r` rayon initial ; `t` (gouttes qui se détachent) ; `dir` = direction du vol (les gouttes restent en arrière) */
export const BouleNeigeFond: React.FC<{p: V3; k: number; r?: number; t?: number; dir?: V3}> = ({p, k, r = 0.32, t = 0, dir = [1, 0, 0]}) => {
	const neige = memoM("boule-neige", () => new THREE.MeshStandardMaterial({color: "#f2f6fc", roughness: 0.9, transparent: true}));
	const eau = memoM("boule-eau", () => new THREE.MeshPhysicalMaterial({color: "#8ad8f0", roughness: 0.05, transparent: true, opacity: 0.7, emissive: "#3a9ad0", emissiveIntensity: 0.25}));
	const kn = sat(k), rn = r * (1 - 0.6 * kn), oN = 1 - sm(0.35, 0.85, kn), oE = sm(0.2, 0.7, kn);
	(neige as THREE.MeshStandardMaterial).opacity = oN;
	const d = new THREE.Vector3(...dir).normalize();
	const gouttes = Array.from({length: 6}, (_, i) => {const a = (t * 2.2 + i * 0.37) % 1; return {pos: [p[0] - d.x * (0.2 + a * 1.4) + Math.sin(i * 2.1) * 0.08, p[1] - a * a * 0.9 - 0.05, p[2] - d.z * (0.2 + a * 1.4) + Math.cos(i * 1.7) * 0.08] as V3, s: 0.05 * (1 - a * 0.5)};});
	return (<group>
		{oN > 0.02 && <mesh material={neige} position={p} scale={[rn, rn * 0.94, rn]} castShadow><icosahedronGeometry args={[1, 2]} /></mesh>}
		{oE > 0.02 && <mesh material={eau} position={p} scale={[r * (0.6 + 0.5 * kn) * (1 + 0.15 * Math.sin(t * 17)), r * (0.55 + 0.3 * kn), r * (0.6 + 0.5 * kn)]}><sphereGeometry args={[1, 18, 12]} /></mesh>}
		{kn > 0.15 && gouttes.map((g, i) => <mesh key={i} material={eau} position={g.pos} scale={[g.s, g.s * 1.4, g.s]}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
	</group>);
};
/** Gerbe d'eau qui éclabousse un visage (plan 10c) : gouttelettes qui partent de `p` vers `dir`, `age` en s. */
export const GerbeEau: React.FC<{p: V3; age: number; dir?: V3; n?: number; graine?: number}> = ({p, age, dir = [-1, 0.3, 0], n = 30, graine = 9}) => {
	const eau = memoM("gerbe-eau", () => new THREE.MeshPhysicalMaterial({color: "#bfeaff", roughness: 0.05, transparent: true, opacity: 0.8, emissive: "#5ab8e8", emissiveIntensity: 0.3}));
	if (age < 0 || age > 1.2) return null;
	const r = alea(graine), d = new THREE.Vector3(...dir).normalize();
	return (<group>{Array.from({length: n}, (_, i) => {
		const v = new THREE.Vector3(d.x + (r() - 0.5) * 1.4, d.y + (r() - 0.2) * 1.2, d.z + (r() - 0.5) * 1.4).multiplyScalar(2 + r() * 3), s = 0.03 + r() * 0.06;
		const q: V3 = [p[0] + v.x * age, p[1] + v.y * age - 4.9 * age * age, p[2] + v.z * age];
		return <mesh key={i} material={eau} position={q} scale={s * (1 - age * 0.5)}><sphereGeometry args={[1, 8, 6]} /></mesh>;
	})}</group>);
};

// ================================================================ valise, pull plié, thermomètre
/** @brique objets — vieille valise de cuir à sangles et coins renforcés, poignée, deux roulettes ; ~1,8 × 1,3 × 0,6 ; `c` */
export const Valise: React.FC<{p?: V3; ry?: number; s?: number; c?: string; couchee?: boolean}> = ({p = [0, 0, 0], ry = 0, s = 1, c = "#8a4a2a", couchee = false}) => {
	const cuir = matUni(c, 0.7), fonce = matUni(nuance(c, 0.6), 0.7), laiton = matUni("#d8a84a", 0.3, 0.8), noir = matUni("#1c1a1a", 0.6);
	return (<group position={p} rotation={[couchee ? -Math.PI / 2 : 0, rad(ry), 0]} scale={s}>
		<mesh material={cuir} position={[0, 0.75, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 1.3, 0.6]} /></mesh>
		<mesh material={fonce} position={[0, 0.75, 0]}><boxGeometry args={[1.82, 0.08, 0.62]} /></mesh>
		{[-0.55, 0.55].map((x) => <mesh key={x} material={fonce} position={[x, 0.75, 0]}><boxGeometry args={[0.14, 1.34, 0.64]} /></mesh>)}
		{[-0.55, 0.55].map((x) => <mesh key={`b${x}`} material={laiton} position={[x, 1.1, 0.33]}><boxGeometry args={[0.18, 0.14, 0.04]} /></mesh>)}
		{[[-0.88, 0.12], [0.88, 0.12], [-0.88, 1.38], [0.88, 1.38]].map(([x, y], i) => <mesh key={`c${i}`} material={laiton} position={[x, y, 0]}><boxGeometry args={[0.1, 0.12, 0.64]} /></mesh>)}
		<mesh material={fonce} position={[0, 1.5, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.24, 0.05, 6, 12, Math.PI]} /></mesh>
		{[-0.7, 0.7].map((x) => <mesh key={`r${x}`} material={noir} position={[x, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.08, 10]} /></mesh>)}
		{/* étiquette de voyage */}
		<mesh material={matUni("#f2e6c8", 0.8)} position={[0.3, 1.22, 0.33]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.3, 0.18, 0.01]} /></mesh>
	</group>);
};
/** Pull de laine plié (insert 18b), vert sapin à torsades ; ~1,4 × 0,4 × 1. */
export const PullPlie: React.FC<{p?: V3; ry?: number; s?: number; c?: string}> = ({p = [0, 0, 0], ry = 0, s = 1, c = "#2f5a3a"}) => {
	const m = matTricot({c, rep: [3, 2], torsade: true});
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		{[0, 1, 2].map((i) => <mesh key={i} material={m} position={[0, 0.07 + i * 0.13, 0]} castShadow receiveShadow><boxGeometry args={[1.4 - i * 0.02, 0.14, 1.0 - i * 0.02]} /></mesh>)}
		<mesh material={matTricot({c: nuance(c, 0.85).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, a, b, d) => "#" + [a, b, d].map((v) => (+v).toString(16).padStart(2, "0")).join("")), rep: [6, 1], pas: 8})} position={[0, 0.4, 0.42]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 1.3, 10]} /></mesh>
	</group>);
};
const texThermo = () => toile("thermo-40", 128, 512, (g) => {
	g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 128, 512); g.fillStyle = "#1c1a1a"; g.font = "bold 22px sans-serif"; g.textAlign = "right";
	for (let k = 0; k <= 5; k++) {const y = 440 - k * 72; g.fillRect(70, y, 24, 3); g.fillText(`${k * 10}`, 62, y + 8);}
	g.fillStyle = "#c8c8cc"; g.fillRect(92, 60, 14, 400); g.fillStyle = "#d8201e"; g.fillRect(92, 440 - 4 * 72, 14, 4 * 72 + 20); g.beginPath(); g.arc(99, 470, 20, 0, 7); g.fill();
	g.fillStyle = "#d8201e"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("40°", 64, 40);
});
/** @brique objets — thermomètre de rue émaillé sur poteau, aiguille rouge à 40 °C (face +z) ; haut ~4,2 */
export const Thermometre: React.FC<{p?: V3; ry?: number}> = ({p = [0, 0, 0], ry = 0}) => (
	<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={matUni("#2a3a4a", 0.5, 0.5)} position={[0, 1.6, -0.08]} castShadow><cylinderGeometry args={[0.08, 0.1, 3.2, 8]} /></mesh>
		<mesh material={matUni("#2a3a4a", 0.5, 0.5)} position={[0, 3.6, -0.02]} castShadow><boxGeometry args={[0.8, 2.6, 0.1]} /></mesh>
		<mesh material={memoM("thermo", () => new THREE.MeshStandardMaterial({map: texThermo(), roughness: 0.5}))} position={[0, 3.6, 0.04]}><planeGeometry args={[0.66, 2.4]} /></mesh>
	</group>
);
/** Aiguilles à tricoter et fleur en cours (insert 3b) : repère de la main. */
export const AiguillesFleur: React.FC<{c?: string; k?: number}> = ({c = "#e86ab8", k = 0.6}) => (
	<group position={[0, -0.4, 0.35]} rotation={[0.9, 0, 0]}>
		{[-1, 1].map((s) => <mesh key={s} material={matUni("#c8ccd4", 0.25, 0.8)} position={[s * 0.12, 0, 0]} rotation={[0, 0, s * 0.5]} castShadow><cylinderGeometry args={[0.02, 0.012, 1.3, 6]} /></mesh>)}
		<group scale={0.6} position={[0, 0.05, 0.05]}>{Array.from({length: Math.round(6 * k)}, (_, i) => <mesh key={i} material={matTricot({c, rep: [1, 1], pas: 10})} geometry={geoPetale} rotation={[1.2, (i / 6) * Math.PI * 2, 0]} scale={0.34} />)}</group>
		<mesh material={matTricot({c, rep: [1, 1], pas: 10})} position={[0.2, -0.25, 0]} scale={[0.14, 0.14, 0.14]}><sphereGeometry args={[1, 12, 8]} /></mesh>
	</group>
);

// ================================================================ effets d'ambiance : neige qui tombe d'un côté, vapeur, lucioles, brume de chaleur
const texFlocon = () => toile("flocon-doux-pont", 64, 64, (g) => {const d = g.createRadialGradient(32, 32, 2, 32, 32, 30); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.5, "rgba(255,255,255,0.85)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);});
/** @brique effets — neige qui tombe dans une boîte et s'arrête net à un plan (`xMax`, repère local) : rideau de flocons au bord visible (les flocons fondent en gouttes sur le dernier `fonte`) ; `boite` [x0, x1, y0, y1, z0, z1], `n`, `taille`, `t`, `O` (origine monde du lieu, pour les flocons proches de la caméra), `proche` = couche de flocons autour de la caméra */
export const NeigeRideau: React.FC<{t: number; O: V3; boite: [number, number, number, number, number, number]; xMax?: number; n?: number; taille?: number; fonte?: number; vitesse?: number; graine?: number; proche?: number; tailleProche?: number; nuit?: boolean}> =
	({t, O, boite, xMax = 0, n = 6000, taille = 0.35, fonte = 0.6, vitesse = 2.2, graine = 1, proche = 0, tailleProche = 0.09, nuit = false}) => {
	const cam = useThree().camera.position;
	const base = useMemo(() => {const r = alea(graine * 811); return Array.from({length: n + proche}, () => [r(), r(), r(), 0.6 + r() * 0.8, r() * 6.28]);}, [n, proche, graine]);
	const mats = useMemo(() => [taille, tailleProche].map((s) => new THREE.PointsMaterial({map: texFlocon(), size: s, sizeAttenuation: true, transparent: true, depthWrite: false, color: nuit ? "#dfe6ff" : "#ffffff", fog: true})), [taille, tailleProche, nuit]);
	const geos = useMemo(() => [new THREE.BufferGeometry(), new THREE.BufferGeometry()], []);
	const [x0, x1, y0, y1, z0, z1] = boite;
	const posL = new Float32Array(n * 3); let j = 0;
	for (let i = 0; i < n; i++) {
		const [a, b, c, v, g] = base[i];
		const H = y1 - y0, y = y0 + ((((b * H - t * vitesse * v) % H) + H) % H);
		let x = x0 + a * (x1 - x0) + Math.sin(t * 0.7 + g) * 0.6;
		if (x > xMax) continue;
		const z = z0 + c * (z1 - z0) + Math.cos(t * 0.5 + g) * 0.6;
		if (x > xMax - fonte && ((i * 7) % 3 === 0)) x = xMax - fonte * 1.2;
		posL[j++] = x; posL[j++] = y; posL[j++] = z;
	}
	geos[0].setAttribute("position", new THREE.BufferAttribute(posL.subarray(0, j), 3)); geos[0].computeBoundingSphere();
	// couche proche de la caméra (gros plans), coupée au même plan
	let k = 0; const S = 26, posP = new Float32Array(proche * 3), cx = cam.x - O[0], cy = cam.y - O[1], cz = cam.z - O[2];
	const md = (v: number) => ((v % S) + S) % S - S / 2;
	for (let i = n; i < n + proche; i++) {
		const [a, b, c, v, g] = base[i];
		const x = cx + md(a * S + Math.sin(t * 0.7 + g) * 0.8 + t * 0.3 - cx), y = cy + md(b * S - t * vitesse * 0.8 * v - cy), z = cz + md(c * S + Math.cos(t * 0.5 + g) * 0.8 - cz);
		if (x > xMax || Math.hypot(x - cx, y - cy, z - cz) < 1.6) continue;
		posP[k++] = x; posP[k++] = y; posP[k++] = z;
	}
	geos[1].setAttribute("position", new THREE.BufferAttribute(posP.subarray(0, k), 3)); geos[1].computeBoundingSphere();
	return <>{<points geometry={geos[0]} material={mats[0]} frustumCulled={false} />}{proche > 0 && <points geometry={geos[1]} material={mats[1]} frustumCulled={false} />}</>;
};
const texVapeur = () => toile("vapeur-pont", 128, 128, (g) => {const r = alea(3); g.clearRect(0, 0, 128, 128); for (let i = 0; i < 14; i++) {const x = 30 + r() * 68, y = 30 + r() * 68, rr = 14 + r() * 22, d = g.createRadialGradient(x, y, 1, x, y, rr); d.addColorStop(0, "rgba(255,255,255,0.35)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();}});
/** @brique effets — fine vapeur qui monte d'une flaque chaude (sprites doux qui grandissent et s'effacent) ; `p`, `larg`, `haut`, `n`, `t`, `o` */
export const Vapeur: React.FC<{p: V3; t: number; larg?: number; haut?: number; n?: number; o?: number; c?: string}> = ({p, t, larg = 2, haut = 2.5, n = 10, o = 0.45, c = "#ffffff"}) => {
	const L = useMemo(() => {const r = alea(17); return Array.from({length: n}, () => ({x: (r() - 0.5) * larg, z: (r() - 0.5) * larg * 0.5, ph: r(), v: 0.18 + r() * 0.15}));}, [n, larg]);
	return (<group position={p}>{L.map((v, i) => {const u = (t * v.v + v.ph) % 1, s = 0.5 + u * 1.6, a = Math.sin(u * Math.PI) * o;
		return <sprite key={i} position={[v.x + Math.sin(t + i) * 0.2 * u, u * haut, v.z]} scale={[s, s, 1]}><spriteMaterial map={texVapeur()} color={c} transparent opacity={a} depthWrite={false} /></sprite>;})}</group>);
};
/** @brique effets — lucioles (points jaune-vert additifs qui clignotent et dérivent) dans une boîte ; `boite` [x0, x1, y0, y1, z0, z1], `n`, `t`, `taille` */
export const Lucioles: React.FC<{t: number; boite: [number, number, number, number, number, number]; n?: number; taille?: number; graine?: number}> = ({t, boite, n = 120, taille = 0.18, graine = 4}) => {
	const base = useMemo(() => {const r = alea(graine * 97); return Array.from({length: n}, () => [r(), r(), r(), r() * 6.28, 0.6 + r()]);}, [n, graine]);
	const geo = useMemo(() => new THREE.BufferGeometry(), []);
	const mat = useMemo(() => new THREE.PointsMaterial({map: texFlocon(), size: taille, sizeAttenuation: true, transparent: true, depthWrite: false, vertexColors: true, toneMapped: false, ...ADDITIF}), [taille]);
	const [x0, x1, y0, y1, z0, z1] = boite;
	const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
	base.forEach(([a, b, c, g, v], i) => {
		pos[i * 3] = x0 + a * (x1 - x0) + Math.sin(t * 0.4 * v + g) * 1.2; pos[i * 3 + 1] = y0 + b * (y1 - y0) + Math.sin(t * 0.7 * v + g * 2) * 0.5; pos[i * 3 + 2] = z0 + c * (z1 - z0) + Math.cos(t * 0.35 * v + g) * 1.2;
		const k = Math.max(0, Math.sin(t * 2.2 * v + g * 3)) ** 2 * 2.4 + 0.15; col[i * 3] = 1.6 * k; col[i * 3 + 1] = 2.0 * k; col[i * 3 + 2] = 0.5 * k;
	});
	geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere();
	return <points geometry={geo} material={mat} frustumCulled={false} />;
};
