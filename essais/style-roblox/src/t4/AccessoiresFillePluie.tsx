// Accessoires des personnages de « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026). Repères de Perso4 :
// `extraTete` = centre de la tête (visage vers +z, rayon 0,6, hauteur 1,2 ; têtes `tete-*-1` : centre des yeux vers y −0,08 à −0,1,
// bouche −0,36 ; x > 0 = SA GAUCHE) ; `extraBuste` = haut des hanches (torse de y 0 à 2, devant à z +0,5) ; `extraBassin` = pieds à y 0 ;
// `extraMainD/G` = point de la paume (`MAIN_Y`, −y le long des doigts, +z devant quand le bras pend).
//  - Malo : `CapucheSweat` (capuche RELEVÉE en une seule coque d'étoffe qui passe au-dessus des cheveux, ouverte devant en ogive, doublure
//    plus sombre ; d'après `CapucheFatalis`), `CordonsSweat`, `SacADos` (bleu marine, `mouille`) ;
//  - Sora : `BarretteSoleil` (posée SUR la coiffure par `surfaceCheveux`, au-dessus de l'oreille gauche) ;
//  - eau de Sora (k 0,3 → 0,85) : `JoueEau` (nappe d'eau en relief sur la joue), `MechesEau` (bouts de mèches en eau + goutte qui se forme
//    et tombe), `GouttesPerlent` (perles d'eau qui glissent sur la main, extraMainD/G), `BasCireEau` (bas du ciré qui se trouble,
//    extraBassin), `GouttesTombent` (gouttes qui tombent d'un point du MONDE : `p` = main par `repereMain4`) ; matière `matEau` (shader :
//    bleu transparent, caustiques et ondes qui bougent avec `t`, liseré clair de Fresnel) ;
//  - figurants : `CasqueSauveteur`, `VoileMariee`.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mat4} from "./Perso4";
import {alea, toile} from "./Tex4";
import {Coif} from "./Cheveux4";
import {surfaceCheveux} from "./AccessoiresMinuteGrise";
import {GoutteChute} from "../../../../bibliotheque/three/effets/Eclaboussure";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cacheG.get(k) as T | undefined; if (!g) {g = f(); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const rbox = (w: number, h: number, d: number, r = 0.04) => memoG(`fp-rb-${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));

// ================================================================ capuche relevée (Malo)
const OUV_HAUT = 40, OUV_LARG = 52, THETA_MAX = 138;
const ouvLarg = (th: number) => th < OUV_HAUT ? -1 : th < OUV_HAUT + 26 ? OUV_LARG * Math.sqrt((th - OUV_HAUT) / 26) : OUV_LARG;
const texCapuche = (c: string, doublure: boolean) => toile(`fp-capuche3-${c}-${doublure}`, 1024, 512, (g) => {
	const W = 1024, H = 512, X = (lon: number) => W / 2 + (lon / 360) * W, Yc = (th: number) => (th / THETA_MAX) * H;
	g.fillStyle = doublure ? new THREE.Color(c).multiplyScalar(0.55).getStyle() : c; g.fillRect(0, 0, W, H);
	const r = alea(29); for (let k = 0; k < 2500; k++) {g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},0.04)`; g.fillRect(r() * W, r() * H, 3, 2);}
	if (!doublure) {
		// couture du milieu (du front à la nuque) : trait foncé + surpiqûre claire
		g.strokeStyle = new THREE.Color(c).multiplyScalar(0.62).getStyle(); g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, H); g.moveTo(W, 0); g.lineTo(W, H); g.stroke();
		// surpiqûres claires de part et d'autre de la couture du milieu (dos), ourlet du bas un peu plus clair avec sa surpiqûre
		g.strokeStyle = new THREE.Color(c).multiplyScalar(1.45).getStyle(); g.lineWidth = 2; g.setLineDash([9, 7]);
		for (const x of [11, W - 11]) {g.beginPath(); g.moveTo(x, H * 0.05); g.lineTo(x, H); g.stroke();}
		g.setLineDash([]); g.fillStyle = new THREE.Color(c).multiplyScalar(1.14).getStyle(); g.fillRect(0, H - 26, W, 26);
		g.strokeStyle = new THREE.Color(c).multiplyScalar(1.5).getStyle(); g.setLineDash([9, 7]); g.beginPath(); g.moveTo(0, H - 20); g.lineTo(W, H - 20); g.stroke(); g.setLineDash([]);
		for (let k = 0; k < 6; k++) {const x = W * (0.12 + 0.14 * k) + r() * 40; g.strokeStyle = "rgba(0,0,0,0.08)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, H * 0.45); g.quadraticCurveTo(x + 16, H * 0.7, x - 8, H); g.stroke();}
	}
	const bord = (marge: number) => {g.beginPath(); g.moveTo(X(0), Yc(OUV_HAUT - marge)); for (let th = OUV_HAUT; th <= THETA_MAX + 2; th += 1) g.lineTo(X(ouvLarg(th) + marge), Yc(th)); g.lineTo(X(-OUV_LARG - marge), Yc(THETA_MAX + 2)); for (let th = THETA_MAX + 2; th >= OUV_HAUT; th -= 1) g.lineTo(X(-ouvLarg(th) - marge), Yc(th)); g.closePath();};
	// ourlet le long de l'ouverture (bande un peu plus claire, pas de second bord en relief), puis l'ouverture elle-même
	g.fillStyle = new THREE.Color(c).multiplyScalar(doublure ? 0.5 : 1.12).getStyle(); bord(6); g.fill();
	g.globalCompositeOperation = "destination-out"; bord(0); g.fill(); g.globalCompositeOperation = "source-over";
});
/** Capuche de sweat RELEVÉE (extraTete) : une seule coque d'étoffe continue (sphère de rayon `R` centrée un peu en arrière et au-dessus
 *  du centre de la tête) qui couvre le dessus, les côtés et l'arrière jusqu'aux épaules, ouverte devant en ogive : le front, les mèches
 *  qui sortent et tout le visage restent visibles. `R` doit envelopper la coiffure (0,9 pour `animeFPMalo`). */
export const CapucheSweat: React.FC<{c?: string; R?: number}> = ({c = "#3b3f47", R = 0.9}) => {
	const geo = memoG("fp-capuche4", () => {
		// forme de tissu (22/12) : pointe douce en haut de l'arrière, léger pli creusé le long de la couture du milieu (dos), bord qui
		// retombe un peu en s'évasant sur la nuque
		const g = new THREE.SphereGeometry(1, 72, 40, -Math.PI / 2, Math.PI * 2, 0, rad(THETA_MAX)), p = g.getAttribute("position"), uv = g.getAttribute("uv");
		const dp = new THREE.Vector3(0, 0.5, -0.87).normalize(), v = new THREE.Vector3();
		for (let i = 0; i < p.count; i++) {
			v.set(p.getX(i), p.getY(i), p.getZ(i)); const n = v.clone().normalize(), u = uv.getX(i), th = (1 - uv.getY(i)) * THETA_MAX;
			const pointe = Math.pow(Math.max(0, n.dot(dp)), 4) * 0.32, dos = Math.max(0, -n.z), sillon = 0.04 * Math.exp(-(((Math.min(u, 1 - u)) * 40) ** 2)) * dos * Math.max(0, n.y + 0.3);
			const retombe = th > 112 ? ((th - 112) / (THETA_MAX - 112)) ** 2 * 0.16 * (0.3 + 0.7 * dos) : 0;
			v.addScaledVector(n, pointe + sillon + retombe); if (th > 112) v.y -= ((th - 112) / (THETA_MAX - 112)) ** 2 * 0.1 * dos;
			p.setXYZ(i, v.x, v.y, v.z);
		}
		g.computeVertexNormals(); return g;
	});
	const ext = memoM(`fp-capuche-${c}`, () => new THREE.MeshStandardMaterial({map: texCapuche(c, false), alphaTest: 0.5, roughness: 0.92, side: THREE.FrontSide}));
	const int = memoM(`fp-capuche-int-${c}`, () => new THREE.MeshStandardMaterial({map: texCapuche(c, true), alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide}));
	// bas de la capuche qui retombe sur la nuque et le haut du dos (cône ouvert derrière, teinte d'ourlet un peu plus claire)
	const pan = memoG("fp-capuche-pan", () => new THREE.CylinderGeometry(0.74, 0.97, 0.3, 40, 1, true, Math.PI - rad(100), rad(200)));
	const mPan = memoM(`fp-capuche-pan-${c}`, () => new THREE.MeshStandardMaterial({color: new THREE.Color(c).multiplyScalar(1.12), roughness: 0.92, side: THREE.DoubleSide}));
	return (<>
		<group position={[0, 0.07, -0.1]} scale={[R, R * 1.03, R]}>
			<mesh geometry={geo} material={ext} castShadow receiveShadow />
			<mesh geometry={geo} material={int} receiveShadow />
		</group>
		<mesh geometry={pan} material={mPan} position={[0, -0.69, -0.1]} castShadow />
	</>);
};
/** Cordons de capuche blancs (extraBuste) : deux cordons qui sortent de l'encolure et pendent sur la poitrine, embouts métal. */
export const CordonsSweat: React.FC<{c?: string; t?: number}> = ({c = "#f0f0ec", t = 0}) => {
	const geos = useMemo(() => [-1, 1].map((k) => {
		const pts = [new THREE.Vector3(k * 0.18, 2.04, 0.5), new THREE.Vector3(k * 0.21, 1.8, 0.535), new THREE.Vector3(k * 0.22, 1.55, 0.54), new THREE.Vector3(k * 0.215, 1.34, 0.535)];
		return memoG(`fp-cordon-${k}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.028, 6));
	}), []);
	const m = mat4(c, 0.8), embout = mat4("#c8ccd2", 0.35, 0.7);
	return (<group rotation={[Math.sin(t * 2.1) * 0.01, 0, 0]}>
		{geos.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}
		{[-1, 1].map((k) => <mesh key={k} geometry={memoG("fp-embout", () => new THREE.CylinderGeometry(0.035, 0.035, 0.1, 8))} material={embout} position={[k * 0.215, 1.3, 0.535]} />)}
	</group>);
};
/** Sac à dos (extraBuste) : corps arrondi, poche avant zippée, bretelles sur les épaules et devant la poitrine ; `mouille` = toile
 *  lustrée (vernis clair) pour le sac qui dégouline. */
export const SacADos: React.FC<{c?: string; mouille?: boolean}> = ({c = "#1f2a4a", mouille = false}) => {
	const m = memoM(`fp-sac-${c}-${mouille}`, () => new THREE.MeshPhysicalMaterial({color: c, roughness: mouille ? 0.25 : 0.6, clearcoat: mouille ? 0.8 : 0, clearcoatRoughness: 0.15}));
	const f = mat4(new THREE.Color(c).multiplyScalar(0.8).getStyle(), 0.6), s = mat4("#141a2e", 0.8), zip = mat4("#b8bcc4", 0.35, 0.7), refl = mat4("#d8dde4", 0.3, 0.2);
	return (<group>
		<mesh geometry={rbox(1.5, 1.7, 0.62, 0.18)} material={m} position={[0, 1.0, -0.84]} castShadow />
		<mesh geometry={rbox(1.2, 0.8, 0.26, 0.1)} material={f} position={[0, 0.62, -1.2]} castShadow />
		<mesh geometry={rbox(0.9, 0.05, 0.08, 0.02)} material={zip} position={[0, 1.02, -1.33]} />
		<mesh geometry={rbox(0.5, 0.08, 0.04, 0.02)} material={refl} position={[0, 0.4, -1.34]} />
		{[-1, 1].map((k) => <mesh key={`a${k}`} geometry={rbox(0.2, 0.08, 0.98, 0.02)} material={s} position={[k * 0.45, 1.92, -0.18]} />)}
		{[-1, 1].map((k) => <mesh key={`b${k}`} geometry={rbox(0.2, 1.7, 0.06, 0.02)} material={s} position={[k * 0.45, 1.05, 0.55]} />)}
		{[-1, 1].map((k) => <mesh key={`c${k}`} geometry={rbox(0.2, 0.08, 0.6, 0.02)} material={s} position={[k * 0.45, 0.2, -0.18]} />)}
	</group>);
};

/** Capuche BAISSÉE (extraBuste) : capuche de ciré couchée sur le haut du dos, ouverte vers le haut, doublure blanche ; aucune pièce
 *  ne passe devant le cou ni sur les épaules (remplace `capuche` de Tenue4, dont le bourrelet blanc ressortait en barre). */
export const CapucheBaissee: React.FC<{c?: string; doublure?: string}> = ({c = "#e8a81c", doublure = "#f6f4ec"}) => {
	const geo = memoG("fp-cap-baissee", () => {const g = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, rad(90), rad(90)); g.scale(0.78, 0.5, 0.42); return g;});
	const ext = memoM(`fp-capb-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.55, side: THREE.FrontSide}));
	const int = memoM(`fp-capb-int-${doublure}`, () => new THREE.MeshStandardMaterial({color: doublure, roughness: 0.8, side: THREE.BackSide}));
	return (<group position={[0, 2.02, -0.86]} rotation={[rad(-18), 0, 0]}>
		<mesh geometry={geo} material={ext} castShadow />
		<mesh geometry={geo} material={int} />
	</group>);
};

// ================================================================ barrette soleil (Sora)
const BARRETTE = {az: 78, y: 0.24};
/** Barrette en forme de soleil (extraTete) posée SUR la coiffure `coif` au-dessus de l'oreille gauche (x > 0) : disque jaune d'or bombé,
 *  8 rayons, petit liseré orangé ; tournée selon la normale de la surface des cheveux. */
export const BarretteSoleil: React.FC<{coif: Coif; c: string; c2?: string; s?: number}> = ({coif, c, c2, s = 1}) => {
	const {p, q} = useMemo(() => {
		const f = surfaceCheveux(coif, c, c2), az = rad(BARRETTE.az), d = new THREE.Vector3(Math.sin(az), 0, Math.cos(az)), ctr = new THREE.Vector3(0, BARRETTE.y, 0);
		const r = f(d, ctr), n = d.clone(), pos = ctr.clone().addScaledVector(d, r + 0.015);
		return {p: pos.toArray() as V3, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)};
	}, [coif, c, c2]);
	const or = memoM("fp-barrette", () => new THREE.MeshStandardMaterial({color: "#ffc21e", roughness: 0.35, metalness: 0.15, emissive: "#ffb000", emissiveIntensity: 0.18}));
	const bord = mat4("#f08a12", 0.45);
	const disque = memoG("fp-barrette-d", () => {const g = new THREE.SphereGeometry(0.085, 20, 10, 0, Math.PI * 2, 0, rad(70)); g.rotateX(Math.PI / 2); g.scale(1, 1, 0.5); return g;});
	const rayon = memoG("fp-barrette-r", () => {const sh = new THREE.Shape(); sh.moveTo(-0.03, 0); sh.lineTo(0, 0.075); sh.lineTo(0.03, 0); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, {depth: 0.025, bevelEnabled: false}); g.translate(0, 0.095, -0.012); return g;});
	return (<group position={p} quaternion={q} scale={s}>
		<mesh geometry={disque} material={or} castShadow />
		<mesh geometry={memoG("fp-barrette-t", () => new THREE.TorusGeometry(0.087, 0.01, 6, 24))} material={bord} position={[0, 0, -0.005]} />
		{Array.from({length: 8}, (_, i) => <mesh key={i} geometry={rayon} material={or} rotation={[0, 0, (i / 8) * Math.PI * 2]} />)}
	</group>);
};

// ================================================================ lunettes rondes (Nao)
/** Lunettes rondes (extraTete) : deux cercles fins posés SUR les yeux (centre `y`, écart `ecart`), chacun tourné selon la surface de la
 *  tête (pas de verre qui sort du visage de 3/4), pont, branches qui longent la tête jusqu'aux oreilles ; verres à peine visibles. */
export const LunettesRondes: React.FC<{c?: string; y?: number; r?: number; ecart?: number}> = ({c = "#3a2a22", y = -0.1, r = 0.165, ecart = 0.205}) => {
	const m = mat4(c, 0.4, 0.2);
	const verre = memoM("fp-verre", () => new THREE.MeshPhysicalMaterial({color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.07, depthWrite: false}));
	const cercle = memoG(`fp-lun-${r}`, () => new THREE.TorusGeometry(r, 0.017, 8, 40)), disque = memoG(`fp-lun-v-${r}`, () => new THREE.CircleGeometry(r, 32));
	const pont = memoG("fp-lun-p", () => new THREE.TorusGeometry(0.05, 0.014, 6, 12, Math.PI));
	const az = Math.asin(ecart / 0.62), z = Math.cos(az) * 0.62 + 0.04;
	return (<group>
		{[-1, 1].map((k) => (<group key={k} position={[k * ecart, y, z]} rotation={[0, k * az * 0.9, 0]}>
			<mesh geometry={cercle} material={m} /><mesh geometry={disque} material={verre} />
		</group>))}
		<mesh geometry={pont} material={m} position={[0, y + 0.03, z + 0.02]} />
		{[-1, 1].map((k) => <mesh key={`b${k}`} geometry={rbox(0.025, 0.03, 0.5, 0.01)} material={m} position={[k * 0.6, y + 0.02, 0.18]} rotation={[0, k * rad(4), 0]} />)}
	</group>);
};

// ================================================================ casque du sauveteur, voile de la mariée
/** Casque de chantier/secours jaune (extraTete) : bombe à nervure qui enveloppe la coiffure courte, visière courte devant, rebord. */
export const CasqueSauveteur: React.FC<{c?: string}> = ({c = "#f2c21a"}) => {
	// casque ajusté (22/12) : calotte de rayon 0,72 sur une tête sans coupe (`chauve` + `NuqueCourte`), bord à y ≈ +0,2 (au-dessus des
	// sourcils, à +0,06), visière courte
	const m = mat4(c, 0.4);
	const bombe = memoG("fp-casque3", () => new THREE.SphereGeometry(0.72, 36, 16, 0, Math.PI * 2, 0, rad(80)));
	const bord = memoG("fp-casque-b3", () => {const g = new THREE.TorusGeometry(0.71, 0.035, 8, 40); g.rotateX(Math.PI / 2); g.scale(1, 0.6, 1.02); return g;});
		return (<group position={[0, 0.14, -0.02]}>
		<mesh geometry={bombe} material={m} castShadow />
		<mesh geometry={bord} material={m} position={[0, 0.125, 0]} />
		
		<mesh geometry={rbox(0.62, 0.035, 0.16, 0.015)} material={m} position={[0, 0.13, 0.76]} rotation={[rad(-8), 0, 0]} />
	</group>);
};
/** Voile de mariée (extraTete) : petit peigne-diadème nacré sur le haut de l'arrière de la tête, d'où tombe un tulle blanc translucide
 *  (cône ouvert derrière la tête seulement, plus large que la coiffure : rien ne passe à travers), qui descend dans le dos. */
export const VoileMariee: React.FC = () => {
	const tulle = memoM("fp-voile3", () => new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 0.9, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false}));
	const geo = memoG("fp-voile3", () => {
		const g = new THREE.CylinderGeometry(1.05, 1.4, 2.6, 40, 8, true, Math.PI - rad(50), rad(100)), p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z); const pli = 1 + 0.035 * Math.sin(a * 9) * (0.5 - y / 2.6); p.setXYZ(i, x * pli, y, z * pli);}
		g.computeVertexNormals(); g.translate(0, -0.85, -0.12); return g;
	});
	const peigne = memoG("fp-peigne", () => {const g = new THREE.TorusGeometry(0.66, 0.045, 8, 28, rad(150)); g.rotateZ(rad(15)); g.rotateX(rad(-35)); return g;});
	const nacre = mat4("#f4efe6", 0.35, 0.3), perle = memoG("fp-perle", () => new THREE.SphereGeometry(0.055, 10, 8));
	return (<group>
		<mesh geometry={geo} material={tulle} renderOrder={4} />
		<group position={[0, 0.32, -0.12]}>
			<mesh geometry={peigne} material={nacre} />
			{Array.from({length: 7}, (_, i) => {const a = rad(15 + (i / 6) * 150), x = Math.cos(a) * 0.66, y0 = Math.sin(a) * 0.66; return <mesh key={i} geometry={perle} material={nacre} position={[x, y0 * Math.cos(rad(-35)), y0 * Math.sin(rad(-35))]} />;})}
		</group>
	</group>);
};

// ================================================================ eau de Sora
/** Matière d'eau animée (shader maison, transparente) : bleu clair à bleu profond, caustiques en lignes qui ondulent avec `t`, liseré clair
 *  de Fresnel, `masque` = tache arrondie à bord ondulant dans les UV (nappe sur la joue). Une instance par appelant (useMemo). */
export const matEau = (masque = false) => new THREE.ShaderMaterial({
	transparent: true, depthWrite: false, side: THREE.DoubleSide,
	uniforms: {uT: {value: 0}, uK: {value: 1}},
	vertexShader: `varying vec3 vP; varying vec3 vN; varying vec2 vUv; varying vec3 vV;
		void main() {vUv = uv; vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv;}`,
	fragmentShader: `uniform float uT; uniform float uK; varying vec3 vP; varying vec3 vN; varying vec2 vUv; varying vec3 vV;
		void main() {
			vec3 q = vP * 14.0;
			float w1 = sin(q.x * 1.3 + uT * 2.3 + 1.7 * sin(q.y * 1.1 - uT * 1.4));
			float w2 = sin(q.y * 1.2 - uT * 1.9 + 1.5 * sin(q.z * 1.6 + uT * 1.2));
			float w3 = sin(q.z * 1.5 + uT * 1.6 + 1.6 * sin(q.x * 1.4 - uT * 1.0));
			float ca = pow(clamp(1.0 - abs(w1 + w2 + w3) / 3.0, 0.0, 1.0), 6.0);
			float fr = pow(clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 2.0);
			float m = 1.0;
			${masque ? `vec2 d = (vUv - 0.5) * 2.0; float ang = atan(d.y, d.x); float rr = length(d) / (0.82 + 0.08 * sin(ang * 5.0 + uT * 1.7) + 0.05 * sin(ang * 3.0 - uT * 1.1));
			m = 1.0 - smoothstep(0.86, 1.0, rr); fr = smoothstep(0.72, 0.93, rr) * (1.0 - smoothstep(0.93, 1.0, rr)); ca *= 0.45;
			float refl = smoothstep(0.16, 0.0, length(d - vec2(-0.3, 0.35)));
			gl_FragColor = vec4(mix(vec3(0.18, 0.52, 0.95), vec3(0.9, 0.98, 1.0), clamp(fr + ca + refl, 0.0, 1.0)), clamp(0.3 + 0.6 * fr + 0.4 * ca + 0.7 * refl, 0.0, 0.92) * m * uK);
			if (gl_FragColor.a < 0.01) discard;
			return;` : ""}
			vec3 c = mix(vec3(0.1, 0.42, 0.86), vec3(0.36, 0.74, 1.0), 0.5 + 0.5 * w2);
			c += vec3(0.85, 0.97, 1.0) * (ca * 0.8 + fr * 0.8);
			float a = clamp(${masque ? "0.22 + 0.7 * fr + 0.45 * ca" : "0.32 + 0.5 * fr + 0.35 * ca"}, 0.0, 0.92) * m * uK;
			if (a < 0.01) discard;
			gl_FragColor = vec4(c, a);
		}`,
});
// matières d'eau en cache (jamais recréées au remontage d'un plan) : une par masque et par k arrondi ; le temps est le même pour tous dans une image
const MATS_EAU = new Map<string, THREE.ShaderMaterial>();
const useEau = (t: number, k = 1, masque = false) => {
	const kq = Math.round(k * 20) / 20, cle = `${masque}|${kq}`;
	let m = MATS_EAU.get(cle); if (!m) {m = matEau(masque); MATS_EAU.set(cle, m);}
	m.uniforms.uT.value = t; m.uniforms.uK.value = kq; return m;
};
/** Joue mouillée (extraTete) : perles d'eau posées sur la joue (même matière que les perles des mains, lisibles comme de l'eau, jamais
 *  une tache), côté `cote` (−1 = SA joue droite, à gauche de l'image), sous l'œil et à côté de la bouche ; l'une glisse vers le menton
 *  et revient (boucle). `k` 0…1 = nombre et taille des perles. */
const PERLES_JOUE: [number, number, number][] = [[-50, -0.3, 0.042], [-40, -0.38, 0.034], [-56, -0.42, 0.03], [-45, -0.27, 0.026], [-36, -0.31, 0.028]];
export const JoueEau: React.FC<{t: number; k?: number; cote?: 1 | -1}> = ({t, k = 1, cote = -1}) => {
	const bulle = memoG("fp-goutte", () => new THREE.SphereGeometry(1, 12, 10));
	const m = useEau(t, 1);
	const n = Math.max(2, Math.round(PERLES_JOUE.length * k)), R = 0.615;
	return (<group scale={[cote < 0 ? 1 : -1, 1, 1]}>
		{PERLES_JOUE.slice(0, n).map(([az, y0, r], i) => {
			const glisse = i === 0 ? ((t / 1.6) % 1) : 0, y = y0 - glisse * 0.22, s = r * (0.7 + 0.3 * k) * (1 - 0.3 * glisse), a = rad(az - glisse * 4);
			return <mesh key={i} geometry={bulle} material={m} position={[Math.sin(a) * R, y, Math.cos(a) * R]} rotation={[0, a, 0]} scale={[s, s * (1.25 + glisse * 0.6), s * 0.6]} renderOrder={6} />;
		})}
	</group>);
};
const BOUTS_MECHES: [number, number, number][] = [[-74, -0.78, 0.68], [74, -0.78, 0.68], [-108, -0.9, 0.7], [108, -0.9, 0.7], [-140, -0.95, 0.66], [140, -0.95, 0.66]];
/** Bouts des mèches de Sora changés en eau (extraTete, coupe `animeFPSora`) : pointes d'eau transparentes posées sur les fins de mèches,
 *  chacune avec une goutte qui grossit, se détache et tombe (période propre à chaque mèche). */
export const MechesEau: React.FC<{t: number; k?: number}> = ({t, k = 1}) => {
	const cone = memoG("fp-meche-eau", () => {const g = new THREE.ConeGeometry(0.06, 0.26, 10, 4); g.rotateX(Math.PI); return g;});
	const bulle = memoG("fp-goutte", () => new THREE.SphereGeometry(1, 12, 10));
	const m = useEau(t, k);
	return (<group>
		{BOUTS_MECHES.map(([az, y, r], i) => {
			const a = rad(az), x = Math.sin(a) * r, z = Math.cos(a) * r, per = 1.3 + 0.37 * i, ph = ((t + i * 0.53) % per) / per;
			const gr = Math.min(1, ph / 0.6), chute = Math.max(0, ph - 0.6) / 0.4, s = 0.028 + 0.022 * gr;
			return (<group key={i} position={[x, y, z]}>
				<mesh geometry={cone} material={m} position={[0, -0.06, 0]} renderOrder={5} />
				<mesh geometry={bulle} material={m} position={[0, -0.2 - 0.9 * chute * chute, 0]} scale={[s, s * (1 + 0.4 * chute), s]} renderOrder={6} />
			</group>);
		})}
	</group>);
};
/** Perles d'eau qui naissent et glissent le long de la main d'eau vers le bout des doigts (extraMainD/G), sur ses quatre faces. */
export const GouttesPerlent: React.FC<{t: number; n?: number}> = ({t, n = 7}) => {
	const bulle = memoG("fp-goutte", () => new THREE.SphereGeometry(1, 12, 10));
	const m = useEau(t, 1);
	const pl = useMemo(() => {const r = alea(77); return Array.from({length: n}, () => ({f: Math.floor(r() * 4), u: r() * 0.8 - 0.4, per: 0.9 + r() * 0.9, ph: r()}));}, [n]);
	return (<group>
		{pl.map((d, i) => {
			const ph = ((t / d.per + d.ph) % 1), y = 0.55 - ph * 1.0, s = 0.035 + 0.025 * Math.sin(Math.PI * ph);
			const [x, z] = d.f === 0 ? [d.u, 0.53] : d.f === 1 ? [d.u, -0.53] : d.f === 2 ? [0.53, d.u] : [-0.53, d.u];
			return <mesh key={i} geometry={bulle} material={m} position={[x, y, z]} scale={[s, s * 1.35, s]} renderOrder={6} />;
		})}
	</group>);
};
/** Bas du ciré qui se trouble (extraBassin) : couche d'eau ondulante autour de l'ourlet (de `y0` à `y1`, section `rx` × `rz`). */
export const BasCireEau: React.FC<{t: number; k?: number; y0?: number; y1?: number; rx?: number; rz?: number}> = ({t, k = 1, y0 = 1.05, y1 = 1.7, rx = 1.27, rz = 0.86}) => {
	const geo = memoG("fp-bas-eau", () => {const g = new THREE.CylinderGeometry(1, 1.06, 1, 48, 6, true); g.translate(0, 0.5, 0); return g;});
	const m = useEau(t, k);
	return <mesh geometry={geo} material={m} position={[0, y0 + Math.sin(t * 2.2) * 0.015, 0]} scale={[rx, y1 - y0, rz]} renderOrder={5} />;
};
/** Gouttes qui tombent d'un point du MONDE `p` (la main d'eau : `repereMain4`), jusqu'à `sol` ; `n` gouttes décalées, période `per`. */
export const GouttesTombent: React.FC<{p: V3; t: number; n?: number; sol?: number; per?: number; r?: number}> = ({p, t, n = 3, sol = 0, per = 0.9, r = 0.07}) => (<>
	{Array.from({length: n}, (_, i) => {
		const ph = ((t + (i * per) / n) % per) / per, nais = 0.25, tomb = Math.max(0, ph - nais) / (1 - nais);
		const y = p[1] - 0.12 - tomb * tomb * Math.max(0.5, p[1] - sol), dx = Math.sin(i * 2.3) * 0.12, dz = Math.cos(i * 1.7) * 0.12;
		return <GoutteChute key={i} p={[p[0] + dx, p[2] + dz]} y={y} r={r} etire={Math.min(1, tomb * 2)} t={t} />;
	})}
</>);
