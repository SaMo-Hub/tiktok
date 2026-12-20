-- « Dans mon monde… » épisode 3 (Star Wars, adaptation du script de deadframetales, choix de Sacha du 24/11/2026).
-- Méthode animée (comme C02) : image par image à 30 i/s, personnages vivants, effets dessinés à chaque image.
-- Troupe : C03Troupe (héros récurrent + cape d'apprenti + tresse ; maître vert ; caïd chauve ; six élèves), décors :
-- C03Decors (cour x = 5400, temple au fond vers -Z, statue au sabre violet, ville ; salle x = 5650 ; chambre x = 5750).
-- Le héros est le narrateur en voix off (pas de lèvres) ; le maître et le caïd parlent à l'image.
-- Tournage : E.tourner2(0, 2046, 0, 0.7) dans t30/, puis E.tourner2(2047, fin, 2047, 0.7) dans t30b/.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.C03Donnees:Clone())
local DEC = require(SS.C03Decors:Clone())
local TR = require(SS.C03Troupe:Clone())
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

-- ---------------------------------------------------------------- repères
local function R(x, z, y) return V3(5400 + x, y or 0, z) end       -- cour (x relatif au centre)
local SA = DEC.SALLE                                                  -- salle d'entraînement
local CH = DEC.CHAMBRE                                                -- chambre

-- ---------------------------------------------------------------- distribution
local Props = workspace:FindFirstChild("Accessoires")
local A = P.Ac
local HE, MA, CA = "SW_Heros", "SW_Maitre", "SW_Caid"
local EL = {"SW_E1", "SW_E2", "SW_E3", "SW_E4", "SW_E5", "SW_E6"}
local function installer()
	for _, n in ipairs(TR.NOMS) do if not A:FindFirstChild(n) then TR.creer1(n); task.wait() end end
	if not workspace:FindFirstChild("SW_Decors") or not workspace.SW_Decors.Cour:FindFirstChild("Esplanade") then DEC.construire() end
end
installer()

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
--- mains en sang : teinte rouge des mains seulement
local function mains(nom, couleur, k)
	for _, p in ipairs(A[nom]:GetDescendants()) do
		if p:IsA("BasePart") and p.Name:find("Hand$") then regle(p, "Color", p.Color:Lerp(couleur, k)) end
	end
end

-- ---------------------------------------------------------------- lumière
local function lum(nom)
	-- base « jour » de C02 (soleil, halo, voile, fond flou), plus froide ; « soir », « nuit » (intérieur bleu, lanternes),
	-- « gris » (matin couvert), « rouge » (la fin : ciel sombre, tout teinté de rouge), « souvenir » (désaturé),
	-- « souvenir_rouge » (désaturé et rouge)
	P.lumiere("jour")
	local cc, at, d = L.ColorCorrection, L.Atmosphere, L.DepthOfField
	L.EnvironmentDiffuseScale = 1; L.EnvironmentSpecularScale = 0.5; L.ShadowSoftness = 0.5
	cc.Saturation = 0.25; cc.Contrast = 0.15; cc.Brightness = 0.02
	L.Bloom.Intensity = 0.5; L.Bloom.Size = 24; L.Bloom.Threshold = 1.0
	L.SunRays.Enabled = true; L.SunRays.Intensity = 0.06; L.SunRays.Spread = 0.7
	at.Density = 0.24; at.Offset = 0.1; at.Haze = 0.8; at.Glare = 0.5; at.Decay = C(220, 200, 190)
	d.Enabled = true; d.FocusDistance = 18; d.InFocusRadius = 12; d.FarIntensity = 0.28; d.NearIntensity = 0
	L.ClockTime = 14.2; L.Brightness = 2.6; L.ExposureCompensation = 0
	L.OutdoorAmbient = C(170, 170, 180); L.Ambient = C(110, 110, 120)
	cc.TintColor = C(246, 244, 255); at.Color = C(220, 226, 240)
	if nom == "soir" then
		L.ClockTime = 17.6; L.Brightness = 2.6; L.ExposureCompensation = 0.3
		L.OutdoorAmbient = C(200, 140, 110); L.Ambient = C(120, 96, 90)
		cc.TintColor = C(255, 190, 140); at.Color = C(255, 170, 120); at.Decay = C(220, 110, 90); at.Density = 0.16; at.Haze = 0.5
	elseif nom == "nuit" then
		L.ClockTime = 0.2; L.Brightness = 2; L.ExposureCompensation = 0.7
		L.OutdoorAmbient = C(95, 105, 145); L.Ambient = C(100, 106, 140)
		cc.TintColor = C(200, 214, 255); cc.Saturation = 0.15
		at.Density = 0.12; at.Haze = 0.3; at.Glare = 0.1; at.Color = C(60, 70, 110); at.Decay = C(40, 50, 90)
		L.SunRays.Enabled = false
	elseif nom == "gris" then
		L.ClockTime = 8.6; L.Brightness = 1.6; L.ExposureCompensation = 0.2
		L.OutdoorAmbient = C(150, 150, 160); L.Ambient = C(110, 110, 118)
		cc.TintColor = C(225, 230, 240); cc.Saturation = -0.25
		at.Density = 0.36; at.Haze = 1.6; at.Glare = 0; at.Color = C(190, 194, 204); at.Decay = C(150, 154, 164)
		L.SunRays.Enabled = false
	elseif nom == "rouge" then
		L.ClockTime = 17.85; L.Brightness = 2.4; L.ExposureCompensation = 0.1
		L.OutdoorAmbient = C(150, 120, 120); L.Ambient = C(130, 108, 108)
		cc.TintColor = C(255, 214, 204); cc.Saturation = 0.1; cc.Contrast = 0.2
		at.Density = 0.3; at.Haze = 1.2; at.Glare = 0.3; at.Color = C(150, 60, 60); at.Decay = C(100, 30, 30)
		L.SunRays.Enabled = false
	end
	if nom == "souvenir" then cc.Saturation = -0.7; cc.TintColor = C(255, 240, 220) end
	if nom == "souvenir_rouge" then cc.Saturation = -0.6; cc.TintColor = C(255, 175, 165); cc.Contrast = 0.25 end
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
local GARDE = {RightShoulder = {45, 0, 10}, RightElbow = {45, 0, 0}}                  -- poing devant, lame dressée
local GARDE2 = {RightShoulder = {40, 0, 14}, RightElbow = {50, 0, 0}, LeftShoulder = {40, 0, -14}, LeftElbow = {50, 0, 0}}
local FORCE = {RightShoulder = {85, 0, 10}, RightElbow = {5, 0, 0}}                   -- main tendue, paume vers l'objet
local FORCE2 = {RightShoulder = {85, 0, 14}, RightElbow = {5, 0, 0}, LeftShoulder = {85, 0, -14}, LeftElbow = {5, 0, 0}}
local MONTRE = {RightShoulder = {85, 0, 0}, RightElbow = {0, 0, 0}}
local RIRE = {Waist = {-8, 0, 0}, Neck = {-14, 0, 0}, RightShoulder = {20, 0, 30}, RightElbow = {80, 0, 0}, LeftShoulder = {20, 0, -30}, LeftElbow = {80, 0, 0}}
-- bouches de la parole (visages op) par locuteur
local PAROLE = {maitre = {"op_sourire", "op_grand_o", "op_o"}, caid = {"op_dents", "op_grand_o", "op_o"}}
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
	if not o.ouverts and not o.rire and Kit.cligne(t, graine(nom)) and not tostring(yeux):find("sith") then yeux = "op_fermes" end
	local b = o.bouche or (o.rire and "op_dents") or (f and f.visage[2]) or "op_sourire"
	if o.voix then b = levres(o.voix, t, b) end
	local extra = o.extra
	if extra == nil and f then extra = f.visage[3] end
	if extra == false then extra = nil end
	P.visage(nom, yeux, b, extra)
end
--- marche : racine qui avance de a vers b selon k
local function marche(nom, a, b, k, t, o)
	o = o or {}
	local p = a:Lerp(b, k)
	local dir = (b - a) * V3(1, 0, 1)
	local rac = CFrame.lookAt(p, p + (dir.Magnitude > 0 and dir or V3(0, 0, 1)))
	o.racine = rac * CFrame.new(0, math.abs(math.sin(t * (o.vite or 1.2) * 6)) * 0.12, 0)
	o.a = somme(Kit.marche(t * (o.vite or 1.2), o.ampl_marche or 26), o.a or {})
	vit(nom, p, 0, t, o)
end
--- chute : k = 0 debout → 1 à plat (vers l'arrière si recul)
local function chute(nom, pos, lacet, k, t, yeux, b, recul, extra)
	local s = recul and 1 or -1
	local rac = CFrame.new(pos) * CFrame.Angles(0, math.rad(lacet), 0) * CFrame.Angles(math.rad(s * 84 * k), 0, 0)
	P.poser(nom, rac, somme(P.vie(t, graine(nom), 0.4), {RightShoulder = {0, 0, 40 * k}, LeftShoulder = {0, 0, -40 * k}}))
	P.visage(nom, yeux or "op_surpris", b or "op_grand_o", extra or nil)
end
local function vue(pos, cible) return CFrame.lookAt(pos, cible) end
local function face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.4) end
local function glisse(a, b, k) return a:Lerp(b, doux(math.clamp(k, 0, 1))) end
local function secousse(cf, t, a) return cf * CFrame.new(math.noise(t * 17, 1) * a, math.noise(t * 19, 2) * a, 0) * CFrame.Angles(0, 0, math.noise(t * 13, 3) * a * 0.05) end
local function tete(nom) return Kit.tete(A[nom]).Position end
local function main(nom, cote) return A[nom]:FindFirstChild(cote or "RightHand", true) end

-- ---------------------------------------------------------------- effets dessinés
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end
local function boule(nom, pos, s, couleur, transp, mat)
	local b = P.bloc(nom, CFrame.new(pos), V3(s, s, s), couleur, mat or Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	b.Transparency = transp or 0
	return b
end
local function cylindre(nom, a, b, d, couleur, mat, transp)
	-- cylindre de a à b (axe X d'un Part cylindre aligné sur a→b)
	local L0 = (b - a).Magnitude
	if L0 < 0.02 then return end
	local p = P.bloc(nom, CFrame.lookAt((a + b) / 2, b) * CFrame.Angles(0, math.rad(90), 0), V3(L0, d, d), couleur, mat, Enum.PartType.Cylinder)
	p.Transparency = transp or 0
	return p
end
local COUL = {bleu = C(70, 150, 255), vert = C(70, 230, 90), jaune = C(255, 220, 50), violet = C(170, 70, 255), rouge = C(255, 30, 30)}
--- sabre laser tenu par un acteur ; k = longueur de la lame (0 = éteinte) ; o = {main, axe ("bras" : dans le
--- prolongement de l'avant-bras ; sinon perpendiculaire au poing, lame dressée), clignote, long, t, sansManche}
local function sabre(nom, acteur, couleur, k, o)
	o = o or {}
	local m = main(acteur, o.main)
	local cf = m.CFrame
	local dir = o.axe == "bras" and -cf.UpVector or (o.axe == "bas" and (-cf.UpVector * 0.45 + cf.LookVector * 0.85 + cf.RightVector * 0.25).Unit) or cf.LookVector
	if o.dir then dir = o.dir end
	local g = cf.Position - cf.UpVector * m.Size.Y * 0.25
	if not o.sansManche then
		cylindre(nom .. "Manche", g - dir * 0.55, g + dir * 0.55, 0.28, C(170, 170, 178), Enum.Material.Metal)
		cylindre(nom .. "Poignee", g - dir * 0.25, g + dir * 0.25, 0.32, C(30, 30, 34), Enum.Material.SmoothPlastic)
		cylindre(nom .. "Bouton", g + dir * 0.1 + cf.RightVector * 0.12, g + dir * 0.1 + cf.RightVector * 0.2, 0.12, C(220, 40, 40), Enum.Material.Neon)
	end
	if k <= 0.01 then return end
	if o.clignote and rnd(math.floor((o.t or 0) * 30), #nom) < 0.45 then return end
	local col = COUL[couleur] or couleur
	local L0 = (o.long or 4.4) * k
	local a = g + dir * 0.55
	local b = a + dir * L0
	cylindre(nom .. "Coeur", a, b, 0.2, col:Lerp(C(255, 255, 255), 0.65), Enum.Material.Neon)
	local lueur = cylindre(nom .. "Lueur", a, b + dir * 0.1, 0.46, col, Enum.Material.Neon, 0.62)
	if lueur and not lueur:FindFirstChild("L") then
		local l = Instance.new("PointLight"); l.Name = "L"; l.Range = 6; l.Brightness = 0.7; l.Shadows = false; l.Parent = lueur
	end
	if lueur then lueur.L.Color = col; lueur.L.Range = 3 + 4 * k; lueur.L.Brightness = o.lumiere or 0.7 end
	return a, b
end
--- arc de lumière laissé par un coup de sabre (de l'angle a0 à a1 autour de `centre`, rayon r, dans le plan `cf`)
local function arc(nom, cf, r, a0, a1, couleur, transp)
	for i = 1, 10 do
		local u = (i - 1) / 9
		local a = math.rad(lerp(a0, a1, u))
		local p = (cf * CFrame.new(math.cos(a) * r, math.sin(a) * r, 0)).Position
		boule(nom .. i, p, 0.5 + 0.4 * u, COUL[couleur] or couleur, (transp or 0.3) + (1 - u) * 0.5, Enum.Material.Neon)
	end
end
--- rocher qui lévite (taille s) : monte de h selon k, balance doucement
local function rocher(nom, sol, s, k, t, i)
	local h = (s * 0.5) + k * (2 + s * 0.8) + math.sin(t * 2 + i) * 0.15 * k
	local p = sol + V3(0, h, 0)
	P.bloc(nom, CFrame.new(p) * CFrame.Angles(i + t * 0.3 * k, i * 2 + t * 0.4 * k, i * 0.5), V3(s, s * 0.8, s * 0.9), C(130, 118, 104), Enum.Material.Slate)
	return p
end
local function eclats(nom, centre, n, rayon, k, couleur, taille)
	for i = 1, n do
		local a = rnd(i, 1) * math.pi * 2
		local v = rayon * (0.5 + rnd(i, 2))
		local p = centre + V3(math.cos(a) * v * k, (rnd(i, 3) * 2 + 1) * rayon * k - 14 * k * k, math.sin(a) * v * k)
		local s = taille * (0.5 + rnd(i, 4))
		P.bloc(nom .. i, CFrame.new(p) * CFrame.Angles(k * 6 + i, k * 4 + i * 2, 0), V3(s, s * 0.6, s), couleur)
	end
end
local function etincelles(nom, centre, n, rayon, t, couleur, taille)
	for i = 1, n do
		local a = rnd(i, 1) * math.pi * 2 + t * (0.8 + rnd(i, 2))
		local r = rayon * (0.55 + 0.45 * rnd(i, 4))
		local h = (rnd(i, 3) * 2 - 1) * rayon * 0.7
		local s = taille * (0.6 + 0.8 * rnd(i, 5)) * (0.55 + 0.45 * math.abs(math.sin(t * 5 + i)))
		P.bloc(nom .. i, CFrame.new(centre + V3(math.cos(a) * r, h, math.sin(a) * r)) * CFrame.Angles(t * 3 + i, t * 2 + i, 0), V3(s, s, s), couleur, Enum.Material.Neon)
	end
end
--- cailloux qui se soulèvent du sol (le sol tremble)
local function cailloux(nom, centre, n, rayon, k, t)
	for i = 1, n do
		local a = rnd(i, 1) * math.pi * 2
		local r = rayon * (0.3 + 0.7 * rnd(i, 2))
		local h = k * (0.3 + rnd(i, 3) * 2.2) + math.sin(t * 9 + i) * 0.06 * k
		local s = 0.25 + rnd(i, 4) * 0.5
		P.bloc(nom .. i, CFrame.new(centre + V3(math.cos(a) * r, s / 2 + h, math.sin(a) * r)) * CFrame.Angles(i + t * k, i * 2, 0), V3(s, s * 0.7, s), C(150, 140, 128), Enum.Material.Slate)
	end
end
local function fissures(nom, centre, k)
	for i = 1, 8 do
		local a = i / 8 * math.pi * 2 + rnd(i, 1) * 0.5
		local l = (2 + rnd(i, 2) * 5) * k
		P.bloc(nom .. i, CFrame.new(centre + V3(math.cos(a) * l / 2, 0.08, math.sin(a) * l / 2)) * CFrame.Angles(0, -a, 0), V3(l, 0.06, 0.18 + 0.2 * k), C(40, 30, 30))
	end
end
--- cadre de miroir devant la caméra : la vue est le « reflet » (bord de bois tout autour du cadre 9:16)
local function cadreMiroir(cf, fov)
	local d = 0.9
	local h = d * math.tan(math.rad(fov / 2))
	local w = h * 9 / 16
	local ep = h * 0.16
	local bois = C(110, 76, 46)
	local function b(nom, x, y, sx, sy) P.bloc(nom, cf * CFrame.new(x, y, -d), V3(sx, sy, 0.05), bois, Enum.Material.Wood) end
	b("CadreMH", 0, h * 0.86, w * 2.2, ep); b("CadreMB", 0, -h * 0.86, w * 2.2, ep)
	b("CadreMG", -w * 0.86, 0, ep * 0.8, h * 2.2); b("CadreMD", w * 0.86, 0, ep * 0.8, h * 2.2)
end
--- calendrier / panneau texte (chiffre du jour)
local function panneau(nom, cf, taille, texte, fond, encre) return P.panneau(nom, cf, taille, texte, fond, encre) end

-- ---------------------------------------------------------------- les plans
local PL = {}
local function plan(t0, f) table.insert(PL, {t = t0, f = f}) end

E._ = {lum = lum, flou = flou, vit = vit, marche = marche, chute = chute, vue = vue, face = face, glisse = glisse,
	secousse = secousse, tete = tete, main = main, boule = boule, cylindre = cylindre, sabre = sabre, arc = arc, rocher = rocher,
	eclats = eclats, etincelles = etincelles, cailloux = cailloux, fissures = fissures, cadreMiroir = cadreMiroir, mains = mains,
	panneau = panneau, plan = plan, T = T, R = R, SA = SA, CH = CH, somme = somme, BRAS_CROISES = BRAS_CROISES, GARDE = GARDE,
	GARDE2 = GARDE2, FORCE = FORCE, FORCE2 = FORCE2, MONTRE = MONTRE, RIRE = RIRE, COUL = COUL, rnd = rnd, P = P, Kit = Kit,
	DEC = DEC, A = A, doux = doux, lerp = lerp, k01 = k01, regle = regle, HE = HE, MA = MA, CA = CA, EL = EL}
-- les plans sont dans C03Plans (corrigeables à part)
local okPlans, errPlans = pcall(function() require(SS.C03Plans:Clone())(E._) end)
E.erreurPlans = not okPlans and tostring(errPlans) or nil

-- ---------------------------------------------------------------- état et tournage
table.sort(PL, function(a, b) return a.t < b.t end)
local RANGE = CFrame.new(5400, -400, 0)
function E.etat(t)
	local k = 1
	for i, p in ipairs(PL) do if t >= p.t then k = i end end
	local fin = PL[k + 1] and PL[k + 1].t or E.DUREE
	local d = t - PL[k].t
	restaurer()
	P.debutImage()
	local cf, fov = PL[k].f(t, math.clamp(d / (fin - PL[k].t), 0, 1), d)
	-- acteurs absents du plan : rangés sous le sol (sinon ils restent où le plan précédent les a laissés)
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
