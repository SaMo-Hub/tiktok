// HÉROS — notre personnage, écrit de zéro le 14/12/2026 (plus une copie de TOI) : dessin 2D découpé posé sur le décor 3D,
// mais pensé en volume : il tourne (tour 0 = face, 0,5 = trois-quarts, 1 = profil, vers la droite de l'image ; `miroir` pour la gauche),
// le bras du fond passe DERRIÈRE le torse, le bras de devant est soudé à l'épaule (pas de contour entre manche et torse),
// et chaque pièce porte une ombre franche du côté opposé à la lumière.
// Unités : origine entre les pieds, y vers le bas (SVG), hauteur ≈ 520. Angles : 0 = vers le bas, positif = vers la droite de l'image.
import React from "react";
import {EXPRESSIONS, YeuxExpr, YeuxRef} from "./Yeux";
import {Pin, PinE} from "./Pin";

export let TRAIT = "#3a1f2e";
let T = 6.5;
/** Règle le trait de TOUS les personnages dessinés ensuite (une seule direction artistique par image). DA « autocollant » : ("#141018", 9). */
export const reglerTrait = (couleur = "#3a1f2e", ep = 6.5) => {TRAIT = couleur; T = ep;};
const rad = (d: number) => (d * Math.PI) / 180;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
type P = [number, number];
const bout = (o: P, ang: number, l: number): P => [o[0] + Math.sin(rad(ang)) * l, o[1] + Math.cos(rad(ang)) * l];
const chemin = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
/** Assombrit une couleur #rrggbb (k = 0,82 : ombre franche des vêtements). */
export const fonce = (c: string, k = 0.82) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
let compteur = 0;
const useId = () => React.useMemo(() => `h${compteur++}`, []);

/** Membre à deux segments : contour, aplat, puis ombre franche sur le bord gauche (la lumière vient de la droite). */
const Boudin: React.FC<{pts: P[]; ep: number; couleur: string}> = ({pts, ep, couleur}) => (<g fill="none" strokeLinecap="round" strokeLinejoin="round">
	<path d={chemin(pts)} stroke={TRAIT} strokeWidth={ep + T} />
	<path d={chemin(pts)} stroke={fonce(couleur)} strokeWidth={ep - T} />
	<path d={chemin(pts)} stroke={couleur} strokeWidth={(ep - T) * 0.62} transform={`translate(${(ep - T) * 0.19} ${-(ep - T) * 0.06})`} />
</g>);

export type Membre = [number, number];
export type Geste = "moufle" | "index" | "ouverte" | "poing";
export type Pose = {mainDevant?: Geste; mainFond?: Geste; brasDevant?: Membre; brasFond?: Membre; jambeDevant?: Membre; jambeFond?: Membre; buste?: number; tete?: number; saut?: number; /** couleur d'une casquette tenue dans la main de devant */ tenu?: string};
export type Yeux = "ouvert" | "blase" | "content" | "surpris" | "colere" | "triste";
export type Bouche = "sourire" | "malin" | "parle" | "o" | "ligne" | "dents" | "triste";
export type Tenue = {peau?: string; haut: string; bas: string; chaussures: string; cheveux: string; coiffure?: "epi" | "carre" | "couettes" | "ras" | "couronne" | "long" | "chignon" | "meche" | "brosse"; capuche?: boolean; cordons?: string; joues?: string; casquette?: string; /** manches courtes : l'avant-bras est nu */ manches?: "courtes"; /** bande de couleur sur le torse */ bande?: string; /** motif rond sur le torse */ logo?: string; /** largeur du torse (1 = normal, 1,25 = costaud) */ carrure?: number; /** coupe du haut */ hautType?: "sweat" | "tee" | "chemise" | "gilet" | "veste"; /** couleur du vêtement de dessous (gilet, veste) */ dessous?: string; cravate?: string; lunettes?: string; moustache?: string};
export const TENUE_TOI: Tenue = {haut: "#ff8a1f", bas: "#31406e", chaussures: "#f4f1ea", cheveux: "#5a3524", coiffure: "epi", capuche: true, cordons: "#fff3d6"};
type Expr = {/** clignement : 0 ouvert, 1 fermé */ cligne?: number; expr?: string; yeuxRef?: number; formeYeux?: number; styleYeux?: 1 | 2 | 3 | 4 | 5; iris?: string; yeux?: Yeux; bouche?: Bouche; ouvre?: number; regard?: [number, number]};

// ---------------------------------------------------------------- la tête : un galet (plus large que haut), pas un cercle
const LT = 105, HT = 94;
export const Tete: React.FC<Tenue & Expr & {tour?: number}> = (p) => {
	const id = useId(), a = p.tour ?? 0.5, peau = p.peau ?? "#fff3e4";
	const fx = a * 44, [gx, gy] = p.regard ?? [0, 0], yeux = p.yeux ?? "ouvert", bouche = (p.expr ? (EXPRESSIONS[p.expr]?.bouche as Bouche) : undefined) ?? p.bouche ?? "sourire", ouvre = p.ouvre ?? 0.6;
	const trait = {stroke: TRAIT, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none"};
	// ---- essais de styles d'yeux (14/12/2026, d'après cinq planches d'inspiration de Sacha ; formes redessinées, rien de recopié)
	const oeilS = (cote: -1 | 1) => {
		const st = p.styleYeux ?? 5, k = cote === 1 ? 1 - a * 0.42 : 1 - a * 0.08, colle = st === 1 || st === 5;
		const ecart = yeux === "ouvert" || yeux === "surpris" ? 0 : yeux === "content" ? 9 : 7; // yeux collés seulement grands ouverts : sous une paupière ou fermés, on les écarte, sinon ils se fondent en une seule forme
		const esp = colle ? (st === 1 ? 27 : 31) + ecart : 44, x = fx + cote * esp * (cote === 1 ? 1 - a * 0.3 : 1 - a * 0.1), y = colle ? 8 : 12;
		const gros = yeux === "surpris" ? 1.1 : 1;
		const [rx0, ry0] = ([[26, 35], [31, 31], [26, 32], [26, 31], [31, 37]] as const)[st - 1];
		const rx = rx0 * k * gros, ry = ry0 * gros, iris = p.iris ?? ["#bfe6ff", "#ff9a2e", "#2f6bff", "#2fb4ff", "#000000"][st - 1];
		if (yeux === "content") return <path d={`M ${x - rx * 0.8} ${y + 2} Q ${x} ${y - 30} ${x + rx * 0.8} ${y + 2}`} {...trait} strokeWidth={8.5} />;
		const px = x + (colle ? -cote * 6 : 2) * k + gx * k, py = y + (colle ? 5 : 3) + gy, petit = yeux === "surpris" ? 0.7 : 1;
		const pacman = (r1: number, r2: number, fond: string) => <><ellipse cx={px} cy={py} rx={r1} ry={r2} fill={TRAIT} /><polygon points={`${px},${py} ${px - r1 * 1.3},${py - r2 * 0.15} ${px - r1 * 0.75},${py - r2 * 1.2}`} fill={fond} /></>;
		// forme du contour de l'œil (essai du 14/12/2026) : 1 ovale, 2 demi-lune, 3 gélule, 4 goutte, 5 amande, 6 trapèze, 7 rond, 8 carré doux, 9 masque
		const c = cote, w = rx * 0.8, rr = (rx + ry) * 0.46;
		const contour = ({
			2: `M ${x - rx} ${y - ry * 0.35} L ${x + rx} ${y - ry * 0.35} A ${rx} ${ry * 1.3} 0 0 1 ${x - rx} ${y - ry * 0.35} Z`,
			3: `M ${x - w} ${y - ry + w} A ${w} ${w} 0 0 1 ${x + w} ${y - ry + w} L ${x + w} ${y + ry - w} A ${w} ${w} 0 0 1 ${x - w} ${y + ry - w} Z`,
			4: `M ${x + c * rx * 0.9} ${y - ry * 1.05} Q ${x + c * rx * 1.15} ${y + ry} ${x} ${y + ry} Q ${x - c * rx * 1.2} ${y + ry} ${x - c * rx * 0.9} ${y - ry * 0.1} Q ${x - c * rx * 0.6} ${y - ry * 0.9} ${x + c * rx * 0.9} ${y - ry * 1.05} Z`,
			5: `M ${x - c * rx * 1.05} ${y + ry * 0.25} Q ${x - c * rx * 0.3} ${y - ry} ${x + c * rx * 1.25} ${y - ry * 0.5} Q ${x + c * rx * 0.7} ${y + ry} ${x - c * rx * 0.2} ${y + ry * 0.8} Q ${x - c * rx * 0.9} ${y + ry * 0.75} ${x - c * rx * 1.05} ${y + ry * 0.25} Z`,
			6: `M ${x - c * rx} ${y - ry * 0.3} L ${x + c * rx * 1.1} ${y - ry * 0.85} L ${x + c * rx * 0.95} ${y + ry * 0.55} Q ${x} ${y + ry} ${x - c * rx * 0.85} ${y + ry * 0.6} Z`,
			7: `M ${x - rr} ${y} A ${rr} ${rr} 0 1 0 ${x + rr} ${y} A ${rr} ${rr} 0 1 0 ${x - rr} ${y} Z`,
			8: `M ${x - rx + 12} ${y - ry * 0.85} H ${x + rx - 12} Q ${x + rx} ${y - ry * 0.85} ${x + rx} ${y - ry * 0.85 + 12} V ${y + ry * 0.85 - 12} Q ${x + rx} ${y + ry * 0.85} ${x + rx - 12} ${y + ry * 0.85} H ${x - rx + 12} Q ${x - rx} ${y + ry * 0.85} ${x - rx} ${y + ry * 0.85 - 12} V ${y - ry * 0.85 + 12} Q ${x - rx} ${y - ry * 0.85} ${x - rx + 12} ${y - ry * 0.85} Z`,
			9: `M ${x - c * rx} ${y - ry} L ${x} ${y - ry} A ${rx} ${ry} 0 0 ${c > 0 ? 1 : 0} ${x} ${y + ry} L ${x - c * rx} ${y + ry} Z`,
		} as Record<number, string>)[p.formeYeux ?? 1] ?? `M ${x - rx} ${y} A ${rx} ${ry} 0 1 0 ${x + rx} ${y} A ${rx} ${ry} 0 1 0 ${x - rx} ${y} Z`;
		const dedans = () => {
			switch (st) {
				case 1: return (<><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#ffffff" /><ellipse cx={x - 5} cy={y + 5} rx={rx} ry={ry} fill="none" stroke={iris} strokeWidth={9} />
					<g transform={`translate(${px} ${py}) scale(${k * petit} ${petit}) translate(${-px} ${-py})`}>{pacman(13, 18, "#ffffff")}</g></>);
				case 2: return (<><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#f6efe2" /><rect x={x - 40} y={y - 60} width={80} height={54} fill="#b9bfd0" />
					<g transform={`translate(${px} ${py}) scale(${k * petit} ${petit}) translate(${-px} ${-py})`}><circle cx={px} cy={py} r={19} fill={fonce(iris, 0.72)} /><circle cx={px} cy={py} r={15.5} fill={iris} />
						<path d={`M ${px - 9} ${py + 8} Q ${px} ${py + 14} ${px + 9} ${py + 8}`} stroke="#7df0e0" strokeWidth={3} strokeDasharray="5 3" fill="none" />{pacman(9.5, 9.5, iris)}
						<ellipse cx={px + 12} cy={py - 12} rx={5} ry={3.6} fill="#ffffff" /><circle cx={px - 13} cy={py + 9} r={2.4} fill="#ffffff" /></g></>);
				case 3: return (<><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#ffffff" /><rect x={x - 40} y={y - 60} width={80} height={48} fill="#e3cfe6" />
					<clipPath id={`${id}i${cote}`}><ellipse cx={px} cy={py + 1} rx={18 * k * petit} ry={25 * petit} /></clipPath>
					<g clipPath={`url(#${id}i${cote})`}><rect x={px - 30} y={py - 30} width={60} height={24} fill={fonce(iris, 0.62)} /><rect x={px - 30} y={py - 6} width={60} height={14} fill={iris} /><rect x={px - 30} y={py + 8} width={60} height={30} fill="#49d8ff" /></g>
					<path d={`M ${px} ${py - 9} l 3 6 l 6.5 1 l -4.8 4.6 l 1.2 6.6 l -5.9 -3.2 l -5.9 3.2 l 1.2 -6.6 l -4.8 -4.6 l 6.5 -1 Z`} fill="#ffffff" transform={`translate(${px} ${py}) scale(${1.05 * k * petit} ${1.05 * petit}) translate(${-px} ${-py})`} /></>);
				case 4: return (<><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#f4f0ff" />
					<g transform={`translate(${px} ${py}) scale(${k * petit} ${petit}) translate(${-px} ${-py})`}><ellipse cx={px} cy={py} rx={16} ry={21} fill={iris} stroke={TRAIT} strokeWidth={4.5} /><ellipse cx={px} cy={py} rx={10.5} ry={15} fill={fonce(iris, 0.7)} /><ellipse cx={px} cy={py} rx={6} ry={10} fill="#ffffff" /></g></>);
				default: return (<><rect x={x - 60} y={y - 60} width={120} height={120} fill="#ffffff" />
					<ellipse cx={px} cy={py} rx={14 * k * petit} ry={19 * petit} fill={TRAIT} /><circle cx={px + 4 * k} cy={py - 8} r={3.6} fill="#ffffff" /></>);
			}
		};
		const sansBord = st === 3, ep = st === 2 ? 7.5 : st === 4 ? 4.5 : 6;
		const coupe = yeux === "blase" ? y - ry * 0.18 : null;
		return (<g transform={`translate(0 ${y}) scale(1 ${1 - 0.93 * (p.cligne ?? 0)}) translate(0 ${-y})`}>
			<clipPath id={`${id}s${cote}`}>{yeux === "colere" ? <polygon points={`${x - cote * 44},${y - ry * 0.05} ${x + cote * 44},${y - ry * 0.95} ${x + cote * 44},${y + 60} ${x - cote * 44},${y + 60}`} />
				: yeux === "triste" ? <polygon points={`${x - cote * 44},${y - ry * 0.85} ${x + cote * 44},${y - ry * 0.15} ${x + cote * 44},${y + 60} ${x - cote * 44},${y + 60}`} />
				: <rect x={x - 50} y={coupe ?? y - 70} width={100} height={140} />}</clipPath>
			{st === 1 && <ellipse cx={x - 6} cy={y + 6} rx={rx} ry={ry} fill="#ff4fa3" stroke={TRAIT} strokeWidth={ep} />}
			<clipPath id={`${id}e${cote}`}><path d={contour} /></clipPath>
			<g clipPath={`url(#${id}s${cote})`}><g clipPath={`url(#${id}e${cote})`}>{dedans()}</g>{!sansBord && <path d={contour} fill="none" stroke={TRAIT} strokeWidth={ep} strokeLinejoin="round" />}</g>
			{sansBord && yeux !== "blase" && yeux !== "colere" && yeux !== "triste" && (<>
				<path d={`M ${x - rx - 2} ${y - 4} Q ${x - rx * 0.6} ${y - ry - 6} ${x} ${y - ry - 4} Q ${x + rx * 0.7} ${y - ry - 4} ${x + rx + 3} ${y - 6}`} {...trait} strokeWidth={9.5} />
				<path d={`M ${x - cote * (rx + 1)} ${y - 8} l ${-cote * 10} ${-7}`} {...trait} strokeWidth={7} /></>)}
			{sansBord && <path d={`M ${x - rx * 0.8} ${y + ry + 1} Q ${x} ${y + ry + 6} ${x + rx * 0.8} ${y + ry + 1}`} {...trait} strokeWidth={3.5} />}
			{st === 4 && yeux !== "colere" && [0.2, 0.75].map((u) => <path key={u} d={`M ${x - cote * rx * u - 4} ${y - ry * Math.sqrt(1 - u * u) + 1} l ${-cote * 5 + 2} -11 l 7 9 Z`} fill="#f4f0ff" stroke={TRAIT} strokeWidth={3.5} strokeLinejoin="round" />)}
			{coupe !== null && <line x1={x - rx - 3} y1={coupe} x2={x + rx + 3} y2={coupe} {...trait} strokeWidth={sansBord ? 9.5 : 8} />}
			{yeux === "colere" && <line x1={x - cote * (rx + 4)} y1={y - ry * 0.05 - (rx + 4) * 0.01} x2={x + cote * (rx + 4)} y2={y - ry * 0.95} {...trait} strokeWidth={sansBord ? 9.5 : 8} />}
			{yeux === "triste" && <line x1={x - cote * (rx + 4)} y1={y - ry * 0.85} x2={x + cote * (rx + 4)} y2={y - ry * 0.15} {...trait} strokeWidth={sansBord ? 9.5 : 8} />}
		</g>);
	};
	const oeil = (cote: -1 | 1) => {
		if (p.styleYeux || p.formeYeux) return oeilS(cote);
		// cote 1 = l'œil du fond (vers la droite), écrasé par la rotation
		const k = cote === 1 ? 1 - a * 0.42 : 1 - a * 0.08, x = fx + cote * 39 * (cote === 1 ? 1 - a * 0.3 : 1 - a * 0.1), y = 4;
		const rx = 19 * k * (yeux === "surpris" ? 1.12 : 1), ry = yeux === "surpris" ? 29 : 25;
		if (yeux === "content") return <path d={`M ${x - rx} ${y + 6} Q ${x} ${y - 24} ${x + rx} ${y + 6}`} {...trait} strokeWidth={8} />;
		const coupe = yeux === "blase" ? y - 4 : yeux === "triste" ? y - 13 : null, rp = (yeux === "surpris" ? 7.5 : 11.5) * Math.min(1, k + 0.15);
		return (<g>
			<clipPath id={`${id}o${cote}`}>{yeux === "colere"
				? <polygon points={`${x - cote * 34},${y - 4} ${x + cote * 34},${y - 26} ${x + cote * 34},${y + 50} ${x - cote * 34},${y + 50}`} />
				: yeux === "triste" ? <polygon points={`${x - cote * 34},${y - 20} ${x + cote * 34},${y - 4} ${x + cote * 34},${y + 50} ${x - cote * 34},${y + 50}`} />
				: <rect x={x - 40} y={coupe ?? y - 60} width={80} height={120} />}</clipPath>
			<g clipPath={`url(#${id}o${cote})`}>
				<ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#ffffff" stroke={TRAIT} strokeWidth={5.5} />
				<circle cx={x + (3 + gx) * k} cy={y + 3 + gy} r={rp} fill={TRAIT} />
				<circle cx={x + (3 + gx) * k - rp * 0.35} cy={y + gy - rp * 0.2} r={rp * 0.34} fill="#ffffff" />
			</g>
			{yeux === "blase" && <line x1={x - rx - 3} y1={y - 4} x2={x + rx + 3} y2={y - 4} {...trait} strokeWidth={7.5} />}
			{yeux === "colere" && <line x1={x - cote * (rx + 4)} y1={y - 8} x2={x + cote * (rx + 4)} y2={y - 22} {...trait} strokeWidth={7.5} />}
			{yeux === "triste" && <line x1={x - cote * (rx + 4)} y1={y - 18} x2={x + cote * (rx + 4)} y2={y - 7} {...trait} strokeWidth={7.5} />}
		</g>);
	};
	const sourcil = (cote: -1 | 1) => {
		const k = cote === 1 ? 1 - a * 0.4 : 1, x = fx + cote * 40 * (cote === 1 ? 1 - a * 0.3 : 1 - a * 0.1);
		const [h0, pente] = ({ouvert: [-38, 3], blase: [-30, -2], content: [-42, 5], surpris: [-50, 4], colere: [-30, -11], triste: [-38, 10]} as Record<Yeux, [number, number]>)[yeux];
		const h = h0 - (p.styleYeux || p.formeYeux ? 4 : 0);
		return <path d={`M ${x - 17 * k} ${h + cote * pente} Q ${x} ${h - 7} ${x + 17 * k} ${h - cote * pente}`} {...trait} strokeWidth={9} />;
	};
	const bx = fx + 2 + a * 6, by = p.expr ? 64 : p.yeuxRef ? 66 : p.styleYeux || p.formeYeux ? 62 : 52, kb = 1 - a * 0.22;
	const laBouche = () => {
		switch (bouche) {
			case "ligne": return <path d={`M ${bx - 15 * kb} ${by} L ${bx + 15 * kb} ${by}`} {...trait} strokeWidth={7} />;
			case "triste": return <path d={`M ${bx - 17 * kb} ${by + 6} Q ${bx} ${by - 9} ${bx + 17 * kb} ${by + 6}`} {...trait} strokeWidth={7} />;
			case "malin": return <path d={`M ${bx - 18 * kb} ${by + 1} Q ${bx} ${by + 12} ${bx + 20 * kb} ${by - 9}`} {...trait} strokeWidth={7} />;
			case "o": return <ellipse cx={bx} cy={by + 2} rx={9 * kb} ry={12} fill="#7a2338" stroke={TRAIT} strokeWidth={5} />;
			case "dents": return (<g><rect x={bx - 22 * kb} y={by - 9} width={44 * kb} height={20} rx={7} fill="#ffffff" stroke={TRAIT} strokeWidth={5} />
				<line x1={bx - 21 * kb} y1={by + 1} x2={bx + 21 * kb} y2={by + 1} stroke={TRAIT} strokeWidth={3} /></g>);
			case "parle": {
				const h = 8 + ouvre * 24;
				return (<g><path id={`${id}b`} d={`M ${bx - 20 * kb} ${by - 4} Q ${bx} ${by + 2} ${bx + 20 * kb} ${by - 4} Q ${bx + 16 * kb} ${by + h} ${bx} ${by + h} Q ${bx - 16 * kb} ${by + h} ${bx - 20 * kb} ${by - 4} Z`} fill="#7a2338" stroke={TRAIT} strokeWidth={5} strokeLinejoin="round" />
					<clipPath id={`${id}cb`}><use href={`#${id}b`} /></clipPath>
					<g clipPath={`url(#${id}cb)`}><ellipse cx={bx} cy={by + h + 3} rx={12 * kb} ry={9} fill="#ff8fa3" /><rect x={bx - 14 * kb} y={by - 6} width={28 * kb} height={9} fill="#ffffff" /></g></g>);
			}
			default: return <path d={`M ${bx - 19 * kb} ${by - 2} Q ${bx} ${by + 17} ${bx + 19 * kb} ${by - 2}`} {...trait} strokeWidth={7} />;
		}
	};
	const cheveux = p.cheveux, coif = p.coiffure ?? "epi", dx = -a * 26; // la masse des cheveux recule quand la tête tourne
	return (<g>
		{coif === "long" && <path d={`M ${-LT - 14 + dx * 0.4} ${-20} Q ${-LT - 20 + dx * 0.4} ${-HT - 20} ${dx * 0.5} ${-HT - 16} Q ${LT + 20 + dx} ${-HT - 20} ${LT + 14 + dx} ${-20} L ${LT + 6 + dx} ${118} Q ${dx} ${134} ${-LT - 6 + dx * 0.4} ${118} Z`} fill={fonce(cheveux, 0.85)} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />}
		{coif === "chignon" && <circle cx={dx * 1.6 - 6} cy={-HT - 22} r={38} fill={cheveux} stroke={TRAIT} strokeWidth={T} />}
		{coif === "brosse" && <path d={`M ${-70 + dx} ${-HT + 16} L ${-66 + dx} ${-HT - 8} ${[0, 1, 2, 3, 4, 5, 6].map((i) => `L ${-54 + i * 19 + dx} ${-HT - 6 - (i % 2) * 9}`).join(" ")} L ${68 + dx} ${-HT - 8} L ${70 + dx} ${-HT + 16} Z`} fill={cheveux} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />}
		{coif === "couettes" && [-1, 1].map((c) => <ellipse key={c} cx={c * (LT + 10) + dx * (c === 1 ? 2.6 : 0.4)} cy={-10} rx={30} ry={40} fill={cheveux} stroke={TRAIT} strokeWidth={T} />)}
		{/* l'oreille de devant (celle du fond disparaît en tournant) */}
		<ellipse cx={-LT + 2 + a * 58} cy={10} rx={15} ry={19} fill={fonce(peau, 0.9)} stroke={TRAIT} strokeWidth={T} />
		{a < 0.3 && <ellipse cx={LT - 2} cy={10} rx={15} ry={19} fill={peau} stroke={TRAIT} strokeWidth={T} />}
		<clipPath id={`${id}t`}><rect x={-LT} y={-HT} width={LT * 2} height={HT * 2} rx={90} ry={86} /></clipPath>
		<rect x={-LT} y={-HT} width={LT * 2} height={HT * 2} rx={90} ry={86} fill={fonce(peau, 0.86)} />
		<g clipPath={`url(#${id}t)`}>
			<rect x={-LT + 20} y={-HT - 12} width={LT * 2} height={HT * 2} rx={90} ry={86} fill={peau} />
			{p.joues !== "" && [-1, 1].map((c) => <ellipse key={c} cx={fx + c * 62 * (c === 1 ? 1 - a * 0.35 : 1)} cy={36} rx={17} ry={10} fill={p.joues ?? "#ff9c8a"} opacity={0.55} />)}
			{/* calotte de cheveux : coupée par le crâne, frange en dents */}
			{(coif === "long" || coif === "chignon" || coif === "meche") && <path d={`M ${-LT - 10} ${-HT - 10} H ${LT + 10} V ${-36} Q ${56 + dx + fx * 0.5} ${-76} ${-6 + dx + fx * 0.4} ${-56} Q ${-58 + dx} ${-40} ${-LT - 10} ${coif === "long" ? 30 : -4} Z`} fill={cheveux} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />}
			{coif === "brosse" && <path d={`M ${-LT - 10} ${-HT - 10} H ${LT + 10} V ${-56} Q 0 ${-70} ${-LT - 10} ${-40} Z`} fill={cheveux} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />}
			{(coif === "epi" || coif === "carre" || coif === "couettes") && <path d={`M ${-LT - 10} ${-HT - 10} H ${LT + 10} V ${-52} L ${78 + dx} ${-44} L ${60 + dx + fx * 0.5} ${-64} L ${36 + dx + fx * 0.5} ${-46} L ${12 + dx + fx * 0.5} ${-66} L ${-14 + dx + fx * 0.4} ${-48} L ${-40 + dx + fx * 0.3} ${-62} L ${-62 + dx + fx * 0.2} ${coif === "carre" ? 60 : -30} L ${-LT - 10} ${coif === "carre" ? 70 : -8} Z`} fill={cheveux} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />}
			{coif === "ras" && <path d={`M ${-LT - 10} ${-HT - 10} H ${LT + 10} V ${-62} Q 0 ${-78} ${-LT - 10} ${-40} Z`} fill={cheveux} opacity={0.5} />}
		</g>
		<rect x={-LT} y={-HT} width={LT * 2} height={HT * 2} rx={90} ry={86} fill="none" stroke={TRAIT} strokeWidth={T} />
		{coif === "couronne" && [-1, 1].map((c) => (c === 1 && a > 0.6) ? null : <path key={c} d={`M ${c * (LT - 18) - a * 30 * (c === 1 ? 1 : 0.2)} ${-52} q ${c * 34} ${-6} ${c * 38} ${34} q ${c * 4} ${30} ${-c * 14} ${44} q ${-c * 4} ${-40} ${-c * 24} ${-78} Z`} fill={cheveux} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />)}
		{p.casquette && <g stroke={TRAIT} strokeWidth={T} strokeLinejoin="round"><path d={`M ${fx - 66 + a * 30} ${-40} Q ${fx + 10 + a * 30} ${-16 - a * 8} ${fx + 86 + a * 44} ${-38} Q ${fx + 10 + a * 30} ${-66} ${fx - 66 + a * 30} ${-40} Z`} fill={fonce(p.casquette, 0.8)} />
			<path d={`M ${-LT + 2} ${-38} Q ${-LT + 4} ${-HT - 26} 0 ${-HT - 26} Q ${LT - 4} ${-HT - 26} ${LT - 2} ${-38} Q 0 ${-58} ${-LT + 2} ${-38} Z`} fill={p.casquette} /></g>}
		{coif === "epi" && !p.casquette && <path d={`M ${-30 + dx} ${-HT + 3} Q ${-34 + dx} ${-HT - 34} ${-4 + dx} ${-HT - 40} Q ${-12 + dx} ${-HT - 22} ${6 + dx} ${-HT - 14} Q ${14 + dx} ${-HT - 36} ${40 + dx} ${-HT - 30} Q ${26 + dx} ${-HT - 14} ${30 + dx} ${-HT + 3} Z`} fill={cheveux} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />}
		{p.expr ? <g transform={`translate(${fx} 6)`}><YeuxExpr e={p.expr} a={a} regard={p.regard} /></g> : p.yeuxRef ? <g transform={`translate(${fx} 12)`}><YeuxRef n={p.yeuxRef} a={a} regard={p.regard} /></g> : <>{sourcil(-1)}{sourcil(1)}{oeil(-1)}{oeil(1)}</>}
		{p.moustache && <path d={`M ${bx - 34 * kb} ${by - 14} Q ${bx - 16 * kb} ${by - 30} ${bx} ${by - 20} Q ${bx + 16 * kb} ${by - 30} ${bx + 34 * kb} ${by - 14} Q ${bx + 14 * kb} ${by - 2} ${bx} ${by - 10} Q ${bx - 14 * kb} ${by - 2} ${bx - 34 * kb} ${by - 14} Z`} fill={p.moustache} stroke={TRAIT} strokeWidth={4.5} strokeLinejoin="round" />}
		<g transform={`translate(0 ${p.moustache ? 12 : 0})`}>{laBouche()}</g>
		{p.lunettes && (() => {const xg = fx - 34 * (1 - a * 0.1), xd = fx + 34 * (1 - a * 0.3), rd = 37 * (1 - a * 0.3); return (<g fill="#ffffff22" stroke={p.lunettes} strokeWidth={6}>
			<ellipse cx={xg} cy={9} rx={37} ry={39} /><ellipse cx={xd} cy={9} rx={rd} ry={39} />
			<path d={`M ${xg + 37} ${4} Q ${(xg + 37 + xd - rd) / 2} ${-4} ${xd - rd} ${4} M ${xg - 37} ${4} L ${-LT + 10 + a * 58} ${-2}`} fill="none" /></g>);})()}
	</g>);
};

/** La main, au bout du bras (origine au poignet, elle prolonge l'avant-bras). `geste` : moufle (repos), index tendu, main ouverte, poing. */
const Main: React.FC<{ang: number; peau: string; geste?: Geste}> = ({ang, peau, geste = "moufle"}) => (<g transform={`rotate(${-ang})`} stroke={TRAIT} strokeLinejoin="round" strokeLinecap="round" strokeWidth={T * 0.8} fill={peau}>
	{geste === "ouverte" && [-27, -10, 8, 25].map((d, i) => <rect key={i} x={-6.5} y={14} width={13} height={i === 1 || i === 2 ? 34 : 29} rx={6.5} transform={`rotate(${-d} 0 14)`} />)}
	{geste === "index" && <rect x={-19} y={14} width={14} height={44} rx={7} transform="rotate(8 -12 14)" />}
	{geste !== "index" && <ellipse cx={-17} cy={geste === "poing" ? 12 : 4} rx={9} ry={geste === "ouverte" ? 15 : 13} transform={`rotate(${geste === "ouverte" ? 48 : 30} -17 4)`} />}
	{geste === "poing" || geste === "index" ? <rect x={-20} y={-6} width={40} height={36} rx={14} /> : <path d="M -19 -6 Q -22 30 0 31 Q 22 30 19 -6 Z" />}
	{geste === "moufle" && <path d="M -5 31 V 19 M 7 30 V 19" fill="none" strokeWidth={3.5} />}
	{geste === "poing" && <path d="M -8 30 V 20 M 2 30 V 20 M 11 29 V 20" fill="none" strokeWidth={3.5} />}
	{geste === "index" && <><path d="M 0 30 V 21 M 9 30 V 21" fill="none" strokeWidth={3.5} /><ellipse cx={4} cy={8} rx={13} ry={8} /></>}
</g>);
const Chaussure: React.FC<{c: string; dir: number; k: number}> = ({c, dir, k}) => (<g transform={`scale(${dir * k} 1)`} strokeLinejoin="round">
	<path d="M -30 -20 L 10 -20 Q 58 -14 64 8 L 64 22 L -30 22 Z" fill={c} stroke={TRAIT} strokeWidth={T} />
	<path d="M -30 10 L 64 10 L 64 22 L -30 22 Z" fill="#ffffff" stroke={TRAIT} strokeWidth={T * 0.8} />
	<path d="M 8 -16 L 2 -2 M 22 -12 L 17 0" stroke={fonce(c, 0.7)} strokeWidth={4.5} strokeLinecap="round" fill="none" />
</g>);

// ---------------------------------------------------------------- le corps
type Props = Tenue & Expr & {/** rotation de tout le personnage autour de ses pieds, en degrés (−90 = couché sur le dos, tête à gauche) */ rotation?: number; pin?: PinE; yeuxK?: number; ombreDure?: boolean; x: number; y: number; s?: number; tour?: number; miroir?: boolean; pose?: Pose; ombre?: boolean};
export const Heros: React.FC<Props> = (p) => {
	const id = useId(), a = p.tour ?? 0.5, s = p.s ?? 1, pose = p.pose ?? {}, peau = p.peau ?? "#fff3e4";
	const LJ = 74, LB1 = 78, LB2 = 80, EJ = 50, EB = 44;
	const type = p.hautType ?? (p.manches === "courtes" ? "tee" : "sweat"), courtes = type === "tee" || p.manches === "courtes", kc = p.carrure ?? 1, cx = a * 26;
	const yH = -150, yT = yH - 168, yE = yT + 44, lt = mix(152, 118, a) * kc, lb = lt + 14;
	const xDev = mix(-lt / 2 + 4, -6, a), xFond = mix(lt / 2 - 4, 14, a); // épaules
	const jDev = mix(-34, -8, a), jFond = mix(34, 14, a);
	const jambe = (x: number, m: Membre, dir: number) => {
		const o: P = [x, yH + 4], g = bout(o, m[0], LJ), pied = bout(g, m[1], LJ);
		return (<g><Boudin pts={[o, g, bout(g, m[1], LJ - 30)]} ep={EJ} couleur={p.bas} />
			<g transform={`translate(${pied[0]} ${pied[1] - 2}) rotate(${-m[1]})`}><Chaussure c={p.chaussures} dir={dir} k={mix(0.72, 1, a)} /></g></g>);
	};
	const bras = (x: number, m: Membre, geste?: Geste, objet?: string) => {
		const o: P = [x, yE], coude = bout(o, m[0], LB1), fin = bout(coude, m[1], LB2 - 40), poignet = bout(coude, m[1], LB2 - 36), main = bout(coude, m[1], LB2 - 20);
		return (<g>
			<g transform={`translate(${bout(main, m[1], 4)[0]} ${bout(main, m[1], 4)[1]})`}><Main ang={m[1]} peau={peau} geste={geste} /></g>
			{objet && (() => {const c = bout(main, m[1], 30); return (<g transform={`translate(${c[0]} ${c[1]})`} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round">
				<path d="M -44 6 Q -40 -46 4 -48 Q 46 -46 48 6 Q 2 14 -44 6 Z" fill={objet} />
				<path d="M 30 2 Q 70 0 92 14 Q 60 22 24 14 Z" fill={fonce(objet, 0.8)} /></g>);})()}
			{courtes ? (<>
				<Boudin pts={[o, coude, bout(coude, m[1], LB2 - 26)]} ep={EB - 6} couleur={peau} />
				<Boudin pts={[o, bout(o, m[0], LB1 * 0.62)]} ep={EB + 4} couleur={p.haut} />
			</>) : (<>
				<Boudin pts={[o, coude, fin]} ep={EB} couleur={p.haut} />
				{/* poignet de la manche */}
				<path d={chemin([bout(coude, m[1], LB2 - 39), bout(coude, m[1], LB2 - 17)])} stroke={TRAIT} strokeWidth={EB + T + 5} strokeLinecap="butt" fill="none" />
				<path d={chemin([poignet, main])} stroke={fonce(p.haut, 0.88)} strokeWidth={EB - T + 5} strokeLinecap="butt" fill="none" />
			</>)}
		</g>);
	};
	const torse = `M ${-lb / 2} ${yH + 16} L ${-lt / 2} ${yT + 56} Q ${-lt / 2} ${yT} ${-lt / 2 + 56} ${yT} L ${lt / 2 - 56} ${yT} Q ${lt / 2} ${yT} ${lt / 2} ${yT + 56} L ${lb / 2} ${yH + 16} Q 0 ${yH + 30} ${-lb / 2} ${yH + 16} Z`;
	const bD = pose.brasDevant ?? [-7, 3], bF = pose.brasFond ?? [mix(7, 4, a), mix(-3, 8, a)];
	const jD = pose.jambeDevant ?? [mix(-3, 0, a), 0], jF = pose.jambeFond ?? [mix(3, 0, a), 0];
	const face = a < 0.25, dirD = face ? -1 : 1;
	const yC = yT - HT + 30;
	return (<g transform={`translate(${p.x} ${p.y - (pose.saut ?? 0)}) scale(${p.miroir ? -s : s} ${s}) rotate(${p.rotation ?? 0})`} style={p.ombreDure ? {filter: `drop-shadow(${(p.miroir ? -1 : 1) * T}px ${T * 1.2}px 0 ${TRAIT})`} : undefined}>
		{p.ombre && !p.rotation && <ellipse cx={10} cy={(pose.saut ?? 0) / s + 10} rx={130} ry={20} fill="#1a2a12" opacity={0.3} style={{filter: "blur(4px)"}} />}
		{jambe(jFond, jF, 1)}
		{jambe(jDev, jD, dirD)}
		<g transform={`rotate(${pose.buste ?? 0} 0 ${yH})`}>
			{/* le bras du fond : DERRIÈRE le torse dès que le personnage tourne */}
			{!face && bras(xFond, bF, pose.mainFond)}
			<clipPath id={`${id}c`}><path d={torse} /></clipPath>
			<path d={torse} fill={fonce(p.haut)} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />
			<g clipPath={`url(#${id}c)`}>
				<path d={torse} fill={p.haut} transform="translate(20 -4)" />
				{/* bord-côte du bas et poche ventrale */}
				{(type === "sweat" || type === "gilet") && <><rect x={-lb} y={yH - 6} width={lb * 2} height={40} fill={fonce(p.haut, 0.88)} />
					<line x1={-lb} y1={yH - 6} x2={lb} y2={yH - 6} stroke={TRAIT} strokeWidth={4.5} /></>}
				{type === "chemise" && <><line x1={cx} y1={yT} x2={cx} y2={yH + 30} stroke={TRAIT} strokeWidth={4} opacity={0.7} />
					{[0, 1, 2, 3].map((i) => <circle key={i} cx={cx + 9} cy={yT + 58 + i * 34} r={5} fill="#ffffff" stroke={TRAIT} strokeWidth={3} />)}</>}
				{type === "gilet" && <><path d={`M ${cx - 30} ${yT - 4} L ${cx - 12} ${yH + 40} L ${cx + 16} ${yH + 40} L ${cx + 34} ${yT - 4} Z`} fill={p.dessous ?? "#fbf7ee"} stroke={TRAIT} strokeWidth={4.5} strokeLinejoin="round" />
					{[0, 1, 2].map((i) => <circle key={i} cx={cx + 30 - i * 5} cy={yT + 78 + i * 30} r={5.5} fill={fonce(p.haut, 0.7)} stroke={TRAIT} strokeWidth={3} />)}</>}
				{type === "veste" && <><path d={`M ${cx - 36} ${yT - 6} L ${cx + 2} ${yT + 108} L ${cx + 40} ${yT - 6} Z`} fill={p.dessous ?? "#ffffff"} stroke={TRAIT} strokeWidth={4.5} strokeLinejoin="round" />
					{p.cravate && <path d={`M ${cx - 8} ${yT + 22} L ${cx + 12} ${yT + 22} L ${cx + 14} ${yT + 86} L ${cx + 2} ${yT + 102} L ${cx - 10} ${yT + 86} Z`} fill={p.cravate} stroke={TRAIT} strokeWidth={4} strokeLinejoin="round" />}
					<line x1={cx + 2} y1={yT + 108} x2={cx + 2} y2={yH + 30} stroke={TRAIT} strokeWidth={4} /><circle cx={cx + 12} cy={yT + 128} r={5} fill={fonce(p.haut, 0.7)} stroke={TRAIT} strokeWidth={3} /></>}
				{p.bande && <rect x={-lb} y={yT + 64} width={lb * 2} height={34} fill={p.bande} />}
				{p.logo && <circle cx={a * 26 + 4} cy={yT + 84} r={24} fill={p.logo} stroke={TRAIT} strokeWidth={4} />}
				{type === "sweat" && p.capuche !== false && <path d={`M ${a * 22 - 40} ${yH - 6} L ${a * 22 - 30} ${yH - 52} L ${a * 22 + 34} ${yH - 52} L ${a * 22 + 44} ${yH - 6}`} fill="none" stroke={TRAIT} strokeWidth={4.5} strokeLinejoin="round" opacity={0.75} />}
			</g>
			<path d={torse} fill="none" stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />
			{face && Math.abs(bF[0]) <= 120 && bras(xFond, bF, pose.mainFond)}
			{Math.abs(bD[0]) <= 120 && bras(xDev, bD, pose.mainDevant, pose.tenu)}
			{/* soudure de l'épaule : à l'intérieur du torse, le contour de la manche disparaît — le bras sort du vêtement */}
			<g clipPath={`url(#${id}c)`}>
				{[[xDev, bD] as const, ...(face ? [[xFond, bF] as const] : [])].map(([x, m], i) => {const q = bout([x, yE], m[0], 10);
					return <circle key={i} cx={x + (x < 0 ? 9 : -9) * (face ? 1 : 0.4) + (q[0] - x) * 0.3} cy={yE - 2} r={EB / 2 + 5} fill={x < 0 || !face ? fonce(p.haut) : p.haut} />;})}
			</g>
			{/* la capuche, posée sur les épaules derrière la tête, puis les cordons */}
			{p.capuche && <path d={`M ${-lt / 2 - 6 - a * 22} ${yT + 30} Q ${-lt / 2 - 16 - a * 26} ${yT - 34} ${-a * 30} ${yT - 40} Q ${lt / 2 + 4 - a * 40} ${yT - 34} ${lt / 2 - 2 - a * 30} ${yT + 26} Q ${-a * 20} ${yT + 52} ${-lt / 2 - 6 - a * 22} ${yT + 30} Z`} fill={fonce(p.haut, 0.9)} stroke={TRAIT} strokeWidth={T} strokeLinejoin="round" />}
			<g transform={`translate(${a * 12} ${yC}) rotate(${(pose.tete ?? 0) - (p.rotation ?? 0) * 0.72} 0 ${HT * 0.7})`}>{p.pin ? <Pin e={p.pin} yeuxK={p.yeuxK ?? 1.25} cheveux={p.cheveux} corps /> : <Tete {...p} tour={a} />}</g>
			{/* un bras levé passe devant la tête, sinon la main disparaît derrière elle */}
			{Math.abs(bD[0]) > 120 && bras(xDev, bD, pose.mainDevant, pose.tenu)}
			{face && Math.abs(bF[0]) > 120 && bras(xFond, bF, pose.mainFond)}
			{type === "chemise" && [-1, 1].map((c) => <path key={c} d={`M ${cx + a * 14} ${yT + 34} l ${c * 40} ${-10} l ${-c * 8} ${34} Z`} fill={p.haut} stroke={TRAIT} strokeWidth={4.5} strokeLinejoin="round" />)}
			{p.cordons && [-1, 1].map((c) => <g key={c}><line x1={a * 40 + c * 15} y1={yC + HT - 4} x2={a * 40 + c * 18} y2={yC + HT + 40} stroke={TRAIT} strokeWidth={10.5} strokeLinecap="round" />
				<line x1={a * 40 + c * 15} y1={yC + HT - 4} x2={a * 40 + c * 18} y2={yC + HT + 40} stroke={p.cordons} strokeWidth={5} strokeLinecap="round" /></g>)}
		</g>
	</g>);
};
