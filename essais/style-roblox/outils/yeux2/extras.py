"""Bouches, sourcils, larmes, goutte de sueur, joues roses et traits de choc en vectoriel (16/12/2026), pour Figma.

Mêmes formes et mêmes couleurs que le code (`bouche()`, `sourcil()`, `goutte5()`, rougeurs, ombre de `VisageAnime.ts`) :
trait fin #5b3f44, fond de bouche #4a1c24, langue #c25a64, dents #fbf6f2, sourcil #1d1416. Coordonnées en px du visage
plat (1800 × 1800, échelle 3 de la tête Figma 600 × 600) : chaque SVG a une taille ÷ 3 (unités de la tête).
Sortie : extras/<nom>.svg (calques nommés). Usage : extras.py
"""
import math, os
from lib import ICI

TRAIT, FOND, LANGUE, DENT, SOURCIL = "#5b3f44", "#4a1c24", "#c25a64", "#fbf6f2", "#1d1416"


def svg(nom, w, h, corps, ox, oy):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w / 3:.1f}" height="{h / 3:.1f}" viewBox="{-ox} {-oy} {w} {h}">'
            f'<g id="{nom}">{corps}</g></svg>')


def courbe(w, f, ep=13, n=30):
    pts = [(-w + 2 * w * i / n, f(i / n)) for i in range(n + 1)]
    d = "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    return f'<path id="trait" d="{d}" fill="none" stroke="{TRAIT}" stroke-width="{ep}" stroke-linecap="round" stroke-linejoin="round"/>'


def ouverte(d, dents=0, langue=True):
    clip = f'<clipPath id="c"><path d="{d}"/></clipPath>'
    c = f'<defs>{clip}</defs><path id="fond de bouche" d="{d}" fill="{FOND}"/>'
    inside = ""
    if langue: inside += f'<ellipse id="langue" cx="0" cy="70" rx="90" ry="46" fill="{LANGUE}"/>'
    if dents: inside += f'<rect id="dents" x="-400" y="-200" width="800" height="{200 + dents}" fill="{DENT}"/>'
    if inside: c += f'<g clip-path="url(#c)">{inside}</g>'
    return c + f'<path id="contour" d="{d}" fill="none" stroke="{TRAIT}" stroke-width="9" stroke-linejoin="round"/>'


def serre_grimace(forme):
    w, h, b = (160, 64, 0) if forme == "grimace" else (120, 40, 10)
    d = f"M{-w} {b}Q0 {-h * 0.55} {w} {b}Q{w + 4} {h * 0.55 + b} 0 {h * 0.6 + b}Q{-w - 4} {h * 0.55 + b} {-w} {b}Z"
    lignes = f'<path d="M{-w} {b + 4}Q0 {b - 8} {w} {b + 4}" fill="none" stroke="#b9a8a8" stroke-width="4"/>'
    for i in range(-3, 4):
        lignes += f'<path d="M{i * w / 4:.1f} {-h}L{i * w / 4 * 1.04:.1f} {h + b}" stroke="#b9a8a8" stroke-width="4"/>'
    return (f'<defs><clipPath id="c"><path d="{d}"/></clipPath></defs><path id="dents" d="{d}" fill="{DENT}"/>'
            f'<g id="separations" clip-path="url(#c)">{lignes}</g><path id="contour" d="{d}" fill="none" stroke="{TRAIT}" stroke-width="9" stroke-linejoin="round"/>')


BOUCHES = {
    "fermee": courbe(115, lambda u: 0, 12),
    "sourire": courbe(150, lambda u: 14 * math.sin(math.pi * u) - 6, 12),
    "triste": courbe(130, lambda u: -14 * math.sin(math.pi * u) + 6, 12),
    "coin": courbe(140, lambda u: 2 if u < 0.55 else 2 - 30 * ((u - 0.55) / 0.45) ** 1.6, 12),
    "tremblante": courbe(120, lambda u: 7 * math.sin(u * math.pi * 5) - 4 * math.sin(math.pi * u), 10),
    "vague": courbe(110, lambda u: 6 * math.sin(u * math.pi * 4), 10),
    "petit o": ouverte("M26 4A26 32 0 1 1 -26 4A26 32 0 1 1 26 4Z", 0, False),
    "entrouverte": ouverte("M-80 0Q0 -12 80 0Q0 26 -80 0Z", 0, False),
    "a": ouverte("M-78 -6Q0 -18 78 -6Q70 74 0 80Q-70 74 -78 -6Z"),
    "o": ouverte("M56 22A56 68 0 1 1 -56 22A56 68 0 1 1 56 22Z"),
    "grand sourire": ouverte("M-105 -16Q0 -4 105 -16Q84 78 0 84Q-84 78 -105 -16Z", 2),
    "rire": ouverte("M-125 -22Q0 -8 125 -22Q102 112 0 120Q-102 112 -125 -22Z", 6),
    "grimace": serre_grimace("grimace"),
    "dents serrees": serre_grimace("dents"),
}


def sourcil(dy, interieur, exterieur, courbe_):
    xi, xo, yi, yo = 150, 720, -64 + dy + interieur, -70 + dy + exterieur
    n, haut, bas = 24, [], []
    for i in range(n + 1):
        u = i / n; x = xi + (xo - xi) * u; y = yi + (yo - yi) * u - courbe_ * math.sin(math.pi * u) - 10 * math.sin(math.pi * u)
        ep = 15 * math.sin(math.pi * min(1, u * 0.85 + 0.08)) ** 0.6
        haut.append((x, y - ep / 2)); bas.append((x, y + ep / 2))
    pts = haut + bas[::-1]
    return f'<path id="sourcil" d="M{"L".join(f"{x:.1f} {y:.1f}" for x, y in pts)}Z" fill="{SOURCIL}"/>'


SOURCILS = {"repos": (-8, -10, 0, 6), "leve": (-38, -36, -10, 10), "fronce": (10, 46, -22, -4), "triste": (-18, -42, 16, 0), "inquiet": (-26, -48, 14, 0)}


def goutte(x, y, r, fond, trait, nom):
    d = (f"M{x} {y - r * 2.1}C{x + r * 0.35} {y - r * 1.2} {x + r} {y - r * 0.4} {x + r} {y + r * 0.15}"
         f"A{r} {r} 0 0 1 {x - r} {y + r * 0.15}C{x - r} {y - r * 0.4} {x - r * 0.35} {y - r * 1.2} {x} {y - r * 2.1}Z")
    return (f'<g id="{nom}"><path id="goutte" d="{d}" fill="{fond}" stroke="{trait}" stroke-width="{max(2.5, r * 0.16):.1f}"/>'
            f'<ellipse id="reflet" cx="{x - r * 0.38:.1f}" cy="{y - r * 0.05:.1f}" rx="{r * 0.2:.1f}" ry="{r * 0.34:.1f}" transform="rotate(17 {x - r * 0.38:.1f} {y - r * 0.05:.1f})" fill="#fff"/></g>')


def main():
    os.makedirs(f"{ICI}/extras", exist_ok=True)
    for nom, c in BOUCHES.items():
        open(f"{ICI}/extras/bouche-{nom.replace(' ', '-')}.svg", "w").write(svg(f"bouche={nom}", 420, 260, c, 210, 110))
    for nom, a in SOURCILS.items():
        open(f"{ICI}/extras/sourcil-{nom}.svg", "w").write(svg(f"sourcil={nom}", 640, 200, sourcil(*a), -120, 175))
    open(f"{ICI}/extras/sueur.svg", "w").write(svg("goutte de sueur", 120, 160, goutte(0, 0, 34, "#bfe6ff", "#4a86c0", "sueur"), 60, 90))
    larme = (goutte(0, 0, 18, "#9fd8ff", "#3f7fb8", "goutte")
             + '<path id="traînée" d="M-9 0Q-16 140 -4 260L8 260Q2 140 9 0Z" fill="rgba(160,215,250,0.7)"/>')
    open(f"{ICI}/extras/larme.svg", "w").write(svg("larme", 120, 320, larme, 60, 50))
    joue = ('<ellipse id="rose" cx="0" cy="0" rx="150" ry="62" fill="#ff788c" fill-opacity="0.42"/>'
            + "".join(f'<path id="hachure" d="M{k - 16} 26L{k + 16} -26" stroke="#dc465f" stroke-opacity="0.75" stroke-width="7" stroke-linecap="round"/>' for k in (-60, 0, 60)))
    open(f"{ICI}/extras/joues.svg", "w").write(svg("joue rose", 320, 140, joue, 160, 70))
    choc = "".join(f'<path id="trait de choc" d="M{x} {330 + (x % 3) * 30}L{x} {560 + (x % 4) * 40}" stroke="#281e64" stroke-opacity="0.55" stroke-width="6" stroke-linecap="round"/>' for x in (560, 640, 720, 800, 1000, 1080, 1160, 1240))
    open(f"{ICI}/extras/traits-de-choc.svg", "w").write(svg("traits de choc", 760, 420, choc, -520, -300))
    gene = "".join(f'<path id="trait de gêne" d="M{330 + k} {k * 0.2:.1f}L{318 + k} {60 + k * 0.2:.1f}" stroke="#783c5a" stroke-opacity="0.8" stroke-width="6" stroke-linecap="round"/>' for k in (0, 34, 68))
    open(f"{ICI}/extras/traits-de-gene.svg", "w").write(svg("traits de gene", 120, 100, gene, -300, 10))
    print(len(os.listdir(f"{ICI}/extras")), "extras")


if __name__ == "__main__":
    main()
