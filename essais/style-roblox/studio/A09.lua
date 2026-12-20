-- « Dans cette ville… » : la bise (22/11/2026, 64 s). Le nombre de bises divise la ville ; Oliver, le correspondant
-- anglais, ne tient pas ; papi (zéro bise, il serre la main) part avec lui à Londres. Question finale au spectateur.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A09Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local M, BOUL = F.MAIRIE, -22.95
local ROUGE, JAUNE, BLEU, VERT = F.MAX.rouge, F.MAX.jaune, F.MAX.bleu, F.MAX.vert
F.acteurs({Oliver = {peau = C(242, 205, 172), haut = 607785314, bas = 129459077, cheveux = 376526888, taille = 0.92}})
table.insert(F.reset, function() Kit.rouge(P.Ac.Oliver, 0) end)
local O = V3(2300, -20, 0)
--- deux personnes qui se font la bise (face à face, 1,1 stud), étiquette « ×n » sur la première
local function bise(a, b, pos, n, ya, yb)
	debout(a, pos + V3(-0.55, 0, 0), -90, nil, ya or "s_fermes", "s_o")
	debout(b, pos + V3(0.55, 0, 0), 90, nil, yb or "s_fermes", "s_o")
	if n then etiquette(a, "× " .. n, "", ROUGE) end
end
local function salle()
	bloc("SaSol", CFrame.new(O + V3(0, -0.5, 0)), V3(26, 1, 20), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("SaMur", CFrame.new(O + V3(0, 6, -10)), V3(26, 13, 0.6), C(240, 220, 180))
	bloc("SaTable", CFrame.new(O + V3(0, 2.4, 0)), V3(14, 0.4, 4), C(150, 100, 60), Enum.Material.Wood)
	bloc("SaNappe", CFrame.new(O + V3(0, 2.62, 0)), V3(14.2, 0.05, 4.2), C(250, 250, 250), Enum.Material.Fabric)
end

-- 1. Pour dire bonjour, tout le monde se fait la bise. Tout le monde.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 16) + V3(0, 5, 0)
	panneau("Regle", Rx(0, -9) + V3(0, 6, 0), cam, V3(8, 3, 0.3), "BONJOUR\n=\nLA BISE", C(255, 245, 200), C(30, 30, 40))
	bise("Jeune1", "Jeune2", Rx(-2.2, -2), 2); bise("Vieux1", "Vieux2", Rx(2.4, -1.4), 4)
	return vue(cam, Rx(0, -3) + V3(0, 4, 0)), 52
end)
-- 2. Le boulanger. Le contrôleur. Le dentiste, juste avant de t'arracher une dent.
plan(T(2), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(8)
	bise("Boulanger", "Jeune3", V3(-400, BOUL, 5), 2)
	return vue(V3(-396.5, BOUL + 4.2, 11), V3(-400, BOUL + 3.4, 5)), 48
end)
plan(T(2) + 2.2, "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); flou(6)
	local o = Rx(22, -8)
	bise("Vieux6", "Jeune4", o, 2, "s_malin", "s_peur")
	etiquette("Vieux6", "DENTISTE", "", BLEU)
	bloc("Pince", CFrame.new(o + V3(-1.3, 3.2, 0.8)) * CFrame.Angles(0, 0, math.rad(30)), V3(1.2, 0.2, 0.2), C(190, 190, 200), Enum.Material.Metal)
	return vue(o + V3(2.6, 4.2, 7), o + V3(0, 3.4, 0)), 48
end)
-- 3. Le problème, c'est le nombre.
plan(T(3), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	debout("Jeune5", Rx(-1.4, -3), 160, {"hausse"}, "s_sceptique", "s_o"); debout("Jeune6", Rx(1.4, -3), 200, {"hausse"}, "s_sceptique", "s_vague")
	panneau("Nombre", Rx(0, -6) + V3(0, 6.4, 0), Rx(0, 8) + V3(0, 5, 0), V3(5, 1.6, 0.2), "2 ? 3 ? 4 ?", C(255, 255, 255), ROUGE)
	return vue(Rx(0, 8) + V3(0, 4.6, 0), Rx(0, -3) + V3(0, 4, 0)), 50
end)
-- 4. Rue du Nord, deux. Rue du Sud, quatre.
plan(T(4), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 14) + V3(0, 6, 0)
	panneau("Nord", Rx(-3.4, -4) + V3(0, 7, 0), cam, V3(4.4, 1.6, 0.2), "RUE DU NORD : 2", C(255, 255, 255), BLEU)
	panneau("Sud", Rx(3.4, -4) + V3(0, 7, 0), cam, V3(4.4, 1.6, 0.2), "RUE DU SUD : 4", C(255, 255, 255), ROUGE)
	bise("Jeune1", "Jeune2", Rx(-3.2, -2), nil); bise("Vieux1", "Vieux2", Rx(3.2, -2), nil)
	return vue(cam, Rx(0, -3) + V3(0, 4.4, 0)), 54
end)
-- 5. Deux voisins croisés sur le pont, au milieu. Ils y sont encore.
plan(T(5), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("soir")
	bise("Vieux3", "Vieux5", Rx(14, 2), nil, "s_blase", "s_blase")
	etiquette("Vieux3", "BISES : 1 847", "", ROUGE)
	return vue(Rx(14, 10) + V3(0, 4, 0), Rx(14, 2) + V3(0, 3.6, 0)), 48
end)
-- 6. Le maire en fait trois, pour ne fâcher personne. Ça fâche tout le monde.
plan(T(6), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(8)
	bise("Maire", "Mere", V3(-400, M, 300), 3, "s_fermes", "s_colere")
	debout("Jeune7", V3(-397, M, 302), 210, nil, "s_colere", "s_ligne")
	return vue(V3(-399, M + 4.4, 309), V3(-399.5, M + 3.4, 300.5)), 50
end)
-- 7. Moi, c'est Léo. Deux bises. Comme papa.
plan(T(7), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, nil, "s_normal", "s_sourire"); etiquette("Leo", "LÉO", "× 2", JAUNE)
	return face("Leo", 7.5, 0.9, 0.4), 48
end)
-- 8. Maman quatre. Mamie cinq. Papi zéro : il serre la main. On le surveille.
plan(T(8), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Mere", Rx(-3.6, -8), 180, nil, "s_normal", "s_sourire"); etiquette("Mere", "MAMAN", "× 4", ROUGE)
	debout("Vieux4", Rx(-1.2, -8.4), 180, nil, "s_fermes", "s_sourire"); etiquette("Vieux4", "MAMIE", "× 5", ROUGE)
	debout("Papi", Rx(1.4, -8), 180, {"main_tendue"}, "s_blase", "s_ligne"); etiquette("Papi", "PAPI", "× 0", F.MAX.gris)
	debout("Pere", Rx(4, -7.4), 200, {"telephone"}, "s_sceptique", "s_o")
	return vue(Rx(0.2, 4) + V3(0, 5, 0), Rx(0.2, -8) + V3(0, 3.6, 0)), 54
end)
-- 9-10. Lundi, mon correspondant anglais, Oliver. Il dit « hello ».
plan(T(9), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Oliver", Rx(-14, 3), 180, {"salut"}, "s_normal", "s_sourire"); etiquette("Oliver", "OLIVER", "Londres", BLEU)
	bloc("Valise", CFrame.new(Rx(-12.4, 3.4) + V3(0, 1.2, 0)), V3(1.8, 2.4, 0.9), C(40, 70, 140), Enum.Material.Leather)
	return vue(Rx(-13.5, 13) + V3(0, 4.4, 0), Rx(-13.5, 3) + V3(0, 3.4, 0)), 50
end)
plan(T(10), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Oliver", Rx(-14, 3), 180, {"salut"}, "s_fermes", "s_sourire")
	local cam = P.devant("Oliver", 7, 0, 0.8, -0.3)
	panneau("Hello", F.tete("Oliver") + V3(1.15, -0.55, 0.7), cam.Position, V3(2.0, 0.85, 0.12), "Hello !", BLEU, C(255, 255, 255))
	return cam, 48
end)
-- 11. Il tend la main. Comme papi.
plan(T(11), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Oliver", Rx(-2, -8), 180, {"main_tendue"}, "s_normal", "s_sourire")
	debout("Papi", Rx(2, -8), 180, {"main_tendue"}, "s_normal", "s_sourire")
	return vue(Rx(0, 3) + V3(0, 4.4, 0), Rx(0, -8) + V3(0, 3.2, 0)), 50
end)
-- 12. À la gare, maman lui a fait quatre bises.
plan(T(12), "rapide", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(6)
	bise("Mere", "Oliver", Rx(-14, 3), 4, "s_fermes", "s_peur")
	panneau("Gare", Rx(-14, -1) + V3(0, 7, 0), Rx(-14, 12) + V3(0, 5, 0), V3(4, 1.4, 0.2), "GARE", C(40, 70, 140), C(255, 255, 255))
	return vue(Rx(-14, 9) + V3(0, 4.2, 0), Rx(-14, 3) + V3(0, 3.5, 0)), 48
end)
-- 13. Oliver a reculé. Droit dans les bras du maire. Trois bises.
plan(T(13), "secousse", 1.08, {0.5, 0.48}, nil, function()
	lum("jour"); flou(6)
	debout("Oliver", Rx(-14, 3), 180, {"bras_leves"}, "s_surpris", "s_grand_o")
	debout("Maire", Rx(-14, 1.6), 180, {"deux_mains"}, "s_fermes", "s_sourire"); etiquette("Maire", "× 3", "", ROUGE)
	return vue(Rx(-14, 10) + V3(0, 4.4, 0), Rx(-14, 2.4) + V3(0, 3.6, 0)), 48
end)
-- 14-15. Le soir, à table, on était douze. Quatre bises chacun. 48 bises.
plan(T(14), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); salle()
	local tour = {"Mere", "Pere", "Vieux4", "Jeune1", "Jeune2", "Vieux1", "Vieux2", "Jeune3", "Jeune5", "Vieux3", "Leo"}
	for i, n in ipairs(tour) do
		local cote = (i % 2 == 0) and -1 or 1
		debout(n, O + V3(-6.5 + math.floor((i - 1) / 2) * 2.6, 0, cote * 3.2), cote > 0 and 180 or 0, nil, "s_fermes", "s_sourire")
	end
	debout("Oliver", O + V3(8.4, 0, 0), 90, nil, "s_peur", "s_vague")
	return vue(O + V3(0, 9, 13), O + V3(0, 2.6, 0)), 60
end)
plan(T(15), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("interieur"); salle(); flou(5)
	debout("Oliver", O + V3(8.4, 0, 0), 180, nil, "s_pleure", "s_vague"); Kit.rouge(P.Ac.Oliver, 0.6)
	etiquette("Oliver", "48 BISES", "", ROUGE)
	return face("Oliver", 7, 0.9, 0), 48
end)
-- 16-17. Mercredi, toute ma classe. 28 élèves. Deux bises. 56.
plan(T(16), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	for i, n in ipairs({"Jeune1", "Jeune2", "Jeune3", "Jeune4", "Jeune5", "Jeune6", "Jeune7", "Jeune8"}) do
		debout(n, Rx(-7 + i * 1.6, -6 + (i % 2) * 1.2), 180, nil, "s_fermes", "s_o")
	end
	debout("Oliver", Rx(0.2, 4), 0, nil, "s_peur", "s_vague"); etiquette("Oliver", "28 ÉLÈVES", "", ROUGE)
	return vue(Rx(0, 12) + V3(0, 5.5, 0), Rx(0, -2) + V3(0, 3.4, 0)), 56
end)
plan(T(17), "secousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Oliver", Rx(0.2, 4), 180, nil, "s_pleure", "s_dents"); Kit.rouge(P.Ac.Oliver, 1)
	etiquette("Oliver", "56", "bises", ROUGE)
	return face("Oliver", 6.5, 0.9, 0), 46
end)
-- 18-19. Jeudi, le premier train. Un mot : « Trop de joues. »
plan(T(18), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Oliver", Rx(-14, 3), 0, {"tient"}, "s_fermes", "s_sourire")
	bloc("Valise", CFrame.new(Rx(-13.2, 3.2) + V3(0, 1.2, 0)), V3(1.8, 2.4, 0.9), C(40, 70, 140), Enum.Material.Leather)
	panneau("Gare", Rx(-14, -2) + V3(0, 7, 0), Rx(-14, 12) + V3(0, 5, 0), V3(4, 1.4, 0.2), "GARE → LONDRES", C(40, 70, 140), C(255, 255, 255))
	return vue(Rx(-14, 12) + V3(0, 4.6, 0), Rx(-14, 0) + V3(0, 4, 0)), 50
end)
plan(T(19), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("interieur"); salle()
	panneau("Mot", O + V3(0, 2.7, 0.8), O + V3(0, 7, 4), V3(3.6, 2.2, 0.05), "« TROP DE JOUES. »\n— Oliver", C(255, 252, 240), C(30, 30, 40))
	return vue(O + V3(0, 8.4, 5.4), O + V3(0, 2.6, 0.8)), 46
end)
-- 20. Et il n'est pas parti seul.
plan(T(20), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, nil, "s_sceptique", "s_o")
	return face("Leo", 6.5, 0.8, 0), 46
end)
-- 21-22. Papi est parti avec lui. À Londres. Personne ne le surveille.
plan(T(21), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Papi", Rx(-15.5, 3), 0, {"tient"}, "s_fermes", "s_sourire"); debout("Oliver", Rx(-12.5, 3), 0, {"salut"}, "s_fermes", "s_sourire")
	panneau("Gare", Rx(-14, -2) + V3(0, 7, 0), Rx(-14, 12) + V3(0, 5, 0), V3(4, 1.4, 0.2), "GARE → LONDRES", C(40, 70, 140), C(255, 255, 255))
	return vue(Rx(-14, 12) + V3(0, 4.6, 0), Rx(-14, 0) + V3(0, 4, 0)), 50
end)
plan(T(22), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local o = Rx(26, 6)
	bloc("Cabine", CFrame.new(o + V3(-3, 4, -1)), V3(2.6, 8, 2.6), C(200, 30, 35))
	bloc("CabineVitre", CFrame.new(o + V3(-3, 4.6, 0.32)), V3(2, 5, 0.05), C(170, 210, 240), Enum.Material.Glass)
	panneau("London", o + V3(0.5, 7.4, -1), o + V3(0, 5, 10), V3(4.4, 1.4, 0.2), "LONDON", C(30, 40, 90), C(255, 255, 255))
	debout("Papi", o + V3(0.4, 0, 0.6), 200, {"main_tendue"}, "s_fermes", "s_sourire")
	debout("Vieux6", o + V3(2.6, 0, 0.2), 120, {"main_tendue"}, "s_normal", "s_sourire")
	return vue(o + V3(0, 4.6, 10), o + V3(0, 3.6, 0)), 52
end)
-- 23. Il nous envoie des cartes postales. Sans bisous.
plan(T(23), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("interieur"); salle()
	panneau("Carte", O + V3(0, 2.7, 0.6), O + V3(0, 7, 4), V3(4, 2.6, 0.05), "LONDON ☂\nPas de bisous.\n— Papi", C(250, 245, 225), C(40, 40, 60))
	return vue(O + V3(0, 10.5, 6.5), O + V3(0, 2.6, 0.6)), 44
end)
-- 24. Et chez toi, c'est combien ?
plan(T(24), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 6) + V3(0, 4.6, 0)
	debout("Leo", Rx(0, -2), 180, {"montre"}, "s_malin", "s_smirk")
	panneau("Question", Rx(0, -5) + V3(0, 7.4, 0), cam, V3(6.4, 2.6, 0.2), "ET CHEZ TOI,\nC'EST COMBIEN ?", C(255, 220, 60), C(30, 30, 40))
	return vue(cam, Rx(0, -3) + V3(0, 4.8, 0)), 52
end)

return F.E
