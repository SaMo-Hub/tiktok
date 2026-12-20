-- « Dans ce monde… » épisode 2 (22/11/2026, 74 s) : chaque mensonge te fait perdre un centimètre.
-- Clémence rapetisse : elle mentait pour couvrir Jade. Images fixes (module Fixe).
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.B02Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face, taille = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face, F.taille
local M = F.MAIRIE
local ROUGE, BLEU = F.MAX.rouge, F.MAX.bleu
local O = V3(2100, -20, 0)   -- maison de Jade (salon-cuisine)
local function maison(nuit)
	bloc("MaSol", CFrame.new(O + V3(0, -0.5, 0)), V3(22, 1, 18), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("MaMurFond", CFrame.new(O + V3(0, 6, -9)), V3(22, 13, 0.6), C(200, 225, 200))
	bloc("MaMurG", CFrame.new(O + V3(-11, 6, 0)), V3(0.6, 13, 18), C(190, 215, 190))
	bloc("MaMurD", CFrame.new(O + V3(11, 6, 0)), V3(0.6, 13, 18), C(190, 215, 190))
	bloc("MaPlafond", CFrame.new(O + V3(0, 12.6, 0)), V3(22, 0.6, 18), C(250, 250, 250))
	bloc("MaCanape", CFrame.new(O + V3(-5, 1.2, -6.5)), V3(7, 2.4, 2.6), C(200, 90, 80), Enum.Material.Fabric)
	bloc("MaCanapeDos", CFrame.new(O + V3(-5, 2.6, -7.6)), V3(7, 2.8, 0.6), C(190, 80, 70), Enum.Material.Fabric)
	bloc("MaTable", CFrame.new(O + V3(4, 2.4, 0)), V3(6, 0.4, 4), C(160, 110, 70), Enum.Material.Wood)
	bloc("MaPied", CFrame.new(O + V3(4, 1.1, 0)), V3(0.8, 2.2, 0.8), C(120, 80, 50), Enum.Material.Wood)
	bloc("MaPorte", CFrame.new(O + V3(9, 4, -8.6)), V3(4, 8, 0.4), C(130, 90, 60), Enum.Material.Wood)
	bloc("MaPoignee", CFrame.new(O + V3(7.6, 4, -8.3)), V3(0.6, 0.3, 0.3), C(220, 190, 80), Enum.Material.Metal)
	panneau("MaFenetre", O + V3(-3, 7.5, -8.65), O + V3(-3, 7.5, 0), V3(4.5, 3.4, 0.2), nuit and "☾" or "", nuit and C(25, 35, 80) or C(150, 210, 255), C(255, 245, 190))
	panneau("MaToise", O + V3(10.65, 5, -3), O + V3(0, 5, -3), V3(1.6, 8, 0.15), "160\n—\n140\n—\n120\n—\n100", C(255, 250, 235), C(60, 60, 70))
end
--- Clémence assise sur les épaules de Jade (les hanches juste derrière la nuque).
local function surEpaules(lacet, yeux, bouche)
	local rot = CFrame.Angles(0, math.rad(lacet), 0)
	P.poser("Clemence", CFrame.new(Rx(0, 2)) * rot, P.assis())
	local cible = (P.Ac.Jade.UpperTorso.CFrame * CFrame.new(0, 1.5, 0.45)).Position
	local decal = cible - P.Ac.Clemence.LowerTorso.Position
	P.poser("Clemence", CFrame.new(Rx(0, 2) + decal) * rot, P.assis())
	P.visage("Clemence", yeux, bouche)
end
local function jadeTag(h) etiquette("Jade", "JADE", h or "1,52 m", ROUGE) end
local function clemTag(h) etiquette("Clemence", "CLÉMENCE", h or "1,20 m", BLEU) end

-- 1. Chaque mensonge te fait perdre un centimètre.
plan(0, "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); taille("Clemence", 1)
	panneau("Regle", Rx(0, -9) + V3(0, 5.5, 0), Rx(0, 6) + V3(0, 5.5, 0), V3(10, 5, 0.4), "1 MENSONGE\n=\n-1 CM", C(255, 245, 200), C(30, 30, 40))
	debout("Jeune6", Rx(-2.5, -4), 180, {"hausse"}, "s_malin", "s_smirk"); etiquette("Jeune6", "-1 CM", "", ROUGE)
	return vue(Rx(-0.5, 11) + V3(0, 5, 0), Rx(-0.5, -7) + V3(0, 4.4, 0)), 52
end)
-- 2. Un vrai centimètre. Pour toujours.
plan(T(2), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Jeune6", Rx(-2.5, -4), 180, nil, "s_peur", "s_vague"); etiquette("Jeune6", "1,63 m", "avant : 1,64 m", ROUGE)
	return face("Jeune6", 7, 0.9, 0), 48
end)
-- 3. Le maire : 40 cm, sur un tabouret.
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(9); taille("Maire", 0.3)
	bloc("Tabouret", CFrame.new(V3(-380, M + 1.6, 302)), V3(1.6, 3.2, 1.6), C(150, 100, 60), Enum.Material.Wood)
	debout("Maire", V3(-380, M + 3.2, 302.3), 180, {"montre"}, "s_malin", "s_ouverte"); etiquette("Maire", "LE MAIRE", "40 cm", F.MAX.violet)
	debout("Vieux1", V3(-384.5, M, 306.5), -30, nil, "s_blase", "s_ligne"); debout("Jeune2", V3(-375.5, M, 306.5), 30, nil, "s_blase", "s_ligne")
	return vue(V3(-378.5, M + 3.2, 309.5), V3(-380, M + 3.4, 302)), 50
end)
-- 4. Les vendeurs de voitures d'occasion : des maisons de poupée.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Maire", 1); taille("Vieux5", 0.25)
	local o = Rx(30, 12)
	bloc("Poupee", CFrame.new(o + V3(0, 1, 0)), V3(2.4, 2, 2), C(250, 180, 200))
	bloc("PoupeeToit", CFrame.new(o + V3(0, 2.4, 0)) * CFrame.Angles(0, 0, math.rad(45)), V3(1.8, 1.8, 2.1), C(200, 70, 80))
	bloc("PoupeePorte", CFrame.new(o + V3(0, 0.6, 1.02)), V3(0.6, 1, 0.05), C(120, 80, 50))
	debout("Vieux5", o + V3(1.6, 0, 1.4), 180, {"montre"}, "s_malin", "s_sourire")
	panneau("Occase", o + V3(-1.2, 2.9, 1.2), o + V3(0.4, 1.8, 5.2), V3(1.8, 0.7, 0.1), "OCCASION\nCOMME NEUVE", C(255, 255, 255), ROUGE)
	return vue(o + V3(0.6, 1.8, 5.2), o + V3(0.6, 0.9, 0.8)), 48
end)
-- 5-6. Papa : « j'adore ta raclette ». Moins trois.
plan(T(5), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); maison(false); taille("Vieux5", 1)
	debout("Pere", O + V3(2.4, 0, 2.2), 150, {"tient"}, "s_fermes", "s_sourire")
	debout("Mere", O + V3(5.8, 0, 2.2), 210, nil, "s_normal", "s_sourire")
	bloc("Raclette", CFrame.new(O + V3(4, 3.0, 0)), V3(3, 0.8, 2), C(200, 200, 205), Enum.Material.Metal)
	bloc("Fromage", CFrame.new(O + V3(4, 3.5, 0)), V3(2.2, 0.3, 1.2), C(250, 210, 90))
	return vue(O + V3(4, 5.5, 14.5), O + V3(4, 3.2, 1)), 54
end)
plan(T(6), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("interieur"); maison(false); flou(5); taille("Pere", 0.9)
	debout("Pere", O + V3(2.4, 0, 2.2), 180, nil, "s_peur", "s_vague"); etiquette("Pere", "PAPA", "-3 cm", ROUGE)
	return face("Pere", 6.5, 0.8, 0), 48
end)
-- 7. Au collège, on nous mesure tous les lundis.
plan(T(7), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); taille("Pere", 1)
	local o = V3(407, -19.6, -10)
	panneau("Toise", o + V3(3.5, 4, -2), o + V3(3.5, 4, 10), V3(1.8, 8, 0.15), "LUNDI\nTOISE", C(255, 250, 235), C(60, 60, 70))
	debout("Jeune3", o + V3(1.8, 0, -1.6), 180, nil, "s_peur", "s_vague"); etiquette("Jeune3", "-1 CM", "devoirs : non", ROUGE)
	debout("Prof", o + V3(-1.6, 0, -0.6), 120, {"montre"}, "s_sceptique", "s_ligne")
	return vue(o + V3(0.4, 6.5, 4), o + V3(0.4, 3.4, -1.6)), 54
end)
-- 8. Moi, c'est Jade. 1,52 m. Je ne mens jamais. Enfin, presque.
plan(T(8), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Jade", Rx(0, -9), 180, nil, "s_normal", "s_sourire"); jadeTag()
	return face("Jade", 7.5, 0.9, 0.5), 48
end)
plan(T(8) + 3.6, "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Jade", Rx(0, -9), 180, {"hausse"}, "s_regard_droite", "s_smirk"); jadeTag()
	return face("Jade", 6.5, 0.8, 0), 46
end)
-- 9. Clémence, 7 ans, 1,20 m, toujours sur la pointe des pieds.
plan(T(9), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(7)
	debout("Clemence", Rx(1.2, -9.5) + V3(0, 0.35, 0), 180, nil, "s_normal", "s_sourire"); clemTag()
	debout("Jade", Rx(-1.4, -10), 190, nil, "s_normal", "s_petit_sourire")
	return vue(Rx(0, 0) + V3(0, 3.8, 0), Rx(0, -9.6) + V3(0, 2.6, 0)), 50
end)
-- 10-11. Trois bêtises : le vase, la piscine, le concert.
plan(T(10), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); maison(false); flou(6)
	debout("Jade", O + V3(-1, 0, 1), 180, {"hausse"}, "s_malin", "s_smirk"); etiquette("Jade", "BÊTISES : 3", "", ROUGE)
	return face("Jade", 7, 0.8, 0), 48
end)
plan(T(11), "rapide", 1.12, {0.5, 0.55}, nil, function()
	lum("interieur"); maison(false)
	debout("Jade", O + V3(-1, 0, 1), 180, nil, "s_peur", "s_grand_o")
	for i = 1, 6 do bloc("Vase" .. i, CFrame.new(O + V3(-2.4 + i * 0.55, 0.25, 2.6 + (i % 2) * 0.4)) * CFrame.Angles(0, i, 0.4 * i), V3(0.7, 0.5, 0.25), C(80, 120, 200), Enum.Material.Glass) end
	panneau("Mamie", O + V3(1.8, 1.4, 3), O + V3(1.8, 1.4, 12), V3(2.4, 0.9, 0.12), "VASE DE MAMIE", C(255, 255, 255), C(30, 30, 40))
	return vue(O + V3(0, 4.5, 9.5), O + V3(-0.6, 2.2, 1.6)), 50
end)
plan(T(11) + 1.6, "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Jade", Rx(-12, 11), 180, {"tient"}, "s_malin", "s_sourire")
	panneau("Piscine", Rx(-10, 12.6) + V3(0, 3.4, 0), Rx(-10, 30) + V3(0, 3.4, 0), V3(3.2, 1.4, 0.12), "PISCINE ✗", C(150, 210, 255), C(30, 30, 40))
	return face("Jade", 7.5, 0.6, 1.2), 50
end)
plan(T(11) + 2.9, "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit"); flou(6)
	debout("Jade", Rx(-12, 11), 180, {"bras_leves"}, "s_fermes", "s_rire")
	panneau("Concert", Rx(-12, 7) + V3(0, 8, 0), Rx(-12, 25) + V3(0, 8, 0), V3(6, 2, 0.2), "CONCERT ♪", C(40, 20, 60), C(255, 120, 220))
	return face("Jade", 8, 1.2, 0), 52
end)
-- 12. Et personne ne m'a jamais grondée.
plan(T(12), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); maison(false)
	assis("Jade", O + V3(-5, 0.9, -6.2), 180, "s_fermes", "s_sourire")
	debout("Pere", O + V3(-0.5, 0, -3), -150, nil, "s_normal", "s_sourire"); debout("Mere", O + V3(-9.5, 0, -3), 150, nil, "s_normal", "s_sourire")
	return vue(O + V3(-5, 5, 6.5), O + V3(-5, 2.8, -5)), 52
end)
-- 13. Le même mois, Clémence a commencé à rapetisser.
plan(T(13), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); maison(false); taille("Clemence", 0.92)
	debout("Clemence", O + V3(8, 0, -3), 180, nil, "s_triste", "s_ligne"); clemTag("1,16 m")
	return vue(O + V3(5, 4, 6), O + V3(8, 2.6, -4)), 50
end)
-- 14. Mardi : plus la poignée de la porte.
plan(T(14), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); maison(false); taille("Clemence", 0.85)
	debout("Clemence", O + V3(7.6, 0, -7.4), 0, {"bras_leves"}, "s_triste", "s_o")
	panneau("Jour", O + V3(4, 9, -8.6), O + V3(4, 9, 6), V3(3.4, 1.2, 0.15), "MARDI", C(255, 255, 255), C(30, 30, 40))
	return vue(O + V3(5.5, 4.5, 2), O + V3(8, 3.5, -8)), 50
end)
-- 15. Jeudi : son vélo, trop grand.
plan(T(15), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Clemence", 0.78)
	local o = Rx(6, 11)
	for k, x in ipairs({-1.4, 1.4}) do bloc("Roue" .. k, CFrame.new(o + V3(x, 1.2, 0)) * CFrame.Angles(0, math.rad(90), 0), V3(0.3, 2.4, 2.4), C(30, 30, 35), Enum.Material.Rubber, Enum.PartType.Cylinder) end
	bloc("Cadre", CFrame.new(o + V3(0, 2.2, 0)), V3(2.8, 0.25, 0.25), C(220, 60, 90))
	bloc("Selle", CFrame.new(o + V3(-0.6, 3.1, 0)), V3(0.9, 0.25, 0.5), C(30, 30, 35))
	debout("Clemence", o + V3(2.6, 0, 0.9), 200, {"montre_cote"}, "s_triste", "s_triste")
	panneau("Jour", o + V3(0, 5.5, -1), o + V3(-1, 5, 8), V3(3.4, 1.2, 0.15), "JEUDI", C(255, 255, 255), C(30, 30, 40))
	return vue(o + V3(-4, 4, 9), o + V3(0.8, 2, 0.4)), 56
end)
-- 16. Samedi : mes chaussures de quand j'avais 5 ans.
plan(T(16), "pousse", 1.12, {0.5, 0.55}, nil, function()
	lum("interieur"); maison(false); taille("Clemence", 0.72)
	debout("Clemence", O + V3(0, 0, 2), 180, nil, "s_triste", "s_petit_sourire"); clemTag("1,08 m")
	panneau("Jour", O + V3(2.2, 4.4, 1.5), O + V3(2.2, 4, 10), V3(3.4, 1.2, 0.15), "SAMEDI", C(255, 255, 255), C(30, 30, 40))
	panneau("Pointure", O + V3(-1.8, 0.9, 3), O + V3(-1.8, 1.2, 10), V3(2.2, 0.8, 0.12), "POINTURE 26", C(255, 255, 255), BLEU)
	return vue(O + V3(0, 3, 8), O + V3(0, 1.8, 2)), 48
end)
-- 17-18. Les docteurs ne comprenaient pas. Moins 12 cm en un mois.
plan(T(17), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); maison(false); taille("Clemence", 0.72)
	debout("Prof", O + V3(2, 0, -1), -150, {"montre"}, "s_sceptique", "s_o"); etiquette("Prof", "DOCTEUR", "", C(40, 150, 200))
	debout("Clemence", O + V3(-1.2, 0, 1), 150, nil, "s_triste", "s_ligne")
	return vue(O + V3(0.5, 4.4, 9), O + V3(0.5, 2.8, 0)), 50
end)
plan(T(18), "rapide", 1.15, {0.5, 0.48}, nil, function()
	lum("interieur"); maison(false); flou(6); taille("Clemence", 0.72)
	debout("Clemence", O + V3(9.6, 0, -3), -90, nil, "s_triste", "s_triste"); clemTag("-12 cm")
	return vue(O + V3(5, 3.2, 1), O + V3(10, 3, -3)), 46
end)
-- 19-21. La cuisine, le soir. « Qui a cassé le vase de mamie ? » « C'est le chat. »
plan(T(19), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); maison(true)
	debout("Jade", O + V3(9, 0, -6.6), 0, nil, "s_surpris", "s_o")
	debout("Mere", O + V3(3, 0, 0), 120, {"montre"}, "s_sceptique", "s_o")
	debout("Clemence", O + V3(5.2, 0, 1.2), -60, nil, "s_normal", "s_ligne")
	return vue(O + V3(1.5, 5, 9.5), O + V3(6, 3, -2.5)), 60
end)
plan(T(20), "pousse", 1.12, {0.5, 0.45}, "mere", function(ouvert)
	lum("nuit_dedans"); maison(true); flou(5)
	debout("Mere", O + V3(3, 0, 0), 180, {"montre"}, "s_sceptique", ouvert and "s_ouverte" or "s_o")
	return face("Mere", 6.5, 0.7, 0), 46
end)
plan(T(21), "rapide", 1.15, {0.5, 0.42}, "clemence", function(ouvert)
	lum("nuit_dedans"); maison(true); flou(5)
	debout("Clemence", O + V3(5.2, 0, 1.2), 180, nil, "s_normal", ouvert and "s_ouverte" or "s_petit_sourire")
	return face("Clemence", 5, 0.5, 0, 0.3), 44
end)
-- 22. On n'a pas de chat.
plan(T(22), "fixe", 1.04, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); maison(true)
	bloc("Gamelle", CFrame.new(O + V3(-6, 0.25, 3)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.5, 1.4, 1.4), C(230, 230, 235), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	panneau("PasDeChat", O + V3(-6, 2.2, 3), O + V3(-6, 2.2, 12), V3(3, 1, 0.12), "CHAT : 0", C(255, 255, 255), ROUGE)
	return vue(O + V3(-6, 3, 9), O + V3(-6, 1, 3)), 48
end)
-- 23-24. Elle mentait. Pour moi. Douze mensonges. Douze centimètres.
plan(T(23), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); maison(true); flou(5)
	debout("Jade", O + V3(9, 0, -6.6), 180, nil, "s_pleure", "s_triste")
	return face("Jade", 6.2, 0.7, 0), 46
end)
plan(T(24), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); maison(true); taille("Clemence", 0.72)
	debout("Clemence", O + V3(10, 0, -2), -90, nil, "s_triste", "s_petit_sourire")
	panneau("Marques", O + V3(10.5, 6, -4.2), O + V3(0, 6, -4.2), V3(1.8, 3, 0.12), "VASE\nPISCINE\nCONCERT\n…\n-12 cm", C(255, 250, 235), ROUGE)
	return vue(O + V3(4.5, 4, 2), O + V3(10, 3.6, -3.2)), 50
end)
-- 25-26. J'ai tout avoué. Privée de sortie jusqu'à mes 30 ans.
plan(T(25), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); maison(false)
	debout("Jade", O + V3(0, 0, 2), 0, {"deux_mains"}, "s_triste", "s_ouverte")
	debout("Pere", O + V3(-1.8, 0, -2.2), 160, nil, "s_surpris", "s_o"); debout("Mere", O + V3(1.8, 0, -2.2), 200, nil, "s_colere", "s_ligne")
	return vue(O + V3(0, 5, 9.5), O + V3(0, 3, -0.5)), 50
end)
plan(T(26), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("interieur"); maison(false); flou(5)
	debout("Jade", O + V3(0, 0, 2), 180, nil, "s_blase", "s_ligne")
	panneau("Privee", O + V3(1.9, 5.4, 2.4), O + V3(1.9, 5, 10), V3(3.2, 1.4, 0.12), "PRIVÉE DE SORTIE\nJUSQU'EN 2041", C(255, 255, 255), ROUGE)
	return face("Jade", 7, 0.9, 0.6), 48
end)
-- 27-28. Clémence n'a jamais regrandi. Maintenant, je la porte. Partout.
plan(T(27), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6); taille("Clemence", 0.72)
	debout("Clemence", Rx(1, -9), 180, nil, "s_normal", "s_petit_sourire"); clemTag("1,08 m")
	return face("Clemence", 5.6, 0.4, 0), 46
end)
plan(T(28), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Clemence", 0.72)
	debout("Jade", Rx(0, 2), 180, {"deux_mains"}, "s_fermes", "s_sourire")
	surEpaules(180, "s_fermes", "s_rire")
	return vue(Rx(0, 12) + V3(0, 4.4, 0), Rx(0, 2) + V3(0, 3.6, 0)), 48
end)
-- 29. Et quand on me demande si elle est lourde, je dis non.
plan(T(29), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Clemence", 0.72)
	debout("Jade", Rx(0, 2), 160, {"deux_mains"}, "s_normal", "s_petit_sourire")
	surEpaules(160, "s_normal", "s_sourire")
	debout("Vieux3", Rx(4.6, 3.4), -130, {"montre"}, "s_sceptique", "s_o")
	return vue(Rx(2, 13) + V3(0, 4.4, 0), Rx(2, 2.6) + V3(0, 3.4, 0)), 50
end)
-- 30. Moins un.
plan(T(30), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); taille("Clemence", 0.72)
	debout("Jade", Rx(0, 2), 180, {"deux_mains"}, "s_malin", "s_smirk"); jadeTag("1,51 m")
	surEpaules(180, "s_fermes", "s_sourire")
	return face("Jade", 8, 1.2, 0), 48
end)

return F.E
