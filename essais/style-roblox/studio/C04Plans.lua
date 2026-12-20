-- « Dans mon monde… » épisode 4 (Le Mentaliste, partie 1) : les plans, séparés du moteur (C04.lua) pour pouvoir les
-- corriger sans renvoyer tout le module dans Studio. C04 appelle ce module avec ses aides : require(SS.C04Plans)(E._).
-- Repères : salon S0 (fauteuil face à la télé, vers -Z), bureau B0 (bureaux contre le mur du fond, canapé à gauche,
-- tableau à droite, grand écran de la rousse en B0 + (12, 4.6, -9.1)), scène de crime CR (bureau de la victime en
-- CR + (0, 0, -3), smiley au mur du fond), interrogatoire IT (table en IT + (0, 2.5, -1), suspects assis côté -Z),
-- rue RU (façades côté -Z, voitures sur la chaussée). Lacet 180 = regarde vers +Z, 0 = vers -Z, -90 = vers +X.
return function(_)
local lum, flou, vit, assis, marche, allonge, vue, face, glisse, secousse = _.lum, _.flou, _.vit, _.assis, _.marche, _.allonge, _.vue, _.face, _.glisse, _.secousse
local tete, main, vers, rnd, cylV, tasse, sandwich, smiley, ecran, gyros, dossier, rec = _.tete, _.main, _.vers, _.rnd, _.cylV, _.tasse, _.sandwich, _.smiley, _.ecran, _.gyros, _.dossier, _.rec
local plan, T, somme = _.plan, _.T, _.somme
local BRAS_CROISES, TASSE, BOIT, TEMPE, MONTRE, MAINS_VIDES, MANGE, TAPE = _.BRAS_CROISES, _.TASSE, _.BOIT, _.TEMPE, _.MONTRE, _.MAINS_VIDES, _.MANGE, _.TAPE
local P, Kit, DEC, DECO, A, doux, lerp, k01, regle = _.P, _.Kit, _.DEC, _.DECO, _.A, _.doux, _.lerp, _.k01, _.regle
local V3, C = Vector3.new, Color3.fromRGB
local HE, CH, CHO, RI, RO, S1, S2, S3, FL = "MT_Heros", "MT_Cheffe", "MT_Cho", "MT_Rigsby", "MT_Rousse", "MT_S1", "MT_S2", "MT_S3", "MT_Flic"
local S0, B0, CR, IT, RU = DEC.SALON, DEC.BUREAU, DEC.CRIME, DEC.INTERRO, DEC.RUE
local TELE = DECO.Salon.TeleEcran
local GRAND = DECO.Bureau.GrandDalle
local SMILEY_RUE = RU + V3(-22.5, 4, -11.9)
local TOAST = {RightShoulder = {100, 0, 10}, RightElbow = {25, 0, 0}}

-- ================================================================ ouverture : la rue de nuit, le smiley
local FLIC = RU + V3(-18, 0, -6.5)
-- 1. Dans mon monde, un mystérieux tueur en série fait des victimes depuis des années.
plan(0, function(t, k, d)
	lum("nuit"); flou(20); gyros(t)
	vit(FL, FLIC, 0, t, {yeux = "op_normal", bouche = "op_ligne"})
	return glisse(vue(RU + V3(-30, 5.4, 8), RU + V3(-21, 3.6, -11)), vue(RU + V3(-28, 4.6, 5), RU + V3(-21, 3.6, -11)), k), 56
end)
-- 2. Mais il ne laisse pas que des corps derrière lui.
plan(T(2), function(t, k, d)
	lum("nuit"); flou(5); gyros(t)
	vit(FL, FLIC, lerp(0, 160, doux(k01(d, 0.1, 0.6))), t, {yeux = "op_peur", bouche = "op_o", ouverts = true})
	return vue(RU + V3(-14.6, 4.8, 1.6), RU + V3(-18.6, 3.7, -7.5)), 50
end)
-- 3. Sur chaque scène de crime, il y a le même smiley rouge, peint sur le mur.
plan(T(3), function(t, k, d)
	lum("nuit"); flou(6); gyros(t)
	return glisse(vue(SMILEY_RUE + V3(1.2, 0.4, 9), SMILEY_RUE), vue(SMILEY_RUE + V3(0.4, 0.2, 5.4), SMILEY_RUE), k), 50
end)
-- 4. La police a cherché partout, mais personne ne sait qui il est vraiment.
plan(T(4), function(t, k, d)
	lum("nuit_dedans"); flou(6); game:GetService("Lighting").ExposureCompensation = 0.5
	vit(CH, B0 + V3(16.8, 0, -2.4), -90, t, {a = BRAS_CROISES, yeux = "op_sourcil", bouche = "op_ligne"})
	vit(CHO, B0 + V3(16.8, 0, 6.4), -90, t, {a = BRAS_CROISES, yeux = "op_normal", bouche = "op_ligne"})
	return glisse(vue(B0 + V3(12.2, 5.6, -5.4), B0 + V3(20.5, 5.2, 2.6)), vue(B0 + V3(12.8, 5.5, -4.6), B0 + V3(20.5, 5.3, 2.6)), k), 54
end)
-- 5. Et le pire ?
plan(T(5), function(t, k, d)
	lum("nuit_dedans"); flou(3)
	local s = B0 + V3(21.4, 6.6, 6.2)
	return glisse(vue(s + V3(-4, 0, 0), s), vue(s + V3(-3, 0, 0), s), k), 40
end)
-- 6. Il a toujours l'air de savoir quand la police se rapproche.
plan(T(6), function(t, k, d)
	lum("surveillance"); gyros(t)
	marche(FL, RU + V3(-12, 0, -2), RU + V3(-19, 0, -6.5), k, t, {yeux = "op_normal", bouche = "op_ligne", vite = 0.9, ampl_marche = 18})
	local cf = glisse(vue(RU + V3(-2, 15, 28), RU + V3(-17, 2, -5)), vue(RU + V3(-2, 15, 28), RU + V3(-17.5, 2, -6)), k)
	rec(cf, 44, t)
	return cf, 44
end)

-- ================================================================ le héros, le salon, la télé
local FAUTEUIL = S0 + V3(0, 1.95, 4)
local function heroAssis(t, o)
	o = o or {}
	assis(HE, FAUTEUIL, 0, t, {a = o.a or TASSE, yeux = o.yeux, bouche = o.bouche, rire = o.rire, ouverts = o.ouverts})
	if o.tasse ~= false then tasse("TH", HE) end
end
-- 7. Moi, je ne suis pas un détective comme les autres.
plan(T(7), function(t, k, d)
	lum("salon"); flou(4)
	heroAssis(t, {yeux = "op_malin", bouche = "op_smirk"})
	return face(HE, lerp(3.8, 3.3, doux(k)), 0.4, -1.1, -0.4), 46
end)
-- 8. Je lis dans les gens comme dans un livre ouvert.
plan(T(8), function(t, k, d)
	lum("salon"); flou(2)
	heroAssis(t, {yeux = "op_malin", bouche = "op_sourire"})
	return face(HE, lerp(3.0, 2.5, doux(k)), 0.2, 0, -0.2), 42
end)
-- 9. Je remarque les petits détails que tout le monde ignore, et je sais quand quelqu'un ment rien qu'en le regardant dans les yeux.
plan(T(9), function(t, k, d)
	lum("salon"); flou(1.4)
	heroAssis(t, {a = BOIT, yeux = "op_fermes", bouche = "op_ligne"})
	local m = main(HE).Position
	return vue(m + V3(-1.1, 0.6, -1.4), m + V3(0, 0.3, 0)), 40
end)
plan(17.4, function(t, k, d)
	lum("salon"); flou(2)
	heroAssis(t, {yeux = "op_sourcil", bouche = "op_smirk"})
	return face(HE, lerp(2.9, 2.5, doux(k)), 0.15, 0.2, -0.2), 42
end)
-- 10. Je n'ai pas d'arme, et je n'ai pas besoin de gadgets.
plan(T(10), function(t, k, d)
	lum("salon"); flou(5)
	vit(HE, S0 + V3(-3, 0, 1.5), 180, t, {g = {"hausse"}, yeux = "op_malin", bouche = "op_sourire"})
	return glisse(vue(S0 + V3(-3, 4.2, 8.5), S0 + V3(-3, 3.2, 1.5)), vue(S0 + V3(-3, 4, 7.4), S0 + V3(-3, 3.3, 1.5)), k), 50
end)
-- 11. Mon cerveau, c'est ma plus grande arme.
plan(T(11), function(t, k, d)
	lum("salon"); flou(3)
	vit(HE, S0 + V3(-3, 0, 1.5), 180, t, {a = TEMPE, yeux = "op_malin", bouche = "op_smirk"})
	return face(HE, lerp(3.2, 2.6, doux(k)), 0.2, 0.6, -0.3), 46
end)
-- 12. Un après-midi, je buvais mon thé quand j'ai vu un flash info à la télé.
plan(T(12), function(t, k, d)
	lum("salon"); flou(12)
	heroAssis(t, {a = d < 1.3 and BOIT or TASSE, yeux = "op_normal", bouche = "op_ligne"})
	ecran("Tele", TELE, {fond = C(26, 36, 80)})
	return glisse(vue(S0 + V3(-4.8, 6.0, 7.6), S0 + V3(-0.4, 4.5, -9)), vue(S0 + V3(-4.5, 5.8, 6.8), S0 + V3(-0.4, 4.6, -9)), k), 48
end)
-- 13. Le tueur avait encore frappé, et cette fois, il avait laissé un message à la police.
plan(T(13), function(t, k, d)
	lum("salon"); flou(6)
	ecran("Tele", TELE, {smiley = true, k = doux(k01(d, 0.1, 1.2))})
	return glisse(vue(S0 + V3(0, 4.8, 0), S0 + V3(0, 4.6, -9.2)), vue(S0 + V3(0, 4.7, -1.5), S0 + V3(0, 4.6, -9.2)), k), 46
end)
-- 14. « Vous ne m'attraperez jamais. »
plan(T(14), function(t, k, d)
	lum("salon"); flou(5)
	ecran("Tele", TELE, {smiley = true, texte = "VOUS NE M'ATTRAPEREZ JAMAIS."})
	return secousse(glisse(vue(S0 + V3(0, 4.7, -1.5), S0 + V3(0, 4.6, -9.2)), vue(S0 + V3(0, 4.7, -2.2), S0 + V3(0, 4.6, -9.2)), k), t, 0.03), 46
end)
-- 15. J'ai ri, et j'ai dit : défi accepté.
plan(T(15), function(t, k, d)
	lum("salon"); flou(3)
	if d < 0.85 then heroAssis(t, {rire = true}) else heroAssis(t, {a = TOAST, yeux = "op_malin", bouche = "op_smirk"}) end
	ecran("Tele", TELE, {smiley = true, texte = "VOUS NE M'ATTRAPEREZ JAMAIS."})
	return face(HE, lerp(3.4, 2.8, doux(k)), 0.2, -0.4, -0.3), 46
end)

-- ================================================================ le bureau des enquêtes
local CH_BUR = B0 + V3(-12, 0, -4.4)
local HE_BUR = B0 + V3(-10.4, 0, -1.4)
local function equipeFond(t)
	vit(CHO, B0 + V3(-4, 0, -4.8), 175, t, {a = BRAS_CROISES, yeux = "op_normal", bouche = "op_ligne"})
	vit(RI, B0 + V3(4, 0, -4.8), 160, t, {a = MANGE, yeux = "op_normal", bouche = (math.floor(t * 3) % 2 == 0) and "op_o" or "op_sourire"})
	sandwich("SR", RI)
	assis(RO, B0 + V3(12, 1.8, -6.1), 0, t, {a = TAPE, yeux = "op_normal", bouche = "op_sourire"})
end
-- 16. Le lendemain matin, je suis entré au bureau des enquêtes et je me suis présenté à la cheffe d'équipe, une petite brune très sérieuse.
plan(T(16), function(t, k, d)
	lum("bureau"); flou(18)
	equipeFond(t)
	local p = B0 + V3(-3, 0, 13)
	marche(HE, p, HE_BUR, doux(k01(d, 0, 2.2)), t, {a = TASSE, yeux = "op_malin", bouche = "op_sourire"})
	tasse("TH", HE)
	vit(CH, CH_BUR, vers(CH_BUR, P.racineDe(HE).Position), t, {yeux = "op_sourcil", bouche = "op_ligne"})
	return vue(B0 + V3(5, 6, 15), B0 + V3(-9, 3, -2)), 56
end)
plan(34.4, function(t, k, d)
	lum("bureau"); flou(5)
	equipeFond(t)
	vit(HE, HE_BUR, vers(HE_BUR, CH_BUR), t, {a = TASSE, yeux = "op_malin", bouche = "op_sourire"})
	tasse("TH", HE)
	vit(CH, CH_BUR, vers(CH_BUR, HE_BUR), t, {yeux = "op_sourcil", bouche = "op_ligne"})
	return glisse(vue(B0 + V3(-16.6, 4.4, -0.2), B0 + V3(-11.2, 3.5, -2.9)), vue(B0 + V3(-16, 4.3, -0.6), B0 + V3(-11.2, 3.5, -2.9)), k), 50
end)
-- 17. J'ai aussi rencontré l'interrogateur qui ne sourit jamais, le grand costaud toujours en train de manger, et la rousse de l'informatique.
plan(T(17), function(t, k, d)
	lum("bureau"); flou(3)
	equipeFond(t)
	return face(CHO, lerp(3.6, 3.1, doux(k)), 0.2, 0.4, -0.3), 46
end)
plan(37.95, function(t, k, d)
	lum("bureau"); flou(3)
	equipeFond(t)
	return face(RI, lerp(3.8, 3.2, doux(k)), 0.3, -0.4, -0.3), 48
end)
plan(39.3, function(t, k, d)
	lum("bureau"); flou(3)
	equipeFond(t)
	local th = tete(RO)
	return glisse(vue(th + V3(-2.8, 0.3, -2.4), th), vue(th + V3(-2.4, 0.25, -2.0), th), k), 46
end)
-- 18. « Tu crois que tu peux l'attraper ? »
plan(T(18), function(t, k, d)
	lum("bureau"); flou(3)
	vit(CH, CH_BUR, vers(CH_BUR, HE_BUR), t, {voix = "cheffe", yeux = "op_sourcil", bouche = "op_ligne"})
	vit(HE, HE_BUR, vers(HE_BUR, CH_BUR), t, {a = TASSE, yeux = "op_malin", bouche = "op_sourire"})
	tasse("TH", HE)
	return face(CH, lerp(2.9, 2.6, doux(k)), 0.1, -0.9, -0.25), 46
end)
-- 19. J'ai répondu : non, je sais que je peux.
plan(T(19), function(t, k, d)
	lum("bureau"); flou(3)
	vit(CH, CH_BUR, vers(CH_BUR, HE_BUR), t, {yeux = "op_sourcil", bouche = "op_ligne"})
	vit(HE, HE_BUR, vers(HE_BUR, CH_BUR), t, {a = k > 0.55 and BOIT or TASSE, yeux = "op_malin", bouche = "op_smirk"})
	tasse("TH", HE)
	return face(HE, lerp(2.8, 2.4, doux(k)), 0.15, 0.7, -0.3), 44
end)
-- 20. Ça ne l'a pas impressionnée, mais elle m'a laissé une chance de le prouver.
plan(T(20), function(t, k, d)
	lum("bureau"); flou(5)
	equipeFond(t)
	local hoche = d > 1.3 and math.sin((d - 1.3) * 9) * 10 * (1 - k) or 0
	vit(CH, CH_BUR, vers(CH_BUR, HE_BUR), t, {a = somme(BRAS_CROISES, {Neck = {hoche, 0, 0}}), yeux = "op_sourcil", bouche = "op_ligne"})
	vit(HE, HE_BUR, vers(HE_BUR, CH_BUR), t, {a = TASSE, yeux = "op_malin", bouche = "op_sourire"})
	tasse("TH", HE)
	return vue(B0 + V3(-19, 4.8, 1.2), B0 + V3(-11.2, 3.4, -2.9)), 50
end)

-- ================================================================ la scène de crime
local HE_CR, CH_CR = CR + V3(-1.4, 0, 1.0), CR + V3(2.6, 0, 1.4)
local TACHE = CR + V3(-1.6, 2.55, -2.7)
local TASSE_V = CR + V3(-1.9, 2.8, -2.9)
local TIROIR = CR + V3(1.4, 1.45, -1.1)
local function equipeCrime(t, o)
	o = o or {}
	vit(RI, CR + V3(-4.4, 0, 3.4), 20, t, {a = {Waist = {35, 0, 0}, Neck = {20, 0, 0}}, yeux = "op_normal", bouche = "op_ligne"})
	vit(CHO, CR + V3(5, 0, 3.4), 140, t, {a = BRAS_CROISES, yeux = "op_normal", bouche = "op_ligne"})
	vit(FL, CR + V3(-6.4, 0, 6.4), -150, t, {a = {Waist = {30, 0, 0}}, yeux = "op_normal", bouche = "op_ligne"})
	if not o.sansHeros then
		vit(HE, HE_CR, o.lacHe or 10, t, {a = o.aHe or TASSE, yeux = o.yeuxHe or "op_sourcil", bouche = o.boucheHe or "op_ligne"})
		if not o.sansTasse then tasse("TH", HE) end
	end
	if not o.sansCheffe then vit(CH, CH_CR, o.lacCh or -20, t, {a = o.aCh, voix = o.voixCh, yeux = o.yeuxCh or "op_sourcil", bouche = "op_ligne"}) end
end
-- 21. On est arrivés sur la dernière scène de crime, où toute l'équipe cherchait des indices.
plan(T(21), function(t, k, d)
	lum("crime"); flou(16); gyros(t)
	marche(HE, RU + V3(4.5, 0, -2.4), RU + V3(1.2, 0, -9.6), doux(k01(d, 0, 1.3)), t, {a = TASSE, yeux = "op_malin", bouche = "op_sourire"})
	tasse("TH", HE)
	marche(CH, RU + V3(6.4, 0, -1.4), RU + V3(-1.2, 0, -9.4), doux(k01(d, 0, 1.3)), t + 0.4, {yeux = "op_sourcil", bouche = "op_ligne"})
	return vue(RU + V3(8, 11, 2), RU + V3(2, 1.5, -8)), 56
end)
plan(47.9, function(t, k, d)
	lum("crime"); flou(10)
	equipeCrime(t)
	return glisse(vue(CR + V3(5.8, 7.2, -8.4), CR + V3(-1.2, 2.2, 3)), vue(CR + V3(5.2, 6.9, -7.6), CR + V3(-1.2, 2.2, 3)), k), 58
end)
-- 22. Tout le monde regardait les empreintes, mais moi, j'ai remarqué une petite tache de café sur le bureau de la victime.
plan(T(22), function(t, k, d)
	lum("crime"); flou(5)
	equipeCrime(t)
	return vue(CR + V3(-7.4, 6.4, -2.2), CR + V3(-4.6, 3.0, 4.0)), 56
end)
plan(51.0, function(t, k, d)
	lum("crime"); flou(1.6)
	equipeCrime(t)
	return glisse(vue(TACHE + V3(2.4, 1.9, 2.8), TACHE), vue(TACHE + V3(1.9, 1.5, 2.2), TACHE), k), 40
end)
-- 23. La tasse avait été posée du mauvais côté, et il y avait une trace toute fraîche en dessous.
plan(T(23), function(t, k, d)
	lum("crime"); flou(1.4)
	equipeCrime(t)
	return glisse(vue(TASSE_V + V3(2.0, 1.4, 2.6), TASSE_V), vue(TASSE_V + V3(1.6, 1.1, 2.0), TASSE_V - V3(0, 0.15, 0)), k), 40
end)
-- 24. J'ai regardé autour de moi et j'ai dit : le tueur n'était pas là pour l'argent.
plan(T(24), function(t, k, d)
	lum("crime"); flou(3)
	equipeCrime(t, {lacHe = lerp(-30, 30, doux(k01(d, 0, 1.2))), yeuxHe = "op_malin"})
	return face(HE, 3.2, 0.15, 0.4, -0.3), 46
end)
plan(57.6, function(t, k, d)
	lum("crime"); flou(2)
	equipeCrime(t)
	local p = CR + V3(0.1, 2.7, -2.6)
	return glisse(vue(p + V3(0.9, 2.6, 3.4), p), vue(p + V3(0.7, 2.3, 2.9), p), k), 44
end)
-- 25. Il cherchait quelque chose.
plan(T(25), function(t, k, d)
	lum("crime"); flou(3)
	equipeCrime(t, {aHe = TEMPE, yeuxHe = "op_sourcil", boucheHe = "op_smirk", sansTasse = true})
	return face(HE, lerp(3, 2.5, doux(k)), 0.15, -0.3, -0.3), 44
end)
-- 26. « Qu'est-ce qui te rend si sûr ? »
plan(T(26), function(t, k, d)
	lum("crime"); flou(3)
	equipeCrime(t, {lacCh = vers(CH_CR, HE_CR), voixCh = "cheffe"})
	return face(CH, 2.9, 0.1, 0.4, -0.25), 44
end)
-- 27. J'ai montré un tiroir vide : parce que quelqu'un a pris un document, mais a laissé tout ce qui avait de la valeur.
plan(T(27), function(t, k, d)
	lum("crime"); flou(3)
	equipeCrime(t, {lacHe = vers(HE_CR, TIROIR), aHe = MONTRE, sansTasse = true, yeuxHe = "op_malin", sansCheffe = true})
	return glisse(vue(TIROIR + V3(1.2, 2.9, 2.4), TIROIR), vue(TIROIR + V3(1.0, 2.5, 2.0), TIROIR), k), 48
end)
plan(62.9, function(t, k, d)
	lum("crime"); flou(5)
	equipeCrime(t, {lacHe = vers(HE_CR, TIROIR), aHe = MONTRE, sansTasse = true, yeuxHe = "op_malin", boucheHe = "op_sourire", lacCh = vers(CH_CR, TIROIR), yeuxCh = "op_surpris"})
	return vue(CR + V3(5.6, 5.8, -6.2), CR + V3(0.4, 3.2, 1.2)), 54
end)

-- ================================================================ l'écran de la rousse
local RO_SIEGE = B0 + V3(12, 1.8, -6.1)
local POS_ECRAN = {[CH] = B0 + V3(10.2, 0, -3.8), [HE] = B0 + V3(14, 0, -3.4), [RI] = B0 + V3(15.8, 0, -2.4)}
local function autourEcran(t, o)
	o = o or {}
	if not o.sansRousse then assis(RO, RO_SIEGE, 0, t, {a = o.aRo or TAPE, yeux = o.yeuxRo or "op_normal", bouche = o.boucheRo or "op_ligne", ouverts = o.ouverts}) end
	for n, p in pairs(POS_ECRAN) do
		if not (o.sauf and o.sauf[n]) then
			local a = n == HE and (o.aHe or TASSE) or (n == RI and MANGE or nil)
			vit(n, p, vers(p, GRAND.Position) + (o.tourne and o.tourne[n] or 0), t, {a = a, yeux = o.yeux and o.yeux[n] or nil, bouche = o.bouche and o.bouche[n] or nil, ouverts = o.ouverts})
		end
	end
	if not (o.sauf and o.sauf[HE]) and o.tasse ~= false then tasse("TH", HE) end
	if not (o.sauf and o.sauf[RI]) then sandwich("SR", RI) end
end
-- 28. La rousse a fouillé l'ordinateur de la victime et a trouvé trois personnes qui l'avaient contactée récemment.
plan(T(28), function(t, k, d)
	lum("bureau"); flou(4)
	-- d'abord la rousse qui tape, filmée depuis l'écran ; puis l'écran seul, de face (de dos, ses bras cachent l'écran)
	local avant = d < 1.5
	autourEcran(t, {sauf = {[RI] = true, [HE] = true, [CH] = true}, sansRousse = not avant})
	ecran("Grand", GRAND, {photos = true, fond = C(20, 40, 80)})
	if avant then local th = tete(RO); return vue(B0 + V3(12.6, 6.9, -8.5), th), 50 end
	return glisse(vue(GRAND.Position + V3(0.3, 0.2, 8.8), GRAND.Position), vue(GRAND.Position + V3(0.1, 0.1, 8.0), GRAND.Position), k01(d, 1.5, 3.2)), 46
end)
-- 29. La cheffe voulait les interroger séparément, mais moi, j'avais un autre plan.
plan(T(29), function(t, k, d)
	lum("bureau"); flou(4)
	autourEcran(t, {sauf = {[RI] = true}, tourne = {[CH] = -70, [HE] = 60}, sansRousse = d < 1.45})
	ecran("Grand", GRAND, {photos = true, fond = C(20, 40, 80)})
	vit(CH, POS_ECRAN[CH], vers(POS_ECRAN[CH], POS_ECRAN[HE]), t, {a = MONTRE, yeux = "op_sourcil", bouche = "op_ligne"})
	if d < 1.45 then return vue(B0 + V3(13.0, 4.6, -4.9), B0 + V3(10.3, 4.3, -3.8)), 48 end
	return face(HE, 2.9, 0.15, -0.4, -0.3), 44
end)

-- ================================================================ l'interrogatoire
local SIEGES = {[S1] = IT + V3(-2.6, 1.8, -4.4), [S2] = IT + V3(0, 1.8, -4.4), [S3] = IT + V3(2.6, 1.8, -4.4)}
local HE_IT = IT + V3(0, 0, 2.2)
local DOSSIER = CFrame.new(IT + V3(0, 2.69, -0.6))
local function suspects(t, o)
	o = o or {}
	for n, p in pairs(SIEGES) do
		if not (o.debout and o.debout[n]) then
			local y, b = "op_normal", "op_ligne"
			if o.trouble and n ~= S3 then y, b = "op_inquiet", "op_o" end
			if n == S3 and o.sueur then y, b = o.yeux3 or "op_peur", "op_inquiet" end
			assis(n, p, 180, t + #n, {yeux = y, bouche = b, extra = (n == S3 and o.sueur) and "extra_op_sueur" or false, ouverts = o.trouble})
		end
	end
end
local function temoins(t, o)
	o = o or {}
	vit(CH, IT + V3(-6, 0, 2.6), vers(IT + V3(-6, 0, 2.6), IT + V3(0, 0, -2)), t, {a = BRAS_CROISES, yeux = o.yeuxCh or "op_sourcil", bouche = o.boucheCh or "op_ligne", ouverts = o.ouverts})
	if not o.sansCho then vit(CHO, IT + V3(6, 0, 3.4), vers(IT + V3(6, 0, 3.4), IT + V3(0, 0, -2)), t, {a = BRAS_CROISES, yeux = "op_normal", bouche = "op_ligne"}) end
end
-- 30. J'ai réuni les trois suspects dans la même pièce, et j'ai posé un dossier vide sur la table.
plan(T(30), function(t, k, d)
	lum("interro"); flou(10)
	suspects(t)
	temoins(t)
	vit(HE, HE_IT, 0, t, {a = d > 1.6 and {RightShoulder = {55, 0, 0}} or {}, yeux = "op_malin", bouche = "op_sourire"})
	if d > 1.6 then dossier("Dos", DOSSIER) end
	return glisse(vue(IT + V3(6.8, 6.6, 6.8), IT + V3(0, 2.4, -2)), vue(IT + V3(5.8, 6, 6), IT + V3(0, 2.4, -2)), k), 56
end)
-- 31. Puis j'ai dit, l'air de rien : on a retrouvé le document.
plan(T(31), function(t, k, d)
	lum("interro"); flou(3)
	suspects(t)
	vit(HE, HE_IT, 0, t, {a = {RightShoulder = {55 + math.max(0, math.sin(t * 8)) * 8, 0, 0}, Waist = {12, 0, 0}}, yeux = "op_malin", bouche = "op_sourire"})
	dossier("Dos", DOSSIER)
	return face(HE, 3.2, 0.2, 0.5, -0.4), 46
end)
-- 32. Il dit qui est vraiment le tueur.
plan(T(32), function(t, k, d)
	lum("interro"); flou(5)
	suspects(t)
	vit(HE, HE_IT, 0, t, {a = {Waist = {12, 0, 0}}, yeux = "op_malin", bouche = "op_ligne"})
	dossier("Dos", DOSSIER)
	return glisse(vue(IT + V3(1.8, 7.0, 4.6), IT + V3(0, 4.0, -4.4)), vue(IT + V3(1.6, 6.8, 4.0), IT + V3(0, 4.0, -4.4)), k), 52
end)
-- 33. Deux suspects avaient l'air perdus, mais le troisième s'est mis à transpirer.
plan(T(33), function(t, k, d)
	lum("interro"); flou(4)
	suspects(t, {trouble = true})
	dossier("Dos", DOSSIER)
	return glisse(vue(IT + V3(-2.2, 5.6, 3.4), IT + V3(-1.4, 4.9, -4.4)), vue(IT + V3(-1.4, 5.5, 2.8), IT + V3(-0.8, 4.9, -4.4)), k), 52
end)
plan(78.6, function(t, k, d)
	lum("interro"); flou(2.4)
	suspects(t, {trouble = true, sueur = true})
	dossier("Dos", DOSSIER)
	return face(S3, lerp(3, 2.4, doux(k)), 0.1, 0, -0.3), 44
end)
-- 34. J'ai souri et j'ai dit : c'est drôle.
plan(T(34), function(t, k, d)
	lum("interro"); flou(3)
	suspects(t, {trouble = true, sueur = true})
	vit(HE, HE_IT, 0, t, {yeux = "op_malin", bouche = "op_smirk"})
	dossier("Dos", DOSSIER)
	return face(HE, lerp(3, 2.6, doux(k)), 0.15, -0.3, -0.3), 44
end)
-- 35. Je n'ai jamais dit que le tueur était dans cette pièce.
plan(T(35), function(t, k, d)
	lum("interro"); flou(4)
	suspects(t, {trouble = true, sueur = true, yeux3 = "op_surpris"})
	vit(HE, HE_IT + V3(1.2, 0, -0.4), vers(HE_IT, SIEGES[S3]), t, {a = {Waist = {22, 0, 0}, RightShoulder = {50, 0, 10}}, yeux = "op_malin", bouche = "op_smirk"})
	dossier("Dos", DOSSIER)
	local th = tete(HE)
	return vue(th + V3(-1.9, 1.3, 2.8), tete(S3)), 44
end)
-- 36. L'interrogateur qui ne sourit jamais s'est levé d'un coup et lui a bloqué la sortie.
plan(T(36), function(t, k, d)
	lum("interro"); flou(8)
	suspects(t, {trouble = true, sueur = true, debout = {[S3] = true}})
	local f = doux(k01(d, 0.1, 0.9))
	marche(S3, IT + V3(2.6, 0, -4.2), IT + V3(5.2, 0, -2.6), f, t, {yeux = "op_peur", bouche = "op_cri", extra = "extra_op_sueur", ouverts = true, vite = 1.6})
	local g = doux(k01(d, 0.3, 1.1))
	marche(CHO, IT + V3(6, 0, 3.4), IT + V3(5.4, 0, -0.2), g, t, {yeux = "op_colere", bouche = "op_ligne", vite = 1.6})
	if g >= 1 then vit(CHO, IT + V3(5.4, 0, -0.2), 0, t, {a = {RightShoulder = {80, 0, 30}, LeftShoulder = {80, 0, -30}}, yeux = "op_colere", bouche = "op_ligne"}) end
	temoins(t, {sansCho = true})
	vit(HE, HE_IT, 0, t, {yeux = "op_malin", bouche = "op_sourire"})
	dossier("Dos", DOSSIER)
	return vue(IT + V3(8.5, 5, 6), IT + V3(4.5, 2.6, -1.8)), 52
end)
-- 37. La cheffe m'a regardé, sans y croire.
plan(T(37), function(t, k, d)
	lum("interro"); flou(3)
	temoins(t, {sansCho = true, yeuxCh = "op_surpris", boucheCh = "op_o", ouverts = true})
	vit(CH, IT + V3(-6, 0, 2.6), vers(IT + V3(-6, 0, 2.6), HE_IT), t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	vit(HE, HE_IT, vers(HE_IT, IT + V3(-6, 0, 2.6)), t, {yeux = "op_malin", bouche = "op_sourire"})
	return face(CH, lerp(3.2, 2.7, doux(k)), 0.1, 0.4, -0.25), 44
end)

-- ================================================================ le message
-- 38. Mais au moment où on pensait enfin tenir une piste, l'ordinateur de la rousse s'est mis à clignoter.
plan(T(38), function(t, k, d)
	lum("bureau"); flou(6)
	autourEcran(t, {ouverts = true, aRo = {}, sansRousse = true, yeux = {[CH] = "op_surpris", [HE] = "op_sourcil", [RI] = "op_surpris"}})
	ecran("Grand", GRAND, {clignote = true, t = t})
	return glisse(vue(B0 + V3(16.4, 5.6, -4.2), GRAND.Position + V3(-0.8, -0.4, 0)), vue(B0 + V3(16.0, 5.5, -4.8), GRAND.Position + V3(-0.8, -0.4, 0)), k), 54
end)
-- 39. Un nouveau message venait d'apparaître.
plan(T(39), function(t, k, d)
	lum("bureau"); flou(3)
	autourEcran(t, {ouverts = true, aRo = {}, sansRousse = true})
	ecran("Grand", GRAND, {smiley = true, k = doux(k01(d, 0.1, 1.2))})
	return glisse(vue(GRAND.Position + V3(0.3, 0.2, 5.6), GRAND.Position), vue(GRAND.Position + V3(0.1, 0.1, 4.8), GRAND.Position), k), 46
end)
-- 40. C'était le smiley rouge, et en dessous, un message.
local function lueurRouge()
	local b = P.bloc("LueurEcran", CFrame.new(GRAND.Position + V3(0, 0, 1.2)), V3(0.1, 0.1, 0.1), C(255, 40, 40), Enum.Material.SmoothPlastic)
	b.Transparency = 1
	if not b:FindFirstChild("L") then local l = Instance.new("PointLight"); l.Name = "L"; l.Color = C(255, 50, 50); l.Range = 10; l.Brightness = 1.4; l.Shadows = false; l.Parent = b end
end
plan(T(40), function(t, k, d)
	lum("bureau"); flou(4)
	autourEcran(t, {ouverts = true, aRo = {}, sansRousse = true, yeux = {[CH] = "op_surpris", [HE] = "op_sourcil", [RI] = "op_peur"}, bouche = {[CH] = "op_o", [HE] = "op_ligne", [RI] = "op_o"}})
	ecran("Grand", GRAND, {smiley = true})
	lueurRouge()
	return glisse(vue(B0 + V3(13.6, 4.9, -7.4), B0 + V3(14.2, 4.0, -3.2)), vue(B0 + V3(13.6, 4.8, -7.0), B0 + V3(14.2, 4.0, -3.2)), k), 50
end)
-- 41. « Bien joué, petit génie. Mais tu joues toujours à mon jeu. »
plan(T(41), function(t, k, d)
	lum("bureau"); flou(4)
	autourEcran(t, {ouverts = true, aRo = {}, sansRousse = true})
	ecran("Grand", GRAND, {smiley = true, texte = "BIEN JOUÉ, PETIT GÉNIE. MAIS TU JOUES TOUJOURS À MON JEU."})
	lueurRouge()
	return glisse(vue(GRAND.Position + V3(0.2, 0.1, 5.6), GRAND.Position), vue(GRAND.Position + V3(0.1, 0, 4.9), GRAND.Position), k), 46
end)
-- 42. Puis un autre message est apparu.
plan(T(42), function(t, k, d)
	lum("bureau"); flou(4)
	autourEcran(t, {ouverts = true, aRo = {}, sansRousse = true})
	if d < 0.5 then ecran("Grand", GRAND, {fond = (math.floor(t * 20) % 2 == 0) and C(6, 6, 8) or C(60, 60, 64)}) else ecran("Grand", GRAND, {smiley = true}) end
	lueurRouge()
	return vue(GRAND.Position + V3(0.1, 0, 4.9), GRAND.Position), 46
end)
-- 43. « Je sais ce que tu as fait il y a des années. »
plan(T(43), function(t, k, d)
	lum("bureau"); flou(3)
	autourEcran(t, {ouverts = true, aRo = {}, sansRousse = true})
	ecran("Grand", GRAND, {smiley = true, texte = "JE SAIS CE QUE TU AS FAIT IL Y A DES ANNÉES."})
	lueurRouge()
	return secousse(glisse(vue(GRAND.Position + V3(0.1, 0, 4.9), GRAND.Position), vue(GRAND.Position + V3(0, 0, 4.3), GRAND.Position), k), t, 0.02), 44
end)
-- 44. Mon sourire a disparu.
plan(T(44), function(t, k, d)
	lum("bureau"); flou(2.4)
	local tombe = d > 0.35
	autourEcran(t, {ouverts = true, aRo = {}, sauf = {[RI] = true}, yeux = {[HE] = tombe and "op_inquiet" or "op_malin"}, bouche = {[HE] = tombe and "op_inquiet" or "op_smirk"}, tourne = {[HE] = 25}})
	ecran("Grand", GRAND, {smiley = true, texte = "JE SAIS CE QUE TU AS FAIT IL Y A DES ANNÉES."})
	lueurRouge()
	return face(HE, lerp(2.5, 2.0, doux(k)), 0.15, 0, -0.2), 42
end)
-- 45. Parce que le tueur ne surveillait pas seulement l'enquête.
plan(T(45), function(t, k, d)
	lum("bureau"); flou(5)
	local L = game:GetService("Lighting"); L.ExposureCompensation = -0.25
	autourEcran(t, {ouverts = true, aRo = {}, sauf = {[RI] = true}, yeux = {[HE] = "op_inquiet"}, bouche = {[HE] = "op_inquiet"}, tourne = {[HE] = math.sin(d * 3) * 35}, tasse = false})
	ecran("Grand", GRAND, {smiley = true})
	lueurRouge()
	local r = P.racineDe(HE)
	return vue(r.Position + V3(1.2, 4.4, -3.6), tete(HE)), 48
end)
-- 46. Il me surveillait, moi.
plan(T(46), function(t, k, d)
	lum("surveillance")
	autourEcran(t, {ouverts = true, aRo = {}, sauf = {[RI] = true}, yeux = {[HE] = "op_inquiet"}, bouche = {[HE] = "op_inquiet"}, tasse = false})
	ecran("Grand", GRAND, {smiley = true})
	local cible = POS_ECRAN[HE] + V3(0, 3.2, 0)
	local fov = lerp(52, 30, doux(k01(d, 0.2, 1.8)))
	local cf = vue(B0 + V3(20.6, 12.3, 16), cible)
	rec(cf, fov, t)
	return cf, fov
end)
end
