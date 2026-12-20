// Objets génériques de courrier et de ficelles (kit cubique t4) : enveloppes, colis, pluie de courrier, boîte à ruban,
// pots de yaourt et fil, ciseaux géants, chevalet. Aucune dépendance à un fichier de chaîne : three + react seulement.
// Unités du monde t4 (un personnage fait ~5 de haut ; une feuille A4 tenue en main ~ 1,7 × 2,4).
import React, {useMemo} from "react";
import * as THREE from "three";

const rad = THREE.MathUtils.degToRad;
const std = (color: string, roughness = 0.8, metalness = 0, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness, metalness, ...o});
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const cacheTex = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cacheTex.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheTex.set(cle, t);}
	return t;
};

// ---------------------------------------------------------------- enveloppes et colis
const texEnveloppe = (c: string, timbre: string, face: boolean) => toile(`env-${c}-${timbre}-${face}`, 512, 340, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 512, 340);
	const r = alea(7);
	for (let i = 0; i < 700; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.03 + r() * 0.04})`; g.fillRect(r() * 512, r() * 340, 2 + r() * 3, 2 + r() * 3);}
	g.strokeStyle = "rgba(60,40,20,0.35)"; g.lineWidth = 3;
	if (face) {
		// adresse : traits penchés, timbre à pointillés, cachet
		g.fillStyle = timbre; g.fillRect(400, 28, 78, 96); g.strokeStyle = "#f6f1e4"; g.lineWidth = 6; g.setLineDash([10, 8]); g.strokeRect(400, 28, 78, 96); g.setLineDash([]);
		g.fillStyle = "rgba(255,240,200,0.7)"; g.beginPath(); g.arc(439, 76, 20, 0, 7); g.fill();
		g.strokeStyle = "rgba(30,50,110,0.65)"; g.lineWidth = 5; g.lineCap = "round";
		for (let k = 0; k < 3; k++) {g.beginPath(); g.moveTo(110, 170 + k * 52); const w = 190 + r() * 110; for (let x = 0; x < w; x += 14) g.lineTo(110 + x, 170 + k * 52 - 3 + (x % 28 ? 8 : -8) * r()); g.stroke();}
		g.strokeStyle = "rgba(60,40,20,0.22)"; g.lineWidth = 3; g.beginPath(); g.arc(330, 60, 34, 0, 7); g.stroke();
	} else {
		g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 190); g.lineTo(512, 0); g.stroke();
		g.fillStyle = "rgba(0,0,0,0.05)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 190); g.lineTo(512, 0); g.fill();
	}
});
/** @brique objets — enveloppe cubique à plat (0,9 × 0,6) : adresse penchée et timbre sur la face +z, rabat au dos ; `c` papier, `timbre` couleur du timbre */
export const Enveloppe: React.FC<{c?: string; timbre?: string; taille?: number}> = ({c = "#f1e6cc", timbre = "#c8453a", taille = 1}) => {
	const m = useMemo(() => {const bord = std(c, 0.9); return [bord, bord, bord, bord, new THREE.MeshStandardMaterial({map: texEnveloppe(c, timbre, true), roughness: 0.9}), new THREE.MeshStandardMaterial({map: texEnveloppe(c, timbre, false), roughness: 0.9})];}, [c, timbre]);
	return <mesh material={m} scale={taille} castShadow><boxGeometry args={[0.9, 0.6, 0.035]} /></mesh>;
};
/** @brique objets — colis en papier kraft ficelé (ruban adhésif en croix, étiquette) ; `l` `h` `p` = dimensions (0,9 × 0,7 × 0,7 par défaut), `c` couleur du papier */
export const Colis: React.FC<{l?: number; h?: number; p?: number; c?: string}> = ({l = 0.9, h = 0.7, p = 0.7, c = "#b98a58"}) => {
	const m = useMemo(() => ({k: std(c, 0.95), ruban: std("#d9c08a", 0.5), ficelle: std("#e8dcc0", 0.9), etiq: std("#f4efe2", 0.9)}), [c]);
	return <group>
		<mesh material={m.k} castShadow><boxGeometry args={[l, h, p]} /></mesh>
		<mesh material={m.ruban} position={[0, h / 2 + 0.004, 0]}><boxGeometry args={[0.13, 0.012, p + 0.012]} /></mesh>
		<mesh material={m.ruban} position={[0, 0, p / 2 + 0.004]}><boxGeometry args={[0.13, h + 0.012, 0.012]} /></mesh>
		{/* ficelle en croix */}
		<mesh material={m.ficelle} position={[l * 0.2, h / 2 + 0.012, 0]}><boxGeometry args={[0.025, 0.014, p + 0.03]} /></mesh>
		<mesh material={m.ficelle} position={[l * 0.2, 0, p / 2 + 0.012]}><boxGeometry args={[0.025, h + 0.03, 0.014]} /></mesh>
		<mesh material={m.etiq} position={[-l * 0.22, h * 0.12, p / 2 + 0.008]} rotation={[0, 0, 0.08]}><boxGeometry args={[l * 0.34, h * 0.28, 0.012]} /></mesh>
	</group>;
};
/** @brique objets — pluie d'enveloppes (et de quelques colis) qui tournoient en tombant, bouclée ; `t` = temps (s), zone `largeur` × `profondeur`, chute de `hauteur` (du haut y = hauteur jusqu'au sol y = 0), `vitesse` en unités/s, `n` pièces, `colis` = part de colis (0…1) */
export const PluieEnveloppes: React.FC<{t?: number; n?: number; largeur?: number; profondeur?: number; hauteur?: number; vitesse?: number; colis?: number; graine?: number; taille?: number}> =
	({t = 0, n = 28, largeur = 10, profondeur = 6, hauteur = 18, vitesse = 3.2, colis = 0.12, graine = 3, taille = 1}) => {
		const pieces = useMemo(() => {
			const r = alea(graine);
			const tons = ["#f1e6cc", "#e9d6ae", "#cfe0ee", "#f2d6d6", "#e6e0cf"];
			return Array.from({length: n}, () => ({x: (r() - 0.5) * largeur, z: (r() - 0.5) * profondeur, ph: r(), v: 0.8 + r() * 0.5, sx: 1 + r() * 2.5, sy: 0.8 + r() * 2, sz: 0.5 + r() * 1.5, o: r() * 6.28, c: tons[Math.floor(r() * tons.length)], colis: r() < colis}));
		}, [n, largeur, profondeur, graine, colis]);
		return <group>{pieces.map((q, i) => {
			const y = hauteur - ((t * vitesse * q.v + q.ph * hauteur) % hauteur);
			return <group key={i} position={[q.x + Math.sin(t * 1.4 + q.o) * 0.35, y, q.z]} rotation={[t * q.sx + q.o, t * q.sy, t * q.sz]} scale={taille}>
				{q.colis ? <group scale={0.55}><Colis /></group> : <Enveloppe c={q.c} />}
			</group>;
		})}</group>;
	};
/** @brique objets — petite boîte cadeau à couvercle et ruban noué en croix (nœud à deux boucles) ; ~0,9 de côté ; `c` boîte, `ruban` couleur du ruban */
export const BoiteRuban: React.FC<{c?: string; ruban?: string}> = ({c = "#f2eee6", ruban = "#d7403f"}) => {
	const m = useMemo(() => ({b: std(c, 0.7), r: std(ruban, 0.45, 0, {side: THREE.DoubleSide})}), [c, ruban]);
	return <group>
		<mesh material={m.b} position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.9, 0.6, 0.9]} /></mesh>
		<mesh material={m.b} position={[0, 0.66, 0]} castShadow><boxGeometry args={[0.98, 0.14, 0.98]} /></mesh>
		<mesh material={m.r} position={[0, 0.3, 0]}><boxGeometry args={[0.16, 0.62, 0.92]} /></mesh>
		<mesh material={m.r} position={[0, 0.3, 0]}><boxGeometry args={[0.92, 0.62, 0.16]} /></mesh>
		<mesh material={m.r} position={[0, 0.67, 0]}><boxGeometry args={[0.18, 0.16, 1.0]} /></mesh>
		<mesh material={m.r} position={[0, 0.67, 0]}><boxGeometry args={[1.0, 0.16, 0.18]} /></mesh>
		{[-1, 1].map((s) => <mesh key={s} material={m.r} position={[s * 0.2, 0.9, 0]} rotation={[rad(90), 0, rad(s * 8)]} scale={[1.25, 0.8, 1]}><torusGeometry args={[0.14, 0.045, 6, 12]} /></mesh>)}
		<mesh material={m.r} position={[0, 0.82, 0]}><sphereGeometry args={[0.08, 8, 6]} /></mesh>
	</group>;
};

// ---------------------------------------------------------------- pots de yaourt reliés
/** @brique objets — point d'attache du fil au sommet d'un `PotYaourt` (repère du pot) */
export const SOMMET_POT: [number, number, number] = [0, 0.62, 0];
/** @brique objets — pot de yaourt en carton blanc (bande de couleur, couvercle d'alu percé, nœud rouge) ; ~0,76 de large, 0,62 de haut, base en y = 0 ; attache du fil = `SOMMET_POT` ; `bande` couleur */
export const PotYaourt: React.FC<{bande?: string; noeud?: string}> = ({bande = "#4a86d8", noeud = "#d6342f"}) => {
	const m = useMemo(() => ({b: std("#f6f4ee", 0.7), ba: std(bande, 0.6), al: std("#c9ccd2", 0.35, 0.7), n: std(noeud, 0.5)}), [bande, noeud]);
	return <group>
		<mesh material={m.b} position={[0, 0.31, 0]} castShadow><cylinderGeometry args={[0.38, 0.29, 0.6, 14]} /></mesh>
		<mesh material={m.ba} position={[0, 0.3, 0]}><cylinderGeometry args={[0.352, 0.327, 0.2, 14]} /></mesh>
		<mesh material={m.b} position={[0, 0.605, 0]}><cylinderGeometry args={[0.415, 0.4, 0.045, 14]} /></mesh>
		<mesh material={m.al} position={[0, 0.628, 0]}><cylinderGeometry args={[0.37, 0.4, 0.016, 14]} /></mesh>
		<mesh material={m.n} position={[0, 0.65, 0]}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
	</group>;
};
/** @brique objets — fil (cordelette rouge) entre deux points du repère parent ; `mou` 0…1 = flèche au milieu (fraction de la longueur, vers le bas), `r` = rayon */
export const FilYaourt: React.FC<{a: [number, number, number]; b: [number, number, number]; mou?: number; r?: number; c?: string}> = ({a, b, mou = 0, r = 0.028, c = "#d6342f"}) => {
	const geo = useMemo(() => {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
		const pts = Array.from({length: 25}, (_, i) => {const s = i / 24; return A.clone().lerp(B, s).add(new THREE.Vector3(0, -4 * mou * L * s * (1 - s), 0));});
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 5, false);
	}, [a[0], a[1], a[2], b[0], b[1], b[2], mou, r]);
	return <mesh geometry={geo} material={useMemo(() => std(c, 0.7), [c])} castShadow />;
};

// ---------------------------------------------------------------- ciseaux géants
const GEO_LAME = (() => {
	// lame effilée dans le plan xy, pointe vers +y (de y = 0 au pivot à y = 1,45) ; le dos épais est côté +x
	const s = new THREE.Shape(); s.moveTo(-0.02, -0.12); s.lineTo(0.2, -0.12); s.lineTo(0.17, 0.55); s.lineTo(0.12, 1.45); s.lineTo(-0.02, 0.5); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.07, bevelEnabled: false}); g.translate(0, 0, -0.035); return g;
})();
/** @brique objets — repères de prise des `CiseauxGeants` (repère de l'objet : origine = vis, lames vers +y, avant = +z) : centres des deux anneaux (`gauche` = côté x négatif) selon `ouvert`, et rayon intérieur. Pour tenir à deux mains : une paume dans chaque anneau, pointes vers l'extérieur. */
export const priseCiseaux = (ouvert = 0) => {
	const a = rad(2 + 27 * ouvert);
	// anneau de la moitié s : centre local (-0,3 s ; -1,05 ; 0,045 s), tourné de -s·a autour de la vis
	const c = (s: number): [number, number, number] => {const x = -0.3 * s, y = -1.05, th = -s * a; return [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th), 0.045 * s];};
	return {gauche: c(1), droite: c(-1), rayonAnneau: 0.27};
};
/** @brique objets — ciseaux géants de maire (lames d'acier 1,45, anneaux rouges de 0,27, vis dorée) ; origine = vis, lames vers +y, avant +z ; `ouvert` 0…1 (0 = fermés, 1 = ~54° entre les lames) ; repère des mains : `priseCiseaux(ouvert)` */
export const CiseauxGeants: React.FC<{ouvert?: number; acier?: string; tranche?: string}> = ({ouvert = 0, acier = "#dfe4ea", tranche = "#9aa0a8"}) => {
	const m = useMemo(() => ({acier: std(acier, 0.3, 0.3), tranche: std(tranche, 0.35, 0.4), rouge: std("#cf2e2e", 0.45, 0.1), or: std("#d8b24a", 0.35, 0.8)}), [acier, tranche]);
	const a = rad(2 + 27 * ouvert);
	const moitie = (s: number) => <group rotation={[0, 0, -s * a]} position={[0, 0, s * 0.045]}>
		<mesh geometry={GEO_LAME} material={[m.acier, m.tranche]} scale={[-s, 1, 1]} castShadow />
		{/* manche : barre qui descend de la vis, puis anneau */}
		<mesh material={m.rouge} position={[s * -0.08, -0.62, 0]} rotation={[0, 0, s * 0.18]} castShadow><boxGeometry args={[0.15, 0.95, 0.12]} /></mesh>
		<mesh material={m.rouge} position={[s * -0.3, -1.05, 0]} castShadow><torusGeometry args={[0.27, 0.075, 8, 16]} /></mesh>
	</group>;
	return <group>
		{moitie(1)}{moitie(-1)}
		<mesh material={m.or} position={[0, 0, 0]} rotation={[rad(90), 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.24, 10]} /></mesh>
	</group>;
};

// ---------------------------------------------------------------- chevalet
/** @brique objets — chevalet de bois (deux pieds avant, un pied arrière, tablette) ; les enfants (affiche, panneau) se posent sur le panneau : origine des enfants = centre du panneau (y = 2,75 au-dessus du sol), +z vers l'avant ; `h` hauteur totale (4,6), `larg` écart des pieds */
export const Chevalet: React.FC<{h?: number; larg?: number; children?: React.ReactNode}> = ({h = 4.6, larg = 2.8, children}) => {
	const m = useMemo(() => ({bois: std("#a8794a", 0.85), fonce: std("#7f5632", 0.9)}), []);
	const L = Math.hypot(h, 0.5);
	return <group>
		{[-1, 1].map((s) => <mesh key={s} material={m.bois} position={[s * larg / 2, h / 2, 0]} rotation={[rad(-6), 0, s * rad(-2.5)]} castShadow><boxGeometry args={[0.2, L, 0.2]} /></mesh>)}
		<mesh material={m.bois} position={[0, h / 2, -0.8]} rotation={[rad(18), 0, 0]} castShadow><boxGeometry args={[0.18, h * 0.97, 0.16]} /></mesh>
		<mesh material={m.fonce} position={[0, 1.2, -0.05]} castShadow><boxGeometry args={[larg + 0.2, 0.14, 0.2]} /></mesh>
		<mesh material={m.fonce} position={[0, h * 0.62, -0.18]}><boxGeometry args={[larg, 0.12, 0.12]} /></mesh>
		<mesh material={m.fonce} position={[0, 1.38, 0.2]} castShadow><boxGeometry args={[larg * 0.9, 0.1, 0.42]} /></mesh>
		<group position={[0, 2.75, 0.14]}>{children}</group>
	</group>;
};
