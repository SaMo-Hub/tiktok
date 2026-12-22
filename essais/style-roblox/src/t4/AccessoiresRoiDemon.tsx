// Accessoires du « Roi Démon » (a52, Anime Cube, 21/12/2026). Repères (comme AccessoiresDoomsday/LameRouge) : `extraTete` = centre
// de la tête (visage vers +z, rayon 0,6, hauteur 1,2 ; sur une tête `tete-*-1` le centre des yeux est vers y −0,08, θ ±23°, et avec
// `styleAC` les yeux agrandis montent un peu vers les tempes : repères mesurés dans `OEIL_RD`), bouche −0,385, menton −0,6 ;
// `extraBuste` = haut des hanches (torse de y 0 à 2, devant à z +0,5, cou en y 2) ; `extraMainD/G` = point de la paume (−y le long des
// doigts, +z devant quand le bras pend).
//  - `LunettesSoleilHaru {lueur}` : lunettes de soleil rondes, monture fine noire, verres opaques à reflet ; `lueur` 0…1 = lueur rouge
//    derrière les verres. `LueurYeux {k, c}` : halo additif sur les deux yeux (yeux rouges de Haru, éclair d'une demi-seconde).
//  - `RubanAiko` : grand nœud blanc sur la queue de cheval haute d'`animeAiko`. `MedaillePaladin` (extraBuste) : médaille d'argent au
//    soleil gravé, chaîne fine.
//  - Tenzo : `BarbeTenzo` (coque peinte sur la peau — moustache au-dessus de la bouche, favoris, joues, menton — et longue barbe en
//    volume qui tombe devant la poitrine, la bouche reste dégagée), `MitreTenzo` (haute mitre ivoire et or au soleil, fanons cramoisis),
//    `BaguesTenzo` (extraMainD/G : chevalières d'or à pierre rouge).
//  - Le professeur : `LunettesProf` (rectangulaires, monture fine), `MoustacheProf` (coque). Élèves : `LunettesEleve` (rondes fines).
//  - Le Roi Démon d'il y a 500 ans : `RoiDemonGeant {pos, lacet, taille, t, a, braise}` = `Perso4 silhouette` agrandi, `CornesRD` et
//    `YeuxRD` (coque émissive, yeux rouges en amande posés sur la tête), `CapeDechiree` (cape noire en lambeaux derrière les épaules).
import React, {useContext, useLayoutEffect, useMemo, useRef} from "react";
import {useCurrentFrame} from "remotion";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {Angles4, Perso4, Tenue4, carrerGeo, facteurCarre, mat4, rayonTeteCarree} from "./Perso4";
import {alea, nuance, toile, G} from "./Tex4";
import {ADDITIF} from "./Archi4";
import {soleil} from "./TenuesRoiDemon";

const rad = THREE.MathUtils.degToRad;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const metal = (c: string, rug = 0.3, met = 0.75) => memoM(`rd-metal-${c}-${rug}-${met}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: met}));

// ================================================================ tête carrée (21/12/2026, `teteCarree` de Perso4)
/** Degré de carré de la tête en cours (fourni par `Carre`) : les accessoires posés (lunettes, lueurs) s'y calent. */
export const CarreCtx = React.createContext(0);
const DEFORMES = new WeakSet<THREE.BufferGeometry>();
const CACHE_CARRE = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>();
/** Enveloppe les accessoires de tête (extraTete) d'un personnage à `teteCarree` = k : chaque maillage posé dans le repère de la tête
 *  (aucun décalage ni rotation jusqu'à ce groupe, échelle uniforme : coques, barbe, mitre, ruban, touffes, cornes) est déformé comme la
 *  tête (`carrerGeo`, en cache) ; les pièces posées à un endroit (verres, halos) lisent `CarreCtx`. k = 0 : rien ne change. */
export const Carre: React.FC<{k: number; children?: React.ReactNode}> = ({k, children}) => {
	const ref = useRef<THREE.Group>(null);
	useLayoutEffect(() => {
		const racine = ref.current; if (!k || !racine) return;
		racine.traverse((o) => {
			const m = o as THREE.Mesh; if (!m.isMesh || m.userData.coqueContour4) return;
			for (let x: THREE.Object3D | null = m; x && x !== racine; x = x.parent) if (x.position.lengthSq() > 1e-10 || Math.abs(x.quaternion.w) < 0.99999 || Math.abs(x.scale.x - x.scale.z) > 1e-6) return;
			const g = m.geometry; if (DEFORMES.has(g)) return;
			let c = CACHE_CARRE.get(g); if (!c) {c = new Map(); CACHE_CARRE.set(g, c);}
			let d = c.get(k); if (!d) {d = carrerGeo(g, k); DEFORMES.add(d); c.set(k, d);}
			m.geometry = d;
		});
	});
	return <CarreCtx.Provider value={k}><group ref={ref}>{children}</group></CarreCtx.Provider>;
};
/** Point de la face de la tête (carrée ou non) à l'azimut `az` (rad) et à `off` de la surface ; `rot` = angle de la normale (lacet). */
const surFace = (az: number, k: number, off: number) => {
	const r = rayonTeteCarree(az, k), e = 0.002, p0 = rayonTeteCarree(az - e, k), p1 = rayonTeteCarree(az + e, k);
	const tx = Math.sin(az + e) * p1 - Math.sin(az - e) * p0, tz = Math.cos(az + e) * p1 - Math.cos(az - e) * p0, rot = Math.atan2(-tz, tx);
	return {x: Math.sin(az) * r + Math.sin(rot) * off, z: Math.cos(az) * r + Math.cos(rot) * off, rot};
};
void facteurCarre;
/** Repères des yeux agrandis (`styleAC`) dans le repère de la tête, mesurés sur la fiche : azimut (°) et hauteur du centre de l'œil,
 *  demi-largeur (rad) et demi-hauteur. */
export const OEIL_RD = {az: 25, y: -0.1, r: 0.25};

// ================================================================ coques conformes à la tête (copie du profil de Perso4)
const GEO_TETE = (() => {
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
	for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
	pts.push(new THREE.Vector2(0.001, H));
	const g = new THREE.LatheGeometry(pts, 96, Math.PI, Math.PI * 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv");
	for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + H) / (2 * H));
	g.computeVertexNormals();
	return g;
})();
const CW = 1536, CH = 512;
const X = (th: number) => CW / 2 + (th / 360) * CW, Y = (y: number) => ((0.6 - y) / 1.2) * CH;
/** Coque peinte sur la tête (transparence par alphaTest) ; `emissif` = la peinture brille (yeux du Roi Démon). */
const Coque: React.FC<{cle: string; peindre: (g: G) => void; s?: number; rug?: number; emissif?: number}> = ({cle, peindre, s = 1.008, rug = 0.9, emissif = 0}) => {
	const m = memoM(`rd-coque-${cle}-${emissif}`, () => {
		const map = toile(`rd-coque-${cle}`, CW, CH, (g) => {g.clearRect(0, 0, CW, CH); peindre(g);});
		const mm = new THREE.MeshStandardMaterial({map, alphaTest: 0.5, roughness: rug, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
		if (emissif) {mm.emissiveMap = map; mm.emissive.set("#ffffff"); mm.emissiveIntensity = emissif; mm.toneMapped = false;}
		return mm;
	});
	return <mesh geometry={GEO_TETE} material={m} scale={[s, s, s]} castShadow={!emissif} receiveShadow />;
};
const chemin = (g: G, pts: [number, number][]) => {g.beginPath(); pts.forEach(([t, y], i) => (i ? g.lineTo(X(t), Y(y)) : g.moveTo(X(t), Y(y)))); g.closePath();};
/** Poils peints dans la forme courante (clip) : fond `c`, traits fins `c2` et plus sombres, orientés vers le bas. */
const poils = (g: G, c: string, c2: string, seed: number, n = 1600) => {
	const r = alea(seed);
	g.save(); g.clip(); g.fillStyle = c; g.fillRect(0, 0, CW, CH); g.lineCap = "round";
	for (let i = 0; i < n; i++) {const x = r() * CW, y = r() * CH, l = 6 + r() * 10; g.strokeStyle = r() < 0.55 ? c2 : nuance(c, 0.82); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y + l); g.stroke();}
	g.restore();
};
/** Point de la surface de la tête (rayon 0,6, congés de 0,3) à l'azimut `az` (rad), hauteur y. */
const surfTete = (az: number, y: number, off = 0) => {
	const rr = y < -0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (y + 0.3) ** 2)) : y > 0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (y - 0.3) ** 2)) : 0.6;
	return V(Math.sin(az) * (rr + off), y, Math.cos(az) * (rr + off));
};
const halo = () => toile("rd-halo", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.3, "rgba(255,255,255,0.55)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});

/** Anneau horizontal (bord de mitre) construit dans le repère de la tête (pour que `Carre` le déforme avec la tête). */
const ANNEAUX = new Map<string, THREE.BufferGeometry>();
const anneau = (r: number, e: number, y: number, kz: number) => {const c = `${r}-${e}-${y}-${kz}`; let g = ANNEAUX.get(c); if (!g) {g = new THREE.TorusGeometry(r, e, 8, 96); g.rotateX(Math.PI / 2); g.scale(1, 1, kz); g.translate(0, y, 0); ANNEAUX.set(c, g);} return g;};

// ================================================================ Haru
const texVerre = (lueur: boolean) => toile(`rd-verre-${lueur}`, 256, 256, (g) => {
	if (!lueur) {
		g.fillStyle = "#0b0c10"; g.fillRect(0, 0, 256, 256);
		// reflet du ciel : bande claire en biais, et un petit éclat
		g.save(); g.translate(128, 128); g.rotate(-0.7);
		const d = g.createLinearGradient(0, -60, 0, -10); d.addColorStop(0, "rgba(150,170,200,0)"); d.addColorStop(0.5, "rgba(170,190,220,0.55)"); d.addColorStop(1, "rgba(150,170,200,0)");
		g.fillStyle = d; g.fillRect(-140, -60, 280, 50);
		g.fillStyle = "rgba(220,230,245,0.8)"; g.beginPath(); g.ellipse(-30, -80, 22, 9, 0, 0, 7); g.fill();
		g.restore();
	} else {
		// carte d'émission : la lueur rouge au centre du verre (l'œil derrière)
		g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
		const d = g.createRadialGradient(128, 136, 0, 128, 136, 110); d.addColorStop(0, "rgba(255,60,40,1)"); d.addColorStop(0.35, "rgba(220,20,20,0.75)"); d.addColorStop(1, "rgba(0,0,0,0)");
		g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	}
});
/** Lunettes de soleil rondes de Haru (extraTete) : verres noirs opaques à reflet du ciel, monture fine noire, pont, branches jusqu'aux
 *  oreilles ; `lueur` 0…1 = lueur rouge derrière les verres (les yeux rouges qu'il cache). */
export const LunettesSoleilHaru: React.FC<{lueur?: number; az?: number; y?: number; r?: number; /** < 1 : verres un peu transparents (les yeux se voient derrière, sans lueur) */ opacite?: number; /** a52 : `{v: false}` = lunettes absentes (gesture « chausser » sans changer de tenue entre deux images) */ reglage?: {v: boolean}}> = ({lueur = 0, az = OEIL_RD.az, y = OEIL_RD.y, r = 0.215, reglage, opacite = 1}) => {
	useCurrentFrame();   // re-rendu à chaque image : `reglage` est lu à chaque image (élément React constant)
	const verre = memoM(`rd-verre-${lueur > 0}-${opacite}`, () => {
		const m = new THREE.MeshStandardMaterial({map: texVerre(false), roughness: 0.15, metalness: 0.4});
		if (opacite < 1) {m.transparent = true; m.opacity = opacite; m.depthWrite = false;}
		if (lueur > 0) {m.emissiveMap = texVerre(true); m.emissive.set("#ffffff"); m.toneMapped = false;}
		return m;
	});
	if (lueur > 0) (verre as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * lueur;
	const monture = mat4("#121216", 0.35, 0.5), K = useContext(CarreCtx), R = 0.655, Rf = rayonTeteCarree(0, K) + 0.055;
	const branchesH = useMemo(() => [-1, 1].map((k) => {
		const a0 = rad(az) + Math.asin(r / R) * 0.98, pts = [0, 0.33, 0.66, 1].map((u) => {const a = a0 + (rad(98) - a0) * u, rr = rayonTeteCarree(a, K) + 0.025 - 0.005 * u; return V(k * Math.sin(a) * rr, y + 0.03 - 0.02 * u, Math.cos(a) * rr);});
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.014, 6, false);
	}), [az, y, r, K]);
	if (reglage && !reglage.v) return null;
	return (<group>
		{[-1, 1].map((k) => {
			const q = surFace(rad(k * az), K, 0.055), x = q.x, z = q.z, a = q.rot;
			return (<group key={k} position={[x, y, z]} rotation={[0, a, 0]}>
				<mesh material={verre}><circleGeometry args={[r, 40]} /></mesh>
				<mesh material={monture}><torusGeometry args={[r, 0.016, 8, 48]} /></mesh>
				{/* branche : de la charnière (bord externe) vers l'oreille, le long de la tête */}
				<mesh material={monture} position={[k * r, 0.03, -0.01]} rotation={[0, 0, 0]}><boxGeometry args={[0.03, 0.03, 0.03]} /></mesh>
			</group>);
		})}
		{/* pont entre les verres, au-dessus du nez */}
		{(() => {const q = surFace(rad(az), K, 0.055), xg = q.x - Math.cos(q.rot) * r; return <mesh material={monture} position={[0, y + 0.05, Rf + 0.005]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.014, 0.014, Math.max(0.04, 2 * xg + 0.04), 6]} /></mesh>;})()}
		{[-1, 1].map((k, i) => <mesh key={"b" + k} geometry={branchesH[i]} material={monture} />)}
	</group>);
};
/** Halo additif sur les deux yeux (repère de la tête) : `k` 0…1, couleur `c` (rouge vif par défaut). */
export const LueurYeux: React.FC<{k: number; c?: string; az?: number; y?: number; r?: number}> = ({k, c = "#ff2a1a", az = OEIL_RD.az, y = OEIL_RD.y, r = 0.2}) => {const K = useContext(CarreCtx); return k < 0.01 ? null : (<group>
	{[-1, 1].map((s) => {const q = surFace(rad(s * az), K, 0.04); return <mesh key={s} position={[q.x, y, q.z]} rotation={[0, q.rot, 0]} renderOrder={9}>
		<circleGeometry args={[r, 24]} /><meshBasicMaterial map={halo()} color={new THREE.Color(c).multiplyScalar(1.4 * k)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} />
	</mesh>;})}
</group>);};

// ================================================================ Aiko
/** Ruban blanc d'Aiko : un lien serré sur le nœud de la queue de cheval (`animeAiko` : nœud vers (0 ; 0,41 ; −0,76)) et un grand nœud
 *  à deux boucles par-dessus, deux pans courts qui tombent sur la queue. Lisible de dos, de profil et de trois quarts. */
export const RubanAiko: React.FC<{c?: string}> = ({c = "#f6f4ef"}) => {
	const geo = useMemo(() => {
		const K = V(0, 0.43, -0.8), gs: THREE.BufferGeometry[] = [];
		const lien = new THREE.TorusGeometry(0.12, 0.05, 6, 18); lien.rotateX(rad(70)); lien.translate(K.x, K.y - 0.01, K.z + 0.02); gs.push(lien.toNonIndexed());
		const ruban = (pts: THREE.Vector3[], larg: number, ep = 0.035) => {
			const cv = new THREE.CatmullRomCurve3(pts), S = 16, pos: number[] = [], idx: number[] = [];
			for (let j = 0; j <= S; j++) {
				const u = j / S, p = cv.getPoint(u), tg = cv.getTangent(u), n = V(0, 0, -1).cross(tg).normalize(), b = tg.clone().cross(n).normalize();
				const w = larg * (0.8 + 0.3 * Math.sin(u * Math.PI));
				for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {const q = p.clone().addScaledVector(n, a * w / 2).addScaledVector(b, e * ep / 2); pos.push(q.x, q.y, q.z);}
				if (j < S) for (let k = 0; k < 4; k++) {const a0 = j * 4 + k, a1 = j * 4 + ((k + 1) % 4); idx.push(a0, a1, a0 + 4, a1, a1 + 4, a0 + 4);}
			}
			const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g.toNonIndexed();
		};
		const o = K.clone().add(V(0, 0.02, -0.1));
		for (const s of [-1, 1]) {
			// grande boucle qui monte de côté (au-dessus de la queue : se voit de face, au-dessus de la tête, de chaque côté)
			gs.push(ruban([o, o.clone().add(V(s * 0.16, 0.16, 0.02)), o.clone().add(V(s * 0.38, 0.14, 0.0)), o.clone().add(V(s * 0.36, -0.06, -0.02)), o.clone().add(V(s * 0.05, -0.02, 0))], 0.17));
			// pans courts, coupés en biais, qui tombent sur la queue
			const L = s > 0 ? 0.52 : 0.44;
			gs.push(ruban([o.clone().add(V(s * 0.04, -0.03, 0)), o.clone().add(V(s * 0.12, -0.16, -0.03)), o.clone().add(V(s * 0.16, -L * 0.6, -0.02)), o.clone().add(V(s * 0.2, -L, 0.0))], 0.13));
		}
		const nd = new THREE.SphereGeometry(0.08, 10, 8); nd.scale(1.1, 1.0, 0.75); nd.translate(o.x, o.y, o.z - 0.02); gs.push(nd.toNonIndexed());
		const m = mergeGeometries(gs.map((g) => {g.deleteAttribute("uv"); g.deleteAttribute("normal"); return g;}))!; m.computeVertexNormals(); return m;
	}, []);
	return <mesh geometry={geo} material={mat4(c, 0.6)} castShadow receiveShadow />;
};
const texMedaille = () => toile("rd-medaille", 256, 256, (g) => {
	const d = g.createRadialGradient(100, 90, 10, 128, 128, 128); d.addColorStop(0, "#f4f6fa"); d.addColorStop(0.7, "#b8bec8"); d.addColorStop(1, "#8a909a");
	g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	g.strokeStyle = "#7a808a"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke();
	soleil(g, 128, 128, 34, "#d8dce4", "#6a707a", 12);
	g.strokeStyle = "#6a707a"; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 34, 0, 7); g.stroke();
});
/** Médaille de paladin du père d'Aiko (extraBuste) : chaîne fine d'argent passée au cou, disque d'argent au soleil gravé sur la
 *  poitrine (par-dessus la fermeture de la veste, sous l'encolure). `y` = hauteur du centre du disque. */
export const MedaillePaladin: React.FC<{y?: number}> = ({y = 1.36}) => {
	const chaine = useMemo(() => {
		const gs: THREE.BufferGeometry[] = [];
		for (const s of [-1, 1]) {
			const pts = [V(s * 0.36, 2.0, -0.2), V(s * 0.38, 2.02, 0.2), V(s * 0.3, 1.94, 0.515), V(s * 0.12, y + 0.24, 0.52), V(0, y + 0.13, 0.525)];
			gs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.013, 5, false));
		}
		gs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.36, 2.0, -0.2), V(0, 2.03, -0.36), V(0.36, 2.0, -0.2)]), 10, 0.013, 5, false));
		return mergeGeometries(gs.map((g) => {g.deleteAttribute("uv"); return g;}))!;
	}, [y]);
	const face = memoM("rd-medaille", () => new THREE.MeshStandardMaterial({map: texMedaille(), roughness: 0.3, metalness: 0.55}));
	return (<group>
		<mesh geometry={chaine} material={metal("#c8ccd4", 0.3, 0.7)} />
		<group position={[0, y, 0.535]} rotation={[Math.PI / 2, 0, 0]}>
			<mesh material={metal("#b8bec8", 0.3, 0.7)} castShadow><cylinderGeometry args={[0.125, 0.125, 0.03, 32]} /></mesh>
			<mesh material={face} position={[0, 0.0155, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.122, 32]} /></mesh>
			<mesh material={metal("#c8ccd4", 0.3, 0.7)} position={[0, 0, -0.14]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.025, 0.008, 6, 12]} /></mesh>
		</group>
	</group>);
};

// ================================================================ Tenzo
const BLANC_BARBE = "#f2f0ec", GRIS_BARBE = "#b4aca2";
/** Mèches de la longue barbe : stries ondulées le long de la barbe (u = tour, v = de la mâchoire à la pointe). */
const texBarbe = () => toile("rd-barbe", 512, 512, (g) => {
	const r = alea(5811);
	g.fillStyle = BLANC_BARBE; g.fillRect(0, 0, 512, 512);
	g.lineCap = "round";
	for (let i = 0; i < 260; i++) {
		const x0 = r() * 512, c = r() < 0.55 ? GRIS_BARBE : r() < 0.5 ? "#ffffff" : "#d8d2ca", w = 2 + r() * 4, ph = r() * 6;
		g.strokeStyle = c; g.lineWidth = w; g.beginPath();
		for (let y = 0; y <= 512; y += 16) {const x = x0 + Math.sin(y / 70 + ph) * 6; y ? g.lineTo(x, y) : g.moveTo(x, y);}
		g.stroke();
	}
});
/** Longue barbe blanche de Tenzo (extraTete). (1) coque peinte sur la peau : moustache au-dessus de la bouche qui descend aux coins
 *  rejoindre la barbe, favoris, joues, menton et dessous du menton ; la bouche (θ ±14°, y −0,34 à −0,45) reste dégagée. (2) volume :
 *  une barbe en pointe qui part de la mâchoire et tombe devant la poitrine (jusqu'à y −1,6), en avant du torse (z ≥ 0,58 sous le
 *  menton), stries de mèches claires et grises, trois pointes au bout. */
export const BarbeTenzo: React.FC<{long?: number}> = ({long = 1}) => {
	const geo = useMemo(() => {
		const r = alea(5803), pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [], C1 = new THREE.Color("#ffffff"), C2 = new THREE.Color("#e4e0da");
		// volume : anneaux en lentille (largeur W, épaisseur D) le long de v ∈ [0, 1] ; N points par anneau
		const S = 26, N = 28, L = 1.08 * long;
		for (let j = 0; j <= S; j++) {
			const v = j / S, yC = -0.44 - v * L;
			const W = 0.5 * Math.pow(1 - v, 0.85) + 0.02, D = 0.2 * (1 - v) + 0.04;
			// le centre avance : de l'intérieur du menton (z 0,36) jusque devant le torse (0,64), puis se pose
			const zC = 0.36 + 0.3 * Math.min(1, v / 0.28) ** 0.8;
			for (let k = 0; k < N; k++) {
				const a = (k / N) * Math.PI * 2, s = Math.cos(a), f = Math.sin(a);
				// trois pointes au bout : la largeur de chaque mèche s'effile différemment
				const pointe = 1 - 0.18 * v * v * Math.abs(Math.sin(s * Math.PI * 1.5));
				let x = s * W * pointe, y = yC + (v > 0.85 ? (1 - Math.abs(Math.sin(s * Math.PI * 1.5))) * -0.06 * (v - 0.85) / 0.15 : 0), z = zC + f * D;
				if (j === 0) z = Math.min(z, 0.5);
				// ondulation des mèches
				z += 0.012 * Math.sin(k * 2.3 + v * 9);
				pos.push(x, y, z); uv.push((k / N) * 3, v);
				const strie = (Math.sin(s * 22 + r() * 0.5) + 1) / 2, cc = C1.clone().lerp(C2, 0.15 + strie * 0.45 + v * 0.1);
				col.push(cc.r, cc.g, cc.b);
			}
			if (j < S) for (let k = 0; k < N; k++) {const a0 = j * N + k, a1 = j * N + ((k + 1) % N); idx.push(a0, a1, a0 + N, a1, a1 + N, a0 + N);}
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [long]);
	const m = memoM("rd-barbe", () => {const t = texBarbe(); t.wrapS = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({map: t, vertexColors: true, roughness: 0.85});});
	return (<group>
		<Coque cle="barbe-tenzo" s={1.01} peindre={(g) => {
			// moustache : sous le nez, au-dessus de la bouche, qui descend aux coins de la bouche
			chemin(g, [[-28, -0.4], [-22, -0.3], [-12, -0.262], [0, -0.252], [12, -0.262], [22, -0.3], [28, -0.4], [19, -0.38], [15, -0.315], [0, -0.31], [-15, -0.315], [-19, -0.38]]); poils(g, BLANC_BARBE, GRIS_BARBE, 11, 2600);
			// favoris, joues, mâchoire, menton et dessous : tout le bas du visage sauf la bouche
			chemin(g, [[-86, 0.06], [-74, 0.06], [-64, -0.16], [-48, -0.28], [-30, -0.36], [-22, -0.44], [-12, -0.47], [0, -0.48], [12, -0.47], [22, -0.44], [30, -0.36], [48, -0.28], [64, -0.16], [74, 0.06], [86, 0.06], [96, -0.62], [-96, -0.62]]); poils(g, BLANC_BARBE, GRIS_BARBE, 12, 2600);
		}} />
		{/* volume de la barbe : décalé d'un rien pour que `Carre` ne le déforme pas (élargi aux coins de la mâchoire, il faisait un rabat qui
		    dépassait de la joue de 3/4) ; sa racine reste cachée dans le menton de la tête carrée */}
		<mesh geometry={geo} material={m} position={[0, 0, 0.001]} castShadow receiveShadow />
	</group>);
};
const texMitre = () => toile("rd-mitre", 1024, 512, (g) => {
	// u = tour (0,5 = devant), v = hauteur (y 512 = bas) ; ivoire, bandeau d'or en bas, orfroi d'or vertical devant et derrière, soleil
	const W = 1024, H = 512, IV = "#f3ecdc", OR = "#e2b24a", ORF = "#a87a22";
	g.fillStyle = IV; g.fillRect(0, 0, W, H);
	g.strokeStyle = "rgba(160,140,110,0.12)"; g.lineWidth = 2; for (let x = 0; x < W; x += 16) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();}
	g.fillStyle = OR; g.fillRect(0, H - 86, W, 86); g.fillStyle = ORF; g.fillRect(0, H - 90, W, 6); g.fillRect(0, H - 8, W, 8);
	g.fillStyle = "#9e1a2a"; for (let x = 16; x < W; x += 48) {g.beginPath(); g.arc(x, H - 44, 7, 0, 7); g.fill();}
	for (const u of [0.5, 0.0, 1.0]) {g.fillStyle = OR; g.fillRect(u * W - 30, 0, 60, H - 86); g.fillStyle = ORF; g.fillRect(u * W - 30, 0, 4, H - 86); g.fillRect(u * W + 26, 0, 4, H - 86);}
	soleil(g, 0.5 * W, H * 0.5, 58, OR, ORF, 14);
	g.fillStyle = "#9e1a2a"; g.beginPath(); g.arc(0.5 * W, H * 0.5, 22, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(0.5 * W - 7, H * 0.5 - 7, 6, 0, 7); g.fill();
});
/** Haute mitre ivoire et or (extraTete) : bandeau autour du crâne (bas à y `bas`), deux pans qui montent en se resserrant vers une pointe
 *  (vue de face : ogive ; de profil : triangle), orfroi d'or devant et derrière, grand soleil d'or devant ; deux fanons cramoisis
 *  frangés d'or qui tombent sur la nuque. */
export const MitreTenzo: React.FC<{bas?: number; haut?: number}> = ({bas = 0.32, haut = 1.4}) => {
	const geo = useMemo(() => {
		const S = 30, N = 64, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		for (let j = 0; j <= S; j++) {
			const h = j / S, y = bas + h * haut;
			// demi-largeur (x) et demi-profondeur (z) : ellipse qui se rétrécit vers une pointe
			const a = 0.665 * (1 + 0.06 * Math.sin(Math.PI * Math.min(1, h * 1.6))) * Math.pow(Math.max(0, 1 - Math.pow(h, 2.4)), 0.55);
			const b = 0.665 * Math.pow(1 - h, 1.05) * (h < 0.12 ? 1 : 1 - 0.1 * (h - 0.12));
			for (let k = 0; k <= N; k++) {const t = (k / N) * Math.PI * 2; pos.push(Math.sin(t) * a, y, Math.cos(t) * b); uv.push(k / N + 0.5, h);}
			if (j < S) for (let k = 0; k < N; k++) {const a0 = j * (N + 1) + k, a1 = a0 + 1; idx.push(a0, a1, a0 + N + 1, a1, a1 + N + 1, a0 + N + 1);}
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [bas, haut]);
	const tex = texMitre(); tex.wrapS = THREE.RepeatWrapping;
	const m = memoM("rd-mitre", () => new THREE.MeshStandardMaterial({map: tex, roughness: 0.6, side: THREE.DoubleSide}));
	const fanon = (s: number) => {
		const pts = [V(s * 0.2, bas + 0.04, -0.6), V(s * 0.24, bas - 0.3, -0.66), V(s * 0.27, bas - 0.75, -0.66), V(s * 0.3, bas - 1.05, -0.62)];
		const cv = new THREE.CatmullRomCurve3(pts), S = 12, pos: number[] = [], idx: number[] = [];
		for (let j = 0; j <= S; j++) {const p = cv.getPoint(j / S), w = 0.13; for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(p.x + a * w / 2, p.y, p.z + e * 0.015); if (j < S) for (let k = 0; k < 4; k++) {const a0 = j * 4 + k, a1 = j * 4 + ((k + 1) % 4); idx.push(a0, a1, a0 + 4, a1, a1 + 4, a0 + 4);}}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
		const bout = cv.getPoint(1);
		return (<group key={s}>
			<mesh geometry={g} material={mat4("#9e1a2a", 0.75)} castShadow />
			<mesh material={metal("#e2b24a", 0.35, 0.6)} position={[bout.x, bout.y - 0.04, bout.z]}><boxGeometry args={[0.14, 0.08, 0.035]} /></mesh>
		</group>);
	};
	return (<group>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		<mesh material={metal("#e2b24a", 0.35, 0.6)} geometry={anneau(0.665, 0.022, bas + 0.005, 1)} />
		<mesh material={metal("#e2b24a", 0.3, 0.7)} position={[0, bas + haut + 0.02, 0]} castShadow><sphereGeometry args={[0.06, 12, 8]} /></mesh>
		{fanon(-1)}{fanon(1)}
	</group>);
};
/** Chevalières d'or à pierre rouge sur le dos de la main (extraMainD/G : deux bagues côte à côte sur la face avant du poing). */
export const BaguesTenzo: React.FC<{n?: number}> = ({n = 2}) => (<group>
	{Array.from({length: n}, (_, i) => {const x = (i - (n - 1) / 2) * 0.26; return (<group key={i} position={[x, -0.2, 0.505]}>
		<mesh material={metal("#e2b24a", 0.3, 0.75)}><boxGeometry args={[0.16, 0.08, 0.03]} /></mesh>
		<mesh material={mat4("#c81428", 0.2, 0.2, 0.15)} position={[0, 0, 0.02]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
	</group>);})}
</group>);

// ================================================================ le professeur, les élèves
/** Lunettes rectangulaires fines (le professeur) : monture gris acier, verres clairs presque invisibles, branches. */
export const LunettesProf: React.FC<{az?: number; y?: number; w?: number; h?: number; c?: string}> = ({az = OEIL_RD.az, y = OEIL_RD.y, w = 0.27, h = 0.15, c = "#4a4e58"}) => {
	const m = mat4(c, 0.35, 0.5), K = useContext(CarreCtx), R = 0.655, Rf = rayonTeteCarree(0, K) + 0.055;
	const branchesP = useMemo(() => [-1, 1].map((k) => {
		const a0 = rad(az) + Math.asin(w / R) * 0.98, pts = [0, 0.5, 1].map((u) => {const a = a0 + (rad(98) - a0) * u, rr = rayonTeteCarree(a, K) + 0.025; return V(k * Math.sin(a) * rr, y + 0.06 * (1 - u) + 0.04, Math.cos(a) * rr);});
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.013, 5, false);
	}), [az, y, w, K]);
	const verre = memoM("rd-verre-clair", () => new THREE.MeshPhysicalMaterial({color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false}));
	return (<group>
		{[-1, 1].map((k) => {
			const q = surFace(rad(k * az), K, 0.055);
			return (<group key={k} position={[q.x, y, q.z]} rotation={[0, q.rot, 0]}>
				<mesh material={verre}><planeGeometry args={[w * 2, h * 2]} /></mesh>
				{[[0, h, w * 2 + 0.03, 0.03], [0, -h, w * 2 + 0.03, 0.03], [-w, 0, 0.03, h * 2], [w, 0, 0.03, h * 2]].map(([x, yy, ww, hh], i) => <mesh key={i} material={m} position={[x, yy, 0]}><boxGeometry args={[ww, hh, 0.025]} /></mesh>)}
			</group>);
		})}
		<mesh material={m} position={[0, y + 0.05, Rf + 0.01]}><boxGeometry args={[Math.max(0.04, 2 * (surFace(rad(az), K, 0.055).x - w * Math.cos(surFace(rad(az), K, 0.055).rot))) + 0.04, 0.025, 0.02]} /></mesh>
		{[-1, 1].map((k, i) => <mesh key={"b" + k} geometry={branchesP[i]} material={m} />)}
	</group>);
};
/** Lunettes rondes fines d'élève (figurant) : monture sombre, verres clairs. */
export const LunettesEleve: React.FC<{az?: number; y?: number; r?: number; c?: string}> = ({az = OEIL_RD.az, y = OEIL_RD.y, r = 0.2, c = "#2a2a34"}) => {
	const m = mat4(c, 0.4, 0.4), K = useContext(CarreCtx), R = 0.655, Rf = rayonTeteCarree(0, K) + 0.055;
	const branchesE = useMemo(() => [-1, 1].map((k) => {
		const a0 = rad(az) + Math.asin(r / R) * 0.98, pts = [0, 0.5, 1].map((u) => {const a = a0 + (rad(98) - a0) * u, rr = rayonTeteCarree(a, K) + 0.025; return V(k * Math.sin(a) * rr, y + 0.02, Math.cos(a) * rr);});
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.012, 5, false);
	}), [az, y, r, K]);
	return (<group>
		{[-1, 1].map((k) => {const q = surFace(rad(k * az), K, 0.055); return (<group key={k} position={[q.x, y, q.z]} rotation={[0, q.rot, 0]}><mesh material={m}><torusGeometry args={[r, 0.016, 8, 40]} /></mesh></group>);})}
		{[-1, 1].map((k, i) => <mesh key={"b" + k} geometry={branchesE[i]} material={m} />)}
		<mesh material={m} position={[0, y + 0.04, Rf + 0.01]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.1, 6]} /></mesh>
	</group>);
};
/** Moustache brune bien taillée du professeur (coque peinte sur la peau, au-dessus de la bouche). */
export const MoustacheProf: React.FC<{c?: string}> = ({c = "#5a4232"}) => (
	<Coque cle={`moustache-prof-${c}`} peindre={(g) => {chemin(g, [[-22, -0.315], [-14, -0.268], [0, -0.258], [14, -0.268], [22, -0.315], [12, -0.305], [0, -0.3], [-12, -0.305]]); poils(g, c, nuance(c, 1.3), 31);}} />
);

// ================================================================ le Roi Démon d'il y a 500 ans
/** Deux cornes noires recourbées qui partent des tempes, montent en s'écartant puis reviennent vers l'avant (repère de la tête). */
export const CornesRD: React.FC = () => {
	const geo = useMemo(() => {
		const gs: THREE.BufferGeometry[] = [];
		for (const s of [-1, 1]) {
			const cv = new THREE.CatmullRomCurve3([V(s * 0.42, 0.34, 0.02), V(s * 0.72, 0.6, -0.04), V(s * 0.92, 1.02, -0.12), V(s * 0.86, 1.46, -0.02), V(s * 0.7, 1.72, 0.12)]);
			const S = 30, N = 10, pos: number[] = [], idx: number[] = [];
			for (let j = 0; j <= S; j++) {
				const u = j / S, p = cv.getPoint(u), tg = cv.getTangent(u), n = V(0, 0, 1).cross(tg).normalize(), b = tg.clone().cross(n).normalize(), rr = 0.2 * Math.pow(1 - u, 0.9) + 0.004;
				for (let k = 0; k < N; k++) {const a = (k / N) * Math.PI * 2, q = p.clone().addScaledVector(n, Math.cos(a) * rr).addScaledVector(b, Math.sin(a) * rr * 0.85); pos.push(q.x, q.y, q.z);}
				if (j < S) for (let k = 0; k < N; k++) {const a0 = j * N + k, a1 = j * N + ((k + 1) % N); idx.push(a0, a0 + N, a1, a1, a0 + N, a1 + N);}
			}
			const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); gs.push(g);
		}
		const m = mergeGeometries(gs)!; m.computeVertexNormals(); return m;
	}, []);
	return <mesh geometry={geo} material={memoM("rd-corne", () => new THREE.MeshStandardMaterial({color: "#140c10", roughness: 0.35, metalness: 0.2, emissive: "#3a0606", emissiveIntensity: 0.4}))} castShadow />;
};
/** Yeux du Roi Démon (repère de la tête) : deux amandes rouges inclinées (coin interne bas), peintes sur la tête (coque émissive : elles
 *  suivent la forme de la tête et se cachent avec elle), cœur jaune-orangé, et un halo additif. `k` = intensité. */
export const YeuxRD: React.FC<{k?: number}> = ({k = 1}) => (<group>
	<Coque cle="yeux-roi-demon" s={1.012} emissif={2.4 * k} peindre={(g) => {
		for (const s of [-1, 1]) {
			const P = (t: number, y: number): [number, number] => [X(s * t), Y(y)];
			g.beginPath(); g.moveTo(...P(8, -0.11));
			g.bezierCurveTo(...P(14, -0.02), ...P(28, 0.06), ...P(42, 0.08));
			g.bezierCurveTo(...P(38, -0.02), ...P(26, -0.12), ...P(8, -0.11));
			g.closePath();
			const [cx, cy] = P(25, -0.03), d = g.createRadialGradient(cx, cy, 2, cx, cy, 70); d.addColorStop(0, "#fff0a0"); d.addColorStop(0.35, "#ff6a20"); d.addColorStop(1, "#e01010");
			g.fillStyle = d; g.fill();
		}
	}} />
	<LueurYeux k={0.9 * k} az={24} y={-0.02} r={0.28} />
</group>);
/** Cape noire en lambeaux du Roi Démon, dans le repère du personnage (taille 1 : torse x ±1, y 2…4, z ±0,5) : part des épaules,
 *  s'évase et descend jusqu'aux chevilles, bas déchiré en pointes de longueurs inégales et deux accrocs ; `t` = ondulation lente. */
export const CapeDechiree: React.FC<{t?: number; c?: string}> = ({t = 0, c = "#0d0709"}) => {
	const geo = useMemo(() => {
		const r = alea(5903), NX = 28, NY = 26, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		const lg = Array.from({length: NX + 1}, (_, i) => 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + 0.4)) * (0.5 + r() * 0.5)); // longueur de chaque colonne
		for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
			const u = i / NX, v = j / NY, s = u * 2 - 1, L = 0.7 + 0.3 * lg[i], vv = v * L;
			const half = 1.15 + 0.95 * vv, y = 3.98 - vv * 3.9, x = s * half;
			// le haut s'enroule sur les épaules (z vers l'avant sur les bords), le bas gonfle en arrière
			let z = -0.56 - 0.5 * vv * vv - 0.12 * (1 - s * s) * vv + (j === 0 ? 0.26 * Math.pow(Math.abs(s), 3) : 0.2 * Math.pow(Math.abs(s), 3) * Math.max(0, 1 - vv * 6));
			z += 0.06 * Math.sin(s * 5 + t * 1.3) * vv;
			pos.push(x, y, z); uv.push(u, v);
		}
		for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
			// accrocs : quelques cellules retirées (trous), pas au bord
			const trou = (j > 9 && j < 13 && i > 6 && i < 9) || (j > 15 && j < 18 && i > 19 && i < 21);
			if (trou) continue;
			const a = j * (NX + 1) + i; idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2);
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [t]);
	return <mesh geometry={geo} material={memoM(`rd-cape-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.9, side: THREE.DoubleSide}))} castShadow receiveShadow />;
};
const TENUE_ROI: Tenue4 = {peau: "#07060b", cheveux: "#07060b", coiffure: "chauve", habit: {type: "tunique", c1: "#07060b"}};
/** Le Roi Démon d'il y a 500 ans, géant : `Perso4 silhouette` (jamais un bloc) agrandi de `taille`, cornes, yeux rouges lumineux,
 *  cape déchirée. `pos` = pieds, `lacet` en degrés, `a` = pose (défaut : bras un peu écartés, menaçant). */
export const RoiDemonGeant: React.FC<{pos: [number, number, number]; lacet?: number; taille?: number; t: number; a?: Angles4; k?: number; carre?: number}> = ({pos, lacet = 0, taille = 8, t, a, k = 1, carre = 0}) => (
	<group position={pos} rotation={[0, rad(lacet), 0]} scale={taille}>
		<Perso4 nom="RoiDemon" {...TENUE_ROI} silhouette silhouetteSansYeux teteCarree={carre || undefined} extraTeteSil={<Carre k={carre}><CornesRD /><YeuxRD k={k} /></Carre>} pos={[0, 0, 0]} lacet={0} t={t} ampl={0.3}
			a={a ?? {brasD: [18, 26, 28, 0], brasG: [18, 26, 28, 0], cou: [6, 0, 0]}} ouverts />
		<CapeDechiree t={t} />
	</group>
);

// ================================================================ v2 (21/12/2026, inspirés de la vidéo d'origine)
const texMitre2 = () => toile("rd-mitre2", 1024, 512, (g) => {
	const W = 1024, H = 512;
	g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, W, H);
	g.strokeStyle = "rgba(150,140,120,0.1)"; g.lineWidth = 2; for (let x = 0; x < W; x += 20) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();}
	g.fillStyle = "#e2b24a"; g.fillRect(0, H - 22, W, 22);
	soleil(g, 0.5 * W, H * 0.46, 44, "#e8b84a", "#a87a22", 12);
});
/** Haute mitre blanche de Tenzo v2 (comme Malvar) : presque cylindrique, sommet arrondi en ogive douce, grand soleil d'or devant, fin
 *  bord d'or en bas ; `r` = rayon du bas (au-dessus des cheveux blancs qui dépassent sur les côtés). */
export const MitreTenzo2: React.FC<{bas?: number; haut?: number; r?: number}> = ({bas = 0.3, haut = 1.55, r = 0.72}) => {
	const geo = useMemo(() => {
		const S = 30, N = 64, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		for (let j = 0; j <= S; j++) {
			const h = j / S, y = bas + h * haut, k = Math.pow(Math.max(0, 1 - Math.pow(h, 4.5)), 0.42) * (1 + 0.04 * h);
			const a = r * k, b = r * 0.86 * k;
			for (let q = 0; q <= N; q++) {const t = (q / N) * Math.PI * 2; pos.push(Math.sin(t) * a, y, Math.cos(t) * b); uv.push(q / N + 0.5, h);}
			if (j < S) for (let q = 0; q < N; q++) {const a0 = j * (N + 1) + q, a1 = a0 + 1; idx.push(a0, a1, a0 + N + 1, a1, a1 + N + 1, a0 + N + 1);}
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [bas, haut, r]);
	const tex = texMitre2(); tex.wrapS = THREE.RepeatWrapping;
	const m = memoM("rd-mitre2", () => new THREE.MeshStandardMaterial({map: tex, roughness: 0.6, side: THREE.DoubleSide}));
	return (<group>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		<mesh material={metal("#e2b24a", 0.35, 0.6)} geometry={anneau(r, 0.02, bas + 0.004, 0.86)} />
	</group>);
};
/** Lance de paladin (objetD, comme `Hallebarde` : hampe le long de la main, pointe en haut) : hampe blanche à bagues d'or, fer d'or en
 *  feuille, petit soleil d'or sous le fer. */
export const LanceRD: React.FC = () => (
	<group position={[0, 0, 0.15]}>
		<mesh material={mat4("#efece4", 0.6)} position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.055, 0.055, 6.4, 8]} /></mesh>
		{[-1.6, 0.2, 2.6].map((y) => <mesh key={y} material={metal("#e2b24a", 0.3, 0.7)} position={[0, y, 0]}><cylinderGeometry args={[0.075, 0.075, 0.12, 10]} /></mesh>)}
		<mesh material={metal("#e2b24a", 0.28, 0.75)} position={[0, 4.55, 0]} scale={[1, 1, 0.35]} castShadow><octahedronGeometry args={[0.26, 0]} /></mesh>
		<mesh material={metal("#e2b24a", 0.28, 0.75)} position={[0, 4.95, 0]} scale={[0.55, 1.6, 0.25]} castShadow><octahedronGeometry args={[0.2, 0]} /></mesh>
		<mesh material={metal("#e8bc4c", 0.3, 0.7)} position={[0, 4.15, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.16, 0.035, 6, 16]} /></mesh>
	</group>
);
/** Cheveux blancs de Tenzo v2 qui dépassent sous la mitre (extraTete, personnage `chauve`) : touffes à facettes gonflées sur les côtés
 *  (au-dessus et en arrière des oreilles) et dans la nuque, rien sur le front ni devant les yeux. */
export const TouffesTenzo: React.FC<{c?: string; c2?: string}> = ({c = "#eef0f6", c2 = "#c8ccd8"}) => {
	const geo = useMemo(() => {
		const r = alea(6301), gs: THREE.BufferGeometry[] = [], C0 = new THREE.Color(c2), C1 = new THREE.Color(c);
		const pose = (azD: number, y: number, long: number, larg: number, bas: number, dehors: number) => {
			const az = rad(azD), base = surfTete(az, y, -0.02), n = V(Math.sin(az), 0, Math.cos(az));
			const dir = n.clone().multiplyScalar(dehors).add(V(0, -bas, 0)).normalize();
			const g = new THREE.ConeGeometry(1, 1, 9, 3);
			g.translate(0, 0.5, 0); g.rotateY(r() * 0.6); g.scale(larg, long, larg * 0.8);
			g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)); g.translate(base.x, base.y, base.z);
			const p = g.getAttribute("position"), col = new Float32Array(p.count * 3);
			for (let i = 0; i < p.count; i++) {const u = Math.min(1, V(p.getX(i), p.getY(i), p.getZ(i)).sub(base).length() / long), cc = C0.clone().lerp(C1, 0.4 + 0.6 * u); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;}
			g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.deleteAttribute("uv"); g.deleteAttribute("normal"); gs.push(g);
		};
		for (const s of [-1, 1]) {
			// masse gonflée qui tombe sur les tempes (derrière les yeux agrandis, θ > 64°) puis s'écarte un peu en bas
			for (const [az, y, L, w] of [[66, 0.28, 0.5, 0.24], [78, 0.3, 0.6, 0.28], [92, 0.3, 0.62, 0.3], [106, 0.3, 0.6, 0.3], [122, 0.3, 0.56, 0.3], [140, 0.28, 0.5, 0.28]]) pose(s * az + (r() - 0.5) * 4, y, L * (0.92 + r() * 0.16), w, 1.0, 0.32);
			for (const [az, y, L, w] of [[84, 0.06, 0.32, 0.2], [102, 0.04, 0.34, 0.22], [120, 0.06, 0.3, 0.2]]) pose(s * az, y, L, w, 1.0, 0.45);
		}
		for (const az of [156, 170, -170, -156, 180]) pose(az, 0.26, 0.56, 0.3, 1.0, 0.28);
		const m = mergeGeometries(gs)!; m.computeVertexNormals(); return m;
	}, [c, c2]);
	return <mesh geometry={geo} material={memoM("rd-touffes", () => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.75}))} castShadow receiveShadow />;
};
