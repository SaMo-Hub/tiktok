-- « Dans cette ville… » : « il est interdit de dire quoi » (22/11/2026, 67 s). Le Feur, c'est papi.
-- Images fixes (module Fixe), visages simples v6.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A07Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local TR = require(SS.Troupe).FICHES
local function avec(base, plus) local f = {} for k, v in pairs(base) do f[k] = v end for k, v in pairs(plus) do f[k] = v end return f end
F.acteurs({
	Feur = avec(TR.Papi, {chapeau = 6399352012, haut = 14758728581, lunettes = false}),
	LeoFeur = avec(TR.Leo, {chapeau = 6399352012}),
})
local ROUGE = F.MAX.rouge

local function sol(x, z, depuis)
	local rp = RaycastParams.new(); rp.FilterDescendantsInstances = {P.Ac, workspace:FindFirstChild("Accessoires")}; rp.FilterType = Enum.RaycastFilterType.Exclude
	local r = workspace:Raycast(V3(x, depuis or -10, z), V3(0, -30, 0), rp)
	return r and r.Position.Y or -22
end
local BOUL = -22.95
local CS = sol(407, -12, -12)
local O_CUI = V3(1900, -20, 0)
local function cuisine()
	local o = O_CUI
	bloc("CuSol", CFrame.new(o + V3(0, -0.5, 0)), V3(20, 1, 18), C(230, 220, 200), Enum.Material.Marble)
	bloc("CuMurFond", CFrame.new(o + V3(0, 6, -9)), V3(20, 13, 0.6), C(245, 225, 170))
	bloc("CuMurG", CFrame.new(o + V3(-10, 6, 0)), V3(0.6, 13, 18), C(240, 215, 160))
	bloc("CuMurD", CFrame.new(o + V3(10, 6, 0)), V3(0.6, 13, 18), C(240, 215, 160))
	bloc("CuPlafond", CFrame.new(o + V3(0, 12.6, 0)), V3(20, 0.6, 18), C(250, 250, 250))
	bloc("CuPlan", CFrame.new(o + V3(-3, 1.6, -7.6)), V3(12, 3.2, 2.6), C(140, 95, 60), Enum.Material.Wood)
	bloc("CuPlanDessus", CFrame.new(o + V3(-3, 3.3, -7.6)), V3(12.2, 0.25, 2.8), C(235, 235, 235), Enum.Material.Marble)
	bloc("CuFrigo", CFrame.new(o + V3(6.5, 3.6, -7.4)), V3(3, 7.2, 2.8), C(245, 245, 248), Enum.Material.SmoothPlastic)
	bloc("CuTable", CFrame.new(o + V3(0, 2.4, 0)), V3(6, 0.4, 4), C(160, 110, 70), Enum.Material.Wood)
	bloc("CuPied", CFrame.new(o + V3(0, 1.1, 0)), V3(0.8, 2.2, 0.8), C(120, 80, 50), Enum.Material.Wood)
	panneau("CuFenetre", o + V3(-5, 7, -8.65), o + V3(-5, 7, 0), V3(4.5, 3.5, 0.2), "", C(150, 210, 255))
	panneau("CuCadre", o + V3(9.65, 7, -1), o + V3(0, 7, -1), V3(3, 2.4, 0.15), "MAMIE\n♥", C(250, 245, 230), C(160, 60, 60))
end
local function chaise(nom, pos, lacet)
	bloc(nom, CFrame.new(pos + V3(0, 1.2, 0)) * CFrame.Angles(0, math.rad(lacet or 0), 0), V3(2, 0.3, 2), C(150, 100, 60), Enum.Material.Wood)
	bloc(nom .. "P", CFrame.new(pos + V3(0, 0.55, 0)), V3(0.5, 1.1, 0.5), C(120, 80, 50), Enum.Material.Wood)
end
local function pastille(pos, vers)
	panneau("Pastilles", pos, vers, V3(1.2, 0.8, 0.25), "MENTHE", C(120, 210, 170), C(255, 255, 255))
end
local function feurTag() etiquette("Feur", "FEUR", "", ROUGE) end

-- 1. Dans cette ville, il est interdit de dire « quoi ».
plan(0, "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour")
	panneau("Interdit", Rx(-4.5, 4) + V3(0, 6.5, 0), Rx(-4.5, 20) + V3(0, 6.5, 0), V3(5.2, 3.2, 0.3), "INTERDIT\nDE DIRE\n« QUOI »", C(255, 255, 255), ROUGE)
	bloc("InterditPied", CFrame.new(Rx(-4.5, 4) + V3(0, 2.5, -0.3)), V3(0.3, 5, 0.3), C(150, 150, 155), Enum.Material.Metal)
	debout("Leo", Rx(0.5, 2), 180, nil, "s_normal", "s_petit_sourire")
	debout("Jeune1", Rx(3.2, 1.2), 160, nil, "s_sceptique", "s_ligne")
	return vue(Rx(0, 17) + V3(0, 5, 0), Rx(-0.5, 2) + V3(0, 4, 0)), 50
end)
-- 2. Parce que si tu dis « quoi »…
plan(T(2), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Jeune1", Rx(3.2, 1.2), 180, {"hausse"}, "s_surpris", "s_grand_o")
	return face("Jeune1", 6.5, 0.6, 0), 48
end)
-- 3. Feur.
plan(T(3), "secousse", 1.08, {0.5, 0.45}, nil, function()
	lum("jour"); flou(5)
	debout("Jeune1", Rx(3.2, 1.2), 180, nil, "s_peur", "s_vague")
	debout("Feur", Rx(4.9, -1.4), 200, nil, "s_blase", "s_ligne"); feurTag()
	return face("Jeune1", 8, 1.5, 0.9, 0.8), 52
end)
-- 4. Il apparaît derrière toi. Toujours. En deux secondes.
plan(T(4), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Vieux2", Rx(4.6, 3), 180, {"telephone"}, "s_surpris", "s_o")
	debout("Feur", Rx(5.8, 0.4), 200, nil, "s_blase", "s_ligne"); feurTag()
	debout("Jeune3", Rx(-0.8, 2.5), 180, nil, "s_peur", "s_vague")
	debout("Jeune2", Rx(0.4, -0.2), 200, nil, "s_blase", "s_ligne")
	panneau("DeuxSec", Rx(2, -2) + V3(0, 7, 0), Rx(2, 20) + V3(0, 7, 0), V3(4.6, 1.6, 0.2), "2 SECONDES", C(255, 255, 255), ROUGE)
	return vue(Rx(2, 20) + V3(0, 5, 0), Rx(2, 0) + V3(0, 4, 0)), 56
end)
-- 5-7. Le boulanger, 2009, « pardon », même au pain.
plan(T(5), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	debout("Boulanger", V3(-400, BOUL, 4), 180, {"tient"}, "s_surpris", "s_grand_o")
	bloc("Baguette", CFrame.new(V3(-400.9, BOUL + 3.1, 5.2)) * CFrame.Angles(0, 0, math.rad(70)), V3(3.2, 0.45, 0.45), C(210, 160, 80), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	panneau("Annee", V3(-397, BOUL + 6.5, 3), V3(-397, BOUL + 6.5, 20), V3(3.2, 1.3, 0.2), "2009", C(255, 255, 255), C(30, 30, 40))
	return face("Boulanger", 9, 0.6, 1.2), 50
end)
plan(T(6), "secousse", 1.08, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Boulanger", V3(-400, BOUL, 4), 180, {"tient"}, "s_peur", "s_vague")
	debout("Feur", V3(-398.4, BOUL, 1.4), 200, nil, "s_blase", "s_ligne"); feurTag()
	return face("Boulanger", 9, 1.6, 1.2, 0.8), 52
end)
plan(T(7), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(7)
	debout("Boulanger", V3(-400, BOUL, 4), 180, {"tient"}, "s_blase", "s_o")
	bloc("Baguette", CFrame.new(V3(-400.9, BOUL + 3.1, 5.2)) * CFrame.Angles(0, 0, math.rad(70)), V3(3.2, 0.45, 0.45), C(210, 160, 80), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	panneau("Bulle", V3(-397.6, BOUL + 6.2, 4.5), V3(-397.6, BOUL + 6.2, 20), V3(3.4, 1.4, 0.2), "« PARDON ? »", C(255, 255, 255), C(30, 30, 40))
	return face("Boulanger", 9, 0.6, 1), 50
end)
-- 8. Le maire dit « plaît-il ». Même à son chien.
plan(T(8), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(7)
	debout("Maire", V3(-377, F.MAIRIE, 302), 200, {"montre"}, "s_sceptique", "s_o")
	local ch = V3(-379.5, F.MAIRIE, 304.5)
	bloc("Chien", CFrame.new(ch + V3(0, 0.9, 0)), V3(1.8, 1, 1), C(160, 110, 60))
	bloc("ChienTete", CFrame.new(ch + V3(-1.1, 1.6, 0)), V3(0.9, 0.9, 0.9), C(160, 110, 60))
	bloc("ChienPatte1", CFrame.new(ch + V3(-0.6, 0.2, 0.3)), V3(0.3, 0.6, 0.3), C(140, 95, 50))
	bloc("ChienPatte2", CFrame.new(ch + V3(0.6, 0.2, -0.3)), V3(0.3, 0.6, 0.3), C(140, 95, 50))
	panneau("Bulle", V3(-377.5, F.MAIRIE + 6.4, 302.5), V3(-378, F.MAIRIE + 6, 316), V3(3.6, 1.4, 0.2), "« PLAÎT-IL ? »", C(255, 255, 255), C(30, 30, 40))
	return vue(V3(-378, F.MAIRIE + 4.2, 314), V3(-378, F.MAIRIE + 3, 302.5)), 52
end)
-- 9. Au collège, le prof explique tout trois fois.
plan(T(9), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur")
	debout("Prof", V3(407, CS, -14), 180, {"montre_cote"}, "s_blase", "s_ouverte")
	panneau("Tableau", V3(407, CS + 5.2, -16.3), V3(407, CS + 5.2, 10), V3(8, 3, 0.2), "EXPLICATION N°3", C(40, 80, 55), C(255, 255, 255))
	assis("Jeune4", V3(404, CS, -6), 0, "s_peur", "s_vague"); assis("Jeune5", V3(410, CS, -6), 0, "s_peur", "s_vague")
	return vue(V3(407, CS + 8.5, -3), V3(407, CS + 4.2, -14.5)), 52
end)
-- 10. Moi, c'est Léo. 12 ans. Jamais dit « quoi ».
plan(T(10), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, nil, "s_malin", "s_smirk"); etiquette("Leo", "LÉO", "« quoi » dits : 0", F.MAX.jaune)
	return face("Leo", 7.5, 0.9, 0.5), 48
end)
-- 11. Le Feur, personne ne sait qui c'est.
plan(T(11), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir"); L.ExposureCompensation = -0.2
	debout("Feur", Rx(-20, 13), 180, nil, "s_blase", "s_ligne")
	panneau("Avis", Rx(-24, 15) + V3(0, 4.5, 0), Rx(-24, 30) + V3(0, 4.5, 0), V3(3.2, 4, 0.15), "AVIS DE\nRECHERCHE\n?", C(240, 225, 190), C(60, 40, 30))
	return vue(Rx(-21, 30) + V3(0, 4, 0), Rx(-21, 13) + V3(0, 3.4, 0)), 50
end)
-- 12. Trois choses : un chapeau, la pastille à la menthe, il marche lentement.
plan(T(12) + 0.9, "rapide", 1.15, {0.5, 0.5}, nil, function()
	lum("soir"); flou(4)
	debout("Feur", Rx(-20, 13), 180, nil, "s_blase", "s_ligne")
	local h = F.tete("Feur")
	return vue(h + V3(0, 1.6, 4.2), h + V3(0, 1.1, 0)), 46
end)
plan(T(12) + 2.2, "rapide", 1.15, {0.5, 0.5}, nil, function()
	lum("soir"); flou(4)
	debout("Feur", Rx(-20, 13), 180, {"main_tendue"}, "s_blase", "s_ligne")
	local m = P.Ac.Feur.RightHand.Position
	pastille(m + V3(0, 0.6, 0.5), m + V3(0, 1, 6))
	return vue(m + V3(0, 1, 5), m + V3(0, 0.5, 0)), 44
end)
plan(T(12) + 3.6, "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir")
	P.poser("Feur", P.racine(Rx(-20, 13), 90), Kit.marche(0.15, 22)); P.visage("Feur", "s_blase", "s_ligne")
	panneau("Vitesse", Rx(-20, 9.5) + V3(0, 6.2, 0), Rx(-20, 26) + V3(0, 6.2, 0), V3(4, 1.4, 0.2), "1 KM/H", C(255, 255, 255), C(30, 30, 40))
	return vue(Rx(-20, 26) + V3(0, 4, 0), Rx(-20, 13) + V3(0, 3.4, 0)), 50
end)
-- 13. Mardi, papi m'a appelé dans sa cuisine.
plan(T(13), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); cuisine(); chaise("Chaise1", O_CUI + V3(-1.8, 0, 2.6), 0)
	assis("Papi", O_CUI + V3(-1.8, 0, 2.6), 180, "s_normal", "s_petit_sourire")
	debout("Leo", O_CUI + V3(1.8, 0, 3.8), -70, nil, "s_normal", "s_o")
	panneau("Jour", O_CUI + V3(6, 9.5, -8.6), O_CUI + V3(6, 9.5, 8), V3(3.6, 1.3, 0.15), "MARDI", C(255, 255, 255), C(30, 30, 40))
	return vue(O_CUI + V3(0, 5.5, 14.5), O_CUI + V3(0, 3, 2)), 54
end)
-- 14. « Léo, j'ai un truc important à te dire. »
plan(T(14), "pousse", 1.1, {0.5, 0.45}, "papi", function(ouvert)
	lum("interieur"); cuisine(); flou(6); chaise("Chaise1", O_CUI + V3(-1.8, 0, 2.6), 0)
	assis("Papi", O_CUI + V3(-1.8, 0, 2.6), 180, "s_normal", ouvert and "s_ouverte" or "s_petit_sourire")
	return face("Papi", 7, 0.8, -0.8), 48
end)
-- 15. Et il a chuchoté. 16. Hein ? Pardon ? Comment ?
plan(T(15), "pousse", 1.15, {0.5, 0.45}, nil, function()
	lum("interieur"); cuisine(); flou(5); chaise("Chaise1", O_CUI + V3(-1.8, 0, 2.6), 0)
	assis("Papi", O_CUI + V3(-1.8, 0, 2.6), 180, "s_malin", "s_mi", {"telephone"})
	return face("Papi", 5.5, 0.8, -0.5), 46
end)
plan(T(16), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("interieur"); cuisine(); flou(5)
	debout("Leo", O_CUI + V3(3.6, 0, 3.4), 180, {"hausse"}, "s_sceptique", "s_o")
	return face("Leo", 6.5, 0.8, 0), 48
end)
-- 17. Encore plus bas. 18. Un torchon. 19. Le mixeur.
plan(T(17), "pousse", 1.18, {0.5, 0.45}, nil, function()
	lum("interieur"); cuisine(); flou(4); chaise("Chaise1", O_CUI + V3(-1.8, 0, 2.6), 0)
	assis("Papi", O_CUI + V3(-1.8, 0, 2.6), 180, "s_fermes", "s_o")
	return face("Papi", 4.6, 0.7, 0), 42
end)
plan(T(18), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); cuisine(); flou(5); chaise("Chaise1", O_CUI + V3(-1.8, 0, 2.6), 0)
	assis("Papi", O_CUI + V3(-1.8, 0, 2.6), 180, "s_malin", "s_ligne", {"deux_mains"})
	local h = F.tete("Papi")
	bloc("Torchon", CFrame.new(h + V3(0, -0.45, 0.75)), V3(1.6, 0.9, 0.1), C(240, 240, 245), Enum.Material.Fabric)
	bloc("TorchonRayure", CFrame.new(h + V3(0, -0.45, 0.81)), V3(1.6, 0.18, 0.02), C(200, 60, 60), Enum.Material.Fabric)
	return face("Papi", 6, 0.6, -0.4), 46
end)
plan(T(19), "secousse", 1.08, {0.5, 0.5}, nil, function()
	lum("interieur"); cuisine(); chaise("Chaise1", O_CUI + V3(-1.8, 0, 2.6), 0)
	assis("Papi", O_CUI + V3(-1.8, 0, 2.6), 180, "s_malin", "s_mi")
	bloc("MixeurPied", CFrame.new(O_CUI + V3(-0.2, 3.0, 1.2)), V3(1.1, 0.8, 1.1), C(70, 70, 80))
	bloc("MixeurBol", CFrame.new(O_CUI + V3(-0.2, 4.2, 1.2)) * CFrame.Angles(0, 0, math.rad(90)), V3(1.8, 1, 1), C(200, 230, 255), Enum.Material.Glass, Enum.PartType.Cylinder).Transparency = 0.35
	debout("Leo", O_CUI + V3(1.9, 0, 3.6), -70, {"bras_leves"}, "s_fermes", "s_dents")
	panneau("Vroum", O_CUI + V3(0, 7.4, 2), O_CUI + V3(0, 6, 15), V3(4, 1.4, 0.2), "VRRRRRRR", C(255, 255, 255), ROUGE)
	return vue(O_CUI + V3(0, 5.5, 15), O_CUI + V3(0, 3.6, 2)), 56
end)
-- 20. J'ai tenu quatre minutes.
plan(T(20), "pousse", 1.15, {0.5, 0.42}, nil, function()
	lum("interieur"); cuisine(); flou(5)
	debout("Leo", O_CUI + V3(3.2, 0, 3.2), 180, nil, "s_peur", "s_vague")
	panneau("Chrono", O_CUI + V3(5.6, 6.4, 1.2), O_CUI + V3(5, 6, 12), V3(2.6, 1.2, 0.15), "4:00", C(30, 30, 40), C(255, 80, 80))
	return face("Leo", 6.5, 0.8, 0.6), 48
end)
-- 21. QUOI ?!
plan(T(21), "secousse", 1.12, {0.5, 0.42}, nil, function()
	lum("interieur"); cuisine(); flou(5)
	debout("Leo", O_CUI + V3(3.2, 0, 3.2), 180, {"bras_leves"}, "s_colere", "s_grand_o")
	return face("Leo", 5.6, 0.6, 0), 46
end)
-- 22. Je me suis retourné. Personne.
plan(T(22), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); cuisine()
	debout("Leo", O_CUI + V3(3.2, 0, 3.2), 0, nil, "s_sceptique", "s_o")
	return vue(O_CUI + V3(3.6, 5, 10), O_CUI + V3(2.8, 3.4, -4)), 52
end)
-- 23. Papi a soupiré. Son chapeau. Une pastille à la menthe.
plan(T(23), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); cuisine(); flou(6)
	debout("Feur", O_CUI + V3(-1.8, 0, 2.6), 180, {"main_tendue"}, "s_blase", "s_ligne")
	local m = P.Ac.Feur.RightHand.Position
	pastille(m + V3(0, 0.6, 0.5), m + V3(0, 1, 8))
	return face("Feur", 7.5, 0.6, -0.6), 48
end)
-- 24. Feur.
plan(T(24), "rapide", 1.15, {0.5, 0.42}, "papi", function(ouvert)
	lum("interieur"); cuisine(); flou(5)
	debout("Feur", O_CUI + V3(-1.8, 0, 2.6), 180, nil, "s_malin", ouvert and "s_ouverte" or "s_smirk")
	etiquette("Feur", "PAPI", "= le Feur", ROUGE)
	return face("Feur", 7.8, 1.3, 0, 0.2), 48
end)
-- 25. Le Feur, c'était papi. Depuis 40 ans.
plan(T(25), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("interieur"); cuisine(); flou(5)
	debout("Leo", O_CUI + V3(3.2, 0, 3.2), 180, nil, "s_surpris", "s_grand_o")
	return face("Leo", 6, 0.7, 0), 46
end)
-- 26. Il voulait partir à la retraite. Dans le Sud.
plan(T(26), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("interieur"); cuisine(); flou(7)
	debout("Papi", O_CUI + V3(-1.8, 0, 2.6), 180, {"tient"}, "s_fermes", "s_sourire")
	bloc("Valise", CFrame.new(O_CUI + V3(-3, 1.3, 4)), V3(2.2, 2.6, 1), C(200, 90, 60), Enum.Material.Leather)
	panneau("Sud", O_CUI + V3(0.6, 7, 0), O_CUI + V3(0.6, 7, 12), V3(4, 1.5, 0.2), "SUD →", C(255, 220, 90), C(30, 30, 40))
	return face("Papi", 10.5, 1, -1.2), 54
end)
-- 27. « Il me fallait un remplaçant. Quelqu'un de patient. »
plan(T(27), "pousse", 1.1, {0.5, 0.48}, "papi", function(ouvert)
	lum("interieur"); cuisine()
	debout("Feur", O_CUI + V3(-0.9, 0, 2.8), -110, {"main_tendue"}, "s_normal", ouvert and "s_ouverte" or "s_petit_sourire")
	debout("Leo", O_CUI + V3(2.0, 0, 2.2), 110, nil, "s_surpris", "s_o")
	return vue(O_CUI + V3(0.8, 5, 10.5), O_CUI + V3(0.8, 3.4, 2.2)), 50
end)
-- 28. Depuis mardi, j'ai un chapeau. Et des pastilles.
plan(T(28), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("LeoFeur", Rx(0, -9), 180, {"main_tendue"}, "s_malin", "s_smirk"); etiquette("LeoFeur", "LÉO", "= le nouveau Feur", ROUGE)
	local m = P.Ac.LeoFeur.RightHand.Position
	pastille(m + V3(0, 0.6, 0.5), m + V3(0, 1, 8))
	return face("LeoFeur", 7.5, 0.9, 0.4), 48
end)
-- 29-30. Maman : les devoirs ? J'ai dit non.
plan(T(29), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); cuisine()
	debout("Mere", O_CUI + V3(-1.6, 0, 1.8), -120, {"montre"}, "s_sceptique", "s_o")
	debout("LeoFeur", O_CUI + V3(1.6, 0, 2.4), 120, nil, "s_blase", "s_ligne")
	return vue(O_CUI + V3(0, 5, 11.5), O_CUI + V3(0, 3.4, 1.8)), 50
end)
plan(T(30), "rapide", 1.12, {0.5, 0.42}, nil, function()
	lum("interieur"); cuisine(); flou(5)
	debout("LeoFeur", O_CUI + V3(2.2, 0, 2.6), 180, nil, "s_blase", "s_ligne")
	return face("LeoFeur", 6.2, 0.8, 0), 46
end)
-- 31. « Quoi ? »
plan(T(31), "rapide", 1.12, {0.5, 0.42}, "mere", function(ouvert)
	lum("interieur"); cuisine(); flou(5)
	debout("Mere", O_CUI + V3(-2.4, 0, 1.5), 180, nil, "s_surpris", ouvert and "s_grand_o" or "s_o")
	return face("Mere", 6, 0.7, 0), 46
end)
-- 32. Feur.
plan(T(32), "secousse", 1.1, {0.5, 0.42}, nil, function()
	lum("interieur"); cuisine(); flou(5)
	debout("Mere", O_CUI + V3(-2.4, 0, 1.5), 180, nil, "s_peur", "s_vague")
	debout("LeoFeur", O_CUI + V3(-0.9, 0, -1.1), 200, nil, "s_malin", "s_smirk")
	return face("Mere", 8, 1.4, 1.0, 0.7), 52
end)

return F.E
