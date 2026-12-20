-- « Dans mon monde… » épisode 1 (One Piece) : la troupe validée par Sacha le 22/11/2026, sur le ponton de test.
-- Visages v8 « op » (KitV8). Les têtes classiques étant plus grosses que celles prévues par le catalogue, chaque
-- coiffure et chaque couvre-chef est réglé à la main (taille relative, déplacement le long de la tête).
-- Usage : local T = require(SS.C01Troupe); T.creer() ; T.FICHES[nom].visage = {yeux, bouche, extra}.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
for k, v in pairs(require(SS.KitV8)) do Kit.CALQUES[k] = v end
local C, V3 = Color3.fromRGB, Vector3.new

local T = {}
-- cheveux / chapeau / visage (accessoire) : facteur de taille (nombre ou Vector3), monte / baisse / avance en studs
T.FICHES = {
	OP_Shanks = {peau = C(250, 228, 198), haut = 4895022713, bas = 89716704189334, cheveux = 121192754672594, chapeau = 14086116512, taille = 1.0,
		couleurCheveux = C(255, 38, 14), reglage = {cheveux = V3(0.954, 0.912, 0.975), chapeau = 1.14, leveCheveux = 0.34, leveChapeau = 0.34}, visage = {"op_rire", "op_dents"}},
	OP_Luffy = {peau = C(246, 214, 176), haut = 18702468213, bas = 10836510233, cheveux = 129759310140051, chapeau = 14086116512, taille = 0.85,
		reglage = {cheveux = V3(0.88, 0.84, 0.9), chapeau = 1.28}, visage = {"op_normal", "op_sourire", "extra_op_luffy"}},
	OP_Crocodile = {peau = C(232, 190, 148), haut = 78142514393137, bas = 4724989211, cheveux = 15670202340, taille = 1.08,
		reglage = {cheveux = V3(1.06, 1.02, 1.08)}, visage = {"op_sourcil", "op_smirk", "extra_op_cicatrice"}, crochet = true, cigare = true},
	-- la mère ressemble à Smoker (le comique : une maman qui a l'air d'un homme) : cheveux blancs plaqués, manteau blanc
	-- à fourrure, jean, deux cigares ; voix de femme
	OP_Mere = {peau = C(232, 196, 160), haut = 111665128453201, bas = 136174795043920, cheveux = 15670204381, taille = 1.02,
		reglage = {cheveux = V3(1.08, 1.04, 1.1)}, visage = {"op_sourcil", "op_ligne"}, cigares = true},
	-- notre héros récurrent (choisi par Sacha le 23/11/2026) : cheveux roses ébouriffés remontés, ensemble Tech Fleece
	-- noir ; dans chaque épisode il porte seulement les signes de l'œuvre (ici le chapeau de paille)
	OP_Heros = {peau = C(198, 140, 105), haut = 108613282634208, bas = 16311883547, cheveux = 99412965088406, chapeau = 14086116512,
		taille = 0.85, reglage = {cheveux = V3(1.02, 0.88, 1.02), monteCheveux = 0.36, chapeau = 1.3, monteChapeau = 0.3, leveCheveux = 0.16, leveChapeau = 0.16},
		visage = {"op_normal", "op_sourire"}},
	OP_Facteur = {peau = C(248, 244, 240), haut = 77304854269382, bas = 6361327792, cheveux = 105725700738503, chapeau = 127403040107204,
		lunettes = 114165872769157, taille = 1.0, couleurCheveux = C(40, 110, 230),
		reglage = {cheveux = V3(1.16, 1.0, 1.14), baisseCheveux = 0.22, chapeau = 1.24}, visage = {"op_malin", "op_dents"}},
	OP_Voisin = {peau = C(238, 196, 160), haut = 4895022713, bas = 4724989211, cheveux = 107644668985668, chapeau = 86185748250773,
		lunettes = 12465783287, taille = 1.02, couleurCheveux = C(240, 140, 40),
		reglage = {cheveux = 1.0, chapeau = 1.12, monteChapeau = 0.42, visageAcc = 1.3, avanceVisage = 0.75}, visage = {"op_normal", "op_ligne"}},
}

local function deplace(h, tete, v)
	local w = h:FindFirstChildWhichIsA("Weld")
	h.CFrame = h.CFrame * CFrame.new(h.CFrame:VectorToObjectSpace(v))
	if w then w.C0 = w.Part0.CFrame:Inverse() * w.Part1.CFrame * w.C1 end
end
--- certains accessoires du catalogue arrivent mal accrochés (loin de la tête) : on les recale sur leur point d'attache
local function raccroche(m)
	for _, a in ipairs(m:GetChildren()) do
		if a:IsA("Accessory") then
			local h = a.Handle
			local att = h:FindFirstChildWhichIsA("Attachment")
			local cible = att and m:FindFirstChild(att.Name, true)
			if cible and cible.Parent ~= h then
				h.CFrame = cible.WorldCFrame * att.CFrame:Inverse()
				local w = h:FindFirstChildWhichIsA("Weld")
				if w then w.C0 = w.Part0.CFrame:Inverse() * w.Part1.CFrame * w.C1 end
			end
		end
	end
end
--- déplace un accessoire en décalant son point d'attache (les accessoires tiennent par RigidConstraint : déplacer
--- la poignée ne suffit pas, Kit.releve relit les points d'attache). Retour de Sacha du 23/11/2026 : frange du héros
--- trop basse (elle cachait un œil ou les deux selon l'angle), cheveux de Shanks enfoncés dans le crâne.
local function leve(h, tete, d)
	local att = h:FindFirstChildWhichIsA("Attachment")
	if att then att.Position = att.Position - h.CFrame:VectorToObjectSpace(tete.CFrame.UpVector * d) end
end
local function vec(k) return typeof(k) == "Vector3" and k or V3(k, k, k) end
local function soude(m, partNom, piece, decal)
	local base = m:FindFirstChild(partNom, true)
	piece.Anchored = true; piece.CanCollide = false; piece.CFrame = base.CFrame * decal; piece.Parent = m
	local w = Instance.new("Weld"); w.Part0 = base; w.Part1 = piece; w.C0 = decal; w.Parent = piece
end
local function bloc(nom, taille, couleur, mat)
	local p = Instance.new("Part"); p.Name = nom; p.Size = taille; p.Color = couleur; p.Material = mat or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	return p
end

function T.creer1(nom)
	local f = T.FICHES[nom]
	local m = Kit.acteur(nom, f)
	local tete = Kit.tete(m)
	raccroche(m)
	local r = f.reglage or {}
	for _, a in ipairs(m:GetChildren()) do
		if a:IsA("Accessory") then
			local h = a.Handle
			if a.AccessoryType == Enum.AccessoryType.Hair then
				if f.couleurCheveux then
					for _, p in ipairs(a:GetDescendants()) do
						if p:IsA("MeshPart") then p.TextureID = ""; p.Material = Enum.Material.SmoothPlastic end
						if p:IsA("SpecialMesh") then p.TextureId = "" end
						if p:IsA("BasePart") then p.Color = f.couleurCheveux end
						if p:IsA("SurfaceAppearance") then p:Destroy() end
					end
				end
				if r.cheveux then h.Size = h.Size * vec(r.cheveux) end
				if r.baisseCheveux then deplace(h, tete, -tete.CFrame.UpVector * r.baisseCheveux) end
				if r.monteCheveux then deplace(h, tete, tete.CFrame.UpVector * r.monteCheveux) end
				if r.leveCheveux then leve(h, tete, r.leveCheveux) end
			elseif a.AccessoryType == Enum.AccessoryType.Hat then
				if r.chapeau then h.Size = h.Size * vec(r.chapeau) end
				if r.monteChapeau then deplace(h, tete, tete.CFrame.UpVector * r.monteChapeau) end
				if r.leveChapeau then leve(h, tete, r.leveChapeau) end
			elseif a.AccessoryType == Enum.AccessoryType.Face then
				if r.visageAcc then h.Size = h.Size * vec(r.visageAcc) end
				if r.avanceVisage then deplace(h, tete, tete.CFrame.LookVector * r.avanceVisage) end
			end
		end
	end
	if f.crochet then
		soude(m, "LeftHand", bloc("Crochet", V3(0.25, 1.1, 0.25), C(214, 166, 40), Enum.Material.Metal), CFrame.new(0, -0.6, 0))
		soude(m, "LeftHand", bloc("CrochetPointe", V3(0.25, 0.25, 0.7), C(214, 166, 40), Enum.Material.Metal), CFrame.new(0, -1.1, -0.3))
	end
	if f.cigare then
		soude(m, "TeteClassique", bloc("Cigare", V3(0.18, 0.18, 0.75), C(110, 66, 34), Enum.Material.Wood), CFrame.new(0.28, -0.32, -0.75) * CFrame.Angles(0, math.rad(20), 0))
		soude(m, "TeteClassique", bloc("Braise", V3(0.2, 0.2, 0.08), C(255, 110, 30), Enum.Material.Neon), CFrame.new(0.4, -0.32, -1.12) * CFrame.Angles(0, math.rad(20), 0))
	end
	if f.cigares then
		for k, x in ipairs({-0.25, 0.3}) do
			local dec = CFrame.new(x, -0.3, -0.75) * CFrame.Angles(0, math.rad(x > 0 and 20 or -20), 0)
			soude(m, "TeteClassique", bloc("Cigare" .. k, V3(0.18, 0.18, 0.75), C(110, 66, 34), Enum.Material.Wood), dec)
			soude(m, "TeteClassique", bloc("Braise" .. k, V3(0.2, 0.2, 0.08), C(255, 110, 30), Enum.Material.Neon), dec * CFrame.new(0, 0, -0.38))
		end
	end
	Kit.releve(m)
	Kit.calques(m, f.visage[1], f.visage[2], f.visage[3])
	return m
end

function T.creer(noms)
	for _, nom in ipairs(noms or {"OP_Shanks", "OP_Heros", "OP_Crocodile", "OP_Mere", "OP_Facteur", "OP_Voisin"}) do
		T.creer1(nom); task.wait()
	end
end

return T
