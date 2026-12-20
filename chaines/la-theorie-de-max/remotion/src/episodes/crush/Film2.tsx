// Version 2 du pilote (20/11/2026) : même timeline de plans (écrite en temps « ancien », celui de mots.json),
// calée sur la voix resserrée (voix2.mp3 : silences raccourcis par pipeline/resserrer.py). Chaque image du film v2
// montre l'image ancienne correspondante (carte-temps.json, linéaire par morceaux) : rien à recaler à la main.
import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame} from 'remotion';
import carte from './donnees/carte-temps.json';
import courtesVoix from './donnees/courtes-voix.json';
import {COURTES, FILM_FIN, Film, SFX, SousTitres, ySousTitres} from './Film';
import {FPS} from './kit';

const C = carte as [number, number][];

/** Temps ancien → nouveau. */
export const versNouveau = (t: number) => {
	for (let i = 0; i + 1 < C.length; i++) {
		const [o0, n0] = C[i];
		const [o1, n1] = C[i + 1];
		if (t >= o0 && t <= o1) return o1 > o0 ? n0 + ((t - o0) * (n1 - n0)) / (o1 - o0) : n0;
	}
	return t;
};
/** Temps nouveau → ancien. */
export const versAncien = (t: number) => {
	for (let i = 0; i + 1 < C.length; i++) {
		const [o0, n0] = C[i];
		const [o1, n1] = C[i + 1];
		if (t >= n0 && t <= n1) return n1 > n0 ? o0 + ((t - n0) * (o1 - o0)) / (n1 - n0) : o0;
	}
	return t;
};

export const FILM2_FIN = versNouveau(FILM_FIN);
export const FILM2_FRAMES = Math.round(FILM2_FIN * FPS);
// Piège : <Freeze> ramène l'image demandée dans la durée de la composition. La composition Crush2 garde donc la
// durée ANCIENNE (FILM_FRAMES, plus longue) et on n'en rend que les FILM2_FRAMES premières images (--frames).

export const Film2: React.FC<{muet?: boolean}> = ({muet = false}) => {
	const f = useCurrentFrame();
	const ancien = Math.min(Math.round(FILM_FIN * FPS) - 1, Math.round(versAncien(f / FPS) * FPS));
	return (
		<AbsoluteFill>
			<Freeze frame={ancien}>
				<Film muet />
			</Freeze>
			{!muet ? (
				<>
					<Audio src={staticFile('crush/voix2.mp3')} />
					<Audio src={staticFile('crush/musique2.mp3')} />
					{SFX.map(([ts, son, vol = 1], i) => (
						<Sequence key={`s${i}`} from={Math.round(versNouveau(ts) * FPS)} durationInFrames={8 * FPS}>
							<Audio src={staticFile(`crush/sfx/${son}.wav`)} volume={0.45 * vol} />
						</Sequence>
					))}
				</>
			) : null}
		</AbsoluteFill>
	);
};

// ——— Courtes v2 (21/11/2026) : accroche + chapitre au rythme v2 (voix2) + dernière phrase, en 9:16 ———
// Le chapitre rejoue l'image ancienne de chaque instant nouveau. Pas de <Freeze> ici (il ramènerait l'image dans la
// durée, courte, de la composition) : un <Sequence> dont le décalage change à chaque image donne au film l'image voulue.
type MotC = {text: string; start: number; end: number};
type LigneC = {texte: string; duree: number; mots: MotC[]};
const CV2 = courtesVoix as {chapitre: number; accroche: LigneC; fin: LigneC}[];
const PAUSE2 = 0.25;
const bornes2 = (n: number) => {
	const c = COURTES[n - 1];
	return {a: versNouveau(c.a), b: versNouveau(c.b)};
};
export const dureeCourte2 = (n: number) => {
	const v = CV2[n - 1];
	const {a, b} = bornes2(n);
	return Math.round((v.accroche.duree + PAUSE2) * FPS) + Math.round((b - a) * FPS) + Math.round((v.fin.duree + PAUSE2 + 0.8) * FPS);
};

const grouper2 = (mots: MotC[]) => {
	const g: MotC[][] = [];
	let cur: MotC[] = [];
	for (const m of mots) {
		const prec = cur[cur.length - 1];
		if (cur.length && (cur.length >= 3 || m.start - prec.end > 0.28 || cur.map((x) => x.text).join(' ').length + m.text.length > 18)) {
			g.push(cur);
			cur = [];
		}
		cur.push(m);
	}
	if (cur.length) g.push(cur);
	return g;
};
const SousTitresLigne2: React.FC<{l: LigneC; visuel: number}> = ({l, visuel}) => {
	const f = useCurrentFrame();
	return <SousTitres t={f / FPS} groupes={grouper2(l.mots)} y={ySousTitres(visuel + f / FPS)} />;
};

/** Montre l'image ancienne correspondant au temps nouveau `de + f/FPS`. */
const Remappe: React.FC<{de: number; children: React.ReactNode}> = ({de, children}) => {
	const f = useCurrentFrame();
	const ancien = Math.round(versAncien(de + f / FPS) * FPS);
	return <Sequence from={f - ancien}>{children}</Sequence>;
};
const Decale2: React.FC<{de: number; children: React.ReactNode}> = ({de, children}) => <Sequence from={-Math.round(de * FPS)}>{children}</Sequence>;

export const Courte2: React.FC<{n: number}> = ({n}) => {
	const c = COURTES[n - 1];
	const v = CV2[n - 1];
	const {a, b} = bornes2(n);
	const fa = Math.round((v.accroche.duree + PAUSE2) * FPS);
	const fc = Math.round((b - a) * FPS);
	const ff = Math.round((v.fin.duree + PAUSE2 + 0.8) * FPS);
	const titre = 'Et si tu pouvais voir qui a un crush sur toi ?';
	const sfx = SFX.filter(([ts]) => ts >= c.a && ts < c.b);
	return (
		<AbsoluteFill style={{background: '#2B1D3A'}}>
			<Sequence from={0} durationInFrames={fa} name="accroche">
				<Decale2 de={c.visuelAccroche}>
					<Film vertical muet soustitres={false} titreCourt={titre} partie={n} />
				</Decale2>
				<SousTitresLigne2 l={v.accroche} visuel={c.visuelAccroche} />
				<Audio src={staticFile(`crush/courtes/accroche-${n}.mp3`)} />
				{a * FPS >= fa ? <Audio src={staticFile('crush/musique2.mp3')} startFrom={Math.round(a * FPS) - fa} /> : null}
			</Sequence>
			<Sequence from={fa} durationInFrames={fc} name="chapitre">
				<Remappe de={a}>
					<Film vertical muet titreCourt={titre} partie={n} />
				</Remappe>
				<Audio src={staticFile('crush/voix2.mp3')} startFrom={Math.round(a * FPS)} />
				<Audio src={staticFile('crush/musique2.mp3')} startFrom={Math.round(a * FPS)} />
				{sfx.map(([ts, son, vol = 1], i) => (
					<Sequence key={`s${i}`} from={Math.round((versNouveau(ts) - a) * FPS)} durationInFrames={8 * FPS}>
						<Audio src={staticFile(`crush/sfx/${son}.wav`)} volume={0.45 * vol} />
					</Sequence>
				))}
			</Sequence>
			<Sequence from={fa + fc} durationInFrames={ff} name="fin">
				<Decale2 de={c.visuelFin}>
					<Film vertical muet soustitres={false} titreCourt={titre} partie={n} />
				</Decale2>
				<SousTitresLigne2 l={v.fin} visuel={c.visuelFin} />
				<Audio src={staticFile(`crush/courtes/fin-${n}.mp3`)} />
				<Audio src={staticFile('crush/musique2.mp3')} startFrom={Math.round(b * FPS)} />
			</Sequence>
		</AbsoluteFill>
	);
};
