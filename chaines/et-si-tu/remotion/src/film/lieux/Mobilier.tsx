// MOBILIER DES LIEUX DE LA MAISON (15/12/2026) — lits, berceau, bureau, armoire, commode, canapé, fauteuil, télé, buffet, console,
// et le fatras de la cave. Tout est à l'échelle (personnage 3,1) ; chaque meuble a son origine au sol, face vers +z.
import React from "react";
import * as THREE from "three";
import {mat} from "../../moteur/Perso";
import {matT} from "../../moteur/Lieux";
import {plusClair, plusFonce, rnd, toile} from "../../moteur/Textures";
import {B, C, Livres, Lueur, Mug, R, S, Sol, Tex, V3, Vase, affiche, rad} from "./Outils";

// ---------------------------------------------------------------- textures d'objets
export const devoir = (i: number) => toile(`devoir-${i}`, 256, 340, (g) => {
	g.fillStyle = "#fffef6"; g.fillRect(0, 0, 256, 340);
	g.strokeStyle = "#9fc4ea"; g.lineWidth = 1.5; for (let y = 60; y < 330; y += 18) {g.beginPath(); g.moveTo(8, y); g.lineTo(248, y); g.stroke();}
	g.strokeStyle = "#e8737a"; g.beginPath(); g.moveTo(34, 0); g.lineTo(34, 340); g.stroke();
	g.fillStyle = "#2f3a8a"; g.font = `900 24px Outfit, Arial Black, sans-serif`; g.fillText(["MATHS", "FRANÇAIS", "HISTOIRE", "SCIENCES"][i % 4], 44, 36);
	g.strokeStyle = "#2f3a8a"; g.lineWidth = 2.5;
	for (let l = 0; l < 10; l++) {g.beginPath(); let x = 44; g.moveTo(x, 78 + l * 18); while (x < 230 - rnd(l, i) * 70) {x += 8; g.lineTo(x, 78 + l * 18 + Math.sin(x * 0.7 + l) * 3.5);} g.stroke();}
	g.strokeStyle = "#e8343a"; g.lineWidth = 5; g.beginPath(); g.ellipse(208, 38, 36, 24, -0.2, 0, 7); g.stroke();
	g.fillStyle = "#e8343a"; g.font = `900 30px Outfit, Arial Black, sans-serif`; g.fillText(["4/20", "7/20", "5/20", "6/20"][i % 4], 182, 48);
});
export const ecranPC = () => toile("ecran-pc", 320, 200, (g) => {
	g.fillStyle = "#0e1a3a"; g.fillRect(0, 0, 320, 200); g.fillStyle = "#1f3a7a"; g.fillRect(0, 0, 320, 18);
	["#ff5d5d", "#ffd23a", "#4fd05a"].forEach((c, i) => {g.fillStyle = c; g.beginPath(); g.arc(12 + i * 16, 9, 4, 0, 7); g.fill();});
	for (let l = 0; l < 9; l++) {g.fillStyle = ["#7fd0ff", "#ffd23a", "#7bd24a", "#ff8fb1"][l % 4]; g.fillRect(20 + (l % 3) * 18, 34 + l * 17, 60 + rnd(l, 5) * 150, 8);}
});
export const ecranTV = () => toile("ecran-tv", 480, 270, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 270); d.addColorStop(0, "#4fb3ff"); d.addColorStop(1, "#bfe8ff"); g.fillStyle = d; g.fillRect(0, 0, 480, 270);
	g.fillStyle = "#6cc56a"; g.beginPath(); g.ellipse(240, 300, 340, 110, 0, 0, 7); g.fill(); g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(390, 70, 36, 0, 7); g.fill();
	g.fillStyle = "#e8343a"; g.fillRect(0, 222, 480, 48); g.fillStyle = "#fff"; g.font = `900 34px Outfit, Arial Black, sans-serif`; g.fillText("EN DIRECT", 22, 258);
	g.fillStyle = "#ffe0c2"; g.beginPath(); g.arc(180, 120, 34, 0, 7); g.fill(); g.fillStyle = "#3f6fd0"; g.fillRect(140, 154, 80, 70); g.fillStyle = "#2a2238"; g.beginPath(); g.arc(180, 108, 34, Math.PI, 0); g.fill();
	for (let y = 0; y < 270; y += 4) {g.fillStyle = "rgba(0,0,40,0.07)"; g.fillRect(0, y, 480, 1);}
});
const miroirT = () => toile("miroir-armoire", 128, 400, (g) => {
	const d = g.createLinearGradient(0, 0, 128, 400); d.addColorStop(0, "#e4f4ff"); d.addColorStop(0.5, "#a9d8f2"); d.addColorStop(1, "#d8eefc"); g.fillStyle = d; g.fillRect(0, 0, 128, 400);
	g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(20, 0); g.lineTo(60, 0); g.lineTo(0, 150); g.lineTo(0, 100); g.fill(); g.beginPath(); g.moveTo(80, 0); g.lineTo(100, 0); g.lineTo(0, 300); g.lineTo(0, 270); g.fill();
});

// ---------------------------------------------------------------- lits
/** Lit à lattes et matelas (dessus à 1,0). Tête côté −z. `L` 3,6 à 3,8, `w` 1,9 à 2,3. */
export const Lit: React.FC<{p: V3; ry?: number; w?: number; L?: number; c: string; bois?: string; peluche?: boolean; tete?: number}> = ({p, ry = 0, w = 1.8, L = 3.4, c, bois = "#8a5a34", peluche, tete = 2.0}) => (
	<group position={p} rotation={[0, rad(ry), 0]}>
		<R p={[0, 0.25, 0]} s={[w, 0.5, L]} c={bois} a={0.08} /><R p={[0, 0.63, 0]} s={[w - 0.14, 0.34, L - 0.16]} c="#fdfbf4" a={0.12} r={0.9} />
		<R p={[0, tete / 2, -L / 2 + 0.1]} s={[w + 0.2, tete, 0.2]} c={bois} a={0.08} /><R p={[0, tete + 0.08, -L / 2 + 0.1]} s={[w + 0.28, 0.16, 0.26]} c={plusFonce(bois, 0.9)} a={0.06} />
		<R p={[0, 0.45, L / 2 - 0.08]} s={[w + 0.2, 0.9, 0.16]} c={bois} a={0.06} />
		<R p={[0, 0.93, L * 0.14]} s={[w - 0.04, 0.3, L * 0.66]} c={c} a={0.14} r={0.95} />
		{[0.15, 0.5, 0.85].map((t) => <B key={t} p={[0, 1.09, -L * 0.19 + L * 0.66 * t]} s={[w - 0.1, 0.02, 0.12]} c={plusClair(c, 1.35)} ombre={false} />)}
		<R p={[0, 0.98, -L * 0.2]} s={[w - 0.1, 0.28, 0.42]} c="#ffffff" a={0.12} r={0.9} />
		{[-1, 1].map((k) => <R key={k} p={[k * w * 0.24, 1.0, -L / 2 + 0.55]} s={[w * 0.42, 0.26, 0.56]} c={k > 0 ? "#fff4dc" : "#ffffff"} a={0.12} r={0.95} rot={[0, k * 0.08, 0]} />)}
		{peluche && <group position={[-w * 0.2, 0.95, -L / 2 + 1.1]} scale={0.55}><S p={[0, 0.4, 0]} r={0.45} c="#c8855a" s={[1, 1.1, 0.9]} /><S p={[0, 1.0, 0.05]} r={0.36} c="#c8855a" /><S p={[-0.25, 1.3, 0]} r={0.13} c="#c8855a" /><S p={[0.25, 1.3, 0]} r={0.13} c="#c8855a" /></group>}
	</group>
);
/** Berceau (3,2 × 1,9, matelas à 1,0, barreaux, mobile d'étoiles au-dessus). */
export const Berceau: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.9, 0.58, 0.9]}>
	<R p={[0, 0.85, 0]} s={[1.8, 0.3, 3.0]} c="#fdfbf4" a={0.1} />
	{[-1, 1].map((a) => [-1, 1].map((b) => <C key={`${a}${b}`} p={[a * 0.95, 1.4, b * 1.6]} r={0.1} h={2.8} c="#ffffff" n={8} />))}
	{[-1, 1].map((a) => <group key={a}>{[1.15, 2.6].map((y) => <B key={y} p={[a * 0.95, y, 0]} s={[0.1, 0.14, 3.3]} c="#ffffff" />)}
		{Array.from({length: 11}, (_, i) => <C key={i} p={[a * 0.95, 1.9, -1.4 + i * 0.28]} r={0.04} h={1.4} c="#ffffff" n={6} />)}</group>)}
	<R p={[0, 1.5, -1.62]} s={[2.0, 2.5, 0.14]} c="#ffffff" a={0.07} /><R p={[0, 1.2, 1.62]} s={[2.0, 1.8, 0.14]} c="#ffffff" a={0.07} />
	<S p={[0, 2.2, -1.5]} r={0.3} c="#ffd23a" s={[1, 1, 0.1]} />
	<R p={[0, 1.08, 0.3]} s={[1.6, 0.22, 1.9]} c="#4fb3ff" a={0.1} r={0.95} />{[0.1, 0.5].map((t) => <B key={t} p={[0, 1.2, -0.5 + t * 2]} s={[1.5, 0.02, 0.16]} c="#ffffff" ombre={false} />)}
	<S p={[0, 1.1, -1.0]} r={0.4} c="#ffe0c2" s={[1, 0.8, 1]} />
	{/* le mobile : un bras courbe, quatre figures suspendues */}
	<C p={[-0.95, 3.9, -1.6]} r={0.05} h={2.2} c="#d9b44a" n={6} rot={[0, 0, 0]} /><C p={[-0.3, 4.95, -1.6]} r={0.05} h={1.5} c="#d9b44a" n={6} rot={[0, 0, Math.PI / 2]} />
	{[[-0.2, "#ffd23a"], [0.3, "#ff8fb1"], [0.8, "#7fd0ff"]].map(([x, c], i) => <group key={i} position={[(x as number) - 0.2, 0, -1.6]}><C p={[0, 4.55, 0]} r={0.012} h={0.8} c="#ffffff" n={4} /><S p={[0, 4.1, 0]} r={0.26} c={c as string} s={[1, 1, 0.5]} /></group>)}
</group>);

// ---------------------------------------------------------------- bureau, chaise
export const LampeBureau: React.FC<{p: V3; ry?: number; allumee?: boolean}> = ({p, ry = 0, allumee = true}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={0.6}>
	<C p={[0, 0.07, 0]} r={0.38} rb={0.42} h={0.14} c="#e8343a" n={16} /><C p={[0, 0.55, 0]} r={0.05} h={0.9} c="#2a2a30" rot={[0, 0, 0.18]} n={6} />
	<C p={[0.18, 1.1, 0]} r={0.05} h={0.8} c="#2a2a30" rot={[0, 0, -0.9]} n={6} /><C p={[0.6, 1.2, 0]} r={0.12} rb={0.4} h={0.55} c="#e8343a" rot={[0, 0, -2.0]} n={16} />
	<Lueur p={[0.78, 0.95, 0]} r={0.2} c="#fff2a8" e={2} />{allumee && <pointLight color="#ffe3a0" intensity={14} distance={9} decay={1.6} position={[0.9, 0.7, 0.2]} />}
</group>);
export const Chaise: React.FC<{p: V3; ry?: number; c?: string; bois?: string}> = ({p, ry = 0, c = "#4fb3ff", bois = "#8a5a34"}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<R p={[0, 0.66, 0]} s={[1.3, 0.18, 1.3]} c={c} a={0.07} />
	{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <C key={i} p={[a * 0.52, 0.33, b * 0.52]} r={0.06} h={0.66} c={bois} n={6} />)}
	<R p={[0, 1.2, -0.6]} s={[1.3, 0.9, 0.12]} c={c} a={0.05} rot={[-0.06, 0, 0]} />{[-0.5, 0.5].map((x) => <C key={x} p={[x, 0.98, -0.58]} r={0.06} h={0.7} c={bois} n={6} />)}
</group>);
/** Bureau (plateau à 1,45, 4,2 × 1,9) : tiroirs, plateau et accessoires selon `genre`. */
export const Bureau: React.FC<{p: V3; ry?: number; genre?: "ado" | "enfant"; c?: string}> = ({p, ry = 0, genre = "ado", c = "#c99b68"}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<group scale={[1, 0.862, 1]}>
	<R p={[0, 1.36, 0]} s={[4.2, 0.18, 1.9]} c={c} a={0.05} r={0.6} />
	<B p={[-1.95, 0.68, 0]} s={[0.16, 1.36, 1.7]} c={plusFonce(c, 0.85)} /><B p={[0, 0.9, -0.82]} s={[3.6, 0.9, 0.08]} c={plusFonce(c, 0.8)} />
	<R p={[1.45, 0.68, 0]} s={[1.3, 1.36, 1.7]} c={plusFonce(c, 0.9)} a={0.05} />
	{[0.25, 0.68, 1.1].map((y) => <group key={y}><R p={[1.45, y, 0.88]} s={[1.14, 0.38, 0.05]} c={c} a={0.03} /><B p={[1.45, y, 0.94]} s={[0.4, 0.07, 0.06]} c="#d9b44a" ombre={false} /></group>)}
	</group>
	<group position={[0, 1.25, 0]} scale={0.75}><group position={[0, -1.45, 0]}>
	{genre === "ado" ? (<>
		{/* devoirs étalés, cahier ouvert, trousse, livres, ordinateur, lampe, mug de crayons */}
		{[[-1.2, 0.1, 0.25, 0], [-0.55, 0.2, -0.35, 1], [0.1, 0.55, 0.15, 2]].map(([x, z, a, i], k) => <group key={k} position={[x as number, 1.47 + k * 0.012, z as number]} rotation={[0, a as number, 0]}><B p={[0, 0, 0]} s={[1.05, 0.02, 1.4]} c="#fffef6" ombre={false} /><Tex p={[0, 0.013, 0]} l={1.05} h={1.4} tex={devoir(i as number)} cle={`devoir-${i}`} rot={[-90, 0, 0]} /></group>)}
		<R p={[-0.45, 1.5, 0.45]} s={[1.0, 0.07, 0.55]} c="#7b61e8" a={0.03} rot={[0, 0.2, 0]} /><C p={[-0.2, 1.58, 0.55]} r={0.025} h={0.6} c="#ffd23a" n={5} rot={[Math.PI / 2, 0, 0.5]} />
		<R p={[0.9, 1.56, 0.5]} s={[0.95, 0.24, 0.36]} c="#2fb7a6" a={0.1} /><B p={[0.9, 1.69, 0.5]} s={[0.8, 0.02, 0.03]} c="#ffffff" ombre={false} />
		<Livres p={[-1.55, 1.45, -0.45]} n={5} k={3} rot={10} />
		<group position={[0.55, 1.45, -0.35]} rotation={[0, -0.15, 0]}><R p={[0, 0.04, 0.3]} s={[1.5, 0.07, 1.0]} c="#c9ccd6" a={0.03} /><B p={[0, 0.06, 0.6]} s={[1.3, 0.02, 0.3]} c="#9aa0ae" ombre={false} />
			<group position={[0, 0.07, -0.18]} rotation={[-0.25, 0, 0]}><R p={[0, 0.5, 0]} s={[1.5, 1.0, 0.06]} c="#c9ccd6" a={0.03} /><Tex p={[0, 0.5, 0.04]} l={1.36} h={0.86} tex={ecranPC()} cle="ecran-pc" emis={0.9} /></group></group>
		<LampeBureau p={[-1.7, 1.45, -0.55]} ry={-30} /><group position={[1.5, 1.45, -0.5]}><Mug p={[0, 0, 0]} c="#ffd23a" />{[-0.05, 0.06, 0.02].map((x, i) => <C key={i} p={[x, 0.55, i * 0.03]} r={0.02} h={0.55} c={["#e8343a", "#3f6fd0", "#2fb7a6"][i]} n={5} rot={[0.1 * (i - 1), 0, 0.15 * (i - 1)]} />)}</group>
		<B p={[1.9, 1.55, 0.5]} s={[0.35, 0.02, 0.35]} c="#ffd23a" ombre={false} rot={[0, 0.3, 0]} />
	</>) : (<>
		{[[-1.2, 0.2, 0.2], [-0.4, 0.4, -0.3]].map(([x, z, a], k) => <B key={k} p={[x, 1.47 + k * 0.01, z]} s={[1.1, 0.02, 1.4]} c={["#fff6c8", "#ffe3ec"][k]} rot={[0, a, 0]} ombre={false} />)}
		{["#e8343a", "#4fb3ff", "#ffd23a", "#2fb7a6", "#ff8fb1"].map((c, i) => <C key={i} p={[0.4 + i * 0.14, 1.5, 0.3 + (i % 2) * 0.1]} r={0.03} h={0.5} c={c} n={5} rot={[Math.PI / 2, 0, 0.3 + i * 0.5]} />)}
		{[[1.0, "#ff5d6c"], [1.35, "#ffd23a"], [1.2, "#4fb3ff"]].map(([x, c], i) => <R key={i} p={[x as number - 0.2, 1.6 + (i === 2 ? 0.22 : 0), 0.6 - (i === 1 ? 0.2 : 0)]} s={[0.4, 0.4, 0.4]} c={c as string} a={0.05} rot={[0, i, 0]} />)}
		<LampeBureau p={[-1.7, 1.45, -0.55]} ry={-30} />
	</>)}
	</group></group>
</group>);

// ---------------------------------------------------------------- rangements
/** Armoire à deux portes (porte droite à miroir), corniche, poignées, pied. Largeur `w`, haute de 4,5. */
export const Armoire: React.FC<{p: V3; ry?: number; w?: number; c?: string; miroir?: boolean}> = ({p, ry = 0, w = 4.4, c = "#b9783e", miroir = true}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.86, 0.74, 0.9]}>
	<R p={[0, 2.2, 0]} s={[w, 4.1, 1.8]} c={c} a={0.06} r={0.7} /><R p={[0, 4.35, 0.05]} s={[w + 0.3, 0.3, 1.95]} c={plusFonce(c, 0.88)} a={0.05} /><B p={[0, 0.12, 0.05]} s={[w + 0.1, 0.24, 1.85]} c={plusFonce(c, 0.7)} />
	{[-1, 1].map((k) => <group key={k}><R p={[k * (w / 4), 2.2, 0.92]} s={[w / 2 - 0.08, 3.7, 0.1]} c={plusClair(c, 1.05)} a={0.04} r={0.65} />
		{miroir && k > 0 ? <Tex p={[k * (w / 4), 2.3, 0.985]} l={w / 2 - 0.5} h={3.1} tex={miroirT()} cle="miroir-armoire" emis={0.35} /> : <R p={[k * (w / 4), 2.2, 0.99]} s={[w / 2 - 0.55, 3.2, 0.04]} c={plusFonce(c, 0.93)} a={0.02} />}
		<B p={[k * 0.22, 2.1, 1.0]} s={[0.08, 0.7, 0.1]} c="#d9b44a" r={0.3} /></group>)}
	<B p={[0, 2.2, 0.93]} s={[0.04, 3.7, 0.08]} c="#1c1b22" ombre={false} />
	<R p={[-w / 4, 4.75, 0]} s={[1.6, 0.7, 1.2]} c="#c9a06a" a={0.08} /><R p={[w / 4 - 0.2, 4.8, 0.1]} s={[1.9, 0.8, 1.1]} c="#e8343a" a={0.12} />
</group>);
/** Commode à six tiroirs (3,6 × 2,2), plateau garni. */
export const Commode: React.FC<{p: V3; ry?: number; c?: string; l?: number}> = ({p, ry = 0, c = "#c99b68", l = 3.6}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.9, 0.68, 0.9]}>
	<R p={[0, 1.05, 0]} s={[l, 2.1, 1.6]} c={c} a={0.06} r={0.65} /><R p={[0, 2.15, 0]} s={[l + 0.2, 0.14, 1.75]} c={plusFonce(c, 0.88)} a={0.04} />
	{[0, 1, 2].map((r) => [-1, 1].map((k) => <group key={`${r}${k}`}><R p={[k * l * 0.25, 0.4 + r * 0.62, 0.82]} s={[l / 2 - 0.12, 0.52, 0.06]} c={plusClair(c, 1.06)} a={0.03} /><S p={[k * l * 0.25, 0.4 + r * 0.62, 0.9]} r={0.07} c="#d9b44a" rug={0.3} /></group>))}
	{[-1, 1].map((k) => <B key={k} p={[k * (l / 2 - 0.15), 0.08, 0.7]} s={[0.25, 0.16, 0.25]} c={plusFonce(c, 0.7)} />)}
</group>);
/** Bibliothèque haute : montants, 4 niveaux, livres serrés, objets (trophée, globe, plantes, boîtes). */
export const Biblio: React.FC<{p: V3; ry?: number; l?: number; hh?: number; c?: string; k?: number}> = ({p, ry = 0, l = 4.4, hh: hauteur = 4, c = "#a8703c", k = 0}) => { const hh = Math.min(hauteur, 4); return (<group position={p} rotation={[0, rad(ry), 0]}>
	<B p={[0, hh / 2, -0.55]} s={[l, hh, 0.1]} c={plusFonce(c, 0.85)} />{[-1, 1].map((s) => <R key={s} p={[s * (l / 2 - 0.08), hh / 2, 0]} s={[0.16, hh, 1.2]} c={c} a={0.04} />)}
	{[0, 1, 2, 3, 4].map((n) => <R key={n} p={[0, 0.12 + n * (hh - 0.2) / 4, 0]} s={[l, 0.16, 1.2]} c={c} a={0.04} />)}
	{[0, 1, 2, 3].map((n) => {const y = 0.2 + n * (hh - 0.2) / 4, esp = (hh - 0.2) / 4; let x = -l / 2 + 0.3;
		const lignes: React.ReactNode[] = []; let i = 0;
		while (x < l / 2 - 0.5) {
			const e = 0.22 + rnd(i + n * 20, k) * 0.2, hl = esp * (0.55 + rnd(i + n * 20, k + 1) * 0.3);
			if (n === 3 && x > l / 2 - 1.5) {lignes.push(<group key={i} position={[x + 0.4, y, 0]}><C p={[0, 0.5, 0]} r={0.3} rb={0.36} h={1.0} c="#d9b44a" n={8} rug={0.3} /><S p={[0, 1.2, 0]} r={0.28} c="#ffd23a" rug={0.3} /></group>); break;}
			if (n === 1 && i === 7) {lignes.push(<group key={i} position={[x + 0.45, y, 0]}><S p={[0, 0.8, 0]} r={0.55} c="#4fb3ff" rug={0.4} /><C p={[0, 0.2, 0]} r={0.25} rb={0.35} h={0.4} c="#5a3a22" n={10} /></group>); x += 1.2; i++; continue;}
			lignes.push(<R key={i} p={[x + e / 2, y + hl / 2 + 0.02, 0]} s={[e, hl, 0.85]} c={["#e8473c", "#4fb3ff", "#ffd23a", "#7b61e8", "#2fb5a0", "#ff9a3c", "#ff8fb1", "#3a4a8a", "#58b84a"][(i * 5 + n * 3 + k) % 9]} a={0.03} rot={[0, 0, i % 7 === 6 ? 0.18 : 0]} />);
			x += e + 0.02; i++;
		}
		return <group key={n}>{lignes}</group>;})}
</group>); };
export const Console: React.FC<{p: V3; ry?: number; l?: number; c?: string}> = ({p, ry = 0, l = 3.2, c = "#6a4426"}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[1, 0.83, 1]}>
	<R p={[0, 1.4, 0]} s={[l, 0.14, 1.1]} c={c} a={0.04} r={0.5} /><R p={[0, 0.55, 0]} s={[l - 0.4, 0.1, 0.9]} c={c} a={0.03} />
	{[-1, 1].map((a) => [-1, 1].map((b) => <C key={`${a}${b}`} p={[a * (l / 2 - 0.2), 0.7, b * 0.4]} r={0.07} rb={0.05} h={1.4} c={c} n={6} />))}
	<R p={[0, 1.18, 0.5]} s={[l - 0.8, 0.28, 0.06]} c={plusFonce(c, 0.9)} a={0.02} />
</group>);
export const Miroir: React.FC<{p: V3; ry?: number; r?: number}> = ({p, ry = 0, r = 1.0}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<C p={[0, 0, 0.08]} r={r + 0.16} h={0.14} c="#d9b44a" rot={[Math.PI / 2, 0, 0]} n={40} rug={0.3} />
	<mesh position={[0, 0, 0.16]} material={matT("miroir-rond", miroirT(), 0.2, 0.35)}><circleGeometry args={[r, 40]} /></mesh>
</group>);

// ---------------------------------------------------------------- salon
/** Canapé (assise à 0,7, accoudoirs à 1,1, dossier à 1,5, 4,2 de large), coussins, plaid. */
export const Canape: React.FC<{p: V3; ry?: number; w?: number; c?: string; plaid?: string}> = ({p, ry = 0, w = 4.2, c = "#2f9aa8", plaid = "#ff8a1f"}) => {
	const cw = (w - 1.0) / 3;
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<R p={[0, 0.2, 0]} s={[w, 0.4, 2.2]} c={plusFonce(c, 0.8)} a={0.1} />
		{[-1, 0, 1].map((i) => <R key={i} p={[i * cw, 0.5, 0.2]} s={[cw - 0.04, 0.4, 1.6]} c={c} a={0.14} r={0.95} />)}
		<R p={[0, 0.85, -0.85]} s={[w, 1.4, 0.5]} c={plusFonce(c, 0.9)} a={0.15} r={0.95} />
		{[-1, 0, 1].map((i) => <R key={i} p={[i * cw, 1.0, -0.5]} s={[cw - 0.06, 0.8, 0.4]} c={c} a={0.16} r={0.95} rot={[-0.14, 0, 0]} />)}
		{[-1, 1].map((k) => <R key={k} p={[k * (w / 2 - 0.25), 0.55, 0.05]} s={[0.5, 1.1, 2.2]} c={plusFonce(c, 0.88)} a={0.18} r={0.95} />)}
		<R p={[w / 2 - 0.25, 1.15, 0.1]} s={[0.6, 0.08, 1.3]} c={plaid} a={0.04} rot={[0, 0, 0.1]} />
		{[[-w / 2 + 1.0, "#ffd23a", 8], [-w / 2 + 1.6, "#ff8fb1", -10], [0.3, "#ffffff", 6], [w / 2 - 1.3, "#7b61e8", -6]].map(([x, cc, a], i) => <R key={i} p={[x as number, 0.95, 0.1]} s={[0.7, 0.7, 0.25]} c={cc as string} a={0.12} r={0.95} rot={[-0.35, (a as number) * 0.02, (a as number) * 0.012]} />)}
	</group>);
};
export const Fauteuil: React.FC<{p: V3; ry?: number; c?: string}> = ({p, ry = 0, c = "#e8743a"}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<R p={[0, 0.2, 0]} s={[2.2, 0.4, 2.0]} c={plusFonce(c, 0.8)} a={0.1} /><R p={[0, 0.5, 0.1]} s={[1.5, 0.4, 1.5]} c={c} a={0.14} r={0.95} />
	<R p={[0, 0.85, -0.82]} s={[2.2, 1.4, 0.45]} c={plusFonce(c, 0.9)} a={0.16} r={0.95} /><R p={[0, 1.0, -0.5]} s={[1.5, 0.8, 0.35]} c={c} a={0.16} rot={[-0.15, 0, 0]} />
	{[-1, 1].map((k) => <R key={k} p={[k * 0.95, 0.55, 0.0]} s={[0.4, 1.1, 2.0]} c={plusFonce(c, 0.88)} a={0.16} />)}
	<R p={[0.2, 0.95, 0.15]} s={[0.7, 0.6, 0.25]} c="#ffd23a" a={0.12} rot={[-0.3, 0.2, 0.2]} />
</group>);
export const TableBasse: React.FC<{p: V3; ry?: number; c?: string}> = ({p, ry = 0, c = "#c99b68"}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.9, 0.62, 0.9]}>
	<R p={[0, 0.9, 0]} s={[3.6, 0.16, 2.0]} c={c} a={0.05} r={0.5} /><R p={[0, 0.35, 0]} s={[3.2, 0.1, 1.6]} c={plusFonce(c, 0.85)} a={0.03} />
	{[-1, 1].map((a) => [-1, 1].map((b) => <C key={`${a}${b}`} p={[a * 1.6, 0.45, b * 0.85]} r={0.07} h={0.9} c={plusFonce(c, 0.7)} n={6} />))}
	{/* sur la table : télécommande, magazine, bol de chips, mug, plante */}
	<R p={[-1.1, 1.0, 0.3]} s={[0.9, 0.05, 1.1]} c="#ff5d8f" a={0.02} rot={[0, 0.3, 0]} /><R p={[-1.0, 1.04, 0.2]} s={[0.8, 0.04, 1.0]} c="#fffef6" a={0.02} rot={[0, 0.35, 0]} />
	<R p={[0.1, 1.07, -0.5]} s={[0.22, 0.07, 0.8]} c="#2a2a30" a={0.03} rot={[0, 0.8, 0]} />{[0, 1, 2].map((i) => <B key={i} p={[0.05 + i * 0.05, 1.12, -0.5 + i * 0.1]} s={[0.05, 0.02, 0.05]} c={["#e8343a", "#4fd05a", "#ffd23a"][i]} ombre={false} />)}
	<C p={[0.9, 1.08, 0.3]} r={0.5} rb={0.3} h={0.28} c="#ffffff" n={16} /><S p={[0.9, 1.25, 0.3]} r={0.38} c="#ffd56a" s={[1, 0.4, 1]} />
	<Mug p={[1.3, 0.98, -0.5]} c="#4fb3ff" /><Mug p={[-0.3, 0.98, -0.6]} c="#ffd23a" />
</group>);
/** Meuble de télévision (face vers +z) : meuble à étagères, télé de 3,3 de large, console, barre de son, plantes. */
export const MeubleTV: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.76, 0.7, 0.8]}>
	<R p={[0, 0.75, 0]} s={[5.0, 1.5, 1.5]} c="#6a4426" a={0.05} r={0.55} />
	{[-1.5, 0, 1.5].map((x, i) => <B key={x} p={[x, 0.75, 0.76]} s={[1.4, 1.1, 0.04]} c={i === 1 ? "#1c1b22" : "#8a5a34"} ombre={false} />)}
	<B p={[0, 0.75, 0.78]} s={[1.3, 0.9, 0.04]} c="#2a2a30" ombre={false} />{[-0.5, 0, 0.5].map((x) => <B key={x} p={[x, 0.75, 0.81]} s={[0.1, 0.04, 0.03]} c="#4fd05a" e={1} ombre={false} />)}
	<R p={[0, 1.58, 0]} s={[5.2, 0.12, 1.6]} c="#5a3a22" a={0.03} />
	<R p={[0, 2.6, -0.1]} s={[3.4, 1.95, 0.2]} c="#1c1b22" a={0.06} /><Tex p={[0, 2.6, 0.015]} l={3.2} h={1.8} tex={ecranTV()} cle="ecran-tv" emis={0.95} />
	<C p={[0, 1.8, -0.1]} r={0.3} rb={0.5} h={0.4} c="#2a2a30" n={8} /><R p={[0, 1.72, 0.45]} s={[2.4, 0.18, 0.4]} c="#2a2a30" a={0.07} />
	<group position={[-2.1, 1.64, 0.1]}><C p={[0, 0.4, 0]} r={0.35} rb={0.27} h={0.8} c="#ffd23a" n={12} /><S p={[0, 1.3, 0]} r={0.6} c="#4fae4a" s={[1, 1.1, 1]} /></group>
	<R p={[2.1, 1.82, 0.1]} s={[0.7, 0.45, 0.5]} c="#7b61e8" a={0.08} />
</group>);
export const Buffet: React.FC<{p: V3; ry?: number; c?: string}> = ({p, ry = 0, c = "#8a5a34"}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.85, 0.7, 0.85]}>
	<R p={[0, 1.0, 0]} s={[5.2, 2.0, 1.6]} c={c} a={0.05} r={0.6} /><R p={[0, 2.06, 0]} s={[5.4, 0.14, 1.75]} c={plusFonce(c, 0.8)} a={0.04} />
	{[-1.7, 0, 1.7].map((x, i) => <group key={x}><R p={[x, 1.0, 0.82]} s={[1.6, 1.7, 0.06]} c={plusClair(c, 1.06)} a={0.03} /><B p={[x, 1.0, 0.86]} s={[1.2, 1.3, 0.03]} c={i === 1 ? "#bfe2f7" : plusFonce(c, 0.92)} r={0.2} ombre={false} /><S p={[x + 0.55, 1.0, 0.92]} r={0.07} c="#d9b44a" rug={0.3} /></group>)}
	{[-2.4, 2.4].map((x) => <B key={x} p={[x, 0.08, 0.7]} s={[0.3, 0.16, 0.3]} c="#3a2a1e" />)}
</group>);
export const Lampadaire: React.FC<{p: V3; c?: string}> = ({p, c = "#ffe3a0"}) => (<group position={p} scale={0.68}>
	<C p={[0, 0.08, 0]} r={0.55} h={0.16} c="#2a2a30" n={16} /><C p={[0, 2.6, 0]} r={0.06} h={5.2} c="#2a2a30" n={8} rug={0.3} />
	<C p={[0, 5.3, 0]} r={0.55} rb={0.85} h={1.2} c={c} n={20} e={0.5} rug={0.6} /><Lueur p={[0, 5.0, 0]} r={0.35} c="#fff6c8" e={2} />
	<pointLight color="#ffd9a0" intensity={34} distance={16} decay={1.5} position={[0, 4.9, 0.2]} />
</group>);
export const Plante2: React.FC<{p: V3; s?: number; pot?: string}> = ({p, s = 1, pot = "#d9735a"}) => (<group position={p} scale={s * 0.45}>
	<C p={[0, 0.7, 0]} r={0.8} rb={0.55} h={1.4} c={pot} n={14} /><C p={[0, 1.42, 0]} r={0.85} h={0.12} c={plusFonce(pot, 0.85)} n={14} />
	<C p={[0, 2.4, 0]} r={0.07} rb={0.12} h={2.2} c="#6a4a2a" n={6} />
	{[[0, 3.9, 0, 1.0], [0.9, 3.4, 0.3, 0.8], [-0.9, 3.5, -0.2, 0.85], [0.2, 4.7, -0.1, 0.7], [-0.6, 4.2, 0.6, 0.6], [0.7, 4.3, -0.5, 0.6], [0, 3.0, 0.8, 0.55]].map(([x, y, z, r], i) => <S key={i} p={[x, y, z]} r={r} c={["#3f9f3a", "#2f8f36", "#4db045"][i % 3]} s={[1, 0.8, 1]} />)}
</group>);

// ---------------------------------------------------------------- couloir : porte-manteau, meuble à chaussures
export const PorteManteau: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={[p[0], p[1] - 1.0, p[2]]} rotation={[0, rad(ry), 0]}>
	<R p={[0, 3.6, 0.05]} s={[4.2, 0.5, 0.12]} c="#8a5a34" a={0.04} />
	{[-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => <group key={x}><C p={[x, 3.6, 0.25]} r={0.07} h={0.4} c="#d9b44a" rot={[Math.PI / 2, 0, 0]} n={8} rug={0.3} /><S p={[x, 3.6, 0.46]} r={0.1} c="#d9b44a" rug={0.3} />
		<group position={[x, 3.5, 0.5]}>{i === 0 && <><R p={[0, -1.1, 0]} s={[0.95, 2.1, 0.35]} c="#3f6fd0" a={0.12} /><R p={[0, -1.9, 0.0]} s={[0.55, 0.5, 0.3]} c="#2a4a9a" a={0.1} /></>}
			{i === 1 && <><R p={[0, -0.9, 0]} s={[0.9, 1.7, 0.35]} c="#ff8a1f" a={0.12} /><R p={[0, -0.05, 0.12]} s={[0.7, 0.3, 0.3]} c="#e86f0a" a={0.1} /></>}
			{i === 3 && <><R p={[0, -1.0, 0]} s={[0.8, 1.9, 0.3]} c="#d94f8a" a={0.12} /></>}
			{i === 4 && <><R p={[0.1, -0.8, 0.1]} s={[0.9, 1.1, 0.5]} c="#58b84a" a={0.2} /><C p={[0.1, -0.2, 0.1]} r={0.03} h={0.5} c="#2a2a30" rot={[0, 0, 0.3]} n={5} /></>}</group></group>)}
</group>);
export const MeubleChaussures: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[1, 0.72, 1]}>
	<R p={[0, 0.85, 0]} s={[3.4, 1.7, 1.0]} c="#c99b68" a={0.04} />
	{[0.4, 1.0, 1.55].map((y, i) => <B key={y} p={[0, y, 0.45]} s={[3.1, 0.06, 0.1]} c="#8a5a34" ombre={false} />)}
	{[-1.1, -0.4, 0.35, 1.05].map((x, i) => <group key={x} position={[x, 0.08, 0.55]} rotation={[0, (i - 1.5) * 0.12, 0]}><R p={[0, 0.1, 0]} s={[0.4, 0.14, 0.85]} c="#f4f1ea" a={0.05} /><R p={[0, 0.27, -0.08]} s={[0.36, 0.26, 0.6]} c={["#e8343a", "#3f6fd0", "#2fb7a6", "#ffd23a"][i]} a={0.09} /></group>)}
	<R p={[0, 1.78, 0]} s={[3.5, 0.1, 1.1]} c="#a87a46" a={0.03} />
</group>);

// ---------------------------------------------------------------- la cave
/** Étagère métallique couverte de bocaux (4 niveaux). */
export const EtagereBocaux: React.FC<{p: V3; l?: number; ry?: number}> = ({p, l = 6, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[1, 0.78, 1]}>
	{[-1, 1].map((k) => <B key={k} p={[k * (l / 2 - 0.06), 2.5, 0]} s={[0.12, 5.0, 1.3]} c="#4a5160" />)}
	{[0, 1, 2, 3].map((n) => {
		const y = 0.2 + n * 1.25, jars = Math.floor(l / 0.75);
		return (<group key={n}><B p={[0, y, 0]} s={[l, 0.12, 1.3]} c="#a87a46" r={0.9} /><B p={[0, y + 0.07, 0.62]} s={[l, 0.04, 0.06]} c="#4a5160" ombre={false} />
			{Array.from({length: jars}, (_, i) => {
				const x = -l / 2 + 0.6 + i * ((l - 1.2) / (jars - 1)), cc = ["#c8283a", "#7aa83a", "#f0a81c", "#6a2a6a", "#ff9a4a", "#d94f8a"][(i * 2 + n * 3) % 6], hj = 0.7 + rnd(i + n * 9, 2) * 0.35;
				if (rnd(i + n * 9, 7) < 0.1) return null;
				return (<group key={i} position={[x, y + 0.06, (rnd(i + n, 3) - 0.5) * 0.4]}>
					<C p={[0, hj / 2, 0]} r={0.3} h={hj} c={cc} n={12} rug={0.35} /><C p={[0, hj / 2 + 0.2, 0]} r={0.31} h={hj * 0.35} c="#ffffff" n={12} rug={0.2} />
					<C p={[0, hj + 0.04, 0]} r={0.27} h={0.1} c={i % 2 ? "#d9b44a" : "#c9ccd6"} n={12} rug={0.3} /><B p={[0, hj * 0.4, 0.3]} s={[0.3, 0.26, 0.02]} c="#fff6dc" ombre={false} />
					{i % 3 === 0 && <B p={[0, hj * 0.4, 0.315]} s={[0.2, 0.04, 0.01]} c="#8a5a34" ombre={false} />}
				</group>);
			})}</group>);
	})}
</group>);
export const Carton: React.FC<{p: V3; ry?: number; l?: number; hh?: number; d?: number; etiquette?: string[]}> = ({p, ry = 0, l = 1.8, hh = 1.3, d = 1.3, etiquette}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={0.78}>
	<R p={[0, hh / 2, 0]} s={[l, hh, d]} c="#c9a06a" a={0.04} r={0.9} /><B p={[0, hh, 0]} s={[l + 0.02, 0.06, 0.28]} c="#e8d29a" ombre={false} /><B p={[0, hh * 0.55, d / 2 + 0.005]} s={[0.04, hh * 0.9, 0.01]} c="#a8804a" ombre={false} />
	{etiquette && <Tex p={[l * 0.18, hh * 0.52, d / 2 + 0.012]} l={l * 0.5} h={hh * 0.4} tex={affiche(etiquette, "#fff6dc", "#2a2238", 300, 150, false)} cle={`etq-${etiquette.join("|")}`} />}
</group>);
export const Chaudiere: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.9, 0.74, 0.9]}>
	<R p={[0, 2.4, 0]} s={[2.8, 4.4, 2.0]} c="#f4f6fa" a={0.14} r={0.45} /><R p={[0, 4.75, 0]} s={[2.9, 0.3, 2.1]} c="#c9ccd6" a={0.06} /><C p={[0.7, 5.3, 0]} r={0.28} h={0.9} c="#9aa0ae" n={12} />
	<R p={[0, 3.3, 1.02]} s={[2.2, 1.6, 0.08]} c="#2f6fd0" a={0.06} />
	{[3.9, 3.15].map((y, i) => <group key={y}><C p={[-0.65, y, 1.08]} r={0.3} h={0.06} c="#ffffff" rot={[Math.PI / 2, 0, 0]} n={20} /><B p={[-0.65, y, 1.12]} s={[0.04, 0.26, 0.01]} c={i ? "#e8343a" : "#1c1b22"} rot={[0, 0, 0.6 + i]} ombre={false} /><C p={[-0.65, y, 1.14]} r={0.04} h={0.04} c="#1c1b22" rot={[Math.PI / 2, 0, 0]} n={6} /></group>)}
	<B p={[0.45, 3.5, 1.07]} s={[0.5, 1.3, 0.02]} c="#1c1b22" ombre={false} />{[0, 1, 2, 3].map((i) => <S key={i} p={[0.45, 3.95 - i * 0.3, 1.1]} r={0.07} c={["#4fd05a", "#ffd23a", "#ff3b3b", "#4fb3ff"][i]} e={1.5} ombre={false} />)}
	<B p={[0, 2.75, 1.07]} s={[1.9, 0.1, 0.02]} c="#ffffff" ombre={false} />
	<B p={[0, 1.7, 1.04]} s={[0.9, 0.6, 0.04]} c="#1c1b22" ombre={false} /><B p={[0, 1.7, 1.07]} s={[0.7, 0.4, 0.02]} c="#ff8a2a" e={1.4} ombre={false} />
	<pointLight color="#ff8a3a" intensity={12} distance={10} decay={1.8} position={[0, 1.7, 2.2]} />
	{[-0.8, 0.8].map((x) => <C key={x} p={[x, 5.5, -0.2]} r={0.14} h={3.6} c="#c7733a" n={10} rug={0.35} />)}
	<C p={[-2.4, 6.5, -0.2]} r={0.14} h={3.2} c="#c7733a" n={10} rug={0.35} rot={[0, 0, Math.PI / 2]} /><C p={[-1.4, 1.5, 0.4]} r={0.16} h={1.2} c="#9aa0ae" n={10} />
	<C p={[-1.9, 0.9, 0.6]} r={0.7} h={1.8} c="#2f6fd0" n={16} rug={0.4} /><S p={[-1.9, 1.8, 0.6]} r={0.7} c="#2f6fd0" s={[1, 0.5, 1]} rug={0.4} />
	<C p={[1.7, 1.0, 1.0]} r={0.08} h={1.4} c="#c7733a" n={8} /><C p={[1.7, 1.75, 1.0]} r={0.28} h={0.12} c="#e8343a" rot={[Math.PI / 2, 0, 0]} n={14} />{[0, 1, 2].map((i) => <B key={i} p={[1.7, 1.75, 1.0]} s={[0.55, 0.08, 0.06]} c="#e8343a" rot={[0, i * 1.05, 0]} ombre={false} />)}
</group>);
export const Casier: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[0.9, 0.78, 0.9]}>
	<B p={[0, 2.2, -0.05]} s={[4.4, 4.4, 0.1]} c="#5a3a22" />{[-1, 1].map((k) => <B key={k} p={[k * 2.15, 2.2, 0.55]} s={[0.14, 4.4, 1.3]} c="#7a4a2a" />)}
	{[0, 1, 2, 3, 4].map((n) => <B key={n} p={[0, 0.1 + n * 1.05, 0.55]} s={[4.4, 0.1, 1.3]} c="#7a4a2a" />)}
	{[0, 1, 2, 3].map((n) => Array.from({length: 6}, (_, i) => rnd(n * 9 + i, 4) < 0.12 ? null : <group key={`${n}${i}`} position={[-1.8 + i * 0.72, 0.5 + n * 1.05, 0.55]}>
		<C p={[0, 0, 0]} r={0.26} h={1.1} c={["#1f5a34", "#2a6a3a", "#4a2a1a"][(i + n) % 3]} rot={[Math.PI / 2, 0, 0]} n={10} rug={0.3} /><C p={[0, 0, 0.7]} r={0.1} h={0.45} c={["#1f5a34", "#2a6a3a", "#4a2a1a"][(i + n) % 3]} rot={[Math.PI / 2, 0, 0]} n={8} rug={0.3} />
		<B p={[0, 0, 0.0]} s={[0.3, 0.3, 0.02]} c="#f4e8c8" ombre={false} rot={[0, 0, 0]} /></group>))}
</group>);
export const Etabli: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={0.56}>
	<R p={[0, 2.2, 0]} s={[5.2, 0.22, 1.9]} c="#9b6a3e" a={0.04} /><R p={[0, 0.8, 0]} s={[4.8, 0.14, 1.7]} c="#8a5a34" a={0.03} />
	{[-1, 1].map((a) => [-1, 1].map((b) => <B key={`${a}${b}`} p={[a * 2.4, 1.05, b * 0.8]} s={[0.22, 2.1, 0.22]} c="#7a4a2a" />))}
	<R p={[0.4, 2.55, 0.1]} s={[1.5, 0.5, 0.6]} c="#e8343a" a={0.07} /><B p={[0.4, 2.85, 0.1]} s={[0.9, 0.06, 0.1]} c="#2a2a30" ombre={false} />
	<group position={[-1.2, 2.31, 0.2]}><B p={[0, 0.08, 0]} s={[0.9, 0.16, 0.5]} c="#7a7f8c" /><B p={[0.3, 0.35, 0]} s={[0.3, 0.6, 0.3]} c="#4a5160" /></group>
	<group position={[1.7, 2.31, 0.3]} rotation={[0, 0.7, 0]}><B p={[0, 0.06, 0]} s={[1.0, 0.1, 0.15]} c="#8a5a34" /><B p={[0.5, 0.12, 0]} s={[0.3, 0.2, 0.3]} c="#7a7f8c" /></group>
	<C p={[-0.2, 2.5, -0.5]} r={0.22} h={0.5} c="#3f6fd0" n={12} /><C p={[-0.2, 2.78, -0.5]} r={0.23} h={0.06} c="#c9ccd6" n={12} /><C p={[0.7, 2.45, -0.55]} r={0.26} h={0.4} c="#ffd23a" n={12} />
	{[0, 1, 2].map((i) => <C key={i} p={[-0.9 + i * 0.5, 0.45 + 0.06, 0.1]} r={0.3} h={0.6} c={["#e8343a", "#2fb7a6", "#ffd23a"][i]} n={12} />)}
	<C p={[2.0, 3.5, -0.8]} r={0.45} rb={0.6} h={0.5} c="#9aa0ae" n={14} />
</group>);
export const Tableau: React.FC<{p: V3; ry?: number; outils?: boolean}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]}>
	<R p={[0, 0, 0.05]} s={[4.4, 2.6, 0.1]} c="#c9a06a" a={0.03} />
	{[[-1.6, 0.2, 1.4, "#9aa0ae"], [-0.6, 0.5, 1.0, "#e8343a"], [0.3, 0.1, 1.5, "#4a5160"], [1.2, 0.4, 1.1, "#ffd23a"], [1.7, -0.2, 1.3, "#9aa0ae"]].map(([x, y, hh, c], i) => <group key={i}><B p={[x as number, y as number, 0.2]} s={[0.14, hh as number, 0.06]} c={c as string} rot={[0, 0, (i - 2) * 0.08]} ombre={false} /><B p={[x as number, (y as number) + (hh as number) / 2, 0.2]} s={[0.5, 0.24, 0.06]} c="#4a5160" ombre={false} /></group>)}
	<B p={[-0.6, -0.9, 0.2]} s={[2.4, 0.5, 0.06]} c="#9aa0ae" ombre={false} rot={[0, 0, 0.05]} />
</group>);
/** Drap blanc jeté sur un meuble : forme bosselée. */
export const Drap: React.FC<{p: V3; ry?: number; l?: number; hh?: number; d?: number}> = ({p, ry = 0, l = 3, hh = 2.4, d = 2}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={[1, 0.65, 1]}>
	<R p={[0, hh / 2, 0]} s={[l, hh, d]} c="#e6dfcc" a={0.5} r={1} /><R p={[l * 0.2, hh * 0.9, 0]} s={[l * 0.5, hh * 0.4, d * 0.6]} c="#e2ded0" a={0.4} r={1} />
	<R p={[-l * 0.5, hh * 0.3, d * 0.3]} s={[0.7, hh * 0.6, 0.7]} c="#e2ded0" a={0.3} r={1} rot={[0.05, 0, 0.1]} />
</group>);
export const Echelle: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (<group position={p} rotation={[0, rad(ry), 0]} scale={0.75}>
	<group rotation={[0.22, 0, 0]}>{[-0.55, 0.55].map((x) => <B key={x} p={[x, 2.8, 0]} s={[0.14, 5.6, 0.2]} c="#c99b68" />)}{Array.from({length: 9}, (_, i) => <C key={i} p={[0, 0.5 + i * 0.58, 0]} r={0.06} h={1.1} c="#a87a46" rot={[0, 0, Math.PI / 2]} n={6} />)}</group>
</group>);
export const Seau: React.FC<{p: V3; c?: string; s?: number}> = ({p, c = "#ffd23a", s = 1}) => (<group position={p} scale={s * 0.7}>
	<C p={[0, 0.45, 0]} r={0.5} rb={0.4} h={0.9} c={c} n={16} /><C p={[0, 0.9, 0]} r={0.52} h={0.06} c="#c9ccd6" n={16} /><B p={[0.3, 0.7, 0.34]} s={[0.1, 0.5, 0.04]} c={plusFonce(c, 0.8)} ombre={false} />
	<mesh position={[0, 1.0, 0]} rotation={[0, 0, 0]} material={mat("#9aa0ae", 0.4)}><torusGeometry args={[0.46, 0.03, 6, 14, Math.PI]} /></mesh>
</group>);
export const Poutre: React.FC<{p: V3; l: number; ry?: number; c?: string}> = ({p, l, ry = 0, c = "#5a3a22"}) => (<R p={p} s={[0.5, 0.8, l]} c={c} a={0.05} r={0.9} rot={[0, rad(ry), 0]} />);
export const Tuyau: React.FC<{a: V3; b: V3; r?: number; c?: string}> = ({a, b, r = 0.12, c = "#c7733a"}) => {
	const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return <mesh position={m} quaternion={q} material={mat(c, 0.35)} castShadow><cylinderGeometry args={[r, r, L, 10]} /></mesh>;
};
export {Sol, Vase};
