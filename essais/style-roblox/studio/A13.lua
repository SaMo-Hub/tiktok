-- « Dans cette ville… » : tout le monde a un portable depuis le CP, sauf Léo (22/11/2026, 67 s).
-- Papi lui donne un Nokia de 1999 ; grande panne, seul le Nokia capte ; toute la ville fait la queue. « Bip bip. »
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A13Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local ROUGE, JAUNE, VIOLET, GRIS, VERT = F.MAX.rouge, F.MAX.jaune, F.MAX.violet, F.MAX.gris, F.MAX.vert
local BLEU = C(50, 110, 220)
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)
local O = V3(2500, -20, 0)           -- maison
local CH = V3(2500, -20, -40)        -- chambre de Léo
local CA = V3(2500, -20, 80)         -- cantine

--- téléphone dans la main droite (smartphone noir, ou Nokia gris à antenne)
local function tel(nom, acteur, nokia, dx)
	local p = F.tete(acteur) + V3(dx or 0.8, -1.5, 0.9)
	if nokia then
		bloc(nom, CFrame.new(p), V3(0.45, 0.9, 0.25), C(120, 130, 140))
		bloc(nom .. "Ecran", CFrame.new(p + V3(0, 0.15, 0.13)), V3(0.32, 0.3, 0.02), C(160, 200, 120), Enum.Material.Neon)
		bloc(nom .. "Antenne", CFrame.new(p + V3(0.15, 0.6, 0)), V3(0.08, 0.35, 0.08), NOIR)
	else
		bloc(nom, CFrame.new(p), V3(0.5, 0.9, 0.08), NOIR)
	end
end
local function piece(o, couleur)
	bloc("PSol", CFrame.new(o + V3(0, -0.5, 0)), V3(24, 1, 18), C(170, 120, 80), Enum.Material.WoodPlanks)
	bloc("PMur", CFrame.new(o + V3(0, 6, -9)), V3(24, 13, 0.6), couleur or C(235, 215, 190))
	bloc("PMurG", CFrame.new(o + V3(-12, 6, 0)), V3(0.6, 13, 18), couleur or C(225, 205, 180))
	bloc("PMurD", CFrame.new(o + V3(12, 6, 0)), V3(0.6, 13, 18), couleur or C(225, 205, 180))
end
local function puree(o) bloc("Puree", CFrame.new(o) * CFrame.Angles(0, 0, math.rad(90)), V3(0.5, 1.6, 1.6), C(250, 240, 200), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder) end

-- 1. Tout le monde a un portable depuis le CP. Sauf moi.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	local cam = Rx(0, 12) + V3(0, 5.4, 0)
	panneau("Regle", Rx(0, -10) + V3(0, 8.4, 0), cam, V3(7, 2.2, 0.2), "PORTABLE\nDÈS LE CP", C(255, 245, 200), NOIR)
	for k, n in ipairs({"Jeune1", "Jeune2", "Jeune5", "Jeune6"}) do
		local x = ({-4.2, -2.4, 2.4, 4.2})[k]
		debout(n, Rx(x, -5 - math.abs(x) * 0.3), 180, {"telephone"}, "s_regard_droite", "s_ligne")
	end
	debout("Leo", Rx(0, -4), 180, {"hausse"}, "s_blase", "s_ligne"); etiquette("Leo", "SAUF MOI", "", JAUNE)
	return vue(cam, Rx(0, -5) + V3(0, 4.6, 0)), 56
end)
-- 2. À la maternité, le code du wifi avant le prénom.
plan(T(2), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(O, C(240, 245, 250)); flou(8)
	debout("Vieux3", O + V3(-1, 0, -2), 180, {"tient"}, "s_fermes", "s_sourire")
	bloc("Bebe", CFrame.new(F.tete("Vieux3") + V3(0.8, -1.6, 1)), V3(1.2, 0.8, 0.7), C(250, 230, 240), Enum.Material.Fabric)
	panneau("Wifi", O + V3(2.6, 6.6, -8.6), O + V3(0, 5, 9), V3(4.6, 2.2, 0.1), "CODE WIFI : 8F3K-22\nPRÉNOM : ?", BLANC, BLEU)
	return vue(O + V3(0.6, 5.2, 9), O + V3(0.6, 4, -3)), 52
end)
-- 3. À la cantine, la purée sur une appli.
plan(T(3), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(CA, C(250, 235, 200)); flou(7)
	bloc("Table", CFrame.new(CA + V3(0, 1.6, -1)), V3(6, 0.3, 2.4), C(200, 200, 210))
	assis("Jeune4", CA + V3(0, 0, 1), 180, "s_regard_droite", "s_ligne", {"telephone"})
	puree(CA + V3(0.8, 1.95, -0.8))
	panneau("Appli", CA + V3(-2.6, 6, -8.6), CA + V3(0, 5, 9), V3(4, 1.6, 0.1), "APPLI PURÉE\n★★★★☆", BLANC, C(250, 120, 40))
	return vue(CA + V3(0, 5.4, 9), CA + V3(0, 3, -1)), 52
end)
-- 4. Le maire fait ses discours en story. 20 secondes, pas plus.
plan(T(4), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	debout("Maire", Rx(-24, -6), 180, {"telephone"}, "s_fermes", "s_ouverte"); etiquette("Maire", "LE MAIRE", "discours : 0:20", VIOLET)
	return face("Maire", 7.5, 1, 0.4), 48
end)
-- 5. Papi : téléphone pliable, plié en quatre, impossible à déplier.
plan(T(5), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); piece(O); flou(6)
	debout("Papi", O + V3(0, 0, -2), 180, {"tient"}, "s_sceptique", "s_o"); etiquette("Papi", "PAPI", "téléphone plié × 4", VIOLET)
	bloc("Plie", CFrame.new(F.tete("Papi") + V3(0.8, -1.5, 0.9)), V3(0.35, 0.35, 0.3), NOIR)
	return face("Papi", 7, 0.9, 0.4), 48
end)
-- 6. Même le chien a une montre connectée. Elle compte ses siestes.
plan(T(6), "rapide", 1.12, {0.5, 0.58}, nil, function()
	lum("jour")
	local ch = Rx(-10, -5)
	for _, b in ipairs({{"Chien", V3(0, 0.9, 0), V3(1.8, 1, 1)}, {"ChienTete", V3(-1.1, 1.6, 0), V3(0.9, 0.9, 0.9)}, {"ChienPatte1", V3(-0.6, 0.2, 0.3), V3(0.3, 0.6, 0.3)}, {"ChienPatte2", V3(0.6, 0.2, -0.3), V3(0.3, 0.6, 0.3)}}) do
		bloc(b[1], CFrame.new(ch + b[2]), b[3], C(160, 110, 60))
	end
	bloc("Montre", CFrame.new(ch + V3(-0.6, 0.35, 0.47)), V3(0.4, 0.3, 0.1), C(40, 200, 120), Enum.Material.Neon)
	panneau("Siestes", ch + V3(0, 3.4, -0.5), ch + V3(0, 3, 8), V3(3, 1.1, 0.1), "SIESTES : 14", BLANC, VERT)
	return vue(ch + V3(-0.3, 2.8, 7), ch + V3(-0.3, 1.5, 0)), 50
end)
-- 7. Moi, c'est Léo. 12 ans. Zéro portable.
plan(T(7), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, nil, "s_normal", "s_ligne"); etiquette("Leo", "LÉO", "12 ans · 0 portable", JAUNE)
	return face("Leo", 7.5, 0.9, 0.4), 48
end)
-- 8-9. Maman : « au collège ». J'y suis depuis deux ans. « Quand tu seras grand. »
plan(T(8), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(O)
	debout("Leo", O + V3(1.6, 0, -1), 130, {"montre_cote"}, "s_colere", "s_ouverte")
	debout("Mere", O + V3(-1.6, 0, -1.4), -130, {"hausse"}, "s_fermes", "s_ligne")
	panneau("Promesse", O + V3(0, 7.4, -8.6), O + V3(0, 5, 9), V3(5.6, 1.4, 0.1), "« AU COLLÈGE » = 2 ANS", BLANC, ROUGE)
	return vue(O + V3(0, 5, 9), O + V3(0, 3.8, -1.2)), 52
end)
plan(T(9), "rapide", 1.15, {0.5, 0.42}, "mere", function(ouvert)
	lum("interieur"); piece(O); flou(6)
	debout("Mere", O + V3(-1.6, 0, -1.4), 180, {"parle_d"}, "s_fermes", ouvert and "s_ouverte" or "s_ligne")
	return face("Mere", 6, 0.8, 0), 44
end)
-- 10. Papi m'a donné son vieux téléphone. De 1999.
plan(T(10), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(O)
	debout("Papi", O + V3(-1.5, 0, -1.4), -120, {"main_tendue"}, "s_fermes", "s_sourire")
	debout("Leo", O + V3(1.5, 0, -1), 120, nil, "s_sceptique", "s_o")
	tel("Nokia", "Papi", true, 1.2)
	panneau("Annee", O + V3(0, 7.4, -8.6), O + V3(0, 5, 9), V3(3, 1.4, 0.1), "1999", BLANC, NOIR)
	return vue(O + V3(0, 5, 9), O + V3(0, 3.8, -1.2)), 52
end)
-- 11. Bip bip. Un Nokia. Une antenne. Le serpent.
plan(T(11), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("interieur"); piece(O); flou(5)
	debout("Leo", O + V3(0, 0, -1), 180, {"tient"}, "s_surpris", "s_grand_o"); etiquette("Leo", "BIP BIP", "jeu : le serpent", C(120, 170, 80))
	tel("Nokia", "Leo", true)
	return face("Leo", 6.5, 0.7, 0.4), 46
end)
-- 12-13. Au collège, « le dinosaure ». Personne ne pouvait m'ajouter.
plan(T(12), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Leo", Rx(0, -8), 180, {"tient"}, "s_triste", "s_ligne"); tel("Nokia", "Leo", true)
	for k, n in ipairs({"Jeune1", "Jeune2", "Jeune5", "Jeune6"}) do
		local x = ({-4.4, -2.6, 2.6, 4.4})[k]
		debout(n, Rx(x, -4 - math.abs(x) * 0.3), x < 0 and -140 or 140, {"montre"}, "s_fermes", "s_rire")
	end
	panneau("Dino", Rx(0, -10) + V3(0, 7.6, 0), Rx(0, 6) + V3(0, 5, 0), V3(5, 1.4, 0.1), "LE DINOSAURE", BLANC, C(80, 150, 60))
	return vue(Rx(0, 6) + V3(0, 5.2, 0), Rx(0, -6) + V3(0, 4, 0)), 56
end)
plan(T(13), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, {"tient"}, "s_triste", "s_vague"); etiquette("Leo", "AMIS EN LIGNE", "0", GRIS); tel("Nokia", "Leo", true)
	return face("Leo", 7.5, 1, 0.4), 48
end)
-- 14. Pour écrire « salut », 11 appuis.
plan(T(14), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(O); flou(4)
	local p = O + V3(0, 4, 0)
	bloc("Gros", CFrame.new(p), V3(2.4, 4.6, 0.6), C(120, 130, 140))
	bloc("GrosEcran", CFrame.new(p + V3(0, 1, 0.31)), V3(1.8, 1.4, 0.02), C(160, 200, 120), Enum.Material.Neon)
	panneau("Salut", p + V3(0, 1, 0.34), p + V3(0, 1, 8), V3(1.7, 1.2, 0.02), "SALUT\n(11 appuis)", C(160, 200, 120), NOIR)
	for i = 0, 8 do bloc("Touche" .. i, CFrame.new(p + V3(-0.6 + (i % 3) * 0.6, -0.6 - math.floor(i / 3) * 0.45, 0.31)), V3(0.45, 0.3, 0.04), C(220, 220, 225)) end
	return vue(p + V3(0, 0.4, 6), p + V3(0, 0.2, 0)), 48
end)
-- 15-16. Mardi, grande panne. Plus d'appli, plus de wifi, plus de purée.
plan(T(15), "secousse", 1.08, {0.5, 0.5}, nil, function()
	lum("soir")
	for k, n in ipairs({"Jeune1", "Jeune2", "Vieux1", "Jeune5"}) do
		local x = ({-4, -1.4, 1.4, 4})[k]
		debout(n, Rx(x, -6 + (k % 2)), 180, {"bras_leves"}, "s_peur", "s_grand_o")
	end
	panneau("Panne", Rx(0, -10) + V3(0, 8, 0), Rx(0, 6) + V3(0, 5, 0), V3(6, 1.6, 0.1), "✗ PLUS DE RÉSEAU", BLANC, ROUGE)
	return vue(Rx(0, 6) + V3(0, 5.2, 0), Rx(0, -6) + V3(0, 4.4, 0)), 56
end)
plan(T(16), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(CA, C(250, 235, 200)); flou(7)
	bloc("Table", CFrame.new(CA + V3(0, 1.6, -1)), V3(6, 0.3, 2.4), C(200, 200, 210))
	assis("Jeune4", CA + V3(0, 0, 1), 180, "s_pleure", "s_vague", {"telephone"})
	panneau("HorsLigne", CA + V3(0, 6, -8.6), CA + V3(0, 5, 9), V3(5, 1.6, 0.1), "PURÉE :\nHORS LIGNE", BLANC, GRIS)
	return vue(CA + V3(0, 5.4, 9), CA + V3(0, 3.4, -1)), 52
end)
-- 17-18. Le maire, un discours en vrai : personne ne l'a reconnu. Carte d'identité.
plan(T(17), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Maire", Rx(-24, -8), 180, {"bras_leves"}, "s_fermes", "s_ouverte")
	debout("Jeune3", Rx(-27.4, -5.5), -140, nil, "s_sceptique", "s_ligne"); debout("Vieux2", Rx(-20.6, -5.5), 140, nil, "s_sceptique", "s_ligne")
	panneau("Qui", Rx(-24, -10) + V3(0, 8, 0), Rx(-24, 6) + V3(0, 5, 0), V3(4, 1.4, 0.1), "« C'EST QUI ? »", BLANC, GRIS)
	return vue(Rx(-24, 6) + V3(0, 5, 0), Rx(-24, -6) + V3(0, 4, 0)), 54
end)
plan(T(18), "rapide", 1.15, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Maire", Rx(-24, -8), 180, {"main_tendue"}, "s_blase", "s_ligne")
	panneau("Carte", F.tete("Maire") + V3(0.4, -1.2, 2.2), Rx(-24, 2) + V3(0, 4.5, 0), V3(2.2, 1.4, 0.05), "CARTE D'IDENTITÉ\nLE MAIRE", C(200, 225, 250), NOIR)
	return face("Maire", 6.5, 0.6, 0), 46
end)
-- 19-20. Un seul téléphone marchait encore : le mien. Bip bip. Il capte même dans la cave.
plan(T(19), "secousse", 1.1, {0.5, 0.42}, nil, function()
	lum("soir"); flou(6)
	debout("Leo", Rx(0, -6), 180, {"salut"}, "s_rire", "s_grand_o"); etiquette("Leo", "RÉSEAU", "5 barres", VERT)
	bloc("NokiaHaut", CFrame.new(F.tete("Leo") + V3(1.9, 1.4, 0.4)), V3(0.45, 0.9, 0.25), C(120, 130, 140))
	return face("Leo", 7.5, 1.2, 0), 50
end)
plan(T(20), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); flou(6)
	local o = O + V3(0, 0, 120)
	bloc("CaveSol", CFrame.new(o + V3(0, -0.5, 0)), V3(14, 1, 12), C(90, 85, 80), Enum.Material.Concrete)
	bloc("CaveMur", CFrame.new(o + V3(0, 5, -6)), V3(14, 11, 0.6), C(110, 100, 95), Enum.Material.Brick)
	for i = 1, 3 do bloc("Bouteille" .. i, CFrame.new(o + V3(-4 + i * 0.6, 0.8, -5)), V3(0.3, 1.6, 0.3), C(40, 90, 50), Enum.Material.Glass) end
	debout("Leo", o + V3(0.6, 0, -2), 180, {"tient"}, "s_malin", "s_smirk"); tel("Nokia", "Leo", true)
	panneau("Cave", o + V3(-2.6, 6, -5.6), o + V3(0, 5, 8), V3(3.4, 1.2, 0.1), "CAVE · 5 BARRES", BLANC, VERT)
	return vue(o + V3(0, 4.8, 7), o + V3(-0.4, 3.6, -2)), 52
end)
-- 21-22. La queue devant ma chambre, pour appeler sa mère. 50 centimes la minute.
plan(T(21), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(CH)
	bloc("Porte", CFrame.new(CH + V3(0, 4, -8.6)), V3(4, 8, 0.3), C(130, 90, 60), Enum.Material.Wood)
	panneau("LeoPorte", CH + V3(0, 6.6, -8.4), CH + V3(0, 5, 9), V3(3.4, 1, 0.1), "LÉO · TÉLÉPHONE", JAUNE, NOIR)
	for k, n in ipairs({"Maire", "Jeune1", "Vieux1", "Boulanger", "Jeune2"}) do
		debout(n, CH + V3((k % 2) * 0.8 - 0.4, 0, -6 + k * 1.9), 0, nil, "s_normal", "s_ligne")
	end
	return vue(CH + V3(4, 6.4, 9), CH + V3(0, 3.6, -3)), 56
end)
plan(T(22), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("interieur"); piece(CH); flou(6)
	bloc("Bureau", CFrame.new(CH + V3(0, 1.6, -1)), V3(4, 0.3, 2), C(130, 90, 60), Enum.Material.Wood)
	assis("Leo", CH + V3(0, 0, 1), 180, "s_malin", "s_smirk", {"tient"}); tel("Nokia", "Leo", true)
	bloc("Bocal", CFrame.new(CH + V3(-1.2, 2.3, -1)), V3(0.9, 1.2, 0.9), C(200, 230, 240), Enum.Material.Glass).Transparency = 0.3
	for i = 1, 5 do bloc("Piece" .. i, CFrame.new(CH + V3(-1.2, 1.9 + i * 0.12, -1)), V3(0.6, 0.08, 0.6), C(230, 190, 60), Enum.Material.Metal) end
	panneau("Tarif", CH + V3(0, 7.4, -8.6), CH + V3(0, 5, 9), V3(4, 1.3, 0.1), "0,50 € / MIN", BLANC, VERT)
	return vue(CH + V3(0, 5.6, 9), CH + V3(0, 3.6, -1)), 52
end)
-- 23. Bip bip. Le serpent a battu son record.
plan(T(23), "rapide", 1.15, {0.5, 0.5}, nil, function()
	lum("interieur"); piece(O); flou(4)
	local p = O + V3(0, 4, 0)
	bloc("Gros", CFrame.new(p), V3(2.4, 4.6, 0.6), C(120, 130, 140))
	panneau("Record", p + V3(0, 1, 0.34), p + V3(0, 1, 8), V3(1.8, 1.4, 0.02), "SERPENT\nRECORD\n9 999", C(160, 200, 120), NOIR)
	return vue(p + V3(0, 0.6, 5.5), p + V3(0, 0.6, 0)), 48
end)
-- 24. Maintenant, tout le monde veut un Nokia.
plan(T(24), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	for k, n in ipairs({"Jeune1", "Jeune2", "Maire", "Jeune5", "Jeune6"}) do
		local x = ({-4.4, -2.2, 0, 2.2, 4.4})[k]
		debout(n, Rx(x, -6 - math.abs(x) * 0.25), 180, {"tient"}, "s_fermes", "s_rire"); tel("Nokia" .. k, n, true)
	end
	panneau("Mode", Rx(0, -10) + V3(0, 8, 0), Rx(0, 6) + V3(0, 5, 0), V3(5.4, 1.4, 0.1), "NOKIA = TENDANCE", BLANC, C(120, 170, 80))
	return vue(Rx(0, 6) + V3(0, 5, 0), Rx(0, -6) + V3(0, 4.2, 0)), 56
end)
-- 25. Sauf moi. Je me suis payé un smartphone.
plan(T(25), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6)
	debout("Leo", Rx(0, -9), 180, {"tient"}, "s_malin", "s_smirk"); etiquette("Leo", "SAUF MOI", "smartphone ✓", JAUNE)
	tel("Smart", "Leo", false)
	return face("Leo", 7.5, 1.1, 0.4), 48
end)

return F.E
