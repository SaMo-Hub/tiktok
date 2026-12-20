-- « Dans mon monde… » épisode 4 (Le Mentaliste, partie 1, adaptation du script de cyro7223, choix de Sacha du 26/11/2026).
-- Méthode animée (comme C03) : image par image à 30 i/s, personnages vivants, accessoires dessinés à chaque image.
-- Troupe : C04Troupe (héros + gilet gris ; cheffe ; interrogateur ; grand costaud ; rousse ; trois suspects ; policier),
-- décors : C04Decors (salon x = 6400, bureau des enquêtes 6500, scène de crime 6600, interrogatoire 6700, rue de nuit
-- 6600 / z = 60). Le héros est le narrateur en voix off (pas de lèvres) ; la cheffe parle à l'image ; le tueur ne se
-- montre jamais : ses messages s'affichent sur les écrans.
-- Tournage : E.tourner2(0, 2046, 0, 0.7) dans t30/, puis E.tourner2(2047, fin, 2047, 0.7) dans t30b/.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.C04Donnees:Clone())
local DEC = require(SS.C04Decors:Clone())
local TR = require(SS.C04Troupe:Clone())
P.donnees(D)
for k, v in pairs(require(SS.KitV8:Clone())) do Kit.CALQUES[k] = v end
P.MEMBRES_DROITS = true
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
for _, c in ipairs({"Bloom", "DepthOfField", "Atmosphere", "ColorCorrection", "SunRays"}) do
	if not L:FindFirstChild(c) then local e = Instance.new(c == "Atmosphere" and "Atmosphere" or (c .. "Effect")); e.Name = c; e.Parent = L end
end
local E = {DUREE = D.duree, FPS = 30}
local function T(i) return P.debut(i) end
local doux, lerp, k01 = P.doux, P.lerp, P.k01

-- ---------------------------------------------------------------- distribution
local Props = workspace:FindFirstChild("Accessoires")
local A = P.Ac
local function installer()
	for _, n in ipairs(TR.NOMS) do if not A:FindFirstChild(n) then TR.creer1(n); task.wait() end end
	if not workspace:FindFirstChild("MT_Decors") then DEC.construire() end
end
installer()
local DECO = workspace.MT_Decors

-- ---------------------------------------------------------------- état restauré à chaque image
local ORIG = {}
local function regle(inst, prop, val)
	ORIG[inst] = ORIG[inst] or {}
	if ORIG[inst][prop] == nil then ORIG[inst][prop] = inst[prop] end
	inst[prop] = val
end
local function restaurer()
	for inst, props in pairs(ORIG) do
		for prop, val in pairs(props) do if inst.Parent then inst[prop] = val end end
	end
	ORIG = {}
end

-- ---------------------------------------------------------------- lumière
local function lum(nom)
	-- « bureau » (intérieur de jour, néons froids), « salon » (fin d'après-midi chaude), « crime » (jour, froid),
	-- « interro » (sombre, la suspension éclaire la table), « nuit » (rue, gyrophares), « nuit_dedans » (bureau la nuit),
	-- « surveillance » (vue de caméra : noir et blanc verdâtre, contraste)
	P.lumiere("jour")
	local cc, at, d = L.ColorCorrection, L.Atmosphere, L.DepthOfField
	L.EnvironmentDiffuseScale = 1; L.EnvironmentSpecularScale = 0.4; L.ShadowSoftness = 0.5
	cc.Saturation = 0.15; cc.Contrast = 0.12; cc.Brightness = 0.01; cc.TintColor = C(244, 246, 255)
	L.Bloom.Intensity = 0.5; L.Bloom.Size = 24; L.Bloom.Threshold = 1.5
	L.SunRays.Enabled = false
	at.Density = 0.18; at.Offset = 0.1; at.Haze = 0.5; at.Glare = 0.2; at.Color = C(220, 226, 240); at.Decay = C(200, 200, 210)
	d.Enabled = true; d.FocusDistance = 14; d.InFocusRadius = 10; d.FarIntensity = 0.25; d.NearIntensity = 0
	L.ClockTime = 13; L.Brightness = 1.6; L.ExposureCompensation = -0.9
	L.OutdoorAmbient = C(150, 152, 160); L.Ambient = C(140, 142, 150)
	if nom == "bureau" or nom == "nuit_dedans" then L.Bloom.Threshold = 1.6 end
	if nom == "salon" then
		L.ClockTime = 16.5; L.Brightness = 2; L.ExposureCompensation = -0.2; L.Ambient = C(130, 112, 96); L.OutdoorAmbient = C(160, 140, 120)
		cc.TintColor = C(255, 236, 212); cc.Saturation = 0.2
	elseif nom == "crime" then
		L.ExposureCompensation = -0.2; L.Ambient = C(128, 138, 140); cc.TintColor = C(232, 244, 248); cc.Saturation = 0.05
	elseif nom == "interro" then
		L.ClockTime = 0.5; L.Brightness = 1; L.ExposureCompensation = 0.5
		L.Ambient = C(96, 98, 108); L.OutdoorAmbient = C(40, 44, 56); cc.TintColor = C(236, 236, 230); cc.Contrast = 0.25
	elseif nom == "nuit" or nom == "nuit_dedans" then
		L.ClockTime = 0.3; L.Brightness = 1.4; L.ExposureCompensation = nom == "nuit" and -0.7 or -0.4
		L.OutdoorAmbient = C(70, 80, 120); L.Ambient = C(70, 78, 110)
		cc.TintColor = C(200, 214, 255); cc.Saturation = 0.1; cc.Contrast = 0.2
		at.Density = 0.15; at.Color = C(50, 60, 100); at.Decay = C(30, 40, 80); at.Haze = 0.6
		L.Bloom.Threshold = 0.9; L.Bloom.Intensity = 0.7
	elseif nom == "surveillance" then
		L.ExposureCompensation = -0.9; cc.Saturation = -1; cc.Contrast = 0.35; cc.TintColor = C(214, 255, 222)
		d.Enabled = false
	end
end
local function flou(dist)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 5; d.FarIntensity = 0.3; d.NearIntensity = 0
end

-- ---------------------------------------------------------------- aides d'animation
local function graine(nom) local g = 0; for i = 1, #nom do g += string.byte(nom, i) end; return g % 23 end
local function somme(...)
	local r = {}
	for _, a in ipairs({...}) do
		for k, v in pairs(a) do
			local x = r[k] or {0, 0, 0}
			r[k] = {x[1] + (v[1] or 0), x[2] + (v[2] or 0), x[3] + (v[3] or 0)}
		end
	end
	return r
end
local function gestes(liste) local b = {} for _, g in ipairs(liste or {}) do b = Kit.fusion(b, P.GESTES[g]) end return b end
local BRAS_CROISES = {RightShoulder = {60, 0, -40}, RightElbow = {0, 0, 0}, LeftShoulder = {60, 0, 40}, LeftElbow = {0, 0, 0}}
local TASSE = {RightShoulder = {40, 0, 8}, RightElbow = {55, 0, 0}}                    -- tasse tenue devant la poitrine
local BOIT = {RightShoulder = {75, 0, -18}, RightElbow = {80, 0, 0}, Neck = {-12, 0, 0}} -- tasse portée à la bouche
local TEMPE = {RightShoulder = {20, 0, 38}, RightElbow = {125, 0, 0}}                  -- doigt sur la tempe
local MONTRE = {RightShoulder = {85, 0, 0}, RightElbow = {0, 0, 0}}
local MAINS_VIDES = {RightShoulder = {35, 0, 30}, RightElbow = {40, 0, 0}, LeftShoulder = {35, 0, -30}, LeftElbow = {40, 0, 0}}
local MANGE = {RightShoulder = {60, 0, -10}, RightElbow = {95, 0, 0}}
local TAPE = {RightShoulder = {45, 0, 10}, RightElbow = {40, 0, 0}, LeftShoulder = {45, 0, -10}, LeftElbow = {40, 0, 0}}
local RIRE = {Waist = {-8, 0, 0}, Neck = {-14, 0, 0}}
local PAROLE = {cheffe = {"op_ligne", "op_grand_o", "op_o"}}
local function levres(qui, t, fermee)
	local e = P.energie(qui, t)
	if e < 0.12 then return fermee end
	local b = PAROLE[qui]
	if e < 0.4 then return "op_o" end
	return (math.floor(t * 9) % 3 == 2) and b[3] or b[2]
end
--- personnage vivant ; o = {g, a, yeux, bouche, extra, voix, ampl, racine, ouverts, rire}
local function vit(nom, pos, lacet, t, o)
	o = o or {}
	local a = somme(gestes(o.g), P.vie(t, graine(nom), o.ampl or 1, o.voix), o.a or {})
	if o.rire then
		local s = math.sin(t * 13 + graine(nom)) * 0.5 + 0.5
		a = somme(a, RIRE, {Waist = {-6 * s, 0, 0}, Neck = {-8 * s, 0, 0}})
	end
	P.poser(nom, o.racine or P.racine(pos, lacet), a)
	local f = TR.FICHES[nom]
	local yeux = o.yeux or (f and f.visage[1]) or "op_normal"
	if o.rire then yeux = o.yeux or "op_rire" end
	if not o.ouverts and not o.rire and Kit.cligne(t, graine(nom)) then yeux = "op_fermes" end
	local b = o.bouche or (o.rire and "op_dents") or (f and f.visage[2]) or "op_sourire"
	if o.voix then b = levres(o.voix, t, b) end
	local extra = o.extra
	if extra == nil and f then extra = f.visage[3] end
	if extra == false then extra = nil end
	P.visage(nom, yeux, b, extra)
end
--- assis : racine = point de l'assise, regard vers lacet
local function assis(nom, siege, lacet, t, o)
	o = o or {}
	o.racine = CFrame.new(siege) * CFrame.Angles(0, math.rad(lacet), 0)
	o.a = somme(Kit.assis(), o.a or {})
	vit(nom, siege, lacet, t, o)
end
local function marche(nom, a, b, k, t, o)
	o = o or {}
	local p = a:Lerp(b, k)
	local dir = (b - a) * V3(1, 0, 1)
	local rac = CFrame.lookAt(p, p + (dir.Magnitude > 0 and dir or V3(0, 0, 1)))
	o.racine = rac * CFrame.new(0, math.abs(math.sin(t * (o.vite or 1.2) * 6)) * 0.12, 0)
	o.a = somme(Kit.marche(t * (o.vite or 1.2), o.ampl_marche or 26), o.a or {})
	vit(nom, p, 0, t, o)
end
--- allongé sur le dos (pivot aux pieds, la tête part vers l'arrière)
local function allonge(nom, pos, lacet, t, o)
	o = o or {}
	o.racine = CFrame.new(pos) * CFrame.Angles(0, math.rad(lacet), 0) * CFrame.Angles(math.rad(86), 0, 0)
	o.ampl = 0.3
	vit(nom, pos, lacet, t, o)
end
local function vue(pos, cible) return CFrame.lookAt(pos, cible) end
local function face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.4) end
local function glisse(a, b, k) return a:Lerp(b, doux(math.clamp(k, 0, 1))) end
local function secousse(cf, t, a) return cf * CFrame.new(math.noise(t * 17, 1) * a, math.noise(t * 19, 2) * a, 0) * CFrame.Angles(0, 0, math.noise(t * 13, 3) * a * 0.05) end
local function tete(nom) return Kit.tete(A[nom]).Position end
local function main(nom, cote) return A[nom]:FindFirstChild(cote or "RightHand", true) end
local function vers(a, b) local d = b - a; return math.deg(math.atan2(-d.X, -d.Z)) end   -- lacet pour regarder de a vers b

-- ---------------------------------------------------------------- accessoires dessinés
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end
local function cylV(nom, p, h, d, couleur, mat)        -- cylindre debout
	return P.bloc(nom, CFrame.new(p) * CFrame.Angles(0, 0, math.rad(90)), V3(h, d, d), couleur, mat, Enum.PartType.Cylinder)
end
--- tasse de thé et soucoupe dans la main droite (toujours droite)
local function tasse(nom, acteur, soucoupe)
	local m = main(acteur)
	local p = m.Position - m.CFrame.UpVector * m.Size.Y * 0.35
	cylV(nom .. "Tasse", p + V3(0, 0.25, 0), 0.5, 0.42, C(246, 244, 238))
	cylV(nom .. "The", p + V3(0, 0.49, 0), 0.03, 0.36, C(150, 90, 40))
	P.bloc(nom .. "Anse", CFrame.new(p + m.CFrame.RightVector * 0.26 + V3(0, 0.27, 0)), V3(0.1, 0.24, 0.1), C(246, 244, 238))
	if soucoupe ~= false then cylV(nom .. "Soucoupe", p - V3(0, 0.02, 0), 0.05, 0.8, C(246, 244, 238)) end
end
local function sandwich(nom, acteur)
	local m = main(acteur)
	local p = m.Position - m.CFrame.UpVector * m.Size.Y * 0.3
	P.bloc(nom .. "Pain", CFrame.new(p) * (m.CFrame - m.CFrame.Position), V3(0.7, 0.35, 0.5), C(220, 180, 120), Enum.Material.SmoothPlastic)
	P.bloc(nom .. "Salade", CFrame.new(p) * (m.CFrame - m.CFrame.Position), V3(0.76, 0.1, 0.56), C(90, 170, 60), Enum.Material.SmoothPlastic)
end
--- smiley peint à la volée (cercle, yeux, sourire, coulures) ; cf regarde vers la caméra ; prefixe unique
local ROUGE = DEC.ROUGE
local function smiley(nom, cf, r, couleur, k)
	couleur = couleur or ROUGE
	k = k or 1                      -- 0..1 : le cercle se dessine progressivement
	local w = r * 0.16
	local n = 22
	for i = 1, math.floor(n * k) do
		local a = i / n * math.pi * 2
		P.bloc(nom .. "C" .. i, cf * CFrame.new(math.cos(a) * r, math.sin(a) * r, 0) * CFrame.Angles(0, 0, a + math.pi / 2), V3(2 * math.pi * r / n * 1.15, w, 0.04), couleur, Enum.Material.Neon)
	end
	if k < 1 then return end
	for _, s in ipairs({-1, 1}) do P.bloc(nom .. "O" .. s, cf * CFrame.new(s * r * 0.36, r * 0.25, 0), V3(w * 1.1, r * 0.36, 0.04), couleur, Enum.Material.Neon) end
	for i = 0, 8 do
		local a = math.rad(205 + i * 16.25)
		P.bloc(nom .. "B" .. i, cf * CFrame.new(math.cos(a) * r * 0.58, math.sin(a) * r * 0.58 - r * 0.02, 0) * CFrame.Angles(0, 0, a + math.pi / 2), V3(r * 0.2, w, 0.04), couleur, Enum.Material.Neon)
	end
end
--- écran : fond noir posé devant une dalle (part du décor), smiley rouge et texte blanc ; la dalle regarde vers +Z
local function ecran(nom, dalle, o)
	o = o or {}
	local cf = dalle.CFrame * CFrame.Angles(0, math.pi, 0)       -- face avant vers +Z (vers la pièce) ; décalages vers la pièce = -Z local
	local sx, sy = dalle.Size.X, dalle.Size.Y
	local fond = P.bloc(nom .. "Fond", cf * CFrame.new(0, 0, -0.03), V3(sx, sy, 0.02), o.fond or C(6, 6, 8), Enum.Material.SmoothPlastic)
	if o.clignote then fond.Color = (math.floor(o.t * 8) % 2 == 0) and C(200, 20, 20) or C(10, 10, 12); fond.Material = Enum.Material.Neon end
	if o.smiley then smiley(nom .. "S", cf * CFrame.new(0, o.texte and sy * 0.2 or 0, -0.05), sy * (o.texte and 0.2 or 0.3), ROUGE, o.k) end
	if o.texte then
		local p = P.panneau(nom .. "Txt", cf * CFrame.new(0, -sy * 0.22, -0.05), V3(sx * 0.45, sy * 0.4, 0.02), o.texte, C(6, 6, 8), C(245, 245, 245), Enum.Font.GothamBlack)
		p.Material = Enum.Material.Neon
		p.G.T.TextWrapped = true
	end
	if o.photos then
		for i = 1, 3 do
			-- fiche d'un suspect : fond clair mat (le néon blanc bavait), tête carrée (une boule de 0,02 d'épaisseur était invisible)
			local ph = P.bloc(nom .. "Photo" .. i, cf * CFrame.new((i - 2) * sx * 0.3, sy * 0.05, -0.05), V3(sx * 0.24, sy * 0.55, 0.02), C(196, 206, 222), Enum.Material.SmoothPlastic)
			P.bloc(nom .. "Tete" .. i, cf * CFrame.new((i - 2) * sx * 0.3, sy * 0.14, -0.07), V3(sx * 0.1, sx * 0.1, 0.02), ({C(214, 170, 130), C(236, 200, 160), C(160, 110, 76)})[i], Enum.Material.SmoothPlastic)
			P.bloc(nom .. "Corps" .. i, cf * CFrame.new((i - 2) * sx * 0.3, -sy * 0.08, -0.07), V3(sx * 0.16, sy * 0.16, 0.02), ({C(110, 80, 60), C(180, 40, 50), C(60, 120, 80)})[i], Enum.Material.SmoothPlastic)
		end
	end
end
--- gyrophares des voitures de police (rouge et bleu en alternance)
local function gyros(t)
	local alt = math.floor(t * 4) % 2 == 0
	for _, v in ipairs({"Police1", "Police2"}) do
		local r, b = DECO.Rue:FindFirstChild(v .. "GyroR"), DECO.Rue:FindFirstChild(v .. "GyroB")
		if r then regle(r, "Transparency", alt and 0 or 0.85); regle(r.PointLight, "Brightness", alt and 2.4 or 0) end
		if b then regle(b, "Transparency", alt and 0.85 or 0); regle(b.PointLight, "Brightness", alt and 0 or 2.4) end
	end
end
--- dossier posé sur une table (vide)
local function dossier(nom, cf, ouvert)
	P.bloc(nom .. "Couv", cf, V3(1.6, 0.06, 1.1), C(210, 170, 90))
	if ouvert then P.bloc(nom .. "Rabat", cf * CFrame.new(-0.8, 0.02, 0) * CFrame.Angles(0, 0, math.rad(-170)) * CFrame.new(-0.8, 0, 0), V3(1.6, 0.04, 1.1), C(200, 160, 84)) end
end
--- vue de caméra de surveillance : bandeau « REC » et heure dans le coin, collés à l'objectif
local function rec(cf, fov, t)
	local d = 0.9
	local h = d * math.tan(math.rad(fov / 2))
	local w = h * 9 / 16
	local p = P.panneau("RecTxt", cf * CFrame.new(-w * 0.45, h * 0.78, -d) * CFrame.Angles(0, math.pi, 0), V3(w * 0.7, h * 0.14, 0.01), (math.floor(t * 2) % 2 == 0) and "● REC" or "   REC", C(0, 0, 0), C(255, 40, 40), Enum.Font.Code)
	p.Transparency = 1
	local q = P.panneau("RecHeure", cf * CFrame.new(w * 0.4, -h * 0.82, -d) * CFrame.Angles(0, math.pi, 0), V3(w * 0.8, h * 0.11, 0.01), string.format("CAM 03  23:%02d:%02d", 41 + math.floor(t / 60) % 10, math.floor(t) % 60), C(0, 0, 0), C(235, 255, 235), Enum.Font.Code)
	q.Transparency = 1
end

-- ---------------------------------------------------------------- les plans
local PL = {}
local function plan(t0, f) table.insert(PL, {t = t0, f = f}) end

E._ = {lum = lum, flou = flou, vit = vit, assis = assis, marche = marche, allonge = allonge, vue = vue, face = face,
	glisse = glisse, secousse = secousse, tete = tete, main = main, vers = vers, rnd = rnd, cylV = cylV, tasse = tasse,
	sandwich = sandwich, smiley = smiley, ecran = ecran, gyros = gyros, dossier = dossier, rec = rec, plan = plan, T = T,
	somme = somme, BRAS_CROISES = BRAS_CROISES, TASSE = TASSE, BOIT = BOIT, TEMPE = TEMPE, MONTRE = MONTRE,
	MAINS_VIDES = MAINS_VIDES, MANGE = MANGE, TAPE = TAPE, P = P, Kit = Kit, DEC = DEC, DECO = DECO, A = A, doux = doux,
	lerp = lerp, k01 = k01, regle = regle}
-- les plans sont dans C04Plans (corrigeables à part)
local okPlans, errPlans = pcall(function() require(SS.C04Plans:Clone())(E._) end)
E.erreurPlans = not okPlans and tostring(errPlans) or nil

-- ---------------------------------------------------------------- état et tournage
table.sort(PL, function(a, b) return a.t < b.t end)
local RANGE = CFrame.new(6500, -400, 0)
function E.etat(t)
	local k = 1
	for i, p in ipairs(PL) do if t >= p.t then k = i end end
	local fin = PL[k + 1] and PL[k + 1].t or E.DUREE
	local d = t - PL[k].t
	restaurer()
	P.debutImage()
	local cf, fov = PL[k].f(t, math.clamp(d / (fin - PL[k].t), 0, 1), d)
	for i, n in ipairs(TR.NOMS) do if not P.vus[n] then P.poser(n, RANGE * CFrame.new(i * 6, 0, 0), {}) end end
	P.finImage(); P.finProps()
	Kit.camera(cf, fov)
	return k
end
function E.essai()
	local err = {}
	for i = 0, math.floor(E.DUREE * E.FPS), 5 do
		local ok, e = pcall(E.etat, i / E.FPS)
		if not ok then table.insert(err, i .. ":" .. tostring(e)); if #err > 5 then break end end
	end
	return #PL .. " plans, " .. #err .. " erreurs " .. table.concat(err, " | ")
end
function E.nImages() return math.ceil(E.DUREE * E.FPS) end
function E.tourner2(a, b, decalage, pause)
	Kit.arret = false
	task.spawn(function()
		for i = a, math.min(b, E.nImages() - 1) do
			if Kit.arret then break end
			E.etat(i / E.FPS)
			Kit.marqueur(i - (decalage or 0))
			task.wait(pause or 0.7)
		end
		Kit.marqueur(2047)
	end)
end
E.PLANS = PL
return E
