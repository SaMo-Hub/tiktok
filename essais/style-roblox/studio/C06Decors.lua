-- « Dans mon monde… » épisode 6 (Le Mentaliste, partie 3) : décors ajoutés à ceux de C04Decors.
-- Bureau du directeur (x = 6800) : boiseries sombres, grand bureau face à la porte, écran éteint (le seul ordinateur
-- où le message n'apparaît pas), plaque « DIRECTEUR », bibliothèque, fenêtre de nuit ; mur avant avec porte.
-- Cellule (x = 6900) : murs de béton, banc, barreaux à l'avant (z = +3,5) avec cadenas, couloir devant.
-- Bureau des enquêtes : porte de sortie sur le mur de gauche (gardée par l'interrogateur).
local V3, C = Vector3.new, Color3.fromRGB
local M = {DIRECTION = V3(6800, 0, 0), CELLULE = V3(6900, 0, 0)}
local dossier
local function bloc(nom, cf, taille, couleur, mat, forme)
	local p = Instance.new("Part"); p.Name = nom; p.Anchored = true; p.CanCollide = false
	if forme then p.Shape = forme end
	p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = mat or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = dossier
	return p
end
local function lumiere(p, couleur, portee, force)
	local l = Instance.new("PointLight"); l.Color = couleur; l.Range = portee; l.Brightness = force; l.Shadows = false; l.Parent = p
end
local function plaque(p, txt, fond, encre)
	local g = Instance.new("SurfaceGui"); g.Face = Enum.NormalId.Back; g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 80; g.Parent = p
	local t = Instance.new("TextLabel"); t.Size = UDim2.fromScale(1, 1); t.BackgroundColor3 = fond; t.TextColor3 = encre; t.Text = txt
	t.TextScaled = true; t.Font = Enum.Font.GothamBlack; t.Parent = g
end

function M.construire()
	local racine = workspace:FindFirstChild("MT_Decors")
	for _, n in ipairs({"Direction", "Cellule"}) do local o = racine:FindFirstChild(n); if o then o:Destroy() end end

	-- ---------------------------------------------------------------- bureau du directeur
	dossier = Instance.new("Folder"); dossier.Name = "Direction"
	local d = M.DIRECTION
	local bois, boisF = C(96, 62, 40), C(60, 38, 26)
	bloc("Sol", CFrame.new(d + V3(0, -0.5, 0)), V3(16, 1, 16), C(110, 30, 34), Enum.Material.Carpet)
	bloc("MurFond", CFrame.new(d + V3(0, 5.5, -8)), V3(16, 11, 0.6), bois, Enum.Material.WoodPlanks)
	bloc("MurG", CFrame.new(d + V3(-8, 5.5, 0)), V3(0.6, 11, 16), bois, Enum.Material.WoodPlanks)
	bloc("MurD", CFrame.new(d + V3(8, 5.5, 0)), V3(0.6, 11, 16), bois, Enum.Material.WoodPlanks)
	bloc("Plafond", CFrame.new(d + V3(0, 11.25, 0)), V3(16, 0.5, 16), C(220, 214, 200))
	bloc("MurAvantG", CFrame.new(d + V3(-2.85, 5.5, 8)), V3(10.3, 11, 0.6), bois, Enum.Material.WoodPlanks)
	bloc("MurAvantD", CFrame.new(d + V3(6.3, 5.5, 8)), V3(3.4, 11, 0.6), bois, Enum.Material.WoodPlanks)
	bloc("Linteau", CFrame.new(d + V3(3.3, 9, 8)), V3(2.6, 4, 0.6), bois, Enum.Material.WoodPlanks)
	bloc("CouloirSol", CFrame.new(d + V3(3.3, -0.5, 12)), V3(10, 1, 8), C(150, 150, 156), Enum.Material.Carpet)
	bloc("CouloirMur", CFrame.new(d + V3(3.3, 5.5, 15.5)), V3(10, 11, 0.6), C(214, 210, 200), Enum.Material.Plaster)
	-- grand bureau, fauteuil, écran éteint, plaque, lampe
	bloc("Plateau", CFrame.new(d + V3(0, 2.5, -3)), V3(6, 0.3, 3), boisF, Enum.Material.Wood)
	bloc("Caisson", CFrame.new(d + V3(0, 1.2, -2.4)), V3(6, 2.3, 1.6), boisF, Enum.Material.Wood)
	bloc("Tiroir", CFrame.new(d + V3(-1.8, 1.9, -1.58)), V3(1.6, 0.6, 0.06), C(80, 52, 34), Enum.Material.Wood)
	bloc("Poignee", CFrame.new(d + V3(-1.8, 1.9, -1.52)), V3(0.5, 0.1, 0.06), C(200, 170, 80), Enum.Material.Metal)
	bloc("FauteuilAssise", CFrame.new(d + V3(0, 1.7, -5.4)), V3(2.4, 0.5, 2.2), C(30, 24, 22), Enum.Material.Leather)
	bloc("FauteuilDos", CFrame.new(d + V3(0, 3.6, -6.4)), V3(2.4, 3.4, 0.5), C(30, 24, 22), Enum.Material.Leather)
	bloc("EcranPied", CFrame.new(d + V3(1.4, 3.0, -3.9)), V3(0.3, 0.7, 0.3), C(30, 30, 34), Enum.Material.Metal)
	bloc("Ecran", CFrame.new(d + V3(1.4, 4.1, -4.0)), V3(2.8, 1.7, 0.15), C(26, 26, 30))
	local dalle = bloc("DirDalle", CFrame.new(d + V3(1.4, 4.1, -3.91)), V3(2.6, 1.5, 0.04), C(8, 8, 10), Enum.Material.Glass)
	dalle.Reflectance = 0.25          -- un écran éteint doit se lire comme un écran (reflet)
	local pl = bloc("Plaque", CFrame.new(d + V3(-1.2, 2.85, -1.75)) * CFrame.Angles(math.rad(-20), 0, 0), V3(1.8, 0.4, 0.1), C(200, 170, 80), Enum.Material.Metal)
	plaque(pl, "DIRECTEUR", C(30, 26, 22), C(220, 190, 100))
	local lampe = bloc("Lampe", CFrame.new(d + V3(-2.4, 3.6, -3.6)), V3(0.8, 0.5, 0.8), C(255, 220, 150), Enum.Material.Neon)
	lumiere(lampe, C(255, 214, 150), 16, 1.2)
	bloc("LampePied", CFrame.new(d + V3(-2.4, 3.0, -3.6)), V3(0.15, 0.8, 0.15), C(200, 170, 80), Enum.Material.Metal)
	-- bibliothèque, fenêtre de nuit, plante, drapeau
	bloc("Biblio", CFrame.new(d + V3(-4.6, 4.5, -7.4)), V3(5, 9, 0.8), boisF, Enum.Material.Wood)
	for r = 0, 3 do
		for i = 0, 5 do
			bloc("Livre" .. r .. i, CFrame.new(d + V3(-6.6 + i * 0.8, 1.6 + r * 2.1, -7.0)), V3(0.6, 1.4, 0.3), Color3.fromHSV((r * 6 + i) * 0.13 % 1, 0.45, 0.45), Enum.Material.SmoothPlastic)
		end
	end
	local fen = bloc("Fenetre", CFrame.new(d + V3(3.6, 6, -7.65)), V3(5, 4.4, 0.1), C(20, 30, 70), Enum.Material.Neon)
	fen.Transparency = 0.2
	bloc("Plante", CFrame.new(d + V3(6.4, 1.6, -6.4)), V3(1.8, 3.2, 1.8), C(60, 110, 60), Enum.Material.Grass, Enum.PartType.Ball)
	local pf = bloc("Plafonnier", CFrame.new(d + V3(0, 11, -1)), V3(2.4, 0.2, 2.4), C(255, 240, 220), Enum.Material.Neon)
	lumiere(pf, C(255, 236, 214), 22, 0.8)
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- cellule
	dossier = Instance.new("Folder"); dossier.Name = "Cellule"
	local c = M.CELLULE
	local beton = C(130, 132, 136)
	bloc("Sol", CFrame.new(c + V3(0, -0.5, 2)), V3(12, 1, 14), C(100, 102, 106), Enum.Material.Concrete)
	bloc("MurFond", CFrame.new(c + V3(0, 5, -3.6)), V3(12, 10, 0.6), beton, Enum.Material.Concrete)
	bloc("MurG", CFrame.new(c + V3(-6, 5, 2)), V3(0.6, 10, 14), beton, Enum.Material.Concrete)
	bloc("MurD", CFrame.new(c + V3(6, 5, 2)), V3(0.6, 10, 14), beton, Enum.Material.Concrete)
	bloc("Plafond", CFrame.new(c + V3(0, 10.25, 2)), V3(12, 0.5, 14), C(170, 170, 170))
	bloc("CouloirMur", CFrame.new(c + V3(0, 5, 9)), V3(12, 10, 0.6), C(160, 164, 168), Enum.Material.Concrete)
	bloc("Banc", CFrame.new(c + V3(0, 1.5, -2.6)), V3(5, 0.4, 1.6), C(90, 90, 96), Enum.Material.Metal)
	for x = -4.5, 4.5, 0.5 do
		bloc("Barreau", CFrame.new(c + V3(x, 4.5, 3.5)) * CFrame.Angles(0, 0, math.rad(90)), V3(9, 0.18, 0.18), C(60, 62, 66), Enum.Material.Metal, Enum.PartType.Cylinder)
	end
	bloc("Traverse", CFrame.new(c + V3(0, 8.9, 3.5)), V3(11.4, 0.3, 0.3), C(60, 62, 66), Enum.Material.Metal)
	bloc("Traverse2", CFrame.new(c + V3(0, 4.2, 3.5)), V3(11.4, 0.2, 0.2), C(60, 62, 66), Enum.Material.Metal)
	bloc("Cadenas", CFrame.new(c + V3(1.6, 4.2, 3.75)), V3(0.5, 0.6, 0.25), C(200, 170, 60), Enum.Material.Metal)
	local ampoule = bloc("Ampoule", CFrame.new(c + V3(0, 9.6, 0)), V3(0.6, 0.6, 0.6), C(255, 230, 180), Enum.Material.Neon, Enum.PartType.Ball)
	lumiere(ampoule, C(255, 226, 180), 16, 0.9)
	local ampoule2 = bloc("AmpouleCouloir", CFrame.new(c + V3(0, 9.6, 6.4)), V3(0.6, 0.6, 0.6), C(255, 230, 180), Enum.Material.Neon, Enum.PartType.Ball)
	lumiere(ampoule2, C(255, 226, 180), 16, 0.9)
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- bureau des enquêtes : porte de sortie (mur de gauche)
	local bu = racine.Bureau
	if not bu:FindFirstChild("PorteSortie") then
		dossier = bu
		local b = V3(6500, 0, 0)
		bloc("PorteSortie", CFrame.new(b + V3(-21.62, 3.6, 9)), V3(0.12, 7.2, 3.6), C(120, 84, 56), Enum.Material.Wood)
		bloc("PortePoignee", CFrame.new(b + V3(-21.5, 3.4, 10.3)), V3(0.15, 0.15, 0.5), C(200, 200, 205), Enum.Material.Metal)
		local s = bloc("Sortie", CFrame.new(b + V3(-21.6, 7.8, 9)) * CFrame.Angles(0, math.rad(90), 0), V3(2.4, 0.7, 0.1), C(20, 140, 60), Enum.Material.Neon)
		plaque(s, "SORTIE", C(20, 140, 60), C(255, 255, 255))
	end
end
return M
