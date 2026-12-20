// Arène du tournoi (décor t4, 15/12/2026), relevée sur « The Black Orb » (out/t4/ref/decors/arene/) : piste ronde en
// dalles irrégulières bordée de sable, mur de podium à portes en ogive et bannières des maisons, colonnes à braseros
// et cristaux bleus, gradins pleins de figurants, loge à dais rayé violet et or, galerie haute d'arcades brisées,
// tours à toits d'ardoise et drapeaux, château de l'académie au loin, collines, ciel bleu et nuages.
// Lumière : soleil doré bas à ombres longues (Eclairage4 `jour`, zone d'ombre élargie) + braseros.
import React, {useMemo} from "react";
import * as THREE from "three";
import {V3} from "./Decor4";
import {Rosace, Vitrail} from "./Decor4";
import {Banniere4, Brasero, cadreOgive, Collines, Foule, Halo, Lot, Maillages, murPerce, Nuages, panneauOgive, Place, Tour, boite, cylindre, rad} from "./Archi4";
import {alea} from "./Tex4";
import {dalles2, dalles3, enduit, matJeu, matLumi, matUni, PAL, pierre2, rayure, Symbole} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {Torches} from "./ObjetsFoudre";

export const ARENE = {O: [4000, 0, 0] as V3, R: 34, Rpod: 38, Hpod: 7, rangs: 10, Rgal: 60};
const {R, Rpod, Hpod, rangs, Rgal} = ARENE;
const NSEG = 48;
const MAISONS: [string, Symbole][] = [["#2a8fd8", "flocon"], ["#2fa85a", "feuille"], ["#e0a020", "etoile"], ["#7a3ad0", "eclair"], ["#d8501c", "montagne"], ["#24b8c8", "goutte"], ["#c8202a", "flamme"], ["#e8c020", "oeil"]];
const LOGE = Math.PI; // angle de la loge (côté -z)
const ang = (i: number, n: number) => (i / n) * Math.PI * 2;
const pol = (a: number, r: number, y = 0): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
/** Disque à UV en unités (sol de la piste). */
const disque = (r: number, n = 96) => {const g = new THREE.CircleGeometry(r, n), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); return g;};
const anneau = (r0: number, r1: number, n = 96) => {const g = new THREE.RingGeometry(r0, r1, n, 2), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); return g;};

/** Château de l'académie au loin (vu par-dessus la galerie) : corps de logis, rosace, beaucoup de tours. */
export const ChateauLoin: React.FC<{p: V3; ry?: number; t: number; s?: number}> = ({p, ry = 0, t, s = 1}) => {
	const pm = matJeu("chateau-loin", pierre2("chateau", ["#b8a890", "#c8b8a0", "#a89880", "#d0c0a4"], "#6a5a48", 6), 8);
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<mesh geometry={boite(46, 30, 20)} material={pm} position={[0, 15, 0]} castShadow receiveShadow />
			<mesh material={matUni("#4a5678", 0.7)} position={[0, 36, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]}><coneGeometry args={[30, 13, 4]} /></mesh>
			<Rosace p={[0, 21, 10.1]} d={10} force={1.0} />
			{[-14, -8, 8, 14].map((x) => <Vitrail key={x} p={[x, 6, 10.1]} w={2.6} h={9} cle={`cl${x}`} force={1.0} />)}
			{([[-26, 6, 5, 44, "#d8302a"], [26, 6, 5, 44, "#2a6ad8"], [-14, -10, 4, 52, "#e8c020"], [14, -10, 4, 50, "#d8302a"], [0, -14, 5.5, 64, "#2a6ad8"], [-34, -8, 3.5, 34, "#2fa85a"], [34, -8, 3.5, 36, "#e8c020"], [-6, 12, 3, 38, null], [6, 12, 3, 38, null]] as [number, number, number, number, string | null][]).map(([x, z, r, h, d], i) =>
				<Tour key={i} p={[x, 0, z]} r={r} h={h} pierreM={pm} t={t} drapeau={d ?? undefined} />)}
		</group>
	);
};

/** a25 : `torches` = nombre de torches allumées de la couronne de cent (0 = aucune, rendu d'origine) ; `torchesBlanches` = torche → degré 0…1 de flamme blanche. */
export const Arene: React.FC<{t: number; exalte?: number; foule?: boolean; vague?: number; torches?: number; torchesBlanches?: Record<number, number>; torchesEchelle?: number; torchesFeu?: number[]; assombrir?: (x: number, y: number, z: number) => number; torchesExactes?: boolean; couleursCollines?: string[]}> = ({t, exalte = 0.25, foule = true, vague = 0, torches = 0, torchesBlanches, torchesEchelle = 1, torchesFeu, assombrir, torchesExactes, couleursCollines}) => {
	const lots = useMemo(() => {
		const pi = matJeu("arene-pierre", pierre2("arene", PAL.arene, "#3a342c", 6), 6, {relief: 1.1});
		const gradin = matJeu("arene-gradin", pierre2("gradin2", ["#8a8478", "#958e82", "#7a746a", "#a09886"], "#2e2a26", 3), 4);
		const sombre = matUni("#0e0a0a", 1), porte = matUni("#3a2414", 0.85), fer = matUni("#1e1b22", 0.5, 0.75);
		const l = new Lot();
		// mur de podium : segments, une porte en ogive tous les 6 segments
		const wS = 2 * Math.PI * (Rpod + 1) / NSEG + 0.05;
		for (let i = 0; i < NSEG; i++) {
			const a = ang(i + 0.5, NSEG), r = Rpod + 1, rot: V3 = [0, a, 0];
			if (i % 6 === 0) {
				l.add(pi, murPerce(wS, Hpod, 2, [{x: 0, y: 0, w: 3.4, h: 3.6, k: 1.5}]), pol(a, r), rot);
				l.add(pi, cadreOgive(3.4, 3.6, 1.5, 0.55, 0.5), pol(a, r - 1.1), rot);
				l.add(sombre, panneauOgive(3.4, 3.6, 1.5), pol(a, r + 0.6), [0, a + Math.PI, 0]);
				l.add(porte, panneauOgive(3.0, 3.5, 1.5), pol(a, r + 0.55), [0, a + Math.PI, 0]);
				for (const y of [1, 2.4, 3.8]) l.add(fer, boite(3.0, 0.2, 0.1), pol(a, r + 0.45, y), rot);
			} else l.add(pi, boite(wS, Hpod, 2), pol(a, r, Hpod / 2), rot);
			// corniche du podium
			l.add(pi, boite(wS, 0.6, 2.8), pol(a, r - 0.3, Hpod + 0.3), rot);
		}
		// colonnes à brasero (sur le podium) tous les 6 segments, décalées des portes
		for (let i = 3; i < NSEG; i += 6) {const a = ang(i, NSEG); l.add(pi, boite(1.6, 9, 1.6), pol(a, Rpod - 0.6, Hpod + 4.5), [0, a, 0]); l.add(pi, boite(2.2, 0.6, 2.2), pol(a, Rpod - 0.6, Hpod + 9.2), [0, a, 0]);}
		// gradins : marches de pierre (chaque rang = anneau de blocs)
		for (let k = 0; k < rangs; k++) {
			const r = Rpod + 2.2 + k * 1.8, n = Math.round((2 * Math.PI * r) / 4), w = (2 * Math.PI * r) / n + 0.05, h = Hpod + 0.6 + k * 1.25;
			for (let i = 0; i < n; i++) {const a = ang(i + 0.5, n); l.add(gradin, boite(w, h, 1.9), pol(a, r, h / 2), [0, a, 0]);}
		}
		// galerie haute : arcades brisées à remplage (deux lancettes + oculus), piliers, corniche, créneaux
		const yG = Hpod + 0.6 + rangs * 1.25, hG = 14, wG = 2 * Math.PI * Rgal / NSEG + 0.06;
		for (let i = 0; i < NSEG; i++) {
			const a = ang(i + 0.5, NSEG), rot: V3 = [0, a + Math.PI, 0];
			l.add(pi, murPerce(wG, hG, 1.6, [{x: 0, y: 2.2, w: 5.4, h: 6.2, k: 1.55}]), pol(a, Rgal, yG), rot);
			l.add(pi, cadreOgive(5.4, 6.2, 1.55, 0.35, 1.9), pol(a, Rgal, yG + 2.2), rot);
			l.add(pi, boite(0.35, 7.5, 0.5), pol(a, Rgal, yG + 2.2 + 3.75), rot);
			l.add(pi, boite(wG, 0.7, 2.4), pol(a, Rgal, yG + hG + 0.35), rot);
			for (const dx of [-wG / 4, wG / 4]) l.add(pi, boite(wG / 2 - 0.9, 1.4, 1.2), [Math.sin(a) * Rgal + Math.cos(a) * dx, yG + hG + 1.4, Math.cos(a) * Rgal - Math.sin(a) * dx], rot);
			l.add(pi, boite(1.2, hG + 1, 2.6), pol(ang(i, NSEG), Rgal + 0.2, yG + hG / 2), [0, ang(i, NSEG), 0]);
		}
		// remplissage entre le haut des gradins et la galerie (mur plein derrière le dernier rang)
		for (let i = 0; i < NSEG; i++) {const a = ang(i + 0.5, NSEG), r = Rpod + 2.2 + rangs * 1.8 + 0.5; l.add(pi, boite(2 * Math.PI * r / NSEG + 0.1, yG + 0.6, 1.2), pol(a, r, (yG + 0.6) / 2), [0, a, 0]);}
		// mur extérieur (sous la galerie, vu de loin)
		for (let i = 0; i < NSEG; i++) {const a = ang(i + 0.5, NSEG); l.add(pi, boite(wG, yG, 1.6), pol(a, Rgal, yG / 2), [0, a, 0]);}
		// loge : plancher, balustrade d'or
		const aL = LOGE, rL = Rpod + 2.2 + 3 * 1.8;
		l.add(matUni("#5a2a6a", 0.9), boite(14, 0.4, 7), pol(aL, rL + 1, Hpod + 4.6), [0, aL, 0]);
		l.add(matUni("#d6a437", 0.32, 0.75), boite(14, 1.2, 0.3), pol(aL, rL - 2.4, Hpod + 5.4), [0, aL, 0]);
		for (const dx of [-6.8, 6.8]) l.add(pi, boite(0.8, 8, 0.8), [Math.sin(aL) * (rL - 2.2) + Math.cos(aL) * dx, Hpod + 8.6, Math.cos(aL) * (rL - 2.2) - Math.sin(aL) * dx], [0, aL, 0]);
		return l.fusion();
	}, []);
	const sol = matJeu("arene-sol", dalles3("arene", PAL.sol, "#4a4238", 5), 17, {rug: 0.92, relief: 1.2});
	const sable = matJeu("arene-sable", enduit("sable", "#c8a46a"), 6, {rug: 1});
	const dais = matJeu("arene-dais", rayure("#5a2a9a", "#f0c030", 10), [3, 3], {rug: 0.8, double: true});
	const places = useMemo(() => {
		const r = alea(17), pl: Place[] = [];
		for (let k = 0; k < rangs; k++) {
			const rr = Rpod + 2.2 + k * 1.8, n = Math.round((2 * Math.PI * rr) / 1.32), y = Hpod + 0.6 + k * 1.25;
			for (let i = 0; i < n; i++) {
				const a = ang(i + (k % 2) * 0.5, n);
				if (Math.abs(((a - LOGE + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.14 && k >= 2 && k <= 5) continue; // place de la loge
				if (r() < 0.04) continue;
				const [x, , z] = pol(a, rr + (r() - 0.5) * 0.3);
				pl.push({x, y, z, lacet: Math.atan2(-x, -z) + (r() - 0.5) * 0.6});
			}
		}
		return pl;
	}, []);
	const aL = LOGE, rL = Rpod + 2.2 + 3 * 1.8;
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={disque(R)} material={sol} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
			<mesh geometry={anneau(R - 0.05, Rpod + 0.2)} material={sable} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow />
			{/* bannières des maisons pendues au podium, entre les portes */}
			{Array.from({length: NSEG}, (_, i) => i % 6 !== 0 && i % 3 !== 0 ? (() => {const a = ang(i + 0.5, NSEG), [c, s] = MAISONS[i % MAISONS.length]; return <Banniere4 key={i} p={pol(a, Rpod - 0.08, Hpod - 0.6)} ry={a + Math.PI} c={c} sym={s} w={2.2} h={4.2} forme="pointe" t={t} />;})() : null)}
			{/* braseros et cristaux sur les colonnes */}
			{Array.from({length: NSEG / 6}, (_, j) => {const a = ang(3 + j * 6, NSEG); return <group key={j}>
				<Brasero p={pol(a, Rpod - 0.6, Hpod + 9.5)} t={t} g={j} i={j % 2 ? 60 : 0} lumiere={j % 2 === 1} />
				<mesh material={matLumi("#38e0ff", 1.7)} position={pol(a, Rpod - 0.6, Hpod + 14 + Math.sin(t * 2 + j) * 0.2)} scale={[0.6, 1.1, 0.6]}><octahedronGeometry args={[1, 0]} /></mesh>
				<Halo p={pol(a, Rpod - 0.6, Hpod + 14)} c="#38e0ff" s={3.5} o={0.4} />
			</group>;})}
			{/* loge à dais rayé */}
			<group position={pol(aL, rL + 1, Hpod + 12.6)} rotation={[0, aL, 0]}>
				<mesh geometry={boite(15, 0.3, 8)} material={dais} position={[0, 0, 0]} rotation={[rad(-14), 0, 0]} castShadow />
				{Array.from({length: 12}, (_, i) => <mesh key={i} material={i % 2 ? matUni("#f0c030", 0.8, 0, 0, true) : matUni("#5a2a9a", 0.8, 0, 0, true)} position={[-6.9 + i * 1.25, -1.0, -4.0]} rotation={[0, 0, 0]}><planeGeometry args={[1.25, 1.4]} /></mesh>)}
			</group>
			{torches > 0 && <Torches t={t} n={torches} blanches={torchesBlanches} echelle={torchesEchelle} feu={torchesFeu} exactes={torchesExactes} />}
			{foule && <Foule places={places} t={t} exalte={exalte} seed={9} echelle={1.15} vague={vague} assombrir={assombrir} />}
			{/* nobles dans la loge */}
			<Foule places={[-4, -1.5, 1.5, 4].map((dx) => {const x = Math.sin(aL) * (rL + 0.5) + Math.cos(aL) * dx, z = Math.cos(aL) * (rL + 0.5) - Math.sin(aL) * dx; return {x, y: Hpod + 4.8, z, lacet: Math.atan2(-x, -z)};})} t={t} seed={3} habits={["#5a2a9a", "#b3202a", "#f0c030"]} echelle={1.3} />
			{/* tours de la galerie */}
			{Array.from({length: 6}, (_, i) => {const a = ang(i + 0.25, 6); return <Tour key={i} p={pol(a, Rgal + 4.5)} r={4.6} h={42} pierreM={matJeu("arene-pierre", pierre2("arene", PAL.arene, "#3a342c", 6), 6, {relief: 1.1})} drapeau={["#e8c020", "#c8202a", "#2a8fd8"][i % 3]} t={t} />;})}
			{/* lointain : collines, château de l'académie, nuages */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow><circleGeometry args={[110, 48]} /><meshStandardMaterial color="#4a8a3a" roughness={1} /></mesh>
			<Collines centre={[0, -0.5, 0]} r0={105} r1={520} haut={45} seed={5} couleurs={couleursCollines ?? ["#4a8a3a", "#5a9a42", "#3f7a34", "#6aaa4a"]} />
			<ChateauLoin p={[30, 0, -190]} ry={-0.15} t={t} s={1.6} />
			<ChateauLoin p={[-150, 0, 120]} ry={2.3} t={t} s={1.3} />
			<Nuages centre={[0, 95, -120]} n={9} etendue={[420, 200]} seed={4} taille={1.6} />
			<Nuages centre={[0, 100, 260]} n={9} etendue={[420, 200]} seed={8} taille={1.6} />
			<Nuages centre={[-260, 90, 60]} n={5} etendue={[100, 300]} seed={11} taille={1.6} />
			<Nuages centre={[260, 90, 60]} n={5} etendue={[100, 300]} seed={12} taille={1.6} />
		</group>
	);
};

/** Lumière de l'arène : soleil doré assez bas, ombres longues sur toute la piste (zone de 66). */
export const ECL_ARENE: Partial<Eclairage4Props> = {
	amb: "jour", ciel: [[0, "#2a6ad8"], [0.5, "#6aaef4"], [0.85, "#d8e4f0"], [1, "#f8dcb8"]], brume: ["#e8dcd0", 160, 700], hemi: ["#8ab0ff", "#b08050", 1.15],
	soleil: {c: "#ffc884", i: 4.4, dir: [-26, 21, 20], ombre: 66},
};
