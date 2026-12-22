// Habillage « Costard blanc » façon @Toromation (21/12/2026) : sous-titres karaoké, caméra 2D + transitions, écran de téléphone, bulle de pensée.
// Tout est en 2D pur (React/CSS/SVG), indépendant de Cam4 : on enveloppe l'image rendue (3D ou fixe), sans toucher aux épisodes existants.
// Toutes les fonctions prennent le temps `t` en secondes (locales au plan pour la caméra, globales pour les sous-titres).
import React from "react";
import {AbsoluteFill} from "remotion";

export const W = 1080, H = 1920, FPS = 30;
export const COULEURS = {jaune: "#FFD400", rouge: "#FC5460", vert: "#62FCD0", cyan: "#54D8F0"};
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bruit = (n: number) => {const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s);};

// ───────────────────────── 1. Sous-titres karaoké ─────────────────────────
export type MotVoix = {mot: string; debut: number; fin: number; ligne?: number};
export type StyleMot = "choc" | "rouge" | "vert" | "choc-rouge" | "choc-vert";
type Groupe = {mots: {m: string; i: number; debut: number; fin: number; style?: StyleMot}[]; debut: number; fin: number; choc: boolean};
const norm = (s: string) => s.toLowerCase().replace(/[.,!?…:;"«»]/g, "");
export const groupesKaraoke = (mots: MotVoix[], styles: Record<string | number, StyleMot> = {}): Groupe[] => {
	const out: Groupe[] = [];
	let cur: Groupe | null = null;
	const flush = () => {if (cur) out.push(cur); cur = null;};
	mots.forEach((w, i) => {
		const style = styles[i] ?? styles[norm(w.mot)];
		const choc = !!style && style.startsWith("choc");
		const e = {m: w.mot, i, debut: w.debut, fin: w.fin, style};
		const prev = mots[i - 1];
		if (choc) {flush(); out.push({mots: [e], debut: w.debut, fin: w.fin, choc: true}); return;}
		const car = cur ? cur.mots.reduce((n, x) => n + x.m.length, 0) + w.mot.length : 0;
		const rompt = !cur || cur.mots.length >= 3 || (prev && (prev.ligne ?? 0) !== (w.ligne ?? 0)) || (prev && w.debut - prev.fin > 0.3)
			|| (prev && /[.?!…]$/.test(prev.mot)) || (prev && /[,;:]$/.test(prev.mot) && cur!.mots.length >= 2) || car > 18;
		if (rompt) {flush(); cur = {mots: [e], debut: w.debut, fin: w.fin, choc: false};}
		else {cur!.mots.push(e); cur!.fin = w.fin;}
	});
	flush();
	return out;
};
const couleurStyle = (s?: StyleMot) => s?.endsWith("rouge") ? COULEURS.rouge : s?.endsWith("vert") ? COULEURS.vert : undefined;
/** Sous-titres karaoké. mots = bornes de la voix (mots.json t4), t = secondes, styles = index ou mot (minuscule, sans ponctuation) → style.
 *  masques = instants de flash blanc : le sous-titre disparaît 3 images. y = centre vertical (1340 = ~70 %). */
export const SousTitresKaraoke: React.FC<{mots: MotVoix[]; t: number; styles?: Record<string | number, StyleMot>; y?: number; taille?: number; jaune?: string; masques?: number[]}> = ({mots, t, styles, y = 1340, taille = 104, jaune = COULEURS.jaune, masques = []}) => {
	const groupes = React.useMemo(() => groupesKaraoke(mots, styles), [mots, styles]);
	if (masques.some((m) => t >= m - 0.001 && t < m + 3 / FPS)) return null;
	let j = -1; for (let q = 0; q < groupes.length; q++) if (t >= groupes[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const g = groupes[j], suiv = groupes[j + 1];
	if (t > Math.min(g.fin + 0.4, suiv ? suiv.debut - 0.03 : 1e9)) return null;
	const taillePolice = g.choc ? taille * 2 : taille;
	const car = g.mots.reduce((n, x) => n + x.m.length, 0) + g.mots.length - 1;
	const fit = Math.min(1, 980 / (car * 0.62 * taillePolice));
	const f = (t - g.debut) * FPS;
	const pop = g.choc ? 1 + 0.25 * (1 - clamp(f / 4)) : 1;
	let actif = -1; g.mots.forEach((w, k) => {if (t >= w.debut - 0.01) actif = k;});
	return (
		<AbsoluteFill>
			<div style={{position: "absolute", left: "50%", top: y, transform: `translate(-50%,-50%) scale(${pop * fit})`, whiteSpace: "nowrap", display: "flex", gap: taillePolice * 0.32, fontFamily: "Outfit", fontWeight: 900, fontSize: taillePolice, lineHeight: 1, textTransform: "uppercase"}}>
				{g.mots.map((w, k) => {
					const force = couleurStyle(w.style);
					const c = force ?? (k === actif && (g.choc || g.mots.length > 1 || true) ? jaune : "#fff");
					return <span key={k} style={{color: c, WebkitTextStroke: `${taillePolice * 0.17}px #0b0b0e`, paintOrder: "stroke fill", textShadow: `0 ${taillePolice * 0.07}px 0 rgba(0,0,0,0.55)`}}>{w.m}</span>;
				})}
			</div>
		</AbsoluteFill>
	);
};

// ───────────────────────── 2. Caméra et transitions (2D sur l'image rendue) ─────────────────────────
/** Enveloppe de plan : zoom avant (+zoom d'échelle, vitesse presque constante, un peu plus vif au début), roulis (degrés atteints en fin de plan), dérive latérale (fraction de la largeur).
 *  sens "arriere" = zoom arrière (par défaut 0,07). marge "auto" : suréchelle pour que ni le roulis ni la dérive ne montrent les bords (le contenu est donc légèrement recadré).
 *  t = secondes depuis le début du plan, duree = durée du plan. */
export const PlanCam: React.FC<{children: React.ReactNode; t: number; duree: number; zoom?: number; sens?: "avant" | "arriere"; roulis?: number; derive?: number; marge?: number | "auto"; origine?: [number, number]}> = ({children, t, duree, zoom, sens = "avant", roulis = 4, derive = 0.08, marge = "auto", origine = [50, 45]}) => {
	const u0 = clamp(t / Math.max(duree, 0.01));
	const u = 1 - Math.pow(1 - u0, 1.12);
	const z = zoom ?? (sens === "avant" ? 0.2 : 0.07);
	const echelle = sens === "avant" ? 1 + z * u : 1 + z * (1 - u);
	const r = roulis * (u0 - 0.5);
	const dx = derive * W * (u0 - 0.5);
	const th = Math.abs(roulis) / 2 * Math.PI / 180;
	const m = marge === "auto" ? Math.cos(th) + (H / W) * Math.sin(th) + (2 * Math.abs(derive) * W / 2) / W * 0.5 + 0.01 : marge;
	return (
		<AbsoluteFill style={{overflow: "hidden"}}>
			<AbsoluteFill style={{transformOrigin: `${origine[0]}% ${origine[1]}%`, transform: `translateX(${dx}px) rotate(${r}deg) scale(${echelle * m})`}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Secousse : tremblement haute fréquence qui s'éteint (amp = fraction de la largeur, 0,01 à 0,03). */
export const Secousse: React.FC<{children: React.ReactNode; t: number; debut: number; duree?: number; amp?: number}> = ({children, t, debut, duree = 0.35, amp = 0.02}) => {
	const f = Math.floor((t - debut) * FPS);
	const actif = t >= debut && t < debut + duree;
	const env = actif ? 1 - (t - debut) / duree : 0;
	const dx = actif ? (bruit(f * 2.3) - 0.5) * 2 * amp * W * env : 0, dy = actif ? (bruit(f * 5.1 + 9) - 0.5) * 2 * amp * W * env : 0;
	const s = actif ? 1 + amp * 2.2 : 1;
	return <AbsoluteFill style={{overflow: "hidden"}}><AbsoluteFill style={{transform: `translate(${dx}px,${dy}px) scale(${s})`}}>{children}</AbsoluteFill></AbsoluteFill>;
};

/** Flash blanc surexposé sur `images` images (2 ou 3) à partir de `debut`. À poser au-dessus de la scène. */
export const FlashBlanc: React.FC<{t: number; debut: number; images?: number}> = ({t, debut, images = 3}) => {
	const k = Math.floor((t - debut) * FPS + 0.001);
	if (k < 0 || k >= images) return null;
	const o = images === 2 ? [1, 0.6][k] : [1, 0.8, 0.4][k];
	return <AbsoluteFill style={{backgroundColor: "#fff", opacity: o}} />;
};

const DefsCanaux: React.FC = () => (
	<svg width={0} height={0} style={{position: "absolute"}}>
		<defs>
			<filter id="hab-rouge" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
			<filter id="hab-cyan" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
		</defs>
	</svg>
);
/** Aberration chromatique : franges rouge / cyan décalées de `decalage` px pendant `images` image(s) à partir de `debut` (à l'entrée d'un plan).
 *  Le contenu est dessiné 2 fois pendant ces images seulement (à éviter sur une scène 3D lourde : préférer l'appliquer à l'image déjà rendue). */
export const Aberration: React.FC<{children: React.ReactNode; t: number; debut: number; images?: number; decalage?: number}> = ({children, t, debut, images = 1, decalage = 10}) => {
	const k = Math.floor((t - debut) * FPS + 0.001);
	if (k < 0 || k >= images) return <>{children}</>;
	const d = decalage * (1 - k / (images + 1));
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<DefsCanaux />
			<AbsoluteFill style={{filter: "url(#hab-rouge)", transform: `translateX(${-d}px)`}}>{children}</AbsoluteFill>
			<AbsoluteFill style={{filter: "url(#hab-cyan)", transform: `translateX(${d}px)`, mixBlendMode: "screen"}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Glitch : 2 images (par défaut) où des bandes horizontales de l'image sont décalées et teintées. */
export const Glitch: React.FC<{children: React.ReactNode; t: number; debut: number; images?: number; force?: number}> = ({children, t, debut, images = 2, force = 70}) => {
	const k = Math.floor((t - debut) * FPS + 0.001);
	if (k < 0 || k >= images) return <>{children}</>;
	const bandes = Array.from({length: 5}, (_, q) => {
		const h = 5 + bruit(k * 7 + q * 3) * 12, top = bruit(k * 13 + q * 5 + 1) * (100 - h);
		return {top, h, dx: (bruit(k * 17 + q * 11 + 2) - 0.5) * 2 * force, teinte: q % 2 ? "url(#hab-rouge)" : "url(#hab-cyan)"};
	});
	return (
		<AbsoluteFill>
			<DefsCanaux />
			<AbsoluteFill>{children}</AbsoluteFill>
			{bandes.map((b, q) => (
				<AbsoluteFill key={q} style={{clipPath: `inset(${b.top}% 0 ${100 - b.top - b.h}% 0)`, transform: `translateX(${b.dx}px)`}}>
					<AbsoluteFill style={{filter: q < 2 ? b.teinte : undefined}}>{children}</AbsoluteFill>
				</AbsoluteFill>
			))}
		</AbsoluteFill>
	);
};

/** Filé (whip pan) : flou de mouvement directionnel qui culmine à l'instant de la coupe `coupe` (duree totale 0,1 à 0,3 s). Envelopper la scène entière (plan sortant + plan entrant). */
export const File: React.FC<{children: React.ReactNode; t: number; coupe: number; duree?: number; axe?: "h" | "v"; force?: number}> = ({children, t, coupe, duree = 0.2, axe = "h", force = 70}) => {
	const e = 1 - Math.abs(t - coupe) / (duree / 2);
	if (e <= 0) return <>{children}</>;
	const s = force * e;
	const sens = t < coupe ? 1 : -1;
	return (
		<AbsoluteFill style={{overflow: "hidden"}}>
			<svg width={0} height={0} style={{position: "absolute"}}><defs><filter id="hab-file" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={axe === "h" ? `${s} 0` : `0 ${s}`} /></filter></defs></svg>
			<AbsoluteFill style={{filter: "url(#hab-file)", transform: `${axe === "h" ? "translateX" : "translateY"}(${sens * s * 0.8}px) scale(1.08)`}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ───────────────────────── 3. Écran de téléphone ─────────────────────────
const UI = "-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const pop = (t: number, t0: number, dur = 0.18) => {const u = clamp((t - t0) / dur); return u <= 0 ? 0 : 1 + 0.12 * Math.sin(u * Math.PI) - 0 * u;};
export type Msg = {de: "moi" | "lui"; texte: string; t: number};
type PropsTel = {t: number; type: "messages" | "virement" | "camera"; penche?: number; heure?: string;
	contact?: string; messages?: Msg[]; montant?: number; destinataire?: string; fond?: React.ReactNode; chrono?: string};
const MSG_DEFAUT: Msg[] = [{de: "lui", t: 0.1, texte: "Avant le dîner : fausse rupture ?"}, {de: "moi", t: 0.5, texte: "50/50 ?"}, {de: "lui", t: 0.9, texte: "Marché conclu."}];
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");

const BarreEtat: React.FC<{heure: string; clair?: boolean}> = ({heure, clair}) => (
	<div style={{height: 96, display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "0 54px 8px", fontFamily: UI, fontWeight: 700, fontSize: 34, color: clair ? "#fff" : "#111"}}>
		<span>{heure}</span>
		<span style={{display: "flex", gap: 10, alignItems: "flex-end"}}>
			{[12, 18, 24, 30].map((h) => <i key={h} style={{width: 8, height: h, background: clair ? "#fff" : "#111", borderRadius: 2}} />)}
			<b style={{width: 54, height: 26, border: `3px solid ${clair ? "#fff" : "#111"}`, borderRadius: 8, position: "relative", marginLeft: 12}}><i style={{position: "absolute", inset: 3, right: 10, background: clair ? "#fff" : "#111", borderRadius: 3}} /></b>
		</span>
	</div>
);

/** Écran de téléphone plein cadre, penché de `penche` degrés (±10), avec une légère dérive. type : messages (fil de bulles), virement (montant qui défile + coche), camera (viseur, REC).
 *  t = secondes depuis le début du plan. */
export const EcranTel: React.FC<PropsTel> = ({t, type, penche = 8, heure = "21:47", contact = "Camille", messages = MSG_DEFAUT, montant = 10000000, destinataire = "Léo Martin", fond, chrono}) => {
	const rot = penche + Math.sin(t * 1.3) * 0.8;
	const zoom = 1.0 + 0.05 * clamp(t / 1.5);
	let contenu: React.ReactNode = null;
	if (type === "messages") {
		contenu = (
			<div style={{position: "absolute", inset: 0, background: "#14151c", display: "flex", flexDirection: "column", fontFamily: UI}}>
				<BarreEtat heure={heure} clair />
				<div style={{display: "flex", alignItems: "center", gap: 22, padding: "18px 40px 24px", borderBottom: "2px solid #262833"}}>
					<span style={{fontSize: 64, color: "#5b9cff", lineHeight: 1}}>‹</span>
					<div style={{width: 84, height: 84, borderRadius: 42, background: "linear-gradient(135deg,#ff8a5b,#e0407a)", color: "#fff", fontWeight: 800, fontSize: 42, display: "flex", alignItems: "center", justifyContent: "center"}}>{contact[0]}</div>
					<div><div style={{color: "#fff", fontWeight: 800, fontSize: 46}}>{contact}</div><div style={{color: "#7e8396", fontSize: 28}}>en ligne</div></div>
				</div>
				<div style={{flex: 1, padding: "40px 38px", display: "flex", flexDirection: "column", gap: 26, justifyContent: "flex-start"}}>
					<div style={{alignSelf: "center", color: "#7e8396", fontSize: 28}}>Aujourd'hui {heure}</div>
					{messages.map((m, i) => {
						const s = pop(t, m.t);
						if (s === 0) return null;
						return <div key={i} style={{alignSelf: m.de === "moi" ? "flex-end" : "flex-start", maxWidth: "80%", padding: "26px 36px", borderRadius: 46, borderBottomRightRadius: m.de === "moi" ? 12 : 46, borderBottomLeftRadius: m.de === "moi" ? 46 : 12, background: m.de === "moi" ? "#3b82f6" : "#2a2c38", color: "#fff", fontSize: 50, fontWeight: 600, lineHeight: 1.15, transform: `scale(${s})`, transformOrigin: m.de === "moi" ? "100% 100%" : "0 100%"}}>{m.texte}</div>;
					})}
				</div>
				<div style={{margin: "0 34px 44px", height: 86, borderRadius: 43, border: "2px solid #353848", color: "#6a6f84", fontSize: 36, display: "flex", alignItems: "center", padding: "0 36px"}}>Message</div>
			</div>
		);
	} else if (type === "virement") {
		const montantAff = montant * clamp(t / 0.7);
		const coche = pop(t, 0.95, 0.25);
		contenu = (
			<div style={{position: "absolute", inset: 0, background: "#f4f6f8", display: "flex", flexDirection: "column", fontFamily: UI}}>
				<BarreEtat heure={heure} />
				<div style={{padding: "26px 54px", fontSize: 54, fontWeight: 800, color: "#111"}}>Virement</div>
				<div style={{margin: "0 44px", padding: "40px 44px", borderRadius: 40, background: "#fff", boxShadow: "0 6px 30px rgba(0,0,0,0.08)"}}>
					<div style={{fontSize: 32, color: "#7a8190"}}>À</div>
					<div style={{fontSize: 52, fontWeight: 700, color: "#111", marginBottom: 36}}>{destinataire}</div>
					<div style={{fontSize: 32, color: "#7a8190"}}>Montant</div>
					<div style={{fontSize: 112, fontWeight: 900, color: "#111", letterSpacing: -2, whiteSpace: "nowrap"}}>{fmt(montantAff)}&nbsp;€</div>
				</div>
				<div style={{flex: 1, display: "flex", alignItems: "center", justifyContent: "center"}}>
					{coche > 0 ? (
						<div style={{textAlign: "center", transform: `scale(${coche})`}}>
							<div style={{width: 260, height: 260, borderRadius: 130, background: "#22c55e", margin: "0 auto 36px", display: "flex", alignItems: "center", justifyContent: "center"}}>
								<svg width={150} height={150} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
							</div>
							<div style={{fontSize: 56, fontWeight: 800, color: "#16a34a"}}>Virement effectué</div>
						</div>
					) : null}
				</div>
				<div style={{margin: "0 44px 60px", height: 130, borderRadius: 65, background: t > 0.75 ? "#1a9e4b" : "#22c55e", transform: t > 0.75 && t < 0.9 ? "scale(0.97)" : "none", color: "#fff", fontSize: 52, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 2}}>ENVOYER</div>
			</div>
		);
	} else {
		const sec = Math.floor(t) + 7;
		const rec = Math.floor(t * 2) % 2 === 0;
		const coin = (s: React.CSSProperties) => <div style={{position: "absolute", width: 70, height: 70, borderColor: "#fff", borderStyle: "solid", borderWidth: 0, ...s}} />;
		contenu = (
			<div style={{position: "absolute", inset: 0, background: "#000", fontFamily: UI, overflow: "hidden"}}>
				<div style={{position: "absolute", inset: 0, background: "linear-gradient(160deg,#3a3f55,#14151c)"}}>{fond}</div>
				<div style={{position: "absolute", inset: 0}}>
					{[1 / 3, 2 / 3].map((p) => <React.Fragment key={p}><i style={{position: "absolute", left: `${p * 100}%`, top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.22)"}} /><i style={{position: "absolute", top: `${p * 100}%`, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.22)"}} /></React.Fragment>)}
				</div>
				<div style={{position: "absolute", left: 40, top: 40, right: 40, height: 100}}><BarreEtat heure={heure} clair /></div>
				<div style={{position: "absolute", left: 60, top: 160, display: "flex", alignItems: "center", gap: 18, color: "#fff", fontWeight: 800, fontSize: 48}}>
					<span style={{width: 34, height: 34, borderRadius: 17, background: "#ff2d2d", opacity: rec ? 1 : 0.15}} />REC <span style={{fontWeight: 600, marginLeft: 12}}>{chrono ?? `00:${String(sec).padStart(2, "0")}`}</span>
				</div>
				<div style={{position: "absolute", right: 60, top: 168, color: "#fff", fontWeight: 800, fontSize: 38, border: "3px solid #fff", borderRadius: 10, padding: "2px 14px"}}>HD</div>
				<div style={{position: "absolute", inset: "260px 70px 330px"}}>
					{coin({left: 0, top: 0, borderLeftWidth: 7, borderTopWidth: 7})}{coin({right: 0, top: 0, borderRightWidth: 7, borderTopWidth: 7})}
					{coin({left: 0, bottom: 0, borderLeftWidth: 7, borderBottomWidth: 7})}{coin({right: 0, bottom: 0, borderRightWidth: 7, borderBottomWidth: 7})}
				</div>
				<div style={{position: "absolute", bottom: 90, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26}}>
					<div style={{color: "#ffd400", fontWeight: 800, fontSize: 36, letterSpacing: 4}}>VIDÉO</div>
					<div style={{width: 150, height: 150, borderRadius: 75, border: "9px solid #fff", display: "flex", alignItems: "center", justifyContent: "center"}}><div style={{width: 62, height: 62, borderRadius: 14, background: "#ff2d2d"}} /></div>
				</div>
			</div>
		);
	}
	return (
		<AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 40%, #2b2f44 0%, #0d0e14 80%)", overflow: "hidden"}}>
			<div style={{position: "absolute", left: "50%", top: "50%", width: 1000, height: 1840, marginLeft: -500, marginTop: -920, transform: `rotate(${rot}deg) scale(${zoom})`, borderRadius: 120, background: "#07070a", padding: 22, boxShadow: "0 40px 120px rgba(0,0,0,0.7), inset 0 0 0 3px #2c2e38"}}>
				<div style={{position: "relative", width: "100%", height: "100%", borderRadius: 100, overflow: "hidden"}}>
					{contenu}
					<div style={{position: "absolute", left: "50%", top: 22, width: 230, height: 62, marginLeft: -115, borderRadius: 31, background: "#000"}} />
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ───────────────────────── 4. Bulle de pensée ─────────────────────────
/** Bulle de pensée en nuage blanc, en haut de l'image. texte avec le mot-clé entre astérisques (*mot*) → cyan ; "\n" pour couper les lignes (sinon coupe auto à ~14 signes).
 *  Apparition rebondie à `debut` ; disparaît à `fin` (optionnel). */
export const BullePensee: React.FC<{texte: string; t: number; debut: number; fin?: number; y?: number; taille?: number}> = ({texte, t, debut, fin, y = 250, taille = 70}) => {
	if (t < debut || (fin !== undefined && t >= fin)) return null;
	const u = (t - debut) * FPS;
	// ressort amorti : dépassement ~15 %, stabilisé en ~12 images
	const s = u < 0 ? 0 : 1 - Math.exp(-u * 0.55) * Math.cos(u * 0.55 * 1.9);
	const brut = texte.split("\n").length > 1 ? texte.split("\n") : texte.split(" ").reduce<string[]>((l, w) => {const d = l[l.length - 1]; if (d !== undefined && (d + " " + w).replace(/\*/g, "").length <= 14) l[l.length - 1] = d + " " + w; else l.push(w); return l;}, []);
	const largeurLigne = (l: string) => l.replace(/\*/g, "").length * taille * 0.64;
	const lw = Math.max(...brut.map(largeurLigne));
	const rx = lw / 2 + 95, ry = brut.length * taille * 0.56 + 62;
	const n = 16;
	const cercles = Array.from({length: n}, (_, i) => {const a = (i / n) * Math.PI * 2; return {cx: Math.cos(a) * rx * 0.93, cy: Math.sin(a) * ry * 0.9, r: Math.max(ry, rx * 0.2) * 0.42 + (i % 2) * 6};});
	const rendu = (l: string) => l.split("*").map((p, i) => <span key={i} style={{color: i % 2 ? "#12b4dc" : "#111"}}>{p}</span>);
	const bulles = [{cx: -rx * 0.55, cy: ry + 45, r: 26}, {cx: -rx * 0.68, cy: ry + 105, r: 17}, {cx: -rx * 0.76, cy: ry + 150, r: 10}];
	const boxW = rx * 2 + 80, boxH = ry * 2 + 250;
	return (
		<div style={{position: "absolute", left: W / 2 - boxW / 2, top: y - ry - 20, width: boxW, height: boxH, transform: `scale(${s})`, transformOrigin: "20% 70%"}}>
			<svg width={boxW} height={boxH} viewBox={`${-boxW / 2} ${-ry - 20} ${boxW} ${boxH}`} style={{position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.3))"}}>
				{cercles.map((c, i) => <circle key={"s" + i} cx={c.cx} cy={c.cy} r={c.r} fill="#fff" stroke="#23232b" strokeWidth={14} />)}
				<ellipse cx={0} cy={0} rx={rx * 0.93} ry={ry * 0.9} fill="#fff" stroke="#23232b" strokeWidth={14} />
				{bulles.map((c, i) => <circle key={"b" + i} cx={c.cx} cy={c.cy} r={c.r} fill="#fff" stroke="#23232b" strokeWidth={7} />)}
				{cercles.map((c, i) => <circle key={"f" + i} cx={c.cx} cy={c.cy} r={c.r - 1} fill="#fff" />)}
				<ellipse cx={0} cy={0} rx={rx * 0.93 - 4} ry={ry * 0.9 - 4} fill="#fff" />
			</svg>
			<div style={{position: "absolute", left: 0, right: 0, top: 20 + ry, transform: "translateY(-50%)", textAlign: "center", fontFamily: "Outfit", fontWeight: 900, fontSize: taille, lineHeight: 1.08, textTransform: "uppercase"}}>
				{brut.map((l, i) => <div key={i}>{rendu(l)}</div>)}
			</div>
		</div>
	);
};
