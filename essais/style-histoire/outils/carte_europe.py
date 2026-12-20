"""Projette les contours Natural Earth (domaine public) en tracés SVG pour les cartes.

Sortie : public/geo/europe.json, repère 3840 x 2160 (Mercator), pour zoomer sans perte.
Usage : python3 outils/carte_europe.py
"""
import json, math, os

ICI = os.path.dirname(os.path.abspath(__file__))
GEO = os.path.join(ICI, "..", "public", "geo")
W, H = 3840, 2160
LON0, LON1 = -14.0, 44.0          # emprise : Atlantique -> mer Noire
LAT_C = 44.5                       # centre vertical

def merc_y(lat):
    return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))

S = W / math.radians(LON1 - LON0)
YC = merc_y(LAT_C)

def proj(lon, lat):
    x = (math.radians(lon - LON0)) * S
    y = H / 2 - (merc_y(lat) - YC) * S
    return x, y

def anneaux(geom):
    t = geom["type"]
    if t == "Polygon":
        return geom["coordinates"]
    if t == "MultiPolygon":
        return [r for poly in geom["coordinates"] for r in poly]
    if t == "LineString":
        return [geom["coordinates"]]
    if t == "MultiLineString":
        return geom["coordinates"]
    return []

def chemin(geom, ferme=True, marge=600):
    parts = []
    for r in anneaux(geom):
        pts = [proj(lon, lat) for lon, lat in r]
        if all(x < -marge or x > W + marge or y < -marge or y > H + marge for x, y in pts):
            continue
        # simplification : on saute les points à moins de 1,5 px du précédent
        out, last = [], None
        for x, y in pts:
            if last is None or abs(x - last[0]) + abs(y - last[1]) > 1.5:
                out.append((x, y)); last = (x, y)
        if len(out) < 3:
            continue
        d = "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in out)
        parts.append(d + ("Z" if ferme else ""))
    return "".join(parts)

def lire(nom):
    with open(os.path.join(GEO, nom + ".geojson")) as f:
        return json.load(f)["features"]

res = {"largeur": W, "hauteur": H, "projection": {"lon0": LON0, "lon1": LON1, "lat_c": LAT_C}}
res["terre"] = "".join(chemin(f["geometry"]) for f in lire("ne_50m_land"))
res["lacs"] = "".join(chemin(f["geometry"]) for f in lire("ne_50m_lakes"))
pays = {}
for f in lire("ne_50m_admin_0_countries"):
    iso = f["properties"].get("ISO_A3") or f["properties"].get("ADM0_A3")
    d = chemin(f["geometry"])
    if d:
        pays[iso] = d
res["pays"] = pays
fleuves = {}
for f in lire("ne_50m_rivers_lake_centerlines"):
    nom = f["properties"].get("name") or ""
    if nom in ("Seine", "Loire", "Rhône", "Rhine", "Garonne", "Danube", "Po", "Tiber", "Tevere", "Rhone", "Rhein", "Ebro"):
        d = chemin(f["geometry"], ferme=False)
        if d:
            fleuves[nom] = fleuves.get(nom, "") + d
res["fleuves"] = fleuves
# repères (villes) projetés
res["villes"] = {n: proj(lon, lat) for n, (lon, lat) in {
    "Paris": (2.35, 48.86), "Rome": (12.5, 41.9), "Alésia": (4.5, 47.54),
    "Gergovie": (3.12, 45.71), "Marseille": (5.37, 43.3), "Lutèce": (2.35, 48.86)}.items()}
with open(os.path.join(GEO, "europe.json"), "w") as f:
    json.dump(res, f, ensure_ascii=False)
print("pays:", len(pays), "fleuves:", list(fleuves), "taille:", os.path.getsize(os.path.join(GEO, "europe.json")) // 1024, "Ko")
