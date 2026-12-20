-- « Dans cette ville… » : « personne n'a le droit de se retourner, sauf moi » (22/11/2026, 66 s).
-- Léo a un torticolis : sa tête regarde derrière. Derrière tout le monde : la file de la boulangerie (4 km), le maire en tête.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A08Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local M, BOUL = F.MAIRIE, -22.95
local ROUGE, JAUNE = F.MAX.rouge, F.MAX.jaune
local FOULE = {"Jeune1", "Jeune2", "Jeune3", "Jeune4", "Vieux1", "Vieux2", "Jeune5", "Vieux3", "Jeune6", "Vieux4", "Jeune7", "Vieux5", "Jeune8", "Vieux6", "Mere", "Pere"}

--- Léo et son torticolis : le corps regarde vers `lacet`, la tête est tournée de 180°.
local function leo(pos, lacet, yeux, bouche, nom)
	P.poser(nom or "Leo", P.racine(pos, lacet), {Neck = {0, 180, 0}})
	P.visage(nom or "Leo", yeux or "s_normal", bouche or "s_petit_sourire")
	-- cartable dans le dos : c'est lui qui montre que le corps est de dos et la tête de face
	local ut = P.Ac[nom or "Leo"].UpperTorso.CFrame
	bloc("Cartable", ut * CFrame.new(0, -0.15, 0.85), V3(1.7, 1.9, 0.7), C(235, 120, 40), Enum.Material.Fabric)
	bloc("CartableRabat", ut * CFrame.new(0, 0.45, 1.22), V3(1.72, 0.7, 0.1), C(200, 90, 30), Enum.Material.Fabric)
end
local function voiture(nom, pos, lacet, couleur)
	local cf = CFrame.new(pos) * CFrame.Angles(0, math.rad(lacet or 0), 0)
	bloc(nom .. "Caisse", cf * CFrame.new(0, 1.5, 0), V3(4.4, 1.6, 8), couleur, Enum.Material.SmoothPlastic)
	bloc(nom .. "Toit", cf * CFrame.new(0, 2.9, 0.4), V3(4, 1.3, 4.4), couleur, Enum.Material.SmoothPlastic)
	bloc(nom .. "Vitre", cf * CFrame.new(0, 2.9, -1.85), V3(3.6, 1.1, 0.1), C(150, 200, 240), Enum.Material.Glass)
	for i, o in ipairs({V3(-2.2, 0.7, -2.6), V3(2.2, 0.7, -2.6), V3(-2.2, 0.7, 2.6), V3(2.2, 0.7, 2.6)}) do
		bloc(nom .. "Roue" .. i, cf * CFrame.new(o) * CFrame.Angles(0, 0, math.rad(90)), V3(0.6, 1.4, 1.4), C(30, 30, 35), Enum.Material.Rubber, Enum.PartType.Cylinder)
	end
end
--- La file de la boulangerie : n personnes alignées le long de la rue, tournées vers la boulangerie (vers -X).
local function file(depart, n, yeux)
	for i = 1, n do
		local nom = FOULE[i]
		debout(nom, depart + V3((i - 1) * 2.6, 0, (i % 2) * 0.4), 90, nil, yeux or "s_blase", "s_ligne")
	end
end

-- 1. Personne n'a le droit de se retourner. Sauf moi.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	panneau("Regle", Rx(-3.8, 5) + V3(0, 6.5, 0), Rx(-3.8, 22) + V3(0, 6.5, 0), V3(5, 3, 0.3), "INTERDIT\nDE SE\nRETOURNER", C(255, 255, 255), ROUGE)
	bloc("ReglePied", CFrame.new(Rx(-3.8, 5) + V3(0, 2.5, -0.3)), V3(0.3, 5, 0.3), C(150, 150, 155), Enum.Material.Metal)
	debout("Jeune1", Rx(-1.2, 3), 180, nil, "s_peur", "s_ligne"); debout("Vieux1", Rx(1.4, 2.2), 180, nil, "s_peur", "s_ligne")
	leo(Rx(3.8, 3.4), 0, "s_malin", "s_smirk")
	return vue(Rx(0.6, 18) + V3(0, 5, 0), Rx(0.6, 3) + V3(0, 4, 0)), 50
end)
-- 2. Ce qu'il y a derrière toi ? Personne ne sait.
plan(T(2), "pousse", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Jeune1", Rx(-1.2, 3), 180, nil, "s_peur", "s_vague")
	panneau("Point", Rx(-1.2, -0.5) + V3(0, 5.5, 0), Rx(-1.2, 12) + V3(0, 5.5, 0), V3(3, 4, 0.2), "?", C(30, 30, 40), C(255, 255, 255))
	return face("Jeune1", 7.5, 1.4, 0, 0.6), 50
end)
-- 3. Les créneaux à l'aveugle. Beaucoup de bosses.
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	voiture("Auto", Rx(-14, 5.5), 90, C(220, 70, 60))
	debout("Vieux2", Rx(-14, 10.5), 180, {"hausse"}, "s_blase", "s_ligne")
	panneau("Bosses", Rx(-10, 7) + V3(0, 6, 0), Rx(-12, 24) + V3(0, 5, 0), V3(3.6, 1.3, 0.2), "BOSSES : 47", C(255, 255, 255), ROUGE)
	return vue(Rx(-12, 24) + V3(0, 5, 0), Rx(-13, 6) + V3(0, 2.5, 0)), 52
end)
-- 4. Les chiens, eux, ont le droit.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local ch = Rx(6, 9)
	bloc("Chien", CFrame.new(ch + V3(0, 0.9, 0)), V3(1.8, 1, 1), C(160, 110, 60))
	bloc("ChienTete", CFrame.new(ch + V3(1.0, 1.7, 0.3)) * CFrame.Angles(0, math.rad(-60), 0), V3(0.9, 0.9, 0.9), C(160, 110, 60))
	bloc("ChienQueue", CFrame.new(ch + V3(-1.1, 1.4, 0)) * CFrame.Angles(0, 0, math.rad(40)), V3(0.7, 0.2, 0.2), C(140, 95, 50))
	bloc("ChienPatte1", CFrame.new(ch + V3(-0.6, 0.2, 0.3)), V3(0.3, 0.6, 0.3), C(140, 95, 50))
	bloc("ChienPatte2", CFrame.new(ch + V3(0.6, 0.2, -0.3)), V3(0.3, 0.6, 0.3), C(140, 95, 50))
	panneau("Autorise", ch + V3(0, 3.6, -0.5), ch + V3(0, 3, 8), V3(3, 1.1, 0.12), "AUTORISÉ ✓", C(255, 255, 255), F.MAX.vert)
	return vue(ch + V3(1.5, 2.6, 7), ch + V3(0, 1.4, 0)), 48
end)
-- 5. Le prof écrit au tableau dans son dos.
plan(T(5), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); flou(8)
	local o = V3(407, -19.6, -10)
	debout("Prof", o + V3(0, 0, -3.5), 180, {"montre_cote"}, "s_normal", "s_ouverte")
	panneau("Tableau", o + V3(0, 5.2, -6.3), o + V3(0, 5.2, 10), V3(8, 3, 0.2), "ERIOTSIH\nEIRTEMOEG", C(40, 80, 55), C(255, 255, 255))
	return vue(o + V3(0, 5.6, 6), o + V3(0, 4.2, -4.5)), 50
end)
-- 6. Papi n'a pas vu son dos depuis 1974. Il dit qu'il est très beau.
plan(T(6), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Papi", Rx(-8, -9), 180, {"hausse"}, "s_fermes", "s_sourire"); etiquette("Papi", "PAPI", "dos vu : 1974", F.MAX.violet)
	return face("Papi", 7.5, 0.9, 0), 48
end)
-- 7-8. Moi, c'est Léo. Torticolis. Ma tête regarde derrière.
plan(T(7), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	leo(Rx(0, -9), 0, "s_normal", "s_sourire"); etiquette("Leo", "LÉO", "torticolis", JAUNE)
	return vue(Rx(0, 2) + V3(0, 4.4, 0), Rx(0, -9) + V3(0, 3.2, 0)), 50
end)
plan(T(8), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	leo(Rx(0, -9), 0, "s_malin", "s_smirk")
	local h = F.tete("Leo")
	return vue(h + V3(0, 0.4, 6.5), h + V3(0, -0.4, 0)), 46
end)
-- 9. Le seul à savoir ce qu'il y a derrière tout le monde. Et je n'ai jamais rien dit.
plan(T(9), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	leo(Rx(0, 6), 180, "s_malin", "s_ligne")
	debout("Jeune2", Rx(-2.2, 1), 180, nil, "s_blase", "s_ligne"); debout("Jeune3", Rx(2.2, 1.4), 180, nil, "s_blase", "s_ligne")
	return vue(Rx(0, -6) + V3(0, 4.6, 0), Rx(0, 5) + V3(0, 3.4, 0)), 50
end)
-- 10-11. Mardi, le maire : « Celui qui se retourne ira en prison. »
plan(T(10), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Maire", V3(-400, M, 296), 180, {"montre"}, "s_colere", "s_ouverte")
	panneau("Annonce", V3(-404.5, M + 6.5, 296), V3(-402, M + 5, 312), V3(4, 1.4, 0.2), "ANNONCE", C(255, 255, 255), ROUGE)
	return vue(V3(-401, M + 5, 310), V3(-400.5, M + 3.4, 296)), 50
end)
plan(T(11), "rapide", 1.15, {0.5, 0.42}, "maire", function(ouvert)
	lum("jour"); flou(6)
	debout("Maire", V3(-400, M, 296), 180, {"montre"}, "s_colere", ouvert and "s_grand_o" or "s_dents")
	return face("Maire", 6.5, 0.8, 0), 46
end)
-- 12. Personne n'a bougé. Même pas un sourcil.
plan(T(12), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	for i = 1, 8 do debout(FOULE[i], V3(-409 + ((i - 1) % 4) * 3, M, 309 + math.floor((i - 1) / 4) * 3.4), 180, nil, "s_peur", "s_ligne") end
	return vue(V3(-404.5, M + 6, 324), V3(-404.5, M + 3, 310)), 54
end)
-- 13. Alors j'ai décidé de tout dire.
plan(T(13), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	leo(V3(-396, M, 304), 0, "s_colere", "s_ligne")
	local h = F.tete("Leo")
	return vue(h + V3(0, 0.4, 6.5), h + V3(0, -0.4, 0)), 46
end)
-- 14. J'ai pris le micro. Derrière vous, il y a…
plan(T(14), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	leo(V3(-400, M, 296), 0, "s_normal", "s_ouverte")
	panneau("Micro", V3(-398.5, M + 4.6, 297.4), V3(-399, M + 4.6, 310), V3(1.6, 0.6, 0.1), "MICRO", C(30, 30, 40), C(255, 255, 255))
	for i = 1, 8 do debout(FOULE[i], V3(-409 + ((i - 1) % 4) * 3, M, 309 + math.floor((i - 1) / 4) * 3.4), 0, nil, "s_peur", "s_ligne") end
	return vue(V3(-400, M + 6.5, 287), V3(-402, M + 3, 305)), 56
end)
-- 15. La file de la boulangerie.
plan(T(15), "rapide", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	file(V3(-396, BOUL, 6), 14)
	panneau("Boul", V3(-401, BOUL + 9, 3), V3(-386, BOUL + 8, 22), V3(6, 1.8, 0.3), "BOULANGERIE", C(250, 235, 200), C(120, 70, 30))
	return vue(V3(-380, BOUL + 12, 26), V3(-384, BOUL + 2, 6)), 60
end)
-- 16. Quatre kilomètres. Depuis 1974.
plan(T(16), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	file(V3(-396, BOUL, 6), 14)
	panneau("Km", V3(-372, BOUL + 5, 9), V3(-376, BOUL + 4, 20), V3(4, 2, 0.2), "4 KM\ndepuis 1974", C(255, 255, 255), ROUGE)
	return vue(V3(-372, BOUL + 4.5, 18), V3(-388, BOUL + 3, 6)), 54
end)
-- 17. Toute la ville attend son pain. Sans le savoir.
plan(T(17), "pousse", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	file(V3(-396, BOUL, 6), 6, "s_blase")
	return vue(V3(-378, BOUL + 4.6, 17), V3(-387, BOUL + 3.2, 6.2)), 50
end)
-- 18-19. Et tout devant, au comptoir… le maire.
plan(T(18), "pousse", 1.15, {0.5, 0.45}, nil, function()
	lum("jour")
	file(V3(-396, BOUL, 6), 6, "s_blase")
	debout("Maire", V3(-399, BOUL, 4.4), 160, {"tient"}, "s_malin", "s_smirk")
	return vue(V3(-401, BOUL + 4.2, 14), V3(-398, BOUL + 3.2, 5)), 50
end)
plan(T(19), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Maire", V3(-399, BOUL, 4.4), 180, {"tient"}, "s_malin", "s_smirk"); etiquette("Maire", "LE MAIRE", "N° 1", ROUGE)
	bloc("Baguette", CFrame.new(V3(-399.9, BOUL + 3.1, 5.6)) * CFrame.Angles(0, 0, math.rad(70)), V3(3.2, 0.45, 0.45), C(210, 160, 80), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	return face("Maire", 7, 0.9, 0), 48
end)
-- 20. C'est lui qui a inventé la règle. Pour passer premier.
plan(T(20), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Maire", V3(-399, BOUL, 4.4), 180, {"bras_leves"}, "s_fermes", "s_rire")
	panneau("Regle2", V3(-396.6, BOUL + 6, 4.4), V3(-397, BOUL + 5.5, 14), V3(3.6, 1.5, 0.15), "RÈGLE N°1 :\nMOI D'ABORD", C(255, 255, 255), ROUGE)
	return face("Maire", 8.5, 1, 1.2), 50
end)
-- 21. Ce jour-là, toute la ville s'est retournée.
plan(T(21), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	for i = 1, 14 do debout(FOULE[i], V3(-396, BOUL, 6) + V3((i - 1) * 2.6, 0, (i % 2) * 0.4), -90, nil, "s_surpris", "s_grand_o") end
	return vue(V3(-366, BOUL + 6, 16), V3(-380, BOUL + 3, 6)), 56
end)
-- 22. Papi a vu son dos. Il a été déçu.
plan(T(22), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Papi", Rx(-8, -9), 180, {"tient"}, "s_triste", "s_triste")
	panneau("Miroir", Rx(-6.8, -7.8) + V3(0, 3.6, 0), Rx(-6.8, 4) + V3(0, 3.6, 0), V3(1.6, 2.4, 0.12), "MIROIR", C(200, 225, 240), C(80, 90, 110))
	return face("Papi", 7.5, 0.8, 0.4), 48
end)
-- 23-25. Le maire au bout de la file. Il y est encore. Numéro 12 403.
plan(T(23), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	file(V3(-396, BOUL, 6), 14)
	debout("Maire", V3(-396, BOUL, 6) + V3(14 * 2.6, 0, 0), 90, nil, "s_triste", "s_ligne")
	return vue(V3(-352, BOUL + 4.5, 17), V3(-360, BOUL + 3, 6)), 52
end)
plan(T(24), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("soir"); flou(6)
	debout("Maire", Rx(30, 4), 180, nil, "s_blase", "s_ligne")
	return face("Maire", 7.5, 0.8, 0), 48
end)
plan(T(25), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("soir"); flou(6)
	debout("Maire", Rx(30, 4), 180, {"tient"}, "s_triste", "s_ligne"); etiquette("Maire", "LE MAIRE", "N° 12 403", ROUGE)
	return face("Maire", 6.5, 0.9, 0), 46
end)
-- 26-27. Toujours mon torticolis. Payé. Je suis rétroviseur.
plan(T(26), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	voiture("Auto", Rx(2, 4), 0, C(60, 120, 220))
	leo(Rx(2, 4) + V3(0, 3.55, 0.6), 0, "s_malin", "s_smirk")
	panneau("Paye", Rx(-2.4, 7) + V3(0, 4.6, 0), Rx(-1, 20) + V3(0, 4, 0), V3(3.4, 1.4, 0.15), "8 € / HEURE", C(255, 255, 255), F.MAX.vert)
	return vue(Rx(0, 20) + V3(0, 5, 0), Rx(1, 4) + V3(0, 3.8, 0)), 50
end)
plan(T(27), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	leo(Rx(2, 4) + V3(0, 3.55, 0.6), 0, "s_malin", "s_smirk"); etiquette("Leo", "LÉO", "= rétroviseur", JAUNE)
	local h = F.tete("Leo")
	return vue(h + V3(0, 0.6, 7), h + V3(0, 0, 0)), 46
end)

return F.E
