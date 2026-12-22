#!/bin/bash
# Compare toutes les expressions (outils/expressions.py) d'une version à leur référence alignée (comparer.py) : planches/comparer-vN.jpg + journal.
# usage : bash outils/comparer_tout.sh vN
cd "$(dirname "$0")/.." || exit 1
R=../..; PY=$R/outils/python/.venv-qwen-tts/bin/python; V=$1
NOMS=$($PY -I -c "import sys; sys.path.insert(0, 'outils'); import expressions as X; print(' '.join(X.EXPRESSIONS))")
ARGS=(); for n in $NOMS; do ARGS+=(ref/j1/alignees-chaine/$n.png briques/visage/$V/$n.png); done
$PY -I $R/.claude/skills/copier-style/scripts/comparer.py -o planches/comparer-$V.jpg "${ARGS[@]}" --petit 0.25 \
  --journal planches/journal.csv --nom visage-$V --titres "$(echo $NOMS | tr ' ' '|')"
