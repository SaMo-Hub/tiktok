-- « Dans mon monde… » épisode 1 (One Piece) : décors et accessoires construits en code.
-- Monstre marin (« gros comme un bus ») en blocs : tête de requin bleue, aileron, yeux jaunes lumineux, gueule rouge
-- et dents blanches ; M.gueule(m, k) ouvre la mâchoire (k de 0 à 1). Validé en aperçu : centre de la tête 3 studs
-- au-dessus de l'eau (ponton : y = 51 pour une mer à 48), gueule à 0,8.
-- Village méditerranéen : `workspace.OP_Village` (généré par generate_scene puis rangées écartées de 16 studs et déplacé
-- à x = 3800 : il avait été généré sous la mer du ponton et par-dessus un décor d'école), rue pavée, sol à y ≈ 37.
local C, V3 = Color3.fromRGB, Vector3.new
local M = {}

local function part(parent, nom, taille, cf, couleur, mat, classe)
	local p = Instance.new(classe or "Part"); p.Name = nom; p.Anchored = true; p.CanCollide = false
	p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = mat or Enum.Material.SmoothPlastic
	if p:IsA("Part") then p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth end
	p.Parent = parent
	return p
end

--- Monstre marin : `cf` = centre de la tête au niveau de l'eau, regard vers -Z local (LookVector).
function M.monstre(cf, parent)
	local ancien = (parent or workspace):FindFirstChild("OP_Monstre"); if ancien then ancien:Destroy() end
	local m = Instance.new("Model"); m.Name = "OP_Monstre"
	local BLEU, BLEU2, VENTRE = C(58, 104, 168), C(44, 84, 140), C(170, 196, 220)
	-- crâne et museau (au-dessus de la mâchoire)
	local crane = part(m, "Crane", V3(9, 5, 11), cf * CFrame.new(0, 3.5, 0), BLEU)
	part(m, "Museau", V3(8.2, 3, 3), cf * CFrame.new(0, 2.6, -6.6), BLEU)
	part(m, "Aileron", V3(1, 5, 5), cf * CFrame.new(0, 7.2, 2) * CFrame.Angles(0, math.pi / 2, 0), BLEU2, nil, "WedgePart")
	for _, s in ipairs({-1, 1}) do
		part(m, "Oeil" .. s, V3(1.3, 1.3, 0.4), cf * CFrame.new(s * 3.3, 4.4, -5.6), C(255, 214, 40), Enum.Material.Neon)
		part(m, "Pupille" .. s, V3(0.45, 1.0, 0.2), cf * CFrame.new(s * 3.3, 4.4, -5.85), C(20, 18, 16))
		part(m, "Branchie" .. s, V3(0.2, 2.2, 0.3), cf * CFrame.new(s * 4.55, 2.6, 1), BLEU2)
	end
	-- dents du haut
	for i = 0, 6 do
		local x = -3.3 + i * 1.1
		part(m, "DentH" .. i, V3(0.6, 1.0, 0.5), cf * CFrame.new(x, 0.6, -7.6) * CFrame.Angles(math.pi, 0, 0), C(250, 248, 240), nil, "WedgePart")
	end
	-- gueule rouge (intérieur)
	part(m, "Gueule", V3(7.6, 0.3, 9), cf * CFrame.new(0, 0.9, -2.5), C(200, 40, 40))
	-- mâchoire inférieure : pivot à l'arrière, ouverte par M.gueule
	local pivot = cf * CFrame.new(0, 1, 4)
	local jaw = Instance.new("Model"); jaw.Name = "Machoire"; jaw.Parent = m
	part(jaw, "Mandibule", V3(8.4, 2, 11), pivot * CFrame.new(0, -1, -5.5), VENTRE)
	part(jaw, "Langue", V3(6.5, 0.3, 8), pivot * CFrame.new(0, 0.1, -5.5), C(220, 70, 70))
	for i = 0, 6 do
		local x = -3.3 + i * 1.1
		part(jaw, "DentB" .. i, V3(0.6, 1.0, 0.5), pivot * CFrame.new(x, 0.5, -10.4), C(250, 248, 240), nil, "WedgePart")
	end
	jaw.PrimaryPart = jaw.Mandibule
	-- corps qui plonge derrière la tête (sortir la tête de ~3 studs de l'eau pour que la gueule ouverte se voie)
	part(m, "Corps", V3(8.6, 8, 10), cf * CFrame.new(0, -2.5, 5.5), BLEU)
	m:SetAttribute("Pivot", pivot)
	m.PrimaryPart = crane
	for _, p in ipairs(jaw:GetChildren()) do p:SetAttribute("Repos", pivot:ToObjectSpace(p.CFrame)) end
	m.Parent = parent or workspace
	return m
end

--- Ouvre la mâchoire (k = 0 fermée, 1 grande ouverte).
function M.gueule(m, k)
	local pivot = m:GetAttribute("Pivot")
	local rot = pivot * CFrame.Angles(math.rad(-38 * k), 0, 0)
	for _, p in ipairs(m.Machoire:GetChildren()) do p.CFrame = rot * p:GetAttribute("Repos") end
end

--- Déplace tout le monstre (tête et mâchoire) : `cf` remplace le repère de départ.
function M.place(m, cf, depart)
	local delta = cf * depart:Inverse()
	for _, p in ipairs(m:GetDescendants()) do if p:IsA("BasePart") then p.CFrame = delta * p.CFrame end end
	m:SetAttribute("Pivot", delta * m:GetAttribute("Pivot"))
end

return M
