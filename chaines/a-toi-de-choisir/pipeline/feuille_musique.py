#!/usr/bin/env python3
"""Aide à l'écriture de musique.json : ancres sur la voix (mêmes règles que remotion/src/lib/episode.tsx).

    from feuille_musique import Ancres
    A = Ancres("episodes/<dossier>")
    A.debut(3), A.fin(3), A.mot(4, "numéros"), A.duree_video(queue=2.6)
"""
import json
import math
import os
import re
import unicodedata


def norme(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9€]+", "", s)


class Ancres:
    def __init__(self, dossier):
        self.v = json.load(open(os.path.join(dossier, "words.json"), encoding="utf-8"))

    def _ligne(self, n):
        m = [w for w in self.v["words"] if w["ligne"] == n]
        if not m:
            raise KeyError(f"ligne {n} absente")
        return m

    def debut(self, n):
        return round(self._ligne(n)[0]["start"], 3)

    def fin(self, n):
        return round(self._ligne(n)[-1]["end"], 3)

    def mot(self, n, mot, occ=0):
        t = [w for w in self._ligne(n) if norme(w["text"]) == norme(mot)]
        if len(t) <= occ:
            raise KeyError(f"« {mot} » absent de la ligne {n} : {[w['text'] for w in self._ligne(n)]}")
        return round(t[occ]["start"], 3)

    def duree_video(self, queue=2.6, couverture_images=12, fps=30):
        """Même calcul que DUREE_<épisode> côté Remotion : dureeEpisode(voix, queue) + 0,4 s de couverture."""
        return (math.ceil((self.v["duration"] + queue) * fps) + couverture_images) / fps
