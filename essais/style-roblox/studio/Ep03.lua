-- Épisode 3 : « Dans cette ville, à 13 ans, ton toi du futur t'appelle à minuit » (61 s, 27 plans).
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.Ep03Donnees)
P.donnees(D)
local k01, doux, lerp, racine = P.k01, P.doux, P.lerp, P.racine
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")

local E = {DUREE = D.duree}
local function T(i) return P.debut(i) end

local RUE, BOUL = -23, -22.95
local O = V3(800, -20, 0)
local function sol(x, z, depuis)
	local rp = RaycastParams.new(); rp.FilterDescendantsInstances = {P.Ac, workspace:FindFirstChild("Accessoires")}; rp.FilterType = Enum.RaycastFilterType.Exclude
	local r = workspace:Raycast(V3(x, depuis or -10, z), V3(0, -30, 0), rp)
	return r and r.Position.Y or -22
end
local CUISSE = 1.48
local CLASSE_SOL = sol(407, -22, -12)
local ASSIS_Y = -19.31
local PLACES = {{393, -7.6}, {419, -7.6}, {393, 7.4}, {419, 7.4}, {393, 22.4}, {407, 22.4}}
local LEO_CHAISE = V3(407, ASSIS_Y, 9.9)
local ROSE_CHAISE = V3(410.4, ASSIS_Y, 9.9)
local NOIR = C(24, 24, 28)
local LEO_CHAMBRE = O + V3(4, 0, 2)       -- Léo debout près de sa table de nuit
local TABLE = O + V3(7.5, 0, 2)

local function classe_lumiere() P.lumiere("interieur"); L.ExposureCompensation = -0.45 end
local function chambre(reveil)
	local ch = workspace.Chambre
	ch.PanneauPeter.SurfaceGui.TextLabel.Text = "LÉO"
	for _, n in ipairs({"SolPeter", "Scotch", "PanneauRose"}) do
		local p = ch:FindFirstChild(n)
		if p then p.Transparency = 1; for _, g in ipairs(p:GetDescendants()) do if g:IsA("SurfaceGui") then g.Enabled = false end end end
	end
	ch.Reveil.SurfaceGui.TextLabel.Text = reveil or "21:30"
end

-- téléphone posé sur la table de nuit (écran vers le haut) ou tenu à l'oreille
local function table_nuit() P.bloc("TableLeo", CFrame.new(TABLE + V3(0, 1.2, 0)), V3(2.4, 2.4, 2.4), C(200, 170, 130), Enum.Material.Wood) end
local function tel_pose(texte, sonne, t)
	local v = sonne and math.sin(t * 40) * 0.04 or 0
	P.bloc("Tel", CFrame.new(TABLE + V3(v, 2.48, 0)), V3(0.7, 0.1, 1.3), NOIR)
	P.panneau("TelEcran", CFrame.new(TABLE + V3(v, 2.54, 0)) * CFrame.Angles(-math.pi / 2, 0, 0), V3(0.62, 1.2, 0.02), texte, sonne and C(40, 200, 120) or C(20, 24, 40), C(255, 255, 255))
end
local function tel_oreille(nom)
	local m = P.Ac[nom]
	local h = m.RightHand.Position
	local r = P.racineDe(nom)
	P.bloc("Tel", CFrame.lookAt(h + V3(0, 0.45, 0), h + V3(0, 0.45, 0) + r.LookVector) , V3(0.35, 1.1, 0.12), NOIR)
end
local function bulle(nom, texte, cote)
	local tete = Kit.tete(P.Ac[nom]).Position
	local r = P.racineDe(nom)
	local pos = tete + r.RightVector * (cote or 2.6) + V3(0, 1.0, 0)
	P.panneau("Bulle", CFrame.lookAt(pos, pos + r.LookVector) * CFrame.Angles(0, math.pi, 0), V3(3.6, 1.5, 0.08), texte, C(255, 255, 255), C(20, 20, 24))
end
local function eleves(t, visage, regard)
	for i, p in ipairs(PLACES) do
		local nom = "Jeune" .. i
		local a = P.fusion(P.assis(), P.vie(t, i, 0.4))
		if regard then a.Neck = {a.Neck[1], regard, a.Neck[3]}; a.Waist = {0, regard * 0.4, 0} end
		P.poser(nom, racine(V3(p[1], ASSIS_Y, p[2] + 2.5), 0), a)
		P.visage(nom, visage or "peter", "neutre")
	end
end
local function chaise_rose()
	P.bloc("ChaiseRoseAssise", CFrame.new(ROSE_CHAISE + V3(0, CUISSE - 0.25, 0.3)), V3(2, 0.4, 2), C(80, 140, 220))
	P.bloc("ChaiseRoseDos", CFrame.new(ROSE_CHAISE + V3(0, CUISSE + 1.2, 1.3)), V3(2, 2.6, 0.3), C(80, 140, 220))
end
local function leo_assis(t, extra) return P.poser("Leo", racine(LEO_CHAISE, 0), P.fusion(P.assis(), P.vie(t, 2, 0.4), extra or {})) end
local function rose_assise(t, voix)
	local a = P.fusion(P.assis(), P.vie(t, 3, 0.4, voix))
	a.Neck = {a.Neck[1], a.Neck[2] + 55, a.Neck[3]}; a.Waist = {0, 20, 0}
	return P.poser("Rose", racine(ROSE_CHAISE, 0), a)
end

local PL = {}
local function plan(debut, fn) PL[#PL + 1] = {debut, fn} end

-- 1. Minuit, le téléphone sonne : « MOI (DANS 20 ANS) »
plan(0, function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00"); table_nuit()
	tel_pose("MOI\n(DANS 20 ANS)", true, t)
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.vie(t, 2, 0.4))
	P.visage("Leo", "surpris", "o")
	local a = doux(k)
	return P.vue(TABLE + V3(lerp(-0.6, -3.2, a), lerp(3.6, 4.6, a), lerp(1.2, 4.2, a)), TABLE + V3(lerp(0, -1.8, a), lerp(2.5, 3.6, a), 0)), 50
end)
-- 2. Un seul appel, une seule phrase
plan(T(2), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00"); table_nuit()
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.geste(P.vie(t, 2, 0.4), {"telephone", 1}))
	tel_oreille("Leo")
	P.visage("Leo", "peter", "neutre")
	return P.devant("Leo", lerp(5, 4.4, doux(k)), -0.8, 0.3, -0.2), 38
end)
-- 3-4. Le grand frère : « Ne mange jamais de moules. »
plan(T(3), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00")
	P.poser("Frere", racine(O + V3(-4, 0, 3), 180), P.geste(P.vie(t, 4, 0.5), {"telephone", 1}))
	tel_oreille("Frere")
	P.visage("Frere", "surpris", "o")
	bulle("Frere", "NE MANGE JAMAIS\nDE MOULES.", -2.8)
	return P.devant("Frere", lerp(7.5, 6.8, doux(k)), 1.3, 0.6, 0.2), 44
end)
plan(T(4), function(t, k)
	P.lumiere("jour")
	P.bloc("TableTerrasse", CFrame.new(V3(-398, BOUL + 1.7, 12)), V3(3, 0.3, 3), C(240, 240, 240))
	P.bloc("PiedTable", CFrame.new(V3(-398, BOUL + 0.85, 12)), V3(0.4, 1.7, 0.4), C(60, 60, 60))
	P.bloc("Assiette", CFrame.new(V3(-398, BOUL + 1.9, 12.3)) * CFrame.Angles(0, 0, math.pi / 2), V3(0.12, 2, 2), C(255, 255, 255), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	for i = 1, 6 do
		P.bloc("Moule" .. i, CFrame.new(V3(-398.6 + (i % 3) * 0.55, BOUL + 2.05, 11.9 + math.floor((i - 1) / 3) * 0.6)) * CFrame.Angles(0, i, 0), V3(0.5, 0.2, 0.3), C(30, 30, 60), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	end
	local repousse = doux(k01(t, T(4) + 0.6, T(4) + 1.1))
	P.poser("Frere", racine(V3(-398, BOUL, 14.6), 0), P.geste(P.vie(t, 4, 0.5), {"main_tendue", repousse}))
	P.visage("Frere", "mi_clos", "inquiete")
	return P.vue(V3(-393.5, lerp(-18.2, -18.6, doux(k)), lerp(9.5, 10.2, doux(k))), V3(-398, -19.6, 13.2)), 46
end)
-- 5. Maman : « Dis oui au garçon du bus. »
plan(T(5), function(t, k)
	P.lumiere("soir")
	P.poser("Mere", racine(V3(8, RUE, 3), 180), P.geste(P.vie(t, 5, 0.5), {"telephone", 1}))
	tel_oreille("Mere")
	P.visage("Mere", "surpris", "o")
	bulle("Mere", "DIS OUI AU\nGARÇON DU BUS.", -2.8)
	return P.devant("Mere", lerp(7.4, 6.6, doux(k)), 1.3, 0.6, 0.2), 44
end)
-- 6. Le garçon du bus, c'est papa
plan(T(6), function(t, k)
	P.lumiere("jour")
	P.poser("Mere", racine(V3(7, RUE, 3), 200), P.vie(t, 5, 0.5))
	P.poser("Pere", racine(V3(9.4, RUE, 3), 160), P.geste(P.vie(t, 6, 0.5), {"salut", doux(k01(t, T(6) + 0.3, T(6) + 0.7))}))
	P.visage("Mere", "coeur", "grand_sourire"); P.visage("Pere", "clos_rire", "grand_sourire")
	return P.vue(V3(8.2, lerp(-18.6, -18.9, doux(k)), lerp(11.5, 10.5, doux(k))), V3(8.2, -19.2, 3)), 44
end)
-- 7. Papa : « Assieds-toi au fond du bus. »
plan(T(7), function(t, k)
	P.lumiere("soir")
	P.poser("Pere", racine(V3(8, RUE, 3), 180), P.geste(P.vie(t, 6, 0.5), {"telephone", 1}))
	tel_oreille("Pere")
	P.visage("Pere", "mi_clos", "neutre")
	bulle("Pere", "ASSIEDS-TOI\nAU FOND DU BUS.", -2.8)
	return P.devant("Pere", lerp(7.4, 6.6, doux(k)), 1.3, 0.6, 0.2), 44
end)
-- 8. Hier soir, c'était mon tour
plan(T(8), function(t, k)
	P.lumiere("nuit_dedans"); chambre("23:58"); table_nuit(); tel_pose("", false, t)
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.vie(t, 2, 0.5))
	P.visage("Leo", "peter", "neutre")
	return P.vue(O + V3(lerp(-6, -4.5, doux(k)), 6, lerp(12, 10.5, doux(k))), LEO_CHAMBRE + V3(1.5, 2.5, 0)), 55
end)
-- 9. 23 h 59 : il fixe le téléphone
plan(T(9), function(t, k)
	P.lumiere("nuit_dedans"); chambre("23:59"); table_nuit(); tel_pose("", false, t)
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.vie(t, 2, 0.3))
	P.visage("Leo", "surpris", "neutre")
	if t < T(9) + 1.5 then
		return P.vue(O + V3(12.6, 3.7, lerp(-8.8, -9.6, doux(k01(t, T(9), T(9) + 1.5)))), O + V3(12.6, 3.2, -13.2)), 40
	end
	return P.devant("Leo", lerp(4.8, 4.2, doux(k)), 0.6, 0.2, -0.2), 34
end)
-- 10. Minuit pile, ça sonne
plan(T(10), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00"); table_nuit()
	tel_pose("MOI\n(DANS 20 ANS)", t > T(10) + 1.0, t)
	if t < T(10) + 0.95 then
		return P.vue(O + V3(12.6, 3.7, -9.2), O + V3(12.6, 3.2, -13.2)), 40
	end
	return P.vue(TABLE + V3(-0.4, 2.6, 0.9), TABLE + V3(0, 2.5, 0)), 40
end)
-- 11. Il décroche : une voix d'homme… sa voix
plan(T(11), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00"); table_nuit()
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.geste(P.vie(t, 2, 0.3), {"telephone", doux(k01(t, T(11), T(11) + 0.5))}))
	tel_oreille("Leo")
	P.visage("Leo", (t > T(11) + 2.4) and "surpris" or "peter", (t > T(11) + 2.4) and "o" or "neutre")
	return P.devant("Leo", lerp(5.5, 4.2, doux(k)), -0.9, 0.3, -0.2), 36
end)
-- 12. « Ne l'épouse pas. »
plan(T(12), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00")
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.geste(P.vie(t, 2, 0.2), {"telephone", 1}))
	tel_oreille("Leo")
	P.visage("Leo", "surpris", "o")
	bulle("Leo", "NE L'ÉPOUSE PAS.", -2.4)
	return P.devant("Leo", lerp(4.6, 4.0, doux(k)), -1.0, 0.4, 0.1), 38
end)
-- 13. Il a raccroché
plan(T(13), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00"); table_nuit()
	tel_pose("APPEL\nTERMINÉ", false, t)
	return P.vue(TABLE + V3(-0.3, 2.7, 0.8), TABLE + V3(0, 2.5, 0)), 40
end)
-- 14. Même pas un « salut »
plan(T(14), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:00"); table_nuit()
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.vie(t, 2, 0.3))
	P.visage("Leo", "mi_clos", "neutre")
	return P.devant("Leo", 4.2, 0.4, 0.2, -0.2), 34
end)
-- 15. Treize ans, jamais eu de copine : épouser qui ?
plan(T(15), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:01"); table_nuit()
	local h = doux(k01(t, T(15) + 2.2, T(15) + 2.7))
	P.poser("Leo", racine(LEO_CHAMBRE, -90), P.geste(P.vie(t, 2, 0.4), {"hausse", h}))
	P.visage("Leo", h > 0.5 and "mi_clos" or "peter", h > 0.5 and "inquiete" or "neutre")
	return P.devant("Leo", lerp(7.5, 6.5, doux(k)), 0.6, 0.8, -0.6), 44
end)
-- 16. La liste : ma cousine… et la boulangère
plan(T(16), function(t, k)
	P.lumiere("nuit_dedans"); chambre("00:20")
	local m = P.poser("Leo", racine(LEO_CHAMBRE, -90), P.geste(P.vie(t, 2, 0.4), {"tient", 1}))
	local h = m.RightHand.Position
	local r = P.racineDe("Leo")
	local n = (t > T(16) + 3.6) and "LISTE :\n1. ma cousine\n2. la boulangère" or ((t > T(16) + 2.6) and "LISTE :\n1. ma cousine" or "LISTE :")
	P.panneau("Liste", CFrame.lookAt(h + V3(0, 0.8, 0) + r.LookVector * 0.4, h + V3(0, 0.8, 0) + r.LookVector * 2) * CFrame.Angles(0, math.pi, 0), V3(2.2, 2.6, 0.05), n, C(255, 252, 238), C(30, 40, 120), Enum.Font.Gotham)
	P.visage("Leo", "mi_clos", "neutre")
	return P.devant("Leo", lerp(4.8, 4.3, doux(k)), 0.4, 0.2, -0.9), 40
end)
plan(T(16) + 4.1, function(t, k)
	P.lumiere("jour")
	P.poser("Vieux2", racine(V3(-404.5, BOUL, 7.2), 180), P.geste(P.vie(t, 3, 0.6), {"salut", doux(k01(t, T(16) + 4.2, T(16) + 4.5))}))
	P.visage("Vieux2", "clos_rire", "grand_sourire")
	return P.devant("Vieux2", lerp(6.2, 5.4, doux(k)), 1.0, 0.6, 0.3), 42
end)
-- 17. Ce matin, une nouvelle est arrivée dans ma classe
plan(T(17), function(t, k)
	classe_lumiere()
	local a = doux(k01(t, T(17), T(18)))
	eleves(t, "surpris", -40 * a)
	leo_assis(t); P.visage("Leo", "surpris", "neutre")
	local pos = V3(lerp(426, 413, a), CLASSE_SOL, 2)
	P.poser("Rose", racine(pos, 90), P.marche(t, 22))
	P.visage("Rose", "rose", "sourire")
	return P.vue(V3(lerp(399, 400, a), -14.8, lerp(20, 19, a)), V3(lerp(416, 410, a), -17.5, 4)), 52
end)
-- 18. Elle s'assoit à côté de moi et me fixe
plan(T(18), function(t, k)
	classe_lumiere(); chaise_rose()
	eleves(t, "peter")
	leo_assis(t, {Neck = {0, -8, 0}}); P.visage("Leo", "mi_clos", "inquiete")
	rose_assise(t); P.visage("Rose", "rose", "neutre")
	return P.vue(V3(lerp(409, 408.8, doux(k)), -16.9, lerp(3.6, 4.2, doux(k))), V3(408.7, -17.6, 10)), 44
end)
-- 19. « C'est toi, Léo ? »
plan(T(19), function(t, k)
	classe_lumiere(); chaise_rose()
	eleves(t, "peter")
	leo_assis(t)
	rose_assise(t, "rose"); P.parle("Rose", t, "rose", "sourire")
	return P.vue(V3(lerp(406.6, 406.9, doux(k)), -17.1, 6.6), Kit.tete(P.Ac.Rose).Position + V3(0, -0.2, 0)), 34
end)
-- 20. J'ai dit oui
plan(T(20), function(t, k)
	classe_lumiere(); chaise_rose()
	leo_assis(t, {Neck = {-12 * math.sin(k01(t, T(20), T(21)) * math.pi), 20, 0}})
	rose_assise(t)
	P.visage("Leo", "peter", "mi")
	return P.vue(V3(410.2, -17.0, 6.6), Kit.tete(P.Ac.Leo).Position + V3(0, -0.2, 0)), 34
end)
-- 21-22. « Moi aussi, j'ai eu treize ans cette nuit. Mon futur m'a dit : épouse Léo. Quoi qu'il te dise. »
plan(T(21), function(t, k)
	classe_lumiere(); chaise_rose()
	eleves(t, "peter")
	leo_assis(t)
	rose_assise(t, "rose"); P.parle("Rose", t, "rose", "sourire")
	return P.vue(V3(lerp(406.8, 407.1, doux(k)), -17.1, lerp(6.8, 7.2, doux(k))), Kit.tete(P.Ac.Rose).Position + V3(0, -0.2, 0)), 32
end)
plan(T(22), function(t, k)
	classe_lumiere(); chaise_rose()
	leo_assis(t)
	rose_assise(t, "rose"); P.parle("Rose", t, "mi_clos", "sourire")
	bulle("Rose", "ÉPOUSE LÉO.\nQUOI QU'IL TE DISE.", 2.6)
	return P.vue(V3(lerp(406, 405.4, doux(k)), -16.6, lerp(6, 5.4, doux(k))), Kit.tete(P.Ac.Rose).Position + V3(0.8, 0.3, 0)), 42
end)
plan(T(22) + 2.6, function(t, k)
	classe_lumiere(); chaise_rose()
	leo_assis(t, {Neck = {4, 20, 0}})
	rose_assise(t)
	P.visage("Leo", "surpris", "o"); P.visage("Rose", "rose", "sourire")
	return P.vue(V3(410.0, -17.0, lerp(6.8, 7.3, doux(k))), Kit.tete(P.Ac.Leo).Position + V3(0, -0.2, 0)), 32
end)
-- 23. « Alors… je fais quoi, moi ? »
plan(T(23) - 0.3, function(t, k)
	classe_lumiere(); chaise_rose()
	eleves(t, "peter")
	local h = doux(k01(t, T(23) + 0.4, T(23) + 0.9))
	leo_assis(t, P.geste({}, {"hausse", h}))
	rose_assise(t)
	P.visage("Leo", "mi_clos", "inquiete"); P.visage("Rose", "coeur", "grand_sourire")
	return P.vue(V3(lerp(408.6, 408.6, doux(k)), -16.8, lerp(4.4, 4.9, doux(k))), V3(408.6, -17.6, 10)), 46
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
