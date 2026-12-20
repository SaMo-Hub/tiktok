-- Décors construits en code pour l'étalon (chambre de Peter, entrée de la résidence).
local D = {}
local C = Color3.fromRGB

local function piece(parent, nom, taille, cf, couleur, matiere, props)
	local p = Instance.new("Part")
	p.Name = nom; p.Anchored = true; p.Size = taille; p.CFrame = cf; p.Color = couleur
	p.Material = matiere or Enum.Material.SmoothPlastic; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	for k, v in pairs(props or {}) do p[k] = v end
	p.Parent = parent
	return p
end

local function texte(p, face, txt, couleur, police, fond)
	local g = Instance.new("SurfaceGui"); g.Face = face; g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 80; g.LightInfluence = 0.3; g.Parent = p
	local t = Instance.new("TextLabel"); t.Size = UDim2.fromScale(1, 1); t.BackgroundTransparency = fond and 0 or 1
	if fond then t.BackgroundColor3 = fond end
	t.Text = txt; t.TextScaled = true; t.Font = police or Enum.Font.GothamBlack; t.TextColor3 = couleur; t.Parent = g
	local pad = Instance.new("UIPadding"); pad.PaddingLeft = UDim.new(0.08, 0); pad.PaddingRight = UDim.new(0.08, 0)
	pad.PaddingTop = UDim.new(0.12, 0); pad.PaddingBottom = UDim.new(0.12, 0); pad.Parent = t
	return g
end

-- Chambre : sol (dessus) en y = SOL, mur du fond en z = -15, caméra côté z positif.
D.CHAMBRE = Vector3.new(800, -20, 0)
function D.chambre()
	local o = D.CHAMBRE
	local f = workspace:FindFirstChild("Chambre"); if f then f:Destroy() end
	f = Instance.new("Model"); f.Name = "Chambre"
	local function at(x, y, z) return CFrame.new(o + Vector3.new(x, y, z)) end
	local MENTHE, MARINE = C(196, 232, 206), C(28, 48, 122)
	piece(f, "Sol", Vector3.new(30, 1, 32), at(0, -0.5, 0), C(214, 168, 116), Enum.Material.WoodPlanks)
	piece(f, "Plafond", Vector3.new(30, 1, 32), at(0, 14.5, 0), C(245, 245, 240))
	piece(f, "MurFond", Vector3.new(30, 14, 1), at(0, 7, -16.5), MENTHE)
	piece(f, "MurGauche", Vector3.new(1, 14, 32), at(-15.5, 7, 0), MENTHE)
	piece(f, "MurDroit", Vector3.new(1, 14, 32), at(15.5, 7, 0), MENTHE)
	piece(f, "MurAvant", Vector3.new(30, 14, 1), at(0, 7, 16.5), MENTHE)
	piece(f, "Plinthe", Vector3.new(30, 0.6, 0.2), at(0, 0.3, -15.9), C(250, 250, 250))
	-- fenêtre (mur du fond, à gauche) : vitre, cadre blanc, croisillons, immeuble en face
	local fx, fy = -7, 6.5
	piece(f, "Vitre", Vector3.new(11, 7, 0.2), at(fx, fy, -16.0), C(200, 230, 245), Enum.Material.Glass, {Transparency = 0.55})
	for _, s in ipairs({{11.6, 0.5, 0, 3.7}, {11.6, 0.5, 0, -3.7}, {0.5, 7.4, -5.6, 0}, {0.5, 7.4, 5.6, 0}, {0.35, 7, 0, 0}, {11, 0.35, 0, 0.6}}) do
		piece(f, "Cadre", Vector3.new(s[1], s[2], 0.5), at(fx + s[3], fy + s[4], -15.9), C(252, 252, 252))
	end
	piece(f, "Rebord", Vector3.new(12.4, 0.4, 1.2), at(fx, fy - 4.0, -15.5), C(252, 252, 252))
	piece(f, "Facade", Vector3.new(40, 30, 1), at(fx, fy, -26), C(232, 222, 210))
	for i = -2, 2 do piece(f, "FenetreFace", Vector3.new(3, 4, 0.3), at(fx + i * 6, fy + 1, -25.4), (i % 2 == 0) and C(120, 170, 200) or C(200, 90, 100)) end
	-- rideaux bleu marine et tringle dorée
	piece(f, "RideauG", Vector3.new(2.2, 10, 0.6), at(fx - 6.9, fy - 1.0, -15.4), MARINE, Enum.Material.Fabric)
	piece(f, "RideauD", Vector3.new(2.2, 10, 0.6), at(fx + 6.9, fy - 1.0, -15.4), MARINE, Enum.Material.Fabric)
	piece(f, "Tringle", Vector3.new(16.5, 0.3, 0.3), at(fx, fy + 4.3, -15.2), C(222, 182, 60), Enum.Material.Metal)
	-- suspension
	piece(f, "Fil", Vector3.new(0.1, 3, 0.1), at(-2, 12.5, -6), C(30, 30, 30))
	local abat = piece(f, "Abat", Vector3.new(3.4, 2, 3.4), at(-2, 10.3, -6), C(255, 255, 255), Enum.Material.SmoothPlastic, {Shape = Enum.PartType.Cylinder})
	abat.CFrame = abat.CFrame * CFrame.Angles(0, 0, math.rad(90))
	local ampoule = piece(f, "Ampoule", Vector3.new(1.2, 1.2, 1.2), at(-2, 9.2, -6), C(255, 244, 214), Enum.Material.Neon, {Shape = Enum.PartType.Ball})
	local l = Instance.new("PointLight"); l.Range = 26; l.Brightness = 1.6; l.Color = C(255, 236, 205); l.Shadows = true; l.Parent = ampoule
	-- lit de Peter (à droite, tête de lit contre le mur du fond)
	piece(f, "TeteLit", Vector3.new(8.4, 4.2, 0.8), at(6.5, 2.1, -15.5), MARINE)
	piece(f, "CadreLit", Vector3.new(8.4, 1.4, 12.5), at(6.5, 0.7, -9.2), C(250, 250, 250))
	piece(f, "SocleLit", Vector3.new(8.6, 0.5, 12.7), at(6.5, 0.25, -9.2), MARINE)
	piece(f, "Matelas", Vector3.new(8, 1, 12), at(6.5, 1.9, -9.3), C(245, 247, 250), Enum.Material.Fabric)
	piece(f, "Couverture", Vector3.new(8.3, 0.5, 8.4), at(6.5, 2.55, -7.4), C(56, 98, 196), Enum.Material.Fabric)
	piece(f, "Rabat", Vector3.new(8.3, 0.52, 1.4), at(6.5, 2.57, -11.3), C(245, 247, 250), Enum.Material.Fabric)
	piece(f, "Oreiller", Vector3.new(4.6, 0.9, 2.2), at(6.5, 2.75, -13.5), C(252, 252, 252), Enum.Material.Fabric)
	-- panneau PETER, affiche SPACE RACER, table de nuit et réveil
	texte(piece(f, "PanneauPeter", Vector3.new(6, 2, 0.2), at(6.5, 8.3, -15.9), C(30, 90, 200)), Enum.NormalId.Back, "PETER", C(255, 255, 255))
	texte(piece(f, "Affiche", Vector3.new(4.2, 5.2, 0.2), at(13, 7.5, -15.9), C(24, 34, 92)), Enum.NormalId.Back, "SPACE RACER", C(255, 205, 60))
	piece(f, "TableNuit", Vector3.new(3, 2.8, 3), at(12.6, 1.4, -13.5), C(250, 250, 250))
	local reveil = piece(f, "Reveil", Vector3.new(1.8, 0.9, 0.7), at(12.6, 3.25, -13.2), C(20, 20, 24))
	texte(reveil, Enum.NormalId.Back, "7:00", C(80, 255, 140), Enum.Font.Code)
	piece(f, "SocleReveil", Vector3.new(1.9, 0.25, 0.8), at(12.6, 2.9, -13.2), C(220, 40, 40))
	-- côté de Rose : panneau rose, tapis rond
	texte(piece(f, "PanneauRose", Vector3.new(0.2, 2, 5), at(-15.0, 8, 6), C(255, 160, 200)), Enum.NormalId.Right, "ROSE ♥", C(255, 255, 255))
	local tapis = piece(f, "Tapis", Vector3.new(0.12, 9, 9), at(-6, 0.06, 7), C(252, 190, 214), Enum.Material.Fabric, {Shape = Enum.PartType.Cylinder})
	tapis.CFrame = tapis.CFrame * CFrame.Angles(0, 0, math.rad(90))
	-- ligne de scotch jaune et « PETER » peint au sol
	local scotch = piece(f, "Scotch", Vector3.new(0.7, 0.06, 34), at(0.5, 0.03, 0), C(255, 214, 40))
	scotch.CFrame = scotch.CFrame * CFrame.Angles(0, math.rad(-14), 0)
	local peint = piece(f, "SolPeter", Vector3.new(6, 0.04, 1.8), at(-3.6, 0.02, 6.5), C(186, 136, 92), Enum.Material.WoodPlanks, {Transparency = 1})
	peint.CFrame = peint.CFrame * CFrame.Angles(0, math.rad(-14 + 180), 0)
	texte(peint, Enum.NormalId.Top, "PETER", C(40, 90, 200))
	f.Parent = workspace
	return f
end

-- Entrée de la résidence : grille noire, enseigne verte, pavés, immeubles derrière.
D.ENTREE = Vector3.new(800, -20, 300)
function D.entree()
	local o = D.ENTREE
	local f = workspace:FindFirstChild("Entree"); if f then f:Destroy() end
	f = Instance.new("Model"); f.Name = "Entree"
	local function at(x, y, z) return CFrame.new(o + Vector3.new(x, y, z)) end
	piece(f, "Paves", Vector3.new(80, 1, 60), at(0, -0.5, 0), C(170, 160, 150), Enum.Material.Brick)
	piece(f, "Rue", Vector3.new(80, 0.9, 14), at(0, -0.45, 24), C(70, 72, 80), Enum.Material.Asphalt)
	-- grille
	for i = -11, 11 do piece(f, "Barreau", Vector3.new(0.35, 9, 0.35), at(i * 0.9, 4.5, -4), C(20, 20, 24), Enum.Material.Metal) end
	piece(f, "Traverse", Vector3.new(21, 0.5, 0.5), at(0, 8.7, -4), C(20, 20, 24), Enum.Material.Metal)
	piece(f, "Traverse", Vector3.new(21, 0.5, 0.5), at(0, 1.2, -4), C(20, 20, 24), Enum.Material.Metal)
	for _, x in ipairs({-11.5, 11.5}) do
		piece(f, "Pilier", Vector3.new(2.2, 14, 2.2), at(x, 7, -4), C(118, 70, 52), Enum.Material.Brick)
		piece(f, "BoulePilier", Vector3.new(1.2, 1.2, 1.2), at(x, 14.6, -4), C(214, 180, 70), Enum.Material.Metal, {Shape = Enum.PartType.Ball})
	end
	texte(piece(f, "Enseigne", Vector3.new(25, 3.2, 0.6), at(0, 12.2, -4), C(28, 78, 60)), Enum.NormalId.Back, "LES ÉRABLES", C(255, 255, 255))
	-- immeubles derrière, arbres
	local teintes = {C(214, 196, 170), C(176, 120, 96), C(232, 220, 196), C(150, 112, 92)}
	for i = -3, 3 do
		local h = 18 + (i % 3) * 5
		piece(f, "Immeuble", Vector3.new(11, h, 10), at(i * 11.5, h / 2, -22), teintes[(i % #teintes) + 1], Enum.Material.Brick)
		for r = 1, math.floor(h / 5) do
			for cpos = -1, 1 do piece(f, "Fen", Vector3.new(2.2, 2.6, 0.3), at(i * 11.5 + cpos * 3.3, r * 4.6, -16.9), C(150, 200, 230), Enum.Material.Glass) end
		end
	end
	for _, x in ipairs({-18, 18}) do
		piece(f, "Tronc", Vector3.new(1, 6, 1), at(x, 3, 2), C(110, 74, 46), Enum.Material.Wood)
		piece(f, "Feuillage", Vector3.new(7, 7, 7), at(x, 8, 2), C(70, 170, 80), Enum.Material.Grass, {Shape = Enum.PartType.Ball})
	end
	f.Parent = workspace
	return f
end

return D
