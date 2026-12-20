-- « Dans ce monde… » épisode 4 (22/11/2026, 66 s) : chaque enfant a un ami imaginaire ; il part quand tu n'y crois plus.
-- Pipo, l'ami de Jade, n'est pas parti : pour rester près d'elle, il est né. C'est Clémence.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.B04Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face, taille = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face, F.taille
local M, BOUL = F.MAIRIE, -22.95
local BLEU, ROUGE, VIOLET = C(80, 150, 255), F.MAX.rouge, F.MAX.violet
F.acteurs({Pipo = {peau = C(90, 160, 255), torse = C(70, 140, 245), jambes = C(60, 120, 230), taille = 1.0}})
local O_CH = V3(1700, -20, 0)

--- Rend un acteur translucide (ami imaginaire) ; remis à zéro à chaque image.
local FANTOMES = {}
local function fantome(nom, t)
	for _, p in ipairs(P.Ac[nom]:GetDescendants()) do
		if p:IsA("BasePart") and p.Name ~= "HumanoidRootPart" then
			if p:GetAttribute("T0") == nil then p:SetAttribute("T0", p.Transparency) end
			p.Transparency = math.max(p:GetAttribute("T0"), t)
		elseif p:IsA("Decal") then
			if p:GetAttribute("T0") == nil then p:SetAttribute("T0", p.Transparency) end
			p.Transparency = math.max(p:GetAttribute("T0"), t * 0.6)
		end
	end
	FANTOMES[nom] = true
end
table.insert(F.reset, function()
	for nom in pairs(FANTOMES) do
		for _, p in ipairs(P.Ac[nom]:GetDescendants()) do
			if (p:IsA("BasePart") or p:IsA("Decal")) and p:GetAttribute("T0") ~= nil then p.Transparency = p:GetAttribute("T0") end
		end
	end
	FANTOMES = {}
end)
local function pipo(pos, lacet, yeux, bouche, gestes, t)
	taille("Pipo", 1.5); debout("Pipo", pos, lacet, gestes, yeux or "s_fermes", bouche or "s_sourire"); fantome("Pipo", t or 0.3)
end
local function chambre()
	local o = O_CH
	bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChLitCadre", CFrame.new(o + V3(-3, 0.9, -4.5)), V3(5, 1.8, 8.5), C(120, 80, 50), Enum.Material.Wood)
	bloc("ChLitMatelas", CFrame.new(o + V3(-3, 2, -4.5)), V3(4.6, 0.6, 8.1), C(245, 245, 245), Enum.Material.Fabric)
	bloc("ChLitCouette", CFrame.new(o + V3(-3, 2.35, -3.3)), V3(4.8, 0.45, 5.6), C(240, 150, 190), Enum.Material.Fabric)
	panneau("ChFenetre", o + V3(4, 7, -8.65), o + V3(4, 7, 0), V3(5, 4, 0.2), "☾", C(25, 35, 80), C(255, 245, 190))
	local lampe = bloc("ChLampe", CFrame.new(o + V3(1.4, 3.2, -7.6)), V3(0.9, 1.2, 0.9), C(255, 220, 150), Enum.Material.Neon)
	local l = lampe:FindFirstChild("L") or Instance.new("PointLight", lampe); l.Name = "L"; l.Color = C(255, 210, 150); l.Brightness = 2.5; l.Range = 16
end
local function notes(pos, cam) panneau("Notes", pos, cam, V3(2.6, 1, 0.1), "♪  ♪  ♪", C(255, 255, 255), VIOLET) end

-- 1-2. Chaque enfant a un ami imaginaire. Il part le jour où tu n'y crois plus.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Jade", 1); taille("Clemence", 1)
	local cam = Rx(0, 15) + V3(0, 5, 0)
	panneau("Regle", Rx(0, -9) + V3(0, 6, 0), cam, V3(8, 3, 0.3), "1 ENFANT\n=\n1 AMI IMAGINAIRE", C(255, 245, 200), C(30, 30, 40))
	debout("Jeune5", Rx(-1.6, -2), 180, nil, "s_fermes", "s_sourire")
	pipo(Rx(1.4, -2.6), 190, "s_fermes", "s_sourire")
	return vue(cam, Rx(0, -3) + V3(0, 4.4, 0)), 54
end)
plan(T(2), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(8)
	debout("Jeune5", Rx(-1.6, -2), 180, nil, "s_blase", "s_ligne")
	pipo(Rx(1.4, -2.6), 190, "s_triste", "s_triste", nil, 0.75)
	return vue(Rx(0, 9) + V3(0, 4.6, 0), Rx(0, -2.4) + V3(0, 4, 0)), 50
end)
-- 3. Le boulanger : un croissant géant qui porte la farine.
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(9)
	debout("Boulanger", V3(-401.5, BOUL, 5), 160, nil, "s_fermes", "s_sourire")
	local cr = bloc("Croissant", CFrame.new(V3(-397.5, BOUL + 2.6, 5)) * CFrame.Angles(0, 0, math.rad(15)), V3(4.6, 2.2, 2.2), C(225, 165, 70), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	cr.Transparency = 0.25
	bloc("Farine", CFrame.new(V3(-397.5, BOUL + 4.4, 5)), V3(1.6, 1.6, 1), C(240, 235, 225), Enum.Material.Fabric)
	return vue(V3(-399.5, BOUL + 4.4, 14), V3(-399.5, BOUL + 2.8, 5)), 50
end)
-- 4. Le maire : 60 ans, toujours là, il vote à sa place.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(8)
	debout("Maire", V3(-401, M, 300), 180, nil, "s_malin", "s_smirk")
	debout("Vieux5", V3(-398.6, M, 299.4), 200, {"montre"}, "s_fermes", "s_sourire"); fantome("Vieux5", 0.4); etiquette("Vieux5", "AMI IMAGINAIRE", "60 ans", BLEU)
	panneau("Urne", V3(-396.6, M + 2.4, 300.8), V3(-399, M + 4, 310), V3(1.8, 1.8, 0.2), "VOTE", C(250, 250, 250), C(30, 30, 90))
	return vue(V3(-399, M + 4.4, 310), V3(-399, M + 3.2, 300)), 50
end)
-- 5. Papi : un chien. Il n'a jamais su qu'il était imaginaire.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(7)
	debout("Papi", Rx(-8, -8), 180, {"tient"}, "s_fermes", "s_sourire")
	local ch = Rx(-5.6, -6.8)
	for _, b in ipairs({{"Chien", V3(0, 0.9, 0), V3(1.8, 1, 1)}, {"ChienTete", V3(1.1, 1.6, 0), V3(0.9, 0.9, 0.9)}, {"ChienPatte1", V3(-0.6, 0.2, 0.3), V3(0.3, 0.6, 0.3)}, {"ChienPatte2", V3(0.6, 0.2, -0.3), V3(0.3, 0.6, 0.3)}}) do
		bloc(b[1], CFrame.new(ch + b[2]), b[3], C(140, 190, 255)).Transparency = 0.4
	end
	panneau("Imag", ch + V3(0, 3, 0), Rx(-7, 4) + V3(0, 4, 0), V3(2.8, 0.9, 0.1), "IMAGINAIRE", C(255, 255, 255), BLEU)
	return vue(Rx(-7, 4) + V3(0, 4.2, 0), Rx(-7, -7.4) + V3(0, 2.6, 0)), 50
end)
-- 6. Le mien : Pipo. Bleu. Immense. Il sentait la barbe à papa.
plan(T(6), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Jade", 0.75)
	pipo(Rx(1.2, -9), 190, "s_fermes", "s_sourire"); etiquette("Pipo", "PIPO", "sent la barbe à papa", BLEU)
	debout("Jade", Rx(-1.4, -8.4), 170, nil, "s_fermes", "s_rire")
	return vue(Rx(0, 5) + V3(0, 5.2, 0), Rx(0, -8.6) + V3(0, 4.6, 0)), 54
end)
-- 7. Pipo savait tout : ma couleur préférée, le nom de mon doudou, ma peur du noir.
plan(T(7), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	pipo(Rx(1.2, -9), 180, "s_malin", "s_sourire")
	panneau("Sait", Rx(-2.4, -8) + V3(0, 6, 0), Rx(0, 6) + V3(0, 5, 0), V3(4.4, 3, 0.15), "♥ VERT\nDOUDOU : LAPINOU\nPEUR DU NOIR", C(255, 255, 255), BLEU)
	return vue(Rx(0, 6) + V3(0, 5.6, 0), Rx(0, -8.4) + V3(0, 5, 0)), 52
end)
-- 8. Le soir, il chantait. Trois notes.
plan(T(8), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(); taille("Jade", 0.75)
	F.allonge("Jade", O_CH + V3(-3, 2.1, -4.2), 180, "s_cligne", "s_petit_sourire")
	pipo(O_CH + V3(1.5, 0, -4.5), -110, "s_fermes", "s_o")
	local cam = O_CH + V3(4, 6.5, 8)
	notes(O_CH + V3(1.5, 9.4, -4.5), cam)
	return vue(cam, O_CH + V3(-0.5, 4, -4.5)), 56
end)
-- 9. À 8 ans, à l'école, « c'est un truc de bébé ».
plan(T(9), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Jade", 0.75)
	debout("Jade", Rx(8, 2), 180, nil, "s_triste", "s_ligne"); etiquette("Jade", "JADE", "8 ans", ROUGE)
	debout("Jeune6", Rx(5.4, 0.6), 140, {"montre"}, "s_fermes", "s_rire"); debout("Jeune7", Rx(10.6, 0.8), 220, nil, "s_fermes", "s_rire")
	panneau("Bebe", Rx(8, -2) + V3(0, 6.4, 0), Rx(8, 12) + V3(0, 4.6, 0), V3(4, 1.4, 0.15), "BÉBÉ !", C(255, 255, 255), ROUGE)
	return vue(Rx(8, 12) + V3(0, 4.6, 0), Rx(8, 1.4) + V3(0, 3.2, 0)), 52
end)
-- 10-11. J'ai arrêté d'y croire. Pipo est parti. Sans dire au revoir.
plan(T(10), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("soir"); taille("Jade", 0.75)
	debout("Jade", Rx(-1.4, -8.4), 0, nil, "s_triste", "s_ligne")
	pipo(Rx(1.2, -9.4), 160, "s_triste", "s_triste", nil, 0.7)
	return vue(Rx(0, 5) + V3(0, 5, 0), Rx(0, -8.6) + V3(0, 4.4, 0)), 54
end)
plan(T(11), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir"); taille("Jade", 0.75)
	debout("Jade", Rx(-1.4, -8.4), 160, nil, "s_triste", "s_o")
	panneau("Vide", Rx(1.4, -9.4) + V3(0, 3.6, 0), Rx(0, 5) + V3(0, 4, 0), V3(2.4, 0.9, 0.1), "…", C(255, 255, 255), BLEU)
	return vue(Rx(0, 5) + V3(0, 5, 0), Rx(0, -8.6) + V3(0, 3.6, 0)), 54
end)
-- 12. J'ai pleuré trois jours. Puis j'ai grandi.
plan(T(12), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); taille("Jade", 1)
	debout("Jade", Rx(0, -9), 180, nil, "s_blase", "s_ligne"); etiquette("Jade", "JADE", "13 ans", ROUGE)
	return face("Jade", 7.5, 0.9, 0), 48
end)
-- 13-14. Un an plus tard : un bébé, Clémence. Clémence était bizarre.
plan(T(13), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); taille("Jade", 0.8); taille("Clemence", 0.45)
	debout("Mere", O_CH + V3(0.6, 0, -1), 180, {"deux_mains"}, "s_fermes", "s_sourire")
	debout("Clemence", O_CH + V3(0.6, 2.6, -0.2), 180, nil, "s_cligne", "s_petit_sourire"); etiquette("Clemence", "CLÉMENCE", "", F.MAX.bleu)
	debout("Jade", O_CH + V3(3, 0, -0.4), -120, nil, "s_normal", "s_o")
	return vue(O_CH + V3(1.6, 5, 9), O_CH + V3(1.6, 3.4, -0.6)), 50
end)
plan(T(14), "rapide", 1.15, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); flou(5); taille("Clemence", 0.5)
	debout("Clemence", O_CH + V3(0, 0, 0), 180, nil, "s_regard_droite", "s_ligne"); etiquette("Clemence", "?", "", F.MAX.bleu)
	return face("Clemence", 5, 0.4, 0, 0), 46
end)
-- 15. À 2 ans : ma couleur préférée.
plan(T(15), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); flou(5); taille("Clemence", 0.55)
	debout("Clemence", O_CH + V3(0, 0, 0), 180, {"tient"}, "s_fermes", "s_sourire"); etiquette("Clemence", "2 ANS", "", F.MAX.bleu)
	panneau("Vert", F.tete("Clemence") + V3(0.9, -0.9, 0.9), O_CH + V3(0, 3, 8), V3(1.4, 0.7, 0.1), "♥ VERT", C(60, 170, 80), C(255, 255, 255))
	return face("Clemence", 5.6, 0.6, 0, 0), 46
end)
-- 16. À 3 ans : le nom de mon doudou. Je ne l'avais dit à personne.
plan(T(16), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); taille("Clemence", 0.62); taille("Jade", 1)
	debout("Clemence", O_CH + V3(-1, 0, 0), 150, {"tient"}, "s_fermes", "s_sourire"); etiquette("Clemence", "« LAPINOU »", "", F.MAX.bleu)
	debout("Jade", O_CH + V3(2, 0, -1), -130, nil, "s_surpris", "s_grand_o")
	return vue(O_CH + V3(0.6, 4.6, 9), O_CH + V3(0.6, 3, -0.4)), 50
end)
-- 17. À 4 ans : elle dormait la lumière allumée. Pour moi.
plan(T(17), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(); taille("Clemence", 0.68)
	F.allonge("Clemence", O_CH + V3(-3, 2.1, -4.2), 180, "s_cligne", "s_petit_sourire")
	panneau("Pourmoi", O_CH + V3(1.4, 5, -7.6), O_CH + V3(4, 6, 8), V3(2.6, 0.9, 0.1), "POUR JADE", C(255, 245, 200), C(60, 40, 30))
	return vue(O_CH + V3(4, 6, 8), O_CH + V3(-1, 2.6, -5)), 52
end)
-- 18-19. Et le soir, elle chante. Trois notes. Toujours les mêmes.
plan(T(18), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("nuit_dedans"); chambre(); taille("Clemence", 1)
	assis("Clemence", O_CH + V3(-3, 1.6, -6.4), 180, "s_fermes", "s_o")
	local cam = O_CH + V3(-1.5, 5, 3)
	notes(O_CH + V3(-1.3, 6.4, -6), cam)
	return vue(cam, O_CH + V3(-2.6, 3.8, -6.2)), 48
end)
plan(T(19), "rapide", 1.15, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(); flou(4); taille("Clemence", 1)
	assis("Clemence", O_CH + V3(-3, 1.6, -6.4), 180, "s_fermes", "s_o")
	local cam = O_CH + V3(-1.3, 6.4, -2.6)
	notes(O_CH + V3(-1.3, 6.4, -6), cam)
	return vue(cam, O_CH + V3(-1.3, 6.4, -6)), 40
end)
-- 20-21. « Où as-tu appris ? » « C'est la chanson de Pipo. »
plan(T(20), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); chambre(); flou(5); taille("Jade", 1)
	debout("Jade", O_CH + V3(2, 0, -3), 180, nil, "s_sceptique", "s_o")
	return face("Jade", 6.5, 0.8, 0), 46
end)
plan(T(21), "fixe", 1.06, {0.5, 0.45}, "clemence", function(ouvert)
	lum("nuit_dedans"); chambre(); flou(5); taille("Clemence", 1)
	assis("Clemence", O_CH + V3(-3, 1.6, -6.4), 180, "s_normal", ouvert and "s_ouverte" or "s_petit_sourire")
	return face("Clemence", 5.5, 0.4, 0, 0), 46
end)
-- 22-23. Pipo n'était pas parti. Pour rester, il fallait naître.
plan(T(22), "secousse", 1.08, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre(); flou(6); taille("Clemence", 1)
	assis("Clemence", O_CH + V3(-3, 1.6, -6.4), 180, "s_fermes", "s_sourire")
	pipo(O_CH + V3(-3, 0, -7.6), 180, "s_fermes", "s_sourire", {"deux_mains"}, 0.6)
	return face("Clemence", 9, 2.4, 0, 1.2), 52
end)
plan(T(23), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); taille("Clemence", 0.45)
	pipo(O_CH + V3(-1, 0, -2), 180, "s_fermes", "s_sourire", {"deux_mains"}, 0.55)
	debout("Clemence", O_CH + V3(-1, 3.2, -0.9), 180, nil, "s_cligne", "s_petit_sourire")
	return vue(O_CH + V3(0, 6, 10), O_CH + V3(-1, 4.6, -1.5)), 54
end)
-- 24. Maintenant, il s'appelle Clémence.
plan(T(24), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); taille("Clemence", 1)
	debout("Clemence", Rx(1, -9), 180, nil, "s_fermes", "s_sourire"); etiquette("Clemence", "CLÉMENCE", "= Pipo", F.MAX.bleu)
	return face("Clemence", 6, 0.6, 0), 46
end)
-- 25. Et il ne sent plus du tout la barbe à papa.
plan(T(25), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Clemence", 1); taille("Jade", 1)
	debout("Clemence", Rx(1.2, -9), 180, {"bras_leves"}, "s_fermes", "s_rire")
	debout("Jade", Rx(-1.4, -8.6), 160, {"telephone"}, "s_blase", "s_vague")
	panneau("Odeur", Rx(1.2, -9) + V3(1.6, 3.4, 0.8), Rx(0, 3) + V3(0, 4, 0), V3(1.6, 0.8, 0.1), "~ ~ ~", C(160, 200, 90), C(60, 90, 30))
	return vue(Rx(0, 3) + V3(0, 4.4, 0), Rx(0, -8.8) + V3(0, 3.2, 0)), 50
end)

return F.E
