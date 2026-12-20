"""Planches de contrôle de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026).

Rendus d'abord (entrée réduite src/index-a50.tsx, --concurrency=1) :
  ../../node_modules/.bin/remotion render src/index-a50.tsx FicheDoomsdayP1 out/t4/doomsday-p1/fiche --sequence --image-format=jpeg --concurrency=1
  ../../node_modules/.bin/remotion render src/index-a50.tsx TestDoomsdayP1 out/t4/doomsday-p1/vues --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_doomsday_p1.py [fiche|vues|tout]
  fiche → out/t4/doomsday-p1/fiche.jpg (une ligne par personnage : 4 angles en pied, 4 têtes, 3 gros plans)
          + fiche-gros-plans.jpg (extras : pilosité et masques de très près, casque qui se lève, poses, effets portés)
  vues  → out/t4/doomsday-p1/effets-decors.jpg (vues 9:16 des effets et décors, nommées)
"""
import glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/doomsday-p1")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
FOND = (24, 25, 30)
QUOI = sys.argv[1] if len(sys.argv) > 1 else "tout"


def images(d):
    return sorted(glob.glob(os.path.join(d, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def src(f):
    return open(os.path.join(ICI, "src/t4", f), encoding="utf-8").read()


def noms_extras():
    s = src("FicheDoomsdayP1.tsx").split("const EXTRAS")[1].split("export const NOMS_EXTRAS")[0]
    out = []
    gp = re.search(r'\(\[(\["tony".*?)\] as \[string, TenueDD\]\[\]\)', s, re.S)
    for n in re.findall(r'\["([a-z-]+)", ', gp.group(1)):
        out += [f"gp-{n}-{l}" for l in (0, 35, 75)]
    rest = s[gp.end():]
    for m in re.finditer(r'\{nom: "([a-z0-9-]+)"|\.\.\.\[([0-9., ]+)\]\.map\(\(k\) => \(\{nom: `([a-z-]+)-\$\{k\}`', rest):
        if m.group(1): out.append(m.group(1))
        else: out += [f"{m.group(3)}-{k.strip()}" for k in m.group(2).split(",")]
    return out


def fiche():
    im = images(os.path.join(OUT, "fiche"))
    troupe = re.findall(r'\["([^"]+)", "([^"]+)", ', src("TroupeDoomsdayP1.ts").split("TROUPE_DOOMSDAY_P1")[1])
    NOMS = [("Milo", "étalon")] + troupe
    NP = len(NOMS); I_TETES, I_EXPR, I_EXTRA = NP * 4, NP * 8, NP * 11
    ex = noms_extras()
    assert len(im) >= I_EXTRA + len(ex), f"rendu incomplet : {len(im)} images, attendu {I_EXTRA + len(ex)}"
    H, PW, LAB = 360, 246, 300
    W = LAB + 4 * PW + H + 3 * H + 20
    S = Image.new("RGB", (W, 80 + NP * H + 20), FOND); d = ImageDraw.Draw(S)
    d.text((20, 18), "« Doomsday » partie 1 — distribution (20/12/2026) : en pied · têtes · gros plans", font=police, fill=(240, 236, 228))
    for p, (nom, info) in enumerate(NOMS):
        y = 80 + p * H
        d.text((14, y + 140), nom, font=police, fill=(245, 240, 230)); d.text((14, y + 186), info, font=petite, fill=(190, 186, 200))
        x = LAB
        for a in range(4):
            S.paste(Image.open(im[p * 4 + a]).crop((170, 0, 910, 1080)).resize((PW, H)), (x, y)); x += PW
        for a in range(4):
            S.paste(Image.open(im[I_TETES + p * 4 + a]).resize((H // 2, H // 2)), (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
        x += H + 10
        for e in range(3):
            S.paste(Image.open(im[I_EXPR + p * 3 + e]).resize((H, H)), (x, y)); x += H
    S.save(os.path.join(OUT, "fiche.jpg"), quality=86)
    # extras
    C, T = 6, 420
    S = Image.new("RGB", (C * T, 70 + ((len(ex) + C - 1) // C) * (T + 40)), FOND); d = ImageDraw.Draw(S)
    d.text((20, 16), "Gros plans (pilosité, masques), casque qui se lève, poses et effets portés", font=police, fill=(240, 236, 228))
    for i, n in enumerate(ex):
        x, y = (i % C) * T, 70 + (i // C) * (T + 40)
        S.paste(Image.open(im[I_EXTRA + i]).resize((T, T)), (x, y)); d.text((x + 8, y + T + 6), n, font=petite, fill=(220, 216, 228))
    S.save(os.path.join(OUT, "fiche-gros-plans.jpg"), quality=86)
    print("fiche.jpg, fiche-gros-plans.jpg")


def vues():
    im = images(os.path.join(OUT, "vues"))
    noms = re.findall(r'\{nom: "([a-z0-9-]+)", lieu', src("TestDoomsdayP1.tsx"))
    C, w, h = 6, 360, 640
    S = Image.new("RGB", (C * w, 70 + ((len(im) + C - 1) // C) * (h + 40)), FOND); d = ImageDraw.Draw(S)
    d.text((20, 16), "« Doomsday » partie 1 — effets et décors (vues 9:16)", font=police, fill=(240, 236, 228))
    for i, p in enumerate(im):
        x, y = (i % C) * w, 70 + (i // C) * (h + 40)
        S.paste(Image.open(p).resize((w, h)), (x, y)); d.text((x + 8, y + h + 6), noms[i] if i < len(noms) else str(i), font=petite, fill=(220, 216, 228))
    S.save(os.path.join(OUT, "effets-decors.jpg"), quality=86)
    print("effets-decors.jpg")


if QUOI in ("fiche", "tout"): fiche()
if QUOI in ("vues", "tout") and os.path.isdir(os.path.join(OUT, "vues")): vues()


def retours():
    """Planche avant / après des retours de Sacha du 20/12 (fiche-avant-retours/, vues-avant-retours/ = avant ; fiche/, vues/ = après)
    → out/t4/doomsday-p1/retours-avant-apres.jpg. Références : scratchpad refs/ (Wikipédia : Human Torch, Web of Spider-Man 129)."""
    REF = os.environ.get("REFS", "")
    av, ap = images(os.path.join(OUT, "fiche-avant-retours")), images(os.path.join(OUT, "fiche"))
    va, vp = images(os.path.join(OUT, "vues-avant-retours")), images(os.path.join(OUT, "vues"))
    old = ["Milo", "Captain America", "Doctor Strange", "Black Panther", "Wolverine", "Mr Fantastique", "Femme invisible", "La Torche", "La Torche (feu)", "La Chose", "Spider-Man", "Spider-Man (déchiré)", "Fatalis", "Fatalis démasqué", "Thor"]
    new = ["Milo"] + [n for n, _ in re.findall(r'\["([^"]+)", "([^"]+)", ', src("TroupeDoomsdayP1.ts").split("TROUPE_DOOMSDAY_P1")[1])]
    C, CW = 300, 300
    tete = lambda lst, noms, nom, a: Image.open(lst[4 * len(noms) + noms.index(nom) * 4 + a]).crop((140, 60, 940, 860)).resize((C, C))
    ref_torche = os.path.join(REF, "Human_Torch_Johnny_Storm.png"); ref_spidey = os.path.join(REF, "Web_of_Spider-Man_Vol_1_129-1.png")
    def refimg(p, box=None, h=C):
        if not p or not os.path.exists(p): return None
        i = Image.open(p).convert("RGB")
        if box: i = i.crop(box)
        return i.resize((int(i.width * h / i.height), h))
    lignes = []
    for nom, label, ref in [("Wolverine", "Wolverine — plus de noir sur les joues", None), ("Captain America", "Captain — bord du casque bleu", None), ("Black Panther", "Black Panther — inchangé (contrôle)", None),
                            ("Spider-Man", "Spider-Man — verres en goutte", refimg(ref_spidey, (55, 72, 150, 167))), ("Spider-Man (déchiré)", "Spider-Man déchiré", refimg(ref_spidey, (55, 72, 150, 167))),
                            ("Fatalis", "Fatalis — une seule capuche", None), ("Fatalis démasqué", "Tony — cheveux sous la capuche", None), ("La Torche (feu)", "La Torche (studio)", refimg(ref_torche))]:
        lignes.append((label, [tete(av, old, nom, a) for a in range(3)], [tete(ap, new, nom, a) for a in range(3)], ref, C))
    vue = lambda lst, i: Image.open(lst[i]).resize((CW, int(CW * 16 / 9)))
    nv = len(vp)
    lignes.append(("La Torche en scène (orange)", [vue(va, 16), Image.open(av[165 + 38]).resize((CW, CW))], [vue(vp, nv - 6 + a) for a in range(3)], refimg(ref_torche, None, int(CW * 16 / 9)), int(CW * 16 / 9)))
    lignes.append(("La Torche en scène (verte)", [Image.open(av[165 + 39]).resize((CW, CW))], [vue(vp, nv - 3 + a) for a in range(3)], None, int(CW * 16 / 9)))
    LAB = 330; W = LAB + 3 * CW + 40 + 3 * CW + 40 + 420
    H = 90 + sum(h + 30 for *_, h in lignes)
    S = Image.new("RGB", (W, H), FOND); d = ImageDraw.Draw(S)
    d.text((20, 18), "Doomsday p1 — retours de Sacha (20/12) : AVANT (3 angles) | APRÈS (3 angles) | référence", font=police, fill=(240, 236, 228))
    y = 90
    for label, avant, apres, ref, h in lignes:
        d.text((12, y + h // 2 - 20), label, font=petite, fill=(240, 236, 228))
        x = LAB
        for im in avant: S.paste(im, (x, y)); x += CW
        x = LAB + 3 * CW + 40; d.line((x - 20, y, x - 20, y + h), fill=(120, 120, 130), width=3)
        for im in apres: S.paste(im, (x, y)); x += CW
        if ref is not None: S.paste(ref, (LAB + 6 * CW + 80, y))
        y += h + 30
    S.save(os.path.join(OUT, "retours-avant-apres.jpg"), quality=85)
    print("retours-avant-apres.jpg")


if QUOI == "retours": retours()
