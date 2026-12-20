// Montage d'un épisode « Dans cette ville… » tourné dans Roblox Studio (20/11/2026).
// Images : public/ep/<slug>/images/<n>.jpg (lien vers episodes/<slug>). Voix, musique et bruitages composés
// (voice.mp3, musique.mp3, bruitages.mp3, à volume 1 : les niveaux sont réglés par le compositeur).
// Sous-titres comme les chaînes de référence : un mot à la fois, blanc cerclé de noir, mots-clés en jaune.
import React from "react";
import {AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {loadFont} from "@remotion/fonts";

loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});

export type Mot = {mot: string; debut: number; fin: number};
export type Carton = {t: number; d: number; texte?: string; type: "bandeau" | "rate" | "flash"};
export type ProprietesEpisode = {slug: string; duree: number; images: number; mots: Mot[]; jaunes: string[];
	cartons?: Carton[]; musique?: string; volumeMusique?: number; bruitages?: boolean;
	hud?: {debut: number; fin: number; etoiles: [number, number][]}};

// Interface façon jeu de voitures (sans logo ni police d'un vrai jeu) : mini-carte ronde avec l'icône du talon rose,
// étoiles de recherche qui s'allument pendant les poursuites.
const Hud: React.FC<{f: number; hud: NonNullable<ProprietesEpisode["hud"]>}> = ({f, hud}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	if (t < hud.debut || t > hud.fin) return null;
	let n = 0, depuis = 0;
	for (const [te, ne] of hud.etoiles) if (t >= te) { n = ne; depuis = t - te; }
	const clignote = depuis < 0.8 && Math.floor(depuis * 8) % 2 === 0;
	const apparition = interpolate(t - hud.debut, [0, 0.3], [0, 1], {extrapolateRight: "clamp"});
	return (
		<AbsoluteFill style={{opacity: apparition}}>
			<div style={{position: "absolute", right: 46, top: 120, display: "flex", gap: 6}}>
				{[0, 1, 2, 3, 4].map((i) => (
					<span key={i} style={{fontSize: 64, lineHeight: 1, color: i < n && !clignote ? "#ffffff" : "rgba(40,40,46,0.55)",
						WebkitTextStroke: "4px #111", paintOrder: "stroke fill"}}>★</span>
				))}
			</div>
			<div style={{position: "absolute", left: 50, bottom: 300, width: 250, height: 250, borderRadius: 125, overflow: "hidden",
				border: "8px solid rgba(20,20,26,0.85)", background: "#3c4656"}}>
				<svg width="250" height="250" viewBox="0 0 250 250">
					{[40, 105, 170, 235].map((x) => <rect key={"v" + x} x={x - 9} y={0} width={18} height={250} fill="#b9c1cc" />)}
					{[30, 110, 190].map((y) => <rect key={"h" + y} x={0} y={y - 9} width={250} height={18} fill="#b9c1cc" />)}
					<rect x={115} y={120} width={48} height={42} fill="#5da36a" />
					<rect x={52} y={42} width={44} height={56} fill="#5da36a" />
					<polygon points="125,112 140,148 125,140 110,148" fill="#ffffff" stroke="#111" strokeWidth={3} />
				</svg>
				<div style={{position: "absolute", right: 34, top: 30, width: 54, height: 54, borderRadius: 27, background: "#ff4fa8",
					border: "4px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30}}>👠</div>
			</div>
		</AbsoluteFill>
	);
};

export const norme = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export const SousTitre: React.FC<{f: number; mots: Mot[]; jaunes: Set<string>}> = ({f, mots, jaunes}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	let m: Mot | null = null;
	for (const x of mots) if (t >= x.debut - 0.03) m = x;
	if (!m || t > m.fin + 0.4) return null;
	const depuis = Math.round((t - m.debut) * fps);
	const s = interpolate(spring({frame: depuis, fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.75, 1]);
	const jaune = jaunes.has(norme(m.mot));
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 96, lineHeight: 1,
				color: jaune ? "#ffd93b" : "#ffffff", WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill",
				textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>
				{m.mot}
			</div>
		</AbsoluteFill>
	);
};

// Cartons façon jeu vidéo : bandeau « ESSAI N° 1 » en haut, écran d'échec grisé avec un mot rouge, flash blanc.
const Cartons: React.FC<{f: number; cartons: Carton[]}> = ({f, cartons}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	return (
		<>
			{cartons.filter((c) => t >= c.t && t < c.t + c.d).map((c, i) => {
				const depuis = Math.round((t - c.t) * fps);
				const pop = spring({frame: depuis, fps, config: {damping: 10, stiffness: 240, mass: 0.6}});
				if (c.type === "flash") {
					return <AbsoluteFill key={i} style={{backgroundColor: "#fff", opacity: interpolate(t - c.t, [0, c.d], [0.95, 0])}} />;
				}
				if (c.type === "bandeau") {
					return (
						<AbsoluteFill key={i} style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 250}}>
							<div style={{transform: `translateX(${interpolate(pop, [0, 1], [-900, 0])}px) rotate(-3deg)`, fontFamily: "Outfit", fontWeight: 900,
								fontSize: 104, color: "#ffd93b", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", letterSpacing: 2,
								textShadow: "0 8px 0 rgba(0,0,0,0.4)"}}>{c.texte}</div>
						</AbsoluteFill>
					);
				}
				return (
					<AbsoluteFill key={i} style={{justifyContent: "center", alignItems: "center", backgroundColor: "rgba(20,20,24,0.35)"}}>
						<div style={{transform: `scale(${interpolate(pop, [0, 1], [1.6, 1])})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 150,
							color: "#e8283c", WebkitTextStroke: "18px #0d0d10", paintOrder: "stroke fill", letterSpacing: 4,
							textShadow: "0 10px 0 rgba(0,0,0,0.45)"}}>{c.texte}</div>
					</AbsoluteFill>
				);
			})}
		</>
	);
};

export const EpisodeRoblox: React.FC<ProprietesEpisode> = ({slug, images, mots, jaunes, cartons = [], musique = "musique.mp3", volumeMusique = 1, bruitages = true, hud}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const j = new Set(jaunes.map(norme));
	const t = f / fps;
	const gris = cartons.some((c) => c.type === "rate" && t >= c.t && t < c.t + c.d);
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Img src={staticFile(`ep/${slug}/images/${Math.min(f, images - 1)}.jpg`)}
				style={{width: 1080, height: 1920, filter: gris ? "grayscale(1) brightness(0.85)" : "none"}} />
			{hud ? <Hud f={f} hud={hud} /> : null}
			<SousTitre f={f} mots={mots} jaunes={j} />
			<Cartons f={f} cartons={cartons} />
			<Audio src={staticFile(`ep/${slug}/voice.mp3`)} />
			{musique ? <Audio src={staticFile(`ep/${slug}/${musique}`)} volume={volumeMusique} /> : null}
			{bruitages ? <Audio src={staticFile(`ep/${slug}/bruitages.mp3`)} /> : null}
		</AbsoluteFill>
	);
};
