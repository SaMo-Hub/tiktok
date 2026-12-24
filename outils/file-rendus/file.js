// File d'attente commune des rendus Remotion (23/12/2026). Appelée par chaque remotion.config.ts : tout `remotion render|still`
// y passe donc tout seul, quel que soit le script ou la session. Voir README.md.
// Règle : autant de rendus que la mémoire libre le permet (voir places), entre 1 et PLACES_MAX. Les morceaux d'un même film restent ensemble.
const fs = require("node:fs"), path = require("node:path"), os = require("node:os"), {execFileSync} = require("node:child_process");
const DOSSIER = process.env.FILE_RENDUS_DOSSIER || path.join(os.homedir(), ".tiktok-rendus");
const PLACES_MAX = 4; // plafond de prudence : à 5 le 23/12/2026, chaque rendu était ~2,5 fois plus lent
const LIBRE_MIN = 40; // % de mémoire libre exigé pour ajouter un rendu à ceux qui tournent
const MONTEE = 20e3; // un rendu met ~20 s à prendre sa mémoire : on attend de la voir avant d'en lancer un autre
const MEMOIRE_FILM = 20 * 60e3, FILM_MAX = 3 * 3600e3;
const F = (n) => path.join(DOSSIER, n);
const ICI = process.env.FILE_RENDUS_ICI || path.join(os.homedir(), "Documents/PERSO/Tiktok/outils/file-rendus"); // __dirname est faux une fois le fichier embarqué dans remotion.config
const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const lire = (f, defaut) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return defaut; } };
const ecrire = (f, v) => { const t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(v)); fs.renameSync(t, f); };

/** Arguments après `remotion` → description du rendu, ou null si ce n'est pas un rendu. */
function decrire(args) {
	const i = args.findIndex((a) => a === "render" || a === "still"); if (i < 0) return null;
	const opt = (n) => { const k = args.findIndex((a) => a === `--${n}` || a.startsWith(`--${n}=`)); return k < 0 ? null : args[k].includes("=") ? args[k].slice(n.length + 3) : (args[k + 1] ?? ""); };
	const pos = args.slice(i + 1).filter((a) => !a.startsWith("--")), image = args[i] === "still";
	const fr = /^(\d+)-(\d+)$/.exec(opt("frames") ?? ""), nb = opt("frames") === null ? Infinity : fr ? (fr[2] - fr[1] + 1) / Number(opt("every-nth-frame") ?? 1) : 1;
	const final = !image && opt("sequence") === null && Number(opt("scale") ?? 1) >= 0.99 && nb > 300;
	return {film: pos[1] ?? "?", sortie: pos[2] ?? "", type: image ? "image" : final ? "final" : "essai"};
}
/** Rendus vivants : pid → arguments. Un pid recyclé par autre chose n'y est pas. */
function vivants() {
	const r = new Map();
	for (const l of execFileSync("/bin/ps", ["-axwwo", "pid=,etime=,command="], {encoding: "utf8", maxBuffer: 64e6}).split("\n")) {
		const w = /^\s*(\d+)\s+\S+\s+attente-rendu\b/.exec(l); if (w) { r.set(Number(w[1]), null); continue; }
		const m = /^\s*(\d+)\s+(\S+)\s+\S*node\S*\s.*?(?:\.bin\/remotion|remotion-cli\.js)\s+(.*)$/.exec(l);
		if (!m || !/^(render|still)\b/.test(m[3])) continue;
		const args = m[3].split(/\s+/), t = /^(?:(\d+):)?(\d+):(\d+)$/.exec(m[2]);
		args.recent = Boolean(t && !t[1] && Number(t[2]) === 0 && Number(t[3]) < 10); // vient d'être lancé : il n'a pas encore pris son ticket
		r.set(Number(m[1]), args);
	}
	return r;
}
/** Nom lisible de la vidéo (videos.json), sinon tiré de la composition : « TestFluoFilm » → « Test Fluo ». */
const videos = () => lire(path.join(ICI, "videos.json"), []);
function nomVideo(t, liste = videos()) {
	const v = liste.find((x) => { const m = new RegExp(x.motif, "i"); return m.test(t.film) || m.test(t.sortie); });
	return v ? v.nom : t.film.replace(/(Film|Plans|Flou\d*)$/, "").replace(/([a-zà-ÿ\d])([A-Z])/g, "$1 $2").replace(/[-_]+/g, " ").trim() || t.film;
}
/** État lisible pour la Régie : rendus en cours, puis en attente dans l'ordre de passage. */
function resume() {
	const e = etat(), l = videos(), iso = (x) => (x ? new Date(x).toISOString() : null);
	const vue = (t) => ({pid: t.pid, video: nomVideo(t, l), type: t.type, depuis: iso(t.parti ?? t.arrivee)});
	return {
		en_cours: e.actifs.map((t) => ({...vue(t), depuis: iso(t.parti)})).sort((a, b) => a.pid - b.pid),
		attente: ordonner(e.attente, e.films, e.urgent).map(vue),
		priorite: e.urgent.split("\n").filter(Boolean).map((m) => l.find((x) => x.motif === m)?.nom ?? m),
	};
}
/** Ordre de passage des rendus en attente. */
function ordonner(attente, films, urgent) {
	// `urgent` : une vidéo par ligne, la première passe d'abord ; chaque ligne est une expression régulière (composition ou sortie)
	const l = (urgent || "").split("\n").filter(Boolean).map((x) => new RegExp(x, "i"));
	const u = (t) => { const k = l.findIndex((x) => x.test(t.film) || x.test(t.sortie)); return k < 0 ? l.length : k; };
	const ancien = (t) => (t.v ? 1 : 0); // ticket d'avant l'ordre à plusieurs vidéos : il ne connaît pas cet ordre, il passe d'abord
	const rang = (t) => (t.type === "image" ? 0 : 1), debut = (t) => (t.type === "final" ? films[t.film]?.premier ?? t.arrivee : t.arrivee);
	return [...attente].sort((a, b) => ancien(a) - ancien(b) || u(a) - u(b) || rang(a) - rang(b) || debut(a) - debut(b) || a.arrivee - b.arrivee);
}
/** Mémoire du Mac : % libre et tension signalée par macOS (1 = normale, 2 = alerte, 4 = critique). */
function mesurerMemoire() {
	try {
		const [libre, tension] = execFileSync("/usr/sbin/sysctl", ["-n", "kern.memorystatus_level", "kern.memorystatus_vm_pressure_level"], {encoding: "utf8"}).trim().split("\n").map(Number);
		return {libre, tension};
	} catch { return {libre: 0, tension: 2}; } // illisible : prudence, un seul rendu
}
/** Nombre de rendus permis maintenant. On ne coupe jamais un rendu lancé : quand la mémoire baisse, on n'en ajoute plus. */
function places(actifs, {libre, tension}, maintenant = Date.now()) {
	const n = actifs.length;
	if (n === 0) return 1;
	if (n >= PLACES_MAX || tension > 1 || libre < LIBRE_MIN) return n;
	if (actifs.some((a) => a.parti && maintenant - a.parti < MONTEE)) return n;
	return n + 1;
}
/** Le ou les rendus autorisés à partir maintenant. Un seul final à la fois, deux s'il y a au moins 3 places ou si aucun essai n'attend. */
function choisir(attente, actifs, films, urgent, PLACES) {
	const FINAUX = PLACES >= 3 || attente.every((t) => t.type === "final") ? 2 : 1;
	const ordre = ordonner(attente, films, urgent), partent = [];
	let n = actifs.length, nf = actifs.filter((a) => a.type === "final").length;
	for (const t of ordre) {
		if (n >= PLACES) break;
		if (t.type === "final") { if (nf >= FINAUX) continue; nf++; }
		// une place reste gardée au film final qui attend, sinon les essais la prendraient sans fin
		else if (nf === 0 && n > 0 && n >= PLACES - 1 && ordre.some((x) => x.type === "final")) continue;
		n++; partent.push(t);
	}
	return partent;
}
function etat() {
	const v = vivants(), tickets = [];
	for (const f of fs.existsSync(DOSSIER) ? fs.readdirSync(DOSSIER) : []) {
		const m = /^(\d+)\.json$/.exec(f); if (!m) continue;
		const t = lire(F(f), null); if (t && v.has(t.pid)) tickets.push(t); else if (t) fs.rmSync(F(f), {force: true});
	}
	const connus = new Set(tickets.map((t) => t.pid));
	const hors = [...v].filter(([pid, a]) => a && !a.recent && !connus.has(pid)).map(([pid, a]) => ({pid, ...decrire(a), horsFile: true}));
	const urgent = fs.existsSync(F("ordre.txt")) ? fs.readFileSync(F("ordre.txt"), "utf8").trim() : "";
	return {memoire: mesurerMemoire(), actifs: [...tickets.filter((t) => t.parti), ...hors], attente: tickets.filter((t) => !t.parti), films: lire(F("films.json"), {}), urgent};
}
function sousVerrou(fn) {
	const v = F("verrou");
	for (;;) {
		try { fs.mkdirSync(v); break; } catch (e) {
			if (e.code !== "EEXIST") throw e;
			try { if (Date.now() - fs.statSync(v).mtimeMs > 30e3) fs.rmdirSync(v); } catch {}
			dormir(100 + Math.random() * 200);
		}
	}
	try { return fn(); } finally { try { fs.rmdirSync(v); } catch {} }
}
const nom = (t) => `${nomVideo(t)} : ${t.film} [${t.type}]${t.sortie ? ` → ${t.sortie.split("/").slice(-3).join("/")}` : ""}`;

function attendreSonTour() {
	const d = decrire(process.argv.slice(2)); if (!d || process.env.FILE_RENDUS === "non") return;
	try {
		fs.mkdirSync(DOSSIER, {recursive: true});
		const moi = {v: 2, pid: process.pid, ...d, arrivee: Date.now(), parti: null}, fichier = F(`${process.pid}.json`);
		if (lire(fichier, null)?.parti && vivants().has(process.pid) && global.__fileRendus) return; // config relue par le même processus
		global.__fileRendus = true;
		// En attente, le processus change de nom : les scripts qui comptent les « remotion render » (attendre.sh, tranches_*.sh…) ne le voient pas.
		const titre = ["node", path.relative(process.cwd(), process.argv[1]), ...process.argv.slice(2)].join(" ");
		process.title = "attente-rendu";
		// L'attente bloque Node : sans ça, un Ctrl+C ou un kill resterait sans effet jusqu'au départ du rendu.
		const signaux = ["SIGINT", "SIGTERM", "SIGHUP"].map((x) => [x, process.listeners(x)]);
		for (const [x] of signaux) process.removeAllListeners(x);
		sousVerrou(() => ecrire(fichier, moi));
		process.on("exit", () => fs.rmSync(fichier, {force: true}));
		let dit = "";
		for (;;) {
			const e = sousVerrou(() => {
				const e = etat(), t = Date.now();
				for (const x of [...e.actifs, ...e.attente]) if (x.type === "final") {
					const f = e.films[x.film]; e.films[x.film] = f && t - f.vu < MEMOIRE_FILM && t - f.premier < FILM_MAX ? {...f, vu: t} : {premier: x.arrivee ?? t, vu: t};
				}
				ecrire(F("films.json"), e.films);
				if (choisir(e.attente, e.actifs, e.films, e.urgent, places(e.actifs, e.memoire)).some((x) => x.pid === process.pid)) { ecrire(fichier, {...moi, parti: t}); return null; }
				return e;
			});
			if (!e) break;
			const rang = ordonner(e.attente, e.films, e.urgent).findIndex((x) => x.pid === process.pid) + 1;
			const m = `File des rendus : ${rang}e sur ${e.attente.length} en attente ; en cours : ${e.actifs.map(nom).join(", ")}`;
			if (m !== dit) console.log((dit = m));
			dormir(3000);
		}
		process.title = titre;
		for (const [x, l] of signaux) for (const f of l) process.on(x, f);
		if (dit) console.log(`File des rendus : c'est parti après ${Math.round((Date.now() - moi.arrivee) / 1000)} s d'attente`);
	} catch (e) { process.title = "node remotion render"; console.warn(`File des rendus en panne, rendu lancé sans attendre : ${e.message}`); }
}
module.exports = {places, attendreSonTour, resume, nomVideo, decrire, ordonner, choisir};

if (require.main === module) {
	const [cmd, ...mots] = process.argv.slice(2);
	fs.mkdirSync(DOSSIER, {recursive: true});
	if (cmd === "urgent" && mots.length) { const l = videos(), motifs = mots.map((m) => l.find((v) => v.nom.toLowerCase().includes(m.toLowerCase()))?.motif ?? m);
		motifs.forEach((m) => new RegExp(m)); fs.writeFileSync(F("ordre.txt"), motifs.join("\n")); console.log(`Ordre : ${resume().priorite.join(" → ")}`); }
	else if (cmd === "normal") { fs.rmSync(F("ordre.txt"), {force: true}); console.log("Ordre normal"); }
	else if (cmd) { console.log("usage : node outils/file-rendus/file.js [urgent <vidéo 1> <vidéo 2>… | normal]"); process.exit(2); }
	const e = etat(), min = (t) => `${Math.round((Date.now() - t) / 60e3)} min`;
	console.log(`Mémoire libre ${e.memoire.libre} %${e.memoire.tension > 1 ? ", sous tension" : ""} : ${places(e.actifs, e.memoire)} rendu(s) permis (${PLACES_MAX} au plus)`);
	console.log(`En cours (${e.actifs.length}) :`); for (const t of e.actifs) console.log(`  ${nom(t)}${t.parti ? `, depuis ${min(t.parti)}` : ", hors file"}`);
	console.log(`En attente (${e.attente.length})${e.urgent ? `, priorité : ${resume().priorite.join(" → ")}` : ""} :`);
	ordonner(e.attente, e.films, e.urgent).forEach((t, i) => console.log(`  ${i + 1}. ${nom(t)}, attend depuis ${min(t.arrivee)}`));
}
