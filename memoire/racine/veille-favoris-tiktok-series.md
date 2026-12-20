---
name: veille-favoris-tiktok-series
description: "01/12/2026 — quand il n'y a plus de séries écrites, s'inspirer des favoris TikTok récents et de la collection Instagram « Ai Creative » de Sacha ; toujours analyser nos vidéos (marché / pas marché) face aux vidéos françaises de ses favoris"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 3c49a9f4-820d-4b66-8716-9a12f9ad12bb
  modified: 2026-12-01T10:11:00.615Z
---

Règle de Sacha (01/12/2026) : dès qu'il n'y a plus de séries prêtes, regarder ses **favoris TikTok** (compte `@flagrantdelire`, onglet Favoris, lu dans Chrome) **et sa collection Instagram « Ai Creative »** (`instagram.com/sacha_moricet/saved/ai-creative/18128825884595894/` ; stats par `/api/v1/media/<id>/info/` depuis la page, id = shortcode en base 64 ; Instagram bloque après ~150 requêtes) pour créer de nouvelles séries. Et à chaque fois, **analyser ce qui a marché ou pas dans nos vidéos** (`stats_tiktok.py`), en le comparant aux **vidéos françaises** de ses favoris (mikorobloxx, tikcast_fr, silowblox, storyenblocs, motion.flashbackk…) : comprendre pourquoi elles marchent et pas nous.

**Why:** les favoris de Sacha contiennent souvent des vidéos françaises du même format ; c'est la comparaison la plus directe.
**How to apply:** seulement les favoris récents ([[veille-recente-seulement]]) ; outils `docs/veille/outils/fetch_videos.py` (stats publiques) et `analyse_videos.py` (transcription, coupes, planches ; une vidéo muette le fait planter) ; yt-dlp TikTok avec `-f 'download/b*'` sinon le son manque. On ne reprend que la règle de départ d'une référence, jamais l'intrigue. Voir [[rythme-series]].
