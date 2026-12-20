-- « Dans mon monde… » épisode 5 (Le Mentaliste, partie 2) : les plans. Même moteur et mêmes décors que la partie 1
-- (C04 / C04Decors). La salle d'interrogatoire a reçu un mur avant avec une porte (le héros entre par là) et la glace
-- sans tain est sur le mur de droite (+X). Lacet 180 = regarde vers +Z, 0 = vers -Z, -90 = vers +X.
-- Règle (26/11/2026) : aucune caméra ne regarde vers un vide ; un sujet occupe le cadre, rien de collé à l'objectif.
return function(_)
local lum, flou, vit, assis, marche, vue, face, glisse, secousse = _.lum, _.flou, _.vit, _.assis, _.marche, _.vue, _.face, _.glisse, _.secousse
local tete, vers, tasse, sandwich, smiley, ecran, gyros, rec = _.tete, _.vers, _.tasse, _.sandwich, _.smiley, _.ecran, _.gyros, _.rec
local plan, T, somme = _.plan, _.T, _.somme
local BRAS_CROISES, TASSE, BOIT, MONTRE, MANGE, TAPE = _.BRAS_CROISES, _.TASSE, _.BOIT, _.MONTRE, _.MANGE, _.TAPE
local P, DEC, DECO, doux, lerp, k01 = _.P, _.DEC, _.DECO, _.doux, _.lerp, _.k01
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
local HE, CH, CHO, RI, RO, S3 = "MT_Heros", "MT_Cheffe", "MT_Cho", "MT_Rigsby", "MT_Rousse", "MT_S3"
local S0, B0, IT, RU = DEC.SALON, DEC.BUREAU, DEC.INTERRO, DEC.RUE
local GRAND = DECO.Bureau.GrandDalle
local SMILEY_RUE = RU + V3(-22.5, 4, -11.9)

-- ---------------------------------------------------------------- aides propres à l'épisode
--- écran noir collé à l'objectif (coupure de courant)
local function noir(cf)
	P.bloc("Noir", cf * CFrame.new(0, 0, -0.5), V3(4, 4, 0.02), C(0, 0, 0), Enum.Material.SmoothPlastic)
end
--- bord blanc d'une vieille photo, collé à l'objectif, et teinte sépia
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
--- lueur rouge du grand écran de la rousse
local function lueurRouge()
	local b = P.bloc("LueurEcran", CFrame.new(GRAND.Position + V3(0, 0, 1.2)), V3(0.1, 0.1, 0.1), C(255, 40, 40), Enum.Material.SmoothPlastic)
	b.Transparency = 1
	if not b:FindFirstChild("L") then local l = Instance.new("PointLight"); l.Name = "L"; l.Color = C(255, 50, 50); l.Range = 10; l.Brightness = 1.4; l.Shadows = false; l.Parent = b end
end
--- écran de la rousse : texte seul, en grand (le panneau d'ecran() est trop petit sans smiley)
local function ecranTexte(texte, fond)
	local cf = GRAND.CFrame * CFrame.Angles(0, math.pi, 0)
	local sx, sy = GRAND.Size.X, GRAND.Size.Y
	P.bloc("GrandTFond", cf * CFrame.new(0, 0, -0.03), V3(sx, sy, 0.02), fond, Enum.Material.SmoothPlastic)
	local p = P.panneau("GrandTTxt", cf * CFrame.new(0, 0, -0.05), V3(sx * 0.86, sy * 0.7, 0.02), texte, fond, C(250, 250, 250), Enum.Font.GothamBlack)
	p.G.T.TextWrapped = true
end
--- gyrophare d'alarme au plafond du bureau (clignote)
local function alarme(t)
	local on = math.floor(t * 4) % 2 == 0
	local b = P.bloc("Alarme", CFrame.new(B0 + V3(-8, 9.6, -1)), V3(0.8, 0.5, 0.8), on and C(255, 30, 30) or C(90, 20, 20), Enum.Material.Neon)
	if not b:FindFirstChild("L") then local l = Instance.new("PointLight"); l.Name = "L"; l.Color = C(255, 40, 40); l.Range = 26; l.Shadows = false; l.Parent = b end
	b.L.Brightness = on and 2.2 or 0
end

-- ---------------------------------------------------------------- repères
local SIEGE = IT + V3(0, 1.8, -4.4)                 -- le suspect, seul, chaise du milieu (regarde vers +Z)
local HE_IT = IT + V3(0.8, 0, 1.6)
local CHO_IT = IT + V3(-4.2, 0, -0.6)
local CH_IT = IT + V3(-6.2, 0, -1.8)
local PORTE = IT + V3(2.5, 0, 11)
local GLACE = IT + V3(8.6, 5.4, -1)
local PHOTO = IT + V3(0.4, 2.68, -1.8)
local function photoTable()
	P.bloc("PhotoT", CFrame.new(PHOTO) * CFrame.Angles(0, math.rad(12), 0), V3(1.0, 0.03, 0.75), C(240, 238, 232))
	P.bloc("PhotoTImg", CFrame.new(PHOTO + V3(0, 0.02, 0.04)) * CFrame.Angles(0, math.rad(12), 0), V3(0.82, 0.02, 0.52), C(70, 60, 54))
end
local function suspectAssis(t, o)
	o = o or {}
	assis(S3, SIEGE, 180, t, {a = o.a, yeux = o.yeux or "op_normal", bouche = o.bouche or "op_ligne", extra = o.sueur and "extra_op_sueur" or false, ouverts = o.ouverts})
end
local function cheffeIT(t, o)
	o = o or {}
	vit(CH, CH_IT, vers(CH_IT, IT + V3(0, 0, -1)), t, {a = o.a or BRAS_CROISES, yeux = o.yeux or "op_sourcil", bouche = o.bouche or "op_ligne", ouverts = o.ouverts})
end
local function choIT(t, o)
	o = o or {}
	vit(CHO, o.pos or CHO_IT, vers(o.pos or CHO_IT, SIEGE), t, {a = o.a or BRAS_CROISES, yeux = o.yeux or "op_normal", bouche = "op_ligne", ouverts = o.ouverts})
end
local function herosIT(t, o)
	o = o or {}
	vit(HE, HE_IT, vers(HE_IT, SIEGE), t, {a = o.a, yeux = o.yeux or "op_malin", bouche = o.bouche or "op_sourire", ouverts = o.ouverts})
end

-- bureau : la rousse et son grand écran
local RO_SIEGE = B0 + V3(12, 1.8, -6.1)
local POS_ECRAN = {[CH] = B0 + V3(10.2, 0, -3.8), [HE] = B0 + V3(14, 0, -3.4)}
local function rousse(t, o)
	o = o or {}
	assis(RO, RO_SIEGE, 0, t, {a = o.a or TAPE, yeux = o.yeux or "op_normal", bouche = o.bouche or "op_ligne", ouverts = o.ouverts})
end
local function equipeFond(t)
	vit(CHO, B0 + V3(-4, 0, -4.8), 175, t, {a = BRAS_CROISES, yeux = "op_normal", bouche = "op_ligne"})
	vit(RI, B0 + V3(4, 0, -4.8), 160, t, {a = MANGE, yeux = "op_normal", bouche = (math.floor(t * 3) % 2 == 0) and "op_o" or "op_sourire"})
	sandwich("SR", RI)
end

-- ================================================================ 1. la rue, le smiley
-- 1. Dans mon monde, le tueur au smiley rouge court toujours.
plan(0, function(t, k, d)
	lum("nuit"); flou(6); gyros(t)
	return glisse(vue(SMILEY_RUE + V3(1.2, 0.4, 9), SMILEY_RUE), vue(SMILEY_RUE + V3(0.4, 0.2, 5.4), SMILEY_RUE), k), 50
end)
-- 2. Et depuis son dernier message, je savais que cette enquête était devenue personnelle.
plan(T(2), function(t, k, d)
	lum("bureau"); flou(2.4)
	vit(HE, POS_ECRAN[HE], vers(POS_ECRAN[HE], GRAND.Position) + 25, t, {yeux = "op_inquiet", bouche = "op_inquiet"})
	vit(CH, POS_ECRAN[CH], vers(POS_ECRAN[CH], GRAND.Position), t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	ecran("Grand", GRAND, {smiley = true, texte = "JE SAIS CE QUE TU AS FAIT IL Y A DES ANNÉES."})
	lueurRouge()
	return face(HE, lerp(2.8, 2.3, doux(k)), 0.15, 0, -0.2), 44
end)

-- ================================================================ 2. l'interrogatoire
-- 3. On venait d'arrêter un suspect, mais je n'étais pas convaincu que c'était le vrai tueur.
plan(T(3), function(t, k, d)
	lum("interro"); flou(9)
	suspectAssis(t)
	return glisse(vue(IT + V3(4.2, 5.6, 4.2), IT + V3(0, 3.6, -4.4)), vue(IT + V3(3.6, 5.4, 3.4), IT + V3(0, 3.7, -4.4)), k), 52
end)
-- 4. Le lendemain matin, la cheffe l'a fait entrer dans la salle d'interrogatoire.
plan(T(4), function(t, k, d)
	lum("interro"); flou(8)
	local f = doux(k01(d, 0, 2.3))
	marche(S3, IT + V3(2.2, 0, 10.5), IT + V3(0.9, 0, 2.8), f, t, {yeux = "op_inquiet", bouche = "op_ligne", vite = 1.0})
	marche(CH, IT + V3(3.0, 0, 13), IT + V3(2.8, 0, 5.0), f, t + 0.3, {yeux = "op_sourcil", bouche = "op_ligne", vite = 1.0})
	return vue(IT + V3(-3.8, 6.0, -6.6), IT + V3(1.6, 3.2, 4)), 54
end)
-- 5. L'interrogateur qui ne sourit jamais l'a questionné pendant des heures, mais l'homme refusait de dire un mot.
plan(T(5), function(t, k, d)
	lum("interro"); flou(4)
	suspectAssis(t, {yeux = "op_sourcil"})
	local penche = 18 + math.sin(t * 1.5) * 6
	choIT(t, {pos = IT + V3(-0.9, 0, 1.6), a = {Waist = {penche, 0, 0}, RightShoulder = {70, 0, 0}, LeftShoulder = {70, 0, 0}}, yeux = "op_colere"})
	cheffeIT(t)
	if d < 1.7 then return vue(IT + V3(-2.6, 5.4, -3.6), tete(CHO)), 46 end
	return face(S3, lerp(4.0, 3.5, doux(k01(d, 1.7, 3.2))), 0.1, 0, -0.3), 44
end)
-- 6. Alors j'ai essayé autre chose.
plan(T(6), function(t, k, d)
	lum("bureau"); flou(3)
	vit(HE, B0 + V3(-10.4, 0, -1.4), 180, t, {a = d < 0.6 and BOIT or TASSE, yeux = "op_malin", bouche = "op_smirk"})
	tasse("TH", HE)
	return face(HE, lerp(3.0, 2.6, doux(k)), 0.15, 0.3, -0.3), 44
end)
-- 7. Je suis entré, j'ai posé une photo sur la table, et je lui ai dit :
plan(T(7), function(t, k, d)
	lum("interro"); flou(7)
	suspectAssis(t)
	choIT(t); cheffeIT(t)
	local f = doux(k01(d, 0, 1.2))
	if f < 1 then marche(HE, PORTE, HE_IT, f, t, {yeux = "op_malin", bouche = "op_sourire"})
	else herosIT(t, {a = {RightShoulder = {lerp(0, 50, k01(d, 1.2, 1.5)), 0, 0}, Waist = {10, 0, 0}}}) end
	if d > 1.4 then photoTable() end
	return vue(IT + V3(-5.6, 6.4, 6.6), IT + V3(1.4, 2.8, -0.6)), 54
end)
-- 8. le tueur sait que tu l'as trahi. Il nous a déjà envoyé ton nom.
plan(T(8), function(t, k, d)
	lum("interro"); flou(4)
	suspectAssis(t, {yeux = "op_inquiet"})
	choIT(t); cheffeIT(t)
	herosIT(t, {a = {Waist = {22, 0, 0}, RightShoulder = {55, 0, 8}}, yeux = "op_malin", bouche = "op_smirk"})
	photoTable()
	return glisse(vue(IT + V3(-2.8, 5.2, -3.4), tete(HE)), vue(IT + V3(-2.6, 5.1, -3.0), tete(HE)), k), 46
end)
-- 9. Le suspect s'est mis à transpirer.
plan(T(9), function(t, k, d)
	lum("interro"); flou(2.4)
	suspectAssis(t, {yeux = "op_peur", bouche = "op_inquiet", sueur = true})
	herosIT(t, {a = {Waist = {22, 0, 0}}})
	photoTable()
	return face(S3, lerp(3.9, 3.3, doux(k)), 0.1, 0, -0.3), 44
end)
-- 10. La cheffe ne comprenait rien, mais j'ai continué.
plan(T(10), function(t, k, d)
	lum("interro"); flou(3)
	suspectAssis(t, {yeux = "op_peur", bouche = "op_inquiet", sueur = true})
	herosIT(t, {a = {Waist = {22, 0, 0}}})
	cheffeIT(t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	photoTable()
	return face(CH, lerp(3.1, 2.7, doux(k)), 0.1, 0.4, -0.25), 44
end)
-- 11. Je lui ai dit qu'on avait trouvé un message secret du tueur, et qu'il parlait de quelqu'un dans nos propres bureaux.
plan(T(11), function(t, k, d)
	lum("interro"); flou(5)
	suspectAssis(t, {yeux = "op_peur", bouche = "op_inquiet", sueur = true})
	herosIT(t, {a = {Waist = {18, 0, 0}, RightShoulder = {60 + math.max(0, math.sin(t * 6)) * 10, 0, 0}}, yeux = "op_malin", bouche = "op_smirk"})
	choIT(t); cheffeIT(t)
	photoTable()
	return glisse(vue(IT + V3(1.8, 7.0, 4.6), IT + V3(0, 4.2, -4.4)), vue(IT + V3(1.6, 6.8, 4.0), IT + V3(0, 4.2, -4.4)), k), 50
end)
-- 12. Le suspect a tout de suite regardé vers la vitre sans tain.
plan(T(12), function(t, k, d)
	lum("interro"); flou(3)
	local tour = lerp(0, 65, doux(k01(d, 0.1, 0.6)))
	suspectAssis(t, {a = {Neck = {0, tour, 0}}, yeux = "op_peur", bouche = "op_o", sueur = true, ouverts = true})
	herosIT(t, {a = {Waist = {18, 0, 0}}})
	photoTable()
	if d < 1.0 then return face(S3, 4.4, 0.1, 0, -0.3), 44 end
	return glisse(vue(IT + V3(2.4, 5.4, -3.0), GLACE), vue(IT + V3(3.4, 5.4, -2.6), GLACE), k01(d, 1.0, 1.9)), 46
end)
-- 13. J'ai souri.
plan(T(13), function(t, k, d)
	lum("interro"); flou(2.4)
	suspectAssis(t, {a = {Neck = {0, 65, 0}}, yeux = "op_peur", bouche = "op_o", sueur = true})
	herosIT(t, {yeux = "op_malin", bouche = "op_sourire"})
	photoTable()
	return face(HE, 2.5, 0.15, 0.3, -0.3), 42
end)
-- 14. Il venait de nous avouer qu'il savait que quelqu'un nous observait.
plan(T(14), function(t, k, d)
	lum("interro"); flou(4)
	suspectAssis(t, {a = {Neck = {0, 65, 0}}, yeux = "op_peur", bouche = "op_inquiet", sueur = true})
	herosIT(t); choIT(t); cheffeIT(t)
	photoTable()
	return glisse(vue(IT + V3(6.4, 7.0, -3.6), tete(S3)), vue(IT + V3(5.6, 6.8, -3.9), tete(S3)), k), 42
end)
-- 15. Mais avant qu'on puisse continuer, les lumières se sont éteintes d'un coup.
local VUE_LARGE = function(k) return glisse(vue(IT + V3(5.6, 7.6, 4.2), IT + V3(-0.6, 2.8, -3.8)), vue(IT + V3(5.2, 7.4, 3.8), IT + V3(-0.6, 2.8, -3.8)), k) end
plan(T(15), function(t, k, d)
	lum("interro"); flou(9)
	suspectAssis(t, {yeux = "op_peur", bouche = "op_inquiet", sueur = true})
	herosIT(t); choIT(t); cheffeIT(t)
	photoTable()
	local cf = VUE_LARGE(k)
	local te = 34.45 - T(15)
	if d > te or (d > te - 0.35 and d < te - 0.25) then noir(cf) end   -- un vacillement, puis le noir
	return cf, 54
end)
-- 16. Quand elles se sont rallumées, le suspect avait disparu.
plan(T(16), function(t, k, d)
	lum("interro"); flou(9)
	herosIT(t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	choIT(t, {yeux = "op_surpris", ouverts = true}); cheffeIT(t, {a = {}, yeux = "op_surpris", bouche = "op_o", ouverts = true})
	photoTable()
	local cf = VUE_LARGE(1)
	if d < 0.36 then noir(cf) end
	return cf, 54
end)
-- 17. Et un nouveau smiley rouge était dessiné sur le mur.
plan(T(17), function(t, k, d)
	lum("interro"); flou(6)
	herosIT(t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	smiley("MurSmiley", CFrame.new(IT + V3(0, 6.0, -8.62)) * CFrame.Angles(0, math.pi, 0), 1.7)
	return glisse(vue(IT + V3(0.6, 5.4, 1.2), IT + V3(0, 5.8, -8.6)), vue(IT + V3(0.3, 5.8, -2.4), IT + V3(0, 6.0, -8.6)), k), 50
end)

-- ================================================================ 3. les caméras, le code, le bâtiment fermé
-- 18. La rousse a vérifié les caméras : quelqu'un avait coupé à distance toute la sécurité du bâtiment.
plan(T(18), function(t, k, d)
	lum("bureau"); flou(3)
	local avant = d < 1.4
	if avant then rousse(t, {yeux = "op_sourcil"}) end
	ecranTexte("SÉCURITÉ DÉSACTIVÉE À DISTANCE", (math.floor(t * 3) % 2 == 0) and C(150, 16, 16) or C(80, 10, 10))
	if avant then return vue(B0 + V3(12.6, 6.9, -8.5), tete(RO)), 50 end
	return glisse(vue(GRAND.Position + V3(0.3, 0.2, 8.8), GRAND.Position), vue(GRAND.Position + V3(0.1, 0.1, 7.8), GRAND.Position), k01(d, 1.4, 3.1)), 46
end)
-- 19. Puis elle a trouvé quelque chose d'encore plus bizarre.
plan(T(19), function(t, k, d)
	lum("bureau"); flou(2.4)
	rousse(t, {a = {}, yeux = "op_surpris", bouche = "op_o", ouverts = true})
	ecranTexte("ACCÈS AUTORISÉ", C(20, 60, 120))
	return vue(B0 + V3(12.5, 6.8, lerp(-8.5, -8.1, doux(k))), tete(RO)), 48
end)
-- 20. Le système avait été ouvert avec le code personnel d'un employé.
plan(T(20), function(t, k, d)
	lum("bureau"); flou(4)
	ecranTexte("ACCÈS AUTORISÉ : CODE EMPLOYÉ N° 0471", C(20, 60, 120))
	return glisse(vue(GRAND.Position + V3(0.2, 0.1, 7.4), GRAND.Position), vue(GRAND.Position + V3(0, 0, 5.6), GRAND.Position), k), 46
end)
-- 21. La cheffe a aussitôt fait fermer le bâtiment. Personne ne sortait.
plan(T(21), function(t, k, d)
	lum("bureau"); flou(4); alarme(t)
	L.ExposureCompensation = -1.2
	vit(CH, B0 + V3(-12, 0, -4.4), 180, t, {a = MONTRE, yeux = "op_colere", bouche = "op_grand_o"})
	equipeFond(t)
	return face(CH, lerp(3.4, 2.9, doux(k)), 0.1, 0.5, -0.3), 46
end)

-- ================================================================ 4. l'enveloppe, la photo
-- 22. En regardant les images, j'ai remarqué un tout petit détail.
plan(T(22), function(t, k, d)
	lum("bureau"); flou(2.4)
	vit(HE, POS_ECRAN[HE], vers(POS_ECRAN[HE], GRAND.Position), t, {a = TASSE, yeux = "op_sourcil", bouche = "op_ligne"})
	tasse("TH", HE)
	ecran("Grand", GRAND, {fond = C(70, 74, 80)})
	return face(HE, lerp(2.8, 2.3, doux(k)), 0.15, 0.2, -0.25), 44
end)
-- 23. Juste avant la coupure, quelqu'un avait posé une petite enveloppe noire devant mon bureau.
local TABLE_BASSE = B0 + V3(-14.5, 1.13, 4)
plan(T(23), function(t, k, d)
	lum("surveillance")
	local f = doux(k01(d, 0, 2.0))
	if f < 1 then marche(RI, B0 + V3(-12.6, 0, 2.2), B0 + V3(-18, 0, -7), f, t, {yeux = "op_normal", bouche = "op_ligne", vite = 1.1}) end
	P.bloc("Enveloppe", CFrame.new(TABLE_BASSE) * CFrame.Angles(0, math.rad(18), 0), V3(1.5, 0.05, 1.0), C(14, 14, 16))
	P.bloc("Cachet", CFrame.new(TABLE_BASSE + V3(0, 0.04, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.04, 0.34, 0.34), C(210, 30, 30), nil, Enum.PartType.Cylinder)
	local cf = vue(B0 + V3(-8.5, 10.5, 10.5), TABLE_BASSE + V3(0, 0.6, 0.6))
	local fov = lerp(50, 24, doux(k01(d, 1.2, 2.7)))
	rec(cf, fov, t)
	return cf, fov
end)
-- 24. Dedans, il y avait une vieille photo de moi.
local VIEUX_HE, VIEUX_RI = S0 + V3(-3, 0, 1.5), S0 + V3(-0.9, 0, -0.6)
local function vieillePhoto(t)
	lum("salon"); flou(7.7)
	L.DepthOfField.InFocusRadius = 1.5; L.DepthOfField.FarIntensity = 0.8
	vit(HE, VIEUX_HE, 180, t, {yeux = "op_malin", bouche = "op_sourire", ouverts = true, ampl = 0.2})
	vit(RI, VIEUX_RI, 180, t, {yeux = "op_normal", bouche = "op_ligne", ouverts = true, ampl = 0.2})
end
plan(T(24), function(t, k, d)
	vieillePhoto(t)
	local cf = glisse(vue(S0 + V3(-2.8, 4.2, 9.2), S0 + V3(-2.8, 3.5, 1.0)), vue(S0 + V3(-2.8, 4.1, 8.6), S0 + V3(-2.8, 3.5, 1.0)), k)
	cadrePhoto(cf, 42)
	return cf, 42
end)
-- 25. Au dos, le tueur avait écrit :
local CARTE = TABLE_BASSE + V3(0, 0.05, 0.2)
local function carte(texte)
	P.bloc("Enveloppe", CFrame.new(TABLE_BASSE + V3(0.9, 0, -1.1)) * CFrame.Angles(0, math.rad(18), 0), V3(1.3, 0.05, 0.85), C(14, 14, 16))
	P.panneau("CarteDos", CFrame.lookAt(CARTE, CARTE + V3(0, 1, 0), V3(0, 0, -1)), V3(2.2, 1.5, 0.03), texte, C(238, 232, 218), C(196, 18, 18), Enum.Font.PermanentMarker)
end
plan(T(25), function(t, k, d)
	lum("bureau"); flou(3.6)
	carte("")
	return glisse(vue(CARTE + V3(0, 7.0, 2.0), CARTE), vue(CARTE + V3(0, 6.4, 1.8), CARTE), k), 44
end)
-- 26. « Tu te rapproches, petit génie. »
plan(T(26), function(t, k, d)
	lum("bureau"); flou(3.4)
	carte("TU TE RAPPROCHES, PETIT GÉNIE.")
	return secousse(glisse(vue(CARTE + V3(0, 6.4, 1.8), CARTE), vue(CARTE + V3(0, 5.6, 1.6), CARTE), k), t, 0.02), 44
end)
-- 27. J'ai retourné la photo, et j'ai vu quelqu'un debout derrière moi.
plan(T(27), function(t, k, d)
	vieillePhoto(t)
	local cf = glisse(vue(S0 + V3(-2.8, 4.1, 8.6), S0 + V3(-2.8, 3.5, 1.0)), vue(S0 + V3(-0.9, 3.1, 5.2), S0 + V3(-0.9, 2.85, -0.6)), k01(d, 0.5, 2.0))
	if d > 0.5 then L.DepthOfField.Enabled = false end
	cadrePhoto(cf, 42)
	return cf, 42
end)
-- 28. Quelqu'un que je connaissais très bien.
plan(T(28), function(t, k, d)
	lum("bureau"); flou(2.4)
	L.ExposureCompensation = -1.1
	vit(HE, B0 + V3(-12.4, 0, 4.4), 90, t, {yeux = "op_inquiet", bouche = "op_inquiet", ouverts = true})
	return face(HE, lerp(2.7, 2.0, doux(k)), 0.15, 0, -0.25), 42
end)
-- 29. Et c'est là que j'ai compris : le tueur travaillait peut-être avec nous depuis le début.
plan(T(29), function(t, k, d)
	lum("bureau"); flou(6)
	L.ExposureCompensation = -1.1
	equipeFond(t)
	vit(CH, B0 + V3(-12, 0, -4.4), 170, t, {a = BRAS_CROISES, yeux = "op_sourcil", bouche = "op_ligne"})
	rousse(t)
	return glisse(vue(B0 + V3(-5.6, 6.0, 5.6), B0 + V3(-4, 4.0, -4.8)), vue(B0 + V3(2.4, 5.6, 1.4), B0 + V3(4, 4.2, -4.8)), k), 54
end)
end
