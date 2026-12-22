// Planches des yeux propres sans navigateur (Node ≥ 23 + rsvg-convert + ffmpeg) :
//   node planche.mjs grille <nom…>            ancien œil sur grille cotée, pour tracer (sortie : dossier SORTIE)
//   node planche.mjs calque <nom…>            propre, avec l'ancien en contour rouge par-dessus, pour comparer
//   node planche.mjs pilotes [nom…]           pilotes.jpg : ancien | propre, et la paire
//   node planche.mjs variantes                variantes.jpg : couleurs, iris échangés, expressions
import {registerHooks} from "node:module"; import fs from "node:fs"; import path from "node:path"; import {execFileSync} from "node:child_process";
registerHooks({resolve: (s, c, n) => s.startsWith(".") && !path.extname(s) ? n(s + ".ts", c) : n(s, c)});
const {oeilPropre, svgOeil, YEUX_PROPRES} = await import("../index.ts");
const ICI = import.meta.dirname, T4 = path.resolve(ICI, "../../../../essais/style-roblox/src/t4"), OUT = process.env.SORTIE ?? path.resolve(ICI, "../../../../essais/style-roblox/out/t4/yeux-propres");
fs.mkdirSync(OUT, {recursive: true});
const ANCIENS = Object.assign({}, ...fs.readdirSync(T4).filter((f) => /^yeux.*\.json$/.test(f) && !/etats|Calques/.test(f)).map((f) => {const d = JSON.parse(fs.readFileSync(path.join(T4, f))); return d.yeux ?? d;}));
let n = 0; const PEAU = "#eab692", FOND = "#17171c", W = 576;
const ancien = (nom) => {const Y = ANCIENS[nom], id = "a" + n++, f = (l) => (l ?? []).map((c) => `<path d="${c.d}" fill="${c.f}" fill-rule="evenodd"/>`).join(""); return `<clipPath id="${id}"><path d="${Y.ouverture}"/></clipPath><g clip-path="url(#${id})">${f([Y.fond])}${f(Y.ombreHaut)}${f(Y.ombreBas)}${f(Y.bordIris)}${f([Y.disque])}${f(Y.facettes)}${f([Y.pupille])}${f(Y.reflets)}</g>${f(Y.bas)}${f(Y.masse)}${f(Y.pli)}`;};
const propre = (nom, o) => svgOeil(oeilPropre(nom, o), "p" + n++);
const grille = () => {let s = ""; for (let x = 0; x <= 576; x += 10) s += `<path d="M${x} 0V384" stroke="#0060ff" stroke-width="${x % 50 ? 0.12 : 0.4}"/>` + (x % 50 ? "" : `<text x="${x + 1}" y="8" font-size="9" fill="#0030c0">${x}</text>`); for (let y = 0; y <= 384; y += 10) s += `<path d="M0 ${y}H576" stroke="#0060ff" stroke-width="${y % 50 ? 0.12 : 0.4}"/>` + (y % 50 ? "" : `<text x="1" y="${y - 1}" font-size="9" fill="#0030c0">${y}</text>`); return s;};
/** case peau de largeur w, œil cadré (repère y de 40 à 360) */
const Y0 = 40, H0 = 320, CH = (w) => w * H0 / W;
const carreau = (x, y, w, s) => `<svg x="${x}" y="${y}" width="${w}" height="${CH(w)}" viewBox="0 ${Y0} ${W} ${H0}"><rect y="${Y0}" width="${W}" height="${H0}" fill="${PEAU}"/>${s}</svg>`;
const paire = (x, y, w, f) => {const e = 0.4 * w, h = w * 0.36, u = e / W; return `<svg x="${x}" y="${y}" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${PEAU}"/><g transform="translate(${w * 0.55} ${h * 0.5 - 224 * u}) scale(${u})">${f(1)}</g><g transform="translate(${w * 0.45} ${h * 0.5 - 224 * u}) scale(${-u} ${u})">${f(-1)}</g></svg>`;};
const txt = (x, y, t, s = 34, c = "#ffffff") => `<text x="${x}" y="${y}" font-family="Helvetica" font-weight="700" font-size="${s}" fill="${c}">${t}</text>`;
const ecrire = (nom, w, h, s, jpg = true) => {const f = path.join(OUT, nom); fs.writeFileSync(f + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${FOND}"/>${s}</svg>`); execFileSync("rsvg-convert", ["--unlimited", "-o", f + ".png", f + ".svg"]); fs.unlinkSync(f + ".svg"); if (jpg) {execFileSync("ffmpeg", ["-v", "error", "-y", "-i", f + ".png", "-q:v", "2", "-pix_fmt", "yuvj444p", f + ".jpg"]); fs.unlinkSync(f + ".png");} console.log(f + (jpg ? ".jpg" : ".png"), w + "×" + Math.round(h));};
const [mode, ...noms] = process.argv.slice(2), G = 24;
if (mode === "grille" || mode === "calque") for (const nom of noms) {
	const contour = () => {const Y = ANCIENS[nom]; return [...Y.masse.slice(0, 1), ...Y.pli, ...Y.bas.slice(0, 1), Y.disque, Y.pupille, ...Y.reflets].map((c) => `<path d="${c.d}" fill="none" stroke="#ff0040" stroke-width="0.7"/>`).join("") + `<path d="${Y.ouverture}" fill="none" stroke="#ffd000" stroke-width="0.7"/>`;};
	ecrire(`${mode}-${nom}`, 1536, 1024, `<svg width="1536" height="1024" viewBox="0 0 576 384"><rect width="576" height="384" fill="${PEAU}"/>${mode === "grille" ? ancien(nom) + grille() : propre(nom) + contour()}</svg>`, false);
}
if (mode === "pilotes") {
	const L = noms.length ? noms : ["milo", "come", "kael", "directrice", "fig6", "fig7", "nina"], w = 1200, pw = 900, r = CH(w) + 70, W1 = G * 4 + 2 * w + pw;
	let s = txt(G, 52, "AVANT", 40, "#a9a9b4") + txt(G * 2 + w, 52, "PROPRE", 40, "#ffd43b") + txt(G * 3 + 2 * w, 52, "PAIRE : avant, puis propre", 40);
	L.forEach((nom, i) => {const o = YEUX_PROPRES[nom], y = 80 + i * (r + G); s += txt(G, y + 46, `${o.numero}  ${nom}`, 46) + txt(G * 2 + w, y + 46, `${o.numero}  ${nom}`, 46, "#ffd43b") + carreau(G, y + 64, w, ancien(nom)) + carreau(G * 2 + w, y + 64, w, propre(nom)) + paire(G * 3 + 2 * w, y + 64, pw, () => ancien(nom)) + paire(G * 3 + 2 * w, y + 64 + CH(w) - pw * 0.36, pw, (c) => propre(nom, {cote: c}));});
	ecrire("pilotes", W1, 80 + L.length * (r + G), s);
}
if (mode === "variantes") {
	const w = 620, W1 = G * 6 + 5 * w, h = CH(w); let y = 20, s = "";
	const titre = (t) => {s += txt(G, y + 44, t, 40, "#ffd43b"); y += 64;}, rang = (c) => {c.forEach(([t, k], i) => {const x = G + i * (w + G); s += carreau(x, y, w, k) + txt(x + 6, y + h + 34, t, 28);}); y += h + 56;};
	titre("Une seule teinte recolore tout l'œil");
	for (const nom of ["milo", "come", "nina"]) rang([["d'origine", undefined], ["bleu", "#3f8cff"], ["ambre", "#ffab1f"], ["violet", "#a45cff"], ["rose", "#ff5fa8"]].map(([t, c]) => [`${YEUX_PROPRES[nom].numero} ${nom} : ${t}`, propre(nom, {teinte: c})]));
	titre("Même œil (06 milo), iris échangé");
	rang([["chat (le sien)", undefined], ["cristal de 14 kael", "cristal"], ["croix de 25 fig7", "croix"], ["gemme de 26 nina", "gemme"], ["rond, façon 3b", "rond"]].map(([t, i]) => [t, propre("milo", {iris: i})]));
	titre("Réglages de style (14 kael)");
	rang([["d'origine", {}], ["traits fins, pli fin", {traits: 0.6, pli: 0.5}], ["traits épais", {traits: 1.35}], ["3 cils ajoutés, sans pli", {cilsPlus: 3, pli: 0}], ["grand iris, regard côté", {tailleIris: 1.12, regard: [0.6, 0]}]].map(([t, o]) => [t, propre("kael", o)]));
	titre("Expressions");
	for (const nom of ["milo", "nina"]) {rang(["neutre", "surpris", "colere", "triste", "ferme"].map((e) => [`${nom} : ${e}`, propre(nom, {etat: e})]));}
	rang([["milo : rire", propre("milo", {etat: "joie"})], ["nina : rire", propre("nina", {etat: "joie"})], ["nina : doux", propre("nina", {etat: "doux"})], ["milo : clignement à 50 %", propre("milo", {etat: {ferme: 0.5}})], ["come : méfiant", propre("come", {etat: "mefiant"})]]);
	titre("Facette colorée sous le coin externe, en option (éteinte partout ailleurs)");
	rang(["come", "directrice", "nina"].map((nom) => [`${YEUX_PROPRES[nom].numero} ${nom} : facette allumée`, propre(nom, {facette: true})]));
	ecrire("variantes", W1, y + 10, s);
}
