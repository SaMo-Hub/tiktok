"""Resserre la voix d'un épisode : raccourcit les silences entre les mots et écrit la carte des temps.

    outils/python/.venv/bin/python pipeline/resserrer.py <voix.mp3> <mots.json> <sortie.mp3> <carte.json> <mots2.json> [seuil garde] [chapitres…]

Un silence de plus de `seuil` s (défaut 0,45) est ramené à `garde` s (défaut 0,28) ; ceux qui précèdent un
début de chapitre (temps donnés en fin de ligne) gardent jusqu'à 0,8 s. La carte [[ancien, nouveau], …] est
linéaire par morceaux et continue : dans un silence raccourci, l'image ancienne défile en accéléré au lieu de
sauter. Film2.tsx s'en sert pour caler l'ancienne timeline (plans écrits en temps « ancien ») sur la nouvelle voix.
"""
import json, subprocess, sys
import numpy as np

src, mots_p, sortie, carte_p, mots2_p = sys.argv[1:6]
seuil = float(sys.argv[6]) if len(sys.argv) > 6 else 0.45
garde = float(sys.argv[7]) if len(sys.argv) > 7 else 0.28
chapitres = [float(x) for x in sys.argv[8:]]
SR = 44100
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32)
mots = json.load(open(mots_p))
duree = len(x) / SR

# coupes : pour chaque silence trop long, on retire le milieu
coupes = []  # (début retiré, fin retirée) en secondes anciennes
for a, b in zip(mots, mots[1:]):
    g = b['start'] - a['end']
    g_garde = 0.8 if any(abs(b['start'] - c) < 1.5 for c in chapitres) else garde
    if g > max(seuil, g_garde + 0.05):
        milieu = (a['end'] + b['start']) / 2
        coupes.append((milieu - (g - g_garde) / 2, milieu + (g - g_garde) / 2))

# audio : on enlève les zones, fondu de 15 ms à chaque raccord
F = int(0.015 * SR)
morceaux, pos = [], 0
for a, b in coupes:
    morceaux.append(x[pos:int(a * SR)])
    pos = int(b * SR)
morceaux.append(x[pos:])
out = morceaux[0]
for m in morceaux[1:]:
    if len(out) > F and len(m) > F:
        r = np.linspace(0, 1, F)
        out = np.concatenate([out[:-F], out[-F:] * (1 - r) + m[:F] * r, m[F:]])
    else:
        out = np.concatenate([out, m])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', sortie],
               input=np.clip(out, -32768, 32767).astype(np.int16).tobytes(), check=True)

# carte des temps : dans chaque silence raccourci [a0, b0] (ancien), l'ancien défile en accéléré
carte, retire = [[0.0, 0.0]], 0.0
for (ca, cb) in coupes:
    # on étale : ancien [ca - m, cb + m] -> nouveau [ca - m - retire, ca - m - retire + 2m], m = moitié du gardé
    m = 0.1
    o0, o1 = ca - m, cb + m
    n0 = o0 - retire
    carte.append([round(o0, 4), round(n0, 4)])
    carte.append([round(o1, 4), round(n0 + 2 * m, 4)])
    retire += cb - ca + F / SR  # le fondu de chaque raccord chevauche 15 ms
carte.append([round(duree + 30, 4), round(duree + 30 - retire, 4)])
json.dump(carte, open(carte_p, 'w'))

def ancien_vers_nouveau(t):
    for (o0, n0), (o1, n1) in zip(carte, carte[1:]):
        if o0 <= t <= o1:
            return n0 + (t - o0) * (n1 - n0) / (o1 - o0) if o1 > o0 else n0
    return t - retire
json.dump([{**w, 'start': round(ancien_vers_nouveau(w['start']), 3), 'end': round(ancien_vers_nouveau(w['end']), 3)} for w in mots],
          open(mots2_p, 'w'), ensure_ascii=False)
print(f"{len(coupes)} silences raccourcis, {retire:.1f} s retirées : {duree:.1f} s -> {len(out)/SR:.1f} s")
