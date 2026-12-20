"""Yeux de Sacha : découpe de l'export SVG du composant Figma « Yeux vectoriels » (499:2446) en un SVG par œil.

Entrée : originaux/set-yeux-vectoriels.svg (download_assets du composant, format svg).
Sortie : originaux/oeil-NN.svg (repère local de la variante, 576 × 384, découpe du cadre « Dessin vectoriel » gardée)
et originaux/oeil-NN.json (liste des formes dans l'ordre d'empilement : d, couleur).
Ces fichiers sont la RÉFÉRENCE (copie de lecture) : ils ne sont jamais modifiés.
"""
import json, os, re, sys
import xml.etree.ElementTree as ET

ICI = os.path.dirname(os.path.abspath(__file__))
NS = {"s": "http://www.w3.org/2000/svg"}
ET.register_namespace("", NS["s"])
# position des variantes dans le composant (x, y), relevée par l'API Figma
CELLULES = {"01": (48, 48), "02": (672, 48), "03": (1296, 48), "04": (1920, 48), "05": (2544, 48),
            "06": (48, 480), "07": (672, 480), "08": (1296, 480), "09": (1920, 480), "10": (2544, 480),
            "11": (48, 912), "12": (672, 912), "13": (1296, 912), "14": (1920, 912), "15": (2544, 912),
            "16": (48, 1344), "17": (672, 1344), "18": (1296, 1344), "19": (1920, 1344), "20": (2544, 1344),
            "21": (48, 1776), "23": (1296, 1776), "24": (1920, 1776), "25": (2544, 1776)}


def main(src=f"{ICI}/originaux/set-yeux-vectoriels.svg"):
    raw = open(src, encoding="utf-8").read()
    root = ET.fromstring(raw)
    defs = root.find("s:defs", NS)
    grads = {g.get("id"): g for g in defs if g.tag.endswith("linearGradient") or g.tag.endswith("radialGradient")}
    clips = {c.get("id"): c for c in defs if c.tag.endswith("clipPath")}
    top = root.find("s:g", NS)
    for v in top.findall("s:g", NS):
        m = re.search(r"=(\d\d)$", v.get("id", ""))
        if not m: continue
        nn = m.group(1); ox, oy = CELLULES[nn]
        dessin = v.find("s:g", NS)
        cp = dessin.get("clip-path"); cid = cp[5:-1] if cp else None
        formes = []
        for el in dessin.iter():
            if not el.tag.endswith("path"): continue
            formes.append({"d": el.get("d"), "fill": el.get("fill"), "fr": el.get("fill-rule"), "op": el.get("opacity") or el.get("fill-opacity")})
        used = {f["fill"][5:-1] for f in formes if f["fill"] and f["fill"].startswith("url(")}
        dtxt = "".join(ET.tostring(grads[g], encoding="unicode") for g in used)
        if cid: dtxt += ET.tostring(clips[cid], encoding="unicode")
        corps = "".join(f'<path d="{f["d"]}" fill="{f["fill"]}"' + (f' fill-rule="{f["fr"]}"' if f["fr"] else "") + (f' opacity="{f["op"]}"' if f["op"] else "") + "/>" for f in formes)
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384"><defs>{dtxt}</defs>'
               f'<g transform="translate({-ox} {-oy})"><g clip-path="url(#{cid})">{corps}</g></g></svg>')
        svg = svg.replace("ns0:", "").replace(":ns0", "")
        open(f"{ICI}/originaux/oeil-{nn}.svg", "w").write(svg)
        json.dump({"cellule": [ox, oy], "formes": formes}, open(f"{ICI}/originaux/oeil-{nn}.json", "w"))
        print(nn, len(formes))


if __name__ == "__main__":
    main(*sys.argv[1:])
