-- « Dans ce monde… » épisode 6 (22/11/2026, 66 s) : à 14 ans, ton reflet sort du miroir pour te protéger.
-- Celui de Jade n'est jamais sorti… si : il protège Clémence, parce que c'est ce que Jade voulait vraiment. Chute comique.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.B06Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face, taille = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face, F.taille
local TR = require(SS.Troupe).FICHES
local BOUL = -22.95
local ROUGE, VIOLET, GRIS = F.MAX.rouge, F.MAX.violet, F.MAX.gris
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)
local CIEL = C(120, 190, 255)
local ROSE = C(220, 80, 130)
local O_CH = V3(1700, -20, 0)
local O = V3(2500, -20, 0)
F.acteurs({
	RefletJade = {peau = C(242, 205, 172), haut = 6170187890, bas = 382537569, cheveux = 2956239660, taille = 0.92},
	RefletJeune1 = TR.Jeune1, RefletBoulanger = TR.Boulanger, RefletMaire = TR.Maire, RefletPapi = TR.Papi,
})
P.GESTES.croises = {RightShoulder = {45, 0, -28}, RightElbow = {95, 0, 0}, LeftShoulder = {45, 0, 28}, LeftElbow = {95, 0, 0}}

--- reflet : lueur bleutée (Highlight), éteinte à chaque image
local ALLUMES = {}
local function reflet(nom)
	local m = P.Ac[nom]
	local h = m:FindFirstChild("Lueur") or Instance.new("Highlight")
	h.Name = "Lueur"; h.FillColor = CIEL; h.FillTransparency = 0.55; h.OutlineColor = BLANC; h.OutlineTransparency = 0
	h.DepthMode = Enum.HighlightDepthMode.Occluded; h.Parent = m; h.Enabled = true
	ALLUMES[h] = true
end
table.insert(F.reset, function() for h in pairs(ALLUMES) do h.Enabled = false end; ALLUMES = {} end)
local function base() for _, n in ipairs({"Jade", "Clemence", "Jeune3", "Jeune4"}) do taille(n, 1) end end
function F.E.nettoyer() for _, r in ipairs(F.reset) do r() end; base() end

local function miroir(pos, vers)
	local cf = CFrame.lookAt(pos, Vector3.new(vers.X, pos.Y, vers.Z))
	bloc("MiroirCadre", cf, V3(3.4, 6.4, 0.3), C(200, 160, 60), Enum.Material.Wood)
	bloc("MiroirVerre", cf * CFrame.new(0, 0, -0.17), V3(2.8, 5.8, 0.05), C(200, 225, 240), Enum.Material.Glass).Reflectance = 0.25
end
local function chambre()
	local o = O_CH
	bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
end
local function ecole()
	bloc("Ecole", CFrame.new(Rx(0, -12) + V3(0, 6, 0)), V3(16, 12, 0.6), C(240, 225, 190), Enum.Material.Brick)
	panneau("EcoleNom", Rx(0, -11.6) + V3(0, 9.6, 0), Rx(0, 10) + V3(0, 7, 0), V3(6, 1.4, 0.1), "ÉCOLE", C(40, 90, 200), BLANC)
	bloc("Grille", CFrame.new(Rx(0, -11.5) + V3(0, 2.8, 0)), V3(4, 5.6, 0.2), C(60, 60, 70), Enum.Material.Metal)
end
local function gouter(nom, pos) bloc(nom, CFrame.new(pos), V3(1, 0.6, 0.4), C(230, 120, 60)) end

-- 1-2. À 14 ans, ton reflet sort du miroir pour te protéger. Shling ! Il ne te quitte plus.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	local cam = Rx(0, 12) + V3(0, 5.4, 0)
	panneau("Regle", Rx(0, -10) + V3(0, 9.4, 0), cam, V3(7, 2.4, 0.2), "14 ANS =\nTON REFLET SORT", C(255, 245, 200), NOIR)
	miroir(Rx(0, -7) + V3(0, 3.2, 0), cam)
	debout("Jeune1", Rx(-1.6, -4), 160, nil, "s_surpris", "s_grand_o")
	debout("RefletJeune1", Rx(1.2, -5.6), 200, {"salut"}, "s_fermes", "s_sourire"); reflet("RefletJeune1")
	return vue(cam, Rx(0, -5) + V3(0, 5, 0)), 56
end)
plan(T(2), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7); base()
	P.poser("Jeune1", P.racine(Rx(-1, -5), 180), Kit.marche(0.12, 30)); P.visage("Jeune1", "s_normal", "s_sourire")
	P.poser("RefletJeune1", P.racine(Rx(0.8, -7), 180), Kit.marche(0.12, 30)); P.visage("RefletJeune1", "s_fermes", "s_sourire"); reflet("RefletJeune1")
	etiquette("RefletJeune1", "SHLING !", "reflet", C(60, 140, 230))
	return vue(Rx(0, 5) + V3(0, 5, 0), Rx(0, -6) + V3(0, 4, 0)), 50
end)
-- 3. Le reflet du boulanger pétrit le pain ; lui, il fait la sieste.
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(9); base()
	local o = V3(-400, BOUL, 12)
	F.allonge("Boulanger", o + V3(-2, 0.4, 0), 90, "s_fermes", "s_o")
	debout("RefletBoulanger", o + V3(1.6, 0, -1), 180, {"deux_mains"}, "s_fermes", "s_sourire"); reflet("RefletBoulanger")
	bloc("Pate", CFrame.new(o + V3(1.6, 2.4, 0.3)), V3(1.6, 0.6, 1), C(245, 230, 200))
	bloc("Table", CFrame.new(o + V3(1.6, 1.7, 0.3)), V3(3, 0.3, 1.6), C(130, 85, 50), Enum.Material.Wood)
	panneau("Zzz", o + V3(-2.6, 3, 0), o + V3(0, 4, 11), V3(1.8, 0.8, 0.1), "Zzz", BLANC, GRIS)
	return vue(o + V3(0, 5, 11), o + V3(0, 2.4, 0)), 52
end)
-- 4. Celui du maire répond aux journalistes. Beaucoup plus poli.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(8); base()
	local o = Rx(-24, -6)
	debout("RefletMaire", o, 180, {"deux_mains"}, "s_fermes", "s_sourire"); reflet("RefletMaire"); etiquette("RefletMaire", "REFLET DU MAIRE", "très poli", C(60, 140, 230))
	debout("Maire", o + V3(2.6, 0, -2.4), 200, nil, "s_colere", "s_ligne")
	bloc("Micro", CFrame.new(o + V3(0, 3.6, 1.6)), V3(0.3, 0.3, 1.6), NOIR)
	debout("Jeune7", o + V3(-2, 0, 4), -150, {"telephone"}, "s_normal", "s_o")
	return vue(o + V3(1, 5, 11), o + V3(0.6, 4, -0.5)), 52
end)
-- 5. Papi : depuis 1960. Ils jouent aux cartes. Papi perd toujours.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); base()
	bloc("Sol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("Mur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(235, 215, 190))
	bloc("Table", CFrame.new(O + V3(0, 2, -2)), V3(4, 0.3, 2.6), C(40, 120, 70), Enum.Material.Fabric)
	assis("Papi", O + V3(-2.6, 0, -2), -90, "s_colere", "s_ligne", {"tient"})
	assis("RefletPapi", O + V3(2.6, 0, -2), 90, "s_fermes", "s_rire", {"tient"}); reflet("RefletPapi")
	panneau("Score", O + V3(0, 8, -8.6), O + V3(0, 5, 9), V3(5.6, 1.6, 0.1), "PAPI : 0\nREFLET : 312", BLANC, NOIR)
	return vue(O + V3(0, 5.4, 9), O + V3(0, 3.6, -2)), 54
end)
-- 6. À la récré, les reflets se battent pour leur propriétaire.
plan(T(6), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	debout("RefletJeune1", Rx(-1.4, -6), -110, {"montre"}, "s_colere", "s_dents"); reflet("RefletJeune1")
	debout("Jeune5", Rx(1.4, -6), 110, {"bras_leves"}, "s_colere", "s_grand_o"); reflet("Jeune5")
	debout("Jeune1", Rx(-3.6, -8.5), 160, {"bras_leves"}, "s_rire", "s_grand_o"); debout("Jeune6", Rx(3.6, -8.5), 200, {"bras_leves"}, "s_rire", "s_grand_o")
	panneau("Recre", Rx(0, -11) + V3(0, 7.4, 0), Rx(0, 6) + V3(0, 5, 0), V3(4, 1.2, 0.1), "RÉCRÉ", C(250, 200, 40), NOIR)
	return vue(Rx(0, 6) + V3(0, 5.2, 0), Rx(0, -7) + V3(0, 3.8, 0)), 54
end)
-- 7-8. Moi, c'est Jade. 14 ans, devant le miroir. Rien. Pas de Shling.
plan(T(7), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); base()
	miroir(O_CH + V3(0, 3.2, -8.4), O_CH + V3(0, 3, 0))
	debout("Jade", O_CH + V3(0.8, 0, -4.5), -20, nil, "s_normal", "s_petit_sourire"); etiquette("Jade", "JADE", "14 ans aujourd'hui", ROUGE)
	return vue(O_CH + V3(3, 5, 4), O_CH + V3(0, 3.8, -6.5)), 54
end)
plan(T(8), "pousse", 1.15, {0.5, 0.45}, nil, function()
	lum("interieur"); chambre(); flou(5); base()
	debout("Jade", O_CH + V3(0, 0, -4), 180, nil, "s_blase", "s_ligne"); etiquette("Jade", "REFLET", "0", GRIS)
	return face("Jade", 7.5, 1.2, 0), 48
end)
-- 9. Tout le collège savait : « la fille sans reflet ».
plan(T(9), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	debout("Jade", Rx(0, -8), 180, nil, "s_triste", "s_ligne")
	for k, n in ipairs({"Jeune1", "Jeune2", "Jeune5", "Jeune6"}) do
		local x = ({-4.4, -2.6, 2.6, 4.4})[k]
		debout(n, Rx(x, -4 - math.abs(x) * 0.3), x < 0 and -140 or 140, {"montre"}, "s_fermes", "s_rire")
	end
	panneau("Sans", Rx(0, -10) + V3(0, 7.6, 0), Rx(0, 6) + V3(0, 5, 0), V3(6.4, 1.4, 0.1), "LA FILLE SANS REFLET", BLANC, ROUGE)
	return vue(Rx(0, 6) + V3(0, 5.2, 0), Rx(0, -6) + V3(0, 4, 0)), 56
end)
-- 10-11. Clémence, 8 ans, a peur de l'école. Les grands lui prennent son goûter.
plan(T(10), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); ecole(); flou(7); base()
	debout("Clemence", Rx(0, -7), 180, {"tient"}, "s_peur", "s_vague"); etiquette("Clemence", "CLÉMENCE", "8 ans", ROSE)
	return face("Clemence", 7.5, 1.4, 0.3), 50
end)
plan(T(11), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); ecole(); base()
	taille("Jeune3", 1.15); taille("Jeune4", 1.15)
	debout("Clemence", Rx(0, -6), 180, nil, "s_pleure", "s_vague")
	debout("Jeune3", Rx(-2, -7.5), 150, {"main_tendue"}, "s_malin", "s_smirk"); debout("Jeune4", Rx(2.2, -7.8), 210, {"tient"}, "s_malin", "s_rire")
	gouter("Gouter", F.tete("Jeune4") + V3(0.8, -1.8, 1))
	return vue(Rx(0, 5) + V3(0, 5.4, 0), Rx(0, -7) + V3(0, 3.8, 0)), 52
end)
-- 12. Elle ne disait rien. Moi non plus.
plan(T(12), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); base()
	bloc("Sol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("Mur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(235, 215, 190))
	bloc("Canape", CFrame.new(O + V3(-1.5, 1.2, -4.6)), V3(6, 2.4, 1.6), C(80, 110, 170), Enum.Material.Fabric)
	assis("Jade", O + V3(-1.5, 0.9, -3.2), 180, "s_blase", "s_ligne", {"telephone"})
	debout("Clemence", O + V3(2, 0, -1.5), -150, nil, "s_triste", "s_ligne")
	return vue(O + V3(0.3, 5, 10), O + V3(0.3, 3, -2.5)), 52
end)
-- 13. Chaque soir, devant le miroir : si seulement quelqu'un pouvait la protéger.
plan(T(13), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre(); base()
	miroir(O_CH + V3(0, 3.2, -8.4), O_CH + V3(0, 3, 0))
	debout("Jade", O_CH + V3(0.8, 0, -4.5), -20, {"deux_mains"}, "s_triste", "s_ligne")
	panneau("Voeu", O_CH + V3(-0.6, 7.8, -8.2), O_CH + V3(3, 5, 4), V3(4.4, 1.6, 0.1), "« PROTÈGE-LA… »", BLANC, C(60, 140, 230))
	return vue(O_CH + V3(3, 5, 4), O_CH + V3(0, 4, -6.5)), 54
end)
-- 14-15. Un mardi, Clémence rentre en souriant, goûter intact : « Une grande fille me suit partout. »
plan(T(14), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6); base()
	debout("Clemence", Rx(0, -6), 180, {"tient"}, "s_fermes", "s_rire"); etiquette("Clemence", "GOÛTER", "intact", F.MAX.vert)
	gouter("Gouter", F.tete("Clemence") + V3(0.8, -1.6, 1))
	return face("Clemence", 7, 1.2, 0.3), 48
end)
plan(T(15), "pousse", 1.12, {0.5, 0.42}, "clemence", function(ouvert)
	lum("jour"); flou(6); base()
	debout("Clemence", Rx(0, -6), 180, nil, "s_normal", ouvert and "s_ouverte" or "s_sourire")
	return face("Clemence", 5.5, 0.6, 0), 44
end)
-- 16. Shling. Mon reflet était bien sorti.
plan(T(16), "secousse", 1.08, {0.5, 0.5}, nil, function()
	lum("jour"); ecole(); base()
	taille("Jeune3", 1.15); taille("Jeune4", 1.15)
	debout("Clemence", Rx(-0.6, -6), 180, nil, "s_fermes", "s_sourire")
	debout("RefletJade", Rx(1.2, -7.2), 190, {"croises"}, "s_colere", "s_ligne"); reflet("RefletJade")
	P.poser("Jeune3", P.racine(Rx(-4.5, -3), -60), Kit.marche(0.2, 36)); P.visage("Jeune3", "s_peur", "s_grand_o")
	P.poser("Jeune4", P.racine(Rx(5, -3.4), 60), Kit.marche(0.2, 36)); P.visage("Jeune4", "s_peur", "s_grand_o")
	return vue(Rx(0, 3) + V3(0, 4.6, 0), Rx(0.3, -6.6) + V3(0, 3.8, 0)), 52
end)
-- 17-18. Il n'était pas venu me protéger, moi. Il avait fait ce que je voulais vraiment.
plan(T(17), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); base()
	debout("Jade", Rx(4, -2), 200, nil, "s_surpris", "s_o")
	return face("Jade", 6, 0.7, 0), 44
end)
plan(T(18), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); base()
	debout("Jade", Rx(4, -2), 200, nil, "s_pleure", "s_sourire")
	return face("Jade", 5, 0.5, 0), 42
end)
-- 19. Depuis, les grands ne s'approchent plus de Clémence.
plan(T(19), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); ecole(); base()
	taille("Jeune3", 1.15); taille("Jeune4", 1.15)
	debout("Clemence", Rx(-0.6, -6), 180, {"tient"}, "s_fermes", "s_rire")
	debout("RefletJade", Rx(1.2, -7.2), 190, {"croises"}, "s_colere", "s_ligne"); reflet("RefletJade"); etiquette("RefletJade", "LE REFLET DE JADE", "garde du corps", C(60, 140, 230))
	debout("Jeune3", Rx(-6.5, 1), 120, nil, "s_peur", "s_vague"); debout("Jeune4", Rx(6.5, 1), -120, nil, "s_peur", "s_vague")
	return vue(Rx(0, 6) + V3(0, 5.2, 0), Rx(0, -5) + V3(0, 4, 0)), 56
end)
-- 20. Il l'attend devant l'école. Il lui fait aussi ses devoirs.
plan(T(20), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); base()
	bloc("Bureau", CFrame.new(O_CH + V3(0, 1.6, -5)), V3(6, 0.3, 2.6), C(120, 80, 50), Enum.Material.Wood)
	bloc("Cahier", CFrame.new(O_CH + V3(0.8, 1.8, -4.8)), V3(1.4, 0.1, 1), BLANC)
	assis("RefletJade", O_CH + V3(0.8, 0, -3), 0, "s_fermes", "s_sourire", {"tient"}); reflet("RefletJade")
	debout("Clemence", O_CH + V3(-2.2, 0, -3.4), -120, nil, "s_fermes", "s_rire")
	panneau("Devoirs", O_CH + V3(-1, 8, -8.6), O_CH + V3(1, 5, 8), V3(4.4, 1.2, 0.1), "DEVOIRS : 20/20", BLANC, F.MAX.vert)
	return vue(O_CH + V3(5, 6.5, 4.5), O_CH + V3(-0.8, 2.8, -3.8)), 54
end)
-- 21. Ça, je n'ai rien demandé.
plan(T(21), "rapide", 1.12, {0.5, 0.42}, nil, function()
	lum("interieur"); chambre(); flou(6); base()
	debout("Jade", O_CH + V3(0, 0, 0), 180, {"hausse"}, "s_blase", "s_ligne"); etiquette("Jade", "MES DEVOIRS", "pas faits", GRIS)
	return face("Jade", 8, 1.3, 0.3), 48
end)

return F.E
