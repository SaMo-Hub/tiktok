// Montage du pilote « Et si tu pouvais voir qui a un crush sur toi ? ».
// Film : la vidéo longue (16:9) ou, en vertical, la même timeline cadrée pour le 9:16 (bande de scène + bandeaux).
// Courte : une vidéo verticale par chapitre = accroche + chapitre + dernière phrase.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import motsBruts from './donnees/mots.json';
import courtesVoix from './donnees/courtes-voix.json';
import {CadreCtx, DebutCtx, ENCRE, FPS, P, POLICE, clamp01, entre, fr, kf, pop} from './kit';
import type {Plan} from './plan';
import {PLANS as C1} from './Ch1';
import {PLANS as C2} from './Ch2';
import {PLANS as C3} from './Ch3';
import {PLANS as C4} from './Ch4';
import {PLANS as C5} from './Ch5';
import {PLANS as C6} from './Ch6';

export const VOIX_FIN = 588.3;
export const FILM_FIN = 593;
export const FILM_FRAMES = Math.round(FILM_FIN * FPS);
export const MUSIQUE = true; // public/crush/musique.mp3 (pipeline/musique.py)

export const PLANS: Plan[] = [...C1, ...C2, ...C3, ...C4, ...C5, ...C6].sort((a, b) => a.de - b.de);

export const CHAPITRES = [
	{n: 1, de: 0, titre: 'La table de Léna'},
	{n: 2, de: 98.2, titre: 'Le compteur'},
	{n: 3, de: 191.8, titre: 'Le mec de la purée'},
	{n: 4, de: 282.5, titre: 'Au-dessus de Sami'},
	{n: 5, de: 376.2, titre: 'Le prix'},
	{n: 6, de: 456.5, titre: 'Le cœur sous la neige'},
];

// ——— Compteur ♥ : [temps absolu, valeur] ———
const COMPTEUR: [number, number][] = [
	[0, 3],
	[105.8, 2],
	[110.2, 4],
	[133.4, 9],
	[145.6, 12],
	[212.4, 400],
	[214.0, 9000],
	[252.4, 41000],
	[276.7, 120000],
	[344.4, 90000],
	[376.4, 112000],
	[403.5, 108000],
	[435.6, 104000],
];
const valeurA = (t: number) => {
	let i = 0;
	while (i + 1 < COMPTEUR.length && COMPTEUR[i + 1][0] <= t) i++;
	const [t1, v1] = COMPTEUR[i];
	const v0 = i > 0 ? COMPTEUR[i - 1][1] : v1;
	const k = entre(t, t1, t1 + 0.7);
	return {v: v0 + (v1 - v0) * k, delta: v1 - v0, depuis: t - t1};
};

const Compteur: React.FC<{t: number; u: number}> = ({t, u}) => {
	const {v, delta, depuis} = valeurA(t);
	const bump = depuis >= 0 && depuis < 0.5 ? 1 + 0.12 * Math.sin((depuis / 0.5) * Math.PI) : 1;
	const montrerDelta = depuis >= 0 && depuis < 1.6 && delta !== 0 && t > 1;
	return (
		<div style={{position: 'absolute', left: 48 * u, top: 40 * u, display: 'flex', alignItems: 'center', gap: 18 * u, transformOrigin: 'left center', transform: `scale(${bump})`}}>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 14 * u,
					padding: `${8 * u}px ${28 * u}px`,
					borderRadius: 999,
					background: P.papier,
					border: `${6 * u}px solid ${ENCRE}`,
					boxShadow: `${8 * u}px ${8 * u}px 0 ${ENCRE}`,
					fontFamily: POLICE,
					fontWeight: 800,
					fontSize: 58 * u,
					color: ENCRE,
					fontVariantNumeric: 'tabular-nums',
				}}
			>
				<span style={{color: P.rose, fontSize: 54 * u}}>♥</span>
				{fr(v)}
			</div>
			{montrerDelta ? (
				<div
					style={{
						fontFamily: POLICE,
						fontWeight: 800,
						fontSize: 50 * u,
						color: P.papier,
						background: delta > 0 ? '#2FB36A' : '#E5484D',
						border: `${5 * u}px solid ${ENCRE}`,
						borderRadius: 18 * u,
						padding: `${2 * u}px ${18 * u}px`,
						transform: `scale(${pop(depuis, 0, 0.3)}) translateY(${-depuis * 20 * u}px)`,
						opacity: 1 - clamp01((depuis - 1.2) / 0.4),
					}}
				>
					{delta > 0 ? '+' : '−'}
					{fr(Math.abs(delta))}
				</div>
			) : null}
		</div>
	);
};

// Chrono de l'ensevelissement (chapitre 6) : 0:00 à 484,2 s, 11:00 à 532,4 s, figé ensuite, caché à 545,7 s.
const Chrono: React.FC<{t: number; u: number; vertical: boolean}> = ({t, u, vertical}) => {
	if (t < 484.2 || t > 545.7) return null;
	const sec = Math.min(660, ((t - 484.2) / (532.4 - 484.2)) * 660);
	const m = Math.floor(sec / 60);
	const s = Math.floor(sec % 60);
	const rouge = sec > 540;
	const fige = t >= 532.4;
	const k = fige ? 1 + 0.08 * Math.sin(Math.min(1, (t - 532.4) / 0.4) * Math.PI) : 1;
	return (
		<div
			style={{
				position: 'absolute',
				right: 48 * u,
				top: (vertical ? 40 : 40) * u,
				padding: `${8 * u}px ${26 * u}px`,
				borderRadius: 20 * u,
				background: rouge ? '#E5484D' : ENCRE,
				border: `${6 * u}px solid ${ENCRE}`,
				color: P.papier,
				fontFamily: POLICE,
				fontWeight: 800,
				fontSize: 64 * u,
				fontVariantNumeric: 'tabular-nums',
				transform: `scale(${pop(t, 484.2, 0.35) * k})`,
				transformOrigin: 'right top',
			}}
		>
			⏱ {m}:{s.toString().padStart(2, '0')}
		</div>
	);
};

const BadgeChapitre: React.FC<{t: number}> = ({t}) => {
	const c = [...CHAPITRES].reverse().find((c) => t >= c.de);
	if (!c || c.n === 1) return null;
	const d = t - c.de;
	if (d > 3.6) return null;
	const v = pop(d, 0.2, 0.35) * (1 - clamp01((d - 3.2) / 0.4));
	return (
		<div style={{position: 'absolute', right: 48, top: 44, transform: `scale(${v})`, transformOrigin: 'right top', display: 'flex', alignItems: 'center', gap: 16, fontFamily: POLICE}}>
			<div style={{background: P.rose, color: P.papier, border: `6px solid ${ENCRE}`, borderRadius: 16, padding: '4px 18px', fontWeight: 800, fontSize: 40}}>{c.n}</div>
			<div style={{background: P.papier, color: ENCRE, border: `6px solid ${ENCRE}`, borderRadius: 16, padding: '6px 22px', fontWeight: 800, fontSize: 40, boxShadow: `6px 6px 0 ${ENCRE}`}}>{c.titre}</div>
		</div>
	);
};

// ——— Sous-titres (vertical) ———
type Mot = {text: string; start: number; end: number};
const grouper = (mots: Mot[]) => {
	const g: Mot[][] = [];
	let cur: Mot[] = [];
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
const GROUPES = grouper(motsBruts as Mot[]);

export const SousTitres: React.FC<{t: number; groupes?: Mot[][]; y: number}> = ({t, groupes = GROUPES, y}) => {
	const g = groupes.find((x, i) => t >= x[0].start - 0.05 && t < (groupes[i + 1]?.[0].start ?? x[x.length - 1].end + 0.5) - 0.05);
	if (!g || t > g[g.length - 1].end + 0.6) return null;
	const k = pop(t, g[0].start - 0.05, 0.18);
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', transform: `scale(${k})`}}>
			{g.map((m, i) => (
				<span
					key={i}
					style={{
						fontFamily: POLICE,
						fontWeight: 800,
						fontSize: 86,
						lineHeight: 1.1,
						color: t >= m.start && t < m.end + 0.08 ? '#FFC83D' : '#FFFFFF',
						WebkitTextStroke: `16px ${ENCRE}`,
						paintOrder: 'stroke fill',
						margin: '0 12px',
						textTransform: 'uppercase',
					}}
				>
					{m.text}
				</span>
			))}
		</div>
	);
};

// ——— Bruitages ———
export const SFX = PLANS.flatMap((p) => p.sfx ?? []);

// ——— Le film ———
// Agrandissement de la scène en vertical. 1,4 jusqu'aux courtes v1 ; 1,15 depuis les courtes v2 (21/11/2026) : les
// chapitres v2 n'ont plus de cadrage vertical (focus), et à 1,4 les cartons et étiquettes larges sortaient du cadre.
// La scène (1 242 px de haut) laisse sous elle une bande sombre où vont les sous-titres.
const SCALE_V = 1.15;
const BANDE_V = 204; // hauteur des bandeaux haut et bas en vertical
/** Hauteur des sous-titres verticaux au temps (ancien) t : sous la scène, ou dans la zone libre d'un plan plein. */
export const ySousTitres = (t: number) => {
	const p = [...PLANS].reverse().find((x) => t >= x.de);
	return p?.type === 'plein' ? 1320 : Math.round(BANDE_V + 1080 * SCALE_V + (1920 - BANDE_V - (BANDE_V + 1080 * SCALE_V)) / 2 - 52);
};

const focusA = (p: Plan, t: number) => (p.focus === undefined ? 960 : typeof p.focus === 'number' ? p.focus : kf(t, p.focus));

const PlanVue: React.FC<{p: Plan; de: number; vertical: boolean}> = ({p, de, vertical}) => {
	const f = useCurrentFrame();
	const t = de + f / FPS;
	const C = p.C;
	// petit « tassement » d'entrée : chaque plan arrive à 103 % et se pose en 0,3 s
	const k = 1 + 0.03 * (1 - entre(f / FPS, 0, 0.3));
	if (p.type === 'plein') {
		const cadre = vertical ? {vertical, W: 1080, H: 1920 - 2 * BANDE_V} : {vertical, W: 1920, H: 1080};
		return (
			<CadreCtx.Provider value={cadre}>
				<div style={{position: 'absolute', left: 0, top: vertical ? BANDE_V : 0, width: cadre.W, height: cadre.H, overflow: 'hidden', transform: `scale(${k})`}}>
					<C />
				</div>
			</CadreCtx.Provider>
		);
	}
	if (!vertical)
		return (
			<CadreCtx.Provider value={{vertical: false, W: 1920, H: 1080}}>
				<AbsoluteFill style={{transform: `scale(${k})`}}>
					<C />
				</AbsoluteFill>
			</CadreCtx.Provider>
		);
	const fx = Math.max(540 / SCALE_V, Math.min(1920 - 540 / SCALE_V, focusA(p, t)));
	return (
		<CadreCtx.Provider value={{vertical: true, W: 1920, H: 1080}}>
			<div style={{position: 'absolute', left: 0, top: BANDE_V, width: 1080, height: 1080 * SCALE_V, overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 540 - fx * SCALE_V, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${SCALE_V * k})`}}>
					<C />
				</div>
			</div>
		</CadreCtx.Provider>
	);
};

export const Film: React.FC<{vertical?: boolean; muet?: boolean; soustitres?: boolean; titreCourt?: string; partie?: number}> = ({vertical = false, muet = false, soustitres, titreCourt, partie}) => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const u = vertical ? 0.8 : 1;
	const plan = [...PLANS].reverse().find((p) => t >= p.de);
	const montrerCompteur = plan ? plan.compteur ?? plan.type !== 'plein' : false;
	return (
		<AbsoluteFill style={{background: vertical ? ENCRE : P.creme, overflow: 'hidden'}}>
			{PLANS.map((p, i) => {
				const a = Math.round(p.de * FPS);
				const b = i + 1 < PLANS.length ? Math.round(PLANS[i + 1].de * FPS) : FILM_FRAMES;
				if (b <= a) return null;
				return (
					<Sequence key={i} from={a} durationInFrames={b - a} name={p.nom ?? `plan ${i}`}>
						<DebutCtx.Provider value={a / FPS}>
							<PlanVue p={p} de={a / FPS} vertical={vertical} />
						</DebutCtx.Provider>
					</Sequence>
				);
			})}
			{/* surimpressions */}
			<div style={{position: 'absolute', left: 0, top: vertical ? BANDE_V : 0, width: vertical ? 1080 : 1920, height: vertical ? 1080 * SCALE_V : 1080}}>
				{montrerCompteur && t < 456.5 ? <Compteur t={t} u={u} /> : null}
				<Chrono t={t} u={u} vertical={vertical} />
				{!vertical ? <BadgeChapitre t={t} /> : null}
			</div>
			{vertical ? (
				<>
					<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: BANDE_V, background: ENCRE, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 50px', boxSizing: 'border-box'}}>
						<div style={{fontFamily: POLICE, fontWeight: 800, fontSize: 50, lineHeight: 1.08, color: P.papier, textAlign: 'center'}}>
							{titreCourt ?? 'Et si tu voyais qui a un crush sur toi ?'}
						</div>
					</div>
					<div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: BANDE_V, background: ENCRE, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
						<div style={{fontFamily: POLICE, fontWeight: 800, fontSize: 40, color: P.rose}}>♥</div>
						<div style={{fontFamily: POLICE, fontWeight: 800, fontSize: 40, color: P.papier, letterSpacing: 2}}>LA THÉORIE DE MAX{partie ? ` · PARTIE ${partie}/6` : ''}</div>
					</div>
				</>
			) : null}
			{soustitres ?? vertical ? <SousTitres t={t} y={ySousTitres(t)} /> : null}
			{!muet ? (
				<>
					<Audio src={staticFile('crush/voix.mp3')} />
					{MUSIQUE ? <Audio src={staticFile('crush/musique.mp3')} /> : null}
					{SFX.map(([ts, son, vol = 1], i) => (
						<Sequence key={`s${i}`} from={Math.round(ts * FPS)} durationInFrames={8 * FPS}>
							<Audio src={staticFile(`crush/sfx/${son}.wav`)} volume={0.45 * vol} />
						</Sequence>
					))}
				</>
			) : null}
		</AbsoluteFill>
	);
};

// ——— Courtes ———
// visuelAccroche / visuelFin : moment du film montré (muet) pendant l'accroche et la dernière phrase.
export const COURTES = [
	{n: 1, a: 0, b: 98.0, visuelAccroche: 15.1, visuelFin: 53.0},
	{n: 2, a: 98.2, b: 191.7, visuelAccroche: 20.7, visuelFin: 181.9},
	{n: 3, a: 191.8, b: 282.5, visuelAccroche: 195.6, visuelFin: 212.1},
	{n: 4, a: 282.6, b: 376.1, visuelAccroche: 285.1, visuelFin: 467.3},
	{n: 5, a: 376.3, b: 456.3, visuelAccroche: 435.6, visuelFin: 504.9},
	{n: 6, a: 467.2, b: 575.6, visuelAccroche: 476.6, visuelFin: 572.1},
];
type Ligne = {texte: string; duree: number; mots: Mot[]};
const CV = courtesVoix as {chapitre: number; accroche: Ligne; fin: Ligne}[];
const PAUSE = 0.25;

export const dureeCourte = (n: number) => {
	const c = COURTES[n - 1];
	const v = CV[n - 1];
	return Math.round((v.accroche.duree + PAUSE + (c.b - c.a) + PAUSE + v.fin.duree + 0.8) * FPS);
};

const Decale: React.FC<{de: number; children: React.ReactNode}> = ({de, children}) => <Sequence from={-Math.round(de * FPS)}>{children}</Sequence>;

const SousTitresLigne: React.FC<{l: Ligne}> = ({l}) => {
	const f = useCurrentFrame();
	return <SousTitres t={f / FPS} groupes={grouper(l.mots)} y={1320} />;
};

export const Courte: React.FC<{n: number}> = ({n}) => {
	const c = COURTES[n - 1];
	const v = CV[n - 1];
	const fa = Math.round((v.accroche.duree + PAUSE) * FPS);
	const fc = Math.round((c.b - c.a) * FPS);
	const ff = Math.round((v.fin.duree + PAUSE + 0.8) * FPS);
	const titre = 'Et si tu voyais qui a un crush sur toi ?';
	return (
		<AbsoluteFill style={{background: ENCRE}}>
			<Sequence from={0} durationInFrames={fa} name="accroche">
				<Decale de={c.visuelAccroche}>
					<Film vertical muet soustitres={false} titreCourt={titre} partie={n} />
				</Decale>
				<SousTitresLigne l={v.accroche} />
				<Audio src={staticFile(`crush/courtes/accroche-${n}.mp3`)} />
				{MUSIQUE && c.a * FPS >= fa ? <Audio src={staticFile('crush/musique.mp3')} startFrom={Math.round(c.a * FPS) - fa} /> : null}
			</Sequence>
			<Sequence from={fa} durationInFrames={fc} name="chapitre">
				<Decale de={c.a}>
					<Film vertical titreCourt={titre} partie={n} />
				</Decale>
			</Sequence>
			<Sequence from={fa + fc} durationInFrames={ff} name="fin">
				<Decale de={c.visuelFin}>
					<Film vertical muet soustitres={false} titreCourt={titre} partie={n} />
				</Decale>
				<SousTitresLigne l={v.fin} />
				<Audio src={staticFile(`crush/courtes/fin-${n}.mp3`)} startFrom={0} />
				{MUSIQUE ? <Audio src={staticFile('crush/musique.mp3')} startFrom={Math.round(c.b * FPS)} /> : null}
			</Sequence>
		</AbsoluteFill>
	);
};
