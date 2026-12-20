-- « Dans ce monde… » épisode 3 (22/11/2026, 74 s) : à 13 ans, ta voix prend une couleur.
-- Celle de Jade est grise ; avec la main de Clémence, elle sort violette. Bulles de couleur = voix.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.B03Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face, taille = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face, F.taille
local M, BOUL = F.MAIRIE, -22.95
local BLEU, ROUGE, GRIS, VIOLET, ROSE, CIEL = C(60, 120, 235), C(225, 50, 50), C(150, 150, 155), C(150, 60, 220), C(255, 120, 190), C(150, 205, 255)
F.acteurs({Margaux = {peau = C(234, 184, 146), haut = 15374270037, bas = 6603162554, cheveux = 6501746646, taille = 0.92}})
local O_CH = V3(1700, -20, 0)

--- Bulle de voix colorée à côté de la tête, tournée vers la caméra `cam`.
local function bulle(nom, texte, couleur, cam, cote, cle)
	local h = F.tete(nom)
	local pos = h + V3((cote or 1) * 1.15, -0.55, 0.7)
	local b = panneau("Bulle" .. (cle or nom), pos, cam, V3(2.0, 0.85, 0.12), texte, couleur, C(255, 255, 255))
	return b
end
local function lueur(nom, couleur, force)
	local m = P.Ac[nom]
	local l = m.UpperTorso:FindFirstChild("Lueur") or Instance.new("PointLight")
	l.Name = "Lueur"; l.Parent = m.UpperTorso; l.Color = couleur or C(255, 255, 255); l.Brightness = force or 0; l.Range = 14
	l.Enabled = (force or 0) > 0
end
table.insert(F.reset, function() lueur("Jade", nil, 0) end)
local function chambre()
	local o = O_CH
	bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChLitCadre", CFrame.new(o + V3(-3, 0.9, -4.5)), V3(5, 1.8, 8.5), C(120, 80, 50), Enum.Material.Wood)
	bloc("ChLitMatelas", CFrame.new(o + V3(-3, 2, -4.5)), V3(4.6, 0.6, 8.1), C(245, 245, 245), Enum.Material.Fabric)
	bloc("ChLitCouette", CFrame.new(o + V3(-3, 2.35, -3.3)), V3(4.8, 0.45, 5.6), C(240, 150, 190), Enum.Material.Fabric)
	bloc("ChOreiller", CFrame.new(o + V3(-3, 2.55, -7.8)), V3(3.4, 0.6, 1.3), C(250, 250, 250), Enum.Material.Fabric)
	panneau("ChFenetre", o + V3(4, 7, -8.65), o + V3(4, 7, 0), V3(5, 4, 0.2), "☾", C(25, 35, 80), C(255, 245, 190))
	local lampe = bloc("ChLampe", CFrame.new(o + V3(1.4, 3.2, -7.6)), V3(0.9, 1.2, 0.9), C(255, 220, 150), Enum.Material.Neon)
	local l = lampe:FindFirstChild("L") or Instance.new("PointLight", lampe); l.Name = "L"; l.Color = C(255, 210, 150); l.Brightness = 2.5; l.Range = 16
end

-- 1-2. À 13 ans, ta voix prend une couleur. Bleue si gentil, rouge si méchant.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 16) + V3(0, 5, 0)
	panneau("Regle", Rx(0, -9) + V3(0, 6, 0), cam, V3(9, 3.6, 0.3), "À 13 ANS,\nTA VOIX A\nUNE COULEUR", C(255, 245, 200), C(30, 30, 40))
	debout("Jeune2", Rx(-2.2, -2), 170, nil, "s_fermes", "s_sourire"); bulle("Jeune2", "Merci !", BLEU, cam, -1)
	debout("Jeune3", Rx(2.2, -2), 190, nil, "s_colere", "s_ouverte"); bulle("Jeune3", "Dégage.", ROUGE, cam, 1)
	return vue(cam, Rx(0, -3) + V3(0, 4.2, 0)), 52
end)
plan(T(2), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	local cam = Rx(0, 6) + V3(0, 4.4, 0)
	debout("Jeune2", Rx(-1.6, -2), 160, nil, "s_fermes", "s_sourire"); bulle("Jeune2", "GENTIL", BLEU, cam, -1)
	debout("Jeune3", Rx(1.6, -2), 200, nil, "s_colere", "s_dents"); bulle("Jeune3", "MÉCHANT", ROUGE, cam, 1)
	return vue(cam, Rx(0, -2) + V3(0, 3.6, 0)), 50
end)
-- 3. Le boulanger, bleu ciel, fait crédit à tout le monde.
plan(T(3), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(8)
	local cam = V3(-399, BOUL + 4.6, 13)
	debout("Boulanger", V3(-400, BOUL, 4), 180, {"main_tendue"}, "s_fermes", "s_sourire"); bulle("Boulanger", "C'est offert !", CIEL, cam, 1)
	panneau("Credit", V3(-402.8, BOUL + 5.2, 4), cam, V3(2.6, 1, 0.12), "CRÉDIT ✓", C(255, 255, 255), F.MAX.vert)
	return vue(cam, V3(-400, BOUL + 3.6, 4)), 50
end)
-- 4. Le principal, rouge brique : bonjour = deux heures de colle.
plan(T(4), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(8)
	local cam = Rx(-20, 14) + V3(0, 4.6, 0)
	debout("Prof", Rx(-21.5, 4), 160, nil, "s_colere", "s_ligne"); etiquette("Prof", "PRINCIPAL", "", C(150, 60, 40)); bulle("Prof", "Bonjour.", C(170, 60, 45), cam, -1)
	debout("Jeune4", Rx(-18.5, 5), 200, nil, "s_peur", "s_vague"); etiquette("Jeune4", "COLLE : 2 H", "", ROUGE)
	return vue(cam, Rx(-20, 4.5) + V3(0, 3.8, 0)), 52
end)
-- 5. Mamie, bleu marine. Sauf au Scrabble.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur")
	local cam = O_CH + V3(0, 5, 10)
	bloc("Table", CFrame.new(O_CH + V3(0, 2.2, 0)), V3(5, 0.4, 4), C(160, 110, 70), Enum.Material.Wood)
	bloc("Scrabble", CFrame.new(O_CH + V3(0, 2.45, 0)), V3(3, 0.1, 3), C(30, 120, 80))
	debout("Vieux4", O_CH + V3(0, 0, -2.6), 180, {"bras_leves"}, "s_colere", "s_grand_o"); bulle("Vieux4", "MOT TRIPLE !!", ROUGE, cam, 1)
	return vue(cam, O_CH + V3(0, 3.4, -1)), 50
end)
-- 6-9. Moi, Jade. 13 ans mardi. Tout le collège attendait. J'ai ouvert la bouche. Grise.
plan(T(6), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Jade", Rx(0, -9), 180, nil, "s_normal", "s_petit_sourire"); etiquette("Jade", "JADE", "13 ans mardi", ROUGE)
	for i, n in ipairs({"Jeune5", "Jeune6", "Jeune7", "Jeune8"}) do debout(n, Rx(-4.5 + (i - 1) * 3, -3.5 + (i % 2)), 0, nil, "s_surpris", "s_o") end
	return vue(Rx(0, 5) + V3(0, 6, 0), Rx(0, -7) + V3(0, 3.4, 0)), 52
end)
plan(T(7), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Jade", Rx(0, -9), 180, nil, "s_fermes", "s_grand_o")
	return face("Jade", 6.5, 0.7, 0), 46
end)
plan(T(8), "secousse", 1.06, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Jade", Rx(0, -9), 180, nil, "s_surpris", "s_o")
	local cam = P.devant("Jade", 7, 0, 0.8, -0.3)
	bulle("Jade", "…", GRIS, cam.Position, 1); etiquette("Jade", "GRISE", "", GRIS)
	return cam, 48
end)
plan(T(9), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Jade", Rx(0, -9), 180, nil, "s_triste", "s_triste")
	return face("Jade", 6.2, 0.7, 0), 46
end)
-- 10. On m'a appelée la souris.
plan(T(10), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Jade", Rx(8, 2), 180, nil, "s_triste", "s_ligne"); etiquette("Jade", "LA SOURIS", "", GRIS)
	debout("Jeune6", Rx(5.2, 0.6), 140, {"montre"}, "s_fermes", "s_rire"); debout("Jeune7", Rx(10.8, 0.8), 220, nil, "s_fermes", "s_rire")
	return vue(Rx(8, 13) + V3(0, 4.6, 0), Rx(8, 1.5) + V3(0, 3.4, 0)), 52
end)
-- 11-12. Margaux, rouge vif, très fière. Tous les jours, elle me disait des trucs.
plan(T(11), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Margaux", Rx(-6, -9), 180, {"hausse"}, "s_malin", "s_smirk"); etiquette("Margaux", "MARGAUX", "rouge vif", ROUGE)
	local cam = P.devant("Margaux", 7.5, 0, 0.9, -0.3)
	bulle("Margaux", "Ha !", ROUGE, cam.Position, 1)
	return cam, 48
end)
plan(T(12), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(8, 12) + V3(0, 4.6, 0)
	debout("Margaux", Rx(6.6, 2), 120, {"montre"}, "s_malin", "s_ouverte"); bulle("Margaux", "La souris !", ROUGE, cam, -1)
	debout("Jade", Rx(9.6, 2.6), 200, nil, "s_triste", "s_ligne")
	return vue(cam, Rx(8, 2) + V3(0, 3.4, 0)), 50
end)
-- 13-14. Le soir, les histoires à Clémence. « Ta voix n'est pas grise… »
plan(T(13), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre()
	assis("Clemence", O_CH + V3(-3, 1.6, -6.4), 180, "s_normal", "s_petit_sourire")
	assis("Jade", O_CH + V3(0.6, 0, -4), -90, "s_normal", "s_ouverte", {"tient"})
	panneau("Livre", O_CH + V3(-0.3, 3.4, -4.2), O_CH + V3(3, 6, 6), V3(1.4, 1, 0.1), "IL ÉTAIT\nUNE FOIS", C(250, 240, 210), C(60, 40, 30))
	return vue(O_CH + V3(3, 6, 6), O_CH + V3(-1.5, 2.4, -4.5)), 52
end)
plan(T(14), "pousse", 1.12, {0.5, 0.45}, "clemence", function(ouvert)
	lum("nuit_dedans"); chambre(); flou(5)
	assis("Clemence", O_CH + V3(-3, 1.6, -6.4), 180, "s_normal", ouvert and "s_ouverte" or "s_petit_sourire")
	return face("Clemence", 5.5, 0.4, 0, 0), 46
end)
-- 15-16. Jeudi, Margaux et le dessin de Clémence. Déchiré.
plan(T(15), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Clemence", Rx(-12, 4), 90, {"tient"}, "s_normal", "s_sourire")
	debout("Margaux", Rx(-15, 4), -90, nil, "s_malin", "s_smirk")
	panneau("Dessin", Rx(-12.9, 4) + V3(0, 2.6, 0.6), Rx(-13, 16) + V3(0, 4, 0), V3(1.6, 1.2, 0.08), "☀ ♥", C(255, 255, 255), C(250, 120, 60))
	return vue(Rx(-13, 15) + V3(0, 4.2, 0), Rx(-13.5, 4) + V3(0, 2.8, 0)), 50
end)
plan(T(16), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Clemence", Rx(-12, 4), 90, nil, "s_pleure", "s_triste")
	debout("Margaux", Rx(-15, 4), -90, {"deux_mains"}, "s_fermes", "s_rire")
	local m = P.Ac.Margaux.RightHand.Position
	panneau("Dessin", m + V3(0.6, 0.6, 0.4), Rx(-13, 16) + V3(0, 4, 0), V3(0.8, 1.2, 0.08), "☀", C(255, 255, 255), C(250, 120, 60))
	panneau("Dessin2", m + V3(-0.4, 0.2, 1.4), Rx(-13, 16) + V3(0, 4, 0), V3(0.8, 1.2, 0.08), "♥", C(255, 255, 255), C(250, 120, 60))
	return vue(Rx(-13, 15) + V3(0, 4.2, 0), Rx(-13.5, 4) + V3(0, 2.8, 0)), 50
end)
-- 17-18. La colère monte. Rouge. J'ai ouvert la bouche.
plan(T(17), "pousse", 1.15, {0.5, 0.42}, nil, function()
	lum("soir"); flou(6)
	debout("Jade", Rx(-9, 7), -90, nil, "s_colere", "s_dents"); lueur("Jade", ROUGE, 4)
	return face("Jade", 6.5, 0.7, 0), 46
end)
plan(T(18), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("soir"); flou(6)
	debout("Jade", Rx(-9, 7), -90, {"bras_leves"}, "s_colere", "s_grand_o"); lueur("Jade", ROUGE, 6)
	return face("Jade", 6, 0.6, 0), 46
end)
-- 19. Et Clémence m'a pris la main.
plan(T(19), "fixe", 1.06, {0.5, 0.55}, nil, function()
	lum("soir"); flou(4)
	debout("Jade", Rx(-9, 7), 180, {"main_tendue_g"}, "s_surpris", "s_o")
	debout("Clemence", Rx(-10.6, 7), 180, {"main_tendue"}, "s_normal", "s_petit_sourire")
	local m = (P.Ac.Jade.LeftHand.Position + P.Ac.Clemence.RightHand.Position) / 2
	return vue(m + V3(0, 1.2, 5), m), 42
end)
-- 20-21. Ma voix est sortie violette. Violet. Ça n'existait pas.
plan(T(20), "secousse", 1.1, {0.5, 0.45}, nil, function()
	lum("soir"); flou(7)
	debout("Jade", Rx(-9, 7), 180, {"main_tendue_g"}, "s_colere", "s_grand_o"); lueur("Jade", VIOLET, 8)
	debout("Clemence", Rx(-10.6, 7), 180, {"main_tendue"}, "s_fermes", "s_sourire")
	local cam = Rx(-9.6, 15) + V3(0, 4, 0)
	bulle("Jade", "STOP.", VIOLET, cam, 1)
	return vue(cam, Rx(-9.6, 7) + V3(0, 3.2, 0)), 48
end)
plan(T(21), "pousse", 1.15, {0.5, 0.42}, nil, function()
	lum("soir"); flou(6)
	debout("Jade", Rx(-9, 7), 180, nil, "s_surpris", "s_o"); lueur("Jade", VIOLET, 5); etiquette("Jade", "VIOLET", "???", VIOLET)
	return face("Jade", 7, 0.9, 0), 48
end)
-- 22. Margaux lâche le dessin, le principal son café, le boulanger ses croissants.
plan(T(22), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir")
	debout("Margaux", Rx(-14, 4), 180, {"bras_leves"}, "s_peur", "s_grand_o")
	debout("Prof", Rx(-11, 2.5), 180, nil, "s_surpris", "s_grand_o"); bloc("Cafe", CFrame.new(Rx(-10.4, 3.4) + V3(0, 0.3, 0)) * CFrame.Angles(0, 0, math.rad(80)), V3(0.6, 0.5, 0.5), C(250, 250, 250), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	debout("Boulanger", Rx(-8, 3.5), 180, nil, "s_surpris", "s_o")
	for i = 1, 3 do bloc("Croissant" .. i, CFrame.new(Rx(-7.4 + i * 0.5, 4.8) + V3(0, 0.2, 0)) * CFrame.Angles(0, i, 0), V3(0.8, 0.3, 0.4), C(220, 160, 70)) end
	return vue(Rx(-11, 15) + V3(0, 4.6, 0), Rx(-11, 3.4) + V3(0, 3, 0)), 56
end)
-- 23-24. Les scientifiques. Le violet, c'est la colère pour quelqu'un d'autre.
plan(T(23), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur")
	local o = V3(407, -19.6, -10)
	debout("Jade", o + V3(0, 0, -2), 180, nil, "s_blase", "s_ligne")
	debout("Jeune7", o + V3(-2.6, 0, 0), 120, {"montre"}, "s_sceptique", "s_o"); etiquette("Jeune7", "SCIENTIFIQUE", "", BLEU)
	debout("Jeune8", o + V3(2.6, 0, 0), 240, {"tient"}, "s_surpris", "s_o")
	panneau("Spectre", o + V3(0, 6.6, -3.5), o + V3(0, 5, 9), V3(6, 1.4, 0.15), "BLEU · ROUGE · VIOLET ?", C(255, 255, 255), VIOLET)
	return vue(o + V3(0, 7.5, 8), o + V3(0, 3.8, -2)), 54
end)
plan(T(24), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("interieur")
	local o = V3(407, -19.6, -10)
	panneau("Formule", o + V3(0, 5, -4.5), o + V3(0, 5, 9), V3(8, 3.6, 0.2), "ROUGE pour un autre\n+ une main tenue\n= VIOLET", C(255, 255, 255), VIOLET)
	debout("Jade", o + V3(-1.2, 0, -1.5), 180, nil, "s_normal", "s_petit_sourire"); debout("Clemence", o + V3(1.2, 0, -1.5), 180, nil, "s_fermes", "s_sourire")
	return vue(o + V3(0, 7.5, 8), o + V3(0, 4.2, -2.5)), 54
end)
-- 25. Et ça ne marche qu'à deux.
plan(T(25), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("soir"); flou(7)
	debout("Jade", Rx(-9, 7), 180, {"main_tendue_g"}, "s_fermes", "s_sourire"); lueur("Jade", VIOLET, 3)
	debout("Clemence", Rx(-10.6, 7), 180, {"main_tendue"}, "s_fermes", "s_sourire"); etiquette("Clemence", "× 2", "", VIOLET)
	return vue(Rx(-9.8, 15) + V3(0, 3.6, 0), Rx(-9.8, 7) + V3(0, 2.8, 0)), 46
end)
-- 26. Margaux m'a demandé pardon. En bleu. Bleu très clair.
plan(T(26), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Margaux", Rx(-6, -9), 180, nil, "s_triste", "s_triste")
	local cam = P.devant("Margaux", 7.5, 0, 0.9, -0.3)
	bulle("Margaux", "Pardon…", CIEL, cam.Position, 1)
	return cam, 48
end)
-- 27-28. Hier, la voix du principal est devenue rose. Toute la ville sait pour qui.
plan(T(27), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	debout("Prof", V3(-392, BOUL, 9), 180, nil, "s_coeur", "s_sourire"); etiquette("Prof", "PRINCIPAL", "", C(150, 60, 40))
	local cam = P.devant("Prof", 7.5, 0, 0.9, -0.3)
	bulle("Prof", "Bonjour…", ROSE, cam.Position, 1)
	return cam, 48
end)
plan(T(28), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Prof", V3(-394, BOUL, 9), 230, nil, "s_coeur", "s_sourire")
	debout("Boulanger", V3(-400, BOUL, 4), 160, {"salut"}, "s_fermes", "s_sourire")
	local cam = V3(-395.5, BOUL + 4.6, 18)
	bulle("Prof", "♥", ROSE, cam, 1)
	return vue(cam, V3(-397, BOUL + 3.4, 6.2)), 52
end)

return F.E
