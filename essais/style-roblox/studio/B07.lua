-- « Dans ce monde… » épisode 7 (22/11/2026, 73 s) : on peut vendre ses souvenirs à la boutique de la place.
-- Jade vend le souvenir de sa dispute avec Clémence ; Clémence le rachète avec sa tirelire, pour que Jade sache qu'elle a pardonné.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.B07Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face, taille = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face, F.taille
local ROUGE, VIOLET, GRIS, VERT = F.MAX.rouge, F.MAX.violet, F.MAX.gris, F.MAX.vert
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)
local ROSE = C(220, 80, 130)
local O_CH = V3(1700, -20, 0)
local SH = V3(2500, -20, 160)        -- boutique des souvenirs
local COULEURS = {C(255, 90, 90), C(90, 200, 255), C(255, 220, 80), C(140, 255, 140), C(220, 130, 255)}

local function base() for _, n in ipairs({"Jade", "Clemence"}) do taille(n, 1) end end
function F.E.nettoyer() base() end
--- bocal de verre avec une petite lumière (le souvenir)
local function bocal(nom, pos, couleur, s)
	s = s or 1
	bloc(nom, CFrame.new(pos) * CFrame.Angles(0, 0, math.rad(90)), V3(1.1 * s, 0.8 * s, 0.8 * s), C(210, 235, 245), Enum.Material.Glass, Enum.PartType.Cylinder).Transparency = 0.45
	bloc(nom .. "C", CFrame.new(pos + V3(0, 0.62 * s, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.15 * s, 0.85 * s, 0.85 * s), C(150, 110, 70), Enum.Material.Wood, Enum.PartType.Cylinder)
	local l = bloc(nom .. "L", CFrame.new(pos), V3(0.35 * s, 0.35 * s, 0.35 * s), couleur, Enum.Material.Neon, Enum.PartType.Ball)
	local pl = l:FindFirstChild("PL") or Instance.new("PointLight", l); pl.Name = "PL"; pl.Color = couleur; pl.Range = 4 * s; pl.Brightness = 1.5
end
local function boutique(etiq)
	bloc("ShSol", CFrame.new(SH + V3(0, -0.5, 0)), V3(20, 1, 16), C(120, 85, 60), Enum.Material.WoodPlanks)
	bloc("ShMur", CFrame.new(SH + V3(0, 6, -8)), V3(20, 13, 0.6), C(70, 60, 90))
	bloc("ShMurG", CFrame.new(SH + V3(-10, 6, 0)), V3(0.6, 13, 16), C(65, 55, 85))
	bloc("ShMurD", CFrame.new(SH + V3(10, 6, 0)), V3(0.6, 13, 16), C(65, 55, 85))
	for r = 1, 3 do
		bloc("Etagere" .. r, CFrame.new(SH + V3(0, 1.6 + r * 1.9, -7.2)), V3(14, 0.2, 1.2), C(140, 100, 60), Enum.Material.Wood)
		for i = 1, 9 do bocal("B" .. r .. i, SH + V3(-6.4 + i * 1.4, 2.25 + r * 1.9, -7.2), COULEURS[(i + r) % 5 + 1], 0.8) end
	end
	bloc("Comptoir", CFrame.new(SH + V3(0, 1.6, -2.5)), V3(7, 3.2, 1.8), C(120, 80, 50), Enum.Material.Wood)
	panneau("Enseigne", SH + V3(0, 10.4, -7.6), SH + V3(0, 6, 10), V3(8, 1.4, 0.1), etiq or "SOUVENIRS · ACHAT - VENTE", C(250, 220, 120), NOIR)
end
local function chambre(nuit)
	local o = O_CH
	bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	if nuit then
		local lampe = bloc("Lampe", CFrame.new(o + V3(-3, 1.2, -4)), V3(0.8, 1, 0.8), C(255, 220, 150), Enum.Material.Neon)
		local l = lampe:FindFirstChild("L") or Instance.new("PointLight", lampe); l.Name = "L"; l.Color = C(255, 210, 150); l.Brightness = 0.8; l.Range = 9
	end
end
--- console de jeu (cassée en deux, ou recollée au scotch)
local function console(o, etat)
	if etat == "cassee" then
		bloc("ConsoleA", CFrame.new(o + V3(-0.5, 0.15, 0)) * CFrame.Angles(0, math.rad(20), math.rad(8)), V3(1.2, 0.3, 1), NOIR)
		bloc("ConsoleB", CFrame.new(o + V3(0.8, 0.15, 0.2)) * CFrame.Angles(0, math.rad(-25), math.rad(-6)), V3(1.1, 0.3, 1), NOIR)
	else
		bloc("Console", CFrame.new(o + V3(0, 0.15, 0)), V3(2.2, 0.3, 1), NOIR)
		for i = 1, 3 do bloc("Scotch" .. i, CFrame.new(o + V3(-0.4 + i * 0.25, 0.31, 0)) * CFrame.Angles(0, math.rad(10 * i), 0), V3(0.18, 0.03, 1.1), C(230, 225, 200)) end
	end
end

-- 1-2. On peut vendre ses souvenirs à la boutique de la place. Ding ! Vendu. Pour toujours.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); boutique(); base()
	debout("Vieux5", SH + V3(0, 0, -4.4), 180, {"tient"}, "s_fermes", "s_sourire"); etiquette("Vieux5", "LE VENDEUR", "", VIOLET)
	debout("Jeune5", SH + V3(-2.6, 0, 0.6), 160, {"tient"}, "s_normal", "s_petit_sourire")
	bocal("Mien", F.tete("Jeune5") + V3(0.8, -1.6, 1), COULEURS[2], 1)
	return vue(SH + V3(0, 6.4, 12), SH + V3(0, 5, -4)), 56
end)
plan(T(2), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); boutique(); flou(6); base()
	debout("Vieux5", SH + V3(0, 0, -4.4), 180, {"tient"}, "s_fermes", "s_sourire"); etiquette("Vieux5", "DING !", "vendu", VERT)
	bocal("Mien", F.tete("Vieux5") + V3(0.8, -1.6, 1), COULEURS[2], 1)
	return face("Vieux5", 7, 1, 0), 48
end)
-- 3. Le maire a vendu tous ses discours ratés.
plan(T(3), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7); base()
	debout("Maire", Rx(-24, -6), 180, {"deux_mains"}, "s_fermes", "s_sourire"); etiquette("Maire", "LE MAIRE", "discours ratés : 0", VIOLET)
	return face("Maire", 7.5, 1, 0.3), 48
end)
-- 4. Papi a vendu le jour du dentier ; mamie le lui raconte, il rit à chaque fois.
plan(T(4), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	debout("Papi", Rx(-8, -6), -120, nil, "s_fermes", "s_rire")
	debout("Vieux4", Rx(-5.6, -6), 120, {"parle_d"}, "s_normal", "s_ouverte"); etiquette("Vieux4", "MAMIE", "« … ton dentier ! »", ROSE)
	return vue(Rx(-6.8, 4) + V3(0, 4.8, 0), Rx(-6.8, -6) + V3(0, 3.8, 0)), 52
end)
-- 5. Le boulanger revend ses dimanches chez sa belle-mère : 200.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); boutique("DIMANCHES CHEZ BELLE-MAMAN × 200"); base()
	debout("Boulanger", SH + V3(-1.6, 0, -0.6), 160, {"montre"}, "s_fermes", "s_rire")
	return vue(SH + V3(0, 6, 9), SH + V3(0, 5.4, -5)), 54
end)
-- 6. Moi, c'est Jade. Un souvenir que je détestais.
plan(T(6), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); base()
	debout("Jade", Rx(0, -9), 180, nil, "s_triste", "s_ligne"); etiquette("Jade", "JADE", "un souvenir à oublier", ROUGE)
	return face("Jade", 7.5, 1, 0.4), 48
end)
-- 7-9. Clémence a cassé ma console. J'ai crié des choses horribles. Elle est partie dans sa chambre.
plan(T(7), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); base()
	console(O_CH + V3(0, 0, -1), "cassee")
	debout("Clemence", O_CH + V3(-1.6, 0, -2.6), 160, nil, "s_peur", "s_grand_o")
	return vue(O_CH + V3(0, 5, 7), O_CH + V3(-0.6, 2, -1.5)), 52
end)
plan(T(8), "secousse", 1.08, {0.5, 0.45}, nil, function()
	lum("interieur"); chambre(); base()
	debout("Jade", O_CH + V3(1.6, 0, -1), 130, {"montre"}, "s_colere", "s_dents")
	debout("Clemence", O_CH + V3(-1.6, 0, -2.6), -130, nil, "s_peur", "s_vague")
	panneau("Cris", O_CH + V3(0, 8.4, -8.6), O_CH + V3(0, 5, 9), V3(7, 1.6, 0.1), "« T'ES PAS MA VRAIE SŒUR ! »", BLANC, ROUGE)
	return vue(O_CH + V3(0, 5.4, 9), O_CH + V3(0, 4, -2)), 54
end)
plan(T(9), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); base()
	bloc("Porte", CFrame.new(O_CH + V3(-4, 4, -8.6)), V3(4, 8, 0.3), C(130, 90, 60), Enum.Material.Wood)
	P.poser("Clemence", P.racine(O_CH + V3(-4, 0, -6.4), 0), Kit.marche(0.1, 26)); P.visage("Clemence", "s_triste", "s_ligne")
	return vue(O_CH + V3(-1, 5, 6), O_CH + V3(-3.6, 3, -7)), 52
end)
-- 10. Ce souvenir me suivait partout. Alors, la boutique.
plan(T(10), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir"); base()
	bloc("Facade", CFrame.new(Rx(0, -12) + V3(0, 6, 0)), V3(14, 12, 0.6), C(70, 60, 90))
	panneau("FacadeNom", Rx(0, -11.6) + V3(0, 9, 0), Rx(0, 6) + V3(0, 6, 0), V3(7, 1.4, 0.1), "SOUVENIRS", C(250, 220, 120), NOIR)
	bloc("FacadePorte", CFrame.new(Rx(0, -11.6) + V3(0, 3.2, 0)), V3(3, 6.4, 0.2), C(250, 220, 140), Enum.Material.Neon)
	P.poser("Jade", P.racine(Rx(0.6, -7.6), 0), Kit.marche(0.12, 30)); P.visage("Jade", "s_triste", "s_ligne")
	return vue(Rx(0, 5) + V3(0, 5, 0), Rx(0, -9) + V3(0, 4.4, 0)), 54
end)
-- 11. Ding ! Dans un bocal. 20 €. Une petite lumière rouge.
plan(T(11), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("interieur"); boutique(); flou(4); base()
	bocal("Rouge", SH + V3(0, 4, -1.8), COULEURS[1], 2)
	panneau("Prix", SH + V3(1.8, 4.6, -1.7), SH + V3(0, 4.4, 6), V3(1.6, 0.9, 0.05), "20 €", BLANC, VERT)
	return vue(SH + V3(0, 4.6, 4.5), SH + V3(0, 4.2, -1.8)), 46
end)
-- 12. En sortant, je ne savais plus pourquoi j'étais triste. Parfait.
plan(T(12), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("soir"); flou(6); base()
	debout("Jade", Rx(0, -7), 180, {"hausse"}, "s_normal", "s_petit_sourire"); etiquette("Jade", "TRISTE ?", "aucune idée", GRIS)
	return face("Jade", 7.5, 1, 0.4), 48
end)
-- 13-15. Clémence, sa tirelire vide, et un bocal rouge : « Je l'ai racheté. 20 €. »
plan(T(13), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); chambre(); flou(6); base()
	debout("Clemence", O_CH + V3(0, 0, -2), 180, {"tient"}, "s_normal", "s_ligne"); etiquette("Clemence", "TIRELIRE", "0 €", ROSE)
	bloc("Cochon", CFrame.new(F.tete("Clemence") + V3(0.8, -1.5, 1)), V3(1, 0.8, 0.7), C(250, 160, 190), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	return face("Clemence", 7, 1.3, 0.3), 50
end)
plan(T(14), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); flou(4); base()
	debout("Clemence", O_CH + V3(0, 0, -2), 180, {"deux_mains"}, "s_normal", "s_ligne")
	bocal("Rouge", F.tete("Clemence") + V3(0, -1.9, 1.2), COULEURS[1], 1.3)
	return vue(F.tete("Clemence") + V3(0, -0.6, 4.5), F.tete("Clemence") + V3(0, -1.4, 0.8)), 46
end)
plan(T(15), "pousse", 1.12, {0.5, 0.42}, "clemence", function(ouvert)
	lum("interieur"); chambre(); flou(6); base()
	debout("Clemence", O_CH + V3(0, 0, -2), 180, {"deux_mains"}, "s_normal", ouvert and "s_ouverte" or "s_petit_sourire")
	bocal("Rouge", F.tete("Clemence") + V3(0, -1.9, 1.2), COULEURS[1], 1.3)
	return face("Clemence", 5.5, 0.4, 0), 44
end)
-- 16-17. Pourquoi racheter un souvenir horrible ? « Si tu l'oublies, tu ne sauras jamais que je t'ai pardonné. »
plan(T(16), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("interieur"); chambre(); flou(6); base()
	debout("Jade", O_CH + V3(2, 0, 0), 200, nil, "s_sceptique", "s_o")
	return face("Jade", 6, 0.7, 0), 44
end)
plan(T(17), "pousse", 1.15, {0.5, 0.42}, "clemence", function(ouvert)
	lum("interieur"); chambre(); flou(5); base()
	debout("Clemence", O_CH + V3(0, 0, -2), 180, nil, "s_triste", ouvert and "s_ouverte" or "s_petit_sourire")
	return face("Clemence", 4.8, 0.3, 0), 42
end)
-- 18-19. Ding. Elle a ouvert le bocal. Tout est revenu.
plan(T(18), "secousse", 1.08, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(); base()
	debout("Clemence", O_CH + V3(-1, 0, -2), 150, {"bras_leves"}, "s_fermes", "s_o")
	bocal("Ouvert", O_CH + V3(0.4, 1.2, -1), COULEURS[1], 1.4)
	bloc("Eclat", CFrame.new(O_CH + V3(0.4, 4, -1)), V3(3.6, 3.6, 3.6), COULEURS[1], Enum.Material.Neon, Enum.PartType.Ball).Transparency = 0.55
	debout("Jade", O_CH + V3(2.2, 0, -1), -150, nil, "s_surpris", "s_grand_o")
	return vue(O_CH + V3(0.6, 5, 9), O_CH + V3(0.6, 3.6, -1)), 54
end)
plan(T(19), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); chambre(); flou(5); base()
	debout("Jade", O_CH + V3(2.2, 0, -1), 180, nil, "s_pleure", "s_triste")
	return face("Jade", 5.5, 0.5, 0), 44
end)
-- 20-21. Un souvenir jamais vu : elle, derrière sa porte, recollant ma console au scotch.
plan(T(20), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); chambre(); flou(5); base()
	debout("Jade", O_CH + V3(2.2, 0, -1), 180, nil, "s_surpris", "s_o")
	return face("Jade", 6.5, 0.7, 0), 46
end)
plan(T(21), "pousse", 1.1, {0.5, 0.55}, nil, function()
	lum("nuit_dedans"); chambre(true); base()
	assis("Clemence", O_CH + V3(-1.2, 0, -2.4), 150, "s_triste", "s_ligne", {"deux_mains"})
	console(O_CH + V3(0.2, 0, -1.2), "scotch")
	panneau("Souvenir", O_CH + V3(0, 8.6, -8.6), O_CH + V3(0, 5, 8), V3(5.4, 1.2, 0.1), "CE SOIR-LÀ", BLANC, C(220, 80, 80))
	return vue(O_CH + V3(0.5, 4.6, 6.5), O_CH + V3(-0.4, 1.6, -1.8)), 52
end)
-- 22. La console ne marche toujours pas. Le scotch, si.
plan(T(22), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); chambre(); flou(6); base()
	debout("Jade", O_CH + V3(0, 0, -1), 180, {"deux_mains"}, "s_fermes", "s_sourire"); etiquette("Jade", "CONSOLE : HS", "SCOTCH : OK", ROUGE)
	console(F.tete("Jade") + V3(0, -2.2, 1.2), "scotch")
	return face("Jade", 7, 1, 0), 48
end)

return F.E
