"""Assemble charte.html en y insérant les SVG de svg/ (balises {{nom}}).

python3 build_charte.py
"""
import re
from pathlib import Path

ICI = Path(__file__).parent


def svg(nom, classe="", label=None):
    s = (ICI / "svg" / f"{nom}.svg").read_text(encoding="utf-8")
    s = s.replace('xmlns="http://www.w3.org/2000/svg" ', "")
    attrs = f' class="{classe}"' if classe else ""
    attrs += f' role="img" aria-label="{label}"' if label else ' aria-hidden="true"'
    return s.replace("<svg ", f"<svg{attrs} ", 1)


gabarit = (ICI / "charte.gabarit.html").read_text(encoding="utf-8")


def remplace(m):
    nom, classe, label = (m.group(1).split("|") + ["", ""])[:3]
    return svg(nom, classe, label or None)


html = re.sub(r"\{\{([^}]+)\}\}", remplace, gabarit)
(ICI / "charte.html").write_text(html, encoding="utf-8")
print("charte.html :", len(html) // 1024, "Ko")
