-- « Dans mon monde… » épisode 3 (Star Wars, adaptation de deadframetales, 25/11/2026) : les décors, à x = 5400.
-- Cour de l'académie (dalles blanches, cercle central) devant un temple à colonnes, colonnades sur les côtés, statue
-- de la légende au sabre violet, gratte-ciel à bandes de néon derrière ; salle d'entraînement de nuit (x = 5650) ;
-- chambre au miroir (x = 5750 : le mur du miroir est ouvert, la caméra se place dans le cadre pour filmer le « reflet »).
local V3, C = Vector3.new, Color3.fromRGB
local M = {}
M.COUR = V3(5400, 0, 0)          -- centre de la cour, sol y = 0
M.TEMPLE_Z = -40                 -- première marche du temple (le perron monte à y = 3 de z -40 à -70)
M.STATUE = V3(5436, 0, -14)      -- statue de la légende (regarde vers -X, vers le centre)
M.SALLE = V3(5650, 0, 0)         -- salle d'entraînement (40 × 40)
M.CHAMBRE = V3(5750, 0, 0)       -- chambre (16 × 16), miroir sur le mur +Z en (5750, 5.2, 7.5)
M.MIROIR = V3(5750, 5.2, 7.6)

local dossier
local function bloc(nom, cf, taille, couleur, mat, forme, parent)
	local p = Instance.new("Part"); p.Name = nom; p.Anchored = true; p.CanCollide = false
	if forme then p.Shape = forme end
	p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = mat or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent or dossier
	return p
end
local function lumiere(p, couleur, portee, force)
	local l = Instance.new("PointLight"); l.Color = couleur; l.Range = portee or 16; l.Brightness = force or 1.5; l.Shadows = false; l.Parent = p
end
local function colonne(pos, h, r, parent)
	local blanc = C(236, 232, 222)
	bloc("Base", CFrame.new(pos + V3(0, 0.5, 0)), V3(r * 2.6, 1, r * 2.6), blanc, Enum.Material.Marble, nil, parent)
	bloc("Fut", CFrame.new(pos + V3(0, h / 2, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(h, r * 2, r * 2), blanc, Enum.Material.Marble, Enum.PartType.Cylinder, parent)
	bloc("Chapiteau", CFrame.new(pos + V3(0, h - 0.5, 0)), V3(r * 2.8, 1, r * 2.8), blanc, Enum.Material.Marble, nil, parent)
end
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end

function M.construire()
	local old = workspace:FindFirstChild("SW_Decors"); if old then old:Destroy() end
	local racine = Instance.new("Folder"); racine.Name = "SW_Decors"
	local c = M.COUR
	local BLANC, MARBRE, GRIS = C(236, 232, 222), C(214, 208, 196), C(150, 146, 140)

	-- ---------------------------------------------------------------- cour
	dossier = Instance.new("Folder"); dossier.Name = "Cour"
	bloc("Sol", CFrame.new(c + V3(0, -0.5, 0)), V3(150, 1, 150), MARBRE, Enum.Material.Marble)
	bloc("Esplanade", CFrame.new(c + V3(0, -0.62, -150)), V3(800, 1, 700), C(112, 118, 132), Enum.Material.Concrete)
	for i = -3, 3 do
		bloc("JointX" .. i, CFrame.new(c + V3(i * 18, 0.01, 0)), V3(0.25, 0.02, 150), GRIS)
		bloc("JointZ" .. i, CFrame.new(c + V3(0, 0.01, i * 18)), V3(150, 0.02, 0.25), GRIS)
	end
	bloc("Cercle", CFrame.new(c + V3(0, 0.04, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.06, 36, 36), C(70, 90, 140), Enum.Material.Marble, Enum.PartType.Cylinder)
	bloc("CercleIn", CFrame.new(c + V3(0, 0.07, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.06, 31, 31), BLANC, Enum.Material.Marble, Enum.PartType.Cylinder)
	bloc("Embleme", CFrame.new(c + V3(0, 0.1, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.06, 8, 8), C(70, 90, 140), Enum.Material.Marble, Enum.PartType.Cylinder)
	-- temple : trois marches, perron, huit colonnes, entablement, fronton, mur du fond et grande porte sombre
	local tz = M.TEMPLE_Z
	for i = 0, 1 do
		local avant, arriere = tz + 3 - i * 1.5, tz - 35
		bloc("Marche" .. i, CFrame.new(c + V3(0, (i + 1) / 2, (avant + arriere) / 2)), V3(86 - i * 3, i + 1, avant - arriere), BLANC, Enum.Material.Marble)
	end
	bloc("Perron", CFrame.new(c + V3(0, 1.5, tz - 17.5)), V3(80, 3, 35), BLANC, Enum.Material.Marble)
	for i = 0, 7 do colonne(c + V3(-33 + i * 9.4, 3, tz - 6), 26, 1.7) end
	bloc("Architrave", CFrame.new(c + V3(0, 30.5, tz - 6)), V3(78, 3, 6), BLANC, Enum.Material.Marble)
	bloc("Frise", CFrame.new(c + V3(0, 33, tz - 6)), V3(80, 2, 7), C(70, 90, 140), Enum.Material.Marble)
	local w1 = bloc("Fronton1", CFrame.new(c + V3(-20, 38, tz - 6)) * CFrame.Angles(0, math.rad(90), 0), V3(7, 8, 40), BLANC, Enum.Material.Marble)
	w1.Shape = Enum.PartType.Wedge
	local w2 = bloc("Fronton2", CFrame.new(c + V3(20, 38, tz - 6)) * CFrame.Angles(0, math.rad(-90), 0), V3(7, 8, 40), BLANC, Enum.Material.Marble)
	w2.Shape = Enum.PartType.Wedge
	bloc("MurFond", CFrame.new(c + V3(0, 18, tz - 30)), V3(80, 32, 2), C(222, 216, 204), Enum.Material.Marble)
	bloc("Porte", CFrame.new(c + V3(0, 11, tz - 28.8)), V3(14, 16, 0.4), C(30, 28, 34))
	bloc("PorteArc", CFrame.new(c + V3(0, 19, tz - 28.8)) * CFrame.Angles(0, math.rad(90), 0), V3(0.4, 14, 14), C(30, 28, 34), nil, Enum.PartType.Cylinder)
	for _, s in ipairs({-1, 1}) do
		bloc("MurCote" .. s, CFrame.new(c + V3(s * 39, 18, tz - 18)), V3(2, 32, 24), C(222, 216, 204), Enum.Material.Marble)
		-- bannières bleues à l'emblème blanc
		for j = 0, 1 do
			local bx = s * (14 + j * 12)
			bloc("Banniere" .. s .. j, CFrame.new(c + V3(bx, 19, tz - 3)), V3(5, 18, 0.2), C(40, 60, 130), Enum.Material.Fabric)
			bloc("BanEmb" .. s .. j, CFrame.new(c + V3(bx, 23, tz - 2.85)) * CFrame.Angles(0, math.rad(90), 0), V3(0.1, 3, 3), C(240, 236, 220), Enum.Material.Fabric, Enum.PartType.Cylinder)
		end
	end
	-- colonnades latérales
	for _, s in ipairs({-1, 1}) do
		for j = 0, 7 do colonne(c + V3(s * 52, 0, -28 + j * 10), 16, 1.1) end
		bloc("Poutre" .. s, CFrame.new(c + V3(s * 52, 16.8, 7)), V3(4, 1.6, 74), BLANC, Enum.Material.Marble)
		bloc("ToitCol" .. s, CFrame.new(c + V3(s * 56, 17.8, 7)), V3(10, 0.6, 76), C(200, 194, 182), Enum.Material.Marble)
		bloc("MurCol" .. s, CFrame.new(c + V3(s * 61, 9, 7)), V3(1, 18, 76), C(222, 216, 204), Enum.Material.Marble)
	end
	-- jardinières
	for i, p in ipairs({V3(-30, 0, 20), V3(30, 0, 20), V3(-30, 0, -22), V3(30, 0, -22)}) do
		bloc("Bac" .. i, CFrame.new(c + p + V3(0, 1, 0)), V3(5, 2, 5), BLANC, Enum.Material.Marble)
		bloc("Arbuste" .. i, CFrame.new(c + p + V3(0, 3.6, 0)), V3(5.5, 5.5, 5.5), C(70, 130, 70), Enum.Material.Grass, Enum.PartType.Ball)
	end
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- statue de la légende au sabre violet
	dossier = Instance.new("Model"); dossier.Name = "Statue"
	local s0 = CFrame.new(M.STATUE) * CFrame.Angles(0, math.rad(-90), 0)   -- -90 : regarde vers -X
	local PIERRE = C(176, 170, 160)
	local function sb(nom, cf, t, forme) return bloc(nom, s0 * cf, t, PIERRE, Enum.Material.Slate, forme) end
	sb("Socle", CFrame.new(0, 2.5, 0), V3(9, 5, 9))
	sb("JambeG", CFrame.new(-1.3, 9, 0), V3(2.4, 8, 2.4)); sb("JambeD", CFrame.new(1.3, 9, 0), V3(2.4, 8, 2.4))
	sb("Robe", CFrame.new(0, 10, 0), V3(5.6, 6, 3.2))
	sb("Torse", CFrame.new(0, 16, 0), V3(5.6, 6, 3))
	sb("Tete", CFrame.new(0, 21, 0), V3(3.6, 3.6, 3.6), Enum.PartType.Ball)
	sb("BrasG", CFrame.new(-2.6, 19.4, -0.6) * CFrame.Angles(0, 0, math.rad(-20)), V3(1.8, 5.6, 1.8))
	sb("BrasD", CFrame.new(2.6, 19.4, -0.6) * CFrame.Angles(0, 0, math.rad(20)), V3(1.8, 5.6, 1.8))
	sb("Poing", CFrame.new(0, 23.4, -0.8), V3(2.6, 1.8, 1.8))
	sb("Garde", CFrame.new(0, 24.6, -0.8) * CFrame.Angles(0, 0, math.rad(90)), V3(1.6, 0.8, 0.8), Enum.PartType.Cylinder)
	local lame = bloc("Lame", s0 * CFrame.new(0, 32, -0.8) * CFrame.Angles(0, 0, math.rad(90)), V3(14, 0.7, 0.7), C(235, 200, 255), Enum.Material.Neon, Enum.PartType.Cylinder)
	local halo = bloc("Halo", s0 * CFrame.new(0, 32, -0.8) * CFrame.Angles(0, 0, math.rad(90)), V3(14.4, 1.6, 1.6), C(170, 60, 255), Enum.Material.Neon, Enum.PartType.Cylinder)
	halo.Transparency = 0.55
	lumiere(lame, C(170, 60, 255), 22, 2)
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- gratte-ciel à bandes de néon
	dossier = Instance.new("Folder"); dossier.Name = "Ville"
	local VERRE = {C(46, 60, 86), C(60, 74, 104), C(38, 46, 70), C(84, 96, 120)}
	local NEON = {C(120, 220, 255), C(255, 200, 120), C(140, 180, 255), C(255, 120, 200)}
	local n = 0
	for i = 1, 70 do
		local x = 5400 + (rnd(i, 1) - 0.5) * 520
		local z = -110 - rnd(i, 2) * 300
		if math.abs(x - 5400) > 70 or z < -130 then
			n += 1
			local h = 60 + rnd(i, 3) * 190 * (1 - math.abs(x - 5400) / 400)
			local w = 12 + rnd(i, 4) * 20
			local base = V3(x, h / 2, z)
			bloc("Tour" .. i, CFrame.new(base), V3(w, h, w), VERRE[i % 4 + 1], Enum.Material.Glass)
			for b = 1, math.floor(h / 22) do
				local nb = bloc("Neon" .. i .. "_" .. b, CFrame.new(V3(x, b * 22 - 4, z)), V3(w + 0.3, 0.6, w + 0.3), NEON[(i + b) % 4 + 1], Enum.Material.Neon)
				nb.Transparency = 0.15
			end
			if rnd(i, 5) > 0.6 then bloc("Fleche" .. i, CFrame.new(V3(x, h + 8, z)), V3(1, 16, 1), C(200, 210, 230), Enum.Material.Metal) end
			if n % 12 == 0 then task.wait() end
		end
	end
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- salle d'entraînement (nuit)
	dossier = Instance.new("Folder"); dossier.Name = "Salle"
	local s = M.SALLE
	local PIERRE_S, BOIS = C(120, 112, 104), C(92, 62, 40)
	bloc("Sol", CFrame.new(s + V3(0, -0.5, 0)), V3(40, 1, 40), BOIS, Enum.Material.WoodPlanks)
	bloc("Plafond", CFrame.new(s + V3(0, 18.5, 0)), V3(40, 1, 40), C(70, 60, 56), Enum.Material.Wood)
	for _, d in ipairs({{V3(0, 9, -20), V3(40, 18, 1)}, {V3(0, 9, 20), V3(40, 18, 1)}, {V3(-20, 9, 0), V3(1, 18, 40)}, {V3(20, 9, 0), V3(1, 18, 40)}}) do
		bloc("Mur", CFrame.new(s + d[1]), d[2], PIERRE_S, Enum.Material.Cobblestone)
	end
	-- grande fenêtre bleue (la ville la nuit) sur le mur -Z
	local f = bloc("Fenetre", CFrame.new(s + V3(0, 9, -19.4)), V3(14, 11, 0.2), C(40, 70, 140), Enum.Material.Neon)
	f.Transparency = 0.35
	for i = -1, 1 do bloc("Croisillon" .. i, CFrame.new(s + V3(i * 4.6, 9, -19.2)), V3(0.4, 11, 0.3), C(40, 30, 26)) end
	bloc("Traverse", CFrame.new(s + V3(0, 9, -19.2)), V3(14, 0.4, 0.3), C(40, 30, 26))
	-- bibliothèque sur le mur +X
	for col = 0, 3 do
		local bx = s + V3(19, 0, -12 + col * 8)
		bloc("Etagere" .. col, CFrame.new(bx + V3(-0.6, 6, 0)), V3(1.6, 12, 7), BOIS, Enum.Material.Wood)
		for r = 0, 3 do
			bloc("Rayon" .. col .. r, CFrame.new(bx + V3(-1.2, 1.4 + r * 2.8, 0)), V3(1.8, 0.25, 7), C(70, 46, 30), Enum.Material.Wood)
			for k = 0, 9 do
				local hh = 1.6 + rnd(col * 40 + r * 10 + k, 1) * 0.8
				bloc("Livre" .. col .. r .. k, CFrame.new(bx + V3(-1.5, 1.5 + r * 2.8 + hh / 2, -3 + k * 0.65)), V3(1.2, hh, 0.5), Color3.fromHSV(rnd(k + r * 10 + col, 2), 0.55, 0.45 + rnd(k, 3) * 0.3), Enum.Material.Fabric)
			end
		end
	end
	-- table de lecture, livre ouvert, bougie
	bloc("Table", CFrame.new(s + V3(8, 2.2, 6)), V3(6, 0.4, 4), BOIS, Enum.Material.Wood)
	for _, p in ipairs({V3(5.5, 1, 4.5), V3(10.5, 1, 4.5), V3(5.5, 1, 7.5), V3(10.5, 1, 7.5)}) do bloc("Pied", CFrame.new(s + p), V3(0.4, 2, 0.4), BOIS, Enum.Material.Wood) end
	bloc("LivreOuvertG", CFrame.new(s + V3(7.4, 2.5, 6)) * CFrame.Angles(0, 0, math.rad(8)), V3(1.4, 0.15, 2), C(240, 230, 200), Enum.Material.Fabric)
	bloc("LivreOuvertD", CFrame.new(s + V3(8.8, 2.5, 6)) * CFrame.Angles(0, 0, math.rad(-8)), V3(1.4, 0.15, 2), C(240, 230, 200), Enum.Material.Fabric)
	bloc("Bougie", CFrame.new(s + V3(10.2, 2.9, 7)), V3(0.3, 1, 0.3), C(240, 236, 220))
	local fl = bloc("Flamme", CFrame.new(s + V3(10.2, 3.55, 7)), V3(0.25, 0.4, 0.25), C(255, 190, 80), Enum.Material.Neon, Enum.PartType.Ball)
	lumiere(fl, C(255, 170, 90), 10, 0.5)
	-- lanternes chaudes et mannequins d'entraînement
	for i, p in ipairs({V3(-14, 14, -14), V3(14, 14, -14), V3(-14, 14, 14), V3(14, 14, 14)}) do
		local l = bloc("Lanterne" .. i, CFrame.new(s + p), V3(1.4, 1.8, 1.4), C(255, 170, 80), Enum.Material.Neon)
		lumiere(l, C(255, 160, 90), 22, 1.3)
		bloc("Chaine" .. i, CFrame.new(s + p + V3(0, 2.2, 0)), V3(0.15, 3, 0.15), C(40, 36, 34), Enum.Material.Metal)
	end
	for i, p in ipairs({V3(-10, 0, -8), V3(-4, 0, -12)}) do
		bloc("Poteau" .. i, CFrame.new(s + p + V3(0, 2.5, 0)), V3(0.6, 5, 0.6), BOIS, Enum.Material.Wood)
		bloc("Mannequin" .. i, CFrame.new(s + p + V3(0, 5.2, 0)), V3(1.8, 2.4, 1.2), C(170, 140, 100), Enum.Material.Fabric)
		bloc("TeteMan" .. i, CFrame.new(s + p + V3(0, 7, 0)), V3(1.3, 1.3, 1.3), C(170, 140, 100), Enum.Material.Fabric, Enum.PartType.Ball)
	end
	bloc("Tapis", CFrame.new(s + V3(-6, 0.03, 2)), V3(16, 0.06, 12), C(120, 40, 36), Enum.Material.Fabric)
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- chambre au miroir (nuit)
	dossier = Instance.new("Folder"); dossier.Name = "Chambre"
	local ch = M.CHAMBRE
	local MUR = C(150, 140, 160)
	bloc("Sol", CFrame.new(ch + V3(0, -0.5, 0)), V3(16, 1, 16), C(110, 80, 60), Enum.Material.WoodPlanks)
	bloc("Plafond", CFrame.new(ch + V3(0, 12.5, 0)), V3(16, 1, 16), MUR)
	bloc("MurO", CFrame.new(ch + V3(-8, 6, 0)), V3(1, 12, 16), MUR)
	bloc("MurE", CFrame.new(ch + V3(8, 6, 0)), V3(1, 12, 16), MUR)
	bloc("MurN", CFrame.new(ch + V3(0, 6, -8)), V3(16, 12, 1), MUR)
	-- mur du miroir (+Z) : ouvert dans le cadre du miroir (1,8 × 3 de vide, centré en x = 5750, y = 5.2)
	bloc("MurS_G", CFrame.new(ch + V3(-4.95, 6, 8)), V3(6.1, 12, 1), MUR)
	bloc("MurS_D", CFrame.new(ch + V3(4.95, 6, 8)), V3(6.1, 12, 1), MUR)
	bloc("MurS_H", CFrame.new(ch + V3(0, 9.85, 8)), V3(3.8, 4.3, 1), MUR)
	bloc("MurS_B", CFrame.new(ch + V3(0, 1.85, 8)), V3(3.8, 3.7, 1), MUR)
	local CADRE = C(120, 84, 50)
	bloc("CadreG", CFrame.new(M.MIROIR + V3(-1.9, 0, -0.55)), V3(0.5, 4.6, 0.3), CADRE, Enum.Material.Wood)
	bloc("CadreD", CFrame.new(M.MIROIR + V3(1.9, 0, -0.55)), V3(0.5, 4.6, 0.3), CADRE, Enum.Material.Wood)
	bloc("CadreH", CFrame.new(M.MIROIR + V3(0, 2.3, -0.55)), V3(4.3, 0.5, 0.3), CADRE, Enum.Material.Wood)
	bloc("CadreB", CFrame.new(M.MIROIR + V3(0, -2.3, -0.55)), V3(4.3, 0.5, 0.3), CADRE, Enum.Material.Wood)
	-- lit, fenêtre à la lune, lampe
	bloc("Lit", CFrame.new(ch + V3(-4.5, 1, -3)), V3(5, 2, 8), C(80, 60, 50), Enum.Material.Wood)
	bloc("Couette", CFrame.new(ch + V3(-4.5, 2.2, -2.5)), V3(5.2, 0.6, 7), C(60, 70, 120), Enum.Material.Fabric)
	bloc("Oreiller", CFrame.new(ch + V3(-4.5, 2.6, -6)), V3(3.6, 0.8, 1.4), C(230, 230, 236), Enum.Material.Fabric)
	local fe = bloc("FenetreCh", CFrame.new(ch + V3(7.45, 7, -2)), V3(0.2, 4, 3.4), C(50, 80, 150), Enum.Material.Neon)
	fe.Transparency = 0.3
	local lampe = bloc("Lampe", CFrame.new(ch + V3(5.5, 3.2, -6)), V3(1, 1.2, 1), C(255, 190, 120), Enum.Material.Neon)
	lumiere(lampe, C(255, 170, 110), 24, 2.2)
	bloc("Commode", CFrame.new(ch + V3(5.5, 1.3, -6)), V3(2.4, 2.6, 2), C(90, 66, 48), Enum.Material.Wood)
	-- derrière le miroir : un recoin noir (la caméra est dans l'épaisseur du mur, rien ne doit se voir autour)
	bloc("Recoin", CFrame.new(M.MIROIR + V3(0, 0, 2.6)), V3(6, 6, 0.4), C(8, 8, 10))
	dossier.Parent = racine
	racine.Parent = workspace
	return racine
end
return M
