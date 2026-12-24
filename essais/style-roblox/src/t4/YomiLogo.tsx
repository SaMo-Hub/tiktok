// Le signe de l'Ordre de Yomi (a62) : une porte en ogive dont les deux battants, en s'écartant, dessinent une goutte d'eau en creux ; une petite goutte
// pleine y veille comme un œil. Tout motif des tenues est un MORCEAU de ce signe. Dessin original. Unité : le signe tient dans x ±0,62 et y ±1 (y en haut).
import React from "react";
import {AbsoluteFill} from "remotion";

type G = CanvasRenderingContext2D;
/** Battant droit (le gauche est son miroir). */
export const BATTANT = "M0.035 1 C0.2 0.72 0.62 0.5 0.62 -0.06 L0.62 -1 L0.035 -1 L0.035 -0.66 C0.36 -0.64 0.4 -0.26 0.25 -0.02 C0.16 0.13 0.05 0.26 0.035 0.46 Z";
export const GOUTTE = "M0 0.24 C0.03 0.02 0.2 -0.12 0.2 -0.32 C0.2 -0.44 0.11 -0.52 0 -0.52 C-0.11 -0.52 -0.2 -0.44 -0.2 -0.32 C-0.2 -0.12 -0.03 0.02 0 0.24 Z";
/** Écaille : l'arc de la porte seul, qui se répète en vagues. */
export const ECAILLE = "M0 1 C0.17 0.72 0.6 0.5 0.6 0 L0.44 0 C0.44 0.36 0.14 0.5 0 0.74 C-0.14 0.5 -0.44 0.36 -0.44 0 L-0.6 0 C-0.6 0.5 -0.17 0.72 0 1 Z M0 0.52 C0.08 0.38 0.29 0.26 0.29 0 L-0.29 0 C-0.29 0.26 -0.08 0.38 0 0.52 Z";
type Piece = {d: string; m?: boolean; x?: number; y?: number; r?: number; s?: number};
const P = (d: string, x = 0, y = 0, r = 0, s = 1, m = false): Piece => ({d, x, y, r, s, m});
const autour = (n: number, R: number, s: number, f: (r: number) => Piece[]): Piece[] => Array.from({length: n}, (_, i) => {const r = (i * 360) / n, a = (r * Math.PI) / 180; return f(r).map((p) => ({...p, x: R * Math.sin(a), y: R * Math.cos(a), r: -r, s}));}).flat();
/** Les motifs, tous tirés du signe. */
export const MOTIFS: Record<string, Piece[]> = {
	signe: [P(BATTANT), P(BATTANT, 0, 0, 0, 1, true), P(GOUTTE)],
	battant: [P(BATTANT)], battantG: [P(BATTANT, 0, 0, 0, 1, true)], goutte: [P(GOUTTE)], ecaille: [P(ECAILLE)],
	/** trois portes, pointes dehors : la rosace */ triple: autour(3, 0.98, 0.72, () => [P(BATTANT), P(BATTANT, 0, 0, 0, 1, true), P(GOUTTE)]),
	/** six battants qui tournent : le tourbillon */ roue: autour(6, 0.92, 0.62, () => [P(BATTANT)]),
	/** porte et son reflet dans l'eau */ reflet: [P(BATTANT, 0, 0.62, 0, 0.6), P(BATTANT, 0, 0.62, 0, 0.6, true), P(BATTANT, 0, -0.62, 180, 0.6), P(BATTANT, 0, -0.62, 180, 0.6, true)],
};
/** Peint un motif : centre en pixels, `s` = pixels par unité, `r` = degrés (sens horaire à l'écran). */
export const poser = (g: G, nom: string, x: number, y: number, s: number, c: string, r = 0, sy = s) => {
	g.save(); g.translate(x, y); g.scale(s, sy); g.rotate((r * Math.PI) / 180); g.scale(1, -1); g.fillStyle = c;
	for (const p of MOTIFS[nom]) {g.save(); g.translate(p.x ?? 0, p.y ?? 0); g.rotate(((p.r ?? 0) * Math.PI) / 180); g.scale((p.m ? -1 : 1) * (p.s ?? 1), p.s ?? 1); g.fill(new Path2D(p.d)); g.restore();}
	g.restore();
};
const OGIVE = "M0 1 C0.17 0.72 0.6 0.5 0.6 0 L0.6 -0.7 L-0.6 -0.7 L-0.6 0 C-0.6 0.5 -0.17 0.72 0 1 Z";
/** Nappe de vagues : l'arc de la porte répété en rangs décalés, chaque rang passe devant celui du dessus. `c` trait, `f` fond. */
export const ecailles = (g: G, x0: number, x1: number, y0: number, y1: number, n: number, c: string, f: string) => {
	const w = (x1 - x0) / n, s = w / 1.2, o = new Path2D(OGIVE); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
	for (let k = 0, y = y0 + s * 0.35; y < y1 + s; y += s * 0.62, k++) for (let i = -1; i <= n; i++) for (const [q, col] of [[1, c], [0.84, f], [0.56, c], [0.38, f]] as const) {g.save(); g.translate(x0 + (i + (k % 2 ? 1 : 0.5)) * w, y); g.scale(s * q, -s * q); g.fillStyle = col; g.fill(o); g.restore();}
	g.restore();
};
/** Frise : une rangée de petites portes entre deux filets. */
export const frise = (g: G, x0: number, x1: number, y: number, h: number, n: number, c: string) => {const w = (x1 - x0) / n, s = h * 0.36; for (let i = 0; i < n; i++) {poser(g, "signe", x0 + (i + 0.5) * w, y, s, c); poser(g, "goutte", x0 + (i + 1) * w, y - s * 0.1, s * 0.75, c); if (!i) poser(g, "goutte", x0, y - s * 0.1, s * 0.75, c);} g.fillStyle = c; g.fillRect(x0, y - h / 2, x1 - x0, h * 0.06); g.fillRect(x0, y + h * 0.44, x1 - x0, h * 0.06);};

// ---------------------------------------------------------------- planche du signe
const VUE: Record<string, string> = {battant: "-0.8 -1.15 2.3 2.3", goutte: "-0.6 -0.46 1.2 1.2", ecaille: "-0.75 -1.2 1.5 1.5", reflet: "-1.35 -1.35 2.7 2.7"};
const Svg: React.FC<{nom: string; t: number; c?: string}> = ({nom, t, c = "#2467b8"}) => <svg width={t} height={t} viewBox={VUE[nom] ?? "-1.9 -1.9 3.8 3.8"}><g transform="scale(1,-1)" fill={c}>{MOTIFS[nom].map((p, i) => <path key={i} d={p.d} transform={`translate(${p.x ?? 0} ${p.y ?? 0}) rotate(${p.r ?? 0}) scale(${(p.m ? -1 : 1) * (p.s ?? 1)} ${p.s ?? 1})`} />)}</g></svg>;
const Bande: React.FC<{f: (g: G) => void; w: number; h: number}> = ({f, w, h}) => {const r = React.useRef<HTMLCanvasElement>(null); React.useLayoutEffect(() => {const g = r.current!.getContext("2d")!; g.clearRect(0, 0, w, h); f(g);}, [f, w, h]); return <canvas ref={r} width={w} height={h} style={{display: "block", background: "#fff"}} />;};
const B = "#2467b8", titre: React.CSSProperties = {font: "700 30px Arial", color: "#26304a", textAlign: "center", marginTop: 8};
const F1 = (g: G) => frise(g, 0, 884, 75, 130, 7, B), F2 = (g: G) => ecailles(g, 0, 884, 0, 150, 8, B, "#ffffff");
export const YomiLogo: React.FC = () => <AbsoluteFill style={{background: "#eef2f7", padding: 40, fontFamily: "Arial"}}>
	<div style={{display: "flex", gap: 40}}>
		<div style={{background: "#fff", borderRadius: 24, padding: 10}}><svg width={720} height={820} viewBox="-0.95 -1.12 1.9 2.24"><g transform="scale(1,-1)" fill={B}>{MOTIFS.signe.map((p, i) => <path key={i} d={p.d} transform={p.m ? "scale(-1 1)" : undefined} />)}</g></svg><div style={titre}>Le signe : la porte s’ouvre, l’eau est derrière</div></div>
		<div style={{display: "grid", gridTemplateColumns: "repeat(3, 330px)", gap: 24}}>{([["battant", "Le battant"], ["goutte", "La goutte"], ["ecaille", "L’écaille"], ["triple", "La rosace"], ["roue", "Le tourbillon"], ["reflet", "Le reflet"]] as const).map(([n, t]) => <div key={n} style={{background: "#fff", borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 430}}><Svg nom={n} t={330} /><div style={titre}>{t}</div></div>)}</div>
	</div>
	<div style={{display: "flex", gap: 40, marginTop: 36}}>{([[F1, "La frise (bas des manteaux)"], [F2, "Les vagues (épaules, capes)"]] as const).map(([f, t]) => <div key={t} style={{background: "#fff", borderRadius: 24, padding: 14, width: 912, overflow: "hidden"}}><Bande f={f} w={884} h={150} /><div style={titre}>{t}</div></div>)}</div>
</AbsoluteFill>;
