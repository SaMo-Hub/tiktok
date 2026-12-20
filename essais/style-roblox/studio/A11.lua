-- « Dans cette ville… » : chaque fois que tu craques, tu gagnes 100 € (22/11/2026, 70 s).
-- Léo ne craque jamais… jusqu'à Rose, la nouvelle. Et derrière lui : « Crac. » Elle a craqué aussi.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A11Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local M, BOUL = F.MAIRIE, -22.95
local ROUGE, JAUNE, BLEU, VERT, VIOLET = F.MAX.rouge, F.MAX.jaune, F.MAX.bleu, F.MAX.vert, F.MAX.violet
local O = V3(2500, -20, 0)          -- maison : cuisine-salon
local TV = O + V3(0, 0, 40)         -- plateau télé
local ROSE = C(220, 80, 130)
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)

local function sol(x, z, depuis)
	local rp = RaycastParams.new(); rp.FilterDescendantsInstances = {P.Ac, workspace:FindFirstChild("Accessoires")}; rp.FilterType = Enum.RaycastFilterType.Exclude
	local r = workspace:Raycast(V3(x, depuis or -10, z), V3(0, -30, 0), rp)
	return r and r.Position.Y or -22
end
local CS = sol(407, -12, -12)
local CL = V3(407, CS, -12)         -- salle de classe

local function maison()
	bloc("MoSol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("MoMur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(235, 215, 190))
	bloc("MoMurG", CFrame.new(O + V3(-12, 6, 0)), V3(0.6, 13, 18), C(225, 205, 180))
	bloc("MoMurD", CFrame.new(O + V3(12, 6, 0)), V3(0.6, 13, 18), C(225, 205, 180))
end
local function plateau(texte)
	bloc("Plateau", CFrame.new(TV + V3(0, 5, -3)), V3(14, 10, 0.4), C(40, 60, 140))
	bloc("Bureau", CFrame.new(TV + V3(0, 1.4, 1.6)), V3(6, 2.8, 2), C(230, 230, 240))
	panneau("Bandeau", TV + V3(0, 8.2, -2.7), TV + V3(0, 6, 10), V3(10, 1.4, 0.1), texte, ROUGE, BLANC)
end
local function classe(tableau)
	panneau("Tableau", CL + V3(0, 5.2, -4.3), CL + V3(0, 5.2, 20), V3(8, 3, 0.2), tableau, C(40, 80, 55), BLANC)
end
local function vertical(nom, pos, haut, rayon, couleur, mat)
	bloc(nom, CFrame.new(pos) * CFrame.Angles(0, 0, math.rad(90)), V3(haut, rayon * 2, rayon * 2), couleur, mat or Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
end
local function gain(nom, texte, haut)
	etiquette(nom, texte, haut or "", VERT)
end

-- 1-2. Chaque fois que tu craques, tu gagnes 100 €. Crac ! C'est la loi.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 16) + V3(0, 5, 0)
	panneau("Loi", Rx(0, -9) + V3(0, 8.6, 0), cam, V3(7.4, 2.6, 0.3), "TU CRAQUES ?\n+100 €", VERT, BLANC)
	debout("Jeune1", Rx(-2.6, -2), 160, {"deux_mains"}, "s_fermes", "s_dents"); gain("Jeune1", "+100 €")
	debout("Vieux1", Rx(2.8, -2.4), 200, {"hausse"}, "s_fermes", "s_rire"); gain("Vieux1", "+100 €")
	debout("Leo", Rx(4.6, -0.5), 200, nil, "s_sceptique", "s_ligne")
	return vue(cam, Rx(0.8, -3) + V3(0, 5.4, 0)), 58
end)
plan(T(2), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Jeune1", Rx(-2.6, -2), 180, {"deux_mains"}, "s_fermes", "s_dents"); etiquette("Jeune1", "CRAC !", "+100 €", VERT)
	return face("Jeune1", 7, 0.9, 0), 48
end)
-- 3. Maman craque pour un éclair au chocolat. Tous les jours, à 16 h.
plan(T(3), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); maison(); flou(7)
	debout("Mere", O + V3(0, 0, -2), 180, {"tient"}, "s_coeur", "s_sourire"); etiquette("Mere", "MAMAN", "16 h pile", ROSE)
	bloc("Eclair", CFrame.new(F.tete("Mere") + V3(0.9, -1.5, 1)), V3(1.6, 0.5, 0.5), C(110, 65, 35))
	panneau("Horloge", O + V3(4, 7.5, -8.6), O + V3(4, 7, 6), V3(2.4, 2.4, 0.1), "16:00", BLANC, NOIR)
	return face("Mere", 8, 0.9, 0.5), 50
end)
-- 4. Le boulanger craque ses doigts avant chaque baguette. Il a une piscine.
plan(T(4), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	local o = V3(-400, BOUL, 10)
	bloc("Piscine", CFrame.new(o + V3(0, 0.3, 0)), V3(10, 0.6, 6), C(60, 170, 230), Enum.Material.Glass)
	bloc("Bord", CFrame.new(o + V3(0, 0.15, 0)), V3(11, 0.3, 7), BLANC)
	debout("Boulanger", o + V3(0, 0, 0), 180, {"deux_mains"}, "s_fermes", "s_rire"); etiquette("Boulanger", "BOULANGER", "piscine ✓", VERT)
	bloc("Bouee", CFrame.new(o + V3(0, 2.4, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.6, 2.6, 2.6), C(250, 90, 90), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	return vue(o + V3(0, 4.6, 8.5), o + V3(0, 3.4, 0)), 52
end)
-- 5. Le maire craque à la télé tous les mardis. C'est noté dans son agenda.
plan(T(5), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); flou(7)
	plateau("MARDI · LE MAIRE CRAQUE")
	debout("Maire", TV + V3(-1, 0, 0), 180, {"deux_mains"}, "s_pleure", "s_vague")
	panneau("Agenda", TV + V3(3.2, 4.2, 0.8), TV + V3(2, 4, 10), V3(3, 2.4, 0.1), "MARDI\n20 h : craquer", BLANC, NOIR)
	return vue(TV + V3(1.1, 5, 12.5), TV + V3(1.1, 4, 0)), 52
end)
-- 6. Papi craque du dos en se levant. Il est millionnaire.
plan(T(6), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); maison(); flou(7)
	debout("Papi", O + V3(-3, 0, -1), 180, {"hausse"}, "s_fermes", "s_dents"); etiquette("Papi", "PAPI", "1 000 000 €", VIOLET)
	for i = 1, 6 do bloc("Lingot" .. i, CFrame.new(O + V3(-1 + (i % 3) * 1.3, 0.35 + math.floor((i - 1) / 3) * 0.7, 0)), V3(1.2, 0.6, 0.6), C(240, 200, 60), Enum.Material.Metal) end
	return face("Papi", 8, 0.9, 0.8), 50
end)
-- 7. Le chat des voisins craque pour ses croquettes. Il a un compte en banque.
plan(T(7), "rapide", 1.12, {0.5, 0.55}, nil, function()
	lum("jour")
	local o = Rx(-14, -6)
	bloc("Chat", CFrame.new(o + V3(0, 0.6, 0)), V3(1.8, 1, 1), C(240, 150, 60))
	bloc("ChatTete", CFrame.new(o + V3(-1.1, 1.4, 0)), V3(1, 1, 1), C(240, 150, 60))
	bloc("ChatOreille1", CFrame.new(o + V3(-1.1, 2, 0.3)), V3(0.3, 0.4, 0.3), C(240, 150, 60))
	bloc("ChatOreille2", CFrame.new(o + V3(-1.1, 2, -0.3)), V3(0.3, 0.4, 0.3), C(240, 150, 60))
	bloc("Gamelle", CFrame.new(o + V3(-2.3, 0.2, 0)), V3(1.1, 0.4, 1.1), C(220, 60, 60))
	panneau("Carte", o + V3(1.6, 2.6, -1), o + V3(0, 2.6, 9), V3(2.6, 1.6, 0.1), "BANQUE\nCOMPTE : LE CHAT", C(40, 90, 200), BLANC)
	return vue(o + V3(0.2, 2.8, 10), o + V3(0.2, 1.6, 0)), 52
end)
-- 8. Moi, c'est Léo. Je ne craque jamais. Zéro euro.
plan(T(8), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, nil, "s_normal", "s_ligne"); etiquette("Leo", "LÉO", "0 €", JAUNE)
	return face("Leo", 7.5, 0.9, 0.4), 48
end)
-- 9. J'ai essayé de craquer mes doigts. Rien. Pas un bruit.
plan(T(9), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(5)
	debout("Leo", Rx(0, -9), 180, {"deux_mains"}, "s_colere", "s_dents"); etiquette("Leo", "BRUIT", "0 décibel", F.MAX.gris)
	return face("Leo", 6.5, 0.8, 0), 46
end)
-- 10. Devant une glace trois boules, resté calme. La glace a fondu. Moi, non.
plan(T(10), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, {"tient"}, "s_fermes", "s_petit_sourire")
	local m = F.tete("Leo") + V3(0.9, -1.6, 1)
	vertical("Cornet", m, 0.9, 0.3, C(220, 170, 100))
	bloc("Flaque", CFrame.new(Rx(0.9, -7.6) + V3(0, 0.05, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.1, 2.4, 2.4), C(250, 200, 220), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	panneau("Fondu", Rx(1.5, -7.2) + V3(0, 1.2, 0), Rx(0.6, -1.5) + V3(0, 4.4, 0), V3(2, 0.7, 0.1), "3 BOULES → 0", BLANC, ROUGE)
	return vue(Rx(0.6, -1.5) + V3(0, 4.4, 0), Rx(0.6, -9) + V3(0, 2.6, 0)), 50
end)
-- 11. Au contrôle de maths, toute la classe a craqué.
plan(T(11), "pousse", 1.1, {0.5, 0.45}, nil, function()
	lum("interieur")
	classe("CONTRÔLE DE MATHS\n∫ x² dx = ?")
	debout("Prof", CL + V3(-2.6, 0, -2), 180, {"montre_cote"}, "s_malin", "s_smirk")
	assis("Jeune4", CL + V3(-3, 0, 6), 0, "s_pleure", "s_vague"); assis("Jeune5", CL + V3(3, 0, 6), 0, "s_pleure", "s_grand_o")
	assis("Jeune6", CL + V3(-3, 0, 10), 0, "s_colere", "s_dents"); assis("Jeune7", CL + V3(3, 0, 10), 0, "s_pleure", "s_vague")
	return vue(CL + V3(0, 8.5, 18), CL + V3(0, 3.6, 0)), 54
end)
-- 12. Crac ! 100 €. 30 élèves. 3 000 €.
plan(T(12), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("interieur")
	classe("CONTRÔLE DE MATHS\n∫ x² dx = ?")
	for k, n in ipairs({"Jeune4", "Jeune5", "Jeune6", "Jeune7"}) do
		assis(n, CL + V3(k % 2 == 1 and -3 or 3, 0, k <= 2 and 6 or 10), 180, "s_pleure", "s_vague"); gain(n, "+100 €")
	end
	panneau("Total", CL + V3(0, 9.4, 4), CL + V3(0, 6, 24), V3(6, 1.6, 0.1), "CLASSE : +3 000 €", VERT, BLANC)
	return vue(CL + V3(0, 7, 22), CL + V3(0, 4.6, 6)), 54
end)
-- 13. Moi, j'avais fini en dix minutes. Zéro euro.
plan(T(13), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); flou(6)
	assis("Leo", CL + V3(0, 0, 8), 180, "s_blase", "s_ligne", {"deux_mains"}); etiquette("Leo", "LÉO", "20/20 · 0 €", JAUNE)
	return face("Leo", 6.5, 0.6, 0.4), 48
end)
-- 14. Même le prof a craqué. Il s'est acheté une moto.
plan(T(14), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local o = Rx(6, -4)
	bloc("Moto", CFrame.new(o + V3(0, 1.4, 0)), V3(1, 1, 4), ROUGE)
	for k, z in ipairs({-1.6, 1.6}) do bloc("Roue" .. k, CFrame.new(o + V3(0, 0.8, z)), V3(0.5, 1.6, 1.6), NOIR, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder) end
	assis("Prof", o + V3(0, 1.2, 0.3), 180, "s_fermes", "s_rire", {"deux_mains"}); etiquette("Prof", "LE PROF", "a craqué aussi", VERT)
	return vue(o + V3(5, 4.8, 11), o + V3(0, 2.8, 0)), 50
end)
-- 15-16. Papi m'a pris à part. « Un jour, tu craqueras, gamin. Pour de vrai. »
plan(T(15), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir")
	debout("Papi", Rx(-1.6, -6), -110, nil, "s_fermes", "s_ligne"); debout("Leo", Rx(1.6, -6), 110, nil, "s_sceptique", "s_ligne")
	return vue(Rx(0, 4) + V3(0, 4.4, 0), Rx(0, -6) + V3(0, 3.2, 0)), 50
end)
plan(T(16), "pousse", 1.12, {0.5, 0.42}, "papi", function(ouvert)
	lum("soir"); flou(6)
	debout("Papi", Rx(-1.6, -6), 160, {"montre"}, "s_sceptique", ouvert and "s_ouverte" or "s_ligne")
	return face("Papi", 7, 0.9, 0.3), 46
end)
-- 17-18. Lundi, Rose est arrivée au collège. « Tu me prêtes un stylo ? »
plan(T(17), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); flou(9)
	classe("BIENVENUE ROSE")
	debout("Rose", CL + V3(-1.5, 0, 10.5), 180, {"salut"}, "s_normal", "s_sourire"); etiquette("Rose", "ROSE", "la nouvelle", ROSE)
	assis("Leo", CL + V3(-0.3, 0, 22.3), 0, "s_normal", "s_ligne")
	return vue(CL + V3(0.6, 6.4, 27), CL + V3(-1, 3.8, 10.5)), 50
end)
plan(T(18), "pousse", 1.15, {0.5, 0.42}, "rose", function(ouvert)
	lum("interieur"); flou(6)
	debout("Rose", CL + V3(-1, 0, 11.5), 180, {"main_tendue"}, "s_normal", ouvert and "s_ouverte" or "s_sourire")
	return face("Rose", 6.5, 0.8, 0.3), 46
end)
-- 19. Et là… Crac !
plan(T(19), "secousse", 1.1, {0.5, 0.42}, nil, function()
	lum("interieur"); flou(5)
	assis("Leo", CL + V3(0, 0, 8), 180, "s_coeur", "s_grand_o"); etiquette("Leo", "CRAC !", "", ROUGE)
	return face("Leo", 7.5, 0.9, 0), 48
end)
-- 20. 100. 200. 500. Le compteur ne s'arrêtait plus.
plan(T(20), "rapide", 1.15, {0.5, 0.4}, nil, function()
	lum("interieur"); flou(6)
	debout("Leo", CL + V3(0, 0, 8), 180, {"bras_leves"}, "s_coeur", "s_grand_o"); etiquette("Leo", "+500 €", "et ça monte", VERT)
	return face("Leo", 7.5, 1, 0), 48
end)
-- 21. Devant tout le collège. 1 000 €. 2 000.
plan(T(21), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 14) + V3(0, 5.4, 0)
	debout("Leo", Rx(0, -4), 180, nil, "s_coeur", "s_grand_o")
	panneau("Compteur", Rx(0, -4) + V3(0, 8.6, 0), cam, V3(5, 1.6, 0.1), "+2 000 €", VERT, BLANC)
	for k, n in ipairs({"Jeune1", "Jeune2", "Jeune3", "Jeune4", "Jeune5", "Prof"}) do
		debout(n, Rx(-6 + (k - 1) * 2.4, k % 2 == 0 and -8.5 or -7), 180, nil, "s_surpris", "s_grand_o")
	end
	panneau("College", Rx(0, -13) + V3(0, 7.4, 0), cam, V3(6, 1.4, 0.2), "COLLÈGE", BLEU, BLANC)
	return vue(cam, Rx(0, -5) + V3(0, 4, 0)), 56
end)
-- 22-23. Le soir même, le maire à la télé : « Le petit Léo craque pour la nouvelle. »
plan(T(22), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); maison()
	bloc("Canape", CFrame.new(O + V3(-4, 1.2, 2)), V3(7, 2.4, 2.6), C(80, 110, 170), Enum.Material.Fabric)
	panneau("Tele", O + V3(-4, 4.6, -8.4), O + V3(-4, 4.6, 6), V3(6, 3.6, 0.3), "FLASH INFO\nLÉO ♥ ?", ROUGE, BLANC)
	assis("Mere", O + V3(-5.4, 0.9, 2.4), 0, "s_surpris", "s_grand_o"); assis("Papi", O + V3(-2.6, 0.9, 2.4), 0, "s_malin", "s_smirk")
	return vue(O + V3(-4, 8, 12), O + V3(-4, 3.8, -7)), 54
end)
plan(T(23), "pousse", 1.12, {0.5, 0.45}, "maire", function(ouvert)
	lum("interieur"); flou(7)
	plateau("FLASH INFO")
	debout("Maire", TV + V3(-1, 0, 0), 180, {"montre_cote"}, "s_malin", ouvert and "s_ouverte" or "s_smirk")
	panneau("Titre", TV + V3(3.2, 4.4, 0.8), TV + V3(2, 4, 10), V3(3.4, 2.2, 0.1), "LÉO CRAQUE\nPOUR LA NOUVELLE", BLANC, ROUGE)
	return vue(TV + V3(0.8, 5, 10), TV + V3(0.8, 4, 0)), 50
end)
-- 24. J'ai voulu disparaître. Et derrière moi, un petit bruit.
plan(T(24), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	debout("Leo", Rx(0, -6), 180, {"deux_mains"}, "s_triste", "s_vague")
	debout("Rose", Rx(1.8, -10), 180, nil, "s_regard_gauche", "s_ligne")
	return vue(Rx(-1, 2) + V3(0, 4.6, 0), Rx(0.6, -7) + V3(0, 3.6, 0)), 50
end)
-- 25. Crac.
plan(T(25), "secousse", 1.1, {0.5, 0.42}, nil, function()
	lum("jour"); flou(5)
	debout("Rose", Rx(1.8, -10), 180, nil, "s_coeur", "s_grand_o"); etiquette("Rose", "CRAC.", "", ROUGE)
	return face("Rose", 7.5, 1.1, 0), 48
end)
-- 26. 100 €. Elle a craqué aussi.
plan(T(26), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("jour")
	debout("Leo", Rx(-1.2, -8), 160, nil, "s_coeur", "s_sourire"); debout("Rose", Rx(1.2, -8), 200, nil, "s_coeur", "s_sourire")
	etiquette("Rose", "+100 €", "", VERT)
	return vue(Rx(0, 1) + V3(0, 4.6, 0), Rx(0, -8) + V3(0, 3.8, 0)), 48
end)

return F.E
