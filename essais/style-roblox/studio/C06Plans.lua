-- « Dans mon monde… » épisode 6 (Le Mentaliste, partie 3) : les plans. Moteur et décors de la partie 1 (C04, C04Decors)
-- + C06Decors (bureau du directeur x = 6800, cellule x = 6900, porte de sortie du bureau des enquêtes).
-- Lacet 180 = regarde vers +Z, 0 = vers -Z, -90 = vers +X, 90 = vers -X.
-- Règles (26/11/2026) : aucune caméra vers un vide (le bureau des enquêtes n'a pas de mur avant : filmer vers -Z ou ±X) ;
-- vérifier chaque face() contre les autres acteurs du plan ; un sujet occupe le cadre.
return function(_)
local lum, flou, vit, assis, marche, vue, face, glisse, secousse = _.lum, _.flou, _.vit, _.assis, _.marche, _.vue, _.face, _.glisse, _.secousse
local tete, main, vers, tasse, sandwich, smiley, ecran, gyros, rec = _.tete, _.main, _.vers, _.tasse, _.sandwich, _.smiley, _.ecran, _.gyros, _.rec
local plan, T, somme, regle = _.plan, _.T, _.somme, _.regle
local BRAS_CROISES, TASSE, BOIT, TEMPE, MONTRE, MANGE, TAPE = _.BRAS_CROISES, _.TASSE, _.BOIT, _.TEMPE, _.MONTRE, _.MANGE, _.TAPE
local P, DEC, DECO, A, doux, lerp, k01 = _.P, _.DEC, _.DECO, _.A, _.doux, _.lerp, _.k01
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
local SS = game:GetService("ServerStorage")
local D6 = require(SS.C06Decors:Clone())
if not DECO:FindFirstChild("Direction") or not DECO:FindFirstChild("Cellule") then D6.construire() end
local HE, CH, CHO, RI, RO, FL, DI = "MT_Heros", "MT_Cheffe", "MT_Cho", "MT_Rigsby", "MT_Rousse", "MT_Flic", "MT_Dir"
local S0, B0, RU = DEC.SALON, DEC.BUREAU, DEC.RUE
local DR, CE = D6.DIRECTION, D6.CELLULE
local GRAND = DECO.Bureau.GrandDalle
local DALLES = {DECO.Bureau.BCheffeDalle, DECO.Bureau.BChoDalle, DECO.Bureau.BRigsbyDalle}
local DIRDALLE = DECO.Direction.DirDalle
local SMILEY_RUE = RU + V3(-22.5, 4, -11.9)
local SMILEY_TAB = B0 + V3(21.4, 6.6, 6.2)

-- ---------------------------------------------------------------- aides
local function noir(cf) P.bloc("Noir", cf * CFrame.new(0, 0, -0.5), V3(4, 4, 0.02), C(0, 0, 0)) end
local function cadrePhoto(cf, fov)
	local d = 0.9
	local h = d * math.tan(math.rad(fov / 2))
	local w = h * 9 / 16
	local b = h * 0.09
	local blanc = C(236, 230, 214)
	P.bloc("CadreH", cf * CFrame.new(0, h - b / 2, -d), V3(2.4 * w, b, 0.005), blanc)
	P.bloc("CadreB", cf * CFrame.new(0, -h + b * 1.2, -d), V3(2.4 * w, b * 2.4, 0.005), blanc)
	P.bloc("CadreG", cf * CFrame.new(-w + b / 2, 0, -d), V3(b, 2.2 * h, 0.005), blanc)
	P.bloc("CadreD", cf * CFrame.new(w - b / 2, 0, -d), V3(b, 2.2 * h, 0.005), blanc)
	local cc = L.ColorCorrection
	cc.Saturation = -0.45; cc.TintColor = C(255, 226, 186); cc.Contrast = 0.05; cc.Brightness = 0.04
end
local function lueurRouge(pos)
	local b = P.bloc("LueurEcran", CFrame.new(pos), V3(0.1, 0.1, 0.1), C(255, 40, 40))
	b.Transparency = 1
	if not b:FindFirstChild("L") then local l = Instance.new("PointLight"); l.Name = "L"; l.Color = C(255, 50, 50); l.Range = 10; l.Brightness = 1.4; l.Shadows = false; l.Parent = b end
end
local function alarme(t)
	local on = math.floor(t * 4) % 2 == 0
	local b = P.bloc("Alarme", CFrame.new(B0 + V3(-8, 9.6, -1)), V3(0.8, 0.5, 0.8), on and C(255, 30, 30) or C(90, 20, 20), Enum.Material.Neon)
	if not b:FindFirstChild("L") then local l = Instance.new("PointLight"); l.Name = "L"; l.Color = C(255, 40, 40); l.Range = 26; l.Shadows = false; l.Parent = b end
	b.L.Brightness = on and 2.2 or 0
end
--- texte seul, en grand, sur un écran (dalle du décor)
local function ecranTexte(nom, dalle, texte, fond)
	local cf = dalle.CFrame * CFrame.Angles(0, math.pi, 0)
	local sx, sy = dalle.Size.X, dalle.Size.Y
	P.bloc(nom .. "TFond", cf * CFrame.new(0, 0, -0.03), V3(sx, sy, 0.02), fond)
	local p = P.panneau(nom .. "TTxt", cf * CFrame.new(0, 0, -0.05), V3(sx * 0.86, sy * 0.7, 0.02), texte, fond, C(250, 250, 250), Enum.Font.GothamBlack)
	p.G.T.TextWrapped = true
end
--- la nuit dans le bureau des enquêtes : baies sombres
local function nuitBureau()
	lum("nuit_dedans")
	for i = -2, 2 do
		local b = DECO.Bureau:FindFirstChild("Baie" .. i)
		if b then regle(b, "Color", C(14, 20, 42)); regle(b, "Transparency", 0.05) end
	end
end
--- horloge numérique sur le mur de gauche du bureau
local HORLOGE = B0 + V3(-21.55, 9.4, 3.4)
local function horloge(txt)
	P.panneau("Horloge", CFrame.lookAt(HORLOGE, HORLOGE + V3(1, 0, 0)), V3(3.2, 1.2, 0.1), txt, C(10, 10, 12), C(255, 40, 40), Enum.Font.Code)
end
--- silhouette : acteur tout noir (le vrai tueur, de loin)
local function silhouette(nom)
	local m = A:FindFirstChild(nom)
	local h = m:FindFirstChild("Ombre")
	if not h then
		h = Instance.new("Highlight"); h.Name = "Ombre"; h.FillColor = C(0, 0, 0); h.FillTransparency = 0; h.OutlineTransparency = 1
		h.DepthMode = Enum.HighlightDepthMode.Occluded; h.Enabled = false; h.Parent = m
	end
	regle(h, "Enabled", true)
end

-- ---------------------------------------------------------------- repères
local RO_SIEGE = B0 + V3(12, 1.8, -6.1)
local HE_ECRAN = B0 + V3(14, 0, -3.4)
local HE_BUR = B0 + V3(-10.4, 0, -1.4)
local RI_BUR = B0 + V3(4, 0, -4.8)
local CHO_PORTE = B0 + V3(-19.8, 0, 9)
local CANAPE = B0 + V3(-18.3, 1.95, 4)
local VIEUX_HE, VIEUX_RI = S0 + V3(-3, 0, 1.5), S0 + V3(-0.9, 0, -0.6)
local BANC = CE + V3(0, 1.85, -2.4)
local CH_CEL, HE_CEL = CE + V3(-1.6, 0, 5.6), CE + V3(1.8, 0, 6.2)
local DI_POS = DR + V3(-2.6, 0, -0.4)
local HE_DIR = DR + V3(2.2, 0, 2.8)
local PORTE_DIR = DR + V3(3.3, 0, 11.5)
local VUE_DESK = function(k) return glisse(vue(DR + V3(-5.6, 6.0, -5.4), DR + V3(1.2, 3.2, 4.6)), vue(DR + V3(-5.2, 5.8, -5.0), DR + V3(1.2, 3.2, 4.6)), k) end
local function rousse(t, o)
	o = o or {}
	assis(RO, RO_SIEGE, 0, t, {a = o.a or TAPE, yeux = o.yeux or "op_normal", bouche = o.bouche or "op_ligne", ouverts = o.ouverts})
end
local function vieillePhoto(t, net)
	lum("salon"); flou(7.7)
	if not net then L.DepthOfField.InFocusRadius = 1.5; L.DepthOfField.FarIntensity = 0.8 else L.DepthOfField.Enabled = false end
	vit(HE, VIEUX_HE, 180, t, {yeux = "op_malin", bouche = "op_sourire", ouverts = true, ampl = 0.2})
	vit(RI, VIEUX_RI, 180, t, {yeux = "op_normal", bouche = "op_ligne", ouverts = true, ampl = 0.2})
end
local function directeur(t, o)
	o = o or {}
	vit(DI, o.pos or DI_POS, o.lac or vers(o.pos or DI_POS, HE_DIR), t, {a = o.a, yeux = o.yeux or "op_sourcil", bouche = o.bouche or "op_smirk", voix = o.voix, rire = o.rire, ouverts = o.ouverts})
end
local function herosDir(t, o)
	o = o or {}
	vit(HE, o.pos or HE_DIR, o.lac or vers(o.pos or HE_DIR, DI_POS), t, {a = o.a, yeux = o.yeux or "op_malin", bouche = o.bouche or "op_sourire", ouverts = o.ouverts})
end
local MENOTTES = {RightShoulder = {30, 0, -28}, LeftShoulder = {30, 0, 28}, RightElbow = {35, 0, 0}, LeftElbow = {35, 0, 0}}
local function menottes(nom)
	local a, b = main(nom), main(nom, "LeftHand")
	P.bloc("Menottes", CFrame.lookAt((a.Position + b.Position) / 2, b.Position), V3(0.14, 0.14, (a.Position - b.Position).Magnitude + 0.3), C(190, 192, 198), Enum.Material.Metal)
end
local MASQUE = DR + V3(-2.2, 4.7, 0.9)
local function masque(pos)
	P.bloc("Masque", CFrame.new(pos) * CFrame.Angles(0, math.rad(90), 0) * CFrame.Angles(0, 0, 0), V3(0.08, 1.1, 1.1), C(12, 12, 14), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	smiley("MasqueS", CFrame.new(pos + V3(0, 0, 0.06)) * CFrame.Angles(0, math.pi, 0), 0.34)
end
local function nuitDir() lum("nuit_dedans"); L.ExposureCompensation = 0.5 end
local function cellule() lum("interro"); L.ExposureCompensation = 1.4 end
local function tousLesEcrans(k)
	for i, dl in ipairs(DALLES) do ecran("Bu" .. i, dl, {smiley = true, k = k}) end
	ecran("Grand", GRAND, {smiley = true, k = k})
end

-- ================================================================ 1. ouverture, la photo, le costaud
-- 1. Dans mon monde, tout le monde a un secret.
plan(0, function(t, k, d)
	nuitBureau(); flou(6); L.ExposureCompensation = 0.4
	return glisse(vue(B0 + V3(13.6, 5.6, -3.4), B0 + V3(21.4, 5.6, 2.2)), vue(B0 + V3(16.2, 5.9, 1.0), SMILEY_TAB), k), 52
end)
-- 2. Mais cette fois, j'étais prêt à découvrir qui était vraiment le tueur au smiley rouge.
plan(T(2), function(t, k, d)
	nuitBureau(); flou(3)
	vit(HE, HE_BUR, 180, t, {a = TASSE, yeux = "op_malin", bouche = "op_smirk"})
	tasse("TH", HE)
	return face(HE, lerp(3.0, 2.5, doux(k)), 0.15, 0.3, -0.3), 44
end)
-- 3. Sur la photo, derrière moi, c'était le grand costaud. Celui qui mange tout le temps.
plan(T(3), function(t, k, d)
	if d < 2.0 then
		vieillePhoto(t, true)
		local cf = glisse(vue(S0 + V3(-2.8, 4.1, 8.6), S0 + V3(-2.8, 3.5, 1.0)), vue(S0 + V3(-0.9, 4.95, 3.8), S0 + V3(-0.9, 4.9, -0.6)), k01(d, 0.2, 1.6))
		cadrePhoto(cf, 42)
		return cf, 42
	end
	lum("bureau"); flou(3)
	vit(RI, RI_BUR, 180, t, {a = MANGE, yeux = "op_normal", bouche = (math.floor(t * 3) % 2 == 0) and "op_o" or "op_sourire"})
	sandwich("SR", RI)
	return face(RI, lerp(3.6, 3.1, doux(k01(d, 2.0, 3.2))), 0.2, -0.4, -0.3), 46
end)
-- 4. Il travaillait en secret pour le tueur.
plan(T(4), function(t, k, d)
	lum("bureau"); flou(2.4); L.ExposureCompensation = -1.2
	vit(RI, RI_BUR, 180, t, {a = MANGE, yeux = "op_inquiet", bouche = "op_inquiet", ouverts = true})
	sandwich("SR", RI)
	return face(RI, lerp(2.9, 2.4, doux(k)), 0.15, 0, -0.3), 44
end)

-- ================================================================ 2. la cellule, le plan
-- 5. On l'a enfermé, et la cheffe voulait l'interroger tout de suite.
plan(T(5), function(t, k, d)
	cellule(); flou(6)
	assis(RI, BANC, 180, t, {yeux = "op_inquiet", bouche = "op_ligne"})
	vit(CH, CH_CEL, 0, t, {a = d > 1.0 and MONTRE or BRAS_CROISES, yeux = "op_colere", bouche = "op_grand_o"})
	return glisse(vue(CE + V3(3.6, 5.6, 8.4), CE + V3(-0.4, 3.4, -1.2)), vue(CE + V3(3.0, 5.4, 7.6), CE + V3(-0.4, 3.4, -1.2)), k), 54
end)
-- 6. Mais je l'ai arrêtée. J'avais un meilleur plan.
plan(T(6), function(t, k, d)
	cellule(); flou(4)
	assis(RI, BANC, 180, t, {yeux = "op_inquiet", bouche = "op_ligne"})
	vit(CH, CH_CEL, vers(CH_CEL, HE_CEL), t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	vit(HE, HE_CEL, vers(HE_CEL, CH_CEL), t, {a = {RightShoulder = {lerp(0, 95, k01(d, 0, 0.3)), 0, 0}}, yeux = "op_malin", bouche = "op_smirk"})
	return face(HE, 2.6, 0.15, 0.3, -0.3), 46
end)
-- 7. Je voulais que le tueur croie qu'on avait découvert qui il était.
plan(T(7), function(t, k, d)
	lum("bureau"); flou(3)
	vit(HE, HE_BUR, 180, t, {a = TEMPE, yeux = "op_malin", bouche = "op_smirk"})
	return face(HE, lerp(3.0, 2.6, doux(k)), 0.15, 0.3, -0.3), 44
end)
-- 8. Alors j'ai annoncé à toute l'équipe qu'on avait trouvé un dossier secret avec son nom, et qu'on l'ouvrirait à minuit.
local HE_ANN = B0 + V3(-2, 0, 1)
local function annonce(t, d)
	vit(HE, HE_ANN, 180, t, {a = {RightShoulder = {100, 0, 0}, RightElbow = {20, 0, 0}}, yeux = "op_malin", bouche = "op_sourire"})
	local m = main(HE)
	P.bloc("DossierRouge", m.CFrame * CFrame.new(0, -0.6, -0.3), V3(1.3, 1.7, 0.12), C(180, 24, 24))
	P.bloc("DossierEtiq", m.CFrame * CFrame.new(0, -0.4, -0.37), V3(0.8, 0.3, 0.02), C(240, 236, 220))
	vit(CH, B0 + V3(-4.4, 0, 4.8), vers(B0 + V3(-4.4, 0, 4.8), HE_ANN), t, {a = BRAS_CROISES, yeux = "op_sourcil", bouche = "op_ligne"})
	vit(CHO, B0 + V3(0.4, 0, 5.0), vers(B0 + V3(0.4, 0, 5.0), HE_ANN), t, {a = BRAS_CROISES})
	vit(RO, B0 + V3(2.4, 0, 3.8), vers(B0 + V3(2.4, 0, 3.8), HE_ANN), t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
end
plan(T(8), function(t, k, d)
	lum("bureau"); flou(8)
	annonce(t, d)
	return glisse(vue(B0 + V3(-2, 6.4, 10), B0 + V3(-2, 3.8, 0.6)), vue(B0 + V3(-2, 6.2, 9), B0 + V3(-2, 3.9, 0.6)), k), 52
end)
-- 9. Je savais qu'il ne pourrait pas résister.
plan(T(9), function(t, k, d)
	lum("bureau"); flou(2.4)
	vit(HE, HE_BUR, 180, t, {a = BOIT, yeux = "op_malin", bouche = "op_smirk"})
	tasse("TH", HE)
	return face(HE, lerp(2.8, 2.4, doux(k)), 0.15, 0.3, -0.3), 42
end)

-- ================================================================ 3. la nuit, minuit
local function veille(t)
	vit(CHO, CHO_PORTE, -90, t, {a = BRAS_CROISES, yeux = "op_sourcil", bouche = "op_ligne"})
	rousse(t)
	assis(CH, CANAPE, -90, t, {yeux = "op_sourcil", bouche = "op_ligne"})
	vit(HE, B0 + V3(-11, 0, -1), 160, t, {a = TASSE, yeux = "op_malin", bouche = "op_sourire"})
	tasse("TH", HE)
end
-- 10. Cette nuit-là, tout le monde est resté au bureau.
plan(T(10), function(t, k, d)
	nuitBureau(); flou(14)
	veille(t); horloge("23:59")
	return glisse(vue(B0 + V3(8, 8.6, 12), B0 + V3(-12, 3.4, 1)), vue(B0 + V3(6.6, 8.2, 11), B0 + V3(-12, 3.4, 1)), k), 56
end)
-- 11. L'interrogateur gardait l'entrée, la rousse surveillait les caméras, et la cheffe attendait dans mon bureau.
plan(T(11), function(t, k, d)
	nuitBureau(); flou(3)
	veille(t); horloge("23:59")
	if t < 24.35 then L.ExposureCompensation = 0.3; return face(CHO, lerp(3.4, 3.0, doux(k01(d, 0, 1.3))), 0.15, 0.4, -0.3), 46 end
	if t < 25.6 then
		ecranTexte("Grand", GRAND, "CAM 01   CAM 02   CAM 03   CAM 04", C(30, 40, 50))
		return vue(B0 + V3(12.6, 6.9, -8.5), tete(RO)), 50
	end
	return face(CH, lerp(3.6, 3.2, doux(k01(d, 2.5, 3.8))), 0.1, 0.4, -0.3), 46
end)
-- 12. À minuit pile, tous les ordinateurs se sont allumés en même temps.
plan(T(12), function(t, k, d)
	nuitBureau(); flou(10)
	veille(t)
	if d < 0.9 then
		horloge(d < 0.45 and "23:59" or "00:00")
		return vue(HORLOGE + V3(4.6, -0.6, 0.4), HORLOGE), 40
	end
	horloge("00:00")
	tousLesEcrans(1)
	for i, dl in ipairs(DALLES) do lueurRouge(dl.Position + V3(0, 0, 1)) end
	return glisse(vue(B0 + V3(0, 6.6, 5.4), B0 + V3(0, 3.8, -8.7)), vue(B0 + V3(0, 6.2, 4.4), B0 + V3(0, 3.8, -8.7)), k01(d, 0.9, 2.3)), 60
end)
-- 13. Un smiley rouge est apparu sur les écrans. Puis un message.
plan(T(13), function(t, k, d)
	nuitBureau(); flou(3)
	local dl = DALLES[2]
	ecran("Bu2", dl, {smiley = true, k = doux(k01(d, 0.1, 1.3)), texte = d > 1.9 and "..." or nil})
	return glisse(vue(dl.Position + V3(0.3, 0.1, 3.4), dl.Position), vue(dl.Position + V3(0.1, 0, 2.8), dl.Position), k), 46
end)
-- 14. « Tu crois que tu peux m'attraper, petit génie ? »
plan(T(14), function(t, k, d)
	nuitBureau(); flou(4)
	ecran("Grand", GRAND, {smiley = true, texte = "TU CROIS QUE TU PEUX M'ATTRAPER, PETIT GÉNIE ?"})
	lueurRouge(GRAND.Position + V3(0, 0, 1.2))
	return secousse(glisse(vue(GRAND.Position + V3(0.2, 0.1, 5.4), GRAND.Position), vue(GRAND.Position + V3(0, 0, 4.6), GRAND.Position), k), t, 0.015), 46
end)
-- 15. J'ai souri, et j'ai répondu : je ne crois pas. Je sais.
plan(T(15), function(t, k, d)
	nuitBureau(); flou(2.4)
	vit(HE, HE_ECRAN, vers(HE_ECRAN, GRAND.Position), t, {a = TASSE, yeux = "op_malin", bouche = "op_smirk"})
	tasse("TH", HE)
	ecran("Grand", GRAND, {smiley = true, texte = "TU CROIS QUE TU PEUX M'ATTRAPER, PETIT GÉNIE ?"})
	lueurRouge(GRAND.Position + V3(0, 0, 1.2))
	return face(HE, lerp(2.8, 2.3, doux(k)), 0.15, 0, -0.2), 44
end)
-- 16. D'un coup, les lumières se sont éteintes.
plan(T(16), function(t, k, d)
	nuitBureau(); flou(10)
	veille(t); horloge("00:00")
	tousLesEcrans(1)
	local cf = glisse(vue(B0 + V3(0, 6.6, 5.4), B0 + V3(0, 3.8, -8.7)), vue(B0 + V3(0, 6.4, 5.0), B0 + V3(0, 3.8, -8.7)), k)
	local te = 39.39 - T(16)
	if d > te or (d > te - 0.32 and d < te - 0.22) then noir(cf) end
	return cf, 60
end)
-- 17. Quand elles se sont rallumées, le costaud avait disparu de sa cellule fermée à clé.
plan(T(17), function(t, k, d)
	cellule(); flou(7)
	local cf = glisse(vue(CE + V3(0.8, 5.2, 8.4), CE + V3(0, 3.0, -2.2)), vue(CE + V3(0.4, 4.8, 6.2), CE + V3(0, 3.0, -2.2)), k01(d, 0.36, 2.7))
	if d < 0.36 then noir(cf) end
	return cf, 52
end)
-- 18. La cheffe a fait fouiller tout le bâtiment.
plan(T(18), function(t, k, d)
	nuitBureau(); flou(4); alarme(t)
	vit(CH, B0 + V3(-12, 0, -4.4), 180, t, {a = MONTRE, yeux = "op_colere", bouche = "op_grand_o"})
	marche(CHO, B0 + V3(-6, 0, -2.4), B0 + V3(-16, 0, 6), k, t, {yeux = "op_colere", bouche = "op_ligne", vite = 1.8})
	return face(CH, lerp(3.4, 3.0, doux(k)), 0.1, 0.5, -0.3), 46
end)
-- 19. Mais moi, j'avais remarqué un détail.
plan(T(19), function(t, k, d)
	nuitBureau(); flou(2.4)
	vit(HE, HE_BUR, 180, t, {a = TASSE, yeux = "op_sourcil", bouche = "op_ligne"})
	tasse("TH", HE)
	return face(HE, lerp(2.8, 2.3, doux(k)), 0.15, 0.3, -0.3), 42
end)
-- 20. Le message était apparu sur tous les ordinateurs, sauf un.
plan(T(20), function(t, k, d)
	nuitBureau(); flou(3)
	tousLesEcrans(1)
	return glisse(vue(B0 + V3(-15, 4.3, -4.4), B0 + V3(-12, 3.6, -8.7)), vue(B0 + V3(6.4, 4.3, -4.4), B0 + V3(4.6, 3.6, -8.7)), k), 50
end)

-- ================================================================ 4. le bureau du directeur
-- 21. Celui du directeur.
plan(T(21), function(t, k, d)
	nuitDir(); flou(5)
	DIRDALLE.Material = Enum.Material.Glass; DIRDALLE.Reflectance = 0.25
	return glisse(vue(DR + V3(1.8, 5.8, 6.0), DR + V3(0.2, 3.3, -3)), vue(DR + V3(1.6, 5.2, 3.6), DR + V3(0.4, 3.5, -3)), k), 50
end)
-- 22. Je suis entré doucement dans son bureau. Il était debout, à côté de sa table.
plan(T(22), function(t, k, d)
	nuitDir(); flou(8)
	local f = doux(k01(d, 0, 2.2))
	if f < 1 then marche(HE, PORTE_DIR, HE_DIR, f, t, {yeux = "op_malin", bouche = "op_sourire", vite = 0.8})
	else herosDir(t) end
	directeur(t, {lac = lerp(0, vers(DI_POS, HE_DIR), doux(k01(d, 1.6, 2.6)))})
	return VUE_DESK(k), 54
end)
-- 23. « Tu as trouvé quelque chose ? »
plan(T(23), function(t, k, d)
	nuitDir(); flou(3)
	herosDir(t)
	directeur(t, {voix = "directeur"})
	return face(DI, lerp(3.2, 2.8, doux(k)), 0.15, 0.3, -0.3), 44
end)
-- 24. J'ai souri. En fait, j'ai tout trouvé.
plan(T(24), function(t, k, d)
	nuitDir(); flou(3)
	herosDir(t, {yeux = "op_malin", bouche = "op_smirk"})
	directeur(t)
	return face(HE, lerp(3.0, 2.6, doux(k)), 0.15, -0.3, -0.3), 44
end)
-- 25. Le tueur se servait du code d'un employé pour contrôler le bâtiment.
plan(T(25), function(t, k, d)
	lum("bureau"); flou(4)
	ecranTexte("Grand", GRAND, "ACCÈS AUTORISÉ : CODE EMPLOYÉ N° 0471", C(20, 60, 120))
	return glisse(vue(GRAND.Position + V3(0.2, 0.1, 7.4), GRAND.Position), vue(GRAND.Position + V3(0, 0, 5.8), GRAND.Position), k), 46
end)
-- 26. Mais une seule personne avait accès à tous les services, à toutes les caméras et à toutes les enquêtes secrètes.
local PLAQUE = DR + V3(-1.2, 2.85, -1.75)
plan(T(26), function(t, k, d)
	nuitDir(); flou(2.6)
	herosDir(t); directeur(t, {pos = DR + V3(-3.8, 0, 0.4)})
	if d < 2.4 then return glisse(vue(PLAQUE + V3(0.9, 1.2, 4.4), PLAQUE), vue(PLAQUE + V3(0.7, 1.0, 3.6), PLAQUE), k01(d, 0, 2.4)), 44 end
	return face(DI, 3.0, 0.15, 0.3, -0.3), 44
end)
-- 27. Le directeur.
plan(T(27), function(t, k, d)
	nuitDir(); flou(2.4)
	herosDir(t); directeur(t, {yeux = "op_sourcil", bouche = "op_ligne"})
	return face(DI, lerp(2.7, 2.2, doux(k)), 0.15, 0.2, -0.25), 42
end)
-- 28. Il a éclaté de rire.
plan(T(28), function(t, k, d)
	nuitDir(); flou(3)
	herosDir(t, {yeux = "op_sourcil", bouche = "op_ligne"}); directeur(t, {rire = true})
	return face(DI, lerp(3.9, 3.5, doux(k)), 0.15, 0.3, -0.15), 46
end)
-- 29. Puis il a sorti de son tiroir un petit masque noir, avec le smiley rouge dessus.
plan(T(29), function(t, k, d)
	nuitDir(); flou(3)
	local sort = d > 1.0
	directeur(t, {lac = 180, a = sort and {RightShoulder = {95, 0, 10}, RightElbow = {40, 0, 0}} or {RightShoulder = {40, 0, 0}, Waist = {20, 0, 0}}, bouche = "op_smirk"})
	masque(MASQUE:Lerp(DR + V3(-2.0, 3.0, 0.6), 1 - doux(k01(d, 0.3, 1.2))))
	return glisse(vue(MASQUE + V3(0.4, 0.3, 4.2), MASQUE), vue(MASQUE + V3(0.2, 0.1, 2.8), MASQUE), k01(d, 1.0, 2.7)), 44
end)
-- 30. Il a tout avoué.
plan(T(30), function(t, k, d)
	nuitDir(); flou(3)
	directeur(t, {lac = 180, a = {RightShoulder = {50, 0, 10}, RightElbow = {60, 0, 0}}, bouche = "op_smirk"})
	masque(main(DI).Position + V3(0, 0.4, 0.5))
	return face(DI, 3.4, 0.15, 0, -0.3), 46
end)
-- 31. C'était lui qui sabotait chaque enquête de l'intérieur, et qui se servait du costaud pour nous mener en bateau.
plan(T(31), function(t, k, d)
	nuitDir(); flou(8)
	local p = DI_POS:Lerp(DR + V3(-0.6, 0, 1.4), doux(k01(d, 0, 1.8)))
	directeur(t, {pos = p, a = MONTRE, bouche = "op_smirk"})
	herosDir(t, {lac = vers(HE_DIR, p), yeux = "op_sourcil", bouche = "op_ligne"})
	return glisse(vue(DR + V3(6.4, 10, 6.0), DR + V3(-1.0, 3.0, 0)), vue(DR + V3(6.0, 9.6, 5.4), DR + V3(-1.0, 3.0, 0)), k), 52
end)
-- 32. Mais il avait fait une erreur. Il croyait que j'enquêtais sur lui.
local DI_P2 = DR + V3(-0.6, 0, 1.4)
plan(T(32), function(t, k, d)
	nuitDir(); flou(2.6)
	directeur(t, {pos = DI_P2})
	herosDir(t, {lac = vers(HE_DIR, DI_P2), yeux = "op_malin", bouche = "op_smirk"})
	return face(HE, lerp(2.9, 2.5, doux(k)), 0.15, -0.3, -0.3), 44
end)
-- 33. En réalité, je le surveillais depuis le début.
plan(T(33), function(t, k, d)
	lum("surveillance")
	directeur(t, {pos = DI_P2})
	herosDir(t, {lac = vers(HE_DIR, DI_P2), yeux = "op_malin", bouche = "op_smirk"})
	local cf = vue(DR + V3(6.6, 10.2, 6.6), DR + V3(0.4, 2.6, 0.6))
	local fov = lerp(56, 44, doux(k))
	rec(cf, fov, t)
	return cf, fov
end)
-- 34. La cheffe, l'interrogateur et la rousse sont entrés.
local CH_DIR, CHO_DIR, RO_DIR = DR + V3(0.8, 0, 4.4), DR + V3(3.3, 0, 6.6), DR + V3(5.0, 0, 4.2)
local function equipeEntre(t, f)
	marche(CH, PORTE_DIR, CH_DIR, math.min(1, f * 1.2), t, {yeux = "op_sourcil", bouche = "op_ligne", vite = 1.2})
	marche(CHO, PORTE_DIR + V3(0, 0, 1.6), CHO_DIR, math.min(1, math.max(0, f * 1.3 - 0.2)), t + 0.2, {yeux = "op_colere", bouche = "op_ligne", vite = 1.2})
	marche(RO, PORTE_DIR + V3(0, 0, 3), RO_DIR, math.max(0, f * 1.4 - 0.4), t + 0.4, {yeux = "op_surpris", bouche = "op_o", vite = 1.2, ouverts = true})
end
plan(T(34), function(t, k, d)
	nuitDir(); flou(8)
	directeur(t, {pos = DI_P2, lac = 160, yeux = "op_surpris", bouche = "op_o", ouverts = true})
	herosDir(t, {lac = vers(HE_DIR, DI_P2)})
	equipeEntre(t, doux(k01(d, 0, 2.0)))
	return VUE_DESK(k), 54
end)
-- 35. Il a voulu s'enfuir, mais l'interrogateur a bloqué la porte, et la cheffe lui a passé les menottes.
plan(T(35), function(t, k, d)
	nuitDir(); flou(7)
	local fuite = doux(k01(d, 0, 1.2))
	local p = DI_P2:Lerp(DR + V3(2.2, 0, 4.8), fuite)
	local pinces = t > 82.2
	if fuite < 1 then marche(DI, DI_P2, DR + V3(2.2, 0, 4.8), fuite, t, {yeux = "op_peur", bouche = "op_cri", ouverts = true, vite = 1.8})
	else directeur(t, {pos = p, lac = 180, a = pinces and MENOTTES or nil, yeux = "op_colere", bouche = "op_inquiet"}) end
	if pinces then menottes(DI) end
	vit(CHO, CHO_DIR, 0, t, {a = {RightShoulder = {80, 0, 30}, LeftShoulder = {80, 0, -30}}, yeux = "op_colere", bouche = "op_ligne"})
	local chp = CH_DIR:Lerp(p + V3(-1.4, 0, -1.2), doux(k01(d, 1.4, 2.6)))
	vit(CH, chp, vers(chp, p), t, {a = MONTRE, yeux = "op_colere", bouche = "op_ligne"})
	vit(RO, RO_DIR, vers(RO_DIR, p), t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	herosDir(t, {lac = vers(HE_DIR, p), yeux = "op_malin", bouche = "op_smirk"})
	return glisse(vue(DR + V3(6.6, 7.8, 0.2), DR + V3(1.8, 3.2, 5.4)), vue(DR + V3(6.4, 7.6, 0.6), DR + V3(1.8, 3.2, 5.4)), k), 54
end)
-- 36. Quelques minutes plus tard, on a ramené le costaud.
local DI_PRIS = DR + V3(2.2, 0, 4.8)
local RI_DIR = DR + V3(5.4, 0, 0.6)
local function arrete(t, o)
	o = o or {}
	directeur(t, {pos = DI_PRIS, lac = o.lacDi or 0, a = MENOTTES, yeux = o.yeuxDi or "op_sourcil", bouche = o.boucheDi or "op_ligne", rire = o.rireDi, voix = o.voixDi})
	menottes(DI)
	vit(CH, DI_PRIS + V3(-1.4, 0, 1.2), vers(DI_PRIS + V3(-1.4, 0, 1.2), DI_PRIS), t, {a = BRAS_CROISES, yeux = "op_sourcil", bouche = "op_ligne"})
end
plan(T(36), function(t, k, d)
	nuitDir(); flou(8)
	arrete(t)
	local f = doux(k01(d, 0, 1.6))
	local tete_basse = {Neck = {28, 0, 0}}
	if f < 1 then marche(RI, PORTE_DIR, RI_DIR, f, t, {a = tete_basse, yeux = "op_inquiet", bouche = "op_inquiet", vite = 0.8})
	else vit(RI, RI_DIR, vers(RI_DIR, HE_DIR), t, {a = tete_basse, yeux = "op_inquiet", bouche = "op_inquiet"}) end
	herosDir(t, {lac = vers(HE_DIR, RI_DIR)})
	return VUE_DESK(k), 54
end)
-- 37. Je lui ai demandé : tu croyais vraiment pouvoir me tromper ?
plan(T(37), function(t, k, d)
	nuitDir(); flou(3)
	arrete(t)
	vit(RI, RI_DIR, vers(RI_DIR, HE_DIR), t, {yeux = "op_inquiet", bouche = "op_inquiet"})
	herosDir(t, {lac = vers(HE_DIR, RI_DIR), yeux = "op_malin", bouche = "op_smirk"})
	return face(HE, lerp(2.9, 2.5, doux(k)), 0.15, -0.3, -0.3), 44
end)
-- 38. Il a baissé la tête.
plan(T(38), function(t, k, d)
	nuitDir(); flou(3)
	arrete(t)
	vit(RI, RI_DIR, vers(RI_DIR, HE_DIR), t, {a = {Neck = {lerp(0, 30, doux(k01(d, 0, 0.5))), 0, 0}}, yeux = "op_inquiet", bouche = "op_inquiet"})
	herosDir(t, {lac = vers(HE_DIR, RI_DIR)})
	return face(RI, 3.2, 0.1, 0.2, -0.4), 44
end)
-- 39. Mais au moment où on pensait que c'était fini, la rousse est arrivée en courant.
plan(T(39), function(t, k, d)
	nuitDir(); flou(8)
	arrete(t)
	vit(RI, RI_DIR, vers(RI_DIR, HE_DIR), t, {a = {Neck = {30, 0, 0}}, yeux = "op_inquiet", bouche = "op_inquiet"})
	herosDir(t, {lac = vers(HE_DIR, PORTE_DIR)})
	marche(RO, PORTE_DIR + V3(0, 0, 2), DR + V3(4.6, 0, 6.2), doux(k01(d, 0.6, 2.0)), t, {yeux = "op_peur", bouche = "op_o", vite = 1.9, ouverts = true})
	return VUE_DESK(k), 54
end)
-- 40. Le message de minuit ne venait pas du bureau du directeur.
local RO_P2 = DR + V3(4.6, 0, 6.2)
plan(T(40), function(t, k, d)
	nuitDir(); flou(3)
	arrete(t)
	herosDir(t, {lac = vers(HE_DIR, RO_P2), yeux = "op_sourcil", bouche = "op_ligne"})
	vit(RO, RO_P2, vers(RO_P2, HE_DIR), t, {yeux = "op_peur", bouche = "op_o", ouverts = true})
	return face(RO, lerp(3.2, 2.8, doux(k)), 0.1, -0.3, -0.3), 44
end)
-- 41. Il venait d'un endroit inconnu, envoyé quelques secondes avant son arrestation.
plan(T(41), function(t, k, d)
	nuitDir(); flou(3)
	ecranTexte("Dir", DIRDALLE, "SOURCE : INCONNUE", (math.floor(t * 3) % 2 == 0) and C(150, 16, 16) or C(80, 10, 10))
	return glisse(vue(DIRDALLE.Position + V3(0.2, 0.1, 5.6), DIRDALLE.Position), vue(DIRDALLE.Position + V3(0, 0, 4.8), DIRDALLE.Position), k), 46
end)
-- 42. Sur l'écran, un dernier message est apparu.
plan(T(42), function(t, k, d)
	nuitDir(); flou(3)
	ecran("Dir", DIRDALLE, {smiley = true, k = doux(k01(d, 0.1, 1.3))})
	lueurRouge(DIRDALLE.Position + V3(0, 0, 1))
	return vue(DIRDALLE.Position + V3(0.1, 0.05, 3.0), DIRDALLE.Position), 46
end)
-- 43. « Bien joué, petit génie. Mais tu as attrapé le mauvais. »
plan(T(43), function(t, k, d)
	nuitDir(); flou(3)
	ecran("Dir", DIRDALLE, {smiley = true, texte = "BIEN JOUÉ, PETIT GÉNIE. MAIS TU AS ATTRAPÉ LE MAUVAIS."})
	lueurRouge(DIRDALLE.Position + V3(0, 0, 1))
	return secousse(glisse(vue(DIRDALLE.Position + V3(0.1, 0.05, 3.0), DIRDALLE.Position), vue(DIRDALLE.Position + V3(0, 0, 2.5), DIRDALLE.Position), k), t, 0.015), 46
end)
-- 44. Mon sourire a disparu.
plan(T(44), function(t, k, d)
	nuitDir(); flou(2.4)
	local tombe = t > 103.4
	arrete(t)
	herosDir(t, {lac = vers(HE_DIR, DIRDALLE.Position), yeux = tombe and "op_inquiet" or "op_malin", bouche = tombe and "op_inquiet" or "op_smirk"})
	lueurRouge(DIRDALLE.Position + V3(0, 0, 1))
	return face(HE, lerp(2.6, 2.1, doux(k)), 0.15, 0, -0.2), 42
end)
-- 45. Je me suis tourné vers le directeur. Il s'est mis à rire, et il a murmuré :
plan(T(45), function(t, k, d)
	nuitDir(); flou(3); L.ExposureCompensation = -0.7
	arrete(t, {lacDi = vers(DI_PRIS, HE_DIR), rireDi = t > 106.1})
	herosDir(t, {lac = lerp(vers(HE_DIR, DIRDALLE.Position), vers(HE_DIR, DI_PRIS), doux(k01(d, 0, 0.6))), yeux = "op_inquiet", bouche = "op_inquiet"})
	return glisse(vue(DR + V3(0.0, 5.0, 1.6), tete(DI)), vue(DR + V3(0.3, 4.9, 2.2), tete(DI)), k), 46
end)
-- 46. « Maintenant, tu comprends. »
plan(T(46), function(t, k, d)
	nuitDir(); flou(2.4); L.ExposureCompensation = -1.0
	arrete(t, {lacDi = vers(DI_PRIS, HE_DIR), voixDi = "directeur", boucheDi = "op_smirk"})
	herosDir(t, {lac = vers(HE_DIR, DI_PRIS), yeux = "op_inquiet", bouche = "op_inquiet"})
	return glisse(vue(DR + V3(0.5, 4.9, 2.4), tete(DI)), vue(DR + V3(0.9, 4.8, 3.0), tete(DI)), k), 42
end)

-- ================================================================ 5. le vrai tueur court toujours
-- 47. Ce n'était pas lui, le cerveau. Juste un pion de plus dans son jeu.
plan(T(47), function(t, k, d)
	nuitBureau(); flou(6); L.ExposureCompensation = 0.4
	return glisse(vue(B0 + V3(16.2, 5.9, 1.0), SMILEY_TAB), vue(B0 + V3(18.0, 6.3, 3.6), SMILEY_TAB), k), 50
end)
-- 48. Et le vrai tueur au smiley rouge est toujours dehors.
plan(T(48), function(t, k, d)
	lum("nuit"); flou(14); L.ExposureCompensation = -0.5
	marche(FL, RU + V3(-14, 0, -8.6), RU + V3(-34, 0, -9.2), k, t, {vite = 0.9})
	silhouette(FL)
	return glisse(vue(RU + V3(-17, 4.6, 1.5), SMILEY_RUE), vue(RU + V3(-13, 6, 8), RU + V3(-24, 3.8, -11)), k), 54
end)
end
