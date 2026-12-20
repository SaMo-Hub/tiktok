// Étalon interne (jamais publié) : passage de 7,3 s tourné dans Roblox Studio pour se comparer à une
// vidéo de référence. Sous-titres comme la référence : un mot à la fois, blanc cerclé de noir.
import React from "react";
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {loadFont} from "@remotion/fonts";
import mots from "../public/etalon-mots.json";

export const FPS_ET = 30;
export const IMAGES_ET = 220;
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});

type Mot = {mot: string; debut: number; fin: number};
const MOTS = mots as Mot[];

const Mot1: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	let m: Mot | null = null;
	for (const x of MOTS) if (t >= x.debut - 0.02) m = x;
	if (!m || t > m.fin + 0.35) return null;
	const depuis = Math.round((t - m.debut) * fps);
	const s = interpolate(spring({frame: depuis, fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.8, 1]);
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1150}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 74, color: "#fff",
				WebkitTextStroke: "11px #0d0d10", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.35)"}}>
				{m.mot}
			</div>
		</AbsoluteFill>
	);
};

const s = (t: number) => Math.round(t * FPS_ET);

export const Etalon: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Img src={staticFile(`etalon-images/${Math.min(f, IMAGES_ET - 1)}.jpg`)} style={{width: 1080, height: 1920}} />
			<Mot1 f={f} />
			<Audio src={staticFile("voix-etalon.wav")} />
			<Audio src={staticFile("musique/quirky-talking-cute.mp3")} startFrom={s(12)} volume={0.2} />
			<Sequence from={s(1.3)} durationInFrames={s(0.6)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} /></Sequence>
			<Sequence from={s(1.86)} durationInFrames={s(0.4)}><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>
			<Sequence from={s(4.74)} durationInFrames={s(0.6)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} /></Sequence>
		</AbsoluteFill>
	);
};
