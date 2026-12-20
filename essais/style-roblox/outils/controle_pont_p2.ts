// Contrôle chiffré de « Le pont d'une seule fois » p2 (v11) sur TOUTES les images, sans rendu (outils/controle_pont_p2.sh) :
//  1. têtes : position à l'écran (centre, nez) de chaque personnage, image par image → `out/t4/pont2/ctrl/tetes.json`
//     (lu par outils/sauts_tetes.py) ; sauts de la tête (2e différence du nez à l'écran, px) et bascules d'état
//     (jeu de parties de la couche vivante, amplitude, angles du bras posé par IK) ;
//  2. corps : distance minimale entre les volumes (tête, torse, bras, jambes) des personnages d'un même plan ;
//  3. décor : corps contre l'appui et les murs de la fenêtre de Léo (8b-9b), têtes contre le tablier, les parapets et les lanternes du pont.
// Usage : bash outils/controle_pont_p2.sh [--plans 7a,8a] [--detail]
import * as THREE from "three";
console.error = () => {}; process.on("unhandledRejection", () => {});                                             // appels de crochets hors rendu (composants de décor ignorés)
import {etatPontP2, OUTILS_PONT_P2, PLANS_PONT_P2, T_FIGE_PONT_P2} from "../src/t4/PontP2";
import {tourEcharpeCous} from "../src/t4/AccessoiresPontP2";
import {segSeg} from "./volumes_t4";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, distCorps, distBoiteMonde} from "./volumes_t4";
import {PONT, yPont} from "../src/t4/LieuPont";
import {FENETRE_LEO, ALCOVE_LEO, yCarton, pontsVilleListe} from "../src/t4/DecorPontP2";
import {largRiviere} from "../src/t4/LieuPont";
import * as fs from "fs";

const args = process.argv.slice(2);
const PL = (() => {const i = args.indexOf("--plans"); return i >= 0 ? new Set(args[i + 1].split(",")) : null;})();
const DETAIL = args.includes("--detail");
const W = 1080, H = 1920;
const NF = Math.round(T_FIGE_PONT_P2 * 30) + 1;
/** Distance signée d'un point à une boîte alignée (négative dedans). */
const boite = (p: THREE.Vector3, mn: number[], mx: number[]) => {
	const q = [0, 1, 2].map((k) => Math.max(mn[k] - p.getComponent(k), 0, p.getComponent(k) - mx[k]));
	const dehors = Math.hypot(q[0], q[1], q[2]);
	if (dehors > 0) return dehors;
	return -Math.min(...[0, 1, 2].map((k) => Math.min(p.getComponent(k) - mn[k], mx[k] - p.getComponent(k))));
};
// ---------------------------------------------------------------- contacts voulus (plan → couples de parties exclues de la distance entre corps)
/** [nomA, partieA|"*", nomB, partieB|"*"] : ces paires ne comptent pas (contact voulu, contrôlé à part). */
/** Bras d'étreinte croisés derrière les deux dos (cachés par les corps) : bras intérieurs l'un contre l'autre. */
const DOS: [string, string, string, string][] = [["maman", "brasD", "mamie", "brasG"], ["maman", "mainD", "mamie", "brasG"], ["maman", "brasD", "mamie", "mainG"], ["maman", "mainD", "mamie", "mainG"]];
const CONTACTS: Record<string, [string, string, string, string][]> = {
	"8a": [["m8", "mainD", "l8", "*"], ["m8", "brasD", "l8", "tete"]],
	"10f": [["leo", "mainG", "lou", "mainG"], ["leo", "mainD", "lou", "mainD"], ["leo", "mainG", "lou", "mainD"], ["leo", "mainD", "lou", "mainG"]],
	"16b": [["maman", "tete", "mamie", "tete"], ...DOS],
	"16c": [["maman", "tete", "mamie", "tete"], ...DOS],
	"15c": DOS,
};
/** Contacts voulus mesurés : [nomA, partieA, nomB, partieB] → leur distance doit rester proche de 0 (contact sans traverser). */
const CONTACTS_MESURES: Record<string, [string, string, string, string][]> = {
	"8a": [["m8", "mainD", "l8", "brasG"]],
	"16b": [["maman", "tete", "mamie", "tete"]],
	"16c": [["maman", "tete", "mamie", "tete"]],
};
const contactsMes: Record<string, {min: number; max: number}> = {};
const exclu = (pl: string, a: string, pa: string, b: string, pb: string) => (CONTACTS[pl] ?? []).some(([n1, p1, n2, p2]) =>
	(n1 === a && (p1 === "*" || p1 === pa) && n2 === b && (p2 === "*" || p2 === pb)) || (n1 === b && (p1 === "*" || p1 === pb) && n2 === a && (p2 === "*" || p2 === pa)));

// ---------------------------------------------------------------- décor
const O = new THREE.Vector3(...PONT.O);
const PARAPET = {z: 2.95, h: 1.1 + 0.18, e: 0.25};
/** Boîtes de l'alcôve de la fenêtre de Léo (repère du lieu) si elle existe. */
const BOITES_FENETRE: {n: string; mn: number[]; mx: number[]}[] = ALCOVE_LEO ? ALCOVE_LEO.boites : [];
/** Distance d'une tête (sphère) au pont de pierre : tablier (dessus), parapets (z ±2,95, chaperon), lanternes (poteau x 0). */
const tetePont = (c: THREE.Vector3, r: number, sansL = false) => {
	const x = c.x - O.x, y = c.y - O.y, z = c.z - O.z;
	if (Math.abs(x) > 26 || Math.abs(z) > 4) return 1e9;
	const yp = yPont(x);
	let d = y - r - yp;                                                 // au-dessus du tablier
	for (const sz of [-1, 1]) d = Math.min(d, boite(new THREE.Vector3(x, y, z), [-26, yp - 1, sz * PARAPET.z - PARAPET.e], [26, yp + PARAPET.h, sz * PARAPET.z + PARAPET.e]) - r);
	if (!sansL) for (const sz of [-1, 1]) d = Math.min(d, boite(new THREE.Vector3(x, y, z), [-0.2, yp, sz * PARAPET.z - 0.2], [0.2, yp + 4.2, sz * PARAPET.z + 0.2]) - r);
	return d;
};
/** Pont en carton (z 32, |x| < 17,5) : tête contre le tablier et ses bords (z ±2,15, hauts de 0,7). */
const teteCarton = (c: THREE.Vector3, r: number) => {
	const x = c.x - O.x, y = c.y - O.y, z = c.z - O.z - 32;
	if (Math.abs(x) > 17.5 || Math.abs(z) > 2.6) return 1e9;
	const yc = yCarton(x);
	let d = y - r - yc;
	for (const sz of [-1, 1]) d = Math.min(d, boite(new THREE.Vector3(x, y, z), [-17.5, yc - 0.7, sz * 2.15 - 0.05], [17.5, yc + 0.35, sz * 2.15 + 0.05]) - r);
	return d;
};

// ---------------------------------------------------------------- lignes de ponts à l'écran (« le pont dans la tête »)
/** Polylignes (repère du lieu) des bords visibles des ponts : chaperons des deux parapets, bord du tablier et intrados de l'arche,
 *  poteaux des lanternes ; pont en carton (bords hauts et bas des deux côtés). */
const yArche = (x: number) => -1.7 + 4.3 * Math.sqrt(Math.max(0, 1 - (x / 13.5) ** 2));
const LIGNES: {n: string; pts: THREE.Vector3[]}[] = (() => {
	const L: {n: string; pts: THREE.Vector3[]}[] = [], xs = Array.from({length: 131}, (_, i) => -26 + i * 0.4);
	for (const sz of [-1, 1]) {
		L.push({n: `pont chaperon ${sz > 0 ? "aval" : "amont"}`, pts: xs.map((x) => new THREE.Vector3(x, yPont(x) + 1.28, sz * 2.95))});
		L.push({n: `pont tablier ${sz > 0 ? "aval" : "amont"}`, pts: xs.map((x) => new THREE.Vector3(x, yPont(x) - 0.45, sz * 3.15))});
		L.push({n: `pont arche ${sz > 0 ? "aval" : "amont"}`, pts: xs.filter((x) => Math.abs(x) < 13.5).map((x) => new THREE.Vector3(x, yArche(x), sz * 3.15))});
		L.push({n: `lanterne ${sz > 0 ? "aval" : "amont"}`, pts: [new THREE.Vector3(0, yPont(0) + 1.28, sz * 2.95), new THREE.Vector3(0, yPont(0) + 4.4, sz * 2.95)]});
		void 0;
		const xc = Array.from({length: 71}, (_, i) => -17.5 + i * 0.5);
		L.push({n: `carton haut ${sz > 0 ? "+" : "-"}`, pts: xc.map((x) => new THREE.Vector3(x, yCarton(x) + 1.05, 32 + sz * 2.2))});
		L.push({n: `carton bas ${sz > 0 ? "+" : "-"}`, pts: xc.map((x) => new THREE.Vector3(x, yCarton(x) - 0.35, 32 + sz * 2.2))});
	}
	return L;
})();
/** Ponts bricolés de la ville (plans 13, 17) : garde-corps (y + 1) et dessous du tablier, des deux côtés. */
const LIGNES_VILLE: {n: string; pts: THREE.Vector3[]}[] = pontsVilleListe(0.5).flatMap((b) => {
	const hl = largRiviere(b.z) / 2 + 2.4, xs = Array.from({length: 21}, (_, i) => -hl + i * hl / 10);
	return [-1, 1].flatMap((sz) => [{n: `pont ville z ${b.z.toFixed(0)} haut`, pts: xs.map((x) => new THREE.Vector3(x, b.y + 1.0, b.z + sz * b.w / 2))}, {n: `pont ville z ${b.z.toFixed(0)} bas`, pts: xs.map((x) => new THREE.Vector3(x, b.y - 0.3, b.z + sz * b.w / 2))}]);
});
const dSeg2 = (px: number, py: number, a: number[], b: number[]) => {
	const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, u = l2 ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l2)) : 0;
	return Math.hypot(px - a[0] - u * dx, py - a[1] - u * dy);
};
const pontTete: Record<string, {n: number; tot: number; quoi: Record<string, number>}> = {};

// ---------------------------------------------------------------- boucle sur les images
const cam = new THREE.PerspectiveCamera(40, W / H, 0.3, 6000);
const proj = (p: THREE.Vector3) => {const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z] as [number, number, number];};
type Tete = {nom: string; x: number; y: number; r: number; nx: number; ny: number; dans: boolean};
const TETES: {f: number; plan: string; tetes: Tete[]}[] = [];
const minCorps: Record<string, {d: number; f: number; qui: string}> = {}, minDecor: Record<string, {d: number; f: number; qui: string}> = {};
const malCorps: string[] = [], malDecor: string[] = [];
const etats: Record<string, string> = {};
const bascules: string[] = [];
const ANG: Record<string, {f: number; d: number[]; g: number[]; c: number[]}[]> = {};
for (let f = 0; f < NF; f++) {
	const t = f / 30, e = etatPontP2(t);
	if (PL && !PL.has(e.plan)) continue;
	cam.fov = e.cam.fov; cam.position.copy(e.cam.pos); cam.up.set(Math.sin(e.cam.penche * Math.PI / 180), Math.cos(e.cam.penche * Math.PI / 180), 0); cam.lookAt(e.cam.cible); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
	const corps = e.acteurs.map((a) => ({nom: a.nom, sk: squelette4(a.final), a}));
	const tetes: Tete[] = [];
	for (const c of corps) {
		const tc = new THREE.Vector3().setFromMatrixPosition(c.sk.tete).add(O), nez = new THREE.Vector3(0, 0, 0.6).applyMatrix4(c.sk.tete).add(O);
		const [x, y, zc] = proj(tc), [nx, ny] = proj(nez), dist = tc.distanceTo(e.cam.pos);
		const r = 0.62 * c.sk.taille / (dist * Math.tan(e.cam.fov * Math.PI / 360)) * H / 2;
		if (zc < 1) {
			const dTete = tc.distanceTo(e.cam.pos), rr = pontTete[`${e.plan}|${c.nom}`] ??= {n: 0, tot: 0, quoi: {}};
			rr.tot++;
			let touche = "";
			const lp = (e.lieu as {p2?: {pontsVille?: number; pontCarton?: boolean}}).p2 ?? {};
			const sansL = (lp as {sansLanternes?: boolean}).sansLanternes;
			const lignes = [...LIGNES.filter((li) => (!li.n.startsWith("carton") || lp.pontCarton) && !(sansL && li.n.startsWith("lanterne"))), ...(lp.pontsVille ? LIGNES_VILLE : [])];
			for (const li of lignes) {
				const P2 = li.pts.map((q) => {const w2 = q.clone().add(O); return [...proj(w2), w2.distanceTo(e.cam.pos)];});
				for (let k = 0; k + 1 < P2.length; k++) {
					const A = P2[k], B = P2[k + 1];
					if (A[2] >= 1 || B[2] >= 1 || A[2] <= -1 || B[2] <= -1) continue;
					if (dSeg2(x, y, A, B) < 0.92 * r) {touche = li.n + (Math.min(A[3], B[3]) < dTete ? " DEVANT" : ""); break;}
				}
				if (touche) break;
			}
			if (touche) {rr.n++; rr.quoi[touche] = (rr.quoi[touche] ?? 0) + 1;}
		}
		tetes.push({nom: c.nom, x: +x.toFixed(2), y: +y.toFixed(2), r: +r.toFixed(1), nx: +nx.toFixed(2), ny: +ny.toFixed(2), dans: zc < 1 && x > -r && x < W + r && y > -r && y < H + r});
		// bascules d'état (couche vivante, IK)
		// poids de la couche vivante : une variation de plus de 0,25 d'une image à l'autre = bascule
		const w = c.a.poids.w as Record<string, number>, cle = `${e.plan}|${c.nom}`;
		const sig = Object.entries(w).map(([k, x]) => `${k}:${x.toFixed(2)}`).join(" ");
		if (etats[cle] !== undefined) {
			const av = Object.fromEntries(etats[cle].split(" ").map((z) => {const [k, x] = z.split(":"); return [k, +x];}));
			const saut = Math.max(...Object.entries(w).map(([k, x]) => Math.abs(x - (av[k] ?? x))));
			if (saut > 0.25 && bascules.length < 400) bascules.push(`${t.toFixed(2)} s ${e.plan} ${c.nom} : saut de poids ${saut.toFixed(2)}`);
		}
		etats[cle] = sig;
		// bras posés par IK : saut d'angle (2e différence > 6°) suivi plus bas
		const fa = c.a.final.a as {brasD?: number[]; brasG?: number[]; cou?: number[]};
		(ANG[cle] ??= []).push({f, d: fa.brasD ? fa.brasD.slice(0, 3) : [0, 0, 0], g: fa.brasG ? fa.brasG.slice(0, 3) : [0, 0, 0], c: fa.cou ? fa.cou.slice(0, 3) : [0, 0, 0]});
	}
	TETES.push({f, plan: e.plan, tetes});
	// corps contre corps (volumes de outils/volumes_t4.ts)
	const vol = corps.map((c) => corpsDe(c.nom, c.sk, O));
	for (let i = 0; i < corps.length; i++) for (let j = i + 1; j < corps.length; j++) {
		const A = vol[i], B = vol[j];
		const {d: m, qui} = distCorps(A, B, (pa, pb) => exclu(e.plan, A.nom, pa, B.nom, pb));
		const k = e.plan;
		if (!minCorps[k] || m < minCorps[k].d) minCorps[k] = {d: m, f, qui};
		if (m < -0.03 && malCorps.length < 2000) malCorps.push(`${k} ${t.toFixed(2)} s ${qui} ${m.toFixed(2)}`);
		// contacts voulus : distance mesurée à part (doit rester entre -0,08 et +0,06)
		for (const [n1, p1, n2, p2] of CONTACTS_MESURES[k] ?? []) {
			const X = vol.find((v) => v.nom === n1), Y = vol.find((v) => v.nom === n2);
			if (!X || !Y || !((X === A && Y === B) || (X === B && Y === A))) continue;
			const dd = distCorps(X, Y, (pa, pb) => !(pa === p1 && pb === p2)).d;
			const cle = `${k} ${n1}.${p1}/${n2}.${p2}`, r = contactsMes[cle] ??= {min: 1e9, max: -1e9};
			r.min = Math.min(r.min, dd); r.max = Math.max(r.max, dd);
		}
	}
	// écharpe nouée (15c fin, 16b, 16c) : tour contre les têtes
	if (["16b", "16c"].includes(e.plan)) {
		const c = OUTILS_PONT_P2.coupleActeurs(e.t, 1, 1, e.plan === "16c" ? 1 : 0);
		let m = 1e9;
		for (const q of tourEcharpeCous(c.cous[0], c.cous[1], c.devant, 0.975, 0.86)) for (const v of vol.filter((x) => x.nom === "maman" || x.nom === "mamie")) {const h = v.prims[0]; m = Math.min(m, segSeg(q.p.clone().add(O), q.p.clone().add(O), h.a, h.b) - h.r - q.r);}
		const cle = `${e.plan} écharpe/têtes`, r = contactsMes[cle] ??= {min: 1e9, max: -1e9}; r.min = Math.min(r.min, m); r.max = Math.max(r.max, m);
	}
	// corps contre décor
	for (let ic = 0; ic < corps.length; ic++) {
		const c = corps[ic], v = vol[ic], tete = v.prims[0];
		let m = 1e9, qui = "";
		if (["8b", "9a", "9b"].includes(e.plan)) for (const b of BOITES_FENETRE) {
			const mn = [b.mn[0] + O.x, b.mn[1] + O.y, b.mn[2] + O.z], mx = [b.mx[0] + O.x, b.mx[1] + O.y, b.mx[2] + O.z];
			const r = distBoiteMonde(v, mn, mx);
			if (b.n === "appui") {const cle = `${e.plan} ${c.nom}/appui`, q = contactsMes[cle] ??= {min: 1e9, max: -1e9}; q.min = Math.min(q.min, r.d); q.max = Math.max(q.max, r.d);}
			if (r.d < m && !(b.n === "appui" && /^(main|bras)/.test(r.qui))) {m = r.d; qui = `${c.nom}.${r.qui}/${b.n}`;}
		}
		const dp = tetePont(tete.a.clone().lerp(tete.b, 0.5), tete.r, !!((e.lieu as {p2?: {sansLanternes?: boolean}}).p2?.sansLanternes)); if (dp < m) {m = dp; qui = `${c.nom}.tete/pont`;}
		const dc = teteCarton(tete.a.clone().lerp(tete.b, 0.5), tete.r); if (dc < m) {m = dc; qui = `${c.nom}.tete/carton`;}
		if (m > 1e8) continue;
		const k = e.plan;
		if (!minDecor[k] || m < minDecor[k].d) minDecor[k] = {d: m, f, qui};
		if (m < -0.03 && malDecor.length < 2000) malDecor.push(`${k} ${t.toFixed(2)} s ${qui} ${m.toFixed(2)}`);
	}
}
fs.mkdirSync("out/t4/pont2/ctrl", {recursive: true});
fs.writeFileSync("out/t4/pont2/ctrl/tetes.json", JSON.stringify({plans: PLANS_PONT_P2, images: TETES}));
// sauts de tête à l'écran : 2e différence du nez (px), hors coupes
const sauts: string[] = [];
const parNom: Record<string, {f: number; plan: string; nx: number; ny: number; r: number}[]> = {};
for (const im of TETES) for (const h of im.tetes) if (h.dans) (parNom[`${im.plan}|${h.nom}`] ??= []).push({f: im.f, plan: im.plan, nx: h.nx, ny: h.ny, r: h.r});
const resumeSauts: Record<string, {max: number; f: number; n: number}> = {};
for (const [cle, l] of Object.entries(parNom)) {
	for (let i = 1; i + 1 < l.length; i++) {
		if (l[i + 1].f !== l[i].f + 1 || l[i - 1].f !== l[i].f - 1) continue;
		const ax = l[i + 1].nx - 2 * l[i].nx + l[i - 1].nx, ay = l[i + 1].ny - 2 * l[i].ny + l[i - 1].ny, a = Math.hypot(ax, ay);
		const seuil = Math.max(2.5, 0.06 * l[i].r);
		const r = resumeSauts[cle] ??= {max: 0, f: 0, n: 0};
		if (a > r.max) {r.max = a; r.f = l[i].f;}
		if (a > seuil) {r.n++; if (sauts.length < 300) sauts.push(`${(l[i].f / 30).toFixed(2)} s (image ${l[i].f}) ${cle} : ${a.toFixed(1)} px (tête ${l[i].r.toFixed(0)} px)`);}
	}
}
const out: string[] = [];
out.push(`== sauts de tête à l'écran (2e différence du nez > max(2,5 px, 6 % du rayon)) : ${sauts.length}`);
out.push(...Object.entries(resumeSauts).filter(([, r]) => r.n || DETAIL).map(([k, r]) => `  ${k} : ${r.n} image(s), max ${r.max.toFixed(1)} px à ${(r.f / 30).toFixed(2)} s`));
if (DETAIL) out.push(...sauts.map((s) => "    " + s));
out.push(`== bascules d'état de la couche vivante (parties / amplitude) dans un plan : ${bascules.length}`);
out.push(...bascules.slice(0, DETAIL ? 400 : 40).map((s) => "  " + s));
const sautsAng: string[] = [];
for (const [cle, l] of Object.entries(ANG)) for (let i = 1; i + 1 < l.length; i++) {
	if (l[i + 1].f !== l[i].f + 1 || l[i - 1].f !== l[i].f - 1) continue;
	for (const k of ["d", "g", "c"] as const) {
		const a2 = Math.max(...[0, 1, 2].map((j) => Math.abs(l[i + 1][k][j] - 2 * l[i][k][j] + l[i - 1][k][j])));
		if (a2 > 6) sautsAng.push(`${(l[i].f / 30).toFixed(2)} s ${cle} ${k === "c" ? "cou" : k === "d" ? "brasD" : "brasG"} : ${a2.toFixed(1)}°`);
	}
}
out.push(`== sauts d'angle (bras, cou : 2e différence > 6°) : ${sautsAng.length}`, ...sautsAng.slice(0, DETAIL ? 400 : 40).map((s) => "  " + s));
out.push(`== ponts dans la tête à l'écran (bord d'un pont qui passe dans le disque de la tête) : images touchées / images du plan`);
out.push(...Object.entries(pontTete).filter(([, r]) => r.n).map(([k, r]) => `  ${k} : ${r.n}/${r.tot} (${Object.entries(r.quoi).map(([q, n]) => `${q} ${n}`).join(", ")})`));
out.push(`== distance minimale entre corps, par plan (volumes ; < 0 = recouvrement)`);
out.push(...Object.entries(minCorps).map(([k, r]) => `  ${k} : ${r.d.toFixed(2)} à ${(r.f / 30).toFixed(2)} s (${r.qui})`));
out.push(`  images en recouvrement (< -0,03) : ${malCorps.length}`, ...malCorps.slice(0, DETAIL ? 2000 : 30).map((s) => "    " + s));
out.push(`== contacts voulus (distance min … max ; visé : contact, entre -0,08 et +0,06 ; appui : coudes posés)`);
out.push(...Object.entries(contactsMes).map(([k, r]) => `  ${k} : ${r.min.toFixed(2)} … ${r.max.toFixed(2)}`));
out.push(`== distance minimale corps / décor (fenêtre, pont, carton), par plan`);
out.push(...Object.entries(minDecor).map(([k, r]) => `  ${k} : ${r.d.toFixed(2)} à ${(r.f / 30).toFixed(2)} s (${r.qui})`));
out.push(`  images en recouvrement (< -0,03) : ${malDecor.length}`, ...malDecor.slice(0, DETAIL ? 2000 : 30).map((s) => "    " + s));
console.log(out.join("\n"));
fs.writeFileSync("out/t4/pont2/ctrl/rapport.txt", out.join("\n") + "\n" + sauts.join("\n") + "\n" + malCorps.join("\n") + "\n" + malDecor.join("\n"));
