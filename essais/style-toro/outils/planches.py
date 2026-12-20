"""Planches de contrôle de l'essai.

planche-visages.jpg : une ligne par personnage et par expression,
    référence recadrée | notre visage sur la tête | superposition à 50 % (décalque sur la référence).
planche-calques.jpg : l'œil de base de chaque personnage, calque par calque (seul, puis empilé).
usage : planches.py
"""
import os, sys, subprocess
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.normpath(os.path.join(ICI, '..'))
sys.path.insert(0, ICI)
import persos as P
import visages as V

try:
    POL = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 22)
    POL2 = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 17)
except OSError:
    POL = POL2 = ImageFont.load_default()

FOND = (34, 34, 38)


def sur_fond(im, c=(128, 128, 128)):
    im = im.convert('RGBA')
    return Image.alpha_composite(Image.new('RGBA', im.size, c + (255,)), im).convert('RGB')


def planche_visages():
    C = 330; BAND = 34; TITRE = 60
    lignes = [(p, e) for p in P.PERSOS for e in P.PERSOS[p]['expressions']]
    W = 3 * C + 4 * 8; H = TITRE + len(lignes) * (C + BAND)
    sh = Image.new('RGB', (W, H), FOND); d = ImageDraw.Draw(sh)
    for i, t in enumerate(('référence recadrée', 'notre visage sur la tête', 'superposition 50 %')):
        d.text((8 + i * (C + 8) + 8, 20), t, fill=(235, 235, 235), font=POL)
    for k, (p, e) in enumerate(lignes):
        E = P.PERSOS[p]['expressions'][e]
        y = TITRE + k * (C + BAND)
        d.text((10, y + 6), f'{p} — {e}', fill=(255, 214, 90), font=POL)
        refp = os.path.join(RAC, 'ref', 'visages', (E.get('ref') or f'{p}-{e}-01') + '.png')
        ims = [Image.open(refp).convert('RGB'),
               sur_fond(Image.open(os.path.join(RAC, 'visages', p, f'{e}-tete.png')), (70, 74, 84)),
               Image.open(os.path.join(RAC, 'visages', p, f'{e}-calque50.png')).convert('RGB')]
        for j, im in enumerate(ims):
            sh.paste(im.resize((C, C), Image.LANCZOS), (8 + j * (C + 8), y + BAND))
    out = os.path.join(RAC, 'planche-visages.jpg')
    sh.save(out, quality=88)
    return out


CADRES = {'toro': (150, 360, 470, 520), 'mia': (120, 240, 460, 580), 'jade': (170, 340, 470, 510)}
COUCHES = ['blanc', 'iris', 'pupille', 'reflets', 'trait_bas', 'masse_cils_haut', 'pli_paupiere']


def svg_couches(p, visibles, reference=False):
    """SVG de l'œil gauche de base (expression vide) avec seulement certains calques."""
    D = P.PERSOS[p]
    lay, d_clip, clip = V.oeil(D['oeil'], {}, 'g')
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{V.G}" height="{V.G}" viewBox="0 0 {V.G} {V.G}">',
             f'<defs><clipPath id="{clip}"><path d="{d_clip}"/></clipPath></defs>']
    if reference:
        parts.append(D['tete'][0])
    for nom in COUCHES:
        if nom in visibles:
            cp = f' clip-path="url(#{clip})"' if nom in ('iris', 'pupille', 'reflets') else ''
            parts.append(f'<g{cp}>' + ''.join(lay[nom]) + '</g>')
    parts.append('</svg>')
    return '\n'.join(parts)


def rendre_png(txt, chemin):
    tmp = chemin + '.svg'
    open(tmp, 'w').write(txt)
    subprocess.run(['rsvg-convert', '-w', str(V.G), '-h', str(V.G), tmp, '-o', chemin], check=True)
    os.remove(tmp)


def damier(w, h, t=12):
    im = Image.new('RGB', (w, h), (236, 236, 236)); d = ImageDraw.Draw(im)
    for y in range(0, h, t):
        for x in range(0, w, t):
            if (x // t + y // t) % 2: d.rectangle([x, y, x + t - 1, y + t - 1], fill=(214, 214, 214))
    return im


def planche_calques():
    tmpd = os.path.join(RAC, 'visages', '.calques'); os.makedirs(tmpd, exist_ok=True)
    CW = 230; BAND = 30; TITRE = 50
    cols = COUCHES + ['empilé', 'empilé sur peau']
    W = len(cols) * (CW + 6) + 6
    rows = []
    for p in P.PERSOS:
        x0, y0, x1, y1 = CADRES[p]
        ch = int(CW * (y1 - y0) / (x1 - x0))
        cells = []
        for j, nom in enumerate(cols):
            if nom == 'empilé':
                vis, ref = COUCHES, False
            elif nom == 'empilé sur peau':
                vis, ref = COUCHES, True
            else:
                vis, ref = [nom], False
            f = os.path.join(tmpd, f'{p}-{j}.png')
            rendre_png(svg_couches(p, vis, ref), f)
            im = Image.open(f).convert('RGBA').crop((x0, y0, x1, y1)).resize((CW, ch), Image.LANCZOS)
            bg = damier(CW, ch).convert('RGBA')
            cells.append(Image.alpha_composite(bg, im).convert('RGB'))
        rows.append((p, ch, cells))
    H = TITRE + sum(ch + BAND + 10 for _, ch, _ in rows)
    sh = Image.new('RGB', (W, H), FOND); d = ImageDraw.Draw(sh)
    d.text((8, 14), "Œil de base de chaque personnage, calque par calque (œil gauche ; le droit est son miroir)",
           fill=(235, 235, 235), font=POL)
    y = TITRE
    for p, ch, cells in rows:
        for j, (nom, c) in enumerate(zip(cols, cells)):
            x = 6 + j * (CW + 6)
            d.text((x + 2, y + 6), f'{p} · {nom}' if j == 0 else nom, fill=(255, 214, 90), font=POL2)
            sh.paste(c, (x, y + BAND))
        y += ch + BAND + 10
    out = os.path.join(RAC, 'planche-calques.jpg')
    sh.save(out, quality=90)
    for f in os.listdir(tmpd): os.remove(os.path.join(tmpd, f))
    os.rmdir(tmpd)
    return out


def planche_chaine():
    """Une ligne par expression : étude (copie) | version chaîne, toutes deux sur la tête."""
    import persos_chaine as PC
    C = 400; BAND = 34; TITRE = 60
    lignes = [(p, e) for p in PC.PERSOS for e in PC.PERSOS[p]['expressions']]
    W = 2 * C + 3 * 8; H = TITRE + len(lignes) * (C + BAND)
    sh = Image.new('RGB', (W, H), FOND); d = ImageDraw.Draw(sh)
    for i, t in enumerate(('étude (copie)', 'version chaîne')):
        d.text((8 + i * (C + 8) + 8, 20), t, fill=(235, 235, 235), font=POL)
    for k, (p, e) in enumerate(lignes):
        y = TITRE + k * (C + BAND)
        d.text((10, y + 6), f'{p} — {e}', fill=(255, 214, 90), font=POL)
        for j, dos in enumerate(('visages', 'visages-chaine')):
            im = sur_fond(Image.open(os.path.join(RAC, dos, p, f'{e}-tete.png')), (70, 74, 84))
            sh.paste(im.resize((C, C), Image.LANCZOS), (8 + j * (C + 8), y + BAND))
    out = os.path.join(RAC, 'planche-visages-chaine.jpg')
    sh.save(out, quality=88)
    return out


if __name__ == '__main__':
    if sys.argv[1:] == ['chaine']:
        print(planche_chaine())
    else:
        print(planche_visages())
        print(planche_calques())
