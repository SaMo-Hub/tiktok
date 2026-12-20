-- Épisode 4 : « Dans cette ville, si ta mère crie ton prénom, tu te téléportes à côté d'elle » (63 s, 30 plans).
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.Ep04Donnees)
P.donnees(D)
local k01, doux, lerp, racine = P.k01, P.doux, P.lerp, P.racine
local V3, C = Vector3.new, Color3.fromRGB

local E = {DUREE = D.duree}
local function T(i) return P.debut(i) end

local RUE, BOUL = -23, -22.95
local O = V3(800, -20, 0)
local NOIR = C(24, 24, 28)
local function chambre()
	local ch = workspace.Chambre
	ch.PanneauPeter.SurfaceGui.TextLabel.Text = "LÉO"
	for _, n in ipairs({"SolPeter", "Scotch", "PanneauRose"}) do
		local p = ch:FindFirstChild(n)
		if p then p.Transparency = 1; for _, g in ipairs(p:GetDescendants()) do if g:IsA("SurfaceGui") then g.Enabled = false end end end
	end
	ch.Reveil.SurfaceGui.TextLabel.Text = "18:45"
end
--- Téléportation : l'acteur est là avant `t0`, puis un « pouf » le remplace.
local function pouf_depart(nom, pos, t, t0) P.pouf("PoufA" .. nom, pos, k01(t, t0, t0 + 0.45)) end
local function crie(nom, t, fort)
	local a = P.vie(t, 5, 0.6, "mere")
	a = P.geste(a, {"deux_mains", fort and 1 or 0.5})
	return a
end

-- terrasse de la boulangerie : table, deux chaises, milkshake
local TABLE = V3(-397.5, BOUL, 13)
local function terrasse(milkshake)
	P.bloc("TableTerrasse", CFrame.new(TABLE + V3(0, 1.7, 0)), V3(3, 0.3, 2.4), C(245, 245, 245))
	P.bloc("PiedTable", CFrame.new(TABLE + V3(0, 0.85, 0)), V3(0.4, 1.7, 0.4), C(60, 60, 60))
	for i, dx in ipairs({-2.3, 2.3}) do
		P.bloc("ChaiseT" .. i, CFrame.new(TABLE + V3(dx, 1.1, 0)), V3(1.6, 0.3, 1.6), C(200, 70, 80))
		P.bloc("DosT" .. i, CFrame.new(TABLE + V3(dx + (dx > 0 and 0.75 or -0.75), 2.2, 0)), V3(0.25, 2.2, 1.6), C(200, 70, 80))
	end
	if milkshake then
		P.bloc("Milkshake", CFrame.new(TABLE + V3(-0.6, 2.4, 0)) * CFrame.Angles(0, 0, math.pi / 2), V3(1.1, 0.6, 0.6), C(255, 160, 200), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
		P.bloc("Paille", CFrame.new(TABLE + V3(-0.5, 3.2, 0)) * CFrame.Angles(0, 0, math.rad(-12)), V3(0.08, 0.9, 0.08), C(255, 255, 255))
	end
end
local ASSIS_T = TABLE.Y + 1.25 - 1.48
local LEO_T = V3(TABLE.X + 2.3, ASSIS_T, TABLE.Z)
local INES_T = V3(TABLE.X - 2.3, ASSIS_T, TABLE.Z)
local CHAMBRE_LEO = O + V3(-2, 0, 5)
local CHAMBRE_MERE = O + V3(2.6, 0, 5)

local PL = {}
local function plan(debut, fn) PL[#PL + 1] = {debut, fn} end

-- 1. La mère crie ; l'enfant au loin disparaît et réapparaît à côté d'elle
local MERE_RUE = V3(10, RUE, 3)
plan(0, function(t, k)
	P.lumiere("jour")
	P.poser("Mere", racine(MERE_RUE, 180), crie("Mere", t, t > 1.0))
	P.visage("Mere", t > 1.0 and "leo_colere" or "rose", t > 1.0 and "colere" or "sourire")
	local loin, pres = V3(26, RUE, -3), MERE_RUE + V3(2.2, 0, 0.6)
	if t < 2.2 then
		P.poser("Jeune5", racine(loin, 120), P.vie(t, 4, 0.8)); P.visage("Jeune5", "peter", "grand_sourire")
	else
		P.poser("Jeune5", racine(pres, 180), P.vie(t, 4, 0.5)); P.visage("Jeune5", "surpris", "o")
	end
	pouf_depart("Jeune5", loin, t, 2.15); P.pouf("PoufB", pres, k01(t, 2.2, 2.7))
	return P.vue(V3(18, lerp(-15, -16.2, doux(k)), lerp(24, 20, doux(k))), V3(17, -18.6, 0)), 52
end)
-- 2. Où que tu sois
plan(T(2), function(t, k)
	P.lumiere("jour")
	P.poser("Mere", racine(MERE_RUE, 180), P.vie(t, 5, 0.5)); P.visage("Mere", "mi_clos", "sourire")
	P.poser("Jeune5", racine(MERE_RUE + V3(2.2, 0, 0.6), 180), P.vie(t, 4, 0.5)); P.visage("Jeune5", "surpris", "o")
	return P.vue(MERE_RUE + V3(1.1, 4.4, lerp(8, 7.2, doux(k))), MERE_RUE + V3(1.1, 3.6, 0)), 44
end)
-- 3. Aux toilettes ? Téléporté.
local WC = V3(30, RUE, -7)
plan(T(3), function(t, k)
	P.lumiere("jour")
	P.bloc("Cabine", CFrame.new(WC + V3(0, 3.5, 0)), V3(4, 7, 4), C(70, 130, 220))
	P.panneau("CabineWC", CFrame.new(WC + V3(0, 5.6, 2.02)) * CFrame.Angles(0, math.pi, 0), V3(2, 1, 0.05), "WC", C(255, 255, 255), C(30, 60, 160))
	P.bloc("CabinePorte", CFrame.new(WC + V3(0, 3, 2.03)), V3(2.6, 5.6, 0.1), C(50, 100, 190))
	P.pouf("PoufWC", WC + V3(0, 0, 2.8), k01(t, T(3) + 1.0, T(3) + 1.5))
	return P.vue(WC + V3(lerp(4, 3, doux(k)), 4.5, lerp(14, 12, doux(k))), WC + V3(0, 3.4, 0)), 48
end)
-- 4. En plein match ? Téléporté.
local MATCH = V3(14, RUE, 5)
plan(T(4), function(t, k)
	P.lumiere("jour")
	local tir = doux(k01(t, T(4) + 0.2, T(4) + 0.6))
	if t < T(4) + 1.05 then
		P.poser("Jeune6", racine(MATCH, -90), {RightHip = {-40 + 90 * tir, 0, 0}, RightKnee = {-30 * (1 - tir), 0, 0}, LeftShoulder = {0, 0, -30}, RightShoulder = {0, 0, 30}})
		P.visage("Jeune6", "leo_colere", "grand_sourire")
	end
	P.pouf("PoufMatch", MATCH, k01(t, T(4) + 1.0, T(4) + 1.5))
	local bx = MATCH.X + 1.2 + 9 * doux(k01(t, T(4) + 0.5, T(5)))
	P.bloc("Ballon", CFrame.new(V3(bx, RUE + 0.6, MATCH.Z)) * CFrame.Angles(0, 0, -t * 6), V3(1.2, 1.2, 1.2), C(250, 250, 250), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	return P.vue(MATCH + V3(lerp(3, 4.5, doux(k)), 3.2, 10), MATCH + V3(lerp(2, 4, doux(k)), 1.8, 0)), 50
end)
-- 5. Kylian, téléporté quarante fois samedi, pour mettre la table
plan(T(5), function(t, k)
	P.lumiere("interieur"); chambre()
	local present = (math.floor((t - T(5)) / 0.9) % 2 == 0)
	local pos = O + V3(-4, 0, 4)
	P.bloc("TableKylian", CFrame.new(O + V3(-4, 1.4, 1.8)), V3(4.5, 0.3, 2.4), C(200, 170, 130), Enum.Material.Wood)
	for i = 1, 3 do P.bloc("Assiette" .. i, CFrame.new(O + V3(-5.5 + i * 0.95, 1.62, 1.8)) * CFrame.Angles(0, 0, math.pi / 2), V3(0.1, 0.8, 0.8), C(255, 255, 255), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder) end
	if present then
		P.poser("Jeune7", racine(pos, 180), P.geste(P.vie(t, 7, 0.4), {"tient", 1}))
		P.visage("Jeune7", "mi_clos", "neutre")
		P.compteur("Jeune7", "×" .. math.min(40, 31 + math.floor((t - T(5)) / 0.45)))
	end
	local ph = ((t - T(5)) / 0.9) % 1
	P.pouf("PoufK", pos, (ph < 0.5) and ph * 2 or 0)
	return P.vue(O + V3(-4, 5, lerp(12.5, 11.5, doux(k))), O + V3(-4, 3.6, 3)), 46
end)
-- 6. Le record : madame Martin, son fils depuis le Japon, pour un gratin
local MARTIN = V3(-6, RUE, -9)
plan(T(6), function(t, k)
	P.lumiere("jour")
	local apparu = t > T(6) + 3.0
	P.poser("Vieux2", racine(MARTIN, 180), P.geste(P.vie(t, 6, 0.5, nil), {"tient", 1}, {"deux_mains", apparu and 0 or 0.4}))
	P.visage("Vieux2", apparu and "clos_rire" or "leo_colere", apparu and "grand_sourire" or "colere")
	local m = P.Ac.Vieux2
	local h = m.RightHand.Position
	P.bloc("Gratin", CFrame.new(h + V3(0, 0.2, 0.6)), V3(1.8, 0.5, 1.2), C(235, 160, 60))
	P.panneau("PlaqueMartin", CFrame.new(MARTIN + V3(2.4, 4.2, -2.7)) * CFrame.Angles(0, math.pi, 0), V3(2, 0.8, 0.1), "MARTIN", C(255, 255, 255), C(30, 30, 30))
	if apparu then
		P.poser("Pere", racine(MARTIN + V3(2.4, 0, 0.8), 200), P.vie(t, 7, 0.5))
		P.visage("Pere", "surpris", "o")
		P.panneau("Etiquette", CFrame.new(MARTIN + V3(2.4, 6.6, 0.8)) * CFrame.Angles(0, math.pi, 0), V3(3.6, 0.9, 0.05), "✈ TOKYO → ICI", C(255, 255, 255), C(200, 30, 60))
	end
	P.pouf("PoufMartin", MARTIN + V3(2.4, 0, 0.8), k01(t, T(6) + 2.9, T(6) + 3.4))
	if t < T(6) + 2.9 then return P.devant("Vieux2", lerp(6.5, 5.6, doux(k01(t, T(6), T(6) + 2.9))), -0.6, 0.6, 0.1), 42 end
	return P.vue(MARTIN + V3(1.2, 4.4, 9.5), MARTIN + V3(1.2, 3.2, 0)), 46
end)
-- 7. « Moi, c'est Léo. Et ma mère a une technique. »
plan(T(7), function(t, k)
	P.lumiere("jour")
	if t < T(7) + 1.4 then
		P.poser("Leo", racine(V3(16, RUE, 4), 180), P.geste(P.vie(t, 2, 0.6), {"salut", doux(k01(t, T(7), T(7) + 0.4))}))
		P.visage("Leo", "peter", "grand_sourire")
		return P.devant("Leo", lerp(6, 5.4, doux(k)), 0.6, 0.6, 0.1), 40
	end
	P.poser("Mere", racine(V3(9, RUE, -8.5), 180), P.vie(t, 5, 0.5))
	P.visage("Mere", "mi_clos", "sourire")
	return P.devant("Mere", lerp(5.4, 4.8, doux(k01(t, T(7) + 1.4, T(8)))), -0.6, 0.4, -0.1), 36
end)
-- 8-9. Elle commence tout doucement : « Léo… »
plan(T(8), function(t, k)
	P.lumiere("jour")
	P.poser("Mere", racine(V3(9, RUE, -8.5), 180), P.geste(P.vie(t, 5, 0.4, "mere"), {"parle_d", 0.6}))
	P.parle("Mere", t, "rose", "sourire", nil, "mi", "o")
	return P.devant("Mere", lerp(4.8, 4.3, doux(k)), -0.4, 0.3, -0.1), 34
end)
-- 10. Rien.
plan(T(10), function(t, k)
	P.lumiere("jour")
	P.poser("Leo", racine(V3(16, RUE, 4), 150), P.geste(P.vie(t, 2, 0.5), {"tient", 1}))
	local h = P.Ac.Leo.RightHand.Position
	P.bloc("TelLeo", CFrame.new(h + V3(0, 0.3, 0.3)) * CFrame.Angles(math.rad(-50), 0, 0), V3(0.6, 1.0, 0.1), NOIR)
	P.visage("Leo", "mi_clos", "sourire")
	return P.devant("Leo", lerp(6, 5.4, doux(k)), 0.8, 0.5, -0.4), 40
end)
-- 11. « LÉO ! »
plan(T(11), function(t, k)
	P.lumiere("jour")
	P.poser("Mere", racine(V3(9, RUE, -8.5), 180), crie("Mere", t, true))
	P.visage("Mere", "leo_colere", "colere")
	return P.devant("Mere", lerp(3.9, 3.4, doux(k)), 0, 0.2, 0), 32
end)
-- 12. Pouf.
plan(T(12), function(t, k)
	P.lumiere("jour")
	if t < T(12) + 0.15 then
		P.poser("Leo", racine(V3(16, RUE, 4), 150), P.geste(P.vie(t, 2, 0.5), {"tient", 1}))
		P.visage("Leo", "surpris", "o")
	end
	P.pouf("PoufLeo", V3(16, RUE, 4), k01(t, T(12) + 0.1, T(12) + 0.6))
	return P.devant("Leo", 6.5, 0.8, 0.8, 0), 44
end)
-- 13. Mercredi : premier rendez-vous avec Inès (terrasse de la boulangerie)
plan(T(13), function(t, k)
	P.lumiere("jour"); terrasse(false)
	P.poser("Leo", racine(LEO_T, 90), P.fusion(P.assis(), P.vie(t, 2, 0.4)))
	P.visage("Leo", P.cligne(t, 2) and "clos" or "peter", "sourire")
	return P.vue(V3(lerp(-390, -391.5, doux(k)), -17.5, lerp(22, 20, doux(k))), TABLE + V3(1.5, 2.6, 0)), 48
end)
-- 14. Le plus beau tee-shirt ; le téléphone coupé
plan(T(14), function(t, k)
	P.lumiere("jour"); terrasse(false)
	P.poser("Leo", racine(LEO_T, 90), P.fusion(P.assis(), P.vie(t, 2, 0.4)))
	P.visage("Leo", "clos_rire", "grand_sourire")
	if t < T(14) + 1.8 then
		return P.devant("Leo", lerp(5.4, 4.8, doux(k01(t, T(14), T(14) + 1.8))), 0.3, -0.4, -1.4), 40
	end
	P.panneau("TelEteint", CFrame.new(TABLE + V3(0.8, 1.88, 0)) * CFrame.Angles(-math.pi / 2, 0, 0), V3(0.7, 1.2, 0.05), "ÉTEINT", C(20, 20, 24), C(140, 140, 150))
	return P.vue(TABLE + V3(0.8, 3.6, 1.2), TABLE + V3(0.8, 1.9, 0)), 40
end)
-- 15. « À la bibliothèque », avait-il dit à sa mère
plan(T(15), function(t, k)
	P.lumiere("interieur"); chambre()
	local m = P.poser("Mere", racine(CHAMBRE_MERE, 180), P.geste(P.vie(t, 5, 0.4), {"tient", 1}))
	local h = m.RightHand.Position
	P.panneau("Mot", CFrame.new(h + V3(0, 0.8, 0.35)) * CFrame.Angles(0, math.pi, 0), V3(2, 1.2, 0.05), "Je suis à la\nBIBLIOTHÈQUE\n– Léo", C(255, 252, 238), C(30, 40, 120), Enum.Font.Gotham)
	P.visage("Mere", "mi_clos", "neutre")
	return P.devant("Mere", lerp(5.6, 5, doux(k)), 0.5, 0.3, -0.6), 40
end)
-- 16. Inès arrive, sourit, se penche…
plan(T(16), function(t, k)
	P.lumiere("jour"); terrasse(true)
	local arrive = doux(k01(t, T(16), T(16) + 1.2))
	local penche = doux(k01(t, T(16) + 2.2, T(17)))
	P.poser("Leo", racine(LEO_T, 90), P.fusion(P.assis(), P.vie(t, 2, 0.3), {Waist = {-12 * penche, 0, 0}}))
	P.visage("Leo", penche > 0.4 and "clos" or "coeur", penche > 0.4 and "o" or "grand_sourire")
	if arrive < 1 then
		P.poser("Rose", racine(INES_T:Lerp(INES_T + V3(-6, 0.23, 4), 1 - arrive) + V3(0, (1 - arrive) * 0, 0), -90), P.marche(t, 20))
	else
		P.poser("Rose", racine(INES_T, -90), P.fusion(P.assis(), P.vie(t, 3, 0.3), {Waist = {-12 * penche, 0, 0}}))
	end
	P.visage("Rose", penche > 0.4 and "clos" or "rose", penche > 0.4 and "o" or "sourire")
	return P.vue(TABLE + V3(0, lerp(3.2, 3.0, doux(k)), lerp(8.5, 7, doux(k))), TABLE + V3(0, 2.6, 0)), 44
end)
-- 17. « LÉÉÉO ! » (dans la chambre, sac-poubelle à la main)
local function sac(m)
	local h = m.RightHand.Position
	P.bloc("Sac", CFrame.new(h + V3(0, -0.7, 0)), V3(1.6, 2, 1.6), C(30, 30, 34), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
end
plan(T(17), function(t, k)
	P.lumiere("interieur"); chambre()
	local m = P.poser("Mere", racine(CHAMBRE_MERE, -90), P.geste(crie("Mere", t, true), {"tient", 0}))
	sac(m)
	P.visage("Mere", "leo_colere", "colere")
	return P.devant("Mere", lerp(3.9, 3.4, doux(k)), 0, 0.2, 0), 32
end)
-- 18. Pouf : dans ma chambre, face à ma mère et à la poubelle
plan(T(18), function(t, k)
	P.lumiere("interieur"); chambre()
	local m = P.poser("Mere", racine(CHAMBRE_MERE, -90), P.geste(P.vie(t, 5, 0.4), {"tient", 1}))
	sac(m)
	P.visage("Mere", "mi_clos", "neutre")
	P.poser("Leo", racine(CHAMBRE_LEO, 90), P.vie(t, 2, 0.4))
	P.visage("Leo", "surpris", "o")
	P.pouf("PoufChambre", CHAMBRE_LEO, k01(t, T(18), T(18) + 0.5))
	if t < T(18) + 2.6 then
		return P.vue(O + V3(0.3, 4.6, lerp(13, 12, doux(k01(t, T(18), T(18) + 2.6)))), O + V3(0.3, 3.4, 5)), 46
	end
	return P.vue(O + V3(2.4, 3.2, 8.5), O + V3(2.6, 1.6, 5)), 40
end)
-- 19. « Descends la poubelle. »
plan(T(19), function(t, k)
	P.lumiere("interieur"); chambre()
	local m = P.poser("Mere", racine(CHAMBRE_MERE, -90), P.geste(P.vie(t, 5, 0.4, "mere"), {"main_tendue", 1}))
	sac(m)
	P.parle("Mere", t, "mi_clos", "neutre")
	return P.epaule("Leo", Kit.tete(m).Position, 3.2, 1.2, 0.4), 38
end)
-- 20. En chaussettes, devant tout le quartier
plan(T(20), function(t, k)
	P.lumiere("soir")
	local m = P.poser("Leo", racine(V3(lerp(8, 13, doux(k)), RUE, 5), -90), P.geste(P.marche(t, 18), {"tient", 1}))
	sac(m)
	P.visage("Leo", "mi_clos", "inquiete")
	for i, g in ipairs({{"Vieux1", 6, -3}, {"Jeune1", 11, -4}, {"Jeune2", 16, -3}, {"Vieux3", 20, -2}}) do
		P.poser(g[1], racine(V3(g[2], RUE, g[3]), 180), P.geste(P.vie(t, i, 0.6), {"montre", (i % 2 == 1) and 1 or 0}))
		P.visage(g[1], "clos_rire", "grand_sourire")
	end
	return P.vue(V3(lerp(10, 15, doux(k)), -16.5, 17), V3(lerp(10, 15, doux(k)), -19, 1)), 52
end)
-- 21. Vingt minutes à courir
plan(T(21), function(t, k)
	P.lumiere("soir")
	local x = lerp(-30, 10, k)
	P.poser("Leo", racine(V3(x, RUE, 4), -90), P.marche(t * 1.6, 40))
	P.visage("Leo", "leo_colere", "colere_mi")
	return P.vue(V3(x + 4, -17.5, 12), V3(x, -19, 4)), 46
end)
-- 22. Inès n'est plus là ; sur sa chaise, son milkshake
plan(T(22), function(t, k)
	P.lumiere("soir"); terrasse(true)
	if t < T(22) + 1.6 then
		P.poser("Leo", racine(TABLE + V3(3.5, 0, 3), 135), P.vie(t, 2, 0.6))
		P.visage("Leo", "surpris", "o")
		return P.vue(V3(-391, -17.6, 21), TABLE + V3(0, 2, 0)), 46
	end
	return P.vue(TABLE + V3(lerp(-2.5, -2.2, doux(k)), 3.2, lerp(3, 2.4, doux(k))), TABLE + V3(-0.6, 2.4, 0)), 40
end)
-- 23. Sa mère à elle aussi avait crié
plan(T(23), function(t, k)
	P.lumiere("soir")
	local pos = V3(28, RUE, 2)
	P.poser("Vieux4", racine(pos, 180), P.geste(P.vie(t, 6, 0.5), {"main_tendue", 1}))
	P.visage("Vieux4", "mi_clos", "neutre")
	P.poser("Rose", racine(pos + V3(2.2, 0, 0.6), 200), P.vie(t, 3, 0.5))
	P.visage("Rose", "surpris", "o")
	P.pouf("PoufInes", pos + V3(2.2, 0, 0.6), k01(t, T(23), T(23) + 0.5))
	return P.vue(pos + V3(1.1, 4.2, lerp(9, 8, doux(k))), pos + V3(1.1, 3.2, 0)), 44
end)
-- 24. Aucun rendez-vous ne dépasse l'heure du dîner : des « pouf » dans toute la rue
plan(T(24), function(t, k)
	P.lumiere("soir")
	local places = {{-6, 2}, {2, -3}, {9, 5}, {16, -1}, {23, 4}, {30, -4}}
	for i, p in ipairs(places) do
		local t0 = T(24) + 0.3 + i * 0.35
		local nom = "Jeune" .. i
		if t < t0 then
			P.poser(nom, racine(V3(p[1], RUE, p[2]), (i % 2 == 0) and 160 or 200), P.vie(t, i, 0.6))
			P.visage(nom, "coeur", "grand_sourire")
		end
		P.pouf("PoufRue" .. i, V3(p[1], RUE, p[2]), k01(t, t0, t0 + 0.5))
	end
	return P.vue(V3(12, lerp(-12, -14, doux(k)), lerp(30, 24, doux(k))), V3(12, -19, 0)), 55
end)
-- 25. « Ta mère, elle t'aurait téléporté combien de fois aujourd'hui ? »
plan(T(25) - 0.3, function(t, k)
	P.lumiere("soir")
	local m = P.poser("Leo", racine(V3(16, RUE, 4), 180), P.geste(P.vie(t, 2, 0.5), {"tient", 1}))
	sac(m)
	P.visage("Leo", "mi_clos", "sourire")
	return P.devant("Leo", lerp(5.5, 4.7, doux(k)), 0.5, 0.3, -0.3), 38
end)

function E.etat(t)
	local choisi, fin = PL[1], E.DUREE
	for i, p in ipairs(PL) do
		if t >= p[1] then choisi = p; fin = PL[i + 1] and PL[i + 1][1] or E.DUREE end
	end
	P.debutImage()
	local cf, fov = choisi[2](t, k01(t, choisi[1], fin))
	P.finImage(); P.finProps()
	Kit.camera(cf, fov)
	return false
end
E.PLANS = PL
return E
