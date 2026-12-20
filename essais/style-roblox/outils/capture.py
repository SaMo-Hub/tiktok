"""Capture image par image de la fenêtre de Roblox Studio, pilotée par le kit Luau (Kit.tournage).

Studio envoie des requêtes HTTP sur 127.0.0.1:8767 :
  POST /calibrer       la zone 3D est remplie de magenta : on en mesure le rectangle dans la fenêtre
  POST /image/<n>      capture la fenêtre (même cachée, `screencapture -l`), recadre la zone 3D au centre
                       en 9:16, redimensionne en 1080 × 1920, écrit <dossier>/<n>.jpg
  POST /apercu/<nom>   même chose, écrit <dossier>/../apercus/<nom>.jpg
  POST /fin            fin du tournage
Usage : <python avec Pillow> outils/capture.py <dossier des images>
Sans HTTP (Studio refuse 127.0.0.1) : outils/capture.py <dossier> --continu <nImages>
  capture la fenêtre en boucle et enregistre chaque numéro lu deux fois de suite (Kit.tournage_fixe) ;
  outils/capture.py <dossier> --apercu <nom> : une capture immédiate dans apercus/<nom>.jpg ;
  outils/capture.py <dossier> --calibrer : mesure la zone 3D remplie de magenta.
"""
import http.server, json, os, select, subprocess, sys, tempfile, time
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
DOSSIER = os.path.abspath(sys.argv[1]); os.makedirs(DOSSIER, exist_ok=True)
APERCUS = os.path.join(os.path.dirname(DOSSIER), "apercus"); os.makedirs(APERCUS, exist_ok=True)
ETAT = os.path.join(os.path.dirname(DOSSIER), "calibrage.json")
TMP = os.path.join(tempfile.gettempdir(), "studio-capture.png")
LARGEUR, HAUTEUR = 1080, 1920


def fenetre():
    # FENETRE="<id> <largeur> <hauteur>" force la fenêtre (quand la page d'accueil de Studio est aussi ouverte)
    if os.environ.get("FENETRE"):
        i, w, h = os.environ["FENETRE"].split()
        return int(i), (int(w), int(h))
    sortie = subprocess.run([os.path.join(ICI, "fenetre")], capture_output=True, text=True).stdout.split()
    return int(sortie[0]), (int(sortie[3]), int(sortie[4]))


WID, FENETRE_PTS = fenetre()
zone = json.load(open(ETAT)) if os.path.exists(ETAT) else None


def capture():
    subprocess.run(["screencapture", "-x", "-o", "-l", str(WID), TMP], check=True)
    return Image.open(TMP).convert("RGB")


def calibrer():
    global zone
    im = capture(); w, h = im.size; px = im.load()
    xs, ys = [], []
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            if r > 180 and b > 180 and g < 120 and r - g > 100:
                xs.append(x); ys.append(y)
    if not xs:
        return {"erreur": "aucun magenta"}
    x0, x1, y0, y1 = min(xs), max(xs) + 2, min(ys), max(ys) + 2
    zone = {"x0": x0, "y0": y0, "x1": x1, "y1": y1, "fenetre": [w, h]}
    json.dump(zone, open(ETAT, "w"))
    return zone


MARQUEUR_NDC = (-0.78, 0.82)


def lire_marqueur(im):
    """Lit le numéro d'image du code-barres (1 case repère + 10 bits) dans la marge gauche."""
    z = zone; vw, vh = z["x1"] - z["x0"], z["y1"] - z["y0"]
    echelle = im.size[0] / FENETRE_PTS[0]
    cx = z["x0"] + (MARQUEUR_NDC[0] + 1) / 2 * vw
    cy = z["y0"] + (1 - MARQUEUR_NDC[1]) / 2 * vh
    px = im.load()
    def clair(j):
        x = int(cx + (j * 10 + 5 - 60) * echelle); y = int(cy)
        r, g, b = px[x, y]
        return (r + g + b) / 3 > 128
    if not clair(0):
        return None
    return sum((1 << (j - 1)) for j in range(1, 12) if clair(j))


def capture_synchro(n, essais=80):
    for k in range(essais):
        im = capture()
        if lire_marqueur(im) == n:
            return im, k
        time.sleep(0.03)
    return im, -1


def recadrer(im):
    z = zone
    vw, vh = z["x1"] - z["x0"], z["y1"] - z["y0"]
    cw = min(vw, round(vh * 9 / 16)); ch = round(cw * 16 / 9)
    cx = z["x0"] + vw // 2; cy = z["y0"] + vh // 2
    boite = (cx - cw // 2, cy - ch // 2, cx - cw // 2 + cw, cy - ch // 2 + ch)
    return im.crop(boite).resize((LARGEUR, HAUTEUR), Image.LANCZOS)


class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0)); self.rfile.read(n)
        parts = self.path.strip("/").split("/")
        rep = {"ok": True}
        try:
            if parts[0] == "calibrer":
                rep = calibrer()
            elif parts[0] in ("image", "imageb", "apercu"):
                n = int(parts[1]) if parts[0] != "apercu" else int(parts[2])
                brut, essais = capture_synchro(n + (1024 if parts[0] == "imageb" else 0))
                nom = parts[1] + ("b" if parts[0] == "imageb" else "")
                dest = os.path.join(APERCUS if parts[0] == "apercu" else DOSSIER, f"{nom}.jpg")
                recadrer(brut).save(dest, quality=95)
                rep = {"ok": essais >= 0, "essais": essais}
                if essais < 0:
                    print("DÉSYNCHRO", self.path, flush=True)
                if parts[0] == "image" and n % 50 == 0:
                    print(time.strftime("%H:%M:%S"), "image", n, "essais", essais, flush=True)
            elif parts[0] == "fin":
                print("fin du tournage", flush=True)
        except Exception as e:
            rep = {"erreur": str(e)}
        corps = json.dumps(rep).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(corps)

    def log_message(self, *a):
        pass


# ---------------------------------------------------------------- capture rapide (outils/capteur, ScreenCaptureKit)
# Un seul processus Swift reste lancé : il ne renvoie que le cadre 9:16 et la bande du code-barres.
CAPTEUR = None
CAPTEUR_PRET = False   # le premier appel (initialisation de ScreenCaptureKit) prend jusqu'à ~4 s
RAW = os.path.join(tempfile.gettempdir(), "studio-capteur.raw")


def boites():
    z = zone; vw, vh = z["x1"] - z["x0"], z["y1"] - z["y0"]
    cw = min(vw, round(vh * 9 / 16)); ch = round(cw * 16 / 9)
    cx = z["x0"] + vw // 2; cy = z["y0"] + vh // 2
    cadre = (cx - cw // 2, cy - ch // 2, cw, ch)
    e = z["fenetre"][0] / FENETRE_PTS[0]
    mx = z["x0"] + (MARQUEUR_NDC[0] + 1) / 2 * vw
    my = z["y0"] + (1 - MARQUEUR_NDC[1]) / 2 * vh
    marque = (int(mx - 62 * e), int(my - 3), int(132 * e), 6)
    return cadre, marque, e, mx, my


def capture_rapide():
    """→ (image du cadre 9:16 en 1080 × 1920, numéro lu) ; (None, None) si la capture échoue."""
    global CAPTEUR, CAPTEUR_PRET
    if CAPTEUR is None or CAPTEUR.poll() is not None:
        CAPTEUR = subprocess.Popen([os.path.join(ICI, "capteur")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    cadre, marque, e, mx, my = boites()
    CAPTEUR.stdin.write(f"{WID} {RAW} {' '.join(str(int(v)) for v in cadre)} {' '.join(str(int(v)) for v in marque)}\n")
    CAPTEUR.stdin.flush()
    # ScreenCaptureKit peut se bloquer (Mac saturé) : au-delà de 4 s, on relance le capteur
    pret, _, _ = select.select([CAPTEUR.stdout], [], [], 4.0 if CAPTEUR_PRET else 15.0)
    if not pret:
        CAPTEUR.kill(); CAPTEUR = None; CAPTEUR_PRET = False
        print(time.strftime("%H:%M:%S"), "capteur bloqué, relancé", flush=True)
        return None, None
    CAPTEUR_PRET = True
    if CAPTEUR.stdout.readline().strip() != "ok":
        return None, None
    im = Image.frombuffer("RGBA", (cadre[2], cadre[3]), open(RAW, "rb").read(), "raw", "BGRA", 0, 1).convert("RGB")
    bande = Image.frombuffer("RGBA", (marque[2], marque[3]), open(RAW + ".m", "rb").read(), "raw", "BGRA", 0, 1).convert("RGB")
    px = bande.load()
    def clair(j):
        x = int(mx + (j * 10 + 5 - 60) * e) - marque[0]
        r, g, b = px[min(max(x, 0), marque[2] - 1), 3]
        return (r + g + b) / 3 > 128
    n = None if not clair(0) else sum((1 << (j - 1)) for j in range(1, 12) if clair(j))
    return im.resize((LARGEUR, HAUTEUR), Image.LANCZOS), n


def continu(n_images, delai_max=3600 * 4):
    """Capture en boucle ; garde l'image d'un numéro dès qu'il est lu sur deux captures consécutives."""
    faits = {int(f[:-4]) for f in os.listdir(DOSSIER) if f[:-4].isdigit()}
    precedent, debut, dernier = None, time.time(), time.time()
    nb_depart = len(faits)
    fins = 0   # lectures consécutives du code de fin : une image très claire peut se lire 2047 par erreur (23/11/2026)
    while len(faits) < n_images and time.time() - debut < delai_max:
        im, m = capture_rapide()
        fins = fins + 1 if m == 2047 else 0
        if fins >= 8 and len(faits) > nb_depart:   # fin signalée (un 2047 resté affiché d'avant ne compte pas)
            break
        if m is not None and m == precedent and m < n_images and m not in faits:
            im.save(os.path.join(DOSSIER, f"{m}.jpg"), quality=95)
            faits.add(m); dernier = time.time()
            if m % 25 == 0:
                print(time.strftime("%H:%M:%S"), "image", m, "total", len(faits), flush=True)
        precedent = m
    manquants = sorted(set(range(n_images)) - faits)
    print("fin", len(faits), "images ; manquantes :", manquants[:40], flush=True)


print("fenêtre", WID, "zone", zone, flush=True)
if "--continu" in sys.argv:
    continu(int(sys.argv[sys.argv.index("--continu") + 1]))
elif "--calibrer" in sys.argv:   # la zone 3D doit être remplie de magenta
    print(calibrer())
elif "--apercu" in sys.argv:
    recadrer(capture()).save(os.path.join(APERCUS, sys.argv[sys.argv.index("--apercu") + 1] + ".jpg"), quality=95)
else:
    http.server.ThreadingHTTPServer(("127.0.0.1", 8767), H).serve_forever()
