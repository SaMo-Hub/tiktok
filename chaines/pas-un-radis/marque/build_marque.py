"""Fabrique l'identité de Pas un Radis : SVG du radis (vues, expressions, poses),
logos vectorisés depuis Bricolage Grotesque, et la charte HTML qui les assemble.

Lancer depuis chaines/pas-un-radis/marque :
  uv run -q --with fonttools --with uharfbuzz python build_marque.py
Les PNG sont rendus ensuite par export_png.sh (Chrome sans tête).
"""
import io
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ICI = Path(__file__).parent
SVG = ICI / "svg"
SVG.mkdir(exist_ok=True)

# ---------------------------------------------------------------- palette
ENCRE, RADIS, RADIS_F, RADIS_P = "#1D1E3A", "#FF3D7F", "#D92A66", "#B8174F"
FANE, FANE_P, PAPIER, BTC, NUIT, GRIS = "#12A150", "#0D7A3C", "#EEF2EC", "#F7931A", "#14152E", "#5B5F7A"
BOUCHE, LANGUE, LARME = "#4A1530", "#FF8FAB", "#8FD3FF"

# ---------------------------------------------------------------- radis : pièces
CORPS = "M100 74 C152 74 178 108 173 148 C168 188 132 206 108 226 L100 242 L92 226 C68 206 32 188 27 148 C22 108 48 74 100 74Z"
FANES = [
    "M100 80 C88 56 72 38 56 18 C84 20 100 44 106 76Z",
    "M102 78 C104 48 112 24 134 8 C140 34 126 60 110 80Z",
    "M108 82 C126 66 150 58 176 64 C162 82 136 90 112 86Z",
]
TACHES = '<g fill="%s"><circle cx="58" cy="172" r="3"/><circle cx="70" cy="188" r="2.4"/><circle cx="146" cy="178" r="3"/><circle cx="136" cy="196" r="2.2"/></g>' % RADIS_F


def contour(paths, dx=-6, dy=-4, w=5):
    d = "".join(f'<path d="{p}"/>' for p in paths)
    return (f'<g transform="translate({dx} {dy})" fill="none" stroke="{ENCRE}" stroke-width="{w}" '
            f'stroke-linejoin="round" stroke-linecap="round">{d}</g>')


def fanes(rot=0):
    g = "".join(f'<path d="{p}"/>' for p in FANES)
    t = f' transform="rotate({rot} 104 82)"' if rot else ""
    return f'<g{t}><g fill="{FANE}">{g}</g>{contour(FANES)}</g>'


def corps():
    return f'<path d="{CORPS}" fill="{RADIS}"/>{TACHES}{contour([CORPS])}'


def bras(d, main, doigt=None):
    """Bras « tuyau » : encre puis rose, main ronde au bout ; doigt = (x1,y1,x2,y2) optionnel."""
    s = (f'<path d="{d}" fill="none" stroke="{ENCRE}" stroke-width="17" stroke-linecap="round"/>'
         f'<path d="{d}" fill="none" stroke="{RADIS}" stroke-width="9" stroke-linecap="round"/>')
    if doigt:
        x1, y1, x2, y2 = doigt
        s += (f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{ENCRE}" stroke-width="12" stroke-linecap="round"/>'
              f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{RADIS}" stroke-width="5" stroke-linecap="round"/>')
    cx, cy = main
    return s + f'<circle cx="{cx}" cy="{cy}" r="12" fill="{RADIS}" stroke="{ENCRE}" stroke-width="4.5"/>'


BRAS_BAS = bras("M36 156 Q20 184 30 208", (30, 208)) + bras("M164 156 Q180 184 170 208", (170, 208))


def jambes(dx=0):
    return (f'<g stroke="{ENCRE}" stroke-width="9" stroke-linecap="round" fill="none">'
            f'<path d="M{86+dx} 212 Q{84+dx} 236 {80+dx} 252"/><path d="M{114+dx} 212 Q{116+dx} 236 {120+dx} 252"/></g>'
            f'<ellipse cx="{72+dx}" cy="256" rx="15" ry="8.5" fill="{ENCRE}"/><ellipse cx="{128+dx}" cy="256" rx="15" ry="8.5" fill="{ENCRE}"/>'
            f'<ellipse cx="{67+dx}" cy="253" rx="5" ry="2.4" fill="{PAPIER}" opacity=".7"/><ellipse cx="{123+dx}" cy="253" rx="5" ry="2.4" fill="{PAPIER}" opacity=".7"/>')


# ---------------------------------------------------------------- visages
def oeil(cx, cy, rx=17, ry=14, px=0, py=2, pr=6.5):
    return (f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#fff" stroke="{ENCRE}" stroke-width="4.5"/>'
            f'<circle cx="{cx+px}" cy="{cy+py}" r="{pr}" fill="{ENCRE}"/>')


def trait(d, w=5):
    return f'<path d="{d}" fill="none" stroke="{ENCRE}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def paupiere(d):
    return f'<path d="{d}" fill="{RADIS}" stroke="{ENCRE}" stroke-width="4.5" stroke-linejoin="round"/>'


VISAGES = {
    "neutre": oeil(76, 136) + oeil(122, 136) + trait("M60 112 Q74 106 88 110") + trait("M112 110 Q126 106 140 112")
              + trait("M86 170 Q100 180 114 170", 5.5),
    "sceptique": oeil(76, 136, px=9, py=5) + oeil(122, 136, px=9, py=5)
                 + paupiere("M58 134 Q76 118 94 134Z") + paupiere("M104 132 Q122 116 140 132Z")
                 + trait("M104 110 Q122 98 142 108") + trait("M84 174 Q104 180 126 166", 5.5),
    "malin": trait("M60 138 Q76 128 92 138", 5.5) + oeil(122, 134, ry=15, px=-4)
             + trait("M104 110 Q122 98 142 108") + trait("M58 116 Q74 112 90 118")
             + f'<path d="M74 166 Q102 196 134 160 Q104 172 74 166Z" fill="{BOUCHE}" stroke="{ENCRE}" stroke-width="5" stroke-linejoin="round"/>',
    "panique": oeil(76, 132, 21, 21, 0, 2, 5.5) + oeil(124, 132, 21, 21, 0, 2, 5.5)
               + trait("M56 100 Q70 90 88 98") + trait("M112 98 Q130 90 144 100")
               + f'<ellipse cx="100" cy="182" rx="19" ry="24" fill="{BOUCHE}" stroke="{ENCRE}" stroke-width="4.5"/>'
               + f'<path d="M88 196 Q100 186 112 196 Q100 204 88 196Z" fill="{LANGUE}"/>'
               + f'<path d="M170 116 q8 14 0 20 q-8 -6 0 -20Z M30 168 q7 12 0 18 q-7 -6 0 -18Z" fill="{LARME}" stroke="{ENCRE}" stroke-width="3"/>',
    "choque": oeil(76, 134, 22, 22, 0, 0, 4) + oeil(124, 134, 22, 22, 0, 0, 4)
              + trait("M54 98 Q70 84 90 94") + trait("M110 94 Q130 84 146 98")
              + f'<ellipse cx="100" cy="180" rx="9" ry="12" fill="{BOUCHE}" stroke="{ENCRE}" stroke-width="4.5"/>',
    "ravi": trait("M60 140 Q76 122 92 140", 5.5) + trait("M108 140 Q124 122 140 140", 5.5)
            + f'<ellipse cx="56" cy="160" rx="11" ry="7" fill="{LANGUE}"/><ellipse cx="144" cy="160" rx="11" ry="7" fill="{LANGUE}"/>'
            + f'<path d="M76 160 Q100 202 124 160Z" fill="{BOUCHE}" stroke="{ENCRE}" stroke-width="5" stroke-linejoin="round"/>'
            + f'<path d="M88 180 Q100 172 112 180 Q106 190 100 190 Q94 190 88 180Z" fill="{LANGUE}"/>',
    "triste": oeil(76, 138, px=0, py=6) + oeil(122, 138, px=0, py=6)
              + trait("M60 118 Q74 114 88 106") + trait("M112 106 Q126 114 140 118")
              + trait("M86 182 Q100 170 114 182", 5.5)
              + f'<path d="M64 156 q7 12 0 18 q-7 -6 0 -18Z" fill="{LARME}" stroke="{ENCRE}" stroke-width="3"/>',
    "colere": oeil(76, 140, ry=12, px=4) + oeil(122, 140, ry=12, px=-4)
              + trait("M56 112 L92 126", 6) + trait("M108 126 L144 112", 6)
              + f'<rect x="80" y="166" width="40" height="18" rx="6" fill="#fff" stroke="{ENCRE}" stroke-width="4.5"/>'
              + trait("M93 166 V184 M107 166 V184", 3.5),
}
NOMS_VISAGES = {"neutre": "Neutre", "sceptique": "Sceptique (signature)", "malin": "Malin", "panique": "Paniqué",
                "choque": "Choqué", "ravi": "Ravi", "triste": "Triste", "colere": "En colère"}


def radis(visage="neutre", bras_derriere=BRAS_BAS, bras_devant="", avec_jambes=True, derriere="", devant="", rot_fanes=0):
    return (derriere + bras_derriere + (jambes() if avec_jambes else "") + fanes(rot_fanes) + corps()
            + VISAGES[visage] + bras_devant + devant)


# ---------------------------------------------------------------- vues
def trois_quarts():
    yeux = (f'<ellipse cx="94" cy="136" rx="12" ry="14" fill="#fff" stroke="{ENCRE}" stroke-width="4.5"/><circle cx="99" cy="138" r="5.5" fill="{ENCRE}"/>'
            f'<ellipse cx="136" cy="136" rx="16" ry="14" fill="#fff" stroke="{ENCRE}" stroke-width="4.5"/><circle cx="142" cy="138" r="6.5" fill="{ENCRE}"/>')
    visage = yeux + trait("M82 112 Q92 108 102 112") + trait("M124 110 Q138 106 150 112") + trait("M106 170 Q122 180 136 168", 5.5)
    return (bras("M44 156 Q30 186 40 208", (40, 208)) + jambes(6) + fanes(-10) + corps() + visage
            + bras("M170 158 Q186 186 176 210", (176, 210)))


def dos():
    plus = f'<g fill="{RADIS_F}"><circle cx="84" cy="130" r="3"/><circle cx="118" cy="150" r="2.6"/><circle cx="96" cy="196" r="2.4"/></g>'
    return BRAS_BAS + jambes() + corps() + plus + fanes(4)


# ---------------------------------------------------------------- poses
PORTEFEUILLE = (f'<g transform="rotate(-4 100 190)"><path d="M64 172 L100 178 L100 214 L64 208Z" fill="#6B4A3A" stroke="{ENCRE}" stroke-width="5" stroke-linejoin="round"/>'
                f'<path d="M136 172 L100 178 L100 214 L136 208Z" fill="#83604D" stroke="{ENCRE}" stroke-width="5" stroke-linejoin="round"/>'
                f'<path d="M70 180 L96 184" stroke="#C9A58F" stroke-width="3"/></g>')
MITE = (f'<g transform="translate(168 86) rotate(-12)"><ellipse cx="-10" cy="0" rx="12" ry="8" fill="{PAPIER}" stroke="{ENCRE}" stroke-width="3.5" transform="rotate(-25 -10 0)"/>'
        f'<ellipse cx="10" cy="0" rx="12" ry="8" fill="{PAPIER}" stroke="{ENCRE}" stroke-width="3.5" transform="rotate(25 10 0)"/>'
        f'<ellipse cx="0" cy="2" rx="4" ry="9" fill="{GRIS}" stroke="{ENCRE}" stroke-width="3"/></g>'
        f'<path d="M112 172 q30 -30 50 -74" fill="none" stroke="{ENCRE}" stroke-width="2.5" stroke-dasharray="4 6" stroke-linecap="round"/>')

POSES = {
    "debout": ("Debout", radis("neutre")),
    "explique": ("Explique", radis("malin", bras("M36 156 Q20 184 30 208", (30, 208))
                                          + bras("M164 150 Q198 124 190 84", (190, 84), (190, 72, 190, 52)))),
    "panique": ("Panique", radis("panique", "", bras("M36 150 Q10 112 44 88", (48, 88)) + bras("M164 150 Q190 112 156 88", (152, 88)))),
    "bras-croises": ("Je te l’avais dit", radis("sceptique", "",
                    bras("M34 172 Q78 222 136 200", (136, 200)) + bras("M166 172 Q122 224 64 204", (64, 204)))),
    "fauche": ("Fauché", radis("triste", "", bras("M38 158 Q40 196 66 192", (66, 192)) + bras("M162 158 Q160 196 134 192", (134, 192)),
                               devant=PORTEFEUILLE + MITE)),
}

VB_RADIS = "-14 0 228 270"   # cadre commun : bras, fanes et chaussures compris


def svg_doc(inner, vb=VB_RADIS, titre="Pas un Radis"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><title>{titre}</title>{inner}</svg>'


# ---------------------------------------------------------------- police → contours
FONTE = TTFont(ICI / "polices" / "BricolageGrotesque.ttf")
INST = instantiateVariableFont(FONTE, {"wght": 800, "opsz": 96, "wdth": 100})
_b = io.BytesIO()
INST.save(_b)
_FACE = hb.Face(hb.Blob(_b.getvalue()))
HBF = hb.Font(_FACE)
UPEM = _FACE.upem
GLYPHS = INST.getGlyphSet()
ORDRE = INST.getGlyphOrder()


def texte(s, taille, x0=0.0, y0=0.0, approche=-0.025):
    """Renvoie (d, largeur, positions des glyphes, bornes) du texte s, ligne de base en y0."""
    buf = hb.Buffer()
    buf.add_str(s)
    buf.guess_segment_properties()
    hb.shape(HBF, buf, {"kern": True, "liga": True})
    k = taille / UPEM
    x = 0.0
    morceaux, positions = [], []
    xmin = ymin = 1e9
    xmax = ymax = -1e9
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        nom = ORDRE[info.codepoint]
        t = (k, 0, 0, -k, x0 + x * k, y0)
        pen = SVGPathPen(GLYPHS)
        GLYPHS[nom].draw(TransformPen(pen, t))
        morceaux.append(pen.getCommands())
        bp = BoundsPen(GLYPHS)
        GLYPHS[nom].draw(TransformPen(bp, t))
        if bp.bounds:
            a, b, c, d = bp.bounds
            xmin, ymin, xmax, ymax = min(xmin, a), min(ymin, b), max(xmax, c), max(ymax, d)
            positions.append((nom, a, b, c, d))
        else:
            positions.append((nom, None, None, None, None))
        x += pos.x_advance + approche * UPEM
    return " ".join(morceaux), (x - approche * UPEM) * k, positions, (xmin, ymin, xmax, ymax)


def mini_radis(cx, cy, r):
    """Petit radis qui sert de point sur le i (r = rayon du corps)."""
    s = r / 20
    return (f'<g transform="translate({cx} {cy}) scale({s})">'
            f'<path d="M-2 -16 C-8 -30 -16 -36 -26 -40 C-14 -44 -4 -32 2 -18Z" fill="{FANE}"/>'
            f'<path d="M2 -16 C6 -32 16 -40 28 -42 C24 -28 12 -20 4 -16Z" fill="{FANE}"/>'
            f'<path d="M0 -20 C14 -20 22 -10 21 2 C20 12 10 18 3 24 L0 30 L-3 24 C-10 18 -20 12 -21 2 C-22 -10 -14 -20 0 -20Z" fill="{RADIS}"/>'
            f'<g transform="translate(-2.4 -1.6)" fill="none" stroke="{ENCRE}" stroke-width="3.2" stroke-linejoin="round">'
            f'<path d="M0 -20 C14 -20 22 -10 21 2 C20 12 10 18 3 24 L0 30 L-3 24 C-10 18 -20 12 -21 2 C-22 -10 -14 -20 0 -20Z"/>'
            f'<path d="M-2 -16 C-8 -30 -16 -36 -26 -40 C-14 -44 -4 -32 2 -18"/><path d="M2 -16 C6 -32 16 -40 28 -42 C24 -28 12 -20 4 -16"/></g></g>')


def mot_marque(s, taille, x0, y0, fond="clair"):
    """Le mot-symbole : lettres pleines + double rose décalé ; le point du « i » devient un radis."""
    s2 = s.replace("i", "ı")
    d, larg, pos, bornes = texte(s2, taille, x0, y0)
    dx, dy = taille * 0.045, taille * 0.035
    plein = ENCRE if fond == "clair" else PAPIER
    rose = RADIS
    out = f'<path d="{d}" fill="{rose}" transform="translate({dx:.1f} {dy:.1f})"/><path d="{d}" fill="{plein}"/>'
    for nom, a, b, c, e in pos:
        if nom == "dotlessi" and a is not None:
            cx = (a + c) / 2
            out += mini_radis(cx + 1, b - taille * 0.17, taille * 0.12)
    return out, larg, bornes


def logo_ligne(fond="clair"):
    t = 200
    inner, larg, (x0, y0, x1, y1) = mot_marque("Pas un Radis", t, 0, 0, fond)
    haut = y0 - t * 0.42
    return inner, (x0 - 10, haut, x1 - x0 + 30, (y1 + t * 0.06) - haut)


def logo_empile(fond="clair"):
    t1, t2 = 120, 230
    a, l1, b1 = mot_marque("Pas un", t1, 0, 0, fond)
    b, l2, b2 = mot_marque("Radis", t2, 0, t2 * 0.86, fond)
    haut = b1[1] - 20
    bas = b2[3] + t2 * 0.06
    return a + b, (-10, haut, max(b1[2], b2[2]) + 30, bas - haut)


def symbole():
    """Le radis sceptique seul (sans bras ni jambes) : avatar, favicon, filigrane."""
    return radis("sceptique", "", avec_jambes=False)


def ecrire(nom, contenu):
    (SVG / nom).write_text(contenu, encoding="utf-8")


def vb(t):
    return " ".join(f"{v:.1f}" for v in t)


# ---------------------------------------------------------------- écriture des fichiers
for k in VISAGES:
    ecrire(f"radis-{k}.svg", svg_doc(radis(k), titre=f"Radis {NOMS_VISAGES[k]}"))
for k, (nom, inner) in POSES.items():
    ecrire(f"pose-{k}.svg", svg_doc(inner, titre=f"Radis : {nom}"))
ecrire("vue-face.svg", svg_doc(radis("neutre"), titre="Radis de face"))
ecrire("vue-trois-quarts.svg", svg_doc(trois_quarts(), titre="Radis de trois quarts"))
ecrire("vue-dos.svg", svg_doc(dos(), titre="Radis de dos"))
ecrire("symbole.svg", svg_doc(symbole(), "16 0 168 250", "Pas un Radis, symbole"))

li, lvb = logo_ligne("clair")
ecrire("logo-ligne.svg", svg_doc(li, vb(lvb), "Pas un Radis"))
ls, svb = logo_ligne("sombre")
ecrire("logo-ligne-sombre.svg", svg_doc(ls, vb(svb), "Pas un Radis"))
ei, evb = logo_empile("clair")
ecrire("logo-empile.svg", svg_doc(ei, vb(evb), "Pas un Radis"))
es, esvb = logo_empile("sombre")
ecrire("logo-empile-sombre.svg", svg_doc(es, vb(esvb), "Pas un Radis"))

# Avatar : symbole sur pastille papier (YouTube découpe en rond)
avatar = (f'<rect width="800" height="800" fill="{PAPIER}"/>'
          f'<g transform="translate(400 430) scale(2.55) translate(-100 -150)">{symbole()}</g>')
ecrire("avatar.svg", svg_doc(avatar, "0 0 800 800", "Pas un Radis, avatar"))
avatar_rose = (f'<rect width="800" height="800" fill="{NUIT}"/>'
               f'<g transform="translate(400 430) scale(2.55) translate(-100 -150)">{symbole()}</g>')
ecrire("avatar-nuit.svg", svg_doc(avatar_rose, "0 0 800 800", "Pas un Radis, avatar nuit"))

print("SVG écrits :", len(list(SVG.glob("*.svg"))))
