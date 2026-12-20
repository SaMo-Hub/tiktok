// Décors nouveaux de « Le pont d'une seule fois » partie 2 (v11, 20/12/2026), rendus DANS `LieuPont` par la prop `p2` (défaut absent =
// rendu de la p1 inchangé) : le pont bancal de Léo et Lou, les ponts de la ville (dont baguettes et péage), le pont en carton, la fenêtre
// de Léo, le champ de fleurs de Lou, le vieux pont de pierre. Coordonnées LOCALES de LieuPont. Constantes recopiées de `PONT` (pas
// d'import circulaire) : étroit z 62, maison de Léo (44, 76), rivière 30 de large (12 à l'étroit).
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Halo, Lot, Maillages} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {matUni} from "./Mat4";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {Fleur, Lucioles} from "./AccessoiresPont";
import {Palmier} from "./LieuMurEau";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => {const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k);};
const larg = (z: number) => 30 - 18 * sm(38, 54, z) * (1 - sm(72, 90, z));
const Z_ETROIT = 62, MAISON_LEO: V3 = [44, 0, 76];
export type PropsPontP2 = {
	/** pont de Léo et Lou à l'étroit, 0…1 (0,5 = chaque moitié à mi-chemin, 1 = rejoint) */ pontBancal?: number;
	/** ponts bricolés de la ville 0…1 (+ pont en baguettes et pont payant dès > 0) */ pontsVille?: number;
	/** pont en carton rayé rouge et blanc (z 32) */ pontCarton?: boolean;
	/** fenêtre ouverte de Léo, lumière chaude, rideaux */ fenetreLeo?: boolean;
	/** champ de fleurs de Lou dans la neige (centre local (−100, 260)) ; `trou` = une fleur manque dans un rang */ champLou?: boolean; trou?: boolean; /** nombre de rangs proches (vraie `Fleur`) */ champPres?: number;
	/** vieux pont de pierre dans la brume, lanterne allumée, ne touche aucune rive */ vieuxPont?: boolean; vieuxZ?: number;
	/** halos chauds autour des deux lanternes du pont (carte postale de nuit) */ halosPont?: boolean;
	/** lucioles plus grosses et nombreuses côté été (carte postale de nuit) */ luciolesPlus?: boolean;
	/** cache les deux lanternes du milieu du pont (plans où elles tombent au centre) */ sansLanternes?: boolean;
	/** maisons et palmiers de la rive été au loin (z 160-600) */ eteLoin?: boolean;
	/** retire les sapins dans un rayon (x, z, r) : caméra des gros plans près d'un sapin */ degage?: [number, number, number];
	/** pas de pont payant / baguettes (gros plans d'autres ponts) */ sansPontsDetail?: boolean;
};

// ---------------------------------------------------------------- petits outils
const orient = (a: V3, b: V3) => {
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
	return {p: A.clone().add(B).multiplyScalar(0.5).toArray() as V3, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), L: d.length()};
};
/** Corde droite (cylindre fin) entre deux points. */
const Corde: React.FC<{a: V3; b: V3; r?: number; c?: string}> = ({a, b, r = 0.045, c = "#d8c8a0"}) => {
	const o = orient(a, b);
	return <mesh position={o.p} quaternion={o.q} material={matUni(c, 0.9)} castShadow><cylinderGeometry args={[r, r, o.L, 6]} /></mesh>;
};
/** Corde qui s'affaisse (courbe) entre deux points. */
const CordeSag: React.FC<{a: V3; b: V3; sag?: number; r?: number; c?: string}> = ({a, b, sag = 0.3, r = 0.04, c = "#c8262a"}) => {
	const g = useMemo(() => {const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2]; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3(...m), new THREE.Vector3(...b)]), 10, r, 5, false);}, [a[0], a[1], a[2], b[0], b[1], b[2], sag, r]);
	return <mesh geometry={g} material={matUni(c, 0.9)} castShadow />;
};
export const Boite: React.FC<{p: V3; s: V3; c?: string; m?: THREE.Material; r?: V3; rug?: number}> = ({p, s, c = "#999", m, r = [0, 0, 0], rug = 0.85}) => (
	<mesh position={p} rotation={r} material={m ?? matUni(c, rug)} castShadow receiveShadow><boxGeometry args={s} /></mesh>);

// ================================================================ le pont bancal de Léo et Lou (l'étroit)
const PLANCHES_HIVER = ["#8a7a68", "#7a6a58", "#9a8a74", "#6e6252"], PLANCHES_ETE = ["#d8662a", "#3a8a5a", "#e8c43a", "#c83a6a", "#3a7ab8", "#f0e6d0", "#8ac0a0"];
export const PontBancal: React.FC<{k: number}> = ({k}) => {
	const H = 5.9, Lh = H * cl(k), XG = -5.6, XD = 6.3, YG = 0.5, YD = 0.8;
	const gauche = useMemo(() => {const r = alea(31); return Array.from({length: 11}, (_, i) => ({x: XG + 0.3 + i * 0.56, ry: (r() - 0.5) * 0.12, w: 3.0 + r() * 0.35, c: PLANCHES_HIVER[Math.floor(r() * 4)], neige: r() < 0.7, nw: 1.6 + r() * 1.2}));}, []);
	const droite = useMemo(() => {const r = alea(47); return Array.from({length: 4}, (_, i) => ({x: XD - 0.3 - i * 0.56, ry: (r() - 0.5) * 0.2, w: 2.8 + r() * 0.5, c: PLANCHES_ETE[Math.floor(r() * 7)]}));}, []);
	const porteLong = 3.6, fracPorte = cl((Lh - 2.24) / porteLong), porteX = XD - 2.24 - (porteLong * fracPorte) / 2;
	const postsG = [-4.6, -2.8, -0.9].filter((x) => x - XG <= Lh), postsD = [5.3, 3.5, 1.7].filter((x) => XD - x <= Lh);
	const posteBois = (x: number, y: number, z: number, c: string, i: number) => <Boite key={`${x}${z}`} p={[x, y + 0.55, z]} s={[0.16, 1.1, 0.16]} c={c} r={[0, 0, (i % 2 ? 1 : -1) * rad(7 + (i % 3) * 3)]} />;
	const joint = k > 0.97;
	return (<group position={[0, 0, Z_ETROIT]} rotation={[0, 0, 0.012]}>
		{/* poutres sous chaque moitié */}
		{[-1.2, 1.2].map((z) => <React.Fragment key={z}>
			{Lh > 0.3 && <Boite p={[XG + (Lh + 0.4) / 2 - 0.2, YG - 0.2, z]} s={[Lh + 0.4, 0.24, 0.3]} c="#6a5a48" />}
			{Lh > 0.3 && <Boite p={[XD - (Lh + 0.4) / 2 + 0.2, YD - 0.2, z]} s={[Lh + 0.4, 0.24, 0.3]} c="#7a5a3a" />}
		</React.Fragment>)}
		{/* moitié hiver : planches neigeuses, une luge clouée dedans */}
		{gauche.map((p, i) => p.x + 0.28 - XG <= Lh + 0.05 && <group key={i} position={[p.x, YG - 0.07, 0]} rotation={[0, p.ry, 0]}>
			<Boite p={[0, 0, 0]} s={[0.5, 0.14, p.w]} c={p.c} />
			{p.neige && <Boite p={[0, 0.09, (i % 3 - 1) * 0.2]} s={[0.46, 0.06, p.nw]} c="#e8eef8" rug={0.95} />}
		</group>)}
		{Lh > 3.6 && <group position={[-3.2, YG + 0.06, 0.1]} rotation={[0, 0.08, 0]}>
			{[-0.38, 0.38].map((z) => <Boite key={z} p={[0, -0.05, z]} s={[2.5, 0.09, 0.1]} c="#2a2a30" rug={0.4} />)}
			{[-0.9, -0.3, 0.3, 0.9].map((x) => <Boite key={x} p={[x, 0.05, 0]} s={[0.25, 0.1, 1.0]} c="#b83a2a" />)}
			<CordeSag a={[1.1, 0.1, 0.4]} b={[2.1, 0.5, 0]} sag={0.15} />
		</group>}
		{/* moitié été : planches dépareillées, porte du garage à plat */}
		{droite.map((p, i) => XD - (p.x - 0.28) <= Lh + 0.05 && <Boite key={i} p={[p.x, YD - 0.07, 0]} s={[0.52, 0.14, p.w]} c={p.c} r={[0, p.ry, 0.04 * (i % 2 ? 1 : -1)]} />)}
		{fracPorte > 0.02 && <group position={[porteX, YD - 0.1, 0]} rotation={[0, 0.05, -0.02]} scale={[fracPorte, 1, 1]}>
			<Boite p={[0, 0, 0]} s={[porteLong, 0.16, 3.3]} c="#ece8dc" rug={0.6} />
			{/* panneaux horizontaux rainurés (traits en travers du tablier) */}
			{[-1.5, -0.85, -0.2, 0.45, 1.1, 1.65].map((x) => <Boite key={x} p={[x, 0.085, 0]} s={[0.07, 0.03, 3.3]} c="#b4ae9e" />)}
			{[-1.15, -0.5, 0.15, 0.8, 1.4].map((x) => <Boite key={`r${x}`} p={[x, 0.09, 0]} s={[0.5, 0.012, 3.0]} c="#f6f3ea" />)}
			{/* une seule rangée de petites fenêtres au bout côté berge */}
			{[-1.15, -0.4, 0.35, 1.1].map((z) => <Boite key={z} p={[1.55, 0.095, z]} s={[0.38, 0.03, 0.55]} c="#9ec4dc" rug={0.2} />)}
			<Boite p={[-0.2, 0.12, 1.2]} s={[0.12, 0.06, 0.5]} c="#8a9098" rug={0.3} />
		</group>}
		{/* garde-corps de ficelle sur piquets penchés */}
		{postsG.map((x, i) => [-1.7, 1.7].map((z) => posteBois(x, YG, z, "#7a6a58", i)))}
		{postsD.map((x, i) => [-1.7, 1.7].map((z) => posteBois(x, YD, z + (i - 1) * 0.1, ["#c8a04a", "#3a7ab8", "#8a5a3a"][i], i)))}
		{[-1.7, 1.7].map((z) => postsG.slice(1).map((x, i) => <CordeSag key={`g${z}${i}`} a={[postsG[i], YG + 1.05, z]} b={[x, YG + 1.05, z]} sag={0.12} c="#c8262a" />))}
		{[-1.7, 1.7].map((z) => postsD.slice(1).map((x, i) => <CordeSag key={`d${z}${i}`} a={[postsD[i], YD + 1.05, z]} b={[x, YD + 1.05, z]} sag={0.12} c="#d8c8a0" />))}
		{/* au milieu : la ficelle qui attache les deux moitiés */}
		{joint && <group>
			{[-1.2, 1.2].map((z) => [0.05, 0.2, 0.35].map((x) => <mesh key={`${z}${x}`} position={[x, (YG + YD) / 2 - 0.2, z]} rotation={[0, Math.PI / 2, 0]} material={matUni("#c8262a", 0.8)}><torusGeometry args={[0.2, 0.05, 6, 12]} /></mesh>))}
			<CordeSag a={[0.3, YG + 0.05, -1.6]} b={[0.3, YD + 0.05, 1.6]} sag={0.0} r={0.05} />
			<mesh position={[0.3, YD + 0.1, 0]} material={matUni("#c8262a", 0.8)}><sphereGeometry args={[0.16, 8, 6]} /></mesh>
		</group>}
	</group>);
};

// ================================================================ les ponts de la ville
const COULEURS_PONTS = ["#c8662a", "#3a8a6a", "#e8c43a", "#c83a6a", "#3a7ab8", "#f0e6d0", "#8a5a3a", "#6aa0c8", "#e8845a"];
type BPont = {z: number; t: number; c: string; y: number; w: number; r: number};
const genPonts = (z0: number, z1: number, pas: number, graine: number, evite: (z: number) => boolean): BPont[] => {
	const r = alea(graine), L: BPont[] = [];
	for (let z = z0; z < z1; z += pas * (0.8 + r() * 0.5)) {
		if (evite(z)) continue;
		L.push({z, t: Math.floor(r() * 8), c: COULEURS_PONTS[Math.floor(r() * COULEURS_PONTS.length)], y: 0.12 + r() * 0.45, w: 1.9 + r() * 1.5, r: r()});
	}
	return L;
};
const ecarte = (z: number) => Math.abs(z) < 8 || Math.abs(z - 22) < 4 || Math.abs(z + 30) < 4 || Math.abs(z - 32) < 4 || (z > 54 && z < 70);
const melange = (L: BPont[], g: number) => L.map((p, i) => ({p, k: alea(i * 17 + g)()})).sort((a, b) => a.k - b.k).map((e) => e.p);
/** Ponts bricolés retenus pour `k` : 0,5 ≈ 30 ponts près du pont, 1 = toute la rivière couverte jusqu'à la mer (et au-delà de la ville). */
export const pontsVilleListe = (k: number): BPont[] => {
	const proche = melange(genPonts(-100, 110, 3.4, 5151, ecarte), 3), loin = melange([...genPonts(-760, -100, 3.1, 6161, ecarte), ...genPonts(110, 420, 3.1, 7171, ecarte)], 5);
	const t = cl(k, 0, 1) * 2;
	return [...proche.slice(0, Math.round(30 * Math.min(t, 1) + (proche.length - 30) * cl(t - 1))), ...loin.slice(0, Math.round(loin.length * cl(t - 1)))];
};
const Ponts: React.FC<{k: number}> = ({k}) => {
	const lot = useMemo(() => {
		const tous = pontsVilleListe(k), l = new Lot(), M = (c: string, rug = 0.85) => matUni(c, rug), corde = M("#d8c8a0", 0.9), bois = M("#8a5a3a");
		tous.forEach((b, bi) => {
			const hl = larg(b.z) / 2 + 2.4, y = b.y, w = b.w, z = b.z;
			// garde-corps (piquets + lisse) sur une partie des ponts
			const gardeCorps = (haut: number, c: string) => {for (const s of [-1, 1]) {l.box(M(c), [0, y + haut, z + s * (w / 2 - 0.1)], [hl * 2, 0.1, 0.1]); for (let x = -hl + 0.5; x <= hl; x += 4) l.box(M(c), [x, y + haut / 2, z + s * (w / 2 - 0.1)], [0.12, haut, 0.12]);}};
			if (b.t === 0) { // planches + garde-corps
				l.box(M(b.c), [0, y, z], [hl * 2, 0.14, w]);
				for (const s of [-1, 1]) l.box(M("#6a5a48"), [0, y - 0.18, z + s * (w / 2 - 0.2)], [hl * 2, 0.2, 0.22]);
				gardeCorps(1.0, b.r < 0.5 ? "#e8e2d8" : "#6a4428");
			} else if (b.t === 1) { // portes alignées, poignées
				const nb = Math.ceil(hl * 2 / 8.2);
				for (let i = 0; i < nb; i++) {const x = -hl + 4.1 + i * 8.2 - (nb * 8.2 - hl * 2) / 2; l.box(M(i % 2 ? b.c : COULEURS_PONTS[(bi + i) % 9], 0.6), [x, y, z], [8.1, 0.14, 2.6]); l.box(M("#c8c6bc"), [x + 2.5, y + 0.09, z + 0.9], [0.3, 0.05, 0.12]); l.box(M("#2a2a30"), [x - 1, y + 0.09, z], [0.5, 0.03, 0.9]);}
			} else if (b.t === 2) { // échelle posée à plat, deux montants hauts en guise de rampe
				for (const s of [-1, 1]) {l.box(M("#a8784a"), [0, y, z + s * 0.95], [hl * 2, 0.14, 0.16]); l.box(M("#a8784a"), [0, y + 0.8, z + s * 0.95], [hl * 2, 0.08, 0.08]);}
				for (let x = -hl + 0.6; x < hl; x += 1.4) {l.box(M(b.c), [x, y + 0.04, z], [0.18, 0.1, 2.0]); if ((x / 1.4) % 3 < 1) l.box(M("#a8784a"), [x, y + 0.4, z + 0.95], [0.08, 0.8, 0.08]);}
			} else if (b.t === 3) { // barque en travers, proue relevée, une rame
				l.add(M(b.c, 0.6), new THREE.SphereGeometry(1, 14, 8), [0, y - 0.1, z], [0, 0, 0], [hl, 0.6, 1.2]);
				for (const s of [-1, 1]) l.box(M("#f4f0e4"), [s * (hl - 0.8), y + 0.6, z], [0.3, 1.0, 0.3], [0, 0, -s * 0.5]);
				for (const x of [-hl * 0.5, 0, hl * 0.5]) l.box(M("#a8784a"), [x, y + 0.35, z], [0.4, 0.1, 2.0]);
				l.box(M("#8a5a3a"), [hl * 0.2, y + 0.6, z + 1.0], [3.2, 0.07, 0.2], [0, 0.4, 0.1]);
			} else if (b.t === 4) { // pont de cordes : planchettes qui s'affaissent, mains courantes en corde
				for (let x = -hl; x <= hl; x += 0.9) {const u = x / hl, yy = y - 0.9 * (1 - u * u); l.box(M("#a8784a"), [x, yy, z], [0.6, 0.08, 1.8], [0, 0, 1.8 * u * 0.5 / hl * 2]);}
				for (const s of [-1, 1]) for (let x = -hl; x < hl; x += 0.9) {const u = x / hl, yy = y - 0.9 * (1 - u * u) + 0.95; l.box(corde, [x + 0.45, yy, z + s * 0.9], [0.95, 0.06, 0.06], [0, 0, 1.8 * u * 0.5 / hl * 2]);}
				for (const s of [-1, 1]) for (const x of [-hl, hl]) l.box(bois, [x, y + 0.5, z + s * 0.9], [0.2, 1.9, 0.2]);
			} else if (b.t === 5) { // toboggan avec échelle
				const o = orient([-hl, y + 2.2, z], [hl, y - 0.1, z]);
				l.add(M(b.c, 0.4), new THREE.BoxGeometry(o.L, 0.12, 1.9), o.p, new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(2 * hl, -2.3, 0).normalize())).toArray().slice(0, 3) as unknown as V3);
				for (const s of [-1, 1]) {l.box(M("#e8e2d8"), [-hl + 0.3, y + 1.0, z + s * 0.9], [0.14, 2.4, 0.14]); l.box(M("#f4f0e4"), [-hl + 1.5, y + 1.5, z + s * 0.95], [3, 0.08, 0.08], [0, 0, -0.1]);}
				for (let i = 0; i < 6; i++) l.box(M("#e8e2d8"), [-hl + 0.3, y + 0.2 + i * 0.4, z], [0.1, 0.08, 1.8]);
			} else if (b.t === 6) { // pont en arc de planches, haut, avec rampes
				const N = 14;
				for (let i = 0; i < N; i++) {const x0 = -hl + (i / N) * hl * 2, x1 = -hl + ((i + 1) / N) * hl * 2, u = (x0 + x1) / 2 / hl, yy = y + 2.0 * (1 - u * u), xm = (x0 + x1) / 2;
					l.box(M(i % 2 ? b.c : "#c8a46a"), [xm, yy, z], [(x1 - x0) * 1.04, 0.14, w], [0, 0, Math.atan2(-4.0 * u / hl * hl / 2, hl) * 0.9]);
					if (i % 3 === 0) for (const s of [-1, 1]) l.box(M("#f4f0e4"), [xm, yy + 0.55, z + s * (w / 2 - 0.1)], [0.1, 1.1, 0.1]);}
			} else { // pont de bois à lanternes
				l.box(M(b.c), [0, y, z], [hl * 2, 0.16, w]); gardeCorps(1.2, "#f4f0e4");
				for (const x of [-hl * 0.5, 0, hl * 0.5]) {l.box(M("#2a2a30"), [x, y + 1.9, z + w / 2 - 0.1], [0.1, 1.6, 0.1]); l.box(matUni("#ffd890", 0.4, 0, 0.8), [x, y + 2.8, z + w / 2 - 0.1], [0.3, 0.3, 0.3]);}
			}
			if (b.r > 0.7 && b.t !== 5) for (const s of [-1, 1]) l.box(M("#f4f0e4"), [s * (hl - 0.3), y + 1.4, z - 0.6], [0.06, 1.0, 0.06]); // fanions
		});
		return l.fusion();
	}, [k]);
	return <Maillages lot={lot} />;
};
const texPeage = () => toile("p2-peage", 512, 256, (g) => {
	g.fillStyle = "#f2c636"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#1c1a1a"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 236);
	g.fillStyle = "#1c1a1a"; g.font = "bold 92px sans-serif"; g.textAlign = "center"; g.fillText("PÉAGE", 256, 112); g.font = "bold 96px sans-serif"; g.fillText("5 €", 256, 214);
});
const texRayures = (c: string) => toile(`p2-rayures-${c}`, 256, 64, (g) => {for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? "#f6f3ec" : c; g.fillRect(i * 32, 0, 32, 64);}});
const texBaguette = () => {const t = toile("p2-baguette2", 128, 512, (g) => {
	// u (tour) : brun doré, plus clair sur les deux faces opposées qui portent les grignes (dessus et dessous) ; v : période de 3 grignes
	const d = g.createLinearGradient(0, 0, 128, 0); d.addColorStop(0, "#c8944c"); d.addColorStop(0.5, "#e2b060"); d.addColorStop(1, "#c8944c"); g.fillStyle = d; g.fillRect(0, 0, 128, 512);
	const r = alea(41); for (let i = 0; i < 1200; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "130,80,30" : "250,215,140"},${0.05 + r() * 0.12})`; g.fillRect(r() * 128, r() * 512, 2 + r() * 6, 2 + r() * 6);}
	for (const cx of [64, 0, 128]) for (let y = 40; y < 540; y += 170) {g.save(); g.translate(cx, y); g.rotate(-0.9); g.fillStyle = "#f6e2a8"; g.beginPath(); g.ellipse(0, 0, 46, 11, 0, 0, 7); g.fill(); g.fillStyle = "#a8661e"; g.beginPath(); g.ellipse(0, 5, 38, 4, 0, 0, 7); g.fill(); g.restore();}
	for (let i = 0; i < 360; i++) {g.fillStyle = `rgba(255,252,240,${0.2 + r() * 0.4})`; g.beginPath(); g.arc(r() * 128, r() * 512, 1 + r() * 2.5, 0, 7); g.fill();}
}); t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 4); return t;};
/** Une vraie baguette : pain long brun doré, bouts arrondis, grignes claires en diagonale, farine ; axe le long de x, dessus vers +y. */
export const Baguette: React.FC<{p: V3; long: number; r?: number; ry?: number; rz?: number; rx?: number}> = ({p, long, r = 0.27, ry = 0, rz = 0, rx = 0}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texBaguette(), roughness: 0.92, metalness: 0}), []);
	return <mesh material={m} position={p} rotation={[rx, ry, rz + Math.PI / 2]} scale={[1, 1, 0.82]} castShadow receiveShadow><capsuleGeometry args={[r, long - 2 * r, 8, 20]} /></mesh>;
};
/** Pont en baguettes du boulanger (z 22) : 11 baguettes côte à côte, ficelées, garde-corps en baguettes. */
const PontBaguettes: React.FC<{z: number}> = ({z}) => {
	const hl = 17, ficelle = matUni("#8a6a3a", 0.9);
	return (<group position={[0, 0, z]}>
		{Array.from({length: 11}, (_, i) => <Baguette key={i} p={[((i * 7) % 5 - 2) * 0.12, 0.35 + (i % 2) * 0.03, -2.4 + i * 0.48]} long={hl * 2 + ((i * 3) % 4) * 0.4 - 0.6} ry={(i % 3 - 1) * 0.012} />)}
		{[-hl + 4, -hl / 3, hl / 3, hl - 4].map((x) => <Boite key={x} p={[x, 0.55, 0]} s={[0.16, 0.1, 5.5]} m={ficelle} />)}
		{[-hl + 4, -hl / 3, hl / 3, hl - 4].map((x) => [-1, 1].map((s) => <Boite key={`${x}${s}`} p={[x, 0.55, s * 2.75]} s={[0.22, 0.22, 0.22]} m={ficelle} />))}
		{[-1, 1].map((s) => <React.Fragment key={s}>
			{[-hl + 1.5, -6, 6, hl - 1.5].map((x) => <Baguette key={x} p={[x, 1.25, s * 2.7]} long={1.9} r={0.2} rz={Math.PI / 2} />)}
			<Baguette p={[0, 2.25, s * 2.7]} long={hl * 2 - 3} r={0.24} />
			{[-6, 6].map((x) => <mesh key={x} position={[x, 2.25, s * 2.7]} rotation={[0, Math.PI / 2, 0]} material={ficelle}><torusGeometry args={[0.27, 0.04, 5, 12]} /></mesh>)}
		</React.Fragment>)}
	</group>);
};
const PontPayant: React.FC<{z: number}> = ({z}) => {
	const hl = 17, bois = matUni("#a8784a", 0.8), fonce = matUni("#6a4428", 0.85), rb = new THREE.MeshStandardMaterial({map: texRayures("#c8262a"), roughness: 0.6});
	return (<group position={[0, 0, z]}>
		<Boite p={[0, 0.3, 0]} s={[hl * 2, 0.34, 5.2]} m={bois} />
		{Array.from({length: 17}, (_, i) => <Boite key={i} p={[-hl + 1 + i * 2, 0.5, 0]} s={[0.05, 0.04, 5.2]} c="#6a4428" />)}
		{[-1, 1].map((s) => <React.Fragment key={s}>
			{Array.from({length: 9}, (_, i) => <Boite key={i} p={[-hl + 1.5 + i * 4.2, 1.1, s * 2.5]} s={[0.22, 1.6, 0.22]} m={fonce} />)}
			<Boite p={[0, 1.85, s * 2.5]} s={[hl * 2, 0.18, 0.2]} m={fonce} /><Boite p={[0, 1.2, s * 2.5]} s={[hl * 2, 0.12, 0.14]} m={fonce} />
		</React.Fragment>)}
		{/* guérite et barrière levante (bout été), panneau PÉAGE */}
		<group position={[hl - 3, 0, -3.9]}>
			<Boite p={[0, 1.7, 0]} s={[3.2, 3.4, 3.0]} c="#f4f0e4" /><Boite p={[0, 3.6, 0]} s={[3.8, 0.4, 3.6]} c="#c8262a" />
			<Boite p={[-1.62, 1.9, 0]} s={[0.06, 1.3, 1.8]} c="#2a3a4a" rug={0.2} />
		</group>
		<group position={[hl - 7, 0.5, -2.6]}>
			<Boite p={[0, 0.7, 0]} s={[0.4, 1.4, 0.4]} c="#3a3a40" />
			<mesh material={rb} position={[0, 1.7, 2.8]} rotation={[0.0, 0, 0]} castShadow><boxGeometry args={[0.2, 0.2, 5.6]} /></mesh>
		</group>
		<group position={[hl - 8.2, 0.5, 3.0]} rotation={[0, -0.25, 0]}>
			{[-1.3, 1.3].map((x) => <Boite key={x} p={[0, 1.8, x]} s={[0.14, 3.6, 0.14]} m={fonce} />)}
			<mesh position={[-0.1, 3.4, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow><boxGeometry args={[3.4, 1.7, 0.12]} /><meshStandardMaterial map={texPeage()} roughness={0.7} /></mesh>
		</group>
	</group>);
};

// ================================================================ le pont en carton rayé rouge et blanc
const texCartonTop = () => toile("p2-carton-top", 512, 256, (g) => {
	g.fillStyle = "#c8a06a"; g.fillRect(0, 0, 512, 256);
	const r = alea(5); for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? "#f2ece0" : "#c8242c"; g.fillRect(i * 64 + (r() - 0.5) * 6, 0, 62 + (r() - 0.5) * 4, 256);}
	for (let i = 0; i < 700; i++) {g.fillStyle = `rgba(120,80,40,${r() * 0.1})`; g.fillRect(r() * 512, r() * 256, 2 + r() * 8, 1 + r() * 2);}
	for (const [x, y, c] of [[100, 60, "#e86ab8"], [330, 190, "#f2c636"], [440, 70, "#3a7ad8"], [200, 200, "#e86ab8"]] as [number, number, string][]) {g.fillStyle = c; for (let i = 0; i < 5; i++) {const a = (i / 5) * 6.28; g.beginPath(); g.arc(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 0, 7); g.fill();} g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();}
});
const texCartonCote = (i: number) => toile(`p2-carton-cote-${i}`, 256, 128, (g) => {
	g.fillStyle = "#c8a06a"; g.fillRect(0, 0, 256, 128); const r = alea(9 + i); for (let k = 0; k < 400; k++) {g.fillStyle = `rgba(110,70,30,${r() * 0.12})`; g.fillRect(r() * 256, r() * 128, 2 + r() * 8, 1 + r() * 2);}
	g.fillStyle = "#e8d8b0"; g.fillRect(0, 56 + (i % 3) * 8, 256, 16);
	g.fillStyle = i % 2 ? "#c8242c" : "#1c1a1a"; g.font = "bold 34px sans-serif"; g.textAlign = "center";
	if (i % 3 === 0) g.fillText("FRAGILE", 128, 40); else if (i % 3 === 1) {g.fillText("HAUT", 128, 40); g.fillText("↑ ↑", 128, 110);} else {g.fillText("↑", 80, 105); g.fillText("FRAGILE", 150, 105);}
});
const PontCarton: React.FC<{z: number}> = ({z}) => {
	const hl = 17.5, n = 9, w = (hl * 2) / n;
	return (<group position={[0, 0, z]}>
		{Array.from({length: n}, (_, i) => {const x = -hl + w / 2 + i * w, u = x / hl, y = 0.45 + 0.7 * (1 - u * u) + (i % 2 ? 0.05 : -0.04);
			return (<group key={i} position={[x, y, 0]} rotation={[0, (i % 3 - 1) * 0.025, Math.atan(-1.4 * x / (hl * hl))]}>
				<mesh castShadow receiveShadow><boxGeometry args={[w * 0.98, 0.7, 4.4]} /><meshStandardMaterial attach="material-0" color="#c8a06a" roughness={0.9} /><meshStandardMaterial attach="material-1" color="#c8a06a" roughness={0.9} />
					<meshStandardMaterial attach="material-2" map={texCartonTop()} roughness={0.85} /><meshStandardMaterial attach="material-3" color="#b8905a" roughness={0.9} /><meshStandardMaterial attach="material-4" map={texCartonCote(i)} roughness={0.9} /><meshStandardMaterial attach="material-5" map={texCartonCote(i + 1)} roughness={0.9} /></mesh>
				<Boite p={[0, 0.37, 0]} s={[0.5, 0.02, 4.5]} c="#e8d8b0" r={[0, 0, 0]} />
				{[-1, 1].map((s) => <mesh key={s} position={[0, 0.7, s * 2.15]} castShadow><boxGeometry args={[w * 0.96, 0.7, 0.1]} /><meshStandardMaterial map={texCartonCote(i + (s > 0 ? 3 : 5))} roughness={0.9} /></mesh>)}
			</group>);})}
	</group>);
};

// ================================================================ la fenêtre ouverte de Léo (façade de la maison, vers −x)
const texChambre = () => toile("p2-chambre", 256, 320, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 320); d.addColorStop(0, "#f2c070"); d.addColorStop(1, "#c8803a"); g.fillStyle = d; g.fillRect(0, 0, 256, 320);
	g.fillStyle = "#8a5a30"; g.fillRect(0, 70, 120, 8); g.fillRect(0, 140, 120, 8);
	const r = alea(3); for (let i = 0; i < 14; i++) {g.fillStyle = ["#c8423a", "#3a6ab0", "#e8c43a", "#3a8a5a"][i % 4]; g.fillRect(6 + i * 8, 30 + (i % 2) * 2, 7, 40);}
	g.fillStyle = "#6a3a2a"; g.fillRect(150, 160, 90, 160); g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(196, 130, 36, 0, 7); g.fill(); g.fillStyle = "#e8b04a"; g.fillRect(190, 150, 12, 16);
	const h = g.createRadialGradient(196, 130, 4, 196, 130, 100); h.addColorStop(0, "rgba(255,250,210,0.9)"); h.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = h; g.fillRect(96, 30, 160, 200);
});
const porteLeo = () => {const r = alea(1212); r(); r(); r(); return Math.floor(r() * 3);};
/** Centre de la fenêtre ouverte de Léo (repère local de LieuPont) : x du plan de la façade, y, z. Léo s'y penche : lacet −90, hanches vers x + 0,6, `taille` en avant. */
export const FENETRE_LEO: V3 = (() => {const i = porteLeo() === 1 ? 0 : 1; return [MAISON_LEO[0] - 4.5 - 0.05, 2.97, MAISON_LEO[2] + (-4 + i * 4)] as V3;})();
/** Alcôve de la fenêtre de Léo (v3, 20/12/2026) : une avancée creuse devant la façade (profondeur 2,8), percée d'une vraie fenêtre
 *  (4,3 × 3,2), appui large, volets ouverts, rideaux, chambre peinte au fond. Léo s'y tient DERRIÈRE l'appui, coudes posés dessus
 *  (en v2 la fenêtre était un panneau peint plaqué sur le mur plein : Léo passait à travers). Repère du lieu, axes alignés. */
export const ALCOVE = (() => {
	const XF = MAISON_LEO[0] - 4.5, Z = FENETRE_LEO[2], XO = XF - 2.8, e = 0.25, demi = 2.8, ho = 1.55, hh = 4.75, lo = 2.15, toit = 5.4;
	return {XF, XO, Z, e, demi, ho, hh, lo, toit, appui: {x0: XO - 0.35, x1: XO + e + 0.18, y0: ho - 0.18, y1: ho + 0.05, z0: Z - lo - 0.15, z1: Z + lo + 0.15}, fond: XF - 0.58};
})();
/** Volumes pleins de l'alcôve (contrôle chiffré : outils/controle_pont_p2.ts). */
export const ALCOVE_LEO: {boites: {n: string; mn: number[]; mx: number[]}[]} = (() => {
	const A = ALCOVE, {XO, XF, Z, e, demi, ho, hh, lo, toit} = A;
	return {boites: [
		{n: "mur sous l'appui", mn: [XO, 0, Z - demi], mx: [XO + e, ho, Z + demi]},
		{n: "linteau", mn: [XO, hh, Z - demi], mx: [XO + e, toit, Z + demi]},
		{n: "jambage -", mn: [XO, ho, Z - demi], mx: [XO + e, hh, Z - lo]},
		{n: "jambage +", mn: [XO, ho, Z + lo], mx: [XO + e, hh, Z + demi]},
		{n: "côté -", mn: [XO, 0, Z - demi], mx: [XF, toit, Z - demi + 0.2]},
		{n: "côté +", mn: [XO, 0, Z + demi - 0.2], mx: [XF, toit, Z + demi]},
		{n: "appui", mn: [A.appui.x0, A.appui.y0, A.appui.z0], mx: [A.appui.x1, A.appui.y1, A.appui.z1]},
		{n: "fond", mn: [A.fond, 0, Z - demi], mx: [XF, toit, Z + demi]},
	]};
})();
const AlcoveLeo: React.FC = () => {
	const A = ALCOVE, {XO, XF, Z, e, demi, ho, hh, lo, toit} = A, mur = "#f2dcc0", dedans = "#e8b878", bois = "#6a4428", cadre = "#4a3224";
	const B = (mn: number[], mx: number[], c: string, rug = 0.85) => <Boite p={[(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2]} s={[mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]]} c={c} rug={rug} />;
	return (<group>
		{/* murs extérieurs, percés */}
		{B([XO, 0, Z - demi], [XO + e, ho, Z + demi], mur)}
		{B([XO, hh, Z - demi], [XO + e, toit, Z + demi], mur)}
		{B([XO, ho, Z - demi], [XO + e, hh, Z - lo], mur)}
		{B([XO, ho, Z + lo], [XO + e, hh, Z + demi], mur)}
		{B([XO, 0, Z - demi], [XF, toit, Z - demi + 0.2], mur)}
		{B([XO, 0, Z + demi - 0.2], [XF, toit, Z + demi], mur)}
		{B([XO - 0.3, toit, Z - demi - 0.25], [XF, toit + 0.28, Z + demi + 0.25], "#b85a34", 0.8)}
		{B([XO - 0.1, 0, Z - demi - 0.1], [XO + e, 0.7, Z + demi + 0.1], "#c8b098")}
		{/* dedans : parois chaudes, plafond, plancher, la chambre peinte au fond */}
		{B([XO + e, 0.0, Z - demi + 0.2], [A.fond, 0.6, Z + demi - 0.2], "#8a5a34")}
		{B([XO + e, toit - 0.05, Z - demi + 0.2], [A.fond, toit, Z + demi - 0.2], dedans)}
		{B([XO + e, 0, Z - demi + 0.2], [A.fond, toit, Z - demi + 0.22], dedans)}
		{B([XO + e, 0, Z + demi - 0.22], [A.fond, toit, Z + demi - 0.2], dedans)}
		<mesh position={[A.fond - 0.01, 2.55, Z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2 * demi - 0.4, 5.1]} /><meshBasicMaterial map={texChambre()} toneMapped={false} /></mesh>
		{/* encadrement, appui, volets ouverts, rideaux */}
		{B([XO - 0.08, ho, Z - lo - 0.14], [XO + 0.02, hh + 0.14, Z - lo], cadre)}
		{B([XO - 0.08, ho, Z + lo], [XO + 0.02, hh + 0.14, Z + lo + 0.14], cadre)}
		{B([XO - 0.08, hh, Z - lo - 0.14], [XO + 0.02, hh + 0.14, Z + lo + 0.14], cadre)}
		{B([A.appui.x0, A.appui.y0, A.appui.z0], [A.appui.x1, A.appui.y1, A.appui.z1], bois)}
		{[-1, 1].map((sz) => <Boite key={sz} p={[XO - 0.87 * 0.85, (ho + hh) / 2, Z + sz * (lo + 0.5 * 0.85)]} s={[1.7, hh - ho - 0.1, 0.08]} c="#3a7ab0" r={[0, sz < 0 ? rad(150) : rad(-150), 0]} />)}
		{[-1, 1].map((sz) => <mesh key={sz} position={[XO + e + 0.15, (ho + hh) / 2 + 0.1, Z + sz * (lo - 0.15)]} rotation={[0, 0, sz * 0.05]} castShadow><boxGeometry args={[0.06, hh - ho + 0.1, 0.5]} /><meshStandardMaterial color="#f4ead2" roughness={0.9} /></mesh>)}
		<pointLight position={[XF + 2.15, 3.17, Z]} color="#ffc878" intensity={16} distance={9} decay={2} />
	</group>);
};
/** Dessus du tablier du pont en carton (y) en x (même profil que `PontCarton`, z 32). */
export const yCarton = (x: number) => 0.8 + 0.7 * (1 - (x / 17.5) ** 2);
const FenetreLeo: React.FC = () => {
	const i = porteLeo() === 1 ? 0 : 1, z = MAISON_LEO[2] + (-4 + i * 4), x = MAISON_LEO[0] - 4.5;
	return (<group position={[x - 0.05, 2.97, z]} rotation={[0, -Math.PI / 2, 0]}>
		<Boite p={[0, 0, 0.18]} s={[2.5, 3.0, 0.22]} c="#4a3224" />
		<mesh position={[0, 0, 0.3]}><planeGeometry args={[1.95, 2.5]} /><meshBasicMaterial map={texChambre()} toneMapped={false} /></mesh>
		<Boite p={[0, -1.55, 0.5]} s={[2.9, 0.2, 0.7]} c="#6a4428" />
		{[-1, 1].map((s) => <mesh key={s} position={[s * 1.0, 0.1, 0.34]} rotation={[0, 0, s * 0.12]} castShadow><boxGeometry args={[0.55, 2.7, 0.06]} /><meshStandardMaterial color="#f4ead2" roughness={0.9} /></mesh>)}
		{[-1, 1].map((s) => <Boite key={s} p={[s * 1.55, 0, 0.1]} s={[0.9, 2.7, 0.1]} c="#3a7ab0" r={[0, s * rad(78), 0]} />)}
		<pointLight position={[0, 0.2, -2.2]} color="#ffc878" intensity={16} distance={9} decay={2} />
	</group>);
};

// ================================================================ le champ de fleurs de Lou
const CHAMP = {c: [-100, 260] as [number, number], rangs: 64, pas: 1.6, parRang: 52, esp: 1.25, trou: [0, 26] as [number, number]};
const COUL_CHAMP = ["#d8201e", "#f2a01e", "#e8509a", "#f4f0e4", "#8a3ac8", "#f2d22a", "#d8201e"];
/** Tête de fleur à pétales (5 pétales en coupe, cœur sombre), fusionnée : une seule géométrie à instancier (couleur par instance). */
const geoTete = (() => {
	const parts: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 6; i++) {const g = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45); g.scale(0.2, 0.12, 0.36); g.rotateX(Math.PI / 2); g.translate(0, 0.02, 0.26); g.rotateX(-0.45); g.rotateY((i / 6) * Math.PI * 2); parts.push(g.toNonIndexed());}
	return mergeGeometries(parts)!;
})();
/** Champ de vraies fleurs (même `Fleur` que la p1, givrées) en rangs piqués dans la neige : les `proches` premiers rangs (côté caméra, z croissant) en vraie `Fleur`,
 *  les autres en instances à pétales ; rangs de plus en plus irréguliers au loin ; un trou dans le 2e rang. */
const ChampLou: React.FC<{trou: boolean; proches: number}> = ({trou, proches}) => {
	const {vraies, tiges, tetes, coeurs, bosses} = useMemo(() => {
		const r = alea(909), V: {p: V3; c: string; s: number; ry: number; h: number}[] = [], T: THREE.Matrix4[] = [], H: {m: THREE.Matrix4; c: THREE.Color}[] = [], C: THREE.Matrix4[] = [], B: THREE.Matrix4[] = [];
		const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
		for (let rg = 0; rg < CHAMP.rangs; rg++) {
			const loin = rg / CHAMP.rangs, z0 = CHAMP.c[1] + rg * CHAMP.pas + (rg > 8 ? (r() - 0.5) * loin * 3 : 0), x0 = CHAMP.c[0] - (CHAMP.parRang * CHAMP.esp) / 2;
			B.push(m.clone().compose(new THREE.Vector3(CHAMP.c[0], 0, z0), q.identity(), new THREE.Vector3(CHAMP.parRang * CHAMP.esp * 0.52, 0.2, 0.34)));
			for (let i = 0; i < CHAMP.parRang; i++) {
				if (trou && rg === CHAMP.trou[0] && i === CHAMP.trou[1]) continue;
				if (rg > 12 && r() < loin * 0.25) continue;
				const jit = 0.1 + loin * 0.7, x = x0 + i * CHAMP.esp + (r() - 0.5) * jit, z = z0 + (r() - 0.5) * jit * 0.8, h = 1.0 + r() * 0.35, sc = 0.9 + r() * 0.3, c = COUL_CHAMP[Math.floor(r() * COUL_CHAMP.length)];
				if (rg < proches) V.push({p: [x, 0, z], c, s: sc, ry: r() * 360, h});
				else {
					e.set((r() - 0.5) * 0.2, r() * 6, (r() - 0.5) * 0.2); q.setFromEuler(e);
					T.push(m.clone().compose(new THREE.Vector3(x, h / 2, z), q, new THREE.Vector3(1, h, 1)));
					H.push({m: m.clone().compose(new THREE.Vector3(x, h, z), q, new THREE.Vector3(sc, sc, sc)), c: new THREE.Color(c)});
					C.push(m.clone().compose(new THREE.Vector3(x, h + 0.08 * sc, z), q.identity(), new THREE.Vector3(0.12 * sc, 0.08 * sc, 0.12 * sc)));
				}
			}
		}
		return {vraies: V, tiges: T, tetes: H, coeurs: C, bosses: B};
	}, [trou, proches]);
	const iT = React.useRef<THREE.InstancedMesh>(null), iH = React.useRef<THREE.InstancedMesh>(null), iB = React.useRef<THREE.InstancedMesh>(null), iC = React.useRef<THREE.InstancedMesh>(null);
	React.useLayoutEffect(() => {
		tiges.forEach((m, i) => iT.current!.setMatrixAt(i, m)); tetes.forEach((t, i) => {iH.current!.setMatrixAt(i, t.m); iH.current!.setColorAt(i, t.c);}); coeurs.forEach((m, i) => iC.current!.setMatrixAt(i, m)); bosses.forEach((m, i) => iB.current!.setMatrixAt(i, m));
		for (const o of [iT, iH, iB, iC]) o.current!.instanceMatrix.needsUpdate = true; if (iH.current!.instanceColor) iH.current!.instanceColor.needsUpdate = true;
	}, [tiges, tetes, coeurs, bosses]);
	return (<group>
		<instancedMesh ref={iB} args={[undefined, undefined, bosses.length]} receiveShadow><sphereGeometry args={[1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#eef2f8" roughness={0.9} /></instancedMesh>
		<instancedMesh ref={iT} args={[undefined, undefined, tiges.length]} castShadow><cylinderGeometry args={[0.035, 0.045, 1, 5]} /><meshStandardMaterial color="#3a7a2a" roughness={0.7} /></instancedMesh>
		<instancedMesh ref={iH} args={[geoTete, undefined, tetes.length]} castShadow><meshStandardMaterial roughness={0.55} side={THREE.DoubleSide} emissiveIntensity={0.05} /></instancedMesh>
		<instancedMesh ref={iC} args={[undefined, undefined, coeurs.length]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#1c1410" roughness={0.6} /></instancedMesh>
		{trou && <mesh position={[CHAMP.c[0] + (CHAMP.trou[1] - CHAMP.parRang / 2) * CHAMP.esp, 0.215, CHAMP.c[1] + CHAMP.trou[0] * CHAMP.pas]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.55, 16]} /><meshStandardMaterial color="#232a3a" roughness={1} /></mesh>}
		{vraies.map((f, i) => <Fleur key={i} p={f.p} c={f.c} h={f.h} s={f.s} ry={f.ry} givre={0.6} />)}
	</group>);
};

// ================================================================ le vieux pont de pierre dans la brume
const halo = () => toile("p2-halo-pt", 64, 64, (g) => {const d = g.createRadialGradient(32, 32, 1, 32, 32, 30); d.addColorStop(0, "rgba(255,222,150,1)"); d.addColorStop(0.25, "rgba(255,190,100,0.5)"); d.addColorStop(1, "rgba(255,160,70,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);});
/** Profil du dos d'âne (une arche) : tablier, dessous évidé ; les deux bouts finissent en blocs cassés (pas de rive). */
const profilPont = (hl: number, haut: number) => {
	const top = (x: number) => 0.9 + haut * (1 - (x / hl) ** 2), s = new THREE.Shape(), N = 16;
	s.moveTo(-hl, -0.7); for (let i = 0; i <= N; i++) {const x = -hl + (2 * hl * i) / N; s.lineTo(x, top(x));} s.lineTo(hl, -0.7);
	for (let i = 0; i <= N; i++) {const a = Math.PI * (i / N), x = hl * 0.66 * Math.cos(a); s.lineTo(x, -0.7 + 0.5 + 2.3 * Math.sin(a));}
	const g = new THREE.ExtrudeGeometry(s, {depth: 4.4, bevelEnabled: false, curveSegments: 4}); g.translate(0, 0, -2.2); return {g: g.toNonIndexed(), top};
};
/** Vieux pont de pierre moussue, plus court que la rivière (±7,6 pour des rives à ±15) : deux bouts cassés, blocs qui pendent, brume, lanterne au petit halo. */
const VieuxPont: React.FC<{z: number}> = ({z}) => {
	const hl = 7.6, {g, top} = useMemo(() => profilPont(hl, 2.4), []);
	const pierre = matUni("#8e8c7a", 0.95), mousse = matUni("#566e36", 0.95), sombre = matUni("#66665a", 0.95), clair = matUni("#a8a692", 0.95);
	const blocs = useMemo(() => {const r = alea(808), L: {p: V3; s: V3; r: V3; m: number}[] = [];
		for (const c of [-1, 1]) {
			for (let i = 0; i < 4; i++) L.push({p: [c * (hl + 0.2 + r() * 0.9), 0.1 + r() * 1.4, (r() - 0.5) * 3.6], s: [0.7 + r() * 0.7, 0.6 + r() * 0.6, 0.7 + r() * 0.8], r: [r(), r(), r()], m: i % 3}); // éboulis du bord
			for (let i = 0; i < 3; i++) L.push({p: [c * (hl - 0.3 - r() * 0.8), -0.9 - r() * 0.9, (r() - 0.5) * 3.4], s: [0.5 + r() * 0.4, 0.5 + r() * 0.5, 0.5 + r() * 0.4], r: [r() * 0.6, r(), r() * 0.6], m: 1}); // blocs qui pendent
		}
		return L;}, []);
	const garde = useMemo(() => {const out: {x: number; y: number; a: number}[] = []; const n = 8, L = (2 * hl - 1) / n; for (let i = 0; i < n; i++) {const x0 = -hl + 0.5 + i * L, x1 = x0 + L, xm = (x0 + x1) / 2; out.push({x: xm, y: top(xm) + 0.4, a: Math.atan2(top(x1) - top(x0), L)});} return out;}, []);
	const mats = [pierre, sombre, mousse];
	return (<group position={[0, 0, z]}>
		<mesh geometry={g} material={pierre} castShadow receiveShadow />
		{/* coussin de mousse sur le dos du pont */}
		<mesh position={[0, top(0) + 0.02, 0]} material={mousse} scale={[3.4, 0.16, 2.0]}><sphereGeometry args={[1, 12, 6]} /></mesh>
		{garde.map((q, i) => [-1, 1].map((s) => (i === 1 && s === 1) || (i === 6 && s === -1) ? null : <mesh key={`${i}${s}`} position={[q.x, q.y, s * 2.0]} rotation={[0, 0, q.a]} material={i % 4 === 2 ? mousse : i % 2 ? sombre : clair} castShadow><boxGeometry args={[((2 * hl - 1) / 8) * 1.02, 0.8, 0.5]} /></mesh>))}
		{blocs.map((b, i) => <mesh key={i} position={b.p} rotation={b.r} material={mats[b.m]} scale={b.s} castShadow><dodecahedronGeometry args={[0.5, 0]} /></mesh>)}
		{/* lanterne : un point chaud, petit halo */}
		<Boite p={[-1.8, top(-1.8) + 1.5, 2.0]} s={[0.14, 2.8, 0.14]} c="#2a2a30" />
		<mesh position={[-1.8, top(-1.8) + 3.0, 2.0]} material={new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 1.8, 0.8), toneMapped: false, fog: false})}><sphereGeometry args={[0.2, 10, 8]} /></mesh>
		<sprite position={[-1.8, top(-1.8) + 3.0, 2.0]} scale={[2.2, 2.2, 1]}><spriteMaterial map={halo()} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} /></sprite>
		<pointLight position={[-1.8, top(-1.8) + 3.0, 2.0]} color="#ffc070" intensity={18} distance={14} decay={2} />
		{/* brume autour du pont et de ses bouts */}
		{[[-9.5, 0.6, -1], [9.5, 0.5, 1], [-3, 1.2, 3], [4, 0.2, -3], [0, 3.5, 0], [-12, 2.0, 2], [12, 1.8, -2]].slice(0, 0).map(([x, y, zz], i) => <mesh key={i} position={[x, y, zz]} rotation={[-Math.PI / 2, 0, i]}><planeGeometry args={[16 + (i % 3) * 3, 7]} /><meshBasicMaterial color="#dfe4ea" transparent opacity={0.34} depthWrite={false} fog={false} /></mesh>)}
	</group>);
};

// ================================================================ la rive été au loin (maisons basses et palmiers, z 160-600)
const EteLoin: React.FC = () => {
	const lot = useMemo(() => {
		const r = alea(2323), l = new Lot(), pastel = ["#f4c8b0", "#f6e2a8", "#b8dcd8", "#f2d0d8", "#d8e8b8", "#fbefd8"];
		for (let z = 170; z < 640; z += 9 + r() * 8) for (const x0 of [36, 60]) {
			const w = 8 + r() * 5, d = 7 + r() * 3, h = 5 + r() * 1.5, x = x0 + (r() - 0.5) * 6;
			l.box(matUni(pastel[Math.floor(r() * 6)], 0.9), [x, h / 2, z], [d, h, w]);
			l.add(matUni(r() < 0.5 ? "#c86a3a" : "#b85a34", 0.85), new THREE.ConeGeometry(1, 1, 4), [x, h + 1.0, z], [0, Math.PI / 4, 0], [Math.max(d, w) * 0.78, 2.0, Math.max(d, w) * 0.78]);
		}
		return l.fusion();
	}, []);
	const palmes = useMemo(() => {const r = alea(2424); return Array.from({length: 40}, (_, i) => ({p: [24 + r() * 8, 0, 165 + i * 11 + r() * 6] as V3, seed: 20 + (i % 30), s: 0.9 + r() * 0.4}));}, []);
	return (<><Maillages lot={lot} />{palmes.map((q, i) => <Palmier key={i} p={q.p} seed={q.seed} s={q.s} ry={q.seed} />)}</>);
};

// ================================================================ assemblage
export const DecorsPontP2: React.FC<PropsPontP2 & {t?: number}> = ({t = 0, luciolesPlus = false, halosPont = false, pontBancal = 0, pontsVille = 0, pontCarton = false, fenetreLeo = false, champLou = false, trou = false, champPres = 5, vieuxPont = false, eteLoin = false, vieuxZ = 170, sansPontsDetail = false}) => (<>
	{pontBancal > 0 && <PontBancal k={pontBancal} />}
	{pontsVille > 0 && <Ponts k={pontsVille} />}
	{pontsVille > 0 && !sansPontsDetail && <><PontBaguettes z={22} /><PontPayant z={-30} /></>}
	{pontCarton && <PontCarton z={32} />}
	{fenetreLeo && <AlcoveLeo />}
	{champLou && <ChampLou trou={trou} proches={champPres} />}
	{vieuxPont && <VieuxPont z={vieuxZ} />}
	{eteLoin && <EteLoin />}
	{halosPont && [-2.95, 2.95].map((z) => <Halo key={z} p={[0, 8.3, z]} c="#ffb860" s={8} o={0.6} />)}
	{luciolesPlus && <Lucioles t={t} boite={[2, 40, 0.5, 6, -60, 90]} n={500} taille={0.36} />}
</>);
void nuance;
