-- « Dans cette ville… » : quand quelqu'un dit « soleil », tout le monde se fige (22/11/2026, 62 s).
-- Léo ne se fige pas… papi non plus, depuis 1962 : la présentatrice de la météo est sa copine.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A10Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local M, BOUL = F.MAIRIE, -22.95
local ROUGE, JAUNE, BLEU = F.MAX.rouge, F.MAX.jaune, F.MAX.bleu
local O = V3(2500, -20, 0)   -- maison : salon (télé) et chambre de papi
local GLACE = C(170, 215, 255)

--- personnage figé : en l'air (`saut`), bras levés ou en pleine marche, avec un contour bleuté (« figé »)
local function fige(nom, pos, lacet, saut, pose)
	local base = pose == "marche" and Kit.marche(0.15, 30) or (pose == "bras" and Kit.fusion({}, P.GESTES.bras_leves) or {})
	P.poser(nom, P.racine(pos + V3(0, saut or 0, 0), lacet), base)
	P.visage(nom, "s_surpris", "s_grand_o")
end
local function maison(nuit)
	bloc("MoSol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("MoMur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(235, 215, 190))
	bloc("MoMurG", CFrame.new(O + V3(-12, 6, 0)), V3(0.6, 13, 18), C(225, 205, 180))
	bloc("MoMurD", CFrame.new(O + V3(12, 6, 0)), V3(0.6, 13, 18), C(225, 205, 180))
	bloc("MoCanape", CFrame.new(O + V3(-4, 1.2, 2)), V3(7, 2.4, 2.6), C(80, 110, 170), Enum.Material.Fabric)
	panneau("MoTele", O + V3(-4, 4.6, -8.4), O + V3(-4, 4.6, 6), V3(6, 3.6, 0.3), nuit and "MÉTÉO 20 H\n☀ GRAND SOLEIL ⟳" or "MÉTÉO 20 H", C(20, 30, 60), C(255, 220, 90))
	bloc("MoFrigo", CFrame.new(O + V3(8, 3.6, -7.4)), V3(3, 7.2, 2.8), C(245, 245, 248))
end

-- 1-2. Quand quelqu'un dit « soleil », tout le monde se fige. Une minute. Même en plein saut.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 16) + V3(0, 5, 0)
	panneau("Soleil", Rx(0, -9) + V3(0, 6.4, 0), cam, V3(7, 2.6, 0.3), "« SOLEIL »\n= FIGÉ", C(255, 220, 60), C(30, 30, 40))
	fige("Jeune1", Rx(-2.4, -2), 180, 1.6, "bras"); fige("Vieux1", Rx(0.4, -1.4), 160, 0, "marche"); fige("Jeune2", Rx(3, -2.2), 200, 0, "bras")
	return vue(cam, Rx(0, -3) + V3(0, 4.4, 0)), 54
end)
plan(T(2), "rapide", 1.15, {0.5, 0.5}, nil, function()
	lum("jour"); flou(7)
	fige("Jeune1", Rx(-2.4, -2), 180, 1.6, "bras"); etiquette("Jeune1", "FIGÉ", "0:59", BLEU)
	return vue(Rx(-2.4, 6) + V3(0, 4.4, 0), Rx(-2.4, -2) + V3(0, 4.6, 0)), 50
end)
-- 3. Au foot, on ne marque jamais : le gardien crie « soleil ».
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local o = V3(1500, -20, 0)
	bloc("StSol", CFrame.new(o + V3(0, -0.5, 0)), V3(60, 1, 40), C(80, 165, 70), Enum.Material.Grass)
	for k, b in ipairs({{V3(0, 2.5, -5), V3(0.6, 5, 0.6)}, {V3(0, 2.5, 5), V3(0.6, 5, 0.6)}, {V3(0, 5, 0), V3(0.6, 0.6, 10.6)}}) do bloc("But" .. k, CFrame.new(o + V3(-14, 0, 0) + b[1]), b[2], C(245, 245, 245)) end
	debout("Jeune2", o + V3(-12.5, 0, 0), -90, {"bras_leves"}, "s_colere", "s_grand_o"); etiquette("Jeune2", "« SOLEIL ! »", "", ROUGE)
	fige("Jeune3", o + V3(-4, 0, 1), 90, 0, "marche")
	bloc("Ballon", CFrame.new(o + V3(-8, 2.6, 0.6)), V3(1, 1, 1), C(250, 250, 250), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	return vue(o + V3(-8.3, 5, 19), o + V3(-8.3, 2.8, 0)), 58
end)
-- 4. Le boulanger dit « soleil » en sortant un gâteau. Le gâteau, lui, a continué.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(9)
	fige("Boulanger", V3(-400, BOUL, 4.5), 180, 0, "bras")
	bloc("Gateau", CFrame.new(V3(-398.4, BOUL + 1.2, 7.4)) * CFrame.Angles(math.rad(35), 0, math.rad(20)), V3(1.8, 0.9, 1.8), C(250, 170, 200), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	panneau("PasFige", V3(-397, BOUL + 3.6, 8), V3(-399, BOUL + 4, 15), V3(3, 0.9, 0.1), "GÂTEAU : PAS FIGÉ", C(255, 255, 255), ROUGE)
	return vue(V3(-399, BOUL + 4.2, 15), V3(-399.2, BOUL + 2.6, 5.5)), 50
end)
-- 5. Les mariages : « Vous pouvez embrasser la mariée, sous ce beau soleil. »
plan(T(5), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Maire", V3(-400, M, 296), 180, {"montre"}, "s_fermes", "s_ouverte")
	fige("Jeune4", V3(-401.2, M, 300), -80, 0); fige("Jeune5", V3(-399.6, M, 300), 80, 0)
	panneau("Mariage", V3(-400, M + 7.6, 295), V3(-400, M + 5, 310), V3(4.6, 1.4, 0.2), "MARIAGE ♥", C(255, 255, 255), C(220, 80, 130))
	return vue(V3(-400, M + 4.6, 310), V3(-400, M + 3.6, 298)), 52
end)
-- 6-7. Le maire double aux caisses. Six élections gagnées comme ça.
plan(T(6), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur")
	for i, n in ipairs({"Vieux2", "Jeune6", "Vieux3", "Jeune7"}) do fige(n, O + V3(-6 + i * 2.4, 0, 3), 90, 0) end
	debout("Maire", O + V3(0.4, 0, 6.2), 120, {"tient"}, "s_malin", "s_smirk")
	panneau("Caisse", O + V3(6, 6, 2), O + V3(0, 5, 16), V3(3.6, 1.3, 0.2), "CAISSE 3", C(220, 40, 40), C(255, 255, 255))
	return vue(O + V3(0.4, 5.2, 17.5), O + V3(0.4, 3.2, 4.4)), 56
end)
plan(T(7), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(7)
	debout("Maire", V3(-400, M, 300), 180, nil, "s_malin", "s_smirk"); etiquette("Maire", "LE MAIRE", "réélu × 6", F.MAX.violet)
	return face("Maire", 7, 0.9, 0), 48
end)
-- 8-10. Moi, Léo : je ne me fige pas. Je suis quelqu'un de bien. Presque.
plan(T(8), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, nil, "s_normal", "s_sourire"); etiquette("Leo", "LÉO", "jamais figé", JAUNE)
	return face("Leo", 7.5, 0.9, 0.4), 48
end)
plan(T(9), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, {"deux_mains"}, "s_fermes", "s_sourire")
	bloc("Aureole", CFrame.new(F.tete("Leo") + V3(0, 1.5, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.2, 1.8, 1.8), C(255, 230, 120), Enum.Material.Neon, Enum.PartType.Cylinder)
	return face("Leo", 7, 0.9, 0), 48
end)
plan(T(10), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(5)
	debout("Leo", Rx(0, -9), 180, nil, "s_malin", "s_smirk")
	return face("Leo", 6, 0.7, 0), 46
end)
-- 11-12. La météo de 20 h : « Demain, grand soleil sur toute la région. »
plan(T(11), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); maison(false)
	assis("Mere", O + V3(-5.4, 0.9, 2.4), 0, "s_normal", "s_ligne"); assis("Pere", O + V3(-2.6, 0.9, 2.4), 0, "s_normal", "s_ligne")
	return vue(O + V3(-4, 5, 11), O + V3(-4, 3.6, -3)), 54
end)
plan(T(12), "pousse", 1.12, {0.5, 0.45}, "mere", function(ouvert)
	lum("interieur"); flou(6)
	local o = O + V3(0, 0, 40)
	bloc("Plateau", CFrame.new(o + V3(0, 5, -3)), V3(12, 10, 0.4), C(80, 150, 230))
	panneau("Carte", o + V3(2.6, 5, -2.7), o + V3(0, 4, 8), V3(4, 3, 0.1), "☀ ☀ ☀\nGRAND SOLEIL", C(250, 220, 90), C(30, 30, 40))
	debout("Vieux4", o + V3(-1.2, 0, 0), 180, {"montre_cote"}, "s_fermes", ouvert and "s_ouverte" or "s_sourire"); etiquette("Vieux4", "MÉTÉO", "", BLEU)
	return face("Vieux4", 8, 0.8, 1), 48
end)
-- 13-15. En boucle, toute la nuit. Toute la ville figée. Même les pigeons.
plan(T(13), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); maison(true)
	fige("Mere", O + V3(-5.4, 0, 3.4), 0, 0, "bras"); fige("Pere", O + V3(-2.6, 0, 3.4), 0, 0)
	return vue(O + V3(-4, 5, 12), O + V3(-4, 3.6, -3)), 54
end)
plan(T(14), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit")
	fige("Jeune1", Rx(-3, -1), 180, 0, "marche"); fige("Vieux1", Rx(3, 0), 160, 0, "bras"); fige("Jeune3", Rx(-0.5, -5), 200, 0)
	debout("Leo", Rx(0.6, 3), 180, nil, "s_malin", "s_sourire")
	return vue(Rx(0.5, 14) + V3(0, 5, 0), Rx(0, -1) + V3(0, 3.4, 0)), 54
end)
plan(T(15), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit")
	for i = 1, 4 do
		local p = Rx(-3 + i * 1.5, -2) + V3(0, 6 + (i % 2), 0)
		bloc("Pigeon" .. i, CFrame.new(p), V3(1.4, 1, 0.8), C(150, 150, 160))
		bloc("PigeonAile" .. i, CFrame.new(p + V3(0, 0.5, 0)) * CFrame.Angles(0, 0, math.rad(20)), V3(2.8, 0.15, 0.7), C(125, 125, 135))
	end
	panneau("Pigeons", Rx(0, -4) + V3(0, 9.2, 0), Rx(0, 8) + V3(0, 7, 0), V3(4, 1.2, 0.1), "FIGÉS", C(255, 255, 255), BLEU)
	return vue(Rx(0.8, 5) + V3(0, 7.2, 0), Rx(0.8, -2) + V3(0, 6.8, 0)), 52
end)
-- 16-18. Le frigo. Vide. Les miettes.
plan(T(16), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); maison(true)
	P.poser("Leo", P.racine(O + V3(4, 0, -2), -60), Kit.marche(0.12, 34)); P.visage("Leo", "s_malin", "s_rire")
	return vue(O + V3(3, 5, 8), O + V3(6, 3.4, -5)), 52
end)
plan(T(17), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); maison(true); flou(6)
	bloc("FrigoPorte", CFrame.new(O + V3(5.9, 3.6, -5.6)) * CFrame.Angles(0, math.rad(-70), 0), V3(3, 7.2, 0.3), C(240, 240, 244))
	panneau("Vide", O + V3(8, 4, -5.95), O + V3(6, 4, 4), V3(2.4, 1, 0.1), "VIDE", C(255, 255, 255), ROUGE)
	debout("Leo", O + V3(5, 0, -3.4), 120, nil, "s_surpris", "s_grand_o")
	return vue(O + V3(4, 4.6, 4.5), O + V3(7, 3.6, -5)), 50
end)
plan(T(18), "pousse", 1.12, {0.5, 0.6}, nil, function()
	lum("nuit_dedans"); maison(true)
	for i = 1, 8 do bloc("Miette" .. i, CFrame.new(O + V3(6 - i * 1.4, 0.1, -2 + (i % 2) * 0.5)), V3(0.3, 0.2, 0.3), C(215, 165, 90)) end
	return vue(O + V3(4, 3, 4), O + V3(-2, 0, -2)), 50
end)
-- 19-20. Jusqu'à la chambre de papi. Papi ne se fige pas non plus. Depuis 1962.
plan(T(19), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); maison(true)
	bloc("PortePapi", CFrame.new(O + V3(-11.6, 4, -2)), V3(0.3, 8, 4), C(130, 90, 60))
	panneau("PapiPorte", O + V3(-11.3, 6, -2), O + V3(0, 6, -2), V3(2, 0.8, 0.1), "PAPI", C(255, 245, 220), C(60, 40, 30))
	debout("Leo", O + V3(-8, 0, -1), 90, nil, "s_sceptique", "s_ligne")
	return vue(O + V3(-4, 4.6, 5), O + V3(-10, 3.6, -2)), 52
end)
plan(T(20), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); flou(6)
	local o = O + V3(0, 0, -40)
	bloc("LitPapi", CFrame.new(o + V3(0, 1, 0)), V3(5, 2, 8), C(120, 80, 50), Enum.Material.Wood)
	assis("Papi", o + V3(0, 1.9, 1), 180, "s_fermes", "s_sourire", {"tient"}); etiquette("Papi", "PAPI", "jamais figé · 1962", F.MAX.violet)
	bloc("Part", CFrame.new(F.tete("Papi") + V3(0.7, -1.4, 1)), V3(0.8, 0.5, 0.8), C(250, 170, 200))
	return face("Papi", 8, 1, 0), 48
end)
-- 21-23. Et la présentatrice… c'est sa copine. Un grand soleil tous les jeudis.
plan(T(21), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); flou(5)
	debout("Leo", O + V3(0, 0, -30), 180, nil, "s_sceptique", "s_o")
	return face("Leo", 6.5, 0.8, 0), 46
end)
plan(T(22), "secousse", 1.08, {0.5, 0.48}, nil, function()
	lum("nuit_dedans"); flou(7)
	local o = O + V3(0, 0, -40)
	bloc("LitPapi", CFrame.new(o + V3(0, 1, 0)), V3(5, 2, 8), C(120, 80, 50), Enum.Material.Wood)
	assis("Papi", o + V3(-1.1, 1.9, 1), 180, "s_coeur", "s_sourire"); assis("Vieux4", o + V3(1.1, 1.9, 1), 180, "s_coeur", "s_sourire")
	etiquette("Vieux4", "LA MÉTÉO", "sa copine", C(220, 80, 130))
	return vue(o + V3(0, 5, 10), o + V3(0, 3.6, 1)), 50
end)
plan(T(23), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 10) + V3(0, 4.6, 0)
	debout("Papi", Rx(-1.2, -2), 160, nil, "s_fermes", "s_sourire"); debout("Vieux4", Rx(1.2, -2), 200, nil, "s_fermes", "s_sourire")
	panneau("Jeudi", Rx(0, -5) + V3(0, 7, 0), cam, V3(6, 1.6, 0.2), "JEUDI = GRAND SOLEIL", C(255, 220, 60), C(30, 30, 40))
	return vue(cam, Rx(0, -2.6) + V3(0, 4.2, 0)), 50
end)
-- 24. Ils pique-niquent au milieu de l'autoroute.
plan(T(24), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	local o = Rx(-30, 0)
	bloc("Nappe", CFrame.new(o + V3(0, 0.05, 0)), V3(5, 0.1, 4), C(220, 60, 60), Enum.Material.Fabric)
	assis("Papi", o + V3(-1.3, 0, 0.6), 160, "s_fermes", "s_rire"); assis("Vieux4", o + V3(1.3, 0, 0.6), 200, "s_fermes", "s_sourire")
	for k, x in ipairs({-7, 7}) do
		bloc("Auto" .. k, CFrame.new(o + V3(x, 1.5, -1)), V3(4.4, 2.2, 7.5), ({C(60, 120, 220), C(230, 180, 40)})[k])
	end
	panneau("Autoroute", o + V3(0, 7, -5), o + V3(0, 5, 12), V3(5, 1.4, 0.2), "A7 · AUTOROUTE", C(40, 90, 200), C(255, 255, 255))
	return vue(o + V3(0, 6, 13), o + V3(0, 1.6, 0)), 56
end)
-- 25. Depuis, j'ai la moitié des desserts.
plan(T(25), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); flou(6)
	debout("Leo", O + V3(0, 0, 3), 180, {"tient"}, "s_malin", "s_smirk"); etiquette("Leo", "DESSERTS", "½", JAUNE)
	bloc("DemiGateau", CFrame.new(F.tete("Leo") + V3(0.8, -1.5, 1)), V3(1.2, 0.6, 0.6), C(250, 170, 200))
	return face("Leo", 7, 0.9, 0), 48
end)

return F.E
