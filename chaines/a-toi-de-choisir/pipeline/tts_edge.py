#!/usr/bin/env python3
"""Voix d'un épisode de « À toi de choisir » : voix commune Max (Qwen3-TTS, `outils/voix/`), repli edge-tts (Remy +5 %), + mots minutés.

Usage (depuis le dossier de la chaîne) :
    pipeline/.venv/bin/python pipeline/tts_edge.py episodes/<dossier> [--voix fr-FR-RemyMultilingualNeural]
        [--debit +5%] [--pause 0.2] [--sans-cache] [--edge]

Voix : par défaut la voix commune « Max » (un seul passage pour tout l'épisode, cache `.voix-max/`). Si l'outil échoue
(`ErreurVoix` ou toute exception), un avertissement part sur stderr et tout l'épisode repasse sur edge-tts.
`--edge` force edge-tts (`--voix`, `--debit` ne servent qu'à lui).

Entrée : le PREMIER bloc de code de `script.md` (``` … ```), une ligne = une phrase.
  - `# Titre de bloc` : ligne ignorée à l'oral, elle nomme le bloc des lignes suivantes (accroche, règle…).
  - `[affiché](prononcé)` : le sous-titre affiche « affiché », la voix dit « prononcé ».
    Ex. : `[135 €](cent trente-cinq euros)`, `[R412-12](R quatre cent douze, douze)`.
  - `*mot*` ou `*[affiché](prononcé)*` : mot fort, en jaune dans les sous-titres.
  - Espaces insécables (U+00A0, U+202F) : collent la ponctuation au mot (« toi ? » reste un seul mot affiché).

Sorties dans le dossier de l'épisode :
  - voice.mp3 : les phrases synthétisées une par une, silences de début/fin coupés, recollées avec
    `--pause` secondes entre deux phrases (0,15-0,25 s) ; les pauses internes > 0,35 s sont ramenées à 0,3 s.
  - words.json : {"duration", "voix" (« max » ou le nom edge-tts), "debit", "words": [{"text", "start", "end", "ligne", "bloc", "fort"}]}
    (un élément par mot AFFICHÉ, ponctuation collée, temps en secondes dans voice.mp3).
  - lines.json : [{"text", "start", "end", "bloc"}] (une entrée par ligne du script).
Cache : `.tts-cache/` dans l'épisode (une synthèse par ligne, réutilisée si le texte n'a pas changé).
"""
import argparse
import asyncio
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata

import numpy as np

RACINE_VOIX = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../outils/voix"))
MAX = {}  # texte dit -> (mp3, bornes), rempli par voix_max()

SR = 24000
NBSP = "  "
TOKEN_CROCHET = re.compile(r"(\*?)\[([^\]]*)\]\(([^)]*)\)(\*?)(\S*)")


# ------------------------------------------------------------------ lecture du script
def lire_script(dossier):
    txt = open(os.path.join(dossier, "script.md"), encoding="utf-8").read()
    m = re.search(r"```[a-zA-Z]*\n(.*?)```", txt, re.S)
    if not m:
        sys.exit("script.md : aucun bloc de code ``` … ``` (le texte dit)")
    lignes, bloc = [], ""
    for brut in m.group(1).splitlines():
        l = brut.strip()
        if not l:
            continue
        if l.startswith("#"):
            bloc = l.lstrip("#").strip()
            continue
        lignes.append({"source": l, "bloc": bloc})
    return lignes


def jetons(ligne):
    """Découpe une ligne en mots affichés : [{affiche, dit, fort}]. Seules les espaces ordinaires coupent."""
    out, i, ouvert = [], 0, False  # ouvert : on est dans un *groupe de mots forts*
    while i < len(ligne):
        if ligne[i] in " \t":
            i += 1
            continue
        m = TOKEN_CROCHET.match(ligne, i)
        if m:
            etoile = bool(m.group(1) or m.group(4))
            out.append({"affiche": m.group(2) + m.group(5), "dit": m.group(3) + m.group(5), "fort": etoile})
            i = m.end()
            continue
        j = i
        while j < len(ligne) and ligne[j] not in " \t":
            j += 1
        mot = ligne[i:j]
        fort = ouvert
        mm = re.match(r"^([«“(]?)\*(.+?)\*(\S*)$", mot)
        if mm:  # *mot*
            mot, fort = mm.group(1) + mm.group(2) + mm.group(3), True
        elif re.match(r"^[«“(]?\*", mot):  # début d'un *groupe
            mot, fort, ouvert = mot.replace("*", "", 1), True, True
        elif ouvert and "*" in mot:  # fin du groupe*
            mot, fort, ouvert = mot.replace("*", ""), True, False
        out.append({"affiche": mot, "dit": mot, "fort": fort})
        i = j
    return out


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower())
    return "".join(c for c in s if c.isalnum() and not unicodedata.combining(c))


# ------------------------------------------------------------------ synthèse
async def synthese(texte, voix, debit, mp3):
    import edge_tts  # import tardif : inutile avec Max
    com = edge_tts.Communicate(texte, voix, rate=debit, boundary="WordBoundary")
    mots = []
    with open(mp3, "wb") as f:
        async for c in com.stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] == "WordBoundary":
                mots.append({"text": c["text"], "start": c["offset"] / 1e7, "end": (c["offset"] + c["duration"]) / 1e7})
    return mots


def voix_max(textes, dossier):
    """Une seule synthèse Max pour tout l'épisode. Renvoie True si OK ; sinon avertit et renvoie False (repli edge-tts)."""
    try:
        sys.path.insert(0, RACINE_VOIX)
        import client
        from pathlib import Path
        res = client.generer(textes, cache=Path(dossier) / ".voix-max")
        for t in textes:
            mp3, bornes = res[t.strip()]
            if not bornes or not os.path.exists(str(mp3)):
                raise RuntimeError(f"résultat vide pour « {t[:50]} »")
            MAX[t.strip()] = (str(mp3), bornes)
        return True
    except BaseException as e:  # noqa : la production de 5 h ne doit jamais casser
        if isinstance(e, KeyboardInterrupt):
            raise
        MAX.clear()
        print(f"AVERTISSEMENT : voix Max indisponible ({type(e).__name__} : {str(e)[-400:]}) "
              "→ repli sur edge-tts pour tout l'épisode.", file=sys.stderr)
        return False


def synthese_cachee(texte, voix, debit, cache, sans_cache):
    if texte.strip() in MAX:
        return MAX[texte.strip()]
    os.makedirs(cache, exist_ok=True)
    cle = hashlib.sha1(f"{voix}|{debit}|{texte}".encode()).hexdigest()[:16]
    mp3, js = os.path.join(cache, cle + ".mp3"), os.path.join(cache, cle + ".json")
    if not sans_cache and os.path.exists(mp3) and os.path.exists(js):
        return mp3, json.load(open(js))
    for essai in range(4):
        try:
            mots = asyncio.run(synthese(texte, voix, debit, mp3))
            if mots and os.path.getsize(mp3) > 1000:
                json.dump(mots, open(js, "w"))
                return mp3, mots
        except Exception as e:  # réseau : on réessaie
            print(f"  essai {essai + 1} raté : {e}", file=sys.stderr)
    sys.exit(f"edge-tts : échec de la synthèse de « {texte} »")


def decode(mp3):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)


# ------------------------------------------------------------------ alignement mots affichés ↔ mots dits
def aligner(toks, bornes):
    """Chaque mot affiché reçoit [début, fin] à partir des WordBoundary (alignement par caractères)."""
    chaine, proprio = "", []
    for k, tk in enumerate(toks):
        n = norm(tk["dit"])
        chaine += n
        proprio += [k] * len(n)
    t0 = [None] * len(toks)
    t1 = [None] * len(toks)
    p = 0
    for b in bornes:
        n = norm(b["text"])
        if not n:
            continue
        idx = chaine.find(n, p, p + len(n) + 40)
        if idx < 0:
            continue
        for c in range(idx, idx + len(n)):
            k = proprio[c]
            t0[k] = b["start"] if t0[k] is None else min(t0[k], b["start"])
            t1[k] = b["end"] if t1[k] is None else max(t1[k], b["end"])
        p = idx + len(n)
    # mots sans borne (rare) : interpolés entre les voisins
    for k in range(len(toks)):
        if t0[k] is None:
            av = next((t1[j] for j in range(k - 1, -1, -1) if t1[j] is not None), 0.0)
            ap = next((t0[j] for j in range(k + 1, len(toks)) if t0[j] is not None), av + 0.2)
            t0[k], t1[k] = av, max(av + 0.05, ap)
    return t0, t1


def bornes_sonores(audio, premier, dernier, seuil_db=-35.0):
    """Début et fin du son réel d'une phrase : enveloppe RMS 10 ms, seuil −35 dB sous le pic,
    cherchée entre 0,3 s avant le premier mot et 0,5 s après le dernier. Marges : 0,02 s / 0,04 s."""
    w = int(0.01 * SR)
    n = len(audio) // w
    rms = np.sqrt(np.mean(audio[: n * w].reshape(n, w) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (rms.max() + 1e-12))
    actif = np.where(db > seuil_db)[0]
    a0 = int(max(0, premier - 0.3) / 0.01)
    a1 = int(min(len(audio) / SR, dernier + 0.5) / 0.01)
    dedans = actif[(actif >= a0) & (actif <= a1)]
    if len(dedans) == 0:
        return max(0.0, premier - 0.05), min(len(audio) / SR, dernier + 0.15)
    debut = max(0.0, dedans[0] * 0.01 - 0.02)
    fin = min(len(audio) / SR, (dedans[-1] + 1) * 0.01 + 0.04)
    return min(debut, premier), max(fin, dernier)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("dossier")
    ap.add_argument("--voix", default="fr-FR-RemyMultilingualNeural")
    ap.add_argument("--debit", default="+5%")
    ap.add_argument("--pause", type=float, default=0.2, help="silence entre deux phrases (0,15-0,25 s)")
    ap.add_argument("--sans-cache", action="store_true")
    ap.add_argument("--edge", action="store_true", help="force edge-tts (ancienne voix)")
    a = ap.parse_args()
    d = a.dossier.rstrip("/")
    cache = os.path.join(d, ".tts-cache")

    lignes = lire_script(d)
    if a.edge:
        utilise_max = False
    else:
        utilise_max = voix_max([" ".join(tk["dit"] for tk in jetons(l["source"])) for l in lignes], d)
    nom_voix, debit_voix = ("max", None) if utilise_max else (a.voix, a.debit)
    morceaux, mots_sortie, lignes_sortie = [np.zeros(int(0.05 * SR), np.float32)], [], []
    t = 0.05
    for li, l in enumerate(lignes):
        toks = jetons(l["source"])
        dit = " ".join(tk["dit"] for tk in toks)
        mp3, bornes = synthese_cachee(dit, a.voix, a.debit, cache, a.sans_cache)
        audio = decode(mp3)
        t0, t1 = aligner(toks, bornes)
        # intervalles gardés : du premier au dernier son réel (seuil −35 dB, cherché autour des mots),
        # pauses internes > 0,35 s ramenées à 0,3 s
        debut, fin = bornes_sonores(audio, min(t0), max(t1))
        ordre = sorted(range(len(toks)), key=lambda k: t0[k])
        garde = []
        cur = debut
        for i in range(len(ordre) - 1):
            a1, b0 = t1[ordre[i]], t0[ordre[i + 1]]
            if b0 - a1 > 0.35:
                garde.append((cur, a1 + 0.15))
                cur = b0 - 0.15
        garde.append((cur, fin))

        def remappe(x):  # temps dans la ligne brute → temps dans la ligne coupée
            acc = 0.0
            for g0, g1 in garde:
                if x <= g1:
                    return acc + max(0.0, x - g0)
                acc += g1 - g0
            return acc

        seg = np.concatenate([audio[int(g0 * SR):int(g1 * SR)] for g0, g1 in garde])
        # petits fondus pour éviter les clics aux coupes
        f = min(len(seg) // 4, int(0.01 * SR))
        if f > 0:
            seg = seg.copy()
            seg[:f] *= np.linspace(0, 1, f, dtype=np.float32)
            seg[-f:] *= np.linspace(1, 0, f, dtype=np.float32)
        for k, tk in enumerate(toks):
            mots_sortie.append({"text": tk["affiche"], "start": round(t + remappe(t0[k]), 3),
                                "end": round(t + remappe(t1[k]), 3), "ligne": li, "bloc": l["bloc"], "fort": tk["fort"]})
        affiche = " ".join(tk["affiche"] for tk in toks)
        lignes_sortie.append({"text": affiche, "start": round(t + remappe(min(t0)), 3),
                              "end": round(t + remappe(max(t1)), 3), "bloc": l["bloc"]})
        morceaux.append(seg)
        t += len(seg) / SR
        if li < len(lignes) - 1:
            morceaux.append(np.zeros(int(a.pause * SR), np.float32))
            t += a.pause
    morceaux.append(np.zeros(int(0.1 * SR), np.float32))
    voix = np.concatenate(morceaux)
    duree = len(voix) / SR

    p = subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-c:a", "libmp3lame", "-b:a", "128k", os.path.join(d, "voice.mp3")], input=voix.tobytes())
    if p.returncode:
        sys.exit("ffmpeg : échec de l'écriture de voice.mp3")
    json.dump({"duration": round(duree, 3), "voix": nom_voix, "debit": debit_voix, "words": mots_sortie},
              open(os.path.join(d, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(lignes_sortie, open(os.path.join(d, "lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    nb_dits = sum(len(re.findall(r"[\w’'-]+", jt["dit"])) for l in lignes for jt in jetons(l["source"]))
    print(f"voix : {nom_voix}")
    print(f"voice.mp3 : {duree:.2f} s · {len(lignes)} phrases · {len(mots_sortie)} mots affichés · "
          f"{nb_dits} mots dits · {nb_dits / duree:.2f} mots/s")


if __name__ == "__main__":
    main()
