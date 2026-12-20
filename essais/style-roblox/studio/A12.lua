-- « Dans cette ville… » : tu dois choisir ton camp, pain au chocolat ou chocolatine (22/11/2026, 67 s).
-- Deux portes, deux files, deux maires… et derrière le comptoir, un seul four, deux prix. Question finale au spectateur.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A12Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local M = F.MAIRIE
local ROUGE, JAUNE, VIOLET, GRIS = F.MAX.rouge, F.MAX.jaune, F.MAX.violet, F.MAX.gris
local BLEU = C(50, 110, 220)
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)
local VIENNOISERIE = C(200, 135, 60)
local O = V3(2500, -20, 0)           -- maison
local B = V3(2500, -20, 40)          -- arrière-boutique

--- façade de la boulangerie aux deux portes, sur la rue
local function facade()
	bloc("Facade", CFrame.new(Rx(0, -12) + V3(0, 6, 0)), V3(16, 12, 0.6), C(245, 230, 200), Enum.Material.Plaster)
	panneau("Enseigne", Rx(0, -11.6) + V3(0, 10, 0), Rx(0, 10) + V3(0, 8, 0), V3(8, 1.4, 0.1), "BOULANGERIE", C(120, 70, 40), C(255, 230, 170))
	bloc("PorteG", CFrame.new(Rx(-3.5, -11.6) + V3(0, 3.2, 0)), V3(3, 6.4, 0.2), C(110, 70, 40), Enum.Material.Wood)
	bloc("PorteD", CFrame.new(Rx(3.5, -11.6) + V3(0, 3.2, 0)), V3(3, 6.4, 0.2), C(110, 70, 40), Enum.Material.Wood)
	panneau("SigneG", Rx(-3.5, -11.5) + V3(0, 7.6, 0), Rx(-3.5, 10) + V3(0, 6, 0), V3(4.4, 1.2, 0.1), "PAIN AU CHOCOLAT", BLEU, BLANC)
	panneau("SigneD", Rx(3.5, -11.5) + V3(0, 7.6, 0), Rx(3.5, 10) + V3(0, 6, 0), V3(4.4, 1.2, 0.1), "CHOCOLATINE", ROUGE, BLANC)
end
--- les deux files : de dos vers leur porte, ou tournées l'une vers l'autre (« on ne se parle pas »)
local GAUCHE, DROITE = {"Jeune1", "Vieux1", "Jeune3"}, {"Jeune2", "Vieux2", "Jeune4"}
local function files(regard)
	for k, n in ipairs(GAUCHE) do debout(n, Rx(-3.5, -9 + k * 1.9), regard and -90 or 0, nil, "s_colere", "s_ligne") end
	for k, n in ipairs(DROITE) do debout(n, Rx(3.5, -9 + k * 1.9), regard and 90 or 0, nil, "s_colere", "s_ligne") end
end
local function viennoiserie(nom, pos)
	bloc(nom, CFrame.new(pos), V3(1, 0.4, 0.6), VIENNOISERIE)
	bloc(nom .. "B", CFrame.new(pos + V3(0, 0.21, 0)), V3(0.9, 0.04, 0.12), C(80, 40, 20))
end
local function boutique()
	bloc("BoSol", CFrame.new(B + V3(0, -0.5, 0)), V3(20, 1, 16), C(200, 190, 175), Enum.Material.Marble)
	bloc("BoMur", CFrame.new(B + V3(0, 6, -8)), V3(20, 13, 0.6), C(240, 225, 200))
	bloc("BoMurG", CFrame.new(B + V3(-10, 6, 0)), V3(0.6, 13, 16), C(230, 215, 190))
	bloc("BoMurD", CFrame.new(B + V3(10, 6, 0)), V3(0.6, 13, 16), C(230, 215, 190))
	bloc("Four", CFrame.new(B + V3(0, 3.2, -6.6)), V3(6, 6.4, 2.4), C(110, 110, 120), Enum.Material.Metal)
	bloc("FourBouche", CFrame.new(B + V3(0, 3, -5.35)), V3(3.6, 1.6, 0.1), C(200, 90, 30))
	bloc("Comptoir", CFrame.new(B + V3(0, 1.6, 0)), V3(9, 3.2, 2.2), C(150, 100, 60), Enum.Material.Wood)
	for k, x in ipairs({-2.4, 2.4}) do
		bloc("Panier" .. k, CFrame.new(B + V3(x, 3.45, 0)), V3(3, 0.5, 1.6), C(190, 150, 90), Enum.Material.Fabric)
		for i = 1, 3 do viennoiserie("V" .. k .. i, B + V3(x - 1.4 + i * 0.7, 3.9, (i % 2) * 0.3 - 0.15)) end
	end
end
local function etiquettes(prix)
	panneau("EtG", B + V3(-1.7, 5, 0.6), B + V3(0, 5, 10), V3(2.8, prix and 1.3 or 0.8, 0.1), prix and "PAIN AU CHOC.\n1,20 €" or "PAIN AU CHOC.", BLEU, BLANC)
	panneau("EtD", B + V3(1.7, 5, 0.6), B + V3(0, 5, 10), V3(2.8, prix and 1.3 or 0.8, 0.1), prix and "CHOCOLATINE\n1,80 €" or "CHOCOLATINE", ROUGE, BLANC)
end
local function salon()
	bloc("MoSol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("MoMur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(235, 215, 190))
	bloc("MoMurG", CFrame.new(O + V3(-12, 6, 0)), V3(0.6, 13, 18), C(225, 205, 180))
	bloc("MoMurD", CFrame.new(O + V3(12, 6, 0)), V3(0.6, 13, 18), C(225, 205, 180))
end
local function camps(nomG, nomD, regard)
	debout(nomG, O + V3(-2, 0, -2), regard and -140 or 160, nil, "s_colere", "s_ligne")
	debout(nomD, O + V3(2, 0, -2), regard and 140 or 200, nil, "s_colere", "s_ligne")
end

-- 1. Tu dois choisir ton camp : pain au chocolat ou chocolatine.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); facade(); files(false)
	debout("Leo", Rx(0, -4), 180, nil, "s_sceptique", "s_ligne")
	return vue(Rx(0, 12) + V3(0, 6.4, 0), Rx(0, -7) + V3(0, 5.2, 0)), 58
end)
-- 2. Une seule boulangerie. Deux portes. Deux files.
plan(T(2), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); facade(); files(false); flou(10)
	return vue(Rx(0, 6) + V3(0, 7, 0), Rx(0, -11) + V3(0, 6.6, 0)), 56
end)
-- 3. À gauche, les « pain au chocolat ». À droite, les « chocolatine ». On ne se parle pas.
plan(T(3), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); facade(); files(true)
	etiquette("Vieux1", "PAIN AU CHOC.", "", BLEU); etiquette("Vieux2", "CHOCOLATINE", "", ROUGE)
	return vue(Rx(0, 11) + V3(0, 6.4, 0), Rx(0, -5.5) + V3(0, 4.4, 0)), 56
end)
-- 4. Deux cantines, deux tribunes, deux tournées.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	bloc("MurC", CFrame.new(Rx(-20, -12) + V3(0, 6, 0)), V3(14, 12, 0.6), C(220, 230, 240))
	panneau("CantA", Rx(-23, -11.6) + V3(0, 6.4, 0), Rx(-20, 8) + V3(0, 5, 0), V3(5, 2.4, 0.1), "CANTINE A\nPAIN AU CHOC.", BLEU, BLANC)
	panneau("CantB", Rx(-17, -11.6) + V3(0, 6.4, 0), Rx(-20, 8) + V3(0, 5, 0), V3(5, 2.4, 0.1), "CANTINE B\nCHOCOLATINE", ROUGE, BLANC)
	debout("Jeune5", Rx(-23, -8), 180, {"tient"}, "s_colere", "s_ligne"); debout("Jeune6", Rx(-17, -8), 180, {"tient"}, "s_colere", "s_ligne")
	bloc("Muret", CFrame.new(Rx(-20, -8) + V3(0, 1.2, 0)), V3(0.6, 2.4, 6), C(180, 180, 190))
	return vue(Rx(-20, 5) + V3(0, 5.4, 0), Rx(-20, -9) + V3(0, 4.2, 0)), 56
end)
-- 5. Deux maires : ils se croisent dans l'escalier, sans bonjour.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(8)
	debout("Maire", Rx(-31.4, -6), -125, nil, "s_colere", "s_ligne"); etiquette("Maire", "MAIRE N°1", "pain au choc.", BLEU)
	debout("Vieux4", Rx(-28.6, -6), 125, nil, "s_colere", "s_ligne"); etiquette("Vieux4", "MAIRE N°2", "chocolatine", ROUGE)
	bloc("Escalier", CFrame.new(Rx(-30, -9) + V3(0, 0.6, 0)), V3(8, 1.2, 2), C(200, 200, 205), Enum.Material.Concrete)
	panneau("Mairie", Rx(-30, -11) + V3(0, 7.4, 0), Rx(-30, 4) + V3(0, 5, 0), V3(4.4, 1.2, 0.1), "MAIRIE", C(40, 60, 140), BLANC)
	return vue(Rx(-30, 4) + V3(0, 5, 0), Rx(-30, -6.5) + V3(0, 4, 0)), 52
end)
-- 6. Même les pigeons ont choisi.
plan(T(6), "rapide", 1.12, {0.5, 0.6}, nil, function()
	lum("jour")
	local o = Rx(10, -4)
	bloc("Frontiere", CFrame.new(o + V3(0, 0.03, 0)), V3(0.3, 0.06, 8), BLANC)
	for i = 1, 4 do
		local x = i <= 2 and -2.4 or 2.4
		local p = o + V3(x + (i % 2) * 1.2 - 0.6, 0.5, (i % 2) * 1.6 - 0.8)
		bloc("Pigeon" .. i, CFrame.new(p + V3(0, 0.3, 0)), V3(1.8, 1.4, 1), C(95, 105, 140))
		bloc("PigeonTete" .. i, CFrame.new(p + V3(x < 0 and 1 or -1, 1.2, 0)), V3(0.8, 0.8, 0.8), C(120, 130, 150))
		bloc("PigeonBec" .. i, CFrame.new(p + V3(x < 0 and 1.5 or -1.5, 1.1, 0)), V3(0.3, 0.2, 0.2), C(240, 170, 50))
	end
	for i = 1, 5 do bloc("Miette" .. i, CFrame.new(o + V3(0.6 + i * 0.3, 0.08, (i % 3) * 0.6 - 0.6)), V3(0.25, 0.15, 0.25), VIENNOISERIE) end
	panneau("Front", o + V3(0, 3.2, -2.5), o + V3(0, 3, 8), V3(3.2, 0.9, 0.1), "FRONTIÈRE", BLANC, GRIS)
	return vue(o + V3(0, 2.8, 6), o + V3(0, 1.2, 0)), 54
end)
-- 7. Le dimanche, les deux camps se lancent des croissants par-dessus la rue.
plan(T(7), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Jeune1", Rx(-3.4, -3), -120, {"montre"}, "s_colere", "s_dents"); debout("Vieux1", Rx(-4, -5.5), -100, {"bras_leves"}, "s_colere", "s_grand_o")
	debout("Jeune2", Rx(3.4, -3), 120, {"montre"}, "s_colere", "s_dents"); debout("Vieux2", Rx(4, -5.5), 100, {"bras_leves"}, "s_colere", "s_grand_o")
	for i = 1, 4 do
		bloc("Croissant" .. i, CFrame.new(Rx(-3 + i * 1.2, -4) + V3(0, 6.5 + math.sin(i) * 1.2, 0)) * CFrame.Angles(0, 0, math.rad(i * 40)), V3(1.3, 0.6, 0.6), C(225, 165, 70), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	end
	panneau("Rien", Rx(0, -4) + V3(0, 9.6, 0), Rx(0, 12) + V3(0, 6, 0), V3(5.4, 1.1, 0.1), "LE CROISSANT : « ET MOI ? »", BLANC, GRIS)
	return vue(Rx(0, 12) + V3(0, 6, 0), Rx(0, -4) + V3(0, 5, 0)), 58
end)
-- 8. Moi, c'est Léo. Et chez moi, c'est la guerre.
plan(T(8), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("interieur"); salon(); flou(6)
	debout("Leo", O + V3(0, 0, 2), 180, {"hausse"}, "s_sceptique", "s_ligne"); etiquette("Leo", "LÉO", "chez moi : la guerre", JAUNE)
	return face("Leo", 7.5, 0.9, 0.4), 48
end)
-- 9-11. Maman : pain au chocolat. Papi : chocolatine.
plan(T(9), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); salon()
	camps("Mere", "Papi", true)
	etiquette("Mere", "MAMAN", "pain au chocolat", BLEU); etiquette("Papi", "PAPI", "chocolatine", ROUGE)
	return vue(O + V3(0, 5, 9), O + V3(0, 3.6, -2)), 52
end)
plan(T(10), "rapide", 1.15, {0.5, 0.42}, "mere", function(ouvert)
	lum("interieur"); salon(); flou(6)
	debout("Mere", O + V3(-2, 0, -2), 160, {"montre"}, "s_colere", ouvert and "s_ouverte" or "s_ligne")
	return face("Mere", 6, 0.8, 0), 44
end)
plan(T(11), "rapide", 1.15, {0.5, 0.42}, "papi", function(ouvert)
	lum("interieur"); salon(); flou(6)
	debout("Papi", O + V3(2, 0, -2), 200, {"montre"}, "s_colere", ouvert and "s_ouverte" or "s_ligne")
	return face("Papi", 6, 0.8, 0), 44
end)
-- 12. À Noël, dos à dos. Pendant 6 heures.
plan(T(12), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir"); salon()
	bloc("Table", CFrame.new(O + V3(0, 1.6, -1)), V3(8, 0.3, 3), C(130, 85, 50), Enum.Material.Wood)
	bloc("Nappe", CFrame.new(O + V3(0, 1.78, -1)), V3(8.2, 0.05, 3.2), C(200, 40, 40), Enum.Material.Fabric)
	assis("Mere", O + V3(-0.9, 0, 1.2), 90, "s_colere", "s_ligne"); assis("Papi", O + V3(0.9, 0, 1.2), -90, "s_colere", "s_ligne")
	panneau("Six", O + V3(4.5, 7, -8.6), O + V3(0, 5, 10), V3(2.8, 1.4, 0.1), "6 H", BLANC, NOIR)
	return vue(O + V3(0, 5, 10), O + V3(0, 3, 0)), 50
end)
-- 13. Le sapin coupé en deux. La bûche : personne n'a osé lui donner de nom.
plan(T(13), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); salon()
	for k, x in ipairs({-1.4, 1.4}) do
		for e = 1, 3 do
			bloc("Sapin" .. k .. e, CFrame.new(O + V3(-5 + x, 1.5 + e * 1.8, -6)), V3(2.8 - e * 0.6, 1.8, 4.2 - e * 1.1), C(70, 175, 90), Enum.Material.SmoothPlastic)
		end
	end
	panneau("SapG", O + V3(-6.4, 8.6, -5.6), O + V3(-2, 5, 10), V3(2.6, 0.8, 0.1), "PAIN AU CHOC.", BLEU, BLANC)
	panneau("SapD", O + V3(-3.6, 8.6, -5.6), O + V3(-2, 5, 10), V3(2.6, 0.8, 0.1), "CHOCOLATINE", ROUGE, BLANC)
	bloc("Table", CFrame.new(O + V3(1.5, 1.6, -3)), V3(4, 0.3, 2.4), C(130, 85, 50), Enum.Material.Wood)
	bloc("Buche", CFrame.new(O + V3(1.5, 2.15, -3)), V3(2.4, 0.8, 0.8), C(100, 60, 30), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	panneau("Sans", O + V3(1.5, 3.6, -3), O + V3(-1, 5, 10), V3(2.2, 0.8, 0.1), "« … ? »", BLANC, GRIS)
	return vue(O + V3(-2.5, 5.6, 6.5), O + V3(-2.5, 4.6, -5)), 56
end)
-- 14. Maman m'a envoyé à la boulangerie. Papi aussi. En même temps.
plan(T(14), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); salon()
	debout("Mere", O + V3(-2.3, 0, -1), -130, {"montre"}, "s_colere", "s_ouverte")
	debout("Papi", O + V3(2.3, 0, -1), 130, {"montre"}, "s_colere", "s_ouverte")
	debout("Leo", O + V3(0, 0, -1.6), 180, nil, "s_peur", "s_vague")
	return vue(O + V3(0, 5, 10), O + V3(0, 3.6, -1)), 52
end)
-- 15. Devant les deux portes, je n'ai pas su choisir.
plan(T(15), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); facade()
	debout("Leo", Rx(0, -6), 0, nil, "s_sceptique", "s_ligne")
	return vue(Rx(0, 3) + V3(0, 5.6, 0), Rx(0, -11) + V3(0, 6, 0)), 56
end)
-- 16. Alors je suis passé par derrière.
plan(T(16), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	bloc("Ruelle", CFrame.new(Rx(14, -12) + V3(0, 6, 0)), V3(10, 12, 0.6), C(170, 160, 150), Enum.Material.Brick)
	bloc("PorteArr", CFrame.new(Rx(14, -11.6) + V3(0, 3.2, 0)), V3(3, 6.4, 0.2), C(90, 90, 100), Enum.Material.Metal)
	panneau("Livr", Rx(14, -11.5) + V3(0, 7.2, 0), Rx(14, 6) + V3(0, 5, 0), V3(3.6, 0.9, 0.1), "LIVRAISONS", C(250, 200, 40), NOIR)
	P.poser("Leo", P.racine(Rx(12.4, -9.5), -45), Kit.marche(0.12, 34)); P.visage("Leo", "s_malin", "s_smirk")
	return vue(Rx(14, 3) + V3(0, 4.8, 0), Rx(13.4, -10) + V3(0, 3.6, 0)), 54
end)
-- 17. Derrière le comptoir, un seul four.
plan(T(17), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); boutique()
	panneau("Un", B + V3(0, 7.6, -5.3), B + V3(0, 5, 10), V3(3.6, 1.1, 0.1), "1 SEUL FOUR", BLANC, NOIR)
	debout("Leo", B + V3(4, 0, -3.6), 150, nil, "s_surpris", "s_grand_o")
	return vue(B + V3(1.5, 6, 13), B + V3(0.6, 4.4, -3)), 56
end)
-- 18. Les mêmes viennoiseries, dans deux paniers, deux étiquettes.
plan(T(18), "pousse", 1.12, {0.5, 0.55}, nil, function()
	lum("interieur"); boutique(); etiquettes(false)
	return vue(B + V3(0, 7, 14), B + V3(0, 4.2, 0)), 50
end)
-- 19. À gauche : 1,20 €. À droite : 1,80 €.
plan(T(19), "rapide", 1.15, {0.5, 0.55}, nil, function()
	lum("interieur"); boutique(); etiquettes(true); flou(6)
	return vue(B + V3(0, 6, 11.5), B + V3(0, 4.6, 0)), 46
end)
-- 20-21. Le clin d'œil du boulanger : « Chut. Tu veux un croissant ? »
plan(T(20), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("interieur"); boutique(); flou(6)
	debout("Boulanger", B + V3(0, 0, -2.6), 180, nil, "s_cligne", "s_smirk")
	return face("Boulanger", 6.5, 0.8, 0.3), 46
end)
plan(T(21), "pousse", 1.12, {0.5, 0.42}, "boulanger", function(ouvert)
	lum("interieur"); boutique(); flou(6)
	debout("Boulanger", B + V3(0, 0, -2.6), 180, {"main_tendue"}, "s_malin", ouvert and "s_ouverte" or "s_smirk")
	bloc("Offert", CFrame.new(F.tete("Boulanger") + V3(0.2, -1.6, 2.6)) * CFrame.Angles(0, 0, math.rad(20)), V3(1.3, 0.6, 0.6), C(225, 165, 70), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	return face("Boulanger", 7, 0.8, 0), 46
end)
-- 22. Même viennoiserie. Deux prix. Le boulanger est très riche.
plan(T(22), "secousse", 1.1, {0.5, 0.45}, nil, function()
	lum("interieur"); boutique(); flou(7)
	debout("Boulanger", B + V3(0, 0, -2.6), 180, {"bras_leves"}, "s_fermes", "s_rire"); etiquette("Boulanger", "LE BOULANGER", "très riche", VIOLET)
	for i = 1, 8 do bloc("Billet" .. i, CFrame.new(B + V3(-3 + i * 0.7, 6 + (i % 3), -2 + (i % 2))) * CFrame.Angles(0, 0, math.rad(i * 35)), V3(1, 0.05, 0.5), C(120, 190, 110)) end
	return face("Boulanger", 8.5, 1.2, 0), 50
end)
-- 23. Et toi, tu es quel camp ?
plan(T(23), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); facade(); flou(7)
	debout("Leo", Rx(0, -5), 180, {"deux_mains"}, "s_malin", "s_sourire")
	viennoiserie("Dans", F.tete("Leo") + V3(0, -1.9, 1.3))
	return face("Leo", 7, 0.8, 0), 48
end)

return F.E
