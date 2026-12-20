-- « Dans ce monde… » épisode 8 (22/11/2026, 65 s) : les cauchemars n'entrent que dans les chambres sans lumière.
-- Panne d'orage : un cauchemar entre chez Clémence ; Jade lui raconte des histoires toute la nuit. Il voulait la suite.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.B08Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face, taille = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face, F.taille
local ROUGE, VIOLET, GRIS, VERT = F.MAX.rouge, F.MAX.violet, F.MAX.gris, F.MAX.vert
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)
local ROSE = C(220, 80, 130)
local NUIT = C(28, 22, 40)
local O_CH = V3(1700, -20, 0)
local O = V3(2500, -20, 0)

local function base() for _, n in ipairs({"Jade", "Clemence"}) do taille(n, 1) end end
function F.E.nettoyer() base() end
local function chambre(veilleuse)
	local o = O_CH
	bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChLit", CFrame.new(o + V3(-3, 0.9, -4.5)), V3(4.6, 1.8, 8), C(120, 80, 50), Enum.Material.Wood)
	bloc("ChCouette", CFrame.new(o + V3(-3, 2.2, -3.6)), V3(4.8, 0.5, 5.6), C(240, 150, 190), Enum.Material.Fabric)
	bloc("Armoire", CFrame.new(o + V3(5.6, 4.5, -7.4)), V3(4.6, 9, 2.4), C(110, 75, 45), Enum.Material.Wood)
	bloc("Porte", CFrame.new(o + V3(8.6, 4, 2)), V3(0.3, 8, 4), C(130, 90, 60), Enum.Material.Wood)
	-- veilleuse lapin sur la table de nuit
	bloc("Table", CFrame.new(o + V3(0.4, 1, -7.4)), V3(1.8, 2, 1.6), C(200, 170, 130), Enum.Material.Wood)
	local v = bloc("Lapin", CFrame.new(o + V3(0.4, 2.55, -7.4)), V3(0.8, 1.1, 0.7), veilleuse and C(255, 230, 170) or C(200, 200, 205), veilleuse and Enum.Material.Neon or Enum.Material.SmoothPlastic)
	bloc("LapinOreille1", CFrame.new(o + V3(0.25, 3.35, -7.4)), V3(0.18, 0.6, 0.18), v.Color, v.Material)
	bloc("LapinOreille2", CFrame.new(o + V3(0.55, 3.35, -7.4)), V3(0.18, 0.6, 0.18), v.Color, v.Material)
	local l = v:FindFirstChild("L") or Instance.new("PointLight", v); l.Name = "L"; l.Color = C(255, 210, 150); l.Range = 10
	l.Brightness = veilleuse and 1.2 or 0   -- pas Enabled : P.finProps rallume les lumières des accessoires utilisés
end
--- le cauchemar : grand corps noir, yeux rouges, dents partout ; assis = plus bas, `s` = échelle
local function cauchemar(pos, lacet, assisB, s)
	s = s or 1
	local cf = CFrame.new(pos) * CFrame.Angles(0, math.rad(lacet or 180), 0)
	local h = assisB and 4.2 or 7.6
	bloc("CaCorps", cf * CFrame.new(0, h / 2 * s, 0), V3(3.2, h, 2) * s, NUIT)
	bloc("CaTete", cf * CFrame.new(0, (h + 1.4) * s, 0), V3(3.6, 2.8, 2.4) * s, NUIT)
	for k, x in ipairs({-0.75, 0.75}) do
		bloc("CaOeil" .. k, cf * CFrame.new(x * s, (h + 1.9) * s, -1.22 * s), V3(0.6, 0.5, 0.1) * s, C(255, 50, 50), Enum.Material.Neon)
	end
	for i = 1, 7 do
		bloc("CaDent" .. i, cf * CFrame.new((-1.5 + i * 0.375) * s, (h + 0.75) * s, -1.22 * s) * CFrame.Angles(0, 0, math.rad(45)), V3(0.3, 0.3, 0.1) * s, BLANC)
	end
	bloc("CaBrasG", cf * CFrame.new(-2 * s, (h - 1.2) * s, 0), V3(0.8, 3.6, 0.8) * s, NUIT)
	bloc("CaBrasD", cf * CFrame.new(2 * s, (h - 1.2) * s, 0), V3(0.8, 3.6, 0.8) * s, NUIT)
end

-- 1. Les cauchemars n'entrent que dans les chambres sans lumière.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(true); base()
	F.allonge("Clemence", O_CH + V3(-3, 2.5, -5), 180, "s_fermes", "s_petit_sourire")
	cauchemar(O_CH + V3(3.4, 0, -4.6), -150)
	panneau("Regle", O_CH + V3(0, 9.6, -8.6), O_CH + V3(0, 6, 10), V3(7, 2.2, 0.1), "PAS DE LUMIÈRE\n= CAUCHEMARS", C(250, 220, 90), NOIR)
	return vue(O_CH + V3(0.5, 7, 11), O_CH + V3(0.5, 4.6, -2)), 58
end)
-- 2. Clic. Une veilleuse, et tu es tranquille.
plan(T(2), "rapide", 1.15, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(true); flou(4); base()
	panneau("Clic", O_CH + V3(0.4, 4.6, -7.3), O_CH + V3(0.4, 3.6, -2), V3(1.6, 0.7, 0.05), "CLIC", BLANC, NOIR)
	return vue(O_CH + V3(0.4, 3.4, -3), O_CH + V3(0.4, 3, -7.4)), 48
end)
-- 3. Le maire dort avec trois lampadaires dans sa chambre.
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); base()
	bloc("Sol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("Mur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(120, 110, 140))
	bloc("Lit", CFrame.new(O + V3(0, 0.9, -4)), V3(5, 1.8, 8), C(120, 80, 50), Enum.Material.Wood)
	F.allonge("Maire", O + V3(0, 2.4, -4.4), 180, "s_fermes", "s_sourire")
	for k, x in ipairs({-4.4, 4.4, 0}) do
		local z = x == 0 and -8 or -2
		bloc("Pied" .. k, CFrame.new(O + V3(x, 4.5, z)), V3(0.4, 9, 0.4), C(60, 60, 70), Enum.Material.Metal)
		local t = bloc("Feu" .. k, CFrame.new(O + V3(x, 9.3, z)), V3(1.4, 0.8, 1.4), C(255, 230, 160), Enum.Material.Neon)
		local l = t:FindFirstChild("L") or Instance.new("PointLight", t); l.Name = "L"; l.Brightness = 1.2; l.Range = 12
	end
	panneau("Trois", O + V3(0, 11.6, -8.6), O + V3(0, 6, 10), V3(4, 1.2, 0.1), "× 3", BLANC, NOIR)
	return vue(O + V3(0, 8, 11), O + V3(0, 4.6, -3.6)), 58
end)
-- 4. Papi dort avec la télé allumée depuis 20 ans.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); base()
	bloc("Sol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("Mur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(235, 215, 190))
	assis("Papi", O + V3(0, 0, 1), 0, "s_fermes", "s_o")
	local t = bloc("Ecran", CFrame.new(O + V3(0, 4, -6.8)), V3(5, 3.2, 0.3), C(90, 160, 255), Enum.Material.Neon)
	panneau("Vingt", O + V3(0, 8.4, -8.6), O + V3(0, 6, 10), V3(5, 1.2, 0.1), "TÉLÉ ALLUMÉE : 20 ANS", BLANC, NOIR)
	return vue(O + V3(3, 6, 9), O + V3(0, 3.4, -2.6)), 54
end)
-- 5. Le boulanger se lève à 3 h : les cauchemars n'ont jamais eu le temps.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); base()
	bloc("Sol", CFrame.new(O + V3(0, -0.5, 0)), V3(24, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("Mur", CFrame.new(O + V3(0, 6, -9)), V3(24, 13, 0.6), C(240, 225, 200))
	debout("Boulanger", O + V3(-2.4, 0, -2), 160, {"bras_leves"}, "s_blase", "s_o")
	cauchemar(O + V3(3, 0, -4), 210, true, 0.8)
	panneau("Heure", O + V3(-2.4, 8.4, -8.6), O + V3(0, 6, 10), V3(3, 1.4, 0.1), "03:00", BLANC, NOIR)
	panneau("TropTot", O + V3(3.4, 7.2, -3.6), O + V3(0, 6, 10), V3(3, 0.9, 0.1), "« TROP TÔT… »", BLANC, GRIS)
	return vue(O + V3(0.4, 5.6, 10), O + V3(0.4, 3.6, -3)), 54
end)
-- 6. Moi, c'est Jade. Clémence a peur du noir.
plan(T(6), "pousse", 1.1, {0.5, 0.45}, nil, function()
	lum("interieur"); chambre(false); base()
	debout("Jade", O_CH + V3(1.6, 0, -1), 200, nil, "s_normal", "s_petit_sourire"); etiquette("Jade", "JADE", "", ROUGE)
	debout("Clemence", O_CH + V3(-1.2, 0, -0.6), 160, {"tient"}, "s_peur", "s_vague"); etiquette("Clemence", "CLÉMENCE", "peur du noir", ROSE)
	return vue(O_CH + V3(0.2, 5.4, 8.5), O_CH + V3(0.2, 4.2, -1)), 52
end)
-- 7. Sa veilleuse lapin, sa meilleure amie.
plan(T(7), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre(true); flou(6); base()
	debout("Clemence", O_CH + V3(0.4, 0, -5), 180, {"deux_mains"}, "s_fermes", "s_sourire")
	return face("Clemence", 6.5, 1, 0.3), 50
end)
-- 8. Un soir d'orage, grande panne.
plan(T(8), "secousse", 1.08, {0.5, 0.5}, nil, function()
	lum("nuit"); base()
	for i = 1, 3 do bloc("Eclair" .. i, CFrame.new(Rx(-2 + i * 1.2, -20) + V3(0, 22 - i * 3.6, 0)) * CFrame.Angles(0, 0, math.rad(i % 2 == 0 and 30 or -30)), V3(0.6, 4.2, 0.3), C(255, 255, 220), Enum.Material.Neon) end
	panneau("Panne", Rx(0, -10) + V3(0, 9, 0), Rx(0, 8) + V3(0, 6, 0), V3(7, 2, 0.1), "PANNE GÉNÉRALE", BLANC, ROUGE)
	return vue(Rx(0, 8) + V3(0, 6, 0), Rx(0, -20) + V3(0, 15, 0)), 64
end)
-- 9. Clic. Clic. La veilleuse ne s'allumait plus.
plan(T(9), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre(false); flou(6); base()
	debout("Clemence", O_CH + V3(0.4, 0, -5), 180, {"deux_mains"}, "s_peur", "s_grand_o"); etiquette("Clemence", "CLIC… CLIC…", "", GRIS)
	return face("Clemence", 6.5, 1.1, 0.3), 50
end)
-- 10. Sous la porte, quelque chose de noir s'est glissé.
plan(T(10), "pousse", 1.15, {0.5, 0.6}, nil, function()
	lum("nuit_dedans"); chambre(false); base()
	bloc("Flaque", CFrame.new(O_CH + V3(7, 0.05, 2)), V3(3.6, 0.1, 3), NUIT)
	bloc("Doigt1", CFrame.new(O_CH + V3(5.4, 0.1, 1.4)), V3(1.2, 0.12, 0.3), NUIT)
	bloc("Doigt2", CFrame.new(O_CH + V3(5.2, 0.1, 2.4)), V3(1.4, 0.12, 0.3), NUIT)
	return vue(O_CH + V3(2, 2.6, 5.5), O_CH + V3(6.4, 0.4, 2)), 48
end)
-- 11-12. Grand comme l'armoire, des dents partout. « Jade… il est là. »
plan(T(11), "secousse", 1.08, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre(false); base()
	cauchemar(O_CH + V3(2.4, 0, -6), 180)
	F.allonge("Clemence", O_CH + V3(-3, 2.5, -5), 180, "s_peur", "s_grand_o")
	return vue(O_CH + V3(0, 6.4, 9), O_CH + V3(0.6, 5.4, -4)), 58
end)
plan(T(12), "pousse", 1.12, {0.5, 0.42}, "clemence", function(ouvert)
	lum("nuit_dedans"); chambre(false); flou(5); base()
	debout("Clemence", O_CH + V3(-3, 0, -1), 180, nil, "s_peur", ouvert and "s_ouverte" or "s_vague")
	return face("Clemence", 5.5, 0.6, 0), 44
end)
-- 13. Pas de lampe. Pas de téléphone. Rien.
plan(T(13), "rapide", 1.12, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); chambre(false); flou(6); base()
	debout("Jade", O_CH + V3(1, 0, 0), 180, {"hausse"}, "s_peur", "s_vague"); etiquette("Jade", "LAMPE : 0", "TÉLÉPHONE : 0", GRIS)
	return face("Jade", 7, 1, 0), 48
end)
-- 14-15. J'ai raconté une histoire : le chevalier qui avait peur des poules.
plan(T(14), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(false); base()
	assis("Jade", O_CH + V3(-1.2, 1.8, -1.6), 140, "s_normal", "s_ouverte", {"parle_d"})
	cauchemar(O_CH + V3(3.4, 0, -2.4), -120)
	return vue(O_CH + V3(0.6, 6.4, 9), O_CH + V3(0.8, 4.4, -2)), 58
end)
plan(T(15), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(false); base()
	panneau("Histoire", O_CH + V3(0, 6.4, -8.6), O_CH + V3(0, 5, 8), V3(8, 3, 0.1), "LE CHEVALIER\nQUI AVAIT PEUR\nDES POULES", C(250, 240, 210), C(120, 70, 30))
	bloc("Poule", CFrame.new(O_CH + V3(3.2, 1, -6)), V3(1.2, 1.2, 1.4), BLANC)
	bloc("PouleTete", CFrame.new(O_CH + V3(3.2, 2, -6.6)), V3(0.6, 0.7, 0.6), BLANC)
	bloc("PouleCrete", CFrame.new(O_CH + V3(3.2, 2.45, -6.6)), V3(0.2, 0.3, 0.4), C(230, 40, 40))
	return vue(O_CH + V3(0.6, 5.4, 6), O_CH + V3(0.6, 4.2, -7)), 54
end)
-- 16. Le cauchemar s'est arrêté. Il s'est assis. Il écoutait.
plan(T(16), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(false); base()
	cauchemar(O_CH + V3(2.4, 0, -2.4), 180, true)
	panneau("Ecoute", O_CH + V3(2.4, 8.4, -2.4), O_CH + V3(1, 5, 8), V3(3, 0.9, 0.1), "IL ÉCOUTE", BLANC, VIOLET)
	return vue(O_CH + V3(1.4, 5.6, 7.5), O_CH + V3(2, 4.4, -2.4)), 54
end)
-- 17. Une autre. Et une autre. Toute la nuit.
plan(T(17), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre(false); flou(6); base()
	assis("Jade", O_CH + V3(-1.2, 1.8, -1.6), 180, "s_blase", "s_ouverte", {"parle_d"})
	panneau("Heures", O_CH + V3(-1.2, 8.6, -8.6), O_CH + V3(-1, 5, 8), V3(4.4, 1.3, 0.1), "01:00 … 05:00", BLANC, NOIR)
	return vue(O_CH + V3(-1, 5.6, 6), O_CH + V3(-1.2, 4.6, -3)), 50
end)
-- 18-19. Au matin, la lumière est revenue. Le cauchemar, encore là, au pied du lit.
plan(T(18), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); chambre(true); base()
	F.allonge("Clemence", O_CH + V3(-3, 2.5, -5), 180, "s_fermes", "s_petit_sourire")
	return vue(O_CH + V3(1.5, 6, 6), O_CH + V3(-2.6, 2.8, -4.6)), 52
end)
plan(T(19), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); chambre(true); base()
	cauchemar(O_CH + V3(-3, 0, 1.6), 0, true)
	debout("Jade", O_CH + V3(2.6, 0, 1), 130, nil, "s_surpris", "s_grand_o")
	F.allonge("Clemence", O_CH + V3(-3, 2.5, -5), 180, "s_fermes", "s_petit_sourire")
	return vue(O_CH + V3(1, 6, 11), O_CH + V3(-0.8, 3.6, -1)), 58
end)
-- 20-21. Il avait peur de rater la fin. 47 histoires. Il voulait la suite.
plan(T(20), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); chambre(true); base()
	cauchemar(O_CH + V3(0, 0, -3), 180, true)
	panneau("Suite", O_CH + V3(0, 8.6, -3), O_CH + V3(0, 5, 8), V3(3.4, 1.1, 0.1), "« ET APRÈS ? »", BLANC, VIOLET)
	return vue(O_CH + V3(0, 5.6, 6), O_CH + V3(0, 5, -3)), 52
end)
plan(T(21), "rapide", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); chambre(true); flou(6); base()
	debout("Jade", O_CH + V3(2.6, 0, 1), 180, {"hausse"}, "s_blase", "s_ligne"); etiquette("Jade", "HISTOIRES", "47", VIOLET)
	return face("Jade", 7, 1, 0), 48
end)
-- 22. Maintenant, il revient tous les soirs. Avec des biscuits.
plan(T(22), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir"); chambre(true); base()
	cauchemar(O_CH + V3(1.6, 0, -2), -150, true)
	for i = 1, 4 do bloc("Biscuit" .. i, CFrame.new(O_CH + V3(-0.4 + i * 0.5, 2.7, -0.3)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.15, 0.6, 0.6), C(200, 140, 70), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder) end
	assis("Clemence", O_CH + V3(-3, 2, -3.6), 120, "s_fermes", "s_rire")
	assis("Jade", O_CH + V3(-1.4, 2, -2.2), 150, "s_normal", "s_ouverte", {"parle_d"})
	panneau("Ce", O_CH + V3(0, 9.6, -8.6), O_CH + V3(0, 6, 9), V3(5, 1.2, 0.1), "HISTOIRE N° 48", BLANC, VIOLET)
	return vue(O_CH + V3(0, 6.6, 9), O_CH + V3(-0.6, 4, -2)), 58
end)

return F.E
