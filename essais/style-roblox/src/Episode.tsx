// Montage de l'épisode tourné dans Roblox Studio : images capturées (tournage/<n>.jpg, et <n>b.jpg pour la
// seconde vue de l'écran partagé), voix Max, sous-titres mot à mot, musique du catalogue commun, bruitages.
import React from "react";
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {loadFont} from "@remotion/fonts";
import sousTitres from "../public/sous-titres.json";

export const FPS_EP = 30;
export const DUREE_EP = 23.6;
const DEBUT_PARTAGE = Math.ceil(22.45 * FPS_EP); // plan 20 : écran partagé Léo / Inès
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});

type Groupe = {debut: number; fin: number; texte: string; cle: string | null; couleur: string | null; seul: boolean};
const GROUPES = sousTitres as Groupe[];

const Image: React.FC<{f: number}> = ({f}) => {
	if (f < DEBUT_PARTAGE) return <Img src={staticFile(`tournage/${f}.jpg`)} style={{width: 1080, height: 1920}} />;
	// écran partagé : la bande centrale (visage) de chaque vue, l'une au-dessus de l'autre
	const bande = (src: string, haut: boolean) => (
		<div style={{position: "absolute", left: 0, top: haut ? 0 : 964, width: 1080, height: 956, overflow: "hidden"}}>
			<Img src={staticFile(src)} style={{position: "absolute", left: 0, top: -40, width: 1080, height: 1920}} />
		</div>
	);
	return (
		<AbsoluteFill style={{backgroundColor: "#fff"}}>
			{bande(`tournage/${f}.jpg`, true)}
			{bande(`tournage/${f}b.jpg`, false)}
		</AbsoluteFill>
	);
};

const SousTitre: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	let g: Groupe | null = null;
	for (const x of GROUPES) if (t >= x.debut - 0.03) g = x;
	if (!g || t > g.fin + 0.6) return null;
	const depuis = Math.round((t - g.debut) * fps);
	const pop = spring({frame: depuis, fps, config: {damping: 11, stiffness: 220, mass: 0.6}});
	const echelle = interpolate(pop, [0, 1], [0.72, 1]);
	const tremble = g.seul && g.couleur === "#ff3b30" ? Math.sin(f * 2.3) * 4 * Math.max(0, 1 - depuis / 12) : 0;
	const taille = g.seul ? 150 : 104;
	const mots = g.texte.split(" ");
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: f >= DEBUT_PARTAGE ? 880 : 1230}}>
			<div style={{transform: `scale(${echelle}) translateX(${tremble}px)`, fontFamily: "Outfit", fontWeight: 900, fontSize: taille,
				lineHeight: 1.02, textAlign: "center", maxWidth: 980, letterSpacing: 1,
				WebkitTextStroke: `${g.seul ? 18 : 14}px #101014`, paintOrder: "stroke fill", textShadow: "0 9px 0 rgba(0,0,0,0.38)"}}>
				{mots.map((w, i) => (
					<span key={i} style={{color: g!.cle && w === g!.cle ? g!.couleur! : "#ffffff"}}>{(i ? " " : "") + w}</span>
				))}
			</div>
		</AbsoluteFill>
	);
};

const s = (t: number) => Math.round(t * FPS_EP);
const BRUITS: {t: number; son: string; vol: number}[] = [
	{t: 2.6, son: "ding", vol: 0.32}, {t: 4.22, son: "pop", vol: 0.3},
	{t: 4.45, son: "whoosh", vol: 0.22}, {t: 6.85, son: "whoosh", vol: 0.22}, {t: 9.05, son: "whoosh", vol: 0.22}, {t: 11.65, son: "whoosh", vol: 0.22},
	{t: 13.3, son: "pop", vol: 0.25}, {t: 16.12, son: "ding", vol: 0.34}, {t: 22.12, son: "ding", vol: 0.38},
];

export const Episode: React.FC = () => {
	const f = useCurrentFrame();
	const fin = s(DUREE_EP);
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Image f={f} />
			{f >= DEBUT_PARTAGE && <div style={{position: "absolute", left: 0, top: 956, width: 1080, height: 8, backgroundColor: "#fff"}} />}
			<SousTitre f={f} />
			<Audio src={staticFile("voix.wav")} />
			<Sequence from={0} durationInFrames={s(18.6)}>
				<Audio src={staticFile("musique/quirky-talking-cute.mp3")}
					volume={(x) => 0.13 * interpolate(x, [0, 6, s(18.0), s(18.6)], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})} />
			</Sequence>
			<Sequence from={s(17.9)} durationInFrames={fin - s(17.9)}>
				<Audio src={staticFile("musique/emotion-love-song.mp3")} startFrom={s(4)}
					volume={(x) => 0.15 * interpolate(x, [0, 18, fin - s(17.9) - 10, fin - s(17.9)], [0, 1, 1, 0.6], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})} />
			</Sequence>
			{BRUITS.map((b, i) => (
				<Sequence key={i} from={s(b.t)} durationInFrames={s(1.3)}>
					<Audio src={staticFile(`sfx/${b.son}.wav`)} volume={b.vol} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
