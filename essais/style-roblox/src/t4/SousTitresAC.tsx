// Sous-titres partagés Anime Cube (style Moussa City, décision de Sacha 21/12/2026). Anime Cube seulement.
// Même base que SousTitres de DeuxiemeVieP3 (Outfit 900, 104 px, trait 16 px, ressort, blocs coupés aux fins de phrase),
// plus : mots clés jaunes dans un bloc blanc, cris de personnage ×1,35 (rouge, trait plus épais, tremblement 0,3 s).
import React, {useMemo} from "react";
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";

export type MotAC = {mot: string; debut: number; fin: number; ligne: number; qui?: string};
export type LigneAC = {ligne: number; qui: string; texte: string; debut?: number; fin?: number};
export type SousTitresACProps = {
	mots: MotAC[];
	lignes: LigneAC[];
	/** position verticale (px depuis le haut) selon le temps en secondes ; défaut 1250 */
	st?: (t: number) => number;
	/** mots (sous-chaîne exacte, insensible casse/accents, « deuxième vie » = suite de mots) ou regex : écrits en jaune */
	motsCles?: (string | RegExp)[];
	couleurCle?: string;
	/** couleur d'un bloc entier (comme COUL), testée sur le texte du bloc ; les mots clés restent jaunes */
	coulBloc?: [RegExp, string][];
	/** indices de lignes affichées en cri, en plus du « ! » / « ?! » final des répliques de personnages */
	cris?: number[];
	couleurCri?: string;
	/** instant (s) où tout s'arrête (écran noir final) */
	tFin?: number;
	fps?: number;
};
type Bloc = {mots: {m: string; cle: boolean}[]; debut: number; fin: number; cri: boolean; coul: string | null};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const lettres = (s: string) => norm(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const finPhrase = (s: string) => /[.!?…]["»”)]*\s*$/.test(s.trim());

export const construireBlocs = (p: Pick<SousTitresACProps, "mots" | "lignes" | "motsCles" | "cris" | "coulBloc">): Bloc[] => {
	const cles = p.motsCles ?? [];
	const crisL = new Set(p.cris ?? []);
	const cri = new Map<number, boolean>();
	for (const l of p.lignes) cri.set(l.ligne, crisL.has(l.ligne) || (l.qui !== "narr" && /(\?!|!)["»”]?\s*$/.test(l.texte.trim())));
	// drapeau « mot clé » par mot, ligne par ligne (les expressions de plusieurs mots passent sur plusieurs blocs)
	const flag: boolean[] = p.mots.map(() => false);
	const parLigne = new Map<number, number[]>();
	p.mots.forEach((w, i) => parLigne.set(w.ligne, [...(parLigne.get(w.ligne) ?? []), i]));
	for (const idxs of parLigne.values()) {
		const toks = idxs.map((i) => lettres(p.mots[i].mot));
		for (const c of cles) {
			if (typeof c === "string") {
				const ct = lettres(c).split(" ").filter(Boolean);
				if (!ct.length) continue;
				for (let a = 0; a + ct.length <= toks.length; a++) {
					if (ct.every((x, k) => toks[a + k] === x || (ct.length === 1 && toks[a + k].includes(x)))) for (let k = 0; k < ct.length; k++) flag[idxs[a + k]] = true;
				}
			} else {
				const r = new RegExp(norm(c.source), c.flags.includes("i") ? c.flags : c.flags + "i");
				idxs.forEach((i) => {if (r.test(norm(p.mots[i].mot))) flag[i] = true;});
			}
		}
	}
	const out: Bloc[] = [];
	const mk = (ids: number[]): Bloc => {
		const ms = ids.map((i) => ({m: p.mots[i].mot, cle: flag[i]}));
		const txt = ms.map((x) => x.m).join(" ");
		return {mots: ms, debut: p.mots[ids[0]].debut, fin: p.mots[ids[ids.length - 1]].fin, cri: !!cri.get(p.mots[ids[0]].ligne), coul: p.coulBloc?.find(([r]) => r.test(txt))?.[1] ?? null};
	};
	for (let i = 0; i < p.mots.length; i++) {
		const a = p.mots[i], b = p.mots[i + 1];
		const cr = !!cri.get(a.ligne);
		const max = cr ? 8 : 10; // un cri gros : blocs plus courts
		if (b && b.ligne === a.ligne && !finPhrase(a.mot) && a.mot.length + b.mot.length <= max && b.debut - a.fin < 0.25) {out.push(mk([i, i + 1])); i++;}
		else out.push(mk([i]));
	}
	return out;
};

export const SousTitresAC: React.FC<SousTitresACProps & {f?: number}> = (props) => {
	const fr = useCurrentFrame();
	const cfg = useVideoConfig();
	const fps = props.fps ?? cfg.fps; // cadence de la composition (30 en 30 i/s : rendu identique ; 120 pour le flou)
	const t = (props.f ?? fr) / fps;
	const blocs = useMemo(() => construireBlocs(props), [props.mots, props.lignes, props.motsCles, props.cris, props.coulBloc]);
	let j = -1; for (let q = 0; q < blocs.length; q++) if (t >= blocs[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = blocs[j], suiv = blocs[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	if (props.tFin !== undefined && t > props.tFin) return null;
	const dt = t - b.debut;
	const s = interpolate(spring({frame: Math.round(dt * fps), fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const cle = props.couleurCle ?? "#ffd21f";
	const base = b.coul ?? "#ffffff";
	const cc = props.couleurCri ?? "#ff3b30";
	const tr = b.cri && dt >= 0 && dt < 0.3 ? (1 - dt / 0.3) * 2.5 : 0;
	const dx = tr * Math.sin(dt * 90), dy = tr * Math.cos(dt * 110);
	const taille = b.cri ? 140 : 104;
	const trait = b.cri ? 22 : 16;
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: props.st ? props.st(t) : 1250}}>
			<div style={{transform: `translate(${dx}px, ${dy}px) scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: taille, lineHeight: 1, WebkitTextStroke: `${trait}px #0d0d10`, paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>
				{b.mots.map((w, k) => <span key={k} style={{color: b.cri ? cc : w.cle ? cle : base}}>{k ? " " : ""}{w.m}</span>)}
			</div>
		</AbsoluteFill>
	);
};
