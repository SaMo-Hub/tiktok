// Accessoires de « La boule à neige » v3 (v06, ville-absurde, 18/12/2026). Deux échelles, précisées sur chaque composant :
//  - VILLE (dans les `children` de LieuBoule, Léo = 5,2) : `PagesCharbon`, `Pouf` (nuage de charbon ou de suie), `CadeauBoite`,
//    `GuirlandeFissure`, `ConvoiNoel` + `etatConvoi` (le traîneau plonge par la fissure et descend en spirale), `TRAINEAU_PLACE` ;
//  - SALON (repère local de LieuBoule, `cm()`, ou un objet tenu par un géant) : `Croquette` (aussi posée sur la place : plus haute
//    que la mairie), `LaitBiscuits`, `TubeColle`, `Loupe` (objet de main d'un Perso4, agrandi avec lui), `FeuilleMot` / `FeuilleFille`
//    (« Le 24, je vous mets sous le sapin. », même mécanique que `FeuilleVivants`), `posPNCheminee(k)` (bottes qui descendent dans
//    la cheminée : le Père Noël géant posé dans le conduit), `PINCE_DOIGTS` (MainEnfant qui pince la lettre), `LettrePliee`.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Perso4, Tenue4, mat4} from "./Perso4";
import {alea, toile} from "./Tex4";
import {BOULE, cm} from "./LieuBoule";
import {GEANT, PERE_NOEL} from "./PersosBoule";
import {Echarpe, Ceinture} from "./AccessoiresBouleP1";
import {Renne, TraineauNoel, SIEGE_TRAINEAU, COLLIER_RENNE, RENES_TRAINEAU, Rene} from "../../../../bibliotheque/three/objets/TraineauNoel";
import {Etincelles} from "../../../../bibliotheque/three/effets/Etincelles";
import {pose} from "./Poses4";

const rad = THREE.MathUtils.degToRad;
const sm = (a: number, b: number, x: number) => {const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k);};
const cache = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cache.get(k) as T | undefined; if (!m) {m = f(); cache.set(k, m);} return m;};
const matTex = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, rug = 0.85, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
	memoM(`bv3-${cle}`, () => new THREE.MeshStandardMaterial({map: toile(`bv3-${cle}`, w, h, dessin), roughness: rug, ...o}));
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};

// ================================================================ VILLE : trois pages en charbon, nuage noir
/** Une page de charbon : plaque de houille à bords cassés, format A4 de la ville (2,4 × 3,4), surface à facettes, éclats brillants. */
const geoPageCharbon = (graine: number) => memoG("page-charbon-" + graine, () => {
	const r = alea(graine * 17 + 3), s = new THREE.Shape(), W = 1.2, H = 1.7, n = 9;
	const bord: [number, number][] = [];
	for (let i = 0; i < n; i++) bord.push([-W + (2 * W * i) / n, -H + (r() - 0.5) * 0.14]);
	for (let i = 0; i < n; i++) bord.push([W + (r() - 0.5) * 0.14, -H + (2 * H * i) / n]);
	for (let i = 0; i < n; i++) bord.push([W - (2 * W * i) / n, H + (r() - 0.5) * 0.14 - (i === 1 ? 0.28 : 0)]);
	for (let i = 0; i < n; i++) bord.push([-W + (r() - 0.5) * 0.14, H - (2 * H * i) / n]);
	bord.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.18, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1, curveSegments: 2});
	const q = g.getAttribute("position");
	for (let i = 0; i < q.count; i++) {const x = q.getX(i), y = q.getY(i); q.setZ(i, q.getZ(i) + 0.05 * Math.sin(x * 5 + graine) * Math.cos(y * 4));}
	const ng = g.toNonIndexed(); ng.computeVertexNormals(); ng.rotateX(-Math.PI / 2); return ng;
});
const matCharbon = () => memoM("charbon", () => new THREE.MeshStandardMaterial({color: "#161416", roughness: 0.35, metalness: 0.25, flatShading: true,
	map: toile("bv3-charbon", 256, 256, (g) => {g.fillStyle = "#1c1a1e"; g.fillRect(0, 0, 256, 256); const r = alea(41); for (let i = 0; i < 600; i++) {g.fillStyle = r() < 0.12 ? "rgba(150,150,170,0.5)" : "rgba(0,0,0,0.4)"; g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);}})}));
/** Trois pages en charbon (le cadeau du maire), posées en éventail ou tenues : `p`, `ry`, `s`, `eventail` 0…1 (empilées → en éventail),
 *  `debout` = tenues verticalement devant soi (le maire les montre). Échelle de la ville. */
export const PagesCharbon: React.FC<{p?: V3; ry?: number; s?: number; eventail?: number; debout?: boolean}> = ({p = [0, 0, 0], ry = 0, s = 1, eventail = 1, debout = false}) => (
	<group position={p} rotation={[debout ? rad(90) : 0, rad(ry), 0]} scale={s}>
		{[0, 1, 2].map((i) => <mesh key={i} geometry={geoPageCharbon(i + 1)} material={matCharbon()} position={[(i - 1) * 0.9 * eventail, 0.12 + i * 0.26, (i - 1) * 0.25 * eventail]} rotation={[0, rad((i - 1) * 18 * eventail), 0]} castShadow receiveShadow />)}
	</group>
);
const geoBoule = memoG("pouf-ico", () => new THREE.IcosahedronGeometry(1, 1));
/** Nuage qui fait « pouf » (charbon, suie) : boules low-poly sombres qui gonflent, montent et s'effacent ; `age` en s depuis le pouf
 *  (−∞…0 : rien), `s` = rayon final, `c` couleur, `n` boules, `duree`. Échelle libre (ville : s ≈ 3 ; salon : s ≈ 600). */
export const Pouf: React.FC<{p?: V3; age: number; s?: number; c?: string; n?: number; duree?: number; graine?: number}> = ({p = [0, 0, 0], age, s = 3, c = "#26222a", n = 16, duree = 1.8, graine = 5}) => {
	const mats = useMemo(() => Array.from({length: 4}, (_, i) => new THREE.MeshStandardMaterial({color: new THREE.Color(c).multiplyScalar(0.8 + i * 0.15), roughness: 1, flatShading: true, transparent: true, depthWrite: false})), [c]);
	if (age < 0 || age > duree) return null;
	const r = alea(graine * 7 + 1), u = age / duree;
	return (<group position={p}>{Array.from({length: n}, (_, i) => {
		const a = r() * Math.PI * 2, e = (r() - 0.3) * 1.2, v = 0.5 + r() * 0.6, rr = (0.35 + r() * 0.4) * s;
		const k = 1 - Math.exp(-u * 5), d = s * v * k;
		const m = mats[i % 4]; m.opacity = Math.min(1, (1 - u) * 1.6) * 0.92;
		return <mesh key={i} geometry={geoBoule} material={m} position={[Math.cos(a) * d, e * d * 0.7 + u * s * 0.6, Math.sin(a) * d]} scale={rr * (0.4 + 0.6 * k)} rotation={[a, e, 0]} />;
	})}</group>);
};

// ================================================================ VILLE : cadeaux
/** Boîte de cadeau (ville) : papier `c1` à motif, ruban `c2`, couvercle qui saute (`ouvert` 0…1 : soulevé, basculé, posé à côté),
 *  papier déchiré (`dechire` 0…1 : le papier s'ouvre en lambeaux), contenu `children` posé au fond (monte avec `sort` 0…1, unités). */
export const CadeauBoite: React.FC<{p?: V3; ry?: number; s?: number; w?: number; h?: number; d?: number; c1?: string; c2?: string; ouvert?: number; sort?: number; children?: React.ReactNode}> = ({p = [0, 0, 0], ry = 0, s = 1, w = 2.2, h = 1.2, d = 1.6, c1 = "#c8202a", c2 = "#f0c445", ouvert = 0, sort = 0, children}) => {
	const papier = matTex(`papier-${c1}`, 256, 256, (g) => {g.fillStyle = c1; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(255,255,255,0.75)"; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {const px = x * 64 + 32 + (y % 2) * 32, py = y * 64 + 32; g.beginPath(); for (let i = 0; i < 10; i++) {const b = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 6 : 14; g.lineTo(px + Math.cos(b) * rr, py + Math.sin(b) * rr);} g.closePath(); g.fill();}}, 0.6);
	const ruban = mat4(c2, 0.35, 0.3), fond = mat4("#f4efe4", 0.9);
	const k1 = sm(0, 0.4, ouvert), k2 = sm(0.4, 1, ouvert);
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		{/* boîte : quatre parois + fond (ouverte en haut) */}
		<mesh material={fond} position={[0, 0.04, 0]}><boxGeometry args={[w - 0.04, 0.08, d - 0.04]} /></mesh>
		{([[0, d / 2, w, 0], [0, -d / 2, w, 0], [w / 2, 0, d, 90], [-w / 2, 0, d, 90]] as [number, number, number, number][]).map(([x, z, l, a], i) =>
			<mesh key={i} material={papier} position={[x, h / 2, z]} rotation={[0, rad(a), 0]} castShadow receiveShadow><boxGeometry args={[l, h, 0.06]} /></mesh>)}
		<mesh material={ruban} position={[0, h / 2, d / 2 + 0.035]}><boxGeometry args={[0.3, h, 0.02]} /></mesh>
		<mesh material={ruban} position={[w / 2 + 0.035, h / 2, 0]}><boxGeometry args={[0.02, h, 0.3]} /></mesh>
		{/* couvercle : monte, bascule, retombe à côté */}
		<group position={[w * 0.9 * k2, h + 0.15 + 1.4 * Math.sin(Math.PI * k1) * (1 - k2) + (0.5 - h - 0.15) * k2 * 0 , 0]} rotation={[0, 0, rad(-70 * k1 - 40 * k2)]}>
			<mesh material={papier} castShadow><boxGeometry args={[w + 0.14, 0.3, d + 0.14]} /></mesh>
			<mesh material={ruban} position={[0, 0.02, 0]}><boxGeometry args={[0.32, 0.34, d + 0.16]} /></mesh>
			<mesh material={ruban} position={[0, 0.02, 0]}><boxGeometry args={[w + 0.16, 0.34, 0.32]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={ruban} position={[k * 0.28, 0.32, 0]} rotation={[0, 0, k * rad(-35)]} scale={[0.42, 0.2, 0.22]}><torusGeometry args={[0.7, 0.3, 8, 16]} /></mesh>)}
		</group>
		<group position={[0, 0.1 + sort, 0]}>{children}</group>
	</group>);
};
/** Écharpe pliée dans sa boîte (cadeau de maman) : l'écharpe rayée vert et rouge (`Echarpe` de la partie 1) ; `sort` la fait monter. */
export const CadeauEcharpe: React.FC<{p?: V3; ry?: number; ouvert?: number; sort?: number}> = ({p, ry, ouvert = 0, sort = 0}) => (
	<CadeauBoite p={p} ry={ry} ouvert={ouvert} sort={sort * 1.6} c1="#2a7a4a" c2="#f4efe4">
		<group position={[0, 0.2, 0]} rotation={[rad(90), 0, rad(90)]}><Echarpe p={[0, 0.9, 0]} l={1.8} /></group>
		<group position={[0.3, 0.35, 0]} rotation={[rad(90), 0, rad(90)]}><Echarpe p={[0, 0.9, 0]} l={1.8} /></group>
	</CadeauBoite>
);
/** Ceinture enroulée dans sa boîte (le cadeau de Léo). La ceinture dépliée, tenue ou jetée : `Ceinture` de la partie 1. */
export const CadeauCeinture: React.FC<{p?: V3; ry?: number; ouvert?: number; sort?: number}> = ({p, ry, ouvert = 0, sort = 0}) => (
	<CadeauBoite p={p} ry={ry} ouvert={ouvert} sort={sort * 1.2} w={1.8} h={0.7} d={1.8} c1="#2a4ab0" c2="#e8e4dc">
		<mesh material={mat4("#16161a", 0.6)} position={[0, 0.16, 0]} rotation={[rad(90), 0, 0]}><torusGeometry args={[0.55, 0.13, 6, 28]} /></mesh>
		<mesh material={mat4("#d8dce4", 0.3, 0.9)} position={[0.55, 0.2, 0]}><boxGeometry args={[0.18, 0.1, 0.32]} /></mesh>
	</CadeauBoite>
);
export {Ceinture};

// ================================================================ VILLE : guirlande autour de la fissure (dernier plan)
const COUL_AMPOULES = ["#ff4a4a", "#4ad86a", "#ffd04a", "#4a8aff", "#ff8ad8"];
/** Guirlande minuscule autour de la fissure, posée sur le dessus du verre (dehors), vue de dedans à travers lui : fil vert, 22 ampoules
 *  qui clignotent doucement ; `k` 0…1 (allumée), `t` (s). Échelle de la ville (rayon ~2,6 × 1,3 autour de la fente). */
export const GuirlandeFissure: React.FC<{t: number; k?: number; n?: number}> = ({t, k = 1, n = 22}) => {
	const C = BOULE.C, R = BOULE.R;
	const sur = (x: number, z: number, d: number): V3 => [x, C[1] + Math.sqrt(R * R - x * x - z * z) + d, z];
	const fil = useMemo(() => {
		const pts: THREE.Vector3[] = [];
		for (let i = 0; i <= 80; i++) {const a = (i / 80) * Math.PI * 2, x = Math.cos(a) * 2.7, z = Math.sin(a) * 1.35 + Math.sin(a * 6) * 0.08; pts.push(new THREE.Vector3(...sur(x, z, 0.12 + 0.05 * Math.sin(a * 11))));}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.035, 5, true);
	}, []);
	const mats = useMemo(() => COUL_AMPOULES.map((c) => new THREE.MeshBasicMaterial({color: c, toneMapped: false})), []);
	return (<group>
		<mesh geometry={fil} material={mat4("#1e5a2a", 0.6)} />
		{Array.from({length: n}, (_, i) => {
			const a = (i / n) * Math.PI * 2, P = sur(Math.cos(a) * 2.7, Math.sin(a) * 1.35, 0.2), j = i % COUL_AMPOULES.length;
			const on = k * (0.65 + 0.35 * Math.sin(t * 2.2 + i * 1.3));
			const m = mats[j]; m.color.set(COUL_AMPOULES[j]).multiplyScalar(0.4 + 2.6 * on);
			return <mesh key={i} material={m} position={P} scale={[0.11, 0.15, 0.11]}><sphereGeometry args={[1, 10, 8]} /></mesh>;
		})}
	</group>);
};

// ================================================================ VILLE : le convoi qui plonge par la fissure et descend en spirale
/** Trajet de la tête du convoi (repère de la ville) : arrive de dehors en piqué, passe la fente du sommet à la verticale (y 165), puis
 *  descend en spirale (2,25 tours) autour de la place et se pose devant le sapin. */
const TRAJET = (() => {
	const pts: THREE.Vector3[] = [new THREE.Vector3(-70, 236, 26), new THREE.Vector3(-34, 214, 10), new THREE.Vector3(-10, 190, 2), new THREE.Vector3(-1.2, 174, 0),
		new THREE.Vector3(0, 166, 0), new THREE.Vector3(0, 158, 0), new THREE.Vector3(0.4, 148, 0)];
	const tours = 2.25, N = 60;
	for (let i = 1; i <= N; i++) {
		const u = i / N, a = Math.PI + u * tours * Math.PI * 2, r = 6 + 28 * Math.sqrt(u), y = 148 - 136 * (1 - (1 - u) ** 1.25);
		pts.push(new THREE.Vector3(Math.cos(a) * r, y, 8 + Math.sin(a) * r));
	}
	pts.push(new THREE.Vector3(-22, 4, 30), new THREE.Vector3(-14, 0.2, 32), new THREE.Vector3(-4, 0, 30));
	const c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
	(c as THREE.CatmullRomCurve3 & {arcLengthDivisions: number}).arcLengthDivisions = 2000;
	const L = c.getLength();
	// abscisse de la fente
	let sF = 0; for (let i = 0; i <= 400; i++) {const p = c.getPointAt(i / 400); if (p.y <= BOULE.sommet[1]) {sF = (i / 400) * L; break;}}
	return {c, L, sF};
})();
/** Échelle du convoi le long du trajet : `fin` (0,3) jusqu'à la fente, puis il regrandit jusqu'à 1 (taille de la ville). */
const echelleTrajet = (s: number, fin = 0.3) => fin + (1 - fin) * sm(TRAJET.sF + 4, TRAJET.sF + 0.32 * (TRAJET.L - TRAJET.sF), s);
/** Position, orientation, échelle et pincement d'un point du trajet (abscisse s en unités). */
const surTrajet = (s: number) => {
	const u = Math.max(0, Math.min(1, s / TRAJET.L)), p = TRAJET.c.getPointAt(u), tg = TRAJET.c.getTangentAt(u).normalize();
	// haut : +y, qui bascule vers +x (le cap d'arrivée) quand le convoi pique à la verticale (continu)
	const v = Math.min(1, Math.abs(tg.y));
	const ref = new THREE.Vector3(0, 1, 0).multiplyScalar(1 - v * v).add(new THREE.Vector3(1, 0, 0).multiplyScalar(v * v)).normalize();
	const x = ref.clone().cross(tg).normalize(), y = tg.clone().cross(x).normalize();
	const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, tg));
	const sc = echelleTrajet(s);
	const dy = Math.abs(p.y - BOULE.sommet[1]), pince = Math.abs(p.x) < 4 && Math.abs(p.z) < 3 ? Math.max(0, 1 - dy / (3.2 * sc)) : 0;
	return {p: p.toArray() as V3, q, sc, pince};
};
/** Distance entre éléments du convoi (rennes en file, puis le traîneau), à l'échelle 1. */
const ECART_CONVOI = 4.6;
export type EtatConvoi = {elements: {p: V3; q: THREE.Quaternion; sc: number; pince: number}[]; tete: V3; queue: V3; sFente: number};
/** État du convoi à l'avancement `k` 0…1 (k = 0 : la tête au départ, dehors ; ~0,12 : la tête passe la fente ; 1 : posé). `n` rennes. */
export const etatConvoi = (k: number, n = 4): EtatConvoi => {
	const els = [];
	let s = Math.max(0, Math.min(1, k)) * TRAJET.L + (n + 0.5) * ECART_CONVOI * 0.3;
	for (let i = 0; i <= n; i++) {
		const e = surTrajet(Math.min(TRAJET.L, s));
		els.push(e);
		s -= ECART_CONVOI * (i === n - 1 ? 1.5 : 1) * e.sc;
	}
	return {elements: els, tete: els[0].p, queue: els[n].p, sFente: TRAJET.sF / TRAJET.L};
};
/** Avancement `k` auquel l'élément `i` du convoi (0 = renne de tête, n = traîneau) passe la fente. */
export const kFente = (i: number, n = 4) => Math.max(0, (TRAJET.sF - (n + 0.5) * ECART_CONVOI * 0.3 + (i + (i >= n ? 0.5 : 0)) * ECART_CONVOI * 0.3) / TRAJET.L);
/** Avancement auquel la tête du convoi est au point le plus bas de la spirale (k ≈ 0,9) et longueur du trajet (unités). */
export const TRAJET_CONVOI = {L: TRAJET.L, sFente: TRAJET.sF};
/** Le convoi (rennes en file + traîneau avec le Père Noël assis) le long du trajet : `k` avancement 0…1, `t` (s), `pn` = tenue du
 *  Père Noël assis (null = traîneau vide), `etincelles` = traînée dorée derrière le traîneau. Échelle de la ville (`children` de
 *  LieuBoule). Dans la fente, chaque élément s'aplatit sur la largeur et s'étire (gag), puis reprend sa forme. */
export const ConvoiNoel: React.FC<{k: number; t: number; n?: number; pn?: Tenue4 | null; etincelles?: boolean}> = ({k, t, n = 4, pn = PERE_NOEL, etincelles = true}) => {
	const E = etatConvoi(k, n), tr = E.elements[n];
	const colliers = E.elements.slice(0, n).map((e) => new THREE.Vector3(...COLLIER_RENNE).multiplyScalar(e.sc).applyQuaternion(e.q).add(new THREE.Vector3(...e.p)).toArray() as V3);
	const avantTr = new THREE.Vector3(0, RENES_TRAINEAU[0][1], RENES_TRAINEAU[0][2]).multiplyScalar(tr.sc).applyQuaternion(tr.q).add(new THREE.Vector3(...tr.p)).toArray() as V3;
	const El: React.FC<{e: EtatConvoi["elements"][number]; children: React.ReactNode}> = ({e, children}) => (
		<group position={e.p} quaternion={e.q}><group scale={[e.sc * (1 - 0.72 * e.pince), e.sc * (1 + 0.15 * e.pince), e.sc * (1 + 0.6 * e.pince)]}>{children}</group></group>);
	return (<group>
		{E.elements.slice(0, n).map((e, i) => <El key={i} e={e}><Renne p={[0, -1.6, 0]} t={t} galop={1} graine={i} /></El>)}
		<El e={tr}>
			<TraineauNoel p={[0, -1.6, -3]} />
			{pn && <Perso4 nom="pnTraineau" pos={[SIEGE_TRAINEAU[0], SIEGE_TRAINEAU[1] - 1.6 - 1.5 * (pn.taille ?? 1), SIEGE_TRAINEAU[2] - 3]} lacet={0} t={t} ampl={0.3} {...pn} a={{...pose("assis", t), brasD: [54, 8, 40, 0, 0], brasG: [54, 8, 40, 0, 0]}} expr="joie" ouverts />}
		</El>
		{/* rênes : du traîneau au premier renne, puis de renne en renne */}
		{colliers.map((c, i) => <Rene key={i} a={i === n - 1 ? avantTr : colliers[i + 1]} b={c} mou={0.1 * E.elements[i].sc} r={0.04 * E.elements[i].sc} />)}
		{etincelles && <Etincelles p={tr.p} age={(t % 1.6)} mode="pluie" n={60} rayon={2 * tr.sc} haut={2.5 * tr.sc} taille={0.35 * tr.sc} force={2.4} graine={Math.floor(t / 1.6)} duree={1.6} />}
	</group>);
};
/** Traîneau posé sur la place, devant le sapin (avant vers +x) : pour la distribution (24c-28). Le Père Noël descend à sa gauche. */
export const TRAINEAU_PLACE = {p: [-6, 0, 22] as V3, ry: 90, pnDescend: [-6, 0, 26.5] as V3};

// ================================================================ SALON : la croquette, le lait et les biscuits, le tube de colle
/** Croquette de chien (salon) : palet brun de 2,4 cm (1 cm d'épaisseur) à bords arrondis, surface grumeleuse et poreuse. Repère :
 *  centre, posée à plat (axe y). `s` = unités par cm (défaut BOULE.ECH). `debout` = posée sur la tranche (roulée jusqu'à la place :
 *  ~43 unités de haut, la mairie en fait ~22). Sur la place : `<Croquette p={[x, 21.6, z]} debout />`. */
export const Croquette: React.FC<{p?: V3; r?: V3; s?: number; debout?: boolean}> = ({p = [0, 0, 0], r = [0, 0, 0], s = BOULE.ECH, debout = false}) => {
	const geo = useMemo(() => memoG("croquette", () => {
		const g = new THREE.SphereGeometry(1, 96, 48), q = g.getAttribute("position"), al = alea(77);
		const bosses = Array.from({length: 70}, () => [al() * 2 - 1, al() * 2 - 1, al() * 2 - 1, 0.04 + al() * 0.08, al() < 0.4 ? -1 : 1]);
		for (let i = 0; i < q.count; i++) {
			const x = q.getX(i), y = q.getY(i), z = q.getZ(i), f = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
			// disque épais (rayon 1 cm, épaisseur 0,75) à bords ronds, léger creux au centre
			let X = f(x, 0.62), Y = f(y, 0.6) * 0.42, Z = f(z, 0.62);
			const rr = Math.hypot(X, Z); Y -= Math.sign(Y) * 0.06 * Math.exp(-rr * rr * 6);
			let d = 1;
			for (const [bx, by, bz, a, sg] of bosses) {const dd = (x - bx) ** 2 + (y - by) ** 2 + (z - bz) ** 2; d += sg * a * 0.5 * Math.exp(-dd * 60);}
			d += 0.02 * Math.sin(x * 23 + z * 17) * Math.cos(y * 19);
			X *= d; Y *= d; Z *= d;
			q.setXYZ(i, X, Y, Z);
			// UV planes (vue de dessus) : pas de pincement de texture au centre des faces
			g.getAttribute("uv").setXY(i, 0.5 + X * 0.45, 0.5 + Z * 0.45 + Y * 0.3);
		}
		g.computeVertexNormals(); return g;
	}), []);
	const m = matTex("croquette", 512, 512, (g) => {
		g.fillStyle = "#8a5428"; g.fillRect(0, 0, 512, 512); const r = alea(78);
		for (let i = 0; i < 2600; i++) {g.fillStyle = r() < 0.5 ? `rgba(60,30,12,${0.2 + r() * 0.3})` : `rgba(190,130,70,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 5, 0, 7); g.fill();}
		for (let i = 0; i < 160; i++) {g.fillStyle = "rgba(40,18,6,0.7)"; g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 4, 0, 7); g.fill();}
	}, 0.8);
	return (<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={s * 1.2}>
		<mesh geometry={geo} material={m} rotation={debout ? [rad(90), 0, 0] : [0, 0, 0]} castShadow receiveShadow />
	</group>);
};
/** Verre de lait et assiette de biscuits (salon, au pied du sapin) : `p` = point du plancher (cm() en y 0), `bu` 0…1 (verre vidé),
 *  `mange` (nombre de biscuits mangés, 0…3 ; le dernier garde une morsure). */
export const LaitBiscuits: React.FC<{p?: V3; ry?: number; bu?: number; mange?: number}> = ({p = cm(-100, 0, 60), ry = 0, bu = 0, mange = 0}) => {
	const E = BOULE.ECH;
	const verre = memoM("verre-lait", () => new THREE.MeshPhysicalMaterial({color: "#ffffff", roughness: 0.05, transmission: 0, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}));
	const lait = mat4("#fbfaf4", 0.35), assiette = mat4("#f4f0e8", 0.25, 0.05), liseré = mat4("#2a5ab0", 0.4);
	const biscuit = matTex("biscuit", 256, 256, (g) => {g.fillStyle = "#c8894a"; g.fillRect(0, 0, 256, 256); const r = alea(9); for (let i = 0; i < 900; i++) {g.fillStyle = `rgba(150,90,40,${r() * 0.4})`; g.fillRect(r() * 256, r() * 256, 2, 2);} for (let i = 0; i < 18; i++) {g.fillStyle = "#3a2010"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 9 + r() * 6, 7 + r() * 5, r() * 3, 0, 7); g.fill();}}, 0.85);
	const hl = 11 * (1 - 0.9 * bu);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<group scale={E}>
			{/* verre (8 cm de diamètre, 14 cm de haut) */}
			<mesh material={verre} position={[0, 7, 0]}><cylinderGeometry args={[4, 3.6, 14, 40, 1, true]} /></mesh>
			<mesh material={verre} position={[0, 0.3, 0]}><cylinderGeometry args={[3.6, 3.6, 0.6, 40]} /></mesh>
			{hl > 0.3 && <mesh material={lait} position={[0, 0.6 + hl / 2, 0]}><cylinderGeometry args={[3.55 + 0.35 * (hl / 14), 3.45, hl, 40]} /></mesh>}
			{/* assiette et trois biscuits */}
			<group position={[13, 0, 2]}>
				<mesh material={assiette} position={[0, 0.5, 0]}><cylinderGeometry args={[10, 7, 1, 48]} /></mesh>
				<mesh material={liseré} position={[0, 1.02, 0]} rotation={[rad(-90), 0, 0]}><ringGeometry args={[8.6, 9.2, 48]} /></mesh>
				{[[-3, 1.4, -2], [3, 1.4, 1], [-0.5, 2.6, 2.5]].slice(0, 3 - Math.min(3, Math.floor(mange))).map(([x, y, z], i) =>
					<mesh key={i} material={biscuit} position={[x, y, z]} rotation={[0, i, 0.05 * i]} castShadow><cylinderGeometry args={[3.6, 3.6, 1, 28]} /></mesh>)}
			</group>
		</group>
	</group>);
};
/** Tube de colle blanche (salon, tenu par la fille : `objetD` d'un Perso4 géant à l'échelle 1/GEANT, ou posé) : corps blanc, étiquette
 *  orange « COLLE », bouchon orange ; `s` = unités par cm (défaut BOULE.ECH ; dans la main d'un géant : `s={1 / 30}`). Axe le long de y,
 *  bouchon vers +y. */
export const TubeColle: React.FC<{p?: V3; r?: V3; s?: number; ouvert?: boolean}> = ({p = [0, 0, 0], r = [0, 0, 0], s = BOULE.ECH, ouvert = false}) => {
	const corps = matTex("tube-colle", 512, 256, (g) => {
		g.fillStyle = "#f4f2ee"; g.fillRect(0, 0, 512, 256);
		g.fillStyle = "#f08a1c"; g.fillRect(0, 60, 512, 136);
		g.fillStyle = "#ffffff"; g.font = "900 76px Outfit, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("COLLE", 256, 128);
		g.fillStyle = "#2a5ab0"; g.fillRect(0, 196, 512, 10);
	}, 0.35);
	return (<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={s}>
		<mesh material={corps} position={[0, 5, 0]} castShadow><cylinderGeometry args={[1.5, 1.5, 10, 32]} /></mesh>
		{/* bout aplati (sertissage) */}
		<mesh material={mat4("#e8e6e0", 0.4)} position={[0, -0.3, 0]} scale={[1.55, 0.6, 0.35]}><boxGeometry args={[2, 1.2, 2]} /></mesh>
		<mesh material={mat4("#f4f2ee", 0.35)} position={[0, 10.4, 0]}><cylinderGeometry args={[0.7, 1.5, 0.8, 24]} /></mesh>
		{!ouvert && <mesh material={mat4("#f08a1c", 0.4)} position={[0, 11.8, 0]} castShadow><cylinderGeometry args={[0.75, 0.9, 2.2, 20]} /></mesh>}
		{ouvert && <mesh material={mat4("#f4f2ee", 0.3)} position={[0, 11.4, 0]}><cylinderGeometry args={[0.18, 0.5, 1.4, 12]} /></mesh>}
	</group>);
};
/** Loupe du Père Noël (objet de main d'un Perso4 : repère du bras, −y le long des doigts) : manche de bois, cerclage d'or, verre. En
 *  unités de personnage (agrandie avec le géant). `tourne` = rotation autour du manche (°). */
export const Loupe: React.FC<{tourne?: number; s?: number}> = ({tourne = 0, s = 1}) => {
	const verre = memoM("verre-loupe", () => new THREE.MeshPhysicalMaterial({color: "#eaf4ff", roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}));
	return (<group rotation={[0, rad(tourne), 0]} scale={s}>
		<mesh material={mat4("#5a3218", 0.5)} position={[0, -0.25, 0]}><cylinderGeometry args={[0.09, 0.11, 0.7, 12]} /></mesh>
		<group position={[0, -0.95, 0]}>
			<mesh material={mat4("#d4aa52", 0.3, 0.85)} rotation={[0, 0, 0]}><torusGeometry args={[0.42, 0.05, 10, 40]} /></mesh>
			<mesh material={verre}><circleGeometry args={[0.42, 40]} /></mesh>
		</group>
	</group>);
};
/** Feuille de cahier tenue : `FeuilleMot` = même dessin et même mécanique que `FeuilleVivants` (recto à l'endroit dehors, verso en
 *  miroir et rétroéclairé dedans), texte libre (`lignes`, 3 au plus). Posée debout sur la commode contre l'avant de la boule. */
const FW = 2048, FH = 1448;
const dessinFeuilleMot = (lignes: string[], verso: boolean) => (g: CanvasRenderingContext2D) => {
	const mm = FW / 297, r = alea(2412 + lignes.join("").length);
	g.fillStyle = verso ? "#f4f2ea" : "#fbfaf3"; g.fillRect(0, 0, FW, FH);
	const a = verso ? 0.35 : 1;
	for (let y = 0, i = 0; y < FH; y += 2 * mm, i++) {g.fillStyle = i % 4 === 0 ? `rgba(120,130,210,${0.8 * a})` : `rgba(170,178,228,${0.6 * a})`; g.fillRect(0, y, FW, i % 4 === 0 ? 2.4 : 1.4);}
	for (let x = 40 * mm; x < FW; x += 8 * mm) {g.fillStyle = `rgba(150,160,220,${0.7 * a})`; g.fillRect(x, 0, 1.6, FH);}
	g.fillStyle = `rgba(226,80,96,${0.9 * a})`; g.fillRect(36 * mm, 0, 3, FH);
	g.globalCompositeOperation = "destination-out";
	g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= FH; y += 18) g.lineTo(10 + r() * 16, y); g.lineTo(0, FH); g.fill();
	for (let y = 60; y < FH; y += 9.2 * mm) {g.beginPath(); g.ellipse(26, y, 10, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(14, y - 6); g.lineTo(0, y - 9); g.lineTo(0, y + 9); g.lineTo(14, y + 6); g.fill();}
	g.globalCompositeOperation = "source-over";
	const taille = lignes.length > 2 ? 150 : 128;
	g.font = `${taille}px "Marker Felt", "Chalkboard SE", "Comic Sans MS", cursive`; g.textBaseline = "alphabetic";
	if (verso) g.filter = "blur(2.5px)";
	const y0 = FH / 2 - ((lignes.length - 1) * taille * 1.22) / 2 + taille * 0.35;
	lignes.forEach((txt, li) => {
		const largeur = [...txt].reduce((s, c) => s + g.measureText(c).width * 1.04, 0);
		let x = (FW - largeur) / 2 + 60 + (li % 2 ? 24 : -16);
		for (const c of txt) {
			const w = g.measureText(c).width, rot = (r() - 0.5) * 0.12, dy = (r() - 0.5) * 12 + Math.sin(x * 0.01) * 5;
			for (const [ox, oy, al] of [[0, 0, 1], [1.5, 1, 0.55]] as [number, number, number][]) {
				g.save(); g.translate(x + w / 2 + ox, y0 + li * taille * 1.22 + dy + oy); g.rotate(rot);
				g.fillStyle = verso ? `rgba(150,20,40,${0.62 * al})` : `rgba(196,24,48,${0.95 * al})`; g.fillText(c, -w / 2, 0); g.restore();
			}
			x += w * 1.04;
		}
	});
	g.filter = "none";
	// un cœur dessiné à la fin
	g.fillStyle = verso ? "rgba(150,20,40,0.5)" : "rgba(196,24,48,0.9)";
	const hx = FW - 300, hy = FH - 220; g.beginPath(); g.moveTo(hx, hy + 40); g.bezierCurveTo(hx - 80, hy - 20, hx - 40, hy - 80, hx, hy - 30); g.bezierCurveTo(hx + 40, hy - 80, hx + 80, hy - 20, hx, hy + 40); g.fill();
};
export type PropsFeuilleMot = {lignes: string[]; retro?: number; ecart?: number; courbe?: number; p?: V3; rx?: number; ry?: number};
export const FeuilleMot: React.FC<PropsFeuilleMot> = ({lignes, retro = 0, ecart = 0, courbe = 330, p, rx = -9, ry = 0}) => {
	const W = 297 * BOULE.ECH / 10, H = 210 * BOULE.ECH / 10, cle = lignes.join("|");
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(W, H, 64, 8), q = g.getAttribute("position");
		for (let i = 0; i < q.count; i++) {const x = q.getX(i); q.setZ(i, -(x * x) / (2 * courbe) + Math.sin(x * 0.02 + q.getY(i) * 0.01) * 1.2);}
		g.computeVertexNormals(); return g;
	}, [W, H, courbe]);
	const recto = useMemo(() => new THREE.MeshStandardMaterial({map: toile(`bv3-feuille-r-${cle}`, FW, FH, dessinFeuilleMot(lignes, false)), roughness: 0.92, side: THREE.FrontSide, transparent: true, alphaTest: 0.5}), [cle]);
	const verso = useMemo(() => new THREE.MeshStandardMaterial({map: toile(`bv3-feuille-v-${cle}`, FW, FH, dessinFeuilleMot(lignes, true)), roughness: 0.92, side: THREE.BackSide, transparent: true, alphaTest: 0.5, emissive: "#ffe8c8"}), [cle]);
	verso.emissiveMap = verso.map; verso.emissiveIntensity = 0.85 * retro;
	const pos: V3 = p ?? [0, BOULE.base + 3 + H / 2 * Math.cos(rad(rx)), BOULE.R + 12 + 140 * ecart];
	return (<group position={pos} rotation={[rad(rx), rad(ry), 0]}>
		<mesh geometry={geo} material={recto} castShadow receiveShadow />
		<mesh geometry={geo} material={verso} />
	</group>);
};
/** La feuille de la fille, « Le 24, je vous mets sous le sapin. » (feutre rouge, un cœur) : props de `FeuilleMot` sans `lignes`. */
export const LIGNES_FILLE = ["Le 24, je vous", "mets sous", "le sapin."];
export const FeuilleFille: React.FC<Omit<PropsFeuilleMot, "lignes">> = (p) => <FeuilleMot lignes={LIGNES_FILLE} {...p} />;

/** Le Père Noël géant qui descend par la cheminée (21b) : position (repère local de LieuBoule) à donner à `<Geant>` (lacet 180 : face
 *  au salon) ; `k` 0 = bottes au ras du linteau (86 cm) → 1 = semelles sur les braises (6 cm) ; ouverture du foyer : x ±48 cm, y 0-84 cm. Seuls le bas des jambes
 *  et les bottes se voient sous le manteau de la cheminée. Poser le nuage de suie `Pouf` en `BOULE.foyer` (s ≈ 900, c « #2a2622 »). */
export const posPNCheminee = (k: number): V3 => cm(0, 6 + (1 - Math.max(0, Math.min(1, k))) * 80, 441);

/** Courbures de `MainEnfant` (doigts / pouce) pour pincer entre le pouce et l'index (la lettre minuscule, 19a) : les trois autres
 *  doigts repliés ; angles résolus pour que la pulpe du pouce touche celle de l'index (écart < 0,3 cm). À passer telles quelles :
 *  `<MainEnfant doigts={PINCE_DOIGTS.doigts} pouce={PINCE_DOIGTS.pouce} … />`. Point de pincement : `PINCE_DOIGTS.bout` (cm, repère
 *  de la main : poignet à l'origine, doigts vers +z, paume vers −y, pouce côté −x) ; `pointMain(p, r, PINCE_DOIGTS.bout)` le donne
 *  dans le repère du parent. */
export const PINCE_DOIGTS = {doigts: [[55, 53, 28], [22, 26, 14], [28, 30, 16], [34, 34, 20]] as [number, number, number][], pouce: {r: [30.5, 4.9, -50.6] as V3, c: [3, 11] as [number, number]}, bout: [-2.59, -3.83, 6.65] as V3};
/** Point d'une main d'enfant (cm, repère de la main) dans le repère du parent, pour `MainEnfant` posée en `p`, `r` (degrés, YXZ) et `s`. */
export const pointMain = (p: V3, r: V3, local: V3, s = BOULE.ECH): V3 => {
	const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(r[1]), rad(r[0]), rad(r[2]), "YXZ")), new THREE.Vector3(s, s, s));
	return new THREE.Vector3(...local).applyMatrix4(M).toArray() as V3;
};
/** Lettre pliée minuscule (celle de Léo, échelle de la ville : 0,8 × 0,55). */
export const LettrePliee: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => {
	const m = matTex("lettre-pliee", 128, 96, (g) => {g.fillStyle = "#fbf8ee"; g.fillRect(0, 0, 128, 96); g.strokeStyle = "rgba(40,50,120,0.7)"; g.lineWidth = 3; for (let y = 22; y < 90; y += 14) {g.beginPath(); g.moveTo(14, y); g.lineTo(100 + (y % 3) * 6, y); g.stroke();} g.fillStyle = "#c8202a"; g.beginPath(); g.arc(104, 20, 9, 0, 7); g.fill();}, 0.9);
	return (<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={s}>
		<mesh material={m} castShadow><boxGeometry args={[0.8, 0.55, 0.04]} /></mesh>
	</group>);
};
export {GEANT};
