#!/bin/bash
# Branche la mémoire de Claude Code sur le dossier memoire/ du dépôt.
# À lancer une fois sur chaque machine, après avoir cloné le dépôt :
#   bash outils/memoire/brancher.sh
#
# Claude Code range la mémoire d'un projet dans
#   ~/.claude/projects/<chemin du projet, chaque caractère non alphanumérique remplacé par ->/memory
# Ce script remplace chacun de ces dossiers par un lien vers memoire/<nom> :
#   memoire/racine           -> mémoire des sessions lancées à la racine
#   memoire/chaines-<nom>    -> mémoire des sessions lancées dans chaines/<nom>
# Une mémoire déjà présente sur la machine est fusionnée (aucun fichier du dépôt écrasé ;
# MEMORY.md local ajouté à la fin de celui du dépôt s'il diffère).
set -euo pipefail

DEPOT="$(cd "$(dirname "$0")/../.." && pwd)"
PROJETS="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/projects"
BASE="$(printf '%s' "$DEPOT" | sed 's/[^a-zA-Z0-9]/-/g')"
mkdir -p "$PROJETS"

for dossier in "$DEPOT"/memoire/*/; do
  nom="$(basename "$dossier")"
  if [ "$nom" = "racine" ]; then cle="$BASE"; else cle="$BASE-$nom"; fi
  cible="$PROJETS/$cle/memory"
  mkdir -p "$PROJETS/$cle"

  if [ -L "$cible" ]; then
    echo "déjà branché : $nom"; continue
  fi
  if [ -d "$cible" ]; then
    for f in "$cible"/*; do
      [ -e "$f" ] || continue
      b="$(basename "$f")"
      if [ ! -e "$dossier/$b" ]; then
        mv "$f" "$dossier/$b"
      elif [ "$b" = "MEMORY.md" ] && ! cmp -s "$f" "$dossier/$b"; then
        grep -vxF -f "$dossier/$b" "$f" >> "$dossier/$b" || true
      fi
    done
    mv "$cible" "$cible.avant-depot.$(date +%Y%m%d%H%M%S)"
  fi
  ln -s "${dossier%/}" "$cible"
  echo "branché : $nom -> $cible"
done

# Skills du dépôt à voir depuis toutes les sessions (racine, chaînes, essais) :
# un lien ~/.claude/skills/<nom> -> .claude/skills/<nom> du dépôt.
SKILLS="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills"
mkdir -p "$SKILLS"
for nom in copier-style analyse-chaines; do
  if [ -e "$SKILLS/$nom" ] || [ -L "$SKILLS/$nom" ]; then
    echo "skill déjà présent : $nom"
  else
    ln -s "$DEPOT/.claude/skills/$nom" "$SKILLS/$nom"
    echo "skill branché : $nom"
  fi
done
