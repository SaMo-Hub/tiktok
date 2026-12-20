// Objets de « Doomsday » (a49, Anime Cube, épisode unique, 20/12/2026). Tous posés dans leur propre repère (origine et axes dits
// dans chaque commentaire) ; le décor (`LieuxDoomsday.tsx`) en place certains, le plan place les autres.
//  - `Vaisseau`       : vaisseau des Avengers posé (fuselage noir à nez effilé, verrière bleutée, ailes en delta, deux dérives inclinées,
//                       réacteurs à lueur bleue, rampe arrière `rampe` 0…1, trains, `poussee` 0…1 = flammes bleues sous les réacteurs).
//  - `Banderole`      : banderole de tissu entre deux mâts, « ON RECRUTE POUR LA FIN DU MONDE ».
//  - `Calendrier`     : calendrier mural de décembre, le 18 entouré au feutre vert (`k` 0…1 = cercle tracé), « DOOMSDAY » griffonné.
//  - `PhotoVictor`    : cadre photo lisible (l'indice) : le grand-père jeune, main sur l'épaule d'un enfant en sweat vert.
//  - `Tele`           : télévision cathodique sur son meuble bas ; écran = flash info (Fatalis sous un ciel vert) ; `allumee`.
//  - `BolRamen`       : bol de ramen (bouillon, nouilles, œuf, naruto, chashu, nori, ciboule), baguettes, `vapeur`.
//  - `NouillesVol`    : nouilles lancées : brins qui volent de `de` vers `vers` (`k` 0…1) puis s'enroulent autour d'un axe (`enroule`).
//  - `EclairVert`     : éclair vert brisé (`age` en s, `de`, `vers`), lumière comprise.
//  - `ApparitionFatalis` : silhouette de Fatalis (capuche, masque, yeux verts) qui se dessine dans le ciel (`k` 0…1), plan face +z.
//  - `CarteMembre`    : carte « AVENGERS · MEMBRE » (repère de la main).
import React, {useMemo} from "react";
import * as THREE from "three";
import {alea, nuance, toile} from "./Tex4";
import {ADDITIF} from "./Archi4";
import {Point} from "./Archi4";
import type {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const uni = (c: string, rug = 0.7, metal = 0, double = false) => memoM(`dd-${c}-${rug}-${metal}-${double}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, side: double ? THREE.DoubleSide : THREE.FrontSide}));
const lumi = (c: string, f = 2, transparent = false) => memoM(`ddl-${c}-${f}-${transparent}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(f), toneMapped: false, transparent, fog: false}));
const plan = (map: THREE.Texture, o: {basic?: boolean; f?: number; transparent?: boolean} = {}) => o.basic
	? new THREE.MeshBasicMaterial({map, color: new THREE.Color(1, 1, 1).multiplyScalar(o.f ?? 1), toneMapped: false, transparent: o.transparent, side: THREE.DoubleSide})
	: new THREE.MeshStandardMaterial({map, roughness: 0.85, transparent: o.transparent, side: THREE.DoubleSide});
const POLICE = '"Outfit", "Arial Black", sans-serif';

// ================================================================ vaisseau des Avengers
/** Profil latéral du fuselage (x = long, nez vers +x ; y = haut) : extrudé sur la largeur. */
const geoFuselage = () => {
	const s = new THREE.Shape();
	s.moveTo(-11, 0.6); s.lineTo(6, 0.4); s.lineTo(10.5, 1.4); s.lineTo(12.5, 2.4); s.lineTo(10, 3.6); s.lineTo(6.5, 4.4); s.lineTo(1, 4.8); s.lineTo(-8, 4.6); s.lineTo(-11, 3.6); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 5.2, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.45, bevelSegments: 2});
	g.translate(0, 0, -2.6); g.rotateY(-Math.PI / 2); // nez vers +z
	return g;
};
const geoAile = () => {
	const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(9.5, -5.5); s.lineTo(9.5, -8.2); s.lineTo(0, -9.5); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.35, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1});
	g.rotateX(Math.PI / 2); return g; // dans le plan x-z : x vers l'extérieur, z vers l'arrière (négatif)
};
const geoDerive = () => {
	const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(3.2, 0); s.lineTo(1.2, 4.2); s.lineTo(-0.6, 4.2); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.25, bevelEnabled: false}); g.rotateY(Math.PI / 2); return g;
};
const texCoque = () => toile("dd-coque", 512, 512, (g) => {
	g.fillStyle = "#454b56"; g.fillRect(0, 0, 512, 512);
	const r = alea(77);
	g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 2; for (let k = 0; k < 14; k++) {const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); const x = r() * 512; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();}
	for (let k = 0; k < 9; k++) {g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 120, 20 + r() * 60);}
	g.fillStyle = "#8a909a"; for (let k = 0; k < 90; k++) g.fillRect(r() * 512, r() * 512, 3, 3); // rivets
}, [0.12, 0.12]);
const ETOILE = (() => {const e = new THREE.Shape(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.42 : 1.05; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? e.lineTo(x, y) : e.moveTo(x, y);} return new THREE.ShapeGeometry(e);})();
/** Le vaisseau des Avengers posé, nez vers +z, rampe à l'arrière (−z). ~25 de long, 20 d'envergure, haut de ~8 sur ses trains.
 *  `rampe` 0…1 (fermée → ouverte, posée au sol), `poussee` 0…1 (flammes bleues sous les réacteurs, à l'atterrissage), `t`. */
export const Vaisseau: React.FC<{t: number; rampe?: number; poussee?: number; trains?: number}> = ({t, rampe = 1, poussee = 0, trains = 1}) => {
	const G = useMemo(() => ({fus: geoFuselage(), aile: geoAile(), der: geoDerive()}), []);
	const coque = memoM("dd-coque", () => new THREE.MeshStandardMaterial({map: texCoque(), color: "#c8ccd4", roughness: 0.42, metalness: 0.55}));
	const argent = uni("#a8aeb8", 0.3, 0.7), noir = uni("#15171c", 0.5, 0.3), verre = memoM("dd-verriere", () => new THREE.MeshPhysicalMaterial({color: "#2a4a6a", roughness: 0.08, metalness: 0.2, clearcoat: 1, emissive: "#0a1a2a"}));
	const bleu = lumi("#6ac8ff", 2.2), H0 = 2.2 * trains;
	return (
		<group>
			<group position={[0, H0, 0]}>
				<mesh geometry={G.fus} material={coque} castShadow receiveShadow />
				{/* verrière du cockpit (avant, sur le dessus) */}
				<mesh material={verre} position={[0, 3.9, 8.2]} rotation={[rad(-18), 0, 0]} scale={[2.4, 0.9, 3.4]}><sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
				{/* bandes d'argent sur les flancs */}
				{[-1, 1].map((k) => <mesh key={k} material={argent} position={[k * 3.08, 2.6, 0]} scale={[0.06, 0.3, 17]}><boxGeometry /></mesh>)}
				{/* ailes en delta, réacteurs sous les ailes */}
				{[-1, 1].map((k) => <group key={k} position={[k * 2.6, 1.6, 3.5]} scale={[k, 1, 1]}>
					<mesh geometry={G.aile} material={coque} castShadow receiveShadow />
					<mesh material={argent} position={[9.6, 0.1, -6.8]} scale={[0.18, 0.5, 2.8]}><boxGeometry /></mesh>
					<group position={[4.2, -0.6, -6.2]}>
						<mesh material={noir} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[1.0, 1.15, 4.2, 14]} /></mesh>
						<mesh material={bleu} position={[0, 0, -2.12]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.85, 14]} /></mesh>
						<mesh material={bleu} position={[0, -1.12, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.7, 14]} /></mesh>
						{poussee > 0.01 && <mesh position={[0, -1.1 - 1.6 * poussee, 0]} rotation={[Math.PI, 0, 0]}>
							<coneGeometry args={[0.7, 3.2 * poussee * (1 + 0.15 * Math.sin(t * 40 + k)), 12, 1, true]} />
							<meshBasicMaterial color={new THREE.Color("#8ad8ff").multiplyScalar(2.5)} transparent opacity={0.75} depthWrite={false} toneMapped={false} {...ADDITIF} />
						</mesh>}
					</group>
				</group>)}
				{/* deux dérives inclinées vers l'extérieur, à l'arrière */}
				{[-1, 1].map((k) => <group key={k} position={[k * 2.2, 4.6, -9.6]} rotation={[0, 0, k * rad(-22)]}><mesh geometry={G.der} material={coque} castShadow /></group>)}
				{/* nez : bande rouge et petite étoile blanche (l'emblème de l'équipe, sans logo) */}
				<mesh material={uni("#b81c22", 0.5)} position={[0, 2.5, 11.4]} rotation={[0, 0, 0]} scale={[5.3, 0.35, 0.5]}><boxGeometry /></mesh>
				{[-1, 1].map((k) => <mesh key={k} geometry={ETOILE} material={uni("#f2f2f2", 0.5)} position={[k * 3.13, 3.1, -3]} rotation={[0, k * Math.PI / 2, 0]} />)}
				{/* rampe arrière : charnière en bas de la poupe, s'abaisse jusqu'au sol */}
				<group position={[0, 0.8, -11.2]} rotation={[rad(150 - (150 + Math.asin(Math.min(1, (H0 + 0.8) / 4.8)) * 180 / Math.PI) * rampe), 0, 0]}>
					<mesh material={coque} position={[0, 0, -2.4]} scale={[4.6, 0.3, 4.8]} castShadow receiveShadow><boxGeometry /></mesh>
					{Array.from({length: 6}, (_, i) => <mesh key={i} material={noir} position={[0, 0.17, -0.6 - i * 0.7]} scale={[4.2, 0.05, 0.12]}><boxGeometry /></mesh>)}
				</group>
				{/* intérieur éclairé vu par la rampe ouverte */}
				{rampe > 0.2 && <><mesh material={lumi("#ffe2b0", 1.3)} position={[0, 2.6, -10.9]}><planeGeometry args={[4.4, 3.2]} /></mesh>
					<Point p={[0, 2.8, -12.5]} c="#ffd8a0" i={30 * rampe} portee={10} /></>}
			</group>
			{/* trains d'atterrissage */}
			{trains > 0.05 && ([[0, 8], [-2.4, -6], [2.4, -6]] as [number, number][]).map(([x, z], i) => <group key={i} position={[x, 0, z]}>
				<mesh material={argent} position={[0, H0 / 2 + 0.3, 0]} scale={[0.25, H0, 0.25]}><boxGeometry /></mesh>
				<mesh material={noir} position={[0, 0.45, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.45, 0.45, 0.5, 12]} /></mesh>
			</group>)}
		</group>
	);
};

// ================================================================ banderole
const texBanderole = (texte: string) => toile(`dd-banderole-${texte}`, 2048, 384, (g) => {
	g.fillStyle = "#1c2a5c"; g.fillRect(0, 0, 2048, 384);
	g.fillStyle = "#c81e24"; g.fillRect(0, 0, 2048, 34); g.fillRect(0, 350, 2048, 34);
	g.fillStyle = "#f2f2ee"; g.fillRect(0, 34, 2048, 8); g.fillRect(0, 342, 2048, 8);
	g.fillStyle = "#f4f2ea"; g.font = `900 170px ${POLICE}`; g.textAlign = "center"; g.textBaseline = "middle";
	const [a, b] = texte.split("|");
	if (b) {g.font = `900 120px ${POLICE}`; g.fillText(a, 1024, 125); g.fillStyle = "#ffd23a"; g.font = `900 140px ${POLICE}`; g.fillText(b, 1024, 268);}
	else g.fillText(a, 1024, 200);
	const r = alea(5); g.fillStyle = "rgba(0,0,0,0.08)"; for (let k = 0; k < 30; k++) g.fillRect(r() * 2048, 0, 6, 384); // plis
});
/** Banderole tendue entre deux mâts (centre au sol entre les mâts, face +z) : `larg` (10), haut du tissu à `y` (8,5) ; `t` = ondulation.
 *  `texte` = deux lignes séparées par « | ». */
export const Banderole: React.FC<{t: number; larg?: number; y?: number; texte?: string}> = ({t, larg = 11, y = 8.6, texte = "ON RECRUTE|POUR LA FIN DU MONDE"}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(larg, larg * 384 / 2048 * 1.05, 24, 4), [larg]);
	const pos = geo.getAttribute("position") as THREE.BufferAttribute, base = useMemo(() => Float32Array.from(pos.array), [geo]);
	for (let i = 0; i < pos.count; i++) {const x = base[i * 3], yy = base[i * 3 + 1]; pos.setZ(i, 0.12 * Math.sin(x * 0.9 + t * 2.4) * (1 - (Math.abs(x) / (larg / 2)) ** 2) + 0.03 * yy);}
	pos.needsUpdate = true; geo.computeVertexNormals();
	const m = memoM(`dd-ban-${texte}`, () => plan(texBanderole(texte)));
	const h = larg * 384 / 2048 * 1.05, bois = uni("#6a4a2a", 0.8);
	return (<group>
		<mesh geometry={geo} material={m} position={[0, y - h / 2, 0]} castShadow receiveShadow />
		{[-1, 1].map((k) => <group key={k}><mesh material={bois} position={[k * (larg / 2 + 0.15), (y + 0.6) / 2, 0]} castShadow><cylinderGeometry args={[0.14, 0.17, y + 0.6, 8]} /></mesh>
			<mesh material={uni("#d8b040", 0.35, 0.6)} position={[k * (larg / 2 + 0.15), y + 0.75, 0]}><sphereGeometry args={[0.24, 10, 8]} /></mesh></group>)}
	</group>);
};

// ================================================================ calendrier
const texCalendrier = (k: number) => toile(`dd-cal-${Math.round(k * 24)}`, 768, 1024, (g) => {
	g.fillStyle = "#f6f2e8"; g.fillRect(0, 0, 768, 1024);
	// image du mois : mont enneigé et soleil (illustration simple)
	g.fillStyle = "#8ac0e8"; g.fillRect(40, 40, 688, 330); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(600, 120, 46, 0, 7); g.fill();
	g.fillStyle = "#5a6a8a"; g.beginPath(); g.moveTo(40, 370); g.lineTo(330, 120); g.lineTo(620, 370); g.fill(); g.fillStyle = "#f4f4f4"; g.beginPath(); g.moveTo(268, 175); g.lineTo(330, 120); g.lineTo(392, 175); g.lineTo(350, 190); g.lineTo(330, 170); g.lineTo(306, 192); g.closePath(); g.fill();
	g.fillStyle = "#c81e24"; g.font = `900 78px ${POLICE}`; g.textAlign = "center"; g.fillText("DÉCEMBRE", 384, 460);
	const J = ["L", "M", "M", "J", "V", "S", "D"]; g.font = `700 32px ${POLICE}`; g.fillStyle = "#6a6a6a"; J.forEach((j, i) => g.fillText(j, 84 + i * 100, 520));
	g.font = `700 44px ${POLICE}`;
	for (let d = 1; d <= 31; d++) {const c = (d - 1 + 1) % 7, l = Math.floor((d - 1 + 1) / 7); g.fillStyle = c >= 5 ? "#c81e24" : "#2a2a2a"; g.fillText(String(d), 84 + c * 100, 590 + l * 82);}
	// le 18 entouré au feutre vert (tracé progressif), « DOOMSDAY » griffonné dessous
	const d = 18, c = (d) % 7, l = Math.floor(d / 7), x = 84 + c * 100, y = 590 + l * 82 - 15;
	if (k > 0) {
		g.strokeStyle = "#16a830"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath();
		const n = 40, tours = 1.15 * cl(k / 0.8);
		for (let i = 0; i <= n; i++) {const a = -2.2 + (i / n) * Math.PI * 2 * tours, rr = 48 + 4 * Math.sin(i * 0.7); const px = x + Math.cos(a) * rr * 1.18, py = y + Math.sin(a) * rr * 0.92; i ? g.lineTo(px, py) : g.moveTo(px, py);}
		g.stroke();
		if (k > 0.8) {g.globalAlpha = cl((k - 0.8) / 0.2); g.fillStyle = "#16a830"; g.font = `italic 900 40px ${POLICE}`; g.save(); g.translate(x + 40, y + 78); g.rotate(-0.12); g.fillText("DOOMSDAY !", 0, 0); g.restore(); g.globalAlpha = 1;}
	}
});
/** Calendrier mural (0,9 × 1,2 × `s`, origine = clou en haut, face +z) ; `k` 0…1 = le 18 entouré de vert (puis « DOOMSDAY ! »). */
export const Calendrier: React.FC<{k?: number; s?: number}> = ({k = 1, s = 1}) => {
	const tex = texCalendrier(cl(k));
	return (<group scale={s}>
		<mesh position={[0, -0.62, 0.012]} castShadow><planeGeometry args={[0.9, 1.2]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
		<mesh material={uni("#c81e24", 0.5)} position={[0, -0.02, 0.02]} scale={[0.92, 0.05, 0.02]}><boxGeometry /></mesh>
		<mesh material={uni("#3a3a3a", 0.4, 0.6)} position={[0, 0.02, 0.01]}><sphereGeometry args={[0.03, 6, 5]} /></mesh>
	</group>);
};

// ================================================================ la photo du grand-père (l'indice)
const texPhoto = () => toile("dd-photo-victor", 640, 800, (g) => {
	// tirage sépia, bords blancs, deux personnages cubiques : le grand-père jeune (cheveux noirs, kimono) et un enfant en SWEAT VERT
	g.fillStyle = "#f2ece0"; g.fillRect(0, 0, 640, 800);
	const d = g.createLinearGradient(0, 40, 0, 760); d.addColorStop(0, "#c9b08a"); d.addColorStop(1, "#8a7050"); g.fillStyle = d; g.fillRect(36, 36, 568, 728);
	g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.arc(470, 170, 90, 0, 7); g.fill(); // soleil pâle
	g.fillStyle = "#7a6248"; g.fillRect(36, 560, 568, 204); // sol
	const perso = (x: number, y: number, s: number, corps: string, cheveux: string, sourire: number) => {
		g.fillStyle = corps; g.fillRect(x - 60 * s, y, 120 * s, 130 * s); // torse
		g.fillRect(x - 100 * s, y + 4 * s, 38 * s, 120 * s); g.fillRect(x + 62 * s, y + 4 * s, 38 * s, 120 * s); // bras
		g.fillStyle = nuance(corps, 0.7); g.fillRect(x - 58 * s, y + 130 * s, 54 * s, 120 * s); g.fillRect(x + 4 * s, y + 130 * s, 54 * s, 120 * s);
		g.fillStyle = "#e8cfae"; g.beginPath(); g.roundRect(x - 50 * s, y - 104 * s, 100 * s, 100 * s, 26 * s); g.fill(); // tête
		g.fillStyle = cheveux; g.beginPath(); g.roundRect(x - 54 * s, y - 112 * s, 108 * s, 40 * s, 18 * s); g.fill();
		g.fillStyle = "#2a1e14"; for (const k of [-1, 1]) {g.beginPath(); g.ellipse(x + k * 20 * s, y - 52 * s, 6 * s, 9 * s, 0, 0, 7); g.fill();}
		g.strokeStyle = "#2a1e14"; g.lineWidth = 4 * s; g.beginPath(); g.arc(x, y - 34 * s, 16 * s, 0.2, Math.PI - 0.2 * sourire); g.stroke();
	};
	perso(240, 330, 1.25, "#4a4036", "#1e1812", 1); // le grand-père jeune, kimono sombre
	perso(430, 470, 0.85, "#2fa045", "#3a2a1e", 1); // l'enfant en sweat vert (seule couleur franche de la photo)
	g.fillStyle = "#2fa045"; g.fillRect(430 - 60 * 0.85 - 8, 470 - 10, 30, 30); // capuche du sweat
	g.fillStyle = "#4a4036"; g.save(); g.translate(330, 370); g.rotate(0.5); g.fillRect(0, 0, 120, 40); g.restore(); // bras du grand-père sur l'épaule de l'enfant
	g.fillStyle = "rgba(60,40,20,0.16)"; const r = alea(9); for (let k = 0; k < 400; k++) g.fillRect(36 + r() * 568, 36 + r() * 728, 2, 2); // grain
	g.fillStyle = "#6a5a48"; g.font = `italic 700 30px Georgia, serif`; g.textAlign = "right"; g.fillText("Victor, 7 ans", 590, 750);
});
/** Cadre photo debout sur un meuble (origine = milieu du bas, photo face +z, 0,8 × 1,0 × `s`, incliné en arrière de 8°). */
export const PhotoVictor: React.FC<{s?: number}> = ({s = 1}) => {
	const m = memoM("dd-photo", () => new THREE.MeshStandardMaterial({map: texPhoto(), roughness: 0.55}));
	const cadre = uni("#7a5228", 0.6);
	return (<group scale={s} rotation={[rad(-8), 0, 0]}>
		<mesh material={m} position={[0, 0.5, 0.03]}><planeGeometry args={[0.7, 0.875]} /></mesh>
		{[[0, 0.06, 0.8, 0.08], [0, 0.95, 0.8, 0.08], [-0.37, 0.5, 0.08, 0.98], [0.37, 0.5, 0.08, 0.98]].map(([x, y, w, h], i) => <mesh key={i} material={cadre} position={[x, y, 0.02]} castShadow><boxGeometry args={[w, h, 0.06]} /></mesh>)}
		<mesh material={uni("#5a3a1e", 0.8)} position={[0, 0.5, -0.01]}><boxGeometry args={[0.8, 0.98, 0.02]} /></mesh>
		<mesh material={uni("#5a3a1e", 0.8)} position={[0, 0.34, -0.2]} rotation={[rad(-25), 0, 0]}><boxGeometry args={[0.12, 0.7, 0.02]} /></mesh>
	</group>);
};

// ================================================================ télévision (flash info)
const texEcran = (cas: string) => toile(`dd-ecran-${cas}`, 640, 480, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 480); d.addColorStop(0, "#0a3a12"); d.addColorStop(0.6, "#2aa040"); d.addColorStop(1, "#8af08a"); g.fillStyle = d; g.fillRect(0, 0, 640, 480);
	// éclairs verts clairs
	g.strokeStyle = "#d8ffd0"; g.lineWidth = 5; for (const x0 of [90, 540]) {g.beginPath(); g.moveTo(x0, 0); let x = x0; for (let y = 0; y < 300; y += 40) {x += (y / 40) % 2 ? 22 : -18; g.lineTo(x, y);} g.stroke();}
	// Fatalis en buste : capuche verte, masque d'acier, deux fentes vertes
	g.fillStyle = "#1a3a20"; g.beginPath(); g.moveTo(170, 480); g.lineTo(220, 250); g.quadraticCurveTo(320, 100, 420, 250); g.lineTo(470, 480); g.closePath(); g.fill();
	g.fillStyle = "#9aa2ac"; g.beginPath(); g.roundRect(262, 170, 116, 140, 22); g.fill();
	g.fillStyle = "#59616a"; g.fillRect(318, 180, 6, 110);
	g.fillStyle = "#0e1a10"; g.fillRect(278, 218, 34, 12); g.fillRect(328, 218, 34, 12);
	g.fillStyle = "#7aff8a"; g.fillRect(286, 221, 18, 6); g.fillRect(336, 221, 18, 6);
	g.fillStyle = "#3a4048"; for (let k = 0; k < 5; k++) g.fillRect(292 + k * 13, 274, 6, 24);
	g.fillStyle = "#5a6068"; g.fillRect(232, 360, 176, 120);
	if (cas === "info") {
		g.fillStyle = "#c81e24"; g.fillRect(0, 392, 640, 88); g.fillStyle = "#ffffff"; g.font = `900 40px ${POLICE}`; g.textAlign = "left"; g.fillText("FLASH INFO", 22, 448);
		g.fillStyle = "#ffd23a"; g.fillRect(270, 404, 360, 64); g.fillStyle = "#1a1a1a"; g.font = `900 34px ${POLICE}`; g.fillText("DOOMSDAY : DEMAIN", 284, 447);
	}
	for (let y = 0; y < 480; y += 4) {g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y, 640, 2);} // trame
});
/** Télévision cathodique posée sur son meuble bas (origine = sol au milieu du meuble, écran face +z ; meuble 2,8 × 1,4, écran centré à
 *  y ≈ 2,45, 1,7 × 1,28). `allumee` 0…1 ; `ecran` "info" (flash info) ou "fatalis" (sans bandeau) ; `lumiere` = lueur verte sur la pièce. */
export const Tele: React.FC<{t?: number; allumee?: number; ecran?: "info" | "fatalis"; lumiere?: number}> = ({t = 0, allumee = 1, ecran = "info", lumiere = 6}) => {
	const bois = uni("#6a4426", 0.7), caisse = uni("#2a2624", 0.55), f = allumee * (0.92 + 0.08 * Math.sin(t * 31));
	const m = useMemo(() => new THREE.MeshBasicMaterial({map: texEcran(ecran), toneMapped: false}), [ecran]);
	m.color.setScalar(0.08 + 1.05 * f);
	return (<group>
		<mesh material={bois} position={[0, 0.7, 0]} castShadow receiveShadow><boxGeometry args={[2.8, 1.4, 1.3]} /></mesh>
		{[-0.7, 0.7].map((x) => <mesh key={x} material={uni("#4a2e18", 0.7)} position={[x, 0.7, 0.66]}><boxGeometry args={[1.3, 1.1, 0.04]} /></mesh>)}
		<mesh material={caisse} position={[0, 2.45, -0.05]} castShadow><boxGeometry args={[2.2, 1.7, 1.3]} /></mesh>
		<mesh material={m} position={[0, 2.48, 0.61]}><planeGeometry args={[1.72, 1.29]} /></mesh>
		<mesh material={uni("#1a1614", 0.6)} position={[0.98, 2.1, 0.61]}><cylinderGeometry args={[0.06, 0.06, 0.05, 10]} /></mesh>
		{[-1, 1].map((k) => <mesh key={k} material={uni("#9a9aa0", 0.3, 0.8)} position={[k * 0.3, 3.6, -0.1]} rotation={[0, 0, k * rad(-28)]}><cylinderGeometry args={[0.015, 0.015, 0.9, 4]} /></mesh>)}
		{allumee > 0.05 && lumiere > 0 && <Point p={[0, 2.5, 1.6]} c="#7aff9a" i={lumiere * f} portee={9} />}
	</group>);
};

// ================================================================ bol de ramen
const texRamen = () => toile("dd-ramen", 512, 512, (g) => {
	g.fillStyle = "#d89a4a"; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); // bouillon
	const r = alea(31);
	g.strokeStyle = "#f4dc8a"; g.lineWidth = 9; g.lineCap = "round";
	for (let k = 0; k < 34; k++) {g.beginPath(); let x = 60 + r() * 220, y = 120 + r() * 300; g.moveTo(x, y); for (let i = 0; i < 6; i++) {x += 18 + r() * 10; y += Math.sin(i * 1.7 + k) * 18; g.lineTo(x, y);} g.stroke();}
	// chashu (deux tranches), nori, naruto, ciboule
	for (const [x, y] of [[330, 160], [380, 230]]) {g.fillStyle = "#b86a4a"; g.beginPath(); g.ellipse(x, y, 62, 46, 0.4, 0, 7); g.fill(); g.strokeStyle = "#f2d2b8"; g.lineWidth = 6; g.stroke();}
	g.fillStyle = "#1a2a1a"; g.fillRect(70, 70, 110, 150);
	g.fillStyle = "#f8f2ee"; g.beginPath(); g.arc(360, 360, 46, 0, 7); g.fill(); g.strokeStyle = "#e85a8a"; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 40; i++) {const a = i * 0.45, rr = 4 + i * 0.95; i ? g.lineTo(360 + Math.cos(a) * rr, 360 + Math.sin(a) * rr) : g.moveTo(360, 360);} g.stroke();
	g.fillStyle = "#5ab040"; for (let k = 0; k < 40; k++) {g.beginPath(); g.arc(150 + r() * 160, 300 + r() * 120, 7, 0, 7); g.fill();}
});
/** Bol de ramen (rayon 0,75 × `s`, origine = base, bol rouge laqué), œuf coupé en relief, baguettes posées en travers ; `vapeur` = temps (s). */
export const BolRamen: React.FC<{s?: number; vapeur?: number; baguettes?: boolean}> = ({s = 1, vapeur, baguettes = true}) => {
	const dessus = memoM("dd-ramen", () => new THREE.MeshStandardMaterial({map: texRamen(), roughness: 0.35}));
	const laque = uni("#9a1a1a", 0.25), noir = uni("#1a1212", 0.3);
	return (<group scale={s}>
		<mesh material={laque} position={[0, 0.32, 0]} castShadow receiveShadow><cylinderGeometry args={[0.78, 0.42, 0.62, 24, 1, true]} /></mesh>
		<mesh material={noir} position={[0, 0.32, 0]} scale={[0.985, 1, 0.985]}><cylinderGeometry args={[0.78, 0.42, 0.62, 24, 1, true]} /><meshStandardMaterial color="#1a1212" side={THREE.BackSide} /></mesh>
		<mesh material={noir} position={[0, 0.02, 0]}><cylinderGeometry args={[0.42, 0.4, 0.06, 20]} /></mesh>
		<mesh material={dessus} position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.73, 24]} /></mesh>
		{[[-0.28, 0.1], [-0.1, 0.24]].map(([x, z], i) => <group key={i} position={[x, 0.6, z]} rotation={[0, i * 0.6, 0]}>
			<mesh material={uni("#f8f4ea", 0.4)} scale={[0.2, 0.08, 0.15]}><sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
			<mesh material={uni("#f0a020", 0.3)} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.09, 12]} /></mesh></group>)}
		{baguettes && [-0.05, 0.05].map((x, i) => <mesh key={i} material={uni("#c89a5a", 0.6)} position={[x, 0.72, 0.1]} rotation={[0, rad(12 + i * 4), Math.PI / 2]}><cylinderGeometry args={[0.022, 0.03, 1.7, 6]} /></mesh>)}
		{vapeur !== undefined && [0, 1, 2].map((k) => {const u = ((vapeur * 0.35 + k / 3) % 1); return <mesh key={k} position={[Math.sin(k * 2 + vapeur) * 0.2, 0.7 + u * 1.3, 0]} rotation={[0, k, 0]}>
			<planeGeometry args={[0.18, 0.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.22 * Math.sin(u * Math.PI)} depthWrite={false} side={THREE.DoubleSide} /></mesh>;})}
	</group>);
};

// ================================================================ nouilles lancées
/** Nouilles lancées (repère monde ou du lieu) : 9 brins jaunes qui partent de `de` (la main du marchand) en arc vers `vers` ; `k` 0…1 =
 *  avancée du front ; `enroule` 0…1 = au bout, les brins s'enroulent en hélice autour de l'axe `axe` passant par `vers` (le manche du
 *  marteau), rayon `r` (0,28). */
export const NouillesVol: React.FC<{de: V3; vers: V3; k: number; enroule?: number; axe?: V3; r?: number; arc?: number; t?: number}> = ({de, vers, k, enroule = 0, axe = [0, 1, 0], r = 0.28, arc = 1.6, t = 0}) => {
	const kq = Math.round(cl(k) * 40) / 40, eq = Math.round(cl(enroule) * 30) / 30;
	const geos = useMemo(() => {
		const A = new THREE.Vector3(...de), B = new THREE.Vector3(...vers), Ax = new THREE.Vector3(...axe).normalize();
		const u = new THREE.Vector3().crossVectors(Ax, new THREE.Vector3(0.3, 0.2, 1)).normalize(), v = new THREE.Vector3().crossVectors(Ax, u);
		const out: THREE.BufferGeometry[] = [];
		for (let b = 0; b < 9; b++) {
			const dec = new THREE.Vector3(Math.sin(b * 2.3) * 0.18, Math.cos(b * 1.7) * 0.14, Math.sin(b * 3.1) * 0.12);
			const pts: THREE.Vector3[] = [], N = 26, front = kq * (1 - b * 0.03);
			for (let i = 0; i <= N; i++) {
				const s = (i / N) * front;
				const p = A.clone().lerp(B, s).add(new THREE.Vector3(0, Math.sin(s * Math.PI) * arc, 0)).addScaledVector(dec, Math.sin(s * Math.PI) * 1.4);
				p.y += Math.sin(s * 14 + b) * 0.06 * (1 - s);
				pts.push(p);
			}
			if (eq > 0) { // hélice autour du manche
				const tours = 2.2 * eq, M = 30, h0 = (b - 4) * 0.07;
				for (let i = 1; i <= M; i++) {const a = (i / M) * tours * Math.PI * 2 + b, hh = h0 + (i / M) * 0.5 * eq - 0.25; pts.push(B.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r).addScaledVector(Ax, hh));}
			}
			if (pts.length < 2 || pts[0].distanceTo(pts[pts.length - 1]) < 0.02) continue;
			out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.045, 5, false));
		}
		return out;
	}, [de.join(), vers.join(), axe.join(), kq, eq, r, arc]);
	const m = uni("#f2d060", 0.45);
	void t;
	return <group>{geos.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}</group>;
};

// ================================================================ éclairs verts
const chemin = (de: V3, vers: V3, seed: number, n = 12, amp = 0.09) => {
	const A = new THREE.Vector3(...de), B = new THREE.Vector3(...vers), L = A.distanceTo(B), r = alea(Math.floor(seed * 997) + 1);
	const d = B.clone().sub(A).normalize(), u = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 0, 1)).normalize(), w = new THREE.Vector3().crossVectors(d, u);
	return Array.from({length: n + 1}, (_, i) => {const s = i / n, e = i === 0 || i === n ? 0 : (r() - 0.5) * 2 * amp * L; return A.clone().lerp(B, s).addScaledVector(u, e).addScaledVector(w, (r() - 0.5) * amp * L * 0.6);});
};
/** Éclair vert (repère du parent) de `de` à `vers`, `age` en s depuis le coup (vit `dur` 0,35 s, scintille), `seed`, `w` épaisseur,
 *  `lumiere` = flash vert qui éclaire le décor (0 = aucun). Deux branches. */
export const EclairVert: React.FC<{de: V3; vers: V3; age: number; dur?: number; seed?: number; w?: number; lumiere?: number}> = ({de, vers, age, dur = 0.35, seed = 1, w = 0.35, lumiere = 220}) => {
	const pas = Math.floor(Math.max(age, 0) * 30 / 2);
	const geos = useMemo(() => {
		const main = chemin(de, vers, seed + pas * 0.37), out = [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(main, false, "catmullrom", 0), 60, w, 4, false)];
		const r = alea(seed * 13 + pas);
		for (let b = 0; b < 2; b++) {const i = 3 + Math.floor(r() * 6), P = main[i], fin: V3 = [P.x + (r() - 0.5) * 14, P.y - 6 - r() * 8, P.z + (r() - 0.5) * 6]; out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chemin([P.x, P.y, P.z], fin, seed + b + pas, 6, 0.12), false, "catmullrom", 0), 30, w * 0.55, 4, false));}
		return out;
	}, [de.join(), vers.join(), seed, pas, w]);
	if (age < 0 || age > dur) return null;
	const v = 1 - age / dur, f = (0.6 + 0.4 * Math.abs(Math.sin(age * 80 + seed))) * v;
	return (<group>
		{geos.map((g, i) => <group key={i}>
			<mesh geometry={g} scale={1} renderOrder={5}><meshBasicMaterial color={new THREE.Color("#f2fff0").multiplyScalar(3 * f)} toneMapped={false} /></mesh>
		</group>)}
		{geos.map((g, i) => <mesh key={"h" + i} geometry={g} renderOrder={4}><meshBasicMaterial color={new THREE.Color("#3aff5a").multiplyScalar(1.6 * f)} transparent opacity={0.45} depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>)}
		{lumiere > 0 && <Point p={[(de[0] + vers[0]) / 2, (de[1] + vers[1]) / 2, (de[2] + vers[2]) / 2]} c="#6aff7a" i={lumiere * f} portee={160} />}
	</group>);
};
/** Éclair proche (quelques unités), même rendu, rayon `w` réel. */
export const EclairVertProche: React.FC<{de: V3; vers: V3; age: number; dur?: number; seed?: number; w?: number}> = ({de, vers, age, dur = 0.3, seed = 1, w = 0.06}) => {
	const pas = Math.floor(Math.max(age, 0) * 30 / 2);
	const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chemin(de, vers, seed + pas * 0.37, 10, 0.1), false, "catmullrom", 0), 50, w, 4, false), [de.join(), vers.join(), seed, pas, w]);
	if (age < 0 || age > dur) return null;
	const f = (1 - age / dur) * (0.6 + 0.4 * Math.abs(Math.sin(age * 80 + seed)));
	return <mesh geometry={g}><meshBasicMaterial color={new THREE.Color("#c8ffc0").multiplyScalar(2.6 * f)} toneMapped={false} /></mesh>;
};

// ================================================================ apparition de Fatalis dans le ciel
const texApparition = () => toile("dd-apparition2", 1024, 1024, (g) => {
	g.clearRect(0, 0, 1024, 1024);
	// silhouette en capuche et cape : liseré vert lumineux (flou) puis masse presque noire ; masque gris pâle, deux fentes vertes
	const forme = () => {g.beginPath(); g.moveTo(90, 1024); g.quadraticCurveTo(250, 560, 370, 470); g.quadraticCurveTo(512, 120, 654, 470); g.quadraticCurveTo(774, 560, 934, 1024); g.closePath();};
	g.filter = "blur(26px)"; g.fillStyle = "rgba(120,255,140,0.9)"; forme(); g.fill();
	g.filter = "blur(6px)"; g.fillStyle = "rgba(2,10,4,0.97)"; g.save(); g.translate(512, 600); g.scale(0.95, 0.96); g.translate(-512, -600); forme(); g.fill(); g.restore();
	g.filter = "blur(3px)"; g.fillStyle = "rgba(170,182,192,0.95)"; g.beginPath(); g.roundRect(428, 320, 168, 200, 36); g.fill();
	g.filter = "none";
	g.fillStyle = "#081008"; g.fillRect(448, 386, 56, 20); g.fillRect(520, 386, 56, 20);
	g.filter = "blur(5px)"; g.fillStyle = "#9aff9a"; g.fillRect(452, 388, 48, 16); g.fillRect(524, 388, 48, 16); g.filter = "none";
	g.fillStyle = "#d8ffd8"; g.fillRect(458, 392, 36, 8); g.fillRect(530, 392, 36, 8);
	g.fillStyle = "rgba(40,48,56,0.85)"; for (let k = 0; k < 5; k++) g.fillRect(468 + k * 18, 466, 8, 36);
});
/** Silhouette de Fatalis dans le ciel (plan face +z, `taille` de haut, origine = bas du plan), `k` 0…1 = apparition (opacité et
 *  montée), yeux qui brillent plus fort à la fin. À poser loin (≥ 150) au-dessus des toits, dans le champ d'un plan en contre-plongée. */
export const ApparitionFatalis: React.FC<{k: number; taille?: number}> = ({k, taille = 120}) => {
	const m = useMemo(() => new THREE.MeshBasicMaterial({map: texApparition(), transparent: true, depthWrite: false, toneMapped: false, fog: false}), []);
	m.opacity = cl(k * 1.2); m.color.setScalar(0.8 + 0.6 * cl((k - 0.6) / 0.4));
	return <mesh material={m} position={[0, taille / 2 - (1 - cl(k)) * taille * 0.06, 0]} renderOrder={2}><planeGeometry args={[taille, taille]} /></mesh>;
};

// ================================================================ carte de membre
const texCarte = () => toile("dd-carte", 512, 320, (g) => {
	const d = g.createLinearGradient(0, 0, 512, 320); d.addColorStop(0, "#1c2a5c"); d.addColorStop(1, "#0e1430"); g.fillStyle = d; g.beginPath(); g.roundRect(0, 0, 512, 320, 26); g.fill();
	g.fillStyle = "#c81e24"; g.fillRect(0, 40, 512, 18);
	g.fillStyle = "#f4f2ea"; g.font = `900 60px ${POLICE}`; g.textAlign = "center"; g.fillText("AVENGERS", 256, 140);
	g.fillStyle = "#ffd23a"; g.font = `900 46px ${POLICE}`; g.fillText("CARTE DE MEMBRE", 256, 210);
	g.fillStyle = "#f4f2ea"; g.font = `700 28px ${POLICE}`; g.fillText("N° 1", 256, 270);
	g.strokeStyle = "#ffd23a"; g.lineWidth = 6; g.beginPath(); g.roundRect(10, 10, 492, 300, 20); g.stroke();
});
/** Carte de membre tenue à la main (repère `objetD`/`extraMainD` : centre de la carte un peu devant la paume, face vers +z quand le bras
 *  est tendu devant ; 0,9 × 0,56 × `s`). */
export const CarteMembre: React.FC<{s?: number}> = ({s = 1}) => {
	const m = memoM("dd-carte", () => new THREE.MeshStandardMaterial({map: texCarte(), roughness: 0.35, side: THREE.DoubleSide}));
	return <group scale={s}><mesh material={m} position={[0, -0.35, 0.32]} rotation={[rad(-90), 0, 0]}><planeGeometry args={[0.9, 0.56]} /></mesh></group>;
};
void nuance;

// ================================================================ téléphone de Riku
const texTelephone = () => toile("dd-telephone", 256, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#2a3a6a"); d.addColorStop(1, "#6a4a9a"); g.fillStyle = d; g.fillRect(0, 0, 256, 512);
	g.fillStyle = "rgba(255,255,255,0.85)"; for (let k = 0; k < 5; k++) {g.beginPath(); g.roundRect(20, 60 + k * 86, 216, 70, 12); g.fill();}
	g.fillStyle = "#e8405a"; for (let k = 0; k < 5; k++) {g.beginPath(); g.arc(52, 95 + k * 86, 18, 0, 7); g.fill();}
});
/** Smartphone tenu à la main (repère `objetD`/`objetG` : écran lumineux tourné vers le visage quand l'avant-bras est levé devant la
 *  poitrine, bras `[40, -10, 100, 60]` environ ; 0,42 × 0,8). `lumiere` = petite lueur bleutée sur le visage (≤ 2). */
export const Smartphone: React.FC<{lumiere?: number}> = ({lumiere = 0}) => {
	const ecran = memoM("dd-tel-ecran", () => new THREE.MeshBasicMaterial({map: texTelephone(), toneMapped: false, color: new THREE.Color(1.05, 1.05, 1.05)}));
	return (<group position={[0, -0.25, 0.32]} rotation={[rad(-70), 0, 0]}>
		<mesh material={uni("#16161a", 0.35, 0.5)} castShadow><boxGeometry args={[0.46, 0.86, 0.06]} /></mesh>
		<mesh material={ecran} position={[0, 0, 0.032]}><planeGeometry args={[0.4, 0.78]} /></mesh>
		{lumiere > 0 && <pointLight position={[0, 0, 0.4]} color="#a8b8ff" intensity={lumiere} distance={2.2} decay={2} />}
	</group>);
};
