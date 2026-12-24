const a = require("node:assert"), {places, decrire, choisir, ordonner, nomVideo} = require("./file.js");
const d = (s) => decrire(s.split(" ")).type, T = (pid, film, type, arrivee) => ({v: 2, pid, film, type, arrivee, sortie: ""}), p = (l) => l.map((x) => x.pid);
a.equal(d("render src/i.ts C o.mp4 --concurrency=1"), "final"); a.equal(d("render src/i.ts C o.mp4 --scale=0.5"), "essai"); a.equal(d("render src/i.ts C o.mp4 --scale 0.5"), "essai");
a.equal(d("render s C o --sequence"), "essai"); a.equal(d("render s C o.mp4 --frames=0-99"), "essai"); a.equal(d("render s C o.mp4 --frames=38920-46703 --every-nth-frame=2"), "final"); a.equal(d("still s C o.png"), "image");
a.equal(decrire(["bundle", "x"]), null); a.equal(decrire(["studio"]), null);
const films = {A: {premier: 1}, B: {premier: 2}};
a.deepEqual(p(choisir([T(1, "B", "final", 3), T(2, "A", "final", 9)], [], films, "", 1)), [2]); // A garde sa place pour son morceau suivant
a.deepEqual(p(choisir([T(1, "B", "final", 3), T(2, "A", "final", 9)], [], films, "b", 1)), [1]); // urgent
a.deepEqual(p(choisir([T(1, "A", "final", 1), T(2, "x", "essai", 2), T(3, "y", "essai", 3)], [], films, "", 2)), [1, 2]);
a.deepEqual(p(choisir([T(1, "x", "essai", 0), T(2, "y", "essai", 1), T(3, "A", "final", 2)], [], films, "", 2)), [1, 3]); // place gardée au final
a.deepEqual(p(choisir([T(1, "x", "essai", 0), T(2, "y", "essai", 1)], [], films, "", 2)), [1, 2]); // aucun final : deux essais
a.deepEqual(p(choisir([T(1, "B", "final", 1), T(2, "x", "essai", 2)], [T(9, "A", "final", 0)], films, "", 2)), [2]);
a.deepEqual(p(choisir([T(1, "x", "essai", 1)], [T(8, "A", "final", 0), T(9, "z", "essai", 0)], films, "", 2)), []);
a.deepEqual(p(ordonner([T(1, "x", "essai", 1), T(2, "z", "image", 5)], {}, "")), [2, 1]);
const o = "FPAC|FillePluie\n^Dos|t4/dos/\n^MurI\n^SeptJours";
a.deepEqual(p(ordonner([T(1, "Autre", "image", 0), T(2, "SeptJoursE15", "image", 1), T(3, "MurIFilm", "essai", 2), T(4, "DosFilm", "essai", 3), T(5, "SousTitresFPAC", "essai", 4)], {}, o)), [5, 4, 3, 2, 1]); // ordre à plusieurs vidéos
a.equal(nomVideo({film: "DosFilm", sortie: ""}), "Le dos"); a.equal(nomVideo({film: "TestFluoFilm", sortie: ""}), "Test Fluo");
const F1 = T(9, "A", "final", 0), M = (libre, tension = 1) => ({libre, tension}), run = (n, parti = 0) => Array.from({length: n}, () => ({parti: parti || 1}));
a.deepEqual(p(choisir([T(1, "B", "final", 1)], [F1], films, "", 2)), [1]); // rien d'autre n'attend : deuxième final permis
a.deepEqual(p(choisir([T(1, "B", "final", 1)], [F1, T(8, "C", "final", 0)], films, "", 3)), []); // jamais trois finals
a.equal(places([], M(5, 4)), 1); a.equal(places(run(1), M(60)), 2); a.equal(places(run(3), M(60)), 4); a.equal(places(run(4), M(90)), 4); // toujours 1, jamais plus de 4
a.equal(places(run(2), M(30)), 2); a.equal(places(run(1), M(60, 2)), 1); a.equal(places(run(1, 1000), M(60), 5000), 1); // mémoire basse, sous tension, départ trop récent
console.log("file des rendus : OK");
