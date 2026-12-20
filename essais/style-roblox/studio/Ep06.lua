-- Épisode GTA 6 v3 (21/11/2026) : « Dans cette ville, tout le monde joue à GTA 6. Sauf moi. » (81 s).
-- Retours de Sacha appliqués : on voit les gens jouer (manettes), visages « jeu », papi « ancien militaire » en tenue,
-- le maire partout (radar, jardinier, chauffeur du bus), hélicoptère qui vole vraiment, « hush hush hush », fin en boucle.
-- Règles de propreté : 2,4 studs au moins entre deux personnages, caméras de gros plan à 4,6 studs au moins,
-- calées sur le corps ; P.verifier (aperçu) signale les caméras masquées par des cheveux.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.Ep06Donnees)
P.donnees(D)
local k01, doux, lerp, racine = P.k01, P.doux, P.lerp, P.racine
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
for _, c in ipairs({"Bloom", "DepthOfField"}) do
	if not L:FindFirstChild(c) then local e = Instance.new(c .. "Effect"); e.Name = c; e.Parent = L end
end
--- Visage qui parle, bouches du style « jeu » seulement (Kit.levres renverrait la bouche « mi » de la v5).
local function parle(nom, t, yeux, fermee, extra, ouverte, rond)
	local e = P.energie(P.VOIX[nom] or "narr", t)
	local b = fermee
	if e >= 0.4 then b = (math.floor(t * 9) % 3 == 2) and rond or ouverte elseif e >= 0.12 then b = rond end
	P.visage(nom, yeux, b, extra)
	return e
end
P.VOIX.PapiMilitaire = "papi"
P.CHEVEUX.Mere = 0.35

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
local TOIT = sol(-48, 27, 10)
local BANC = sol(-418, 5.5, -15)
local ASSIS_Y = -19.31
local PLACES = {{393, -7.6}, {419, -7.6}, {393, 7.4}, {419, 7.4}, {393, 22.4}, {407, 22.4}}

-- ---------------------------------------------------------------- lumière et mise au point
local function lum(nom)
	P.lumiere(nom)
	L.ShadowSoftness = 0.12
	L.Bloom.Intensity = 0.5; L.Bloom.Size = 18; L.Bloom.Threshold = 1.3
	if nom == "soir" then L.ColorCorrection.TintColor = C(238, 238, 255); L.ExposureCompensation += 0.2 end
	L.DepthOfField.Enabled = false
end
--- Gros plan : arrière-plan légèrement flou, mise au point sur le personnage.
local function flou(dist)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 3.5; d.FarIntensity = 0.28; d.NearIntensity = 0
end
local function devant(nom, dist, lat, haut, vise)
	flou(dist)
	return P.devant(nom, dist, lat, haut, vise)
end
local function tete(nom) return Kit.tete(P.Ac[nom]).Position end
local function pres(nom, decal, vise)
	local h = tete(nom)
	flou(decal.Magnitude)
	return P.vue(h + decal, h + (vise or V3(0, -0.4, 0)))
end

-- ---------------------------------------------------------------- véhicules
local VEH = workspace:WaitForChild("Vehicules")
local BASE = {}
for _, m in ipairs(VEH:GetChildren()) do
	local piv = m:GetPivot()
	local cf, size = m:GetBoundingBox()
	BASE[m.Name] = {rot = piv - piv.Position, dy = piv.Position.Y - (cf.Position.Y - size.Y / 2), size = size}
end
local vehUtilises = {}
local function vehicule(nom, pos, lacet, incl)
	local m = VEH[nom]; local b = BASE[nom]
	m:PivotTo(CFrame.new(pos + V3(0, b.dy, 0)) * CFrame.Angles(0, math.rad(lacet or 0), 0) * (incl or CFrame.new()) * b.rot)
	vehUtilises[nom] = true
	return m
end
local function finVehicules()
	for _, m in ipairs(VEH:GetChildren()) do
		if not vehUtilises[m.Name] and m:GetPivot().Position.Y > -500 then m:PivotTo(CFrame.new(0, -600, 0) * BASE[m.Name].rot) end
	end
	vehUtilises = {}
end

-- ---------------------------------------------------------------- décors et accessoires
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
	local p = P.panneau("TeleEcran", CFrame.new(O + V3(-6, 4.3, 12.75)), V3(6.1, 3.4, 0.1), texte, fond or C(30, 60, 120), encre or C(255, 255, 255))
	local l = p:FindFirstChild("Lueur") or Instance.new("PointLight", p)
	l.Name = "Lueur"; l.Color = fond or C(30, 60, 120); l.Brightness = 1.2; l.Range = 10
end
--- Manette bien visible : corps gris foncé, deux poignées, boutons de couleur ; « tape » = pouces qui s'agitent.
local function manette(m, nom, t)
	local a, b = m.RightHand.Position, m.LeftHand.Position
	local c = (a + b) / 2 + V3(0, 0.15 + math.sin(t * 7.5) * 0.04, 0)
	local r = P.racineDe(m.Name)
	local cf = CFrame.lookAt(c, c + r.LookVector) * CFrame.Angles(math.rad(-35), 0, 0)
	P.bloc((nom or "Manette") .. "Corps", cf, V3(1.5, 0.35, 0.75), C(45, 45, 52))
	P.bloc((nom or "Manette") .. "PoigneeG", cf * CFrame.new(-0.62, -0.05, 0.28), V3(0.42, 0.34, 0.6), C(45, 45, 52))
	P.bloc((nom or "Manette") .. "PoigneeD", cf * CFrame.new(0.62, -0.05, 0.28), V3(0.42, 0.34, 0.6), C(45, 45, 52))
	P.bloc((nom or "Manette") .. "BoutonA", cf * CFrame.new(0.42, 0.2, -0.05), V3(0.14, 0.1, 0.14), C(90, 200, 90), Enum.Material.Neon)
	P.bloc((nom or "Manette") .. "BoutonB", cf * CFrame.new(0.55, 0.2, -0.18), V3(0.14, 0.1, 0.14), C(230, 60, 60), Enum.Material.Neon)
end
local JOUE = {RightShoulder = {40, 0, 12}, RightElbow = {72, 0, 0}, LeftShoulder = {40, 0, -12}, LeftElbow = {72, 0, 0}}
--- Pose de joueur concentré (assis ou debout) : épaules en avant, pouces qui bougent (petite oscillation des coudes).
local function joueur(nom, cf, t, assis, graine, nomManette)
	local base = assis and P.assis() or {}
	local a = P.fusion(base, P.vie(t, graine or 1, 0.5), JOUE)
	a.RightElbow = {72 + math.sin(t * 7.3 + (graine or 0)) * 4, 0, 0}
	a.LeftElbow = {72 + math.sin(t * 6.1 + (graine or 0) + 1) * 4, 0, 0}
	a.Neck = {(a.Neck and a.Neck[1] or 0) - 10, a.Neck and a.Neck[2] or 0, 0}
	local m = P.poser(nom, cf, a)
	manette(m, nomManette, t)
	return m
end
local function affiche_rue(texte)
	local cf = CFrame.new(V3(31, -9, -11.6)) * CFrame.Angles(0, math.pi, 0)
	P.bloc("AfficheCadre", cf * CFrame.new(0, 0, 0.12), V3(15, 8, 0.2), NOIR)
	P.panneau("Affiche", cf, V3(14, 7, 0.1), texte, C(250, 60, 140), C(255, 255, 255))
end
local function court(nom, depart, arrivee, t, t0, t1, visage, bouche, extra, cadence)
	local k = k01(t, t0, t1)
	local pos = depart:Lerp(arrivee, k)
	local d = arrivee - depart
	local lacet = math.deg(math.atan2(-d.X, -d.Z))
	local m = P.poser(nom, racine(pos, lacet), P.fusion(P.marche(t * (cadence or 1.7), 42), extra or {}))
	P.visage(nom, visage or "jeu_colere", bouche or "jeu_grimace")
	return m
end
local function lance_roquettes(m)
	local epaule = m.RightUpperArm.Position + V3(0, 0.8, 0)
	local r = P.racineDe(m.Name)
	P.bloc("LanceRoquettes", CFrame.lookAt(epaule, epaule + r.LookVector) * CFrame.Angles(0, math.pi / 2, 0), V3(4.4, 0.75, 0.75), C(70, 90, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
end
local EPAULE = {RightShoulder = {60, 0, 20}, RightElbow = {80, 0, 0}, LeftShoulder = {50, 0, -10}, LeftElbow = {40, 0, 0}}

-- porte rose et salle
local PORTE = V3(-62, RUE, -11.6)
local function porte_rose(ouverture)
	P.bloc("PorteRose", CFrame.new(PORTE + V3(0, 3.2, 0.15)) * CFrame.Angles(0, math.rad(-80 * (ouverture or 0)), 0), V3(3.4, 6.4, 0.3), C(255, 120, 200), Enum.Material.Neon)
	P.bloc("CadreRose", CFrame.new(PORTE + V3(0, 3.3, 0.02)), V3(4.4, 7, 0.1), C(60, 20, 50))
	local e = P.panneau("EnseigneTalon", CFrame.new(PORTE + V3(0, 9.2, 0.25)) * CFrame.Angles(0, math.pi, 0), V3(5, 3.4, 0.2), "👠", C(40, 10, 40), ROSE)
	P.bloc("NeonG", CFrame.new(PORTE + V3(-2.6, 3.4, 0.3)), V3(0.25, 7.2, 0.25), ROSE, Enum.Material.Neon)
	P.bloc("NeonD", CFrame.new(PORTE + V3(2.6, 3.4, 0.3)), V3(0.25, 7.2, 0.25), ROSE, Enum.Material.Neon)
	local l = e:FindFirstChild("Lumiere") or Instance.new("PointLight", e)
	l.Name = "Lumiere"; l.Color = ROSE; l.Brightness = 0.5; l.Range = 8
end
local SALLE = V3(1200, -20, 0)
local function salle()
	P.bloc("SalleSol", CFrame.new(SALLE + V3(0, -0.5, 0)), V3(30, 1, 30), C(58, 40, 52))
	P.bloc("SalleFond", CFrame.new(SALLE + V3(0, 7, -12)), V3(30, 14, 1), C(88, 38, 62))
	P.bloc("SalleRideau", CFrame.new(SALLE + V3(0, 5, -11.3)), V3(14, 10, 0.4), C(200, 30, 90), Enum.Material.Fabric)
	P.bloc("SalleEntree", CFrame.new(SALLE + V3(0, 7, 12)), V3(30, 14, 1), C(60, 18, 60))
	for i = 1, 3 do P.bloc("SalleNeon" .. i, CFrame.new(SALLE + V3(-9 + (i - 1) * 9, 11, -11.4)), V3(5, 0.3, 0.3), ROSE, Enum.Material.Neon) end
	for r = 0, 2 do
		for c = -2, 2 do
			if not (r == 0 and c == 0) then
				local p = SALLE + V3(c * 3, 0, -3 + r * 3.4)
				P.bloc("Chaise" .. r .. c, CFrame.new(p + V3(0, 1.1, 0)), V3(1.8, 0.3, 1.8), C(92, 60, 110))
				P.bloc("ChaiseDos" .. r .. c, CFrame.new(p + V3(0, 2.2, 0.85)), V3(1.8, 2.2, 0.2), C(92, 60, 110))
			end
		end
	end
	P.bloc("ChaisePapi", CFrame.new(SALLE + V3(0, 1.1, -3)), V3(1.8, 0.3, 1.8), C(92, 60, 110))
	P.bloc("ChaisePapiDos", CFrame.new(SALLE + V3(0, 2.2, -2.15)), V3(1.8, 2.2, 0.2), C(92, 60, 110))
	local lp = P.bloc("SalleLampe", CFrame.new(SALLE + V3(0, 12, -2)), V3(0.5, 0.5, 0.5), ROSE, Enum.Material.Neon)
	local l = lp:FindFirstChild("L") or Instance.new("PointLight", lp)
	l.Name = "L"; l.Color = C(255, 228, 236); l.Brightness = 0.7; l.Range = 40
	local lf = P.bloc("SalleFace", CFrame.new(SALLE + V3(0, 9, 6)), V3(0.3, 0.3, 0.3), C(255, 255, 255), Enum.Material.Neon)
	local l2 = lf:FindFirstChild("L") or Instance.new("PointLight", lf)
	l2.Name = "L"; l2.Color = C(255, 245, 235); l2.Brightness = 0.5; l2.Range = 30
end
local function salle_lumiere()
	lum("interieur"); L.ColorCorrection.TintColor = C(255, 238, 246); L.ExposureCompensation = -0.3
end
local PAPI_SALLE = SALLE + V3(0, 1.25 - CUISSE, -3)

-- ---------------------------------------------------------------- plans
local PL = {}
local function plan(debut, fn) PL[#PL + 1] = {debut, fn} end
local LEO_SALON = O + V3(-6, 0, 6.5)

-- 1. Tout le monde joue à GTA 6, sauf moi : Léo seul dans la rue vide
plan(0, function(t, k)
	lum("jour"); affiche_rue("GTA 6\nDISPONIBLE")
	P.poser("Leo", racine(V3(24, RUE, 3), 180), P.vie(t, 2, 0.6))
	P.visage("Leo", P.cligne(t, 2) and "jeu_clos" or "jeu_blase", "jeu_ligne")
	local a = doux(k)
	return P.vue(V3(lerp(26, 25, a), lerp(-12, -17, a), lerp(26, 14, a)), V3(lerp(27, 25, a), lerp(-14, -18.6, a), -4)), 55
end)
-- 2. Personne n'est allé travailler : le boulanger joue sur le banc, devant sa boutique fermée
plan(T(2), function(t, k)
	lum("jour")
	P.panneau("Ferme", CFrame.new(V3(-414.0, -19.8, 6.8)) * CFrame.Angles(0, math.pi, 0), V3(2.4, 1.5, 0.1), "FERMÉ\n(GTA 6)", C(255, 255, 255), C(220, 30, 40))
	joueur("Boulanger", racine(V3(-418, BANC - CUISSE + 0.05, 5.6), 180), t, true, 3)
	P.visage("Boulanger", "jeu", "jeu_ligne")
	return pres("Boulanger", V3(lerp(3.4, 3.0, doux(k)), 1.6, lerp(7.6, 6.8, doux(k))), V3(0.8, -1.3, 0)), 46
end)
-- 3. Le maire marie deux personnes, manette à la main
local function mariage(t)
	P.poser("Rose", racine(V3(-401.4, MAIRIE, 309.8), 0), P.vie(t, 3, 0.4)); P.visage("Rose", "jeu_blase", "jeu_ligne")
	P.poser("Jeune6", racine(V3(-398.4, MAIRIE, 309.8), 0), P.vie(t, 6, 0.4)); P.visage("Jeune6", "jeu_blase", "jeu_moue")
	P.bloc("Voile", CFrame.new(V3(-401.4, MAIRIE + 4.9, 310.35)), V3(1.9, 1.4, 0.15), C(255, 255, 255), Enum.Material.Fabric).Transparency = 0.25
	joueur("Maire", racine(V3(-400, MAIRIE, 302.6), 180), t, false, 7)
	P.visage("Maire", "jeu", "jeu_ligne")
end
plan(T(3), function(t, k)
	lum("jour"); mariage(t)
	return P.vue(V3(lerp(-395, -396, doux(k)), -15.4, lerp(317, 316, doux(k))), V3(-400, -19.8, 304.5)), 50
end)
plan(5.9, function(t, k)
	lum("jour"); mariage(t)
	return pres("Maire", V3(lerp(3.2, 2.8, doux(k)), 0.9, 3.6), V3(0, -1.1, 0)), 40
end)
-- 4. Le prof a mis toute la classe en pause
plan(T(4), function(t, k)
	lum("interieur"); L.ExposureCompensation = -0.45
	for i, p in ipairs(PLACES) do
		local a = P.assis()
		if i == 2 then a.RightShoulder = {0, 0, 120} end      -- figé en levant la main
		if i == 4 then a.Neck = {-20, 30, 0} end               -- figé en éternuant
		P.poser("Jeune" .. i, racine(V3(p[1], ASSIS_Y, p[2] + 2.5), 0), a)
		P.visage("Jeune" .. i, (i == 4) and "jeu_clos" or "jeu_surpris", (i == 4) and "jeu_o" or "jeu_ligne")
	end
	P.panneau("Pause", CFrame.new(V3(406, -11.2, 2)), V3(7, 2.4, 0.1), "⏸ PAUSE", C(20, 20, 26), C(255, 255, 255))
	joueur("Prof", racine(V3(414, CLASSE_SOL, -14), -17), t, false, 4)
	P.visage("Prof", "jeu", "jeu_sourire")
	return P.vue(V3(lerp(418.5, 417.5, doux(k)), -14.6, lerp(-25, -26.5, doux(k))), V3(408, -17.2, 4)), 58
end)
-- 5. Même papi, 104 ans : trois manettes cassées
plan(T(5), function(t, k)
	lum("interieur"); chambre("PAPI"); fauteuil(); tele("GTA 6", C(250, 60, 140))
	for i = 1, 3 do
		local p = PAPI + V3(-2 + i * 1.2, -PAPI.Y + O.Y + 0.18, 3.2 + (i % 2) * 0.5)
		P.bloc("Cassee" .. i, CFrame.new(p) * CFrame.Angles(0, i * 0.9, math.rad(10 * i)), V3(1.3, 0.3, 0.6), C(45, 45, 52))
		P.bloc("CasseeMorceau" .. i, CFrame.new(p + V3(0.8, 0, 0.3)) * CFrame.Angles(0, i, 0), V3(0.45, 0.3, 0.5), C(45, 45, 52))
	end
	joueur("Papi", racine(PAPI, 180), t, true, 1)
	P.visage("Papi", "jeu_colere", "jeu_grimace", "moustache_jeu")
	if t < 9.6 then return devant("Papi", lerp(7, 6.2, doux(k01(t, T(5), 9.6))), 1.6, 0.5, -0.8), 42 end
	L.DepthOfField.Enabled = false
	return P.vue(PAPI + V3(lerp(2.6, 2.0, doux(k01(t, 9.6, T(6)))), 4.6, 8.6), PAPI + V3(0, 1.4, 1.2)), 50
end)
-- 6. Eux, ils jouent pour les missions
plan(T(6), function(t, k)
	lum("interieur"); chambre("PAPI"); fauteuil(); tele("MISSION :\nBRAQUAGE ★★★", C(40, 120, 70))
	joueur("Papi", racine(PAPI, 180), t, true, 1)
	P.visage("Papi", "jeu", "jeu_ligne", "moustache_jeu")
	return P.epaule("Papi", O + V3(-6, 4.3, 12.8), lerp(3.4, 2.8, doux(k)), 1.6, 2.4), 50
end)
-- 7. Moi, je joue pour une seule icône sur la carte : le talon rose
plan(T(7), function(t, k)
	lum("interieur"); chambre("LÉO"); tele("", C(70, 140, 90))
	local tt = 13.81
	local pulse = 1 + 0.15 * math.sin((t - tt) * 8) * k01(t, tt, tt + 0.3)
	P.panneau("IconeTalon", CFrame.new(O + V3(-6.6, 4.4, 12.6)), V3(1.3 * pulse, 1.3 * pulse, 0.05), "👠", C(255, 230, 245), ROSE)
	for i = 1, 3 do P.bloc("Route" .. i, CFrame.new(O + V3(-8.4 + i * 1.2, 4.3, 12.68)) * CFrame.Angles(0, 0, math.rad(i * 37)), V3(0.15, 3.2, 0.02), C(240, 240, 230)) end
	joueur("Leo", racine(LEO_SALON, 180), t, false, 2)
	P.visage("Leo", "jeu", "jeu_sourire")
	if t < tt then return P.epaule("Leo", O + V3(-6, 4.3, 12.8), lerp(4.6, 4.0, doux(k01(t, T(7), tt))), 2.0, 1.2), 48 end
	return P.vue(O + V3(-6.4, 4.4, lerp(9.5, 10.8, doux(k01(t, tt, T(9))))), O + V3(-6.5, 4.4, 12.7)), 40
end)
-- 8. Maman : « C'est quoi, ça ? »
plan(T(9) - 0.3, function(t, k)
	lum("interieur"); chambre("LÉO"); tele("👠", C(70, 140, 90), ROSE)
	joueur("Leo", racine(LEO_SALON, 180), t, false, 2)
	P.visage("Leo", "jeu_surpris", "jeu_o")
	P.poser("Mere", racine(LEO_SALON + V3(2.6, 0, -2.8), 160), P.vie(t, 5, 0.5, "mere"))
	parle("Mere", t, "jeu_blase", "jeu_ligne", nil, "jeu_ouverte", "jeu_o")
	return pres("Mere", V3(lerp(2.0, 1.8, doux(k)), 0.4, lerp(4.4, 4.0, doux(k))), V3(0, -0.3, 0)), 42
end)
-- 9. « Le magasin de chaussures, maman. »
plan(T(10) - 0.2, function(t, k)
	lum("interieur"); chambre("LÉO"); tele("👠", C(70, 140, 90), ROSE)
	joueur("Leo", racine(LEO_SALON, 180), t, false, 2)
	P.visage("Leo", "jeu_joie", "jeu_sourire")
	return devant("Leo", lerp(5.2, 4.7, doux(k)), 0.4, 0.3, -0.4), 36
end)
-- 10. Essai n° 1 : la voiture
plan(T(11), function(t, k)
	lum("jour")
	local x = lerp(-30, 30, doux(k01(t, T(11) + 0.7, T(12) + 0.6)))
	vehicule("VoitureSport", V3(x, RUE, 4), -90)
	if t < T(11) + 0.7 then
		P.poser("Leo", racine(V3(-30, RUE, -1.2), 180), P.vie(t, 2, 0.5)); P.visage("Leo", "jeu", "jeu_sourire")
	end
	return P.vue(V3(lerp(-22, -18, doux(k)), -17.8, 19), V3(lerp(-28, -14, doux(k)), -20, 3)), 50
end)
-- 11-12. Flashé ; le radar, c'était le maire caché dans une poubelle
local function poubelle(flash)
	P.bloc("Poubelle", CFrame.new(V3(8, RUE + 1.7, -4)) * CFrame.Angles(0, 0, math.pi / 2), V3(3.4, 3.2, 3.2), C(40, 120, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	P.bloc("PoubelleBord", CFrame.new(V3(8, RUE + 3.45, -4)) * CFrame.Angles(0, 0, math.pi / 2), V3(0.25, 3.5, 3.5), C(30, 100, 50), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	P.poser("Maire", racine(V3(8, RUE - 0.9, -4), 160), {})
	P.bloc("Radar", CFrame.new(V3(6.1, RUE + 3.6, -2.9)), V3(1.2, 0.8, 0.9), C(90, 90, 96))
	P.bloc("RadarFlash", CFrame.new(V3(6.1, RUE + 3.6, -2.4)), V3(0.7, 0.5, 0.1), flash and C(255, 255, 255) or C(30, 30, 30), flash and Enum.Material.Neon or Enum.Material.SmoothPlastic)
end
plan(T(12), function(t, k)
	lum("jour")
	local x = lerp(-10, 24, doux(k01(t, T(12) - 0.3, T(12) + 1.5)))
	vehicule("VoitureSport", V3(x, RUE, 4), -90)
	poubelle(t > 20.6 and t < 20.85)
	P.visage("Maire", "jeu_blase", "jeu_sourire")
	return P.vue(V3(2, -18.8, 14), V3(8, -20, -1)), 50
end)
plan(T(13), function(t, k)
	lum("jour"); poubelle(false)
	P.visage("Maire", (t > 23.6) and "jeu_joie" or "jeu_blase", "jeu_sourire")
	if t < 24.3 then
		flou(4.6)
		return P.vue(V3(lerp(8.9, 8.6, doux(k01(t, T(13), 24.3))), -18.9, lerp(1.0, 0.6, doux(k01(t, T(13), 24.3)))), V3(8.1, -19.3, -4)), 36
	end
	return P.vue(V3(lerp(9.5, 10.5, doux(k01(t, 24.3, T(15)))), -18.6, lerp(5.5, 8, doux(k01(t, 24.3, T(15))))), V3(8, -20.6, -4)), 46
end)
-- 13-14. Essai n° 2 : il court ; le prof le rattrape pour lui rendre sa copie (zéro)
plan(T(15), function(t, k)
	lum("jour")
	local x = lerp(-24, -8, k01(t, T(15), T(16)))
	court("Leo", V3(x - 1, RUE, 4), V3(x, RUE, 4), t, 0, 1, "jeu", "jeu_grimace")
	return P.vue(V3(x - 2, -18.3, 16), V3(x, -19.6, 4)), 44
end)
plan(T(16), function(t, k)
	lum("jour")
	local attrape = 28.0
	local lx = (t < attrape) and lerp(-8, 2, k01(t, T(16), attrape)) or 2
	local px = (t < attrape) and lerp(-18, -0.4, k01(t, T(16), attrape)) or -0.4
	if t < attrape then
		court("Leo", V3(lx - 1, RUE, 4), V3(lx, RUE, 4), t, 0, 1, "jeu", "jeu_grimace")
		court("Prof", V3(px - 1, RUE, 4.6), V3(px, RUE, 4.6), t, 0, 1, "jeu_colere", "jeu_ouverte", nil, 2.1)
	else
		P.poser("Leo", racine(V3(2, RUE, 4), 120), P.vie(t, 2, 0.4)); P.visage("Leo", "jeu_surpris", "jeu_o")
		local m = P.poser("Prof", racine(V3(-0.4, RUE, 4.6), -120), P.geste(P.vie(t, 4, 0.4), {"main_tendue", doux(k01(t, 28.6, 29.0))}))
		P.visage("Prof", "jeu_joie", "jeu_sourire")
		if t > 28.7 then
			local h = m.RightHand.Position
			P.panneau("Copie", CFrame.lookAt(h + V3(0.4, 0.95, 0.3), V3(0.2, -18.7, 12)), V3(1.6, 2.1, 0.05), "Léo\n0/20", C(255, 255, 255), C(220, 30, 40))
		end
	end
	if t < 29.85 then return P.vue(V3(lerp(lx - 4, 0.8, k01(t, attrape, attrape + 0.5)), -18.2, 17), V3(lerp(lx - 1, 0.8, k01(t, attrape, attrape + 0.5)), -19.6, 4.3)), 44 end
	flou(7.5)
	return P.vue(V3(0.2, -18.7, 12), V3(1.2, -19.1, 4.4)), 44
end)
-- 15-16. Essai n° 3 : l'hélicoptère vole en courbe, penche, pales qui tournent ; roquette ; explosion
local HELI_FIN = 34.45
local function heli_pos(t)
	local u = k01(t, T(19) - 0.3, HELI_FIN)
	local x = lerp(-78, 6, u)
	local z = 6 + math.sin(u * math.pi) * 16
	local y = 6 + math.sin(u * math.pi * 0.5) * 4
	local dx = 84; local dz = math.cos(u * math.pi) * 16 * math.pi
	local cap = math.deg(math.atan2(-dx, -dz))
	local roulis = math.clamp(-math.sin(u * math.pi) * 22, -25, 25)
	return V3(x, y, z), cap, roulis
end
local function helico(t, chute)
	local pos, cap, roulis = heli_pos(math.min(t, HELI_FIN))
	local incl = CFrame.Angles(math.rad(-8), 0, math.rad(roulis))
	if chute and chute > 0 then
		pos = pos + V3(chute * 6, -chute * chute * 22, 0)
		incl = incl * CFrame.Angles(0, chute * 7, math.rad(chute * 40))
	end
	local m = vehicule("Helico", pos, cap + 90, incl)
	local rot = m:FindFirstChild("Rotor1", true)
	if rot then
		local c = rot.Position + V3(0, 0.9, 0)
		for i = 0, 1 do
			P.bloc("Pale" .. i, CFrame.new(c) * CFrame.Angles(0, t * 26 + i * math.pi / 2, 0), V3(22, 0.15, 0.9), C(25, 25, 28))
		end
	end
	return pos
end
plan(T(19), function(t, k)
	lum("jour")
	local h = helico(t)
	return P.vue(h + V3(-14, -6, 26), h + V3(2, 0, 0)), 52
end)
local PAPI_TOIT = V3(-46, TOIT, 22)
plan(T(20), function(t, k)
	lum("jour")
	if t < HELI_FIN then
		local h = helico(t)
		local depart = PAPI_TOIT + V3(0, 4.6, -1)
		local r = k01(t, T(20), HELI_FIN)
		local pos = depart:Lerp(h, r)
		P.bloc("Roquette", CFrame.lookAt(pos, h) * CFrame.Angles(0, math.pi / 2, 0), V3(2.2, 0.5, 0.5), C(60, 70, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
		P.bloc("RoquetteFeu", CFrame.lookAt(pos, h) * CFrame.new(0, 0, 1.3), V3(0.6, 0.6, 0.6), C(255, 160, 40), Enum.Material.Neon, Enum.PartType.Ball)
		for i = 1, 6 do
			local q = depart:Lerp(h, math.max(0, r - i * 0.035))
			local b = P.bloc("Fumee" .. i, CFrame.new(q), V3(1.2 + i * 0.25, 1.2 + i * 0.25, 1.2 + i * 0.25), C(235, 235, 235), Enum.Material.SmoothPlastic, Enum.PartType.Ball); b.Transparency = 0.15 + i * 0.12
		end
		return P.vue(h + V3(10, 8, 34), h:Lerp(pos, 0.35)), 60
	end
	local e = k01(t, HELI_FIN, HELI_FIN + 0.9)
	local h = helico(t, e)
	for i = 1, 8 do
		local s = (3 + i) * (0.4 + e * 1.2)
		local b = P.bloc("Explosion" .. i, CFrame.new(h + V3(math.sin(i) * 3 * e, math.cos(i * 2) * 3 * e, math.cos(i) * 2 * e)), V3(s, s, s), (i % 3 == 0) and C(255, 220, 80) or ((i % 2 == 0) and C(255, 150, 40) or C(255, 80, 30)), Enum.Material.Neon, Enum.PartType.Ball)
		b.Transparency = e * 0.85
	end
	for i = 1, 6 do
		local a = i * 1.05
		P.bloc("Debris" .. i, CFrame.new(h + V3(math.cos(a) * 14 * e, 6 * e - 18 * e * e + i * 0.3, math.sin(a) * 14 * e)) * CFrame.Angles(e * 8 + i, e * 6, i), V3(1.2, 0.3, 0.8), C(30, 30, 34))
	end
	return P.vue(h + V3(10, 10, 38), h), 58
end)
-- 17-18. Papi, 104 ans, ancien militaire (en tenue), lance-roquettes fumant
plan(T(21), function(t, k)
	lum("jour")
	local m = P.poser("PapiMilitaire", racine(PAPI_TOIT, 20), P.fusion(P.vie(t, 1, 0.4), EPAULE))
	lance_roquettes(m)
	local f = P.bloc("FumeeTube", CFrame.new(m.RightUpperArm.Position - P.racineDe("PapiMilitaire").LookVector * (2.8 + k) + V3(0, 0.9 + k, 0)), V3(1 + k, 1 + k, 1 + k), C(220, 220, 220), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	f.Transparency = 0.3 + k * 0.6
	P.visage("PapiMilitaire", "jeu_colere", "jeu_sourire", "moustache_jeu")
	flou(lerp(7.5, 6.2, doux(k)))
	return pres("PapiMilitaire", V3(lerp(-5.4, -4.8, doux(k)), 0.8, lerp(-1.4, -1.1, doux(k))), V3(0, -0.6, 0)), 44
end)
plan(T(22), function(t, k)
	lum("jour")
	local m = P.poser("PapiMilitaire", racine(PAPI_TOIT, 20), P.fusion(P.vie(t, 1, 0.4, "papi"), EPAULE))
	lance_roquettes(m)
	parle("PapiMilitaire", t, "jeu", "jeu_sourire", "moustache_jeu", "jeu_ouverte", "jeu_o")
	return devant("PapiMilitaire", lerp(5.2, 4.7, doux(k)), -1.0, 0.3, -0.1), 34
end)
-- 19-21. Essai n° 4 : déguisé en buisson ; le jardinier (le maire) le taille
local BUISSON = V3(-381, MAIRIE, 316)
local function buisson(t, taille)
	local pos = BUISSON + V3(lerp(-3, 1, k01(t, T(23), 42.6)), 0, 0)
	P.poser("Leo", racine(pos, 180), P.vie(t, 2, 0.3))
	local r = 2.6 * taille
	P.bloc("Buisson", CFrame.new(pos + V3(0, 2.2, 0)), V3(r * 2, r * 1.7, r * 2), C(60, 140, 60), Enum.Material.Grass, Enum.PartType.Ball)
	return pos
end
plan(T(23), function(t, k)
	lum("jour")
	local pos = buisson(t, 1)
	P.visage("Leo", "jeu_blase", "jeu_ligne")
	return P.vue(pos + V3(lerp(1, 0, doux(k)), 4.6, lerp(12, 10, doux(k))), pos + V3(0, 3, 0)), 46
end)
local function jardinier(t, pos)
	local m = P.poser("Maire", racine(pos + V3(3.4, 0, 0.6), 120), P.fusion(P.vie(t, 7, 0.5), {RightShoulder = {70, 0, 10}, RightElbow = {20, 0, 0}, LeftShoulder = {70, 0, -10}, LeftElbow = {20, 0, 0}}))
	local h = (m.RightHand.Position + m.LeftHand.Position) / 2
	local r = P.racineDe("Maire")
	local cl = math.sin(t * 7) * 0.5 + 0.5
	for i, s in ipairs({1, -1}) do
		P.bloc("Cisaille" .. i, CFrame.lookAt(h, h + r.LookVector) * CFrame.Angles(0, math.rad(s * 18 * cl), 0) * CFrame.new(0, 0, -1.2), V3(0.25, 0.12, 2.4), C(170, 170, 180), Enum.Material.Metal)
	end
	return m
end
plan(T(24), function(t, k)
	lum("jour")
	local taille = lerp(1, 0.45, doux(k01(t, 42.3, 43.4)))
	local pos = buisson(t, taille)
	P.visage("Leo", (taille < 0.8) and "jeu_surpris" or "jeu_blase", (taille < 0.8) and "jeu_o" or "jeu_ligne")
	jardinier(t, pos)
	P.visage("Maire", "jeu_joie", "jeu_ouverte")
	for i = 1, 10 do
		local ph = (t * 1.6 + i * 0.11) % 1
		local b = P.bloc("Feuille" .. i, CFrame.new(pos + V3(math.sin(i * 1.7) * (1.5 + ph * 3), 2 + ph * 3 - ph * ph * 4, math.cos(i * 2.3) * (1.5 + ph * 3))), V3(0.5, 0.5, 0.5), C(70, 160, 60), Enum.Material.Grass, Enum.PartType.Ball)
		b.Transparency = (t > 42.3) and 0 or 1
	end
	return P.vue(pos + V3(1.8, 4.2, 11), pos + V3(1.6, 2.8, 0)), 46
end)
plan(T(25), function(t, k)
	lum("jour")
	local pos = buisson(t, 0.45)
	P.visage("Leo", "jeu_surpris", "jeu_o")
	jardinier(t, pos)
	P.visage("Maire", "jeu_joie", "jeu_sourire")
	return pres("Maire", V3(lerp(-2.6, -2.2, doux(k)), 0.4, lerp(4.6, 4.0, doux(k))), V3(0, -0.5, 0)), 40
end)
-- 22-23. Essai n° 5 : le voisin filme en direct ; le tchat
local LIVE = V3(14, RUE, 3)
plan(T(26), function(t, k)
	lum("jour")
	court("Leo", LIVE + V3(-5, 0, -4), LIVE + V3(4, 0, -4), t, T(26), T(27), "jeu_blase", "jeu_ligne", nil, 1.2)
	local m = P.poser("Jeune3", racine(LIVE + V3(0, 0, 3), 0), P.geste(P.vie(t, 3, 0.5), {"tient", 1}))
	local h = m.RightHand.Position
	P.bloc("Tel", CFrame.new(h + V3(0, 0.6, -0.3)), V3(0.7, 1.2, 0.1), NOIR)
	P.panneau("Live", CFrame.new(h + V3(0, 1.4, -0.3)), V3(1.3, 0.5, 0.05), "● LIVE", C(230, 30, 40), C(255, 255, 255))
	P.visage("Jeune3", "jeu_joie", "jeu_ouverte")
	return P.vue(LIVE + V3(lerp(2.8, 2.2, doux(k)), 4.2, -10), LIVE + V3(0, 3.2, 2)), 50
end)
plan(T(27), function(t, k)
	lum("jour")
	local base = V3(14, 120, 3)
	local lignes = {"💬 il va où là ?", "👠 « le magasin de chaussures »", "LE MAGASIN DE CHAUSSURES. MAIS OUI.", "mdrrrr 💀💀", "on te croit frère"}
	local n = math.clamp(math.floor((t - T(27)) / 0.55) + 1, 1, #lignes)
	P.bloc("TelGrand", CFrame.new(base + V3(0, 0, -0.4)), V3(6.4, 11, 0.3), NOIR)
	P.panneau("Tchat", CFrame.new(base) * CFrame.Angles(0, math.pi, 0), V3(6, 10.4, 0.05), "LIVE ● 2 340\n\n" .. table.concat(lignes, "\n", 1, n), C(20, 20, 28), C(255, 255, 255), Enum.Font.GothamBold)
	return P.vue(base + V3(0, 0, lerp(13, 12, doux(k))), base), 50
end)
-- 24. Essai n° 6 : le truc le plus fou de tout GTA
local ARRET = V3(30, RUE, -8)
local BUS_SIEGE = 3.2
plan(T(29), function(t, k)
	lum("jour")
	vehicule("ArretBus", ARRET, 90)
	P.poser("Leo", racine(ARRET + V3(-3.2, 0, 3), 180), P.vie(t, 2, 0.3))
	P.visage("Leo", "jeu", "jeu_sourire")
	return devant("Leo", lerp(7, 4.8, doux(k)), 0, 0.3, -0.1), lerp(42, 34, doux(k))
end)
-- 25. J'ai attendu le bus
plan(T(30), function(t, k)
	lum("jour")
	vehicule("ArretBus", ARRET, 90)
	P.poser("Leo", racine(ARRET + V3(-3.2, 0, 3), 180), P.vie(t, 2, 0.5))
	P.visage("Leo", P.cligne(t, 2) and "jeu_clos" or "jeu_blase", "jeu_ligne")
	P.panneau("Horloge", CFrame.new(ARRET + V3(-0.5, 7.2, 1.2)) * CFrame.Angles(0, math.pi, 0), V3(3, 1.4, 0.1), (t < 54.4) and "12:00" or "12:20", NOIR, C(255, 210, 60))
	return P.vue(ARRET + V3(lerp(-2, -4, doux(k)), 4.5, 17), ARRET + V3(-3, 3, 2)), 50
end)
-- 26. Le bus passe sans s'arrêter : le chauffeur, c'était le maire
plan(T(31), function(t, k)
	lum("jour")
	vehicule("ArretBus", ARRET, 90)
	P.poser("Leo", racine(ARRET + V3(-3.2, 0, 3), 180), P.geste(P.vie(t, 2, 0.5), {"salut", doux(k01(t, 55.2, 55.6))}))
	P.visage("Leo", "jeu_surpris", "jeu_o")
	local bx = lerp(75, -45, k01(t, T(31), T(32)))
	local bus = vehicule("Bus", V3(bx, RUE, 6), 90)
	local cf, size = bus:GetBoundingBox()
	-- le maire au volant, à l'avant gauche du bus (vers +X), tourné dans le sens de la marche
	local avant = cf.Position - V3(size.Z / 2 - 4.5, 0, 0)
	P.poser("Maire", racine(V3(avant.X + 2.0, RUE + BUS_SIEGE, 6 + 2.4), 90), P.fusion(P.assis(), {RightShoulder = {70, 0, 0}, LeftShoulder = {70, 0, 0}}))
	P.visage("Maire", "jeu_blase", "jeu_ligne")
	if t > 56.1 and t < 57.55 then return pres("Maire", V3(-3.4, 0.5, 2.2), V3(0, -0.3, 0)), 44 end
	return P.vue(ARRET + V3(-3, 5, 32), V3(lerp(ARRET.X + 8, ARRET.X - 8, k), RUE + 4.5, 4)), 52
end)
-- 27. La porte rose brillait
plan(T(32), function(t, k)
	lum("soir"); porte_rose(0)
	P.poser("Leo", racine(PORTE + V3(0, 0, lerp(16, 11, k)), 0), P.marche(t, 18))
	P.visage("Leo", "jeu_joie", "jeu_sourire")
	return P.vue(PORTE + V3(lerp(1.5, 0.6, doux(k)), 4.6, lerp(24, 19, doux(k))), PORTE + V3(0, 5, 0)), 46
end)
-- 28. Le maire. Le prof. Papi. Même maman. (un plan chacun, ils courent vers nous)
local function coureur(nom, t, t0, visage, bouche, extra)
	court(nom, PORTE + V3(14, 0, 14), PORTE + V3(4, 0, 4), t, t0 - 0.5, t0 + 1.4, visage, bouche, extra)
	return devant(nom, 5.6, 0.8, 0.4, -0.2), 40
end
plan(T(33), function(t, k)
	lum("soir"); porte_rose(0)
	P.poser("Leo", racine(PORTE + V3(0, 0, 11), 160), P.vie(t, 2, 0.5)); P.visage("Leo", "jeu_surpris", "jeu_o")
	return devant("Leo", 4.8, -0.8, 0.3, -0.2), 36
end)
plan(61.3, function(t, k) lum("soir"); porte_rose(0); return coureur("Maire", t, 61.4, "jeu_colere", "jeu_ouverte") end)
plan(61.95, function(t, k) lum("soir"); porte_rose(0); return coureur("Prof", t, 62.0, "jeu_colere", "jeu_grimace") end)
plan(62.3, function(t, k)
	lum("soir"); porte_rose(0)
	court("PapiMilitaire", PORTE + V3(14, 0, 14), PORTE + V3(4, 0, 4), t, 61.8, 63.7, "jeu_colere", "jeu_ouverte")
	P.visage("PapiMilitaire", "jeu_colere", "jeu_ouverte", "moustache_jeu")
	return devant("PapiMilitaire", 5.6, 0.8, 0.4, -0.2), 40
end)
plan(63.1, function(t, k) lum("soir"); porte_rose(0); return coureur("Mere", t, 63.15, "jeu_colere", "jeu_grimace") end)
-- 29-30. Tous courent vers la même porte : ils font la course (chacun dans son couloir, sans se toucher)
local COULOIRS = {Maire = 0, Prof = 2.8, PapiMilitaire = 5.6, Mere = 8.4, Leo = 11.2}
local function course(t, t0, t1, avanceLeo)
	for nom, dz in pairs(COULOIRS) do
		local depart = PORTE + V3(34 + (nom == "Leo" and 3 or 0), 0, 14 + dz)
		local arrivee = PORTE + V3(6, 0, 3.5 + dz)
		local fin = t1 + ((nom == "Leo") and -(avanceLeo or 0) or 0)
		court(nom, depart, arrivee, t, t0, fin, "jeu_colere", (nom == "Leo") and "jeu_grimace" or "jeu_ouverte")
		if nom == "PapiMilitaire" then P.visage(nom, "jeu_colere", "jeu_ouverte", "moustache_jeu") end
	end
end
plan(T(34), function(t, k)
	lum("soir"); porte_rose(0)
	course(t, T(34) - 0.3, 70.2, 0)
	return P.vue(PORTE + V3(lerp(9, 7, doux(k)), 16, 22), PORTE + V3(lerp(29, 25, doux(k)), 1, 14)), 52
end)
plan(T(35), function(t, k)
	lum("soir"); porte_rose(0)
	course(t, T(34) - 0.3, 70.2, 0)
	local l = Kit.tete(P.Ac.Leo).Position
	return P.vue(l + V3(-6, 0.8, 7.5), l + V3(1.5, -0.8, -3)), 50
end)
-- 31. Alors j'ai foncé (Léo accélère)
plan(T(36), function(t, k)
	lum("soir"); porte_rose(0)
	course(t, T(34) - 0.3, 70.2, lerp(0, 2.0, k01(t, T(36), T(37))))
	local l = Kit.tete(P.Ac.Leo).Position
	return P.vue(l + V3(-8, 0.6, 3.5), l + V3(0, -0.6, -1)), 46
end)
-- 32. « Hush hush hush » : le mème fourni par Sacha (22/11/2026), rythme d'origine, posé à 68,55 s (hush à
-- 68,557 / 68,766 / 68,930). Un seul plan de face, en plongée : les trois courent en file, Léo les double d'affilée,
-- un par « hush », puis passe sous la caméra à la coupe.
local HUSH = {68.557, 68.766, 68.93}
local function hush_ecart(t)
	local nds = {{68.0, 2.5}, {HUSH[1] - 0.15, 2.5}, {HUSH[1], 0}, {HUSH[2], -4.14}, {HUSH[3], -7.46}, {HUSH[3] + 0.8, -23.5}}
	if t <= nds[1][1] then return nds[1][2] end
	for i = 1, #nds - 1 do
		local a, b = nds[i], nds[i + 1]
		if t <= b[1] then return lerp(a[2], b[2], (t - a[1]) / (b[1] - a[1])) end
	end
	return nds[#nds][2]
end
plan(T(37), function(t, k)
	lum("soir"); porte_rose(0)
	local xm = 30 - 9 * (t - HUSH[1])
	for _, c in ipairs({{"Maire", 0}, {"Prof", 4.14}, {"Mere", 7.46}}) do
		local p = PORTE + V3(xm - c[2], 0, 12)
		court(c[1], p + V3(1, 0, 0), p, t, 0, 1, "jeu_colere", "jeu_ouverte")
	end
	local pl = PORTE + V3(xm + hush_ecart(t), 0, 14.8)
	court("Leo", pl + V3(1, 0, 0), pl, t, 0, 1, "jeu_colere", "jeu_grimace", nil, 2.3)
	return P.vue(PORTE + V3(xm - 18, 13, 18), PORTE + V3(xm - 2, 4.2, 13.4)), 44
end)
-- 32 bis. Léo seul fonce vers la porte rose (de dos)
plan(69.3, function(t, k)
	lum("soir"); porte_rose(0)
	court("Leo", PORTE + V3(17, 0, 5), PORTE + V3(3.5, 0, 3), t, 69.3, 70.3, "jeu_joie", "jeu_ouverte", nil, 2.3)
	return P.vue(PORTE + V3(lerp(27, 21, doux(k)), 4.5, 9), PORTE + V3(0, 3.2, 1)), 46
end)
-- 33. Il pousse la porte le premier
plan(T(38), function(t, k)
	lum("soir"); porte_rose(doux(k01(t, T(38) + 0.2, T(38) + 0.9)))
	P.poser("Leo", racine(PORTE + V3(0.6, 0, 2.4), 0), P.geste(P.vie(t, 2, 0.4), {"main_tendue", 1}))
	P.visage("Leo", "jeu_joie", "jeu_ouverte")
	return P.vue(PORTE + V3(5.5, 5, 13), PORTE + V3(0.2, 3.6, 0.5)), 50
end)
-- 34. Papi était déjà au premier rang (de dos, puis il se retourne)
plan(T(39), function(t, k)
	salle_lumiere(); salle()
	P.poser("PapiMilitaire", racine(PAPI_SALLE, 0), P.fusion(P.assis(), P.vie(t, 1, 0.3)))
	P.visage("PapiMilitaire", "jeu_blase", "jeu_sourire", "moustache_jeu")
	P.poser("Leo", racine(SALLE + V3(lerp(1.5, 2.6, doux(k)), 0, lerp(11, 7.6, doux(k))), 20), P.marche(t, 16 * (1 - k)))
	P.visage("Leo", "jeu_surpris", "jeu_o")
	return P.vue(SALLE + V3(lerp(2.6, 2.0, doux(k)), 4.6, -9.5), SALLE + V3(0.6, 2.6, 2)), 52
end)
-- 35. « Trop lent, petit. »
plan(T(40), function(t, k)
	salle_lumiere(); salle()
	P.poser("PapiMilitaire", racine(PAPI_SALLE, 0), P.fusion(P.assis(), P.vie(t, 1, 0.3, "papi")))
	parle("PapiMilitaire", t, "jeu_blase", "jeu_sourire", "moustache_jeu", "jeu_ouverte", "jeu_o")
	return devant("PapiMilitaire", lerp(5.0, 4.6, doux(k)), 0.6, 0.6, -0.2), 34
end)
-- 36. Maman est arrivée deuxième ; elle m'a regardé
local LEO_SALLE = SALLE + V3(2.6, 0, 7.6)
plan(T(41), function(t, k)
	salle_lumiere(); salle()
	P.poser("PapiMilitaire", racine(PAPI_SALLE, 0), P.fusion(P.assis(), P.vie(t, 1, 0.3)))
	P.poser("Leo", racine(LEO_SALLE, 340), P.vie(t, 2, 0.4)); P.visage("Leo", "jeu_surpris", "jeu_o")
	local entre = doux(k01(t, T(41), T(41) + 1.2))
	local pm = (SALLE + V3(-3.4, 0, 11)):Lerp(SALLE + V3(-1.6, 0, 7.4), entre)
	P.poser("Mere", racine(pm, lerp(0, -70, doux(k01(t, 76.3, 76.9)))), (entre < 1) and P.marche(t, 20) or P.vie(t, 5, 0.4))
	P.visage("Mere", (t > 76.6) and "jeu_blase" or "jeu_colere", "jeu_ligne")
	return P.vue(SALLE + V3(lerp(7.5, 7.0, doux(k)), 7.0, -4), SALLE + V3(0.5, 3.4, 8)), 42
end)
-- 37. « C'est quoi, ça ? »
plan(T(42) - 0.2, function(t, k)
	salle_lumiere(); salle()
	P.poser("Leo", racine(LEO_SALLE, 340), P.vie(t, 2, 0.3)); P.visage("Leo", "jeu_surpris", "jeu_o")
	P.poser("Mere", racine(SALLE + V3(-1.6, 0, 7.4), -70), P.vie(t, 5, 0.4, "mere"))
	parle("Mere", t, "jeu_blase", "jeu_ligne", nil, "jeu_ouverte", "jeu_o")
	return pres("Mere", V3(lerp(2.6, 2.3, doux(k)), 0.5, lerp(-3.9, -3.4, doux(k))), V3(0, -0.4, 0)), 34
end)
-- 38. « Le magasin de chaussures, maman. »
plan(T(43) - 0.2, function(t, k)
	salle_lumiere(); salle()
	P.poser("Mere", racine(SALLE + V3(-1.6, 0, 7.4), -70), P.vie(t, 5, 0.3))
	P.poser("Leo", racine(LEO_SALLE, 340), P.vie(t, 2, 0.4))
	P.visage("Leo", "jeu_joie", "jeu_sourire")
	return devant("Leo", lerp(5.2, 4.6, doux(k)), 0.4, 0.3, -0.3), 34
end)

-- ---------------------------------------------------------------- moteur
local CALQUES = Kit.calques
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

--- Contrôle qualité (sans capture) : pour chaque instant, la caméra voit-elle le visage visé sans cheveux ni corps
--- d'un autre devant ? Deux personnages visibles sont-ils à moins de 2 studs ? Renvoie la liste des alertes.
function E.verifier(pas)
	local alertes = {}
	for t = 0, E.DUREE, pas or 0.1 do
		E.etat(t)
		local cam = workspace.CurrentCamera.CFrame
		local visibles = {}
		for _, m in ipairs(P.Ac:GetChildren()) do
			local hrp = m:FindFirstChild("HumanoidRootPart")
			if hrp and hrp.Position.Y > -300 then table.insert(visibles, m) end
		end
		for i = 1, #visibles do
			for j = i + 1, #visibles do
				local a, b = visibles[i].HumanoidRootPart.Position, visibles[j].HumanoidRootPart.Position
				local d = ((a - b) * V3(1, 0, 1)).Magnitude
				if d < 2.0 and math.abs(a.Y - b.Y) < 3 then
					table.insert(alertes, string.format("%.1f s : %s et %s à %.1f studs", t, visibles[i].Name, visibles[j].Name, d))
				end
			end
		end
		-- ce qui est juste devant l'objectif (0,8 stud) : un cheveu ou une tête collée à la caméra
		local rp = OverlapParams.new()
		local proche = workspace:GetPartBoundsInRadius(cam.Position + cam.LookVector * 0.6, 0.9, rp)
		for _, p in ipairs(proche) do
			if p:IsDescendantOf(P.Ac) and p.Transparency < 0.9 then
				table.insert(alertes, string.format("%.1f s : caméra collée à %s (%s)", t, p:FindFirstAncestorOfClass("Model").Name, p.Name)); break
			end
		end
	end
	return alertes
end

return E
