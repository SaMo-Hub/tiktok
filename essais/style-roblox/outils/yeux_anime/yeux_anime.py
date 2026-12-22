#!/usr/bin/python3
"""Yeux d'anime dessinés de zéro, en SVG à calques nommés (21/12/2026, demande de Sacha : « les yeux que tu as créés en
essayant de copier ont plein d'erreurs ; crée des yeux avec de belles pupilles dans un style d'animé japonais »).

Un œil = paupière haute (trait épais effilé + aile + cils), paupière basse (trait fin sur la partie externe), blanc,
ombre de la paupière sur le blanc et l'iris, iris (dégradé sombre en haut → clair en bas, stries, anneau, croissant de
lumière en bas, liseré), pupille, reflets (grand ovale en haut à gauche, petit point en bas à droite, étincelle).
Les reflets ne sont pas mis en miroir : la lumière vient du même côté sur les deux yeux.

Usage : /usr/bin/python3 outils/yeux_anime/yeux_anime.py  → out/t4/roi-demon/yeux-anime/ (SVG + PNG + planche.jpg)
"""
import math, os, subprocess
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ICI, "../../out/t4/roi-demon/yeux-anime")
os.makedirs(OUT, exist_ok=True)


# ------------------------------------------------------------------ couleurs
def hx(c):
    c = c.lstrip("#"); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))

def mix(a, b, k):
    a, b = hx(a), hx(b); return "#%02x%02x%02x" % tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))


# ------------------------------------------------------------------ géométrie
def bez(p0, p1, p2, p3, n=48):
    pts = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        pts.append((u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
                    u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]))
    return pts

def chemin(pts, ferme=True):
    s = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return s + (" Z" if ferme else "")

def normales(pts):
    out = []
    for i in range(len(pts)):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1
        out.append((dy / L, -dx / L))          # normale « vers le haut » pour une courbe gauche → droite
    return out


class Style:
    def __init__(self, nom, **k):
        self.nom = nom
        d = dict(W=230, haut=56, coin_in=8, coin_ext=-4, bas=50, trait=20, aile=18, aile_monte=8, cils=2, bas_frac=0.55,
                 bas_trait=4.5, iris=56, iris_dx=0.0, iris_dy=6, pupille=0.40, fente=False, iris_c="#6b55b0",
                 sourcil_y=-78, sourcil_ep=13, sourcil_pente=-4, reflets=3, peau="#f3cfb3", encre="#24161c")
        d.update(k); self.__dict__.update(d)


def oeil(st, cx, cy, cote, uid):
    """cote = +1 : coin externe à droite (œil droit de l'écran) ; -1 : à gauche. Renvoie (defs, groupe)."""
    W = st.W
    X = lambda x: cx + cote * x
    inn, ext = (X(-W / 2), cy + st.coin_in), (X(W / 2), cy + st.coin_ext)
    haut = bez(inn, (X(-W / 2 + W * 0.16), cy - st.haut), (X(W / 2 - W * 0.26), cy - st.haut * 1.02), ext)
    bas = bez(ext, (X(W / 2 - W * 0.24), cy + st.bas), (X(-W / 2 + W * 0.22), cy + st.bas * 0.92), inn)
    contour = haut + bas[1:]
    ink = st.encre
    c = st.iris_c
    fonce, tres = mix(c, "#000000", 0.55), mix(c, "#000000", 0.82)
    clair, eclat = mix(c, "#ffffff", 0.42), mix(c, "#ffffff", 0.72)
    ix, iy, r = X(st.iris_dx * W) if st.iris_dx else cx, cy + st.iris_dy, st.iris
    defs = f'''<clipPath id="clip{uid}"><path d="{chemin(contour)}"/></clipPath>
<clipPath id="clipiris{uid}"><circle cx="{ix:.1f}" cy="{iy:.1f}" r="{r:.1f}"/></clipPath>
<linearGradient id="gi{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{fonce}"/><stop offset="0.38" stop-color="{c}"/>
<stop offset="0.8" stop-color="{clair}"/><stop offset="1" stop-color="{eclat}"/></linearGradient>
<linearGradient id="gb{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e2ee"/><stop offset="0.3" stop-color="#ffffff"/></linearGradient>
<linearGradient id="go{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1830" stop-opacity="0.32"/><stop offset="1" stop-color="#2a1830" stop-opacity="0"/></linearGradient>'''
    g = [f'<g id="{"Œil droit" if cote > 0 else "Œil gauche"}">']
    # --- intérieur découpé par les paupières
    g.append(f'<g id="Intérieur" clip-path="url(#clip{uid})">')
    g.append(f'<path id="Blanc" d="{chemin(contour)}" fill="url(#gb{uid})"/>')
    g.append('<g id="Iris">')
    g.append(f'<circle id="Disque" cx="{ix:.1f}" cy="{iy:.1f}" r="{r:.1f}" fill="url(#gi{uid})"/>')
    stries = []
    for k in range(22):
        a = k / 22 * 2 * math.pi + 0.07
        r0, r1 = r * (0.48 if k % 2 else 0.55), r * (0.9 if k % 3 else 0.82)
        stries.append(f'M{ix + r0 * math.cos(a):.1f},{iy + r0 * math.sin(a):.1f} L{ix + r1 * math.cos(a):.1f},{iy + r1 * math.sin(a):.1f}')
    g.append(f'<path id="Stries" d="{" ".join(stries)}" stroke="{tres}" stroke-width="{r * 0.035:.1f}" stroke-linecap="round" opacity="0.22" fill="none"/>')
    g.append(f'<g id="Croissant" clip-path="url(#clipiris{uid})"><ellipse cx="{ix:.1f}" cy="{iy + r * 0.62:.1f}" rx="{r * 0.78:.1f}" ry="{r * 0.42:.1f}" fill="{eclat}" opacity="0.75"/>'
             f'<ellipse cx="{ix:.1f}" cy="{iy + r * 0.9:.1f}" rx="{r * 0.7:.1f}" ry="{r * 0.28:.1f}" fill="{clair}" opacity="0.6"/></g>')
    g.append(f'<circle id="Anneau" cx="{ix:.1f}" cy="{iy:.1f}" r="{r * 0.6:.1f}" fill="none" stroke="{tres}" stroke-width="{r * 0.05:.1f}" opacity="0.45"/>')
    g.append(f'<circle id="Liseré" cx="{ix:.1f}" cy="{iy:.1f}" r="{r * 0.955:.1f}" fill="none" stroke="{fonce}" stroke-width="{r * 0.075:.1f}"/>')
    g.append('</g>')
    if st.fente:
        g.append(f'<ellipse id="Pupille" cx="{ix:.1f}" cy="{iy:.1f}" rx="{r * 0.13:.1f}" ry="{r * 0.62:.1f}" fill="{tres}"/>')
    else:
        g.append(f'<ellipse id="Pupille" cx="{ix:.1f}" cy="{iy - r * 0.04:.1f}" rx="{r * st.pupille:.1f}" ry="{r * st.pupille * 1.08:.1f}" fill="{mix(c, "#000000", 0.9)}"/>')
    # ombre de la paupière haute (sur le blanc et le haut de l'iris)
    ombre = haut + [(x, y + st.haut * 0.38) for x, y in reversed(haut)]
    g.append(f'<path id="Ombre paupière" d="{chemin(ombre)}" fill="url(#go{uid})"/>')
    # reflets (jamais en miroir)
    rf = [f'<ellipse cx="{ix - r * 0.34:.1f}" cy="{iy - r * 0.32:.1f}" rx="{r * 0.29:.1f}" ry="{r * 0.22:.1f}" transform="rotate(-28 {ix - r * 0.34:.1f} {iy - r * 0.32:.1f})" fill="#ffffff"/>']
    g.append(f'<g id="Reflet grand">{rf[0]}</g>')
    g.append(f'<g id="Reflet petit"><circle cx="{ix + r * 0.36:.1f}" cy="{iy + r * 0.34:.1f}" r="{r * 0.11:.1f}" fill="#ffffff"/></g>')
    if st.reflets >= 3:
        g.append(f'<g id="Étincelle"><circle cx="{ix + r * 0.1:.1f}" cy="{iy - r * 0.5:.1f}" r="{r * 0.055:.1f}" fill="#ffffff" opacity="0.9"/></g>')
    g.append('</g>')
    # --- paupière haute : trait effilé (fin au coin interne, épais à l'externe) + aile
    nh = normales(haut)
    ep = lambda t: st.trait * (0.28 + 0.72 * min(1, t * 1.35) ** 1.2)
    dessus = [(x + nx * ep(i / (len(haut) - 1)), y + ny * ep(i / (len(haut) - 1))) for i, ((x, y), (nx, ny)) in enumerate(zip(haut, nh))]
    pointe = (ext[0] + cote * st.aile, ext[1] - st.aile_monte)
    trait = haut + [pointe] + list(reversed(dessus))
    g.append(f'<path id="Paupière haut" d="{chemin(trait)}" fill="{ink}"/>')
    # cils au coin externe : mèches courbes effilées qui partent du trait
    cils = []
    for k in range(st.cils):
        t = 0.74 + 0.09 * k
        i = int(t * (len(dessus) - 1)); nx, ny = nh[i]
        b1, b2 = dessus[max(0, i - 3)], dessus[min(len(dessus) - 1, i + 1)]
        L = st.trait * (1.7 - 0.35 * k)
        bx, by = (b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2
        tip = (bx + nx * L * 0.55 + cote * L * 1.0, by + ny * L * 0.55 - L * 0.35)
        ctl = (bx + nx * L * 0.6 + cote * L * 0.15, by + ny * L * 0.6)
        bord1 = bez(b1, b1, ctl, tip, 16)
        bord2 = bez(tip, (ctl[0] + cote * L * 0.12, ctl[1] + L * 0.1), b2, b2, 16)
        cils.append(f'<path d="{chemin(bord1 + bord2[1:])}" fill="{ink}"/>')
    if cils:
        g.append(f'<g id="Cils">{"".join(cils)}</g>')
    # --- paupière basse : trait fin sur la partie externe, effilé aux deux bouts
    n = int(len(bas) * st.bas_frac)
    seg = bas[:n]
    nb = normales(seg)
    lo = []
    for i, ((x, y), (nx, ny)) in enumerate(zip(seg, nb)):
        t = i / max(1, n - 1); e = st.bas_trait * math.sin(math.pi * min(1, t * 1.1 + 0.05))
        lo.append((x - nx * e, y - ny * e))
    g.append(f'<path id="Paupière bas" d="{chemin(seg + list(reversed(lo)))}" fill="{mix(ink, st.peau, 0.15)}"/>')
    g.append('</g>')
    # --- sourcil : épais côté nez, effilé vers la tempe, légère courbe
    sx0, sx1 = X(-W * 0.48), X(W * 0.56)
    sy0, sy1 = cy + st.sourcil_y + st.sourcil_pente, cy + st.sourcil_y - st.sourcil_pente
    sb = bez((sx0, sy0), (X(-W * 0.1), sy0 - 14), (X(W * 0.3), sy1 - 12), (sx1, sy1), 30)
    dessus_s = [(x, y - st.sourcil_ep * (1 - 0.65 * (i / 30)) ) for i, (x, y) in enumerate(sb)]
    sourcil = f'<path id="{"Sourcil droit" if cote > 0 else "Sourcil gauche"}" d="{chemin(sb + list(reversed(dessus_s)))}" fill="{ink}"/>'
    return defs, "\n".join(g), sourcil


def visage(st, taille=1000, bouche=True, seul=False):
    """Un visage (tête carrée + deux yeux + sourcils + bouche) ou un œil seul en gros plan (seul=True)."""
    if seul:
        W = st.W * 1.9
        vb = f"{500 - W / 2 - 20:.0f} {480 - st.W * 0.62:.0f} {W + 40:.0f} {st.W * 1.15:.0f}"
        d1, g1, s1 = oeil(st, 500, 480, 1, "s")
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="760" height="{760 * st.W * 1.15 / (W + 40):.0f}"><defs>{d1}</defs><rect id="Peau" x="-500" y="-500" width="2000" height="2000" fill="{st.peau}"/>{g1}{s1}</svg>'
    e = 0.235 * taille
    d1, g1, s1 = oeil(st, 500 + e, 480, 1, "d")
    d2, g2, s2 = oeil(st, 500 - e, 480, -1, "g")
    b = f'<path id="Bouche" d="M455,720 Q500,{732 if bouche else 720} 545,718" stroke="{mix(st.encre, st.peau, 0.35)}" stroke-width="7" fill="none" stroke-linecap="round"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="600" height="600"><defs>{d1}{d2}</defs>'
            f'<rect id="Tête" x="40" y="40" width="920" height="920" rx="190" fill="{st.peau}"/>'
            f'<g id="Rougeurs" opacity="0.35"><ellipse cx="{500 - e:.0f}" cy="600" rx="70" ry="26" fill="#f08a8a"/><ellipse cx="{500 + e:.0f}" cy="600" rx="70" ry="26" fill="#f08a8a"/></g>'
            f'{g2}{s2}{g1}{s1}{b}</svg>')


STYLES = [
    Style("1 · Héros aiguisé (Haru)", W=300, haut=62, coin_in=12, coin_ext=-14, bas=54, trait=26, aile=36, aile_monte=14, cils=0,
          iris=66, iris_dy=12, iris_c="#7458c8", sourcil_y=-92, sourcil_pente=-7, sourcil_ep=20, bas_trait=6),
    Style("2 · Grand et doux (Aiko)", W=290, haut=100, coin_in=8, coin_ext=-8, bas=92, trait=22, aile=22, aile_monte=8, cils=3,
          iris=92, iris_dy=4, pupille=0.34, iris_c="#52b23a", sourcil_y=-136, sourcil_ep=15, sourcil_pente=3, bas_trait=6),
    Style("3 · Calme et bienveillant (Tenzo)", W=272, haut=40, coin_in=2, coin_ext=12, bas=34, trait=18, aile=12, aile_monte=-3, cils=0,
          iris=52, iris_dy=8, iris_c="#d29a2e", sourcil_y=-80, sourcil_ep=22, sourcil_pente=7, peau="#eec7a8", reflets=2, bas_trait=5),
    Style("4 · Shōnen classique (élèves)", W=284, haut=80, coin_in=8, coin_ext=-4, bas=72, trait=22, aile=16, aile_monte=7, cils=2,
          iris=76, iris_dy=6, iris_c="#3f8ae0", sourcil_y=-116, sourcil_ep=17, bas_trait=6),
    Style("5 · Roi Démon (yeux rouges)", W=300, haut=62, coin_in=12, coin_ext=-14, bas=54, trait=26, aile=36, aile_monte=14, cils=0,
          iris=66, iris_dy=12, iris_c="#e8283a", sourcil_y=-92, sourcil_pente=-7, sourcil_ep=20, bas_trait=6),
    Style("6 · Roi Démon (pupille fendue)", W=300, haut=62, coin_in=12, coin_ext=-14, bas=54, trait=26, aile=36, aile_monte=14, cils=0,
          iris=66, iris_dy=12, iris_c="#e8283a", fente=True, sourcil_y=-92, sourcil_pente=-7, sourcil_ep=20, bas_trait=6),
]
COULEURS = [("brun", "#7a4a2a"), ("violet", "#6a52b4"), ("vert", "#4fa83a"), ("bleu", "#3d84d8"), ("ambre", "#c8902e"), ("rouge", "#e02634")]


def rendre(svg, nom):
    p = os.path.join(OUT, nom + ".svg"); open(p, "w").write(svg)
    png = os.path.join(OUT, nom + ".png")
    subprocess.run(["rsvg-convert", "-o", png, p], check=True)
    return Image.open(png).convert("RGB")


if __name__ == "__main__":
    POL = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    f1, f2 = ImageFont.truetype(POL, 40), ImageFont.truetype(POL, 24)
    faces = [rendre(visage(s), f"visage-{i + 1}") for i, s in enumerate(STYLES)]
    gros = [rendre(visage(s, seul=True), f"oeil-{i + 1}") for i, s in enumerate(STYLES)]
    base = STYLES[0]
    teintes = []
    for nom, c in COULEURS:
        s = Style("t", **{k: v for k, v in base.__dict__.items() if k not in ("nom", "iris_c")}, iris_c=c)
        teintes.append((nom, rendre(visage(s, seul=True), f"teinte-{nom}")))
    C = 380
    faces = [f.resize((C, C), Image.LANCZOS) for f in faces]
    gros = [g.resize((C, int(g.height * C / g.width)), Image.LANCZOS) for g in gros]
    tw = 250
    teintes = [(n, t.resize((tw, int(t.height * tw / t.width)), Image.LANCZOS)) for n, t in teintes]
    W = 40 + 6 * (C + 20)
    hg = max(g.height for g in gros); ht = max(t.height for _, t in teintes)
    H = 90 + 40 + C + 30 + hg + 80 + ht + 60
    P = Image.new("RGB", (W, H), (24, 22, 28)); d = ImageDraw.Draw(P)
    d.text((30, 20), "Yeux d'anime dessinés de zéro (vectoriel, calques nommés) — choisis un style par personnage", font=f1, fill=(240, 236, 230))
    y = 90
    for i, s in enumerate(STYLES):
        x = 30 + i * (C + 20)
        d.text((x, y), s.nom, font=f2, fill=(255, 214, 80))
        P.paste(faces[i], (x, y + 36)); P.paste(gros[i], (x, y + 36 + C + 20))
    y2 = y + 36 + C + 20 + hg + 40
    d.text((30, y2), "Style 1 dans six couleurs d'iris", font=f2, fill=(255, 214, 80))
    for j, (n, t) in enumerate(teintes):
        x = 30 + j * (tw + 30)
        P.paste(t, (x, y2 + 36)); d.text((x, y2 + 40 + t.height), n, font=f2, fill=(240, 236, 230))
    P.save(os.path.join(OUT, "planche.jpg"), quality=92)
    print(os.path.join(OUT, "planche.jpg"), P.size)
