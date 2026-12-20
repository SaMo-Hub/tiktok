-- Troupe commune des épisodes « Dans cette ville… » (20/11/2026) : mêmes acteurs d'un épisode à l'autre
-- (Léo le héros, Rose, papi, la mère…), comme les chaînes de référence qui gardent leurs personnages.
-- Vêtements et cheveux du catalogue Roblox (CreateHumanoidModelFromDescription charge aussi les payants pour le rendu).
local Kit = require(game:GetService("ServerStorage").Kit)
local C = Color3.fromRGB

local T = {}
local PEAU = C(242, 205, 172)
local PEAUX = {C(242, 205, 172), C(198, 140, 105), C(160, 110, 80), C(234, 184, 146), C(120, 80, 58), C(224, 172, 132)}

T.FICHES = {
	Leo = {peau = PEAU, haut = 2827013661, bas = 382537569, cheveux = 13645188131, taille = 0.92},
	Rose = {peau = PEAU, haut = 15374270037, bas = 6603162554, cheveux = 6065692853, chapeau = 108169891333018, taille = 0.9},
	Papi = {peau = C(236, 196, 166), haut = 6377546378, bas = 144076760, cheveux = 102968408619113, lunettes = 15284805647, taille = 0.97},
	Mere = {peau = C(234, 184, 146), haut = 7467445048, bas = 398634487, cheveux = 18817518175, taille = 1.0},
	Frere = {peau = PEAU, haut = 398633584, bas = 398633812, cheveux = 376548738, taille = 1.0},
	Prof = {peau = C(224, 172, 132), haut = 13594903178, bas = 129459077, cheveux = 63690008, lunettes = 101928355363609, taille = 1.02},
	Boulanger = {peau = C(224, 172, 132), torse = C(250, 250, 248), jambes = C(70, 70, 82), cheveux = 20573078, taille = 1.02},
	Maire = {peau = PEAU, torse = C(32, 40, 78), jambes = C(28, 30, 40), cheveux = 4637254498, taille = 1.02},
	Pere = {peau = C(198, 140, 105), haut = 4047884939, bas = 382537806, cheveux = 62234425, taille = 1.02},
	PapiMilitaire = {peau = C(236, 196, 166), haut = 16741798572, bas = 122362958152049, cheveux = 102968408619113, chapeau = 94452278552965, lunettes = 15284805647, taille = 0.97},
}
-- habitants : jeunes (fans) et vieux
local CHEVEUX = {6823338112, 10323360626, 323476364, 5644883846, 7141674388, 63690008, 376524487, 6564177190}
local HAUTS = {144076358, 607785314, 398633584, 6170187890, 382538059, 7020213212, 4047884939, 6862266654}
local BAS = {144076760, 398633812, 398635338, 382537806, 129459077, 382538503, 382537569, 5197702014}
for i = 1, 8 do
	T.FICHES["Jeune" .. i] = {peau = PEAUX[(i % #PEAUX) + 1], haut = HAUTS[i], bas = BAS[i], cheveux = CHEVEUX[i], taille = 0.92}
end
local VIEUX_CHEVEUX = {13703147645, 96622758746540, 102968408619113, 16384031831, 14125171918, 13367890400}
local VIEUX_HAUTS = {131527149500092, 6727638932, 11885470598, 6377546378, 131527149500092, 6727638932}
for i = 1, 6 do
	T.FICHES["Vieux" .. i] = {peau = PEAUX[((i + 2) % #PEAUX) + 1], haut = VIEUX_HAUTS[i], bas = BAS[(i % #BAS) + 1], cheveux = VIEUX_CHEVEUX[i], taille = 0.96}
end

--- Écharpe tricolore du maire : trois bandes soudées au torse.
local function echarpe(m)
	local torse = m.UpperTorso
	local couleurs = {C(0, 85, 164), C(255, 255, 255), C(239, 65, 53)}
	for i, col in ipairs(couleurs) do
		local b = Instance.new("Part"); b.Name = "Echarpe" .. i; b.Anchored = true; b.CanCollide = false
		b.Size = Vector3.new(0.32, 2.6, 1.08); b.Color = col; b.Material = Enum.Material.Fabric
		local decal = CFrame.new((i - 2) * 0.32, 0, 0) * CFrame.Angles(0, 0, math.rad(-35))
		b.CFrame = torse.CFrame * decal; b.Parent = m
		local w = Instance.new("Weld"); w.Part0 = torse; w.Part1 = b; w.C0 = decal; w.Parent = b
	end
	Kit.releve(m)
end

--- Crée les acteurs manquants (ou tous si `refaire`) ; renvoie la liste créée.
function T.creer(noms, refaire)
	local faits = {}
	local dossier = workspace:FindFirstChild("Acteurs")
	for _, nom in ipairs(noms) do
		if refaire or not (dossier and dossier:FindFirstChild(nom)) then
			local m = Kit.acteur(nom, T.FICHES[nom])
			if nom == "Maire" then echarpe(m) end
			Kit.pose(m, CFrame.new(0, -400, 0), {})
			table.insert(faits, nom)
		end
	end
	return faits
end

T.TOUS = {"Leo", "Rose", "Papi", "Mere", "Frere", "Prof", "Boulanger", "Maire", "Pere"}
for i = 1, 8 do table.insert(T.TOUS, "Jeune" .. i) end
for i = 1, 6 do table.insert(T.TOUS, "Vieux" .. i) end

return T
