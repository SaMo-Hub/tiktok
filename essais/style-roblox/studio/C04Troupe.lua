-- « Dans mon monde… » épisode 4 (Le Mentaliste, partie 1, adaptation de cyro7223, 26/11/2026) : la troupe.
-- S'appuie sur C01Troupe (réglages des accessoires) : on ajoute les fiches ici.
-- Le héros garde ses cheveux roses et prend la tenue du détective de la référence Roblox (vêtements du catalogue,
-- voir sa fiche) ; la tasse de thé est un accessoire dessiné à chaque image, comme les sabres de C03. Les pièces
-- collées (gilet, cravate en blocs) faisaient faux : pour une tenue, chercher d'abord un vrai vêtement du catalogue.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local T = require(SS.C01Troupe:Clone())
for k, v in pairs(require(SS.KitV8:Clone())) do Kit.CALQUES[k] = v end
local C, V3 = Color3.fromRGB, Vector3.new

local F = T.FICHES
local LONGS = 12981246617          -- cheveux longs (cheffe, rousse, suspecte), recolorés
-- tenue du détective (choix de Sacha du 26/11/2026, sur la référence Roblox) : chemise blanche, gilet noir, cravate grise
-- à pois (vêtement du catalogue 6135550549), pantalon de costume noir (16419869728) ; cheveux roses gardés
F.MT_Heros = {peau = C(198, 140, 105), haut = 6135550549, bas = 16419869728, cheveux = 99412965088406, taille = 0.85,
	reglage = {cheveux = V3(1.02, 0.88, 1.02), monteCheveux = 0.36, leveCheveux = 0.16}, visage = {"op_normal", "op_sourire"}}
-- la cheffe d'équipe : petite, cheveux bruns, veste sombre, jean, badge doré à la ceinture
F.MT_Cheffe = {peau = C(240, 210, 180), torse = C(40, 40, 50), jambes = C(44, 54, 84), cheveux = LONGS, couleurCheveux = C(70, 44, 30),
	taille = 0.88, reglage = {cheveux = V3(1.06, 0.96, 1.06)}, visage = {"op_sourcil", "op_ligne"}, badge = true}
-- l'interrogateur qui ne sourit jamais : cheveux noirs courts, costume noir, chemise blanche
F.MT_Cho = {peau = C(236, 206, 170), torse = C(30, 30, 34), jambes = C(30, 30, 34), cheveux = 376548738, couleurCheveux = C(20, 20, 22),
	taille = 1.0, reglage = {cheveux = V3(1.08, 1.04, 1.08)}, visage = {"op_normal", "op_ligne"}, col = true}
-- le grand costaud toujours en train de manger : chemise bleu clair
F.MT_Rigsby = {peau = C(240, 206, 172), torse = C(150, 180, 215), jambes = C(55, 55, 62), cheveux = 18827441427, couleurCheveux = C(110, 70, 40),
	taille = 1.18, reglage = {cheveux = V3(1.1, 1.05, 1.1)}, visage = {"op_normal", "op_sourire"}}
-- la rousse de l'informatique : longs cheveux roux, chemisier
F.MT_Rousse = {peau = C(250, 226, 206), torse = C(110, 70, 120), jambes = C(50, 50, 60), cheveux = LONGS, couleurCheveux = C(205, 85, 40),
	taille = 0.92, reglage = {cheveux = V3(1.1, 1.06, 1.1)}, visage = {"op_normal", "op_sourire"}}
-- les trois suspects (le troisième transpire)
F.MT_S1 = {peau = C(232, 196, 160), torse = C(120, 100, 80), jambes = C(70, 60, 50), cheveux = 6564177190, couleurCheveux = C(170, 170, 170),
	taille = 1.05, reglage = {cheveux = V3(1.05, 1.0, 1.05)}, visage = {"op_sourcil", "op_ligne"}}
F.MT_S2 = {peau = C(246, 220, 196), torse = C(170, 60, 70), jambes = C(40, 40, 50), cheveux = LONGS, couleurCheveux = C(230, 200, 120),
	taille = 0.95, reglage = {cheveux = V3(1.1, 1.06, 1.1)}, visage = {"op_normal", "op_ligne"}}
F.MT_S3 = {peau = C(220, 180, 140), torse = C(80, 110, 90), jambes = C(60, 60, 70), cheveux = 376548738, couleurCheveux = C(60, 40, 30),
	taille = 1.0, reglage = {cheveux = V3(1.08, 1.04, 1.08)}, visage = {"op_inquiet", "op_inquiet"}}
-- un policier en uniforme (rue, scène de crime)
F.MT_Flic = {peau = C(210, 170, 130), torse = C(30, 40, 80), jambes = C(30, 40, 80), cheveux = 376548738, couleurCheveux = C(40, 30, 26),
	taille = 1.05, reglage = {cheveux = V3(1.08, 1.04, 1.08)}, visage = {"op_normal", "op_ligne"}, badge = true}
-- le directeur (partie 3) : costume gris clair à cravate rouge et pantalon gris du catalogue, cheveux gris courts
F.MT_Dir = {peau = C(226, 192, 160), haut = 122559132815959, bas = 6552396358, cheveux = 376548738, couleurCheveux = C(150, 150, 150),
	taille = 1.04, reglage = {cheveux = V3(1.08, 1.04, 1.08)}, visage = {"op_sourcil", "op_smirk"}}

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
	local ut, lt = m:FindFirstChild("UpperTorso", true), m:FindFirstChild("LowerTorso", true)
	local sx, sy, sz = ut.Size.X, ut.Size.Y, ut.Size.Z
	if f.gilet then
		-- gilet de costume sans manches : panneaux avant (ouverts en V) et dos, trois boutons
		for _, s in ipairs({-1, 1}) do
			soude(m, "UpperTorso", "GiletAvant" .. s, V3(sx * 0.46, sy * 0.92, 0.08), f.gilet, CFrame.new(s * sx * 0.27, -sy * 0.05, -sz / 2 - 0.04) * CFrame.Angles(0, 0, math.rad(s * 4)), Enum.Material.Fabric)
		end
		soude(m, "UpperTorso", "GiletDos", V3(sx * 1.02, sy * 0.95, 0.08), f.gilet, CFrame.new(0, -sy * 0.03, sz / 2 + 0.04), Enum.Material.Fabric)
		soude(m, "LowerTorso", "GiletBas", V3(sx * 1.02, lt.Size.Y * 0.7, sz * 1.08), f.gilet, CFrame.new(0, lt.Size.Y * 0.1, 0), Enum.Material.Fabric)
		for i = 0, 2 do soude(m, "UpperTorso", "Bouton" .. i, V3(0.1, 0.1, 0.06), C(30, 30, 34), CFrame.new(sx * 0.06, -sy * 0.12 - i * sy * 0.17, -sz / 2 - 0.09), nil, Enum.PartType.Ball) end
	end
	if f.torse then
		-- manches longues de la couleur du haut (les mains restent couleur peau)
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and (p.Name:find("UpperArm$") or p.Name:find("LowerArm$")) then p.Color = f.torse end
		end
	end
	if f.badge then
		soude(m, "LowerTorso", "Badge", V3(0.32, 0.4, 0.06), C(220, 180, 60), CFrame.new(-sx * 0.3, lt.Size.Y * 0.2, -sz / 2 - 0.05), Enum.Material.Metal)
	end
	if f.col then
		soude(m, "UpperTorso", "Col", V3(sx * 0.3, sy * 0.5, 0.06), C(245, 245, 245), CFrame.new(0, sy * 0.22, -sz / 2 - 0.03))
		soude(m, "UpperTorso", "Cravate", V3(0.14, sy * 0.45, 0.07), C(20, 20, 24), CFrame.new(0, sy * 0.15, -sz / 2 - 0.05))
	end
	Kit.releve(m)
	return m
end

T.NOMS = {"MT_Heros", "MT_Cheffe", "MT_Cho", "MT_Rigsby", "MT_Rousse", "MT_S1", "MT_S2", "MT_S3", "MT_Flic", "MT_Dir"}
function T.creer(noms)
	for _, nom in ipairs(noms or T.NOMS) do T.creer1(nom); task.wait() end
end
return T
