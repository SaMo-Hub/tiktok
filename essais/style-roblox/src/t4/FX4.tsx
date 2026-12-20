// Effets du style t4 (15/12/2026) : volumes stylisés à facettes, aplats de 2-3 teintes, émissifs (halo par le bloom),
// jamais de particules floues. Chaque effet éclaire la scène (pointLight de sa couleur). `age` = secondes depuis le début
// de l'effet, `dur` = durée totale (l'effet retombe sur ses dernières 0,35 s).
import React, {useMemo} from "react";
import * as THREE from "three";
import {alea} from "./Tex4";
import {halo} from "./Tex4";
import {V3, lumi} from "./Decor4";

const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const mats = new Map<string, THREE.Material>();
/** Matière à facettes émissive (reste éclairée : les arêtes se lisent). */
export const emi = (c: string, force = 1.4, plat = true) => {
	const k = `${c}-${force}-${plat}`;
	let m = mats.get(k);
	if (!m) {m = new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: force, roughness: 0.6, flatShading: plat}); mats.set(k, m);}
	return m;
};
const matNoir = new THREE.MeshBasicMaterial({color: "#040207"});
const GEO = {
	cone5: (() => {const g = new THREE.ConeGeometry(1, 1, 5, 1); g.translate(0, 0.5, 0); return g;})(),
	cone4: (() => {const g = new THREE.ConeGeometry(1, 1, 4, 1); g.translate(0, 0.5, 0); return g;})(),
	cone6: (() => {const g = new THREE.ConeGeometry(1, 1, 6, 1); g.translate(0, 0.5, 0); return g;})(),
	cyl5: new THREE.CylinderGeometry(1, 1, 1, 5, 1),
	ico: new THREE.IcosahedronGeometry(1, 0),
	ico1: new THREE.IcosahedronGeometry(1, 1),
	boite: new THREE.BoxGeometry(1, 1, 1),
	octa: new THREE.OctahedronGeometry(1, 0),
	anneau: new THREE.RingGeometry(0.93, 1, 56),
	amande: (() => {
		const s = new THREE.Shape(); s.moveTo(-1, 0); s.quadraticCurveTo(0, 0.95, 1, 0); s.quadraticCurveTo(0, -0.75, -1, 0);
		return new THREE.ShapeGeometry(s, 10);
	})(),
	disque: new THREE.CircleGeometry(1, 24),
};
/** Avancement d'un effet : monte en 0,2 s (avec léger dépassement), tient, retombe sur les 0,35 dernières secondes. */
export const crois = (age: number, dur: number) => {
	if (age < 0 || age > dur) return 0;
	const a = cl(age / 0.22, 0, 1), up = a < 1 ? 1 - Math.pow(1 - a, 3) + Math.sin(a * Math.PI) * 0.12 : 1;
	const down = cl((dur - age) / 0.35, 0, 1);
	return up * down * down * (3 - 2 * down);
};
const Lum: React.FC<{p: V3; c: string; i: number; d?: number}> = ({p, c, i, d = 44}) => <pointLight position={p} color={c} intensity={i} distance={d} decay={1.6} />;

// ---------------------------------------------------------------- feu
/** Langue de flamme arrondie à pointe courbée (tour de révolution à 7 pans, base large), dégradé jaune → orange → rouge par sommet, facettes alternées. */
const langueGeo = (() => {
	const c = new Map<string, THREE.BufferGeometry>();
	return (chaud: number, courbe: number) => {
		const cle = `${chaud}-${courbe}`; let g = c.get(cle);
		if (!g) {
			const N = 10, pts: THREE.Vector2[] = [];
			for (let i = 0; i <= N; i++) {const y = i / N; pts.push(new THREE.Vector2(Math.max(0.002, Math.pow(1 - y, 0.8) * (0.3 + 0.7 * Math.sin(Math.min(1, y * 2.4) * Math.PI / 2))), y));}
			g = new THREE.LatheGeometry(pts, 7);
			const p = g.getAttribute("position"), col = new Float32Array(p.count * 3);
			const stops: [number, number[]][] = [[0, [1.6, 1.25, 0.45]], [0.14 + chaud * 0.12, [1.3, 0.68, 0.08]], [0.52 + chaud * 0.1, [1.1, 0.26, 0.04]], [1, [0.85, 0.06, 0.03]]];
			for (let i = 0; i < p.count; i++) {
				const y = p.getY(i), seg = Math.floor(i / (N + 1)), f = seg % 2 ? 0.86 : 1.0;
				let k = 0; while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
				const u = cl((y - stops[k][0]) / (stops[k + 1][0] - stops[k][0]), 0, 1);
				for (let q = 0; q < 3; q++) col[i * 3 + q] = (stops[k][1][q] + (stops[k + 1][1][q] - stops[k][1][q]) * u) * f;
				p.setX(i, p.getX(i) + courbe * y * y * 0.9);
			}
			g.setAttribute("color", new THREE.BufferAttribute(col, 3));
			c.set(cle, g);
		}
		return g;
	};
})();
const matFeu = new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, color: new THREE.Color(1, 1, 1)});
/** Colonne de feu en nappes épaisses superposées : jupe évasée, corps orange, cœur jaune-blanc, flammèches détachées. Teinte la scène (3 lumières orange). */
export const Feu: React.FC<{p: V3; age: number; dur?: number; h?: number; r?: number; t: number; lumiere?: number; seed?: number}> = ({p, age, dur = 2, h = 12, r = 1.4, t, lumiere = 60, seed = 1}) => {
	const k = crois(age, dur);
	const langues = useMemo(() => {
		const a = alea(seed * 91), out: {x: number; z: number; h: number; w: number; lean: number; ry: number; bend: number; g: number; chaud: number; wisp?: boolean}[] = [];
		const ring = (n: number, rr: number, hh: number, w: number, lean: number, chaud: number) => {for (let i = 0; i < n; i++) {const th = (i / n) * Math.PI * 2 + a() * 0.6; out.push({x: Math.cos(th) * rr, z: Math.sin(th) * rr, h: hh * (0.8 + a() * 0.3), w: w * (0.85 + a() * 0.3), lean: lean * (0.7 + a() * 0.6), ry: -th + Math.PI / 2, bend: (a() - 0.5) * 1.1, g: a() * 9, chaud});}};
		ring(9, 0.95, 0.42, 1.25, 0.95, 0);           // jupe : base large qui s'évase
		ring(9, 0.6, 0.78, 1.0, 0.16, 0.2);           // corps
		ring(6, 0.28, 0.98, 0.78, 0.08, 0.6);         // cœur chaud
		out.push({x: 0, z: 0, h: 1.12, w: 0.5, lean: 0, ry: 0, bend: 0.3, g: 3, chaud: 1});
		for (let i = 0; i < 7; i++) out.push({x: (a() - 0.5) * 1.6, z: (a() - 0.5) * 1.6, h: 0.16 + a() * 0.1, w: 0.2 + a() * 0.12, lean: 0, ry: a() * 6, bend: (a() - 0.5) * 1.2, g: a() * 9, chaud: 0, wisp: true});
		return out;
	}, [seed]);
	if (k <= 0.001) return null;
	return (
		<group position={p}>
			{langues.map((q, i) => {
				const sw = Math.sin(t * 8 + q.g) * 0.08, fl = 1 + Math.sin(t * 13 + q.g * 2) * 0.07;
				const wy = q.wisp ? (0.85 + ((t * 0.9 + q.g) % 1.4)) * h : 0;
				const lx = Math.cos(q.ry - Math.PI / 2) * q.lean, lz = -Math.sin(q.ry - Math.PI / 2) * q.lean;
				return <mesh key={i} geometry={langueGeo(q.chaud, q.bend)} material={matFeu} position={[q.x * r, wy, q.z * r]} rotation={[lz * 0.5 + sw, q.ry, -lx * 0.5 - sw]}
					scale={[q.w * r, q.h * h * k * fl * (q.wisp ? 1 : 1), q.w * r]} />;
			})}
			<mesh geometry={GEO.ico} material={lumi("#ffc070", 1.2)} position={[0, 0.5, 0]} scale={[r * 0.7, r * 0.3 * k, r * 0.7]} />
			<Lum p={[0, 2.5, 0]} c="#ff8a30" i={lumiere * k} d={55} />
			<Lum p={[0, h * 0.5 * k, 0]} c="#ff7a20" i={lumiere * 0.8 * k} d={60} />
			<Lum p={[0, h * 0.95 * k, 0]} c="#ff9a40" i={lumiere * 0.5 * k} d={60} />
		</group>
	);
};

// ---------------------------------------------------------------- glace
export const Glace: React.FC<{p: V3; age: number; dur?: number; n?: number; taille?: number; seed?: number; lumiere?: number}> = ({p, age, dur = 2, n = 20, taille = 4, seed = 2, lumiere = 55}) => {
	const k = crois(age, dur);
	const pointes = useMemo(() => {
		const a = alea(seed * 53);
		return Array.from({length: n}, (_, i) => {
			const th = (i / n) * Math.PI * 2 * 1.618 + a(), inc = 0.15 + a() * 0.85;       // inclinaison depuis la verticale
			const d = new THREE.Vector3(Math.sin(inc) * Math.cos(th), Math.cos(inc), Math.sin(inc) * Math.sin(th)).normalize();
			const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
			return {q, l: (0.5 + a() * 0.7) * (1.2 - inc * 0.5), w: 0.18 + a() * 0.16, c: ["#e6f6ff", "#9fd8ff", "#cfeeff", "#6cb8ff"][i % 4]};
		});
	}, [n, seed]);
	if (k <= 0.001) return null;
	return (
		<group position={p}>
			{pointes.map((q, i) => <mesh key={i} geometry={GEO.cone4} material={emi(q.c, 0.9)} quaternion={q.q} scale={[q.w * taille, q.l * taille * k, q.w * taille]} />)}
			<mesh geometry={GEO.octa} material={lumi("#ffffff", 2.4)} scale={0.5 * taille * 0.3 * k} />
			<Lum p={[0, taille * 0.5, 0]} c="#7ac8ff" i={lumiere * k} />
		</group>
	);
};

// ---------------------------------------------------------------- foudre
const Seg: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
	const d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return <mesh geometry={GEO.cyl5} material={m} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} scale={[r, l, r]} />;
};
const eclair = (a: () => number, de: THREE.Vector3, vers: THREE.Vector3, n: number, jit: number) => {
	const pts = [de.clone()];
	for (let i = 1; i < n; i++) pts.push(de.clone().lerp(vers, i / n).add(new THREE.Vector3((a() - 0.5) * jit, (a() - 0.5) * jit, (a() - 0.5) * jit)));
	pts.push(vers.clone());
	return pts;
};
/** Éclairs : tubes fins à cœur blanc et gaine violette, ramifiés, points d'impact lumineux, halo ; renouvelés ~12 fois par seconde. */
export const Eclairs: React.FC<{p: V3; age: number; dur?: number; t: number; n?: number; longueur?: number; lumiere?: number}> = ({p, age, dur = 2, t, n = 6, longueur = 10, lumiere = 70}) => {
	const k = crois(age, dur), graine = Math.floor(t * 12);
	const bolts = useMemo(() => {
		const a = alea(graine * 977 + 11), out: {pts: THREE.Vector3[]; fin: boolean}[] = [];
		for (let i = 0; i < n; i++) {
			const th = (i / n) * Math.PI * 2 + a(), up = 0.1 + a() * 0.9, d = new THREE.Vector3(Math.cos(th), up, Math.sin(th)).normalize().multiplyScalar(longueur * (0.6 + a() * 0.6) * k);
			const pts = eclair(a, new THREE.Vector3(), d, 9, longueur * 0.15);
			out.push({pts, fin: true});
			for (let b = 0; b < 3; b++) if (a() < 0.75) {const m = pts[2 + Math.floor(a() * 5)], e = m.clone().add(new THREE.Vector3((a() - 0.5) * longueur * 0.7, (a() - 0.4) * longueur * 0.45, (a() - 0.5) * longueur * 0.7)); out.push({pts: eclair(a, m, e, 4, longueur * 0.09), fin: false});}
		}
		return out;
	}, [graine, n, longueur, k]);
	if (k <= 0.001) return null;
	return (
		<group position={p}>
			{bolts.map(({pts, fin}, i) => <React.Fragment key={i}>
				{pts.slice(1).map((b, j) => <React.Fragment key={j}><Seg a={pts[j]} b={b} r={fin ? 0.1 : 0.06} m={lumi("#9a55ff", 2.0)} /><Seg a={pts[j]} b={b} r={fin ? 0.036 : 0.022} m={lumi("#ffffff", 3.2)} /></React.Fragment>)}
				{fin && <mesh geometry={GEO.ico1} material={lumi("#ffd0ff", 3)} position={pts[pts.length - 1]} scale={0.32} />}
			</React.Fragment>)}
			<mesh geometry={GEO.ico1} material={lumi("#ff9adf", 2.4)} scale={0.8 * k} />
			<mesh geometry={GEO.ico1} material={lumi("#ffffff", 3.2)} scale={0.4 * k} />
			<sprite scale={[longueur * 0.8, longueur * 0.8, 1]}><spriteMaterial map={halo()} color="#9a55ff" transparent opacity={0.45 * k} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
			<Lum p={[0, longueur * 0.3, 0]} c="#9a55ff" i={lumiere * k * (0.8 + 0.2 * Math.sin(t * 40))} />
		</group>
	);
};


// ---------------------------------------------------------------- étoile, anneau, débris, poussière, étincelles
export const Etoile4: React.FC<{p: V3; s?: number; t: number; couleur?: string}> = ({p, s = 1, t, couleur = "#ffd93b"}) => (
	<group position={p} rotation={[0, 0, t * 1.4]} scale={s * (1 + Math.sin(t * 9) * 0.06)}>
		<mesh geometry={GEO.octa} material={lumi(couleur, 2.4)} scale={[1.2, 0.2, 0.2]} />
		<mesh geometry={GEO.octa} material={lumi(couleur, 2.4)} scale={[0.2, 1.2, 0.2]} />
		<mesh geometry={GEO.ico} material={lumi("#ffffff", 3.2)} scale={0.28} />
		<sprite scale={[3.2, 3.2, 1]}><spriteMaterial map={halo()} color={couleur} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
	</group>
);
/** Anneau d'impact blanc qui s'élargit (au sol par défaut). */
export const AnneauImpact: React.FC<{p: V3; age: number; rayon?: number; dur?: number; vertical?: boolean; couleur?: string}> = ({p, age, rayon = 12, dur = 0.7, vertical, couleur = "#ffffff"}) => {
	if (age < 0 || age > dur) return null;
	const u = age / dur, r = rayon * (1 - Math.pow(1 - u, 3)), f = 1 - u;
	return <mesh geometry={GEO.anneau} position={p} rotation={[vertical ? 0 : -Math.PI / 2, 0, 0]} scale={r}>
		<meshBasicMaterial color={new THREE.Color(couleur).multiplyScalar(2.4 * f)} transparent opacity={f} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
	</mesh>;
};
/** Blocs de pierre projetés depuis `p`, avec gravité. */
export const Debris: React.FC<{p: V3; age: number; n?: number; vitesse?: number; seed?: number; dur?: number; taille?: number}> = ({p, age, n = 14, vitesse = 16, seed = 3, dur = 1.8, taille = 0.5}) => {
	const bl = useMemo(() => {
		const a = alea(seed * 31);
		return Array.from({length: n}, () => {const th = a() * Math.PI * 2, up = 0.5 + a() * 0.9, sp = vitesse * (0.4 + a() * 0.7);
			return {v: new THREE.Vector3(Math.cos(th) * sp * 0.6, up * sp * 0.8, Math.sin(th) * sp * 0.6), s: taille * (0.5 + a() * 1.3), r: [a() * 6, a() * 6, a() * 6], c: ["#8d8798", "#6f6a7c", "#a29bb0", "#5c5768"][Math.floor(a() * 4)]};});
	}, [n, vitesse, seed, taille]);
	if (age < 0 || age > dur) return null;
	const fin = cl((dur - age) / 0.3, 0, 1);
	return <group position={p}>{bl.map((b, i) => {
		const y = b.v.y * age - 9.5 * age * age, py = Math.max(y, -p[1] + b.s * 0.5);
		return <mesh key={i} geometry={GEO.boite} material={new THREE.MeshStandardMaterial({color: b.c, roughness: 0.95, flatShading: true})} position={[b.v.x * age, py, b.v.z * age]}
			rotation={[b.r[0] + age * 5, b.r[1] + age * 4, b.r[2]]} scale={b.s * fin} castShadow />;
	})}</group>;
};
/** Boules de poussière beiges (low-poly) qui enflent et montent. */
export const Poussiere: React.FC<{p: V3; age: number; n?: number; rayon?: number; seed?: number; dur?: number; taille?: number}> = ({p, age, n = 10, rayon = 5, seed = 4, dur = 2, taille = 1.4}) => {
	const bs = useMemo(() => {const a = alea(seed * 17); return Array.from({length: n}, () => {const th = a() * Math.PI * 2; return {th, d: 0.4 + a() * 0.7, s: 0.6 + a() * 0.8, c: ["#c9b99a", "#b5a584", "#d8cbb0"][Math.floor(a() * 3)]};});}, [n, seed]);
	if (age < 0 || age > dur) return null;
	const u = age / dur, e = 1 - Math.pow(1 - u, 2);
	return <group position={p}>{bs.map((b, i) => <mesh key={i} geometry={GEO.ico1} material={emi(b.c, 0.12)} position={[Math.cos(b.th) * rayon * b.d * e, taille * b.s * 0.5 + e * 1.2, Math.sin(b.th) * rayon * b.d * e]}
		rotation={[i, i * 2, 0]} scale={taille * b.s * (0.3 + e * 0.9) * (1 - u * u * 0.9)} />)}</group>;
};
/** Étincelles allongées qui retombent. */
export const Etincelles: React.FC<{p: V3; age: number; n?: number; seed?: number; dur?: number; vitesse?: number; couleur?: string; zone?: number}> = ({p, age, n = 30, seed = 5, dur = 2.4, vitesse = 9, couleur = "#ffd23a", zone = 6}) => {
	const es = useMemo(() => {const a = alea(seed * 7); return Array.from({length: n}, () => {const th = a() * Math.PI * 2, sp = vitesse * (0.3 + a()); return {x: (a() - 0.5) * zone, z: (a() - 0.5) * zone, v: new THREE.Vector3(Math.cos(th) * sp * 0.4, 4 + a() * sp * 0.8, Math.sin(th) * sp * 0.4), l: 0.35 + a() * 0.55};});}, [n, seed, vitesse, zone]);
	if (age < 0 || age > dur) return null;
	const fin = cl((dur - age) / 0.4, 0, 1);
	return <group position={p}>{es.map((e, i) => {
		const pos = new THREE.Vector3(e.x + e.v.x * age, e.v.y * age - 6 * age * age, e.z + e.v.z * age);
		const vel = new THREE.Vector3(e.v.x, e.v.y - 12 * age, e.v.z).normalize();
		return <mesh key={i} geometry={GEO.octa} material={lumi(couleur, 2.4)} position={pos} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vel)} scale={[0.07 * fin, e.l * fin, 0.07 * fin]} />;
	})}</group>;
};

// ---------------------------------------------------------------- flamme noire
/** Langue pleine (même profil que le feu), sans couleur : sert à la flamme noire. */
export const langueNoire = (() => {
	const c = new Map<number, THREE.BufferGeometry>();
	return (courbe: number) => {
		const key = Math.round(courbe * 10); let g = c.get(key);
		if (!g) {
			const N = 10, pts: THREE.Vector2[] = [];
			for (let i = 0; i <= N; i++) {const y = i / N; pts.push(new THREE.Vector2(Math.max(0.002, Math.pow(1 - y, 0.8) * (0.3 + 0.7 * Math.sin(Math.min(1, y * 2.4) * Math.PI / 2))), y));}
			g = new THREE.LatheGeometry(pts, 8);
			const p = g.getAttribute("position");
			for (let i = 0; i < p.count; i++) {const y = p.getY(i); p.setX(i, p.getX(i) + courbe * y * y * 0.9);}
			c.set(key, g);
		}
		return g;
	};
})();
export const matRim = new THREE.MeshBasicMaterial({color: new THREE.Color("#9a55ff").multiplyScalar(2.4), side: THREE.BackSide, toneMapped: false});
/** Flamme noire : volume noir plein fait de plusieurs langues épaisses superposées, bord violet lumineux épais (coque en faces arrière), lumière violette projetée. */
export const FlammeNoire: React.FC<{p: V3; h?: number; r?: number; t: number; k?: number; n?: number; lumiere?: number; seed?: number; yeux?: boolean}> = ({p, h = 4, r = 1, t, k = 1, n = 11, lumiere = 40, seed = 6, yeux}) => {
	const lg = useMemo(() => {
		const a = alea(seed * 13);
		return Array.from({length: n}, (_, i) => {const th = (i / n) * Math.PI * 2 + a() * 0.5, d = i === 0 ? 0 : r * (0.25 + a() * 0.6); return {x: Math.cos(th) * d, z: Math.sin(th) * d, h: (i === 0 ? 1 : 0.5 + a() * 0.45) * h, w: (i === 0 ? 1.5 : 1.0 + a() * 0.5) * r, g: a() * 9, th, ry: a() * 6, bend: (a() - 0.5) * 1.2};});
	}, [n, r, h, seed]);
	if (k <= 0.001) return null;
	return (
		<group position={p}>
			{lg.map((q, i) => {
				const sw = Math.sin(t * 6 + q.g) * 0.07, fl = 1 + Math.sin(t * 11 + q.g * 2) * 0.06, g = langueNoire(q.bend);
				return <group key={i} position={[q.x, 0, q.z]} rotation={[sw + Math.sin(q.th) * 0.08, q.ry, -sw + Math.cos(q.th) * 0.08]} scale={[q.w * k, q.h * k * fl, q.w * k]}>
					<mesh geometry={g} material={matNoir} />
					<mesh geometry={g} scale={[1.24, 1.07, 1.24]} material={matRim} />
				</group>;
			})}
			{yeux && [-1, 1].map((c) => <mesh key={c} geometry={GEO.amande} material={lumi("#ffffff", 3)} position={[c * r * 0.45, h * 0.62 * k, r * 0.85]} rotation={[0, 0, c * -0.35]} scale={[r * 0.38 * k, r * 0.25 * k, 1]} />)}
			<Lum p={[0, h * 0.5 * k, r * 1.5]} c="#8a4dff" i={lumiere * k} d={50} />
			<Lum p={[0, h * 0.15 * k, -r]} c="#c05aff" i={lumiere * 0.5 * k} d={40} />
		</group>
	);
};
/** Yeux ambrés posés dans la masse d'une flamme (face visible vers +z). */
export const YeuxFlamme: React.FC<{p: V3; r: number; h: number; age: number; n?: number; seed?: number}> = ({p, r, h, age, n = 12, seed = 5}) => {
	const a = alea(seed * 7);
	return <group position={p}>{Array.from({length: n}, (_, i) => {
		const x = (a() - 0.5) * r * 1.5, y = h * (0.12 + a() * 0.6), s = (0.5 + a() * 1.1) * r * 0.2, t0 = a() * 1.2, o = cl((age - t0) / 0.3, 0, 1), inc = (a() - 0.5) * 0.5;
		if (o <= 0) return null;
		return <group key={i} position={[x, y, r * 0.9]} rotation={[0, 0, inc]} scale={[s, s * o, 1]}><mesh geometry={GEO.amande} material={lumi("#ff9a10", 1.9)} scale={[1.6, 1.2, 1]} /><mesh geometry={GEO.disque} material={matNoir} position={[0, 0.05, 0.01]} scale={[0.34, 0.34, 1]} /></group>;
	})}</group>;
};

/** Petite flamme noire en volume (bougies rallumées) : langue noire pleine, coque violette, cœur violet lumineux, halo. */
export const FlammeN4: React.FC<{p: V3; s?: number; t: number; g?: number}> = ({p, s = 1, t, g = 0}) => {
	const k = 1 + Math.sin(t * 9 + g * 2.1) * 0.09, sw = Math.sin(t * 6 + g) * 0.06, geo = langueNoire(0.35);
	return (
		<group position={p} scale={[s, s * k, s]} rotation={[sw, 0, -sw]}>
			<mesh geometry={geo} material={matNoir} scale={[0.17, 0.62, 0.17]} />
			<mesh geometry={geo} material={matRim} scale={[0.215, 0.67, 0.215]} />
			<mesh geometry={GEO.ico1} material={lumi("#b070ff", 2.6)} position={[0, 0.07, 0]} scale={[0.05, 0.07, 0.05]} />
			<sprite scale={[1.7, 1.7, 1]} position={[0, 0.25, 0]}><spriteMaterial map={halo()} color="#8a4dff" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
		</group>
	);
};

// ---------------------------------------------------------------- le vide
/** Yeux ambrés (amandes lumineuses à pupille ronde) qui s'ouvrent autour de `centre`, regardant vers lui. `age` = secondes depuis le début. */
export const Yeux: React.FC<{centre: V3; age: number; n?: number; rmin?: number; rmax?: number; hmax?: number; seed?: number; etale?: number; couleur?: string}> = ({centre, age, n = 36, rmin = 7, rmax = 22, hmax = 12, seed = 7, etale = 1.8, couleur = "#ff9a10"}) => {
	const ys = useMemo(() => {
		const a = alea(seed * 29);
		return Array.from({length: n}, (_, i) => {const th = a() * Math.PI * 2, d = rmin + a() * (rmax - rmin), y = 0.8 + Math.pow(a(), 1.6) * hmax;
			return {p: new THREE.Vector3(centre[0] + Math.cos(th) * d, centre[1] + y, centre[2] + Math.sin(th) * d), s: 0.5 + Math.pow(a(), 2) * 2.2, t0: i * 0.08 + a() * 0.05, inc: (a() - 0.5) * 0.5};
		});
	}, [n, rmin, rmax, hmax, seed, centre[0], centre[1], centre[2], etale]);
	return <>{ys.map((e, i) => {
		const o = cl((age - e.t0) / 0.3, 0, 1), ouv = 1, pop = 1 + 2.70158 * Math.pow(o - 1, 3) + 1.70158 * Math.pow(o - 1, 2);
		if (o <= 0) return null;
		const reg = new THREE.Object3D(); reg.position.copy(e.p); reg.lookAt(centre[0], centre[1] + 3, centre[2]);
		const bl = (age + i * 0.37) % 4.2 < 0.12 ? 0.1 : 1;
		return <group key={i} position={e.p} quaternion={reg.quaternion} rotation-z={e.inc}>
			<group scale={[e.s * pop, e.s * pop * ouv * bl, 1]}>
				<mesh geometry={GEO.amande} material={lumi(couleur, 1.9)} scale={[1.6, 1.2, 1]} />
				<mesh geometry={GEO.disque} material={matNoir} position={[0, 0.05, 0.01]} scale={[0.34, 0.34 * 1, 1]} />
			</group>
		</group>;
	})}</>;
};
/** Anneaux concentriques violets qui s'élargissent sur le sol du vide. */
export const AnneauxVide: React.FC<{p: V3; t: number; n?: number; rmax?: number; vitesse?: number}> = ({p, t, n = 7, rmax = 40, vitesse = 3.2}) => (
	<group position={p} rotation={[-Math.PI / 2, 0, 0]}>
		{Array.from({length: n}, (_, i) => {
			const u = ((t * vitesse + i * (rmax / n)) % rmax) / rmax, r = 1.5 + u * (rmax - 1.5), f = Math.pow(1 - u, 1.4);
			return <mesh key={i} geometry={GEO.anneau} scale={[r, r, 1]} position={[0, 0, 0.02 + i * 0.001]}>
				<meshBasicMaterial color={new THREE.Color("#8a4dff").multiplyScalar(2.6 * f)} toneMapped={false} blending={THREE.AdditiveBlending} transparent depthWrite={false} />
			</mesh>;
		})}
	</group>
);
/** Étoiles fines à quatre branches (ciel nocturne, vide). */
export const Etoiles: React.FC<{p: V3; n?: number; r?: number; seed?: number; t?: number}> = ({p, n = 40, r = 120, seed = 9, t = 0}) => {
	const es = useMemo(() => {const a = alea(seed); return Array.from({length: n}, () => {const th = a() * Math.PI * 2, ph = 0.1 + a() * 1.2; return {x: Math.cos(th) * Math.cos(ph) * r, y: Math.sin(ph) * r, z: Math.sin(th) * Math.cos(ph) * r, s: 0.4 + a() * 0.8, g: a() * 9};});}, [n, r, seed]);
	return <group position={p}>{es.map((e, i) => <mesh key={i} geometry={GEO.octa} material={lumi("#d8ccff", 2)} position={[e.x, e.y, e.z]} scale={[e.s * (1 + Math.sin(t * 3 + e.g) * 0.3), 0.07, 0.07]} />)}</group>;
};
