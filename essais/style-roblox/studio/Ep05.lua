-- Épisode « Dans cette ville, tout le monde joue à GTA 6. Sauf moi. » (talon rose, 71 s, ~36 plans).
-- Même mécanique que la vidéo enregistrée par Sacha (thedrizzleshow) avec nos gags : 6 essais ratés à cause des
-- gens de la ville, puis toute la ville court vers la même porte rose. Sous-entendu seulement : rien de suggestif.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.Ep05Donnees)
P.donnees(D)
local k01, doux, lerp, racine = P.k01, P.doux, P.lerp, P.racine
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")

local E = {DUREE = D.duree}
local function T(i) return P.debut(i) end

local RUE, BOUL, MAIRIE = -23, -22.95, -23.75
local O = V3(800, -20, 0)
local NOIR, ROSE = C(24, 24, 28), C(255, 70, 170)
local CUISSE = 1.48
local function sol(x, z, depuis)
	local rp = RaycastParams.new(); rp.FilterDescendantsInstances = {P.Ac, workspace:FindFirstChild("Accessoires"), workspace:FindFirstChild("Vehicules")}; rp.FilterType = Enum.RaycastFilterType.Exclude
	local r = workspace:Raycast(V3(x, depuis or -10, z), V3(0, -30, 0), rp)
	return r and r.Position.Y or -22
end
local CLASSE_SOL = sol(407, -22, -12)
local TOIT = sol(-48, 27, 10)            -- toit de la boulangerie de la rue (papi et son lance-roquettes)

-- ---------------------------------------------------------------- véhicules du catalogue (workspace.Vehicules)
local VEH = workspace:WaitForChild("Vehicules")
local BASE = {}
for _, m in ipairs(VEH:GetChildren()) do
	local piv = m:GetPivot()
	local cf, size = m:GetBoundingBox()
	BASE[m.Name] = {rot = piv - piv.Position, dy = piv.Position.Y - (cf.Position.Y - size.Y / 2)}
end
local vehUtilises = {}
local function vehicule(nom, pos, lacet)
	local m = VEH[nom]; local b = BASE[nom]
	m:PivotTo(CFrame.new(pos + V3(0, b.dy, 0)) * CFrame.Angles(0, math.rad(lacet or 0), 0) * b.rot)
	vehUtilises[nom] = true
end
local function finVehicules()
	for _, m in ipairs(VEH:GetChildren()) do
		if not vehUtilises[m.Name] and m:GetPivot().Position.Y > -500 then m:PivotTo(CFrame.new(0, -600, 0) * BASE[m.Name].rot) end
	end
	vehUtilises = {}
end

-- ---------------------------------------------------------------- décors
local function chambre(texte, reveil)
	local ch = workspace.Chambre
	ch.PanneauPeter.SurfaceGui.TextLabel.Text = texte or "LÉO"
	for _, n in ipairs({"SolPeter", "Scotch", "PanneauRose"}) do
		local p = ch:FindFirstChild(n)
		if p then p.Transparency = 1; for _, g in ipairs(p:GetDescendants()) do if g:IsA("SurfaceGui") then g.Enabled = false end end end
	end
	ch.Reveil.SurfaceGui.TextLabel.Text = reveil or "08:12"
end
local ROUGE_F = C(168, 38, 46)
local PAPI = O + V3(-6, 1.6 - CUISSE, 2)
local function fauteuil()
	P.bloc("FauteuilAssise", CFrame.new(PAPI + V3(0, CUISSE - 0.75, 0.5)), V3(3.6, 1.5, 3.4), ROUGE_F, Enum.Material.Fabric)
	P.bloc("FauteuilDos", CFrame.new(PAPI + V3(0, CUISSE + 1.2, -1.35)), V3(3.6, 4.4, 0.8), ROUGE_F, Enum.Material.Fabric)
	P.bloc("FauteuilBrasG", CFrame.new(PAPI + V3(2.1, CUISSE + 0.15, 0.4)), V3(0.7, 1.6, 3.4), ROUGE_F, Enum.Material.Fabric)
	P.bloc("FauteuilBrasD", CFrame.new(PAPI + V3(-2.1, CUISSE + 0.15, 0.4)), V3(0.7, 1.6, 3.4), ROUGE_F, Enum.Material.Fabric)
end
local function tele(texte, fond, encre)
	P.bloc("TeleMeuble", CFrame.new(O + V3(-6, 1.1, 12.8)), V3(6, 2.2, 1.8), C(120, 84, 56), Enum.Material.Wood)
	P.bloc("TeleCadre", CFrame.new(O + V3(-6, 4.3, 12.95)), V3(6.6, 3.9, 0.3), NOIR)
	P.panneau("TeleEcran", CFrame.new(O + V3(-6, 4.3, 12.75)), V3(6.1, 3.4, 0.1), texte, fond or C(30, 60, 120), encre or C(255, 255, 255))
end
local function manette(m)
	local a, b = m.RightHand.Position, m.LeftHand.Position
	P.bloc("Manette", CFrame.lookAt((a + b) / 2, (a + b) / 2 + (b - a)), V3(0.7, 0.35, 1.5), NOIR)
end
local function joueur(nom, cf, extra, assis)
	local base = assis and P.fusion(P.assis(), P.vie(0, 1, 0)) or {}
	local m = P.poser(nom, cf, P.geste(P.fusion(base, extra or {}), {"manette", 1}))
	manette(m)
	return m
end
-- la porte rose (maison rose de la rue) : enseigne au talon, porte qui brille
local PORTE = V3(-62, RUE, -11.6)
local function porte_rose(ouverture)
	P.bloc("PorteRose", CFrame.new(PORTE + V3(0, 3.2, 0.15)) * CFrame.Angles(0, math.rad(-80 * (ouverture or 0)), 0), V3(3.4, 6.4, 0.3), C(255, 120, 200), Enum.Material.Neon)
	P.bloc("CadreRose", CFrame.new(PORTE + V3(0, 3.3, 0.02)), V3(4.4, 7, 0.1), C(60, 20, 50))
	local e = P.panneau("EnseigneTalon", CFrame.new(PORTE + V3(0, 9.2, 0.25)) * CFrame.Angles(0, math.pi, 0), V3(5, 3.4, 0.2), "👠", C(40, 10, 40), ROSE)
	P.bloc("NeonG", CFrame.new(PORTE + V3(-2.6, 3.4, 0.3)), V3(0.25, 7.2, 0.25), ROSE, Enum.Material.Neon)
	P.bloc("NeonD", CFrame.new(PORTE + V3(2.6, 3.4, 0.3)), V3(0.25, 7.2, 0.25), ROSE, Enum.Material.Neon)
	local l = e:FindFirstChild("Lumiere") or Instance.new("PointLight", e)
	l.Name = "Lumiere"; l.Color = ROSE; l.Brightness = 3; l.Range = 18
end
-- salle derrière la porte (construite à part, loin des décors) : lumière rose, rangées de chaises
local SALLE = V3(1200, -20, 0)
local function salle()
	P.bloc("SalleSol", CFrame.new(SALLE + V3(0, -0.5, 0)), V3(30, 1, 30), C(40, 16, 46))
	P.bloc("SalleFond", CFrame.new(SALLE + V3(0, 7, -12)), V3(30, 14, 1), C(70, 20, 70))
	P.bloc("SalleRideau", CFrame.new(SALLE + V3(0, 5, -11.3)), V3(14, 10, 0.4), C(200, 30, 90), Enum.Material.Fabric)
	for i = 1, 3 do P.bloc("SalleNeon" .. i, CFrame.new(SALLE + V3(-9 + (i - 1) * 9, 11, -11.4)), V3(5, 0.3, 0.3), ROSE, Enum.Material.Neon) end
	for r = 0, 2 do
		for c = -2, 2 do
			if not (r == 0 and c == 0) then
				local p = SALLE + V3(c * 3, 0, -3 + r * 3.4)
				P.bloc("Chaise" .. r .. c, CFrame.new(p + V3(0, 1.1, 0)), V3(1.8, 0.3, 1.8), C(30, 30, 34))
				P.bloc("ChaiseDos" .. r .. c, CFrame.new(p + V3(0, 2.2, 0.85)), V3(1.8, 2.2, 0.2), C(30, 30, 34))
			end
		end
	end
	P.bloc("ChaisePapi", CFrame.new(SALLE + V3(0, 1.1, -3)), V3(1.8, 0.3, 1.8), C(30, 30, 34))
	P.bloc("ChaisePapiDos", CFrame.new(SALLE + V3(0, 2.2, -2.15)), V3(1.8, 2.2, 0.2), C(30, 30, 34))
	local lp = P.bloc("SalleLampe", CFrame.new(SALLE + V3(0, 12, -4)), V3(0.5, 0.5, 0.5), ROSE, Enum.Material.Neon)
	local l = lp:FindFirstChild("L") or Instance.new("PointLight", lp)
	l.Name = "L"; l.Color = ROSE; l.Brightness = 4; l.Range = 30
end
local function salle_lumiere()
	P.lumiere("nuit_dedans"); L.ColorCorrection.TintColor = C(255, 215, 240); L.ExposureCompensation = 0.4
end
local function affiche_rue(texte)
	local cf = CFrame.new(V3(31, -9, -11.6)) * CFrame.Angles(0, math.pi, 0)
	P.bloc("AfficheCadre", cf * CFrame.new(0, 0, 0.12), V3(15, 8, 0.2), NOIR)
	P.panneau("Affiche", cf, V3(14, 7, 0.1), texte, C(250, 60, 140), C(255, 255, 255))
end
local function court(nom, depart, arrivee, t, t0, t1, visage, bouche, extra)
	local k = k01(t, t0, t1)
	local pos = depart:Lerp(arrivee, k)
	local d = arrivee - depart
	local lacet = math.deg(math.atan2(-d.X, -d.Z))
	local m = P.poser(nom, racine(pos, lacet), P.fusion(P.marche(t * 1.7, 42), extra or {}))
	P.visage(nom, visage or "leo_colere", bouche or "colere_mi")
	return m
end

local PL = {}
local function plan(debut, fn) PL[#PL + 1] = {debut, fn} end

-- 1. Tout le monde joue à GTA 6, sauf moi : Léo seul dans la rue vide
plan(0, function(t, k)
	P.lumiere("jour"); affiche_rue("GTA 6\nDISPONIBLE")
	P.poser("Leo", racine(V3(24, RUE, 3), 180), P.vie(t, 2, 0.6))
	P.visage("Leo", P.cligne(t, 2) and "clos" or "mi_clos", "neutre")
	local a = doux(k)
	return P.vue(V3(lerp(26, 25, a), lerp(-12, -17, a), lerp(26, 14, a)), V3(lerp(27, 25, a), lerp(-14, -18.6, a), -4)), 55
end)
-- 2. Personne n'est allé travailler : la boulangerie est fermée
plan(T(2), function(t, k)
	P.lumiere("jour")
	P.panneau("Ferme", CFrame.new(V3(-400, -19.5, 5.9)) * CFrame.Angles(0, math.pi, 0), V3(4, 2, 0.1), "FERMÉ\n(GTA 6)", C(255, 255, 255), C(220, 30, 40))
	return P.vue(V3(lerp(-398, -399, doux(k)), -18.5, lerp(16, 14, doux(k))), V3(-400, -19.5, 5)), 46
end)
-- 2b. le maire joue à son pupitre
plan(5.25, function(t, k)
	P.lumiere("jour")
	joueur("Maire", racine(V3(-400, MAIRIE, 302.6), 180), P.vie(t, 7, 0.5))
	P.visage("Maire", "clos_rire", "grand_sourire")
	return P.devant("Maire", lerp(5.4, 5, doux(k)), 0.6, 0.3, -0.6), 38
end)
-- 2c. le prof joue en classe
plan(5.92, function(t, k)
	P.lumiere("interieur"); L.ExposureCompensation = -0.45
	joueur("Prof", racine(V3(407, CLASSE_SOL, -22), 180), P.vie(t, 4, 0.5))
	P.visage("Prof", "leo_colere", "grand_sourire")
	return P.devant("Prof", lerp(5.4, 5, doux(k)), -0.6, 0.3, -0.6), 38
end)
-- 2d. même papi, 104 ans
plan(6.6, function(t, k)
	P.lumiere("interieur"); chambre("PAPI"); fauteuil(); tele("GTA 6", C(250, 60, 140))
	joueur("Papi", racine(PAPI, 180), P.vie(t, 1, 0.5), true)
	P.visage("Papi", "papi", "grand_sourire", "moustache")
	return P.devant("Papi", lerp(6.4, 5.6, doux(k)), 1.0, 0.5, -0.6), 40
end)
-- 3. Eux jouent pour les missions
plan(T(3), function(t, k)
	P.lumiere("interieur"); chambre("PAPI"); fauteuil(); tele("MISSION :\nBRAQUAGE ★★★", C(40, 120, 70))
	joueur("Papi", racine(PAPI, 180), P.vie(t, 1, 0.5), true)
	P.visage("Papi", "papi", "grand_sourire", "moustache")
	return P.epaule("Papi", O + V3(-6, 4.3, 12.8), lerp(3.4, 2.8, doux(k)), 1.6, 2.4), 50
end)
-- 4. Moi, je joue pour une seule icône sur la carte : le talon rose
local LEO_SALON = O + V3(-6, 0, 6.5)
plan(T(4), function(t, k)
	P.lumiere("interieur"); chambre("LÉO"); tele("", C(70, 140, 90))
	local pulse = 1 + 0.15 * math.sin((t - 11.9) * 8) * k01(t, 11.9, 12.2)
	P.panneau("IconeTalon", CFrame.new(O + V3(-6.6, 4.4, 12.6)), V3(1.3 * pulse, 1.3 * pulse, 0.05), "👠", C(255, 230, 245), ROSE)
	for i = 1, 3 do P.bloc("Route" .. i, CFrame.new(O + V3(-8.4 + i * 1.2, 4.3, 12.68)) * CFrame.Angles(0, 0, math.rad(i * 37)), V3(0.15, 3.2, 0.02), C(240, 240, 230)) end
	joueur("Leo", racine(LEO_SALON, 0), P.vie(t, 2, 0.4))
	P.visage("Leo", "coeur", "grand_sourire")
	if t < 11.9 then return P.epaule("Leo", O + V3(-6, 4.3, 12.8), lerp(3.6, 3.0, doux(k01(t, T(4), 11.9))), 1.2, 0.8), 48 end
	return P.vue(O + V3(-6.4, 4.4, lerp(9.5, 10.8, doux(k01(t, 11.9, T(5))))), O + V3(-6.5, 4.4, 12.7)), 40
end)
-- 5. Maman : « C'est quoi, ça ? »
plan(T(5), function(t, k)
	P.lumiere("interieur"); chambre("LÉO"); tele("👠", C(70, 140, 90), ROSE)
	joueur("Leo", racine(LEO_SALON, 0), P.vie(t, 2, 0.3))
	P.visage("Leo", "surpris", "o")
	P.poser("Mere", racine(LEO_SALON + V3(2.4, 0, -2.6), 150), P.vie(t, 5, 0.5, "mere"))
	P.parle("Mere", t, "mi_clos", "neutre")
	return P.vue(LEO_SALON + V3(lerp(1.6, 1.2, doux(k)), 4.6, -9), LEO_SALON + V3(1.3, 3.6, 0)), 44
end)
-- 6. « Le magasin de chaussures, maman. »
plan(T(6), function(t, k)
	P.lumiere("interieur"); chambre("LÉO"); tele("👠", C(70, 140, 90), ROSE)
	local m = P.poser("Leo", racine(LEO_SALON, 180), P.geste(P.vie(t, 2, 0.4), {"manette", 1}))
	manette(m)
	P.visage("Leo", "peter", "sourire")
	return P.devant("Leo", lerp(4.6, 4.1, doux(k)), 0.4, 0.3, -0.2), 34
end)
-- 7. Essai n° 1 : la voiture
plan(T(7), function(t, k)
	P.lumiere("jour")
	local x = lerp(-30, 30, doux(k01(t, T(7) + 0.6, T(8) + 0.4)))
	vehicule("VoitureSport", V3(x, RUE, 4), -90)
	if t < T(7) + 0.8 then
		P.poser("Leo", racine(V3(-30, RUE, 9), 180), P.vie(t, 2, 0.5)); P.visage("Leo", "leo_colere", "grand_sourire")
	end
	return P.vue(V3(lerp(-14, -6, doux(k)), -18.5, 22), V3(lerp(-22, 0, doux(k)), -20.5, 4)), 52
end)
-- 8. Flashé ; le radar, c'était le maire caché dans une poubelle
plan(T(8), function(t, k)
	P.lumiere("jour")
	local x = lerp(-10, 22, doux(k01(t, T(8) - 0.3, T(8) + 1.4)))
	vehicule("VoitureSport", V3(x, RUE, 4), -90)
	local flash = (t > 17.6 and t < 17.85)
	P.bloc("Poubelle", CFrame.new(V3(8, RUE + 1.7, -4)) * CFrame.Angles(0, 0, math.pi / 2), V3(3.4, 3.2, 3.2), C(40, 120, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	P.poser("Maire", racine(V3(8, RUE - 0.9, -4), 160), {})
	P.visage("Maire", "mi_clos", "sourire")
	P.bloc("Radar", CFrame.new(V3(7.2, RUE + 3.9, -2.6)), V3(1.2, 0.8, 0.9), C(90, 90, 96))
	P.bloc("RadarFlash", CFrame.new(V3(7.2, RUE + 3.9, -2.1)), V3(0.7, 0.5, 0.1), flash and C(255, 255, 255) or C(30, 30, 30), flash and Enum.Material.Neon or Enum.Material.SmoothPlastic)
	if t < 19.9 then return P.vue(V3(2, -18.8, 14), V3(8, -20, -1)), 50 end
	return P.vue(V3(lerp(8.4, 8.2, doux(k01(t, 19.9, T(9)))), -18.7, lerp(2.8, 2.2, doux(k01(t, 19.9, T(9))))), V3(8, -19.6, -4)), 36
end)
-- 9-10. Essai n° 2 : il court ; le prof de maths le rattrape pour lui rendre sa copie (zéro)
plan(T(9), function(t, k)
	P.lumiere("jour")
	local lx = lerp(-16, 14, k01(t, T(9), 27.9))
	local px = lerp(-26, 12.2, k01(t, T(9) + 0.5, 25.6))
	if t > 25.6 then px = lx - 1.8 end
	court("Leo", V3(lx - 1, RUE, 4), V3(lx, RUE, 4), t, 0, 1, (t > 25.4) and "surpris" or "leo_colere", (t > 25.4) and "o" or "colere_mi")
	local m = court("Prof", V3(px - 1, RUE, 4.6), V3(px, RUE, 4.6), t, 0, 1, "leo_colere", "grand_sourire", (t > 25.4) and {RightShoulder = {80, 0, 6}, RightElbow = {5, 0, 0}} or nil)
	if t > 26.8 then
		local h = m.RightHand.Position
		P.panneau("Copie", CFrame.lookAt(h + V3(0.6, 0.6, 0), h + V3(0.6, 0.6, 0) + V3(0, 0, 1)) * CFrame.Angles(0, math.pi, 0), V3(1.6, 2.1, 0.05), "Léo\n0/20", C(255, 255, 255), C(220, 30, 40))
	end
	return P.vue(V3(lerp(lx - 6, lx - 1, 0.5), -18.3, 15), V3(lx - 1.5, -19.6, 4)), 46
end)
-- 11. Essai n° 3 : l'hélicoptère
local function helico(t)
	local x = lerp(-60, 10, k01(t, T(11) - 0.2, 31.0))
	vehicule("Helico", V3(x, 4, 6), 0)
	return V3(x, 10, 6)
end
plan(T(11), function(t, k)
	P.lumiere("jour")
	local h = helico(t)
	return P.vue(V3(h.X + 18, -14, 40), h + V3(-4, -4, 0)), 55
end)
-- 12. La roquette, depuis le toit ; explosion ; papi, 104 ans, lance-roquettes
plan(T(12), function(t, k)
	P.lumiere("jour")
	local h = helico(t)
	local papi = V3(-46, TOIT, 22)
	if t < 31.0 then
		local depart = papi + V3(0, 4.6, -1)
		local r = k01(t, T(12), 31.0)
		local pos = depart:Lerp(h, r)
		P.bloc("Roquette", CFrame.lookAt(pos, h) * CFrame.Angles(math.pi / 2, 0, 0), V3(0.5, 2.2, 0.5), C(60, 70, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
		for i = 1, 4 do
			local q = depart:Lerp(h, math.max(0, r - i * 0.04))
			local b = P.bloc("Fumee" .. i, CFrame.new(q), V3(1.4, 1.4, 1.4), C(230, 230, 230), Enum.Material.SmoothPlastic, Enum.PartType.Ball); b.Transparency = 0.2 + i * 0.15
		end
		return P.vue(V3(h.X + 22, -6, 44), h:Lerp(papi, 0.4)), 60
	elseif t < 31.85 then
		local e = k01(t, 31.0, 31.8)
		for i = 1, 6 do
			local s = (3 + i) * (0.4 + e)
			local b = P.bloc("Explosion" .. i, CFrame.new(h + V3(math.sin(i) * 2 * e, math.cos(i * 2) * 2 * e, 0)), V3(s, s, s), (i % 2 == 0) and C(255, 170, 40) or C(255, 90, 30), Enum.Material.Neon, Enum.PartType.Ball)
			b.Transparency = e * 0.8
		end
		VEH.Helico:PivotTo(VEH.Helico:GetPivot() * CFrame.Angles(0, 0, math.rad(25 * e)))
		return P.vue(V3(h.X + 22, -6, 44), h), 50
	end
	local m = P.poser("Papi", racine(papi, 20), P.fusion(P.vie(t, 1, 0.4), {RightShoulder = {60, 0, 20}, RightElbow = {80, 0, 0}, LeftShoulder = {50, 0, -10}, LeftElbow = {40, 0, 0}}))
	local epaule = m.RightUpperArm.Position + V3(0, 0.8, 0)
	local r = P.racineDe("Papi")
	P.bloc("LanceRoquettes", CFrame.lookAt(epaule, epaule + r.LookVector) * CFrame.Angles(math.pi / 2, 0, 0), V3(0.7, 4.2, 0.7), C(70, 90, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	P.visage("Papi", "leo_colere", "grand_sourire", "moustache")
	return P.devant("Papi", lerp(7, 6, doux(k01(t, 31.85, T(13)))), 1.2, 0.4, 0), 44
end)
-- 13. « J'ai attendu ce jeu treize ans, petit. »
plan(T(13), function(t, k)
	P.lumiere("jour")
	local papi = V3(-46, TOIT, 22)
	local m = P.poser("Papi", racine(papi, 20), P.fusion(P.vie(t, 1, 0.4, "papi"), {RightShoulder = {60, 0, 20}, RightElbow = {80, 0, 0}, LeftShoulder = {50, 0, -10}, LeftElbow = {40, 0, 0}}))
	local epaule = m.RightUpperArm.Position + V3(0, 0.8, 0)
	local r = P.racineDe("Papi")
	P.bloc("LanceRoquettes", CFrame.lookAt(epaule, epaule + r.LookVector) * CFrame.Angles(math.pi / 2, 0, 0), V3(0.7, 4.2, 0.7), C(70, 90, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	P.parle("Papi", t, "mi_clos", "sourire", "moustache")
	return P.devant("Papi", lerp(4.8, 4.3, doux(k)), -1.0, 0.3, -0.1), 34
end)
-- 14-15. Essai n° 4 : déguisé en buisson ; le jardinier (le maire) le taille
local BUISSON = V3(-400, MAIRIE, 318)
local function buisson(t, taille)
	local pos = BUISSON + V3(lerp(-3, 1, k01(t, T(14), 39.6)), 0, 0)
	P.poser("Leo", racine(pos, 180), P.vie(t, 2, 0.3))
	local r = 2.6 * taille
	P.bloc("Buisson", CFrame.new(pos + V3(0, 1.9, 0)), V3(r * 2, r * 1.6, r * 2), C(60, 140, 60), Enum.Material.Grass, Enum.PartType.Ball)
	return pos
end
plan(T(14), function(t, k)
	P.lumiere("jour")
	local pos = buisson(t, 1)
	P.visage("Leo", "mi_clos", "neutre")
	return P.vue(pos + V3(lerp(1, 0, doux(k)), 4.6, lerp(12, 10, doux(k))), pos + V3(0, 3, 0)), 46
end)
plan(T(15), function(t, k)
	P.lumiere("jour")
	local taille = lerp(1, 0.45, doux(k01(t, 39.7, 41.4)))
	local pos = buisson(t, taille)
	P.visage("Leo", (taille < 0.8) and "surpris" or "mi_clos", (taille < 0.8) and "o" or "neutre")
	local cl = math.sin(t * 7) * 0.5 + 0.5
	local m = P.poser("Maire", racine(pos + V3(3.4, 0, 0.8), 70), P.fusion(P.vie(t, 7, 0.5), {RightShoulder = {70, 0, 10}, RightElbow = {20, 0, 0}, LeftShoulder = {70, 0, -10}, LeftElbow = {20, 0, 0}}))
	P.visage("Maire", "clos_rire", "grand_sourire")
	local h = (m.RightHand.Position + m.LeftHand.Position) / 2
	local r = P.racineDe("Maire")
	for i, s in ipairs({1, -1}) do
		P.bloc("Cisaille" .. i, CFrame.lookAt(h, h + r.LookVector) * CFrame.Angles(0, math.rad(s * 18 * cl), 0) * CFrame.new(0, 0, -1.2), V3(0.25, 0.12, 2.4), C(170, 170, 180), Enum.Material.Metal)
	end
	for i = 1, 8 do
		local ph = (t * 1.6 + i * 0.13) % 1
		local b = P.bloc("Feuille" .. i, CFrame.new(pos + V3(math.sin(i * 1.7) * (1.5 + ph * 3), 2 + ph * 3 - ph * ph * 4, math.cos(i * 2.3) * (1.5 + ph * 3))), V3(0.5, 0.5, 0.5), C(70, 160, 60), Enum.Material.Grass, Enum.PartType.Ball)
		b.Transparency = (t > 39.7) and 0 or 1
	end
	if t < 41.5 then return P.vue(pos + V3(1.6, 4.2, 10), pos + V3(1.4, 2.8, 0)), 46 end
	return P.devant("Maire", lerp(4.8, 4.3, doux(k01(t, 41.5, T(16)))), -0.6, 0.3, -0.1), 34
end)
-- 16. Essai n° 5 : le voisin le filme en direct
local LIVE = V3(14, RUE, 3)
plan(T(16), function(t, k)
	P.lumiere("jour")
	court("Leo", LIVE + V3(-4, 0, -4), LIVE + V3(4, 0, -4), t, T(16), T(17), "mi_clos", "neutre", nil)
	local m = P.poser("Jeune3", racine(LIVE + V3(0, 0, 3), 0), P.geste(P.vie(t, 3, 0.5), {"tient", 1}))
	local h = m.RightHand.Position
	P.bloc("Tel", CFrame.new(h + V3(0, 0.6, -0.3)), V3(0.7, 1.2, 0.1), NOIR)
	P.panneau("Live", CFrame.new(h + V3(0, 1.4, -0.3)) * CFrame.Angles(0, math.pi, 0), V3(1.3, 0.5, 0.05), "● LIVE", C(230, 30, 40), C(255, 255, 255))
	P.visage("Jeune3", "clos_rire", "grand_sourire")
	return P.vue(LIVE + V3(lerp(2, 0.5, doux(k)), 4.6, 10.5), LIVE + V3(0, 3, -2)), 50
end)
-- 17. Le tchat : « Le magasin de chaussures. Mais oui. »
plan(T(17), function(t, k)
	P.lumiere("jour")
	local base = V3(14, -60, 3)
	local lignes = {"💬 il va où là ?", "👠 « le magasin de chaussures »", "LE MAGASIN DE CHAUSSURES. MAIS OUI.", "mdrrrr 💀💀", "on te croit frère"}
	local n = math.clamp(math.floor((t - T(17)) / 0.5) + 1, 1, #lignes)
	local txt = table.concat(lignes, "\n", 1, n)
	P.bloc("TelGrand", CFrame.new(base + V3(0, 0, -0.1)), V3(6.4, 11, 0.3), NOIR)
	P.panneau("Tchat", CFrame.new(base) * CFrame.Angles(0, math.pi, 0), V3(6, 10.4, 0.05), "LIVE ● 2 340\n\n" .. txt, C(20, 20, 28), C(255, 255, 255), Enum.Font.GothamBold)
	return P.vue(base + V3(0, 0, lerp(13, 12, doux(k))), base), 50
end)
-- 18. Essai n° 6 : le truc le plus fou de tout GTA
plan(T(18), function(t, k)
	P.lumiere("jour")
	P.poser("Leo", racine(V3(24, RUE, 3), 180), P.vie(t, 2, 0.3))
	P.visage("Leo", "leo_colere", "neutre")
	return P.devant("Leo", lerp(6, 3.8, doux(k)), 0, 0.2, -0.1), lerp(40, 32, doux(k))
end)
-- 19. Il attend le bus ; personne ne le cherche
local ARRET = V3(30, RUE, -8)
plan(T(19), function(t, k)
	P.lumiere("jour")
	vehicule("ArretBus", ARRET, 90)
	P.poser("Leo", racine(ARRET + V3(-3.2, 0, 3), 180), P.vie(t, 2, 0.5))
	P.visage("Leo", P.cligne(t, 2) and "clos" or "mi_clos", "neutre")
	P.panneau("Horloge", CFrame.new(ARRET + V3(-6.5, 6.5, 0)) * CFrame.Angles(0, math.pi, 0), V3(3, 1.4, 0.1), (t < 51.9) and "12:00" or "12:20", NOIR, C(255, 210, 60))
	local px = lerp(70, -40, k01(t, 52.2, 54.4))
	vehicule("VoiturePolice", V3(px, RUE, 6), -90)
	return P.vue(ARRET + V3(lerp(-2, -4, doux(k)), 4.5, 17), ARRET + V3(-3, 3, 2)), 50
end)
-- 20. La porte rose brillait
plan(T(20), function(t, k)
	P.lumiere("soir"); porte_rose(0)
	P.poser("Leo", racine(PORTE + V3(0, 0, lerp(16, 11, k)), 0), P.marche(t, 18))
	P.visage("Leo", "coeur", "grand_sourire")
	return P.vue(PORTE + V3(lerp(1.5, 0.6, doux(k)), 4.6, lerp(24, 19, doux(k))), PORTE + V3(0, 5, 0)), 46
end)
-- 21. Le maire. Le prof. Papi. Même maman. (ils courent tous, un plan chacun)
local function coureur(nom, t, t0, visage, bouche, extra)
	local depart, arrivee = PORTE + V3(14, 0, 14), PORTE + V3(4, 0, 4)
	local m = court(nom, depart, arrivee, t, t0 - 0.5, t0 + 1.4, visage, bouche, extra)
	return P.devant(nom, 5.5, 0.8, 0.4, -0.2), 40
end
plan(T(21), function(t, k)
	P.lumiere("soir"); porte_rose(0)
	P.poser("Leo", racine(PORTE + V3(0, 0, 11), 160), P.vie(t, 2, 0.5)); P.visage("Leo", "surpris", "o")
	return P.devant("Leo", 4.6, -0.8, 0.3, -0.2), 36
end)
plan(58.15, function(t, k) P.lumiere("soir"); porte_rose(0); return coureur("Maire", t, 58.2, "leo_colere", "grand_sourire") end)
plan(59.0, function(t, k) P.lumiere("soir"); porte_rose(0); return coureur("Prof", t, 59.05, "leo_colere", "grand_sourire") end)
plan(59.3, function(t, k)
	P.lumiere("soir"); porte_rose(0)
	local m = court("Papi", PORTE + V3(14, 0, 14), PORTE + V3(4, 0, 4), t, 58.8, 60.7, "leo_colere", "grand_sourire", {RightShoulder = {25, 0, 8}, RightElbow = {20, 0, 0}})
	P.visage("Papi", "leo_colere", "grand_sourire", "moustache")
	local h = m.RightHand.Position
	P.bloc("Canne", CFrame.new(V3(h.X, (h.Y + RUE) / 2, h.Z)) * CFrame.Angles(0, 0, math.pi / 2), V3(h.Y - RUE, 0.22, 0.22), C(110, 70, 40), Enum.Material.Wood, Enum.PartType.Cylinder)
	return P.devant("Papi", 5.5, 0.8, 0.4, -0.2), 40
end)
plan(59.95, function(t, k) P.lumiere("soir"); porte_rose(0); return coureur("Mere", t, 60.0, "leo_colere", "colere_mi") end)
-- 22-23. Tous courent vers la même porte : ils font la course
local function course_generale(t, t0, t1)
	local noms = {"Maire", "Prof", "Papi", "Mere", "Leo"}
	for i, nom in ipairs(noms) do
		local depart = PORTE + V3(16 + i * 2.2, 0, 18 - i * 1.6)
		local arrivee = PORTE + V3(2 + i * 0.6, 0, 3 + (i % 2) * 1.5)
		local m = court(nom, depart, arrivee, t, t0, t1 + (nom == "Leo" and -0.4 or 0.3), "leo_colere", (nom == "Leo") and "colere" or "grand_sourire")
		if nom == "Papi" then P.visage("Papi", "leo_colere", "grand_sourire", "moustache") end
	end
end
plan(T(22), function(t, k)
	P.lumiere("soir"); porte_rose(0)
	course_generale(t, T(22) - 0.3, 64.6)
	return P.vue(PORTE + V3(lerp(26, 22, doux(k)), 7, lerp(26, 22, doux(k))), PORTE + V3(6, 3, 6)), 55
end)
plan(T(23), function(t, k)
	P.lumiere("soir"); porte_rose(0)
	course_generale(t, T(22) - 0.3, 64.6)
	local l = Kit.tete(P.Ac.Leo).Position
	return P.vue(l + V3(-3.6, 0.4, -4.2), l + V3(1.5, -0.6, 2)), 52
end)
-- 24. Il pousse la porte le premier
plan(T(24), function(t, k)
	P.lumiere("soir"); porte_rose(doux(k01(t, T(24) + 0.2, T(24) + 0.9)))
	P.poser("Leo", racine(PORTE + V3(0.6, 0, 2.2), 0), P.geste(P.vie(t, 2, 0.4), {"main_tendue", 1}))
	P.visage("Leo", "coeur", "grand_sourire")
	return P.vue(PORTE + V3(-4.5, 4.4, 8), PORTE + V3(0.2, 3.4, 0)), 44
end)
-- 25. Papi était déjà au premier rang
plan(T(25) - 0.2, function(t, k)
	salle_lumiere(); salle()
	local a = P.fusion(P.assis(), P.vie(t, 1, 0.3))
	a.Neck = {0, 160 * doux(k01(t, 66.6, 67.2)) * 0, 0}
	P.poser("Papi", racine(SALLE + V3(0, 1.25 - CUISSE, -3), 0), a)
	P.visage("Papi", "papi", "sourire", "moustache")
	return P.vue(SALLE + V3(lerp(1.5, 0.8, doux(k)), 4.2, lerp(9, 6.5, doux(k))), SALLE + V3(0, 3, -3)), 46
end)
-- 26. « Trop lent, petit. »
plan(T(26), function(t, k)
	salle_lumiere(); salle()
	local a = P.fusion(P.assis(), P.vie(t, 1, 0.3, "papi"))
	P.poser("Papi", racine(SALLE + V3(0, 1.25 - CUISSE, -3), 180), a)
	P.parle("Papi", t, "mi_clos", "sourire", "moustache")
	return P.devant("Papi", lerp(4.6, 4.1, doux(k)), 0.6, 0.6, -0.2), 34
end)
-- 27. « Bon. Encore un essai. » (Léo devant sa télé)
plan(T(27) - 0.25, function(t, k)
	P.lumiere("interieur"); chambre("LÉO"); tele("RATÉ", C(40, 40, 46), C(230, 40, 50))
	local m = P.poser("Leo", racine(LEO_SALON, 180), P.geste(P.vie(t, 2, 0.4), {"manette", 1}))
	manette(m)
	P.visage("Leo", "mi_clos", "neutre")
	return P.devant("Leo", lerp(4.8, 4.2, doux(k)), -0.4, 0.3, -0.3), 36
end)

function E.etat(t)
	local choisi, fin = PL[1], E.DUREE
	for i, p in ipairs(PL) do
		if t >= p[1] then choisi = p; fin = PL[i + 1] and PL[i + 1][1] or E.DUREE end
	end
	P.debutImage()
	local cf, fov = choisi[2](t, k01(t, choisi[1], fin))
	P.finImage(); P.finProps(); finVehicules()
	Kit.camera(cf, fov)
	return false
end
E.PLANS = PL
return E
