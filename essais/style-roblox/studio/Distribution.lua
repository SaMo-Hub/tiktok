-- Distribution de l'épisode « Dans cette ville, quand tu mens, ta tête devient rouge ».
-- Vêtements et cheveux : articles gratuits créés par Roblox (catalogue). Visages : les nôtres (Kit.VISAGES).
local Kit = require(game:GetService("ServerStorage").Kit)
local C = Color3.fromRGB

local PEAUX = {C(241, 194, 158), C(198, 140, 105), C(234, 184, 146), C(160, 110, 80), C(224, 172, 132), C(120, 80, 58)}
local HAUTS = {398635081, 398633584, 3670737444, 398634295, 144076358, 382538059, 4047884939, 4047884046, 4047886060, 144076436, 382537085, 382537702}
local BAS = {398633812, 398634487, 398635338, 144076760, 382537950, 382538503, 382537569, 382537806}
local CHEVEUX = {63690008, 376548738, 376526888, 451220849, 451221329, 62234425, 62724852, 20573078, 4637254498} -- 48474294 (roses) réservés à Inès

local A = {}

A.Leo = Kit.acteur("Leo", {peau = PEAUX[1], haut = 398635081, bas = 382537569, cheveux = 62234425})
A.Ines = Kit.acteur("Ines", {peau = PEAUX[2], haut = 398634295, bas = 398634487, cheveux = 48474294})
A.Gerard = Kit.acteur("Gerard", {peau = PEAUX[3], haut = 144076358, bas = 144076760, cheveux = 63690008})
A.Boulanger = Kit.acteur("Boulanger", {peau = PEAUX[5], torse = C(250, 250, 248), jambes = C(70, 70, 82), cheveux = 20573078})
A.Maire = Kit.acteur("Maire", {peau = PEAUX[1], torse = C(32, 40, 78), jambes = C(28, 30, 40), cheveux = 4637254498})

-- écharpe tricolore du maire : trois bandes soudées au torse (suivies par la cinématique du kit)
do
	local torse = A.Maire.UpperTorso
	local couleurs = {C(0, 85, 164), C(255, 255, 255), C(239, 65, 53)}
	for i, col in ipairs(couleurs) do
		local b = Instance.new("Part"); b.Name = "Echarpe" .. i; b.Anchored = true; b.CanCollide = false
		b.Size = Vector3.new(0.32, 2.6, 1.08); b.Color = col; b.Material = Enum.Material.Fabric
		local decal = CFrame.new((i - 2) * 0.32, 0, 0) * CFrame.Angles(0, 0, math.rad(-35))
		b.CFrame = torse.CFrame * decal; b.Parent = A.Maire
		local w = Instance.new("Weld"); w.Part0 = torse; w.Part1 = b; w.C0 = decal; w.Parent = b
	end
	Kit.releve(A.Maire)
end

-- élèves et habitants : mélanges déterministes
A.eleves, A.public = {}, {}
for i = 1, 6 do
	A.eleves[i] = Kit.acteur("Eleve" .. i, {peau = PEAUX[(i % #PEAUX) + 1], haut = HAUTS[(i * 3 % #HAUTS) + 1], bas = BAS[(i % #BAS) + 1], cheveux = CHEVEUX[(i * 7 % #CHEVEUX) + 1]})
	A.public[i] = Kit.acteur("Habitant" .. i, {peau = PEAUX[((i + 2) % #PEAUX) + 1], haut = HAUTS[((i * 5 + 1) % #HAUTS) + 1], bas = BAS[((i + 3) % #BAS) + 1], cheveux = CHEVEUX[((i * 3 + 2) % #CHEVEUX) + 1]})
end

return A
