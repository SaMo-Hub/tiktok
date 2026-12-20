-- Outils de mise en scène communs aux épisodes « Dans cette ville… » (20/11/2026).
-- Règles de fluidité (étalon v5) : aucune oscillation au-dessus de ~8 rad/s, poses enchaînées par interpolation,
-- caméras lissées (doux), caméra de gros plan calée sur le corps et non sur la tête, tête qui suit une voix lissée.
-- Gestes : seulement ceux de P.GESTES, vérifiés en aperçu (pas de bras qui traversent la tête).
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local L = game:GetService("Lighting")

local P = {}
P.Ac = workspace:WaitForChild("Acteurs")

function P.k01(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end
function P.doux(x) return x * x * (3 - 2 * x) end
function P.lerp(a, b, k) return a + (b - a) * k end
function P.racine(p, lacet) return CFrame.new(p) * CFrame.Angles(0, math.rad(lacet or 0), 0) end
local k01, doux, lerp = P.k01, P.doux, P.lerp

-- ---------------------------------------------------------------- données de l'épisode (voix)
-- D = {duree, lignes = {{qui, debut, fin}, …}, bouche = {qui = {{premiere_image, "0123…"}, …}} (0-9 par image à 30 i/s)
function P.donnees(D) P.D = D end
function P.debut(i) return P.D.lignes[i][2] end
function P.fin(i) return P.D.lignes[i][3] end
-- bouche[qui] = liste de segments {premiere_image, "chiffres"} (seulement pendant les répliques de ce locuteur)
function P.energie(qui, t)
	local segs = P.D and P.D.bouche[qui]
	if not segs then return 0 end
	local f = math.floor(t * 30)
	for _, sg in ipairs(segs) do
		local i = f - sg[1] + 1
		if i >= 1 and i <= #sg[2] then return (string.byte(sg[2], i) - 48) / 9 end
	end
	return 0
end
function P.energie_lisse(qui, t)
	local s = 0
	for d = -3, 3 do s += P.energie(qui, t + d / 30) end
	return s / 7
end

-- ---------------------------------------------------------------- acteurs
local RAC = {}
P.affiches, P.vus = {}, {}
P.CHEVEUX = {Leo = 0.22} -- frange relevée : les yeux restent visibles
P.VOIX = {Papi = "papi", Rose = "rose", Mere = "mere", Maire = "maire"}

--- P.MEMBRES_DROITS (22/11/2026, demande de Sacha) : bras et jambes d'un seul bloc, coudes/poignets/genoux/chevilles toujours droits.
P.MEMBRES_DROITS = false
local function droits(angles)
	local a = {}
	for k, v in pairs(angles) do
		if not (k:find("Elbow") or k:find("Wrist") or k:find("Knee") or k:find("Ankle")) then a[k] = v end
	end
	return a
end
function P.poser(nom, racine, angles)
	if P.MEMBRES_DROITS and angles then angles = droits(angles) end
	local m = P.Ac[nom]
	RAC[nom] = racine
	Kit.pose(m, racine, angles or {})
	local dy = P.CHEVEUX[nom]
	if dy then
		local up = Kit.tete(m).CFrame.UpVector * dy
		for _, acc in ipairs(m:GetChildren()) do
			local h = acc:IsA("Accessory") and acc:FindFirstChild("Handle")
			if h and acc.AccessoryType == Enum.AccessoryType.Hair then h.CFrame = h.CFrame + up end
		end
	end
	P.vus[nom] = true
	return m
end
function P.racineDe(nom) return RAC[nom] end

--- Début d'image : on note qui est posé ; fin d'image : les acteurs non posés sont rangés sous la carte.
function P.debutImage() P.vus = {} end
function P.finImage()
	for nom in pairs(P.affiches) do
		if not P.vus[nom] then Kit.pose(P.Ac[nom], CFrame.new(0, -400, 0), {}); P.affiches[nom] = nil end
	end
	for nom in pairs(P.vus) do P.affiches[nom] = true end
end

function P.visage(nom, yeux, bouche, extra) Kit.calques(P.Ac[nom], yeux, bouche, extra) end

--- Visage qui parle sur sa propre voix ; `ouverte` / `rond` : bouches de la parole.
function P.parle(nom, t, yeux, fermee, extra, ouverte, rond)
	local e = P.energie(P.VOIX[nom] or "narr", t)
	Kit.calques(P.Ac[nom], yeux, Kit.levres(e, t, fermee or "sourire", ouverte or "ouverte", rond or "mi"), extra)
	return e
end
function P.cligne(t, g) return Kit.cligne(t, g) end

--- Mouvements de vie + tête qui accompagne la voix (lissée).
function P.vie(t, graine, ampl, voix)
	local a = Kit.vivant(t, graine, ampl or 1)
	if voix then
		local e = P.energie_lisse(voix, t)
		a.Neck = {a.Neck[1] + e * 5, a.Neck[2] + math.sin(t * 2.6 + graine) * 4 * e, a.Neck[3]}
	end
	return a
end

-- Gestes vérifiés (angles en degrés, x = vers l'avant, z = écarté du corps). Toujours combinés par P.geste.
P.GESTES = {
	repos = {},
	parle_d = {RightShoulder = {28, 0, 12}, RightElbow = {45, 0, 0}},
	parle_g = {LeftShoulder = {28, 0, -12}, LeftElbow = {45, 0, 0}},
	deux_mains = {RightShoulder = {35, 0, 14}, RightElbow = {50, 0, 0}, LeftShoulder = {35, 0, -14}, LeftElbow = {50, 0, 0}},
	montre = {RightShoulder = {80, 0, 6}, RightElbow = {5, 0, 0}},
	salut = {RightShoulder = {0, 0, 125}, RightElbow = {0, 0, 35}},
	hausse = {RightShoulder = {10, 0, 28}, RightElbow = {70, 0, 0}, LeftShoulder = {10, 0, -28}, LeftElbow = {70, 0, 0}},
	bras_leves = {RightShoulder = {0, 0, 120}, LeftShoulder = {0, 0, -120}},
	tient = {RightShoulder = {40, 0, 8}, RightElbow = {55, 0, 0}},
	telephone = {RightShoulder = {20, 0, 38}, RightElbow = {125, 0, 0}},
	main_tendue = {RightShoulder = {50, 0, -8}, RightElbow = {10, 0, 0}},
	main_tendue_g = {LeftShoulder = {70, 0, 8}, LeftElbow = {10, 0, 0}},
	montre_cote = {RightShoulder = {10, 0, 75}, RightElbow = {10, 0, 0}},
	manette = {RightShoulder = {40, 0, 10}, RightElbow = {70, 0, 0}, LeftShoulder = {40, 0, -10}, LeftElbow = {70, 0, 0}},
}
--- Mélange de gestes : liste de {nom, poids} fusionnée sur une base (poids 0..1, interpolés).
function P.geste(base, ...)
	local a = base or {}
	for _, g in ipairs({...}) do a = Kit.melange(a, Kit.fusion(a, P.GESTES[g[1]]), g[2] or 1) end
	return a
end
function P.fusion(...) return Kit.fusion(...) end
function P.assis() return Kit.assis() end
function P.marche(t, ampl) return Kit.marche(t, ampl) end

-- ---------------------------------------------------------------- caméra
--- Caméra devant un acteur, calée sur sa racine (pas sur sa tête) : dist devant, lat à sa droite, haut, visée.
function P.devant(nom, dist, lat, haut, viseDy)
	local r = RAC[nom]
	local tete = Kit.tete(P.Ac[nom]).Position
	local h = Vector3.new(r.Position.X, tete.Y, r.Position.Z)
	return CFrame.lookAt(h + r.LookVector * dist + r.RightVector * (lat or 0) + Vector3.new(0, haut or 0, 0), h + Vector3.new(0, viseDy or -0.3, 0))
end
--- Caméra par-dessus l'épaule de `nom` vers `cible` (position).
function P.epaule(nom, cible, recul, lat, haut)
	local r = RAC[nom]
	local tete = Kit.tete(P.Ac[nom]).Position
	local dir = (cible - tete) * Vector3.new(1, 0, 1)
	dir = dir.Magnitude > 0 and dir.Unit or r.LookVector
	local droite = dir:Cross(Vector3.new(0, 1, 0))
	local pos = tete - dir * (recul or 3) + droite * (lat or 1.2) + Vector3.new(0, haut or 0.6, 0)
	return CFrame.lookAt(pos, cible)
end
function P.vue(pos, cible) return CFrame.lookAt(pos, cible) end
function P.glisse(a, b, k) return a:Lerp(b, doux(k)) end

-- ---------------------------------------------------------------- lumière
local LUMIERES = {
	jour = {ClockTime = 15.3, Brightness = 3.2, OutdoorAmbient = Color3.fromRGB(150, 152, 165), Ambient = Color3.fromRGB(125, 128, 140), Expo = 0},
	interieur = {ClockTime = 15.3, Brightness = 3.0, OutdoorAmbient = Color3.fromRGB(165, 165, 175), Ambient = Color3.fromRGB(150, 150, 160), Expo = 0.1},
	soir = {ClockTime = 18.2, Brightness = 2.2, OutdoorAmbient = Color3.fromRGB(150, 120, 120), Ambient = Color3.fromRGB(120, 105, 115), Expo = 0},
	nuit_dedans = {ClockTime = 23.5, Brightness = 0.6, OutdoorAmbient = Color3.fromRGB(110, 100, 110), Ambient = Color3.fromRGB(150, 130, 125), Expo = 0.25},
	nuit = {ClockTime = 23.5, Brightness = 1.2, OutdoorAmbient = Color3.fromRGB(70, 80, 120), Ambient = Color3.fromRGB(70, 78, 110), Expo = 0.35},
}
function P.lumiere(nom)
	local l = LUMIERES[nom]
	L.ClockTime = l.ClockTime; L.Brightness = l.Brightness; L.OutdoorAmbient = l.OutdoorAmbient; L.Ambient = l.Ambient
	L.ExposureCompensation = l.Expo
	L.EnvironmentSpecularScale = 1; L.ShadowSoftness = 0.25
	L.Atmosphere.Density = (nom == "nuit") and 0.3 or 0.22; L.Atmosphere.Haze = 0; L.Atmosphere.Glare = 0
	L.ColorCorrection.Contrast = 0.14; L.ColorCorrection.Saturation = (nom == "nuit") and 0.1 or 0.22
	L.ColorCorrection.TintColor = (nom == "nuit") and Color3.fromRGB(225, 232, 255) or (nom == "nuit_dedans") and Color3.fromRGB(255, 232, 210) or Color3.fromRGB(255, 250, 242)
	L.SunRays.Enabled = false
end

-- ---------------------------------------------------------------- accessoires
local Props = workspace:FindFirstChild("Accessoires") or Instance.new("Folder", workspace)
Props.Name = "Accessoires"
P.props = {}

--- Panneau (ou écran) : bloc avec un texte sur sa face avant. Créé une fois, puis déplacé/modifié.
function P.panneau(nom, cf, taille, texte, fond, encre, police)
	local p = Props:FindFirstChild(nom)
	if not p then
		p = Instance.new("Part"); p.Name = nom; p.Anchored = true; p.CanCollide = false; p.Material = Enum.Material.SmoothPlastic
		local g = Instance.new("SurfaceGui"); g.Name = "G"; g.Face = Enum.NormalId.Front; g.LightInfluence = 0.15
		g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 60; g.Parent = p
		local tl = Instance.new("TextLabel"); tl.Name = "T"; tl.Size = UDim2.fromScale(1, 1); tl.BackgroundTransparency = 1
		tl.TextScaled = true; tl.Font = police or Enum.Font.FredokaOne; tl.Parent = g
		local pad = Instance.new("UIPadding"); pad.PaddingLeft = UDim.new(0.06, 0); pad.PaddingRight = UDim.new(0.06, 0)
		pad.PaddingTop = UDim.new(0.08, 0); pad.PaddingBottom = UDim.new(0.08, 0); pad.Parent = tl
		p.Parent = Props
	end
	p.Size = taille; p.CFrame = cf; p.Color = fond or Color3.new(1, 1, 1); p.Transparency = 0
	local tl = p.G.T
	if tl.Text ~= texte then tl.Text = texte end
	tl.TextColor3 = encre or Color3.fromRGB(20, 20, 24)
	P.props[nom] = true
	return p
end
function P.bloc(nom, cf, taille, couleur, matiere, forme)
	local p = Props:FindFirstChild(nom)
	if not p then
		p = Instance.new("Part"); p.Name = nom; p.Anchored = true; p.CanCollide = false
		if forme then p.Shape = forme end
		p.Parent = Props
	end
	p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = matiere or Enum.Material.SmoothPlastic; p.Transparency = 0
	P.props[nom] = true
	return p
end
--- Accessoires non utilisés à cette image : cachés.
function P.finProps()
	for _, p in ipairs(Props:GetChildren()) do
		local utilise = P.props[p.Name] == true
		if not utilise and p:IsA("BasePart") then p.Transparency = 1 end
		for _, d in ipairs(p:GetDescendants()) do
			if (d:IsA("SurfaceGui") or d:IsA("BillboardGui") or d:IsA("Light")) and d.Enabled ~= utilise then d.Enabled = utilise end
		end
	end
	P.props = {}
end

--- Compteur au-dessus de la tête d'un acteur (bulle blanche, chiffre noir).
function P.compteur(nom, texte, couleur)
	local m = P.Ac[nom]
	local tete = Kit.tete(m)
	local b = P.bloc("Compteur" .. nom, tete.CFrame + Vector3.new(0, 2.1, 0), Vector3.new(0.1, 0.1, 0.1), Color3.new(1, 1, 1))
	b.Transparency = 1
	local g = b:FindFirstChild("B")
	if not g then
		g = Instance.new("BillboardGui"); g.Name = "B"; g.Size = UDim2.fromScale(3.2, 1.2); g.LightInfluence = 0; g.AlwaysOnTop = false; g.Parent = b
		local f = Instance.new("TextLabel"); f.Name = "T"; f.Size = UDim2.fromScale(1, 1); f.BackgroundColor3 = Color3.new(1, 1, 1)
		f.TextScaled = true; f.Font = Enum.Font.FredokaOne; f.TextColor3 = Color3.fromRGB(20, 20, 24); f.Parent = g
		local c = Instance.new("UICorner"); c.CornerRadius = UDim.new(0.35, 0); c.Parent = f
		local s = Instance.new("UIStroke"); s.Thickness = 3; s.Color = Color3.fromRGB(20, 20, 24); s.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; s.Parent = f
	end
	g.Adornee = b; g.Enabled = true
	g.T.Text = texte; g.T.TextColor3 = couleur or Color3.fromRGB(20, 20, 24)
	return b
end

--- « Pouf » de téléportation : boules blanches qui gonflent puis s'effacent (k de 0 à 1).
function P.pouf(nom, centre, k)
	if k <= 0 or k >= 1 then return end
	for i = 1, 7 do
		local a = i * 0.9
		local d = Vector3.new(math.cos(a) * 1.4, (i % 3) * 0.9, math.sin(a) * 1.4) * (0.4 + k)
		local s = (1.2 + (i % 2) * 0.6) * (0.5 + k * 0.8)
		local b = P.bloc(nom .. i, CFrame.new(centre + Vector3.new(0, 2.4, 0) + d), Vector3.new(s, s, s), Color3.fromRGB(250, 250, 252), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
		b.Transparency = 0.15 + 0.85 * k ^ 2
	end
end

return P
