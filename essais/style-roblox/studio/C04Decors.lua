-- « Dans mon monde… » épisode 4 (Le Mentaliste, partie 1, adaptation de cyro7223, 26/11/2026) : les décors, à x = 6400.
-- Salon du héros (fauteuil, thé, télé) ; bureau des enquêtes (open space, canapé en cuir marron, tableau au smiley,
-- écran de la rousse) ; bureau de la victime (scène de crime : tasse et tache, tiroir vide, smiley rouge au mur) ;
-- salle d'interrogatoire ; rue de nuit devant l'immeuble de la victime (voitures de police, voiture bleu ciel).
-- Les pièces s'ouvrent vers +Z (pas de mur côté +Z) pour laisser passer les caméras.
local V3, C = Vector3.new, Color3.fromRGB
local M = {}
M.SALON = V3(6400, 0, 0)
M.BUREAU = V3(6500, 0, 0)
M.CRIME = V3(6600, 0, 0)
M.INTERRO = V3(6700, 0, 0)
M.RUE = V3(6600, 0, 60)          -- milieu de la chaussée devant l'immeuble (façade côté -Z, à z = 48)
M.ROUGE = C(165, 14, 14)

local dossier
local function bloc(nom, cf, taille, couleur, mat, forme, parent)
	local p = Instance.new("Part"); p.Name = nom; p.Anchored = true; p.CanCollide = false
	if forme then p.Shape = forme end
	p.Size = taille; p.CFrame = cf; p.Color = couleur; p.Material = mat or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent or dossier
	return p
end
local function lumiere(p, couleur, portee, force, typ)
	local l = Instance.new(typ or "PointLight"); l.Color = couleur; l.Range = portee or 16; l.Brightness = force or 1.5; l.Shadows = false; l.Parent = p
	return l
end
local function texte(p, face, txt, fond, encre, police)
	local g = Instance.new("SurfaceGui"); g.Face = face or Enum.NormalId.Front; g.LightInfluence = 0.2
	g.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud; g.PixelsPerStud = 60; g.Parent = p
	local t = Instance.new("TextLabel"); t.Size = UDim2.fromScale(1, 1); t.BackgroundColor3 = fond or C(255, 255, 255)
	t.BackgroundTransparency = fond and 0 or 1; t.TextScaled = true; t.Font = police or Enum.Font.GothamBold
	t.TextColor3 = encre or C(20, 20, 24); t.Text = txt; t.Parent = g
end
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end
--- smiley peint (cercle, deux yeux, sourire, coulures) ; cf = centre, regard vers cf.LookVector (le dessin est sur le
--- plan perpendiculaire) ; r = rayon
function M.smiley(nom, cf, r, parent, couleur)
	couleur = couleur or M.ROUGE
	local w = r * 0.16
	local n = 22
	for i = 1, n do
		local a = i / n * math.pi * 2
		bloc(nom .. "C" .. i, cf * CFrame.new(math.cos(a) * r, math.sin(a) * r, 0) * CFrame.Angles(0, 0, a + math.pi / 2), V3(2 * math.pi * r / n * 1.15, w, 0.06), couleur, nil, nil, parent)
	end
	for _, s in ipairs({-1, 1}) do bloc(nom .. "O" .. s, cf * CFrame.new(s * r * 0.36, r * 0.25, 0), V3(w * 1.1, r * 0.36, 0.06), couleur, nil, nil, parent) end
	for i = 0, 8 do
		local a = math.rad(205 + i * 16.25)
		bloc(nom .. "B" .. i, cf * CFrame.new(math.cos(a) * r * 0.58, math.sin(a) * r * 0.58 - r * 0.02, 0) * CFrame.Angles(0, 0, a + math.pi / 2), V3(r * 0.2, w, 0.06), couleur, nil, nil, parent)
	end
	for i = 1, 5 do
		local x = (rnd(i, 1) - 0.5) * r * 1.3
		local l = r * (0.3 + rnd(i, 2) * 0.9)
		local y0 = -math.sqrt(math.max(0, r * r - x * x))
		bloc(nom .. "D" .. i, cf * CFrame.new(x, y0 - l / 2, 0), V3(w * 0.55, l, 0.05), couleur, nil, nil, parent)
	end
end
local function murs(c, lx, lz, h, couleur, mat, sansAvant)
	bloc("MurFond", CFrame.new(c + V3(0, h / 2, -lz / 2)), V3(lx, h, 0.6), couleur, mat)
	bloc("MurG", CFrame.new(c + V3(-lx / 2, h / 2, 0)), V3(0.6, h, lz), couleur, mat)
	bloc("MurD", CFrame.new(c + V3(lx / 2, h / 2, 0)), V3(0.6, h, lz), couleur, mat)
	bloc("Plafond", CFrame.new(c + V3(0, h + 0.25, 0)), V3(lx, 0.5, lz), C(230, 228, 222))
end
local function bureau(nom, p, lacet, ecran)
	local cf = CFrame.new(p) * CFrame.Angles(0, math.rad(lacet), 0)
	bloc(nom .. "Plateau", cf * CFrame.new(0, 2.4, 0), V3(5, 0.25, 2.6), C(120, 86, 58), Enum.Material.Wood)
	for _, d in ipairs({{-2.2, -1.1}, {2.2, -1.1}, {-2.2, 1.1}, {2.2, 1.1}}) do bloc(nom .. "Pied", cf * CFrame.new(d[1], 1.15, d[2]), V3(0.25, 2.3, 0.25), C(60, 60, 64), Enum.Material.Metal) end
	if ecran ~= false then
		bloc(nom .. "Ecran", cf * CFrame.new(0, 3.5, -0.8), V3(2.2, 1.4, 0.15), C(30, 30, 34))
		local e = bloc(nom .. "Dalle", cf * CFrame.new(0, 3.5, -0.71), V3(2.0, 1.2, 0.04), C(70, 130, 200), Enum.Material.Neon)
		e.Transparency = 0.25
		bloc(nom .. "PiedEcran", cf * CFrame.new(0, 2.75, -0.85), V3(0.3, 0.5, 0.3), C(30, 30, 34))
		bloc(nom .. "Clavier", cf * CFrame.new(0, 2.56, 0.2), V3(1.6, 0.08, 0.5), C(40, 40, 44))
	end
	bloc(nom .. "Chaise", cf * CFrame.new(0, 1.6, 1.9), V3(1.8, 0.3, 1.8), C(40, 40, 46))
	bloc(nom .. "Dossier", cf * CFrame.new(0, 2.8, 2.7), V3(1.8, 2.2, 0.3), C(40, 40, 46))
	return cf
end
local function canape(nom, cf, couleur)
	couleur = couleur or C(110, 62, 36)
	bloc(nom .. "Assise", cf * CFrame.new(0, 1.3, 0), V3(7, 1.2, 3), couleur, Enum.Material.Leather)
	bloc(nom .. "Dos", cf * CFrame.new(0, 2.6, 1.2), V3(7, 2.4, 0.8), couleur, Enum.Material.Leather)
	for _, s in ipairs({-1, 1}) do bloc(nom .. "Accoudoir" .. s, cf * CFrame.new(s * 3.3, 2.0, 0), V3(0.8, 1.6, 3), couleur, Enum.Material.Leather) end
	for i = -1, 1 do bloc(nom .. "Coussin" .. i, cf * CFrame.new(i * 2.1, 2.0, -0.1), V3(2.0, 0.3, 2.6), couleur:Lerp(C(0, 0, 0), 0.1), Enum.Material.Leather) end
end
local function voiture(nom, cf, couleur, police)
	-- voiture basse et longue (la bleu ciel a l'avant plongeant et le toit rond d'une vieille berline française)
	bloc(nom .. "Caisse", cf * CFrame.new(0, 1.4, 0), V3(5, 1.4, 11), couleur, Enum.Material.SmoothPlastic)
	local av = bloc(nom .. "Capot", cf * CFrame.new(0, 2.1, -4.3) * CFrame.Angles(0, math.rad(180), 0), V3(5, 0.6, 2.4), couleur)
	av.Shape = Enum.PartType.Wedge
	bloc(nom .. "Toit", cf * CFrame.new(0, 2.7, 0.8), V3(4.4, 1.6, 5), couleur:Lerp(C(255, 255, 255), police and 0 or 0.15), Enum.Material.SmoothPlastic)
	local vitres = bloc(nom .. "Vitres", cf * CFrame.new(0, 2.8, 0.8), V3(4.5, 1.1, 5.1), C(40, 50, 70), Enum.Material.Glass)
	vitres.Transparency = 0.2
	for _, x in ipairs({-2.4, 2.4}) do
		for _, z in ipairs({-3.4, 3.4}) do
			bloc(nom .. "Roue", cf * CFrame.new(x, 0.9, z), V3(0.8, 1.8, 1.8), C(20, 20, 22), Enum.Material.Rubber, Enum.PartType.Cylinder)
		end
	end
	for _, x in ipairs({-1.7, 1.7}) do
		local ph = bloc(nom .. "Phare", cf * CFrame.new(x, 1.5, -5.52), V3(0.8, 0.5, 0.05), C(255, 244, 210), Enum.Material.Neon)
		lumiere(ph, C(255, 240, 210), 14, 1, "SpotLight")
	end
	if police then
		bloc(nom .. "Bande", cf * CFrame.new(0, 1.5, 0), V3(5.05, 0.5, 11.05), C(20, 30, 70))
		local g = bloc(nom .. "GyroR", cf * CFrame.new(-0.8, 3.65, 0.8), V3(1.2, 0.35, 0.6), C(255, 30, 30), Enum.Material.Neon)
		local b = bloc(nom .. "GyroB", cf * CFrame.new(0.8, 3.65, 0.8), V3(1.2, 0.35, 0.6), C(40, 80, 255), Enum.Material.Neon)
		lumiere(g, C(255, 40, 40), 24, 1.5); lumiere(b, C(50, 90, 255), 24, 1.5)
	end
end

function M.construire()
	local old = workspace:FindFirstChild("MT_Decors"); if old then old:Destroy() end
	local racine = Instance.new("Folder"); racine.Name = "MT_Decors"

	-- ---------------------------------------------------------------- salon du héros
	dossier = Instance.new("Folder"); dossier.Name = "Salon"
	local s = M.SALON
	bloc("Sol", CFrame.new(s + V3(0, -0.5, 0)), V3(24, 1, 20), C(120, 90, 66), Enum.Material.WoodPlanks)
	murs(s, 24, 20, 12, C(196, 186, 166), Enum.Material.Plaster)
	bloc("Tapis", CFrame.new(s + V3(0, 0.03, 0)), V3(10, 0.06, 8), C(130, 50, 46), Enum.Material.Fabric)
	-- fauteuil du héros face à la télé (télé sur le mur du fond)
	local f = CFrame.new(s + V3(0, 0, 4)) * CFrame.Angles(0, math.rad(180), 0)
	bloc("FauteuilAssise", f * CFrame.new(0, 1.4, 0), V3(3.4, 1.0, 3), C(90, 60, 40), Enum.Material.Leather)
	bloc("FauteuilDos", f * CFrame.new(0, 2.8, -1.3), V3(3.4, 2.8, 0.6), C(90, 60, 40), Enum.Material.Leather)
	for _, x in ipairs({-1.6, 1.6}) do bloc("FauteuilBras", f * CFrame.new(x, 2.0, 0), V3(0.5, 1.4, 3), C(90, 60, 40), Enum.Material.Leather) end
	bloc("Gueridon", CFrame.new(s + V3(2.8, 1.3, 4)), V3(1.4, 0.2, 1.4), C(80, 56, 40), Enum.Material.Wood)
	bloc("GueridonPied", CFrame.new(s + V3(2.8, 0.6, 4)), V3(0.3, 1.2, 0.3), C(80, 56, 40), Enum.Material.Wood)
	bloc("Theiere", CFrame.new(s + V3(2.8, 1.75, 4)), V3(0.7, 0.7, 0.7), C(240, 240, 236), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	bloc("Meuble", CFrame.new(s + V3(0, 1.2, -9.2)), V3(9, 2.4, 1.4), C(70, 50, 36), Enum.Material.Wood)
	bloc("Tele", CFrame.new(s + V3(0, 4.6, -9.4)), V3(7.4, 4.4, 0.35), C(20, 20, 22))
	local ecran = bloc("TeleEcran", CFrame.new(s + V3(0, 4.6, -9.2)), V3(7, 4, 0.05), C(30, 40, 70), Enum.Material.Neon)
	ecran.Transparency = 0.1
	lumiere(ecran, C(120, 150, 255), 14, 0.8)
	local bandeau = bloc("TeleBandeau", CFrame.new(s + V3(0, 3.0, -9.15)), V3(7, 0.75, 0.04), C(190, 20, 20))
	texte(bandeau, Enum.NormalId.Back, "FLASH INFO", C(190, 20, 20), C(255, 255, 255), Enum.Font.GothamBlack)
	local lampe = bloc("Lampadaire", CFrame.new(s + V3(-8, 5.5, 2)), V3(1.4, 1.2, 1.4), C(255, 220, 160), Enum.Material.Neon)
	lumiere(lampe, C(255, 214, 160), 22, 1.4)
	bloc("LampadairePied", CFrame.new(s + V3(-8, 2.5, 2)), V3(0.2, 5, 0.2), C(40, 36, 32), Enum.Material.Metal)
	local fen = bloc("Fenetre", CFrame.new(s + V3(11.7, 6, -2)), V3(0.1, 5, 6), C(190, 220, 255), Enum.Material.Neon)
	fen.Transparency = 0.3
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- bureau des enquêtes
	dossier = Instance.new("Folder"); dossier.Name = "Bureau"
	local b = M.BUREAU
	bloc("Sol", CFrame.new(b + V3(0, -0.5, 0)), V3(44, 1, 34), C(150, 150, 156), Enum.Material.Carpet)
	murs(b, 44, 34, 13, C(214, 210, 200), Enum.Material.Plaster)
	for i = -2, 2 do
		local f2 = bloc("Baie" .. i, CFrame.new(b + V3(i * 8, 7, -16.6)), V3(6, 6, 0.1), C(200, 225, 255), Enum.Material.Neon)
		f2.Transparency = 0.25
	end
	for i = -1, 1 do
		for j = 0, 1 do
			local n = bloc("Neon" .. i .. j, CFrame.new(b + V3(i * 12, 12.6, -8 + j * 12)), V3(6, 0.2, 1), C(240, 246, 255), Enum.Material.Neon)
			lumiere(n, C(235, 242, 255), 26, 0.5)
		end
	end
	bureau("BCheffe", b + V3(-12, 0, -8), 0)
	bureau("BCho", b + V3(-4, 0, -8), 0)
	bureau("BRigsby", b + V3(4, 0, -8), 0)
	local vp = bureau("BRousse", b + V3(12, 0, -8), 0, false)
	-- grand écran de la rousse (le message final s'y affiche)
	bloc("GrandEcran", vp * CFrame.new(0, 4.6, -1.1), V3(4.4, 2.6, 0.2), C(24, 24, 28))
	local ge = bloc("GrandDalle", vp * CFrame.new(0, 4.6, -0.99), V3(4.1, 2.3, 0.04), C(60, 120, 200), Enum.Material.Neon)
	ge.Transparency = 0.2
	-- le canapé en cuir marron du héros, contre le mur de gauche
	canape("Canape", CFrame.new(b + V3(-18.5, 0, 4)) * CFrame.Angles(0, math.rad(-90), 0))
	bloc("TableBasse", CFrame.new(b + V3(-14.5, 1.0, 4)), V3(2.6, 0.2, 4.4), C(90, 64, 44), Enum.Material.Wood)
	-- tableau d'enquête : photos, fil rouge, smiley dessiné
	-- tableau en liège : six photos de victimes à gauche, reliées par un fil rouge au smiley à droite (rien ne le recouvre)
	local rot = CFrame.Angles(0, math.rad(-90), 0)
	bloc("Tableau", CFrame.new(b + V3(21.6, 6, 2)) * rot, V3(12, 6, 0.2), C(176, 128, 84), Enum.Material.Fabric)
	local SM = b + V3(21.4, 6.6, 6.2)
	local i = 0
	for _, z in ipairs({-2.6, -0.2, 2.2}) do
		for _, y in ipairs({7.4, 4.8}) do
			i += 1
			local c0 = b + V3(21.45, y + (rnd(i, 1) - 0.5) * 0.4, z + (rnd(i, 2) - 0.5) * 0.4)
			bloc("Photo" .. i, CFrame.new(c0) * rot, V3(1.3, 1.6, 0.05), C(246, 246, 242))
			bloc("PhotoFond" .. i, CFrame.new(c0 - V3(0.03, -0.12, 0)) * rot, V3(1.08, 1.1, 0.04), Color3.fromHSV(0.55 + rnd(i, 3) * 0.1, 0.25, 0.85))
			bloc("PhotoTete" .. i, CFrame.new(c0 - V3(0.06, -0.3, 0)) * rot, V3(0.42, 0.42, 0.03), C(230, 190, 150))
			bloc("PhotoCorps" .. i, CFrame.new(c0 - V3(0.06, 0.2, 0)) * rot, V3(0.8, 0.36, 0.03), Color3.fromHSV(rnd(i, 4), 0.5, 0.45))
			bloc("Punaise" .. i, CFrame.new(c0 - V3(0.08, -0.7, 0)), V3(0.16, 0.16, 0.16), C(220, 30, 30), nil, Enum.PartType.Ball)
			local a0, a1 = c0 - V3(0.1, -0.7, 0), SM - V3(0.05, 0, 0)
			bloc("Fil" .. i, CFrame.lookAt((a0 + a1) / 2, a1), V3(0.05, 0.05, (a1 - a0).Magnitude), C(210, 20, 20))
		end
	end
	M.smiley("TableauSmiley", CFrame.new(SM) * rot, 0.9)
	bloc("Fontaine", CFrame.new(b + V3(-20, 2.2, -13)), V3(1.4, 4.4, 1.4), C(220, 230, 240))
	for i = 1, 3 do bloc("Plante" .. i, CFrame.new(b + V3(-20 + i * 13, 1.6, 15)), V3(2, 3.2, 2), C(60, 120, 60), Enum.Material.Grass, Enum.PartType.Ball) end
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- bureau de la victime (scène de crime)
	dossier = Instance.new("Folder"); dossier.Name = "Crime"
	local c = M.CRIME
	bloc("Sol", CFrame.new(c + V3(0, -0.5, 0)), V3(22, 1, 20), C(110, 84, 64), Enum.Material.WoodPlanks)
	murs(c, 22, 20, 12, C(180, 196, 190), Enum.Material.Plaster)
	local bv = bureau("BVictime", c + V3(0, 0, -3), 0, false)
	-- la tasse posée du mauvais côté (à gauche du bureau) et la tache fraîche
	bloc("Tache", bv * CFrame.new(-1.35, 2.53, 0.5), V3(0.02, 0.9, 0.9), C(90, 50, 24), nil, Enum.PartType.Cylinder).CFrame = bv * CFrame.new(-1.35, 2.53, 0.5) * CFrame.Angles(0, 0, math.rad(90))
	bloc("Tasse", bv * CFrame.new(-1.9, 2.85, 0.1) * CFrame.Angles(0, 0, math.rad(90)), V3(0.55, 0.45, 0.45), C(240, 240, 236), nil, Enum.PartType.Cylinder)
	-- tiroir ouvert, vide
	bloc("TiroirCaisse", bv * CFrame.new(1.4, 1.6, -0.2), V3(1.8, 1.4, 2.2), C(100, 72, 50), Enum.Material.Wood)
	-- tiroir ouvert et vide : quatre parois et un fond, qui dépasse du plateau pour qu'on voie dedans
	for _, d in ipairs({{0, 0.8, 1.6, 0.1}, {0, -0.8, 1.6, 0.1}, {0.8, 0, 0.1, 1.6}, {-0.8, 0, 0.1, 1.6}}) do
		bloc("TiroirParoi", bv * CFrame.new(1.4 + d[1], 1.45, 1.9 + d[2]), V3(d[3], 0.6, d[4]), C(150, 108, 72), Enum.Material.Wood)
	end
	-- fond clair : on voit tout de suite que le tiroir est vide
	bloc("TiroirFond", bv * CFrame.new(1.4, 1.17, 1.9), V3(1.6, 0.06, 1.6), C(222, 200, 160), Enum.Material.SmoothPlastic)
	-- ce qui a de la valeur, laissé là : montre en or, liasse de billets, ordinateur portable
	-- montre : bracelet, boîtier doré rond, cadran blanc ; billets : deux liasses vertes à bande blanche
	bloc("MontreBracelet", bv * CFrame.new(0.5, 2.56, 0.6), V3(1.0, 0.03, 0.18), C(70, 44, 28), Enum.Material.Leather)
	bloc("Montre", bv * CFrame.new(0.5, 2.6, 0.6) * CFrame.Angles(0, 0, math.rad(90)), V3(0.08, 0.46, 0.46), C(230, 186, 60), Enum.Material.Metal, Enum.PartType.Cylinder)
	bloc("MontreCadran", bv * CFrame.new(0.5, 2.645, 0.6) * CFrame.Angles(0, 0, math.rad(90)), V3(0.02, 0.36, 0.36), C(250, 250, 246), nil, Enum.PartType.Cylinder)
	for j, o in ipairs({{-0.45, 0.75, 8, 2.62}, {-0.4, 0.78, -12, 2.78}}) do
		local cf = bv * CFrame.new(o[1], o[4], o[2]) * CFrame.Angles(0, math.rad(o[3]), 0)
		bloc("Billets" .. j, cf, V3(0.9, 0.16, 0.45), C(110, 168, 100), Enum.Material.SmoothPlastic)
		bloc("BilletsBande" .. j, cf, V3(0.16, 0.18, 0.47), C(245, 245, 240))
	end
	bloc("Portable", bv * CFrame.new(0.6, 2.58, -0.3), V3(1.6, 0.08, 1.1), C(60, 60, 66), Enum.Material.Metal)
	local pe = bloc("PortableEcran", bv * CFrame.new(0.6, 3.1, -0.85) * CFrame.Angles(math.rad(-15), 0, 0), V3(1.6, 1.0, 0.05), C(70, 130, 200), Enum.Material.Neon)
	pe.Transparency = 0.3
	bloc("Fauteuil", bv * CFrame.new(0, 1.6, -2.0), V3(2, 0.4, 2), C(40, 30, 26), Enum.Material.Leather)
	bloc("FauteuilDos", bv * CFrame.new(0, 3.2, -2.9), V3(2, 2.8, 0.4), C(40, 30, 26), Enum.Material.Leather)
	-- papiers par terre, étagère, marqueurs jaunes numérotés
	for i = 1, 6 do bloc("Papier" .. i, CFrame.new(c + V3((rnd(i, 1) - 0.5) * 9, 0.04, 1 + rnd(i, 2) * 5)) * CFrame.Angles(0, rnd(i, 3) * 6, 0), V3(0.9, 0.02, 1.2), C(244, 242, 236)) end
	for i = 1, 3 do
		local m = bloc("Marqueur" .. i, CFrame.new(c + V3(-4 + i * 2.6, 0.35, 2.5 + (i % 2) * 1.5)), V3(0.6, 0.7, 0.6), C(250, 210, 40))
		texte(m, Enum.NormalId.Back, tostring(i), nil, C(20, 20, 20), Enum.Font.GothamBlack)
	end
	bloc("Etagere", CFrame.new(c + V3(-9.5, 4, -5)), V3(1.2, 8, 6), C(90, 66, 46), Enum.Material.Wood)
	for i = 1, 3 do bloc("Rayon" .. i, CFrame.new(c + V3(-9.0, 1.5 + i * 2, -5)), V3(1.4, 0.2, 6), C(70, 50, 34), Enum.Material.Wood) end
	-- le smiley rouge sur le mur du fond, au-dessus du bureau
	M.smiley("MurSmiley", CFrame.new(c + V3(0, 7.2, -9.6)) * CFrame.Angles(0, math.rad(180), 0), 2.2)
	-- ruban de police sur l'entrée (côté +Z)
	for i = 0, 1 do
		local r = bloc("Ruban" .. i, CFrame.new(c + V3(0, 3 + i * 1.6, 9.6)) * CFrame.Angles(0, 0, math.rad(i == 0 and 8 or -6)), V3(22, 0.35, 0.05), C(250, 214, 40))
		texte(r, Enum.NormalId.Back, "SCÈNE DE CRIME  ·  NE PAS FRANCHIR  ·  SCÈNE DE CRIME", nil, C(20, 20, 20), Enum.Font.GothamBlack)
	end
	local pl = bloc("Plafonnier", CFrame.new(c + V3(0, 11.7, -1)), V3(3, 0.2, 3), C(250, 248, 240), Enum.Material.Neon)
	lumiere(pl, C(250, 246, 236), 24, 1.1)
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- salle d'interrogatoire
	dossier = Instance.new("Folder"); dossier.Name = "Interro"
	local it = M.INTERRO
	bloc("Sol", CFrame.new(it + V3(0, -0.5, 0)), V3(18, 1, 18), C(90, 92, 96), Enum.Material.Concrete)
	murs(it, 18, 18, 11, C(120, 126, 130), Enum.Material.Concrete)
	-- mur avant avec une porte (partie 2 : le héros entre par là ; avant, les caméras regardaient le vide), couloir derrière
	bloc("MurAvantG", CFrame.new(it + V3(-3.9, 5.5, 9)), V3(10.2, 11, 0.6), C(120, 126, 130), Enum.Material.Concrete)
	bloc("MurAvantD", CFrame.new(it + V3(6.4, 5.5, 9)), V3(5.2, 11, 0.6), C(120, 126, 130), Enum.Material.Concrete)
	bloc("Linteau", CFrame.new(it + V3(2.5, 9, 9)), V3(2.6, 4, 0.6), C(120, 126, 130), Enum.Material.Concrete)
	bloc("CouloirSol", CFrame.new(it + V3(2.5, -0.5, 13)), V3(10, 1, 8), C(80, 82, 86), Enum.Material.Concrete)
	bloc("CouloirMur", CFrame.new(it + V3(2.5, 5.5, 16.5)), V3(10, 11, 0.6), C(150, 154, 156), Enum.Material.Concrete)
	local glace = bloc("Glace", CFrame.new(it + V3(8.65, 5.5, -1)), V3(0.1, 4, 8), C(20, 24, 30), Enum.Material.Glass)
	glace.Reflectance = 0.55; glace.Color = C(34, 46, 62)
	for i, d in ipairs({{0, 2.1, 8.4, 0.25}, {0, -2.1, 8.4, 0.25}, {4.1, 0, 0.25, 4.4}, {-4.1, 0, 0.25, 4.4}}) do
		bloc("GlaceCadre" .. i, CFrame.new(it + V3(8.6, 5.5 + d[2], -1 + d[1])), V3(0.2, d[4], d[3]), C(70, 72, 76), Enum.Material.Metal)
	end
	-- deux reflets en biais : on lit tout de suite une vitre
	for i, z in ipairs({-2.2, 0.6}) do
		local r = bloc("GlaceReflet" .. i, CFrame.new(it + V3(8.58, 5.6, -1 + z)) * CFrame.Angles(math.rad(35), 0, 0), V3(0.02, 4.6, i == 1 and 0.4 or 0.2), C(230, 240, 255))
		r.Transparency = 0.9
	end
	bloc("Table", CFrame.new(it + V3(0, 2.5, -1)), V3(8, 0.3, 4), C(150, 150, 154), Enum.Material.Metal)
	for _, d in ipairs({{-3.6, -2.7}, {3.6, -2.7}, {-3.6, 0.7}, {3.6, 0.7}}) do bloc("PiedT", CFrame.new(it + V3(d[1], 1.2, d[2])), V3(0.25, 2.4, 0.25), C(80, 80, 84), Enum.Material.Metal) end
	for i, x in ipairs({-2.6, 0, 2.6}) do
		bloc("ChaiseS" .. i, CFrame.new(it + V3(x, 1.6, -4.4)), V3(1.6, 0.25, 1.6), C(60, 62, 66), Enum.Material.Metal)
		bloc("DosS" .. i, CFrame.new(it + V3(x, 2.8, -5.2)), V3(1.6, 2.2, 0.2), C(60, 62, 66), Enum.Material.Metal)
	end
	local suspension = bloc("Suspension", CFrame.new(it + V3(0, 8.5, -1)), V3(2.4, 0.8, 2.4), C(255, 236, 190), Enum.Material.Neon)
	lumiere(suspension, C(255, 232, 190), 18, 0.9)
	bloc("Fil", CFrame.new(it + V3(0, 9.9, -1)), V3(0.1, 2, 0.1), C(30, 30, 30))
	dossier.Parent = racine; task.wait()

	-- ---------------------------------------------------------------- rue de nuit devant l'immeuble de la victime
	dossier = Instance.new("Folder"); dossier.Name = "Rue"
	local r = M.RUE
	bloc("Chaussee", CFrame.new(r + V3(0, -0.5, 6)), V3(200, 1, 30), C(52, 54, 60), Enum.Material.Asphalt)
	bloc("Trottoir", CFrame.new(r + V3(0, 0.15, -9.5)), V3(200, 0.3, 5), C(150, 150, 154), Enum.Material.Concrete)
	for i = -6, 6 do bloc("Ligne" .. i, CFrame.new(r + V3(i * 14, 0.02, 6)), V3(7, 0.04, 0.4), C(240, 240, 230)) end
	-- façade de l'immeuble (z = 48) et de ses voisins
	for i = -3, 3 do
		local h = 26 + rnd(i + 9, 1) * 18
		local x = i * 26
		bloc("Facade" .. i, CFrame.new(r + V3(x, h / 2, -16)), V3(25, h, 8), Color3.fromHSV(0.08 + rnd(i + 9, 2) * 0.05, 0.25, 0.45 + rnd(i + 9, 3) * 0.2), Enum.Material.Brick)
		for fy = 1, math.floor(h / 6) - 1 do
			for fx = -1, 1 do
				local on = rnd(i * 31 + fy * 7 + fx, 4) > 0.45
				local w = bloc("Fen" .. i .. fy .. fx, CFrame.new(r + V3(x + fx * 7, fy * 6 + 1, -11.95)), V3(3, 3.2, 0.1), on and C(255, 214, 140) or C(30, 34, 46), on and Enum.Material.Neon or Enum.Material.Glass)
				if on then w.Transparency = 0.15 end
			end
		end
	end
	bloc("Porte", CFrame.new(r + V3(0, 3.5, -11.9)), V3(4, 7, 0.2), C(60, 40, 30), Enum.Material.Wood)
	local au = bloc("Applique", CFrame.new(r + V3(0, 8, -11.7)), V3(1.2, 0.6, 0.4), C(255, 220, 160), Enum.Material.Neon)
	lumiere(au, C(255, 210, 150), 18, 1.2)
	-- le smiley rouge peint sur le mur de l'immeuble voisin (plan d'ouverture)
	M.smiley("RueSmiley", CFrame.new(r + V3(-22.5, 4, -11.9)) * CFrame.Angles(0, math.rad(180), 0), 1.9)
	for i = 0, 1 do
		local rb = bloc("RubanRue" .. i, CFrame.new(r + V3(-20, 2.6 + i * 1.4, -8.5)), V3(16, 0.35, 0.05), C(250, 214, 40))
		texte(rb, Enum.NormalId.Back, "SCÈNE DE CRIME  ·  NE PAS FRANCHIR", nil, C(20, 20, 20), Enum.Font.GothamBlack)
	end
	for i = -2, 2 do
		local lp = bloc("Reverbere" .. i, CFrame.new(r + V3(i * 30 + 12, 9, -7.5)), V3(1, 0.6, 1), C(255, 214, 150), Enum.Material.Neon)
		lumiere(lp, C(255, 205, 140), 26, 1.3)
		bloc("Mat" .. i, CFrame.new(r + V3(i * 30 + 12, 4.5, -7.5)), V3(0.3, 9, 0.3), C(40, 40, 44), Enum.Material.Metal)
	end
	voiture("Police1", CFrame.new(r + V3(-12, 0, 2)) * CFrame.Angles(0, math.rad(80), 0), C(240, 240, 244), true)
	voiture("Police2", CFrame.new(r + V3(-30, 0, 4)) * CFrame.Angles(0, math.rad(100), 0), C(240, 240, 244), true)
	voiture("DS", CFrame.new(r + V3(8, 0, 3)) * CFrame.Angles(0, math.rad(-90), 0), C(150, 196, 222), false)
	dossier.Parent = racine
	racine.Parent = workspace
	return racine
end
return M
