// Accessoires de « La minute grise » (v07, ville-absurde, 19/12/2026), posés par les emplacements de Perso4 :
// `extraTete` (repère : centre de la tête, visage vers +z, rayon 0,6, hauteur 1,2 ; yeux vers y +0,17, bouche vers −0,36),
// `extraBuste` (torse de y 0 à 2, z ±0,5, suit la taille pliée), `extraMainD/G` (repère de la paume, -y le long des doigts).
//  - `surfaceCheveux` : rayons lancés vers la tête sur la vraie coiffure (géométrie de `coiffure()`, posée comme dans Perso4 :
//    y + 0,03, largeur × 0,99) → ce qui se pose SUR les cheveux (mèche, élastique) les épouse sans les traverser.
//  - `MecheBlanche` : mèche blanche sur le devant, côté GAUCHE DE L'IMAGE vu de face (sa droite à elle, x < 0), de la racine au-dessus
//    du sourcil jusqu'au sommet ; mêmes points pour toutes les coiffures (maman et la vieille dame de la tour : le lien se voit).
//  - `LampeFrontale2` : lampe frontale posée sur les cheveux (élastique qui épouse la coiffure, boîtier au milieu du front,
//    au-dessus des sourcils), `on`, vrai projecteur (`lumiere`), faisceau visible (`faisceau`, brique `FaisceauLampe`).
//  - `CordonClef` : la clé au soleil de papi sur un cordon, posée sur la poitrine (sous la barbe), suit le buste.
//  - `ClefDansMain` : la clé posée dans la paume (gros plan de la main ouverte).
//  - `MasqueNuit` : masque de nuit en satin rose à yeux fermés brodés, élastique sur les cheveux ; `front` = remonté sur le front.
//  - `ChapeauFeutre` : chapeau mou de feutre (calotte pincée, bord, ruban) ; posé sur la tête par `CHAPEAU_SUR_TETE`, ou seul
//    (il tombe et roule : le plan le pose et le fait tourner autour de son axe, `roule`).
import React, {useMemo} from "react";
import * as THREE from "three";
import {mat4} from "./Perso4";
import {coiffure, Coif} from "./Cheveux4";
import {alea, toile} from "./Tex4";
import {ClefSoleil} from "../../../../bibliotheque/three/objets/ObjetsMaison";
import {FaisceauLampe} from "../../../../bibliotheque/three/effets/Faisceau";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const ADDITIF = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;

// ================================================================ surface des cheveux
const cacheSurf = new Map<string, (dir: THREE.Vector3, centre: THREE.Vector3) => number>();
/** Le dernier appel de `surfaceCheveux` a-t-il touché des cheveux (et pas la peau) ? */
const DERNIER = {cheveux: false};
/** Rayon de la surface extérieure de la coiffure le long d'une direction depuis `centre` (repère de la tête) ; à défaut (chauve,
 *  visage), surface de la tête R6 (rayon 0,6, congés 0,3). */
export const surfaceCheveux = (coif: Coif, c: string, c2?: string) => {
	const k = `${coif}|${c}|${c2}`;
	let f = cacheSurf.get(k);
	if (!f) {
		const geo = coiffure(coif, c, c2), mesh = geo ? new THREE.Mesh(geo, new THREE.MeshBasicMaterial({side: THREE.DoubleSide})) : null;
		if (mesh) {mesh.scale.set(0.99, 1, 0.99); mesh.position.set(0, 0.03, 0); mesh.updateMatrixWorld(true);}
		const ray = new THREE.Raycaster();
		const tete = (d: THREE.Vector3, o: THREE.Vector3) => {
			// marche le long du rayon depuis l'extérieur jusqu'à la tête (cylindre r 0,6, haut/bas ±0,6, congés 0,3)
			const sdf = (p: THREE.Vector3) => {const r = Math.hypot(p.x, p.z), dx = r - 0.3, dy = Math.abs(p.y) - 0.3; if (dx > 0 && dy > 0) return Math.hypot(dx, dy) - 0.3; return Math.max(r - 0.6, Math.abs(p.y) - 0.6);};
			let s = 3; for (let i = 0; i < 80 && s > 0; i++) {const p = o.clone().addScaledVector(d, s), v = sdf(p); if (v < 0.002) break; s -= Math.max(0.004, v);}
			return s;
		};
		f = (dir, centre) => {
			const d = dir.clone().normalize(), o = centre.clone().addScaledVector(d, 3);
			ray.set(o, d.clone().negate()); ray.far = 3;
			const h = mesh ? ray.intersectObject(mesh, false)[0] : undefined, rt = tete(d, centre), rc = h ? 3 - h.distance : 0;
			DERNIER.cheveux = rc > rt + 0.005;
			return Math.max(rc, rt);
		};
		cacheSurf.set(k, f);
	}
	return f;
};
/** Lisse une suite de rayons : maximum glissant (`max` : passe au-dessus des mèches qui dépassent) ou rien, puis moyenne. */
const lisser = (r: number[], fen = 2, boucle = false, max = true) => {
	const n = r.length, at = (i: number) => r[boucle ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
	const m = max ? r.map((_, i) => {let v = -1e9; for (let j = -fen; j <= fen; j++) v = Math.max(v, at(i + j)); return v;}) : r;
	return m.map((_, i) => {let s = 0; for (let j = -fen; j <= fen; j++) s += m[boucle ? (i + j + n) % n : Math.max(0, Math.min(n - 1, i + j))]; return s / (2 * fen + 1);});
};
/** Anneau horizontal posé sur les cheveux à la hauteur `y` (repère de la tête) : n points [x, y, z]. Un élastique serre les
 *  cheveux : rayon = moyenne glissante de la surface (les mèches qui dépassent passent par-dessus, comme de vrais cheveux). */
export const anneauCheveux = (coif: Coif, c: string, c2: string | undefined, y: number, marge = 0.012, n = 48): THREE.Vector3[] => {
	const f = surfaceCheveux(coif, c, c2), C = new THREE.Vector3(0, y, 0);
	const az = Array.from({length: n}, (_, i) => (i / n) * Math.PI * 2);
	const r = lisser(lisser(az.map((a) => f(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), C)), 3, true, false), 3, true, false);
	return az.map((a, i) => new THREE.Vector3(Math.sin(a) * (r[i] + marge), y, Math.cos(a) * (r[i] + marge)));
};

// ================================================================ la mèche blanche
/** Trajet commun de la mèche (azimut, élévation en degrés depuis le centre (0, 0,05, 0) de la tête) : racine au-dessus du sourcil
 *  côté gauche de l'image, puis vers le sommet, en s'affinant. Le même pour maman et la vieille dame. */
const TRAJET_MECHE: [number, number, number][] = [[-34, 24, 0.17], [-32, 32, 0.19], [-29, 41, 0.19], [-25, 51, 0.18], [-20, 61, 0.16], [-15, 70, 0.14], [-10, 78, 0.12], [-6, 85, 0.09]];
const texMeche = (c: string) => toile(`meche-blanche-${c}`, 64, 256, (g) => {
	const r = alea(5); g.fillStyle = c; g.fillRect(0, 0, 64, 256);
	for (let i = 0; i < 26; i++) {const x = r() * 64; g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.7)" : "rgba(150,150,170,0.35)"; g.fillRect(x, 0, 1 + r() * 2, 256);}
	const d = g.createLinearGradient(0, 0, 64, 0); d.addColorStop(0, "rgba(120,120,140,0.45)"); d.addColorStop(0.2, "rgba(0,0,0,0)"); d.addColorStop(0.8, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(120,120,140,0.45)"); g.fillStyle = d; g.fillRect(0, 0, 64, 256);
});
/** Mèche blanche sur le devant (gauche de l'image vue de face), posée sur la coiffure `coif` (mêmes `cheveux`/`cheveux2` que la
 *  tenue) ; `c` teinte, `large` × largeur, `epais` = hauteur au-dessus des cheveux. */
export const MecheBlanche: React.FC<{coif: Coif; cheveux: string; cheveux2?: string; c?: string; large?: number; epais?: number}> = ({coif, cheveux, cheveux2, c = "#f6f4ee", large = 1, epais = 0.02}) => {
	const geo = useMemo(() => {
		const f = surfaceCheveux(coif, cheveux, cheveux2), C = new THREE.Vector3(0, 0.05, 0);
		// échantillonnage fin du trajet
		const N = 28, dirs: THREE.Vector3[] = [], ws: number[] = [];
		for (let i = 0; i < N; i++) {
			const u = (i / (N - 1)) * (TRAJET_MECHE.length - 1), j = Math.min(TRAJET_MECHE.length - 2, Math.floor(u)), v = u - j;
			const [a0, e0, w0] = TRAJET_MECHE[j], [a1, e1, w1] = TRAJET_MECHE[j + 1], az = rad(a0 + (a1 - a0) * v), el = rad(e0 + (e1 - e0) * v);
			dirs.push(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))); ws.push((w0 + (w1 - w0) * v) * large);
		}
		// un point du trajet qui tombe sur la peau (raie, front dégagé) glisse vers l'extérieur (azimut plus négatif) jusqu'aux cheveux
		dirs.forEach((d, i) => {
			f(d, C); if (DERNIER.cheveux) return;
			const el = Math.asin(Math.max(-1, Math.min(1, d.y))), az0 = Math.atan2(d.x, d.z);
			for (let k = 1; k <= 12; k++) {const az = az0 - rad(3 * k), e = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); f(e, C); if (DERNIER.cheveux) {dirs[i] = e; return;}}
		});
		const rs = lisser(dirs.map((d) => f(d, C)), 2);
		const pts = dirs.map((d, i) => C.clone().addScaledVector(d, rs[i] + epais));
		// trois mèches côte à côte (une large au milieu, deux fines), ruban à double face, bout effilé arrondi
		const pos: number[] = [], uv: number[] = [], idx: number[] = [];
		const ruban = (dec: number, kw: number, lift: number) => {
			const b = pos.length / 3;
			for (let i = 0; i < N; i++) {
				const p = pts[i], t = (i < N - 1 ? pts[i + 1].clone().sub(p) : p.clone().sub(pts[i - 1])).normalize(), n = dirs[i];
				const s = new THREE.Vector3().crossVectors(t, n).normalize(), w = ws[i] * kw * (i > N - 4 ? (N - 1 - i) / 3 * 0.8 + 0.2 : 1);
				const q = p.clone().addScaledVector(s, dec * ws[i]).addScaledVector(n, lift);
				const A = q.clone().addScaledVector(s, -w / 2), B = q.clone().addScaledVector(s, w / 2);
				pos.push(A.x, A.y, A.z, B.x, B.y, B.z); uv.push(0, i / (N - 1), 1, i / (N - 1));
				if (i < N - 1) {const k = b + i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);}
			}
		};
		ruban(0, 0.78, 0.006); ruban(-0.34, 0.42, 0.0); ruban(0.34, 0.42, 0.0);
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [coif, cheveux, cheveux2, large, epais]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texMeche(c), roughness: 0.55, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2}), [c]);
	return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};

// ================================================================ la lampe frontale posée sur les cheveux
/** Lampe frontale (élastique noir qui épouse la coiffure à la hauteur `y`, boîtier gris au milieu du front, lentille) ; `on` 0…1 ;
 *  `lumiere` = intensité du vrai projecteur (0 = aucun) qui part de la lentille vers l'avant (n'éclaire pas le visage) ;
 *  `faisceau` = force du faisceau visible (0 = aucun ; 0,2-0,4) ; `incline` = faisceau baissé (°), `lacet` = tourné (°, + = vers sa
 *  gauche) ; `long` = longueur du faisceau ; `t` (s) ; `clignote` 0…1 = clignotement (tapoté). */
export const LampeFrontale2: React.FC<{coif: Coif; cheveux: string; cheveux2?: string; y?: number; on?: number; lumiere?: number; faisceau?: number; incline?: number; lacet?: number; long?: number; t?: number; clignote?: number; portee?: number; angle?: number}> = (p) => {
	const {coif, cheveux, cheveux2, y = 0.33, on: on0 = 1, lumiere = 0, faisceau = 0, incline = 6, lacet = 0, long = 9, t = 0, clignote = 0, portee = 40, angle = 26} = p;
	const on = on0 * (clignote > 0 ? 1 - clignote * (Math.sin(t * 38) > 0.2 ? 1 : 0) : 1);
	// l'élastique serre le crâne (rayon de la tête + 0,035) : il passe sous la frange et sous les cheveux des côtés
	// devant et sur les côtés seulement (±105°) : derrière, la nuque est peu couverte et le tube sortait en bloc noir
	const anneau = useMemo(() => {const rt = rayonTete(y) + 0.035; return Array.from({length: 29}, (_, i) => {const a = rad(-105 + i * 7.5); return new THREE.Vector3(Math.sin(a) * rt, y, Math.cos(a) * rt);});}, [y]);
	const tube = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(anneau, false), 64, 0.03, 6, false), [anneau]);
	// le boîtier se pose devant la frange (surface des cheveux au milieu du front)
	const zf = useMemo(() => surfaceCheveux(coif, cheveux, cheveux2)(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, y, 0)), [coif, cheveux, cheveux2, y]), L = useMemo(() => {
		const s = new THREE.SpotLight(); s.decay = 2; s.penumbra = 0.6; s.castShadow = true;
		s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.camera.near = 0.3;
		s.target.position.set(0, 0, 12); s.add(s.target); return s;
	}, []);
	L.intensity = lumiere * on; L.distance = portee; L.angle = rad(angle); L.visible = lumiere * on > 0;
	return (<group>
		<mesh geometry={tube} material={mat4("#1c1c22", 0.8)} castShadow />
		<group position={[0, y, zf + 0.06]} rotation={[rad(incline * 0.3), 0, 0]}>
			<mesh material={mat4("#2c2c34", 0.5, 0.2)} castShadow><boxGeometry args={[0.32, 0.2, 0.14]} /></mesh>
			<mesh material={mat4("#8a8a94", 0.35, 0.6)} position={[0, 0, 0.075]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.09, 0.03, 20]} /></mesh>
			<mesh position={[0, 0, 0.091]}><circleGeometry args={[0.068, 24]} /><meshBasicMaterial map={verreLampe()} color={new THREE.Color("#ffffff").multiplyScalar(on > 0.02 ? 0.35 + 0.75 * on : 0.25)} toneMapped={false} /></mesh>
			{/* faisceau et projecteur : partent de la lentille, vers l'avant, jamais vers le visage */}
			<group position={[0, 0, 0.11]} rotation={[rad(incline), rad(lacet), 0]}>
				{faisceau > 0 && on > 0.02 && <FaisceauLampe long={long} r0={0.07} r1={long * Math.tan(rad(angle)) * 0.75} o={faisceau * on} t={t} c="#fff0d6" proche={1.2} />}
				{on > 0.02 && <sprite position={[0, 0, 0.04]} scale={[0.32, 0.32, 1]} renderOrder={15}><spriteMaterial map={halo()} color="#ffd890" transparent opacity={0.4 * on} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>}
				<primitive object={L} />
			</group>
		</group>
	</group>);
};
/** Rayon de la tête R6 à la hauteur y (cylindre 0,6, congés 0,3). */
const rayonTete = (y: number) => {const dy = Math.abs(y) - 0.3; return dy > 0 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - dy * dy)) : 0.6;};
/** Verre de la lampe : jaune chaud en dégradé (cœur crème, bord ambré), reflet ; jamais un disque blanc. */
const verreLampe = () => toile("mg-verre-lampe", 64, 64, (g) => {const d = g.createRadialGradient(28, 28, 2, 32, 32, 32); d.addColorStop(0, "#fff6d0"); d.addColorStop(0.45, "#ffd878"); d.addColorStop(1, "#d8902a"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
	g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 3; for (let r = 10; r < 32; r += 7) {g.beginPath(); g.arc(32, 32, r, 0, 7); g.stroke();}});
const halo = () => toile("mg-halo", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.3, "rgba(255,255,255,0.35)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});

// ================================================================ la clé de papi
/** Point d'attache de la clé sur la poitrine (repère du buste) pour `CordonClef` (y = haut de l'anneau). */
export const CLEF_POITRINE: V3 = [0, 0.95, 0.555];
/** La clé au soleil sur un cordon de cuir, posée sur la poitrine (repère du buste, sous la barbe : le cordon sort de sous le menton
 *  et descend en V) ; `y` = hauteur de l'œillet, `s` = taille de la clé, `eclat` 0…1 (soleil sur l'or), `balance` (°, la clé
 *  pivote un peu autour de l'œillet : marche, chute), `t`. */
export const CordonClef: React.FC<{y?: number; s?: number; eclat?: number; balance?: number; t?: number; c?: string}> = ({y = CLEF_POITRINE[1], s = 0.82, eclat = 0, balance = 0, t = 0, c = "#6a4426"}) => {
	const cord = useMemo(() => {
		const z = 0.535, pts = [new THREE.Vector3(-0.3, 2.0, 0.5), new THREE.Vector3(-0.26, 1.86, z), new THREE.Vector3(-0.14, (1.86 + y) / 2 + 0.06, z + 0.005), new THREE.Vector3(-0.03, y + 0.06, z + 0.01), new THREE.Vector3(0, y - 0.01, z + 0.012),
			new THREE.Vector3(0.03, y + 0.06, z + 0.01), new THREE.Vector3(0.14, (1.86 + y) / 2 + 0.06, z + 0.005), new THREE.Vector3(0.26, 1.86, z), new THREE.Vector3(0.3, 2.0, 0.5)];
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.022, 6);
	}, [y]);
	return (<group>
		<mesh geometry={cord} material={mat4(c, 0.85)} castShadow />
		<group position={[0, y, CLEF_POITRINE[2]]} rotation={[0, 0, rad(balance)]}><ClefSoleil s={s} eclat={eclat} t={t} /></group>
	</group>);
};
/** La clé posée dans la paume (repère `extraMainD/G` : -y le long des doigts) : couchée à plat sur la face AVANT de la main (+z quand
 *  le bras pend), qui regarde le ciel quand le bras est tendu devant lui (`brasD: [80, …, 0, 0]` : « main ouverte, paume en l'air »),
 *  anneau gravé vers le poignet, panneton vers le bout des doigts, cordon qui pend ; `decale`, `rot` pour ajuster au cadrage. */
const FACES_MAIN: Record<string, number> = {"+z": 0, "+x": 90, "-z": 180, "-x": -90};
export const ClefDansMain: React.FC<{s?: number; eclat?: number; t?: number; decale?: V3; rot?: V3; face?: "+z" | "-z" | "+x" | "-x"}> = ({s = 0.6, eclat = 0, t = 0, decale = [0, 0, 0], rot = [0, 0, 0], face = "+z"}) => {
	const fil = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.02, 0), new THREE.Vector3(0.1, 0.1, 0.02), new THREE.Vector3(0.4, 0.15, -0.05), new THREE.Vector3(0.56, 0.0, -0.4)]), 24, 0.02, 5), []);
	return (<group rotation={[0, rad(FACES_MAIN[face]), 0]}><group position={[decale[0], 0.3 + decale[1], 0.535 + decale[2]]} rotation={[rad(rot[0]), rad(rot[1]), rad(rot[2] + 6)]}>
		<ClefSoleil s={s} eclat={eclat} t={t} />
		<mesh geometry={fil} material={mat4("#6a4426", 0.85)} />
	</group></group>);
};

// ================================================================ le masque de nuit
const texMasque = (c: string) => toile(`masque-nuit-${c}`, 512, 128, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 512, 128);
	const d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, "rgba(255,255,255,0.18)"); d.addColorStop(0.5, "rgba(255,255,255,0)"); d.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = d; g.fillRect(0, 0, 512, 128);
	// yeux fermés brodés : arc et cils (deux yeux, symétriques)
	g.strokeStyle = "#3a2a3a"; g.lineWidth = 7; g.lineCap = "round";
	for (const x of [176, 336]) {g.beginPath(); g.arc(x, 52, 46, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); for (const a of [0.3, 0.5, 0.7]) {const b = Math.PI * a; g.beginPath(); g.moveTo(x + Math.cos(b) * 46, 52 + Math.sin(b) * 46); g.lineTo(x + Math.cos(b) * 64, 52 + Math.sin(b) * 64); g.stroke();}}
	// liseré de dentelle
	g.fillStyle = "#fbf2f4"; for (let x = 0; x < 512; x += 16) {g.beginPath(); g.arc(x + 8, 4, 7, 0, 7); g.fill(); g.beginPath(); g.arc(x + 8, 124, 7, 0, 7); g.fill();}
});
/** Masque de nuit en satin (bande courbe sur les yeux, ±62° autour du visage, yeux fermés brodés, liseré de dentelle) et son
 *  élastique posé sur les cheveux ; `front` = remonté sur le front (réveillé) ; `c` teinte. */
export const MasqueNuit: React.FC<{coif: Coif; cheveux: string; cheveux2?: string; c?: string; front?: boolean}> = ({coif, cheveux, cheveux2, c = "#e88aa6", front = false}) => {
	// yeux des têtes t4 vers y 0 du repère de la tête : le masque couvre −0,15…+0,17 ; remonté, il se pose sur le front et la frange
	const y = front ? 0.4 : -0.02, h = front ? 0.28 : 0.38;
	const [rB, rH] = useMemo(() => {const f = surfaceCheveux(coif, cheveux, cheveux2);
		// remonté : au-dessus des cheveux du front (rayon le plus grand sur ±60°), sinon sur la peau
		const r = (yy: number) => front ? Math.max(rayonTete(yy), ...[-60, -30, 0, 30, 60].map((a) => f(new THREE.Vector3(Math.sin(rad(a)), 0, Math.cos(rad(a))), new THREE.Vector3(0, yy, 0)))) : rayonTete(yy);
		return [r(y - h / 2) + (front ? 0.03 : 0.022), r(y + h / 2) + (front ? 0.03 : 0.022)];}, [coif, cheveux, cheveux2, y, h, front]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texMasque(c), roughness: 0.4, side: THREE.DoubleSide}), [c]);
	return (<group>
		{/* bande qui fait le tour du visage et s'enfonce sous les cheveux des côtés (pas d'élastique visible) */}
		<mesh material={m} position={[0, y, 0]} castShadow><cylinderGeometry args={[rH, rB, h, 40, 1, true, rad(-88), rad(176)]} /></mesh>
	</group>);
};

// ================================================================ le chapeau mou
const CALOTTE = (() => {
	const pts: THREE.Vector2[] = [];
	for (let i = 0; i <= 10; i++) {const u = i / 10; pts.push(new THREE.Vector2(0.62 - 0.08 * u * u, u * 0.5));}
	pts.push(new THREE.Vector2(0.45, 0.56), new THREE.Vector2(0.2, 0.5), new THREE.Vector2(0, 0.47));
	const g = new THREE.LatheGeometry(pts, 32), p = g.getAttribute("position") as THREE.BufferAttribute;
	// pincement du dessus (fedora) : creux au milieu le long de z, deux pinces devant
	for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0.3) {const k = (y - 0.3) / 0.27; p.setY(i, y - 0.1 * k * Math.exp(-(x * x) / 0.04)); if (z > 0.2) p.setX(i, x * (1 - 0.18 * k));}}
	g.computeVertexNormals(); return g;
})();
/** Point où poser `ChapeauFeutre` sur une tête (repère `extraTete`), légèrement incliné. */
export const CHAPEAU_SUR_TETE = {p: [0, 0.46, -0.02] as V3, r: [rad(-6), 0, rad(-3)] as V3};
/** Chapeau mou de feutre (calotte pincée, bord relevé derrière, ruban) ; origine au bas de la calotte, bord rayon 0,95 ; `c`, `ruban`. */
export const ChapeauFeutre: React.FC<{c?: string; ruban?: string}> = ({c = "#8c6c48", ruban = "#2a1e18"}) => {
	const bord = useMemo(() => {const g = new THREE.RingGeometry(0.6, 0.95, 40, 2), p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); p.setZ(i, -(r - 0.6) * 0.14 * (1 + 0.5 * Math.max(0, -y / r)));} g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;}, []);
	const mBord = useMemo(() => new THREE.MeshStandardMaterial({color: c, roughness: 0.9, side: THREE.DoubleSide}), [c]);
	return (<group>
		<mesh geometry={CALOTTE} material={mat4(c, 0.9)} castShadow receiveShadow />
		<mesh geometry={bord} material={mBord} castShadow receiveShadow />
		<mesh material={mat4(ruban, 0.7)} position={[0, 0.09, 0]}><cylinderGeometry args={[0.625, 0.628, 0.13, 32, 1, true]} /></mesh>
	</group>);
};

// ================================================================ branches de lunettes
/** Branches de lunettes visibles, du bord extérieur des verres jusqu'au-dessus de l'oreille, hors de la tête (les branches de
 *  `Lunettes` passent dans la tête : en profil, les verres flottaient). `y`, `ecart`, `r` = ceux de la paire (mamie : −0,08, 0,215, 0,18). */
export const BranchesLunettes: React.FC<{y?: number; ecart?: number; r?: number; c?: string}> = ({y = -0.08, ecart = 0.215, r = 0.18, c = "#c8a050"}) => {
	const geos = useMemo(() => [-1, 1].map((k) => {const x0 = k * (ecart + r * 0.97), z0 = Math.sqrt(0.36 - ecart * ecart) + 0.075 - 0.04;
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y + 0.02, z0), new THREE.Vector3(k * 0.56, y + 0.03, 0.38), new THREE.Vector3(k * 0.628, y + 0.03, 0.08), new THREE.Vector3(k * 0.625, y - 0.06, -0.12)]), 24, 0.016, 5);}), [y, ecart, r]);
	return <>{geos.map((g, i) => <mesh key={i} geometry={g} material={mat4(c, 0.3, 0.7)} />)}</>;
};
