"""Export de la version chaîne v4 en calques séparés, pour composer visage + bouche à chaque image dans t4.

Pour chaque personnage et expression, dans <dest>/<perso>/<expr>/ (PNG transparents 1024 × 1024, même gabarit) :
  visage.png              visage sans bouche, yeux ouverts (sourcils, yeux, joues, marques, larmes…)
  cligne1.png             visage sans bouche, paupières à mi-course
  cligne2.png             visage sans bouche, yeux fermés
  bouche-repos.png        bouche au repos de l'expression (celle du dessin validé)
  bouche-fermee.png, bouche-entrouverte.png, bouche-a.png, bouche-o.png, bouche-e.png   bouches qui parlent
  complet.png             visage + bouche au repos (contrôle, équivalent des PNG v4 d'avant)
+ <dest>/index.json et la planche essais/style-toro/planche-v4.jpg. SVG en calques : visages-chaine/v4/<perso>/<expr>.svg.
usage : export_v4.py [dest]   (défaut : essais/style-roblox/public/visages-toro/v5)
"""
import os, sys, json
from concurrent.futures import ThreadPoolExecutor
os.environ['VARIANTE'] = 'v4'
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import visages as V
from PIL import Image, ImageDraw, ImageFont

RAC = V.RAC
DEST = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(RAC, '..', 'style-roblox', 'public', 'visages-toro', 'v5'))
NOMS = {'toro': 'Dorian', 'mia': 'Romy', 'jade': 'Inès'}
FORMES = ['fermee', 'entrouverte', 'a', 'o', 'e']
TETES = {'toro': (127, 897, 880), 'mia': (100, 924, 935), 'jade': (114, 910, 915)}   # x0, x1, menton (cf. GABARIT de TroupeToro)


def rendu(svg, png):
    d = os.path.dirname(png); os.makedirs(d, exist_ok=True)
    tmp = png + '.svg'
    open(tmp, 'w').write(svg)
    import subprocess
    subprocess.run(['rsvg-convert', '-w', str(V.G), '-h', str(V.G), tmp, '-o', png], check=True)
    os.remove(tmp)


def taches():
    t = []
    for p, D in V.P.PERSOS.items():
        t.append((V.svg_visage(p, next(iter(D['expressions'])), peau_visible=True, partie='bouche', bouche=[]),
                  os.path.join(RAC, 'visages-chaine', 'v4', p, '_tete.png')))
        for e, E in D['expressions'].items():
            o = os.path.join(DEST, p, e)
            os.makedirs(os.path.join(RAC, 'visages-chaine', 'v4', p), exist_ok=True)
            open(os.path.join(RAC, 'visages-chaine', 'v4', p, f'{e}.svg'), 'w').write(V.svg_visage(p, e))
            t.append((V.svg_visage(p, e, partie='sans_bouche'), os.path.join(o, 'visage.png')))
            t.append((V.svg_visage(p, e, partie='sans_bouche', cligne=1), os.path.join(o, 'cligne1.png')))
            t.append((V.svg_visage(p, e, partie='sans_bouche', cligne=2), os.path.join(o, 'cligne2.png')))
            t.append((V.svg_visage(p, e, partie='bouche'), os.path.join(o, 'bouche-repos.png')))
            t.append((V.svg_visage(p, e), os.path.join(o, 'complet.png')))
            for f in FORMES:
                t.append((V.svg_visage(p, e, partie='bouche', bouche=E['parle'][f]), os.path.join(o, f'bouche-{f}.png')))
    return t


def index():
    ix = {'gabarit': {'taille': V.G, 'yeux': [[312, 440], [712, 440]],
                      'tetes': {p: {'x0': a, 'x1': b, 'menton': c} for p, (a, b, c) in TETES.items()},
                      'note': "PNG transparents au même gabarit 1024 que v1/v4 : composer visage (ou cligne1/cligne2) + une bouche."},
          'formes_bouche': FORMES, 'clignements': ['cligne1', 'cligne2'], 'personnages': {}}
    for p, D in V.P.PERSOS.items():
        ix['personnages'][p] = {'nom': NOMS[p], 'expressions': {
            e: {'humeur': E['humeur'], 'ancre_bouche': list(E['ancre_bouche']),
                'fichiers': ['visage', 'cligne1', 'cligne2', 'bouche-repos'] + [f'bouche-{f}' for f in FORMES] + ['complet']}
            for e, E in D['expressions'].items()}}
    json.dump(ix, open(os.path.join(DEST, 'index.json'), 'w'), ensure_ascii=False, indent=1)


def planche():
    try:
        POL = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 18)
        POL2 = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 14)
    except OSError:
        POL = POL2 = ImageFont.load_default()
    cols = [('repos', 'visage', 'bouche-repos')] + [(f, 'visage', f'bouche-{f}') for f in FORMES] + \
           [('cligne1', 'cligne1', 'bouche-repos'), ('cligne2', 'cligne2', 'bouche-repos')]
    T = 150; BAND = 24; X0, Y0, X1, Y1 = 90, 140, 934, 984
    lignes = [(p, e) for p in V.P.PERSOS for e in V.P.PERSOS[p]['expressions']]
    W = 150 + len(cols) * (T + 4); H = 40 + len(lignes) * (T + BAND)
    sh = Image.new('RGB', (W, H), (34, 34, 38)); d = ImageDraw.Draw(sh)
    for j, (nom, _, _) in enumerate(cols):
        d.text((150 + j * (T + 4) + 4, 12), nom, fill=(235, 235, 235), font=POL)
    tetes = {p: Image.open(os.path.join(RAC, 'visages-chaine', 'v4', p, '_tete.png')).convert('RGBA') for p in V.P.PERSOS}
    for k, (p, e) in enumerate(lignes):
        y = 40 + k * (T + BAND)
        d.text((6, y + BAND + T // 2 - 20), NOMS[p], fill=(255, 214, 90), font=POL)
        d.text((6, y + BAND + T // 2 + 2), e, fill=(235, 235, 235), font=POL2)
        for j, (nom, vis, bo) in enumerate(cols):
            fond = Image.new('RGBA', tetes[p].size, (70, 74, 84, 255))
            im = Image.alpha_composite(fond, tetes[p])
            for f in (vis, bo):
                im = Image.alpha_composite(im, Image.open(os.path.join(DEST, p, e, f + '.png')).convert('RGBA'))
            sh.paste(im.crop((X0, Y0, X1, Y1)).resize((T, T), Image.LANCZOS).convert('RGB'), (150 + j * (T + 4), y + BAND))
    out = os.path.join(RAC, 'planche-v4.jpg')
    sh.save(out, quality=88)
    return out


if __name__ == '__main__':
    t = taches()
    with ThreadPoolExecutor(6) as ex:
        list(ex.map(lambda a: rendu(*a), t))
    index()
    print(len(t), 'rendus ->', DEST)
    print(planche())
