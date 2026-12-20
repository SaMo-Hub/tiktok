// Boîte à outils d'animation du pilote : temps, courbes, caméra, personnages animés, bulles, cartons.
// Tous les temps sont en secondes ABSOLUES sur la piste de voix du film (voir mots.json / voix-brute.json).
import React, {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';
import {ENCRE, Perso2D, Perso2DProps, fonce} from '../../plat/Perso2D';
import {Coeur2D} from '../../plat/Plat';
import {P} from '../../plat/palette';
import {POLICE} from '../../polices';

export {ENCRE, P, POLICE, fonce};
export const FPS = 30;
export const W = 1920;
export const H = 1080;

// ——— Contexte ———
// Cadre : pour les plans « plein » (schémas, cartons), la zone de dessin réelle (1920×1080, ou 1080×1512 en vertical).
export const CadreCtx = createContext({vertical: false, W: 1920, H: 1080});
export const useCadre = () => useContext(CadreCtx);
// Début absolu du plan courant (le film place chaque plan dans une <Sequence>).
export const DebutCtx = createContext(0);
/** Temps absolu en secondes sur la piste de voix. */
export const useAbs = () => {
	const f = useCurrentFrame();
	return useContext(DebutCtx) + f / FPS;
};

// ——— Courbes ———
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
/** 0 avant a, 1 après b, courbe douce entre les deux. */
export const entre = (t: number, a: number, b: number, ease = easeInOut) => ease(clamp01((t - a) / (b - a)));
/** Apparition « pop » avec léger dépassement : 0 → ~1,1 → 1 en `d` secondes à partir de a. */
export const pop = (t: number, a: number, d = 0.35) => {
	const x = clamp01((t - a) / d);
	if (x <= 0) return 0;
	const c1 = 1.70158;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
/** Apparition puis disparition : pop à a, fondu de sortie à b (si fourni). */
export const vis = (t: number, a: number, b?: number, d = 0.3) => (b === undefined ? pop(t, a, d) : pop(t, a, d) * (1 - entre(t, b - 0.2, b, easeIn)));
export const osc = (t: number, hz: number, amp: number, phase = 0) => Math.sin((t * hz + phase) * Math.PI * 2) * amp;
/** Interpolation par clés [temps, valeur], douce entre deux clés, constante hors bornes. */
export const kf = (t: number, keys: [number, number][]) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [t1, v1] = keys[i];
		const [t0, v0] = keys[i - 1];
		if (t <= t1) return v0 + (v1 - v0) * easeInOut((t - t0) / Math.max(1e-6, t1 - t0));
	}
	return keys[keys.length - 1][1];
};
/** Bruit pseudo-aléatoire stable (pour secousses, positions). */
export const alea = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/** Nombre au format français : 120 000 (espace fine insécable). */
export const fr = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ——— Caméra ———
// keys : [temps absolu, x, y, zoom] — le point (x, y) de la scène 1920×1080 est mis au centre de l'image.
// keysV : clés propres au cadrage vertical (sinon keys). En vertical, seule une bande de ~770 u de large autour
// du centre est visible : cadrer l'action au centre.
export type CleCam = [number, number, number, number];
export const Camera: React.FC<{keys?: CleCam[]; keysV?: CleCam[]; secousse?: number; children: React.ReactNode}> = ({keys = [[0, 960, 540, 1]], keysV, secousse = 0, children}) => {
	const t = useAbs();
	const {vertical} = useCadre();
	const k = vertical && keysV ? keysV : keys;
	const x = kf(t, k.map((c) => [c[0], c[1]]));
	const y = kf(t, k.map((c) => [c[0], c[2]]));
	const z = kf(t, k.map((c) => [c[0], c[3]]));
	const sx = secousse ? (alea(Math.floor(t * 30)) - 0.5) * 2 * secousse : 0;
	const sy = secousse ? (alea(Math.floor(t * 30) + 7) - 0.5) * 2 * secousse : 0;
	return <g transform={`translate(${960 + sx} ${540 + sy}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};

/** Scène SVG 1920×1080 (à utiliser pour les plans de type « scène »). */
export const Scene: React.FC<{fond?: string; children: React.ReactNode}> = ({fond = P.creme, children}) => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
		<rect x={-2000} y={-2000} width={6000} height={5000} fill={fond} />
		{children}
	</svg>
);

/** Toile SVG à la taille du cadre (plans « plein » : schémas, cartons). */
export const Toile: React.FC<{fond?: string; children: React.ReactNode}> = ({fond = P.creme, children}) => {
	const {W: w, H: h} = useCadre();
	return (
		<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<rect width={w} height={h} fill={fond} />
			{children}
		</svg>
	);
};

// ——— Personnage animé ———
// Clignement toutes les ~3 à 4 s (décalé par `graine`), respiration légère, bouche qui parle pendant les intervalles `parle`.
export type PersoAProps = Perso2DProps & {
	x?: number;
	y?: number;
	s?: number;
	miroir?: boolean;
	graine?: number;
	parle?: [number, number][];
	immobile?: boolean;
	opacite?: number;
};
export const PersoA: React.FC<PersoAProps> = ({graine = 0, parle = [], immobile, x = 0, y = 0, s = 1, opacite = 1, ...p}) => {
	const t = useAbs();
	const periode = 3.1 + alea(graine) * 1.6;
	const phase = ((t + graine * 0.77) % periode) / periode;
	const cligne = phase > 0.955;
	const enParole = parle.some(([a, b]) => t >= a && t <= b);
	const ouverture = enParole ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + graine)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 5.3))) : undefined;
	const dy = immobile ? 0 : osc(t, 0.45, 3, graine * 0.3) * s;
	return (
		<g opacity={opacite}>
			<Perso2D {...p} x={x} y={y + dy} s={s} yeuxFermes={cligne || p.yeuxFermes} ouverture={ouverture ?? p.ouverture} />
		</g>
	);
};

/** Point d'une tête (pour poser un cœur ou une bulle) : (x, y) des pieds, échelle s → centre au-dessus de la tête. */
export const dessusTete = (x: number, y: number, s: number, marge = 250) => [x, y - (462 + marge) * s] as const;

// ——— Cœur animé ———
// Pop à `a`, pulsation légère, `plein` 0..1, `eclat` agrandit le halo (0..1 de plus).
export const CoeurA: React.FC<{x: number; y: number; s: number; plein: number; a?: number; b?: number; pulse?: number; eclat?: number}> = ({x, y, s, plein, a = -1e9, b, pulse = 1, eclat = 0}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.4);
	if (v <= 0.001) return null;
	const k = 1 + osc(t, 1.1, 0.06 * pulse) + eclat * 0.15;
	return (
		<g>
			{eclat > 0 ? <circle cx={x} cy={y} r={70 * s * (1 + eclat)} fill={P.rose} opacity={0.18 * eclat} /> : null}
			<Coeur2D x={x} y={y + osc(t, 0.6, 6 * s)} s={s * k * v} plein={plein} />
		</g>
	);
};

// ——— Texte ———
/** Coupe un texte en lignes d'au plus `n` caractères. */
export const lignes = (texte: string, n: number) => {
	const out: string[] = [];
	let cur = '';
	for (const m of texte.split(' ')) {
		if ((cur + ' ' + m).trim().length > n && cur) {
			out.push(cur);
			cur = m;
		} else cur = (cur + ' ' + m).trim();
	}
	if (cur) out.push(cur);
	return out;
};

/** Bulle de dialogue. (x, y) = centre de la bulle ; (qx, qy) = pointe de la queue (vers la bouche). */
export const Bulle: React.FC<{x: number; y: number; texte: string; a: number; b?: number; qx?: number; qy?: number; taille?: number; n?: number; fond?: string; pensee?: boolean}> = ({
	x,
	y,
	texte,
	a,
	b,
	qx,
	qy,
	taille = 56,
	n = 20,
	fond = P.papier,
	pensee,
}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.3);
	if (v <= 0.001) return null;
	const ls = lignes(texte, n);
	const lh = taille * 1.18;
	const w = Math.max(...ls.map((l) => l.length)) * taille * 0.56 + taille * 1.4;
	const h = ls.length * lh + taille * 0.9;
	const tx = qx ?? x - w * 0.2;
	const ty = qy ?? y + h / 2 + 70;
	const ang = Math.atan2(ty - y, tx - x);
	const bx = x + Math.cos(ang) * Math.min(w, h) * 0.3;
	const by = y + Math.sin(ang) * h * 0.3;
	const perp = ang + Math.PI / 2;
	const lq = 26;
	return (
		<g transform={`translate(${x} ${y}) scale(${v}) translate(${-x} ${-y})`}>
			{pensee ? (
				<g fill={fond} stroke={ENCRE} strokeWidth={5}>
					<circle cx={x + (tx - x) * 0.7} cy={y + (ty - y) * 0.7} r={14} />
					<circle cx={x + (tx - x) * 0.88} cy={y + (ty - y) * 0.88} r={8} />
				</g>
			) : (
				<path
					d={`M ${bx + Math.cos(perp) * lq} ${by + Math.sin(perp) * lq} L ${tx} ${ty} L ${bx - Math.cos(perp) * lq} ${by - Math.sin(perp) * lq} Z`}
					fill={fond}
					stroke={ENCRE}
					strokeWidth={6}
					strokeLinejoin="round"
				/>
			)}
			<rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(h / 2, 46)} fill={fond} stroke={ENCRE} strokeWidth={6} />
			{!pensee ? <path d={`M ${bx + Math.cos(perp) * (lq - 6)} ${by + Math.sin(perp) * (lq - 6)} L ${bx - Math.cos(perp) * (lq - 6)} ${by - Math.sin(perp) * (lq - 6)}`} stroke={fond} strokeWidth={10} /> : null}
			{ls.map((l, i) => (
				<text key={i} x={x} y={y - h / 2 + taille * 0.45 + lh * (i + 0.82)} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={ENCRE}>
					{l}
				</text>
			))}
		</g>
	);
};

/** Gros texte contouré (titres, onomatopées, étiquettes). */
export const Gras: React.FC<{x: number; y: number; texte: string; a?: number; b?: number; taille?: number; c?: string; contour?: string; rot?: number; anchor?: 'start' | 'middle' | 'end'}> = ({
	x,
	y,
	texte,
	a = -1e9,
	b,
	taille = 90,
	c = P.papier,
	contour = ENCRE,
	rot = 0,
	anchor = 'middle',
}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.3);
	if (v <= 0.001) return null;
	return (
		<text
			transform={`translate(${x} ${y}) rotate(${rot}) scale(${v})`}
			textAnchor={anchor}
			fontFamily={POLICE}
			fontWeight={800}
			fontSize={taille}
			fill={c}
			stroke={contour}
			strokeWidth={taille * 0.16}
			strokeLinejoin="round"
			paintOrder="stroke fill"
		>
			{texte}
		</text>
	);
};

/** Étiquette en pilule (fond coloré, texte crème). */
export const Pilule: React.FC<{x: number; y: number; texte: string; a?: number; b?: number; taille?: number; fond?: string; c?: string; rot?: number}> = ({
	x,
	y,
	texte,
	a = -1e9,
	b,
	taille = 46,
	fond = P.rose,
	c = P.papier,
	rot = 0,
}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.3);
	if (v <= 0.001) return null;
	const w = texte.length * taille * 0.6 + taille * 1.3;
	const h = taille * 1.7;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${v})`}>
			<rect x={-w / 2 + 8} y={-h / 2 + 8} width={w} height={h} rx={h / 2} fill={ENCRE} />
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fond} stroke={ENCRE} strokeWidth={6} />
			<text x={0} y={taille * 0.36} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={c}>
				{texte}
			</text>
		</g>
	);
};

/** Carton « C'EST RÉEL » + source courte, à poser sur un schéma. (x, y) = coin haut gauche. */
export const Reel: React.FC<{x: number; y: number; source: string; a: number; b?: number; taille?: number}> = ({x, y, source, a, b, taille = 34}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.35);
	if (v <= 0.001) return null;
	const w1 = 8.4 * taille * 0.62 + taille * 1.2;
	return (
		<g transform={`translate(${x} ${y}) scale(${v})`}>
			<rect x={6} y={6} width={w1} height={taille * 1.6} rx={taille * 0.3} fill={ENCRE} />
			<rect x={0} y={0} width={w1} height={taille * 1.6} rx={taille * 0.3} fill={P.moutarde} stroke={ENCRE} strokeWidth={5} />
			<text x={w1 / 2} y={taille * 1.12} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={ENCRE}>
				C'EST RÉEL
			</text>
			<text x={w1 + taille * 0.5} y={taille * 1.08} fontFamily={POLICE} fontWeight={700} fontSize={taille * 0.78} fill={P.encreDouce}>
				{source}
			</text>
		</g>
	);
};

/** Étincelle à 4 branches. */
export const Etincelle: React.FC<{x: number; y: number; r?: number; a?: number; c?: string}> = ({x, y, r = 26, a = -1e9, c = P.papier}) => {
	const t = useAbs();
	const v = pop(t, a, 0.3) * (1 + osc(t, 0.8, 0.15, x * 0.01));
	if (v <= 0.001) return null;
	const q = r * 0.27;
	return (
		<path
			transform={`translate(${x} ${y}) scale(${v}) rotate(${osc(t, 0.2, 12, y)})`}
			d={`M 0 ${-r} L ${q} ${-q} L ${r} 0 L ${q} ${q} L 0 ${r} L ${-q} ${q} L ${-r} 0 L ${-q} ${-q} Z`}
			fill={c}
			stroke={ENCRE}
			strokeWidth={4}
		/>
	);
};

/** Traits de mouvement / d'émotion autour d'un point (tremblement, choc). */
export const Traits: React.FC<{x: number; y: number; r: number; n?: number; a?: number; b?: number; ep?: number}> = ({x, y, r, n = 6, a = -1e9, b, ep = 6}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.2);
	if (v <= 0.001) return null;
	return (
		<g stroke={ENCRE} strokeWidth={ep} strokeLinecap="round" opacity={v}>
			{Array.from({length: n}, (_, i) => {
				const an = (i / n) * Math.PI * 2 + 0.3;
				const r1 = r * (1 + osc(t, 3, 0.05, i));
				return <line key={i} x1={x + Math.cos(an) * r1} y1={y + Math.sin(an) * r1} x2={x + Math.cos(an) * (r1 + 34)} y2={y + Math.sin(an) * (r1 + 34)} />;
			})}
		</g>
	);
};

/** Goutte de sueur (gêne). */
export const Sueur: React.FC<{x: number; y: number; s?: number; a?: number; b?: number}> = ({x, y, s = 1, a = -1e9, b}) => {
	const t = useAbs();
	const v = vis(t, a, b);
	if (v <= 0.001) return null;
	const dy = ((t - a) * 30) % 40;
	return <path transform={`translate(${x} ${y + dy * s}) scale(${s * v})`} d="M 0 -30 Q 22 0 14 14 Q 0 26 -14 14 Q -22 0 0 -30 Z" fill="#9AD4FF" stroke={ENCRE} strokeWidth={5} />;
};

// ——— Éléments de schéma ———
/** Barre horizontale qui se remplit de 0 à `pct` entre a et a + 0,8 s. (x, y) = coin haut gauche. */
export const Barre: React.FC<{x: number; y: number; w: number; h?: number; pct: number; a: number; c: string; label?: string; valeur?: string; taille?: number}> = ({
	x,
	y,
	w,
	h = 80,
	pct,
	a,
	c,
	label,
	valeur,
	taille = 44,
}) => {
	const t = useAbs();
	const v = pop(t, a - 0.3, 0.3);
	if (v <= 0.001) return null;
	const f = entre(t, a, a + 0.8, easeOut) * pct;
	return (
		<g opacity={Math.min(1, v)}>
			{label ? (
				<text x={x} y={y - taille * 0.45} fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={ENCRE}>
					{label}
				</text>
			) : null}
			<rect x={x} y={y} width={w} height={h} rx={h / 2} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
			{f > 0.01 ? <rect x={x + 6} y={y + 6} width={Math.max(h - 12, (w - 12) * f)} height={h - 12} rx={(h - 12) / 2} fill={c} /> : null}
			{valeur ? (
				<text x={x + Math.max(h, (w - 12) * f) + 22} y={y + h * 0.7} fontFamily={POLICE} fontWeight={800} fontSize={taille * 1.1} fill={ENCRE} opacity={entre(t, a + 0.3, a + 0.6)}>
					{valeur}
				</text>
			) : null}
		</g>
	);
};

/** Téléphone (écran arrondi) ; contenu de l'écran en enfant, coordonnées locales 0..360 × 0..720. */
export const Telephone: React.FC<{x: number; y: number; s?: number; rot?: number; children?: React.ReactNode; ecran?: string}> = ({x, y, s = 1, rot = 0, children, ecran = '#FFFDF8'}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-200} y={-400} width={400} height={800} rx={56} fill={ENCRE} />
		<rect x={-180} y={-360} width={360} height={720} rx={30} fill={ecran} />
		<rect x={-50} y={-385} width={100} height={14} rx={7} fill="#3A3D6E" />
		<g transform="translate(-180 -360)">
			<clipPath id="ecran-tel">
				<rect width={360} height={720} rx={30} />
			</clipPath>
			<g clipPath="url(#ecran-tel)">{children}</g>
		</g>
	</g>
);

/** Petit visage de personnage dans un médaillon (portrait). */
export const Medaillon: React.FC<{x: number; y: number; r: number; p: Perso2DProps; fond?: string; a?: number}> = ({x, y, r, p, fond = P.roseClair, a = -1e9}) => {
	const t = useAbs();
	const v = pop(t, a, 0.35);
	const id = `med${Math.round(x)}_${Math.round(y)}`;
	if (v <= 0.001) return null;
	const s = r / 150;
	return (
		<g transform={`translate(${x} ${y}) scale(${v})`}>
			<clipPath id={id}>
				<circle r={r} />
			</clipPath>
			<circle r={r} fill={fond} />
			<g clipPath={`url(#${id})`}>
				<PersoA {...p} x={0} y={(462 + 30) * s * 1.0 + r * 0.1} s={s} immobile />
			</g>
			<circle r={r} fill="none" stroke={ENCRE} strokeWidth={7} />
		</g>
	);
};

// ═══════════════ Découpage rapide (v2, 20/11/2026) ═══════════════
// Règles (references/analyse-rythme.md) : un plan par proposition, plan médian ≤ 3 s, ≥ 20 coupes la 1re minute,
// coupes nettes (pas de zoom lent), étiquette sur presque chaque plan, cartons ≤ 4 s sur le fond signature.

/** Cadrages coupés net dans une même scène : [début (temps absolu), x, y, zoom]. Le cadrage actif est celui dont le
 * début est le dernier passé. À chaque coupe, petit « coup de zoom » (+5 % qui se pose en 0,25 s), puis une dérive
 * très lente (+2 % sur 3 s) pour que l'image vive. */
export const Cadrages: React.FC<{coupes: CleCam[]; secousse?: number; children: React.ReactNode}> = ({coupes, secousse = 0, children}) => {
	const t = useAbs();
	let i = 0;
	while (i + 1 < coupes.length && coupes[i + 1][0] <= t) i++;
	const [t0, x, y, z0] = coupes[i];
	const d = t - t0;
	const z = z0 * (1 + 0.05 * (1 - entre(d, 0, 0.25, easeOut)) + 0.02 * clamp01(d / 3));
	const sx = secousse ? (alea(Math.floor(t * 30)) - 0.5) * 2 * secousse : 0;
	const sy = secousse ? (alea(Math.floor(t * 30) + 7) - 0.5) * 2 * secousse : 0;
	return <g transform={`translate(${960 + sx} ${540 + sy}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};

/** Petite étiquette posée sur une chose de la scène (« TON CRUSH », « −30 °C ») : pastille encre, texte blanc
 * en capitales, trait fin vers le point visé `vers`. Pop à `a`, disparaît à `b`. */
export const Etiquette: React.FC<{x: number; y: number; texte: string; a?: number; b?: number; vers?: [number, number]; taille?: number; fond?: string; c?: string; rot?: number}> = ({
	x,
	y,
	texte,
	a = -1e9,
	b,
	vers,
	taille = 30,
	fond = ENCRE,
	c = P.papier,
	rot = 0,
}) => {
	const t = useAbs();
	const k = vis(t, a, b, 0.25);
	if (k <= 0.001) return null;
	const w = texte.length * taille * 0.62 + taille * 1.2;
	const h = taille * 1.55;
	return (
		<g>
			{vers ? <line x1={x} y1={y} x2={vers[0]} y2={vers[1]} stroke={fond} strokeWidth={4} opacity={k} strokeDasharray="2 8" strokeLinecap="round" /> : null}
			{vers ? <circle cx={vers[0]} cy={vers[1]} r={7 * k} fill={fond} /> : null}
			<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
				<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fond} stroke={P.papier} strokeWidth={4} />
				<text x={0} y={taille * 0.36} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={c} letterSpacing={1}>
					{texte.toUpperCase()}
				</text>
			</g>
		</g>
	);
};

/** Fond signature des cartons d'infographie : bleu nuit quadrillé façon plan, coins repères. À utiliser dans une
 * <Scene fond={P.nuit}> ou une <Toile fond={P.nuit}> ; tout ce qui est posé dessus doit tenir 2 à 4 s. */
export const FondCarton: React.FC<{w?: number; h?: number}> = ({w = W, h = H}) => {
	const t = useAbs();
	const dx = (t * 6) % 60;
	return (
		<g>
			<rect x={0} y={0} width={w} height={h} fill={P.nuit} />
			{Array.from({length: Math.ceil(w / 60) + 2}, (_, i) => (
				<line key={`v${i}`} x1={i * 60 - dx} y1={0} x2={i * 60 - dx} y2={h} stroke="#FFFFFF" strokeOpacity={i % 4 === 0 ? 0.09 : 0.04} strokeWidth={2} />
			))}
			{Array.from({length: Math.ceil(h / 60) + 1}, (_, i) => (
				<line key={`h${i}`} x1={0} y1={i * 60} x2={w} y2={i * 60} stroke="#FFFFFF" strokeOpacity={i % 4 === 0 ? 0.09 : 0.04} strokeWidth={2} />
			))}
			{[
				[40, 40, 1, 1],
				[w - 40, 40, -1, 1],
				[40, h - 40, 1, -1],
				[w - 40, h - 40, -1, -1],
			].map(([x, y, sx, sy], i) => (
				<path key={i} d={`M ${x} ${y + sy * 50} L ${x} ${y} L ${x + sx * 50} ${y}`} stroke={P.rose} strokeWidth={6} fill="none" strokeLinecap="round" />
			))}
		</g>
	);
};

/** Grand chiffre de carton qui défile de `de` à `vers` entre a et a + duree, avec une légende dessous. */
export const GrosChiffre: React.FC<{x: number; y: number; de?: number; vers: number; a: number; duree?: number; legende?: string; taille?: number; c?: string; suffixe?: string}> = ({
	x,
	y,
	de = 0,
	vers,
	a,
	duree = 0.8,
	legende,
	taille = 190,
	c = '#FFC83D',
	suffixe = '',
}) => {
	const t = useAbs();
	const k = pop(t, a, 0.3);
	if (k <= 0.001) return null;
	const v = de + (vers - de) * entre(t, a, a + duree, easeOut);
	return (
		<g transform={`translate(${x} ${y}) scale(${k})`}>
			<text x={0} y={0} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={c} stroke={ENCRE} strokeWidth={14} paintOrder="stroke fill">
				{fr(v)}
				{suffixe}
			</text>
			{legende ? (
				<text x={0} y={taille * 0.5} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille * 0.26} fill={P.papier} letterSpacing={2}>
					{legende.toUpperCase()}
				</text>
			) : null}
		</g>
	);
};

/** Gros plan de réaction (1 s) : tête et épaules d'un personnage qui remplissent le cadre, fond uni ou rayons.
 * `cote` décale le visage (-1 gauche, 0 centre, 1 droite) pour alterner avec le plan précédent. */
export const GrosPlan: React.FC<{p: PersoAProps; fond?: string; rayons?: boolean; cote?: number; zoom?: number; graine?: number; children?: React.ReactNode}> = ({
	p,
	fond = P.roseClair,
	rayons = false,
	cote = 0,
	zoom = 2.7,
	graine = 0,
	children,
}) => {
	const t = useAbs();
	const cx = 960 + cote * 420;
	return (
		<Scene fond={fond}>
			{rayons
				? Array.from({length: 18}, (_, i) => {
						const an = (i / 18) * Math.PI * 2 + t * 0.15;
						return (
							<path
								key={i}
								d={`M ${cx} 470 L ${cx + Math.cos(an) * 2000} ${470 + Math.sin(an) * 2000} L ${cx + Math.cos(an + 0.15) * 2000} ${470 + Math.sin(an + 0.15) * 2000} Z`}
								fill="#FFFFFF"
								opacity={0.22}
							/>
						);
					})
				: null}
			<PersoA graine={graine} {...p} x={cx} y={470 + 462 * zoom} s={zoom} />
			{children}
		</Scene>
	);
};

/** Par-dessus l'épaule : le dos d'un personnage en amorce, très grand, coupé au bord du cadre (-1 gauche, 1 droite).
 * À poser en DERNIER dans la scène (devant tout le reste). */
export const Amorce: React.FC<{p: PersoAProps; cote?: number; s?: number; y?: number}> = ({p, cote = -1, s = 2.2, y = 1500}) => (
	<PersoA {...p} dos x={960 + cote * 760} y={y} s={s} immobile />
);

/** Main en gros plan (insert « main + objet ») : paume et pouce, poignet vers le bas. L'objet se dessine avant. */
export const Main: React.FC<{x: number; y: number; s?: number; rot?: number; peau: string; manche?: string}> = ({x, y, s = 1, rot = 0, peau, manche}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		{manche ? <rect x={-70} y={60} width={140} height={400} rx={40} fill={manche} stroke={ENCRE} strokeWidth={8} /> : null}
		<rect x={-60} y={-70} width={120} height={150} rx={50} fill={peau} stroke={ENCRE} strokeWidth={8} />
		<rect x={-100} y={-50} width={70} height={42} rx={21} fill={peau} stroke={ENCRE} strokeWidth={8} transform="rotate(-35 -65 -30)" />
		{[-36, -12, 12, 36].map((dx) => (
			<line key={dx} x1={dx} y1={-70} x2={dx} y2={-30} stroke={ENCRE} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
		))}
	</g>
);
