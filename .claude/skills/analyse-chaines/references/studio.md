# Relever la rétention dans TikTok Studio (par Chrome)

Méthode vérifiée le 21/12/2026 sur les 6 vidéos de ville-absurde (@flagrantdelire).

TikTok Studio ne montre que le compte TikTok connecté dans le Chrome relié à Claude. Les comptes suivis sont dans `outils/suivi/comptes.json` (`@flagrantdelire` publie ville-absurde, `@foumaisvrai1` publie anime-cube). Si la page affiche un autre compte, ou une page de connexion, demande à Sacha de changer de compte. Ne te connecte jamais toi-même et ne tape aucun mot de passe. C'est une lecture seule : on ne clique sur rien qui modifie quoi que ce soit.

## Méthode (3 appels)

1. Charge les outils Chrome en un seul appel (`tabs_context_mcp`, `navigate`, `javascript_tool`, `computer`, `tabs_close_mcp`), crée ton groupe d'onglets (`tabs_context_mcp` avec `createIfEmpty`), puis ouvre la page d'analyse d'une vidéo du bon compte : `https://www.tiktok.com/tiktokstudio/analytics/<video_id>` (le `video_id` est la fin de `publication.lien` dans `meta.json`). Une capture réduite (`scale` 0.5) confirme le compte, en haut à droite.
2. Dans cette page, définis les deux fonctions de relevé (`javascript_tool`) :

```js
window.__ins = async (types) => {
  const u = `/aweme/v2/data/insight/?locale=en&aid=1988&priority_region=FR&region=FR&tz_name=Europe%2FParis&app_name=tiktok_creator_center&app_language=en&device_platform=web_pc&channel=tiktok_web&tz_offset=3600&type_requests=${encodeURIComponent(JSON.stringify(types))}`;
  return (await fetch(u, {credentials: "include"})).json();
};
window.__releve = async (id) => {
  const T = ["video_info","video_retention_rate_realtime","video_finish_rate_realtime","video_per_duration_realtime",
             "video_traffic_source_percent_realtime","video_new_follower_realtime","video_viewer_follower_percent_realtime"];
  const r = await window.__ins(T.map(t => ({insigh_type: t, aweme_id: id})));
  const v = k => r[k]?.value?.value ?? r[k]?.value;
  const st = (r.video_info || {}).statistics || {};
  const src = {}; for (const s of (v("video_traffic_source_percent_realtime") || [])) src[s.key] = Math.round(s.value * 1000) / 10;
  const ret = (r.video_retention_rate_realtime?.value?.list || []).map(p => Math.round(p.value * 1000) / 10);
  const pct = x => x == null ? null : Math.round(x * 1000) / 10;
  return JSON.stringify({video_id: id, vues: st.play_count, likes: st.digg_count, commentaires: st.comment_count,
    partages: st.share_count, enregistrements: st.collect_count, duree_s: (r.video_info?.video?.duration || 0) / 1000,
    temps_moyen_s: v("video_per_duration_realtime"), vu_en_entier_pct: pct(v("video_finish_rate_realtime")),
    nouveaux_abonnes: r.realtime_new_followers?.value?.value ?? null,
    spectateurs_abonnes_pct: v("video_viewer_follower_percent_realtime"),
    sources_pct: src, retention_pct_par_s: ret.join(",")});
};
"ok"
```

3. Relève les vidéos voulues en un appel, puis enregistre le résultat :

```js
const out = []; for (const i of ["<id1>", "<id2>"]) out.push(await window.__releve(i)); out
```

Copie le tableau de chaînes JSON renvoyé dans un fichier du scratchpad (une liste d'objets), puis `python3 <skill>/scripts/studio.py ajouter < fichier.json` : la chaîne et l'épisode sont retrouvés par le lien de publication. Ferme ensuite l'onglet.

Ce que donne un relevé : vues, likes, commentaires, partages, enregistrements, durée, temps moyen de visionnage, % vu en entier, nouveaux abonnés gagnés par la vidéo, sources du trafic en % (`For You`, `Personal Profile`, `Search`, `Follow`, `Others`…) et la rétention **seconde par seconde** (% encore là à 0 s, 1 s, 2 s…).

## Pièges

- **L'outil Chrome coupe toute chaîne renvoyée à 1 000 caractères** et bloque les sorties qui contiennent des cookies ou des adresses avec paramètres : ne renvoie jamais la réponse brute de l'API, seulement le relevé compact de `__releve` (une chaîne par vidéo, ~700 caractères pour 100 s). Une vidéo de plus de ~180 s peut dépasser : la relever seule et couper `retention_pct_par_s` en deux si besoin.
- Les fonctions disparaissent si la page est rechargée ou quitte Studio : les redéfinir.
- L'API ne répond qu'aux vidéos du compte connecté (sinon champs vides) : relever compte par compte.
- `video_new_follower_realtime` répond sous la clé `realtime_new_followers` (pas sous son propre nom).
- Une vidéo de moins de 24 h peut ne pas encore avoir de courbe ; refaire le relevé le lendemain.
- Autres types connus (non utilisés pour l'instant, à essayer si besoin) : `video_retention_rate_diagnosis`, `video_finish_rate_history_7d`, `video_new_followers_history_7d` (abonnés gagnés par jour), `video_viewer_new_viewer_percent`, `video_like_distribution_realtime`. Pour en trouver d'autres : chercher les chaînes `"video_…"` dans les scripts `creator-center-web` chargés par la page.
