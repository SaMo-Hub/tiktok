-- « Dans mon monde… » épisode 3 (Star Wars, adaptation de deadframetales, 25/11/2026) : la troupe.
-- S'appuie sur C01Troupe (réglages des accessoires) : on ajoute les fiches ici.
-- Le héros garde son allure (cheveux roses, Tech Fleece noir) et ne porte que les signes de l'œuvre : cape brune
-- d'apprenti à capuche rabattue, petite tresse derrière l'oreille droite.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local T = require(SS.C01Troupe:Clone())
for k, v in pairs(require(SS.KitV8:Clone())) do Kit.CALQUES[k] = v end
local C, V3 = Color3.fromRGB, Vector3.new

local F = T.FICHES
local TUNIQUE = C(226, 214, 188)
F.SW_Heros = {peau = C(198, 140, 105), haut = 108613282634208, bas = 16311883547, cheveux = 99412965088406, taille = 0.85,
	reglage = {cheveux = V3(1.02, 0.88, 1.02), monteCheveux = 0.36, leveCheveux = 0.16}, visage = {"op_normal", "op_sourire"},
	cape = C(110, 72, 44), tresse = C(236, 140, 180)}
-- le vieux maître vert aux grandes oreilles : petit, robe beige, cape brune, canne, quelques mèches blanches
F.SW_Maitre = {peau = C(150, 178, 96), torse = TUNIQUE, jambes = C(150, 120, 86), taille = 0.62, visage = {"op_normal", "op_sourire"},
	cape = C(120, 86, 56), robe = C(196, 178, 140), oreilles = true, canne = true, meches = true, ceinture = true}
-- le caïd chauve au sabre violet : grand, peau sombre, tunique brun foncé
F.SW_Caid = {peau = C(120, 80, 56), torse = C(70, 52, 42), jambes = C(44, 34, 30), taille = 1.1, visage = {"op_malin", "op_dents"},
	ceinture = true, robe = C(70, 52, 42)}
-- élèves en tuniques claires
F.SW_E1 = {peau = C(240, 206, 170), torse = TUNIQUE, jambes = C(150, 120, 86), cheveux = 376548738, couleurCheveux = C(40, 32, 30),
	taille = 0.95, reglage = {cheveux = V3(1.08, 1.04, 1.08)}, visage = {"op_normal", "op_sourire"}, ceinture = true}
F.SW_E2 = {peau = C(246, 218, 190), torse = C(236, 230, 214), jambes = C(140, 110, 80), cheveux = 12981246617, couleurCheveux = C(96, 62, 40),
	taille = 0.92, reglage = {cheveux = V3(1.1, 1.06, 1.1)}, visage = {"op_normal", "op_sourire"}, ceinture = true}
F.SW_E3 = {peau = C(242, 205, 172), torse = TUNIQUE, jambes = C(150, 120, 86), cheveux = 6564177190, couleurCheveux = C(244, 214, 110),
	taille = 0.94, reglage = {cheveux = V3(1.05, 1.0, 1.05)}, visage = {"op_normal", "op_sourire"}, ceinture = true}
F.SW_E4 = {peau = C(198, 140, 105), torse = C(236, 230, 214), jambes = C(140, 110, 80), cheveux = 5099771491, couleurCheveux = C(28, 26, 30),
	taille = 0.96, reglage = {cheveux = V3(1.08, 1.0, 1.08)}, visage = {"op_normal", "op_sourire"}, ceinture = true}
F.SW_E5 = {peau = C(232, 190, 150), torse = TUNIQUE, jambes = C(150, 120, 86), cheveux = 18827441427, couleurCheveux = C(150, 84, 40),
	taille = 0.97, reglage = {cheveux = V3(1.1, 1.05, 1.1)}, visage = {"op_normal", "op_sourire"}, ceinture = true}
F.SW_E6 = {peau = C(246, 214, 176), torse = C(236, 230, 214), jambes = C(140, 110, 80), cheveux = 12981246617, couleurCheveux = C(210, 120, 60),
	taille = 0.9, reglage = {cheveux = V3(1.1, 1.06, 1.1)}, visage = {"op_normal", "op_sourire"}, ceinture = true}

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
	local sx, sz = ut.Size.X, ut.Size.Z
	if f.cape then
		-- cape d'apprenti : dos jusqu'aux genoux, épaules, capuche rabattue
		soude(m, "UpperTorso", "CapeDos", V3(sx * 1.12, ut.Size.Y * 1.05, 0.14), f.cape, CFrame.new(0, -0.05, sz / 2 + 0.1), Enum.Material.Fabric)
		soude(m, "LowerTorso", "CapeBas", V3(sx * 1.18, ut.Size.Y * 1.5, 0.14), f.cape, CFrame.new(0, -ut.Size.Y * 0.62, sz / 2 + 0.16) * CFrame.Angles(math.rad(-5), 0, 0), Enum.Material.Fabric)
		soude(m, "UpperTorso", "CapeEpaules", V3(sx * 1.14, 0.35, sz * 1.2), f.cape, CFrame.new(0, ut.Size.Y / 2 + 0.05, 0.05), Enum.Material.Fabric)
		soude(m, "UpperTorso", "Capuche", V3(sx * 0.62, 0.55, 0.5), f.cape, CFrame.new(0, ut.Size.Y / 2 + 0.15, sz / 2 + 0.2), Enum.Material.Fabric)
	end
	if f.robe then
		-- bas de robe jusqu'aux chevilles
		soude(m, "LowerTorso", "Robe", V3(sx * 1.08, ut.Size.Y * 1.6, sz * 1.15), f.robe, CFrame.new(0, -ut.Size.Y * 0.75, 0), Enum.Material.Fabric)
	end
	if f.ceinture then
		soude(m, "LowerTorso", "Ceinture", V3(sx * 1.04, 0.28, sz * 1.08), C(96, 64, 40), CFrame.new(0, lt.Size.Y / 2 - 0.05, 0), Enum.Material.Leather)
		soude(m, "LowerTorso", "Boucle", V3(0.34, 0.3, 0.08), C(190, 170, 110), CFrame.new(0, lt.Size.Y / 2 - 0.05, -sz * 0.55), Enum.Material.Metal)
	end
	local tete = m:FindFirstChild("TeteClassique", true)
	local hx = tete.Size.Y * 0.62   -- tête classique : pièce 2 × 1 × 1, maillage ×1,25 (≈ 1,25 de large à l'écran)
	if f.tresse then
		-- petite tresse derrière l'oreille droite (+X), qui descend sur l'épaule
		for j = 0, 4 do
			soude(m, "TeteClassique", "Tresse" .. j, V3(0.2, 0.2, 0.2) * (1 - j * 0.08), f.tresse, CFrame.new(hx * 1.02, -0.05 - j * 0.2, 0.18 + j * 0.02), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
		end
	end
	if f.oreilles then
		-- grandes oreilles pointues, à l'horizontale, pointes un peu relevées
		for _, s in ipairs({-1, 1}) do
			local W = tete.Size.Y * 1.25
			local base = CFrame.new(s * (hx + W * 0.38), W * 0.05, W * 0.05) * CFrame.Angles(0, 0, math.rad(s * 14))
			soude(m, "TeteClassique", "Oreille" .. s, V3(W * 0.8, W * 0.36, 0.08), f.peau, base)
			soude(m, "TeteClassique", "OreilleIn" .. s, V3(W * 0.6, W * 0.2, 0.04), C(196, 150, 120), base * CFrame.new(-s * W * 0.03, 0, -0.06))
			soude(m, "TeteClassique", "OreillePointe" .. s, V3(W * 0.42, W * 0.18, 0.08), f.peau, base * CFrame.new(s * W * 0.56, W * 0.04, 0) * CFrame.Angles(0, 0, math.rad(s * 8)))
		end
	end
	if f.meches then
		for i, d in ipairs({{-0.35, 0.6}, {0.3, 0.62}, {0, 0.66}}) do
			soude(m, "TeteClassique", "Meche" .. i, V3(0.08, 0.5, 0.08), C(236, 236, 230), CFrame.new(d[1], d[2], 0.2) * CFrame.Angles(math.rad(-20), 0, math.rad(d[1] * 40)))
		end
	end
	if f.canne then
		soude(m, "LeftHand", "Canne", V3(0.16, 3.0, 0.16), C(110, 80, 50), CFrame.new(0, -1.0, 0), Enum.Material.Wood)
	end
	Kit.releve(m)
	return m
end

T.NOMS = {"SW_Heros", "SW_Maitre", "SW_Caid", "SW_E1", "SW_E2", "SW_E3", "SW_E4", "SW_E5", "SW_E6"}
function T.creer(noms)
	for _, nom in ipairs(noms or T.NOMS) do T.creer1(nom); task.wait() end
end
return T
