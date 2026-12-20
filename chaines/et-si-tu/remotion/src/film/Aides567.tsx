// AIDES des chapitres 5, 6, 7 (15/12/2026) : acteurs, voisins, accessoires 3D simples (bocal, coffre-fort, piano, médaille, peluches, cloche, chariot…),
// inserts 2D communs. Rien ici ne modifie le moteur.
import React from "react";
import {Tenue} from "../plat/Heros";
import {AGENT2, FORAIN2, LINA2, MAIRE2, MAMAN2, PAPA2, PAPY2, PEAU, PICHON2, PROF2, ENZO2, TOI2} from "../plat/Troupe2D";
import {Acteur, V3} from "./Scene";
import {eleve} from "./Univers";
import {B, C, Eclairage, Plancher, R, S, Salle, Sol, Tex} from "./lieux/Outils";
import {Lit} from "./lieux/Mobilier";
import {affiche} from "../moteur/Lieux";
import {toile} from "../moteur/Textures";
import {ENCRE, Etiquette, Texte, police, pop} from "./Ch1";

export {ENCRE, Etiquette, Texte, police, pop, eleve};
export const toi = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "toi", ...TOI2, peau: PEAU, ...a});
export const lina = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "lina", ...LINA2, peau: PEAU, ...a});
export const enzo = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "enzo", ...ENZO2, peau: PEAU, ...a});
export const maman = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "maman", ...MAMAN2, peau: PEAU, ...a});
export const pichon = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "pichon", ...PICHON2, ...a});
export const forain = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "forain", ...FORAIN2, peau: PEAU, ...a});
export const maire = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "maire", ...MAIRE2, peau: PEAU, ...a});
export const prof = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "prof", ...PROF2, peau: PEAU, ...a});
export const figurant = (i: number, a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: `f${i}`, ...eleve(i), ...a});
/** Un adulte du quartier : variantes de la troupe avec d'autres couleurs. */
const BASES: (Tenue & {s: number})[] = [MAMAN2, PAPA2, PAPY2, AGENT2, PROF2, PICHON2];
const HAUTS = ["#e2568f", "#3f7fe0", "#4f8f4a", "#e8a02a", "#2fb7a6", "#a06cc8", "#e8343a", "#7a5ad0"];
const CHEVEUX = ["#7a4426", "#3a2a1e", "#c9ccd6", "#e8b84a", "#c8553d", "#2a2238", "#8a4f2a", "#1d1a22"];
export const voisin = (i: number, a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: `v${i}`, ...(BASES[i % 6] as Tenue & {s: number}), haut: HAUTS[(i * 3 + 1) % 8], cheveux: CHEVEUX[(i * 5 + 2) % 8], peau: i % 3 === 2 ? "#e8b896" : PEAU, ...a});
/** Un éboueur : gilet vert fluo. */
export const eboueur = (i: number, a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: `ebou${i}`, ...eleve(i + 20), s: 1.08, carrure: 1.12, haut: "#7bd62a", hautType: "gilet", dessous: "#f4f1ea", bas: "#2f3a5e", cheveux: "#1d1a22", coiffure: "ras", casquette: undefined, ...a});
/** Une tête à une fenêtre. */
export const tete = (i: number, pos: V3, a: Partial<Acteur> = {}): Acteur => ({...voisin(i, {pos}), nom: `t${i}`, s: 1.2, teteSeule: true, tour: 0.3, gauche: i % 2 === 0, yeux: "ouvert", bouche: "sourire", ...a} as Acteur);

// ---------------------------------------------------------------- accessoires 3D
export const Fumee: React.FC<{p: V3; t: number}> = ({p, t}) => (<group position={p}>{[0, 1, 2, 3, 4].map((i) => {const a = (t * 0.5 + i * 0.2) % 1;
	return <mesh key={i} position={[Math.sin(i * 2 + t * 2) * 0.5 + a * 0.9, a * 5.5, 0]} scale={0.6 + a * 1.5}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#6a6772" transparent opacity={0.85 * (1 - a)} /></mesh>;})}</group>);
/** Bocal : cylindre de verre rempli, couvercle. `c` = couleur du contenu. */
export const Bocal: React.FC<{p: V3; c: string; s?: number; couvercle?: string; sansCouvercle?: boolean}> = ({p, c, s = 1, couvercle = "#e8343a", sansCouvercle}) => (<group position={p} scale={s}>
	<C p={[0, 0.5, 0]} r={0.42} h={1.0} c={c} n={16} rug={0.35} />{!sansCouvercle && <C p={[0, 1.06, 0]} r={0.44} h={0.14} c={couvercle} n={16} rug={0.4} />}
	<B p={[0, 0.5, 0.45]} s={[0.5, 0.4, 0.03]} c="#fff6c8" ombre={false} /></group>);
/** Coffre-fort ouvert comme une boîte de conserve : `porte` 0 fermé … 1 ouvert, la porte s'enroule en spirale sur le dessus (cylindre gris avec sa clé) ; lingots et billets visibles dedans. */
export const Coffre: React.FC<{p: V3; s?: number; porte?: number; rot?: number}> = ({p, s = 1, porte = 0, rot = 0}) => {
	const k = Math.min(1, porte), reste = Math.max(0.02, 1 - k * 1.05), rr = 0.1 + k * 0.42;
	return (<group position={p} scale={s} rotation={[0, rot, 0]}>
		<R p={[0, 1.1, 0]} s={[2.2, 2.2, 1.8]} c="#7b8290" a={0.1} />
		<B p={[0, 1.1, 0.93]} s={[1.9, 1.9, 0.06]} c="#1e222c" />
		{k > 0.05 && <group position={[0, 0.2, 1.0]}>
			{[0, 1, 2, 3, 4].map((i) => <B key={`l${i}`} p={[-0.6 + (i % 3) * 0.6, 0.15 + Math.floor(i / 3) * 0.3, -0.1]} s={[0.55, 0.28, 0.32]} c="#ffc61a" />)}
			{[0, 1, 2, 3].map((i) => <B key={`b${i}`} p={[-0.7 + i * 0.5, 0.65 + (i % 2) * 0.05, 0.25]} s={[0.45, 0.26, 0.3]} c="#58b84a" rot={[0, 0.2 * i, 0.15 * (i - 1.5)]} />)}
			{[0, 1, 2].map((i) => <B key={`g${i}`} p={[-0.55 + i * 0.55, 1.05, -0.1]} s={[0.55, 0.28, 0.3]} c="#ffc61a" />)}</group>}
		{/* la porte : la tôle restante, et le rouleau en haut */}
		{reste > 0.03 && <R p={[0, 2.1 - reste, 0.95]} s={[2.0, 2 * reste, 0.18]} c="#9aa1ae" a={0.05} />}
		<group position={[0, 2.25, 1.0]}>
			<C p={[0, 0, 0]} r={rr} h={2.0} c="#9aa1ae" n={22} rot={[0, 0, Math.PI / 2]} />
			{k > 0.3 && <C p={[0, 0, 0]} r={rr * 0.62} h={2.02} c="#6f7684" n={18} rot={[0, 0, Math.PI / 2]} />}
			{k > 0.3 && <C p={[0, 0, 0]} r={rr * 0.3} h={2.04} c="#c9ced6" n={14} rot={[0, 0, Math.PI / 2]} />}
			{k > 0.2 && <><B p={[1.35, 0, 0]} s={[0.7, 0.12, 0.35]} c="#d9dce6" /><mesh position={[1.75, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.2, 0.05, 8, 14]} /><meshStandardMaterial color="#d9dce6" /></mesh></>}
		</group>
		{k < 0.1 && <><C p={[0, 1.2, 1.1]} r={0.38} h={0.16} c="#d9dce6" n={20} rot={[Math.PI / 2, 0, 0]} /><C p={[0, 1.2, 1.2]} r={0.12} h={0.14} c="#e8343a" n={10} rot={[Math.PI / 2, 0, 0]} /></>}
	</group>);
};
export const Piano: React.FC<{p: V3; rot?: V3; s?: number | V3}> = ({p, rot = [0, 0, 0], s = 1}) => (<group position={p} rotation={rot} scale={s}>
	<R p={[0, 1.6, 0]} s={[5.2, 2.2, 1.9]} c="#6a3a22" a={0.12} /><B p={[0, 2.8, 0.2]} s={[5.0, 0.2, 2.0]} c="#7a4428" />
	<B p={[0, 2.0, 1.0]} s={[4.4, 0.35, 0.15]} c="#f6f2e6" ombre={false} />{Array.from({length: 11}, (_, i) => <B key={i} p={[-2 + i * 0.4, 2.1, 1.07]} s={[0.05, 0.3, 0.04]} c="#141018" ombre={false} />)}
	{[-2.3, 2.3].map((x) => <B key={x} p={[x, 0.3, 0.2]} s={[0.35, 0.8, 0.35]} c="#4a2a18" />)}</group>);
export const Medaille: React.FC<{p: V3; s?: number; pliee?: number}> = ({p, s = 1, pliee = 0}) => {
	const demi = (k: number) => <group key={k} rotation={[0, 0, k * pliee * 1.0]}><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}><cylinderGeometry args={[0.7, 0.7, 0.1, 28, 1, false, k > 0 ? 0 : Math.PI, Math.PI]} /><meshStandardMaterial color="#ffc61a" metalness={0.6} roughness={0.3} /></mesh></group>;
	return (<group position={p} scale={s}>{pliee > 0 ? <>{demi(1)}{demi(-1)}</> : <><C p={[0, 0, 0]} r={0.7} h={0.1} c="#ffc61a" n={28} rot={[Math.PI / 2, 0, 0]} /><C p={[0, 0, 0.06]} r={0.45} h={0.04} c="#ffe36a" n={24} rot={[Math.PI / 2, 0, 0]} /></>}
</group>);
};
export const Peluche: React.FC<{p: V3; c: string; s?: number; rot?: number; licorne?: boolean}> = ({p, c, s = 1, rot = 0, licorne}) => (<group position={p} scale={s} rotation={[0, rot, 0]}>
	<S p={[0, 0.5, 0]} r={0.55} c={c} s={[1, 1.1, 0.9]} /><S p={[0, 1.25, 0.05]} r={0.5} c={c} />
	{[-1, 1].map((k) => <S key={k} p={[k * 0.36, 1.68, 0]} r={0.18} c={licorne ? "#ffc0e0" : c} s={[1, 1, 0.7]} />)}
	{[-1, 1].map((k) => <S key={`e${k}`} p={[k * 0.2, 1.32, 0.45]} r={0.1} c="#141018" />)}
	{[-1, 1].map((k) => <S key={`b${k}`} p={[k * 0.58, 0.7, 0.1]} r={0.2} c={c} s={[0.8, 1.4, 0.8]} />)}
	{licorne && <><mesh position={[0, 1.95, 0.15]}><coneGeometry args={[0.1, 0.6, 8]} /><meshStandardMaterial color="#ffd23a" /></mesh>
		{[0, 1, 2].map((i) => <S key={i} p={[0, 1.6 - i * 0.3, -0.4]} r={0.2} c={["#ff5c8a", "#b06cff", "#3f8fe0"][i]} />)}</>}</group>);
export const COULPELUCHES = ["#ffffff", "#ff9ac8", "#b9783e", "#ffd23a", "#58b84a", "#3f8fe0", "#ff8a1f", "#b06cff"];
export const Cloche: React.FC<{p: V3; s?: number; rot?: V3}> = ({p, s = 1, rot = [0, 0, 0]}) => (<group position={p} scale={s} rotation={rot}>
	<mesh position={[0, 0.2, 0]}><sphereGeometry args={[1.4, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color="#ffc61a" metalness={0.5} roughness={0.35} /></mesh>
	<C p={[0, 1.6, 0]} r={0.2} h={0.4} c="#8a6a1a" n={8} /><S p={[0, -1.0, 0]} r={0.3} c="#8a6a1a" /></group>);
export const Chariot: React.FC<{p: V3; n: number; t: number}> = ({p, n, t}) => (<group position={p}>
	<R p={[0, 0.7, 0]} s={[2.7, 0.2, 1.7]} c="#e8343a" a={0.06} />{[-1.3, 1.3].map((x) => <B key={x} p={[x, 1.0, 0]} s={[0.1, 0.5, 1.7]} c="#c8333a" />)}{[-0.8, 0.8].map((z) => <B key={z} p={[0, 1.0, z]} s={[2.7, 0.5, 0.1]} c="#c8333a" />)}
	{[-0.8, 0.8].map((x) => [-0.9, 0.9].map((z) => <C key={`${x}${z}`} p={[x, 0.28, z]} r={0.28} h={0.16} c="#22232b" n={14} rot={[Math.PI / 2, 0, 0]} />))}
	<B p={[1.95, 0.95, 0]} s={[1.2, 0.07, 0.07]} c="#8a8f9a" rot={[0, 0, 0.25]} />
	{Array.from({length: n}, (_, i) => <Peluche key={i} p={[-0.9 + (i % 3) * 0.9, 0.8 + Math.floor(i / 6) * 0.62 + Math.sin(t * 6 + i) * 0.02, -0.4 + (Math.floor(i / 3) % 2) * 0.8]} c="#ffffff" s={0.4} licorne rot={0.3 * (i % 5)} />)}</group>);

// ---------------------------------------------------------------- inserts
export const Papier: React.FC<{fond?: string; children: React.ReactNode}> = ({fond = "#fff4d6", children}) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill={fond} />{children}</svg>);
/** Un grand chiffre / mot qui apparaît en pop au centre. */
export const Grand: React.FC<{t: string; dt: number; x?: number; y?: number; s?: number; c?: string}> = ({t, dt, x = 960, y = 540, s = 360, c = "#fff"}) =>
	<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(${x} ${y}) scale(${pop(dt)})`}><Texte x={0} y={0} t={t} s={s} c={c} trait={22} /></g></svg>;

/** Voile de nuit : à poser dans `insert` (teinte bleue multipliée + vignette). */
export const Nuit: React.FC<{force?: number}> = ({force = 0.62}) => (<div style={{position: "absolute", inset: 0, background: "#1c2a78", mixBlendMode: "multiply", opacity: force}} />);
/** Enzo allongé face contre terre, en 3D (volumes simples) : `k` 0 debout … 1 à plat. `p` = pied. */
export const EnzoPlat: React.FC<{p: V3; k: number; s?: number; rot?: number}> = ({p, k, s = 1, rot = 0}) => (<group position={p} scale={s} rotation={[0, rot, 0]}>
	<group rotation={[0, 0, -k * Math.PI / 2]}>
		{[-0.55, 0.55].map((x) => <R key={x} p={[x, 0.95, 0]} s={[0.8, 1.9, 0.9]} c="#23262e" a={0.2} />)}
		<R p={[0, 2.7, 0]} s={[2.4, 1.9, 1.2]} c="#e8343a" a={0.3} /><B p={[0, 2.75, 0.62]} s={[2.3, 0.3, 0.05]} c="#ffffff" ombre={false} />
		{[-1, 1].map((k2) => <R key={k2} p={[k2 * 1.5, 2.2, 0]} s={[0.7, 1.9, 0.8]} c="#ffe0c2" a={0.25} />)}
		<S p={[0, 4.2, 0]} r={1.0} c="#ffe0c2" s={[1.05, 1.05, 1.0]} /><S p={[0, 4.55, -0.15]} r={0.95} c="#1d1a22" s={[1.05, 0.7, 1.0]} />
		{[-0.55, 0.55].map((x) => <B key={x} p={[x, 0.1, 0.35]} s={[0.8, 0.25, 1.3]} c="#f4f1ea" />)}</group></group>);
export const Poussiere: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => (<group position={p} scale={s}>{Array.from({length: 9}, (_, i) => {const a = Math.min(1, t * 1.4), ang = i * 0.7;
	return <mesh key={i} position={[Math.cos(ang) * a * (1.5 + (i % 3)), 0.5 + a * 1.2 + (i % 2) * 0.3, Math.sin(ang) * a * 1.2]} scale={0.5 + a * 1.4}><sphereGeometry args={[0.6, 12, 8]} /><meshBasicMaterial color="#e8dcc0" transparent opacity={0.8 * (1 - a * a)} /></mesh>;})}</group>);

/** UNE basket blanche avec une jambe de pantalon, pointe vers +x. */
export const Basket: React.FC<{p: V3; rot?: V3; s?: number}> = ({p, rot = [0, 0, 0], s = 0.38}) => (<group position={p} rotation={rot} scale={s}>
	<R p={[0.2, 0.18, 0]} s={[2.8, 0.36, 1.1]} c="#ffffff" a={0.14} />
	<R p={[-0.25, 0.75, 0]} s={[1.6, 0.9, 1.0]} c="#e8343a" a={0.3} /><S p={[0.85, 0.55, 0]} r={0.6} c="#e8343a" s={[1.3, 0.85, 0.85]} /><S p={[1.25, 0.4, 0]} r={0.4} c="#ffffff" s={[1.0, 0.7, 0.95]} />
	<B p={[0.1, 0.8, 0.52]} s={[1.5, 0.25, 0.04]} c="#ffffff" ombre={false} /><B p={[-0.9, 0.95, 0]} s={[0.15, 0.7, 1.0]} c="#ffffff" />
	{[0.35, 0.7, 1.05].map((x, i) => <B key={i} p={[x, 1.02 - i * 0.07, 0]} s={[0.1, 0.06, 0.8]} c="#141018" ombre={false} />)}
	<C p={[-0.5, 1.9, 0]} r={0.5} h={2.2} c="#23262e" n={14} /></group>);
/** La chambre d'Enzo : murs bleu-gris, lit noir, haltères, sac de frappe, poster de muscu. Origine x = 5200. */
export const ENZO_X = 5200;
export const ChambreEnzo: React.FC = () => (<group position={[ENZO_X, 0, 0]}>
	<Eclairage cible={[0, 2, 0]} zone={17} dir={[-10, 20, 24]} hemi={1.3} force={1.8} />
	<Salle l={14} p={10} fond="#4a6a8a" motif="#3c5a78" style="rayures" lambris="#2a3548" lambrisH={1.5}>
		<Tex p={[2.4, 3.6, -4.9]} l={2.8} h={3.4} tex={affiche(["NO PAIN", "NO GAIN", "MUSCU"], "#e8343a", "#ffffff", 360, 420)} cle="enzo-muscu" />
		<Tex p={[-0.4, 3.9, -4.9]} l={2.2} h={1.5} tex={affiche(["200", "POMPES"], "#141018", "#ffcc00", 420, 280)} cle="enzo-200" />
		<B p={[5.6, 3.0, -4.95]} s={[2.6, 0.12, 0.5]} c="#7a5a3a" /><C p={[4.7, 3.4, -4.7]} r={0.28} h={0.7} c="#ffd23a" n={12} /><C p={[5.5, 3.5, -4.7]} r={0.3} h={0.9} c="#e8343a" n={12} />
	</Salle>
	<Plancher l={14} p={10} graine={11} palette={["#6a5a4a", "#5e4f40", "#74624f", "#665646"]} />
	<Lit p={[-3.0, 0, -3.1]} ry={90} c="#23262e" bois="#3a3d48" tete={1.8} />
	<R p={[-0.2, 0.4, -4.1]} s={[1.2, 0.8, 0.9]} c="#3a3d48" a={0.06} /><B p={[-0.2, 0.95, -4.1]} s={[0.5, 0.3, 0.3]} c="#12162a" /><B p={[-0.2, 0.95, -3.94]} s={[0.4, 0.16, 0.04]} c="#ff3a3a" e={0.9} ombre={false} />
	{/* haltères au sol, banc, sac de frappe */}
	{[[1.0, 0.22, -3.4], [2.3, 0.22, -3.2], [3.6, 0.22, -3.5]].map(([x, y, z], i) => <group key={i} position={[x, y, z]}><C p={[0, 0, 0]} r={0.05} h={1.0} c="#8a8f9a" n={8} rot={[0, 0, Math.PI / 2]} />{[-0.42, 0.42].map((dx) => <C key={dx} p={[dx, 0, 0]} r={0.2 + (i % 2) * 0.05} h={0.12} c="#23262e" n={14} rot={[0, 0, Math.PI / 2]} />)}</group>)}
	<R p={[4.8, 0.75, -1.8]} s={[0.8, 0.3, 2.4]} c="#23262e" a={0.1} />{[-0.9, 0.9].map((z) => <B key={z} p={[4.8, 0.3, -1.8 + z]} s={[0.6, 0.6, 0.15]} c="#8a8f9a" />)}
	<B p={[-5.6, 4.5, -1.0]} s={[0.1, 2.2, 0.1]} c="#8a8f9a" /><C p={[-5.6, 2.9, -1.0]} r={0.32} h={1.5} c="#e8343a" n={16} />
	<Sol p={[-0.6, 0.02, 0.4]} s={[3.6, 2.4]} c="#3a3d48" />
</group>);
/** Salle de bains du voisin : carrelage, lavabo, grand miroir (cadre, reflet bleuté) couvert d'une éclaboussure de dentifrice rayée blanc et bleu. Origine x = 5400. */
export const BAINS_X = 5400;
const miroirDent = () => toile("miroir-dentifrice", 512, 640, (g) => {
	g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#e8c47a"; g.fillRect(14, 14, 484, 612);
	const d = g.createLinearGradient(0, 0, 512, 640); d.addColorStop(0, "#d4ecff"); d.addColorStop(0.5, "#9fcdf0"); d.addColorStop(1, "#7fb4e4"); g.fillStyle = d; g.fillRect(30, 30, 452, 580);
	g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.moveTo(80, 30); g.lineTo(170, 30); g.lineTo(60, 300); g.lineTo(30, 300); g.fill();
	const blob = (cx: number, cy: number, r: number) => {g.beginPath(); for (let i = 0; i <= 24; i++) {const a = i / 24 * Math.PI * 2, rr = r * (0.8 + 0.28 * Math.sin(i * 3.1) * Math.cos(i * 1.7)); g.lineTo(cx + Math.cos(a) * rr * 1.15, cy + Math.sin(a) * rr);} g.closePath();};
	g.fillStyle = "#ffffff"; g.strokeStyle = "#141018"; g.lineWidth = 8; blob(260, 300, 190); g.fill(); g.stroke();
	g.save(); blob(260, 300, 190); g.clip(); g.strokeStyle = "#2f7fe0"; g.lineWidth = 26; for (let i = -6; i < 12; i++) {g.beginPath(); g.moveTo(40 + i * 60, 80); g.lineTo(240 + i * 60, 520); g.stroke();} g.restore();
	g.fillStyle = "#ffffff"; g.strokeStyle = "#141018"; g.lineWidth = 6;
	[[150, 470, 26, 90], [260, 500, 22, 120], [370, 460, 30, 70]].forEach(([x, y, w, h]) => {g.beginPath(); g.roundRect(x - w / 2, y, w, h, 14); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y + h, w * 0.7, 0, 7); g.fill(); g.stroke();});
	g.fillStyle = "#2f7fe0"; g.beginPath(); g.arc(150, 560, 14, 0, 7); g.fill();
});
export const SalleDeBains: React.FC = () => (<group position={[BAINS_X, 0, 0]}>
	<Eclairage cible={[0, 2, 0]} zone={17} dir={[-8, 20, 24]} hemi={1.4} force={1.8} />
	<Salle l={12} p={9} fond="#cfeef6" motif="#a8d8e8" style="losanges" lambris="#7fc4de" lambrisH={2.2}>
		<Tex p={[-1.6, 3.35, -4.4]} l={2.9} h={3.6} tex={miroirDent()} cle="miroir-dentifrice" />
		<R p={[-1.6, 1.3, -3.7]} s={[4.2, 0.35, 1.6]} c="#ffffff" a={0.1} /><R p={[-1.6, 0.6, -3.7]} s={[3.8, 1.2, 1.4]} c="#e8f4f8" a={0.08} /><C p={[-1.6, 1.52, -3.7]} r={0.7} h={0.1} c="#cfe6f0" n={20} />
		<C p={[-2.6, 1.75, -4.1]} r={0.05} h={0.5} c="#d9dce6" n={8} /><C p={[-0.8, 1.55, -3.4]} r={0.18} h={0.4} c="#ff8ab0" n={12} />
		<B p={[3.6, 3.6, -4.9]} s={[1.4, 1.0, 0.1]} c="#ffffff" /><R p={[4.4, 0.9, -3.4]} s={[1.6, 1.8, 1.4]} c="#f4f1ea" a={0.2} />
	</Salle>
	<Sol p={[0, 0.02, 0]} s={[12, 9]} c="#e8f0f2" />
</group>);

export const TraineeCloche: React.FC<{p: V3; l?: number}> = ({p, l = 7}) => (<group position={p}>
	<mesh position={[0, -l / 2, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[1.4, l, 14, 1, true]} /><meshBasicMaterial color="#ffe36a" transparent opacity={0.45} side={2} depthWrite={false} /></mesh>
	<mesh position={[0, -l / 2, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.8, l * 0.8, 14, 1, true]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} side={2} depthWrite={false} /></mesh></group>);
