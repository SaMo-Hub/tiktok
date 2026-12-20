-- « Dans mon monde… » épisode 2 (Naruto, adaptation du script de craftee_films, 23/11/2026) : la troupe.
-- S'appuie sur C01Troupe (réglages des accessoires, leveCheveux / leveChapeau, raccroche) : on ajoute les fiches ici.
-- Le héros est notre héros récurrent (cheveux roses, Tech Fleece noir) : il ne porte que les signes de l'œuvre
-- (bandeau à la feuille, moustaches de renard en 3ᵉ couche du visage).
-- Usage : local T = require(SS.C02Troupe); T.creer().
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local T = require(SS.C01Troupe:Clone())
for k, v in pairs(require(SS.KitV8:Clone())) do Kit.CALQUES[k] = v end
local C, V3 = Color3.fromRGB, Vector3.new

local BANDEAU = 81679902674806          -- bandeau à plaque de métal gravée de la feuille
local F = T.FICHES
F.NA_Heros = {peau = C(198, 140, 105), haut = 108613282634208, bas = 16311883547, cheveux = 99412965088406, chapeau = BANDEAU,
	taille = 0.85, reglage = {cheveux = V3(1.02, 0.88, 1.02), monteCheveux = 0.36, leveCheveux = 0.16, chapeau = 1.3, leveChapeau = 0.2},
	visage = {"op_normal", "op_sourire", "extra_op_moustaches"}}
-- le père : cheveux jaunes en pointe, gilet de ninja, long manteau blanc à flammes rouges (construit)
F.NA_Pere = {peau = C(244, 214, 182), torse = C(34, 44, 78), jambes = C(34, 44, 78), cheveux = 18827441427, dos = 16151422844,
	chapeau = BANDEAU, taille = 1.05, couleurCheveux = C(255, 214, 60), reglage = {cheveux = V3(1.1, 1.05, 1.1), chapeau = 1.3, leveChapeau = 0.45},
	visage = {"op_normal", "op_sourire"}, manteau = true}
-- la mère : longs cheveux rouges, robe claire
F.NA_Mere = {peau = C(246, 218, 190), torse = C(236, 228, 206), jambes = C(70, 120, 90), cheveux = 12981246617, taille = 1.0,
	couleurCheveux = C(200, 30, 36), reglage = {cheveux = V3(1.1, 1.06, 1.1)}, visage = {"op_fermes", "op_sourire"}}
-- le garçon à la gourde de sable : cheveux rouges en bataille, cernes noirs, grosse gourde dans le dos (construite)
F.NA_Sable = {peau = C(240, 214, 186), torse = C(128, 52, 44), jambes = C(110, 84, 64), cheveux = 5099771491, taille = 0.88,
	couleurCheveux = C(196, 32, 30), reglage = {cheveux = V3(1.08, 1.0, 1.08)}, visage = {"op_normal", "op_ligne", "extra_op_cernes"}, gourde = true}
-- le grand rappeur : peau sombre, cheveux blancs, lunettes noires, sabres dans le dos (construits)
F.NA_Rappeur = {peau = C(112, 72, 48), torse = C(238, 238, 232), jambes = C(60, 60, 66), cheveux = 76266963432368, lunettes = 102363544131570,
	taille = 1.15, couleurCheveux = C(246, 240, 226), reglage = {cheveux = V3(0.95, 0.85, 0.95), visageAcc = 1.25},
	visage = {"op_malin", "op_dents"}, sabres = true}
-- le garçon au masque orange en spirale (le masque porte aussi les cheveux noirs) : robe sombre
F.NA_Masque = {peau = C(236, 204, 172), torse = C(44, 38, 62), jambes = C(44, 38, 62), chapeau = 14846715107, taille = 1.0,
	reglage = {chapeau = 1.25}, visage = {"op_normal", "op_ligne"}}
-- villageois : la mère qui fuit et son petit garçon, d'autres parents et enfants
F.NA_Villageoise = {peau = C(240, 206, 170), torse = C(170, 90, 120), jambes = C(80, 60, 70), cheveux = 12981246617, taille = 1.0,
	couleurCheveux = C(60, 40, 30), reglage = {cheveux = V3(1.1, 1.06, 1.1)}, visage = {"op_sourcil", "op_ligne"}}
F.NA_Petit = {peau = C(242, 205, 172), torse = C(80, 150, 210), jambes = C(60, 60, 70), cheveux = 6564177190, taille = 0.72,
	reglage = {cheveux = V3(1.05, 1.0, 1.05)}, visage = {"op_normal", "op_sourire"}}
F.NA_Parent1 = {peau = C(220, 180, 140), torse = C(90, 110, 80), jambes = C(60, 55, 50), cheveux = 376548738, taille = 1.05,
	reglage = {cheveux = V3(1.08, 1.04, 1.08)}, visage = {"op_sourcil", "op_ligne"}}
F.NA_Enfant1 = {peau = C(198, 140, 105), torse = C(232, 96, 60), jambes = C(44, 52, 92), cheveux = 376548738, taille = 0.75,
	reglage = {cheveux = V3(1.05, 1.0, 1.05)}, visage = {"op_normal", "op_sourire"}}
F.NA_Enfant2 = {peau = C(246, 214, 176), torse = C(240, 200, 60), jambes = C(60, 60, 70), cheveux = 6564177190, taille = 0.74,
	reglage = {cheveux = V3(1.05, 1.0, 1.05)}, visage = {"op_normal", "op_sourire"}}

local function soude(m, partNom, nom, taille, couleur, decal, mat, forme)
	local base = m:FindFirstChild(partNom, true)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.Color = couleur
	p.Material = mat or Enum.Material.SmoothPlastic; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	if forme then p.Shape = forme end
	p.Anchored = true; p.CanCollide = false; p.CFrame = base.CFrame * decal; p.Parent = m
	local w = Instance.new("Weld"); w.Part0 = base; w.Part1 = p; w.C0 = decal; w.Parent = p
	return p
end

local creer1 = T.creer1
function T.creer1(nom)
	local m = creer1(nom)
	local f = F[nom]
	if f.manteau then
		-- long manteau blanc à manches courtes, bordé de flammes rouges en bas
		local BLANC, ROUGE = C(246, 244, 238), C(220, 50, 30)
		soude(m, "UpperTorso", "MantDos", V3(2.3, 2.0, 0.15), BLANC, CFrame.new(0, -0.1, 0.62))
		soude(m, "LowerTorso", "MantBas", V3(2.4, 2.6, 0.15), BLANC, CFrame.new(0, -1.4, 0.66) * CFrame.Angles(math.rad(-6), 0, 0))
		for _, s in ipairs({-1, 1}) do
			soude(m, "UpperTorso", "MantPan" .. s, V3(0.5, 2.0, 1.4), BLANC, CFrame.new(s * 1.05, -0.1, 0))
			soude(m, "LowerTorso", "MantPanB" .. s, V3(0.15, 2.6, 1.3), BLANC, CFrame.new(s * 1.15, -1.4, 0.05))
		end
		for i = 0, 5 do
			soude(m, "LowerTorso", "Flamme" .. i, V3(0.1, 0.9, 0.42), ROUGE, CFrame.new(-1.0 + i * 0.4, -2.35, 0.75) * CFrame.Angles(0, math.rad(90), 0))
		end
	end
	if f.gourde then
		local SABLE, CORDE = C(196, 150, 96), C(120, 60, 40)
		soude(m, "UpperTorso", "Gourde", V3(2.6, 2.6, 2.6), SABLE, CFrame.new(0.2, -0.3, 1.5), Enum.Material.Sand, Enum.PartType.Ball)
		soude(m, "UpperTorso", "GourdeHaut", V3(1.6, 1.6, 1.6), SABLE, CFrame.new(-0.3, 1.4, 1.35), Enum.Material.Sand, Enum.PartType.Ball)
		soude(m, "UpperTorso", "Bouchon", V3(0.5, 0.6, 0.5), C(90, 60, 40), CFrame.new(-0.5, 2.25, 1.3))
		soude(m, "UpperTorso", "Sangle", V3(0.25, 2.8, 0.2), CORDE, CFrame.new(0, 0, -0.55) * CFrame.Angles(0, 0, math.rad(35)))
	end
	if f.sabres then
		for i, a in ipairs({30, 48}) do
			soude(m, "UpperTorso", "Sabre" .. i, V3(0.18, 4.2, 0.12), C(200, 204, 212), CFrame.new(0, 0.6, 0.65) * CFrame.Angles(0, 0, math.rad(a)), Enum.Material.Metal)
			soude(m, "UpperTorso", "Garde" .. i, V3(0.5, 0.15, 0.5), C(40, 40, 44), CFrame.new(0, 0.6, 0.65) * CFrame.Angles(0, 0, math.rad(a)) * CFrame.new(0, 1.2, 0))
		end
	end
	Kit.releve(m)
	return m
end

T.NOMS = {"NA_Heros", "NA_Pere", "NA_Mere", "NA_Sable", "NA_Rappeur", "NA_Masque", "NA_Villageoise", "NA_Petit", "NA_Parent1", "NA_Enfant1", "NA_Enfant2"}
function T.creer(noms)
	for _, nom in ipairs(noms or T.NOMS) do T.creer1(nom); task.wait() end
end
return T
