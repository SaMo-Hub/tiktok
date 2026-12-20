#!/usr/bin/env python3
"""Régénère bibliotheque/catalogue/index.md depuis les commentaires `/** @brique <famille> — … */`.

Usage : python3 bibliotheque/outils/index_catalogue.py
Chaque export précédé d'un tel commentaire devient une ligne du catalogue, rangée par famille.
Les exports sans commentaire sont listés à part, pour qu'on les documente.
"""
import re
from collections import defaultdict
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
DOC = re.compile(r"/\*\*\s*@brique\s+(\S+)\s*[—-]\s*(.*?)\s*\*/\s*\n\s*export\s+(?:default\s+)?(?:const|function|class|let)\s+(\w+)", re.S)
EXPORT = re.compile(r"^export\s+(?:default\s+)?(?:const|function|class|let)\s+(\w+)", re.M)


def main() -> None:
    familles = defaultdict(list)
    sans_doc = []
    for f in sorted(RACINE.glob("**/*.ts*")):
        if "catalogue" in f.parts or "node_modules" in f.parts:
            continue
        texte = f.read_text(encoding="utf-8")
        rel = f.relative_to(RACINE)
        documentes = set()
        for famille, desc, nom in DOC.findall(texte):
            familles[famille].append((nom, " ".join(desc.split()), rel))
            documentes.add(nom)
        sans_doc += [(n, rel) for n in EXPORT.findall(texte) if n not in documentes]

    lignes = ["# Catalogue de la bibliothèque", "",
              "Généré par `bibliotheque/outils/index_catalogue.py` : ne pas modifier à la main.",
              "Planches d'images : `bibliotheque/catalogue/planches/<famille>.jpg`.", ""]
    total = sum(len(v) for v in familles.values())
    lignes.append(f"{total} briques documentées.\n")
    for famille in sorted(familles):
        lignes.append(f"## {famille}\n")
        for nom, desc, rel in sorted(familles[famille]):
            lignes.append(f"- `{nom}` — {desc} (`{rel}`)")
        lignes.append("")
    if sans_doc:
        lignes.append("## Exports sans commentaire `@brique` (à documenter)\n")
        lignes += [f"- `{n}` (`{rel}`)" for n, rel in sans_doc]
        lignes.append("")
    (RACINE / "catalogue" / "index.md").write_text("\n".join(lignes), encoding="utf-8")
    print(f"{total} briques, {len(sans_doc)} exports sans commentaire -> catalogue/index.md")


if __name__ == "__main__":
    main()
