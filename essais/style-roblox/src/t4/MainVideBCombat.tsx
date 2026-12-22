// « La main vide » (a54), bloc « le combat » (plans 48 à 74). Les plans ne font que filmer la simulation de CombatMV.ts.
import React from "react";
import {Anneau5, Etincelles5, Eclats5, Feu5, Foudre5, Glace5, Poussiere5} from "./FX5";
import {BouleFeuDV} from "./FXDeuxiemeVie";
import type {V3} from "./Decor4";
import {P, Plan, cl, k01, lis} from "./MainVideBase";
import {brasNao, eliEtat, naoEtat, ELI_X, NX, PIED_NAO, POITRINE, WX} from "./CombatMV";
import {Acteur, Flash, MainDoigts, Nuee47, PouvoirBras, Vent, add, ecl, orb, rad, sub, tete} from "./MainVideBFx";
void ELI_X; void PIED_NAO; void POITRINE;

// ---------------------------------------------------------------- effets : une seule fois, en temps absolu
export const IMPACT: V3 = [NX + 0.65, 2.8, 0.75];
let _main: V3 | null = null;
const mainFeu = () => (_main ??= brasNao(93.05).main);
let _paume: Record<number, V3> = {};
const paume = (t0: number) => (_paume[t0] ??= brasNao(t0).main);
const eliSol = (t0: number): V3 => {const p = eliEtat(t0).p; return [p[0], 0.1, p[2]];};
const cacheSol: Record<string, V3> = {};
const sol = (t0: number) => (cacheSol[t0] ??= eliSol(t0));
export const ecartMur = (t: number) => (t < 101.44 ? 0 : 1.75 * (1 - Math.exp(-(t - 101.44) * 9) * Math.cos((t - 101.44) * 11)));
/** les deux moitiés du mur se couchent vers l'extérieur (rad) */
const couche = (t: number) => 0.55 * lis(k01(t, 101.44, 101.74)) * (1 - 0.6 * lis(k01(t, 102.0, 102.6)));
export const Effets: React.FC<{t: number; mur?: boolean; ecart?: number; sMur?: number}> = ({t, mur = true, ecart, sMur = 0.9}) => {
	const gap = ecart ?? 1.4 * ecartMur(t);
	return (<>
		<PouvoirBras t={t} />
		{/* « Deux. » : une petite rafale au bout des doigts */}
		<Anneau5 p={[-2.0, 2.2, 0.1]} age={t - 86.3} rayon={0.9} dur={0.3} c="#d8fff0" vertical />
		<Vent t={t} t0={86.22} dur={0.6} de={[-2.8, 0.2, 0]} long={5} large={2} haut={2.2} n={20} />
		<Poussiere5 p={sol(87.17)} age={t - 87.17} n={12} rayon={3.4} dur={1.2} taille={0.36} />
		{/* le feu */}
		{t > 92.7 && t < 94.8 && <BouleFeuDV de={mainFeu()} vers={[11, 3.4, 0.2]} age={t - 93.05} vitesse={17} s={1.25} naissance={0.3} lumiere={70} fumee={false} />}
		<Poussiere5 p={sol(93.85)} age={t - 93.85} n={8} rayon={2.4} dur={0.9} taille={0.32} seed={7} />
		{/* la glace : la gerbe court du bras jusqu'à lui */}
		{[-0.5, 0.55, 1.55].map((x, j) => <Glace5 key={j} p={[x, 0, 0.2 + (j - 1) * 0.2]} age={t - 94.36 - j * 0.1} dur={1.3 - j * 0.05} n={14} taille={2.1 + j * 0.35} plaque={2.2} seed={3 + j} lumiere={j === 1 ? 40 : 0} />)}
		<Poussiere5 p={sol(95.45)} age={t - 95.45} n={8} rayon={2.4} dur={0.8} taille={0.3} seed={11} />
		{/* la foudre, juste devant lui */}
		{t > 95.5 && t < 96.4 && <Foudre5 p={[-2.2, 0, 0.4]} de={sub(paume(95.58), [-2.2, 0, 0.4])} age={t - 95.56} dur={0.75} seed={5} lumiere={110} />}
		<Etincelles5 p={[-2.4, 0.4, 0.4]} age={t - 95.56} n={30} vitesse={13} dur={0.7} c="#e0c0ff" />
		<Anneau5 p={[-2.4, 0, 0.4]} age={t - 95.56} rayon={5} dur={0.45} c="#e8d0ff" />
		<Poussiere5 p={sol(96.1)} age={t - 96.1} n={11} rayon={3} dur={1.1} taille={0.34} seed={2} />
		{/* le vent */}
		<Vent t={t} t0={97.26} dur={0.66} de={[-2.8, 0, 0.2]} long={11} large={3.4} haut={2.6} />
		{[97.4, 97.58, 97.76].map((t0, i) => <Poussiere5 key={i} p={sol(t0)} age={t - t0} n={6} rayon={1.6} dur={0.7} taille={0.28} seed={20 + i} />)}
		{/* le mur de feu, puis il l'ouvre en deux */}
		{mur && t > 99.28 && t < 103.6 && [-1, 1].map((sg) => <group key={sg} position={[WX, 0, sg * (4.3 + gap)]} rotation={[sg * couche(t), 0, 0]}><Feu5 p={[0, 0, 0]} age={t - 99.29} dur={4.25} forme="mur" long={10} ry={Math.PI / 2} s={sMur} seed={sg + 4} lumiere={45} /></group>)}
		{/* les deux lèvres de la brèche : deux colonnes de flammes */}
		{mur && gap > 0.25 && t < 103.6 && [-1, 1].map((sg) => <Feu5 key={"l" + sg} p={[WX, 0, sg * (0.35 + gap)]} age={t - 101.42} dur={2.2} forme="nappe" s={sMur * 0.75} seed={sg + 9} lumiere={0} />)}
		<Anneau5 p={[WX, 0, 0]} age={t - 99.29} rayon={9} dur={0.55} c="#ffd080" />
		{/* la paume, la chute */}
		<Anneau5 p={IMPACT} age={t - 105.3} rayon={2.0} dur={0.3} c="#ffffff" vertical />
		<Etincelles5 p={IMPACT} age={t - 105.3} n={22} vitesse={8} dur={0.45} c="#fff4d0" />
		<Poussiere5 p={[NX - 1.9, 0.1, 0.25]} age={(t - 107.85) * 0.8} n={14} rayon={3.6} dur={1.6} taille={0.42} seed={6} />
	</>);
};

/** Tout le plateau à l'instant `t` : les deux frères et les effets. `sans` retire un combattant qui n'est pas dans le champ. */
export const Duel: React.FC<{t: number; sans?: "eli" | "nao"; mur?: boolean; ecart?: number; sMur?: number; nuee?: number}> = ({t, sans, mur, ecart, sMur, nuee = 0}) => (<>
	{sans !== "eli" && <Acteur e={eliEtat(t)} />}
	{sans !== "nao" && <Acteur e={naoEtat(t)} />}
	<Effets t={t} mur={mur} ecart={ecart} sMur={sMur} />
	{nuee > 0 && t > 105.6 && <Nuee47 t={t} s={nuee} />}
</>);

// ---------------------------------------------------------------- plans
const exalte = (t: number) => (t < 105.45 ? 0.45 + 0.35 * Math.exp(-Math.max(0, t - 99.29) * 0.6) * (t > 99.29 ? 1 : 0) : 0);
type O = {az: number; flou?: number; el?: number; rayon?: number; e?: P; lp?: Record<string, unknown>; jeu?: (t: number) => React.ReactNode; sans?: "eli" | "nao"; mur?: boolean; nuee?: number};
export const plan = (n: string, t: number, cam: Plan["cam"], o: O): Plan => ({
	n, t, lieu: "mvCercle", cam, ecl: ecl(o.az, o.flou ?? 3, o.el, o.e), rayon: o.rayon ?? 7, sujet: () => cam.vers,
	lp: (u) => ({exalte: exalte(u), ...(o.lp ?? {})}),
	jeu: ({t: u}) => (o.jeu ? o.jeu(u) : <Duel t={u} sans={o.sans} mur={o.mur} nuee={o.nuee} />),
});
const cam = (vers: V3, d: number, az: number, dy: number, fov: number, plus: Partial<Plan["cam"]> = {}): Plan["cam"] => ({de: orb(vers, d, az, dy), vers, fov, av: 0.045, ...plus});
/** la caméra accompagne un combattant le long de la piste */
const suitX = (qui: (t: number) => {p: V3}, t0: number, k = 1) => (t: number): V3 => [(qui(t).p[0] - qui(t0).p[0]) * k, 0, 0];

// très gros plans des yeux : la caméra est posée face au visage
const yeux = (n: string, t: number, qui: "eli" | "nao", t0: number, roule: number, bas = 0.09, fov = 31): Plan => {
	const etat = qui === "eli" ? eliEtat : naoEtat, T = tete(etat(t0));
	const vers: V3 = [T.p[0], T.p[1] - bas, T.p[2]], a = T.avant, L = Math.hypot(a[0], a[2]);
	const de: V3 = [vers[0] + (a[0] / L) * 4.3, vers[1] - 0.12, vers[2] + (a[2] / L) * 4.3 + 0.35];
	const az = (Math.atan2(de[0] - vers[0], de[2] - vers[2]) * 180) / Math.PI;
	return plan(n, t, {de, vers, fov, av: 0.05, penche: roule, suit: (u) => sub(tete(etat(u)).p, tete(etat(t0)).p)}, {az, flou: 5, rayon: 2, sans: qui === "eli" ? "nao" : "eli", mur: false, el: 30});
};

const P54: V3 = [3.6, 1.55, 0.9];
const TORSE: V3 = [NX + 0.55, 2.75, 0.3];

export const PLANS_COMBAT: Plan[] = [
	// « Une seconde. » : Eli s'élance, Nao ne bouge presque pas
	plan("48", 84.90, cam([0.1, 2.4, 0], 19.3, 47, 2.6, 47), {az: 47, rayon: 9, flou: 2}),
	// « Deux. » : Nao pivote et l'effleure
	plan("49", 85.93, cam([-2.8, 2.5, -0.2], 17.5, -8, 1.8, 40, {chocs: [86.34], zooms: [86.3]}), {az: -8}),
	// « J'étais déjà » : projeté, le corps tourne en l'air
	plan("50a", 86.60, cam([1.4, 3.3, 0], 15, 24, 0.4, 42, {suit: suitX(eliEtat, 86.6, 0.85), penche: 4}), {az: 24}),
	// « par terre. »
	plan("50b", 87.22, cam([4.8, 1.5, 0.2], 10.5, -54, 3.0, 36, {chocs: [87.22], suit: suitX(eliEtat, 87.6, 0.7)}), {az: -54}),
	// (Nao) « Relève-toi. » : vu depuis Eli au sol
	plan("51", 88.12, cam([NX + 0.3, 3.1, 0.2], 7.6, 72, -1.9, 44, {av: 0.035, penche: -3}), {az: 72, el: 34}),
	// (Nao) « Main vide. » : Eli relève la tête
	plan("52", 89.06, cam([4.7, 2.45, 0.25], 8, -66, 0.1, 34, {av: 0.05, zooms: [89.25]}), {az: -66, flou: 5, sans: "nao"}),
	// « Alors j'ai fermé » : il se relève
	plan("53", 90.12, cam([4.9, 2.4, 0.25], 11.5, -134, -0.3, 38), {az: -134}),
	// « le poing. » : insert
	plan("54", 90.78, cam([P54[0], P54[1] + 0.55, P54[2]], 6.2, -62, 0.5, 34, {av: 0.07}), {az: -62, flou: 5, rayon: 2,
		jeu: (u) => (<>
			<Effets t={u} />
			<MainDoigts t={u} p={P54} rot={[0.05, rad(-62) + 0.25, 0.1]} ferme={lis(k01(u, 90.8, 91.17))} s={1.05 + 0.06 * Math.exp(-Math.max(0, u - 91.17) * 12) * (u > 91.17 ? 1 : 0)} />
		</>)}),
	// « Et j'ai attendu qu'il ne regarde plus ma main. »
	plan("55", 91.35, cam([4.9, 2.55, 0.25], 15, -106, 1.0, 29, {av: 0.02, zooms: [92.64]}), {az: -104, flou: 4}),
	// combat muet : la boule de feu (dos de Nao)
	plan("56", 92.76, cam([0.3, 2.7, 0], 19, 50, 3.2, 42, {chocs: [93.07]}), {az: 50, rayon: 9, flou: 2}),
	// Eli roule sous le feu
	plan("57", 93.60, cam([2.0, 2.2, 0.2], 15, 14, -1.0, 40, {suit: suitX(eliEtat, 93.6, 1), penche: -4}), {az: 14}),
	// la glace jaillit vers lui
	plan("58", 94.20, cam([-0.2, 1.7, 0], 16, 40, 4.6, 42, {chocs: [94.4]}), {az: 40, rayon: 8}),
	// il saute par-dessus les pics
	plan("59", 94.90, cam([0.8, 3.2, 0.2], 13.5, -14, -2.3, 46, {suit: suitX(eliEtat, 95.15, 0.7), penche: 4}), {az: -14, el: 30, sans: "nao"}),
	// la foudre
	plan("60", 95.50, cam([-0.5, 3.1, 0.2], 18, 30, 1.6, 52, {chocs: [95.58], zooms: [95.56]}), {az: 30, rayon: 9, flou: 2,
		jeu: (u) => (<><Duel t={u} /><Flash t={u} t0={95.56} /></>)}),
	// il tombe, roule, se relève
	plan("61", 96.20, cam([2.9, 1.9, 0.2], 11.5, -68, 1.6, 40, {suit: suitX(eliEtat, 96.45, 0.75)}), {az: -68, sans: "nao"}),
	// le vent le fait glisser
	plan("62", 97.20, cam([0.6, 2.6, 0], 18, 30, 2.4, 57, {suit: suitX(eliEtat, 97.5, 0.6), chocs: [97.3], penche: -4}), {az: 34, rayon: 9, flou: 2}),
	// les veines montent
	plan("63", 97.90, cam([NX + 0.1, 3.5, 0.3], 10, 66, 0.1, 34, {av: 0.06, zooms: [98.2]}), {az: 66, flou: 5, sans: "eli", el: 34}),
	// il repart en courant, de dos
	plan("64", 98.60, cam([0.5, 2.8, 0], 17, 50, 1.8, 42, {av: 0.015, suit: suitX(eliEtat, 98.6, 0.45)}), {az: 50, flou: 2, rayon: 9}),
	// le mur de feu (dernier drop)
	plan("65", 99.29, cam([-1.6, 3.3, 0], 22.5, 50, 4.8, 46, {chocs: [99.29, 99.5], zooms: [99.32]}), {az: 50, rayon: 10, flou: 0,
		jeu: (u) => (<><Duel t={u} /><Flash t={u} t0={99.29} /></>)}),
	// il court droit sur le mur (les flammes au premier plan)
	plan("66", 100.40, {de: [-9.8, 5.3, 0.7], vers: [1.0, 2.7, 0.2], fov: 36, av: 0.05, suit: suitX(eliEtat, 100.85, 0.8)}, {az: -86, flou: 0, el: 36,
		jeu: (u) => <Duel t={u} sans="nao" sMur={0.7} />}),
	// Nao ouvre lui-même le mur
	plan("67", 101.30, cam([-2.0, 2.7, 0], 14.5, 62, 8.6, 44, {av: 0.025, chocs: [101.48], zooms: [101.45]}), {az: 63, rayon: 9, flou: 0}),
	// la brèche, contre-plongée
	plan("68", 102.20, {de: [-8.6, 1.0, 0.8], vers: [0, 3.0, 0.2], fov: 46, av: 0.04, penche: 3}, {az: -86, flou: 0, el: 30,
		jeu: (u) => <Duel t={u} sans="nao" ecart={1.75} />}),
	// (Nao) « Maintenant. »
	plan("69", 103.05, cam([NX + 0.1, 2.75, 0.25], 11.4, 70, 0.3, 38, {av: 0.06, zooms: [103.07]}), {az: 70, flou: 5, sans: "eli", el: 34}),
	yeux("70", 103.75, "eli", 104.05, 3),
	yeux("71", 104.35, "nao", 104.65, -3, 0.17, 33),
	// la main vide frappe : vue de côté, le bras d'Eli à l'échelle, la paume touche la poitrine à la même profondeur
	plan("72", 104.95, cam([NX + 0.9, 2.75, 0.5], 8.6, 8, 0.45, 36, {av: 0.04, chocs: [105.3]}), {az: 14, flou: 5, rayon: 3,
		jeu: (u) => {
			const n = naoEtat(u), s = u > 105.3 ? Math.exp(-(u - 105.3) * 9) : 0;
			return (<>
				<Acteur e={eliEtat(u)} />
				<Acteur e={{...n, a: {...n.a, brasD: [-22, 14, 30, 0, 0], brasG: [-22, 14, 30, 0, 0], taille: [(n.a.taille?.[0] ?? 0) - 9 * s * Math.cos((u - 105.3) * 42), n.a.taille?.[1] ?? 0, n.a.taille?.[2] ?? 0]}}} />
				<Effets t={u} />
				<Flash t={u} t0={105.3} />
			</>);
		}}),
	// ralenti : il tombe, les 47 lumières jaillissent du bandage
	plan("73", 105.60, cam([NX - 1.7, 2.9, 0], 20, 8, 0.6, 42, {av: 0.015}), {az: 10, rayon: 8, flou: 0,
		jeu: (u) => (<><Duel t={u} nuee={1.15} /><Flash t={u} t0={105.62} a={0.7} /></>)}),
	// la foule se tait : les lumières montent en spirale
	plan("74", 108.00, {de: [NX + 0.6, 2.0, 16.2], vers: [NX - 1.2, 6.8, 0], fov: 60, av: 0.02}, {az: 6, rayon: 9, flou: 0, nuee: 1.5, el: 36, lp: {exalte: 0}}),
];
void add; void cl;
