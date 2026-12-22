import {useThree} from "@react-three/fiber";
// « La fille qui arrête la pluie » : lot A (plans 1a à 17d, lignes 1 à 17). Voir FillePluieCommun.tsx pour le format.
// Repères : `FP` (LieuFillePluie) en coordonnées du monde. Personnages : TroupeFillePluie. Aucune géométrie ni texture créée à
// l'image (caches memoG / memoM).
import React, {createElement as h} from "react";
import {AbsoluteFill} from "remotion";
import * as THREE from "three";
import {Angles4} from "./Perso4";
import {VIF, Partie} from "./Anim4";
import {V3} from "./Decor4";
import {FP, ECL_FP} from "./LieuFillePluie";
import {FlaqueCiel, PluieForte, RayonSoleil, colonneRayon} from "./FXFillePluie";
import {GouttesTombent, SacADos, CordonsSweat} from "./AccessoiresFillePluie";
import {FILLETTE, MALO, MALO_MOUILLE, MALO_SANS_SAC, MAMIE, MARIE, MARIEE, NAO, PRIER, SORA, SORA_LAVERIE, figurantPluie, naoBrasCroises, POSE_PARAPLUIE_FP, voisin} from "./TroupeFillePluie";
import {Parapluie} from "../../../../bibliotheque/three/objets/ObjetsPluie";
import {memoM} from "./AccessoiresPont";
import {matUni} from "./Mat4";
import {LingeFil} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Ac, Acteur, L, M, Plan, Vue, act, add, assis, cl, k01, lis, lineaire, mainDe, marche, mix3, mx, passe, paume, pose, rad, suite, tendre, visage, vif, xyz, os} from "./FillePluieCommun";

const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cacheG.get(k) as T | undefined; if (!g) {g = f(); cacheG.set(k, g);} return g;};

const T = FP.toit, R = FP.rue.O, LAV = FP.laverie.O, S = FP.salon, TR = FP.train;
const sin = Math.sin, cos = Math.cos;
/** lacet (degrés) pour regarder de `a` vers `b` */
const vers = (a: V3, b: V3) => (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI;
/** caméra au plan : position à `d` du point `c`, azimut `az` (0 = +z), hauteur `dy` */
const autour = (c: V3, az: number, d: number, dy = 0): V3 => [c[0] + sin(rad(az)) * d, c[1] + dy, c[2] + cos(rad(az)) * d];
const soleil = (cible: V3, o: {r?: number; k?: number; i?: number; o?: number} = {}) => ({cible, r: 2.8, k: 1, ...o});

// ---------------------------------------------------------------- instants (débuts de plans, au début d'un mot)
const T1B = M(1, "il") - 0.05, T2A = L(2) - 0.05, T2B = M(2, "Toutes") - 0.06, T2C = M(2, "Et") - 0.06, T3A = L(3) - 0.06;
const T3B = M(3, "avec") - 0.05, T3C = M(3, "et") - 0.05, T4A = L(4) - 0.05, T4B = M(4, "qui") - 0.02, T4C = M(4, "les") - 0.04, T4D = M(4, "Gratuitement") - 0.06;
const T5A = L(5) - 0.05, T5B = M(5, "à") - 0.05, T6A = L(6) - 0.05, T6B = M(6, "Mais") - 0.05, T7A = L(7) - 0.06, T7B = M(7, "et") - 0.05;
const T7C = M(7, "caleçon") + 0.45, T8A = M(8, "frère") - 0.05, T9A = L(9) - 0.08, T9B = M(9, "et") - 0.03, T10A = L(10) - 0.1;
const T11A = L(11) - 0.05, T12A = L(12) - 0.05, T12B = M(12, "Sora") - 0.05, T13A = L(13) - 0.05, T13B = M(13, "Mais") - 0.05;
const T13C = M(13, "juste") - 0.04, T14A = L(14) - 0.06, T15A = L(15) - 0.05, T16A = L(16) - 0.06, T17A = L(17) - 0.06;
const T17B = M(17, "Vous") - 0.04, T17C = M(17, "des", 0, 1) - 0.04, T17D = M(17, "et") - 0.04;

// ---------------------------------------------------------------- objets
const toile = (w: number, hh: number, f: (g: CanvasRenderingContext2D) => void) => {const c = document.createElement("canvas"); c.width = w; c.height = hh; f(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;};
const plan = (w: number, hh: number) => memoG(`fpa-plan-${w}-${hh}`, () => new THREE.PlaneGeometry(w, hh));
const boite = (x: number, y: number, z: number) => memoG(`fpa-boite-${x}-${y}-${z}`, () => new THREE.BoxGeometry(x, y, z));
const cyl = (r: number, hh: number, n = 24) => memoG(`fpa-cyl-${r}-${hh}-${n}`, () => new THREE.CylinderGeometry(r, r, hh, n));
const mTex = (cle: string, w: number, hh: number, f: (g: CanvasRenderingContext2D) => void, basique = false) => memoM(cle, () => basique
	? new THREE.MeshBasicMaterial({map: toile(w, hh, f), toneMapped: false, side: THREE.DoubleSide})
	: new THREE.MeshStandardMaterial({map: toile(w, hh, f), roughness: 0.6, side: THREE.DoubleSide, emissive: "#ffffff", emissiveIntensity: 0.12, emissiveMap: toile(w, hh, f)}));
const texte = (g: CanvasRenderingContext2D, s: string, x: number, y: number, taille: number, c: string, poids = 900) => {g.fillStyle = c; g.font = `${poids} ${taille}px Outfit, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);};

const Billet: React.FC = () => <group>
	<mesh geometry={boite(1.25, 0.04, 0.66)} material={matUni("#d8566a", 0.6)} />
	<mesh geometry={plan(1.2, 0.62)} position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mTex("fpa-billet", 512, 264, (g) => {g.fillStyle = "#e8788a"; g.fillRect(0, 0, 512, 264); g.strokeStyle = "#fbe4e0"; g.lineWidth = 12; g.strokeRect(14, 14, 484, 236); texte(g, "10", 130, 140, 170, "#8a1f34"); texte(g, "EURO", 360, 80, 60, "#8a1f34"); for (let i = 0; i < 9; i++) {const a = (i / 9) * 6.28; texte(g, "★", 370 + Math.cos(a) * 62, 180 + Math.sin(a) * 52, 26, "#ffd93b");}})} />
</group>;
const Piece2: React.FC = () => <group>
	<mesh geometry={cyl(0.26, 0.08)} material={matUni("#d8c060", 0.3, 0.7)} />
	<mesh geometry={cyl(0.17, 0.09)} material={matUni("#e4e6ea", 0.3, 0.7)} />
	<mesh geometry={plan(0.32, 0.32)} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={memoM("fpa-deux", () => new THREE.MeshBasicMaterial({map: toile(128, 128, (g) => texte(g, "2", 64, 68, 100, "#3a3a40")), transparent: true, toneMapped: false}))} />
</group>;
const Lettre: React.FC = () => <group>
	<mesh geometry={boite(1.7, 1.12, 0.05)} material={matUni("#c8202a", 0.6)} />
	<mesh geometry={plan(1.62, 1.04)} position={[0, 0, 0.031]} material={mTex("fpa-lettre", 648, 416, (g) => {g.fillStyle = "#d62430"; g.fillRect(0, 0, 648, 416); g.fillStyle = "#fbf7ee"; g.fillRect(30, 30, 588, 356); texte(g, "LOYER", 324, 120, 150, "#c8101e"); texte(g, "2 MOIS", 324, 236, 84, "#14141a"); texte(g, "DE RETARD", 324, 326, 84, "#14141a");}, true)} />
</group>;
/** l'écran du site, vertical */
const Site: React.FC = () => <group>
	<mesh geometry={boite(1.74, 2.9, 0.06)} material={matUni("#17171c", 0.35, 0.4)} position={[0, 0, -0.04]} />
	<mesh geometry={plan(1.64, 2.8)} material={mTex("fpa-site", 820, 1400, (g) => {
		const d = g.createLinearGradient(0, 0, 0, 1400); d.addColorStop(0, "#8ccaf8"); d.addColorStop(0.62, "#d8efff"); d.addColorStop(1, "#ffffff"); g.fillStyle = d; g.fillRect(0, 0, 820, 1400);
		g.fillStyle = "#1c2a44"; g.fillRect(0, 0, 820, 70); g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(150, 14, 520, 42, 21); g.fill(); texte(g, "soleil-a-la-demande.fr", 410, 37, 30, "#44506a", 700);
		texte(g, "LE SOLEIL", 410, 170, 118, "#14386a"); texte(g, "POUR 5 €", 410, 290, 132, "#e8601a");
		// soleil souriant
		g.save(); g.translate(172, 520); g.fillStyle = "#ffc41f"; for (let i = 0; i < 14; i++) {g.rotate(6.2832 / 14); g.beginPath(); g.moveTo(-20, -108); g.lineTo(0, -158); g.lineTo(20, -108); g.fill();} g.restore();
		g.fillStyle = "#ffd93b"; g.beginPath(); g.arc(172, 520, 104, 0, 7); g.fill(); g.fillStyle = "#3a2410"; for (const x of [138, 206]) {g.beginPath(); g.arc(x, 500, 13, 0, 7); g.fill();} g.strokeStyle = "#3a2410"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.arc(172, 525, 56, 0.25, 2.9); g.stroke();
		// photo de Sora qui prie
		g.save(); g.translate(560, 585); g.rotate(0.05); g.fillStyle = "#ffffff"; g.fillRect(-175, -215, 350, 440); g.fillStyle = "#9ed0f6"; g.fillRect(-155, -195, 310, 360);
		g.fillStyle = "#e8a81c"; g.beginPath(); g.moveTo(-120, 165); g.lineTo(-72, 30); g.lineTo(72, 30); g.lineTo(120, 165); g.fill();
		g.fillStyle = "#4a4699"; g.beginPath(); g.roundRect(-88, -160, 176, 190, 70); g.fill(); g.fillStyle = "#f4cdb0"; g.beginPath(); g.roundRect(-64, -112, 128, 126, 40); g.fill(); g.fillStyle = "#4a4699"; g.fillRect(-68, -130, 136, 44);
		g.strokeStyle = "#2a2450"; g.lineWidth = 8; for (const x of [-30, 30]) {g.beginPath(); g.arc(x, -52, 17, 0.2, 2.94); g.stroke();} g.beginPath(); g.arc(0, -18, 20, 0.4, 2.7); g.stroke();
		g.fillStyle = "#ffd93b"; g.beginPath(); g.arc(70, -112, 18, 0, 7); g.fill(); g.fillStyle = "#f4cdb0"; g.strokeStyle = "#c8906a"; g.lineWidth = 5; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(0, 30); g.lineTo(s * 44, 112); g.lineTo(0, 112); g.closePath(); g.fill(); g.stroke();}
		texte(g, "Sora, notre soleil", 0, 198, 36, "#2a2a30", 700); g.restore();
		g.fillStyle = "#d8202e"; g.beginPath(); g.roundRect(120, 880, 580, 150, 75); g.fill(); texte(g, "RÉSERVER", 410, 960, 88, "#ffffff");
		texte(g, "Partout en ville", 410, 1110, 60, "#14386a");
	}, true)} />
</group>;
const Portable: React.FC<{p: V3}> = ({p}) => <group position={p}>
	<mesh geometry={boite(1.45, 0.08, 0.95)} position={[0, 0.04, 0]} material={matUni("#b8bcc4", 0.3, 0.7)} />
	<mesh geometry={plan(1.25, 0.55)} position={[0, 0.085, -0.1]} rotation={[-Math.PI / 2, 0, 0]} material={matUni("#22242c", 0.6)} />
	<group position={[0, 0.08, 0.47]} rotation={[0.3, 0, 0]}>
		<mesh geometry={boite(1.45, 0.95, 0.06)} position={[0, 0.48, 0]} material={matUni("#a8acb6", 0.3, 0.7)} />
		<mesh geometry={plan(1.33, 0.83)} position={[0, 0.48, -0.035]} rotation={[0, Math.PI, 0]} material={memoM("fpa-ecran-allume", () => new THREE.MeshBasicMaterial({color: "#bfe4ff", toneMapped: false}))} />
		<mesh geometry={cyl(0.13, 0.02)} position={[0, 0.5, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={matUni("#ffd93b", 0.4)} />
	</group>
</group>;
/** petite porte vitrée de la laverie (charnière à droite) */
const PorteLaverie: React.FC<{ouvert: number}> = ({ouvert}) => <group position={add(LAV, [6.55, 0, 0.14])} rotation={[0, ouvert * 1.55, 0]}>
	<group position={[-1.52, 3.3, 0]}>
		<mesh geometry={boite(2.9, 5.6, 0.04)} material={memoM("fpa-porte-verre", () => new THREE.MeshStandardMaterial({color: "#cfe0e8", transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false}))} />
		{([[-1.45, 0, 0.16, 5.8], [1.45, 0, 0.16, 5.8], [0, 2.85, 3.05, 0.16], [0, -2.85, 3.05, 0.3]] as number[][]).map(([x, y, w, hh], i) => <mesh key={i} geometry={boite(w, hh, 0.14)} position={[x, y, 0]} material={matUni("#3a8a8a", 0.4, 0.4)} />)}
		<mesh geometry={boite(0.12, 1.1, 0.14)} position={[-1.1, -0.2, -0.12]} material={matUni("#d8dce2", 0.25, 0.9)} />
	</group>
</group>;
const Panier: React.FC = () => <group>
	<mesh geometry={boite(1.9, 0.1, 1.2)} position={[0, -0.45, 0]} material={matUni("#b8884a", 0.8)} />
	{([[0, 0.55, 2.0, 0.1], [0, -0.55, 2.0, 0.1], [0.95, 0, 0.1, 1.2], [-0.95, 0, 0.1, 1.2]] as number[][]).map(([x, z, w, d], i) => <mesh key={i} geometry={boite(w, 0.9, d)} position={[x, 0, z]} material={matUni("#c89858", 0.8)} castShadow />)}
	<mesh geometry={boite(1.3, 0.5, 0.9)} position={[-0.2, 0.3, 0]} rotation={[0.05, 0.2, 0.1]} material={matUni("#3a5a9a", 0.9)} />
	<mesh geometry={boite(0.9, 0.4, 0.8)} position={[0.45, 0.42, 0]} rotation={[-0.1, -0.3, -0.12]} material={matUni("#f2f0ea", 0.9)} />
</group>;
/** givre : éclats pâles posés au bout des doigts */
const GIVRE: V3[] = Array.from({length: 26}, (_, i) => [sin(i * 2.4) * 0.52 * (0.6 + 0.4 * sin(i)), -0.05 - ((i * 0.37) % 0.55), cos(i * 2.4) * 0.53]);
const Givre: React.FC<{k: number}> = ({k}) => <>
	{GIVRE.map((p, i) => <mesh key={i} geometry={memoG("fpa-givre", () => new THREE.OctahedronGeometry(1, 0))} position={p} rotation={[i, i * 2, 0]} scale={0.045 * cl(k * 2 - i / 26, 0, 1)} material={memoM("fpa-givre-m", () => new THREE.MeshStandardMaterial({color: "#dff2ff", emissive: "#8ac8ff", emissiveIntensity: 0.55, roughness: 0.15, flatShading: true}))} />)}
	<mesh geometry={boite(1.03, 0.34, 1.03)} position={[0, 0.02, 0]} material={memoM("fpa-givre-voile", () => new THREE.MeshStandardMaterial({color: "#a8d8ff", transparent: true, opacity: 0.42, depthWrite: false, roughness: 0.1}))} />
</>;
const Vapeur: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => <group position={p}>
	{Array.from({length: 7}, (_, i) => {const u = (t * 0.55 + i / 7) % 1;
		return <sprite key={i} position={[sin(i * 2.2) * 0.6 + sin(t * 2 + i) * 0.1, u * 1.6, 0.25]} scale={[(0.12 + u * 0.22) * k * (1 - u * u), (0.5 + u * 0.8) * k * (1 - u * u), 1]}
			material={memoM("fpa-vapeur", () => new THREE.SpriteMaterial({map: toile(128, 128, (g) => {const d = g.createRadialGradient(64, 64, 4, 64, 64, 62); d.addColorStop(0, "rgba(255,255,255,0.55)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);}), transparent: true, depthWrite: false}))} />;})}
</group>;

// ---------------------------------------------------------------- trou de ciel et rayon propres à la chaîne A (1a, 7b)
/** disque de ciel bleu franc, bord de nuages mince et irrégulier (percée dans le plafond d'orage) */
const matTrou = () => memoM("fpa-trou", () => new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, map: toile(1024, 1024, (g) => {
	const bord = (r: number, ph: number) => {g.beginPath(); for (let i = 0; i <= 140; i++) {const a = i / 140 * Math.PI * 2, k = r * (1 + 0.035 * sin(a * 7 + ph) + 0.028 * sin(a * 13 + ph * 2) + 0.012 * sin(a * 31 + ph));
		const x = 512 + cos(a) * k, y = 512 + sin(a) * k; if (i) g.lineTo(x, y); else g.moveTo(x, y);} g.closePath();};
	g.filter = "blur(22px)"; g.fillStyle = "rgba(40,48,66,0.95)"; bord(478, 0.4); g.fill();
	g.filter = "blur(9px)"; g.fillStyle = "#e8eef8"; bord(432, 1.3); g.fill();
	g.filter = "blur(5px)"; const d = g.createRadialGradient(512, 512, 40, 512, 512, 400); d.addColorStop(0, "#0a5fe0"); d.addColorStop(0.65, "#1a7cf0"); d.addColorStop(1, "#55adff"); g.fillStyle = d; bord(398, 2.1); g.fill();
	g.filter = "blur(8px)"; g.fillStyle = "rgba(255,255,255,0.85)";
	for (const [x, y, r] of [[300, 380, 30], [336, 372, 38], [374, 386, 26], [660, 640, 28], [696, 630, 36], [730, 648, 24]]) {g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();}
	g.filter = "none";})}));
const Trou: React.FC<{p: V3; vers: V3; r: number}> = ({p, vers, r}) => {
	const q = React.useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(vers[0] - p[0], vers[1] - p[1], vers[2] - p[2]).normalize()), [p, vers]);
	return <mesh geometry={plan(1, 1)} position={p} quaternion={q} scale={[r * 2.35, r * 2.35, 1]} material={matTrou()} renderOrder={-20} />;
};
/** tache de lumière chaude (halo additif) derrière un objet */
const matTache = () => memoM("fpa-tache", () => new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, map: toile(256, 256, (g) => {
	const d = g.createRadialGradient(128, 128, 20, 128, 128, 126); d.addColorStop(0, "rgba(255,214,80,0.85)"); d.addColorStop(0.55, "rgba(255,196,50,0.45)"); d.addColorStop(1, "rgba(255,180,30,0)"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);})}));
const entre = (a: V3, b: V3, k: number): V3 => mix3(a, b, k);

// ---------------------------------------------------------------- repères de temps (2D)
const Repere: React.FC<{d: number; s: string; duree: number}> = ({d, s, duree}) => d > duree ? null : (
	<AbsoluteFill style={{alignItems: "center", paddingTop: 230}}>
		<div style={{fontFamily: "Outfit", fontWeight: 900, fontSize: 92, color: "#fff", WebkitTextStroke: "15px #0d0d10", paintOrder: "stroke fill", transform: `scale(${0.8 + 0.2 * passe(d, 0, 0.12)})`, opacity: 1 - passe(d, duree - 0.15, duree)}}>{s}</div>
	</AbsoluteFill>);

// ---------------------------------------------------------------- Sora qui prie (1a à 2c)
const SORA_P = T.sora;
const sora = (t: number, o: Partial<Acteur> = {}) => act("Sora", t, SORA, {pos: SORA_P, a: PRIER, expr: "calme", ouverts: false, parties: ["cou", "taille", "racine"] as Partie[], flotte: 0.22, ...o});
/** vent qui se lève autour de Sora : filets pâles qui tournent */
const Vent: React.FC<{t: number; p: V3; k: number}> = ({t, p, k}) => <group position={p}>
	{Array.from({length: 9}, (_, i) => {const a = t * 4.5 + i * 2.4, y = ((t * 1.3 + i * 0.61) % 3) + 0.2;
		return <mesh key={i} geometry={memoG("fpa-vent", () => new THREE.TorusGeometry(1, 0.018, 4, 20, 1.3))} position={[0, y, 0]} rotation={[Math.PI / 2, 0, a]} scale={(2.9 + (i % 3) * 0.35) * (k > 0.01 ? 1 : 0)}
			material={memoM("fpa-vent-m", () => new THREE.MeshBasicMaterial({color: "#eef4ff", transparent: true, opacity: 0.22, depthWrite: false}))} />;})}
</group>;
/** gouttes qui tombent des coudes et de l'ourlet (ciré ruisselant) */
const Ruisselle: React.FC<{p: Acteur; t: number; sol?: number}> = ({p, t, sol = 0}) => {const b = os(p).bras; return <>
	<GouttesTombent p={xyz(b[0].coude)} t={t} sol={sol} n={3} r={0.06} />
	<GouttesTombent p={xyz(b[1].coude)} t={t + 0.3} sol={sol} n={3} r={0.06} />
</>;};

// ---------------------------------------------------------------- Malo / Nao
const MALO_2C = add(SORA_P, [2.0, 0, 4.8]);
const NAO_A = T.nao, NAO_B = add(T.nao, [0, 0, 1.2]);

// ---------------------------------------------------------------- train : places
const MT_Z = add(TR.sieges[0], [0, 0, -0.9]) as V3, ST_Z = add(TR.sieges[1], [0, 0, 0.9]) as V3;   // Malo z −2,1 ; Sora z +2,1
const COUSSIN = add(TR.O, [-2.75, 1.72, 0]);
const PALME_S = add(TR.O, [-2.3, 2.3, 0.7]), PALME_M = add(TR.O, [-2.3, 2.5, -0.44]);
/** Sora endormie contre Malo : `p` 0 = assise droite, 1 = penchée vers son épaule (vers sa gauche) */
export const soraTrain = (t: number, p: number, o: Partial<Acteur> = {}) => tendre(act("Sora", t, SORA, {pos: ST_Z, lacet: 90, expr: "fermes", ouverts: false, parties: ["cou", "taille", "epaules"] as Partie[], vif: 1.0, flotte: 0,
	a: assis({taille: [-3, mx(-1, -11, p), 0], cou: [mx(4, -7, p), mx(0, -6, p), mx(-2, -21, p)], brasD: [28, 2, 52, 30, 10], brasG: [30, 2, 30]}), ...o}), 1, PALME_S);
export const maloTrain = (t: number, o: Partial<Acteur> = {}, a: Angles4 = {}) => tendre(act("Malo", t, MALO_SANS_SAC, {pos: MT_Z, lacet: 90, parties: ["cou", "taille", "epaules"] as Partie[], vif: 1.0,
	a: assis({cou: [3, -6, 0], brasD: [30, 14, 25], brasG: [28, 2, 52, 30, 10], ...a}), ...o}), -1, PALME_M);
/** Cache aussi les barres et poteaux du même côté. Cache les poignées suspendues côté banquette des personnages (x = −2,6) : elles passaient devant les visages. Rétablies au démontage. */
const SansPoignees: React.FC = () => {
	const scene = useThree((s) => s.scene);
	React.useLayoutEffect(() => {
		const vus: THREE.Object3D[] = [];
		scene.traverse((o) => {const gc = (o as THREE.Mesh).geometry?.type; const gp = ((o as THREE.Mesh).geometry as unknown as {parameters?: {height?: number}} | undefined)?.parameters; const poteau = (gp?.height ?? 0) > 3 && o.position.y > 2; const rail = Math.abs(Math.abs(o.position.x) - 2.6) < 0.01 && o.position.y > 3; if (gc === "CylinderGeometry" && (poteau || rail) && Math.abs(o.position.z) < 14 && o.visible) {o.visible = false; vus.push(o);} const g = (o as THREE.Mesh).geometry, p = o.parent; if (g?.type === "TorusGeometry" && p && Math.abs(Math.abs(p.position.x) - 2.6) < 0.01 && Math.abs(p.position.z) < 14 && p.visible) {p.visible = false; vus.push(p);}});
		return () => vus.forEach((o) => {o.visible = true;});
	});
	return null;
};
const Coussin: React.FC = () => <group position={COUSSIN}><SansPoignees />
	<mesh geometry={boite(1.15, 0.62, 1.5)} material={matUni("#8a3a4a", 0.95)} castShadow receiveShadow />
	<mesh geometry={boite(1.19, 0.08, 1.54)} material={matUni("#e0b060", 0.9)} />
</group>;
const Mains: React.FC<{t: number; givre?: number; s: Acteur; m: Acteur}> = ({givre = 0, s}) => <>
	{givre > 0 && <group matrixAutoUpdate={false} matrix={mainDe(s, 1)}><Givre k={givre} /></group>}
</>;
/** reflets de la ville qui passent sur les visages */
const Reflets: React.FC<{t: number}> = ({t}) => {const u = (t * 0.75) % 1; return <pointLight position={add(TR.O, [1.2, 5.2, mx(7, -7, u)])} color={Math.floor(t * 0.75) % 2 ? "#ffb060" : "#70b8ff"} intensity={38 * sin(Math.PI * u)} distance={11} decay={2} />;};

// ---------------------------------------------------------------- plans
const LUM_TRAIN = {etal: {expo: 1.12, sat: 0.18}};

export const PLANS_A: Plan[] = [
	// 1a : image choc
	{n: "1a", t: 0, lum: "pluie", st: 640, kf: lineaire,
		vue: {de: add(SORA_P, [0.9, 3.7, 9.6]), a: add(SORA_P, [-0.2, 3.5, 11.3]), vers: add(SORA_P, [0, 6.9, 0]), aVers: add(SORA_P, [0, 7.2, 0]), fov: 63},
		lieu: {zone: "toit", pluie: 0.001, linge: false}, sujet: add(SORA_P, [0, 4.6, 0]),
		jeu: ({t}) => {const s = sora(t, {a: {...PRIER, brasD: [12, -11, 66, 15, 0, 0], brasG: [12, -11, 66, 15, 0, 0], epaules: [0.55, 0.05, 0.75], taille: [-1 + 1.5 * sin(t * 2.4), 1.2 * sin(t * 1.7), 2 * sin(t * 1.3)]}}); const ciel = add(SORA_P, [0, 28, -24]), haut = entre(ciel, SORA_P, 0.14);
			return <><Ac {...s} /><Ruisselle p={s} t={t} />
				<Trou p={ciel} vers={add(SORA_P, [0, 3, 10])} r={8.6} />
				<RayonSoleil de={haut} vers={add(SORA_P, [0, 0.02, 0])} r={2.7} t={t} i={3.4} o={0.5} c="#ffd463" tache={0.5} grains={320} />
				<pointLight position={add(SORA_P, [0.5, 5.7, 2.4])} color="#ffe9c8" intensity={4} distance={4.5} decay={2} />
				<PluieForte t={t} force={1} sol={-26} rideaux={false} colonnes={[colonneRayon(ciel, SORA_P, 3.4)]} /></>;}},
	// 1b : la ville, une seule tache de soleil
	{n: "1b", t: T1B, lum: "pluie", st: 1360, kf: lineaire,
		vue: {de: add(SORA_P, [19, 30, 37]), a: add(SORA_P, [24, 37.5, 47]), vers: add(SORA_P, [0, -3, -4]), fov: 52},
		lieu: {zone: "toit", soleil: soleil(SORA_P)}, sujet: add(SORA_P, [0, 3, 0]), ecl: {brume: ["#8e98aa", 60, 520]},
		jeu: ({t}) => <Ac {...sora(t)} />},
	// 2a : le mur d'affiches
	{n: "2a", t: T2A, lum: "pluie", st: 1360, zooms: [[M(2, "disparu") - 0.03, 0.17]],
		vue: (t, d) => {const z = mx(-2.0, -0.1, lineaire(k01(d, 0, T2B - T2A))); return {de: add(R, [-2.7, 4.2, -5.6 + z]), vers: add(R, [-8.85, 3.65, 0.3 + z * 0.8]), fov: 52};},
		lieu: {zone: "rue"}, sujet: add(R, [-8.8, 3.6, 0]),
		jeu: ({t, d}) => {const z = 4.6 - d * 1.6; return <Ac {...act("Passant1", t, figurantPluie(2), {pos: add(R, [-7.3, 0, z]), lacet: 0, a: {...marche(t), brasD: POSE_PARAPLUIE_FP.brasD}, parties: ["cou"] as Partie[]})} />;}},
	// 2b : toutes, sauf une
	{n: "2b", t: T2B, lum: "pluie", st: 1360,
		vue: {de: autour(add(SORA_P, [0, 4.4, 0]), 34, 9.6, 0.1), a: autour(add(SORA_P, [0, 4.5, 0]), 30, 8.0, 0.1), vers: add(SORA_P, [0, 4.4, 0]), aVers: add(SORA_P, [0, 4.6, 0]), fov: 40},
		lieu: {zone: "toit", soleil: soleil(SORA_P), linge: false}, sujet: add(SORA_P, [0, 4.7, 0]),
		jeu: ({t}) => {const u = passe(t, M(2, "sauf") - 0.05, M(2, "une") + 0.25);
			return <Ac {...sora(t, {ouverts: false, expr: [[0, "fermes"], [M(2, "sauf") + 0.05, "tendre"], [M(2, "une") + 0.1, "tendre"]], regard: [0, 0.5 * u],
				a: {...PRIER, cou: [mx(10, -15, u), mx(0, 8, u), 0], taille: [mx(0, -4, u), 0, 0]}})} />;}},
	// 2c : Malo la regarde
	{n: "2c", t: T2C, lum: "pluie", st: 1400,
		vue: (t, d, dur) => {const k = lis(k01(d, 0, dur)), de = add(SORA_P, [mx(-0.6, -0.3, k), 5.2, mx(12.4, 11.6, k)]); const az = rad(8.5); return {de, vers: [de[0] + sin(az) * 8, 4.5, de[2] - cos(az) * 8], fov: 53};},
		lieu: {zone: "toit", soleil: soleil(SORA_P), linge: false}, sujet: add(SORA_P, [0, 4.6, 0]), rayon: 4,
		jeu: ({t}) => {const u = passe(t, T2C + 0.25, M(2, "amoureux") + 0.2);
			return <><Ac {...sora(t, {expr: "calme", a: {...PRIER, brasD: [20, -10, 70, 15, 0, 0], brasG: [20, -10, 70, 15, 0, 0], cou: [-7, 8, 0]}})} />
				<Ac {...act("Malo", t, MALO_SANS_SAC, {pos: MALO_2C, lacet: vers(MALO_2C, SORA_P), expr: [[0, "neutre"], [M(2, "amoureux") - 0.05, "gene"]], regard: [0.3 * u, 0], humeur: "attentif",
					a: {cou: [mx(2, 6, u), mx(4, 72, u), 0], taille: [2, 0, mx(0, 7, u)], brasD: [mx(4, 14, u), 6, mx(8, 40, u)], brasG: [4, 6, 8]}, parties: ["cou", "taille", "racine", "jambeD", "jambeG", "epaules"] as Partie[]})} /></>;}},
	// 3a : Malo arrive
	{n: "3a", t: T3A, lum: "pluie", st: 1380, kf: lineaire, voile: ({d}) => <Repere d={d} s="3 MOIS PLUS TÔT" duree={1.55} />,
		vue: (t, d) => {const z = -3 + 2.0 * d; return {de: add(R, [1.2, 4.9, z + 12.5 - 0.5 * d]), vers: add(R, [2.0, 3.9, z]), fov: 46};},
		ecl: {face: {c: "#fff0e0", i: 5.5, az: 0, el: 8}}, lieu: {zone: "rue"}, sujet: (t) => add(R, [2.0, 4.6, -3 + 2.0 * (t - T3A)]),
		jeu: ({t, d}) => {const m = marche(t);
			return <><Ac {...act("Malo", t, MALO_MOUILLE, {pos: add(R, [2.0, 0, -3 + 2.0 * d]), lacet: 0, expr: "malheureux", humeur: "las", parties: ["cou"] as Partie[], a: {...m, epaules: [0.25, -0.1, 0.2], cou: [13 + 2 * sin(t * 3), 0, 3], taille: [12, 0, 0], brasD: [(m.brasD?.[0] ?? 0) * 0.45, 3, 12], brasG: [(m.brasG?.[0] ?? 0) * 0.45, 3, 12]}})} />
				{[[-1.6, -9, 1.1, 0, 0], [5.8, -6, -1.0, 180, 1], [-7.4, 9, -1.2, 180, 5]].map(([x, z, v, l, g], i) => <Ac key={i} {...act(`P${g}`, t + i, figurantPluie(g), {pos: add(R, [x, 0.25, z + v * d]), lacet: l, a: {...marche(t + i * 0.4), brasD: POSE_PARAPLUIE_FP.brasD}, parties: ["cou"] as Partie[]})} />)}</>;}},
	// 3b : douze euros dans la main
	{n: "3b", t: T3B, lum: "pluie", st: 1430, zooms: [[M(3, "douze") - 0.02, 0.07]],
		vue: {de: add(R, [1.0, 6.5, 8.2]), a: add(R, [0.85, 6.3, 7.4]), vers: add(R, [0.3, 4.05, 1.0]), fov: 38}, lieu: {zone: "rue"}, sujet: add(R, [0.4, 4.4, 0.4]),
		jeu: ({t}) => {const u = passe(t, T3B, T3B + 0.4);
			const m = act("Malo", t, MALO_MOUILLE, {pos: add(R, [1.0, 0, 0]), lacet: 0, expr: "triste", humeur: "las", regard: [-0.3, -0.7], parties: ["cou", "taille"] as Partie[],
				a: {cou: [mx(8, 7, u), -12, 4], taille: [4, 0, 4], brasD: [mx(26, 40, u), -6, mx(52, 66, u)], brasG: [5, 6, 14]}});
			const p = paume(m, -1);
			return <><Ac {...m} />
				<group position={[p[0] + 0.05, p[1] + 0.62, p[2] - 0.2]} rotation={[0.35, -0.12, 0.05]}><Billet /></group>
				<group position={[p[0] + 0.58, p[1] + 0.72, p[2] + 0.18]} rotation={[0.35, 0.3, 0]}><Piece2 /></group></>;}},
	// 3c : le sac qui dégouline
	{n: "3c", t: T3C, lum: "pluie", st: 1400, kf: lineaire,
		vue: {de: add(R, [2.4, 2.9, 7.4]), a: add(R, [1.9, 2.4, 6.4]), vers: add(R, [1.0, 2.9, 0]), aVers: add(R, [1.0, 2.35, 0]), fov: 31}, lieu: {zone: "rue"}, sujet: add(R, [1.0, 3.0, 1.0]),
		jeu: ({t}) => {const manche = h("group", {position: [1.02, 1.72, -1.24], rotation: [0.14, 0, 0.12 + 0.07 * sin(t * 4)]},
				h("mesh", {geometry: boite(0.46, 1.25, 0.3), material: matUni("#6a707c", 0.35), position: [0.06, -0.55, -0.1], castShadow: true}),
				h("mesh", {geometry: boite(0.5, 0.2, 0.34), material: matUni("#474c56", 0.35), position: [0.06, -1.22, -0.1]}));
			const m = act("Malo", t, {...MALO_MOUILLE, extraBuste: h(React.Fragment, null, h(CordonsSweat), h(SacADos, {c: "#1f2a4a", mouille: true}), manche)}, {pos: add(R, [1.0, 0, 0]), lacet: 180, humeur: "las", parties: ["cou", "taille", "racine", "epaules"] as Partie[], a: {cou: [14, 0, 0], taille: [8, 0, 6 * sin(t * 2.6)], brasD: [4, 9, 8], brasG: [4, 9, 8]}});
			return <><Ac {...m} />{[[0.25, 1.9, 1.3], [1.5, 2.1, 1.25], [1.75, 3.0, 1.2], [0.45, 2.6, 1.45]].map(([x, y, z], i) => <GouttesTombent key={i} p={add(R, [x, y, z])} t={t + i * 0.23} n={3} r={0.048} />)}</>;}},
	// 4a : la laverie
	{n: "4a", t: T4A, lum: "laverie", st: 1400, kf: vif,
		vue: {de: add(LAV, [-1.7, 5.5, -16.5]), a: add(LAV, [-0.4, 5.2, -13.6]), vers: add(LAV, [2.6, 3.5, -1]), fov: 52}, lieu: {zone: "laverie"}, sujet: add(LAV, [5, 4.6, -1.8]),
		jeu: ({t, d}) => {const u = k01(d, 0.1, 1.1), m = marche(t);
			return <><PorteLaverie ouvert={passe(d, 0, 0.45)} />
				<Ac {...act("Malo", t, MALO_MOUILLE, {pos: add(LAV, [2.7, 0, mx(-1.0, -3.8, u)]), lacet: 180 + 10 * passe(d, 0.5, 1.1), expr: [[0, "neutre"], [T4A + 0.6, "surpris"]], regard: [0.6 * passe(d, 0.5, 0.9), 0], humeur: "attentif", parties: ["cou"] as Partie[],
					a: {...m, cou: [4, mx(0, 30, passe(d, 0.5, 1.0)), 0], brasD: [(m.brasD?.[0] ?? 0) * 0.4, 4, 14], brasG: [(m.brasG?.[0] ?? 0) * 0.4, 4, 14]}})} /></>;}},
	// 4b : Sora au comptoir
	{n: "4b", t: T4B, lum: "laverie", st: 1420,
		vue: {de: add(LAV, [1.0, 6.2, -5.4]), a: add(LAV, [1.3, 5.9, -7.0]), vers: add(LAV, [3.9, 4.05, -17.5]), fov: 37}, lieu: {zone: "laverie"}, sujet: add(FP.laverie.sora, [0, 4.6, 0]), rayon: 3,
		jeu: ({t}) => {const g = passe(t, M(4, "proposé") - 0.15, M(4, "proposé") + 0.2) - passe(t, M(4, "les") + 0.05, M(4, "les") + 0.45), v = passe(t, M(4, "sécher") - 0.1, M(4, "sécher") + 0.3);
			const s = act("Sora", t, SORA_LAVERIE, {pos: FP.laverie.sora, lacet: 4, expr: [[0, "tendre"], [M(4, "proposé") + 0.1, "joie"]], regard: [0.2, 0], humeur: "joyeux", parties: ["cou", "taille", "epaules"] as Partie[], flotte: 0,
				a: {cou: [3 + 10 * g, -30 * g, -6 * v], taille: [3, -5 * g, -8 * g], brasD: [mx(8, 34, g), mx(6, 24, g), mx(12, 40, g)], brasG: [6, 6, 12], epaules: [0, 0.14 * v, 0]}});
			const m = act("Malo", t, MALO_SANS_SAC, {pos: add(FP.laverie.malo, [1.4, 0, 0]), lacet: 188, expr: "surpris", parties: ["cou", "taille", "racine", "jambeD", "jambeG"] as Partie[], a: {cou: [2 + 9 * v, 8, 0], brasD: [5, 6, 12], brasG: [5, 6, 12]}});
			return <><Ac {...s} /><Ac {...m} /></>;}},
	// 4c : insert du hublot (le sweat qui tourne)
	{n: "4c", t: T4C, lum: "laverie", st: 1400, kf: lineaire,
		vue: {de: add(LAV, [0.5, 2.35, -1.9]), a: add(LAV, [-0.5, 2.2, -2.3]), vers: FP.laverie.hublot(0), fov: 37}, lieu: {zone: "laverie"}, sujet: FP.laverie.hublot(0), rayon: 3,
		jeu: () => null},
	// 4d : Malo étonné
	{n: "4d", t: T4D, lum: "laverie", st: 1400, zooms: [[M(4, "Gratuitement") + 0.1, 0.1]],
		vue: {de: add(LAV, [4.6, 3.9, -4.5]), a: add(LAV, [4.0, 3.85, -4.7]), vers: add(LAV, [-3.4, 3.65, -5.75]), fov: 42}, lieu: {zone: "laverie"}, sujet: add(LAV, [-2.9, 3.6, -5.5]), rayon: 3,
		jeu: ({t}) => {const u = passe(t, T4D, T4D + 0.4);
			return <Ac {...act("Malo", t, MALO_SANS_SAC, {pos: add(LAV, [-2.9, 0, -5.75]), lacet: 78, expr: [[0, "neutre"], [T4D + 0.12, "surpris"]], regard: [-0.3 + 0.3 * u, 0], humeur: "attentif", parties: ["cou", "brasD", "brasG", "epaules"] as Partie[],
				a: {taille: [mx(10, -4, u), 0, mx(6, -4, u)], cou: [mx(8, -8, u), mx(-20, 8, u), 0], brasD: [mx(8, 18, u), 12, mx(14, 34, u)], brasG: [mx(8, 6, u), 8, mx(14, 10, u)]}})} />;}},
	// 5a : elle étend ses habits
	{n: "5a", t: T5A, lum: "pluie", st: 1400, kf: lineaire,
		vue: {de: add(T.O, [3.7, 5.3, 6.7]), a: add(T.O, [2.5, 5.1, 6.6]), vers: add(T.O, [-7.9, 3.65, 6.35]), fov: 59}, lieu: {zone: "toit", pluie: 0.5}, sujet: add(T.O, [-7.9, 4.5, 7.0]), rayon: 4,
		jeu: ({t}) => {const u = passe(t, M(5, "étendu") - 0.25, M(5, "étendu") + 0.2), pince = passe(t, M(5, "habits") - 0.1, M(5, "habits") + 0.15);
			const s = act("Sora", t, SORA, {pos: add(T.O, [-8.25, 0, 4.9]), lacet: 163, expr: [[0, "sourire"], [M(5, "habits") + 0.1, "joie"]], regard: [-0.2, 0.3], humeur: "joyeux", parties: ["cou", "racine"] as Partie[], flotte: 0.15,
				a: {brasD: [mx(40, 52, u) - 4 * pince, 24, mx(36, 30, u)], brasG: [mx(84, 108, u), 28, mx(34, 8, u)], taille: [mx(8, -3, u), 0, 0], cou: [mx(-6, -12, u), -46 - 6 * pince, 0], jambeD: [0, 2 + 3 * u], jambeG: [0, 2]}});
			const m = act("Malo", t, MALO_SANS_SAC, {pos: add(T.O, [-7.7, 0, 8.45]), lacet: 156, expr: [[0, "neutre"], [M(5, "tes"), "sourire"]], regard: [-0.4, 0.1], parties: ["cou", "taille", "racine", "jambeD", "jambeG"] as Partie[],
				a: {brasD: [42, -10, 52], brasG: [42, -10, 52], taille: [-4 + 2 * sin(t * 2), 0, 0], cou: [-4 + 7 * pince, -40, 3]}});
			const a = paume(s, -1), b = paume(s, 1), c = mix3(a, b, 0.5), mc = mix3(paume(m, -1), paume(m, 1), 0.5), lm = m.lacet;
			return <><Ac {...s} /><Ac {...m} />
				<group position={[c[0], c[1] - 0.55, c[2]]} rotation={[0, rad(s.lacet) + 0.06 * sin(t * 5), 0.05 * sin(t * 3.3)]}>
					<mesh geometry={boite(1.5, 1.15, 0.07)} material={matUni("#3a5a9a", 0.9)} castShadow />
					{[-0.66, 0.66].map((x) => <mesh key={x} geometry={boite(0.34, 0.75, 0.075)} position={[x * 1.32, 0.18, 0]} rotation={[0, 0, x * 0.7]} material={matUni("#34528c", 0.9)} />)}
				</group>
				<group position={[a[0], a[1] + 0.12, a[2] + 0.55]}><mesh geometry={boite(0.14, 0.46, 0.18)} material={matUni("#d8a860", 0.7)} /></group>
				<group position={[mc[0] + sin(rad(lm)) * 0.35, mc[1] + 0.15, mc[2] + cos(rad(lm)) * 0.35]} rotation={[0, rad(lm), 0]}><Panier /></group></>;}},
	// 5b : le petit portail rouge
	{n: "5b", t: T5B, lum: "pluie", st: 1430, kf: lineaire, zooms: [[M(5, "portail") - 0.03, 0.08]],
		vue: {de: add(T.portail, [0, 1.0, 12.4]), a: add(T.portail, [0, 2.2, 11.6]), vers: add(T.portail, [0, 3.9, 0]), aVers: add(T.portail, [0, 4.6, 0]), fov: 58},
		lieu: {zone: "toit", linge: false}, sujet: add(T.portail, [0, 4.5, 0]), rayon: 6,
		jeu: ({t}) => <LingeFil a={add(T.portail, [1.7, 4.4, -1.6])} b={add(T.portail, [7.5, 4.4, -1.6])} mou={0.35} t={t} vent={1.2} items={[{k: "chemise", at: 0.16, c: "#6a6e76"}, {k: "chemise", at: 0.55, c: "#3a5a9a"}]} />},
	// 6a : la flaque, un ciel bleu
	{n: "6a", t: T6A, lum: "pluie", st: 1430, zooms: [[M(6, "ciel") - 0.02, 0.1]],
		vue: (t, d, dur) => {const k = lineaire(k01(d, 0, dur)); return {de: add(T.flaque, [0, mx(8, 6.8, k), 0.05]), vers: T.flaque, fov: 50, penche: mx(-9, 9, k)};},
		lieu: {zone: "toit", linge: false, pluie: 0}, sujet: T.flaque, rayon: 4,
		// flaque redessinée par-dessus celle du décor avec peu de ronds (ceux du décor faisaient « bulles de savon »)
		jeu: ({t}) => <><group position={add(T.flaque, [0, 0.008, 0])}><FlaqueCiel t={t} r={T.flaqueR} pluie={0.04} /></group><PluieForte t={t} force={0.3} sol={-26} rideaux={false} /></>},
	// 6b : Malo lève la tête, puis le ciel noir
	{n: "6b", t: T6B, lum: "pluie", st: 1430,
		vue: (t) => {const c = add(T.O, [0.6, 4.65, -0.6]), u = passe(t, M(6, "il") - 0.05, M(6, "il") + 0.85), de: V3 = [c[0] + 1.6, c[1] - 0.9, c[2] + 6.2 - 0.6 * passe(t, T6B, M(6, "il"))];
			return {de, vers: mix3(c, add(c, [-1.5, 21, -11]), u), fov: mx(33, 56, u)};},
		lieu: {zone: "toit", objectif: 1, linge: false}, sujet: add(T.O, [0.6, 4.65, -0.6]),
		jeu: ({t}) => {const u = passe(t, M(6, "tu") - 0.1, M(6, "tête") + 0.25);
			return <><Ac {...act("Malo", t, MALO_SANS_SAC, {pos: add(T.O, [0.6, 0, -0.6]), lacet: 6, expr: [[0, "neutre"], [M(6, "tête") + 0.15, "soupir"], [M(6, "pleuvait") + 0.2, "douleur"]], regard: [0, 0.8 * u], parties: ["taille", "racine", "epaules", "brasD", "brasG"] as Partie[],
				a: {cou: [mx(12, -22, u), mx(-4, 4, u), 0], taille: [mx(4, -6, u), 0, 0], brasD: [4, 7, 10], brasG: [4, 7, 10], epaules: [0, 0.18 * u, 0]}})} />
				{[[-0.55, 5.9, 0.35], [0.45, 6.1, 0.2], [1.25, 5.7, 0.1]].map(([x, y, z], i) => <GouttesTombent key={i} p={add(T.O, [x, y, -0.6 + z])} t={t + i * 0.31} sol={2.5} n={2} r={0.05} per={0.6} />)}</>;}},
	// 7a : Sora joint les mains
	{n: "7a", t: T7A, lum: "pluie", st: 1400,
		vue: {de: add(SORA_P, [3.8, 2.9, 9.8]), a: add(SORA_P, [3.0, 3.0, 8.4]), vers: add(SORA_P, [0, 5.5, 0]), fov: 54},
		lieu: (t) => ({zone: "toit", linge: false, soleil: soleil(SORA_P, {k: passe(t, M(7, "joint"), T7B - 0.1)})}), sujet: add(SORA_P, [0, 4.6, 0]),
		jeu: ({t}) => {const u = passe(t, M(7, "joint") - 0.2, M(7, "mains") + 0.1), v = passe(t, M(7, "les"), T7B);
			return <><Ac {...sora(t, {expr: [[0, "tendre"], [M(7, "mains"), "fermes"]], flotte: 0.3 + 0.5 * v, vif: 0.8, a: melPrier(u)})} />
				<Vent t={t} p={SORA_P} k={v} /></>;}},
	// 7b : le rayon tombe pile sur le caleçon
	{n: "7b", t: T7B, lum: "pluie", st: 1400, zooms: [[M(7, "caleçon") - 0.04, 0.22]],
		vue: {de: add(T.calecon, [2.6, -0.5, 7.4]), a: add(T.calecon, [2.0, -0.45, 6.6]), vers: add(T.calecon, [0, 0.35, 0]), fov: 40},
		lieu: {zone: "toit", pluie: 0.001}, sujet: T.calecon, rayon: 2,
		ecl: {hemi: ["#8498c8", "#2a3244", 1.15], soleil: {c: "#a8b8e0", i: 0.5, dir: [-20, 60, 30], ombre: 40}, etal: {expo: 1.0, sat: 0.3}},
		jeu: ({t}) => {const u = passe(t, M(7, "rayon") - 0.1, M(7, "soleil") + 0.3), bas = add(T.calecon, [0, -0.6, -1.5]), de = add(T.calecon, [-1.2, 13, -8]), cam = add(T.calecon, [2.3, -0.5, 7.0]);
			return <><RayonSoleil de={de} vers={bas} r={1.25} t={t} k={u} i={0} o={0.95} c="#ffc93a" tache={0} grains={200} />
				<mesh geometry={plan(1, 1)} position={add(T.calecon, [0, -0.75, -0.45])} scale={(2.9 + 0.12 * sin(t * 5)) * u} material={matTache()} />
				<pointLight position={add(T.calecon, [0.2, -0.5, 1.9])} color="#f6f8ff" intensity={7 * u} distance={4.2} decay={2} />
				<Vapeur p={add(T.calecon, [0, 0.1, -0.85])} t={t} k={0.8 * passe(t, M(7, "est"), M(7, "pile") + 0.4)} />
				<PluieForte t={t} force={0.45} sol={-26} rideaux={false} colonnes={[colonneRayon(de, T.calecon, 1.7), colonneRayon(cam, T.calecon, 2.2)]} /></>;}},
	// 7c : Malo, rouge de honte
	{n: "7c", t: T7C, lum: "pluie", st: 1430,
		vue: {de: autour([T.O[0] - 3.2, 4.75, T.O[2] + 7.0], -96, 8.4, -0.2), a: autour([T.O[0] - 3.2, 4.75, T.O[2] + 7.0], -96, 7.4, -0.2), vers: [T.O[0] - 3.2, 4.55, T.O[2] + 7.0], fov: 32},
		lieu: {zone: "toit", linge: false}, sujet: [T.O[0] - 3.2, 4.7, T.O[2] + 7.0],
		jeu: ({t, d}) => {const u = passe(d, 0.05, 0.4);
			return <Ac {...act("Malo", t, MALO_SANS_SAC, {pos: add(T.O, [-3.2, 0, 7.0]), lacet: -112, expr: [[0, "choque"], [T7C + 0.15, "gene"]], regard: [-0.5 * u, -0.2], humeur: "nerveux", parties: ["taille", "racine", "epaules", "cou"] as Partie[],
				a: {cou: [mx(-4, 10, u), mx(0, 14, u), -6 * u], epaules: [0.2 * u, 0.3 * u, 0], brasD: [mx(6, 24, u), 8, mx(10, 70, u)], brasG: [6, 8, 12], taille: [-4 + 8 * u, 0, 0]}})} />;}},
	// 8a : Nao à la porte
	{n: "8a", t: T8A, lum: "pluie", st: 1400,
		vue: {de: add(NAO_A, [1.0, 4.0, 11.0]), a: add(NAO_A, [0.6, 3.8, 8.4]), vers: add(NAO_A, [0, 2.95, 0]), fov: 40},
		lieu: {zone: "toit", linge: false, porte: 0.7}, sujet: add(NAO_A, [0, 4.0, 0]),
		jeu: ({t}) => {const tape = 0.5 - 0.5 * cos(t * 11), c = naoBrasCroises(t);
			return <Ac {...act("Nao", t, NAO, {pos: NAO_A, lacet: 4, expr: [[0, "mepris"], [M(8, "question") - 0.05, "colere"]], regard: [0.1, 0], humeur: "tendu", parties: ["cou", "taille"] as Partie[],
				a: {...c, brasD: [3, 7, 10, 0, 0], brasG: [22, 0, 85, 90, 0], epaules: [0.4, 0.1, 0.8], jambeD: [-20 * tape, 26 * tape, -4], jambeG: [0, 0], cou: [2 + 3 * tape, -6 + 12 * passe(t, M(8, "question") - 0.2, M(8, "question") + 0.2), 5]}})} />;}},
	// 9a : la lettre de loyer
	{n: "9a", t: T9A, lum: "pluie", st: 1460, zooms: [[M(9, "loyer") - 0.03, 0.12]],
		vue: {de: add(NAO_B, [5.2, 3.6, 6.6]), a: add(NAO_B, [4.6, 3.5, 5.9]), vers: add(NAO_B, [0.1, 2.75, 0.3]), fov: 38.5},
		lieu: {zone: "toit", linge: false, porte: 0.7}, sujet: add(NAO_B, [0, 4.0, 0]),
		jeu: ({t}) => {const pas = passe(t, T9A + 0.02, T9A + 0.5), lev = passe(t, M(9, "deux") - 0.15, M(9, "mois") + 0.15), j = Math.sin(Math.PI * k01(t, T9A + 0.02, T9A + 0.5));
			const n = act("Nao", t, NAO, {pos: mix3(NAO_A, NAO_B, pas), lacet: 34, qui: "nao", expr: [[0, "colere"], [M(9, "loyer"), "cri"], [M(9, "retard") + 0.3, "colere"]], humeur: "tendu", parties: ["cou", "taille"] as Partie[],
				a: {brasD: [mx(14, 46, lev), -12, mx(20, 52, lev)], brasG: [mx(14, 46, lev), -12, mx(20, 52, lev)], jambeD: [-24 * j, 16 * j], jambeG: [14 * j, 6 * j], taille: [9 * lev, 0, 0], cou: [-5 + 7 * sin(t * 6) * lev * 0.4, 0, -4]}});
			const c = mix3(paume(n, -1), paume(n, 1), 0.5);
			return <><Ac {...n} /><group position={[c[0] + sin(rad(34)) * 0.56, c[1] + 0.12, c[2] + cos(rad(34)) * 0.56]} rotation={[-0.05, rad(42), 0.05 * sin(t * 13) * lev]} scale={0.95}><Lettre /></group></>;}},
	// 9b : Sora, petit sourire coupable
	{n: "9b", t: T9B, lum: "pluie", st: 1400,
		vue: {de: add(T.O, [-11.3, 4.9, -3.1]), a: add(T.O, [-10.5, 4.75, -2.65]), vers: add(T.O, [-4.1, 3.95, 1.0]), fov: 52},
		lieu: {zone: "toit", linge: false, porte: 0.7, soleil: soleil(add(T.O, [-4.0, 0, 1.0]), {r: 2.4})}, sujet: add(T.O, [-4.0, 4.6, 1.0]),
		jeu: ({t}) => {const e = passe(t, M(9, "toi") - 0.1, M(9, "toi") + 0.3), g = passe(t, M(9, "gratuitement") - 0.1, M(9, "gratuitement") + 0.3);
			const s = act("Sora", t, SORA, {pos: add(T.O, [-4.0, 0, 1.0]), lacet: -112, expr: [[0, "surpris"], [M(9, "tu"), "tendre"], [M(9, "gratuitement") + 0.1, "gene"]], regard: [0.4 * g, -0.3 * g], humeur: "joyeux", parties: ["racine", "jambeD", "jambeG", "cou"] as Partie[], flotte: 0.15,
				a: {epaules: [0, 0.4 * e, 0], brasD: [mx(8, 26, e), mx(8, 34, e), mx(12, 62, e)], brasG: [mx(8, 26, e), mx(8, 34, e), mx(12, 62, e)], cou: [3 + 5 * g, 8 * g, 11 * e], taille: [2 * e, 4 * g, 0]}});
			const n = act("Nao", t, NAO, {pos: add(T.O, [-7.9, 0, -2.3]), lacet: 52, qui: "nao", expr: "colere", humeur: "tendu", parties: ["cou", "taille", "racine"] as Partie[], a: {brasD: [30, -6, 40], brasG: [8, 8, 14], cou: [-4 + 6 * sin(t * 5) * 0.4, 0, 0]}});
			return <><Ac {...s} /><Ac {...n} /></>;}},
	// 10a : le site, le soir
	{n: "10a", t: T10A, lum: "salonNuit", ecl: {face: {c: "#ffe2c0", i: 7, az: 0, el: 8}}, st: 1430, kf: lineaire,
		vue: {de: add(S.O, [0.5, 5.6, 5.7]), a: add(S.O, [0.2, 5.0, 4.4]), vers: add(S.O, [0, 3.1, -2.4]), fov: 60}, lieu: {zone: "salon", moment: "nuit", heure: 21.4}, sujet: add(S.O, [0, 3.4, -1.3]), rayon: 5,
		jeu: ({t}) => {const tape = (ph: number) => 0.5 - 0.5 * cos(t * 13 + ph), site = passe(t, M(10, "site") - 0.2, M(10, "site") + 0.2);
			const m = act("Malo", t, MALO_SANS_SAC, {pos: add(S.O, [0, 0, -1.3]), lacet: 0, expr: [[0, "neutre"], [M(10, "tu") - 0.1, "sourire"]], regard: [0, -0.6 + 0.5 * site], humeur: "attentif", parties: ["cou", "taille"] as Partie[], vif: 1.0,
				a: {racine: [-1.4, 0, 0], jambeD: [-90, 0], jambeG: [-90, 0], brasD: [44 + 4 * tape(0), -6, 40 + 8 * tape(0)], brasG: [44 + 4 * tape(2.4), -6, 40 + 8 * tape(2.4)], taille: [6, 0, 0], cou: [4 - 5 * site, 0, 3 * sin(t * 1.3)]}});
			const bas = (nom: string, tenue: typeof SORA, x: number, z: number, cote: number, o: Partial<Acteur>) => act(nom, t, tenue, {pos: add(S.O, [x, 0, z]), lacet: -5 * cote, humeur: "joyeux", parties: ["cou", "epaules"] as Partie[], ...o,
				a: assis({taille: [15 + 8 * passe(t, M(10, "tu") - 0.3 + (cote > 0 ? 0 : 0.25), M(10, "tu") + 0.3 + (cote > 0 ? 0 : 0.25)), 4 * cote, 0], brasD: [30, 8, 40], brasG: [30, 8, 40], cou: [2, -12 * cote, -7 * cote]})});
			return <><Ac {...m} />
				<Ac {...bas("Sora", SORA, 2.55, -3.55, 1, {expr: [[0, "surpris"], [M(10, "site"), "joie"]], regard: [-0.5, -0.6], flotte: 0})} />
				<Ac {...bas("Nao", NAO, -2.55, -3.55, -1, {expr: [[0, "mepris"], [M(10, "internet") - 0.1, "surpris"]], regard: [0.5, -0.6]})} />
				<Portable p={add(S.O, [0, 1.34, -0.18])} />
				<pointLight position={add(S.O, [-1.9, 4.8, -1.6])} color="#ffd8b0" intensity={7} distance={5} decay={2} />
				<pointLight position={add(S.O, [0, 2.0, 0.35])} color="#6c9cf0" intensity={0.8} distance={5} decay={2} /></>;}},
	// 11a : le site
	{n: "11a", t: T11A, lum: "salonNuit", st: 1450, kf: lineaire, zooms: [[M(11, "cinq") - 0.03, 0.08]],
		vue: {de: add(S.O, [-0.12, 3.57, 5.85]), a: add(S.O, [0.08, 3.4, 5.55]), vers: add(S.O, [0, 3.55, 1.0]), aVers: add(S.O, [0, 3.36, 1.0]), fov: 39}, lieu: {zone: "salon", moment: "nuit", heure: 21.5}, sujet: add(S.O, [0, 3.7, 1.0]),
		jeu: ({t, d}) => <group position={add(S.O, [0, 3.62 + 0.05 * sin(t * 1.5), 1.0])} rotation={[0, mx(0.07, -0.02, passe(d, 0, 0.8)), 0]} scale={mx(0.8, 0.9, passe(d, 0, 0.2))}><Site />
			<mesh geometry={plan(0.95, 0.25)} position={[0, -0.945, 0.004]} material={memoM("fpa-clic", () => new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0, depthWrite: false}))} />
			<group position={[mx(0.75, 0.22, passe(t, M(11, "où"), M(11, "voulez") + 0.2)), mx(-1.15, -0.6, passe(t, M(11, "où"), M(11, "voulez") + 0.2)), 0.06]} scale={passe(t, M(11, "où") - 0.15, M(11, "où") + 0.05) * (1 - 0.2 * passe(t, M(11, "voulez") + 0.2, M(11, "voulez") + 0.3))}>
				<mesh geometry={memoG("fpa-curseur", () => {const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, -0.3), new THREE.Vector2(0.07, -0.23), new THREE.Vector2(0.12, -0.34), new THREE.Vector2(0.17, -0.32), new THREE.Vector2(0.12, -0.21), new THREE.Vector2(0.21, -0.2)]); return new THREE.ShapeGeometry(s);})} material={memoM("fpa-curseur-m", () => new THREE.MeshBasicMaterial({color: "#14141a", toneMapped: false}))} />
			</group>
		</group>},
	// 12a : la rame
	{n: "12a", t: T12A, lum: "train", st: 1400, kf: lineaire, ecl: LUM_TRAIN,
		vue: {de: add(TR.O, [1.9, 5.3, 16.0]), a: add(TR.O, [1.4, 5.0, 11.0]), vers: add(TR.O, [-2.2, 3.6, -2]), fov: 50}, lieu: {zone: "train", station: 2}, sujet: add(TR.O, [-3.5, 4.4, 0]), rayon: 4,
		jeu: ({t}) => {const u = passe(t, M(12, "premier") - 0.2, M(12, "client") + 0.2);
			const s = soraTrain(t, 0.12 * u, {expr: [[0, "sourire"], [M(12, "client"), "calme"]], ouverts: false});
			const m = maloTrain(t, {expr: "sourire", regard: [-0.4 * u, 0]}, {cou: [3, -22 * u, 0]});
			return <><Coussin /><Ac {...s} /><Ac {...m} /></>;}},
	// 12b : elle s'endort sur son épaule
	{n: "12b", t: T12B, lum: "train", st: 1440, kf: lineaire, ecl: LUM_TRAIN,
		vue: {de: add(TR.O, [4.15, 4.6, 0.25]), a: add(TR.O, [3.55, 4.5, 0.1]), vers: add(TR.O, [-3.5, 3.85, -0.05]), fov: 66}, lieu: {zone: "train", station: 3}, sujet: add(TR.O, [-3.5, 4.5, 0]), rayon: 4,
		jeu: ({t}) => {const p = passe(t, M(12, "s'endort") - 0.1, M(12, "épaule") + 0.35);
			const s = soraTrain(t, 0.12 + 0.88 * p, {ouverts: true, expr: [[0, "tendre"], [M(12, "s'endort") + 0.2, "fermes"]]});
			const m = maloTrain(t, {expr: [[0, "neutre"], [M(12, "épaule"), "gene"], [M(12, "tienne"), "sourire"]], regard: [-0.5, -0.3]}, {cou: [3 + 4 * p, -6 - 16 * p, -3 * p]});
			return <><Coussin /><Ac {...s} /><Ac {...m} /></>;}},
	// 13a : les doigts gelés
	{n: "13a", t: T13A, lum: "train", st: 1450, ecl: LUM_TRAIN, zooms: [[M(13, "gelés") - 0.04, 0.07]],
		vue: {de: add(TR.O, [3.0, 4.7, 1.9]), a: add(TR.O, [2.3, 4.5, 1.7]), vers: add(TR.O, [-2.9, 3.3, 0.0]), fov: 50}, lieu: {zone: "train", station: 4}, sujet: add(TR.O, [-3.0, 3.4, -0.4]), rayon: 3,
		jeu: ({t}) => {const s = soraTrain(t, 1), m = maloTrain(t, {expr: [[0, "neutre"], [M(13, "gelés"), "surpris"]], regard: [-0.3, -0.8]}, {cou: [mx(8, 16, passe(t, T13A, T13A + 0.4)), -18, -3]});
			return <><Coussin /><Ac {...s} /><Ac {...m} /><Mains t={t} s={s} m={m} givre={passe(t, T13A + 0.05, M(13, "gelés") + 0.35)} /></>;}},
	// 13b : onze arrêts de plus
	{n: "13b", t: T13B, lum: "train", st: 1360, kf: lineaire, ecl: LUM_TRAIN,
		vue: {de: add(TR.plans[1], [6.75, -1.6, 0.3]), a: add(TR.plans[1], [6.3, -1.55, 0.1]), vers: add(TR.plans[1], [0, -0.75, 0]), fov: 61},
		lieu: (t) => ({zone: "train", station: Math.min(11, Math.floor(k01(t, T13B + 0.08, T13C - 0.2) * 11.999)), quai: 0.5 - 0.5 * cos(k01(t, T13B + 0.08, T13C - 0.2) * 11 * Math.PI * 2), vitesse: 60}),
		sujet: TR.plans[1], rayon: 3, jeu: () => <SansPoignees />,
		voile: ({t}) => {const n = Math.min(11, Math.floor(k01(t, T13B + 0.08, T13C - 0.2) * 11.999)); if (n < 1) return null; const u = (k01(t, T13B + 0.08, T13C - 0.2) * 11.999) % 1;
			return <AbsoluteFill style={{alignItems: "center", paddingTop: 420}}><div style={{fontFamily: "Outfit", fontWeight: 900, fontSize: 260, color: "#ffd93b", WebkitTextStroke: "22px #0d0d10", paintOrder: "stroke fill", transform: `scale(${1 + 0.22 * Math.max(0, 1 - u * 3)})`}}>+{n}</div></AbsoluteFill>;}},
	// 13c : juste pour ne pas la lâcher
	{n: "13c", t: T13C, lum: "train", st: 1440, ecl: LUM_TRAIN,
		vue: {de: add(TR.O, [3.9, 5.0, -1.9]), a: add(TR.O, [3.2, 4.85, -1.5]), vers: add(TR.O, [-3.5, 4.0, -0.45]), fov: 63}, lieu: {zone: "train", station: 11}, sujet: add(TR.O, [-3.5, 4.55, -2.1]), rayon: 3,
		jeu: ({t}) => {const u = passe(t, T13C + 0.1, T13C + 0.8);
			const s = soraTrain(t, 1), m = maloTrain(t, {expr: [[0, "neutre"], [M(13, "pas"), "tendre"]], regard: [-0.6 * u, -0.2], vif: 0.7}, {cou: [mx(4, 9, u), mx(-10, -34, u), -4 * u]});
			return <><Coussin /><Ac {...s} /><Ac {...m} /><Reflets t={t} /></>;}},
	// 14a : « tu sais qu'on a raté notre arrêt ? »
	{n: "14a", t: T14A, lum: "train", st: 1450, ecl: LUM_TRAIN,
		vue: (t, d, dur) => {const f = visage(soraTrain(T14A, 1), -0.15), k = lis(k01(d, 0, dur)), di = mx(7.4, 6.4, k), n = new THREE.Vector3(f.n.x, f.n.y * 0.3, f.n.z - 0.12).normalize();
			return {de: [f.c[0] + n.x * di, f.c[1] + n.y * di + 0.15, f.c[2] + n.z * di], vers: f.c, fov: 30};},
		lieu: {zone: "train", station: 11}, sujet: visage(soraTrain(T14A, 1)).o, rayon: 2,
		jeu: ({t}) => {const s = soraTrain(t, 1, {qui: "sora", gain: 0.6, expr: [[0, "fermes"], [M(14, "raté") - 0.05, "joie"]]});
			return <><Coussin /><Ac {...s} /><Ac {...maloTrain(t, {expr: "surpris", regard: [-0.6, -0.2]}, {cou: [6, -28, -3]})} /><Reflets t={t} /></>;}},
	// 15a : les yeux de Malo
	{n: "15a", t: T15A, lum: "train", st: 1470, ecl: LUM_TRAIN,
		vue: (t, d, dur) => {const f = visage(maloTrain(T15A, {vif: 0.5}, {cou: [2, -26, 0]}), -0.2), k = vif(k01(d, 0, dur)), di = mx(5.1, 4.1, k), n = f.n;
			return {de: [f.c[0] + n.x * di, f.c[1] + n.y * di, f.c[2] + n.z * di], vers: [f.c[0], f.c[1] - 0.22, f.c[2]], fov: 24.5, near: 0.3};},
		lieu: {zone: "train", station: 11}, sujet: visage(maloTrain(T15A, {}, {cou: [2, -26, 0]})).o, rayon: 2,
		jeu: ({t}) => <><Coussin /><Ac {...maloTrain(t, {qui: "narr", gain: 0.9, vif: 0.5, ouverts: true, expr: [[0, "surpris"], [M(15, "temps") - 0.05, "gene"]], regard: [-0.25, 0]}, {cou: [mx(5, 0, passe(t, T15A + 0.1, T15A + 0.5)), -26, 0]})} /><Reflets t={t} /></>},
	// 16a : « je ne me suis jamais endormie »
	{n: "16a", t: T16A, lum: "train", st: 1470, ecl: LUM_TRAIN,
		vue: (t, d, dur) => {const f = visage(soraTrain(T16A, 1), -0.2), k = lis(k01(d, 0, dur)), di = mx(6.4, 5.6, k), n = new THREE.Vector3(f.n.x, f.n.y * 0.5, f.n.z + 0.06).normalize();
			return {de: [f.c[0] + n.x * di, f.c[1] + n.y * di, f.c[2] + n.z * di], vers: [f.c[0], f.c[1] - 0.18, f.c[2]], fov: 29, near: 0.3};},
		lieu: {zone: "train", station: 11}, sujet: visage(soraTrain(T16A, 1)).o, rayon: 2,
		jeu: ({t}) => <><Coussin /><Ac {...soraTrain(t, 1, {qui: "sora", gain: 0.6, ouverts: true, expr: [[0, "fermes"], [M(16, "jamais") - 0.05, "clin"], [M(16, "endormie") + 0.2, "tendre"]], regard: [-0.3, 0]})} />
			<Ac {...maloTrain(t, {expr: "gene", regard: [-0.6, -0.1]}, {cou: [4, -30, -3]})} /><Reflets t={t} /></>},
	// 17a : le chemin le plus long
	{n: "17a", t: T17A, lum: "pluie", st: 1430, kf: lineaire, voile: ({d}) => <Repere d={d} s="L'ÉTÉ" duree={1.1} />,
		vue: (t, d) => {const z = -5 + 2.1 * d; return {de: add(R, [1.0 - 0.6 * d, 5.0, z + 16.2 - 0.3 * d]), vers: add(R, [0, 3.7, z]), fov: 53};},
		lieu: (t) => ({zone: "rue", soleil: soleil(add(R, [0, 0, -5 + 2.1 * (t - T17A)]), {r: 3.9, i: 6, o: 0.45})}), sujet: (t) => add(R, [0, 4.6, -5 + 2.1 * (t - T17A)]), rayon: 4,
		jeu: ({t, d}) => {const marcheur = (nom: string, tenue: typeof SORA, x: number, ph: number, cote: number, expr: Acteur["expr"]) => {const m = marche(t + ph);
				return <Ac {...act(nom, t, tenue, {pos: add(R, [x, 0, -5 + 2.1 * d]), lacet: -4 * cote, expr, regard: [0.4 * cote, 0], humeur: "joyeux", parties: ["cou"] as Partie[], flotte: 0.15,
					a: {...m, cou: [-3 + 3 * sin(t * 4), -18 * cote * passe(t, T17A + 0.3, T17A + 0.9), 4 * cote], brasD: [(m.brasD?.[0] ?? 0) * 0.6, 4, 14], brasG: [(m.brasG?.[0] ?? 0) * 0.6, 4, 14]}})} />;};
			return <>{marcheur("Sora", SORA, -2.3, 0.35, -1, "joie")}{marcheur("Malo", MALO_SANS_SAC, 2.3, 0, 1, "joie")}
				{[[-7.4, -10, 1.0, 0, 3], [7.4, 2, -1.1, 180, 1]].map(([x, z, v, l, g], i) => <Ac key={i} {...act(`P${g}b`, t + i, figurantPluie(g), {pos: add(R, [x, 0.25, z + v * d]), lacet: l, a: {...marche(t + i * 0.4), brasD: POSE_PARAPLUIE_FP.brasD}, parties: ["cou"] as Partie[]})} />)}</>;}},
	// 17b : le mariage
	{n: "17b", t: T17B, lum: "ete", st: 1440, kf: vif,
		vue: {de: add(FP.mariage.O, [1.4, 4.8, 27]), a: add(FP.mariage.O, [0.3, 4.5, 21]), vers: add(FP.mariage.couple, [0, 4.9, 0]), fov: 46}, lieu: {zone: "mariage"}, sujet: add(FP.mariage.couple, [0, 4.6, 0]), rayon: 5,
		jeu: ({t, d}) => {const ferme = passe(d, 0.15, 1.1), c = FP.mariage.couple, saut = sin(t * 7);
			return <><Ac {...act("Mariee", t, MARIEE, {pos: add(c, [-2.3, 0, 0]), lacet: 14, expr: "joie", humeur: "joyeux", parties: ["cou", "taille", "racine", "epaules"] as Partie[], a: {brasD: [20, 14, 20], brasG: [24, -4, 40], cou: [0, 10, -7 + 3 * saut]}})} />
				<Ac {...act("Marie", t, MARIE, {pos: add(c, [2.3, 0, 0]), lacet: -14, expr: "joie", humeur: "joyeux", parties: ["cou", "taille", "racine", "epaules"] as Partie[], a: {brasG: [120 + 12 * saut, 24, 26], brasD: [20, 4, 30], cou: [-3, -10, 6]}})} />
				<Ac {...act("Sora", t, SORA, {pos: add(FP.mariage.O, [0, 0.6, 1.2]), lacet: 0, a: PRIER, expr: "calme", parties: ["cou", "taille"] as Partie[], flotte: 0.3})} />
				{[[-4.6, 3, 16, 7], [4.6, 2.5, -16, 9], [-7.4, 8.9, 30, 2], [7.4, 9.4, -30, 5]].map(([x, z, l, g], i) => {const f = figurantPluie(g);
					return <Ac key={i} {...act(`Invite${i}`, t + i * 0.7, f, {objetD: h(Parapluie, {c: ["#26324a", "#c8302a", "#1f7a7a", "#e0a818"][i], rx: 137.1, rz: 5.5, long: 2.6, ouvert: 1 - cl(ferme * 1.25 - i * 0.08, 0, 1)} as never), pos: add(FP.mariage.O, [x, 0, z]), lacet: l, expr: [[0, "neutre"], [T17B + 0.5 + i * 0.1, "joie"]], humeur: "joyeux", parties: ["cou", "taille", "racine"] as Partie[], a: {brasD: [mx(0, 0, ferme), 16, mx(140, 100, ferme)], brasG: [mx(8, 40, ferme), 14, 30], cou: [mx(0, -18, ferme), 0, 0]}})} />;})}</>;}},
	// 17c : la kermesse
	{n: "17c", t: T17C, lum: "ete", st: 1440, kf: lineaire,
		vue: {de: add(FP.kermesse.O, [7.6, 5.6, 7.6]), a: add(FP.kermesse.O, [4.8, 5.4, 7.8]), vers: add(FP.kermesse.O, [2.6, 3.5, -6.8]), aVers: add(FP.kermesse.O, [1.2, 3.5, -6.8]), fov: 48}, lieu: {zone: "kermesse"}, sujet: add(FP.kermesse.O, [1.5, 4.5, -7.8]), rayon: 4,
		jeu: ({t}) => {const k = 0.5 - 0.5 * cos((t - T17C) * 9), K = FP.kermesse.O;
			const m = act("Malo", t, MALO_SANS_SAC, {pos: add(K, [1.5, 0, -7.75]), lacet: 6, expr: "joie", regard: [0.2, -0.3], humeur: "joyeux", parties: ["cou", "taille"] as Partie[], a: {brasD: [50 + 10 * k, -10, 40], brasG: [52, -4, 30], taille: [8, 0, 0], cou: [6 - 8 * k, 14, -4]}});
			const p = paume(m, -1);
			return <><mesh geometry={boite(44, 0.02, 34)} position={add(K, [0, 0.014, 0])} material={matUni("#7a7c80", 0.8)} receiveShadow />
				<Ac {...m} />
				<group position={add(K, [0.9, 2.95, -6.0])}><mesh geometry={boite(1.3, 0.55, 0.85)} material={matUni("#2a6a9a", 0.4, 0.4)} /><mesh geometry={boite(1.1, 0.06, 0.7)} position={[0, 0.3, 0]} material={matUni("#1c2430", 0.7)} /></group>
				<group position={[p[0], mx(p[1] - 0.2, 3.3, k), p[2] + 0.5]} rotation={[1.2, t * 9, 0]} scale={0.9}><Piece2 /></group>
				{[[-0.6, -2.4, 168, 3, "fille"], [4.4, -3.0, -160, 4, "garcon"], [8.2, -5.0, -100, 6, "fille"]].map(([x, z, l, g, genre], i) => {const saut = 0.5 - 0.5 * cos(t * 10 + i * 2);
					return <Ac key={i} {...act(`Enfant${i}`, t + i, {...voisin(g as number, {genre: genre as "fille"}), taille: 0.66}, {pos: add(K, [x as number, 0.45 * saut, z as number]), lacet: l as number, expr: "joie", humeur: "joyeux", parties: ["cou", "taille"] as Partie[], a: {brasD: [60 + 90 * saut, 20, 30], brasG: [30, 14, 40], jambeD: [-14 * saut, 24 * saut], jambeG: [-6 * saut, 14 * saut]}})} />;})}</>;}},
	// 17d : la mamie
	{n: "17d", t: T17D, lum: "ete", st: 1440,
		vue: {de: add(FP.mamie.O, [4.6, 9.6, 15.0]), a: add(FP.mamie.O, [3.4, 9.7, 12.6]), vers: add(FP.mamie.O, [0.5, 9.7, 2.2]), fov: 40}, lieu: {zone: "mamie"}, sujet: add(FP.mamie.O, [0.2, 10.8, 2.5]), rayon: 3,
		jeu: ({t}) => {const pose = passe(t, M(17, "d'une") - 0.2, M(17, "mamie")), j = add(FP.mamie.O, [1.38, 9.57, 2.35]);
			const m = act("Mamie", t, MAMIE, {pos: add(FP.mamie.O, [0.1, 6.4, 1.6]), lacet: 12, expr: "joie", regard: [0.2, -0.2 * pose], humeur: "joyeux", parties: ["cou"] as Partie[],
				a: {taille: [23, 0, -5 * pose], cou: [-14 + 4 * sin(t * 6), 14 * pose, 9 * sin(t * 3.4)], brasD: [mx(118, 130, 1), 26, 112], brasG: [mx(118, 62, pose), mx(26, 8, pose), mx(112, 34, pose)]}});
			const p = paume(m, 1), chute = passe(t, M(17, "mamie") - 0.02, M(17, "mamie") + 0.3);
			return <><Ac {...m} />
				<group position={j}>
					<mesh geometry={cyl(0.34, 0.7)} material={memoM("fpa-bocal", () => new THREE.MeshStandardMaterial({color: "#cfeaf2", transparent: true, opacity: 0.42, roughness: 0.05, depthWrite: false}))} />
					<mesh geometry={cyl(0.3, 0.2)} position={[0, -0.24, 0]} material={matUni("#d8b040", 0.3, 0.7)} />
					<mesh geometry={cyl(0.37, 0.08)} position={[0, 0.37, 0]} material={matUni("#c8463c", 0.5)} />
				</group>
				<group position={mix3([p[0], p[1] - 0.1, p[2] + 0.55], [j[0], j[1] + 0.45, j[2]], chute)} rotation={[1.4, t * 8, 0]}><Piece2 /></group></>;}},
];

function melPrier(u: number): Angles4 {
	const r: Angles4 = {brasD: [6, 6, 10, 0, 0, 0], brasG: [6, 6, 10, 0, 0, 0], epaules: [0, 0, 0], cou: [-4, 0, 0]};
	return suite(u, [[0, r], [0, PRIER, 1]]);
}
