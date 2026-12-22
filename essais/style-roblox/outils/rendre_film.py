#!/usr/bin/env python3
"""Rendu du film « La flamme blanche » (a53) par morceaux, avec reprise (22/12/2026).

On peut couper à tout moment (Ctrl-C, --stop, redémarrage du Mac) : les morceaux finis sont gardés, on relance la même commande.

  outils/rendre_film.py p1 --brouillon        demi-résolution → out/t4/flamme-film/brouillon/p1/
  outils/rendre_film.py p1                    pleine qualité  → out/t4/flamme-film/final/p1/
  outils/rendre_film.py p1 --max 3            s'arrête après 3 nouveaux morceaux
  outils/rendre_film.py --etat                avancement de tout, sans rien rendre
  outils/rendre_film.py --stop                demande l'arrêt après le morceau en cours
  outils/rendre_film.py p1 --refaire 42-51    jette les morceaux qui touchent ces secondes (plan corrigé), puis reprend

Images seules, sans son (le son est posé au montage). Quand tous les morceaux sont là : <dossier>/p1.mp4.
Après une correction du code, passer par --refaire : le script ne devine pas quels plans ont changé.
"""
import argparse, json, os, re, shutil, signal, subprocess, sys, time
from pathlib import Path

ESSAI = Path(__file__).resolve().parent.parent
OUTILS = ESSAI.parent.parent / "outils"
REMOTION = str(ESSAI.parent.parent / "node_modules/.bin/remotion")
SORTIE = ESSAI / "out/t4/flamme-film"
STOP, VERROU, BUNDLE = SORTIE / ".stop", SORTIE / ".verrou", SORTIE / ".bundle"
# une ligne à ajouter quand la composition 16:9 d'une partie existe dans src/RootA53.tsx
COMPOS = {"p1": "FlammeBlancheFilm"}
FPS = 30
CHROME_MAX_MO = 6000  # au-delà (autres sessions comprises), on attend avant de lancer un morceau
enfant = None


def silence(*cmd):
    """Lance une commande par silence.sh dans son propre groupe, pour pouvoir la couper avec ses Chrome."""
    global enfant
    enfant = subprocess.Popen(["bash", str(OUTILS / "silence.sh"), *cmd], cwd=ESSAI, stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT, text=True, start_new_session=True)
    sortie, _ = enfant.communicate()
    code, enfant = enfant.returncode, None
    return code, sortie.strip()


def couper(*_):
    if enfant:
        try:
            os.killpg(enfant.pid, signal.SIGTERM)
            enfant.wait(timeout=20)
        except (ProcessLookupError, subprocess.TimeoutExpired):
            pass
    raise SystemExit("Coupé. Les morceaux finis sont gardés ; relancer la même commande pour reprendre.")


def nb_images(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", str(f)], capture_output=True, text=True)
    m = re.search(r"\d+", r.stdout)
    return int(m[0]) if r.returncode == 0 and m else 0


def ecrire(f, d):
    tmp = f.with_suffix(".tmp")
    tmp.write_text(json.dumps(d, indent=1))
    tmp.replace(f)


def morceaux(total, taille):
    """Bornes incluses. Un dernier morceau de moins de 2 s est joint au précédent."""
    m = [[a, min(a + taille, total) - 1] for a in range(0, total, taille)]
    if len(m) > 1 and m[-1][1] - m[-1][0] + 1 < 2 * FPS:
        m[-2][1] = m.pop()[1]
    return m


def fichier(dossier, i):
    return dossier / f"m{i:03d}.mp4"


def fait(dossier, i, a, b):
    return fichier(dossier, i).exists() and nb_images(fichier(dossier, i)) == b - a + 1


def etat():
    vus = sorted(SORTIE.glob("*/p*/plan.json"))
    if not vus:
        print("Aucun morceau rendu.")
    for pj in vus:
        p = json.loads(pj.read_text())
        ok = sum(fait(pj.parent, i, a, b) for i, (a, b) in enumerate(p["morceaux"]))
        fini = (pj.parent.parent / f"{pj.parent.name}.mp4").exists()
        print(f"{pj.parent.parent.name:10} {pj.parent.name} : {ok}/{len(p['morceaux'])} morceaux{' — assemblé' if fini else ''}")
    if verrou_actif():
        print("Un rendu du film tourne en ce moment.")


def verrou_actif():
    try:
        pid = int(VERROU.read_text())
        cmd = subprocess.run(["ps", "-o", "command=", "-p", str(pid)], capture_output=True, text=True).stdout
        return pid if "rendre_film.py" in cmd else 0
    except (OSError, ValueError):
        return 0


def attendre_memoire():
    prevenu = False
    while not STOP.exists():
        r = subprocess.run(["bash", str(OUTILS / "nettoyer_chrome.sh")], capture_output=True, text=True).stdout
        m = re.search(r"totale : (\d+) Mo", r)
        if not m or int(m[1]) < CHROME_MAX_MO:
            return
        if not prevenu:
            print(f"Chrome tient {m[1]} Mo (limite {CHROME_MAX_MO}) : j'attends que ça redescende.", flush=True)
            prevenu = True
        time.sleep(60)


def rendre(args):
    dossier = SORTIE / ("brouillon" if args.brouillon else "final") / args.partie
    dossier.mkdir(parents=True, exist_ok=True)
    pj, compo = dossier / "plan.json", COMPOS[args.partie]
    final = dossier.parent / f"{args.partie}.mp4"
    print("Préparation du projet (une fois par lancement)…", flush=True)
    shutil.rmtree(BUNDLE, ignore_errors=True)
    code, s = silence(REMOTION, "bundle", "src/index-a53.ts", f"--out-dir={BUNDLE}")
    if code:
        raise SystemExit(s)
    # durée réelle de la composition : si la voix a changé, les anciens morceaux ne valent plus rien
    r = subprocess.run([REMOTION, "compositions", str(BUNDLE)], cwd=ESSAI, capture_output=True, text=True)
    m = re.search(rf"^{compo}\s+\d+\s+\d+x\d+\s+(\d+)", r.stdout, re.M)
    if not m:
        raise SystemExit(f"Composition {compo} introuvable :\n{(r.stdout + r.stderr)[-1500:]}")
    total = int(m[1])
    plan = json.loads(pj.read_text()) if pj.exists() else None
    if plan and plan["total"] != total:
        vieux = dossier.with_name(f"{args.partie}-ancien-{time.strftime('%Y%m%d-%H%M%S')}")
        dossier.rename(vieux)
        dossier.mkdir()
        final.unlink(missing_ok=True)
        print(f"La durée a changé ({plan['total']} → {total} images) : anciens morceaux rangés dans {vieux.name}, on repart de zéro.")
        plan = None
    if not plan:
        plan = {"compo": compo, "total": total, "morceaux": morceaux(total, args.duree * FPS)}
        ecrire(pj, plan)
    liste = plan["morceaux"]
    if args.refaire:
        d, f = (float(x) * FPS for x in args.refaire.split("-"))
        jetes = [i for i, (a, b) in enumerate(liste) if a <= f and b >= d]
        for i in jetes:
            fichier(dossier, i).unlink(missing_ok=True)
        print(f"À refaire : {len(jetes)} morceau(x) {jetes}")
    reste = [i for i, (a, b) in enumerate(liste) if not fait(dossier, i, a, b)]
    print(f"{args.partie} : {len(liste) - len(reste)}/{len(liste)} morceaux déjà faits.", flush=True)
    if reste:
        final.unlink(missing_ok=True)
    for n, i in enumerate(reste):
        if args.max is not None and n >= args.max:
            print(f"Arrêt demandé après {args.max} morceau(x).")
            return
        attendre_memoire()
        if STOP.exists():
            print("Arrêt demandé. Relancer la même commande pour reprendre.")
            return
        a, b = liste[i]
        part, t0 = dossier / f"m{i:03d}.partiel.mp4", time.time()
        cmd = [REMOTION, "render", str(BUNDLE), compo, str(part), f"--frames={a}-{b}", "--concurrency=1", "--muted", "--overwrite"]
        cmd += ["--scale=0.5", "--crf=23"] if args.brouillon else ["--crf=16"]
        for essai in (1, 2):
            code, s = silence(*cmd)
            if code == 0 and nb_images(part) == b - a + 1:
                break
            if essai == 2:
                raise SystemExit(f"Morceau {i} raté deux fois, on s'arrête.\n{s}")
            print(f"Morceau {i} raté, deuxième essai.", flush=True)
        part.replace(fichier(dossier, i))
        print(f"morceau {i + 1}/{len(liste)} ({a / FPS:.0f}-{(b + 1) / FPS:.0f} s) fait en {(time.time() - t0) / 60:.1f} min", flush=True)
    if final.exists():
        print(f"Déjà complet : {final}")
        return
    lst = dossier / "liste.txt"
    lst.write_text("".join(f"file '{fichier(dossier, i).name}'\n" for i in range(len(liste))))
    tmp = final.with_name(f"{args.partie}.partiel.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(tmp)], check=True)
    if nb_images(tmp) != total:
        raise SystemExit(f"Assemblage : {nb_images(tmp)} images au lieu de {total}.")
    tmp.replace(final)
    print(f"Complet : {final}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("partie", nargs="?", choices=sorted(COMPOS))
    p.add_argument("--brouillon", action="store_true")
    p.add_argument("--duree", type=int, default=20, help="secondes par morceau (fixé au premier lancement)")
    p.add_argument("--max", type=int)
    p.add_argument("--refaire", metavar="DEBUT-FIN")
    p.add_argument("--etat", action="store_true")
    p.add_argument("--stop", action="store_true")
    args = p.parse_args()
    if args.etat:
        return etat()
    if args.stop:
        if verrou_actif():
            STOP.touch()
            print("Arrêt après le morceau en cours.")
        else:
            print("Aucun rendu du film en cours.")
        return
    if not args.partie:
        p.error("indiquer une partie, --etat ou --stop")
    if verrou_actif():
        raise SystemExit("Un rendu du film tourne déjà (un seul à la fois).")
    SORTIE.mkdir(parents=True, exist_ok=True)
    VERROU.write_text(str(os.getpid()))
    STOP.unlink(missing_ok=True)
    for s in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
        signal.signal(s, couper)
    try:
        rendre(args)
    finally:
        VERROU.unlink(missing_ok=True)
        STOP.unlink(missing_ok=True)
        shutil.rmtree(BUNDLE, ignore_errors=True)


if __name__ == "__main__":
    main()
