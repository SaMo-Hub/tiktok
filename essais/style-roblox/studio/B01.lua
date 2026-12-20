-- « Dans ce monde… » épisode 1 (22/11/2026) : « Dans ce monde, ton prénom, c'est ton super-pouvoir. » (89 s)
-- Tournage en images fixes (style craftee_films) : un plan = une pose fixe, le mouvement de caméra est fait au montage
-- (outils/monteur_plans.py). Visages « simples » v6 (calques s_*), étiquette prénom = sens au-dessus des têtes.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.B01Donnees)
P.donnees(D)
local racine = P.racine
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
for _, c in ipairs({"Bloom", "DepthOfField"}) do
	if not L:FindFirstChild(c) then local e = Instance.new(c .. "Effect"); e.Name = c; e.Parent = L end
end
local E = {DUREE = D.duree}
-- le kit est en cache dans Studio : on (re)déclare les visages simples v6 au chargement
for k, v in pairs(require(SS.KitV6)) do Kit.CALQUES[k] = v end
local function T(i) return P.debut(i) end

-- ---------------------------------------------------------------- distribution
local PEAU = C(242, 205, 172)
local FICHES = {
	Jade = {peau = PEAU, haut = 6170187890, bas = 382537569, cheveux = 2956239660, taille = 0.92},
	Clemence = {peau = PEAU, haut = 607785314, bas = 398633812, cheveux = 6413290259, taille = 0.72},
	Maxime = {peau = C(224, 172, 132), haut = 144076358, bas = 144076760, cheveux = 7259123616, taille = 0.8},
	LeoLion = {peau = C(234, 184, 146), haut = 382538059, bas = 398635338, cheveux = 376524487, taille = 0.92},
	Pierre = {peau = C(150, 150, 152), haut = 398633584, bas = 382537806, cheveux = 63690008, taille = 0.95},
	Victor = {peau = C(198, 140, 105), haut = 7020213212, bas = 129459077, cheveux = 376548738, taille = 0.92},
	Kevin = {peau = PEAU, haut = 6862266654, bas = 382538503, cheveux = 1103003368, taille = 0.92},
}
for nom, f in pairs(FICHES) do
	if not P.Ac:FindFirstChild(nom) then
		local m = Kit.acteur(nom, f)
		Kit.pose(m, CFrame.new(0, -400, 0), {})
	end
end
if not P.Ac.Pierre:GetAttribute("Pierre") then
	for _, p in ipairs(P.Ac.Pierre:GetDescendants()) do
		if p:IsA("BasePart") and p.Name ~= "HumanoidRootPart" and not p:FindFirstAncestorOfClass("Accessory") then p.Material = Enum.Material.Slate end
	end
	P.Ac.Pierre:SetAttribute("Pierre", true)
end
local ECHELLE = {}
local function taille(nom, s)
	local m = P.Ac[nom]
	if (ECHELLE[nom] or 1) ~= s then m:ScaleTo(s); ECHELLE[nom] = s; Kit.releve(m) end
end
local function brille(on, fort)
	local m = P.Ac.Jade
	local l = m.UpperTorso:FindFirstChild("Veilleuse") or Instance.new("PointLight")
	l.Name = "Veilleuse"; l.Parent = m.UpperTorso; l.Color = C(255, 226, 150)
	l.Enabled = on; l.Brightness = fort and 6 or 2.2; l.Range = fort and 22 or 11; l.Shadows = true
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") and (p.Name:find("Hand") or p.Name:find("Arm")) then
			p.Material = on and Enum.Material.Neon or Enum.Material.SmoothPlastic
			p.Color = on and C(255, 232, 190) or PEAU
		end
	end
end

-- ---------------------------------------------------------------- aides
local RUE, MAIRIE = -23, -23.75
local O_STADE, O_CHAMBRE = V3(1500, -20, 0), V3(1700, -20, 0)
local function lum(nom)
	P.lumiere(nom)
	L.ShadowSoftness = 0.15
	L.Bloom.Intensity = 0.4; L.Bloom.Size = 18; L.Bloom.Threshold = 1.4
	L.DepthOfField.Enabled = false
end
local function flou(dist)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 4; d.FarIntensity = 0.3; d.NearIntensity = 0
end
--- Personnage debout : pos (Vector3 au sol), lacet (degrés, 0 = regarde vers -Z), gestes {"montre", …}, yeux, bouche.
local function debout(nom, pos, lacet, gestes, yeux, bouche)
	local base = {}
	if gestes then for _, g in ipairs(gestes) do base = Kit.fusion(base, P.GESTES[g]) end end
	P.poser(nom, racine(pos, lacet), base)
	P.visage(nom, yeux or "s_normal", bouche or "s_petit_sourire")
end
local function allonge(nom, pos, lacet, yeux, bouche)
	P.poser(nom, CFrame.new(pos + V3(0, 0.55, 0)) * CFrame.Angles(0, math.rad(lacet or 0), 0) * CFrame.Angles(math.rad(-90), 0, 0) * CFrame.new(0, -1.2, 0), {})
	P.visage(nom, yeux or "s_cligne", bouche or "s_o")
end
--- Étiquette au-dessus de la tête : prénom (gras) et ce qu'il veut dire.
local function etiquette(nom, prenom, sens, couleur)
	local m = P.Ac[nom]
	local tete = Kit.tete(m)
	local b = P.bloc("Etiq" .. nom, tete.CFrame + V3(0, 2.1 * (ECHELLE[nom] or 1), 0), V3(0.1, 0.1, 0.1), C(255, 255, 255))
	b.Transparency = 1
	local g = b:FindFirstChild("B")
	if not g then
		g = Instance.new("BillboardGui"); g.Name = "B"; g.LightInfluence = 0; g.AlwaysOnTop = false; g.Parent = b
		local f = Instance.new("Frame"); f.Name = "F"; f.Size = UDim2.fromScale(1, 1); f.BackgroundColor3 = C(255, 255, 255); f.Parent = g
		Instance.new("UICorner", f).CornerRadius = UDim.new(0.25, 0)
		local s = Instance.new("UIStroke"); s.Thickness = 4; s.Color = C(20, 20, 24); s.Parent = f
		local t1 = Instance.new("TextLabel"); t1.Name = "N"; t1.Size = UDim2.fromScale(0.94, 0.55); t1.Position = UDim2.fromScale(0.03, 0.04)
		t1.BackgroundTransparency = 1; t1.TextScaled = true; t1.Font = Enum.Font.FredokaOne; t1.Parent = f
		local t2 = Instance.new("TextLabel"); t2.Name = "S"; t2.Size = UDim2.fromScale(0.94, 0.36); t2.Position = UDim2.fromScale(0.03, 0.6)
		t2.BackgroundTransparency = 1; t2.TextScaled = true; t2.Font = Enum.Font.GothamBold; t2.TextColor3 = C(70, 70, 80); t2.Parent = f
	end
	local e = ECHELLE[nom] or 1
	g.Size = UDim2.fromScale(3.6 * e, 1.3 * e); g.Adornee = b; g.Enabled = true
	g.F.N.Text = prenom; g.F.N.TextColor3 = couleur or C(20, 20, 24); g.F.S.Text = sens
	return b
end
local function vue(pos, cible) return P.vue(pos, cible) end
local function face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.3) end

-- ---------------------------------------------------------------- décors construits
local function stade(croque)
	local o = O_STADE
	P.bloc("StSol", CFrame.new(o + V3(0, -0.5, 0)), V3(110, 1, 80), C(70, 150, 60), Enum.Material.Grass)
	P.bloc("StPelouse", CFrame.new(o + V3(0, 0.02, 0)), V3(70, 0.06, 44), C(90, 175, 70), Enum.Material.Grass)
	local blanc = C(245, 245, 245)
	for i, b in ipairs({{V3(0, 0.1, 22), V3(70, 0.08, 0.5)}, {V3(0, 0.1, -22), V3(70, 0.08, 0.5)}, {V3(35, 0.1, 0), V3(0.5, 0.08, 44)},
		{V3(-35, 0.1, 0), V3(0.5, 0.08, 44)}, {V3(0, 0.1, 0), V3(0.5, 0.08, 44)}}) do
		P.bloc("StLigne" .. i, CFrame.new(o + b[1]), b[2], blanc)
	end
	P.bloc("StRond", CFrame.new(o + V3(0, 0.09, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.08, 12, 12), blanc, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	P.bloc("StRond2", CFrame.new(o + V3(0, 0.1, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.09, 11, 11), C(90, 175, 70), Enum.Material.Grass, Enum.PartType.Cylinder)
	for k, x in ipairs({-34, 34}) do
		if not (croque and x > 0) then
			P.bloc("StPoteauA" .. k, CFrame.new(o + V3(x, 2.5, -5)), V3(0.6, 5, 0.6), blanc)
			P.bloc("StPoteauB" .. k, CFrame.new(o + V3(x, 2.5, 5)), V3(0.6, 5, 0.6), blanc)
			P.bloc("StBarre" .. k, CFrame.new(o + V3(x, 5, 0)), V3(0.6, 0.6, 10.6), blanc)
		end
	end
	for i = 1, 3 do
		P.bloc("StTribune" .. i, CFrame.new(o + V3(0, i * 1.5, -26 - i * 2.2)), V3(76, 3 * i, 2.2), ({C(220, 60, 60), C(60, 100, 220), C(240, 200, 60)})[i])
	end
	if croque then
		P.bloc("StCroc", CFrame.new(o + V3(28, 0.06, 6)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.1, 26, 26), C(110, 80, 50), Enum.Material.Ground, Enum.PartType.Cylinder)
	end
end
local function chambre(nuit)
	local o = O_CHAMBRE
	P.bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	P.bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	P.bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	P.bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	P.bloc("ChPlafond", CFrame.new(o + V3(0, 12.6, 0)), V3(18, 0.6, 18), C(235, 235, 240))
	P.bloc("ChLitCadre", CFrame.new(o + V3(-3, 0.9, -4.5)), V3(5, 1.8, 8.5), C(120, 80, 50), Enum.Material.Wood)
	P.bloc("ChLitMatelas", CFrame.new(o + V3(-3, 2, -4.5)), V3(4.6, 0.6, 8.1), C(245, 245, 245), Enum.Material.Fabric)
	P.bloc("ChLitCouette", CFrame.new(o + V3(-3, 2.35, -3.3)), V3(4.8, 0.45, 5.6), C(90, 120, 200), Enum.Material.Fabric)
	P.bloc("ChOreiller", CFrame.new(o + V3(-3, 2.55, -7.8)), V3(3.4, 0.6, 1.3), C(250, 250, 250), Enum.Material.Fabric)
	P.panneau("ChFenetre", CFrame.new(o + V3(4, 7, -8.65)), V3(5, 4, 0.2), nuit and "☾" or "", nuit and C(25, 35, 80) or C(150, 210, 255), C(255, 245, 190))
	P.panneau("ChPoster", CFrame.new(o + V3(8.65, 6.5, -3)) * CFrame.Angles(0, math.rad(-90), 0), V3(3.4, 4.4, 0.15), "FOOT\n⚽", C(240, 200, 60), C(30, 30, 40))
end
local function cacherBoulangerie(cache)
	local b = workspace:FindFirstChild("Sunny Boulangerie")
	if not b then return end
	for _, d in ipairs(b:GetDescendants()) do
		if d:IsA("BasePart") and not d:FindFirstAncestor("street-and-sidewalk") then
			if d:GetAttribute("T0") == nil then d:SetAttribute("T0", d.Transparency) end
			d.Transparency = cache and 1 or d:GetAttribute("T0")
		elseif d:IsA("Decal") or d:IsA("Texture") then
			if d:GetAttribute("T0") == nil then d:SetAttribute("T0", d.Transparency) end
			d.Transparency = cache and 1 or d:GetAttribute("T0")
		elseif d:IsA("SurfaceGui") then d.Enabled = not cache end
	end
end

-- ---------------------------------------------------------------- plans
-- plan(début, mouvement, zoom, centre {x, y} de 0 à 1, parle (nom de voix ou nil), fonction(ouvert) → cf, fov)
local PL = {}
local function plan(t, mouv, zoom, centre, parle, f) table.insert(PL, {t = t, mouv = mouv, zoom = zoom, centre = centre, parle = parle, f = f}) end
local Rx = function(x, z) return V3(x, RUE, z) end
local BLEU_X = 0   -- maison bleue (porte vers z = -12.5)
local MAX = {jaune = C(250, 200, 40), rouge = C(230, 60, 60), vert = C(40, 170, 80), bleu = C(40, 110, 230), violet = C(150, 70, 210)}

-- Convention : lacet 180 = regarde vers +Z (vers une caméra placée côté +Z) ; les scènes du géant sont sur la place
-- de la mairie (G), dégagée, la caméra des gros plans du géant est calée sur sa tête.
local G = V3(-452, MAIRIE, 262)
local function crepuscule() lum("soir"); L.ClockTime = 18.05; L.ExposureCompensation = 0.55 end
local function teteMax() return Kit.tete(P.Ac.Maxime).Position end
local function geant(s, pos, lacet, gestes, yeux, bouche)
	taille("Maxime", s); debout("Maxime", pos or G, lacet or 180, gestes, yeux, bouche)
end

-- 1. Dans ce monde, ton prénom, c'est ton super-pouvoir.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("LeoLion", Rx(-4.2, -2), 195, nil, "s_colere", "s_smirk"); etiquette("LeoLion", "LÉO", "= lion", MAX.jaune)
	debout("Pierre", Rx(-1.4, -3.5), 185, nil, "s_blase", "s_ligne"); etiquette("Pierre", "PIERRE", "= pierre", C(110, 110, 115))
	debout("Victor", Rx(1.4, -3.5), 175, {"montre"}, "s_malin", "s_sourire"); etiquette("Victor", "VICTOR", "= vainqueur", MAX.vert)
	debout("Jade", Rx(4.2, -2), 165, nil, "s_normal", "s_petit_sourire"); etiquette("Jade", "JADE", "= ?", MAX.rouge)
	return vue(Rx(0, 19) + V3(0, 6.5, 0), Rx(0, -3) + V3(0, 3.4, 0)), 50
end)
-- 2. Et il fait exactement ce que veut dire ton prénom.
plan(T(2), "pousse", 1.15, {0.5, 0.45}, nil, function()
	lum("jour")
	P.panneau("Regle", CFrame.lookAt(Rx(0, -9) + V3(0, 5.5, 0), Rx(0, 6) + V3(0, 5.5, 0)), V3(10, 5, 0.4), "TON PRÉNOM\n=\nTON POUVOIR", C(255, 245, 200), C(30, 30, 40))
	debout("Jade", Rx(3.5, -5.5), 160, {"montre_cote"}, "s_normal", "s_sourire")
	return vue(Rx(0.6, 11) + V3(0, 5, 0), Rx(0.6, -7) + V3(0, 4.6, 0)), 52
end)
-- 3. Léo = lion. 4. Quand Léo éternue, toute la rue se couche.
plan(T(3), "rapide", 1.18, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("LeoLion", Rx(0, -2), 180, {"bras_leves"}, "s_colere", "s_grand_o"); etiquette("LeoLion", "LÉO", "= lion", MAX.jaune)
	return face("LeoLion", 7.5, 0.8, 0), 50
end)
plan(T(3) + 1.6, "secousse", 1.06, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("LeoLion", Rx(0, -2), 180, nil, "s_fermes", "s_grand_o")
	allonge("Jeune1", Rx(-6, 1), 90); allonge("Jeune2", Rx(5, 2), -80); allonge("Vieux1", Rx(-3, 5), 180); allonge("Jeune3", Rx(7, -6), 20)
	allonge("Vieux2", Rx(-4, -6), -30); allonge("Jeune6", Rx(3, 6), 60); allonge("Vieux5", Rx(-1, 9), 120)
	return vue(Rx(0, 17) + V3(0, 6, 0), Rx(0, 0) + V3(0, 1.2, 0)), 66
end)
-- 5. Pierre : peau en pierre, même pas les vaccins.
plan(T(4), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	debout("Pierre", Rx(0, -3), 180, nil, "s_blase", "s_ligne"); etiquette("Pierre", "PIERRE", "= pierre", C(110, 110, 115))
	debout("Mere", Rx(2.6, -1.6), 90, {"main_tendue"}, "s_surpris", "s_o")
	P.bloc("Seringue", CFrame.new(Rx(1.3, -1.7) + V3(0, 3.4, 0)) * CFrame.Angles(0, 0, math.rad(20)), V3(1.3, 0.25, 0.25), C(230, 235, 245))
	P.bloc("Aiguille", CFrame.new(Rx(0.6, -1.7) + V3(0, 3.15, 0)) * CFrame.Angles(0, 0, math.rad(-55)), V3(0.6, 0.06, 0.06), C(180, 180, 190), Enum.Material.Metal)
	return face("Pierre", 8, 0.5, 1.4), 50
end)
-- 6. Victor : le loto, les procès, cache-cache.
plan(T(5), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(7)
	debout("Victor", Rx(0, -3), 180, {"tient"}, "s_fermes", "s_rire"); etiquette("Victor", "VICTOR", "= vainqueur", MAX.vert)
	P.panneau("Cheque", CFrame.lookAt(Rx(-1.4, -1.9) + V3(0, 3.4, 0), Rx(-1.4, 10) + V3(0, 3.4, 0)), V3(3.6, 1.8, 0.15), "LOTO\n1 000 000 €", C(255, 255, 255), MAX.vert)
	return face("Victor", 8.5, 0.5, 0.3), 50
end)
plan(T(5) + 2.4, "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Victor", Rx(-28, 11), 180, {"bras_leves"}, "s_fermes", "s_rire")
	P.panneau("Proces", CFrame.lookAt(Rx(-28, 7.5) + V3(0, 6.6, 0), Rx(-28, 20) + V3(0, 6.6, 0)), V3(6, 2, 0.2), "PROCÈS N°27 : GAGNÉ", C(40, 40, 50), C(255, 255, 255))
	debout("Vieux3", Rx(-24.5, 10), 140, {"hausse"}, "s_triste", "s_triste")
	return vue(Rx(-27, 22) + V3(0, 5, 0), Rx(-27, 9) + V3(0, 4, 0)), 52
end)
plan(T(5) + 3.9, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Victor", Rx(16, 17.4), 24, nil, "s_malin", "s_smirk")
	debout("Jeune4", Rx(11.5, 12), 40, {"hausse"}, "s_sceptique", "s_ligne")
	P.panneau("Trouve", CFrame.lookAt(Rx(19, 14.5) + V3(0, 3, 0), Rx(10, 4) + V3(0, 3, 0)), V3(3.6, 1.4, 0.15), "TROUVÉ ? NON.", C(255, 255, 255), MAX.rouge)
	return vue(Rx(12, 1) + V3(0, 4.5, 0), Rx(15, 15) + V3(0, 3, 0)), 52
end)
-- 7-8. Et Kevin. Personne ne sait. Même pas Kevin.
plan(T(6), "fixe", 1, {0.5, 0.5}, nil, function()
	lum("jour")
	debout("Kevin", Rx(0, -3), 180, nil, "s_normal", "s_ligne"); etiquette("Kevin", "KEVIN", "= ???", C(120, 120, 130))
	return vue(Rx(0, 12) + V3(0, 4.5, 0), Rx(0, -3) + V3(0, 3.6, 0)), 50
end)
plan(T(7), "pousse", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Kevin", Rx(0, -3), 180, nil, "s_regard_droite", "s_ligne"); etiquette("Kevin", "KEVIN", "= ???", C(120, 120, 130))
	return face("Kevin", 7, 0.9, 0), 48
end)
plan(T(8), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Kevin", Rx(0, -3), 180, {"hausse"}, "s_sceptique", "s_vague"); etiquette("Kevin", "KEVIN", "= ???", C(120, 120, 130))
	return face("Kevin", 7, 0.8, 0), 48
end)
-- 9. Moi, c'est Jade. Pierre précieuse.
plan(T(9), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); brille(false)
	debout("Jade", Rx(BLEU_X, -9), 180, nil, "s_normal", "s_sourire"); etiquette("Jade", "JADE", "= pierre précieuse", MAX.rouge)
	return face("Jade", 7.5, 0.9, 0.6), 48
end)
-- 10-11. Mon pouvoir ? Je brille. Un peu. Comme une veilleuse.
plan(T(10), "rapide", 1.2, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); chambre(true); brille(true, true)
	debout("Jade", O_CHAMBRE + V3(3, 0, 0), 160, {"bras_leves"}, "s_fermes", "s_rire")
	return vue(O_CHAMBRE + V3(4.5, 5, 8.5), O_CHAMBRE + V3(2.4, 3.2, 0)), 50
end)
plan(T(11), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(true); brille(true, false)
	debout("Jade", O_CHAMBRE + V3(1.2, 0, -7), 180, nil, "s_blase", "s_ligne")
	allonge("Jeune5", O_CHAMBRE + V3(-3, 2.1, -4.2), 180, "s_cligne", "s_petit_sourire")
	return vue(O_CHAMBRE + V3(5, 7, 7), O_CHAMBRE + V3(-1, 2.2, -5)), 52
end)
-- 12. Les voisins me louent pour les nuits d'orage.
plan(T(12), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre(true); brille(true, false)
	debout("Jade", O_CHAMBRE + V3(2.5, 0, -6), 165, {"tient"}, "s_blase", "s_ligne")
	P.panneau("Tarif", CFrame.lookAt(O_CHAMBRE + V3(1.9, 3.4, -4.6), O_CHAMBRE + V3(4, 5, 7.5)), V3(2.6, 1.5, 0.12), "VEILLEUSE\n5 € / NUIT", C(255, 255, 255), C(30, 30, 40))
	debout("Pere", O_CHAMBRE + V3(-4, 0, 1), -43, nil, "s_fermes", "s_sourire")
	return vue(O_CHAMBRE + V3(4, 5, 7.5), O_CHAMBRE + V3(0.5, 3.2, -4)), 52
end)
-- 13. Ma petite sœur Clémence : celle qui pardonne.
plan(T(13), "pousse", 1.12, {0.5, 0.46}, nil, function()
	lum("jour"); flou(7); brille(false)
	debout("Clemence", Rx(BLEU_X + 1.4, -10), 170, nil, "s_normal", "s_sourire"); etiquette("Clemence", "CLÉMENCE", "= celle qui pardonne", MAX.bleu)
	debout("Jade", Rx(BLEU_X - 1.6, -10.5), 190, nil, "s_normal", "s_petit_sourire")
	return vue(Rx(BLEU_X, -1) + V3(0, 4.2, 0), Rx(BLEU_X, -10) + V3(0, 3, 0)), 50
end)
-- 14. Gâteau mangé… elle m'a fait un câlin.
plan(T(14) + 0.9, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(false)
	debout("Jade", O_CHAMBRE + V3(2, 0, -3), 150, {"tient"}, "s_malin", "s_rire")
	P.bloc("Gateau", CFrame.new(O_CHAMBRE + V3(1.4, 3.0, -1.9)), V3(0.7, 1.5, 1.5), C(250, 160, 190), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	debout("Clemence", O_CHAMBRE + V3(-2.5, 0, -1.5), -72, nil, "s_triste", "s_triste")
	return vue(O_CHAMBRE + V3(0, 5, 8), O_CHAMBRE + V3(0, 2.6, -2)), 50
end)
plan(T(14) + 2.3, "pousse", 1.15, {0.5, 0.45}, nil, function()
	lum("interieur"); chambre(false); flou(6)
	debout("Jade", O_CHAMBRE + V3(0.7, 0, -2.6), 160, nil, "s_peur", "s_vague")
	debout("Clemence", O_CHAMBRE + V3(-0.8, 0, -1.5), -59, {"deux_mains"}, "s_fermes", "s_sourire")
	return vue(O_CHAMBRE + V3(1.5, 4.3, 6), O_CHAMBRE + V3(0, 3, -2)), 46
end)
-- 15. Une nouvelle famille en face. Leur fils, Maxime.
plan(T(15), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); taille("Maxime", 1)
	for i, b in ipairs({V3(-3, 0.9, 2), V3(-1.2, 0.9, 3), V3(-2.1, 2.5, 2.4), V3(3, 0.9, 1.5)}) do
		P.bloc("Carton" .. i, CFrame.new(Rx(20, 9) + b) * CFrame.Angles(0, 0.3 * i, 0), V3(1.8, 1.8, 1.8), C(190, 150, 100), Enum.Material.Cardboard)
	end
	debout("Vieux4", Rx(17.5, 7), 22, {"tient"}, "s_normal", "s_sourire")
	debout("Mere", Rx(23.5, 7.5), 20, nil, "s_normal", "s_sourire")
	debout("Maxime", Rx(20.5, 5.5), 20, nil, "s_triste", "s_ligne")
	return vue(Rx(12, -8) + V3(0, 6, 0), Rx(20, 7) + V3(0, 2.5, 0)), 50
end)
plan(T(15) + 2.6, "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); taille("Maxime", 1)
	debout("Maxime", Rx(20.5, 5.5), 20, nil, "s_normal", "s_ligne"); etiquette("Maxime", "MAXIME", "= le plus grand", MAX.violet)
	return face("Maxime", 7, 0.9, 0), 48
end)
-- 17. Lundi 2 mètres, mardi plus haut que la mairie, mercredi dans les nuages.
plan(T(17), "pousse", 1.1, {0.5, 0.45}, nil, function()
	lum("jour"); taille("Maxime", 1.9)
	debout("Maxime", Rx(BLEU_X, -10.5), 180, nil, "s_surpris", "s_o")
	P.panneau("Jour", CFrame.lookAt(Rx(BLEU_X + 6, -6) + V3(0, 6, 0), Rx(BLEU_X + 6, 10) + V3(0, 6, 0)), V3(4.5, 1.6, 0.2), "LUNDI", C(255, 255, 255), C(30, 30, 40))
	return vue(Rx(BLEU_X + 2, 10) + V3(0, 5.5, 0), Rx(BLEU_X + 2, -11) + V3(0, 5.5, 0)), 55
end)
plan(T(17) + 1.6, "pousse", 1.08, {0.5, 0.5}, nil, function()
	lum("jour"); geant(11, V3(-372, MAIRIE, 280), 200, nil, "s_surpris", "s_o")
	P.panneau("Jour", CFrame.lookAt(V3(-412, MAIRIE + 8, 336), V3(-404, MAIRIE + 10, 392)), V3(10, 3.5, 0.3), "MARDI", C(255, 255, 255), C(30, 30, 40))
	return vue(V3(-404, MAIRIE + 10, 392), V3(-392, MAIRIE + 24, 290)), 62
end)
plan(T(17) + 3.2, "recul", 1.15, {0.5, 0.4}, nil, function()
	lum("jour"); geant(30, V3(-462, MAIRIE, 246), 160, nil, "s_normal", "s_ligne")
	L.Atmosphere.Density = 0.42; L.Atmosphere.Haze = 2
	P.panneau("Jour", CFrame.lookAt(V3(-404, MAIRIE + 5, 352), V3(-400, MAIRIE + 2, 372)), V3(5, 1.8, 0.2), "MERCREDI", C(255, 255, 255), C(30, 30, 40))
	return vue(V3(-404, MAIRIE + 2, 372), V3(-445, MAIRIE + 86, 250)), 80
end)
-- 18. Il avait faim. Tout le temps.
plan(T(18), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); geant(12, G, 180, {"deux_mains"}, "s_triste", "s_o")
	local h = teteMax()
	return vue(h + V3(6, -10, 46), h + V3(0, -6, 0)), 50
end)
-- 19. Il a mangé le stade. Avec les cages.
plan(T(19), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); stade(true); geant(12, O_STADE + V3(46, 0, 12), 90, {"tient"}, "s_fermes", "s_rire")
	P.bloc("CageMain", CFrame.new(teteMax() + V3(-8, -14, -5)) * CFrame.Angles(0, 0, math.rad(30)), V3(0.6, 0.6, 10.6), C(245, 245, 245))
	return vue(O_STADE + V3(-14, 30, 82), O_STADE + V3(26, 26, 6)), 66
end)
-- 20. Léo a rugi. Maxime a ri.
plan(T(20), "secousse", 1.08, {0.5, 0.45}, nil, function()
	lum("jour"); geant(12, G, 180, nil, "s_fermes", "s_rire")
	debout("LeoLion", G + V3(8, 0, 34), 15, {"bras_leves"}, "s_colere", "s_grand_o")
	return vue(G + V3(12, 2.5, 44), G + V3(4, 28, 0)), 72
end)
-- 21. Pierre l'a frappé. Pierre s'est cassé.
plan(T(21), "rapide", 1.12, {0.5, 0.55}, nil, function()
	lum("jour"); geant(12, G, 180, nil, "s_blase", "s_ligne")
	debout("Pierre", G + V3(2, 0, 9), 0, {"main_tendue"}, "s_colere", "s_dents")
	return vue(G + V3(13, 3.5, 16), G + V3(1, 4, 6)), 58
end)
plan(T(21) + 0.9, "secousse", 1.06, {0.5, 0.5}, nil, function()
	lum("jour"); geant(12, G, 180, nil, "s_blase", "s_ligne")
	allonge("Pierre", G + V3(3, 0, 13), 30, "s_pleure", "s_triste")
	for i = 1, 6 do
		P.bloc("Caillou" .. i, CFrame.new(G + V3(1 + i * 0.7, 0.3, 15 + (i % 3))), V3(0.5, 0.4, 0.5), C(140, 140, 142), Enum.Material.Slate)
	end
	P.panneau("Crac", CFrame.lookAt(G + V3(6, 4.5, 14), G + V3(4, 6, 24)), V3(3.2, 1.5, 0.15), "CRAC", C(255, 255, 255), MAX.rouge)
	return vue(G + V3(4, 6.5, 24), G + V3(3, 1.2, 13)), 52
end)
-- 22-23. Victor gagne toujours… le droit d'être mangé en premier.
plan(T(22), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(8); geant(12, G, 180, nil, "s_sceptique", "s_ligne")
	debout("Victor", G + V3(0, 0, 24), 180, {"deux_mains"}, "s_colere", "s_smirk"); etiquette("Victor", "VICTOR", "= vainqueur", MAX.vert)
	return face("Victor", 8, 1.2, 0), 52
end)
plan(T(23), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); geant(12, G, 180, {"deux_mains"}, "s_fermes", "s_grand_o")
	debout("Victor", G + V3(0, 0.6, 14), 180, {"bras_leves"}, "s_fermes", "s_rire")
	P.bloc("Podium", CFrame.new(G + V3(0, 0.3, 14)), V3(3, 0.6, 3), C(240, 200, 60))
	P.panneau("Prix", CFrame.lookAt(G + V3(4.2, 6, 16), G + V3(6, 7, 38)), V3(4.4, 1.8, 0.2), "1er PRIX :\nÊTRE MANGÉ", C(255, 255, 255), MAX.vert)
	return vue(G + V3(6, 4, 48), G + V3(0, 18, 6)), 70
end)
-- 24-25. Et Kevin ? Il a regardé Maxime. Et il est parti.
plan(T(24), "rapide", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6)
	debout("Kevin", G + V3(14, 0, 32), 0, nil, "s_surpris", "s_o"); etiquette("Kevin", "KEVIN", "= ???", C(120, 120, 130))
	return face("Kevin", 7, 0.9, 0), 48
end)
plan(T(25) + 1.1, "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); geant(12, G, 180, nil, "s_sceptique", "s_o")
	debout("Kevin", G + V3(16, 0, 36), 100, nil, "s_blase", "s_ligne")
	return vue(G + V3(22, 4.5, 54), G + V3(6, 16, 10)), 60
end)
-- 26-27. Plus que moi et Clémence. Sa bouche, la taille du collège.
plan(T(26), "pousse", 1.1, {0.5, 0.55}, nil, function()
	crepuscule(); brille(false); geant(12, G, 180, nil, "s_colere", "s_ligne")
	debout("Jade", G + V3(-1.4, 0, 24), 0, nil, "s_peur", "s_vague")
	debout("Clemence", G + V3(1.4, 0, 24), 0, nil, "s_normal", "s_ligne")
	return vue(G + V3(0, 3.2, 36), G + V3(0, 24, 0)), 64
end)
plan(T(27), "rapide", 1.12, {0.5, 0.45}, nil, function()
	crepuscule(); taille("Maxime", 12)
	P.poser("Maxime", CFrame.new(G + V3(0, 0, 4)) * CFrame.Angles(0, math.rad(180), 0) * CFrame.Angles(math.rad(-35), 0, 0), Kit.fusion({}, P.GESTES.deux_mains))
	P.visage("Maxime", "s_colere", "s_grand_o")
	debout("Jade", G + V3(-1.4, 0, 24), 0, nil, "s_peur", "s_vague")
	debout("Clemence", G + V3(1.4, 0, 24), 0, nil, "s_normal", "s_ligne")
	return vue(G + V3(3, 2.4, 33), G + V3(0, 26, 14)), 70
end)
-- 28. J'ai fait la seule chose que je sais faire. J'ai éclairé.
plan(T(28) + 1.4, "rapide", 1.15, {0.5, 0.42}, nil, function()
	crepuscule(); flou(6); brille(true, true)
	debout("Jade", G + V3(-1.4, 0, 24), 180, {"bras_leves"}, "s_blase", "s_ligne")
	return face("Jade", 7.5, 0.8, 0), 48
end)
-- 29-30. Clémence a levé la tête. « Je te pardonne. »
plan(T(29), "pousse", 1.12, {0.5, 0.45}, nil, function()
	crepuscule(); flou(6); brille(true, false)
	debout("Clemence", G + V3(1.4, 0, 24), 0, nil, "s_normal", "s_petit_sourire")
	return face("Clemence", 6, 0.4, 0, 0.8), 48
end)
plan(T(30), "fixe", 1.05, {0.5, 0.45}, "clemence", function(ouvert)
	crepuscule(); flou(5)
	debout("Clemence", G + V3(1.4, 0, 24), 0, nil, "s_normal", ouvert and "s_ouverte" or "s_petit_sourire")
	return face("Clemence", 5.5, 0.3, 0, 0.8), 46
end)
-- 31. Le stade. Victor. Tout.
plan(T(31), "rapide", 1.15, {0.5, 0.42}, nil, function()
	crepuscule(); geant(12, G, 180, nil, "s_surpris", "s_o")
	local h = teteMax()
	return vue(h + V3(0, -5, 28), h + V3(0, -1, 0)), 50
end)
-- 32. Il s'est mis à pleurer.
plan(T(32), "pousse", 1.12, {0.5, 0.45}, nil, function()
	crepuscule(); geant(12, G, 180, {"deux_mains"}, "s_pleure", "s_triste")
	local h = teteMax()
	return vue(h + V3(4, -6, 30), h + V3(0, -2, 0)), 52
end)
-- 33. Il a rétréci jusqu'à la taille d'un enfant de sept ans.
plan(T(33), "pousse", 1.08, {0.5, 0.5}, nil, function()
	crepuscule(); brille(true, false); geant(4, G + V3(0, 0, 10), 180, nil, "s_pleure", "s_triste")
	debout("Jade", G + V3(-1.4, 0, 24), 0, nil, "s_surpris", "s_o")
	debout("Clemence", G + V3(1.4, 0, 24), 0)
	return vue(G + V3(4, 4.5, 36), G + V3(0, 8, 12)), 58
end)
plan(T(33) + 1.3, "pousse", 1.12, {0.5, 0.5}, nil, function()
	crepuscule(); brille(true, false); geant(1, G + V3(0, 0, 18), 180, nil, "s_pleure", "s_triste")
	debout("Jade", G + V3(-1.6, 0, 22), 20, nil, "s_surpris", "s_o")
	debout("Clemence", G + V3(1.4, 0, 22), -20, nil, "s_triste", "s_petit_sourire")
	return vue(G + V3(-7, 4, 20.5), G + V3(0, 2.6, 20)), 50
end)
-- 34. Parce que c'en était un.
plan(T(34), "pousse", 1.15, {0.5, 0.45}, nil, function()
	crepuscule(); flou(8); brille(true, false); geant(1, G + V3(0, 0, 18.4), 180, {"deux_mains"}, "s_pleure", "s_petit_sourire")
	debout("Clemence", G + V3(0.1, 0, 20.2), 0, {"deux_mains"}, "s_fermes", "s_sourire")
	debout("Jade", G + V3(-2.6, 0, 22.5), 30, nil, "s_triste", "s_petit_sourire")
	return vue(G + V3(8.5, 3.4, 20.5), G + V3(-0.4, 2.5, 19.6)), 44
end)
-- 35. Maxime habite chez nous. Il dort avec ma lumière allumée.
plan(T(35), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(true); taille("Maxime", 1); brille(true, false)
	allonge("Maxime", O_CHAMBRE + V3(-3, 2.1, -4.2), 180, "s_cligne", "s_petit_sourire")
	debout("Jade", O_CHAMBRE + V3(0.8, 0, -7.3), 180, nil, "s_blase", "s_ligne")
	return vue(O_CHAMBRE + V3(5, 7, 7), O_CHAMBRE + V3(-1, 2.2, -5)), 52
end)
-- 36. Ce matin, on a enfin découvert ce que voulait dire Kevin.
plan(T(36), "pousse", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); brille(false)
	debout("Kevin", Rx(BLEU_X + 8, 2), 180, nil, "s_malin", "s_smirk"); etiquette("Kevin", "KEVIN", "= ???", C(120, 120, 130))
	return face("Kevin", 7, 0.9, 0), 48
end)
-- 37. On ne retrouve plus la boulangerie.
plan(T(37), "fixe", 1.04, {0.5, 0.5}, nil, function()
	lum("jour"); cacherBoulangerie(true)
	debout("Kevin", V3(-402, -22.95, 4), 180, nil, "s_malin", "s_smirk"); etiquette("Kevin", "KEVIN", "= ???", C(120, 120, 130))
	P.panneau("Enseigne", CFrame.new(V3(-397, -22.4, 2)) * CFrame.Angles(math.rad(-80), 0, math.rad(15)), V3(6, 1.4, 0.2), "BOULANGERIE", C(250, 235, 200), C(120, 70, 30))
	for i = 1, 5 do P.bloc("Miette" .. i, CFrame.new(V3(-404 + i * 1.1, -22.8, 5.5 + (i % 2))), V3(0.3, 0.2, 0.3), C(215, 165, 90)) end
	return vue(V3(-402, -17, 18), V3(-402, -19.5, 2)), 55
end)

-- ---------------------------------------------------------------- état, capture, méta
table.sort(PL, function(a, b) return a.t < b.t end)
function E.etat(t, ouvert)
	local k = 1
	for i, p in ipairs(PL) do if t >= p.t then k = i end end
	P.debutImage()
	cacherBoulangerie(false)
	local cf, fov = PL[k].f(ouvert)
	P.finImage(); P.finProps()
	Kit.camera(cf, fov)
	return k
end
--- Liste des images fixes à capturer : {plan, ouvert} ; l'image n du tournage = FIXES[n + 1].
function E.fixes()
	local F = {}
	for i, p in ipairs(PL) do
		table.insert(F, {i = i, ouvert = false})
		if p.parle then table.insert(F, {i = i, ouvert = true}) end
	end
	return F
end
--- Méta des plans pour outils/monteur_plans.py (JSON).
function E.meta()
	local F, n, out = E.fixes(), 0, {}
	local img = {}
	for k, f in ipairs(F) do img[f.i] = img[f.i] or {}; img[f.i][f.ouvert and "b" or "a"] = k - 1 end
	for i, p in ipairs(PL) do
		table.insert(out, {debut = p.t, image = "fixes/" .. img[i].a .. ".jpg", bouche = img[i].b and ("fixes/" .. img[i].b .. ".jpg") or nil,
			qui = p.parle, mouvement = p.mouv, zoom = p.zoom, centre = p.centre})
	end
	return game:GetService("HttpService"):JSONEncode({plans = out})
end
function E.tourner(pause)
	local F = E.fixes()
	Kit.arret = false
	task.spawn(function()
		Kit.marqueur(2047)
		for _, f in ipairs(F) do E.etat(PL[f.i].t + 0.01, f.ouvert); Kit.marqueur(2047); task.wait(0.3) end   -- préchauffage (le code-barres suit la caméra)
		task.wait(2)
		for n, f in ipairs(F) do
			if Kit.arret then break end
			E.etat(PL[f.i].t + 0.01, f.ouvert); Kit.marqueur(n - 1)
			task.wait(pause or 1.3)
		end
		Kit.marqueur(2047)
	end)
	return #F
end
E.PLANS = PL
return E
