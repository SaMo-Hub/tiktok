// Objets propres à « La corde de lettres » partie 2 (v12, ville-absurde, 20/12/2026) : première lettre du maire (avec la ligne de Mathilde),
// 601ᵉ lettre, « Enfin. », feuilles des habitants, crayon, stylo, encrier, bureau du maire (fauteuil, lampe, pile de lettres, corbeille de factures,
// tampon), nouvelle corde bariolée, corde argentée de la saison 2. Écriture du maire = `ecrire` / `paraphe` de ObjetsCorde (même main que la p1).
// Écriture de Mathilde : ronde, droite, encre noire (police `POLICE_MATHILDE`). Objets génériques (ballons, mètre ruban, baguette) : bibliotheque/three/objets/ObjetsFete.
import React, {useMemo} from "react";
import * as THREE from "three";
import {toile, alea, nuance, G} from "./Tex4";
import {FEUILLE, ecrire, paraphe, gribouiller, papier, ENCRE_FIRMIN, FactureMairie, texFacture} from "./ObjetsCorde";
import {geoCorde, CORDE} from "./LieuCorde";

export {Ballons, MetreRuban, Baguette} from "../../../../bibliotheque/three/objets/ObjetsFete";
const rad = THREE.MathUtils.degToRad;
const std = (color: string, roughness = 0.85, metalness = 0, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness, metalness, ...o});
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const POLICE_MATHILDE = "'Bradley Hand', 'Chalkboard SE', 'Noteworthy', cursive";
export const ENCRE_MATHILDE = "#14121a";
const ecrireM = (g: G, txt: string, x: number, y: number, px: number, o: {align?: CanvasTextAlign; couleur?: string; pente?: number} = {}) => {
	g.save(); g.translate(x, y); g.rotate(rad(o.pente ?? -1)); g.font = `bold ${px}px ${POLICE_MATHILDE}`; g.fillStyle = o.couleur ?? ENCRE_MATHILDE; g.textAlign = o.align ?? "left"; g.textBaseline = "alphabetic";
	g.shadowColor = "rgba(0,0,0,0.25)"; g.shadowBlur = 2; g.fillText(txt, 0, 0); g.restore();
};
const gribouillerGras = (g: G, x: number, y: number, larg: number, r: () => number, px: number, couleur: string) => {
	g.save(); g.translate(x, y); g.rotate(rad(-1.8)); g.transform(1, 0, -0.1, 1, 0, 0); g.strokeStyle = couleur; g.lineWidth = px * 0.13; g.lineCap = "round"; g.lineJoin = "round";
	let cx = 0;
	while (cx < larg) {const mot = 90 + r() * 170; g.beginPath(); g.moveTo(cx, 0); for (let u = 0; u < mot; u += px * 0.33) {const haut = r() < 0.28 ? -px * (0.7 + r() * 0.35) : -px * (0.2 + r() * 0.2); g.quadraticCurveTo(cx + u + px * 0.1, haut, cx + u + px * 0.2, 0);} g.stroke(); cx += mot + px * 0.7;}
	g.restore();
};
const W = 1024, H = 1448;

// ---------------------------------------------------------------- la toute première lettre (2 mars 1966) + la ligne de Mathilde
export const texPremiereLettre = () => toile("corde2-premiere-lettre", W, H, (g) => {
	const r = alea(1966); papier(g, W, H, "#e6cf94", "#c79f58", r, 1.25);
	for (let k = 1; k < 6; k++) {const x = (W / 6) * k; g.strokeStyle = "rgba(110,75,25,0.26)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.strokeStyle = "rgba(255,248,225,0.3)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 3, 0); g.lineTo(x + 3, H); g.stroke();}
	g.strokeStyle = "rgba(110,75,25,0.22)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, H * 0.5); g.lineTo(W, H * 0.5); g.stroke();
	ecrire(g, "le 2 mars 1966", W - 70, 140, 84, {align: "right"});
	ecrire(g, "Ma chère M.,", 90, 270, 96);
	for (let i = 0; i < 7; i++) gribouiller(g, 90, 370 + i * 66, i === 6 ? 300 : 770 - (i % 4 === 3 ? 90 : 0), r, 54);
	ecrire(g, "Firmin", 560, 880, 120); paraphe(g, 500, 985, 0.9);
	// la réponse : autre main, ronde et droite, encre noire, bien lisible, sous la signature
	g.strokeStyle = "rgba(60,40,20,0.35)"; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(90, 1130); g.lineTo(W - 90, 1130); g.stroke(); g.setLineDash([]);
	ecrireM(g, "Je t'ai répondu.", 100, 1235, 104);
	ecrireM(g, "Regarde la corde.", 100, 1345, 104);
	ecrireM(g, "— M.", W - 110, 1415, 84, {align: "right"});
});
// ---------------------------------------------------------------- la 601ᵉ lettre
export const texLettre601 = () => toile("corde2-lettre-601", W, H, (g) => {
	const r = alea(601); papier(g, W, H, "#fbf9f2", "#efe8d6", r, 0.1);
	const NUIT = "#0c1238", gras = (txt: string, x: number, y: number, px: number, al: CanvasTextAlign = "left") => {ecrire(g, txt, x, y, px, {couleur: NUIT, align: al}); ecrire(g, txt, x + 2, y + 1, px, {couleur: NUIT, align: al});};
	gras("n° 601", W - 60, 190, 184, "right");
	gras("Ma chère Mathilde,", 90, 380, 106);
	for (let i = 0; i < 9; i++) gribouillerGras(g, 90, 500 + i * 72, i === 8 ? 380 : 780 - (i % 4 === 3 ? 100 : 0), r, 58, NUIT);
	gras("Firmin", 580, 1250, 136); paraphe(g, 520, 1370, 1.0);
});
// ---------------------------------------------------------------- « Enfin. »
export const texEnfin = () => toile("corde2-enfin", W, H, (g) => {
	const r = alea(33); papier(g, W, H, "#f7f2e4", "#e8dfc8", r, 0.15);
	g.strokeStyle = "rgba(90,110,160,0.18)"; g.lineWidth = 2; for (let y = 190; y < H - 80; y += 62) {g.beginPath(); g.moveTo(60, y); g.lineTo(W - 60, y); g.stroke();}
	ecrireM(g, "Enfin.", W / 2, 760, 330, {align: "center", pente: -3});
	// encre encore brillante : reflet clair décalé, puis léger halo
	g.save(); g.translate(W / 2 - 3, 752); g.rotate(rad(-3)); g.font = `bold 330px ${POLICE_MATHILDE}`; g.textAlign = "center"; g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 4; g.strokeText("Enfin.", 0, 0);
	const L = g.measureText("Enfin.").width, xe = L / 2;   // dernier trait (le point) encore humide : reflet net
	g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.ellipse(xe - 22, -12, 9, 5, -0.4, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(xe - 32, -30, 22, 8, -0.5, 0, 7); g.fill();
	g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 6; g.beginPath(); g.moveTo(xe - 140, -80); g.quadraticCurveTo(xe - 110, -100, xe - 80, -84); g.stroke(); g.restore();
});
type TypeFeuille = "cahier" | "rose" | "bleu" | "maman" | "papi" | "emballage" | "dessin";
export const texFeuille = (type: TypeFeuille, graine = 1) => toile(`corde2-feuille-${type}-${graine}`, W, H, (g) => {
	const r = alea(70 + graine * 13);
	const base: Record<TypeFeuille, [string, string]> = {cahier: ["#fdfcf6", "#ece8d8"], rose: ["#f8c9d6", "#ecaabf"], bleu: ["#d4e6f6", "#b4cee6"], maman: ["#f8c4d4", "#eba4bc"], papi: ["#f6f1e2", "#e4dcc2"], emballage: ["#cfa66e", "#b88a4e"], dessin: ["#fbf6e8", "#eadfc4"]};
	papier(g, W, H, base[type][0], base[type][1], r, 0.3);
	if (type === "cahier") {g.strokeStyle = "rgba(70,110,200,0.38)"; g.lineWidth = 2; for (let x = 0; x < W; x += 46) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();} for (let y = 0; y < H; y += 46) {g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();}
		g.strokeStyle = "rgba(220,60,60,0.45)"; g.lineWidth = 3; g.beginPath(); g.moveTo(92, 0); g.lineTo(92, H); g.stroke(); ecrireM(g, "Cher Monsieur,", 130, 150, 76); for (let i = 0; i < 12; i++) gribouiller(g, 130, 260 + i * 92, 700, r, 50);}
	if (type === "rose" || type === "bleu") {for (let i = 0; i < 12; i++) gribouiller(g, 100, 230 + i * 96, 760 - (i % 3) * 60, r, 56); ecrireM(g, type === "rose" ? "Cher Firmin," : "Monsieur le maire,", 100, 150, 78);}
	if (type === "maman") {
		// papier rose : cœur, « π », lignes d'une belle écriture ; la formule du prof
		ecrireM(g, "Cher Monsieur Martin,", 90, 150, 80, {couleur: "#7a2a4a"});
		for (let i = 0; i < 6; i++) gribouiller(g, 90, 260 + i * 80, 780 - (i % 3) * 90, r, 52);
		g.save(); g.translate(W / 2, 840); g.fillStyle = "#e02a56"; g.beginPath(); g.moveTo(0, 90); g.bezierCurveTo(-210, -50, -120, -200, 0, -90); g.bezierCurveTo(120, -200, 210, -50, 0, 90); g.fill(); g.strokeStyle = "#a01a3c"; g.lineWidth = 8; g.stroke(); g.restore();
		ecrireM(g, "π", W / 2, 1080, 220, {align: "center", couleur: "#7a2a4a"}); ecrireM(g, "3,14159…", W / 2, 1230, 90, {align: "center", couleur: "#7a2a4a"});
	}
	if (type === "papi") {   // grosses lettres tremblées, une par ligne ; le crayon a appuyé
		g.strokeStyle = "rgba(60,60,60,0.9)"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 17;
		const lettre = (txt: string, x: number, y: number, px: number) => {g.save(); g.translate(x, y); g.font = `900 ${px}px 'Arial Black', Impact, sans-serif`; g.fillStyle = "#2a2a2e"; g.textBaseline = "alphabetic"; for (let i = 0; i < txt.length; i++) {const dy = (r() - 0.5) * 36, rot = (r() - 0.5) * 0.35; g.save(); g.translate(i * px * 0.66, dy); g.rotate(rot); g.fillText(txt[i], 0, 0); g.restore();} g.restore();};
		lettre("CHÈRE", 50, 330, 270); lettre("MA", 80, 640, 270); lettre("MÉMÉ…", 70, 950, 300);
		g.strokeStyle = "rgba(40,40,44,0.85)"; g.lineWidth = 12; g.beginPath(); g.moveTo(600, 1130); g.lineTo(780, 1180); g.stroke();   // la trace du crayon qui casse
	}
	if (type === "emballage") {g.fillStyle = "rgba(255,245,220,0.9)"; g.fillRect(0, 0, 80, H); g.fillStyle = "#8a5a2a"; g.font = "900 120px 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "center"; g.save(); g.translate(W / 2, 520); g.rotate(rad(-8)); g.fillText("BOULANGERIE", 0, 0); g.font = "700 64px 'Helvetica Neue', Arial"; g.fillText("pain · croissants", 0, 100); g.restore();
		for (let i = 0; i < 8; i++) gribouiller(g, 120, 800 + i * 70, 760 - (i % 3) * 80, r, 52);}
	if (type === "dessin") {g.fillStyle = "#ffd62e"; g.beginPath(); g.arc(300, 360, 140, 0, 7); g.fill(); g.strokeStyle = "#ffb100"; g.lineWidth = 10; for (let k = 0; k < 10; k++) {const a = k * 0.628; g.beginPath(); g.moveTo(300 + Math.cos(a) * 170, 360 + Math.sin(a) * 170); g.lineTo(300 + Math.cos(a) * 240, 360 + Math.sin(a) * 240); g.stroke();}
		g.fillStyle = "#e84a4a"; g.fillRect(560, 800, 300, 260); g.fillStyle = "#6a3a1a"; g.beginPath(); g.moveTo(540, 800); g.lineTo(710, 640); g.lineTo(880, 800); g.fill(); g.fillStyle = "#4ca84c"; g.fillRect(0, 1180, W, 268); ecrireM(g, "pour toi", 120, 1330, 120, {couleur: "#3b3a63"});}
});
const BORD = "#e8e0d0";
const cadre = (c = BORD) => [std(c), std(c), std(c), std(c)];
const Plan: React.FC<{tex: () => THREE.Texture; s?: number; ep?: number; fond?: string}> = ({tex, s = 1, ep = 0.012, fond = "#f2ecda"}) => {
	const m = useMemo(() => [...cadre(), new THREE.MeshStandardMaterial({map: tex(), roughness: 0.9}), std(fond)], [tex, fond]);
	return <mesh material={m} scale={s} castShadow receiveShadow><boxGeometry args={[FEUILLE[0], FEUILLE[1], ep]} /></mesh>;
};
/** Accordéon de papier : bande pliée (`deplie` 0) → feuille ouverte (1), comme `LettreAmour` mais avec une texture donnée. */
const N_PLIS = 6;
const Accordeon: React.FC<{tex: () => THREE.Texture; deplie: number; s: number; verso: string}> = ({tex, deplie, s, verso}) => {
	const t = useMemo(() => tex(), [tex]);
	const geos = useMemo(() => Array.from({length: N_PLIS}, (_, i) => {const g = new THREE.PlaneGeometry(FEUILLE[0] / N_PLIS, FEUILLE[1]); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / N_PLIS); return g;}), []);
	const front = useMemo(() => new THREE.MeshStandardMaterial({map: t, roughness: 0.95, side: THREE.FrontSide}), [t]);
	const back = useMemo(() => new THREE.MeshStandardMaterial({color: verso, roughness: 0.95, side: THREE.BackSide}), [verso]);
	const a = rad(84 * (1 - Math.min(1, Math.max(0, deplie))) ** 1.2), sw = FEUILLE[0] / N_PLIS;
	const seg = useMemo(() => {let x = 0, z = 0; const out: {c: [number, number, number]; th: number}[] = [];
		for (let i = 0; i < N_PLIS; i++) {const th = (i % 2 === 0 ? 1 : -1) * a; out.push({c: [x + Math.cos(th) * sw / 2, 0, z - Math.sin(th) * sw / 2], th}); x += Math.cos(th) * sw; z -= Math.sin(th) * sw;}
		const mx = x / 2, mz = z / 2; return out.map((q) => ({th: q.th, c: [q.c[0] - mx, 0, q.c[2] - mz] as [number, number, number]}));}, [a, sw]);
	return <group scale={s}>{seg.map((q, i) => <group key={i} position={q.c} rotation={[0, q.th, 0]}><mesh geometry={geos[i]} material={front} castShadow receiveShadow /><mesh geometry={geos[i]} material={back} /></group>)}</group>;
};
/** La toute première lettre du maire (jaunie, « le 2 mars 1966 », « Ma chère M., », « Firmin » + paraphe) et, dessous, la ligne de Mathilde ; `deplie` 0 = bande pliée, 1 = ouverte ; `ficelle` = nouée par une ficelle (bande pliée). */
export const PremiereLettre: React.FC<{deplie?: number; s?: number; ficelle?: boolean}> = ({deplie = 1, s = 1, ficelle = false}) => {
	const fic = useMemo(() => std("#b89a64", 0.9), []);
	return (<group>
		<Accordeon tex={texPremiereLettre} deplie={deplie} s={s} verso="#cfae6c" />
		{ficelle && <group scale={s} position={[0, 0.2, 0]}>
			<mesh material={fic} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.34, 0.022, 6, 20]} /></mesh>
			<mesh material={fic} position={[0.1, 0, 0.36]} rotation={[0, 0, rad(30)]}><torusGeometry args={[0.1, 0.02, 6, 12]} /></mesh>
			<mesh material={fic} position={[-0.08, -0.12, 0.38]} rotation={[0, 0, rad(-20)]}><cylinderGeometry args={[0.02, 0.02, 0.28, 5]} /></mesh>
		</group>}
	</group>);
};
/** La 601ᵉ lettre : papier blanc neuf, « n° 601 », « Ma chère Mathilde, », « Firmin » + paraphe, feuille à plat 1,7 × 2,4 (face +z). */
export const Lettre601: React.FC<{s?: number}> = ({s = 1}) => <Plan tex={texLettre601} s={s} />;
/** La feuille où Mathilde écrit « Enfin. » en grand, au stylo (face +z). */
export const FeuilleEnfin: React.FC<{s?: number}> = ({s = 1}) => <Plan tex={texEnfin} s={s} />;
/** Feuille d'habitant : `cahier` (quadrillé), `rose`, `bleu`, `maman` (rose, cœur et π), `papi` (grosses lettres tremblées), `emballage` (papier de la boulangerie), `dessin` d'enfant. */
export const FeuilleHabitant: React.FC<{type: TypeFeuille; graine?: number; s?: number}> = ({type, graine = 1, s = 1}) => <Plan tex={() => texFeuille(type, graine)} s={s} />;

// ---------------------------------------------------------------- crayon, stylo, encrier, tampon
/** Crayon de papier hexagonal jaune, mine en bas (-y) ; longueur 1,5 ; `casse` 0…1 : la mine est brisée, un éclat à côté. Origine = milieu. */
export const Crayon: React.FC<{casse?: number; s?: number}> = ({casse = 0, s = 1}) => {
	const m = useMemo(() => ({jaune: std("#f2c230", 0.6), bois: std("#e8c898", 0.8), mine: std("#26262a", 0.5), gomme: std("#e8788a", 0.8), metal: std("#c8ccd2", 0.35, 0.7)}), []);
	return (<group scale={s}>
		<mesh material={m.jaune} castShadow><cylinderGeometry args={[0.055, 0.055, 1.1, 6]} /></mesh>
		<mesh material={m.bois} position={[0, -0.69, 0]}><cylinderGeometry args={[0.055, 0.02 + casse * 0.012, 0.28, 6]} /></mesh>
		<mesh material={m.mine} position={[0, -0.86 + casse * 0.04, 0]} rotation={[casse * 0.5, 0, casse * 0.4]}><coneGeometry args={[0.02 + casse * 0.008, 0.1 - casse * 0.04, 6]} /></mesh>
		<mesh material={m.metal} position={[0, 0.6, 0]}><cylinderGeometry args={[0.058, 0.058, 0.1, 10]} /></mesh>
		<mesh material={m.gomme} position={[0, 0.69, 0]}><cylinderGeometry args={[0.05, 0.05, 0.1, 10]} /></mesh>
	</group>);
};
/** Stylo-plume noir et or (longueur 1,6), plume vers -y. */
export const Stylo: React.FC<{s?: number}> = ({s = 1}) => {
	const m = useMemo(() => ({corps: std("#16141a", 0.25, 0.3), or: std("#d8b24a", 0.3, 0.8)}), []);
	return (<group scale={s}>
		<mesh material={m.corps} castShadow><cylinderGeometry args={[0.07, 0.06, 1.2, 12]} /></mesh>
		<mesh material={m.or} position={[0, 0.5, 0.0]}><cylinderGeometry args={[0.074, 0.074, 0.05, 12]} /></mesh>
		<mesh material={m.corps} position={[0, -0.7, 0]}><coneGeometry args={[0.06, 0.2, 12]} /></mesh>
		<mesh material={m.or} position={[0, -0.88, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.035, 0.18, 4]} /></mesh>
	</group>);
};
/** Encrier de verre épais (rayon 0,32), encre bleu-noir, bouchon de liège posé à côté. Base à y 0. */
export const Encrier: React.FC<{s?: number}> = ({s = 1}) => {
	const m = useMemo(() => ({verre: new THREE.MeshPhysicalMaterial({color: "#cfe0ea", roughness: 0.08, transparent: true, opacity: 0.55}), encre: std("#1a2250", 0.2), liege: std("#b8905a", 0.9), reflet: new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.75, toneMapped: false})}), []);
	return (<group scale={s}>
		<mesh material={m.verre} position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.32, 0.36, 0.4, 14]} /></mesh>
		<mesh material={m.encre} position={[0, 0.16, 0]}><cylinderGeometry args={[0.28, 0.3, 0.3, 14]} /></mesh>
		<mesh material={m.verre} position={[0, 0.46, 0]}><cylinderGeometry args={[0.14, 0.26, 0.14, 14]} /></mesh>
		<mesh material={m.verre} position={[0, 0.6, 0]}><cylinderGeometry args={[0.13, 0.14, 0.16, 14]} /></mesh>
		<mesh material={m.verre} position={[0, 0.69, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.145, 0.03, 6, 16]} /></mesh>
		<mesh material={m.reflet} position={[-0.2, 0.25, 0.27]} rotation={[0, -0.6, 0]}><planeGeometry args={[0.07, 0.3]} /></mesh>
		<mesh material={m.reflet} position={[-0.07, 0.6, 0.1]} rotation={[0, -0.3, 0]}><planeGeometry args={[0.035, 0.12]} /></mesh>
		<mesh material={m.liege} position={[0.62, 0.1, 0.2]}><cylinderGeometry args={[0.1, 0.12, 0.2, 10]} /></mesh>
	</group>);
};
/** Tampon « PAYANT » abandonné : manche de bois, base de caoutchouc rouge (empreinte à part). Base à y 0, ~0,9 de haut. */
export const Tampon: React.FC<{s?: number; couche?: boolean}> = ({s = 1, couche = false}) => {
	const m = useMemo(() => ({bois: std("#6a3e22", 0.6), base: std("#c0392b", 0.8), encre: std("#c0392b", 0.7), face: new THREE.MeshStandardMaterial({map: toile("corde2-tampon-face", 512, 256, (g) => {g.fillStyle = "#b8281f"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#f4d0c8"; g.font = "900 120px 'Helvetica Neue', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.save(); g.translate(256, 130); g.scale(-1, 1); g.fillText("PAYANT", 0, 0); g.restore();}), roughness: 0.8})}), []);
	if (couche) return (<group scale={s} rotation={[Math.PI / 2 - 0.15, 0, 0]} position={[0, 0.3, 0]}>
		<mesh material={m.bois} position={[0, 0.2, 0]}><boxGeometry args={[0.92, 0.16, 0.44]} /></mesh><mesh material={m.face} position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 0.42]} /></mesh>
		<mesh material={m.bois} position={[0, 0.52, 0]}><sphereGeometry args={[0.2, 12, 8]} /></mesh><mesh material={m.bois} position={[0, 0.34, 0]}><cylinderGeometry args={[0.07, 0.09, 0.3, 8]} /></mesh>
	</group>);
	return (<group scale={s}>
		<mesh material={m.base} position={[0, 0.06, 0]}><boxGeometry args={[0.9, 0.12, 0.42]} /></mesh>
		<mesh material={m.bois} position={[0, 0.2, 0]}><boxGeometry args={[0.92, 0.16, 0.44]} /></mesh>
		<mesh material={m.bois} position={[0, 0.52, 0]}><sphereGeometry args={[0.2, 12, 8]} /></mesh>
		<mesh material={m.bois} position={[0, 0.34, 0]}><cylinderGeometry args={[0.07, 0.09, 0.3, 8]} /></mesh>
	</group>);
};

// ---------------------------------------------------------------- bureau du maire
/** Boulette de papier froissé (facture) : icosaèdre bosselé de rayon ~0,4. */
export const Boulette: React.FC<{p?: [number, number, number]; r?: number; graine?: number; c?: string}> = ({p = [0, 0, 0], r = 0.4, graine = 1, c = "#f3ecd8"}) => {
	const geo = useMemo(() => {const g = new THREE.IcosahedronGeometry(1, 3), q = g.attributes.position, a = alea(graine), ph = [a() * 6, a() * 6, a() * 6]; for (let i = 0; i < q.count; i++) {const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 1 + 0.1 * Math.sin(x * 3 + ph[0]) * Math.cos(y * 3 + ph[1]) + 0.07 * Math.sin(z * 4 + ph[2]) - 0.05; q.setXYZ(i, x * k, y * k, z * k);} g.computeVertexNormals(); return g;}, [graine]);
	return <mesh geometry={geo} material={useMemo(() => new THREE.MeshStandardMaterial({color: c, roughness: 0.95}), [c])} position={p} scale={r} rotation={[graine, graine * 2, 0]} castShadow receiveShadow />;
};
/** Corbeille de métal qui déborde de factures froissées (haut 1,5, rayon 0,7) ; `n` boulettes dedans, quelques-unes tombées devant (z +). Base à y 0. */
export const CorbeilleFactures: React.FC<{n?: number; s?: number}> = ({n = 14, s = 1}) => {
	const m = useMemo(() => ({fer: std("#8a9098", 0.4, 0.6, {side: THREE.DoubleSide}), bord: std("#5a5f68", 0.4, 0.6)}), []);
	const boules = useMemo(() => {const a = alea(9); return Array.from({length: n}, (_, i) => {const u = i / n, ang = a() * 6.28, rr = a() * 0.5 * (1 - u * 0.5); return {p: [Math.cos(ang) * rr, 1.2 + u * 0.9 + a() * 0.15, Math.sin(ang) * rr] as [number, number, number], r: 0.3 + a() * 0.14, g: i + 1};});}, [n]);
	return (<group scale={s}>
		<mesh material={m.fer} position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.76, 0.58, 1.5, 18, 1, true]} /></mesh>
		<mesh material={m.fer} position={[0, 0.02, 0]}><cylinderGeometry args={[0.58, 0.58, 0.04, 18]} /></mesh>
		<mesh material={m.bord} position={[0, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.76, 0.04, 6, 24]} /></mesh>
		{[0.3, 0.75, 1.15].map((y, i) => <mesh key={i} material={m.bord} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.66 + y * 0.12 - 0.08, 0.02, 4, 22]} /></mesh>)}
		{boules.map((b, i) => <Boulette key={i} p={b.p} r={b.r} graine={b.g} c={i % 3 === 0 ? "#efe3cb" : "#f3ecd8"} />)}
		<Boulette p={[0.95, 0.3, 0.7]} r={0.34} graine={31} /><Boulette p={[-0.8, 0.28, 0.95]} r={0.3} graine={32} c="#efe3cb" /><Boulette p={[0.3, 0.26, 1.25]} r={0.28} graine={33} />
		<group position={[1.15, 0.03, 1.3]} rotation={[-Math.PI / 2, 0, 0.5]}><FacturePayee s={0.55} /></group>
	</group>);
};
/** Pile de `n` lettres écrites (enveloppes et feuilles pliées) ; ~1,3 de large, base à y 0. */
export const PileLettres: React.FC<{n?: number; s?: number}> = ({n = 10, s = 1}) => {
	const f = useMemo(() => {const a = alea(5); return Array.from({length: n}, (_, i) => ({x: (a() - 0.5) * 0.14, z: (a() - 0.5) * 0.14, a: (a() - 0.5) * 0.35, c: ["#f1e6cc", "#fbf9f2", "#efe0b8", "#f6f1e6"][i % 4]}));}, [n]);
	const mats = useMemo(() => f.map((q) => std(q.c, 0.9)), [f]);
	return <group scale={s}>{f.map((q, i) => <mesh key={i} material={mats[i]} position={[q.x, 0.03 + i * 0.06, q.z]} rotation={[0, q.a, 0]} castShadow receiveShadow><boxGeometry args={[1.1, 0.05, 0.8]} /></mesh>)}</group>;
};
/** Bureau du maire (repère : sol sous le milieu du bureau, le maire assis derrière, côté -z, face à +z) : plateau de bois 6 × 2,8 à 2,7 de haut, deux caissons à tiroirs, sous-main de cuir vert, lampe de banquier verte allumée (`lampe` 0…1), encrier et stylo, pile de lettres, tampon « PAYANT » abandonné ; `fauteuil` = le grand fauteuil de cuir derrière. */
export const BureauMaire: React.FC<{lampe?: number; fauteuil?: boolean; pile?: number}> = ({lampe = 1, fauteuil = true, pile = 9}) => {
	const m = useMemo(() => ({bois: std("#7a4a2a", 0.55), boisF: std("#5a3520", 0.6), cuir: std("#2f5a3e", 0.7), siege: std("#8a2e2a", 0.55), laiton: std("#d8b24a", 0.3, 0.8), vert: std("#1f6a4a", 0.45, 0.2),
		abat: new THREE.MeshStandardMaterial({color: "#1f6a4a", roughness: 0.4, emissive: "#f2c860", emissiveIntensity: 0.0, side: THREE.DoubleSide}), ampoule: new THREE.MeshBasicMaterial({color: new THREE.Color("#ffe2a0").multiplyScalar(2.2), toneMapped: false})}), []);
	return (<group>
		<mesh material={m.bois} position={[0, 2.62, 0]} castShadow receiveShadow><boxGeometry args={[6, 0.16, 2.8]} /></mesh>
		<mesh material={m.boisF} position={[0, 2.5, 0]}><boxGeometry args={[6.2, 0.1, 3.0]} /></mesh>
		{[-1, 1].map((k) => <group key={k} position={[k * 2.45, 1.25, 0]}>
			<mesh material={m.bois} castShadow><boxGeometry args={[1.1, 2.5, 2.6]} /></mesh>
			{[0.8, 0, -0.8].map((y, i) => <group key={i}><mesh material={m.boisF} position={[0, y, 1.31]}><boxGeometry args={[0.9, 0.7, 0.04]} /></mesh><mesh material={m.laiton} position={[0, y, 1.35]}><sphereGeometry args={[0.07, 8, 6]} /></mesh></group>)}
		</group>)}
		<mesh material={m.cuir} position={[0, 2.71, 0]}><boxGeometry args={[3.4, 0.02, 1.9]} /></mesh>
		<group position={[-1.3, 2.72, -0.2]}><Encrier /></group>
		<group position={[-0.35, 2.78, 0.35]} rotation={[Math.PI / 2, 0, rad(70)]}><Stylo s={1} /></group>
		<group position={[0.9, 2.72, 0.1]} rotation={[0, rad(8), 0]}><PileLettres n={pile} s={1.3} /></group>
		<group position={[2.1, 2.7, 0.9]} rotation={[0, rad(-24), 0]}><Tampon s={0.9} /></group>
		{/* lampe de banquier */}
		<group position={[-2.3, 2.7, -0.7]}>
			<mesh material={m.laiton} position={[0, 0.04, 0]}><cylinderGeometry args={[0.32, 0.36, 0.08, 14]} /></mesh>
			<mesh material={m.laiton} position={[0, 0.5, 0]}><cylinderGeometry args={[0.04, 0.04, 0.9, 6]} /></mesh>
			<group position={[0, 0.98, 0.05]} rotation={[rad(-14), 0, 0]}>
				<mesh material={m.abat} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}><cylinderGeometry args={[0.28, 0.28, 0.9, 16, 1, true, 0, Math.PI]} /></mesh>
				<mesh material={m.ampoule} position={[0, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.6, 8]} /></mesh>
			</group>
			{lampe > 0 && <pointLight color="#ffd890" intensity={7 * lampe} distance={9} decay={2} position={[0, 0.8, 0.5]} />}
		</group>
		{fauteuil && <group position={[0, 0, -2.6]}>
			<mesh material={m.siege} position={[0, 1.45, 0]} castShadow><boxGeometry args={[2.2, 0.3, 2.0]} /></mesh>
			<mesh material={m.siege} position={[0, 2.9, -0.95]} rotation={[rad(-6), 0, 0]} castShadow><boxGeometry args={[2.2, 2.9, 0.34]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={m.siege} position={[k * 1.18, 1.95, 0]}><boxGeometry args={[0.24, 0.5, 1.8]} /></mesh>)}
			<mesh material={m.boisF} position={[0, 0.72, 0]}><cylinderGeometry args={[0.1, 0.1, 1.4, 8]} /></mesh>
			{[0, 1, 2, 3, 4].map((i) => <mesh key={i} material={m.boisF} position={[Math.cos(i * 1.2566) * 0.75, 0.1, Math.sin(i * 1.2566) * 0.75]} rotation={[0, -i * 1.2566, 0]}><boxGeometry args={[0.8, 0.1, 0.12]} /></mesh>)}
		</group>}
	</group>);
};

// ---------------------------------------------------------------- les cordes
const BANDES: ["jaune" | "blanche" | "cahier" | "rose" | "bleu" | "dessin" | "emballage", number][] = [["jaune", 1.5], ["blanche", 1.2], ["bleu", 2.6], ["emballage", 2.4], ["dessin", 1.6], ["rose", 2.8], ["cahier", 2.4]];
const fondBande = (g: G, type: string, x: number, y: number, w: number, len: number, r: () => number) => {
	const cols: Record<string, string> = {jaune: "#e9d49c", blanche: "#fbfaf4", cahier: "#fdfcf4", rose: "#f6bccb", bleu: "#c8def2", dessin: "#fff6dc", emballage: "#c89a60"};
	g.fillStyle = cols[type]; g.fillRect(x, y, w, len + 6);
	if (type === "cahier") {g.strokeStyle = "rgba(60,100,200,0.45)"; g.lineWidth = 2; for (let xx = x; xx < x + w; xx += 24) {g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + len + 6); g.stroke();} for (let yy = y; yy < y + len + 6; yy += 24) {g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();}}
	if (type === "dessin") {const cx = x + w * 0.5, cy = y + len * 0.45; g.fillStyle = "#ffcf1f"; g.beginPath(); g.arc(cx, cy, w * 0.2, 0, 7); g.fill(); g.strokeStyle = "#ff9a1f"; g.lineWidth = 5; for (let k = 0; k < 8; k++) {const a = k * 0.785; g.beginPath(); g.moveTo(cx + Math.cos(a) * w * 0.26, cy + Math.sin(a) * w * 0.26); g.lineTo(cx + Math.cos(a) * w * 0.36, cy + Math.sin(a) * w * 0.36); g.stroke();} g.fillStyle = "#4ca84c"; g.fillRect(x, y + len * 0.82, w, len * 0.2);}
	if (type === "emballage") {g.fillStyle = "#8a5a2a"; g.font = "900 40px 'Helvetica Neue', Arial"; g.textAlign = "center"; g.save(); g.translate(x + w / 2, y + len * 0.4); g.rotate(1.5708); g.fillText("BOULANGERIE", 0, 0); g.restore(); g.fillStyle = "rgba(255,240,200,0.5)"; g.fillRect(x, y, 14, len + 6);}
	const encre = type === "emballage" ? "rgba(70,40,20,0.7)" : type === "rose" ? "rgba(140,30,70,0.7)" : type === "jaune" ? "rgba(52,70,140,0.75)" : type === "dessin" ? "rgba(0,0,0,0)" : "rgba(40,60,150,0.7)";
	g.strokeStyle = encre; g.lineWidth = 3; g.lineCap = "round";
	if (type !== "dessin") for (let l = 0; l < 3; l++) {const lx = x + w * (0.3 + l * 0.27); g.beginPath(); g.moveTo(lx, y + 14); for (let yy = y + 14; yy < y + len - 6; yy += 18) g.lineTo(lx + (r() - 0.5) * 8, yy + (r() < 0.3 ? 20 : 9)); g.stroke();}
};
export const texCordeNeuve = () => {
	const t = toile("corde2-neuve", 1024, 2048, (g) => {
		const r = alea(2026), Wd = 1024 / 3, Ht = 2048, PX = 512, tot = BANDES.reduce((a, b) => a + b[1], 0);
		for (let b = 0; b < 3; b++) {
			const x0 = b * Wd; let y = -r() * 300;
			while (y < Ht) {
				const len = (0.5 + r() * 0.9) * PX; let q = r() * tot, type = BANDES[0][0]; for (const [n, wt] of BANDES) {if (q < wt) {type = n; break;} q -= wt;}
				g.save(); g.beginPath(); g.rect(x0, Math.max(0, y), Wd, len + 6); g.clip(); fondBande(g, type, x0, y, Wd, len, r); g.restore();
				g.fillStyle = "rgba(90,70,40,0.45)"; g.beginPath(); g.moveTo(x0, y + len); g.lineTo(x0 + Wd, y + len - 26); g.lineTo(x0 + Wd, y + len - 20); g.lineTo(x0, y + len + 6); g.fill();
				g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(x0, y + len + 6); g.lineTo(x0 + Wd, y + len - 20); g.lineTo(x0 + Wd, y + len - 16); g.lineTo(x0, y + len + 10); g.fill();
				y += len;
			}
			const d = g.createLinearGradient(x0, 0, x0 + Wd, 0); d.addColorStop(0, "rgba(60,40,20,0.55)"); d.addColorStop(0.16, "rgba(60,40,20,0.1)"); d.addColorStop(0.5, "rgba(255,255,255,0.08)"); d.addColorStop(0.84, "rgba(60,40,20,0.1)"); d.addColorStop(1, "rgba(60,40,20,0.55)");
			g.fillStyle = d; g.fillRect(x0, 0, Wd, Ht);
		}
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
/** Corde de la saison 2 (autre auteur) : tresse de papier bleu pâle et argent, écriture dorée. */
export const texCordeArgent = () => {
	const t = toile("corde2-argent", 1024, 2048, (g) => {
		const r = alea(77), Wd = 1024 / 3, Ht = 2048, PX = 512, tons = ["#cfe0f4", "#dfe8f6", "#b9cde8", "#e6ecf4", "#c4d4ec"];
		for (let b = 0; b < 3; b++) {
			const x0 = b * Wd; let y = -r() * 300;
			while (y < Ht) {
				const len = (0.5 + r() * 1.0) * PX; g.save(); g.beginPath(); g.rect(x0, Math.max(0, y), Wd, len + 6); g.clip();
				g.fillStyle = tons[Math.floor(r() * tons.length)]; g.fillRect(x0, y, Wd, len + 6);
				const gr = g.createLinearGradient(x0, y, x0 + Wd, y + len); gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(180,200,230,0.5)"); g.fillStyle = gr; g.fillRect(x0, y, Wd, len + 6);
				g.strokeStyle = "rgba(240,184,40,1)"; g.lineWidth = 15; g.lineCap = "round";
				for (let l = 0; l < 3; l++) {const lx = x0 + Wd * (0.3 + l * 0.27); g.beginPath(); g.moveTo(lx, y + 14); for (let yy = y + 14; yy < y + len - 6; yy += 26) g.lineTo(lx + (r() - 0.5) * 14, yy + (r() < 0.3 ? 30 : 12)); g.stroke();}
				g.restore(); g.fillStyle = "rgba(90,100,130,0.4)"; g.beginPath(); g.moveTo(x0, y + len); g.lineTo(x0 + Wd, y + len - 26); g.lineTo(x0 + Wd, y + len - 20); g.lineTo(x0, y + len + 6); g.fill(); y += len;
			}
			const d = g.createLinearGradient(x0, 0, x0 + Wd, 0); d.addColorStop(0, "rgba(40,50,90,0.5)"); d.addColorStop(0.16, "rgba(40,50,90,0.08)"); d.addColorStop(0.5, "rgba(255,255,255,0.12)"); d.addColorStop(0.84, "rgba(40,50,90,0.08)"); d.addColorStop(1, "rgba(40,50,90,0.5)");
			g.fillStyle = d; g.fillRect(x0, 0, Wd, Ht);
		}
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
/** Tresse de la nouvelle corde (bariolée : bandes jaunies du maire, feuilles blanches, quadrillées, roses, bleu pâle, dessins, emballage de la boulangerie) le long de `pts` (repère local). `argent` = la corde de la saison 2. `rayon` : 0,2 par défaut (celui de l'ancienne). */
export const CordeNeuve: React.FC<{pts: THREE.Vector3[]; rayon?: number; argent?: boolean}> = ({pts, rayon = CORDE.rayon, argent = false}) => {
	const geo = useMemo(() => geoCorde(pts, rayon, Math.max(0.05, rayon / 4)), [pts, rayon]);
	const mat = useMemo(() => new THREE.MeshStandardMaterial({map: argent ? texCordeArgent() : texCordeNeuve(), roughness: argent ? 0.32 : 0.88, metalness: argent ? 0.35 : 0, emissive: argent ? "#a8bce8" : "#000000", emissiveIntensity: argent ? 0.4 : 0}), [argent]);
	return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
};
// ---------------------------------------------------------------- facture tamponnée, lettre pliée nouée
export const texFacturePayee = () => toile("corde2-facture-payee", W, H, (g) => {
	const src = texFacture().image as CanvasImageSource; g.drawImage(src, 0, 0);
	g.save(); g.translate(560, 1000); g.rotate(rad(-14)); g.strokeStyle = "rgba(200,40,40,0.85)"; g.fillStyle = "rgba(200,40,40,0.85)"; g.lineWidth = 12; g.strokeRect(-300, -95, 600, 190);
	g.font = "900 150px 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PAYANT", 0, 8); g.restore();
});
/** Facture de la mairie avec l'empreinte rouge « PAYANT » du tampon (à plat, face +z). */
export const FacturePayee: React.FC<{s?: number}> = ({s = 1}) => <Plan tex={texFacturePayee} s={s} fond="#e8e4d8" />;
const texPliee = () => toile("corde2-pliee", 512, 1024, (g) => {
	const r = alea(5); papier(g, 512, 1024, "#e0c987", "#c29a52", r, 1.4);
	g.strokeStyle = "rgba(100,70,25,0.4)"; g.lineWidth = 4; for (const y of [341, 683]) {g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();} g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 1024); g.stroke();
	ecrire(g, "M.", 110, 170, 100);
});
/** Lettre pliée en rectangle (~1 × 2, trois plis) nouée d'une ficelle en croix avec son nœud ; face +z. */
export const LettrePliee: React.FC<{s?: number}> = ({s = 1}) => {
	const m = useMemo(() => [std("#cfb06a"), std("#cfb06a"), std("#cfb06a"), std("#cfb06a"), new THREE.MeshStandardMaterial({map: texPliee(), roughness: 0.95}), std("#c8a65e")], []);
	const fic = useMemo(() => std("#8a6a3a", 0.9), []);
	return (<group scale={s}>
		<mesh material={m} castShadow receiveShadow><boxGeometry args={[1.0, 2.0, 0.18]} /></mesh>
		<mesh material={fic} position={[0, 0, 0.1]}><boxGeometry args={[1.03, 0.05, 0.03]} /></mesh><mesh material={fic} position={[0, 0, 0.1]}><boxGeometry args={[0.05, 2.03, 0.03]} /></mesh>
		<mesh material={fic} position={[0, 0, -0.1]}><boxGeometry args={[1.03, 0.05, 0.03]} /></mesh><mesh material={fic} position={[0, 0, -0.1]}><boxGeometry args={[0.05, 2.03, 0.03]} /></mesh>
		{[-1, 1].map((k) => <mesh key={k} material={fic} position={[k * 0.14, 0.08, 0.13]} rotation={[0, 0, k * rad(35)]}><torusGeometry args={[0.12, 0.025, 6, 12]} /></mesh>)}
		<mesh material={fic} position={[0, 0, 0.13]}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
		<mesh material={fic} position={[-0.08, -0.17, 0.13]} rotation={[0, 0, rad(15)]}><cylinderGeometry args={[0.02, 0.02, 0.3, 5]} /></mesh><mesh material={fic} position={[0.1, -0.15, 0.13]} rotation={[0, 0, rad(-25)]}><cylinderGeometry args={[0.02, 0.02, 0.3, 5]} /></mesh>
	</group>);
};
export {FactureMairie};

// ---------------------------------------------------------------- v2 (20/12/2026) : pile de feuilles fines à rubans, feuille lignée vierge
/** Pile de `n` feuilles fines et claires (blanc, crème, bleu pâle) nouées de deux rubans (rose, bleu) avec leurs boucles ; ~1,2 × 0,9, base à y 0. */
export const PileFeuilles: React.FC<{n?: number; s?: number}> = ({n = 12, s = 1}) => {
	const f = useMemo(() => {const a = alea(9); return Array.from({length: n}, (_, i) => ({x: (a() - 0.5) * 0.06, z: (a() - 0.5) * 0.06, a: (a() - 0.5) * 0.12, c: ["#fdfbf4", "#f6f1e2", "#eef3fa", "#fbf4ec"][i % 4]}));}, [n]);
	const mats = useMemo(() => f.map((q) => std(q.c, 0.9)), [f]);
	const rub = useMemo(() => [std("#e86a92", 0.6), std("#5aa0e0", 0.6)], []);
	const h = 0.03 * n + 0.03;
	return <group scale={s}>
		{f.map((q, i) => <mesh key={i} material={mats[i]} position={[q.x, 0.015 + i * 0.03, q.z]} rotation={[0, q.a, 0]} castShadow receiveShadow><boxGeometry args={[1.15, 0.024, 0.86]} /></mesh>)}
		{[-0.3, 0.3].map((x, i) => <group key={i} position={[x, 0, 0]}>
			<mesh material={rub[i]} position={[0, h / 2, 0]}><boxGeometry args={[0.07, h + 0.03, 0.9]} /></mesh>
			<mesh material={rub[i]} position={[0, h + 0.03, 0]}><boxGeometry args={[0.07, 0.012, 0.9]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={rub[i]} position={[0, h + 0.1, k * 0.12]} rotation={[k * rad(40), 0, 0]}><torusGeometry args={[0.1, 0.022, 6, 12]} /></mesh>)}
			<mesh material={rub[i]} position={[0, h + 0.06, 0]}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
		</group>)}
	</group>;
};
/** Feuille lignée vierge (la même que celle de « Enfin. », sans le mot), face +z. */
export const FeuilleVierge: React.FC<{s?: number}> = ({s = 1}) => <Plan tex={texVierge} s={s} />;
const texVierge = () => toile("corde2-vierge", W, H, (g) => {
	const r = alea(33); papier(g, W, H, "#f7f2e4", "#e8dfc8", r, 0.15);
	g.strokeStyle = "rgba(90,110,160,0.18)"; g.lineWidth = 2; for (let y = 190; y < H - 80; y += 62) {g.beginPath(); g.moveTo(60, y); g.lineTo(W - 60, y); g.stroke();}
});
/** Feuille de papier crème foncé (parchemin) à fines lignes, face +z : se lit sur une table blanche, même en sépia. */
export const FeuilleParchemin: React.FC<{s?: number}> = ({s = 1}) => <Plan tex={texParchemin} s={s} fond="#d8c690" />;
const texParchemin = () => toile("corde2-parchemin", W, H, (g) => {
	const r = alea(41); papier(g, W, H, "#d6c286", "#bda56c", r, 0.4);
	g.strokeStyle = "rgba(90,70,40,0.3)"; g.lineWidth = 2; for (let y = 210; y < H - 80; y += 62) {g.beginPath(); g.moveTo(70, y); g.lineTo(W - 70, y); g.stroke();}
	ecrire(g, "Ma chère M.,", 110, 190, 96);
});
