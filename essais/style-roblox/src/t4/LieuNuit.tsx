// Extérieurs de nuit (décor t4, 15/12/2026), relevés sur « The Black Orb » (out/t4/ref/decors/nuit/ et facade-nuit/) :
// 1. `TerrasseNuit` : terrasse dallée en haut du château (entraînement à minuit), parapet crénelé, tourelle à torche,
//    collines vertes en contrebas, château de l'académie au loin (tours, fenêtres allumées, cristal bleu), grosse lune à
//    cratères, étoiles à quatre branches.
// 2. `CourAcademie` : parvis dallé devant la façade de l'académie (rosace, deux rangées de vitraux, grande porte en ogive
//    sur perron, tours d'angle à toits d'ardoise, contreforts), ailes latérales à arcades, réverbères, mur d'enceinte.
// Lumière : lune bleue à ombres (soleil d'Eclairage4 réglé en lune), réverbères et torches chauds, vitraux émissifs.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {Rosace, V3, Vitrail} from "./Decor4";
import {Rosace4, cadreOgive, CielEtoile, Collines, Faisceau, Halo, Lot, Lune, Maillages, murPerce, panneauOgive, Point, Reverbere, Torche, Tour, boite, cylindre, Banniere4, ADDITIF} from "./Archi4";
import {alea} from "./Tex4";
import {MaisonsNuit} from "./LieuChaumiere";
import {ardoises, bois2, dalles2, enduit, matJeu, matLumi, matUni, PAL, pierre2, tuiles} from "./Mat4";
import {halo} from "./Tex4";
import type {Eclairage4Props} from "./Eclairage4";

const pierreBleue = () => matJeu("nuit-pierre", pierre2("bleue", PAL.bleue, "#262836", 6), 6, {relief: 1.1});

/** Château de l'académie la nuit, au loin : corps de logis, rosace et vitraux allumés, tours, cristal bleu au sommet. */
const ChateauNuit: React.FC<{p: V3; ry?: number; s?: number; t: number; allume?: number; fenetre?: number}> = ({p, ry = 0, s = 1, t, allume = 1, fenetre = 0}) => {
	const pm = pierreBleue(), aq = Math.round(allume * 10) / 10;
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<mesh geometry={boite(40, 26, 18)} material={pm} position={[0, 13, 0]} />
			{/* clair de lune sur la façade (pâle et lisible de loin, comme la référence) : n'éclaire que le château */}
			<pointLight position={[-20, 40, 60]} color="#d8dcff" intensity={2.2} distance={130} decay={0} />
			<mesh material={matUni("#28305a", 0.7)} position={[0, 31.5, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[26, 11, 4]} /></mesh>
			<Rosace p={[0, 18, 9.1]} d={8} force={Math.max(0.06, aq)} />
			{[-13, -8, 8, 13].map((x) => <Vitrail key={x} p={[x, 5, 9.1]} w={2.4} h={8} cle={`cn${x}`} force={Math.max(0.06, aq)} />)}
			{([[-24, 4, 4.5, 40], [24, 4, 4.5, 38], [-11, -9, 4, 48], [11, -9, 4, 46], [0, -12, 5, 60], [-31, -6, 3.2, 30], [31, -6, 3.2, 32]] as number[][]).map(([x, z, r, h], i) =>
				<Tour key={i} p={[x, 0, z]} r={r} h={h} pierreM={pm} ardoise={PAL.ardoiseNuit} t={t} fenetres="#ffcf70" cristal={i === 4 ? "#38e0ff" : undefined} allume={aq} />)}
			{/* a22 : une seule fenêtre qui s'allume en haut de la plus haute tour (côté +z), silhouette dedans */}
			{fenetre > 0.001 && <FenetreHaute p={[0, 49, -12 + 5.35]} k={fenetre} t={t} />}
		</group>
	);
};

/** Fenêtre en ogive qui s'allume (a22) : verre chaud, silhouette sombre d'une personne debout, halo, lumière. Regarde vers +z. */
export const FenetreHaute: React.FC<{p: V3; k: number; t: number; s?: number}> = ({p, k, t, s = 1}) => {
	const kq = Math.round(Math.min(1, k) * 20) / 20, sil = matUni("#07060c", 1);
	return (
		<group position={p} scale={s}>
			<mesh geometry={panneauOgive(1.9, 2.4, 1.4)} material={matLumi("#ffc870", Math.max(0.05, 2.4 * kq))} position={[0, -1.6, 0]} />
			<mesh geometry={cadreOgive(1.9, 2.4, 1.4, 0.3, 0.4)} material={pierreBleue()} position={[0, -1.6, 0.1]} />
			{/* silhouette : tête, chignon, épaules */}
			<group position={[0.15, -1.6, 0.05]} scale={0.95}>
				<mesh material={sil} position={[0, 2.05, 0]} scale={[0.32, 0.38, 0.05]}><sphereGeometry args={[1, 14, 10]} /></mesh>
				<mesh material={sil} position={[0, 2.5, 0]} scale={[0.17, 0.15, 0.05]}><sphereGeometry args={[1, 10, 8]} /></mesh>
				<mesh geometry={boite(1.25, 1.6, 0.05)} material={sil} position={[0, 0.85, 0]} />
				<mesh material={sil} position={[0, 1.62, 0]} scale={[0.62, 0.25, 0.05]}><sphereGeometry args={[1, 14, 8]} /></mesh>
			</group>
			<sprite position={[0, 0, 0.4]} scale={[9 * kq, 9 * kq, 1]}><spriteMaterial map={halo()} color="#ffb860" transparent opacity={0.6} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>
			<pointLight position={[0, 0, 2]} color="#ffb860" intensity={60 * kq * (1 + Math.sin(t * 9) * 0.03)} distance={22} decay={1.6} />
		</group>
	);
};

/** Ville basse vue du haut du château (a22) : rues de maisons à toits de tuiles, fenêtres allumées et réverbères en
 * instances dont chaque lumière suit `lum(x, z)` (0 = éteinte, 1 = allumée ; repère local de la terrasse), sol et lueur. */
const MAISONS_VILLE = (() => {
	const r = alea(91), m: {x: number; z: number; w: number; h: number; d: number; c: string}[] = [];
	for (let z = -40; z > -175; z -= 12) for (let x = -110; x < 130; x += 11) {
		if (r() < 0.18 || Math.abs(x - 10 - (z + 100) * 0.1) < 6) continue;
		m.push({x: x + (r() - 0.5) * 3, z: z + (r() - 0.5) * 3, w: 7 + r() * 3, h: 5 + r() * 6, d: 7 + r() * 2, c: ["#6a5a70", "#5a5068", "#746278", "#5e5a74"][Math.floor(r() * 4)]});
	}
	return m;
})();
const Y_VILLE = -18;
const FEN_VILLE = (() => {
	const r = alea(17), f: {p: V3; ry: number}[] = [];
	for (const h of MAISONS_VILLE) {
		const n = 1 + Math.floor(r() * 3);
		for (let i = 0; i < n; i++) f.push({p: [h.x + (i - (n - 1) / 2) * 2.2, Y_VILLE + h.h * (0.35 + r() * 0.3), h.z + h.d / 2 + 0.06], ry: 0});
		if (r() < 0.6) f.push({p: [h.x + h.w / 2 + 0.06, Y_VILLE + h.h * 0.5, h.z + (r() - 0.5) * 2], ry: Math.PI / 2});
		if (r() < 0.6) f.push({p: [h.x - h.w / 2 - 0.06, Y_VILLE + h.h * 0.5, h.z + (r() - 0.5) * 2], ry: -Math.PI / 2});
	}
	return f;
})();
const REVERBERES_VILLE = (() => {const out: V3[] = []; for (let z = -36; z > -175; z -= 12) for (let x = -104; x < 130; x += 22) out.push([x + 5.5, Y_VILLE + 6.5, z - 5.5]); return out;})();
export const VilleBasse: React.FC<{t: number; lum: (x: number, z: number) => number; flash?: (x: number, z: number) => number}> = ({lum, flash}) => {
	const lots = useMemo(() => {
		const l = new Lot(), toit = matJeu("ville-toit", tuiles("nuit", "#3a2a3a"), 4);
		for (const h of MAISONS_VILLE) {
			l.add(matJeu(`ville-${h.c}`, enduit(`nuit-${h.c}`, h.c), 4), boite(h.w, h.h, h.d), [h.x, Y_VILLE + h.h / 2, h.z]);
			for (const k of [-1, 1]) l.add(toit, boite(h.w + 1, 0.4, h.d * 0.62), [h.x, Y_VILLE + h.h + h.d * 0.22, h.z + k * h.d * 0.24], [k * 0.72, 0, 0]);
		}
		for (const [x, y, z] of REVERBERES_VILLE) l.add(matUni("#1e1b22", 0.5, 0.75), cylindre(0.15, 0.2, 6.4, 6), [x, y - 3.4, z]);
		return l.fusion();
	}, []);
	const fen = useRef<THREE.InstancedMesh>(null), glo = useRef<THREE.InstancedMesh>(null);
	const geoF = useMemo(() => new THREE.PlaneGeometry(flash ? 2.2 : 1.2, flash ? 2.7 : 1.5), [!!flash]), geoG = useMemo(() => new THREE.SphereGeometry(0.6, 10, 8), []);
	const matF = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false, fog: false}), []);
	const froid = new THREE.Color(2.6, 2.2, 4.2), chaud = new THREE.Color("#ffbf60"), eteint = new THREE.Color("#141420"), c = new THREE.Color();
	useLayoutEffect(() => {
		const o = new THREE.Object3D();
		FEN_VILLE.forEach((f, i) => {o.position.set(...f.p); o.rotation.set(0, f.ry, 0); o.updateMatrix(); fen.current!.setMatrixAt(i, o.matrix); c.copy(eteint).lerp(chaud.clone().multiplyScalar(flash ? 4.2 : 1.7), lum(f.p[0], f.p[2])); if (flash) c.lerp(froid, flash(f.p[0], f.p[2])); fen.current!.setColorAt(i, c);});
		REVERBERES_VILLE.forEach((q, i) => {o.position.set(...q); o.rotation.set(0, 0, 0); o.updateMatrix(); glo.current!.setMatrixAt(i, o.matrix); c.copy(eteint).lerp(chaud.clone().multiplyScalar(2.4), lum(q[0], q[2])); glo.current!.setColorAt(i, c);});
		for (const m of [fen.current!, glo.current!]) {m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; m.computeBoundingSphere();}
	});
	const zones: V3[] = [[-70, Y_VILLE + 9, -60], [0, Y_VILLE + 9, -60], [70, Y_VILLE + 9, -60], [-70, Y_VILLE + 9, -130], [0, Y_VILLE + 9, -130], [70, Y_VILLE + 9, -130]];
	return (
		<group>
			<Maillages lot={lots} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, Y_VILLE, -60]} receiveShadow><circleGeometry args={[175, 48]} /><meshStandardMaterial color="#2a3038" roughness={1} /></mesh>
			<instancedMesh ref={fen} args={[geoF, matF, FEN_VILLE.length]} />
			<instancedMesh ref={glo} args={[geoG, matF, REVERBERES_VILLE.length]} />
			{REVERBERES_VILLE.map((q, i) => {const k = lum(q[0], q[2]); return k > 0.02 ? <sprite key={i} position={q} scale={[5 * k, 5 * k, 1]}><spriteMaterial map={halo()} color="#ffb860" transparent opacity={0.5} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite> : null;})}
			{zones.map((z, i) => <pointLight key={i} position={z} color="#ffa850" intensity={260 * lum(z[0], z[2])} distance={55} decay={1.6} />)}
		</group>
	);
};

// ---------------------------------------------------------------- terrasse du château
export const TERRASSE = {O: [6000, 0, 0] as V3, C: 22};
/** `ville` (a22) : ville basse allumée en contrebas (collines repoussées) ; `lum(x, z)` : état de chaque lumière (ville, château,
 * torches) ; `fenetre` 0…1 : fenêtre de la plus haute tour du château qui s'allume. Sans ces props, décor d'origine. */
export const TerrasseNuit: React.FC<{t: number; ville?: boolean; lum?: (x: number, z: number) => number; fenetre?: number; flash?: (x: number, z: number) => number; lueur?: string; collines?: string[]}> = ({t, ville = false, lum, fenetre = 0, flash, lueur = "#0a3a1c", collines = ["#2f8a4a", "#3a9a52", "#287a40", "#45a85a"]}) => {
	const L = lum ?? (() => 1);
	const {C} = TERRASSE;
	const lots = useMemo(() => {
		const pm = pierreBleue(), l = new Lot();
		l.box(pm, [0, -8, 0], [2 * C + 2, 16, 2 * C + 2]);
		// parapet bas + merlons sur trois côtés ; côté +z ouvert sur un escalier
		for (const [cx, cz, ry, L] of [[0, -C, 0, 2 * C], [-C, 0, Math.PI / 2, 2 * C], [C, 0, Math.PI / 2, 2 * C], [0, C, 0, 2 * C]] as number[][]) {
			l.add(pm, boite(L + 1.2, 1.3, 1.2), [cx, 0.65, cz], [0, ry, 0]);
			for (let k = -L / 2 + 1; k < L / 2; k += 2.6) {const c = Math.cos(ry), s = Math.sin(ry); l.add(pm, boite(1.3, 1.2, 1.2), [cx + k * c, 1.9, cz - k * s], [0, ry, 0]);}
		}
		// tourelle d'angle (porte, torche)
		l.add(matJeu("ter-porte", bois2("porte-t", "#4a2a18", 5), [1.5, 3]), panneauOgive(2.6, 3.6, 1.5), [-C + 5.2, 0, -C + 2.62], [0, 0.78, 0]);
		return l.fusion();
	}, []);
	const sol = matJeu("ter-sol", dalles2("terrasse", ["#5e6278", "#686c84", "#555a70", "#72768e"], "#1e2030", 4, 1024, 0.3, 0.1), 9, {rug: 0.85, relief: 1.2});
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={boite(2 * C, 0.2, 2 * C)} material={sol} position={[0, -0.1, 0]} receiveShadow />
			<Tour p={[-C + 2, 0, -C + 2]} r={4.2} h={15} pierreM={pierreBleue()} ardoise={PAL.ardoiseNuit} t={t} drapeau="#2a3a9a" fenetres="#ffcf70" />
			<Torche p={[-C + 7.2, 5.2, -C + 3.2]} ry={0.78} t={t} i={40} portee={26} ombre allume={L(-C + 7.2, -C + 3.2)} />
			<Torche p={[C - 0.7, 2.8, -6]} ry={-Math.PI / 2} t={t} g={3} i={18} portee={18} allume={L(C - 0.7, -6)} />
			{/* contrebas : collines, forêt sombre, village éteint, château de l'académie, ciel */}
			<Collines centre={[0, -18, 0]} r0={ville ? 180 : 40} r1={600} haut={30} seed={7} couleurs={collines} lueur={lueur} />
			{ville ? <VilleBasse t={t} lum={L} flash={flash} /> : <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -18, 0]}><circleGeometry args={[45, 32]} /><meshStandardMaterial color="#2a5a3c" roughness={1} /></mesh>}
			<ChateauNuit p={[34, -2, -210]} ry={-0.2} s={1.0} t={t} allume={L(34, -210)} fenetre={fenetre} />
			<ChateauNuit p={[50, -2, 230]} ry={Math.PI + 0.25} s={1.0} t={t} />
			<Lune p={[-55, 62, -240]} d={42} />
			<Lune p={[120, 80, 220]} d={40} />
			<CielEtoile centre={[0, 0, 0]} r={420} n={170} t={t} />
		</group>
	);
};
export const ECL_TERRASSE: Partial<Eclairage4Props> = {
	amb: "nuit", ciel: [[0, "#040c48"], [0.5, "#0e2890"], [0.85, "#1e40c0"], [1, "#2a50d0"]], brume: ["#2a3ca0", 260, 900], hemi: ["#7a84d8", "#1a2050", 0.5],
	soleil: {c: "#b8c4ff", i: 2.0, dir: [-10, 16, 12], ombre: 30},
};

// ---------------------------------------------------------------- cour de l'académie
export const COUR = {O: [7000, 0, 0] as V3, ZF: -30};
export const CourAcademie: React.FC<{t: number}> = ({t}) => {
	const {ZF} = COUR;
	const lots = useMemo(() => {
		const pm = pierreBleue(), sombre = matUni("#0a0a14", 1), l = new Lot();
		const W = 64, HF = 30;
		// façade : porte en ogive (échancrure), trous de vitraux et de rosace remplis plus bas
		l.add(pm, murPerce(W, HF, 3, [{x: 0, y: 0, w: 7.5, h: 8, k: 1.5}]), [0, 0, ZF]);
		l.add(pm, cadreOgive(7.5, 8, 1.5, 1.2, 3.6), [0, 0, ZF + 0.3]);
		// pignon triangulaire + toit d'ardoise derrière
		const pig = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, 14)]);
		l.add(pm, new THREE.ExtrudeGeometry(pig, {depth: 3, bevelEnabled: false}), [0, HF, ZF - 1.5]);
		// contreforts
		for (const x of [-26, -14, 14, 26]) {l.box(pm, [x, 11, ZF + 2.2], [2.2, 22, 2.6]); l.box(pm, [x, 23.5, ZF + 1.4], [1.8, 3, 1.6], [0.5, 0, 0]);}
		// corniche, bandeau entre les deux rangées de vitraux
		l.box(pm, [0, HF + 0.4, ZF + 1.6], [W + 1, 0.8, 0.8]); l.box(pm, [0, 12, ZF + 1.7], [W, 0.6, 0.6]);
		// perron
		for (let k = 0; k < 3; k++) l.box(pm, [0, 0.25 + k * 0.5, ZF + 5.5 - k * 1.2], [16 - k * 2, 0.5 + k * 1.0, 2.4 + k * 2.4].map((v, i) => (i === 1 ? 0.5 * (k + 1) : v)) as V3);
		l.add(sombre, panneauOgive(7.5, 8, 1.5), [0, 0, ZF - 0.8]);
		l.add(matJeu("cour-porte", bois2("porte-cour", "#4a2614", 6), [2, 4]), panneauOgive(7, 7.9, 1.5), [0, 0, ZF - 0.6]);
		// ailes latérales à arcades (fond sombre, fenêtres allumées à l'étage)
		for (const c of [-1, 1]) {
			const x = c * 36;
			l.add(pm, murPerce(56, 16, 2, [-18, -9, 0, 9, 18].map((z) => ({x: z, y: 0.5, w: 5, h: 5, k: 1.5}))), [x, 0, -2], [0, c * Math.PI / 2, 0]);
			l.add(sombre, boite(1, 9, 50), [x + c * 1.2, 4.5, -2]);
			l.box(pm, [x + c * 6, 8, -2], [12, 16, 56]);
			l.add(matUni("#28305a", 0.7), boite(14, 1, 58), [x + c * 6, 18, -2], [0, 0, c * 0.45]);
		}
		// mur d'enceinte derrière la caméra, avec porche
		l.add(pm, murPerce(76, 6.5, 2.5, [{x: 0, y: 0, w: 6, h: 3.2, k: 1.5}]), [0, 0, 32]);
		for (let k = -37; k < 38; k += 2.6) l.box(pm, [k, 7.2, 32], [1.3, 1.4, 2.5]);
		return l.fusion();
	}, []);
	const sol = matJeu("cour-sol", dalles2("cour", ["#5e6278", "#6a6e86", "#545870", "#787c94"], "#1c1e2c", 4, 1024, 0.3, 0.1), 10, {rug: 0.8, relief: 1.2});
	const toit = matJeu("cour-toit", ardoises("cour", PAL.ardoiseNuit), [4, 3], {rug: 0.6});
	const xs = [-25.5, -21.5, -17.5, -10.5, -7, 7, 10.5, 17.5, 21.5, 25.5];
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={boite(90, 0.2, 80)} material={sol} position={[0, -0.1, 0]} receiveShadow />
			<mesh material={toit} position={[0, 30, COUR.ZF - 14]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[46, 16, 4, 1, true]} /></mesh>
			{/* rosace et vitraux allumés */}
			<Rosace4 p={[0, 21, COUR.ZF + 1.58]} d={14} force={1.05} cadre={matUni("#8a8ea6", 0.8)} />
			{[-1, 1].map((c) => <group key={c} position={[c * 14, 0, COUR.ZF + 1.56]}><mesh geometry={panneauOgive(3.6, 5, 1.5)} material={matJeu("cour-porte", bois2("porte-cour", "#4a2614", 6), [2, 4])} /><mesh geometry={cadreOgive(3.6, 5, 1.5, 0.6, 0.8)} material={pierreBleue()} position={[0, 0, 0.2]} castShadow /></group>)}
			{xs.map((x, i) => [2.4, 14].map((y, j) => <group key={`${x}${y}`}>
				<Vitrail p={[x, y, COUR.ZF + 1.56]} w={2.8} h={j ? 8 : 7} cle={`cour${i}${j}`} force={1.15} />
			</group>))}
			{/* lumière des vitraux sur le parvis */}
			<Faisceau de={[0, 16, COUR.ZF + 3]} vers={[0, 0, COUR.ZF + 16]} c="#ffcf80" i={500} angle={30} portee={45} />
			<Point p={[0, 4.5, COUR.ZF + 3]} c="#ffb060" i={60} portee={18} />
			{[-1, 1].map((c) => <Torche key={c} p={[c * 5.4, 5.2, COUR.ZF + 1.6]} t={t} g={c} i={40} portee={22} ombre={c > 0} />)}
			{/* tours d'angle */}
			{[-1, 1].map((c) => <Tour key={`t2${c}`} p={[c * 19, 0, COUR.ZF - 16]} r={4.5} h={48} pierreM={pierreBleue()} ardoise={PAL.ardoiseNuit} t={t} fenetres="#ffcf70" drapeau="#e8c020" />)}
			{[-1, 1].map((c) => <Tour key={c} p={[c * 31, 0, COUR.ZF + 1]} r={5.5} h={40} pierreM={pierreBleue()} ardoise={PAL.ardoiseNuit} t={t} drapeau={c < 0 ? "#2a3a9a" : "#9a1a22"} fenetres="#ffcf70" />)}
			<Tour p={[0, 0, COUR.ZF - 20]} r={5} h={58} pierreM={pierreBleue()} ardoise={PAL.ardoiseNuit} t={t} fenetres="#ffcf70" cristal="#38e0ff" />
			{/* fenêtres allumées des ailes */}
			{[-1, 1].map((c) => [-20, -10, 0, 10, 20].map((z) => <mesh key={`${c}${z}`} geometry={panneauOgive(2, 3, 1.5)} material={matLumi("#ffcf70", 1.5)} position={[c * 35, 9.5, z - 2]} rotation={[0, -c * Math.PI / 2, 0]} />))}
			{[-1, 1].map((c) => <Banniere4 key={c} p={[c * 10.5, 28, COUR.ZF + 1.8]} c="#23348c" sym="cle" w={3} h={8} t={t} />)}
			{/* réverbères le long de l'allée */}
			{[-1, 1].map((c) => [-14, 2, 18].map((z, i) => <Reverbere key={`${c}${z}`} p={[c * 9, 0, z]} t={t} i={380} portee={13} ombre={i < 2} />))}
			{/* lointain */}
			<MaisonsNuit rangees={[[42, 0, 9], [54, 5, 9]]} s={1.5} />
			{[-1, 1].map((c) => <Tour key={`e${c}`} p={[c * 38, 0, 32]} r={3.6} h={20} pierreM={pierreBleue()} ardoise={PAL.ardoiseNuit} t={t} fenetres="#ffcf70" drapeau="#2a3a9a" />)}
			<Collines centre={[0, -2, 0]} r0={70} r1={600} haut={40} seed={9} couleurs={["#2f8a4a", "#3a9a52", "#287a40"]} lueur="#0a3a1c" />
			<ChateauNuit p={[-120, -2, -160]} ry={0.4} s={1.2} t={t} />
			<Lune p={[90, 110, -240]} d={44} />
			<Lune p={[-80, 90, 260]} d={40} />
			<CielEtoile centre={[0, 0, 0]} r={420} n={160} t={t} />
		</group>
	);
};
export const ECL_COUR: Partial<Eclairage4Props> = {
	amb: "nuit", ciel: [[0, "#040c48"], [0.5, "#0e2890"], [0.85, "#1e40c0"], [1, "#2a50d0"]], brume: ["#1a2c90", 120, 600], hemi: ["#9a96e0", "#30305e", 0.8],
	// la cour est plus claire et plus grise que la terrasse (façade lavande éclairée) ; expo modérée : au-delà, blond et peau blanchissent
	etal: {expo: 1.15, sat: -0.05},
	soleil: {c: "#b8b8ff", i: 1.5, dir: [12, 18, 14], ombre: 40},
};
