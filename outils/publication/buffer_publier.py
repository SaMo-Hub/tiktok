#!/usr/bin/env python3
"""Publication automatique des épisodes sur TikTok via Buffer.

Pour chaque chaîne de config.json :
1. relit l'état des posts déjà programmés (publié, en erreur, supprimé dans Buffer)
   et met à jour le meta.json de l'épisode ; une fois la vidéo publiée, elle est
   retirée de Cloudinary ;
2. rattache à leur épisode les posts programmés à la main dans Buffer (même texte),
   pour ne jamais publier deux fois la même vidéo ;
3. remplit les créneaux libres des prochains jours avec les épisodes prêts
   (`"pret_a_publier": true` dans meta.json, `publication` vide), dans l'ordre des
   dossiers : vidéo envoyée sur Cloudinary, post créé dans Buffer à l'heure du créneau.

Buffer publie depuis ses serveurs : le Mac n'a besoin d'être allumé que pour programmer.

Usage :
    buffer_publier.py                 # synchronise et programme
    buffer_publier.py --dry-run       # montre ce qui serait fait, sans rien envoyer ni écrire
    buffer_publier.py --etat          # état des publications, sans rien modifier
    buffer_publier.py --chaine et-si-toi
    buffer_publier.py --comptes       # organisations et chaînes de chaque compte Buffer (pour config.json)

Plusieurs comptes Buffer (l'offre gratuite limite chacun à 3 chaînes) : `comptes` dans config.json,
et `"compte"` pour chaque chaîne. Une chaîne peut avoir ses propres `creneaux`, et des destinations
supplémentaires (`aussi`, par exemple un Reel Instagram) qui reçoivent la même vidéo à la même heure ;
la copie Cloudinary n'est supprimée qu'une fois toutes les destinations publiées.

Secrets (Trousseau macOS, jamais en argument d'une commande : passés à curl sur stdin) :
    buffer-api-token / <cle_trousseau du compte>   clé API de chaque compte Buffer (buffer, buffer-2…)
    cloudinary-url   / tiktok     variable « API environment variable » de Cloudinary
                                  (cloudinary://<api_key>:<api_secret>@<cloud_name>)
"""
import argparse
import fcntl
import hashlib
import json
import re
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
CHAINES = RACINE / "chaines"
CONFIG = json.loads((ICI / "config.json").read_text(encoding="utf-8"))
TZ = ZoneInfo(CONFIG["fuseau"])
LOG = Path.home() / ".tiktok-publication.log"
CACHE = Path.home() / "Library" / "Caches" / "tiktok-publication"
BUFFER_URL = "https://api.buffer.com"
LIMITE_TEXTE = 2200  # TikTok avec vidéo, d'après la doc Buffer

DRY = False


class Erreur(Exception):
    pass


# --- utilitaires -------------------------------------------------------------

def log(msg):
    ligne = f"{datetime.now(TZ):%Y-%m-%d %H:%M} {'[dry-run] ' if DRY else ''}{msg}"
    print(ligne)
    if not DRY:
        neuf = not LOG.exists()
        with LOG.open("a", encoding="utf-8") as f:
            f.write(ligne + "\n")
        if neuf:
            LOG.chmod(0o600)


def notifier(titre, msg):
    if DRY:
        return
    subprocess.run(["osascript", "-e", "on run argv", "-e",
                    "display notification (item 1 of argv) with title (item 2 of argv)",
                    "-e", "end run", msg, titre], capture_output=True)


def secret(service, compte):
    r = subprocess.run(["security", "find-generic-password", "-s", service, "-a", compte, "-w"],
                       capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout.strip():
        raise Erreur(f"secret introuvable dans le Trousseau : service {service}, compte {compte}")
    return r.stdout.strip()


def cfg_str(valeur):
    """Chaîne entre guillemets pour un fichier de config curl."""
    return '"' + str(valeur).replace("\\", "\\\\").replace('"', '\\"') + '"'


def curl(config, max_time=120):
    """Appelle curl avec sa config sur stdin (les secrets n'apparaissent pas dans `ps`)."""
    r = subprocess.run(["curl", "-sS", "--max-time", str(max_time), "-K", "-", "-w", "\n%{http_code}"],
                       input=config, capture_output=True, text=True)
    if r.returncode != 0:
        raise Erreur(f"curl a échoué ({r.returncode}) : {r.stderr.strip()}")
    corps, _, code = r.stdout.rpartition("\n")
    return int(code), corps


def iso_utc(dt):
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def depuis_iso(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00")) if s else None


def normalise(texte):
    return re.sub(r"\s+", " ", texte or "").strip()


def meme_texte(a, b):
    """Même légende, aux émojis, à la ponctuation et aux espaces près (Buffer perd parfois un émoji
    au collage) : on compare les 80 premiers caractères alphanumériques."""
    cle = lambda t: "".join(re.findall(r"\w", t.lower()))[:80]
    return bool(cle(a)) and cle(a) == cle(b)


# --- Buffer ------------------------------------------------------------------

_cles = {}
COMPTE = "principal"  # compte Buffer en cours de traitement (main() le change pour chaque groupe de chaînes)


def buffer(query, variables=None):
    nom = CONFIG["comptes"][COMPTE]["cle_trousseau"]
    if nom not in _cles:
        _cles[nom] = secret("buffer-api-token", nom)
    corps = json.dumps({"query": query, "variables": variables or {}})
    code, rep = curl(f"url = {cfg_str(BUFFER_URL)}\nrequest = \"POST\"\n"
                     f"header = {cfg_str('Authorization: Bearer ' + _cles[nom])}\n"
                     f"header = \"Content-Type: application/json\"\ndata = {cfg_str(corps)}\n")
    if code == 429:
        raise Erreur("Buffer : limite de requêtes atteinte (429), on réessaiera au prochain passage")
    if code == 401:
        raise Erreur("Buffer : clé API refusée (401)")
    try:
        data = json.loads(rep)
    except ValueError:
        raise Erreur(f"Buffer : réponse illisible (HTTP {code}) : {rep[:200]}")
    if data.get("errors"):
        raise Erreur("Buffer : " + "; ".join(e.get("message", "?") for e in data["errors"]))
    return data["data"]


CHAMPS_POST = "id text status dueAt sentAt externalLink channelId schedulingType error { message }"


def organisation():
    """Organisation du compte en cours : celle de config.json, sinon la première du compte."""
    conf = CONFIG["comptes"][COMPTE]
    if not conf.get("organisation"):
        orgs = buffer("query { account { organizations { id } } }")["account"]["organizations"]
        if not orgs:
            raise Erreur(f"compte Buffer {COMPTE} : aucune organisation")
        conf["organisation"] = orgs[0]["id"]
    return conf["organisation"]


def posts_recents(channel_ids):
    """Posts des chaînes suivies, du plus lointain au plus ancien, jusqu'à 30 jours en arrière.

    Pas de filtre `startDate` : employé seul (sans `endDate`), Buffer renvoie une liste vide.
    """
    posts, apres = [], None
    limite = datetime.now(timezone.utc) - timedelta(days=30)
    while True:
        d = buffer(f"""query($input: PostsInput!, $after: String) {{
            posts(input: $input, first: 100, after: $after) {{
              edges {{ node {{ {CHAMPS_POST} }} }}
              pageInfo {{ hasNextPage endCursor }} }} }}""",
                   {"input": {"organizationId": organisation(),
                              "filter": {"channelIds": channel_ids},
                              "sort": [{"field": "dueAt", "direction": "desc"}]},
                    "after": apres})["posts"]
        page = [e["node"] for e in d["edges"] or []]
        posts += page
        trop_vieux = page and (depuis_iso(page[-1].get("dueAt")) or limite) < limite
        if not d["pageInfo"]["hasNextPage"] or trop_vieux:
            return posts
        apres = d["pageInfo"]["endCursor"]


def post_par_id(post_id):
    """Le post, ou None s'il a été supprimé dans Buffer."""
    try:
        return buffer(f"query($input: PostInput!) {{ post(input: $input) {{ {CHAMPS_POST} }} }}",
                      {"input": {"id": post_id}})["post"]
    except Erreur as e:
        if re.search(r"not found|introuvable|does not exist", str(e), re.I):
            return None
        raise


def avec_compte(compte, fn, *args, **kwargs):
    """Appelle fn avec le compte Buffer `compte`, puis revient au compte en cours."""
    global COMPTE
    avant, COMPTE = COMPTE, compte
    try:
        return fn(*args, **kwargs)
    finally:
        COMPTE = avant


def supprimer_post(post_id):
    buffer("""mutation($input: DeletePostInput!) { deletePost(input: $input) {
        ... on DeletePostSuccess { id } ... on VoidMutationError { message } } }""", {"input": {"id": post_id}})


def creer_post(channel_id, texte, due_at, url_video, offset_ms, ia, service="tiktok", rappel=False, titre=None):
    """rappel=True : Buffer n'envoie rien tout seul, il notifie l'appli Buffer du téléphone à l'heure prévue ;
    on ouvre alors la vidéo dans TikTok pour ajouter un son et la publier à la main."""
    video = {"url": url_video}
    if offset_ms is not None:
        video["metadata"] = {"thumbnailOffset": offset_ms}
    if service == "instagram":
        # pas de `firstComment` : Buffer le réserve aux offres payantes
        meta = {"instagram": {"type": "reel", "shouldShareToFeed": True, "isAiGenerated": ia}}
    elif service == "youtube":
        # Buffer ne publie que des Shorts (vertical, 3 min au plus). Jamais « conçu pour les enfants » :
        # notre style cubique risque d'y être classé, ce qui coupe la monétisation et les commentaires.
        meta = {"youtube": {"type": "short", "title": (titre or texte)[:100], "privacy": "public",
                            "madeForKids": False, "notifySubscribers": True, "embeddable": True,
                            "license": "youtube", "categoryId": "1", "isAiGenerated": ia}}
    else:
        meta = {"tiktok": {"isAiGenerated": ia}}
    d = buffer("""mutation($input: CreatePostInput!) { createPost(input: $input) {
        ... on PostActionSuccess { post { id dueAt status } }
        ... on MutationError { message } } }""",
               {"input": {"channelId": channel_id, "text": texte, "schedulingType": "notification" if rappel else "automatic",
                          "mode": "customScheduled", "dueAt": iso_utc(due_at),
                          "assets": [{"video": video}], "metadata": meta}})["createPost"]
    if "post" not in d:
        raise Erreur("Buffer a refusé le post : " + d.get("message", "?"))
    return d["post"]


# --- Cloudinary --------------------------------------------------------------

_cloudinary = None


def cloudinary():
    global _cloudinary
    if _cloudinary is None:
        m = re.fullmatch(r"cloudinary://([^:]+):([^@]+)@(.+)", secret("cloudinary-url", "tiktok"))
        if not m:
            raise Erreur("cloudinary-url mal formé (attendu : cloudinary://<api_key>:<api_secret>@<cloud_name>)")
        _cloudinary = m.groups()
    return _cloudinary


def signature(params, api_secret):
    chaine = "&".join(f"{k}={params[k]}" for k in sorted(params))
    return hashlib.sha1((chaine + api_secret).encode()).hexdigest()


def cloudinary_envoyer(fichier, public_id):
    cle, sec, cloud = cloudinary()
    params = {"public_id": public_id, "timestamp": str(int(time.time())), "overwrite": "true"}
    form = "".join(f"form = {cfg_str(f'{k}={v}')}\n" for k, v in params.items())
    code, rep = curl(f"url = {cfg_str(f'https://api.cloudinary.com/v1_1/{cloud}/video/upload')}\n"
                     f"{form}form = {cfg_str('api_key=' + cle)}\n"
                     f"form = {cfg_str('signature=' + signature(params, sec))}\n"
                     f"form = {cfg_str('file=@' + str(fichier))}\n", max_time=1800)
    data = json.loads(rep) if rep.startswith("{") else {}
    if code != 200 or "secure_url" not in data:
        raise Erreur(f"Cloudinary : envoi refusé (HTTP {code}) : {data.get('error', {}).get('message', rep[:200])}")
    return data["secure_url"]


def cloudinary_supprimer(public_id):
    cle, sec, cloud = cloudinary()
    params = {"public_id": public_id, "timestamp": str(int(time.time())), "invalidate": "true"}
    form = "".join(f"form = {cfg_str(f'{k}={v}')}\n" for k, v in params.items())
    code, rep = curl(f"url = {cfg_str(f'https://api.cloudinary.com/v1_1/{cloud}/video/destroy')}\n"
                     f"{form}form = {cfg_str('api_key=' + cle)}\n"
                     f"form = {cfg_str('signature=' + signature(params, sec))}\n")
    if code != 200 or '"ok"' not in rep and '"not found"' not in rep:
        raise Erreur(f"Cloudinary : suppression de {public_id} refusée (HTTP {code}) : {rep[:200]}")


def video_a_envoyer(render, limite_mo):
    """render.mp4, ou une copie recompressée s'il dépasse la limite de Cloudinary (100 Mo en gratuit)."""
    if render.stat().st_size <= limite_mo * 1024 * 1024:
        return render
    CACHE.mkdir(parents=True, exist_ok=True)
    sortie = CACHE / (hashlib.sha1(str(render).encode()).hexdigest()[:12] + ".mp4")
    for crf in (23, 27, 31):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(render), "-c:v", "libx264",
                        "-crf", str(crf), "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac",
                        "-b:a", "160k", "-movflags", "+faststart", str(sortie)], check=True)
        if sortie.stat().st_size <= limite_mo * 1024 * 1024:
            log(f"  vidéo recompressée (CRF {crf}) : {render.stat().st_size >> 20} → {sortie.stat().st_size >> 20} Mo")
            return sortie
    raise Erreur(f"{render} reste au-dessus de {limite_mo} Mo même recompressée")


# --- épisodes ----------------------------------------------------------------

class Episode:
    def __init__(self, dossier):
        self.dossier = dossier
        self.chemin = dossier / "meta.json"
        brut = self.chemin.read_text(encoding="utf-8")
        self.fin_de_ligne = brut.endswith("\n")
        self.meta = json.loads(brut)

    @property
    def nom(self):
        return f"{self.dossier.parent.parent.name}/{self.dossier.name}"

    @property
    def publication(self):
        return self.meta.get("publication") or None

    def texte(self):
        if self.meta.get("texte_tiktok"):
            return self.meta["texte_tiktok"].strip()
        return (self.meta.get("legende", "").strip() + "\n" + " ".join(self.meta.get("hashtags", []))).strip()

    def sauver(self):
        if DRY:
            return
        brut = json.dumps(self.meta, ensure_ascii=False, indent=2)
        self.chemin.write_text(brut + ("\n" if self.fin_de_ligne else ""), encoding="utf-8")


def episodes(chaine):
    return [Episode(m.parent) for m in sorted((CHAINES / chaine / "episodes").glob("*/meta.json"))]


# --- créneaux ----------------------------------------------------------------

def heures_du(grille, jour):
    """Heures de publication d'un jour. `grille["temporaire"]` ({"jusqu_au": "AAAA-MM-JJ", "semaine": [...],
    "week-end": [...]}) remplace la grille jusqu'à cette date incluse (ex. 3 vidéos par jour pour écouler un stock)."""
    cle = "week-end" if jour.weekday() >= 5 else "semaine"
    tmp = grille.get("temporaire")
    if tmp and jour.isoformat() <= tmp["jusqu_au"]:
        return tmp[cle]
    return grille[cle]


def creneaux(depuis, jours, grille):
    """Créneaux de publication (datetime locales) des `jours` prochains jours, après `depuis`."""
    out = []
    for i in range(jours + 1):
        jour = (depuis + timedelta(days=i)).date()
        heures = heures_du(grille, jour)
        for h in heures:
            hh, mm = map(int, h.split(":"))
            dt = datetime(jour.year, jour.month, jour.day, hh, mm, tzinfo=TZ)
            if dt > depuis and dt <= depuis + timedelta(days=jours):
                out.append(dt)
    return out


def creneau_occupe(dt, programmes, grille):
    """Un créneau est pris si un post du même jour en est plus proche que de tout autre créneau du jour."""
    heures = heures_du(grille, dt.date())
    du_jour = [dt.replace(hour=int(h[:2]), minute=int(h[3:])) for h in heures]
    for p in programmes:
        if p.date() != dt.date():
            continue
        plus_proche = min(du_jour, key=lambda c: abs((c - p).total_seconds()))
        if plus_proche == dt:
            return True
    return False


# --- traitement d'une chaîne -------------------------------------------------

EN_ATTENTE = ("programmée", "en cours d'envoi")


def suivre(post, cible, nom, reseau):
    """Reporte l'état d'un post Buffer dans `cible` (dict de publication). Renvoie True si changé."""
    if post["status"] == "sent":
        cible.update(statut="publiée", publiee_le=post["sentAt"], lien=post.get("externalLink"))
        log(f"{nom} : PUBLIÉE sur {reseau} {post.get('externalLink') or ''}")
        return True
    if post["status"] == "error":
        msg = (post.get("error") or {}).get("message", "erreur inconnue")
        cible.update(statut="erreur", erreur=msg)
        log(f"{nom} : ÉCHEC DE PUBLICATION sur {reseau} : {msg}")
        notifier(f"Échec de publication {reseau}", f"{nom} : {msg}")
        return True
    if post["status"] == "sending" and cible["statut"] != "en cours d'envoi":
        cible["statut"] = "en cours d'envoi"
        return True
    return False


def synchroniser(ep, posts_par_id):
    pub = ep.publication
    if not pub:
        return
    autres = pub.get("autres") or {}
    change = False
    if pub.get("statut") in EN_ATTENTE:
        post = posts_par_id.get(pub["buffer_post"]) or post_par_id(pub["buffer_post"])
        if post is None:
            log(f"{ep.nom} : post supprimé dans Buffer, l'épisode repasse dans la file")
            if not DRY:
                for a in autres.values():
                    if a.get("statut") in EN_ATTENTE:
                        avec_compte(a["compte"], supprimer_post, a["buffer_post"])
                if pub.get("media"):
                    cloudinary_supprimer(pub["media"]["public_id"])
            ep.meta["publication"] = None
            ep.meta["statut"] = "prêt à publier"
            ep.sauver()
            return
        if suivre(post, pub, ep.nom, "TikTok"):
            change = True
            if pub["statut"] == "publiée":
                ep.meta["statut"] = "publiée"
                rappel = ep.meta.get("commentaire_sources")
                notifier("TikTok : vidéo publiée", f"{ep.nom}" + (" — épingler le commentaire Sources" if rappel else ""))
            elif pub["statut"] == "erreur":
                ep.meta["statut"] = "erreur de publication"
    for reseau, a in autres.items():
        if a.get("statut") in EN_ATTENTE:
            post = avec_compte(a["compte"], post_par_id, a["buffer_post"])
            if post is None:
                a["statut"] = "supprimée"
                change = True
            elif suivre(post, a, ep.nom, reseau):
                change = True
    for a in autres.values():  # copie hébergée propre à une destination en file (épisode déjà publié sur TikTok)
        m = a.get("media")
        if m and not m.get("supprime") and a.get("statut") not in EN_ATTENTE and not DRY:
            cloudinary_supprimer(m["public_id"])
            m["supprime"] = True
            change = True
    # la vidéo hébergée ne sert plus quand toutes les destinations sont terminées
    tout_fini = pub.get("statut") not in EN_ATTENTE and all(a.get("statut") not in EN_ATTENTE for a in autres.values())
    media = pub.get("media")
    if tout_fini and media and not media.get("supprime") and not DRY:
        cloudinary_supprimer(media["public_id"])
        media["supprime"] = True
        change = True
    if change:
        ep.sauver()


def traiter(chaine, conf, posts, etat_seul):
    eps = episodes(chaine)
    mes_posts = [p for p in posts if p["channelId"] == conf["buffer_channel"]]
    par_id = {p["id"]: p for p in mes_posts}

    if not etat_seul:
        for ep in eps:
            synchroniser(ep, par_id)

    # posts programmés à la main dans Buffer : on les rattache à leur épisode
    connus = {ep.publication["buffer_post"] for ep in eps if ep.publication}
    for ep in eps:
        if ep.publication:
            continue
        for p in mes_posts:
            if p["id"] not in connus and meme_texte(p["text"], ep.texte()):
                ep.meta["publication"] = {
                    "buffer_post": p["id"], "prevue": p["dueAt"], "media": None, "origine": "programmée à la main",
                    "statut": {"sent": "publiée", "error": "erreur"}.get(p["status"], "programmée")}
                connus.add(p["id"])
                log(f"{ep.nom} : rattaché au post Buffer {p['id']} ({p['status']}, {p['dueAt']})")
                if not etat_seul:
                    ep.sauver()
                break

    maintenant = datetime.now(TZ)
    en_attente = [p for p in mes_posts if p["status"] in ("scheduled", "sending") and p.get("dueAt")]
    # `rappel_avance_minutes` (config de la chaîne, 18/12/2026, demande de Sacha) : un post en rappel est notifié
    # N minutes AVANT son créneau, pour ajouter le son dans TikTok puis y programmer la sortie à l'heure du créneau.
    # Pour savoir quel créneau il occupe, on compte donc l'heure du créneau, pas celle de la notification.
    avance = timedelta(minutes=conf.get("rappel_avance_minutes", 0))
    programmes = [depuis_iso(p["dueAt"]).astimezone(TZ) + (avance if p.get("schedulingType") == "notification" else timedelta(0))
                  for p in en_attente]

    if etat_seul:
        print(f"\n== {chaine} (@{conf['compte_tiktok']}) — {len(en_attente)} post(s) en attente dans Buffer")
        for p in sorted(en_attente, key=lambda p: p["dueAt"]):
            ep = next((e for e in eps if e.publication and e.publication["buffer_post"] == p["id"]), None)
            print(f"   {depuis_iso(p['dueAt']).astimezone(TZ):%a %d/%m %H:%M}  {ep.dossier.name if ep else '(sans épisode) ' + normalise(p['text'])[:50]}")
        prets = [e for e in eps if e.meta.get("pret_a_publier") and not e.publication]
        print(f"   prêts, pas encore programmés : {', '.join(e.dossier.name for e in prets) or 'aucun'}")
        return

    grille = conf.get("creneaux", CONFIG["creneaux"])
    marge = timedelta(minutes=CONFIG["marge_minutes"]) + (avance if conf.get("rappel") else timedelta(0))
    libres = [c for c in creneaux(maintenant + marge, CONFIG["horizon_jours"], grille)
              if not creneau_occupe(c, programmes, grille)]
    # chaîne en pause (compte neuf à « réchauffer ») : rien de programmé jusqu'à cette date incluse,
    # ou jusqu'à cette heure si la valeur en a une (« 2026-10-29T12:00 »)
    pause = conf.get("pause_jusqu_au")
    if pause:
        fin = datetime.fromisoformat(pause).replace(tzinfo=TZ)
        if len(pause) <= 10:
            fin += timedelta(days=1)
        if maintenant < fin:
            libres = [c for c in libres if c >= fin]
            log(f"{chaine} : en pause jusqu'au {fin:%d/%m %H:%M}, rien de programmé avant")
    places = CONFIG["max_programmes_par_chaine"] - len(en_attente)
    prets = [e for e in eps if e.meta.get("pret_a_publier") and not e.publication]

    for creneau in libres[:max(places, 0)]:
        ep = None
        while prets and ep is None:
            cand = prets.pop(0)
            limite = cand.meta.get("publier_avant")
            if limite and creneau.date().isoformat() > limite:
                log(f"{cand.nom} : fenêtre de publication dépassée (avant le {limite}), ignoré")
                continue
            if not (cand.dossier / "render.mp4").exists():
                log(f"{cand.nom} : render.mp4 absent, ignoré")
                continue
            if len(cand.texte()) > LIMITE_TEXTE:
                log(f"{cand.nom} : texte trop long ({len(cand.texte())} > {LIMITE_TEXTE} caractères), ignoré")
                continue
            ep = cand
        if ep is None:
            break
        programmer(chaine, conf, ep, creneau)


def duree_video(ep):
    """Durée de render.mp4 en secondes (`duree_s` du meta.json n'est pas toujours rempli)."""
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                            str(ep.dossier / "render.mp4")], capture_output=True, text=True)
        return float(r.stdout.strip())
    except (OSError, ValueError):
        return float(ep.meta.get("duree_s") or 0)


def texte_pour(ep, service):
    """Légende d'une destination. Sans premier commentaire possible (offre gratuite de Buffer),
    Instagram reçoit les sources dans la légende."""
    texte = ep.texte()
    sources = ep.meta.get("commentaire_sources")
    if service == "instagram" and sources:
        texte = texte.replace("sources en commentaire", "sources ci-dessous") + "\n\n" + sources
    return texte


def programmer(chaine, conf, ep, creneau):
    couverture = (ep.meta.get("couverture") or {}).get("image_s")
    offset = int(couverture * 1000) if couverture is not None else None
    # Décision de Sacha (18/12/2026) : aucune vidéo publiée ne porte l'étiquette « contenu généré par l'IA »,
    # quel que soit `etiquette_ia` dans meta.json (animations codées, narrateur de synthèse qui n'imite personne).
    ia = False
    # `rappel` (meta de l'épisode, sinon config de la chaîne) : publication à la main depuis l'appli Buffer (ajout d'un son TikTok)
    rappel = bool(ep.meta.get("rappel", conf.get("rappel", False)))
    # rappel : notification `rappel_avance_minutes` avant le créneau (Sacha ajoute le son et programme la sortie dans TikTok)
    notif = creneau - timedelta(minutes=conf.get("rappel_avance_minutes", 0)) if rappel else creneau
    if DRY:
        aussi = ", ".join(d.get("nom", d["service"]) for d in conf.get("aussi", []))
        log(f"{ep.nom} : serait programmé le {creneau:%a %d/%m %H:%M}" + (f" (notification à {notif:%H:%M})" if notif != creneau else "") + f" (couverture {offset} ms, étiquette IA {ia}, rappel {rappel})"
            + (f", aussi sur {aussi}" if aussi else ""))
        return
    public_id = f"tiktok/{chaine}/{ep.dossier.name}"
    url = cloudinary_envoyer(video_a_envoyer(ep.dossier / "render.mp4", CONFIG["taille_max_mo"]), public_id)
    try:
        post = creer_post(conf["buffer_channel"], ep.texte(), notif, url, offset, ia, rappel=rappel)
    except Erreur:
        cloudinary_supprimer(public_id)
        raise
    ep.meta["publication"] = {"buffer_post": post["id"], "prevue": creneau.isoformat(),
                              "media": {"public_id": public_id, "url": url}, "statut": "programmée"}
    if notif != creneau:
        ep.meta["publication"]["notification"] = notif.isoformat()
    ep.meta["statut"] = "programmée"
    ep.sauver()
    log(f"{ep.nom} : PROGRAMMÉ le {creneau:%a %d/%m %H:%M} (post {post['id']})")
    autres = {}
    for dest in conf.get("aussi", []):
        if dest.get("file"):  # destination en file : programmée par file_destination(), pas ici
            continue
        nom = dest.get("nom", dest["service"])
        # `heures` : la destination ne prend que ces créneaux (YouTube via Buffer : 1 Short par jour et par chaîne)
        if dest.get("heures") and f"{creneau:%H:%M}" not in dest["heures"]:
            continue
        if dest["service"] == "youtube" and duree_video(ep) > 180:
            log(f"{ep.nom} : trop longue pour un Short ({duree_video(ep):.0f} s), pas envoyée sur {nom}")
            continue
        try:
            p = avec_compte(dest["compte"], creer_post, dest["buffer_channel"], texte_pour(ep, dest["service"]),
                            creneau, url, offset, ia, dest["service"],
                            titre=ep.meta.get("titre_youtube") or ep.meta.get("titre"))
            autres[nom] = {"compte": dest["compte"], "buffer_post": p["id"], "statut": "programmée"}
            log(f"{ep.nom} : aussi programmé sur {nom} (post {p['id']})")
        except Erreur as e:  # la vidéo TikTok part quand même
            if "maximum number of posts" in str(e):  # limite quotidienne de YouTube : pas une panne
                log(f"{ep.nom} : pas envoyée sur {nom}, limite d'un post par jour déjà atteinte")
                continue
            autres[nom] = {"compte": dest["compte"], "statut": "erreur", "erreur": str(e)}
            log(f"{ep.nom} : ÉCHEC de programmation sur {nom} : {e}")
            notifier(f"Échec de programmation {nom}", f"{ep.nom} : {e}")
    if autres:
        ep.meta["publication"]["autres"] = autres
        ep.sauver()


def file_destination(chaine, dest):
    """Destination « en file » (`"file": true`, 21/12/2026) : YouTube via Buffer n'accepte qu'un Short par jour
    et par chaîne. Elle reçoit donc, un par jour à `heure`, les épisodes déjà programmés ou publiés sur TikTok,
    dans l'ordre des dossiers, anciens compris : les parties d'une série sortent dans l'ordre."""
    nom = dest.get("nom", dest["service"])
    maintenant = datetime.now(TZ)
    eps = [e for e in episodes(chaine) if e.publication]
    pris = set()
    for e in eps:
        a = (e.publication.get("autres") or {}).get(nom)
        if a and a.get("prevue") and a.get("statut") in EN_ATTENTE + ("publiée",):
            pris.add(datetime.fromisoformat(a["prevue"]).astimezone(TZ).date())
    candidats = [e for e in eps if e.publication.get("statut") in EN_ATTENTE + ("publiée",)
                 and nom not in (e.publication.get("autres") or {})]
    h, m = map(int, dest.get("heure", "17:00").split(":"))
    marge = timedelta(minutes=CONFIG["marge_minutes"])
    for j in range(CONFIG["horizon_jours"]):
        jour = (maintenant + timedelta(days=j)).date()
        quand = datetime(jour.year, jour.month, jour.day, h, m, tzinfo=TZ)
        if jour in pris or quand < maintenant + marge:
            continue
        ep = None
        while candidats and ep is None:
            c = candidats.pop(0)
            raison = ("render.mp4 absent" if not (c.dossier / "render.mp4").exists()
                      else "plus de 3 min, trop long pour un Short" if dest["service"] == "youtube" and duree_video(c) > 180
                      else None)
            if raison is None:
                ep = c
                continue
            log(f"{c.nom} : pas envoyée sur {nom} ({raison})")
            if not DRY:
                c.publication.setdefault("autres", {})[nom] = {"statut": "ignorée", "raison": raison}
                c.sauver()
        if ep is None:
            break
        if DRY:
            log(f"{ep.nom} : serait programmé sur {nom} le {quand:%a %d/%m %H:%M}")
            continue
        pub = ep.publication
        media, propre = pub.get("media"), None
        if media and not media.get("supprime"):
            url = media["url"]
        else:  # la copie de la publication TikTok est supprimée : on en héberge une pour cette destination
            public_id = f"tiktok/{chaine}/{ep.dossier.name}-{dest['service']}"
            url = cloudinary_envoyer(video_a_envoyer(ep.dossier / "render.mp4", CONFIG["taille_max_mo"]), public_id)
            propre = {"public_id": public_id, "url": url}
        couverture = (ep.meta.get("couverture") or {}).get("image_s")
        try:
            post = avec_compte(dest["compte"], creer_post, dest["buffer_channel"], texte_pour(ep, dest["service"]), quand,
                               url, int(couverture * 1000) if couverture is not None else None, False, dest["service"],
                               titre=ep.meta.get("titre_youtube") or ep.meta.get("titre"))
        except Erreur as e:
            if propre:
                cloudinary_supprimer(propre["public_id"])
            if "maximum number of posts" in str(e):  # jour déjà pris (post créé à la main dans Buffer)
                log(f"{nom} : le {quand:%d/%m} est déjà pris dans Buffer, {ep.nom} attend le jour suivant")
                candidats.insert(0, ep)
                continue
            raise
        a = {"compte": dest["compte"], "buffer_post": post["id"], "prevue": quand.isoformat(), "statut": "programmée"}
        if propre:
            a["media"] = propre
        pub.setdefault("autres", {})[nom] = a
        ep.sauver()
        log(f"{ep.nom} : PROGRAMMÉ sur {nom} le {quand:%a %d/%m %H:%M} (post {post['id']})")


# --- main --------------------------------------------------------------------

def lister_comptes():
    """Organisations et chaînes de chaque compte Buffer configuré : de quoi remplir config.json."""
    global COMPTE
    for nom, conf in CONFIG["comptes"].items():
        COMPTE = nom
        print(f"\n== compte {nom} (Trousseau : buffer-api-token / {conf['cle_trousseau']})")
        try:
            orgs = buffer("query { account { organizations { id name } } }")["account"]["organizations"]
        except Erreur as e:
            print(f"   {e}")
            continue
        for o in orgs:
            print(f"   organisation {o['id']} ({o['name']})")
            chans = buffer("query($input: ChannelsInput!) { channels(input: $input) { id name service } }",
                           {"input": {"organizationId": o["id"]}})["channels"]
            for c in chans:
                print(f"      {c['service']:<10} {c['name']:<25} {c['id']}")


def main():
    global DRY, COMPTE
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true", help="ne rien envoyer ni écrire")
    ap.add_argument("--etat", action="store_true", help="afficher l'état sans rien modifier")
    ap.add_argument("--chaine", help="ne traiter que cette chaîne")
    ap.add_argument("--comptes", action="store_true", help="lister organisations et chaînes de chaque compte Buffer")
    args = ap.parse_args()
    DRY = args.dry_run or args.etat or args.comptes
    if args.comptes:
        lister_comptes()
        return 0

    chaines = {k: v for k, v in CONFIG["chaines"].items() if not args.chaine or k == args.chaine}
    if not chaines:
        sys.exit(f"chaîne inconnue : {args.chaine} (voir config.json)")
    for nom in [k for k, v in chaines.items() if not v.get("buffer_channel")]:
        log(f"{nom} : pas encore branchée (buffer_channel vide dans config.json), ignorée")
        del chaines[nom]

    verrou = open(ICI / ".verrou", "w")
    try:
        fcntl.flock(verrou, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        sys.exit("une autre publication est déjà en cours")

    erreurs = 0
    for compte in sorted({v.get("compte", "principal") for v in chaines.values()}):
        COMPTE = compte
        groupe = {k: v for k, v in chaines.items() if v.get("compte", "principal") == compte}
        try:
            posts = posts_recents([c["buffer_channel"] for c in groupe.values()])
        except Erreur as e:
            erreurs += 1
            log(f"compte {compte} : ÉCHEC : {e}")
            notifier("TikTok : publication en échec", f"compte Buffer {compte} : {e}")
            continue
        for nom, conf in groupe.items():
            try:
                traiter(nom, conf, posts, args.etat)
                if not args.etat:
                    for dest in conf.get("aussi", []):
                        if dest.get("file"):
                            file_destination(nom, dest)
            except (Erreur, subprocess.CalledProcessError) as e:
                erreurs += 1
                log(f"{nom} : ÉCHEC : {e}")
                notifier("TikTok : publication en échec", f"{nom} : {e}")
    return 1 if erreurs else 0


if __name__ == "__main__":
    sys.exit(main())
