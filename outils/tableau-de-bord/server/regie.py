#!/usr/bin/env python3
"""Pont de la Régie : tout ce qui touche Buffer, Cloudinary, le Trousseau, la config de publication
et les listes d'idées. Appelé par le serveur Node du tableau de bord, qui ne touche jamais lui-même
à ces secrets ni n'écrit ces fichiers.

Chaque commande imprime UN seul objet JSON sur stdout : {"ok": true, ...}, ou
{"ok": false, "erreur": "<message pour Sacha>"} avec le code de sortie 1. Le journal (y compris les
lignes de buffer_publier.log) part sur stderr ; les actions sont aussi notées, préfixées « [régie] »,
dans ~/.tiktok-publication.log.

Commandes (toutes les écritures acceptent --dry-run, qui décrit le plan sans rien écrire ni envoyer) :
    etat                                           lecture seule : posts Buffer, créneaux libres, places
    verrous                                        lecture seule : production / publication en cours ?
    retirer   --chaine C --dossier D               retire de la file (mis de côté)
    remettre  --chaine C --dossier D [--ignorer-blocage]
    deplacer  --chaine C --dossier D --heure ISO   recrée le post Buffer à une autre heure
    rappel    --chaine C --dossier D --mode rappel|automatique
    programmer --chaine C --dossier D --heure ISO  envoi Cloudinary + post Buffer
    pause     --chaine C --jusqu-au AAAA-MM-JJ|aucune [--retirer-avant]
    idees-ajouter   --chaine C --titre T [--angle A] [--tete]
    idees-supprimer --chaine C --ligne N --titre T (N = index de ligne, à partir de 0)
    idees-ordre     --chaine C --titres-json '[...]'
    idees-choisir   --chaine C --ids-json '[...]'
    idees-ecarter   --chaine C --ids-json '[...]'

Verrous : les écritures Buffer / meta.json / config prennent outils/publication/.verrou (le même que
buffer_publier.py) ; les écritures d'idées prennent ~/.tiktok-production/.verrou. Toujours sans attendre.

Python 3.9 (celui de Xcode, lancé par launchd) et /usr/bin/python3 : bibliothèque standard seulement.
"""
from __future__ import annotations

import argparse
import contextlib
import fcntl
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import traceback
from datetime import datetime, timedelta
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
PUBLICATION = RACINE / "outils" / "publication"
PRODUCTION = RACINE / "outils" / "production"
VERROU_PUBLICATION = PUBLICATION / ".verrou"
VERROU_PRODUCTION = Path.home() / ".tiktok-production" / ".verrou"
CONFIG_PUBLICATION = PUBLICATION / "config.json"

NOM_CHAINE = re.compile(r"^[a-z0-9-]+$")
NOM_DOSSIER = re.compile(r"^[A-Za-z0-9._-]+$")
EN_ATTENTE = ("programmée", "en cours d'envoi")
MARGE_MIN = timedelta(minutes=5)

MSG_PUBLICATION = "Une publication est en cours, réessaie dans une minute."
MSG_PRODUCTION = "La production tourne : les idées sont verrouillées pendant ce temps."
MSG_LISTE_CHANGEE = "La liste a changé, rafraîchis."
MSG_A_LA_MAIN = "Programmé à la main dans Buffer : change l'heure dans Buffer."

bp = None  # outils/publication/buffer_publier.py, chargé par main()
pq = None  # outils/production/production_quotidienne.py


class RegieErreur(Exception):
    def __init__(self, message, **extra):
        super().__init__(message)
        self.extra = extra


def charger_modules():
    global bp, pq
    sys.dont_write_bytecode = True
    for d in (PUBLICATION, PRODUCTION):
        if str(d) not in sys.path:
            sys.path.insert(0, str(d))
    import buffer_publier
    import production_quotidienne
    bp, pq = buffer_publier, production_quotidienne


# --- utilitaires -------------------------------------------------------------

def maintenant():
    return datetime.now(bp.TZ)


def journal(msg):
    """Ligne dans ~/.tiktok-publication.log (rien n'est écrit en --dry-run, bp.DRY étant alors vrai)."""
    bp.log("[régie] " + msg)


def ecrire_atomique(chemin, texte):
    """Fichier temporaire dans le même dossier puis os.replace ; garde les droits du fichier remplacé."""
    chemin = Path(chemin)
    mode = chemin.stat().st_mode & 0o777 if chemin.exists() else 0o644
    fd, tmp = tempfile.mkstemp(prefix="." + chemin.name + ".", suffix=".tmp", dir=str(chemin.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(texte)
            f.flush()
            os.fsync(f.fileno())
        os.chmod(tmp, mode)
        os.replace(tmp, str(chemin))
    except BaseException:
        with contextlib.suppress(OSError):
            os.unlink(tmp)
        raise


@contextlib.contextmanager
def verrou(chemin, message, actif=True):
    """flock exclusif sans attente ; `message` si quelqu'un le tient déjà. Inactif en --dry-run."""
    if not actif:
        yield
        return
    chemin.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    f = open(str(chemin), "a")
    try:
        try:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except (BlockingIOError, PermissionError):
            raise RegieErreur(message)
        yield
    finally:
        f.close()


def verrou_pris(chemin):
    """True si quelqu'un tient le verrou (essai sans attente, relâché aussitôt)."""
    if not chemin.exists():
        return False
    with open(str(chemin), "a") as f:
        try:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except (BlockingIOError, PermissionError):
            return True
        fcntl.flock(f, fcntl.LOCK_UN)
    return False


def lire_heure(texte):
    try:
        dt = bp.depuis_iso((texte or "").strip())
    except ValueError:
        dt = None
    if dt is None:
        raise RegieErreur(f"Heure illisible : « {texte} » (attendu : ISO 8601, ex. 2026-12-19T18:00:00+01:00).")
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=bp.TZ)
    return dt.astimezone(bp.TZ).replace(second=0, microsecond=0)


def heure_lisible(dt):
    jours = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."]
    return f"{jours[dt.weekday()]} {dt:%d/%m à %H:%M}"


def verifier_heure_future(heure):
    if heure < maintenant() + MARGE_MIN:
        raise RegieErreur("Choisis une heure au moins 5 minutes plus tard que maintenant.")


def cle_trousseau_absente(e):
    return "Trousseau" in str(e)


# --- chaînes et épisodes -----------------------------------------------------

def valider_chaine(nom):
    if not nom or not NOM_CHAINE.match(nom):
        raise RegieErreur(f"Nom de chaîne invalide : « {nom} ».")
    return nom


def conf_chaine(nom):
    valider_chaine(nom)
    conf = bp.CONFIG["chaines"].get(nom)
    if conf is None:
        raise RegieErreur(f"Chaîne inconnue de la publication : « {nom} ».")
    return conf


def compte_de(conf):
    return conf.get("compte", "principal")


def valider_dossier(dossier):
    if not dossier or ".." in dossier or not NOM_DOSSIER.match(dossier):
        raise RegieErreur(f"Nom d'épisode invalide : « {dossier} ».")
    return dossier


def trouver_episode(chaine, dossier):
    valider_dossier(dossier)
    base = (bp.CHAINES / chaine / "episodes").resolve()
    chemin = (base / dossier).resolve()
    if chemin.parent != base or not (chemin / "meta.json").is_file():
        raise RegieErreur(f"Épisode introuvable : {chaine}/{dossier}.")
    try:
        return bp.Episode(chemin)
    except (OSError, ValueError) as e:
        raise RegieErreur(f"meta.json illisible pour {chaine}/{dossier} : {e}")


def episodes_lisibles(chaine):
    out = []
    for m in sorted((bp.CHAINES / chaine / "episodes").glob("*/meta.json")):
        try:
            out.append(bp.Episode(m.parent))
        except (OSError, ValueError):
            continue
    return out


def sauver_meta(ep, dry):
    """Même format que Episode.sauver (indentation 2, ensure_ascii=False, fin de ligne d'origine), mais atomique."""
    if dry:
        return
    brut = json.dumps(ep.meta, ensure_ascii=False, indent=2)
    ecrire_atomique(ep.chemin, brut + ("\n" if ep.fin_de_ligne else ""))


def offset_couverture(ep):
    couverture = (ep.meta.get("couverture") or {}).get("image_s")
    return int(couverture * 1000) if couverture is not None else None


def verifier_texte(ep):
    texte = ep.texte()
    if not texte:
        raise RegieErreur("Cette vidéo n'a pas de légende (texte_tiktok ou legende vide).")
    if len(texte) > bp.LIMITE_TEXTE:
        raise RegieErreur(f"Légende trop longue : {len(texte)} caractères (maximum {bp.LIMITE_TEXTE}).")
    return texte


def autres_en_attente(pub):
    return [a for a in (pub.get("autres") or {}).values() if a.get("statut") in EN_ATTENTE]


# --- Buffer ------------------------------------------------------------------

CHAMPS_BASE = None  # bp.CHAMPS_POST d'origine
CHAMPS_EXTRA = " schedulingType notificationStatus"
_extra_ok = None  # None : pas encore essayé


def _champ_refuse(e):
    return bool(re.search(r"Cannot query field|schedulingType|notificationStatus|avatar", str(e)))


def appel_posts(fn, *args):
    """Appelle une fonction de buffer_publier qui lit des posts, en demandant aussi schedulingType et
    notificationStatus ; si le schéma les refuse, on retombe une fois pour toutes sur les champs d'origine."""
    global _extra_ok
    if _extra_ok is None:
        bp.CHAMPS_POST = CHAMPS_BASE + CHAMPS_EXTRA
        try:
            r = fn(*args)
            _extra_ok = True
            return r
        except bp.Erreur as e:
            if not _champ_refuse(e):
                raise
            print(f"[régie] champs étendus refusés par Buffer ({e}), repli", file=sys.stderr)
            _extra_ok = False
            bp.CHAMPS_POST = CHAMPS_BASE
    return fn(*args)


def lire_post(post_id):
    return appel_posts(bp.post_par_id, post_id)


def posts_du_channel(channel):
    return [p for p in appel_posts(bp.posts_recents, [channel]) if p.get("channelId") == channel]


def en_attente_de(posts):
    return [p for p in posts if p.get("status") in ("scheduled", "sending") and p.get("dueAt")]


def mode_de(post):
    st = (post or {}).get("schedulingType")
    if st == "notification":
        return "rappel"
    if st == "automatic":
        return "automatique"
    return None


def supprimer(post_id):
    """deletePost en lisant la réponse (bp.supprimer_post l'ignore) : une suppression refusée ne doit pas
    laisser croire que la vidéo est retirée alors qu'elle partira quand même."""
    d = bp.buffer("""mutation($input: DeletePostInput!) { deletePost(input: $input) {
        __typename ... on DeletePostSuccess { id } ... on VoidMutationError { message } } }""",
                  {"input": {"id": post_id}})["deletePost"] or {}
    if d.get("id"):
        return
    msg = d.get("message") or "réponse inattendue"
    if re.search(r"not found|introuvable|does not exist", msg, re.I):
        return  # déjà supprimé
    raise RegieErreur(f"Buffer a refusé de supprimer le post : {msg}")


def channels_du_compte():
    """{id: {id, nom, avatar, service}} pour l'organisation du compte en cours ; avatar null si absent du schéma."""
    org = bp.organisation()
    requete = "query($input: ChannelsInput!) { channels(input: $input) { id name service%s } }"
    try:
        chans = bp.buffer(requete % " avatar", {"input": {"organizationId": org}})["channels"]
    except bp.Erreur as e:
        if not _champ_refuse(e):
            raise
        chans = bp.buffer(requete % "", {"input": {"organizationId": org}})["channels"]
    return {c["id"]: {"id": c["id"], "nom": c.get("name"), "avatar": c.get("avatar"), "service": c.get("service")}
            for c in chans or []}


# --- etat --------------------------------------------------------------------

def creneaux_libres(conf, en_attente):
    """Comme traiter() de buffer_publier : grille, horizon, marge, créneaux occupés, pause."""
    now = maintenant()
    programmes = [bp.depuis_iso(p["dueAt"]).astimezone(bp.TZ) for p in en_attente]
    grille = conf.get("creneaux", bp.CONFIG["creneaux"])
    libres = [c for c in bp.creneaux(now + timedelta(minutes=bp.CONFIG["marge_minutes"]), bp.CONFIG["horizon_jours"], grille)
              if not bp.creneau_occupe(c, programmes, grille)]
    fin = fin_de_pause(conf.get("pause_jusqu_au"))
    if fin and now < fin:
        libres = [c for c in libres if c >= fin]
    return libres


def fin_de_pause(pause):
    if not pause:
        return None
    try:
        fin = datetime.fromisoformat(pause).replace(tzinfo=bp.TZ)
    except ValueError:
        return None
    if len(pause) <= 10:
        fin += timedelta(days=1)
    return fin


def post_vers_json(p, ep):
    return {
        "id": p["id"],
        "statut": p.get("status"),
        "mode": mode_de(p),
        "rappel_statut": p.get("notificationStatus"),
        "prevue": p.get("dueAt"),
        "envoye_le": p.get("sentAt"),
        "lien": p.get("externalLink"),
        "texte": p.get("text"),
        "erreur": (p.get("error") or {}).get("message"),
        "episode": ep.dossier.name if ep else None,
    }


def etat_chaine(nom, conf, posts, channels):
    eps = episodes_lisibles(nom)
    mes_posts = [p for p in posts if p.get("channelId") == conf["buffer_channel"]]
    par_post = {ep.publication["buffer_post"]: ep for ep in eps if ep.publication and ep.publication.get("buffer_post")}
    sortie = []
    for p in sorted(mes_posts, key=lambda p: (p.get("dueAt") is None, p.get("dueAt") or "")):
        ep = par_post.get(p["id"])
        if ep is None:
            ep = next((e for e in eps if bp.meme_texte(p.get("text") or "", e.texte())), None)
        sortie.append(post_vers_json(p, ep))
    attente = en_attente_de(mes_posts)
    limite = bp.CONFIG["max_programmes_par_chaine"]
    return {
        "compte": compte_de(conf),
        "compte_tiktok": conf.get("compte_tiktok"),
        "channel": channels.get(conf["buffer_channel"]) or {"id": conf["buffer_channel"], "nom": None, "avatar": None, "service": None},
        "posts": sortie,
        "creneaux_libres": [c.isoformat() for c in creneaux_libres(conf, attente)],
        "en_attente": len(attente),
        "places": limite - len(attente),
        "limite": limite,
        "pause_jusqu_au": conf.get("pause_jusqu_au"),
        "rappel": bool(conf.get("rappel", False)),
    }


def cmd_etat(args):
    branchees = {k: v for k, v in bp.CONFIG["chaines"].items() if v.get("buffer_channel")}
    chaines, erreurs = {}, {}
    for compte in sorted({compte_de(v) for v in branchees.values()}):
        bp.COMPTE = compte
        groupe = {k: v for k, v in branchees.items() if compte_de(v) == compte}
        try:
            channels = channels_du_compte()
            posts = appel_posts(bp.posts_recents, [c["buffer_channel"] for c in groupe.values()])
        except (bp.Erreur, RegieErreur) as e:
            erreurs[compte] = message_buffer(e)
            for nom, conf in groupe.items():
                chaines[nom] = {"compte": compte, "compte_tiktok": conf.get("compte_tiktok"), "erreur": erreurs[compte]}
            continue
        for nom, conf in groupe.items():
            try:
                chaines[nom] = etat_chaine(nom, conf, posts, channels)
            except Exception as e:  # une chaîne illisible ne doit pas cacher les autres
                traceback.print_exc()
                chaines[nom] = {"compte": compte, "compte_tiktok": conf.get("compte_tiktok"), "erreur": f"Lecture impossible : {e}"}
    return {"ok": True, "lu_le": maintenant().isoformat(), "chaines": chaines, "erreurs": erreurs}


def cmd_verrous(args):
    return {"ok": True, "production": verrou_pris(VERROU_PRODUCTION), "publication": verrou_pris(VERROU_PUBLICATION)}


# --- retirer / remettre ------------------------------------------------------

def cmd_retirer(args):
    dry = args.dry_run
    conf = conf_chaine(args.chaine)
    with verrou(VERROU_PUBLICATION, MSG_PUBLICATION, not dry):
        ep = trouver_episode(args.chaine, args.dossier)
        pub = ep.publication
        if not pub or pub.get("statut") not in EN_ATTENTE:
            raise RegieErreur("Cette vidéo n'est pas programmée : rien à retirer.")
        bp.COMPTE = compte_de(conf)
        plan = []
        post_id = pub.get("buffer_post")
        if post_id:
            post = lire_post(post_id)
            if post is not None and (post.get("status") == "sent" or post.get("notificationStatus") == "markedAsPublished"):
                raise RegieErreur("Cette vidéo est déjà publiée : impossible de la retirer.")
            if post is not None and post.get("status") == "sending":
                raise RegieErreur("Buffer est en train d'envoyer cette vidéo : impossible de la retirer.")
            if post is None:
                plan.append(f"post Buffer {post_id} déjà absent de Buffer")
            else:
                plan.append(f"supprimer le post Buffer {post_id} ({post.get('status')}, prévu {post.get('dueAt')})")
        for a in autres_en_attente(pub):
            plan.append(f"supprimer aussi le post {a.get('buffer_post')} (compte {a.get('compte')})")
        media = pub.get("media") or {}
        if media.get("public_id") and not media.get("supprime"):
            plan.append(f"supprimer la copie Cloudinary {media['public_id']}")
        plan.append("meta.json : publication = null, pret_a_publier = false, statut = « mis de côté »")
        if dry:
            return {"ok": True, "dry_run": True, "plan": plan}

        avertissements = []
        if post_id and post is not None:
            supprimer(post_id)
        for a in autres_en_attente(pub):
            try:
                bp.avec_compte(a["compte"], supprimer, a["buffer_post"])
            except (bp.Erreur, RegieErreur) as e:
                avertissements.append(f"post {a.get('buffer_post')} non supprimé : {e}")
        if media.get("public_id") and not media.get("supprime"):
            try:
                bp.cloudinary_supprimer(media["public_id"])
            except bp.Erreur as e:
                avertissements.append(f"copie Cloudinary non supprimée : {e}")
        ep.meta["publication"] = None
        ep.meta["pret_a_publier"] = False
        ep.meta["statut"] = "mis de côté"
        ep.meta["mis_de_cote_le"] = maintenant().isoformat()
        sauver_meta(ep, dry)
        journal(f"{ep.nom} : retirée de la file (post {post_id or '-'} supprimé), mise de côté"
                + (" ; " + " ; ".join(avertissements) if avertissements else ""))
        return {"ok": True, "plan": plan, "avertissements": avertissements}


def cmd_remettre(args):
    dry = args.dry_run
    conf_chaine(args.chaine)
    with verrou(VERROU_PUBLICATION, MSG_PUBLICATION, not dry):
        ep = trouver_episode(args.chaine, args.dossier)
        pub = ep.publication
        if pub and pub.get("statut") == "publiée":
            raise RegieErreur("Cette vidéo est déjà publiée.")
        if pub and pub.get("statut") in EN_ATTENTE:
            raise RegieErreur("Cette vidéo est déjà programmée.")
        plan, avertissements = [], []
        if ep.meta.get("blocage"):
            if not args.ignorer_blocage:
                raise RegieErreur(f"Cette vidéo est bloquée : {ep.meta['blocage']}", blocage=ep.meta["blocage"])
            plan.append("blocage déplacé vers blocage_leve")
        if pub:  # publication en erreur : on la garde pour mémoire et on libère l'épisode
            plan.append(f"publication en « {pub.get('statut')} » gardée dans publication_precedente, puis vidée")
        plan.append("meta.json : pret_a_publier = true, statut = « prêt à publier »")
        if not (ep.dossier / "render.mp4").exists():
            avertissements.append("render.mp4 absent : la publication l'ignorera tant qu'il manque")
        if dry:
            return {"ok": True, "dry_run": True, "plan": plan, "avertissements": avertissements}
        if ep.meta.get("blocage"):
            ep.meta["blocage_leve"] = ep.meta.pop("blocage")
            ep.meta["blocage_leve_le"] = maintenant().isoformat()
        if pub:
            ep.meta["publication_precedente"] = pub
            ep.meta["publication"] = None
        ep.meta["pret_a_publier"] = True
        ep.meta["statut"] = "prêt à publier"
        ep.meta.pop("mis_de_cote_le", None)
        sauver_meta(ep, dry)
        journal(f"{ep.nom} : remise en file" + (" (blocage levé)" if args.ignorer_blocage and "blocage_leve" in ep.meta else ""))
        return {"ok": True, "plan": plan, "avertissements": avertissements}


# --- deplacer / rappel : recréer le post -------------------------------------

def recreer(ep, conf, heure, rappel_voulu, dry, pour_mode=False):
    """Recrée le post Buffer de l'épisode (même vidéo Cloudinary) à `heure` (None = heure actuelle), en mode
    `rappel_voulu` (None = mode actuel), puis supprime l'ancien. Renvoie le dict de résultat."""
    pub = ep.publication
    if not pub or pub.get("statut") not in EN_ATTENTE or not pub.get("buffer_post"):
        raise RegieErreur("Cette vidéo n'est pas programmée.")
    media = pub.get("media") or {}
    if not media.get("url") or media.get("supprime"):
        raise RegieErreur(MSG_A_LA_MAIN if not pour_mode else "Programmé à la main dans Buffer : change le mode dans Buffer.")
    if autres_en_attente(pub):
        raise RegieErreur("Cette vidéo part aussi sur un autre compte : change-la dans Buffer.")
    bp.COMPTE = compte_de(conf)
    ancien = lire_post(pub["buffer_post"])
    if ancien is None:
        raise RegieErreur("Ce post n'existe plus dans Buffer. Rafraîchis : la vidéo repassera dans la file au prochain passage de la publication.")
    if ancien.get("status") == "sent" or ancien.get("notificationStatus") == "markedAsPublished":
        raise RegieErreur("Cette vidéo est déjà publiée.")
    if ancien.get("status") == "sending":
        raise RegieErreur("Buffer est en train d'envoyer cette vidéo.")
    if ancien.get("status") != "scheduled":
        raise RegieErreur(f"Ce post est à l'état « {ancien.get('status')} » dans Buffer : change-le dans Buffer.")

    mode_actuel = mode_de(ancien)
    if mode_actuel is None:
        mode_actuel = "rappel" if ep.meta.get("rappel", conf.get("rappel", False)) else "automatique"
    rappel_actuel = mode_actuel == "rappel"
    rappel = rappel_actuel if rappel_voulu is None else rappel_voulu
    ancienne_heure = bp.depuis_iso(ancien["dueAt"]).astimezone(bp.TZ)
    if heure is None:
        heure = ancienne_heure
    verifier_heure_future(heure)
    texte = verifier_texte(ep)
    offset = offset_couverture(ep)
    channel = ancien.get("channelId") or conf.get("buffer_channel")
    if not channel:
        raise RegieErreur("Chaîne Buffer inconnue pour ce post.")
    mode_txt = "rappel" if rappel else "automatique"

    if heure == ancienne_heure and rappel == rappel_actuel:
        plan = [f"rien à changer (déjà {mode_txt}, {heure_lisible(heure)})"]
        if rappel_voulu is not None and ep.meta.get("rappel") != rappel_voulu:
            plan.append(f"meta.json : rappel = {str(rappel_voulu).lower()}")
            if not dry:
                ep.meta["rappel"] = rappel_voulu
                sauver_meta(ep, dry)
        return {"ok": True, "inchange": True, "dry_run": dry or None, "plan": plan,
                "buffer_post": pub["buffer_post"], "prevue": pub.get("prevue")}

    limite = bp.CONFIG["max_programmes_par_chaine"]
    plein = len(en_attente_de(posts_du_channel(channel))) >= limite
    creer_txt = f"créer un post {mode_txt} le {heure_lisible(heure)} avec la même vidéo ({media['url']})"
    suppr_txt = f"supprimer l'ancien post {ancien['id']} ({mode_actuel}, {heure_lisible(ancienne_heure)})"
    plan = [suppr_txt, creer_txt] if plein else [creer_txt, suppr_txt]
    if plein:
        plan.insert(0, f"file pleine ({limite} posts) : suppression d'abord, recréation à l'ancienne heure si Buffer refuse")
    plan.append(f"meta.json : publication.buffer_post = <nouveau>, publication.prevue = {heure.isoformat()}"
                + (f", rappel = {str(rappel).lower()}" if rappel_voulu is not None else ""))
    if dry:
        return {"ok": True, "dry_run": True, "plan": plan}

    def creer(dt, rap):
        return bp.creer_post(channel, texte, dt, media["url"], offset, False, rappel=rap)

    if not plein:
        nouveau = creer(heure, rappel)
        try:
            supprimer(ancien["id"])
        except (bp.Erreur, RegieErreur) as e:
            try:
                supprimer(nouveau["id"])
            except (bp.Erreur, RegieErreur):
                journal(f"{ep.nom} : DOUBLON dans Buffer ({ancien['id']} et {nouveau['id']})")
                raise RegieErreur(f"L'ancien post n'a pas pu être supprimé ({e}) et le nouveau non plus : deux posts existent "
                                  f"dans Buffer pour cette vidéo. Supprime celui du {heure_lisible(heure)} dans Buffer.")
            raise RegieErreur(f"L'ancien post n'a pas pu être supprimé ({e}) : rien n'a changé.")
    else:
        supprimer(ancien["id"])
        try:
            nouveau = creer(heure, rappel)
        except bp.Erreur as e:
            try:
                retour = creer(ancienne_heure, rappel_actuel)
            except bp.Erreur as e2:
                journal(f"{ep.nom} : post {ancien['id']} supprimé, recréation refusée ({e}) puis ({e2})")
                raise RegieErreur(f"Buffer a refusé le nouveau post ({e}) et l'ancien n'a pas pu être recréé ({e2}) : "
                                  "la vidéo repassera dans la file au prochain passage de la publication.")
            pub["buffer_post"] = retour["id"]
            pub["prevue"] = ancienne_heure.isoformat()
            sauver_meta(ep, dry)
            journal(f"{ep.nom} : nouveau post refusé ({e}), recréé à l'ancienne heure (post {retour['id']})")
            raise RegieErreur(f"Buffer a refusé le nouveau post ({e}) : la vidéo reste prévue le {heure_lisible(ancienne_heure)}.")
    pub["buffer_post"] = nouveau["id"]
    pub["prevue"] = heure.isoformat()
    if rappel_voulu is not None:
        ep.meta["rappel"] = rappel_voulu
    sauver_meta(ep, dry)
    journal(f"{ep.nom} : post {ancien['id']} remplacé par {nouveau['id']} ({mode_txt}, {heure:%a %d/%m %H:%M})")
    return {"ok": True, "plan": plan, "buffer_post": nouveau["id"], "prevue": pub["prevue"], "mode": mode_txt}


def cmd_deplacer(args):
    dry = args.dry_run
    conf = conf_chaine(args.chaine)
    heure = lire_heure(args.heure)
    verifier_heure_future(heure)
    with verrou(VERROU_PUBLICATION, MSG_PUBLICATION, not dry):
        ep = trouver_episode(args.chaine, args.dossier)
        return recreer(ep, conf, heure, None, dry)


def cmd_rappel(args):
    dry = args.dry_run
    conf = conf_chaine(args.chaine)
    with verrou(VERROU_PUBLICATION, MSG_PUBLICATION, not dry):
        ep = trouver_episode(args.chaine, args.dossier)
        try:
            return recreer(ep, conf, None, args.mode == "rappel", dry, pour_mode=True)
        except RegieErreur as e:
            if str(e).startswith("Choisis une heure"):
                raise RegieErreur("La publication est dans moins de 5 minutes : trop tard pour changer le mode.")
            raise


# --- programmer --------------------------------------------------------------

def cmd_programmer(args):
    dry = args.dry_run
    conf = conf_chaine(args.chaine)
    if not conf.get("buffer_channel"):
        raise RegieErreur("Cette chaîne n'est pas branchée à Buffer.")
    heure = lire_heure(args.heure)
    verifier_heure_future(heure)
    with verrou(VERROU_PUBLICATION, MSG_PUBLICATION, not dry):
        ep = trouver_episode(args.chaine, args.dossier)
        if ep.publication:
            raise RegieErreur("Cette vidéo a déjà une publication (programmée, publiée ou en erreur).")
        if not ep.meta.get("pret_a_publier"):
            raise RegieErreur("Cette vidéo n'est pas prête à publier : remets-la d'abord en file.")
        if not (ep.dossier / "render.mp4").exists():
            raise RegieErreur("render.mp4 absent : rien à publier.")
        verifier_texte(ep)
        limite_date = ep.meta.get("publier_avant")
        if limite_date and heure.date().isoformat() > limite_date:
            raise RegieErreur(f"Trop tard : cette vidéo doit sortir avant le {limite_date}.")
        bp.COMPTE = compte_de(conf)
        attente = en_attente_de(posts_du_channel(conf["buffer_channel"]))
        limite = bp.CONFIG["max_programmes_par_chaine"]
        if len(attente) >= limite:
            raise RegieErreur(f"La file de Buffer est pleine ({limite} posts en attente) pour ce compte.")
        rappel = bool(ep.meta.get("rappel", conf.get("rappel", False)))
        taille = (ep.dossier / "render.mp4").stat().st_size >> 20
        avertissements = []
        fin = fin_de_pause(conf.get("pause_jusqu_au"))
        if fin and heure < fin:
            avertissements.append(f"la chaîne est en pause jusqu'au {fin:%d/%m %H:%M} : programmée quand même")
        plan = [f"envoyer render.mp4 ({taille} Mo{', recompressé' if taille > bp.CONFIG['taille_max_mo'] else ''}) "
                f"sur Cloudinary (tiktok/{args.chaine}/{ep.dossier.name})",
                f"créer un post {'rappel' if rappel else 'automatique'} le {heure_lisible(heure)} "
                f"(couverture {offset_couverture(ep)} ms, {len(attente) + 1}/{limite} en attente)",
                "meta.json : publication = {buffer_post, prevue, media, statut: programmée}, statut = « programmée »"]
        if dry:
            return {"ok": True, "dry_run": True, "plan": plan, "avertissements": avertissements}
        journal(f"{ep.nom} : programmation manuelle demandée pour le {heure:%a %d/%m %H:%M}")
        bp.programmer(args.chaine, conf, ep, heure)
        pub = ep.meta.get("publication") or {}
        return {"ok": True, "plan": plan, "avertissements": avertissements,
                "buffer_post": pub.get("buffer_post"), "prevue": pub.get("prevue")}


# --- pause -------------------------------------------------------------------

def cmd_pause(args):
    dry = args.dry_run
    conf_chaine(args.chaine)
    valeur = (args.jusqu_au or "").strip()
    if valeur.lower() in ("aucune", "null", "none", ""):
        valeur = None
    elif not re.fullmatch(r"\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?", valeur) or fin_de_pause(valeur) is None:
        raise RegieErreur(f"Date de pause invalide : « {args.jusqu_au} » (attendu AAAA-MM-JJ ou « aucune »).")
    if args.retirer_avant and valeur is None:
        raise RegieErreur("« Retirer les posts avant la fin de la pause » demande une date de fin.")

    with verrou(VERROU_PUBLICATION, MSG_PUBLICATION, not dry):
        brut = CONFIG_PUBLICATION.read_text(encoding="utf-8")
        data = json.loads(brut)
        conf = data["chaines"][args.chaine]
        avant = conf.get("pause_jusqu_au")
        plan = [f"config.json : pause_jusqu_au {avant or '(aucune)'} → {valeur or '(aucune)'}"]

        a_retirer, ignores = [], []
        if args.retirer_avant:
            if not conf.get("buffer_channel"):
                raise RegieErreur("Cette chaîne n'est pas branchée à Buffer : aucun post à retirer.")
            fin = fin_de_pause(valeur)
            bp.COMPTE = compte_de(conf)
            eps = episodes_lisibles(args.chaine)
            par_post = {e.publication["buffer_post"]: e for e in eps if e.publication and e.publication.get("buffer_post")}
            for p in sorted(posts_du_channel(conf["buffer_channel"]), key=lambda p: p.get("dueAt") or ""):
                if p.get("status") != "scheduled" or not p.get("dueAt"):
                    continue
                du = bp.depuis_iso(p["dueAt"]).astimezone(bp.TZ)
                if du >= fin:
                    continue
                if du < maintenant() or p.get("notificationStatus"):
                    ignores.append({"post": p["id"], "prevue": p["dueAt"],
                                    "raison": "heure déjà passée ou rappel déjà envoyé : à vérifier dans Buffer"})
                    continue
                ep = par_post.get(p["id"])
                if ep is None:
                    ignores.append({"post": p["id"], "prevue": p["dueAt"], "raison": "aucun épisode rattaché : à supprimer dans Buffer"})
                    continue
                media = (ep.publication or {}).get("media") or {}
                if not media.get("url") and not (ep.dossier / "render.mp4").exists():
                    ignores.append({"post": p["id"], "prevue": p["dueAt"], "episode": ep.dossier.name,
                                    "raison": "programmé à la main sans render.mp4 : impossible de le reprogrammer après la pause"})
                    continue
                a_retirer.append((p, ep, du))
                plan.append(f"supprimer le post {p['id']} ({ep.dossier.name}, {heure_lisible(du)})"
                            + (f" et la copie Cloudinary {media['public_id']}" if media.get("public_id") and not media.get("supprime") else "")
                            + " ; l'épisode repasse « prêt à publier »")
            for i in ignores:
                plan.append(f"laissé dans Buffer : post {i['post']} ({i['prevue']}) — {i['raison']}")
        if dry:
            return {"ok": True, "dry_run": True, "plan": plan, "ignores": ignores,
                    "episodes": [ep.dossier.name for _, ep, _ in a_retirer]}

        if valeur is None:
            conf.pop("pause_jusqu_au", None)
        else:
            conf["pause_jusqu_au"] = valeur
        ecrire_atomique(CONFIG_PUBLICATION.with_name("config.json.bak-regie"), brut)
        ecrire_atomique(CONFIG_PUBLICATION, json.dumps(data, ensure_ascii=False, indent=2) + ("\n" if brut.endswith("\n") else ""))
        journal(f"{args.chaine} : pause {avant or '(aucune)'} → {valeur or '(aucune)'}")

        retires, avertissements = [], []
        for p, ep, du in a_retirer:
            try:
                supprimer(p["id"])
            except (bp.Erreur, RegieErreur) as e:
                raise RegieErreur(f"Pause enregistrée, mais le post de {ep.dossier.name} n'a pas pu être retiré : {message_buffer(e)}",
                                  episodes=retires, ignores=ignores)
            media = (ep.publication or {}).get("media") or {}
            if media.get("public_id") and not media.get("supprime"):
                try:
                    bp.cloudinary_supprimer(media["public_id"])
                except bp.Erreur as e:
                    avertissements.append(f"{ep.dossier.name} : copie Cloudinary non supprimée : {e}")
            ep.meta["publication"] = None
            ep.meta["statut"] = "prêt à publier" if ep.meta.get("pret_a_publier") else "mis de côté"
            sauver_meta(ep, dry)
            retires.append(ep.dossier.name)
            journal(f"{ep.nom} : post {p['id']} du {du:%d/%m %H:%M} retiré pour la pause, repartira après")
        return {"ok": True, "plan": plan, "episodes": retires, "ignores": ignores, "avertissements": avertissements}


# --- idées -------------------------------------------------------------------

def dossier_idees(args):
    valider_chaine(args.chaine)
    racine = Path(args.racine).resolve() if args.racine else RACINE
    dossier_chaine = racine / "chaines" / args.chaine
    if not dossier_chaine.is_dir():
        raise RegieErreur(f"Chaîne introuvable : « {args.chaine} ».")
    return dossier_chaine / "idees"


def id_proposition(titre):
    """Identifiant stable d'une proposition (même formule côté production)."""
    return "p-" + hashlib.sha1(pq.cle(titre).encode("utf-8")).hexdigest()[:8]


def liste_classe():
    class ListeRegie(pq.Liste):
        """Liste de production_quotidienne sur un chemin donné ; l'écriture se fait à part, atomique."""

        def __init__(self, chemin, creer_titre=None):
            self.chemin = chemin
            if chemin.exists():
                self.lignes = chemin.read_text(encoding="utf-8").splitlines()
            elif creer_titre:
                self.lignes = [f"# Liste des vidéos — {creer_titre}", "",
                               "États : `[ ]` pas fait, `[~]` en cours, `[x]` fait.", ""]
            else:
                raise RegieErreur("Pas encore de liste d'idées pour cette chaîne.")

        def sauver(self):
            pass

        def ecrire(self, dry):
            if dry:
                return
            self.chemin.parent.mkdir(parents=True, exist_ok=True)
            ecrire_atomique(self.chemin, "\n".join(self.lignes) + "\n")

    return ListeRegie


def nettoyer_titre(titre):
    t = re.sub(r"\s+", " ", str(titre or "")).strip().replace(" — ", ", ")
    if not t or not pq.cle(t):
        raise RegieErreur("Titre vide.")
    if len(t) > 300:
        raise RegieErreur("Titre trop long (300 caractères au plus).")
    return t


def lire_propositions(dossier):
    chemin = dossier / "propositions.json"
    if not chemin.exists():
        return chemin, {"generees_le": None, "titres": [], "ecartees": []}
    try:
        data = json.loads(chemin.read_text(encoding="utf-8"))
    except ValueError as e:
        raise RegieErreur(f"propositions.json illisible : {e}")
    data.setdefault("titres", [])
    data.setdefault("ecartees", [])
    return chemin, data


def ecrire_propositions(chemin, data, dry):
    if not dry:
        ecrire_atomique(chemin, json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def lire_ids(texte):
    try:
        ids = json.loads(texte)
    except ValueError:
        raise RegieErreur("Liste d'identifiants illisible.")
    if not isinstance(ids, list) or not ids or not all(isinstance(i, str) for i in ids):
        raise RegieErreur("Liste d'identifiants vide ou invalide.")
    return list(dict.fromkeys(ids))


def cmd_idees_ajouter(args):
    dry = args.dry_run
    dossier = dossier_idees(args)
    titre = nettoyer_titre(args.titre)
    angle = re.sub(r"\s+", " ", args.angle or "").strip()
    if len(angle) > 500:
        raise RegieErreur("Angle trop long (500 caractères au plus).")
    with verrou(VERROU_PRODUCTION, MSG_PRODUCTION, not dry):
        liste = liste_classe()(dossier / "liste-videos.md", creer_titre=args.chaine)
        if pq.cle(titre) in {pq.cle(it["titre"]) for it in liste.items()}:
            raise RegieErreur("Ce titre est déjà dans la liste.")
        ligne = liste._ligne(" ", titre, angle)
        if args.tete:
            pas_faits = liste.pas_faits()
            pos = pas_faits[0]["i"] if pas_faits else None
            if pos is None:
                liste._inserer_a_la_fin([ligne])
                pos = liste.lignes.index(ligne)
            else:
                liste.lignes.insert(pos, ligne)
        else:
            liste._inserer_a_la_fin([ligne])
            pos = max(it["i"] for it in liste.items() if it["titre"] == titre)
        liste.ecrire(dry)
        return {"ok": True, "dry_run": dry or None, "titre": titre, "ligne": pos,
                "plan": [f"insérer ligne {pos} : {ligne}"]}


def cmd_idees_supprimer(args):
    dry = args.dry_run
    dossier = dossier_idees(args)
    with verrou(VERROU_PRODUCTION, MSG_PRODUCTION, not dry):
        liste = liste_classe()(dossier / "liste-videos.md")
        it = next((x for x in liste.items() if x["i"] == args.ligne), None)
        if it is None or it["etat"] != " " or it["titre"] != (args.titre or "").strip():
            raise RegieErreur(MSG_LISTE_CHANGEE)
        supprimee = liste.lignes.pop(args.ligne)
        liste.ecrire(dry)
        return {"ok": True, "dry_run": dry or None, "plan": [f"supprimer ligne {args.ligne} : {supprimee}"]}


def cmd_idees_ordre(args):
    dry = args.dry_run
    dossier = dossier_idees(args)
    try:
        titres = json.loads(args.titres_json)
    except ValueError:
        raise RegieErreur("Liste de titres illisible.")
    if not isinstance(titres, list) or not all(isinstance(t, str) for t in titres):
        raise RegieErreur("Liste de titres invalide.")
    with verrou(VERROU_PRODUCTION, MSG_PRODUCTION, not dry):
        liste = liste_classe()(dossier / "liste-videos.md")
        pas_faits = liste.pas_faits()
        if sorted(titres) != sorted(it["titre"] for it in pas_faits):
            raise RegieErreur(MSG_LISTE_CHANGEE)
        lignes_par_titre = {}
        for it in pas_faits:
            lignes_par_titre.setdefault(it["titre"], []).append(liste.lignes[it["i"]])
        for pos, titre in zip([it["i"] for it in pas_faits], titres):
            liste.lignes[pos] = lignes_par_titre[titre].pop(0)
        liste.ecrire(dry)
        return {"ok": True, "dry_run": dry or None, "plan": [f"{len(titres)} titre(s) « pas fait » réordonnés"],
                "ordre": [it["titre"] for it in liste.pas_faits()]}


def cmd_idees_choisir(args):
    dry = args.dry_run
    dossier = dossier_idees(args)
    ids = lire_ids(args.ids_json)
    with verrou(VERROU_PRODUCTION, MSG_PRODUCTION, not dry):
        chemin, data = lire_propositions(dossier)
        par_id = {p.get("id"): p for p in data["titres"]}
        if any(i not in par_id for i in ids):
            raise RegieErreur(MSG_LISTE_CHANGEE)
        choisies = [par_id[i] for i in ids]
        liste = liste_classe()(dossier / "liste-videos.md", creer_titre=args.chaine)
        ajoutes = liste.ajouter([{"titre": p.get("titre", ""), "angle": p.get("angle", "")} for p in choisies])
        data["titres"] = [p for p in data["titres"] if p.get("id") not in set(ids)]
        liste.ecrire(dry)
        ecrire_propositions(chemin, data, dry)
        return {"ok": True, "dry_run": dry or None, "ajoutes": ajoutes, "doublons": len(choisies) - ajoutes,
                "plan": [f"ajouter à la liste : {p.get('titre')}" for p in choisies]
                + [f"retirer {len(choisies)} proposition(s) de propositions.json"]}


def cmd_idees_ecarter(args):
    dry = args.dry_run
    dossier = dossier_idees(args)
    ids = lire_ids(args.ids_json)
    with verrou(VERROU_PRODUCTION, MSG_PRODUCTION, not dry):
        chemin, data = lire_propositions(dossier)
        par_id = {p.get("id"): p for p in data["titres"]}
        if any(i not in par_id for i in ids):
            raise RegieErreur(MSG_LISTE_CHANGEE)
        connues = {pq.cle(t) for t in data["ecartees"]}
        for i in ids:
            t = par_id[i].get("titre", "")
            if pq.cle(t) not in connues:
                data["ecartees"].append(t)
                connues.add(pq.cle(t))
        data["titres"] = [p for p in data["titres"] if p.get("id") not in set(ids)]
        ecrire_propositions(chemin, data, dry)
        return {"ok": True, "dry_run": dry or None, "ecartees": len(ids),
                "plan": [f"écarter : {par_id[i].get('titre')}" for i in ids]}


# --- main --------------------------------------------------------------------

def message_buffer(e):
    """Message lisible pour une erreur de buffer_publier."""
    texte = str(e)
    if "429" in texte:
        return "Buffer limite les requêtes en ce moment : réessaie dans quelques minutes."
    if "401" in texte:
        return "Buffer refuse la clé API : il faut la renouveler dans le Trousseau."
    if cle_trousseau_absente(e):
        return "Clé introuvable dans le Trousseau : " + texte
    if texte.startswith("curl a échoué"):
        return "Pas de réseau ou Buffer injoignable : " + texte
    return texte


class Parseur(argparse.ArgumentParser):
    def error(self, message):
        raise RegieErreur(f"Commande invalide : {message}")


def parseur():
    ap = Parseur(prog="regie.py", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="commande")
    sub.required = True

    def cmd(nom, fn, chaine=True, dossier=False, ecriture=True, idees=False):
        p = sub.add_parser(nom)
        p.set_defaults(fn=fn, ecriture=ecriture)
        if chaine:
            p.add_argument("--chaine", required=True)
        if dossier:
            p.add_argument("--dossier", required=True)
        if ecriture:
            p.add_argument("--dry-run", action="store_true")
        if idees:
            p.add_argument("--racine", help=argparse.SUPPRESS)
        return p

    cmd("etat", cmd_etat, chaine=False, ecriture=False)
    cmd("verrous", cmd_verrous, chaine=False, ecriture=False)
    cmd("retirer", cmd_retirer, dossier=True)
    cmd("remettre", cmd_remettre, dossier=True).add_argument("--ignorer-blocage", action="store_true")
    cmd("deplacer", cmd_deplacer, dossier=True).add_argument("--heure", required=True)
    cmd("rappel", cmd_rappel, dossier=True).add_argument("--mode", required=True, choices=["rappel", "automatique"])
    cmd("programmer", cmd_programmer, dossier=True).add_argument("--heure", required=True)
    p = cmd("pause", cmd_pause)
    p.add_argument("--jusqu-au", dest="jusqu_au", required=True)
    p.add_argument("--retirer-avant", action="store_true")
    p = cmd("idees-ajouter", cmd_idees_ajouter, idees=True)
    p.add_argument("--titre", required=True)
    p.add_argument("--angle", default="")
    p.add_argument("--tete", action="store_true")
    p = cmd("idees-supprimer", cmd_idees_supprimer, idees=True)
    p.add_argument("--ligne", type=int, required=True)
    p.add_argument("--titre", required=True)
    cmd("idees-ordre", cmd_idees_ordre, idees=True).add_argument("--titres-json", required=True)
    cmd("idees-choisir", cmd_idees_choisir, idees=True).add_argument("--ids-json", required=True)
    cmd("idees-ecarter", cmd_idees_ecarter, idees=True).add_argument("--ids-json", required=True)
    return ap


def main(argv=None):
    global CHAMPS_BASE
    code = 0
    with contextlib.redirect_stdout(sys.stderr):
        try:
            args = parseur().parse_args(argv)
            charger_modules()
            CHAMPS_BASE = bp.CHAMPS_POST
            # lecture seule ou --dry-run : buffer_publier n'écrit rien (journal, meta.json)
            bp.DRY = (not args.ecriture) or args.dry_run
            pq.DRY = True  # la régie n'utilise jamais les écritures de production_quotidienne
            res = args.fn(args)
            res = {k: v for k, v in res.items() if v is not None or k in ("ok",)}
        except RegieErreur as e:
            res, code = dict({"ok": False, "erreur": str(e)}, **e.extra), 1
        except SystemExit as e:  # --help
            res, code = {"ok": False, "erreur": "aide affichée sur la sortie d'erreur"}, int(e.code or 0) or 1
        except Exception as e:
            erreur_bp = bp is not None and isinstance(e, bp.Erreur)
            if not erreur_bp:
                traceback.print_exc()
            if erreur_bp:
                msg = message_buffer(e)
            elif isinstance(e, subprocess.CalledProcessError):
                msg = f"La recompression de la vidéo a échoué (ffmpeg, code {e.returncode})."
            else:
                msg = f"Erreur inattendue : {e.__class__.__name__} : {e}"
            res, code = {"ok": False, "erreur": msg}, 1
    sys.stdout.write(json.dumps(res, ensure_ascii=False) + "\n")
    sys.stdout.flush()
    return code


if __name__ == "__main__":
    sys.exit(main())
