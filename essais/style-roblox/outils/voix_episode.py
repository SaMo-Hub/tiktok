"""Voix d'un épisode Roblox : edge-tts par personnage (bornes mot à mot fournies par le service), sauf les locuteurs
listés dans `"voix_commune"` de script.json (ex. {"narr": "sacha"}) : ceux-là parlent avec la voix commune Qwen
(`outils/voix/` de la racine, clone de la voix de Sacha), sans repli sur edge-tts — un échec arrête tout.
Le narrateur devait être « Max » (Qwen, outil commun) ; le 20/11/2026 le Mac manquait de mémoire (swap plein,
6 min par phrase) : repli prévu par le projet sur edge-tts, voix Rémy montée (+20 Hz) pour un ado, comme demandé
par Sacha (« rends la voix du garçon plus aiguë »).
Usage (venv outils/python/.venv) : python outils/voix_episode.py episodes/<dossier> […]
Lit script.json : {"lignes": [[qui, texte, pause_apres?], …], "vitesse_commune"?: 1.15, "vitesse_edge"?: 1.1}.
Écrit : voix.wav (48 kHz), voice.mp3, mots.json (mots minutés + locuteur + ligne), lignes.json,
bouche.json (énergie de la voix par image à 30 i/s, par locuteur), words.json (format du compositeur)."""
import asyncio, hashlib, json, subprocess, sys
from pathlib import Path
import numpy as np
import edge_tts

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client as voix_commune_client  # noqa: E402  (outil commun, bibliothèque standard)
from scipy.io import wavfile

SR = 48000
VOIX = {  # locuteur : (voix, débit, hauteur)
    "narr": ("fr-FR-RemyMultilingualNeural", "+52%", "+45Hz"),   # +52 % et +45 Hz depuis le 21/11 (« plus rapide, plus aiguë »)
    "papi": ("fr-FR-HenriNeural", "-8%", "-14Hz"),
    "maire": ("fr-FR-HenriNeural", "+0%", "-4Hz"),
    "rose": ("fr-FR-EloiseNeural", "+12%", "+15Hz"),
    "mere": ("fr-FR-EloiseNeural", "+5%", "+0Hz"),   # la « voix de sœur » d'Et si toi (choix de Sacha, 21/11/2026)
    "futur": ("fr-FR-HenriNeural", "-12%", "-6Hz"),
    "boulanger": ("fr-FR-HenriNeural", "+8%", "+4Hz"),
    # « Dans ce monde… » (22/11/2026) : narratrice Jade (ado), sa petite sœur Clémence
    "jade": ("fr-FR-VivienneMultilingualNeural", "+32%", "+22Hz"),
    "clemence": ("fr-FR-EloiseNeural", "+12%", "+28Hz"),
    # 22/11/2026, Sacha : des garçons seulement, et la voix du narrateur de GTA 6 → Lucas (narrateur à l'image, lèvres
    # synchronisées, d'où un locuteur à part) et son petit frère Clément (même voix, plus aiguë)
    "lucas": ("fr-FR-RemyMultilingualNeural", "+52%", "+45Hz"),
    # 01/12/2026 : histoires adultes de « Dans cette ville » (narrateur Kevin, 24 ans, voix d'homme sans montée ; son coloc Mehdi)
    "kevin": ("fr-FR-RemyMultilingualNeural", "+28%", "+0Hz"),
    "mehdi": ("fr-FR-HenriNeural", "+14%", "+8Hz"),
    "leo": ("fr-FR-RemyMultilingualNeural", "+52%", "+45Hz"),
    # 25/11/2026 : le cauchemar (voix grave et lente) et l'ombre de Clémence (plus calme que Clémence)
    "cauchemar": ("fr-FR-HenriNeural", "-22%", "-38Hz"),
    "ombre": ("fr-FR-EloiseNeural", "+0%", "+8Hz"),    # Léo narrateur de « Dans cette ville » (= narr, lèvres à l'image)
    "clement": ("fr-FR-RemyMultilingualNeural", "+40%", "+90Hz"),
    # « Dans mon monde… » (22/11/2026, @flagrantdelire) : l'univers d'une œuvre raconté par son héros
    "heros": ("fr-FR-RemyMultilingualNeural", "+52%", "+45Hz"),
    "zoe": ("fr-FR-EloiseNeural", "+14%", "+30Hz"),   # petite sœur du héros de « Dans mon monde » (01/12/2026)   # narrateur : même vitesse et hauteur que Lucas (Sacha, 22/11)
    "roi": ("fr-FR-RemyMultilingualNeural", "+30%", "+10Hz"),     # le capitaine pirate : même voix, plus grave et moins rapide
    "grandpere": ("fr-FR-HenriNeural", "+6%", "-16Hz"),
    "dieu": ("fr-FR-HenriNeural", "-6%", "-24Hz"),
    "capitaine": ("fr-FR-RemyMultilingualNeural", "+30%", "+10Hz"),   # Shanks (c01) : la voix du héros, plus grave et plus lente
    "sable": ("fr-FR-HenriNeural", "+0%", "-20Hz"),   # l'homme de sable (c01)   # le dieu de la foudre (c01), lent et solennel
    "masque": ("fr-FR-RemyMultilingualNeural", "+28%", "-6Hz"),   # le garçon au masque en spirale (c02) : jeune, plus grave que le héros
    "maitre": ("fr-FR-HenriNeural", "-14%", "+22Hz"),   # le vieux maître vert aux grandes oreilles (c03) : vieillard aigu et lent
    "caid": ("fr-FR-RemyMultilingualNeural", "+34%", "+8Hz"),   # le caïd au sabre violet (c03) : ado moqueur
    "cheffe": ("fr-FR-DeniseNeural", "+10%", "-2Hz"),   # la cheffe d'équipe brune (c04) : sèche, sérieuse
    "tueur": ("fr-FR-HenriNeural", "-20%", "-32Hz"),   # le tueur au smiley rouge (c04) : grave, lent, inquiétant
    # « La lanterne noire » (a21, 15/12/2026) : Côme (ado moqueur), la directrice (sèche), la Nuit (grave, lente)
    "come": ("fr-FR-RemyMultilingualNeural", "+34%", "+8Hz"),
    "directrice": ("fr-FR-DeniseNeural", "+10%", "-2Hz"),
    "nuit": ("fr-FR-HenriNeural", "-22%", "-38Hz"),
    "orbe": ("fr-FR-HenriNeural", "-18%", "-30Hz"),   # « La flamme blanche » (a22, 16/12/2026) : la voix dans l'orbe, grave et lente
    "directeur": ("fr-FR-HenriNeural", "+0%", "-12Hz"),   # le directeur (c06) : posé, mielleux
}
PAUSE = 0.08                 # silence entre deux lignes (en plus de la pause demandée)


def lire(chemin, vitesse=1.0):
    """Lit un fichier audio en mono 48 kHz ; `vitesse` ≠ 1 l'accélère sans changer la hauteur (atempo)."""
    filtre = ["-af", f"atempo={vitesse:.4f}"] if abs(vitesse - 1) > 1e-3 else []
    r = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(chemin), *filtre, "-ac", "1", "-ar", str(SR),
                        "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


EFFETS = {  # effets optionnels de `voix_commune` : chaîne de filtres ffmpeg appliquée après le décalage de hauteur
    "orbe": "highpass=f=70,lowpass=f=5200,equalizer=f=180:t=q:w=1:g=3,aecho=0.8:0.55:70|150|260:0.30|0.20|0.12,volume=0.9",
    # a22 v10 (16/12/2026, « on ne l'entend pas bien ») : écho discret et court, présence vers 2-4 kHz, aigus gardés
    # v19 (22/12/2026) : voix d'un haut-parleur de hall, sobre (passe-bande doux, léger creux de bas-médium, très court écho de pièce), jamais de décalage de hauteur
    "haut_parleur": "highpass=f=180,lowpass=f=6200,equalizer=f=320:t=q:w=1:g=-2,equalizer=f=2600:t=q:w=1:g=2.5,aecho=0.9:0.6:38|71:0.14|0.07",
    "orbe2": "highpass=f=75,lowpass=f=9000,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=3000:t=q:w=1.1:g=4,"
             "aecho=0.9:0.7:35|85:0.16|0.08",
}


def sonie(x):
    """Sonie approchée (dB, pondération K de la norme BS.1770, blocs de 400 ms au-dessus de -50 dB) : sert à caler le niveau
    d'un locuteur sur un autre (`niveau_db` de voix_commune)."""
    from scipy.signal import lfilter
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    y = lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y)
    n = int(0.4 * SR); h = n // 4
    b = np.array([np.mean(y[i:i + n] ** 2) for i in range(0, max(1, len(y) - n), h)]) + 1e-12
    b = b[10 * np.log10(b) > -50] if np.any(10 * np.log10(b) > -50) else b
    return float(10 * np.log10(np.mean(b)))


def decaler(x, demi_tons=0.0, effet=None):
    """Décale la hauteur de `demi_tons` sans changer le débit (ni les bornes de mots) : asetrate + aresample + atempo
    (ffmpeg n'a pas `rubberband` ici) ; les formants suivent, ce qui reste naturel pour quelques demi-tons.
    `effet` : clé de EFFETS (écho sombre…). Sans décalage ni effet, renvoie `x` tel quel."""
    f = 2 ** (demi_tons / 12)
    chaine = []
    if abs(demi_tons) > 1e-6:
        chaine += [f"asetrate={SR * f:.2f}", f"aresample={SR}", f"atempo={1 / f:.6f}"]
    if effet:
        chaine.append(EFFETS[effet])
    if not chaine:
        return x
    pad = np.concatenate([x, np.zeros(int(0.6 * SR) if effet else 0, np.float32)])  # place pour la queue d'écho
    r = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", ",".join(chaine), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       input=pad.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


async def synthese(texte, voix, debit, hauteur, sortie):
    c = edge_tts.Communicate(texte, voix, rate=debit, pitch=hauteur, boundary="WordBoundary")
    audio, mots = b"", []
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            mots.append([ch["text"], ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7])
    sortie.write_bytes(audio)
    sortie.with_suffix(".json").write_text(json.dumps(mots, ensure_ascii=False))


def voix_ligne(cache, qui, texte, vitesse=1.0):
    voix, debit, hauteur = VOIX[qui]
    cle = hashlib.sha1(f"{voix}|{debit}|{hauteur}|{texte}".encode()).hexdigest()[:16]
    mp3 = cache / f"{cle}.mp3"
    if not mp3.exists() or not mp3.with_suffix(".json").exists():
        for essai in range(3):
            try:
                asyncio.run(synthese(texte, voix, debit, hauteur, mp3)); break
            except Exception as e:  # coupure réseau : on réessaie
                print("  nouvel essai", essai + 1, e)
    return lire(mp3, vitesse), [(w, s / vitesse, e / vitesse) for w, s, e in json.loads(mp3.with_suffix(".json").read_text())]


def main(dossier):
    d = Path(dossier)
    sc = json.load(open(d / "script.json"))
    lignes = [(l[0], l[1], l[2] if len(l) > 2 else 0.0) for l in sc["lignes"]]
    # Émotion par réplique (18/12/2026) : 4ᵉ élément optionnel d'une ligne, {"emotion": "chuchote"} (ou la chaîne seule) → voix « nina:chuchote »
    # (référence `voix/nina/emotions/chuchote.wav`, réglages de `nina`) ; le locuteur reste `nina` (bouche, niveau, vitesse inchangés).
    emo = {(l[0], l[1].strip()): (l[3].get("emotion") if isinstance(l[3], dict) else l[3]) for l in sc["lignes"] if len(l) > 3 and l[3] and (l[3].get("emotion") if isinstance(l[3], dict) else l[3])}
    # Silence dans une réplique (22/12/2026, v19) : 4ᵉ élément {"silence": {"apres": "puis…", "duree": 0.5}} = vrai silence d'au moins `duree` s juste après ce mot
    sil = {(l[0], l[1].strip()): l[3]["silence"] for l in sc["lignes"] if len(l) > 3 and isinstance(l[3], dict) and l[3].get("silence")}
    # Vitesse d'une seule réplique (22/12/2026, v17/v20) : 4ᵉ élément {"vitesse": 0.9} (voix commune seulement), remplace la vitesse du locuteur
    lent = {(l[0], l[1].strip()): float(l[3]["vitesse"]) for l in sc["lignes"] if len(l) > 3 and isinstance(l[3], dict) and l[3].get("vitesse")}
    cache = d / ".voix-edge"; cache.mkdir(exist_ok=True)
    commune = sc.get("voix_commune", {})   # locuteur → voix de outils/voix (ex. {"narr": "sacha"})
    # Valeur = objet {"voix": "sacha", "demi_tons": -5, "effet": "orbe"} : même voix Qwen, hauteur décalée sans changer le débit.
    reglage = {q: (v if isinstance(v, dict) else {"voix": v}) for q, v in commune.items()}
    # Voix dérivée (16/12/2026) : `voix/<nom>/reglages.json` avec `base` (+ `demi_tons`, `effet`) = voix `base` décalée
    # (ex. « come » = Sacha +2) ; les clés écrites dans script.json priment. Même cache que la voix de base.
    for q, r in reglage.items():
        f = RACINE / "voix" / r["voix"] / "reglages.json"
        rg = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
        if rg.get("base"):
            reglage[q] = {**{k: rg[k] for k in ("demi_tons", "effet") if k in rg}, **r, "voix": rg["base"]}
    commune = {q: r["voix"] for q, r in reglage.items()}
    # "prononcer" : {mot écrit: graphie envoyée à la voix commune} quand elle prononce mal un mot (ex. « Violet » dit
    # « violette ») ; les sous-titres gardent le mot écrit (même nombre de mots, remis à leur place).
    pron = sc.get("prononcer", {})
    dire = lambda t: " ".join(pron.get(m.strip(",.;:!?…"), m.strip(",.;:!?…")) + m[len(m.rstrip(",.;:!?…")):] if m.strip(",.;:!?…") in pron else m for m in t.strip().split())
    # "vitesse_commune" (ex. 1.15) : la voix commune est accélérée sans changer la hauteur (atempo), bornes des mots divisées
    # d'autant ; "vitesse_edge" fait de même pour les voix edge-tts (sans refaire la synthèse : le cache reste valable).
    vc, ve = float(sc.get("vitesse_commune", 1.0)), float(sc.get("vitesse_edge", 1.0))
    qwen = {}
    nom_ligne = lambda q, t: commune[q] + (":" + emo[(q, t.strip())] if (q, t.strip()) in emo else "")
    for nom in sorted({nom_ligne(q, t) for q, t, _ in lignes if q in commune}):
        textes = [t for q, t, _ in lignes if q in commune and nom_ligne(q, t) == nom]
        try:
            res = voix_commune_client.generer([dire(t) for t in textes], cache=d / ".voix-max", voix=nom)
        except voix_commune_client.ErreurVoix as e:
            sys.exit(f"ÉCHEC de la voix commune « {nom} » (pas de repli edge-tts) : {e}")
        # "vitesse" dans l'objet d'un locuteur (ex. une voix ElevenLabs déjà rapide) remplace "vitesse_commune" pour lui seul
        for q_, t_ in {(q, t) for q, t, _ in lignes if q in commune and nom_ligne(q, t) == nom}:
            mp3, bornes = res[dire(t_)]
            inv = {v: k for k, v in pron.items()}
            v_ = lent.get((q_, t_.strip()), float(reglage[q_].get("vitesse", vc)))
            qwen[(q_, t_.strip())] = (lire(mp3, v_), [(inv.get(b["text"], b["text"]), b["start"] / v_, b["end"] / v_) for b in bornes])
    morceaux = []
    for qui, texte, pause in lignes:
        x, mots = qwen[(qui, texte.strip())] if qui in commune else voix_ligne(cache, qui, texte, ve)
        if qui in reglage and (reglage[qui].get("demi_tons") or reglage[qui].get("effet")):
            x = decaler(x, float(reglage[qui].get("demi_tons", 0)), reglage[qui].get("effet"))
        if (qui, texte.strip()) in sil:
            cfg = sil[(qui, texte.strip())]
            print("  silence : mots de la ligne", [w for w, _, _ in mots])
            norm = lambda m: m.strip().strip(",.;:!?…").lower()
            k = next(j for j, (w, _, _) in enumerate(mots) if norm(w) == norm(cfg["apres"]))
            fin_k, deb_n = mots[k][2], (mots[k + 1][1] if k + 1 < len(mots) else mots[k][2] + 0.1)
            ajout = max(0.0, float(cfg["duree"]) - max(0.0, deb_n - fin_k))
            coupe = int((fin_k + max(0.0, deb_n - fin_k) / 2) * SR)
            x = np.concatenate([x[:coupe], np.zeros(int(ajout * SR), np.float32), x[coupe:]])
            mots = [(w, s_ + (ajout if j > k else 0), e_ + (ajout if j > k else 0)) for j, (w, s_, e_) in enumerate(mots)]
        idx = np.where(np.abs(x) > 0.01)[0]
        a = max(0, idx[0] - int(0.02 * SR)) if len(idx) else 0
        b = min(len(x), idx[-1] + int(0.05 * SR)) if len(idx) else len(x)
        decal = a / SR
        morceaux.append((qui, x[a:b], [(w, max(0, s - decal), max(0, e - decal)) for w, s, e in mots], pause))
    # voix commune au même niveau que les voix edge-tts (un seul gain pour toutes ses lignes : sa dynamique reste)
    rms = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))) if np.any(np.abs(x) > 0.02) else 0.0
    ed = [rms(x) for q, x, _, _ in morceaux if q not in commune]
    co = [rms(x) for q, x, _, _ in morceaux if q in commune]
    # "niveau_db" dans l'objet d'un locuteur (ex. l'Orbe : 1) : sa sonie est calée sur celle du narrateur (`"ref"`, « narr » par
    # défaut) + niveau_db, avant le gain commun ; sert aux voix décalées ou filtrées qui paraissent plus faibles.
    for qui, r in reglage.items():
        if "niveau_db" in r:
            ref = r.get("ref", "narr")
            lr = np.median([sonie(x) for q, x, _, _ in morceaux if q == ref])
            lq = np.median([sonie(x) for q, x, _, _ in morceaux if q == qui])
            gq = 10 ** ((lr + float(r["niveau_db"]) - lq) / 20)
            if r.get("par_ligne"):   # 18/12/2026 : chaque réplique de ce locuteur est calée sur la sonie médiane du narrateur (pas un gain fixe)
                morceaux = [(q, x * 10 ** ((lr + float(r["niveau_db"]) - sonie(x)) / 20) if q == qui else x, m, p) for q, x, m, p in morceaux]
            else:
                morceaux = [(q, x * gq if q == qui else x, m, p) for q, x, m, p in morceaux]
            print(f"niveau de « {qui} » : {lr + float(r['niveau_db']) - lq:+.1f} dB (sonie {ref} {r['niveau_db']:+} dB)")
    if ed and co:
        g = float(np.median(ed) / max(1e-6, np.median(co)))
        morceaux = [(q, x * g if q in commune else x, m, p) for q, x, m, p in morceaux]
        print(f"gain de la voix commune : {20 * np.log10(g):+.1f} dB")
    duree = 0.25 + sum(len(x) / SR + PAUSE + p for _, x, _, p in morceaux) + 0.5
    n = int(duree * SR)
    pistes, t, mots_out, lignes_out = {}, 0.25, [], []
    for i, (qui, x, mots, pause) in enumerate(morceaux):
        pistes.setdefault(qui, np.zeros(n))
        a = int(t * SR); pistes[qui][a:a + len(x)] += x[: n - a]
        for (w, s, e) in mots:
            mots_out.append({"mot": w, "debut": round(t + s, 3), "fin": round(t + e, 3), "ligne": i, "qui": qui})
        lignes_out.append({"ligne": i, "qui": qui, "texte": lignes[i][1], "debut": round(t, 3), "fin": round(t + len(x) / SR, 3)})
        t += len(x) / SR + PAUSE + pause
    duree = round(t + 0.5, 3); n = int(duree * SR)
    mix = sum(p[:n] for p in pistes.values())
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
    wavfile.write(d / "voix.wav", SR, (mix * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(d / "voix.wav"), "-b:a", "192k", str(d / "voice.mp3")], check=True)
    bouche = {"duree": duree}
    for qui, x in pistes.items():
        x = x[:n]; e = []
        for k in range(int(duree * 30)):
            c = int(k / 30 * SR); w = x[max(0, c - 800): c + 800]
            e.append(float(np.sqrt(np.mean(w ** 2))) if len(w) else 0.0)
        e = np.array(e); e = e / (e.max() + 1e-9)
        bouche[qui] = "".join(str(min(9, int(v * 9.99))) for v in e)   # un chiffre 0-9 par image
    json.dump(bouche, open(d / "bouche.json", "w"))
    json.dump({"duree": duree, "mots": mots_out}, open(d / "mots.json", "w"), ensure_ascii=False, indent=0)
    json.dump(lignes_out, open(d / "lignes.json", "w"), ensure_ascii=False, indent=1)
    json.dump([{"word": m["mot"], "start": m["debut"], "end": m["fin"]} for m in mots_out], open(d / "words.json", "w"), ensure_ascii=False)
    print(d.name, f"durée {duree:.1f} s,", len(mots_out), "mots,", f"{len(mots_out) / duree:.2f} mots/s")
    for l in lignes_out:
        print(f"  {l['ligne']:2d} {l['debut']:6.2f}-{l['fin']:6.2f} {l['qui']:5} {l['texte']}")


if __name__ == "__main__":
    for dossier in sys.argv[1:]:
        main(dossier)
