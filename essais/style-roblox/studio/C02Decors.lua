-- « Dans mon monde… » épisode 2 (Naruto) : décors fixes et monstres construits en code.
-- Village : workspace["Sunlit Ninja Village"] (generate_scene, 23/11/2026) : rue x 4586-4614 (centre 4600), sol y = 0,
-- maisons de z -12 à -134 (ouest x 4552-4586, est 4614-4648, toits à y 33-38), stand de ramen (4572, -96).
-- Ajouts (dossier workspace.NA_Decors, M.construire()) : grand sol, aire de jeux et balançoire à l'entrée (z ≈ +24),
-- grande tour (4626, -160), falaise aux visages (façade z = -205, sommet y = 70, quatre visages + place vide),
-- clairière d'entraînement dans la forêt (centre 4760, -80).
-- Monstres (posés à chaque image par C02.lua, queues dessinées à part) : M.renard(cf, parent), M.dixQueues(cf, parent),
-- `cf` = pied du monstre au sol, regard vers -Z local.
local C, V3 = Color3.fromRGB, Vector3.new
local M = {}

local function part(parent, nom, taille, cf, couleur, mat, forme, classe)
	local p = Instance.new(classe or "Part"); p.Name = nom; p.Anchored = true; p.CanCollide = false
	p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = mat or Enum.Material.SmoothPlastic
	if p:IsA("Part") then
		p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
		if forme then p.Shape = forme end
	end
	p.Parent = parent
	return p
end
M.part = part
local function tete(parent, nom, cf, l, couleur, mat)       -- tête classique de Roblox (mesh Head) de largeur l
	local p = part(parent, nom, V3(l, l / 2, l / 2), cf, couleur, mat)
	local sm = Instance.new("SpecialMesh"); sm.MeshType = Enum.MeshType.Head; sm.Scale = V3(1.25, 1.25, 1.25); sm.Parent = p
	return p
end
M.tete = tete

M.BALANCOIRE = V3(4596, 0, 24)       -- point au sol sous la balançoire
M.BRANCHE = 10.5                      -- hauteur de la branche
M.TOUR = V3(4626, 0, -160)
M.FALAISE_Z = -205
M.VISAGES = {V3(4530, 40, -203), V3(4572, 40, -203), V3(4614, 40, -203), V3(4656, 40, -203)}
M.VIDE = V3(4698, 40, -205)          -- la place vide (le futur visage du héros)
M.CLAIRIERE = V3(4760, 0, -80)

local function arbre(f, nom, pos, h, r)
	part(f, nom .. "Tronc", V3(h, 1.6, 1.6), CFrame.new(pos + V3(0, h / 2, 0)) * CFrame.Angles(0, 0, math.rad(90)), C(110, 74, 46), Enum.Material.Wood, Enum.PartType.Cylinder)
	for i, d in ipairs({V3(0, 0, 0), V3(r * 0.5, -r * 0.25, r * 0.3), V3(-r * 0.45, -r * 0.2, -r * 0.35), V3(0.2, r * 0.4, -0.3)}) do
		part(f, nom .. "Feuilles" .. i, V3(r * 2, r * 2, r * 2) * (i == 1 and 1 or 0.75), CFrame.new(pos + V3(0, h + r * 0.5, 0) + d),
			(i % 2 == 0) and C(70, 150, 60) or C(92, 172, 72), Enum.Material.Grass, Enum.PartType.Ball)
	end
end
M.arbre = arbre

function M.construire()
	local ancien = workspace:FindFirstChild("NA_Decors"); if ancien then ancien:Destroy() end
	local f = Instance.new("Folder"); f.Name = "NA_Decors"
	-- grand sol de terre battue (sous la rue générée) et herbe autour
	part(f, "Sol", V3(420, 1, 460), CFrame.new(4620, -0.56, -60), C(214, 188, 146), Enum.Material.Ground)
	part(f, "Herbe", V3(130, 1, 140), CFrame.new(4770, -0.5, -80), C(98, 160, 72), Enum.Material.Grass)
	-- aire de jeux : herbe, grand arbre à la branche horizontale (la balançoire est dessinée à chaque image)
	part(f, "HerbeJeux", V3(40, 1, 30), CFrame.new(4600, -0.48, 26), C(104, 168, 76), Enum.Material.Grass)
	local b = M.BALANCOIRE
	arbre(f, "ArbreJeux", b + V3(-7, 0, 1), 12, 5.5)
	part(f, "Branche", V3(13, 1.1, 1.1), CFrame.new(b + V3(-0.5, M.BRANCHE, 0.4)) * CFrame.Angles(0, 0, math.rad(-4)), C(110, 74, 46), Enum.Material.Wood, Enum.PartType.Cylinder)
	part(f, "Toboggan", V3(2.2, 0.3, 9), CFrame.new(4610, 2.2, 22) * CFrame.Angles(math.rad(-28), 0, 0), C(230, 80, 60))
	part(f, "TobogganEchelle", V3(2.2, 5, 0.4), CFrame.new(4610, 2.5, 26.2), C(90, 140, 210))
	part(f, "BacSable", V3(7, 0.6, 7), CFrame.new(4590, 0.3, 32), C(236, 214, 160), Enum.Material.Sand)
	-- grande tour : fût rouge, réservoir, toit ; posée à chaque image si elle tombe (C02 la fait pivoter)
	local tour = Instance.new("Model"); tour.Name = "Tour"; tour.Parent = f
	local t0 = M.TOUR
	part(tour, "Fut", V3(32, 8, 8), CFrame.new(t0 + V3(0, 16, 0)) * CFrame.Angles(0, 0, math.rad(90)), C(196, 70, 50), Enum.Material.Brick, Enum.PartType.Cylinder)
	part(tour, "Reservoir", V3(7, 13, 13), CFrame.new(t0 + V3(0, 35.5, 0)) * CFrame.Angles(0, 0, math.rad(90)), C(150, 150, 156), Enum.Material.Metal, Enum.PartType.Cylinder)
	part(tour, "Toit1", V3(1.5, 15, 15), CFrame.new(t0 + V3(0, 39.6, 0)) * CFrame.Angles(0, 0, math.rad(90)), C(210, 60, 40), nil, Enum.PartType.Cylinder)
	part(tour, "Toit2", V3(2, 9, 9), CFrame.new(t0 + V3(0, 41.2, 0)) * CFrame.Angles(0, 0, math.rad(90)), C(210, 60, 40), nil, Enum.PartType.Cylinder)
	part(tour, "Pointe", V3(1.2, 4, 1.2), CFrame.new(t0 + V3(0, 44, 0)), C(250, 210, 80), Enum.Material.Metal)
	for i = 0, 3 do
		part(tour, "Bande" .. i, V3(0.6, 8.4, 8.4), CFrame.new(t0 + V3(0, 5 + i * 7, 0)) * CFrame.Angles(0, 0, math.rad(90)), C(240, 230, 210), nil, Enum.PartType.Cylinder)
	end
	tour:SetAttribute("Pivot", CFrame.new(t0))
	-- falaise aux visages : paroi de roche, quatre têtes sculptées, une place vide
	local z = M.FALAISE_Z
	local ROCHE, ROCHE2 = C(170, 146, 120), C(150, 128, 104)
	part(f, "Falaise", V3(260, 70, 40), CFrame.new(4614, 35, z - 20), ROCHE, Enum.Material.Rock)
	part(f, "FalaiseHaut", V3(260, 4, 46), CFrame.new(4614, 71, z - 20), C(96, 150, 70), Enum.Material.Grass)
	for i = 1, 8 do arbre(f, "ArbreFalaise" .. i, V3(4520 + i * 21, 73, z - 28 - (i % 3) * 6), 6, 4) end
	for i, p in ipairs(M.VISAGES) do
		-- tête classique géante (boîte de 40 → visage de ~22), tournée vers +Z (vers le village)
		local u = 1.8
		local h = tete(f, "Visage" .. i, CFrame.new(p) * CFrame.Angles(0, math.pi, 0), 40, C(186, 162, 136), Enum.Material.SmoothPlastic)
		-- traits : nos calques de visage (yeux, bouche) teintés sombre, comme gravés dans la pierre
		local TRAITS = {{"rbxassetid://75659860082667", "rbxassetid://117634011523662"}, {"rbxassetid://78393987552750", "rbxassetid://111106478457574"},
			{"rbxassetid://100856779060910", "rbxassetid://117634011523662"}, {"rbxassetid://75659860082667", "rbxassetid://125565259740625"}}
		for k, tex in ipairs(TRAITS[i]) do
			local d = Instance.new("Decal"); d.Name = "Trait" .. k; d.Face = Enum.NormalId.Front; d.Texture = tex
			d.Color3 = C(70, 56, 44); d.Transparency = 0.15; d.Parent = h
		end
		if i == 4 then
			for k = -2, 2 do
				part(f, "Pointe" .. i .. k, V3(4, 6 * u, 3 * u), CFrame.new(p + V3(k * 4 * u, (9.5 - math.abs(k)) * u, 2)) * CFrame.Angles(0, math.rad(90), math.rad(-k * 14)), ROCHE2, Enum.Material.Rock, nil, "WedgePart")
			end
		elseif i == 3 then
			part(f, "Casque" .. i, V3(22 * u, 4 * u, 12 * u), CFrame.new(p + V3(0, 8.6 * u, 1)), ROCHE2, Enum.Material.Rock)
		else
			part(f, "Cheveux" .. i, V3(23 * u, 5 * u, 13 * u), CFrame.new(p + V3(0, 8.4 * u, 0)), ROCHE2, Enum.Material.Rock)
		end
	end
	part(f, "PlaceVide", V3(34, 34, 2), CFrame.new(M.VIDE + V3(0, 0, 1)), C(180, 156, 130), Enum.Material.Rock)
	-- forêt d'entraînement : arbres en cercle autour de la clairière, rondins, cibles
	local cl = M.CLAIRIERE
	for i = 1, 14 do
		local a = i / 14 * math.pi * 2
		arbre(f, "ArbreForet" .. i, cl + V3(math.cos(a) * (26 + (i % 3) * 5), 0, math.sin(a) * (24 + (i % 2) * 6)), 10 + (i % 4) * 2, 5)
	end
	for i, d in ipairs({V3(-6, 0, -8), V3(0, 0, -10), V3(6, 0, -8)}) do
		part(f, "Rondin" .. i, V3(1.4, 5, 1.4), CFrame.new(cl + d + V3(0, 2.5, 0)), C(140, 96, 60), Enum.Material.Wood)
	end
	part(f, "Banc", V3(8, 1.2, 1.4), CFrame.new(cl + V3(0, 0.75, -16)), C(130, 86, 52), Enum.Material.Wood)
	f.Parent = workspace
	return f
end

--- Renard à neuf queues (sans les queues) : corps orange, tête de renard, grandes oreilles, yeux rouges, gueule.
function M.renard(cf, parent)
	local m = Instance.new("Model"); m.Name = "NA_Renard"
	local OR, OR2, NOIR, ROUGE = C(236, 120, 30), C(214, 96, 24), C(30, 22, 20), C(220, 30, 20)
	part(m, "Corps", V3(14, 13, 22), cf * CFrame.new(0, 14, 4), OR)
	part(m, "Poitrail", V3(12, 12, 6), cf * CFrame.new(0, 15, -8), OR2)
	for _, s in ipairs({-1, 1}) do
		part(m, "PatteAv" .. s, V3(4, 12, 4), cf * CFrame.new(s * 5, 6, -7), OR2)
		part(m, "PatteAr" .. s, V3(4.5, 11, 5), cf * CFrame.new(s * 5, 5.5, 12), OR2)
		part(m, "Griffes" .. s, V3(4.4, 1, 1.2), cf * CFrame.new(s * 5, 0.5, -9.4), NOIR)
	end
	local tc = cf * CFrame.new(0, 25, -10)
	part(m, "Tete", V3(13, 11, 11), tc, OR)
	part(m, "Museau", V3(7, 5, 7), tc * CFrame.new(0, -2.2, -8), OR)
	part(m, "Truffe", V3(2.4, 1.6, 1.2), tc * CFrame.new(0, -0.8, -11.6), NOIR)
	part(m, "Gueule", V3(6.4, 1, 5), tc * CFrame.new(0, -4.4, -8.4), C(170, 30, 30))
	for k = -2, 2 do
		part(m, "Dent" .. k, V3(0.8, 1.4, 0.6), tc * CFrame.new(k * 1.3, -3.6, -11.2) * CFrame.Angles(math.pi, 0, 0), C(250, 248, 240), nil, nil, "WedgePart")
	end
	for _, s in ipairs({-1, 1}) do
		part(m, "Oreille" .. s, V3(2, 6.5, 4.5), tc * CFrame.new(s * 4.6, 8.2, 1) * CFrame.Angles(0, 0, math.rad(-s * 22)) * CFrame.Angles(0, math.rad(s * 90), 0), OR, nil, nil, "WedgePart")
		part(m, "Joue" .. s, V3(3, 4, 6), tc * CFrame.new(s * 6.2, -2.5, -2.5) * CFrame.Angles(0, math.rad(s * 90), 0), C(250, 236, 220), nil, nil, "WedgePart")
		part(m, "Marque" .. s, V3(4.2, 2.4, 0.6), tc * CFrame.new(s * 3.3, 1.6, -5.5) * CFrame.Angles(0, 0, math.rad(s * 18)), NOIR)
		part(m, "Oeil" .. s, V3(3.0, 1.6, 0.5), tc * CFrame.new(s * 3.3, 1.6, -5.85) * CFrame.Angles(0, 0, math.rad(s * 18)), ROUGE, Enum.Material.Neon)
		part(m, "Pupille" .. s, V3(0.4, 1.5, 0.3), tc * CFrame.new(s * 3.3, 1.6, -6.1), NOIR)
	end
	m:SetAttribute("Tete", cf:ToObjectSpace(tc))
	m:SetAttribute("Dos", CFrame.new(0, 17, 15))           -- départ des queues, dans le repère du monstre
	m.Parent = parent or workspace
	return m
end

--- Monstre à dix queues : énorme corps gris violacé, un seul grand œil rouge à cercles, cornes, gueule dentue.
function M.dixQueues(cf, parent)
	local m = Instance.new("Model"); m.Name = "NA_DixQueues"
	local GRIS, GRIS2, ROUGE, NOIR = C(112, 100, 120), C(90, 80, 100), C(220, 30, 30), C(30, 22, 30)
	part(m, "Corps", V3(26, 24, 30), cf * CFrame.new(0, 20, 6), GRIS, Enum.Material.Slate)
	for _, s in ipairs({-1, 1}) do
		part(m, "Bras" .. s, V3(7, 22, 7), cf * CFrame.new(s * 15, 12, -6) * CFrame.Angles(0, 0, math.rad(s * 8)), GRIS2, Enum.Material.Slate)
		part(m, "Main" .. s, V3(9, 3, 9), cf * CFrame.new(s * 16.5, 1.5, -8), GRIS2, Enum.Material.Slate)
		part(m, "Jambe" .. s, V3(9, 12, 10), cf * CFrame.new(s * 9, 6, 16), GRIS2, Enum.Material.Slate)
	end
	local tc = cf * CFrame.new(0, 37, -6)
	part(m, "Tete", V3(18, 14, 16), tc, GRIS, Enum.Material.Slate)
	part(m, "Oeil", V3(1, 10, 10), tc * CFrame.new(0, 2, -8.1) * CFrame.Angles(0, math.rad(90), 0), ROUGE, Enum.Material.Neon, Enum.PartType.Cylinder)
	for k, r in ipairs({7.6, 5.2, 2.8}) do
		part(m, "Cercle" .. k, V3(1.1, r, r), tc * CFrame.new(0, 2, -8.2 - k * 0.05) * CFrame.Angles(0, math.rad(90), 0), NOIR, nil, Enum.PartType.Cylinder)
		part(m, "Fond" .. k, V3(1.15, r - 0.7, r - 0.7), tc * CFrame.new(0, 2, -8.25 - k * 0.05) * CFrame.Angles(0, math.rad(90), 0), ROUGE, Enum.Material.Neon, Enum.PartType.Cylinder)
	end
	part(m, "Pupille", V3(1.2, 1.4, 1.4), tc * CFrame.new(0, 2, -8.5) * CFrame.Angles(0, math.rad(90), 0), NOIR, nil, Enum.PartType.Cylinder)
	for k = -4, 4 do
		part(m, "Dent" .. k, V3(1.4, 2.4, 1), tc * CFrame.new(k * 1.7, -5.6, -8.2) * CFrame.Angles(math.pi, 0, 0), C(240, 236, 220), nil, nil, "WedgePart")
	end
	part(m, "Gueule", V3(16, 2.2, 1), tc * CFrame.new(0, -5, -8), C(60, 20, 30))
	for i, d in ipairs({V3(-6, 9, 0), V3(6, 9, 0), V3(-3, 10, 3), V3(3, 10, 3), V3(0, 10.5, -2)}) do
		part(m, "Corne" .. i, V3(2.4, 7, 2.4), tc * CFrame.new(d) * CFrame.Angles(math.rad(-15), 0, math.rad(d.X * -3)), C(200, 190, 180), nil, nil, "WedgePart")
	end
	m:SetAttribute("Dos", CFrame.new(0, 24, 20))
	m.Parent = parent or workspace
	return m
end

return M
