-- Épisode 2 : « Dans cette ville, tu as 10 000 mots pour toute ta vie » (63 s, 28 plans).
-- Le compteur de mots flotte au-dessus des têtes (P.compteur). Temps : episodes/02-dix-mille-mots/lignes.json.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.Ep02Donnees)
P.donnees(D)
local k01, doux, lerp, racine = P.k01, P.doux, P.lerp, P.racine
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")

local E = {DUREE = D.duree}
local function T(i) return P.debut(i) end

local RUE, BOUL, MAIRIE = -23, -22.95, -23.75
local O = V3(800, -20, 0)
local CHAISES = {-411, -407.5, -404, -396, -392.5, -389}
local function sol(x, z, depuis)
	local rp = RaycastParams.new(); rp.FilterDescendantsInstances = {P.Ac, workspace:FindFirstChild("Accessoires")}; rp.FilterType = Enum.RaycastFilterType.Exclude
	local r = workspace:Raycast(V3(x, depuis or -10, z), V3(0, -30, 0), rp)
	return r and r.Position.Y or -22
end
local ASSISE = sol(-411, 312.3)
local CUISSE = 1.48
local CLASSE_SOL = sol(407, -22, -12)
local ASSIS_Y = -19.31
local PLACES = {{393, -7.6}, {419, -7.6}, {393, 7.4}, {419, 7.4}, {393, 22.4}, {407, 22.4}}
local LEO_CHAISE = V3(407, ASSIS_Y, 9.9)
local ROUGE, ORANGE = C(230, 40, 50), C(240, 140, 30)

local function classe_lumiere() P.lumiere("interieur"); L.ExposureCompensation = -0.45 end
local function chambre(texte)
	local ch = workspace.Chambre
	ch.PanneauPeter.SurfaceGui.TextLabel.Text = texte
	for _, n in ipairs({"SolPeter", "Scotch"}) do
		local p = ch:FindFirstChild(n)
		if p then p.Transparency = 1; for _, g in ipairs(p:GetDescendants()) do if g:IsA("SurfaceGui") then g.Enabled = false end end end
	end
	local pr = ch:FindFirstChild("PanneauRose")
	if pr then pr.SurfaceGui.Enabled = (texte == "ROSE") end
end

-- notes de musique qui montent autour de la tête de Rose
local function notes(t, nom)
	local tete = Kit.tete(P.Ac[nom]).Position
	for i = 1, 4 do
		local ph = (t * 0.6 + i * 0.25) % 1
		local p = P.panneau("Note" .. i, CFrame.lookAt(tete + V3(math.sin(i * 2.1) * 1.6, 0.6 + ph * 2.6, 0.4), tete + V3(0, 1, 6)) * CFrame.Angles(0, math.pi, 0),
			V3(0.9, 0.9, 0.05), (i % 2 == 0) and "♪" or "♫", C(255, 255, 255), C(255, 80, 150))
		p.Transparency = 1
	end
end
local function pluie(centre, t)
	for i = 1, 70 do
		local x = centre.X + ((i * 37) % 23) - 11.5
		local z = centre.Z + ((i * 53) % 17) - 8.5
		local y = centre.Y + 12 - ((t * 26 + i * 3.7) % 13)
		local p = P.bloc("Goutte" .. i, CFrame.new(V3(x, y, z)), V3(0.06, 0.9, 0.06), C(170, 200, 255), Enum.Material.Neon)
		p.Transparency = 0.35
	end
end
local function chante(nom, t, compteur, coul)
	P.visage(nom, "clos_rire", (math.floor(t * 4) % 2 == 0) and "ouverte" or "o")
	notes(t, nom)
	if compteur then P.compteur(nom, compteur, coul) end
end
local function pancarte(nom, m, texte)
	local a, b = m.RightHand.Position, m.LeftHand.Position
	local r = P.racineDe(m.Name)
	P.panneau(nom, CFrame.lookAt((a + b) / 2 + V3(0, 0.9, 0), (a + b) / 2 + V3(0, 0.9, 0) - r.LookVector) , V3(2.6, 1.5, 0.1), texte, C(255, 255, 255), C(20, 20, 24))
end
local DEUX_MAINS = {RightShoulder = {70, 0, 12}, RightElbow = {30, 0, 0}, LeftShoulder = {70, 0, -12}, LeftElbow = {30, 0, 0}}

-- élèves assis (classe), tournés vers le tableau ; `vers` : point regardé
local function eleves(t, visage, bouche, montrent)
	for i, p in ipairs(PLACES) do
		local nom = "Jeune" .. i
		local a = P.fusion(P.assis(), P.vie(t, i, 0.4))
		if montrent and i <= 3 then a = P.geste(a, {"montre", 1}) end
		P.poser(nom, racine(V3(p[1], ASSIS_Y, p[2] + 2.5), 0), a)
		P.visage(nom, visage or "peter", bouche or "neutre")
	end
end

local PL = {}
local function plan(debut, fn) PL[#PL + 1] = {debut, fn} end

-- 1. Une rue où chacun a son compteur au-dessus de la tête
plan(0, function(t, k)
	P.lumiere("jour")
	local gens = {{"Jeune1", 6, 1, "8 412"}, {"Vieux1", 11, -2, "37"}, {"Jeune3", 16, 3, "9 960"}, {"Vieux3", 21, -1, "512"}, {"Jeune4", 26, 2, "6 003"}}
	for i, g in ipairs(gens) do
		local dir = (i % 2 == 0) and 1 or -1
		P.poser(g[1], racine(V3(g[2] + dir * t * 1.2, RUE, g[3]), dir > 0 and -90 or 90), P.marche(t + i, 22))
		P.visage(g[1], P.cligne(t, i) and "clos" or (g[1]:sub(1, 5) == "Vieux" and "papi" or "peter"), "sourire")
		P.compteur(g[1], g[4], (tonumber((g[4]:gsub(" ", ""))) < 100) and ROUGE or nil)
	end
	local a = doux(k)
	return P.vue(V3(lerp(16, 16, a), lerp(-13, -16, a), lerp(26, 18, a)), V3(16, lerp(-17, -17.5, a), 0)), 55
end)
-- 2. Le vieux dit son dernier mot : 1 → 0
plan(T(2), function(t, k)
	P.lumiere("jour")
	local fini = t > T(2) + 1.1
	P.poser("Vieux1", racine(V3(14, RUE, 2), 180), P.vie(t, 1, 0.6))
	P.visage("Vieux1", fini and "surpris" or "papi", fini and "o" or ((t > T(2) + 0.6) and "mi" or "sourire"))
	P.compteur("Vieux1", fini and "0" or "1", ROUGE)
	return P.devant("Vieux1", lerp(6, 5.2, doux(k)), 0.4, 0.8, 0.2), 40
end)
-- 3. Léo et son compteur : la caméra monte du visage au chiffre
plan(T(3), function(t, k)
	P.lumiere("jour")
	P.poser("Leo", racine(V3(8, RUE, 4), 180), P.vie(t, 2, 0.6))
	P.visage("Leo", P.cligne(t, 2) and "clos" or "peter", "neutre")
	P.compteur("Leo", "9 994")
	local a = doux(k)
	return P.devant("Leo", 5.6, 0.3, lerp(-0.2, 1.2, a), lerp(-0.4, 1.7, a)), 42
end)
-- 4. Le boulanger dit bonjour : moins un
plan(T(4), function(t, k)
	P.lumiere("jour")
	local moins = t > T(4) + 1.3
	P.poser("Boulanger", racine(V3(-404.5, BOUL, 7.2), 180), P.geste(P.vie(t, 3, 0.6), {"salut", doux(k01(t, T(4), T(4) + 0.4))}))
	P.visage("Boulanger", "clos_rire", (t < T(4) + 1.1) and "ouverte" or "grand_sourire")
	P.compteur("Boulanger", moins and "4 210" or "4 211", moins and ROUGE or nil)
	return P.devant("Boulanger", lerp(7, 6, doux(k)), 1.2, 0.8, 0.4), 42
end)
-- 5. Le prof de maths, à zéro, fait cours avec des pancartes
plan(T(5), function(t, k)
	classe_lumiere()
	eleves(t, "mi_clos", "neutre")
	local m = P.poser("Prof", racine(V3(407, CLASSE_SOL, -22), 180), P.fusion(P.vie(t, 4, 0.5), DEUX_MAINS))
	P.visage("Prof", "mi_clos", "neutre")
	pancarte("PancarteProf", m, (t < T(5) + 1.8) and "OUVREZ VOS LIVRES" or "PAGE 42.\nEN SILENCE.")
	P.compteur("Prof", "0", ROUGE)
	return P.vue(V3(407, lerp(-14.5, -15.5, doux(k)), lerp(2, -6, doux(k))), V3(407, -16.6, -22)), 45
end)
-- 6. Les couples se disputent par écrit
plan(T(6), function(t, k)
	P.lumiere("jour")
	local a = P.poser("Jeune3", racine(V3(18.8, RUE, 12.5), -90), P.fusion(P.vie(t, 5, 0.5), DEUX_MAINS))
	local b = P.poser("Jeune7", racine(V3(22.2, RUE, 12.5), 90), P.fusion(P.vie(t, 6, 0.5), DEUX_MAINS))
	P.visage("Jeune3", "leo_colere", "colere_mi"); P.visage("Jeune7", "mi_clos", "neutre")
	pancarte("PancarteA", a, "T'ÉTAIS OÙ ?!")
	pancarte("PancarteB", b, (t < T(6) + 1.2) and "AU BOULOT." or "…")
	P.compteur("Jeune3", "2 104"); P.compteur("Jeune7", "1 870")
	return P.vue(V3(20.5, lerp(-18.6, -18.9, doux(k)), lerp(21, 19.5, doux(k))), V3(20.5, -18.6, 12.5)), 44
end)
-- 7. « Moi, c'est Léo. Je ne parle presque jamais. »
local function leo_classe(t, extra, visage, bouche)
	P.poser("Leo", racine(LEO_CHAISE, 0), P.fusion(P.assis(), P.vie(t, 2, 0.5), extra or {}))
	P.visage("Leo", visage or "peter", bouche or "neutre")
	P.compteur("Leo", "9 990")
end
plan(T(7), function(t, k)
	classe_lumiere()
	eleves(t, "clos_rire", "ouverte")
	leo_classe(t)
	return P.vue(V3(lerp(410.5, 409.5, doux(k)), -16.6, lerp(3.4, 4.2, doux(k))), V3(407, -17.4, 10)), 44
end)
-- 8. « Pas parce que je suis timide. » (il hausse les épaules)
plan(T(8), function(t, k)
	classe_lumiere()
	eleves(t, "clos_rire", "ouverte")
	leo_classe(t, P.geste({}, {"hausse", doux(k01(t, T(8) + 0.2, T(8) + 0.6))}), "mi_clos", "neutre")
	return P.vue(V3(408.2, -17.2, 5.6), V3(407, -17.4, 10)), 36
end)
-- 9. On peut donner ses mots : l'enveloppe « 20 mots »
plan(T(9), function(t, k)
	P.lumiere("interieur"); chambre("LÉO")
	local m = P.poser("Leo", racine(O + V3(-4, 0, 4), 180), P.geste(P.vie(t, 2, 0.5), {"tient", 1}))
	local h = m.RightHand.Position
	P.panneau("Enveloppe", CFrame.new(h + V3(0, 0.5, 0.4)) * CFrame.Angles(0, math.pi, 0), V3(1.6, 1.0, 0.05), "20 MOTS", C(250, 246, 235), C(200, 40, 70))
	P.visage("Leo", "peter", "sourire")
	P.compteur("Leo", (t < T(9) + 1.2) and "9 990" or "9 970")
	return P.devant("Leo", lerp(5.8, 5, doux(k)), 0.6, 0.6, 0.2), 40
end)
-- 10. Chaque dimanche, il glisse l'enveloppe sous la porte de Rose
plan(T(10), function(t, k)
	P.lumiere("soir")
	P.poser("Leo", racine(V3(0.6, RUE, -8.6), 0), P.vie(t, 2, 0.5))
	P.visage("Leo", "peter", "sourire")
	local g = doux(k01(t, T(10) + 1.2, T(10) + 2.8))
	P.panneau("Enveloppe", CFrame.new(V3(0.4, RUE + 0.05, lerp(-9.6, -12.2, g))) * CFrame.Angles(-math.pi / 2, 0, 0), V3(1.6, 1.0, 0.05), "20 MOTS", C(250, 246, 235), C(200, 40, 70))
	P.panneau("PlaqueRose", CFrame.new(V3(3.2, -19, -11.75)) * CFrame.Angles(0, math.pi, 0), V3(1.8, 0.8, 0.1), "ROSE", C(255, 240, 245), C(220, 50, 110))
	P.compteur("Leo", "9 950")
	return P.vue(V3(lerp(7, 6, doux(k)), -18.3, lerp(-3, -4, doux(k))), V3(1.2, -20.2, -10.6)), 46
end)
-- 11. Rose chante, tout le temps
plan(T(11), function(t, k)
	P.lumiere("jour")
	P.poser("Rose", racine(V3(10, RUE, 2), 180), P.geste(P.vie(t, 3, 0.8), {"deux_mains", 0.6}))
	chante("Rose", t, "640", ORANGE)
	return P.devant("Rose", lerp(6, 5, doux(k)), 0.5, 0.6, 0.3), 40
end)
-- 12. À la cantine, en classe… sous la pluie
plan(T(12), function(t, k)
	classe_lumiere()
	eleves(t, "mi_clos", "neutre")
	P.poser("Rose", racine(V3(407, CLASSE_SOL, -2), 180), P.geste(P.vie(t, 3, 0.8), {"deux_mains", 0.6}))
	chante("Rose", t, "590", ORANGE)
	return P.vue(V3(407, -15.8, lerp(9, 7, doux(k))), V3(407, -17, -2)), 46
end)
plan(T(12) + 1.75, function(t, k)
	P.lumiere("soir")
	P.poser("Rose", racine(V3(10, RUE, 2), 180), P.geste(P.vie(t, 3, 0.8), {"bras_leves", 0.5}))
	chante("Rose", t, "560", ORANGE)
	pluie(V3(10, RUE, 3), t)
	return P.devant("Rose", lerp(7, 6.2, doux(k)), -0.6, 1.2, 0.3), 46
end)
-- 13. À douze ans : moins de mille mots
plan(T(13), function(t, k)
	P.lumiere("jour")
	P.poser("Rose", racine(V3(10, RUE, 2), 180), P.vie(t, 3, 0.6))
	P.visage("Rose", "rose", "sourire")
	P.compteur("Rose", "998", ORANGE)
	local a = doux(k)
	return P.devant("Rose", lerp(4.6, 4.2, a), 0.2, lerp(0.4, 1.0, a), lerp(0, 1.2, a)), 38
end)
-- 14. Elle n'a jamais su d'où venaient les enveloppes (sa chambre)
plan(T(14), function(t, k)
	P.lumiere("interieur"); chambre("ROSE")
	local m = P.poser("Rose", racine(O + V3(-10, 0, 6), -90), P.geste(P.vie(t, 3, 0.5), {"tient", 1}))
	local h = m.RightHand.Position
	P.panneau("Enveloppe", CFrame.lookAt(h + V3(0.5, 0.5, 0), h + V3(5, 0.5, 0)), V3(1.6, 1.0, 0.05), "20 MOTS", C(250, 246, 235), C(200, 40, 70))
	P.visage("Rose", "rose_cote", "o")
	P.compteur("Rose", "1 020")
	return P.vue(O + V3(lerp(-4.4, -5, doux(k)), 4.6, lerp(7.4, 6.8, doux(k))), O + V3(-10, 4.0, 6)), 44
end)
-- 15. Au collège, « le muet » : la classe se moque
plan(T(15), function(t, k)
	classe_lumiere()
	eleves(t, "clos_rire", "grand_sourire", true)
	leo_classe(t, {}, "mi_clos", "neutre")
	P.compteur("Leo", "2 310")
	return P.vue(V3(lerp(400, 401.5, doux(k)), -15.5, lerp(16, 14.5, doux(k))), V3(405, -17.6, 8)), 52
end)
-- 16. À 17 ans : moins de cent
plan(T(16), function(t, k)
	P.lumiere("soir")
	P.poser("Leo", racine(V3(8, RUE, 4), 180), P.vie(t, 2, 0.5))
	P.visage("Leo", "triste", "neutre")
	P.compteur("Leo", "99", ROUGE)
	local a = doux(k)
	return P.devant("Leo", lerp(5, 4.4, a), -0.3, lerp(0.2, 1.0, a), lerp(-0.2, 1.2, a)), 40
end)
-- 17. Sa mère pleure à chaque « bonsoir »
plan(T(17), function(t, k)
	P.lumiere("interieur"); chambre("LÉO")
	local dit = t > T(17) + 1.0
	P.poser("Leo", racine(O + V3(-2, 0, 6), -90), P.vie(t, 2, 0.4))
	P.visage("Leo", "peter", (t > T(17) + 0.8 and t < T(17) + 1.2) and "mi" or "sourire")
	P.compteur("Leo", dit and "97" or "98", ROUGE)
	P.poser("Mere", racine(O + V3(2.2, 0, 6), 90), P.vie(t, 5, 0.6))
	P.visage("Mere", dit and "larmes" or "rose", dit and "triste" or "sourire")
	return P.epaule("Leo", Kit.tete(P.Ac.Mere).Position, 3.2, -1.3, 0.5), 40
end)
-- 18. Six ans plus tard, elle chantait encore
plan(T(18), function(t, k)
	P.lumiere("jour")
	P.poser("Rose", racine(V3(14, RUE, 3), lerp(150, 200, doux(k))), P.geste(P.vie(t, 3, 0.8), {"deux_mains", 0.6}))
	chante("Rose", t, "612", ORANGE)
	return P.devant("Rose", 6.5, -1, 1, 0.3), 44
end)
-- 19. La fête de la ville : Rose chante devant tout le monde
local function public(t)
	for i, x in ipairs(CHAISES) do
		local nom = (i <= 4) and ("Vieux" .. i) or ("Jeune" .. (i - 4))
		P.poser(nom, racine(V3(x, ASSISE - CUISSE, 312.6), 0), P.fusion(P.assis(), P.vie(t, i, 0.4)))
		P.visage(nom, "clos_rire", "sourire")
	end
	for i = 3, 6 do
		P.poser("Jeune" .. i, racine(V3(-412 + i * 4, MAIRIE, 321), 0), P.vie(t, i + 4, 0.6))
		P.visage("Jeune" .. i, "clos_rire", "sourire")
	end
end
local SCENE = V3(-400, MAIRIE, 307.4)
plan(T(19), function(t, k)
	P.lumiere("soir")
	public(t)
	P.poser("Rose", racine(SCENE, 180), P.geste(P.vie(t, 3, 0.8), {"deux_mains", 0.7}))
	chante("Rose", t)
	return P.vue(V3(-400, lerp(-13, -15, doux(k)), lerp(338, 330, doux(k))), V3(-400, -18.5, 307)), 52
end)
-- 20. Léo, au fond ; son compteur ?
local LEO_FOND = V3(-401, MAIRIE, 327)
plan(T(20), function(t, k)
	P.lumiere("soir")
	public(t)
	P.poser("Rose", racine(SCENE, 180), P.geste(P.vie(t, 3, 0.8), {"deux_mains", 0.7}))
	chante("Rose", t)
	P.poser("Leo", racine(LEO_FOND, 0), P.vie(t, 2, 0.4))
	P.visage("Leo", "peter", "sourire")
	P.compteur("Leo", "3", ROUGE)
	local a = doux(k)
	return P.devant("Leo", lerp(6.5, 5.5, a), 0.6, lerp(0, 0.6, a), lerp(-0.2, 0.3, a)), 42
end)
-- 21. « Trois. »
plan(T(21) - 0.15, function(t, k)
	P.lumiere("soir")
	P.poser("Leo", racine(LEO_FOND, 0), P.vie(t, 2, 0.3))
	P.visage("Leo", "peter", "neutre")
	P.compteur("Leo", "3", ROUGE)
	return P.devant("Leo", lerp(4.2, 3.6, doux(k)), 0, 1.6, 1.9), 34
end)
-- 22. Rose descend de la scène et vient droit sur lui
plan(T(22), function(t, k)
	P.lumiere("soir")
	public(t)
	local a = doux(k01(t, T(22) + 0.2, T(23) - 0.1))
	local pos = SCENE:Lerp(LEO_FOND + V3(0.2, 0, -2.6), a)
	P.poser("Rose", racine(pos, 180), P.marche(t, 26 * (1 - a * 0.8)))
	P.visage("Rose", "rose", "sourire")
	P.poser("Leo", racine(LEO_FOND, 0), P.vie(t, 2, 0.3))
	P.visage("Leo", "surpris", "neutre")
	P.compteur("Leo", "3", ROUGE)
	return P.epaule("Leo", Kit.tete(P.Ac.Rose).Position, 3.4, 1.4, 0.6), 44
end)
-- 23. « C'était toi, les enveloppes ? »
local ROSE_FACE = LEO_FOND + V3(0.2, 0, -2.6)
plan(T(23), function(t, k)
	P.lumiere("soir")
	public(t)
	P.poser("Rose", racine(ROSE_FACE, 180), P.vie(t, 3, 0.5, "rose"))
	P.parle("Rose", t, "rose", "sourire")
	P.poser("Leo", racine(LEO_FOND, 0), P.vie(t, 2, 0.3))
	P.compteur("Rose", "57")
	return P.epaule("Leo", Kit.tete(P.Ac.Rose).Position, lerp(3, 2.6, doux(k)), 1.1, 0.4), 38
end)
-- 24. Il lui restait trois mots
plan(T(24), function(t, k)
	P.lumiere("soir")
	P.poser("Rose", racine(ROSE_FACE, 180), P.vie(t, 3, 0.4))
	P.poser("Leo", racine(LEO_FOND, 0), P.vie(t, 2, 0.3))
	P.visage("Leo", "peter", "neutre"); P.visage("Rose", "rose", "sourire")
	P.compteur("Leo", "3", ROUGE)
	return P.epaule("Rose", Kit.tete(P.Ac.Leo).Position, lerp(3, 2.6, doux(k)), -1.1, 0.5), 36
end)
-- 25. « Je les ai dits. » : 3, 2, 1, 0
plan(T(25), function(t, k)
	P.lumiere("soir")
	P.poser("Rose", racine(ROSE_FACE, 180), P.vie(t, 3, 0.4))
	P.poser("Leo", racine(LEO_FOND, 0), P.vie(t, 2, 0.3))
	local n = 3 - math.floor(k01(t, T(25) + 0.1, T(25) + 1.2) * 3.99)
	P.visage("Leo", "peter", (n < 3 and n > 0) and ((math.floor(t * 6) % 2 == 0) and "mi" or "o") or "sourire")
	P.visage("Rose", "rose", "sourire")
	P.compteur("Leo", tostring(math.max(0, n)), ROUGE)
	return P.devant("Leo", lerp(4.4, 3.9, doux(k)), 0.8, 0.9, 0.6), 36
end)
-- 26. Toi, tu aurais dit quoi ? (les deux, de profil)
plan(T(26) - 0.3, function(t, k)
	P.lumiere("soir")
	public(t)
	P.poser("Rose", racine(ROSE_FACE, 180), P.vie(t, 3, 0.4))
	P.poser("Leo", racine(LEO_FOND, 0), P.vie(t, 2, 0.3))
	P.visage("Leo", "peter", "sourire"); P.visage("Rose", "larmes", "grand_sourire")
	P.compteur("Leo", "0", ROUGE)
	return P.vue(V3(lerp(-394.5, -395.5, doux(k)), -18.6, 325.7), V3(-400.9, -18.9, 325.7)), 42
end)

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
