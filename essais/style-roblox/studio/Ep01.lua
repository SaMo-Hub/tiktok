-- Épisode 1 : « Dans cette ville, personne ne pouvait mourir avant la sortie de GTA 6 » (65 s, 28 plans).
-- Les temps viennent de episodes/01-gta6/lignes.json (module Ep01Donnees). E.etat(t) met tout en place.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.Ep01Donnees)
P.donnees(D)
local k01, doux, lerp, racine = P.k01, P.doux, P.lerp, P.racine
local V3, C = Vector3.new, Color3.fromRGB

local E = {DUREE = D.duree}
local function L(i) return P.debut(i) end

-- ---------------------------------------------------------------- lieux
local O = V3(800, -20, 0)           -- chambre de papi (sol)
local RUE = -23                     -- sol de la rue
local BOUL = -22.95                 -- sol devant la boulangerie
local MAIRIE = -23.75
local CHAISES = {-411, -407.5, -404, -396, -392.5, -389}
local function assise(x, z)
	local rp = RaycastParams.new(); rp.FilterDescendantsInstances = {P.Ac, workspace:FindFirstChild("Accessoires")}; rp.FilterType = Enum.RaycastFilterType.Exclude
	local r = workspace:Raycast(V3(x, -10, z), V3(0, -30, 0), rp)
	return r and r.Position.Y or -22
end
local ASSISE = assise(-411, 312.3)
local CUISSE = 1.48
local PAPI = O + V3(-6, 1.6 - CUISSE, 2)   -- papi assis dans son fauteuil, tourné vers la télé (+Z)
local function sol(dx, dz) return V3(PAPI.X + dx, O.Y, PAPI.Z + dz) end   -- un point du sol près du fauteuil

-- ---------------------------------------------------------------- décor
local function chambre(texte_panneau, reveil)
	local ch = workspace.Chambre
	ch.PanneauPeter.SurfaceGui.TextLabel.Text = texte_panneau or "PAPI"
	for _, n in ipairs({"SolPeter", "Scotch", "PanneauRose"}) do
		local p = ch:FindFirstChild(n)
		if p then p.Transparency = 1; for _, g in ipairs(p:GetDescendants()) do if g:IsA("SurfaceGui") then g.Enabled = false end end end
	end
	ch.Reveil.SurfaceGui.TextLabel.Text = reveil or "16:20"
end

local ROUGE = C(168, 38, 46)
local function fauteuil()
	P.bloc("FauteuilAssise", CFrame.new(PAPI + V3(0, CUISSE - 0.75, 0.5)), V3(3.6, 1.5, 3.4), ROUGE, Enum.Material.Fabric)
	P.bloc("FauteuilDos", CFrame.new(PAPI + V3(0, CUISSE + 1.2, -1.35)), V3(3.6, 4.4, 0.8), ROUGE, Enum.Material.Fabric)
	P.bloc("FauteuilBrasG", CFrame.new(PAPI + V3(2.1, CUISSE + 0.15, 0.4)), V3(0.7, 1.6, 3.4), ROUGE, Enum.Material.Fabric)
	P.bloc("FauteuilBrasD", CFrame.new(PAPI + V3(-2.1, CUISSE + 0.15, 0.4)), V3(0.7, 1.6, 3.4), ROUGE, Enum.Material.Fabric)
end
local NOIR = C(24, 24, 28)
local function tele(texte, fond)
	P.bloc("TeleMeuble", CFrame.new(O + V3(-6, 1.1, 12.8)), V3(6, 2.2, 1.8), C(120, 84, 56), Enum.Material.Wood)
	P.bloc("TeleCadre", CFrame.new(O + V3(-6, 4.3, 12.95)), V3(6.6, 3.9, 0.3), NOIR)
	P.panneau("TeleEcran", CFrame.new(O + V3(-6, 4.3, 12.75)), V3(6.1, 3.4, 0.1), texte, fond or C(30, 60, 120), C(255, 255, 255))
end
local function pc(texte)
	P.bloc("Bureau", CFrame.new(O + V3(-11.5, 1.2, 2)), V3(3, 2.4, 4.6), C(200, 200, 205))
	P.bloc("PCTour", CFrame.new(O + V3(-11.8, 3.6, 3.6)), V3(1.2, 2.4, 1.4), NOIR)
	P.bloc("PCEcranCadre", CFrame.new(O + V3(-11.6, 4.1, 1.4)) * CFrame.Angles(0, -math.pi / 2, 0), V3(3.6, 2.3, 0.2), NOIR)
	P.panneau("PCEcran", CFrame.new(O + V3(-11.45, 4.1, 1.4)) * CFrame.Angles(0, -math.pi / 2, 0), V3(3.3, 2.0, 0.05), texte, C(20, 24, 40), C(255, 255, 255))
end
local function manette(m)
	local a, b = m.RightHand.Position, m.LeftHand.Position
	P.bloc("Manette", CFrame.lookAt((a + b) / 2, (a + b) / 2 + (b - a)), V3(0.7, 0.35, 1.5), NOIR)
end
local function canne(nom, m)
	local h = m.RightHand.Position
	P.bloc(nom, CFrame.new(V3(h.X, (h.Y + RUE) / 2, h.Z)) * CFrame.Angles(0, 0, math.pi / 2), V3(h.Y - RUE, 0.22, 0.22), C(110, 70, 40), Enum.Material.Wood, Enum.PartType.Cylinder)
end

-- panneau de la rue (façade de la maison menthe) et coup de tampon
local PANNEAU_RUE = CFrame.new(V3(31, -9, -11.6)) * CFrame.Angles(0, math.pi, 0)
local function affiche(texte)
	P.bloc("AfficheCadre", PANNEAU_RUE * CFrame.new(0, 0, 0.12), V3(15, 8, 0.2), NOIR)
	P.panneau("Affiche", PANNEAU_RUE, V3(14, 7, 0.1), texte, C(250, 60, 140), C(255, 255, 255))
end
local function tampon(k)
	if k <= 0 then return end
	local s = 1 + 0.6 * (1 - doux(math.min(1, k * 3)))   -- arrive grand puis se pose
	P.panneau("Tampon", PANNEAU_RUE * CFrame.new(0, -0.3, -0.25) * CFrame.Angles(0, 0, math.rad(-12)), V3(10 * s, 2.6 * s, 0.1), "REPORTÉ", C(255, 255, 255), C(220, 30, 40))
end

-- lampadaires de la rue : allumés (n = nombre encore allumés, dans l'ordre d'extinction)
local LAMPES = {"Street Lamp_008", "Street Lamp_004", "Street Lamp_007", "Street Lamp_003", "Street Lamp_006", "Street Lamp_002", "Street Lamp_005", "Street Lamp_001"}
local function lampes(n, nuit)
	local rue = workspace["Rue des Petits Soleils"]
	for i, nom in ipairs(LAMPES) do
		local l = rue[nom]
		local allume = nuit and i > (#LAMPES - n)
		for _, x in ipairs(l:GetDescendants()) do if x:IsA("Light") then x.Enabled = allume; x.Brightness = 3; x.Range = 22 end end
		local cf, size = l:GetBoundingBox()
		local tete = V3(cf.X, cf.Y + size.Y / 2 - 1.2, cf.Z)
		local b = P.bloc("Halo" .. i, CFrame.new(tete), V3(2.4, 2.4, 2.4), allume and C(255, 220, 140) or C(90, 90, 100), allume and Enum.Material.Neon or Enum.Material.SmoothPlastic, Enum.PartType.Ball)
		if not nuit then b.Transparency = 1 end
	end
end

-- ---------------------------------------------------------------- foules
local function vieux_promenade(t)
	for i = 1, 4 do
		local nom = "Vieux" .. i
		local x = 17 + i * 3.6 + (t * 0.9) * ((i % 2 == 0) and 1 or -1)
		local z = (i % 2 == 0) and -1 or 3
		local m = P.poser(nom, racine(V3(x, RUE, z), (i % 2 == 0) and -90 or 90), P.fusion(P.marche(t * 0.7 + i, 14), {RightShoulder = {25, 0, 8}, RightElbow = {20, 0, 0}}))
		P.visage(nom, P.cligne(t, i) and "clos" or "papi", "sourire")
		canne("Canne" .. i, m)
	end
end
-- file d'attente devant le magasin de jeux (maison bleue, x ≈ 0) : tournés vers -X
local FILE = {}
for i = 1, 10 do FILE[i] = V3(1 + i * 2.3, RUE, -6.5 + ((i % 2 == 0) and 0.9 or 0)) end
local function file_attente(t, vieux_pleurent, vieux_saluent)
	for i = 1, 10 do
		local nom = (i % 2 == 1) and ("Jeune" .. ((i + 1) / 2)) or ("Vieux" .. (i / 2))
		local estVieux = i % 2 == 0
		local a = P.vie(t, i, 0.7)
		if estVieux and vieux_saluent then a = P.geste(a, {"salut", vieux_saluent}) end
		P.poser(nom, racine(FILE[i], (estVieux and vieux_saluent) and lerp(90, 180, vieux_saluent) or 90), a)
		if estVieux then
			P.visage(nom, vieux_pleurent and "larmes" or "papi", vieux_pleurent and "triste" or "sourire")
		else
			P.visage(nom, P.cligne(t, i) and "clos" or "peter", "grand_sourire")
		end
	end
	P.panneau("EnseigneJeux", CFrame.new(V3(0, -14.6, -11.7)) * CFrame.Angles(0, math.pi, 0), V3(10, 2.2, 0.2), "JEUX VIDÉO", C(40, 40, 60), C(255, 220, 60))
end

-- ---------------------------------------------------------------- plans
local PL = {}
local function plan(debut, fn) PL[#PL + 1] = {debut, fn} end

-- 1. La ville : les très vieux se promènent, l'affiche « GTA 6 : J-1 »
plan(0, function(t, k)
	P.lumiere("jour"); lampes(0, false)
	vieux_promenade(t)
	affiche("GTA 6\nJ-1")
	local a = doux(k)
	return P.vue(V3(lerp(27, 26, a), lerp(-15.5, -16.6, a), lerp(22, 17, a)), V3(lerp(27, 27.5, a), lerp(-13.5, -14.5, a), -10)), 55
end)
-- 2. Minuit devant la mairie : l'écran passe à « SORTI », la foule saute de joie
plan(L(2), function(t, k)
	P.lumiere("nuit")
	local sorti = t > L(2) + 1.15
	P.bloc("EcranMairieCadre", CFrame.new(V3(-400, -5, 291.7)), V3(17, 9, 0.3), NOIR)
	P.panneau("EcranMairie", CFrame.new(V3(-400, -5, 291.95)) * CFrame.Angles(0, math.pi, 0), V3(16, 8, 0.1), sorti and "GTA 6\nEST SORTI !" or "00:00:01", sorti and C(250, 60, 140) or C(20, 20, 30), C(255, 255, 255))
	for i = 1, 8 do
		local x = -409 + ((i - 1) % 4) * 6 + ((i > 4) and 3 or 0)
		local z = 312 + ((i > 4) and 5 or 0)
		local saut = sorti and math.max(0, math.sin((t - L(2)) * 7 + i)) * 0.9 or 0
		local a = P.vie(t, i, 0.8)
		if sorti then a = P.geste(a, {"bras_leves", doux(k01(t, L(2) + 1.15, L(2) + 1.45))}) end
		P.poser("Jeune" .. i, racine(V3(x, MAIRIE + saut, z), 0), a)
		P.visage("Jeune" .. i, sorti and "clos_rire" or "surpris", sorti and "grand_sourire" or "o")
	end
	return P.vue(V3(-400, lerp(-15, -14, doux(k)), lerp(336, 331, doux(k))), V3(-400, -9, 295)), 60
end)
-- 3. Papi, 104 ans, dans son fauteuil
plan(L(3), function(t, k)
	P.lumiere("interieur"); chambre("PAPI"); fauteuil(); tele("GTA 6\nTÉLÉCHARGEMENT 99 %"); pc("…")
	local m = P.poser("Papi", racine(PAPI, 180), P.geste(P.fusion(P.assis(), P.vie(t, 1, 0.6)), {"manette", 1}))
	manette(m)
	P.visage("Papi", P.cligne(t, 1) and "clos" or "papi", "sourire", "moustache")
	return P.devant("Papi", lerp(7.5, 6.3, doux(k)), 1.2, 0.6, -0.6), 40
end)
-- 4. 2013 : il finit GTA 5 (par-dessus son épaule, la télé)
plan(L(4), function(t, k)
	P.lumiere("interieur"); chambre("PAPI"); fauteuil(); tele("GTA 5\nMISSION RÉUSSIE", C(40, 120, 70)); pc("…")
	local m = P.poser("Papi", racine(PAPI, 180), P.geste(P.fusion(P.assis(), P.vie(t, 1, 0.6)), {"manette", 1}))
	manette(m)
	P.visage("Papi", "papi", "grand_sourire", "moustache")
	return P.epaule("Papi", O + V3(-6, 4.3, 12.8), lerp(3.4, 2.8, doux(k)), 1.6, 2.4), 50
end)
-- 5. Il pose la manette et se tourne vers nous
local T5 = L(4) + 2.3
plan(T5, function(t, k)
	P.lumiere("interieur"); chambre("PAPI"); fauteuil(); tele("GTA 5\nMISSION RÉUSSIE", C(40, 120, 70)); pc("…")
	local pose = doux(k01(t, T5 + 0.1, T5 + 1.0))
	local a = P.geste(P.fusion(P.assis(), P.vie(t, 1, 0.6)), {"manette", 1 - pose})
	a.Neck = {a.Neck[1] - 4 * pose, a.Neck[2] + 18 * pose, a.Neck[3]}
	local m = P.poser("Papi", racine(PAPI, 180), a)
	if pose < 0.5 then manette(m) else P.bloc("Manette", CFrame.new(PAPI + V3(1.2, CUISSE + 0.9, 0.6)), V3(0.7, 0.35, 1.5), NOIR) end
	P.visage("Papi", "papi", "neutre", "moustache")
	return P.devant("Papi", lerp(6.2, 5.6, doux(k)), -1.4, 0.5, -0.4), 38
end)
-- 6. « Je partirai après le 6. » (gros plan)
plan(L(5), function(t, k)
	P.lumiere("interieur"); chambre("PAPI"); fauteuil(); tele("GTA 5\nMISSION RÉUSSIE", C(40, 120, 70))
	local a = P.fusion(P.assis(), P.vie(t, 1, 0.5, "papi"))
	a.Neck = {a.Neck[1], a.Neck[2] + 18, a.Neck[3]}
	P.poser("Papi", racine(PAPI, 180), P.geste(a, {"parle_d", 0.7}))
	P.bloc("Manette", CFrame.new(PAPI + V3(1.2, CUISSE + 0.9, 0.6)), V3(0.7, 0.35, 1.5), NOIR)
	P.parle("Papi", t, "papi", "neutre", "moustache")
	return P.devant("Papi", lerp(4.6, 4.1, doux(k)), -1.6, 0.25, -0.2), 32
end)
-- 7-10. L'affiche : 2025, REPORTÉ, MAI 2026, REPORTÉ
plan(L(6), function(t, k)
	P.lumiere("jour"); affiche("GTA 6\n2025")
	return P.vue(V3(31, lerp(-11, -10, doux(k)), lerp(14, 10, doux(k))), V3(31, -9.5, -12)), 50
end)
plan(L(7), function(t, k)
	P.lumiere("jour"); affiche("GTA 6\n2025"); tampon(k01(t, L(7), L(7) + 0.5))
	return P.vue(V3(31, -10, 10), V3(31, -9.5, -12)), 50
end)
plan(L(8), function(t, k)
	P.lumiere("jour"); affiche("GTA 6\nMAI 2026")
	return P.vue(V3(lerp(29, 33, doux(k)), -10, 10), V3(31, -9.5, -12)), 48
end)
plan(L(9), function(t, k)
	P.lumiere("jour"); affiche("GTA 6\nMAI 2026"); tampon(k01(t, L(9), L(9) + 0.5))
	return P.vue(V3(33, -10, 9.5), V3(31, -9.5, -12)), 48
end)
-- 11. La lettre de remerciement à Rockstar
plan(L(10), function(t, k)
	P.lumiere("interieur"); chambre("PAPI"); fauteuil(); tele("GTA 6\n2026 ?")
	local m = P.poser("Papi", racine(PAPI, 180), P.geste(P.fusion(P.assis(), P.vie(t, 1, 0.5)), {"tient", 1}))
	P.panneau("Lettre", CFrame.new(PAPI + V3(0.4, CUISSE + 1.3, 1.9)) * CFrame.Angles(math.rad(-12), math.pi, 0), V3(2.0, 2.5, 0.05), "Chère Rockstar,\nMERCI\npour le report !\n♥ Papi", C(255, 252, 240), C(30, 40, 120), Enum.Font.Gotham)
	P.visage("Papi", P.cligne(t, 2) and "clos" or "clos_rire", "grand_sourire", "moustache")
	return P.devant("Papi", lerp(7.2, 6.2, doux(k)), 0.3, 0.1, -1.0), 40
end)
-- 12. Mercredi soir : toute la ville fait la queue devant le magasin de jeux
plan(L(11), function(t, k)
	P.lumiere("soir"); lampes(8, false)
	file_attente(t, false, nil)
	local a = doux(k)
	return P.vue(V3(lerp(34, 26, a), lerp(-15, -17, a), lerp(10, 8, a)), V3(lerp(10, 8, a), -19.5, -7)), 55
end)
-- 13. Les jeunes, pour acheter le jeu
plan(L(12), function(t, k)
	P.lumiere("soir")
	file_attente(t, false, nil)
	return P.vue(V3(lerp(-3.4, -2.6, doux(k)), -18.1, lerp(-3.2, -3.6, doux(k))), V3(7, -18.8, -6.0)), 40
end)
-- 14. Les vieux, pour dire au revoir
plan(L(13), function(t, k)
	P.lumiere("soir")
	file_attente(t, true, doux(k01(t, L(13) + 0.1, L(13) + 0.6)))
	return P.vue(V3(lerp(9.6, 9.2, doux(k)), -17.9, lerp(4.2, 3.4, doux(k))), V3(9.2, -18.9, -6)), 46
end)
-- 15. La voisine cache la console de sa mamie dans le congélateur
plan(L(14), function(t, k)
	P.lumiere("soir")
	local base = V3(30, RUE, -6)
	P.bloc("Congelo", CFrame.new(base + V3(0, 1.3, 0)), V3(4.4, 2.6, 2.4), C(240, 244, 248))
	P.bloc("CongeloCouvercle", CFrame.new(base + V3(0, 3.1, -1.5)) * CFrame.Angles(math.rad(70), 0, 0), V3(4.4, 2.4, 0.25), C(225, 232, 240))
	local descend = doux(k01(t, L(14) + 0.8, L(14) + 2.2))
	P.poser("Jeune2", racine(base + V3(0, 0, -2.6), 180), P.geste(P.vie(t, 2, 0.6), {"tient", 1}, {"main_tendue_g", 0.8}))
	P.bloc("Console", CFrame.new(V3(base.X, base.Y + 4.0 - 2.0 * descend, base.Z - 0.4)), V3(1.8, 0.45, 1.3), NOIR)
	P.visage("Jeune2", "mi_clos", "sourire")
	P.poser("Vieux2", racine(base + V3(-3.6, 0, -0.2), 150), P.vie(t, 6, 0.7))
	P.visage("Vieux2", "surpris", "o")
	return P.vue(base + V3(lerp(-0.6, -1, doux(k)), 4.6, lerp(11, 10, doux(k))), base + V3(-1, 2.6, 0)), 44
end)
-- 16. Le boulanger distribue des croissants « pour la route »
plan(L(15), function(t, k)
	P.lumiere("jour")
	local donne = doux(k01(t, L(15) + 0.4, L(15) + 1.2))
	local m = P.poser("Boulanger", racine(V3(-404.5, BOUL, 7.2), 180), P.geste(P.vie(t, 3, 0.6), {"main_tendue", donne}))
	local h = m.RightHand.Position
	P.bloc("Croissant", CFrame.new(h + V3(0, 0.1, 0.4)) * CFrame.Angles(0, 0, math.pi / 2), V3(0.6, 1.4, 1.4), C(222, 160, 70), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	P.visage("Boulanger", "clos_rire", "grand_sourire")
	P.poser("Vieux3", racine(V3(-403.5, BOUL, 11.2), 0), P.vie(t, 4, 0.6))
	P.visage("Vieux3", "papi", "sourire")
	P.poser("Vieux4", racine(V3(-401, BOUL, 13.5), -20), P.vie(t, 5, 0.6))
	P.visage("Vieux4", P.cligne(t, 4) and "clos" or "papi", "sourire")
	if t < L(15) + 2.3 then
		return P.vue(V3(lerp(-396.5, -397.5, doux(k)), -18.6, lerp(12, 11, doux(k))), V3(-404, -19.4, 9)), 46
	end
	return P.devant("Boulanger", lerp(5.2, 4.6, doux(k01(t, L(15) + 2.3, L(16)))), 1.2, 0.3, -0.4), 36
end)
-- 17. Le maire fait un discours
local function public(t)
	for i, x in ipairs(CHAISES) do
		local nom = (i <= 4) and ("Vieux" .. i) or ("Jeune" .. (i - 4))
		P.poser(nom, racine(V3(x, ASSISE - CUISSE, 312.6), 0), P.fusion(P.assis(), P.vie(t, i, 0.4)))
		P.visage(nom, (i <= 4) and "larmes" or "triste", "triste")
	end
end
plan(L(16), function(t, k)
	P.lumiere("soir")
	public(t)
	P.poser("Maire", racine(V3(-400, MAIRIE, 302.6), 180), P.vie(t, 7, 0.6))
	P.visage("Maire", "triste", "neutre")
	return P.vue(V3(-400, lerp(-15.5, -16.5, doux(k)), lerp(330, 326, doux(k))), V3(-400, -19, 304)), 55
end)
-- 18. « Merci pour tout, les anciens. »
plan(L(17), function(t, k)
	P.lumiere("soir")
	P.poser("Maire", racine(V3(-400, MAIRIE, 302.6), 180), P.geste(P.vie(t, 7, 0.6, "maire"), {"parle_d", 0.8}))
	P.parle("Maire", t, "larmes", "triste")
	return P.devant("Maire", lerp(5, 4.4, doux(k)), 0.8, 0.2, -0.3), 34
end)
-- 19. 23 h 59 (réveil), puis Léo prend la main de papi
local function chambre_nuit(reveil, t)
	P.lumiere("nuit_dedans"); chambre("PAPI", reveil); fauteuil(); tele("GTA 6\nDANS 1 MIN", C(20, 20, 30))
end
local function papi_main(t, ouvert, visage)
	local a = P.fusion(P.assis(), P.vie(t, 1, 0.4, "papi"))
	a.LeftShoulder = {20, 0, -15}; a.LeftElbow = {30, 0, 0}
	P.poser("Papi", racine(PAPI, 180), a)
	P.poser("Leo", racine(sol(4.2, 1.2), 90), P.geste(P.vie(t, 2, 0.4), {"main_tendue", 1}))
end
plan(L(18), function(t, k)
	chambre_nuit("23:59", t)
	papi_main(t)
	P.visage("Papi", "papi", "sourire", "moustache"); P.visage("Leo", "triste", "triste")
	if t < L(18) + 1.45 then
		return P.vue(O + V3(12.6, 3.7, lerp(-10.2, -10.8, doux(k01(t, L(18), L(18) + 1.45)))), O + V3(12.6, 3.2, -13.2)), 40
	end
	return P.vue(PAPI + V3(lerp(2.0, 1.7, doux(k)), CUISSE + 2.6, lerp(9.2, 8.4, doux(k))), PAPI + V3(1.6, CUISSE + 1.0, 0.8)), 50
end)
-- 20. « Prends soin de ma sauvegarde. »
plan(L(19), function(t, k)
	chambre_nuit("23:59", t)
	papi_main(t)
	P.parle("Papi", t, "papi", "sourire", "moustache"); P.visage("Leo", "larmes", "triste")
	return P.devant("Papi", lerp(4.8, 4.3, doux(k)), 1.0, 0.25, -0.2), 32
end)
-- 21. Minuit (réveil)
plan(L(20), function(t, k)
	chambre_nuit("00:00", t)
	return P.vue(O + V3(12.6, 3.7, lerp(-8.8, -9.6, doux(k))), O + V3(12.6, 3.2, -13.2)), 40
end)
-- 22. Les lumières de la rue s'éteignent une par une
plan(L(21) - 0.3, function(t, k)
	P.lumiere("nuit")
	local n = 8 - math.floor(k01(t, L(21) + 0.4, L(22) - 0.2) * 8.99)
	lampes(n, true)
	return P.vue(V3(lerp(68, 60, doux(k)), -8, 6), V3(-20, -16, 0)), 55
end)
-- 23. Léo ferme les yeux
plan(L(22), function(t, k)
	chambre_nuit("00:00", t)
	papi_main(t)
	P.visage("Papi", "clos", "neutre", "moustache"); P.visage("Leo", "clos", "triste")
	return P.devant("Leo", lerp(4.4, 3.9, doux(k)), -1.4, 0.2, -0.2), 33
end)
-- 24. « Bon. Il est où, mon café ? » (la lumière revient)
plan(L(23), function(t, k)
	P.lumiere("interieur"); chambre("PAPI", "00:01"); fauteuil(); tele("GTA 6\nDISPONIBLE", C(250, 60, 140))
	local a = P.fusion(P.assis(), P.vie(t, 1, 0.6, "papi"))
	P.poser("Papi", racine(PAPI, 180), P.geste(a, {"parle_d", 0.8}))
	P.parle("Papi", t, "mi_clos", "neutre", "moustache")
	return P.devant("Papi", lerp(4.9, 4.3, doux(k)), -1.2, 0.3, -0.2), 34
end)
-- 25. Papi est toujours là ; Léo n'en revient pas ; papi hausse les épaules
plan(L(24), function(t, k)
	P.lumiere("interieur"); chambre("PAPI", "00:01"); fauteuil(); tele("GTA 6\nDISPONIBLE", C(250, 60, 140)); pc("GTA 6 (PC)\n…")
	local hausse = doux(k01(t, L(24) + 1.3, L(24) + 1.7)) * (1 - doux(k01(t, L(24) + 2.3, L(24) + 2.6)))
	P.poser("Papi", racine(PAPI, 180), P.geste(P.fusion(P.assis(), P.vie(t, 1, 0.6)), {"hausse", hausse}))
	P.visage("Papi", "mi_clos", "sourire", "moustache")
	P.poser("Leo", racine(sol(3.6, 1.6), 120), P.vie(t, 2, 0.6))
	P.visage("Leo", "surpris", "o")
	return P.vue(PAPI + V3(lerp(2.4, 2.1, doux(k)), CUISSE + 2.5, lerp(10, 9.2, doux(k))), PAPI + V3(2.2, CUISSE + 1.6, 0.8)), 48
end)
-- 26. « Moi, je joue sur PC. » (il montre son ordinateur)
plan(L(25), function(t, k)
	P.lumiere("interieur"); chambre("PAPI", "00:01"); fauteuil(); pc("GTA 6 (PC)\n…")
	local montre = doux(k01(t, L(25) + 0.2, L(25) + 0.6))
	local a = P.fusion(P.assis(), P.vie(t, 1, 0.6, "papi"))
	a.Neck = {a.Neck[1], a.Neck[2] - 10 * montre, a.Neck[3]}
	P.poser("Papi", racine(PAPI, 180), P.geste(a, {"montre_cote", montre}))
	P.parle("Papi", t, "mi_clos", "sourire", "moustache")
	return P.devant("Papi", lerp(5.6, 5.0, doux(k)), 1.6, 0.3, -0.3), 38
end)
-- 27. « Et sur PC, GTA 6 n'est toujours pas sorti. »
plan(L(26), function(t, k)
	P.lumiere("interieur"); chambre("PAPI", "00:01"); fauteuil(); pc(t > L(26) + 0.9 and "GTA 6 (PC)\nPAS ENCORE SORTI" or "GTA 6 (PC)\n…")
	P.poser("Papi", racine(PAPI, 180), P.fusion(P.assis(), P.vie(t, 1, 0.5)))
	P.visage("Papi", "clos_rire", "grand_sourire", "moustache")
	return P.vue(O + V3(lerp(-7.6, -8.3, doux(k)), 4.3, lerp(1.6, 1.5, doux(k))), O + V3(-11.45, 4.1, 1.4)), 45
end)
-- 28. « Tu l'attends sur quoi, toi ? » (Léo, face caméra)
plan(L(27) - 0.3, function(t, k)
	P.lumiere("interieur"); chambre("PAPI", "00:01"); fauteuil()
	P.poser("Papi", racine(PAPI, 180), P.fusion(P.assis(), P.vie(t, 1, 0.5)))
	P.visage("Papi", "papi", "sourire", "moustache")
	P.poser("Leo", racine(sol(3.6, 2.2), 180), P.geste(P.vie(t, 2, 0.6), {"hausse", doux(k01(t, L(27), L(27) + 0.4))}))
	P.visage("Leo", P.cligne(t, 3) and "clos" or "peter", "sourire")
	return P.devant("Leo", lerp(5.2, 4.4, doux(k)), 0.3, 0.2, -0.3), 36
end)

-- ---------------------------------------------------------------- moteur
function E.etat(t)
	local choisi, fin = PL[1], E.DUREE
	for i, p in ipairs(PL) do
		if t >= p[1] then choisi = p; fin = PL[i + 1] and PL[i + 1][1] or E.DUREE end
	end
	P.debutImage()
	local cf, fov = choisi[2](t, k01(t, choisi[1], fin))
	P.finImage(); P.finProps()
	Kit.camera(cf, fov)
	return false
end
E.PLANS = PL

return E
